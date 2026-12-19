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

export function createShipBullets(ship) {
  if (ship.weapon === "twin") {
    return [
      { x: ship.x - 14, y: ship.y - 18, vy: -500 },
      { x: ship.x + 14, y: ship.y - 18, vy: -500 },
    ];
  }
  return [{ x: ship.x, y: ship.y - 18, vy: -460 }];
}
