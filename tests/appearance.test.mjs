import test from "node:test";
import assert from "node:assert/strict";
import { appearanceOf, greetingKey } from "../src/appearance.ts";
import { colors, heroOverlay } from "../src/palette.ts";

test("legacy home choices survive upgrades and invalid styles recover", () => {
  assert.equal(appearanceOf({}).landscape, 4);
  for (const landscape of [0, 1, 2, 3, 4, 5, 6])
    assert.equal(appearanceOf({ landscape }).landscape, landscape);
  for (const landscape of [undefined, -1, 7, 4.5, "2", null])
    assert.equal(appearanceOf({ landscape }).landscape, 4);
  assert.deepEqual(
    appearanceOf({ scene: "night", landscape: 6, starStill: true }),
    {
      landscape: 6,
      starStill: true,
    },
  );
});

test("greetings still follow the local clock", () => {
  for (const [time, greeting] of [
    [0, "morning"],
    [719, "morning"],
    [720, "afternoon"],
    [1079, "afternoon"],
    [1080, "evening"],
    [1439, "evening"],
  ]) {
    assert.equal(greetingKey(time), greeting);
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
      // At the weakest point under the copy, test the most adverse photo
      // pixel possible: white in dark mode, black in light mode.
      const alpha = parseInt(heroOverlay, 16) / 255;
      const backdrop = p.bg.replace(/[a-f0-9]{2}/gi, (pair) =>
        Math.round(parseInt(pair, 16) * alpha + (dark ? 255 : 0) * (1 - alpha))
          .toString(16)
          .padStart(2, "0"),
      );
      contrast(p.heroText, backdrop);
      contrast(p.heroSub, backdrop);
      p.tiles.forEach((tile, i) => {
        contrast(p.text, tile);
        contrast(p.areas[i], tile);
      });
    },
  );
test("custom colors maintain readable text in every mode", () => {
  for (const dark of [false, true])
    for (const preset of ["minimal", "midnight", "aurora"])
      for (const value of [
        "#FFFFFF",
        "#000000",
        "#7f7f7f",
        "#eacd65",
        "#E83466",
        "#09FF01",
        "invalid",
      ]) {
        const p = colors(dark, {
          preset,
          custom: {
            text: value,
            accent: value,
            bg: value,
            card: value,
            button: value,
          },
        });
        for (const bg of [
          p.bg,
          p.card,
          p.recessed,
          p.raised,
          p.selected,
          ...p.tiles,
        ]) {
          for (const fg of [
            p.text,
            p.sub,
            p.accent,
            p.mint,
            p.warn,
            p.navText,
            ...p.areas,
          ])
            contrast(fg, bg);
        }
        contrast(p.buttonText, p.button);
        contrast(p.on, p.accent);
        const alpha = parseInt(heroOverlay, 16) / 255;
        contrast(
          p.heroText,
          p.bg.replace(/[a-f0-9]{2}/gi, (x) =>
            Math.round(parseInt(x, 16) * alpha + (dark ? 255 : 0) * (1 - alpha))
              .toString(16)
              .padStart(2, "0"),
          ),
        );
      }
});
