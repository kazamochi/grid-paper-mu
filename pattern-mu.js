// grid-paper-mu: 方眼・ドット・罫線の紙っぽい背景タイルを生成する純粋関数群。
// ブラウザとNodeテストの両方から使える。
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GridPaperMu = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var TYPES = ["grid", "dot", "lines-h", "lines-v", "cross"];
  var PRESETS = [
    { name: "しろ×あお", bg: "#ffffff", line: "#b9d2e8" },
    { name: "クリーム×ちゃ", bg: "#fff8e7", line: "#e3cfa3" },
    { name: "さくら", bg: "#fff5f7", line: "#f3b8c6" },
    { name: "ミント", bg: "#f2fbf6", line: "#a8dcc0" },
    { name: "よる", bg: "#1e2430", line: "#3d4a63" },
    { name: "くろ×しろ", bg: "#222222", line: "#555555" }
  ];

  function clampNum(v, min, max, fallback) {
    var n = Number(v);
    if (!isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }
  function safeColor(v, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(String(v || "")) ? String(v) : fallback;
  }
  function normalize(opts) {
    opts = opts || {};
    return {
      type: TYPES.indexOf(opts.type) >= 0 ? opts.type : "grid",
      spacing: Math.round(clampNum(opts.spacing, 8, 80, 24)),
      lineWidth: clampNum(opts.lineWidth, 0.5, 4, 1),
      opacity: clampNum(opts.opacity, 0.1, 1, 1),
      bg: safeColor(opts.bg, "#ffffff"),
      line: safeColor(opts.line, "#b9d2e8")
    };
  }

  // 1タイル分のSVG（繰り返しで継ぎ目が出ない形にする）
  function tileSVG(rawOpts) {
    var o = normalize(rawOpts);
    var s = o.spacing, w = o.lineWidth, half = s / 2;
    var common = 'stroke="' + o.line + '" stroke-width="' + w + '" opacity="' + o.opacity + '"';
    var inner = "";
    if (o.type === "grid") {
      inner = '<path d="M' + s + ' 0H0V' + s + '" fill="none" ' + common + "/>";
    } else if (o.type === "dot") {
      var r = Math.max(1, w * 1.6);
      inner = '<circle cx="' + half + '" cy="' + half + '" r="' + r + '" fill="' + o.line + '" opacity="' + o.opacity + '"/>';
    } else if (o.type === "lines-h") {
      inner = '<path d="M0 ' + (s - w / 2) + 'H' + s + '" fill="none" ' + common + "/>";
    } else if (o.type === "lines-v") {
      inner = '<path d="M' + (s - w / 2) + ' 0V' + s + '" fill="none" ' + common + "/>";
    } else if (o.type === "cross") {
      var a = Math.min(6, s / 3);
      inner = '<path d="M' + half + " " + (half - a) + "V" + (half + a) +
        "M" + (half - a) + " " + half + "H" + (half + a) + '" fill="none" ' + common + "/>";
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s +
      '" viewBox="0 0 ' + s + " " + s + '"><rect width="' + s + '" height="' + s +
      '" fill="' + o.bg + '"/>' + inner + "</svg>";
  }

  // 持ち帰り用の大きなSVG（タイルをpatternで敷き詰める）
  function fullSVG(rawOpts, width, height) {
    var o = normalize(rawOpts);
    var W = Math.round(clampNum(width, 100, 4000, 1200));
    var H = Math.round(clampNum(height, 100, 4000, 630));
    var tileInner = tileSVG(o).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + " " + H + '"><defs><pattern id="p" width="' + o.spacing +
      '" height="' + o.spacing + '" patternUnits="userSpaceOnUse">' + tileInner +
      '</pattern></defs><rect width="' + W + '" height="' + H + '" fill="url(#p)"/></svg>';
  }

  function cssSnippet(rawOpts) {
    var o = normalize(rawOpts);
    var uri = "data:image/svg+xml," + encodeURIComponent(tileSVG(o));
    return "background-color: " + o.bg + ";\n" +
      'background-image: url("' + uri + '");\n' +
      "background-size: " + o.spacing + "px " + o.spacing + "px;";
  }

  return { TYPES: TYPES, PRESETS: PRESETS, normalize: normalize, tileSVG: tileSVG, fullSVG: fullSVG, cssSnippet: cssSnippet };
});
