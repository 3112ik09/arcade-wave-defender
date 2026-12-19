import test from "node:test";
import assert from "node:assert/strict";
import { spawnWave, isBossWave, getWaveClearBonus, getDifficultyLabel, getEnemySpeed } from "../src/waves.js";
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

test("isBossWave identifies every 5th wave correctly", () => {
  assert.equal(isBossWave(1), false);
  assert.equal(isBossWave(4), false);
  assert.equal(isBossWave(5), true);
  assert.equal(isBossWave(10), true);
  assert.equal(isBossWave(0), false);
  assert.equal(isBossWave(-5), false);
});

test("getWaveClearBonus calculates bonus based on wave number", () => {
  assert.equal(getWaveClearBonus(1), 50);
  assert.equal(getWaveClearBonus(3), 150);
  assert.equal(getWaveClearBonus(5), 250);
});

test("getDifficultyLabel returns correct difficulty tier based on wave", () => {
  assert.equal(getDifficultyLabel(1), "EASY");
  assert.equal(getDifficultyLabel(2), "EASY");
  assert.equal(getDifficultyLabel(3), "NORMAL");
  assert.equal(getDifficultyLabel(4), "NORMAL");
  assert.equal(getDifficultyLabel(6), "NORMAL");
  assert.equal(getDifficultyLabel(7), "HARD");
  assert.equal(getDifficultyLabel(10), "HARD");
});

test("getEnemySpeed caps speed at max 220", () => {
  assert.equal(getEnemySpeed(1), 45 + 8);
  assert.equal(getEnemySpeed(10), Math.min(220, 45 + 10 * 8));
  assert.equal(getEnemySpeed(50), 220);
});

