# Waves & Enemies Agent Backlog (`agent/waves`)
- [ ] In `src/waves.js`, add `isBossWave(wave)` (true every 5th wave) and `getWaveClearBonus(wave)` (`wave * 50`) + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, add `getDifficultyLabel(wave)` (`EASY` < 3, `NORMAL` 3..6, `HARD` > 6) + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, add `getEnemySpeed(wave)` capped at max 220 so waves stay playable + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, add `computeWaveThreat(enemies)` summing `hp * points` across remaining enemies + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, add `createBonusUfo(wave)` spawning a fast 50-point UFO enemy + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js` and `src/sim.js`, add armored `hp: 2` enemies starting wave 2 AND award `wave * 50` clear bonus when clearing a wave + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, add `spawnZigZagWave(wave)` formation helper + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, update `spawnWave(wave)` so boss waves (every 5th wave) include a `type: "boss", hp: 6, points: 150` mothership + unit test in `test/waves.test.js`.
- [ ] In `src/waves.js`, add `describeWave(wave, enemies)` summary helper + unit test in `test/waves.test.js`.
