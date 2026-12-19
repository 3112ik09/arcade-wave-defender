export function getThemePalette() {
  return {
    bg: "#0b1020",
    ship: "#38bdf8",
    bullet: "#fde047",
    enemy: "#f43f5e",
    text: "#e2e8f0",
    accent: "#22d3ee",
    label: "CLASSIC v0.1",
  };
}

export function renderCanvas(ctx, state) {
  const p = getThemePalette();
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, state.width, state.height);

  ctx.fillStyle = p.ship;
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y - 16);
  ctx.lineTo(state.ship.x - 18, state.ship.y + 14);
  ctx.lineTo(state.ship.x + 18, state.ship.y + 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.bullet;
  for (const b of state.bullets) {
    ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
  }

  for (const e of state.enemies) {
    ctx.fillStyle = e.type === "diver" ? "#fb923c" : p.enemy;
    ctx.fillRect(e.x - 16, e.y - 12, 32, 24);
  }

  ctx.fillStyle = p.text;
  ctx.font = "16px monospace";
  ctx.fillText(`WAVE ${state.wave}  |  SCORE ${state.score}  |  LIVES ${state.lives}`, 20, 28);
}

export function renderSvgFrame(state, title = "") {
  const p = getThemePalette();
  const enemiesSvg = state.enemies
    .map((e) => {
      const fill = e.type === "diver" ? "#fb923c" : p.enemy;
      return `<rect x="${(e.x - 16).toFixed(1)}" y="${(e.y - 12).toFixed(1)}" width="32" height="22" rx="4" fill="${fill}"/>`;
    })
    .join("");
  const bulletsSvg = state.bullets
    .map((b) => `<rect x="${(b.x - 2).toFixed(1)}" y="${(b.y - 8).toFixed(1)}" width="4" height="14" rx="2" fill="${p.bullet}"/>`)
    .join("");
  const shieldSvg =
    state.ship.shield > 0
      ? `<circle cx="${state.ship.x.toFixed(1)}" cy="${state.ship.y.toFixed(1)}" r="26" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-dasharray="6 4"/>`
      : "";
  const shipSvg = `<polygon points="${state.ship.x.toFixed(1)},${(state.ship.y - 16).toFixed(1)} ${(state.ship.x - 18).toFixed(1)},${(state.ship.y + 14).toFixed(1)} ${(state.ship.x + 18).toFixed(1)},${(state.ship.y + 14).toFixed(1)}" fill="${p.ship}"/>`;
  const hud = `WAVE ${state.wave} | SCORE ${state.score} | LIVES ${state.lives} | WEAPON ${state.ship.weapon}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${state.width} ${state.height}" width="${state.width}" height="${state.height}">
  <rect width="100%" height="100%" fill="${p.bg}"/>
  <text x="20" y="28" fill="${p.text}" font-family="monospace" font-size="16">${hud}</text>
  <text x="780" y="28" text-anchor="end" fill="${p.accent}" font-family="monospace" font-size="14">${title || p.label}</text>
  ${enemiesSvg}
  ${bulletsSvg}
  ${shieldSvg}
  ${shipSvg}
</svg>`;
}
