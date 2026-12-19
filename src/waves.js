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

export function spawnWave(wave = 1) {
  const enemies = [];
  const cols = 6;
  const rows = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isDiver = r === 0 && c % 2 === 0;
      enemies.push({
        x: 150 + c * 95,
        y: 80 + r * 55,
        vx: (isDiver ? 75 : 45) + wave * 8,
        hp: 1,
        type: isDiver ? "diver" : "grunt",
        points: isDiver ? 25 : 10,
      });
    }
  }
  return enemies;
}
