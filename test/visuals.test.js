import test from "node:test";
import assert from "node:assert/strict";
import { createState } from "../src/sim.js";
import { getThemePalette, renderSvgFrame } from "../src/renderer.js";

test("neon wind theme palette is active", () => {
  const p = getThemePalette();
  assert.equal(p.windEnabled, true);
  assert.equal(p.bg, "#120726");
});

test("animated cosmic wind and starfield render into SVG", () => {
  const svg = renderSvgFrame(createState());
  assert.match(svg, /<circle/);
  assert.match(svg, /<path/);
  assert.match(svg, /NEON WIND/);
});
