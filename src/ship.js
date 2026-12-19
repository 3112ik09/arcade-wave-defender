export function createShip() {
  return {
    x: 400,
    y: 540,
    speed: 340,
    cooldown: 0,
    model: "starfighter",
    weapon: "twin",
    shield: 2,
    heat: 0,
    overheated: false,
  };
}

export const MAX_HEAT = 100;
export const HEAT_PER_SHOT = 12;
export const HEAT_COOLDOWN_PER_SEC = 18;
// Once overheated, firing stays locked until heat falls to this level.
export const HEAT_RESUME = 70;

function clampHeat(value) {
  return Number.isFinite(value) ? Math.max(0, Math.min(MAX_HEAT, value)) : 0;
}

export function coolShip(ship, dt) {
  const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  const heat = clampHeat(clampHeat(ship.heat) - HEAT_COOLDOWN_PER_SEC * step);
  const overheated = Boolean(ship.overheated) && heat > HEAT_RESUME;
  return { ...ship, heat, overheated };
}

export function canFire(ship) {
  return !ship.overheated;
}

export function heatShip(ship) {
  const heat = clampHeat(clampHeat(ship.heat) + HEAT_PER_SHOT);
  return { ...ship, heat, overheated: heat >= MAX_HEAT };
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

export const MAX_SPEED = 520;

export function upgradeThrusters(ship, bonus = 40) {
  const current = Number.isFinite(ship.speed) ? ship.speed : 0;
  const gain = Number.isFinite(bonus) ? bonus : 0;
  return { ...ship, speed: Math.min(MAX_SPEED, current + gain) };
}

export const BASE_BULLET_SPEED = 460;
export const FAST_BULLET_SPEED = 500;

// Bolt speed magnitude (px/sec, upward); twin and spread weapons fire faster bolts.
export function getBulletSpeed(ship) {
  const weapon = ship && ship.weapon;
  return weapon === "twin" || weapon === "spread" ? FAST_BULLET_SPEED : BASE_BULLET_SPEED;
}

export function createShipBullets(ship) {
  const speed = getBulletSpeed(ship);
  if (ship.weapon === "twin") {
    return [
      { x: ship.x - 14, y: ship.y - 18, vy: -speed },
      { x: ship.x + 14, y: ship.y - 18, vy: -speed },
    ];
  }
  return [{ x: ship.x, y: ship.y - 18, vy: -speed }];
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
