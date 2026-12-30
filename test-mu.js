// node test-mu.js で実行する簡易テスト
const assert = require("assert");
const G = require("./pattern-mu.js");

let count = 0;
for (const type of G.TYPES) {
  for (const preset of G.PRESETS) {
    for (const spacing of [8, 24, 80]) {
      const opts = { type, spacing, bg: preset.bg, line: preset.line, lineWidth: 1, opacity: 1 };
      const tile = G.tileSVG(opts);
      assert.ok(tile.startsWith("<svg"), "tile svg");
      assert.ok(tile.includes(`width="${spacing}"`), "tile size");
      assert.ok(tile.includes(preset.bg), "bg color");
      const full = G.fullSVG(opts, 1200, 630);
      assert.ok(full.includes('width="1200"') && full.includes("<pattern"), "full svg");
      const css = G.cssSnippet(opts);
      assert.ok(css.includes("background-image") && css.includes(spacing + "px"), "css");
      count++;
    }
  }
}
// 不正な入力は安全な既定値に丸める
const bad = G.normalize({ type: "nope", spacing: 9999, bg: "red;evil", lineWidth: -5 });
assert.strictEqual(bad.type, "grid");
assert.strictEqual(bad.spacing, 80);
assert.strictEqual(bad.bg, "#ffffff");
assert.strictEqual(bad.lineWidth, 0.5);
// CSSのデータURIに生の < > # が残らない
assert.ok(!/[<>#]/.test(G.cssSnippet({}).split('url("')[1].split('"')[0].replace("data:image/svg+xml,", "")), "encoded uri");

console.log(`OK: ${count} combinations passed`);
