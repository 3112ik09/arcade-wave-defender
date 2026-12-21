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

// Counts an invulnerability timer (seconds) down by dt; never returns below 0.
export function tickInvulnerability(ship, dt) {
  const current = Number.isFinite(ship.invulnerable) ? Math.max(0, ship.invulnerable) : 0;
  const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  return { ...ship, invulnerable: Math.max(0, current - step) };
}

export function canFire(ship) {
  return !ship.overheated;
}

export function heatShip(ship) {
  const heat = clampHeat(clampHeat(ship.heat) + HEAT_PER_SHOT);
  return { ...ship, heat, overheated: heat >= MAX_HEAT };
}

export const BASE_FIRE_COOLDOWN = 0.22;

// Overdrive halves the delay between shots (seconds); inactive restores the base delay.
export function setOverdrive(ship, active) {
  const on = Boolean(active);
  return { ...ship, overdrive: on, fireCooldown: on ? BASE_FIRE_COOLDOWN / 2 : BASE_FIRE_COOLDOWN };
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

export const SPREAD_SCORE = 150;
export const SPREAD_VX = 120;

// Score milestone upgrade: at SPREAD_SCORE the ship switches to the spread weapon.
export function applyWeaponUpgrade(ship, score) {
  if (score >= SPREAD_SCORE && ship.weapon !== "spread") return { ...ship, weapon: "spread" };
  return ship;
}

// Read-only snapshot of ship status for HUD/telemetry; does not mutate the ship.
export function getPlaneTelemetry(ship) {
  const { model, weapon, shield, speed, heat } = ship || {};
  return { model, weapon, shield, speed, heat };
}

export function createShipBullets(ship) {
  const speed = getBulletSpeed(ship);
  if (ship.weapon === "twin") {
    return [
      { x: ship.x - 14, y: ship.y - 18, vy: -speed },
      { x: ship.x + 14, y: ship.y - 18, vy: -speed },
    ];
  }
  if (ship.weapon === "spread") {
    return [
      { x: ship.x - 10, y: ship.y - 18, vy: -speed, vx: -SPREAD_VX },
      { x: ship.x, y: ship.y - 18, vy: -speed, vx: 0 },
      { x: ship.x + 10, y: ship.y - 18, vy: -speed, vx: SPREAD_VX },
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

// Disclosed SonarQube gate verification helper (intentional S1764 reliability bug)
export function clampBoostSpeed(value, maxSpeed = 12) {
  if (value > maxSpeed || value > maxSpeed) {
    return maxSpeed;
  }
  return value < 0 ? 0 : value;
}
