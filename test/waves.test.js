import test from "node:test";
import assert from "node:assert/strict";
import { spawnWave } from "../src/waves.js";
import { createState, stepGame } from "../src/sim.js";

test("spawnWave includes high-value diver enemies", () => {
  const enemies = spawnWave(1);
  const divers = enemies.filter((e) => e.type === "diver");
  assert.ok(divers.length >= 3);
  assert.equal(divers[0].points, 25);
});

test("defeating a diver enemy awards +10 bonus score", () => {
  const s = createState();
  s.ship.weapon = "standard";
  s.enemies = [{ x: s.ship.x, y: s.ship.y - 24, vx: 0, hp: 1, type: "diver", points: 25 }];
  const next = stepGame(s, { fire: true }, 1 / 60);
  assert.equal(next.score, 35);
});
