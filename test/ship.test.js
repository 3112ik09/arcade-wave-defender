import test from "node:test";
import assert from "node:assert/strict";
import { createShip, createShipBullets, dashShip, rechargeShield, absorbHit } from "../src/ship.js";
import { createState, stepGame } from "../src/sim.js";

test("twin-laser fires two parallel bullets", () => {
  const ship = createShip();
  const bullets = createShipBullets(ship);
  assert.equal(bullets.length, 2);
  assert.ok(bullets[0].x < ship.x && bullets[1].x > ship.x);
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
