# Visuals & HUD Agent Backlog (`agent/visuals`)
- [ ] In `src/renderer.js`, add `renderShieldBarSvg(shield, max = 3)` and draw it in the top HUD of `renderSvgFrame` + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, add `formatWaveBanner(wave)` returning `"BOSS WAVE"` on every 5th wave else `"WAVE <n>"` + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, render a weapon heat/status meter bar in `renderSvgFrame` using `state.ship.heat ?? 0` (safe if undefined) + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, add danger alert red tint overlay in `renderSvgFrame` when any enemy has `y > 380` + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, render thruster flame glow pulsing with `state.tick` on the Starfighter model in `drawShipSvg` + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, render enemy HP pips above any enemy with `e.hp > 1` in `drawEnemySvg` + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, add `formatComboLabel(score)` returning tier labels (`ROOKIE`, `ACE`, `LEGEND`) and display in HUD + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, add `renderBossHealthBarSvg(enemies)` showing boss HP bar when a `type === "boss"` enemy is present + unit test in `test/visuals.test.js`.
- [ ] In `src/renderer.js`, add `renderGameOverOverlay(state)` SVG helper + unit test in `test/visuals.test.js`.
