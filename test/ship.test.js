import test from "node:test";
import assert from "node:assert/strict";
import { createShip, createShipBullets, dashShip, rechargeShield, absorbHit, coolShip, heatShip, upgradeThrusters, getBulletSpeed, tickInvulnerability, setOverdrive, BASE_FIRE_COOLDOWN, getPlaneTelemetry } from "../src/ship.js";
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
  s.ship.weapon = "twin";
  s.enemies = [{ x: s.ship.x - 14, y: s.ship.y - 24, vx: 0, hp: 1, type: "grunt", points: 10 }];
  const next = stepGame(s, { fire: true }, 1 / 60);
  assert.equal(next.score, 65); // 10 points + 5 twin bonus + 50 wave 1 clear bonus = 65
});

test("spread weapon fires a 3-way fan once score reaches 150", () => {
  const ship = { ...createShip(), weapon: "spread" };
  const fan = createShipBullets(ship);
  assert.equal(fan.length, 3);
  assert.ok(fan[0].vx < 0 && fan[1].vx === 0 && fan[2].vx > 0);
  assert.ok(fan.every((b) => b.vy === -getBulletSpeed(ship)));

  const far = { x: 0, y: -1000, vx: 0, hp: 99, type: "grunt", points: 10 };
  const low = createState();
  low.score = 149;
  low.enemies = [far];
  const lowNext = stepGame(low, { fire: true }, 1 / 60);
  assert.equal(lowNext.ship.weapon, "twin");
  assert.equal(lowNext.bullets.length, 2);

  const high = createState();
  high.score = 150;
  high.enemies = [far];
  const highNext = stepGame(high, { fire: true }, 1 / 60);
  assert.equal(highNext.ship.weapon, "spread");
  assert.equal(highNext.bullets.length, 3);
  assert.ok(highNext.bullets[0].x < highNext.bullets[2].x);
  const later = stepGame(highNext, {}, 1 / 60);
  assert.ok(later.bullets[0].x < highNext.bullets[0].x);
  assert.ok(later.bullets[2].x > highNext.bullets[2].x);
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

test("setOverdrive halves fire cooldown when active and restores it when off", () => {
  const ship = createShip();
  const on = setOverdrive(ship, true);
  assert.equal(on.overdrive, true);
  assert.equal(on.fireCooldown, BASE_FIRE_COOLDOWN / 2);
  assert.equal(on.fireCooldown * 2, BASE_FIRE_COOLDOWN);
  const off = setOverdrive(on, false);
  assert.equal(off.overdrive, false);
  assert.equal(off.fireCooldown, BASE_FIRE_COOLDOWN);
  assert.equal(setOverdrive(on, true).fireCooldown, BASE_FIRE_COOLDOWN / 2);
  assert.equal(setOverdrive(ship, undefined).fireCooldown, BASE_FIRE_COOLDOWN);
  assert.equal(on.x, ship.x);
  assert.equal(ship.overdrive, undefined);
});

test("getPlaneTelemetry returns model, weapon, shield, speed and heat", () => {
  const ship = createShip();
  assert.deepEqual(getPlaneTelemetry(ship), { model: "starfighter", weapon: "twin", shield: 2, speed: 340, heat: 0 });
  const hot = { ...ship, weapon: "spread", shield: 1, speed: 400, heat: 42, x: 100 };
  assert.deepEqual(getPlaneTelemetry(hot), { model: "starfighter", weapon: "spread", shield: 1, speed: 400, heat: 42 });
  assert.deepEqual(Object.keys(getPlaneTelemetry(ship)), ["model", "weapon", "shield", "speed", "heat"]);
  assert.equal(ship.heat, 0);
});

test("tickInvulnerability counts down and clamps at 0", () => {
  const ship = { ...createShip(), invulnerable: 1 };
  assert.ok(Math.abs(tickInvulnerability(ship, 0.25).invulnerable - 0.75) < 1e-9);
  assert.equal(tickInvulnerability(ship, 5).invulnerable, 0);
  assert.equal(tickInvulnerability({ ...ship, invulnerable: -3 }, 0.1).invulnerable, 0);
  assert.equal(tickInvulnerability(createShip(), 1).invulnerable, 0);
  assert.equal(tickInvulnerability(ship, -1).invulnerable, 1);
  assert.equal(tickInvulnerability(ship, NaN).invulnerable, 1);
  assert.equal(ship.invulnerable, 1);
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
