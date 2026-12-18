/**
 * ELIXIR (إكسير) — Pure Application Logic
 * Decoupled, deterministic helpers for URL parsing, CMS matching, events, and Telegram/Maps.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ElixirLogic = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function normalizeMatchStr(value) {
    if (typeof value !== "string") return "";
    return value.trim().replace(/\s+/g, " ").toLowerCase();
  }

  function normalizeArabicStr(value) {
    return normalizeMatchStr(value)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  }

  function safeDecodeURIComponent(value) {
    try {
      return decodeURIComponent(String(value).replace(/\+/g, " "));
    } catch (_err) {
      return String(value);
    }
  }

  /**
   * Preserves backwards compatibility with printed QR URLs:
   * - ?name=Member+Name&lang=ar
   * - #name=Member%20Name
   * - #/member/slug
   */
  function parseMemberUrl(search, hash) {
    var s = typeof search === "string" ? search : "";
    var h = typeof hash === "string" ? hash : "";
    var searchParams = new URLSearchParams(s.startsWith("?") ? s.slice(1) : s);

    var rawName = searchParams.get("name") || "";
    var langParam = searchParams.get("lang") || "";

    if (!rawName && h) {
      var cleanHash = h.replace(/^#/, "");
      if (cleanHash.indexOf("name=") !== -1) {
        var hashParams = new URLSearchParams(cleanHash.replace(/^\?/, ""));
        rawName = hashParams.get("name") || "";
        if (!langParam) langParam = hashParams.get("lang") || "";
      } else if (cleanHash.indexOf("/member/") === 0) {
        rawName = safeDecodeURIComponent(cleanHash.slice("/member/".length));
      }
    }

    var trimmedName = rawName ? rawName.trim().replace(/\s+/g, " ") : "";
    var normalizedLang = normalizeMatchStr(langParam);
    var lang = normalizedLang === "ar" ? "ar" : normalizedLang === "en" ? "en" : "";

    return {
      rawName: trimmedName,
      hasMemberParam: trimmedName.length > 0,
      lang: lang
    };
  }

  /**
   * Match decoded QR name against Members array:
   * 1. slug (trimmed, case-insensitive)
   * 2. name_en (trimmed, case-insensitive)
   * 3. name_ar (trimmed, case-insensitive)
   * 4. normalized Arabic fallback on name_ar
   */
  function matchMember(queryName, members) {
    var target = normalizeMatchStr(queryName);
    if (!target || !Array.isArray(members)) return null;

    for (var i = 0; i < members.length; i++) {
      var m = members[i];
      if (m && normalizeMatchStr(m.slug) === target) return m;
    }

    for (var j = 0; j < members.length; j++) {
      var m2 = members[j];
      if (m2 && normalizeMatchStr(m2.name_en) === target) return m2;
    }

    for (var k = 0; k < members.length; k++) {
      var m3 = members[k];
      if (m3 && normalizeMatchStr(m3.name_ar) === target) return m3;
    }

    var targetAr = normalizeArabicStr(queryName);
    if (targetAr) {
      for (var p = 0; p < members.length; p++) {
        var m4 = members[p];
        if (m4 && normalizeArabicStr(m4.name_ar) === targetAr) return m4;
      }
    }

    return null;
  }

  function splitEventsByStatus(events) {
    if (!Array.isArray(events)) return { upcoming: [], past: [] };
    var upcoming = [];
    var past = [];

    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (!ev || typeof ev !== "object") continue;
      var st = normalizeMatchStr(ev.status);
      if (st === "upcoming") {
        upcoming.push(ev);
      } else {
        past.push(ev);
      }
    }

    upcoming.sort(function (a, b) {
      return String(a.date || "").localeCompare(String(b.date || ""));
    });

    past.sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });

    return { upcoming: upcoming, past: past };
  }

  function filterMembersByCategory(members, category) {
    if (!Array.isArray(members)) return [];
    var cat = normalizeMatchStr(category);
    if (!cat || cat === "all") return members.slice();
    return members.filter(function (m) {
      if (!m) return false;
      var mCat = normalizeMatchStr(m.category);
      if (cat === "member") {
        return mCat === "member" || mCat === "board";
      }
      return mCat === cat;
    });
  }

  /**
   * Returns founding/leadership members for the default compact showcase,
   * falling back to the first N members if no founders are marked.
   */
  function getFeaturedMembers(members, maxFallback) {
    if (!Array.isArray(members) || members.length === 0) return [];
    var founders = filterMembersByCategory(members, "founder");
    if (founders.length > 0) return founders;
    var limit = typeof maxFallback === "number" && maxFallback > 0 ? maxFallback : 4;
    return members.slice(0, limit);
  }

  /**
   * Bilingual search across member English/Arabic names, slug, roles, and year.
   */
  function searchMembers(members, query) {
    if (!Array.isArray(members)) return [];
    var q = normalizeMatchStr(query);
    var qAr = normalizeArabicStr(query);
    if (!q && !qAr) return members.slice();

    return members.filter(function (m) {
      if (!m) return false;
      var fields = [m.name_en, m.slug, m.role_en, m.year, m.name_ar, m.role_ar];
      for (var i = 0; i < fields.length; i++) {
        var val = normalizeMatchStr(fields[i]);
        if (val && q && val.indexOf(q) !== -1) return true;
        var valAr = normalizeArabicStr(fields[i]);
        if (valAr && qAr && valAr.indexOf(qAr) !== -1) return true;
      }
      return false;
    });
  }

  /**
   * Strips https://t.me/ (or http://t.me/, t.me/) to extract "channel/postId"
   * Returns "" if blank or invalid.
   */
  function parseTelegramPostPath(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    var trimmed = rawUrl.trim();
    if (!trimmed) return "";

    var stripped = trimmed
      .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
      .replace(/^t\.me\//i, "")
      .split("?")[0]
      .split("#")[0]
      .replace(/^\/+|\/+$/g, "");

    if (/^[a-zA-Z0-9_]{3,}\/\d+$/.test(stripped)) {
      return stripped;
    }
    return "";
  }

  function buildGoogleMapsUrls(mapUrl, fallbackCoords) {
    var fbLat = fallbackCoords && fallbackCoords.lat ? fallbackCoords.lat : 31.64355399060245;
    var fbLon = fallbackCoords && fallbackCoords.lon ? fallbackCoords.lon : -2.2316730020038795;
    var defaultExternal = "https://www.google.com/maps?q=" + fbLat + "," + fbLon;
    var defaultEmbed = "https://www.google.com/maps?q=" + fbLat + "," + fbLon + "&output=embed&z=15";

    if (typeof mapUrl !== "string" || !mapUrl.trim()) {
      return {
        embedUrl: defaultEmbed,
        externalUrl: defaultExternal,
        canEmbed: true
      };
    }

    var raw = mapUrl.trim();

    // Direct lat,lon string
    if (/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(raw)) {
      var cleanPair = raw.replace(/\s+/g, "");
      return {
        embedUrl: "https://www.google.com/maps?q=" + encodeURIComponent(cleanPair) + "&output=embed&z=15",
        externalUrl: "https://www.google.com/maps?q=" + encodeURIComponent(cleanPair),
        canEmbed: true
      };
    }

    // Short links (maps.app.goo.gl / goo.gl/maps) cannot be iframed reliably
    if (/goo\.gl\//i.test(raw)) {
      return {
        embedUrl: defaultEmbed,
        externalUrl: raw,
        canEmbed: false
      };
    }

    // Extract @lat,lon from Google Maps URL
    var atMatch = raw.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (atMatch) {
      var coords = atMatch[1] + "," + atMatch[2];
      return {
        embedUrl: "https://www.google.com/maps?q=" + coords + "&output=embed&z=15",
        externalUrl: raw,
        canEmbed: true
      };
    }

    // Standard google.com/maps?q=...
    if (/google\.[^/]+\/maps/i.test(raw)) {
      if (raw.indexOf("output=embed") !== -1) {
        return { embedUrl: raw, externalUrl: raw.replace(/&?output=embed/g, ""), canEmbed: true };
      }
      var sep = raw.indexOf("?") !== -1 ? "&" : "?";
      return {
        embedUrl: raw + sep + "output=embed",
        externalUrl: raw,
        canEmbed: true
      };
    }

    return {
      embedUrl: defaultEmbed,
      externalUrl: raw,
      canEmbed: false
    };
  }

  function buildGoogleCalendarUrl(event, lang) {
    if (!event || !event.date) return "";
    var dateStr = String(event.date).trim();
    var match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";

    var y = match[1];
    var m = match[2];
    var d = match[3];
    // All-day or 09:00-12:00 UTC fallback when only YYYY-MM-DD is provided
    var startStamp = y + m + d + "T090000Z";
    var endStamp = y + m + d + "T120000Z";

    var isAr = lang === "ar";
    var title = (isAr ? event.title_ar || event.title_en : event.title_en || event.title_ar) || "ELIXIR Event";
    var location = (isAr ? event.location_ar || event.location_en : event.location_en || event.location_ar) || "Bechar";
    var summary = (isAr ? event.summary_ar || event.summary_en : event.summary_en || event.summary_ar) || "";

    return (
      "https://www.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(title) +
      "&dates=" + startStamp + "/" + endStamp +
      "&details=" + encodeURIComponent(summary) +
      "&location=" + encodeURIComponent(location)
    );
  }

  function isRecruitmentOpen(settings) {
    if (!settings || typeof settings !== "object") return false;
    return String(settings.recruitment_open || "").trim().toLowerCase() === "true";
  }

  function formatDisplayDate(dateStr, lang) {
    if (!dateStr) return { day: "--", month: "---", year: "", full: "" };
    var parsed = new Date(dateStr + (String(dateStr).length === 10 ? "T12:00:00" : ""));
    if (isNaN(parsed.getTime())) {
      return { day: "--", month: "---", year: "", full: String(dateStr) };
    }
    var locale = lang === "ar" ? "ar-DZ" : "en-GB";
    try {
      var day = new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(parsed);
      var month = new Intl.DateTimeFormat(locale, { month: "short" }).format(parsed).toUpperCase();
      var year = String(parsed.getFullYear());
      var full = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(parsed);
      return { day: day, month: month, year: year, full: full };
    } catch (_err) {
      return { day: "--", month: "---", year: "", full: String(dateStr) };
    }
  }

  function inferGenderFromName(name) {
    var clean = normalizeMatchStr(name);
    if (!clean) return "f";
    // Common Arabic feminine endings (ة / اء / ى) or known feminine cues
    var tokens = clean.split(" ");
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (/[ةى]$/.test(tok) || /(feriel|hiyam|naila|sara|meriem|lina|amina|fatima|khadija|nour|salma|ines|yasmine|aya)$/i.test(tok)) {
        return "f";
      }
    }
    return "m";
  }

  function sanitizeCmsPayload(raw, fallback) {
    var fb = fallback || { events: [], members: [], settings: {} };
    if (!raw || typeof raw !== "object") return fb;

    var events = Array.isArray(raw.events) ? raw.events : fb.events;
    var members = Array.isArray(raw.members) ? raw.members : fb.members;
    var settings =
      raw.settings && typeof raw.settings === "object"
        ? Object.assign({}, fb.settings, raw.settings)
        : fb.settings;

    return {
      updatedAt: raw.updatedAt || new Date().toISOString(),
      events: events,
      members: members,
      settings: settings
    };
  }

  return {
    normalizeMatchStr: normalizeMatchStr,
    normalizeArabicStr: normalizeArabicStr,
    parseMemberUrl: parseMemberUrl,
    matchMember: matchMember,
    splitEventsByStatus: splitEventsByStatus,
    filterMembersByCategory: filterMembersByCategory,
    getFeaturedMembers: getFeaturedMembers,
    searchMembers: searchMembers,
    parseTelegramPostPath: parseTelegramPostPath,
    buildGoogleMapsUrls: buildGoogleMapsUrls,
    buildGoogleCalendarUrl: buildGoogleCalendarUrl,
    isRecruitmentOpen: isRecruitmentOpen,
    formatDisplayDate: formatDisplayDate,
    inferGenderFromName: inferGenderFromName,
    sanitizeCmsPayload: sanitizeCmsPayload
  };
});
