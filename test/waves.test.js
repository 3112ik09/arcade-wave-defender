import test from "node:test";
import assert from "node:assert/strict";
import { spawnWave, spawnZigZagWave, isBossWave, getWaveClearBonus, getDifficultyLabel, getEnemySpeed, computeWaveThreat, createBonusUfo, describeWave } from "../src/waves.js";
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
  assert.equal(next.score, 85); // 25 points + 10 diver bonus + 50 wave 1 clear bonus = 85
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
  assert.equal(getEnemySpeed(1), 53);
  assert.equal(getEnemySpeed(10), 125);
  assert.equal(getEnemySpeed(50), 220);
});

test("computeWaveThreat sums hp * points across remaining enemies", () => {
  assert.equal(computeWaveThreat([]), 0);
  assert.equal(computeWaveThreat(null), 0);
  const enemies = [
    { hp: 2, points: 10 },
    { hp: 1, points: 25 },
    { hp: 3, points: 10 }
  ];
  // 2*10 + 1*25 + 3*10 = 20 + 25 + 30 = 75
  assert.equal(computeWaveThreat(enemies), 75);
});

test("createBonusUfo spawns a fast 50-point UFO enemy", () => {
  const ufo = createBonusUfo(1);
  assert.equal(ufo.type, "ufo");
  assert.equal(ufo.points, 50);
  assert.equal(ufo.hp, 1);
  assert.ok(ufo.vx > 0);
});

test("spawnZigZagWave spawns enemies with zigzag formation properties", () => {
  const enemies = spawnZigZagWave(2);
  assert.ok(enemies.length > 0);
  for (const e of enemies) {
    assert.ok(typeof e.x === "number");
    assert.ok(typeof e.y === "number");
    assert.ok(typeof e.vx === "number");
    assert.ok(typeof e.vy === "number");
    assert.ok(typeof e.amplitude === "number");
    assert.ok(typeof e.frequency === "number");
    assert.equal(e.hp, 2);
  }
});

test("spawnWave creates mothership boss on every 5th wave", () => {
  const wave5Enemies = spawnWave(5);
  assert.equal(wave5Enemies.length, 1);
  const boss = wave5Enemies[0];
  assert.equal(boss.type, "boss");
  assert.equal(boss.hp, 6);
  assert.equal(boss.points, 150);

  const wave1Enemies = spawnWave(1);
  assert.ok(wave1Enemies.length > 1);
  assert.equal(wave1Enemies.every(e => e.type !== "boss"), true);
});

test("describeWave formats summary correctly for regular and boss waves", () => {
  const enemies = spawnWave(1);
  const desc = describeWave(1, enemies);
  assert.ok(desc.includes("WAVE 1"));
  assert.ok(desc.includes("EASY"));
  assert.ok(desc.includes("Threat:"));

  const bossEnemies = spawnWave(5);
  const bossDesc = describeWave(5, bossEnemies);
  assert.ok(bossDesc.includes("BOSS WAVE"));
  assert.ok(bossDesc.includes("NORMAL"));
  assert.ok(bossDesc.includes("Threat:"));
});



