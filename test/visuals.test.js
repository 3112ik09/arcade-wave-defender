import test from "node:test";
import assert from "node:assert/strict";
import { createState } from "../src/sim.js";
import { getThemePalette, renderSvgFrame, renderShieldBarSvg, renderHeatMeterSvg, renderBossHealthBarSvg, renderGameOverOverlay, formatWaveBanner, formatComboLabel } from "../src/renderer.js";

test("neon wind theme palette is active", () => {
  const p = getThemePalette();
  assert.equal(p.windEnabled, true);
  assert.equal(p.bg, "#120726");
});

test("animated cosmic wind and starfield render into SVG", () => {
  const svg = renderSvgFrame(createState());
  assert.match(svg, /<circle/);
  assert.match(svg, /<path/);
  assert.match(svg, /NEON WIND/);
});

test("renderShieldBarSvg renders shield bar correctly", () => {
  const barSvg = renderShieldBarSvg(2, 3);
  assert.match(barSvg, /<g class="shield-bar"/);
  assert.match(barSvg, /<rect/);

  const state = createState();
  state.ship.shield = 3;
  const svg = renderSvgFrame(state);
  assert.match(svg, /shield-bar/);
});

test("renderHeatMeterSvg renders heat meter bar correctly using state.ship.heat ?? 0", () => {
  const heatSvg = renderHeatMeterSvg(45, 100);
  assert.match(heatSvg, /<g class="heat-meter"/);
  assert.match(heatSvg, /HEAT/);
  assert.match(heatSvg, /<rect/);

  const state = createState();
  state.ship.heat = 75;
  const svg = renderSvgFrame(state);
  assert.match(svg, /heat-meter/);

  // safe if undefined (defaults to 0)
  delete state.ship.heat;
  const svgUndefined = renderSvgFrame(state);
  assert.match(svgUndefined, /heat-meter/);

  // verify renderHeatMeterSvg works with null/undefined heat explicitly
  const nullHeatSvg = renderHeatMeterSvg(undefined, 100);
  assert.match(nullHeatSvg, /heat-meter/);
});

test("formatWaveBanner returns BOSS WAVE on every 5th wave else WAVE <n>", () => {
  assert.equal(formatWaveBanner(1), "WAVE 1");
  assert.equal(formatWaveBanner(4), "WAVE 4");
  assert.equal(formatWaveBanner(5), "BOSS WAVE");
  assert.equal(formatWaveBanner(10), "BOSS WAVE");
  assert.equal(formatWaveBanner(12), "WAVE 12");
});

test("renderSvgFrame adds danger alert red tint overlay when any enemy has y > 380", () => {
  const state = createState();
  // No enemy with y > 380 initially
  const svgNormal = renderSvgFrame(state);
  assert.equal(svgNormal.includes("rgba(239, 68, 68"), false);

  // Add enemy with y <= 380
  state.enemies = [{ x: 100, y: 200, type: "drone" }];
  const svgHigh = renderSvgFrame(state);
  assert.equal(svgHigh.includes("rgba(239, 68, 68"), false);

  // Add enemy with y > 380
  state.enemies = [{ x: 100, y: 385, type: "drone" }];
  const svgDanger = renderSvgFrame(state);
  assert.match(svgDanger, /rgba\(239, 68, 68/);
});

test("drawShipSvg renders pulsing thruster flame glow on starfighter model with tick", () => {
  const state = createState();
  state.ship.model = "starfighter";
  state.tick = 0;
  const svg0 = renderSvgFrame(state);
  assert.match(svg0, /ellipse/);

  state.tick = 5;
  const svg5 = renderSvgFrame(state);
  assert.match(svg5, /ellipse/);
  assert.notEqual(svg0, svg5);
});

test("drawEnemySvg renders enemy HP pips above enemy when hp > 1", () => {
  const enemyHp1 = { x: 100, y: 100, type: "drone", hp: 1 };
  const svgHp1 = renderSvgFrame({ width: 800, height: 600, tick: 0, wave: 1, score: 0, lives: 3, ship: { x: 400, y: 500, model: "starfighter", shield: 3 }, enemies: [enemyHp1], bullets: [] });
  assert.equal(svgHp1.includes("enemy-hp-pips"), false);

  const enemyHp3 = { x: 100, y: 100, type: "drone", hp: 3 };
  const svgHp3 = renderSvgFrame({ width: 800, height: 600, tick: 0, wave: 1, score: 0, lives: 3, ship: { x: 400, y: 500, model: "starfighter", shield: 3 }, enemies: [enemyHp3], bullets: [] });
  assert.match(svgHp3, /enemy-hp-pips/);
  assert.match(svgHp3, /HP: 3/);
});

test("formatComboLabel returns correct tier labels ROOKIE, ACE, LEGEND", () => {
  assert.equal(formatComboLabel(0), "ROOKIE");
  assert.equal(formatComboLabel(50), "ROOKIE");
  assert.equal(formatComboLabel(99), "ROOKIE");
  assert.equal(formatComboLabel(100), "ACE");
  assert.equal(formatComboLabel(250), "ACE");
  assert.equal(formatComboLabel(299), "ACE");
  assert.equal(formatComboLabel(300), "LEGEND");
  assert.equal(formatComboLabel(500), "LEGEND");

  const state = createState();
  state.score = 350;
  const svg = renderSvgFrame(state);
  assert.match(svg, /LEGEND/);
});

test("renderBossHealthBarSvg renders boss health bar when type === 'boss' enemy is present", () => {
  const noBossSvg = renderBossHealthBarSvg([{ type: "grunt", hp: 1 }]);
  assert.equal(noBossSvg, "");

  const boss = { type: "boss", hp: 4, x: 400, y: 90 };
  const bossBarSvg = renderBossHealthBarSvg([boss]);
  assert.match(bossBarSvg, /class="boss-health-bar"/);
  assert.match(bossBarSvg, /BOSS MOTHERSHIP/);

  const state = createState();
  state.wave = 5;
  state.enemies = [boss];
  const svg = renderSvgFrame(state);
  assert.match(svg, /boss-health-bar/);
  assert.match(svg, /boss-enemy/);
});

test("renderGameOverOverlay renders game over overlay when lives <= 0", () => {
  const aliveState = createState();
  aliveState.lives = 3;
  assert.equal(renderGameOverOverlay(aliveState), "");
  const aliveSvg = renderSvgFrame(aliveState);
  assert.equal(aliveSvg.includes("GAME OVER"), false);

  const deadState = createState();
  deadState.lives = 0;
  deadState.score = 420;
  deadState.wave = 3;
  const overlaySvg = renderGameOverOverlay(deadState);
  assert.match(overlaySvg, /class="game-over-overlay"/);
  assert.match(overlaySvg, /GAME OVER/);
  assert.match(overlaySvg, /FINAL SCORE: 420/);
  assert.match(overlaySvg, /WAVE 3/);

  const frameSvg = renderSvgFrame(deadState);
  assert.match(frameSvg, /game-over-overlay/);
  assert.match(frameSvg, /GAME OVER/);
});



