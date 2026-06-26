# Changelog

All notable changes to Maze Muncher are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) (Added / Changed / Fixed / Removed) per release.

## [0.1.0] — Initial implementation

### Added

- **Project scaffold**: TypeScript strict, Vite, Vitest, ESLint, Prettier, linkinator; GitHub
  Actions workflow runs typecheck → lint → test → build → linkinator → deploy to Pages.
- **Design tokens** in `styles.css` and `src/tokens/palette.ts`, kept in sync between
  the DOM shell and canvas-rendered content.
- **Engine layer**: fixed-timestep loop (60 Hz) with catch-up cap, keyboard input mapper,
  integer-scaling renderer, versioned localStorage save with validation, seeded xorshift32
  PRNG, pause-aware timer, and a real Web Audio synthesis module with one-shot SFX plus
  a continuous frequency-modulated siren.
- **Maze authoring + parser**: ASCII layouts with `# . o   T - _ F` tile codes. Three
  layouts ship — `classic` (240 pellets + 4 power pellets, faithful 28x31), `mirror`
  (horizontal flip), and `tight` (denser internal walls).
- **Player**: queued-direction turning at tile centers, instant reversal, wall blocking,
  tunnel wrap, per-pellet cog timing, death animation.
- **Ghost AI**: four canonical algorithms (Blinky direct, Pinky 4-ahead with up-overflow
  quirk, Inky vector-double from Blinky, Clyde 8-tile flee), scatter/chase mode cycle
  with documented per-phase durations and reverse signal, scatter corners per ghost,
  pen-exit with personal + global dot counters and force-exit timer, frightened mode with
  per-level duration, random direction picks, and flashing warning, eyes-state return to
  pen, Cruise Elroy two-stage acceleration on Blinky, tunnel slowdown, collision detection,
  ghost-eat chain scoring (200/400/800/1600).
- **Loop**: lives system with respawn, bonus fruits at the 70th and 170th pellet with
  per-level fruit kind + score table, earned-fruit row in HUD, level progression
  resetting maze + ghosts, game-over screen, restart, extra life at 10,000 points.
- **Modern web polish**: touch swipe input (dominant-axis with threshold), responsive
  integer-scaling renderer, pause/resume (Esc/P keyboard), Web Audio SFX + siren,
  DOM mute icon with persistent state, local high-score persistence per (difficulty,
  mazeId), power-pellet countdown ring around the player that flashes near expiry.
- **Settings & accessibility**: DOM settings panel with volume slider, mute toggle,
  color-blind palette (Wong-safe ghost colors + per-ghost shape symbols), reduced-motion
  toggle (honors OS preference, disables ghost-teeth animation and ring flashing),
  difficulty selector (Easy / Normal / Hard with documented ghost-speed, frightened-duration,
  and Elroy-threshold multipliers), maze selector, speedrun toggle, reset-to-defaults.
- **Visual charm**: CRT scanlines + vignette overlays via CSS, attract mode with
  walking-ghost character intros (BLAZE/ROSE/AQUA/EMBER, nicknames SHADOW/SPEEDY/BASHFUL/
  POKEY), autoplay demo using Manhattan-distance heuristic AI, three intermission
  cutscenes after levels 2, 5, and 9 with their own short animations and skip-on-confirm
  support.
- **Replayability**: three maze layouts (classic, mirror, tight), maze selector in the
  settings panel, speedrun timer mode tracking time to clear 3 levels (default), DNF on
  death, M:SS.cs display, speedrun best time persisted per (difficulty, mazeId), score
  high-score also segmented per (difficulty, mazeId).
- **Tests**: 136 unit tests across engine and game modules covering loop, input,
  storage validation, RNG determinism, maze parsing, movement, scoring, ghost-AI target
  math, tie-breaker order, mode-cycle transitions, pen-exit thresholds, collision,
  fruit spawn, Cruise Elroy, attract-mode AI direction, cutscene trigger, maze registry.
- `README.md`, `DEPLOYMENT.md`.

### Known gaps (deferred)

- **Maze layout previews** (Replayability Modes PRD) — the selector uses a dropdown
  labelled list. Generating actual rendered thumbnails per maze is deferred.
