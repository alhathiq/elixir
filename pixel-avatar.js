/**
 * ELIXIR (إكسير) — Deterministic 32×32 Pixel-Art Avatar Engine
 * Generates distinct male ('m') and female ('f') silhouettes with pharmacy lab-coat
 * collars, hair/hijab variations, and optional glasses strictly using ELIXIR's 5 brand colors + white.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ElixirPixelAvatar = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var ELIXIR_COLORS = {
    forest: "#1B421E",
    emerald: "#1C8A3D",
    orange: "#F37321",
    amber: "#F79E1B",
    navy: "#0B4364",
    paper: "#FFFFFF"
  };

  // Strict ELIXIR 5-color palettes (+ crisp white highlight/collar)
  // Index 0: Background, 1: Secondary/Skin-Tone Accent, 2: Dark Outline/Hair/Eyes, 3: Highlight/Lab Coat
  var PALETTES = [
    ["#0B4364", "#F79E1B", "#1B421E", "#FFFFFF"], // Teal-Navy bg + Amber face + Forest hair/eyes + White coat
    ["#1C8A3D", "#F79E1B", "#0B4364", "#FFFFFF"], // Emerald bg + Amber face + Navy hair/eyes + White coat
    ["#F37321", "#F79E1B", "#1B421E", "#FFFFFF"], // Burnt Orange bg + Amber face + Forest hair + White coat
    ["#1B421E", "#F37321", "#0B4364", "#FFFFFF"], // Forest bg + Orange accent + Navy hair + White coat
    ["#0B4364", "#1C8A3D", "#1B421E", "#FFFFFF"], // Navy bg + Emerald accent + Forest hair + White coat
    ["#F79E1B", "#1C8A3D", "#0B4364", "#FFFFFF"]  // Amber bg + Emerald accent + Navy hair + White coat
  ];

  function hashString(str) {
    var s = String(str || "elixir");
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seedNum) {
    var a = seedNum >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createEmptyGrid() {
    var g = [];
    for (var y = 0; y < 32; y++) {
      g.push(new Array(32).fill(0));
    }
    return g;
  }

  function setPixel(grid, x, y, val) {
    if (x >= 0 && x < 32 && y >= 0 && y < 32) {
      grid[y][x] = val;
    }
  }

  function fillRect(grid, x0, y0, w, h, val) {
    for (var y = y0; y < y0 + h; y++) {
      for (var x = x0; x < x0 + w; x++) {
        setPixel(grid, x, y, val);
      }
    }
  }

  function fillEllipse(grid, cx, cy, rx, ry, val) {
    for (var y = 0; y < 32; y++) {
      for (var x = 0; x < 32; x++) {
        var nx = (x - cx) / rx;
        var ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) {
          grid[y][x] = val;
        }
      }
    }
  }

  function generateAvatarData(seed, gender) {
    var normGender = String(gender || "").trim().toLowerCase() === "m" ? "m" : "f";
    var seedKey = String(seed || "elixir-member") + "::" + normGender;
    var h = hashString(seedKey);
    var rng = makeRng(h);

    var pal = PALETTES[h % PALETTES.length].slice();
    var style = Math.floor(rng() * 4); // 0..3 hair/hijab styles
    var hasGlasses = rng() > 0.52;
    var smileStyle = Math.floor(rng() * 3);
    var lapelSide = rng() > 0.5 ? 1 : -1;
    var bgDotPattern = rng() > 0.5;

    var grid = createEmptyGrid();

    // Subtle geometric pharmacy corner motif on background (pixel arch / dots)
    if (bgDotPattern) {
      setPixel(grid, 2, 2, 1);
      setPixel(grid, 3, 2, 1);
      setPixel(grid, 2, 3, 1);
      setPixel(grid, 29, 2, 1);
      setPixel(grid, 28, 2, 1);
      setPixel(grid, 29, 3, 1);
    }

    // Shoulders & Lab Coat (pharmacy student identity)
    for (var sy = 23; sy < 32; sy++) {
      var halfSpan = 8 + Math.floor((sy - 23) * 0.85);
      for (var sx = 16 - halfSpan; sx <= 15 + halfSpan; sx++) {
        if (sx >= 1 && sx <= 30) {
          // Crisp white lab coat body (color 3) with inner shirt accent (color 2 / 1)
          grid[sy][sx] = 3;
        }
      }
    }

    // Inner V-neck shirt & pharmacy lapel details
    for (var ly = 23; ly < 32; ly++) {
      var vHalf = Math.max(0, 3 - Math.floor((ly - 23) / 2));
      for (var lx = 16 - vHalf; lx <= 15 + vHalf; lx++) {
        grid[ly][lx] = 2;
      }
      // Collar fold line
      if (ly >= 24 && ly <= 29) {
        setPixel(grid, 16 - vHalf - 1, ly, 1);
        setPixel(grid, 15 + vHalf + 1, ly, 1);
      }
    }
    // Pocket / capsule pin on lab coat
    var pinX = lapelSide > 0 ? 21 : 9;
    fillRect(grid, pinX, 27, 2, 2, 1);
    setPixel(grid, pinX, 29, 2);

    // Neck
    fillRect(grid, 14, 20, 4, 4, 1);
    // Subtle chin shadow
    fillRect(grid, 14, 20, 4, 1, 2);

    if (normGender === "f") {
      if (style === 0 || style === 1) {
        // Hijab silhouette: rich layered dome & shoulder drape
        fillEllipse(grid, 15.5, 13.5, 8.2, 9.2, 2);
        // Drape onto shoulders
        fillEllipse(grid, 15.5, 22.5, 8.6, 4.5, 2);
        // Hijab inner trim (color 1 accent)
        fillEllipse(grid, 15.5, 13.5, 6.4, 7.2, 1);
        // Face cutout
        fillEllipse(grid, 15.5, 13.8, 5.1, 5.8, 1);
        // White hijab under-cap band at forehead
        fillRect(grid, 12, 8, 8, 1, 3);
        if (style === 1) {
          // Subtle scarf clasp pin on shoulder drape
          setPixel(grid, 10, 20, 3);
          setPixel(grid, 10, 21, 1);
        }
      } else if (style === 2) {
        // Wavy shoulder-length hair
        fillEllipse(grid, 15.5, 13, 8.0, 8.2, 2);
        fillRect(grid, 8, 14, 3, 11, 2);
        fillRect(grid, 21, 14, 3, 11, 2);
        // Face
        fillEllipse(grid, 15.5, 13.8, 5.4, 5.8, 1);
        // Bangs & headband
        fillRect(grid, 11, 8, 10, 2, 2);
        fillRect(grid, 10, 9, 12, 1, 3);
        setPixel(grid, 11, 10, 2);
        setPixel(grid, 20, 10, 2);
      } else {
        // High bun hairstyle
        fillEllipse(grid, 15.5, 5.5, 3.4, 2.8, 2);
        fillRect(grid, 13, 7, 6, 1, 3); // hair tie
        fillEllipse(grid, 15.5, 13.2, 7.0, 6.8, 2);
        fillEllipse(grid, 15.5, 13.8, 5.4, 5.8, 1);
        fillRect(grid, 11, 8, 9, 2, 2);
      }
    } else {
      // Male hair variations
      if (style === 0) {
        // Short neat crop
        fillEllipse(grid, 15.5, 11.5, 6.8, 5.8, 2);
        fillEllipse(grid, 15.5, 14.2, 5.5, 5.8, 1);
        fillRect(grid, 11, 8, 10, 2, 2);
        setPixel(grid, 12, 10, 2);
        setPixel(grid, 19, 10, 2);
      } else if (style === 1) {
        // Side-parted hair
        fillEllipse(grid, 15.5, 11.2, 7.2, 5.8, 2);
        fillEllipse(grid, 15.5, 14.2, 5.5, 5.8, 1);
        fillRect(grid, 10, 8, 11, 2, 2);
        fillRect(grid, 10, 10, 4, 2, 2);
        setPixel(grid, 14, 10, 2);
      } else if (style === 2) {
        // Curly voluminous top
        fillEllipse(grid, 15.5, 10.0, 7.6, 5.6, 2);
        setPixel(grid, 10, 6, 2);
        setPixel(grid, 14, 5, 2);
        setPixel(grid, 18, 5, 2);
        setPixel(grid, 21, 6, 2);
        fillEllipse(grid, 15.5, 14.2, 5.5, 5.8, 1);
        fillRect(grid, 11, 9, 10, 2, 2);
      } else {
        // Fade + trimmed beard jawline
        fillEllipse(grid, 15.5, 11.2, 6.5, 5.4, 2);
        fillEllipse(grid, 15.5, 14.2, 5.5, 5.8, 1);
        fillRect(grid, 11, 8, 10, 2, 2);
        // Beard along jaw
        fillRect(grid, 11, 17, 1, 2, 2);
        fillRect(grid, 20, 17, 1, 2, 2);
        fillRect(grid, 12, 19, 8, 1, 2);
      }
      // Male ears
      fillRect(grid, 9, 13, 1, 3, 1);
      fillRect(grid, 22, 13, 1, 3, 1);
    }

    // Eyes (rows 13-14)
    setPixel(grid, 13, 13, 2);
    setPixel(grid, 13, 14, 2);
    setPixel(grid, 18, 13, 2);
    setPixel(grid, 18, 14, 2);
    // Crisp eye glint
    setPixel(grid, 13, 13, 3);
    setPixel(grid, 18, 13, 3);

    // Eyebrows
    fillRect(grid, 12, 11, 3, 1, 2);
    fillRect(grid, 17, 11, 3, 1, 2);

    // Optional Glasses
    if (hasGlasses) {
      // Left & right rectangular pixel frames using dark color 2 & bridge
      fillRect(grid, 11, 12, 4, 1, 2);
      fillRect(grid, 11, 15, 4, 1, 2);
      setPixel(grid, 11, 13, 2);
      setPixel(grid, 11, 14, 2);
      setPixel(grid, 14, 13, 2);
      setPixel(grid, 14, 14, 2);

      fillRect(grid, 17, 12, 4, 1, 2);
      fillRect(grid, 17, 15, 4, 1, 2);
      setPixel(grid, 17, 13, 2);
      setPixel(grid, 17, 14, 2);
      setPixel(grid, 20, 13, 2);
      setPixel(grid, 20, 14, 2);

      // Bridge
      fillRect(grid, 15, 13, 2, 1, 2);
    }

    // Nose hint
    setPixel(grid, 15, 15, 2);

    // Smile
    if (smileStyle === 0) {
      fillRect(grid, 14, 17, 4, 1, 3);
      setPixel(grid, 13, 17, 2);
      setPixel(grid, 18, 17, 2);
    } else if (smileStyle === 1) {
      fillRect(grid, 14, 17, 4, 1, 2);
    } else {
      fillRect(grid, 14, 17, 3, 1, 2);
      setPixel(grid, 17, 16, 2);
    }

    var rows = [];
    for (var r = 0; r < 32; r++) {
      rows.push(grid[r].join(""));
    }

    return {
      gender: normGender,
      style: style,
      hasGlasses: hasGlasses,
      pal: pal,
      rows: rows
    };
  }

  /**
   * Renders a 32x32 pixel portrait onto a <canvas> with crisp integer cell sizing
   * and an interactive diagonal palette-swap wave on hover/focus/click.
   */
  function mountPortraitCanvas(canvas, seed, gender) {
    if (!canvas || typeof canvas.getContext !== "function") return null;

    var data = generateAvatarData(seed, gender);
    var rows = data.rows;
    var pal = data.pal;

    var swapped = false;
    var waveDir = 0; // 1 = forward swap, -1 = reverse back
    var waveStart = 0;
    var rafId = 0;
    var lastCssSize = 0;

    function prefersReducedMotion() {
      return (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }

    function sizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      var cssSize = Math.round(rect.width) || 128;
      if (cssSize === lastCssSize) return;
      lastCssSize = cssSize;
      var dpr = Math.min((typeof window !== "undefined" && window.devicePixelRatio) || 1, 2);
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);
      var ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
    }

    function draw(now) {
      sizeCanvas();
      var ctx = canvas.getContext("2d");
      if (!ctx || lastCssSize <= 0) return;

      var size = lastCssSize;
      var cell = Math.max(1, Math.floor(size / 32));
      var gridPx = cell * 32;
      var ox = Math.floor((size - gridPx) / 2);
      var oy = Math.floor((size - gridPx) / 2);

      var waveElapsed = 0;
      var animDone = true;

      if (waveDir !== 0) {
        waveElapsed = now - waveStart;
        if (waveElapsed < 320) {
          animDone = false;
        } else {
          swapped = waveDir === 1;
          waveDir = 0;
        }
      }

      // Base background
      ctx.fillStyle = swapped ? pal[1] : pal[0];
      ctx.fillRect(0, 0, size, size);

      for (var y = 0; y < 32; y++) {
        var row = rows[y];
        var runStart = 0;
        var runIdx = -1;

        for (var x = 0; x <= 32; x++) {
          var idx = 0;
          if (x < 32) {
            idx = Number(row[x]) || 0;
            var isSwapped = swapped;
            if (waveDir !== 0) {
              var threshold = ((x + y) / 62) * 320;
              isSwapped = waveDir === 1 ? waveElapsed >= threshold : waveElapsed < threshold;
            }
            if (isSwapped && (idx === 0 || idx === 1)) {
              idx = idx === 0 ? 1 : 0;
            }
          }

          if (x === 0) {
            runIdx = idx;
            runStart = 0;
          } else if (x === 32 || idx !== runIdx) {
            ctx.fillStyle = pal[runIdx];
            ctx.fillRect(ox + runStart * cell, oy + y * cell, (x - runStart) * cell, cell);
            runStart = x;
            runIdx = idx;
          }
        }
      }

      if (!animDone) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    }

    function triggerWave(targetSwapped) {
      if (prefersReducedMotion()) {
        swapped = targetSwapped;
        waveDir = 0;
        draw(performance.now());
        return;
      }
      waveDir = targetSwapped ? 1 : -1;
      waveStart = performance.now();
      if (!rafId) {
        rafId = requestAnimationFrame(draw);
      }
    }

    var onEnter = function () {
      triggerWave(true);
    };
    var onLeave = function () {
      triggerWave(false);
    };
    var onToggle = function () {
      triggerWave(!swapped);
    };

    canvas.addEventListener("mouseenter", onEnter);
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("focus", onEnter);
    canvas.addEventListener("blur", onLeave);
    canvas.addEventListener("click", onToggle);

    draw(typeof performance !== "undefined" ? performance.now() : 0);

    return {
      data: data,
      redraw: function () {
        lastCssSize = 0;
        draw(typeof performance !== "undefined" ? performance.now() : 0);
      },
      destroy: function () {
        if (rafId) cancelAnimationFrame(rafId);
        canvas.removeEventListener("mouseenter", onEnter);
        canvas.removeEventListener("mouseleave", onLeave);
        canvas.removeEventListener("focus", onEnter);
        canvas.removeEventListener("blur", onLeave);
        canvas.removeEventListener("click", onToggle);
      }
    };
  }

  return {
    ELIXIR_COLORS: ELIXIR_COLORS,
    PALETTES: PALETTES,
    hashString: hashString,
    generateAvatarData: generateAvatarData,
    mountPortraitCanvas: mountPortraitCanvas
  };
});
