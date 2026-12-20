# OMEGA-MEMORY: Shared Cross-Agent Contract Rules

Read this brief before editing shared state or interfaces so parallel branches stay compatible:

- Resolved SILENT_SEMANTIC_BREAK on sprint-2/claude-points-refactor: **Classification:** SEMANTIC_BREAK **Root Cause:** Branch "sprint-2/claude-points-refactor" modified the internal state or points calculation logic such that `renderScoreBanner` evaluates to zero instead of the expected legacy score of 25. **Omega Memory Contr
- Resolved GIT_CONFLICT on agent/waves: CLASSIFICATION: GIT_CONFLICT Root cause: Both branches modified overlapping regions of `src/sim.js` simultaneously, causing an automatic textual merge failure that requires manual resolution. Shared contract rule: Parallel agents must respect code ownership bo
- Resolved GIT_CONFLICT on agent/waves: CLASSIFICATION: GIT_CONFLICT Root cause: Both branches modified overlapping lines in `src/sim.js` during independent feature implementations without structural semantic incompatibility. Shared contract rule: Parallel agents modifying `src/sim.js` must adhere s
- Resolved GIT_CONFLICT on agent/visuals: CLASSIFICATION: GIT_CONFLICT Root cause: Both branches modified overlapping regions of `src/waves.js` to implement concurrent enemy wave spawn patterns, resulting in a standard git text collision. Shared contract rule: Parallel agents must partition wave defin
