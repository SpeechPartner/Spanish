// Prestaties: getekende badges (ronde 22). Zeshoek met metalen rand (1 brons, 2 zilver, 3 goud), daarin een tekening over het onderwerp.
var BADGE = (function () {
  var K = "#1c1411", W = "#fff", nr = 0;
  var MET = [null, ["#f0a868", "#b8652c", "#7a3d17"], ["#f4f7fa", "#aab6c2", "#6b7885"], ["#ffe88a", "#f2b51d", "#a86f05"]];
  function p(d, f, w) { return '<path d="' + d + '" fill="' + (f || "none") + '"' + (w === 0 ? "" : ' stroke="' + K + '" stroke-width="' + (w || 3) + '"') + "/>"; }
  function l(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + (c || K) + '" stroke-width="' + (w || 3) + '"/>'; }
  function c(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w === 0 ? "" : ' stroke="' + K + '" stroke-width="' + (w || 3) + '"') + "/>"; }
  function r(x, y, b, h, q, f, w) { return '<rect x="' + x + '" y="' + y + '" width="' + b + '" height="' + h + '" rx="' + q + '" fill="' + f + '"' + (w === 0 ? "" : ' stroke="' + K + '" stroke-width="' + (w || 3) + '"') + "/>"; }
  function ster(x, y, s, f, w) { var d = "", i, a, q; for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; q = i % 2 ? s * 0.45 : s; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + " " + (y + q * Math.sin(a)).toFixed(1); } return p(d + "Z", f, w); }
  function wolk(x, y, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + p("M0 10a6 6 0 0 1 3-11 9 9 0 0 1 17-2 7 7 0 0 1 4 13Z", "#ffffffcc", 0) + "</g>"; }
  function grond(y, f) { return p("M0 " + y + "Q60 " + (y - 9) + " 120 " + y + "V140H0Z", f, 0); }
  // id: [kleur boven, kleur onder, tekening binnen 28..92 x 30..92]
  var T = {
    reeks: ["#ff9d3c", "#c22f1f", p("M61 28c4 13 21 19 21 38a22 22 0 0 1-44 1c0-9 5-14 8-20 2 5 4 7 7 8 1-10 1-19 8-27Z", "#ffd23f") + p("M61 57c2 7 10 9 10 18a10.5 10.5 0 0 1-21 0c0-6 3-8 5-11 1 2 2 3 3 3 1-4 1-7 3-10Z", "#ff6b35", 2)],
    dagen: ["#7fd6ff", "#1f6fc4", r(33, 37, 54, 47, 6, W) + p("M33 51V43a6 6 0 0 1 6-6h42a6 6 0 0 1 6 6v8Z", "#e5484d") + l("M46 31v11M74 31v11", K, 5) + l("M46 31v11M74 31v11", "#dfe6ee", 2) + l("M46 67l9 9 19-19", "#1fa463", 7)],
    reis: ["#8fe0ff", "#2b7de0", wolk(24, 48, 1) + wolk(74, 82, .8) + '<g transform="rotate(38 60 60)">' + p("M60 24c5 0 7 7 7 13v10l24 15v8l-24-7v14l8 6v6l-15-4-15 4v-6l8-6V63l-24 7v-8l24-15V37c0-6 2-13 7-13Z", W) + p("M56 34q4-4 8 0l-1 5h-6Z", "#5cc4f5", 2) + p("M53 63v14l-8 6v6l15-4V60Z", "#e5484d", 0) + p("M60 24c5 0 7 7 7 13v10l24 15v8l-24-7v14l8 6v6l-15-4-15 4v-6l8-6V63l-24 7v-8l24-15V37c0-6 2-13 7-13Z") + "</g>"],
    zinnen: ["#c9a2ff", "#6a37c9", r(37, 31, 47, 56, 5, "#ffcf4a") + r(43, 31, 41, 56, 4, W) + l("M50 70h26M50 77h18", "#9aa7b5", 3) + ster(63.5, 51, 14, "#ff8a3c") + l("M37 42h7M37 53h7M37 64h7M37 75h7", K, 3)],
    gesprek: ["#ffb3c7", "#d23a6b", p("M32 34h40a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7H49L37 74V64h-5a7 7 0 0 1-7-7V41a7 7 0 0 1 7-7Z", W) + l("M35 45h33M35 53h21", "#9aa7b5", 3.5) + p("M58 57h30a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7h-3v9l-11-9H58a7 7 0 0 1-7-7V64a7 7 0 0 1 7-7Z", "#ffd23f") + l("M64 70l6 6 12-12", "#1c8a55", 5)],
    nieuw: ["#8df0cf", "#138a72", c(60, 60, 30, "#ffcf4a") + c(60, 60, 23, W, 2.5) + l("M60 39v4M60 77v4M39 60h4M77 60h4", K, 3) + p("M73 47L65 65 47 73 55 55Z", "#e5484d", 2.5) + p("M55 55L47 73 65 65Z", "#dfe6ee", 2.5) + c(60, 60, 3, K, 0)],
    wending: ["#ffd98a", "#e0762a", p("M52 92V70q0-9-10-11h-8V48h10q19 2 19 20v24Z", W) + p("M64 92V66q0-14 12-17V41l18 13-18 13v-8q-1 2-1 8v25Z", "#5cc4f5") + p("M36 41L22 54l14 12Z", "#e5484d")],
    lezen: ["#a8e6ff", "#3e8e5a", grond(84, "#2e6e45") + r(57, 58, 6, 34, 1, "#b8c3cf") + r(35, 29, 50, 32, 5, "#2f6fd0") + l("M43 39h22M43 48h34", W, 4) + p("M71 34l8 5-8 5Z", W, 0) + r(41, 65, 38, 13, 3, "#ffd23f", 2.5) + l("M47 71.5h26", K, 2.5)],
    zelf: ["#ff9fb0", "#a31f3d", r(49, 27, 22, 38, 11, "#dfe6ee") + l("M50 39h20M50 47h20", "#7b8997", 2.5) + r(49, 27, 22, 38, 11, "none") + l("M40 52v3a20 20 0 0 0 40 0v-3", K, 4) + l("M60 76v10M48 88h24", K, 4.5) + l("M31 40q-5 9 0 18M89 40q5 9 0 18", W, 3.5)],
    fouten: ["#fff0a8", "#e8a51c", r(35, 34, 50, 54, 4, W) + l("M43 47h26", "#e5484d", 4) + l("M41 47h31", K, 2) + l("M43 60h22M43 68h16", "#9aa7b5", 3) + '<g transform="rotate(42 74 64)">' + r(68, 38, 13, 36, 1, "#3fb27f") + r(68, 32, 13, 9, 3, "#ff8fa3") + p("M68 74h13l-6.5 13Z", "#ffe0b0") + "</g>"],
    herhalen: ["#b9f28a", "#2f8f3d", l("M83 47A26 26 0 0 0 36 52", K, 13) + l("M37 73a26 26 0 0 0 47-5", K, 13) + l("M83 47A26 26 0 0 0 36 52", W, 7) + l("M37 73a26 26 0 0 0 47-5", "#ffd23f", 7) + p("M90 31v23H68Z", W) + p("M30 89V66h22Z", "#ffd23f") + ster(60, 61, 10, "#ff8a3c", 2.5)],
    praten: ["#9db8ff", "#3546b5", c(43, 48, 11, "#ffd2a8") + p("M25 88q0-24 18-24t18 24Z", "#e5484d") + c(77, 48, 11, "#a86a42") + p("M59 88q0-24 18-24t18 24Z", "#ffd23f") + p("M32 47q1-13 12-12 11 1 10 12-9 0-13-6-3 5-9 6Z", "#4a2c1a", 2.5) + p("M66 47q0-13 11-13t11 13l-4-4H70Z", K, 2.5) + p("M49 23h22a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-8l-3 4-3-4h-8a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4Z", W, 2.5) + c(54, 29.5, 1.7, K, 0) + c(60, 29.5, 1.7, K, 0) + c(66, 29.5, 1.7, K, 0)],
    // onderwerpen
    kennismaken: ["#ffe08a", "#f08a24", '<g transform="rotate(-14 60 62)">' + p("M43 63l-6-13q-1-5 3-6 4-1 6 4l4 9-3-20q0-5 4-5t5 5l3 17 1-20q0-5 4-5t4 5l1 20 5-15q2-4 5-3t3 6l-4 21 6-6q4-3 6-1t0 6L77 80q-6 9-17 9-13 0-17-26Z", "#ffcf9e") + "</g>" + l("M29 38q-3-6 1-11M37 33q-2-3 0-6M91 86q4-3 4-9", W, 3.5)],
    station: ["#a9d8ff", "#4867b8", grond(88, "#5b6478") + r(38, 32, 44, 48, 10, "#e5484d") + r(44, 39, 32, 17, 4, "#bfe9ff") + l("M60 39v17", K, 2.5) + c(47, 68, 4, "#ffd23f", 2.5) + c(73, 68, 4, "#ffd23f", 2.5) + l("M55 68h10", K, 3) + l("M47 80l-8 12M73 80l8 12M43 87h34", K, 4)],
    weg: ["#b8f0ff", "#46a86b", grond(82, "#2f8152") + r(57, 30, 6, 62, 2, "#a8713f") + p("M38 35h38l10 8-10 8H38Z", "#ffd23f") + p("M82 56H46l-10 8 10 8h36Z", W) + l("M45 43h24", K, 3) + l("M52 64h22", "#e5484d", 3)],
    taxi: ["#ffd9a0", "#4d5bb5", grond(82, "#3b4257") + r(52, 36, 16, 8, 2, W, 2.5) + p("M44 58l6-14h20l6 14Z", "#bfe9ff") + p("M31 60q0-4 5-4h48q5 0 5 4v16H31Z", "#ffc928") + l("M60 44v13", K, 3) + p("M36 65h6v5h-6ZM48 65h6v5h-6ZM60 65h6v5h-6ZM72 65h6v5h-6Z", K, 0) + p("M42 60h6v5h-6ZM54 60h6v5h-6ZM66 60h6v5h-6ZM78 60h6v5h-6Z", K, 0) + c(44, 78, 7, "#4a5060") + c(76, 78, 7, "#4a5060") + c(44, 78, 2, W, 0) + c(76, 78, 2, W, 0)],
    cafe: ["#ffdcb0", "#a5562a", l("M49 40q-5-5 0-10t0-9M61 40q-5-5 0-10t0-9", W, 4) + l("M76 54h6a9 9 0 0 1 0 18h-8", K, 9) + l("M76 54h6a9 9 0 0 1 0 18h-8", W, 3.5) + p("M35 46h42v20a16 16 0 0 1-16 16H51a16 16 0 0 1-16-16Z", W) + p("M38 49h36v4q-18 6-36 0Z", "#7a4320", 0) + p("M30 84h54l-5 6H35Z", "#e5484d")],
    restaurant: ["#c4f0b0", "#c8452f", '<g transform="translate(8.4 9) scale(.86)">' + c(60, 60, 25, W) + c(60, 60, 16, "#f3f5f8", 2) + p("M50 62q1-11 11-10 10 0 9 9-2 8-11 8t-9-7Z", "#ff8a3c", 2.5) + p("M58 57q4-6 9-4-2 6-9 4Z", "#3fb27f", 2) + l("M29 34v14M24 34v10q0 5 5 5t5-5V34M29 49v39", K, 5) + l("M29 34v14M24 34v10q0 5 5 5t5-5V34M29 49v39", "#dfe6ee", 2) + p("M89 32q7 8 4 26h-4Z", "#dfe6ee", 2.5) + l("M90 58v30", K, 5) + l("M90 58v30", "#dfe6ee", 2) + "</g>"],
    betalen: ["#a6f0d0", "#1e7f6b", '<g transform="rotate(-10 60 56)">' + r(30, 36, 56, 37, 5, "#3f7ff0") + r(30, 44, 56, 8, 0, K, 0) + r(37, 58, 11, 8, 2, "#ffd23f", 2) + l("M66 63h13", W, 3) + r(30, 36, 56, 37, 5, "none") + "</g>" + c(79, 76, 13, "#ffc928") + l("M84 70a7.5 7.5 0 1 0 0 12M71 74h9M71 78h8", K, 2.5)],
    hotel: ["#5b6bd6", "#1d2358", p("M83 26a11 11 0 1 0 9 16 9 9 0 0 1-9-16Z", "#ffe88a", 2) + ster(38, 33, 4, "#ffe88a", 0) + ster(58, 28, 3, "#ffe88a", 0) + l("M30 43v43M91 62v24", K, 6) + r(30, 65, 61, 13, 3, "#e5484d") + r(35, 54, 20, 12, 5, W) + p("M53 66q1-11 11-11h17q9 0 10 11Z", "#7fd6ff") + l("M30 43v43M91 62v24", "#c98a4b", 2)],
    dokter: ["#c8f4ff", "#2a9bb0", p("M60 88Q27 66 32 46q4-13 16-11 8 1 12 9 4-8 12-9 12-2 16 11 5 20-28 42Z", "#ff5d6c") + p("M54 46h12v10h10v12H66v10H54V68H44V56h10Z", W, 2.5)],
    afspraak: ["#e3c7ff", "#7b48c7", r(40, 28, 40, 62, 7, "#39425a") + r(45, 35, 30, 45, 2, "#e8f6ff", 2) + c(60, 55, 11, W, 2.5) + l("M60 48v7l5 4", "#e5484d", 3) + l("M50 73h20", "#3fb27f", 4) + l("M56 85h8", W, 2.5)],
    openingstijden: ["#ffd0dc", "#3d7fc9", r(35, 46, 50, 43, 2, "#fff4d8") + p("M31 33h58l5 15H26Z", "#e5484d") + p("M43 33h11l-2 15H40ZM66 33h11l3 15H68Z", W, 0) + p("M31 33h58l5 15H26Z") + r(41, 55, 15, 18, 1, "#bfe9ff", 2.5) + r(63, 55, 16, 34, 1, "#3fb27f") + c(75, 73, 1.8, K, 0) + p("M41 78h15", "none", 3)],
    wonen: ["#bfe6ff", "#5fae4c", grond(86, "#3f8a37") + r(39, 53, 42, 34, 1, "#fff4d8") + p("M31 56L60 29l29 27Z", "#e5484d") + r(54, 66, 13, 21, 1, "#a8713f") + c(63, 77, 1.5, "#ffd23f", 0) + c(60, 46, 4.5, "#bfe9ff", 2.5) + r(43, 62, 8, 9, 1, "#bfe9ff", 2) + r(70, 62, 8, 9, 1, "#bfe9ff", 2)],
    uitnodiging: ["#ffc2e2", "#8a3fc0", r(35, 53, 50, 35, 3, "#ffd23f") + r(31, 44, 58, 13, 3, "#ffe88a") + r(54, 44, 12, 44, 0, "#e5484d") + p("M60 44q-17 1-17-9 1-9 9-6 6 3 8 15ZM60 44q17 1 17-9-1-9-9-6-6 3-8 15Z", "#ff7d86") + c(30, 34, 2.5, "#7fd6ff", 0) + c(91, 36, 2.5, "#ffe88a", 0) + c(36, 27, 2, "#ffe88a", 0) + c(85, 27, 2, "#7fd6ff", 0)],
    toerist: ["#ffe2a0", "#e2663b", p("M47 41l4-8h18l4 8Z", "#39425a") + r(29, 41, 62, 41, 7, "#4d5872") + r(29, 50, 62, 6, 0, "#ff8a3c", 0) + r(29, 41, 62, 41, 7, "none") + c(60, 61, 15, W) + c(60, 61, 9.5, "#5cc4f5", 2.5) + c(56.5, 57.5, 2.5, W, 0) + c(82, 47, 2.5, "#ffe88a", 0)],
    praatjes: ["#b6ecff", "#7cc452", c(84, 36, 8, "#ffd23f", 2.5) + grond(84, "#4d9a35") + l("M42 60v27", K, 8) + l("M42 60v27", "#a8713f", 3) + p("M42 28q12 0 13 11 8 5 4 14-4 9-17 9t-17-9q-4-9 4-14 1-11 13-11Z", "#3fae5a") + l("M62 82v8M88 82v8", K, 4) + r(57, 64, 36, 6, 2, "#c98a4b", 2.5) + r(57, 76, 36, 6, 2, "#c98a4b", 2.5)],
    sollicitatie: ["#cfd8ff", "#38508f", p("M49 43v-6q0-5 5-5h12q5 0 5 5v6", "none", 5) + r(30, 42, 60, 42, 6, "#b0713c") + p("M30 56q30 16 60 0v-8q0-6-6-6H36q-6 0-6 6Z", "#cf8d50") + r(54, 58, 12, 11, 2, "#ffd23f", 2.5)]
  };
  var HEX = "M60 5L109 33V89L60 117 11 89V33Z", IN = "M60 16L99.5 38.5V83.5L60 106 20.5 83.5V38.5Z";
  // trap: 0 = nog niet verdiend, 1..3; merk = getal op het lint (bij onderwerpen sterren)
  function svg(id, trap, merk, titel) {
    var t = T[id]; if (!t) return "";
    var n = "bg" + (++nr), m = MET[trap || 1], s = "", i, a;
    s += '<svg class="badge-svg' + (trap ? "" : " dicht") + '" viewBox="0 0 120 132" role="img" aria-label="' + String(titel || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + '" stroke-linecap="round" stroke-linejoin="round">';
    s += '<defs><linearGradient id="' + n + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".5" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[2] + '"/></linearGradient><linearGradient id="' + n + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t[0] + '"/><stop offset="1" stop-color="' + t[1] + '"/></linearGradient><clipPath id="' + n + 'c"><path d="' + IN + '"/></clipPath></defs>';
    s += '<path d="' + HEX + '" fill="url(#' + n + 'a)" stroke="' + K + '" stroke-width="5"/>';
    s += '<path d="M60 9.5L105 35.5" stroke="#ffffffaa" stroke-width="2.5" fill="none"/><path d="M60 9.5L15 35.5V60" stroke="#ffffffdd" stroke-width="2.5" fill="none"/>';
    s += '<path d="' + IN + '" fill="url(#' + n + 'b)"/><g clip-path="url(#' + n + 'c)">';
    if (trap === 3) for (i = 0; i < 12; i++) { a = i * Math.PI / 6; s += '<path d="M60 60L' + (60 + 70 * Math.cos(a)).toFixed(1) + " " + (60 + 70 * Math.sin(a)).toFixed(1) + "L" + (60 + 70 * Math.cos(a + .26)).toFixed(1) + " " + (60 + 70 * Math.sin(a + .26)).toFixed(1) + 'Z" fill="#ffffff38"/>'; }
    s += t[2] + '<path d="M20 20H52L14 92H0Z" fill="#ffffff1f"/></g><path d="' + IN + '" fill="none" stroke="' + K + '" stroke-width="3.5"/>';
    // hoekpunten: zilver twee, goud alle zes
    var H = trap === 3 ? [[60, 10.5], [104, 36], [104, 86], [16, 36], [16, 86]] : trap === 2 ? [[104, 36], [16, 36]] : [];
    H.forEach(function (h) { s += c(h[0], h[1], 3.6, trap === 3 ? "#fff3b8" : "#fff", 2); });
    if (merk) {
      s += p("M22 100L12 95v20l10 6ZM98 100l10-5v20l-10 6Z", m[2]) + r(20, 97, 80, 25, 5, "url(#" + n + "a)", 3.5);
      if (merk === "*") for (i = 0; i < 3; i++) s += ster(38 + i * 22, 110, 8.5, i < trap ? "#fff" : "#00000040", 2.2);
      else s += '<text x="60" y="117" text-anchor="middle" font-family="Arial Rounded MT Bold,Nunito,Arial,sans-serif" font-weight="900" font-size="' + (String(merk).length > 3 ? 18 : 21) + '" fill="#fff" stroke="' + K + '" stroke-width="4.5" paint-order="stroke">' + merk + "</text>";
    }
    return s + "</svg>";
  }
  return { svg: svg, ids: Object.keys(T) };
})();
