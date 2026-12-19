export function getThemePalette() {
  return {
    bg: "#0b1020",
    ship: "#38bdf8",
    bullet: "#fde047",
    enemy: "#f43f5e",
    text: "#e2e8f0",
    accent: "#22d3ee",
    label: "CLASSIC v0.1",
    windEnabled: false,
  };
}

export function drawShipCanvas(ctx, ship, p) {
  ctx.fillStyle = p.ship;
  if (ship.model === "starfighter") {
    // Swept-wing twin-thruster starfighter model
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y - 22);
    ctx.lineTo(ship.x - 10, ship.y - 4);
    ctx.lineTo(ship.x - 28, ship.y + 14);
    ctx.lineTo(ship.x - 10, ship.y + 10);
    ctx.lineTo(ship.x, ship.y + 18);
    ctx.lineTo(ship.x + 10, ship.y + 10);
    ctx.lineTo(ship.x + 28, ship.y + 14);
    ctx.lineTo(ship.x + 10, ship.y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(ship.x - 3, ship.y - 10, 6, 10);
    ctx.fillStyle = "#f97316";
    ctx.fillRect(ship.x - 12, ship.y + 14, 5, 8);
    ctx.fillRect(ship.x + 7, ship.y + 14, 5, 8);
  } else {
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y - 16);
    ctx.lineTo(ship.x - 18, ship.y + 14);
    ctx.lineTo(ship.x + 18, ship.y + 14);
    ctx.closePath();
    ctx.fill();
  }
  if (ship.shield > 0) {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 32, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawShipSvg(ship, p) {
  const shieldSvg =
    ship.shield > 0
      ? `<circle cx="${ship.x.toFixed(1)}" cy="${ship.y.toFixed(1)}" r="32" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-dasharray="6 4"/>`
      : "";
  if (ship.model === "starfighter") {
    const x = ship.x;
    const y = ship.y;
    return `${shieldSvg}
    <polygon points="${x},${y - 22} ${x - 10},${y - 4} ${x - 28},${y + 14} ${x - 10},${y + 10} ${x},${y + 18} ${x + 10},${y + 10} ${x + 28},${y + 14} ${x + 10},${y - 4}" fill="${p.ship}" stroke="#ffffff" stroke-width="1.2"/>
    <rect x="${(x - 3).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="6" height="10" rx="2" fill="#ffffff"/>
    <rect x="${(x - 12).toFixed(1)}" y="${(y + 14).toFixed(1)}" width="5" height="9" rx="2" fill="#f97316"/>
    <rect x="${(x + 7).toFixed(1)}" y="${(y + 14).toFixed(1)}" width="5" height="9" rx="2" fill="#f97316"/>`;
  }
  return `${shieldSvg}<polygon points="${ship.x.toFixed(1)},${(ship.y - 16).toFixed(1)} ${(ship.x - 18).toFixed(1)},${(ship.y + 14).toFixed(1)} ${(ship.x + 18).toFixed(1)},${(ship.y + 14).toFixed(1)}" fill="${p.ship}"/>`;
}

export function drawEnemySvg(e, p) {
  if (e.type === "diver") {
    const x = e.x;
    const y = e.y;
    return `<polygon points="${x},${y + 14} ${x - 20},${y - 6} ${x - 8},${y - 14} ${x},${y - 6} ${x + 8},${y - 14} ${x + 20},${y - 6}" fill="#fb923c" stroke="#fef08a" stroke-width="1.5"/>`;
  }
  return `<rect x="${(e.x - 16).toFixed(1)}" y="${(e.y - 12).toFixed(1)}" width="32" height="22" rx="4" fill="${p.enemy}"/>`;
}

export function renderCanvas(ctx, state) {
  const p = getThemePalette();
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, state.width, state.height);

  drawShipCanvas(ctx, state.ship, p);

  ctx.fillStyle = p.bullet;
  for (const b of state.bullets) {
    ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
  }

  for (const e of state.enemies) {
    ctx.fillStyle = e.type === "diver" ? "#fb923c" : p.enemy;
    if (e.type === "diver") {
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + 14);
      ctx.lineTo(e.x - 20, e.y - 6);
      ctx.lineTo(e.x, e.y - 14);
      ctx.lineTo(e.x + 20, e.y - 6);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(e.x - 16, e.y - 12, 32, 24);
    }
  }

  ctx.fillStyle = p.text;
  ctx.font = "16px monospace";
  ctx.fillText(`WAVE ${state.wave}  |  SCORE ${state.score}  |  LIVES ${state.lives}`, 20, 28);
}

export function renderSvgFrame(state, title = "") {
  const p = getThemePalette();
  const enemiesSvg = state.enemies.map((e) => drawEnemySvg(e, p)).join("");
  const bulletsSvg = state.bullets
    .map((b) => `<rect x="${(b.x - 2).toFixed(1)}" y="${(b.y - 8).toFixed(1)}" width="4" height="14" rx="2" fill="${p.bullet}"/>`)
    .join("");
  const shipSvg = drawShipSvg(state.ship, p);
  const hud = `WAVE ${state.wave} | SCORE ${state.score} | LIVES ${state.lives} | MODEL ${state.ship.model || "classic"}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${state.width} ${state.height}" width="${state.width}" height="${state.height}">
  <rect width="100%" height="100%" fill="${p.bg}"/>
  <text x="20" y="28" fill="${p.text}" font-family="monospace" font-size="16">${hud}</text>
  <text x="780" y="28" text-anchor="end" fill="${p.accent}" font-family="monospace" font-size="14">${title || p.label}</text>
  ${enemiesSvg}
  ${bulletsSvg}
  ${shipSvg}
</svg>`;
}
