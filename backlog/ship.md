# Ship / Plane Agent Backlog (`agent/ship`)
- [ ] In `src/ship.js`, add `dashShip(ship, dir, worldWidth = 800)` giving a clamped 90px dodge burst + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js`, add `rechargeShield(ship, amount = 1)` capped at max 3 shields and `absorbHit(ship)` reducing shield before lives + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js` and `src/sim.js`, add weapon `heat` (0..100, +12 on fire, -18/sec cooldown) on `ship` so overheating pauses firing briefly + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js`, add `upgradeThrusters(ship, bonus = 40)` capped at speed 520 + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js`, add `getBulletSpeed(ship)` returning faster bolts for `twin` and `spread` weapons + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js` and `src/sim.js`, add `weapon: "spread"` firing a 3-way fan of bullets when `state.score >= 150` + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js`, add `tickInvulnerability(ship, dt)` timer helper clamped >= 0 + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js`, add `setOverdrive(ship, active)` halving fire cooldown when active + unit test in `test/ship.test.js`.
- [ ] In `src/ship.js`, add `getPlaneTelemetry(ship)` returning `{ model, weapon, shield, speed, heat }` + unit test in `test/ship.test.js`.
