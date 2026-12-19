# Arcade Wave Defender — Interface Contracts

Every parallel coding agent MUST obey these shared contracts:

1. **World Coordinates:** Fixed 2D playfield `width = 800`, `height = 600`. Ship stays within `24 <= ship.x <= 776`.
2. **Fixed Timestep:** Simulation runs deterministically at `dt = 1 / 60` seconds per tick (`stepGame(state, input, dt)`).
3. **Canonical State Schema:** `createState()` MUST keep these top-level keys:
   - `score` (non-negative finite integer — NEVER rename or drop `score`)
   - `lives` (integer `>= 0`)
   - `wave` (integer `>= 1`)
   - `ship` (`{ x, y, speed, cooldown, weapon, shield }`)
   - `bullets` (array of `{ x, y, vy }`)
   - `enemies` (array of `{ x, y, vx, hp, type, points }`)
4. **Invariants (checked by `npm run playtest`):**
   - No `NaN` coordinates, score, or lives.
   - Ship stays in bounds.
   - Scripted fire hits enemies and increases `state.score`.
5. **Code Ownership:** See `CODEOWNERS`. Each agent declares its features in `features/<agent>.json`.
