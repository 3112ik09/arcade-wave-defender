export function createShip() {
  return {
    x: 400,
    y: 540,
    speed: 300,
    cooldown: 0,
    weapon: "single",
    shield: 0,
  };
}

export function moveShip(ship, dir, dt, worldWidth = 800) {
  const nextX = ship.x + dir * ship.speed * dt;
  const clampedX = Math.max(24, Math.min(worldWidth - 24, nextX));
  return { ...ship, x: clampedX };
}

export function createShipBullets(ship) {
  return [{ x: ship.x, y: ship.y - 18, vy: -460 }];
}
