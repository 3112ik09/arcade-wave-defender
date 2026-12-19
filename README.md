# Arcade Wave Defender

A small, deterministic 2D Canvas Space Invaders game used as the live target repository for **Branch Keeper** (WeMakeDevs Night Shift Hackathon).

## Quick Start
```bash
npm test          # Unit tests
npm run playtest  # 5-second headless scripted playtest + invariants
npm run record    # Captures visual SVG frames of the scripted run
```

Open `index.html` via any local static server (e.g. `python3 -m http.server`) to play with Left/Right arrows + Space.

## Branches
- `main`: Clean v0.1.0 baseline + `CONTRACTS.md`.
- `agent/ship`: Twin-laser weapon + ship shield (`features/ship.json`).
- `agent/visuals`: Neon starfield theme + HUD overlay (`features/visuals.json`).
- `agent/waves`: Dive-bomber enemy wave + **disclosed planted clash** (renames `score` -> `points`, caught & reconciled overnight by Branch Keeper).
