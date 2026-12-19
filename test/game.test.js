import test from "node:test";
import assert from "node:assert/strict";
import { createState, stepGame } from "../src/sim.js";
import { renderSvgFrame } from "../src/renderer.js";

test("createState obeys CONTRACTS.md schema", () => {
  const s = createState();
  assert.equal(s.score, 0);
  assert.equal(s.lives, 3);
  assert.equal(s.wave, 1);
  assert.ok(s.enemies.length > 0);
});

test("ship movement stays clamped inside world bounds", () => {
  let s = createState();
  for (let i = 0; i < 120; i++) s = stepGame(s, { left: true }, 1 / 60);
  assert.ok(s.ship.x >= 24);
  for (let i = 0; i < 240; i++) s = stepGame(s, { right: true }, 1 / 60);
  assert.ok(s.ship.x <= s.width - 24);
});

test("firing bullets hits enemies and increments score", () => {
  let s = createState();
  for (let i = 0; i < 180; i++) {
    s = stepGame(s, { left: i % 60 < 30, right: i % 60 >= 30, fire: i % 8 === 0 }, 1 / 60);
  }
  assert.ok(s.score > 0);
});

test("renderSvgFrame produces valid SVG with score", () => {
  const s = createState();
  const svg = renderSvgFrame(s, "TEST");
  assert.match(svg, /<svg/);
  assert.match(svg, /SCORE 0/);
});
