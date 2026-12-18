/**
 * ELIXIR (إكسير) — Main Application Controller
 * Lightweight vanilla JS controller for bilingual UI, CMS caching, QR Digital Badge,
 * Events Hub, Telegram widget injection, People Directory, and Modals.
 */
(function () {
  "use strict";

  var CONFIG = window.ELIXIR_CONFIG;
  var FALLBACK = window.FALLBACK_CMS_DATA;
  var Logic = window.ElixirLogic;
  var PixelAvatar = window.ElixirPixelAvatar;

  var state = {
    lang: "en",
    eventFilter: "all",
    memberQuery: "",
    rosterExpanded: false,
    cms: FALLBACK,
    urlInfo: Logic.parseMemberUrl(window.location.search, window.location.hash),
    mountedPortraits: [],
    mountedRosterPortraits: [],
    qrPortraitController: null,
    activeTelegramPost: "",
    activeLightboxEvent: null
  };

  function safeHttpUrl(url) {
    if (typeof url !== "string") return "";
    var trimmed = url.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^\.\/images\//i.test(trimmed)) return trimmed;
    if (/^images\//i.test(trimmed)) return "./" + trimmed;
    return "";
  }

  function safeExternalHref(url, fallback) {
    if (typeof url === "string" && /^https?:\/\//i.test(url.trim())) {
      return url.trim();
    }
    return fallback || "#";
  }

  function localized(obj, keyBase) {
    if (!obj) return "";
    if (state.lang === "ar") {
      return obj[keyBase + "_ar"] || obj[keyBase + "_en"] || "";
    }
    return obj[keyBase + "_en"] || obj[keyBase + "_ar"] || "";
  }

  function loadCachedCms() {
    try {
      var raw = localStorage.getItem(CONFIG.cacheKey);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return Logic.sanitizeCmsPayload(parsed, FALLBACK);
    } catch (_err) {
      return null;
    }
  }

  function saveCachedCms(payload) {
    try {
      localStorage.setItem(CONFIG.cacheKey, JSON.stringify(payload));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function resolveInitialLang() {
    if (state.urlInfo.lang === "ar" || state.urlInfo.lang === "en") {
      return state.urlInfo.lang;
    }
    try {
      var saved = localStorage.getItem(CONFIG.langStorageKey);
      if (saved === "ar" || saved === "en") return saved;
    } catch (_err) {
      // Ignore storage errors
    }
    return "en";
  }

  // Deterministic branded geometric SVG artwork for past events without photos
  function createBrandedEventSvg(event, index) {
    var palettes = [
      ["#1B421E", "#1C8A3D", "#F79E1B", "#F37321"],
      ["#0B4364", "#1C8A3D", "#F37321", "#F79E1B"],
      ["#1B421E", "#0B4364", "#F79E1B", "#1C8A3D"]
    ];
    var hash = PixelAvatar.hashString(event.id || event.title_en || String(index));
    var p = palettes[hash % palettes.length];
    var dateInfo = Logic.formatDisplayDate(event.date, "en");

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 400 300");
    svg.setAttribute("aria-hidden", "true");

    function rect(x, y, w, h, fill) {
      var el = document.createElementNS(svgNS, "rect");
      el.setAttribute("x", x);
      el.setAttribute("y", y);
      el.setAttribute("width", w);
      el.setAttribute("height", h);
      el.setAttribute("fill", fill);
      svg.appendChild(el);
    }

    function circle(cx, cy, r, fill) {
      var el = document.createElementNS(svgNS, "circle");
      el.setAttribute("cx", cx);
      el.setAttribute("cy", cy);
      el.setAttribute("r", r);
      el.setAttribute("fill", fill);
      svg.appendChild(el);
    }

    function path(d, fill) {
      var el = document.createElementNS(svgNS, "path");
      el.setAttribute("d", d);
      el.setAttribute("fill", fill);
      svg.appendChild(el);
    }

    // Crisp geometric poster composition matching ELIXIR badge shapes
    rect(0, 0, 400, 300, p[0]);
    // Arch centerpiece
    path("M110,300 L110,145 A90,90 0 0,1 290,145 L290,300 Z", p[1]);
    // Quarter circles & D-shapes
    path("M0,0 L120,0 A120,120 0 0,1 0,120 Z", p[2]);
    path("M400,300 L280,300 A120,120 0 0,1 400,180 Z", p[2]);
    circle(328, 72, 28, p[3]);
    circle(78, 224, 20, "#FFFFFF");

    // Clean capsule motif inside arch
    rect(166, 118, 68, 28, "#FFFFFF");
    rect(166, 118, 34, 28, p[3]);

    // Subtle date stamp
    var text = document.createElementNS(svgNS, "text");
    text.setAttribute("x", "200");
    text.setAttribute("y", "218");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("fill", "#FFFFFF");
    text.setAttribute("font-family", "JetBrains Mono, monospace");
    text.setAttribute("font-size", "16");
    text.setAttribute("font-weight", "600");
    text.textContent = (dateInfo.month + " " + dateInfo.year).trim() || "ELIXIR";
    svg.appendChild(text);

    return svg;
  }

  function renderBarcodeSvg(svgEl, seedStr) {
    while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
    var svgNS = "http://www.w3.org/2000/svg";
    var seed = PixelAvatar.hashString(seedStr || "ELIXIR");
    var x = 4;
    var i = 0;
    while (x < 214) {
      var bit = ((seed >> (i % 24)) ^ (i * 7)) & 3;
      var w = bit === 0 ? 2 : bit === 1 ? 4 : bit === 2 ? 6 : 3;
      var gap = (i % 3) === 0 ? 3 : 2;
      if (x + w > 216) break;
      var bar = document.createElementNS(svgNS, "rect");
      bar.setAttribute("x", String(x));
      bar.setAttribute("y", "0");
      bar.setAttribute("width", String(w));
      bar.setAttribute("height", "36");
      bar.setAttribute("fill", "#161A17");
      svgEl.appendChild(bar);
      x += w + gap;
      i++;
    }
  }

  function renderQrBadgeSection() {
    var section = document.getElementById("qr-badge-section");
    if (!state.urlInfo.hasMemberParam) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    var rawName = state.urlInfo.rawName;
    var matched = Logic.matchMember(rawName, state.cms.members);

    var displayName = matched ? localized(matched, "name") || rawName : rawName;
    var defaultRole = state.lang === "ar" ? "عضو في النادي" : "Club Member";
    var displayRole = matched ? localized(matched, "role") || defaultRole : defaultRole;
    var displayYear = matched && matched.year ? matched.year : "";

    var avatarSeed = matched
      ? matched.avatar_seed || matched.slug || matched.name_en || rawName
      : rawName;
    var avatarGender =
      matched && (matched.gender === "m" || matched.gender === "f")
        ? matched.gender
        : Logic.inferGenderFromName(rawName);

    document.getElementById("badge-member-name").textContent = displayName;
    document.getElementById("badge-role-pill").textContent = displayRole;
    document.getElementById("qr-greeting-name").textContent = displayName;
    document.getElementById("qr-member-role-text").textContent = displayRole;

    var yearEl = document.getElementById("qr-member-year-text");
    var yearSep = document.getElementById("qr-member-year-sep");
    if (displayYear) {
      yearEl.textContent = displayYear;
      yearEl.hidden = false;
      yearSep.hidden = false;
    } else {
      yearEl.textContent = "";
      yearEl.hidden = true;
      yearSep.hidden = true;
    }

    renderBarcodeSvg(document.getElementById("badge-barcode-svg"), avatarSeed);

    if (state.qrPortraitController) {
      state.qrPortraitController.destroy();
      state.qrPortraitController = null;
    }
    var qrCanvas = document.getElementById("qr-avatar-canvas");
    qrCanvas.setAttribute(
      "aria-label",
      (state.lang === "ar" ? "صورة بيكسل لـ " : "Pixel portrait of ") + displayName
    );
    state.qrPortraitController = PixelAvatar.mountPortraitCanvas(
      qrCanvas,
      avatarSeed,
      avatarGender
    );
  }

  function renderHeroAndTagline() {
    var settings = state.cms.settings || {};
    var defaultEn = FALLBACK.settings.club_tagline_en;
    var defaultAr = FALLBACK.settings.club_tagline_ar;
    var rawTagline =
      state.lang === "ar"
        ? settings.club_tagline_ar || settings.club_tagline_en || defaultAr
        : settings.club_tagline_en || settings.club_tagline_ar || defaultEn;

    var normTag = Logic.normalizeMatchStr(rawTagline);
    var isDuplicateHeadline =
      normTag === "first pharmacy club in bechar" ||
      normTag === "أول نادي صيدلة في بشار";

    document.getElementById("hero-tagline").textContent = isDuplicateHeadline
      ? state.lang === "ar"
        ? defaultAr
        : defaultEn
      : rawTagline;

    var heroCta = document.getElementById("hero-primary-cta");
    if (Logic.isRecruitmentOpen(settings) && safeExternalHref(settings.join_form_url, "") !== "") {
      heroCta.href = "#join";
      heroCta.textContent = state.lang === "ar" ? "انضم إلى إكسير" : "Join Elixir";
    } else {
      heroCta.href = "#events";
      heroCta.textContent = state.lang === "ar" ? "استكشف الفعاليات" : "Explore Events";
    }
  }

  function openMapModal(title, mapUrl) {
    var modal = document.getElementById("map-modal");
    var iframe = document.getElementById("map-modal-iframe");
    var titleEl = document.getElementById("map-modal-title");
    var subEl = document.getElementById("map-modal-subtitle");
    var extLink = document.getElementById("map-external-link");

    var urls = Logic.buildGoogleMapsUrls(mapUrl, CONFIG.defaultLocation);
    titleEl.textContent =
      title ||
      (state.lang === "ar" ? CONFIG.defaultLocation.name_ar : CONFIG.defaultLocation.name_en);
    subEl.textContent = urls.canEmbed
      ? state.lang === "ar"
        ? "بشار، الجزائر"
        : "Bechar, Algeria"
      : state.lang === "ar"
      ? "انقر على الرابط لفتح الموقع مباشرة في خرائط جوجل"
      : "Use the direct button to open this pin in Google Maps";
    extLink.href = urls.externalUrl;
    iframe.src = urls.embedUrl;

    modal.hidden = false;
    document.getElementById("map-modal-close").focus();
  }

  function closeMapModal() {
    var modal = document.getElementById("map-modal");
    var iframe = document.getElementById("map-modal-iframe");
    modal.hidden = true;
    iframe.src = "about:blank";
  }

  function openLightboxModal(ev, index) {
    state.activeLightboxEvent = { ev: ev, index: index };
    var modal = document.getElementById("lightbox-modal");
    var mediaHost = document.getElementById("lightbox-media");
    while (mediaHost.firstChild) mediaHost.removeChild(mediaHost.firstChild);

    var safeImg = safeHttpUrl(ev.image_url);
    if (safeImg) {
      var img = document.createElement("img");
      img.src = safeImg;
      img.alt = localized(ev, "title");
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", function () {
        while (mediaHost.firstChild) mediaHost.removeChild(mediaHost.firstChild);
        mediaHost.appendChild(createBrandedEventSvg(ev, index));
      });
      mediaHost.appendChild(img);
    } else {
      mediaHost.appendChild(createBrandedEventSvg(ev, index));
    }

    var dateInfo = Logic.formatDisplayDate(ev.date, state.lang);
    var loc = localized(ev, "location");
    document.getElementById("lightbox-title").textContent = localized(ev, "title");
    document.getElementById("lightbox-meta").textContent = loc
      ? dateInfo.full + " · " + loc
      : dateInfo.full;
    document.getElementById("lightbox-summary").textContent = localized(ev, "summary");

    var actionLink = document.getElementById("lightbox-action-link");
    var actionHref = safeExternalHref(ev.action_url, "");
    if (actionHref) {
      actionLink.href = actionHref;
      actionLink.textContent = state.lang === "ar" ? "عرض التفاصيل" : "View Details";
      actionLink.hidden = false;
    } else {
      actionLink.hidden = true;
    }

    modal.hidden = false;
    document.getElementById("lightbox-close").focus();
  }

  function closeLightboxModal() {
    document.getElementById("lightbox-modal").hidden = true;
    state.activeLightboxEvent = null;
  }

  function renderTelegramBlock() {
    var block = document.getElementById("telegram-block");
    var host = document.getElementById("telegram-embed-host");
    var fallbackLink = document.getElementById("telegram-fallback-link");

    var rawPost = (state.cms.settings && state.cms.settings.featured_telegram_post) || "";
    var postPath = Logic.parseTelegramPostPath(rawPost);

    if (!postPath) {
      block.hidden = true;
      state.activeTelegramPost = "";
      while (host.firstChild) host.removeChild(host.firstChild);
      return;
    }

    block.hidden = false;
    fallbackLink.href = "https://t.me/" + postPath;

    if (state.activeTelegramPost !== postPath) {
      state.activeTelegramPost = postPath;
      while (host.firstChild) host.removeChild(host.firstChild);
      var scriptEl = document.createElement("script");
      scriptEl.async = true;
      scriptEl.src = "https://telegram.org/js/telegram-widget.js?24";
      scriptEl.setAttribute("data-telegram-post", postPath);
      scriptEl.setAttribute("data-width", "100%");
      host.appendChild(scriptEl);
    }
  }

  function renderEventsHub() {
    var split = Logic.splitEventsByStatus(state.cms.events);
    var upcomingBlock = document.getElementById("upcoming-block");
    var pastBlock = document.getElementById("past-block");

    upcomingBlock.hidden = state.eventFilter === "past";
    pastBlock.hidden = state.eventFilter === "upcoming";

    // Render Upcoming Events
    var upcomingHost = document.getElementById("upcoming-events-list");
    while (upcomingHost.firstChild) upcomingHost.removeChild(upcomingHost.firstChild);

    if (split.upcoming.length === 0) {
      var emptyCard = document.createElement("div");
      emptyCard.className = "stay-tuned-card";

      var copyWrap = document.createElement("div");
      copyWrap.className = "stay-tuned-copy";

      var stTitle = document.createElement("h4");
      stTitle.className = "stay-tuned-title";
      stTitle.textContent =
        state.lang === "ar"
          ? "ترقّبوا الفعالية القادمة قريباً على تيليغرام وإنستغرام"
          : "Stay tuned — next event dropping soon on Telegram & Instagram";

      var stDesc = document.createElement("p");
      stDesc.className = "stay-tuned-desc";
      stDesc.textContent =
        state.lang === "ar"
          ? "نحضّر لورشات ومبادرات علمية جديدة في كلية الطب ببشار. تابعوا قنواتنا للحصول على الإعلان الأول."
          : "We are preparing upcoming pharmacy workshops and campus initiatives in Bechar. Follow our channels for first access.";

      copyWrap.appendChild(stTitle);
      copyWrap.appendChild(stDesc);

      var actions = document.createElement("div");
      actions.className = "stay-tuned-actions";

      var tgBtn = document.createElement("a");
      tgBtn.className = "btn btn-forest btn-sm";
      tgBtn.href = CONFIG.socials.telegram;
      tgBtn.target = "_blank";
      tgBtn.rel = "noopener noreferrer";
      tgBtn.textContent = state.lang === "ar" ? "قناة تيليغرام" : "Telegram Channel";

      var igBtn = document.createElement("a");
      igBtn.className = "btn btn-primary btn-sm";
      igBtn.href = CONFIG.socials.instagram;
      igBtn.target = "_blank";
      igBtn.rel = "noopener noreferrer";
      igBtn.textContent = state.lang === "ar" ? "إنستغرام" : "Instagram";

      var mapBtn = document.createElement("button");
      mapBtn.type = "button";
      mapBtn.className = "btn btn-outline btn-sm";
      mapBtn.textContent = state.lang === "ar" ? "موقع الكلية" : "Campus Map";
      mapBtn.addEventListener("click", function () {
        openMapModal(
          state.lang === "ar" ? CONFIG.defaultLocation.name_ar : CONFIG.defaultLocation.name_en,
          ""
        );
      });

      actions.appendChild(tgBtn);
      actions.appendChild(igBtn);
      actions.appendChild(mapBtn);
      emptyCard.appendChild(copyWrap);
      emptyCard.appendChild(actions);
      upcomingHost.appendChild(emptyCard);
    } else {
      split.upcoming.forEach(function (ev) {
        var card = document.createElement("article");
        card.className = "event-featured-card";

        var dateInfo = Logic.formatDisplayDate(ev.date, state.lang);
        var dateBox = document.createElement("div");
        dateBox.className = "event-date-box";
        var daySpan = document.createElement("span");
        daySpan.className = "event-date-day tnum";
        daySpan.textContent = dateInfo.day;
        var monthSpan = document.createElement("span");
        monthSpan.className = "event-date-month";
        monthSpan.textContent = dateInfo.month;
        dateBox.appendChild(daySpan);
        dateBox.appendChild(monthSpan);

        var body = document.createElement("div");
        var title = document.createElement("h4");
        title.className = "event-card-title";
        title.textContent = localized(ev, "title");

        var meta = document.createElement("p");
        meta.className = "event-card-meta";
        var locText = localized(ev, "location");
        meta.textContent = locText ? dateInfo.full + " · " + locText : dateInfo.full;

        var summary = document.createElement("p");
        summary.className = "event-card-summary";
        summary.textContent = localized(ev, "summary");

        body.appendChild(title);
        body.appendChild(meta);
        body.appendChild(summary);

        var actions = document.createElement("div");
        actions.className = "event-card-actions";

        var mapBtn = document.createElement("button");
        mapBtn.type = "button";
        mapBtn.className = "btn btn-outline btn-sm";
        mapBtn.textContent = state.lang === "ar" ? "معاينة الخريطة" : "View Map";
        mapBtn.addEventListener("click", function () {
          openMapModal(locText || localized(ev, "title"), ev.map_url);
        });
        actions.appendChild(mapBtn);

        var calHref = Logic.buildGoogleCalendarUrl(ev, state.lang);
        if (calHref) {
          var calLink = document.createElement("a");
          calLink.className = "btn btn-outline btn-sm";
          calLink.href = calHref;
          calLink.target = "_blank";
          calLink.rel = "noopener noreferrer";
          calLink.textContent = state.lang === "ar" ? "أضف للرزنامة" : "Add to Calendar";
          actions.appendChild(calLink);
        }

        var actionHref = safeExternalHref(ev.action_url, "");
        if (actionHref) {
          var actBtn = document.createElement("a");
          actBtn.className = "btn btn-primary btn-sm";
          actBtn.href = actionHref;
          actBtn.target = "_blank";
          actBtn.rel = "noopener noreferrer";
          actBtn.textContent = state.lang === "ar" ? "التسجيل / التفاصيل" : "Register / Details";
          actions.appendChild(actBtn);
        }

        card.appendChild(dateBox);
        card.appendChild(body);
        card.appendChild(actions);
        upcomingHost.appendChild(card);
      });
    }

    renderTelegramBlock();

    // Render Past Events Gallery
    var pastGrid = document.getElementById("past-events-grid");
    while (pastGrid.firstChild) pastGrid.removeChild(pastGrid.firstChild);

    if (split.past.length === 0) {
      var noPast = document.createElement("p");
      noPast.className = "section-subtitle";
      noPast.textContent =
        state.lang === "ar"
          ? "سيتم إضافة أرشيف الفعاليات السابقة قريباً."
          : "Past event highlights will appear here soon.";
      pastGrid.appendChild(noPast);
      return;
    }

    split.past.forEach(function (ev, idx) {
      var card = document.createElement("article");
      card.className = "past-card";

      var mediaBtn = document.createElement("button");
      mediaBtn.type = "button";
      mediaBtn.className = "past-media-btn";
      mediaBtn.setAttribute(
        "aria-label",
        (state.lang === "ar" ? "معاينة فعالية: " : "Preview event: ") + localized(ev, "title")
      );

      var safeImg = safeHttpUrl(ev.image_url);
      if (safeImg) {
        var img = document.createElement("img");
        img.src = safeImg;
        img.alt = localized(ev, "title");
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.addEventListener("error", function () {
          while (mediaBtn.firstChild) mediaBtn.removeChild(mediaBtn.firstChild);
          var wrap = document.createElement("div");
          wrap.className = "past-media-fallback";
          wrap.appendChild(createBrandedEventSvg(ev, idx));
          mediaBtn.appendChild(wrap);
        });
        mediaBtn.appendChild(img);
      } else {
        var wrap = document.createElement("div");
        wrap.className = "past-media-fallback";
        wrap.appendChild(createBrandedEventSvg(ev, idx));
        mediaBtn.appendChild(wrap);
      }

      mediaBtn.addEventListener("click", function () {
        openLightboxModal(ev, idx);
      });

      var body = document.createElement("div");
      body.className = "past-card-body";

      var dateInfo = Logic.formatDisplayDate(ev.date, state.lang);
      var meta = document.createElement("p");
      meta.className = "past-card-meta tnum";
      var loc = localized(ev, "location");
      meta.textContent = loc ? dateInfo.full + " · " + loc : dateInfo.full;

      var title = document.createElement("h4");
      title.className = "past-card-title";
      title.textContent = localized(ev, "title");

      var summary = document.createElement("p");
      summary.className = "past-card-summary";
      summary.textContent = localized(ev, "summary");

      var foot = document.createElement("div");
      foot.className = "past-card-foot";

      var previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "text-link";
      previewBtn.textContent = state.lang === "ar" ? "معاينة الصور والتفاصيل" : "Preview Event";
      previewBtn.addEventListener("click", function () {
        openLightboxModal(ev, idx);
      });
      foot.appendChild(previewBtn);

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(summary);
      body.appendChild(foot);

      card.appendChild(mediaBtn);
      card.appendChild(body);
      pastGrid.appendChild(card);
    });
  }

  function renderMemberLookup() {
    state.mountedRosterPortraits.forEach(function (ctrl) {
      ctrl.destroy();
    });
    state.mountedRosterPortraits = [];

    var members = state.cms.members || [];
    var countCopy = document.getElementById("lookup-count-copy");
    var toggleBtn = document.getElementById("toggle-roster-btn");
    var wrap = document.getElementById("roster-results-wrap");
    var grid = document.getElementById("roster-results-grid");
    if (!countCopy || !toggleBtn || !wrap || !grid) return;

    var total = members.length;
    countCopy.textContent =
      state.lang === "ar"
        ? total + " عضو مسجل — ابحث بالاسم لفتح البطاقة الرقمية أو تصفح القائمة."
        : total + " registered members — search by name to open a pass or browse the roster.";

    var hasQuery = Logic.normalizeMatchStr(state.memberQuery).length > 0;
    var isVisible = hasQuery || state.rosterExpanded;

    toggleBtn.setAttribute("aria-expanded", state.rosterExpanded ? "true" : "false");
    toggleBtn.textContent = state.rosterExpanded
      ? state.lang === "ar"
        ? "إخفاء القائمة"
        : "Hide Roster"
      : state.lang === "ar"
      ? "تصفح القائمة (" + total + ")"
      : "Browse Roster (" + total + ")";

    wrap.hidden = !isVisible;
    while (grid.firstChild) grid.removeChild(grid.firstChild);

    if (!isVisible) return;

    var matches = hasQuery ? Logic.searchMembers(members, state.memberQuery) : members;
    if (matches.length === 0) {
      var empty = document.createElement("p");
      empty.className = "roster-empty";
      empty.textContent =
        state.lang === "ar"
          ? "لم يتم العثور على أي عضو مطابق لـ \"" + state.memberQuery.trim() + "\"."
          : "No member matched \"" + state.memberQuery.trim() + "\".";
      grid.appendChild(empty);
      return;
    }

    matches.forEach(function (m) {
      var row = document.createElement("article");
      row.className = "roster-row";

      var frame = document.createElement("div");
      frame.className = "roster-avatar-frame";

      var canvas = document.createElement("canvas");
      canvas.tabIndex = 0;
      var mName = localized(m, "name") || "ELIXIR Member";
      canvas.setAttribute(
        "aria-label",
        (state.lang === "ar" ? "صورة بيكسل لـ " : "Pixel portrait of ") + mName
      );
      frame.appendChild(canvas);

      var info = document.createElement("div");
      info.className = "roster-info";

      var nameEl = document.createElement("h4");
      nameEl.className = "roster-name";
      nameEl.textContent = mName;

      var roleText =
        localized(m, "role") || (state.lang === "ar" ? "عضو في النادي" : "Club Member");
      var metaEl = document.createElement("p");
      metaEl.className = "roster-meta";
      metaEl.textContent = m.year ? roleText + " · " + m.year : roleText;

      info.appendChild(nameEl);
      info.appendChild(metaEl);

      var badgeHref =
        "?name=" +
        encodeURIComponent(m.slug || m.name_en || m.name_ar || "") +
        "&lang=" +
        state.lang;
      var badgeLink = document.createElement("a");
      badgeLink.className = "roster-pass-link";
      badgeLink.href = badgeHref;
      badgeLink.textContent = state.lang === "ar" ? "عرض البطاقة" : "Open Pass";

      row.appendChild(frame);
      row.appendChild(info);
      row.appendChild(badgeLink);
      grid.appendChild(row);

      var seed = m.avatar_seed || m.slug || m.name_en || m.name_ar || m.id;
      var gender = m.gender === "m" || m.gender === "f" ? m.gender : "f";
      var ctrl = PixelAvatar.mountPortraitCanvas(canvas, seed, gender);
      if (ctrl) state.mountedRosterPortraits.push(ctrl);
    });
  }

  function renderPeopleDirectory() {
    state.mountedPortraits.forEach(function (ctrl) {
      ctrl.destroy();
    });
    state.mountedPortraits = [];

    var members = state.cms.members || [];
    var featured = Logic.getFeaturedMembers(members, 4);
    var grid = document.getElementById("people-grid");
    while (grid.firstChild) grid.removeChild(grid.firstChild);

    if (featured.length === 0) {
      var empty = document.createElement("p");
      empty.className = "section-subtitle";
      empty.textContent =
        state.lang === "ar"
          ? "سيتم إضافة أعضاء الفريق قريباً."
          : "Club team profiles coming soon.";
      grid.appendChild(empty);
      renderMemberLookup();
      return;
    }

    featured.forEach(function (m) {
      var card = document.createElement("article");
      card.className = "member-card";

      var frame = document.createElement("div");
      frame.className = "portrait-frame";

      var canvas = document.createElement("canvas");
      canvas.className = "portrait-canvas";
      canvas.tabIndex = 0;
      var mName = localized(m, "name") || "ELIXIR Member";
      canvas.setAttribute(
        "aria-label",
        (state.lang === "ar" ? "صورة بيكسل لـ " : "Pixel portrait of ") + mName
      );
      frame.appendChild(canvas);

      var info = document.createElement("div");
      info.className = "member-info";

      var nameEl = document.createElement("h3");
      nameEl.className = "member-name";
      nameEl.textContent = mName;

      var roleText =
        localized(m, "role") || (state.lang === "ar" ? "عضو في النادي" : "Club Member");
      var metaEl = document.createElement("p");
      metaEl.className = "member-meta";
      metaEl.textContent = m.year ? roleText + " · " + m.year : roleText;

      info.appendChild(nameEl);
      info.appendChild(metaEl);

      var badgeHref =
        "?name=" +
        encodeURIComponent(m.slug || m.name_en || m.name_ar || "") +
        "&lang=" +
        state.lang;
      var badgeLink = document.createElement("a");
      badgeLink.className = "member-badge-link";
      badgeLink.href = badgeHref;
      badgeLink.textContent = state.lang === "ar" ? "عرض البطاقة الرقمية" : "Open Member Pass";

      card.appendChild(frame);
      card.appendChild(info);
      card.appendChild(badgeLink);
      grid.appendChild(card);

      var seed = m.avatar_seed || m.slug || m.name_en || m.name_ar || m.id;
      var gender = m.gender === "m" || m.gender === "f" ? m.gender : "f";
      var ctrl = PixelAvatar.mountPortraitCanvas(canvas, seed, gender);
      if (ctrl) state.mountedPortraits.push(ctrl);
    });

    renderMemberLookup();
  }

  function renderJoinSection() {
    var settings = state.cms.settings || {};
    var open = Logic.isRecruitmentOpen(settings);
    var joinCard = document.getElementById("join-card");
    var titleEl = document.getElementById("join-heading");
    var descEl = document.getElementById("join-desc");
    var ctaWrap = document.getElementById("join-cta-wrap");

    while (ctaWrap.firstChild) ctaWrap.removeChild(ctaWrap.firstChild);
    joinCard.classList.toggle("is-open", open);

    if (open) {
      titleEl.textContent =
        state.lang === "ar"
          ? "باب الانضمام لنادي إكسير مفتوح الآن"
          : "Recruitment is open — Join ELIXIR";
      descEl.textContent =
        state.lang === "ar"
          ? "هل تدرس الصيدلة أو الطب في بشار؟ قدّم طلب عضويتك وشارك في الورشات والمبادرات الصحية القادمة."
          : "Studying pharmacy or medicine in Bechar? Submit your application to join our scientific workshops and community outreach teams.";

      var formUrl = safeExternalHref(settings.join_form_url, CONFIG.socials.telegram);
      var btn = document.createElement("a");
      btn.className = "btn btn-primary";
      btn.href = formUrl;
      btn.target = "_blank";
      btn.rel = "noopener noreferrer";
      btn.textContent = state.lang === "ar" ? "انضم إلى إكسير" : "Join Elixir";
      ctaWrap.appendChild(btn);
    } else {
      titleEl.textContent =
        state.lang === "ar"
          ? "التسجيل مغلق حالياً"
          : "Recruitment is currently closed";
      descEl.textContent =
        state.lang === "ar"
          ? "التسجيل مغلق حالياً — تابعونا عبر حساباتنا الرسمية لمعرفة موعد فتح باب الانضمام القادم."
          : "Recruitment is currently closed — follow us to catch the next intake.";

      var tgLink = document.createElement("a");
      tgLink.className = "btn btn-forest";
      tgLink.href = CONFIG.socials.telegram;
      tgLink.target = "_blank";
      tgLink.rel = "noopener noreferrer";
      tgLink.textContent =
        state.lang === "ar" ? "تابعنا على تيليغرام" : "Follow on Telegram";
      ctaWrap.appendChild(tgLink);
    }
  }

  function applyStaticTranslations(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n-en]").forEach(function (el) {
      var val = el.getAttribute("data-i18n-" + lang);
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder-en]").forEach(function (el) {
      var ph = el.getAttribute("data-i18n-placeholder-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });

    var enBtn = document.getElementById("lang-en");
    var arBtn = document.getElementById("lang-ar");
    enBtn.classList.toggle("active", lang === "en");
    enBtn.setAttribute("aria-pressed", lang === "en" ? "true" : "false");
    arBtn.classList.toggle("active", lang === "ar");
    arBtn.setAttribute("aria-pressed", lang === "ar" ? "true" : "false");
  }

  function renderAll() {
    applyStaticTranslations(state.lang);
    renderQrBadgeSection();
    renderHeroAndTagline();
    renderEventsHub();
    renderPeopleDirectory();
    renderJoinSection();
  }

  function setLanguage(lang) {
    state.lang = lang === "ar" ? "ar" : "en";
    try {
      localStorage.setItem(CONFIG.langStorageKey, state.lang);
    } catch (_err) {
      // Ignore storage errors
    }
    renderAll();
  }

  function wireControls() {
    document.getElementById("lang-en").addEventListener("click", function () {
      setLanguage("en");
    });
    document.getElementById("lang-ar").addEventListener("click", function () {
      setLanguage("ar");
    });

    // Event filters
    document.querySelectorAll("[data-event-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.eventFilter = btn.getAttribute("data-event-filter") || "all";
        document.querySelectorAll("[data-event-filter]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderEventsHub();
      });
    });

    // Member Pass Lookup & Roster Toggle
    var searchInput = document.getElementById("member-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.memberQuery = searchInput.value || "";
        renderMemberLookup();
      });
    }

    var toggleRosterBtn = document.getElementById("toggle-roster-btn");
    if (toggleRosterBtn) {
      toggleRosterBtn.addEventListener("click", function () {
        state.rosterExpanded = !state.rosterExpanded;
        renderMemberLookup();
      });
    }

    // Badge print & copy link
    document.getElementById("print-badge-btn").addEventListener("click", function () {
      window.print();
    });

    document.getElementById("copy-badge-btn").addEventListener("click", function () {
      var statusEl = document.getElementById("copy-badge-status");
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(url)
          .then(function () {
            statusEl.textContent =
              state.lang === "ar"
                ? "تم نسخ رابط البطاقة بنجاح."
                : "Badge link copied to clipboard.";
          })
          .catch(function () {
            statusEl.textContent = url;
          });
      } else {
        statusEl.textContent = url;
      }
    });

    // Mobile drawer
    var mobileBtn = document.getElementById("mobile-menu-btn");
    var drawer = document.getElementById("mobile-drawer");
    mobileBtn.addEventListener("click", function () {
      var willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      mobileBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Modals
    document.getElementById("map-modal-close").addEventListener("click", closeMapModal);
    document.getElementById("map-modal").addEventListener("click", function (e) {
      if (e.target === this) closeMapModal();
    });

    document.getElementById("lightbox-close").addEventListener("click", closeLightboxModal);
    document.getElementById("lightbox-modal").addEventListener("click", function (e) {
      if (e.target === this) closeLightboxModal();
    });
    document.getElementById("lightbox-map-btn").addEventListener("click", function () {
      if (!state.activeLightboxEvent) return;
      var ev = state.activeLightboxEvent.ev;
      closeLightboxModal();
      openMapModal(localized(ev, "location") || localized(ev, "title"), ev.map_url);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!document.getElementById("map-modal").hidden) closeMapModal();
        if (!document.getElementById("lightbox-modal").hidden) closeLightboxModal();
        if (!drawer.hidden) {
          drawer.hidden = true;
          mobileBtn.setAttribute("aria-expanded", "false");
        }
      }
    });
  }

  function refreshCmsInBackground() {
    if (typeof fetch !== "function" || !CONFIG.cmsApiUrl) return;
    fetch(CONFIG.cmsApiUrl)
      .then(function (res) {
        if (!res.ok) throw new Error("CMS HTTP " + res.status);
        return res.json();
      })
      .then(function (json) {
        var sanitized = Logic.sanitizeCmsPayload(json, FALLBACK);
        state.cms = sanitized;
        saveCachedCms(sanitized);
        renderAll();
      })
      .catch(function () {
        // Silent fallback: cached or offline data already rendered
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var cached = loadCachedCms();
    if (cached) state.cms = cached;
    state.lang = resolveInitialLang();
    wireControls();
    renderAll();
    refreshCmsInBackground();
  });
})();
