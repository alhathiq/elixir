/**
 * ELIXIR (إكسير) — Hand-Crafted 32×32 Editorial Pixel-Art Avatar Engine
 * 12 sculpted bust archetypes (6 female, 6 male) with high-contrast ELIXIR
 * 5-color palettes (+ crisp paper white), clean eyewear, and hover color wave.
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

  // High-contrast poster palettes strictly using ELIXIR's 5 brand colors + crisp white.
  // Indices: [0: bg, 1: skin, 2: hair/hijab, 3: highlight/collar, 4: coat/accent, 5: featureInk, 6: hoverBg]
  var PALETTES = [
    // 0: Emerald poster · Amber skin · Deep Navy hair · White shirt · Orange coat
    ["#1C8A3D", "#F79E1B", "#0B4364", "#FFFFFF", "#F37321", "#1B421E", "#F37321"],
    // 1: Burnt Orange poster · Amber skin · Deep Forest hair · White shirt · Deep Navy coat
    ["#F37321", "#F79E1B", "#1B421E", "#FFFFFF", "#0B4364", "#1B421E", "#1C8A3D"],
    // 2: Warm Amber poster · Burnt Orange skin · Deep Forest hair · White collar · Deep Navy coat
    ["#F79E1B", "#F37321", "#1B421E", "#FFFFFF", "#0B4364", "#1B421E", "#1C8A3D"],
    // 3: Deep Teal-Navy poster · Warm Amber skin · Crisp White hijab/hair · Emerald shirt · Burnt Orange coat
    ["#0B4364", "#F79E1B", "#FFFFFF", "#F37321", "#1C8A3D", "#1B421E", "#1B421E"],
    // 4: Emerald poster · Burnt Orange skin · Deep Navy hair · White collar · Warm Amber coat
    ["#1C8A3D", "#F37321", "#0B4364", "#FFFFFF", "#F79E1B", "#1B421E", "#0B4364"],
    // 5: Deep Forest poster · Warm Amber skin · Burnt Orange hair · White shirt · Deep Navy coat
    ["#1B421E", "#F79E1B", "#F37321", "#FFFFFF", "#0B4364", "#1B421E", "#0B4364"]
  ];

  // 12 sculpted 32x32 pixel-art busts (2px floating frame margin around bust):
  // '.' = 0 (bg), 'S' = 1 (skin), 'H' = 2 (hair/hijab),
  // 'W' = 3 (highlight/collar), 'A' = 4 (coat/accent), 'E' = 5 (eye/brow/mouth ink)
  // Face center line sits strictly between cols 15 & 16 (face 10..21 = 12px, eyes 12..13 & 18..19).
  var FEMALE_TEMPLATES = [
    // F0: Graceful Framed Hijab + Clean Oval Jaw + Tailored V-Collar Coat
    [
      "................................",
      "................................",
      "................................",
      "............HHHHHHHH............",
      "..........HHHHHHHHHHHH..........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHHHHWWWHHHHHH........",
      "........HHHHHSSSSSSHHHHH........",
      ".......HHHHSSSSSSSSSSHHHH.......",
      ".......HHHHSSEESSSSEESHHH.......",
      ".......HHHHSSSSSSSSSSSHHH.......",
      ".......HHHHSSEESSSSEESHHH.......",
      ".......HHHHSSEWSSSSEWSHHH.......",
      ".......HHHHSSSSSESSSSSHHH.......",
      "........HHHSSSSSSSSSSHHH........",
      "........HHHHSSSEESSSHHHH........",
      ".........HHHHSSSSSSHHHH.........",
      "........HHHHHHSSSSHHHHHH........",
      ".......HHHHHHHHHHHHHHHHHH.......",
      "......HHHHHHHHHHHHHHHHHHHH......",
      "......HHHHHHHHWWWWHHHHHHHH......",
      ".....AAAAAAHHHWWWWHHHAAAAAA.....",
      ".....AAAAAAAWHWWWWHWAAAAAAA.....",
      "....AAAAAAAAAWWWWWAAAAAAAAA.....",
      "....AAAAAAAAAASWWWSAAAAAAAAA....",
      "....AAAAAWAAAAASWSAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // F1: 3/4 Angle Side-Swept Long Hair (Editorial Profile)
    [
      "................................",
      "................................",
      "................................",
      ".............HHHHHHHH...........",
      "...........HHHHHHHHHHHH.........",
      "..........HHHHHHHHHHHHHH........",
      ".........HHHHHHHHHHHHHHHH.......",
      ".........HHHHHWWSSSHHHHHH.......",
      ".........HHHHSSSSSSSSSHHH.......",
      ".........HHHSSSEESSSSEHHH.......",
      "........HHHHSSSSSSSSSSSHH.......",
      "........HHHHSSSEESSSSEESH.......",
      "........HHHHSSSEWSSSSEWSH.......",
      "........HHHHSSSSSSESSSSSH.......",
      "........HHHHSSSSSSSEESSSH.......",
      "........HHHHHSSSSSSSSSSH........",
      "........HHHHHSSSEEEESSSH........",
      "........HHHHHHHSSSSSSS..........",
      "........HHHHHHHSSSSSS...........",
      ".......HHHHHHHHSSSSS............",
      ".......HHHHHHHSSSSSS............",
      ".......HHHHHHSSWWWSSS...........",
      "......HHHHHHHAAWWWAAAA..........",
      ".....HHHHHHHAAAAWWAAAAA.........",
      "....HHHHHHHHAAAAWWAAAAAA........",
      "....HHHHHHHAAAAAAAAAAAAAA.......",
      "....HHHHHHAAAAAAAAAAAAAAA.......",
      "....HHHHHHAAAAAWAAAAAAAAA.......",
      "....HHHHHHAAAAAAAAAAAAAAA.......",
      ".....HHHHAAAAAAAAAAAAAAAA.......",
      "................................",
      "................................"
    ],
    // F2: High Top Bun + Hoop Earrings + Open Collar
    [
      "................................",
      ".............HHHHHH.............",
      "............HHHHHHHH............",
      "............HHHHHHHH............",
      ".............WWWWWW.............",
      "...........HHHHHHHHHH...........",
      "..........HHHHHHHHHHHH..........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHSSSSSSSSHHHH........",
      "........HHSSEESSSSEESSHH........",
      "........HHSSSSSSSSSSSSHH........",
      "........HHSSEESSSSEESSHH........",
      "........HHSSEWSSSSEWSSHH........",
      ".......SHHHSSSSSESSSSSSHS.......",
      ".......SHHHSSSSSEESSSSHHS.......",
      ".......W.HHSSSSSSSSSSSH.W.......",
      ".......W.HHHSSEEEESSHHH.W.......",
      "........W....SSSSSS....W........",
      ".............SSSSSS.............",
      "..............SSSS..............",
      "..............SSSS..............",
      "............WWSSSSWW............",
      "..........AAAWSSSSWAAA..........",
      "........AAAAAWSSSSWAAAAA........",
      ".......AAAAAAAWSSWAAAAAAA.......",
      "......AAAAAAAAAWWAAAAAAAAA......",
      ".....AAAAAAAAAAWWAAAAAAAAAA.....",
      ".....AAAAAWAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // F3: Parted Wavy Bob + Hair Shine Streak + Tailored Blazer
    [
      "................................",
      "................................",
      "................................",
      "...........HHHHHHHHHH...........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHWWWHHHHHHHHH........",
      ".......HHHHHHHHHHHHHHHHHH.......",
      ".......HHHHSSSSSSSSSSHHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSEWSSSSEWSSHHH.......",
      ".......HHHSSSSSESSSSSSHHH.......",
      ".......HHHSSSSSEESSSSSHHH.......",
      ".......HHHHSSSSSSSSSSHHHH.......",
      ".......HHHHHSSEEEESSSHHHH.......",
      ".......HHHHHHSSSSSSHHHHHH.......",
      ".......HHHHHHSSSSSSHHHHHH.......",
      "........HHHHHSSSSSSHHHHH........",
      "........HHHHWWSSSSWWHHHH........",
      "........HHHAAWSSSSWAAHHH........",
      ".......AAAAAWWSSSSWWAAAAA.......",
      "......AAAAAAAWSSSSWAAAAAAA......",
      ".....AAAAAAAAAWSSWAAAAAAAAA.....",
      ".....AAAAAAAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAWWAAAAAAAAAAA....",
      "....AAAAAAWAAAAWWAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // F4: 3/4 Angle Soft Draped Hijab + Clean Side Sweep + Tailored Blazer
    [
      "................................",
      "................................",
      "................................",
      ".............HHHHHHHH...........",
      "...........HHHHHHHHHHHH.........",
      "..........HHHHHHHHHHHHHH........",
      ".........HHHHHHHWWSHHHHHH.......",
      ".........HHHHHSSSSSSSHHHH.......",
      ".........HHHHSSSSSSSSSHHH.......",
      ".........HHHSSSEESSSSEHHH.......",
      "........HHHHSSSSSSSSSSSSH.......",
      "........HHHHSSSEESSSSEESH.......",
      "........HHHHSSSEWSSSSEWSH.......",
      "........HHHHSSSSSSESSSSSH.......",
      "........HHHHHSSSSSSSSSSH........",
      "........HHHHHHSSSEESSSH.........",
      "........HHHHHHHSSSSSSS..........",
      "........HHHHHHHHSSSSS...........",
      ".......HHHHHHHHHHHHHHHH.........",
      "......HHHHHHHHHHHHHHHHHH........",
      "......HHHHHHHHHHHHHHWWW.........",
      ".....AAAAAAHHHHHHHHWWAA.........",
      ".....AAAAAAAAHHHHHWWAAAA........",
      "....AAAAAAAAAAHHHWWAAAAAA.......",
      "....AAAAAAAAAAAAWWAAAAAAAA......",
      "....AAAAAWAAAAAAAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "................................",
      "................................"
    ],
    // F5: Lush Textured Afro + Stud Earrings + Crisp Collar
    [
      "................................",
      "................................",
      ".........HHHHHHHHHHHHHH.........",
      ".......HHHHHHHHHHHHHHHHHH.......",
      "......HHHHHHHHHHHHHHHHHHHH......",
      ".....HHHHHHHHHHHHHHHHHHHHHH.....",
      ".....HHHHHHHHHHHHHHHHHHHHHH.....",
      "....HHHHHHHSSSSSSSSSSHHHHHHH....",
      "....HHHHHHSSSSSSSSSSSSHHHHHH....",
      "....HHHHHHSSEESSSSEESSHHHHHH....",
      "....HHHHHHSSSSSSSSSSSSHHHHHH....",
      "....HHHHHHSSEESSSSEESSHHHHHH....",
      "....HHHHHHSSEWSSSSEWSSHHHHHH....",
      "....HHHHSHSSSSSESSSSSSHSHHHH....",
      ".....HHHWHSSSSSEESSSSSWHHHH.....",
      ".....HHHHHSSSSSSSSSSSSHHHHH.....",
      "......HHHHHSSEEEESSSSHHHH.......",
      ".......HHHHHHSSSSSSSHHHH........",
      "............SSSSSS..............",
      "............SSSSSS..............",
      "..........WWWWSSWWWW............",
      "........AAAAWWSSWWAAAA..........",
      ".......AAAAAAWSSWAAAAAA.........",
      "......AAAAAAAAWWAAAAAAAA........",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      "....AAAAAAWAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ]
  ];

  var MALE_TEMPLATES = [
    // M0: 3/4 Angle Fade + Trimmed Beard + Open Collar Coat
    [
      "................................",
      "................................",
      "................................",
      "...........HHHHHHHHHH...........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHHHHHHHHHHHHH........",
      "........HHHHHSSSSSSSSSHH........",
      "........HHHHSSSSSSSSSSSH........",
      "........HHHSSSEESSSSEESH........",
      "........HHHSSSSSSSSSSSSH........",
      "........HHHSSSEESSSSEESH........",
      "........HHHSSSEWSSSSEWSH........",
      "........HHSSSSSSSSSSESSS........",
      "........HHSSSSSSSSSSEESS........",
      "........HHHSSSHHHHHHHSSH........",
      "........HHHHSHHEEEESHHHH........",
      "........HHHHHHHHHHHHHHHH........",
      ".........HHHHHHHHHHHHHH.........",
      "..........HHHHHHHHHHHH..........",
      "...........SSSSSSSHHH...........",
      "..........WWSSSSSSWW............",
      "........AAAWSSSSSSWAAA..........",
      ".......AAAAWWSSSSWWAAAA.........",
      "......AAAAAAWWSSWWAAAAAA........",
      ".....AAAAAAAAWWWWAAAAAAAA.......",
      ".....AAAAAAAAAWWAAAAAAAAA.......",
      "....AAAAAAWAAAWWAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "....AAAAAAAAAAAAAAAAAAAAAA......",
      "................................",
      "................................"
    ],
    // M1: Center-Parted Textured Hair + Sharp Jawline + High Collar
    [
      "................................",
      "................................",
      "................................",
      "..........HHHHHHHHHHHH..........",
      "........HHHHHHHHHHHHHHHH........",
      ".......HHHHHHHHSSHHHHHHHH.......",
      ".......HHHHHHSSSSSSHHHHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSEWSSSSEWSSHHH.......",
      "......SHHHSSSSSESSSSSSHHHS......",
      "......SHHHSSSSSEESSSSSHHHS......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      "........HHSSEEEESSSSSSHH........",
      ".........HHHSSSSSSSSHHH.........",
      "............SSSSSS..............",
      "............SSSSSS..............",
      "..........WWWWSSWWWW............",
      "........AAAWWWSSWWWAAA..........",
      ".......AAAAAWWSSWWAAAAA.........",
      "......AAAAAAAWSSWAAAAAAA........",
      ".....AAAAAAAAAWWAAAAAAAAA.......",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      "....AAAAAAWAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // M2: Curly Top Volume + Crisp Collar + Lapel Pin
    [
      "................................",
      "................................",
      "...........HHHHHHHHHH...........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHHHHHHHHHHHHH........",
      ".......HHHHHHHHHHHHHHHHHH.......",
      ".......HHHHHHWWWHHHHHHHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSEWSSSSEWSSHHH.......",
      "......SHHHSSSSSESSSSSSHHHS......",
      "......SHHHSSSSSEESSSSSHHHS......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      "........HHSSEEEESSSSSSHH........",
      ".........HHHSSSSSSSSHHH.........",
      "............SSSSSS..............",
      "...........WWSSSSWW.............",
      "..........AAWWSSWWAA............",
      "........AAAAAWSSWAAAAA..........",
      ".......AAAAAAAWWAAAAAAA.........",
      "......AAAAAAAAWWAAAAAAAA........",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      "....AAAAAAWAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // M3: Neat Side-Part + Clean Shaven + Lab Blazer
    [
      "................................",
      "................................",
      "................................",
      "..........HHHHHHHHHHHH..........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHHHHHHHHHHHHH........",
      "........HHHHHHSSSSSSSSHH........",
      "........HHHHSSSSSSSSSSSH........",
      "........HHHSSSSSSSSSSSSHH.......",
      "........HHHSSEESSSSEESHHH.......",
      "........HHHSSSSSSSSSSSSHH.......",
      "........HHHSSEESSSSEESHHH.......",
      "........HHHSSEWSSSSEWSHHH.......",
      ".......SHHHSSSSSESSSSSSHS.......",
      ".......SHHHSSSSSEESSSSSHS.......",
      "........HHHSSSSSSSSSSSSHH.......",
      ".........HHSSEEEESSSSSSH........",
      "..........HHHSSSSSSSSHH.........",
      "............SSSSSS..............",
      "............SSSSSS..............",
      "..........WWSSSSSSWW............",
      "........AAAWWWSSWWWAAA..........",
      ".......AAAAAWWSSWWAAAAA.........",
      "......AAAAAAAWSSWAAAAAAA........",
      ".....AAAAAAAAAWWAAAAAAAAA.......",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      "....AAAAAAWAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // M4: Tight Buzz Cut + Mustache & Goatee + Medical Scrubs
    [
      "................................",
      "................................",
      "................................",
      "................................",
      "...........HHHHHHHHHH...........",
      "..........HHHHHHHHHHHH..........",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHSSSSSSSSSSHHH........",
      "........HHHSSSSSSSSSSHHH........",
      "........HHHSSEESSSSEESHH........",
      "........HHHSSSSSSSSSSSHH........",
      "........HHHSSEESSSSEESHH........",
      "........HHHSSEWSSSSEWSHH........",
      ".......SHHHSSSSSESSSSSSHS.......",
      ".......SHHHSSSSSEESSSSSHS.......",
      "........HHHSSSHHHHHHHSHH........",
      "........HHHSHEEEESSSSSHH........",
      ".........HHHSSSHHHHSSSH.........",
      "...........SSSSHHHHSSS..........",
      "............SSSSSSSS............",
      "...........WWSSSSSSWW...........",
      ".........AAAAWWSSWWAAAA.........",
      ".......AAAAAAAWWAAAAAAAA........",
      "......AAAAAAAAWWAAAAAAAAA.......",
      ".....AAAAAAAAAAWWAAAAAAAAAA.....",
      ".....AAAAAAAAAAWWAAAAAAAAAA.....",
      "....AAAAAAWAAAAWWAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ],
    // M5: Curly Fringe + Broad Shoulders + Open Lab Coat
    [
      "................................",
      "................................",
      "................................",
      ".........HHHHHHHHHHHHHH.........",
      "........HHHHHHHHHHHHHHHH........",
      ".......HHHHHHHHHHHHHHHHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSSHHSSHHSSSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      ".......HHHSSEESSSSEESSHHH.......",
      ".......HHHSSEWSSSSEWSSHHH.......",
      "......SHHHSSSSSESSSSSSHHHS......",
      "......SHHHSSSSSEESSSSSHHHS......",
      ".......HHHSSSSSSSSSSSSHHH.......",
      "........HHSSEEEESSSSSSHH........",
      ".........HHHSSSSSSSSHHH.........",
      "............SSSSSS..............",
      "............SSSSSS..............",
      "..........WWSSSSSSWW............",
      "........AAAWWSSSSWWAAA..........",
      ".......AAAAAWWSSWWAAAAA.........",
      "......AAAAAAAWSSWAAAAAAA........",
      ".....AAAAAAAAAWWAAAAAAAAA.......",
      ".....AAAAAAAAAAWWAAAAAAAAA......",
      "....AAAAAAWAAAAWWAAAAAAAAAA.....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "....AAAAAAAAAAAAAAAAAAAAAAAA....",
      "................................",
      "................................"
    ]
  ];

  // Center mouth cleanly at cols 14..17 on M1/M2/M3/M5
  MALE_TEMPLATES[1][16] = "........HHHSSSEEEESSSSHH........";
  MALE_TEMPLATES[2][16] = "........HHHSSSEEEESSSSHH........";
  MALE_TEMPLATES[3][16] = ".........HHSSSEEEESSSSS.........";
  MALE_TEMPLATES[5][16] = "........HHHSSSEEEESSSSHH........";

  var CHAR_MAP = {
    ".": 0,
    "S": 1,
    "H": 2,
    "W": 3,
    "A": 4,
    "E": 5
  };

  function hashString(str) {
    var s = String(str || "elixir");
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mixHash(h) {
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }

  function drawFrameBox(grid, x0, y0, w, h, pupilDx, frameIdx, skinIdx) {
    for (var x = x0; x < x0 + w; x++) {
      grid[y0][x] = frameIdx;
      grid[y0 + h - 1][x] = frameIdx;
    }
    for (var y = y0 + 1; y < y0 + h - 1; y++) {
      grid[y][x0] = frameIdx;
      grid[y][x0 + w - 1] = frameIdx;
      for (var ix = x0 + 1; ix < x0 + w - 1; ix++) {
        grid[y][ix] = skinIdx;
      }
    }
    // Single crisp 1x2 pupil centered inside open skin-toned lens
    grid[y0 + 1][x0 + pupilDx] = frameIdx;
    grid[y0 + 2][x0 + pupilDx] = frameIdx;
  }

  function overlayGlasses(grid, gender, style) {
    var frameIdx = 5; // E (dark feature ink)
    var skinIdx = 1;  // S (open clear lens skin)

    if (gender === "f" && (style === 1 || style === 4)) {
      // 3/4 female templates (F1, F4): eyes at cols 15..16 & 21..22, rows 11..12
      var topF = 10;
      // Clear brows & original eye band inside face window so nothing protrudes
      for (var fx = 12; fx <= 22; fx++) {
        if (grid[topF - 1][fx] === frameIdx) grid[topF - 1][fx] = skinIdx;
        if (grid[topF + 1][fx] === frameIdx) grid[topF + 1][fx] = skinIdx;
        if (grid[topF + 2][fx] === frameIdx) grid[topF + 2][fx] = skinIdx;
      }
      // Clear row 13 nose tip above row 14 nose so frame never collides with nose
      if (grid[13][18] === frameIdx) grid[13][18] = skinIdx;
      if (grid[13][19] === frameIdx) grid[13][19] = skinIdx;
      // Ensure clean lower nose mark at row 14
      grid[14][19] = frameIdx;

      drawFrameBox(grid, 13, topF, 5, 4, 2, frameIdx, skinIdx);
      drawFrameBox(grid, 19, topF, 4, 4, 2, frameIdx, skinIdx);
      grid[topF + 1][18] = frameIdx; // bridge
      if (grid[topF + 1][12] === skinIdx) grid[topF + 1][12] = frameIdx; // temple arm
      return;
    }

    if (gender === "m" && style === 0) {
      // 3/4 male template (M0): eyes at cols 14..15 & 20..21, rows 10..11
      var topM = 9;
      for (var mx = 11; mx <= 21; mx++) {
        if (grid[topM - 1][mx] === frameIdx) grid[topM - 1][mx] = skinIdx;
        if (grid[topM + 1][mx] === frameIdx) grid[topM + 1][mx] = skinIdx;
        if (grid[topM + 2][mx] === frameIdx) grid[topM + 2][mx] = skinIdx;
      }
      if (grid[12][17] === frameIdx) grid[12][17] = skinIdx;
      if (grid[13][20] === frameIdx) grid[13][20] = skinIdx;
      if (grid[13][21] === frameIdx) grid[13][21] = skinIdx;
      grid[13][18] = frameIdx;

      drawFrameBox(grid, 12, topM, 5, 4, 2, frameIdx, skinIdx);
      drawFrameBox(grid, 18, topM, 4, 4, 2, frameIdx, skinIdx);
      grid[topM + 1][17] = frameIdx;
      if (grid[topM + 1][11] === skinIdx) grid[topM + 1][11] = frameIdx;
      return;
    }

    // Front-facing templates (F0, F2, F3, F5, M1..M5): eyes at 12..13 & 18..19, rows 11..12
    var topY = 10;
    for (var x = 10; x <= 21; x++) {
      if (grid[topY - 1][x] === frameIdx) grid[topY - 1][x] = skinIdx;
      if (grid[topY + 1][x] === frameIdx) grid[topY + 1][x] = skinIdx;
      if (grid[topY + 2][x] === frameIdx) grid[topY + 2][x] = skinIdx;
    }

    drawFrameBox(grid, 10, topY, 5, 4, 2, frameIdx, skinIdx);
    drawFrameBox(grid, 17, topY, 5, 4, 2, frameIdx, skinIdx);
    grid[topY + 1][15] = frameIdx;
    grid[topY + 1][16] = frameIdx;
  }

  function generateAvatarData(seed, gender) {
    var normGender = String(gender || "").trim().toLowerCase() === "m" ? "m" : "f";
    var seedKey = String(seed || "elixir-member") + "::" + normGender;
    var h1 = hashString(seedKey);
    var h2 = mixHash(h1 ^ 0x9e3779b9);
    var h3 = mixHash(h2 ^ 0x517cc1b7);

    var templates = normGender === "m" ? MALE_TEMPLATES : FEMALE_TEMPLATES;
    var style = h1 % templates.length;
    var palRaw = PALETTES[h2 % PALETTES.length];
    var pal = palRaw.slice(0, 6);
    var hoverBg = palRaw[6];
    var hasGlasses = (h3 & 7) < 3 && !(normGender === "f" && (style === 1 || style === 4));

    var tpl = templates[style];
    var grid = [];
    for (var y = 0; y < 32; y++) {
      var line = tpl[y] || "";
      var rowArr = new Array(32);
      for (var x = 0; x < 32; x++) {
        var ch = line.charAt(x) || ".";
        rowArr[x] = CHAR_MAP[ch] !== undefined ? CHAR_MAP[ch] : 0;
      }
      grid.push(rowArr);
    }

    if (hasGlasses) {
      overlayGlasses(grid, normGender, style);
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
      hoverBg: hoverBg,
      rows: rows
    };
  }

  /**
   * Renders a crisp 32x32 pixel portrait onto a <canvas> with edge-to-edge scaling
   * and an interactive diagonal ELIXIR palette-swap wave on hover/focus/click.
   */
  function mountPortraitCanvas(canvas, seed, gender) {
    if (!canvas || typeof canvas.getContext !== "function") return null;

    var data = generateAvatarData(seed, gender);
    var rows = data.rows;
    var pal = data.pal;
    var hoverBg = data.hoverBg || pal[4];

    var swapped = false;
    var waveDir = 0;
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
      var cssSize = Math.round(rect.width) || 160;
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

    function colorForIndex(idx, isSwapped) {
      if (!isSwapped) return pal[idx];
      if (idx === 0) return hoverBg;
      if (idx === 4) return pal[0];
      return pal[idx];
    }

    function draw(now) {
      sizeCanvas();
      var ctx = canvas.getContext("2d");
      if (!ctx || lastCssSize <= 0) return;

      var size = lastCssSize;
      ctx.fillStyle = swapped ? hoverBg : pal[0];
      ctx.fillRect(0, 0, size, size);

      for (var y = 0; y < 32; y++) {
        var py = Math.floor((y * size) / 32);
        var ph = Math.ceil(((y + 1) * size) / 32) - py;
        var row = rows[y];

        for (var x = 0; x < 32; x++) {
          var idx = Number(row[x]) || 0;
          var isSwapped = swapped;
          if (waveDir !== 0) {
            var waveElapsed = now - waveStart;
            var threshold = ((x + y) / 62) * 300;
            isSwapped = waveDir === 1 ? waveElapsed >= threshold : waveElapsed < threshold;
          }
          if (!isSwapped && idx === 0) continue;
          var px = Math.floor((x * size) / 32);
          var pw = Math.ceil(((x + 1) * size) / 32) - px;
          ctx.fillStyle = colorForIndex(idx, isSwapped);
          ctx.fillRect(px, py, pw, ph);
        }
      }

      if (waveDir !== 0) {
        if (now - waveStart >= 300) {
          swapped = waveDir === 1;
          waveDir = 0;
          rafId = 0;
          draw(now);
        } else {
          rafId = requestAnimationFrame(draw);
        }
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
