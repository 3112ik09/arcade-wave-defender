export function isBossWave(wave) {
  return wave > 0 && wave % 5 === 0;
}

export function getWaveClearBonus(wave) {
  return wave * 50;
}

export function getDifficultyLabel(wave) {
  if (wave < 3) {
    return "EASY";
  }
  if (wave <= 6) {
    return "NORMAL";
  }
  return "HARD";
}

export function getEnemySpeed(wave) {
  const base = 45 + wave * 8;
  return Math.min(220, base);
}

export function computeWaveThreat(enemies) {
  if (!enemies || !Array.isArray(enemies)) {
    return 0;
  }
  return enemies.reduce((sum, enemy) => {
    const hp = enemy.hp ?? 0;
    const points = enemy.points ?? 0;
    return sum + hp * points;
  }, 0);
}

export function createBonusUfo(wave = 1) {
  const speed = Math.min(280, 120 + wave * 15);
  return {
    x: -30,
    y: 50,
    vx: speed,
    hp: 1,
    type: "ufo",
    points: 50,
  };
}

export function spawnWave(wave = 1) {
  const enemies = [];
  if (isBossWave(wave)) {
    enemies.push({
      x: 400,
      y: 90,
      vx: 30,
      hp: 6,
      type: "boss",
      points: 150,
    });
    return enemies;
  }
  const cols = 6;
  const rows = 2;
  const speed = getEnemySpeed(wave);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isDiver = r === 0 && c % 2 === 0;
      const diverSpeed = Math.min(220, (isDiver ? 75 : 45) + wave * 8);
      const hp = wave >= 2 ? 2 : 1;
      enemies.push({
        x: 150 + c * 95,
        y: 150 + r * 55,
        vx: isDiver ? diverSpeed : speed,
        hp,
        type: isDiver ? "diver" : "grunt",
        points: isDiver ? 25 : 10,
      });
    }
  }
  return enemies;
}

export function spawnZigZagWave(wave = 1) {
  const enemies = [];
  const count = 6;
  const speed = getEnemySpeed(wave);
  for (let i = 0; i < count; i++) {
    enemies.push({
      x: 120 + i * 95,
      y: 90 + (i % 2 === 0 ? 0 : 40),
      vx: speed,
      vy: 30,
      amplitude: 35,
      frequency: 2,
      startY: 90 + (i % 2 === 0 ? 0 : 40),
      hp: wave >= 2 ? 2 : 1,
      type: i % 3 === 0 ? "diver" : "grunt",
      points: i % 3 === 0 ? 25 : 10,
    });
  }
  return enemies;
}

export function describeWave(wave, enemies) {
  const diff = getDifficultyLabel(wave);
  const threat = computeWaveThreat(enemies);
  const typeStr = isBossWave(wave) ? "BOSS WAVE" : `WAVE ${wave}`;
  return `${typeStr} [${diff}] - Threat: ${threat}`;
}
