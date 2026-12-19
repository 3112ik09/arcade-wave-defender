import fs from "node:fs";
import path from "node:path";
import { createState, stepGame } from "../src/sim.js";
import { renderSvgFrame } from "../src/renderer.js";

const args = process.argv.slice(2);
const recordIdx = args.indexOf("--record");
const recordDir = recordIdx !== -1 ? args[recordIdx + 1] || "media/latest" : "";
const labelIdx = args.indexOf("--label");
const label = labelIdx !== -1 ? args[labelIdx + 1] || "" : "";

let state = createState();
const totalTicks = 240;
const captureTicks = new Set([0, 60, 120, 180, 239]);
const frames = [];

for (let t = 0; t < totalTicks; t++) {
  const input = {
    left: t % 80 < 40,
    right: t % 80 >= 40,
    fire: t % 6 === 0,
  };
  state = stepGame(state, input, 1 / 60);

  if (Number.isNaN(state.ship.x) || Number.isNaN(state.score) || Number.isNaN(state.lives)) {
    console.error(`PLAYTEST FAIL: NaN detected at tick ${t}`);
    process.exit(1);
  }
  if (state.ship.x < 24 || state.ship.x > state.width - 24) {
    console.error(`PLAYTEST FAIL: ship out of bounds (${state.ship.x}) at tick ${t}`);
    process.exit(1);
  }
  if (captureTicks.has(t)) {
    frames.push({ tick: t, svg: renderSvgFrame(state, label) });
  }
}

if (typeof state.score !== "number" || state.score <= 0) {
  console.error(`PLAYTEST FAIL: expected positive numeric state.score, got ${state.score}`);
  process.exit(1);
}

if (recordDir) {
  fs.mkdirSync(recordDir, { recursive: true });
  frames.forEach((f, idx) => {
    fs.writeFileSync(path.join(recordDir, `frame-0${idx}.svg`), f.svg, "utf8");
  });
  fs.writeFileSync(
    path.join(recordDir, "summary.json"),
    `${JSON.stringify({ label, ticks: totalTicks, score: state.score, wave: state.wave, lives: state.lives, weapon: state.ship.weapon, shield: state.ship.shield }, null, 2)}\n`,
    "utf8"
  );
}

console.log(`PLAYTEST PASS | ticks=${totalTicks} score=${state.score} wave=${state.wave} lives=${state.lives} weapon=${state.ship.weapon} enemies=${state.enemies.length}`);
