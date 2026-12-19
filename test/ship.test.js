import test from "node:test";
import assert from "node:assert/strict";
import { createShip, createShipBullets, dashShip } from "../src/ship.js";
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
