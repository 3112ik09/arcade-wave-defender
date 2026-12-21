export function formatWaveBanner(wave) {
  return wave > 0 && wave % 5 === 0 ? "BOSS WAVE" : `WAVE ${wave}`;
}

export function formatComboLabel(score) {
  const s = typeof score === "number" && !Number.isNaN(score) ? score : 0;
  if (s >= 300) return "LEGEND";
  if (s >= 100) return "ACE";
  return "ROOKIE";
}

export function getThemePalette() {
  return {
    bg: "#120726",
    ship: "#00f5d4",
    bullet: "#fee440",
    enemy: "#ff006e",
    text: "#f8fafc",
    accent: "#9b5de5",
    wind: "#38bdf8",
    label: "NEON WIND + STARFIELD",
    windEnabled: true,
  };
}

const STARS = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 97 + 41) % 780 + 10,
  y: (i * 53 + 29) % 520 + 40,
  r: (i % 3) + 1,
  speed: 1 + (i % 3),
}));

const WIND_STREAKS = Array.from({ length: 10 }, (_, i) => ({
  y: 75 + i * 50,
  len: 70 + (i % 4) * 35,
  offset: i * 110,
}));

export function drawShipCanvas(ctx, ship, p) {
  ctx.fillStyle = p.ship;
  if (ship.model === "starfighter") {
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
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 32, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawShipSvg(ship, p, tick = 0) {
  const shieldSvg =
    ship.shield > 0
      ? `<circle cx="${ship.x.toFixed(1)}" cy="${ship.y.toFixed(1)}" r="32" fill="none" stroke="${p.accent}" stroke-width="3" stroke-dasharray="6 4"/>`
      : "";
  if (ship.model === "starfighter") {
    const x = ship.x;
    const y = ship.y;
    const pulse = Math.sin(tick * 0.3) * 3 + 7;
    const glowOpacity = (0.6 + Math.sin(tick * 0.3) * 0.4).toFixed(2);
    return `${shieldSvg}
    <polygon points="${x},${y - 22} ${x - 10},${y - 4} ${x - 28},${y + 14} ${x - 10},${y + 10} ${x},${y + 18} ${x + 10},${y + 10} ${x + 28},${y + 14} ${x + 10},${y - 4}" fill="${p.ship}" stroke="#ffffff" stroke-width="1.2"/>
    <rect x="${(x - 3).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="6" height="10" rx="2" fill="#ffffff"/>
    <ellipse cx="${x}" cy="${y + 22}" rx="6" ry="${pulse.toFixed(1)}" fill="#f97316" opacity="${glowOpacity}"/>
    <rect x="${(x - 12).toFixed(1)}" y="${(y + 14).toFixed(1)}" width="5" height="9" rx="2" fill="#f97316"/>
    <rect x="${(x + 7).toFixed(1)}" y="${(y + 14).toFixed(1)}" width="5" height="9" rx="2" fill="#f97316"/>`;
  }
  return `${shieldSvg}<polygon points="${ship.x.toFixed(1)},${(ship.y - 18).toFixed(1)} ${(ship.x - 20).toFixed(1)},${(ship.y + 14).toFixed(1)} ${(ship.x + 20).toFixed(1)},${(ship.y + 14).toFixed(1)}" fill="${p.ship}"/>`;
}

export function drawEnemySvg(e, p) {
  const hp = e.hp ?? 1;
  const hpPips = hp > 1
    ? `<g class="enemy-hp-pips"><text x="${e.x.toFixed(1)}" y="${(e.y - 18).toFixed(1)}" fill="#ffffff" font-family="monospace" font-size="11" text-anchor="middle">HP: ${hp}</text></g>`
    : "";
  if (e.type === "boss") {
    const x = e.x;
    const y = e.y;
    return `${hpPips}<g class="boss-enemy"><rect x="${(x - 36).toFixed(1)}" y="${(y - 20).toFixed(1)}" width="72" height="34" rx="8" fill="#7c3aed" stroke="#f43f5e" stroke-width="2.5"/><polygon points="${x},${y - 26} ${x - 14},${y - 20} ${x + 14},${y - 20}" fill="#f43f5e"/><circle cx="${x - 20}" cy="${y - 3}" r="4" fill="#38bdf8"/><circle cx="${x + 20}" cy="${y - 3}" r="4" fill="#38bdf8"/></g>`;
  }
  if (e.type === "diver") {
    const x = e.x;
    const y = e.y;
    return `${hpPips}<polygon points="${x},${y + 14} ${x - 20},${y - 6} ${x - 8},${y - 14} ${x},${y - 6} ${x + 8},${y - 14} ${x + 20},${y - 6}" fill="#fb923c" stroke="#fef08a" stroke-width="1.5"/>`;
  }
  return `${hpPips}<rect x="${(e.x - 16).toFixed(1)}" y="${(e.y - 12).toFixed(1)}" width="32" height="22" rx="6" fill="${p.enemy}" stroke="#ffffff" stroke-opacity="0.35"/>`;
}

export function renderCanvas(ctx, state) {
  const p = getThemePalette();
  const t = state.tick || 0;
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, state.width, state.height);

  // Animated drifting starfield
  ctx.fillStyle = "#ffffff88";
  for (const s of STARS) {
    const sx = (s.x + t * s.speed * 1.4) % state.width;
    ctx.fillRect(sx, s.y, s.r, s.r);
  }

  // Animated cosmic wind streaks blowing across the background
  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.lineWidth = 2;
  for (const w of WIND_STREAKS) {
    const x0 = ((w.offset + t * 5) % (state.width + 160)) - 120;
    ctx.beginPath();
    ctx.moveTo(x0, w.y);
    ctx.quadraticCurveTo(x0 + w.len / 2, w.y - 10, x0 + w.len, w.y + 6);
    ctx.stroke();
  }

  drawShipCanvas(ctx, state.ship, p);

  ctx.fillStyle = p.bullet;
  for (const b of state.bullets) {
    ctx.fillRect(b.x - 2.5, b.y - 8, 5, 15);
  }

  for (const e of state.enemies) {
    const hp = e.hp ?? 1;
    if (hp > 1) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`HP: ${hp}`, e.x, e.y - 18);
    }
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

  ctx.fillStyle = "rgba(30, 16, 61, 0.88)";
  ctx.fillRect(0, 0, state.width, 42);
  ctx.fillStyle = p.text;
  ctx.font = "bold 16px monospace";
  ctx.fillText(`${formatWaveBanner(state.wave)}  |  SCORE ${state.score}  |  LIVES ${state.lives}  |  ${formatComboLabel(state.score)}`, 20, 27);
}

export function renderShieldBarSvg(shield, max = 3) {
  const current = Math.max(0, Math.min(shield, max));
  const boxWidth = 14;
  const boxHeight = 10;
  const gap = 4;
  const totalWidth = max * boxWidth + (max - 1) * gap;
  const startX = 420;
  const startY = 16;

  let rects = "";
  for (let i = 0; i < max; i++) {
    const x = startX + i * (boxWidth + gap);
    const filled = i < current;
    const fill = filled ? "#00f5d4" : "rgba(255,255,255,0.15)";
    const stroke = filled ? "#ffffff" : "rgba(255,255,255,0.3)";
    rects += `<rect x="${x}" y="${startY}" width="${boxWidth}" height="${boxHeight}" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
  }
  return `<g class="shield-bar" aria-label="Shields">${rects}</g>`;
}

export function renderBossHealthBarSvg(enemies) {
  const boss = enemies ? enemies.find((e) => e.type === "boss") : null;
  if (!boss) return "";
  const maxHp = 6;
  const hp = Math.max(0, Math.min(boss.hp ?? maxHp, maxHp));
  const barWidth = 220;
  const barHeight = 12;
  const startX = 290;
  const startY = 52;
  const fillWidth = (hp / maxHp) * barWidth;

  return `<g class="boss-health-bar" aria-label="Boss HP">
    <text x="${startX + barWidth / 2}" y="${startY - 4}" fill="#f43f5e" font-family="monospace" font-weight="bold" font-size="12" text-anchor="middle">BOSS MOTHERSHIP</text>
    <rect x="${startX}" y="${startY}" width="${barWidth}" height="${barHeight}" rx="4" fill="rgba(255,255,255,0.15)" stroke="#f43f5e" stroke-width="1.5"/>
    <rect x="${startX}" y="${startY}" width="${fillWidth.toFixed(1)}" height="${barHeight}" rx="4" fill="#f43f5e"/>
  </g>`;
}

export function renderHeatMeterSvg(heat = 0, max = 100) {
  const current = Math.max(0, Math.min(heat ?? 0, max));
  const barWidth = 80;
  const barHeight = 10;
  const startX = 570;
  const startY = 16;

  const fillWidth = (current / max) * barWidth;
  const heatColor = current > 80 ? "#ef4444" : current > 50 ? "#f97316" : "#3b82f6";

  return `<g class="heat-meter" aria-label="Weapon Heat">
    <text x="${startX - 35}" y="${startY + 9}" fill="#94a3b8" font-family="monospace" font-size="12">HEAT</text>
    <rect x="${startX}" y="${startY}" width="${barWidth}" height="${barHeight}" rx="3" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
    <rect x="${startX}" y="${startY}" width="${fillWidth.toFixed(1)}" height="${barHeight}" rx="3" fill="${heatColor}"/>
  </g>`;
}

export function renderGameOverOverlay(state) {
  if (!state || state.lives > 0) return "";
  const width = state.width || 800;
  const height = state.height || 600;
  const cx = width / 2;
  const cy = height / 2;

  return `<g class="game-over-overlay" aria-label="Game Over">
    <rect width="100%" height="100%" fill="rgba(18, 7, 38, 0.85)"/>
    <rect x="${cx - 200}" y="${cy - 90}" width="400" height="180" rx="12" fill="#1e103d" stroke="#f43f5e" stroke-width="2.5"/>
    <text x="${cx}" y="${cy - 30}" fill="#f43f5e" font-family="monospace" font-weight="bold" font-size="28" text-anchor="middle">GAME OVER</text>
    <text x="${cx}" y="${cy + 10}" fill="#f8fafc" font-family="monospace" font-size="16" text-anchor="middle">FINAL SCORE: ${state.score ?? 0} | WAVE ${state.wave ?? 1}</text>
    <text x="${cx}" y="${cy + 50}" fill="#94a3b8" font-family="monospace" font-size="13" text-anchor="middle">PRESS R TO RESTART</text>
  </g>`;
}

export function renderSvgFrame(state, title = "") {
  const p = getThemePalette();
  const t = state.tick || 0;
  const starsSvg = STARS.map((s) => {
    const sx = ((s.x + t * s.speed * 1.4) % state.width).toFixed(1);
    return `<circle cx="${sx}" cy="${s.y}" r="${s.r}" fill="#ffffff" opacity="0.55"/>`;
  }).join("");
  const windSvg = WIND_STREAKS.map((w) => {
    const x0 = (((w.offset + t * 5) % (state.width + 160)) - 120).toFixed(1);
    const xm = (Number(x0) + w.len / 2).toFixed(1);
    const x1 = (Number(x0) + w.len).toFixed(1);
    return `<path d="M ${x0} ${w.y} Q ${xm} ${w.y - 10} ${x1} ${w.y + 6}" fill="none" stroke="${p.wind}" stroke-width="2" opacity="0.45"/>`;
  }).join("");
  const enemiesSvg = state.enemies.map((e) => drawEnemySvg(e, p)).join("");
  const bulletsSvg = state.bullets
    .map((b) => `<rect x="${(b.x - 2.5).toFixed(1)}" y="${(b.y - 8).toFixed(1)}" width="5" height="15" rx="2.5" fill="${p.bullet}"/>`)
    .join("");
  const shipSvg = drawShipSvg(state.ship, p, t);
  const shield = state.ship && typeof state.ship.shield === "number" ? state.ship.shield : 3;
  const shieldBarSvg = renderShieldBarSvg(shield, 3);
  const heat = state.ship && typeof state.ship.heat === "number" ? state.ship.heat : 0;
  const heatMeterSvg = renderHeatMeterSvg(state.ship?.heat ?? 0, 100);
  const bossHealthBarSvg = renderBossHealthBarSvg(state.enemies);
  const gameOverOverlay = renderGameOverOverlay(state);
  const hud = `${formatWaveBanner(state.wave)} | SCORE ${state.score} | LIVES ${state.lives} | MODEL ${state.ship.model || "classic"} | ${formatComboLabel(state.score)}`;

  const dangerTint = state.enemies.some((e) => e.y > 380)
    ? `<rect width="100%" height="100%" fill="rgba(239, 68, 68, 0.18)" pointer-events="none"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${state.width} ${state.height}" width="${state.width}" height="${state.height}">
  <rect width="100%" height="100%" fill="${p.bg}"/>
  ${starsSvg}
  ${windSvg}
  ${dangerTint}
  <rect x="0" y="0" width="${state.width}" height="42" fill="#1e103d" opacity="0.88"/>
  <text x="20" y="27" fill="${p.text}" font-family="monospace" font-weight="bold" font-size="16">${hud}</text>
  ${shieldBarSvg}
  ${heatMeterSvg}
  ${bossHealthBarSvg}
  <text x="780" y="27" text-anchor="end" fill="${p.ship}" font-family="monospace" font-weight="bold" font-size="14">${title || p.label}</text>
  ${enemiesSvg}
  ${bulletsSvg}
  ${shipSvg}
  ${gameOverOverlay}
</svg>`;
}
