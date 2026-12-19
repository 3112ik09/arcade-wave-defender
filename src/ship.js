export function createShip() {
  return {
    x: 400,
    y: 540,
    speed: 340,
    cooldown: 0,
    model: "starfighter",
    weapon: "twin",
    shield: 2,
  };
}

export function moveShip(ship, dir, dt, worldWidth = 800) {
  const nextX = ship.x + dir * ship.speed * dt;
  const clampedX = Math.max(24, Math.min(worldWidth - 24, nextX));
  return { ...ship, x: clampedX };
}

export function dashShip(ship, dir, worldWidth = 800) {
  const step = dir > 0 ? 1 : dir < 0 ? -1 : 0;
  const nextX = ship.x + step * 90;
  const clampedX = Math.max(24, Math.min(worldWidth - 24, nextX));
  return { ...ship, x: clampedX };
}

export function createShipBullets(ship) {
  if (ship.weapon === "twin") {
    return [
      { x: ship.x - 14, y: ship.y - 18, vy: -500 },
      { x: ship.x + 14, y: ship.y - 18, vy: -500 },
    ];
  }
  return [{ x: ship.x, y: ship.y - 18, vy: -460 }];
}

export const MAX_SHIELD = 3;

export function rechargeShield(ship, amount = 1) {
  const current = Number.isFinite(ship.shield) ? ship.shield : 0;
  const gain = Number.isFinite(amount) ? amount : 0;
  return { ...ship, shield: Math.max(0, Math.min(MAX_SHIELD, current + gain)) };
}

// Shield absorbs the hit first; only when empty does a life (if tracked on the ship) drop.
export function absorbHit(ship) {
  if (ship.shield > 0) {
    return { ...ship, shield: ship.shield - 1 };
  }
  if (Number.isFinite(ship.lives)) {
    return { ...ship, lives: Math.max(0, ship.lives - 1) };
  }
  return { ...ship };
}
