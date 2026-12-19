import test from "node:test";
import assert from "node:assert/strict";
import { createShip, createShipBullets, dashShip, rechargeShield, absorbHit, coolShip, heatShip, upgradeThrusters, getBulletSpeed } from "../src/ship.js";
import { createState, stepGame } from "../src/sim.js";

test("twin-laser fires two parallel bullets", () => {
  const ship = createShip();
  const bullets = createShipBullets(ship);
  assert.equal(bullets.length, 2);
  assert.ok(bullets[0].x < ship.x && bullets[1].x > ship.x);
});

test("getBulletSpeed is faster for twin and spread weapons", () => {
  const ship = createShip();
  const base = getBulletSpeed({ ...ship, weapon: "single" });
  assert.equal(getBulletSpeed({ ...ship, weapon: "twin" }), 500);
  assert.equal(getBulletSpeed({ ...ship, weapon: "spread" }), 500);
  assert.equal(base, 460);
  assert.ok(getBulletSpeed(ship) > base);
  assert.equal(getBulletSpeed({ ...ship, weapon: undefined }), 460);
  assert.equal(createShipBullets(ship)[0].vy, -getBulletSpeed(ship));
  assert.equal(ship.weapon, "twin");
});

test("dashShip moves 90px and clamps to world bounds", () => {
  const ship = createShip();
  assert.equal(dashShip(ship, 1).x, ship.x + 90);
  assert.equal(dashShip(ship, -1).x, ship.x - 90);
  assert.equal(dashShip(ship, 0).x, ship.x);
  assert.equal(dashShip({ ...ship, x: 760 }, 1).x, 776);
  assert.equal(dashShip({ ...ship, x: 40 }, -1).x, 24);
  assert.equal(dashShip({ ...ship, x: 500 }, 1, 600).x, 576);
  assert.equal(ship.x, 400);
});

test("ship starts with active shield", () => {
  const ship = createShip();
  assert.equal(ship.shield, 2);
});

test("twin-laser awards +5 bonus score per defeated enemy", () => {
  const s = createState();
  s.enemies = [{ x: s.ship.x - 14, y: s.ship.y - 24, vx: 0, hp: 1, type: "grunt", points: 10 }];
  const next = stepGame(s, { fire: true }, 1 / 60);
  assert.equal(next.score, 15);
});

test("upgradeThrusters adds speed bonus and caps at 520", () => {
  const ship = createShip();
  assert.equal(upgradeThrusters(ship).speed, 380);
  assert.equal(upgradeThrusters(ship, 100).speed, 440);
  assert.equal(upgradeThrusters(ship, 1000).speed, 520);
  assert.equal(upgradeThrusters({ ...ship, speed: 500 }).speed, 520);
  assert.equal(upgradeThrusters(ship, NaN).speed, 340);
  assert.equal(ship.speed, 340);
});

test("rechargeShield adds shield and caps at 3", () => {
  const ship = createShip();
  assert.equal(rechargeShield(ship).shield, 3);
  assert.equal(rechargeShield({ ...ship, shield: 0 }, 2).shield, 2);
  assert.equal(rechargeShield(ship, 10).shield, 3);
  assert.equal(ship.shield, 2);
});

test("absorbHit reduces shield before lives", () => {
  const ship = { ...createShip(), shield: 1, lives: 3 };
  const hit1 = absorbHit(ship);
  assert.equal(hit1.shield, 0);
  assert.equal(hit1.lives, 3);
  const hit2 = absorbHit(hit1);
  assert.equal(hit2.shield, 0);
  assert.equal(hit2.lives, 2);
  assert.equal(absorbHit({ ...hit2, lives: 0 }).lives, 0);
  assert.equal(ship.shield, 1);
});

test("firing adds 12 heat and heat cools 18/sec within 0..100", () => {
  const s = createState();
  assert.equal(s.ship.heat, 0);
  const fired = stepGame(s, { fire: true }, 1 / 60);
  assert.ok(Math.abs(fired.ship.heat - 12) < 1e-9);
  const cooled = stepGame(fired, {}, 1 / 60);
  assert.ok(Math.abs(cooled.ship.heat - (12 - 18 / 60)) < 1e-9);
  assert.equal(coolShip({ ...s.ship, heat: 5 }, 1).heat, 0);
  assert.equal(heatShip({ ...s.ship, heat: 95 }).heat, 100);
});

test("overheating pauses firing until heat cools down", () => {
  let s = createState();
  s.enemies = [{ x: 0, y: -1000, vx: 0, hp: 99, type: "grunt", points: 10 }];
  s.ship = { ...s.ship, heat: 90 };
  s = stepGame(s, { fire: true }, 1 / 60);
  assert.ok(s.ship.heat > 99 && s.ship.overheated);
  const bulletsBefore = s.bullets.length;
  // Wait out the weapon cooldown, then try to fire while overheated.
  for (let i = 0; i < 20; i++) s = stepGame(s, {}, 1 / 60);
  assert.ok(s.ship.overheated);
  const locked = stepGame(s, { fire: true }, 1 / 60);
  assert.equal(locked.bullets.length, s.bullets.length);
  assert.ok(bulletsBefore > 0);
  // Cool until below resume threshold, then firing works again.
  for (let i = 0; i < 120; i++) s = stepGame(s, {}, 1 / 60);
  assert.equal(s.ship.overheated, false);
  const bullets = s.bullets.length;
  s = stepGame(s, { fire: true }, 1 / 60);
  assert.ok(s.bullets.length > bullets);
});
