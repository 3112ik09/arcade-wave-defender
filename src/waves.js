export function spawnWave(wave = 1) {
  const enemies = [];
  const cols = 6;
  const rows = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      enemies.push({
        x: 150 + c * 95,
        y: 80 + r * 55,
        vx: 45 + wave * 8,
        hp: 1,
        type: "grunt",
        points: 10,
      });
    }
  }
  return enemies;
}
