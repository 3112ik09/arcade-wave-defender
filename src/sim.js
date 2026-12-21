import { createShip, moveShip, createShipBullets, coolShip, canFire, heatShip, applyWeaponUpgrade } from "./ship.js";
import { spawnWave, getWaveClearBonus } from "./waves.js";

export const WORLD = { width: 800, height: 600 };

export function createState() {
  return {
    width: WORLD.width,
    height: WORLD.height,
    tick: 0,
    score: 0,
    lives: 3,
    wave: 1,
    theme: "classic",
    ship: createShip(),
    bullets: [],
    enemies: spawnWave(1),
    gameOver: false,
  };
}

export function stepGame(state, input = {}, dt = 1 / 60) {
  if (state.gameOver) return state;

  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let ship = moveShip(state.ship, dir, dt, state.width);
  ship = coolShip({ ...ship, cooldown: Math.max(0, ship.cooldown - dt) }, dt);

  let bullets = state.bullets
    .map((b) => ({ ...b, x: b.x + (b.vx || 0) * dt, y: b.y + b.vy * dt }))
    .filter((b) => b.y > -20 && b.x > -20 && b.x < state.width + 20);

  ship = applyWeaponUpgrade(ship, state.score);
  if (input.fire && ship.cooldown <= 0 && canFire(ship)) {
    bullets = bullets.concat(createShipBullets(ship));
    ship = { ...heatShip(ship), cooldown: 0.22 };
  }

  let enemies = state.enemies.map((e) => {
    let x = e.x + e.vx * dt;
    let vx = e.vx;
    let y = e.y;
    if (x < 30 || x > state.width - 30) {
      vx = -vx;
      y += 18;
      x = Math.max(30, Math.min(state.width - 30, x));
    }
    return { ...e, x, y, vx };
  });

  let score = state.score;
  const survivingBullets = [];
  for (const b of bullets) {
    const hitIndex = enemies.findIndex(
      (e) => Math.abs(e.x - b.x) < 22 && Math.abs(e.y - b.y) < 18
    );
    if (hitIndex === -1) {
      survivingBullets.push(b);
    } else {
      const target = enemies[hitIndex];
      const nextHp = target.hp - 1;
      if (nextHp <= 0) {
        const twinBonus = ship.weapon === "twin" ? 5 : 0;
        const diverBonus = target.type === "diver" ? 10 : 0;
        score += target.points + twinBonus + diverBonus;
        enemies.splice(hitIndex, 1);
      } else {
        enemies[hitIndex] = { ...target, hp: nextHp };
      }
    }
  }

  let wave = state.wave;
  if (enemies.length === 0) {
    score += getWaveClearBonus(wave);
    wave += 1;
    enemies = spawnWave(wave);
  }

  return {
    ...state,
    tick: state.tick + 1,
    score,
    wave,
    ship,
    bullets: survivingBullets,
    enemies,
  };
}
