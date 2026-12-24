import test from "node:test";
import assert from "node:assert/strict";
import { appearanceOf, resolveScene, greetingKey } from "../src/appearance.ts";
import { colors } from "../src/palette.ts";

test("legacy home choices survive upgrades and invalid styles recover", () => {
  for (const landscape of [0, 1, 2, 3])
    assert.equal(appearanceOf({ landscape }).landscape, landscape);
  for (const landscape of [undefined, -1, 4, "2", null])
    assert.equal(appearanceOf({ landscape }).landscape, 3);
  assert.equal(appearanceOf({ scene: "invalid" }).scene, "auto");
});

test("automatic local time boundaries and manual scenery overrides", () => {
  for (const [time, expected, greeting] of [
    [359, "night", "morning"],
    [360, "day", "morning"],
    [720, "day", "afternoon"],
    [1079, "day", "afternoon"],
    [1080, "night", "evening"],
    [1439, "night", "evening"],
  ]) {
    assert.equal(resolveScene("auto", time), expected);
    assert.equal(resolveScene(undefined, time), expected);
    assert.equal(greetingKey(time), greeting);
    for (const scene of ["day", "night"])
      assert.equal(resolveScene(scene, time), scene);
  }
});

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((pair) => parseInt(pair, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fg, bg, target = 4.5) {
  const a = luminance(fg),
    b = luminance(bg);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(
    ratio >= target,
    fg + " against " + bg + " has contrast " + ratio.toFixed(2),
  );
}
for (const dark of [false, true])
  test(
    (dark ? "Midnight" : "Pearl") + " base colors and workspace contrast",
    () => {
      const p = colors(dark);
      for (const surface of [p.bg, p.card, p.recessed, p.elevated]) {
        for (const ink of [p.text, p.sub, p.navText, p.accent])
          contrast(ink, surface);
        contrast(p.focus, surface, 3);
      }
      contrast(p.on, p.accent);
      contrast(p.selectedText, p.selected);
      contrast(p.buttonText, p.button);
      p.tiles.forEach((tile, i) => {
        contrast(p.text, tile);
        contrast(p.areas[i], tile);
      });
    },
  );
