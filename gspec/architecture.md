---
spec-version: v1
---

# Technical Architecture

## 1. Overview

The application is a single-page, client-only 2D arcade game implemented in **TypeScript (strict)**, rendered to an HTML5 **Canvas 2D** context, bundled with **Vite**, and deployed as a static site to **GitHub Pages**. There is no server, database, or network dependency at runtime.

**Architectural pattern:** A thin **engine layer** (game loop, input, audio, rendering, storage, RNG) hosts a **game layer** that is organized as **plain typed state + pure systems**. Each tick the systems read state, compute the next state, and emit events that the game layer's reducer consumes. Rendering is a pure function of the resulting state.

**Key architectural decisions:**

- **Fixed-timestep simulation at 60 Hz** decoupled from `requestAnimationFrame`. Update logic is deterministic and frame-rate independent (per `stack.md` §15).
- **Plain typed state** for the game model — no ECS framework, no state library. The model is small enough that explicit types and discriminated unions out-perform abstraction.
- **Tile-based world with sub-pixel entity positions.** The maze is a 28x36 tile grid at 8px per tile; entities track integer tile coordinates plus a sub-tile pixel offset.
- **Top-level state machine** governs which screens render and which subsystems tick. Subsystems (e.g., ghost mode, pen exit) are independent state machines driven by world events.
- **DOM is presentation chrome only.** Settings panel, pause overlay, and on-touch-device hints are DOM; everything inside the playfield (including the HUD score header and lives row) is canvas-rendered to scale with the rest of the game.
- **Logical resolution: 224x288 portrait.** Matches the original arcade game (28 columns x 36 rows at 8px). Scaled to the viewport by integer factors with pillarbox letterboxing on landscape monitors.

**System boundaries:**

- **In scope:** The browser game (TypeScript bundle), static assets (sprites, optional fonts, audio), and the GitHub Pages deployment.
- **External:** GitHub Pages CDN (static hosting) and GitHub Actions (CI/CD). No other runtime third parties.

**Feature mapping:** Every feature in `gspec/features/` is served by this architecture:

| Feature | Primary modules |
|---|---|
| Core Gameplay Loop | `game/state`, `game/maze`, `game/entities/*`, `game/systems/*`, `render/draw-maze`, `render/draw-entities`, `render/draw-hud` |
| Ghost AI & Behavior | `game/systems/ghost-ai`, `game/systems/mode-cycle`, `game/systems/pen-exit`, `game/systems/elroy`, `game/tables/*` |
| Modern Web Polish | `engine/input` (swipe), `engine/renderer` (responsive scaling), `engine/audio` (mute), `engine/storage` (high score), `render/draw-hud` (countdown ring) |
| Settings & Accessibility | `ui/settings`, `engine/storage`, plus systems hooks into `game/tables/*` for difficulty scaling |
| Visual Charm & Authenticity | `game/cutscenes/*`, `game/attract` |
| Replayability Modes | `game/levels/*`, `engine/storage` (per-maze, per-difficulty entries), `ui/start-screen` |

## 2. Project Structure

### Directory Layout

```
maze-muncher/
├── src/
│   ├── main.ts                    # Entry: mount DOM, create canvas, start loop
│   ├── engine/                    # Reusable engine layer
│   │   ├── loop.ts                # Fixed-timestep update + RAF render
│   │   ├── input.ts               # Keyboard + swipe → abstract Direction/Action
│   │   ├── renderer.ts            # Canvas creation, integer scaling, resize handling
│   │   ├── audio.ts               # Web Audio chiptune synthesis + SFX scheduling
│   │   ├── storage.ts             # localStorage with versioning + validation
│   │   ├── rng.ts                 # Seeded xorshift PRNG
│   │   └── timer.ts               # Pause-aware timers (mode cycle, fruit, idle)
│   ├── game/                      # Game-specific logic (pure where possible)
│   │   ├── state.ts               # GameState type + top-level state machine
│   │   ├── world.ts               # Per-tick world update (orchestrates systems)
│   │   ├── events.ts              # Game event types (pellet-eaten, ghost-eaten…)
│   │   ├── maze.ts                # Maze data structure, tile types, parse helper
│   │   ├── entities/              # Entity data shapes + per-tick update logic
│   │   │   ├── player.ts          # Pac-Man-equivalent: pos, dir, queued dir
│   │   │   ├── ghost.ts           # Ghost: pos, dir, mode, target, kind
│   │   │   └── fruit.ts           # Bonus fruit: pos, kind, ttl
│   │   ├── systems/               # Pure update functions
│   │   │   ├── movement.ts        # Tile + sub-pixel pathing with queued direction
│   │   │   ├── collision.ts       # Player-vs-ghost detection
│   │   │   ├── ghost-ai.ts        # Per-ghost target-tile algorithms + chooser
│   │   │   ├── mode-cycle.ts      # Scatter/Chase/Frightened state machine
│   │   │   ├── pen-exit.ts        # Per-ghost dot counters + global timer fallback
│   │   │   ├── elroy.ts           # Cruise Elroy stage tracker
│   │   │   ├── scoring.ts         # Score accumulator + extra-life award
│   │   │   └── fruit-spawn.ts     # Fruit appearance at 70/170 pellet thresholds
│   │   ├── tables/                # Data tables from the Pac-Man Dossier
│   │   │   ├── speeds.ts          # Per-level speed table (player + ghosts)
│   │   │   ├── modes.ts           # Per-level scatter/chase/frightened durations
│   │   │   ├── fruits.ts          # Per-level fruit kind + score
│   │   │   ├── elroy.ts           # Per-level Cruise Elroy thresholds
│   │   │   └── pen-dots.ts        # Per-level pen-exit dot counts + global timer
│   │   ├── levels/                # Maze layouts
│   │   │   └── classic.ts         # Original 28x36 maze (string + parsed grid)
│   │   ├── cutscenes/             # Intermission animations (P2)
│   │   │   ├── after-level-2.ts
│   │   │   ├── after-level-5.ts
│   │   │   └── after-level-9.ts
│   │   └── attract.ts             # Idle autoplay AI + ghost-intro choreography
│   ├── render/                    # Draw functions (thin; consume state)
│   │   ├── draw-maze.ts           # Offscreen-cached maze background
│   │   ├── draw-entities.ts       # Player, ghosts, fruits, power-pellet blink
│   │   ├── draw-hud.ts            # Score header, lives, fruit row, countdown ring
│   │   └── draw-overlays.ts       # READY / PAUSED / GAME OVER in-canvas text
│   ├── ui/                        # DOM presentation chrome
│   │   ├── start-screen.ts        # Title + maze + difficulty + speedrun selector
│   │   ├── settings-panel.ts      # Settings panel DOM + bindings
│   │   ├── touch-overlay.ts       # Swipe gesture detection on the canvas surface
│   │   └── frame.ts               # Pillarbox container + DOM mute icon
│   ├── tokens/
│   │   └── palette.ts             # TS mirror of style.md CSS custom properties
│   ├── constants.ts               # Tile size, logical resolution, base tuning values
│   └── types.ts                   # Shared types: Direction, Tile, GhostKind, Mode
├── public/                        # Static assets (copied verbatim to dist/)
│   ├── sprites/                   # Sprite sheets (e.g. spritesheet.png + sprites.json)
│   ├── audio/                     # Optional sampled audio (chiptune synthesis preferred)
│   └── fonts/                     # Optional self-hosted Press Start 2P / VT323
├── tests/                         # Vitest tests mirroring src/
│   ├── engine/
│   └── game/
├── index.html                     # Page shell: mounts canvas + UI containers
├── styles.css                     # Page shell + DOM overlays + settings panel
├── vite.config.ts                 # Vite config (includes GitHub Pages base)
├── tsconfig.json                  # TS strict mode
├── package.json                   # npm scripts + dependencies
├── .github/
│   └── workflows/
│       └── deploy.yml             # CI: typecheck → lint → test → build → linkinator → Pages
├── README.md
├── DEPLOYMENT.md
└── gspec/                         # Living specifications (already exists)
```

### File Naming Conventions

Per `practices.md` §2 (kebab-case files):

- **Source files:** `kebab-case.ts` (e.g. `ghost-ai.ts`, `mode-cycle.ts`).
- **Test files:** `<module>.test.ts` co-located in `tests/` mirroring `src/` (e.g. `tests/game/systems/ghost-ai.test.ts`).
- **Type-only files:** `types.ts` per directory; shared cross-module types in `src/types.ts`.
- **Constants:** `constants.ts` at the appropriate level; `UPPER_SNAKE_CASE` for the constants themselves.
- **No barrel files.** Import the specific module, not a re-export.

### Key File Locations

| Concern | File |
|---|---|
| **Entry point** | `src/main.ts` |
| **Game loop** | `src/engine/loop.ts` |
| **Top-level state machine** | `src/game/state.ts` |
| **Maze definitions** | `src/game/levels/classic.ts` (and future siblings) |
| **Tuning data tables** | `src/game/tables/*.ts` |
| **Design tokens (TS)** | `src/tokens/palette.ts` (mirrors `style.md` CSS custom properties) |
| **Design tokens (CSS)** | `styles.css` `:root` block (mirrors `style.md`) |
| **localStorage adapter** | `src/engine/storage.ts` |
| **Vite config & base path** | `vite.config.ts` |
| **CI/CD workflow** | `.github/workflows/deploy.yml` |
| **Static assets** | `public/sprites/`, `public/audio/`, `public/fonts/` |

## 3. Data Model

This application has **no persistent server-side data**. The data model is **in-memory game state** plus a small **localStorage schema** for settings and best scores.

### In-Memory Game State

The game state is a single `GameState` value updated each tick by `world.ts`. Substates have their own shapes.

```mermaid
classDiagram
    GameState "1" *-- "1" World
    GameState "1" *-- "1" Hud
    GameState "1" *-- "1" Screen
    World "1" *-- "1" Maze
    World "1" *-- "1" Player
    World "1" *-- "4" Ghost
    World "1" *-- "0..1" Fruit
    World "1" *-- "1" ModeCycle
    World "1" *-- "1" PenExit
    World "1" *-- "1" Elroy

    class GameState {
        +Screen screen
        +Hud hud
        +World world
        +Settings settings
        +number seed
        +number frame
    }
    class Screen {
        <<discriminated union>>
        +Attract | Ready | Playing | Paused | GameOver | Cutscene | SettingsOpen
    }
    class Hud {
        +number score
        +number highScore
        +number lives
        +number level
        +FruitKind[] earnedFruits
        +boolean extraLifeAwarded
    }
    class World {
        +Maze maze
        +Player player
        +Ghost[] ghosts
        +Fruit? fruit
        +ModeCycle modeCycle
        +PenExit penExit
        +Elroy elroy
        +number pelletsRemaining
        +number powerPelletsRemaining
        +FrightenedState frightened
        +number ghostChain
    }
    class Maze {
        +Tile[][] tiles
        +int width
        +int height
        +Vec2 tunnelLeft
        +Vec2 tunnelRight
        +Vec2[] pelletPositions
        +Vec2[] powerPelletPositions
        +Vec2 fruitSpawnTile
        +Vec2 penInteriorTile
        +Vec2 penDoorTile
        +Vec2[4] scatterCorners
        +Vec2[4] ghostHomeTiles
    }
    class Player {
        +Vec2 tile
        +Vec2 subPixel
        +Direction direction
        +Direction queuedDirection
        +boolean alive
        +number deathAnimFrame
    }
    class Ghost {
        +GhostKind kind
        +Vec2 tile
        +Vec2 subPixel
        +Direction direction
        +GhostMode mode
        +Vec2 target
        +boolean reverseScheduled
        +int penDotsEaten
    }
    class Fruit {
        +FruitKind kind
        +Vec2 tile
        +int ttlFrames
    }
    class ModeCycle {
        +int phaseIndex
        +int phaseFramesRemaining
        +Mode currentMode
    }
    class PenExit {
        +Map~GhostKind, int~ dotCounters
        +int globalDotTimer
        +boolean globalCounterActive
    }
    class Elroy {
        +int stage
    }
```

### Type Reference

The Mermaid diagram cannot capture validation, enums, or constraints. The concrete TypeScript types (sketched here for the implementing agent) live in `src/types.ts` and per-module type files.

#### `Vec2`, `Direction`, `Tile`

```ts
type Vec2 = { x: number; y: number };
type Direction = 'up' | 'down' | 'left' | 'right' | 'none';
type Tile =
  | { kind: 'wall' }
  | { kind: 'path'; hasPellet: boolean; hasPowerPellet: boolean }
  | { kind: 'tunnel' }
  | { kind: 'pen-door' }
  | { kind: 'pen-interior' }
  | { kind: 'fruit-spawn' }
  | { kind: 'out-of-bounds' };
```

| Field | Constraints |
|---|---|
| `tile.x`, `tile.y` | Integer; `0 ≤ x < maze.width`, `0 ≤ y < maze.height` |
| `subPixel.x`, `subPixel.y` | `0 ≤ s < 8` (one tile = 8 pixels) |
| `direction` | One of five values; `none` only valid for non-moving (e.g., game start) entities |
| `Tile.kind` | Discriminated union; switch must be exhaustive |

Introduced by: [Core Gameplay Loop](features/core-gameplay-loop.md), [Ghost AI & Behavior](features/ghost-ai-and-behavior.md)

#### `GhostKind`, `GhostMode`

```ts
type GhostKind = 'blinky' | 'pinky' | 'inky' | 'clyde';
type GhostMode =
  | { kind: 'inPen'; framesUntilLeave: number }
  | { kind: 'leavingPen' }
  | { kind: 'scatter' }
  | { kind: 'chase' }
  | { kind: 'frightened'; framesRemaining: number; flashing: boolean }
  | { kind: 'eyes'; targetTile: Vec2 }
  | { kind: 'returningToPen' };
```

| Field | Constraints |
|---|---|
| `GhostKind` | Stable identity; each kind has a fixed scatter corner and home tile |
| `GhostMode.kind` | Discriminated; transitions defined by `game/systems/mode-cycle.ts` |
| `frightened.framesRemaining` | 0 ≤ value; flashing flag set during the final ~120 frames |

Introduced by: [Ghost AI & Behavior](features/ghost-ai-and-behavior.md)

#### `FruitKind`, `Mode`, `Screen`

```ts
type FruitKind = 'cherry' | 'strawberry' | 'orange' | 'apple' | 'melon' | 'galaxian' | 'bell' | 'key';
type Mode = 'scatter' | 'chase'; // Excludes 'frightened' which suspends the cycle
type Screen =
  | { kind: 'attract'; phaseFrames: number }
  | { kind: 'ready'; framesRemaining: number }
  | { kind: 'playing' }
  | { kind: 'paused' }
  | { kind: 'gameOver'; framesUntilAttract: number }
  | { kind: 'cutscene'; id: 'after-2' | 'after-5' | 'after-9'; framesRemaining: number }
  | { kind: 'settingsOpen'; returnTo: Screen };
```

Introduced by: [Core Gameplay Loop](features/core-gameplay-loop.md), [Visual Charm & Authenticity](features/visual-charm.md), [Settings & Accessibility](features/settings-and-accessibility.md)

### Persisted State (localStorage)

Persistence is intentionally minimal and exists only to support the polish, settings, and replayability features. Schema is versioned to permit safe migrations or resets.

```mermaid
erDiagram
    Save ||--|| Settings : "contains"
    Save ||--o{ HighScoreEntry : "contains"
    Save ||--o{ SpeedrunBestEntry : "contains"
    Save ||--|| Progress : "contains"

    Save {
        int schemaVersion "current = 1"
    }
    Settings {
        boolean mute "default false"
        number volume "0..1, default 1.0"
        boolean colorBlindPalette "default false"
        boolean reducedMotion "default OS preference"
        string difficulty "easy|normal|hard"
    }
    HighScoreEntry {
        string difficulty
        string mazeId
        int score
    }
    SpeedrunBestEntry {
        string difficulty
        string mazeId
        int timeCentiseconds
    }
    Progress {
        string lastMazeId
        string lastDifficulty
    }
```

#### Storage Conventions

- **Key prefix:** all entries live under a single root key `maze-muncher:save:v1`. The whole save object is JSON-serialized.
- **Schema versioning:** `schemaVersion` is the source of truth. On load, if `schemaVersion` does not match the current version, the save is **reset to defaults** (no migration logic for v1).
- **Validation on read:** numeric fields are clamped (e.g. score ≥ 0, volume in [0, 1]); enum fields fall back to defaults if unknown. A tampered or corrupt entry must never crash the game (per `stack.md` §8).
- **Composite key:** high scores and speedrun bests are keyed on `(difficulty, mazeId)`. The schema supports up to 3 difficulties × N mazes.
- **No PII.** No user identifier, no email, no analytics. Pure local preferences.

Introduced by: [Modern Web Polish](features/modern-web-polish.md), [Settings & Accessibility](features/settings-and-accessibility.md), [Replayability Modes](features/replayability-modes.md)

### Maze Data Format

A maze is defined as a single multi-line ASCII string parsed at module load into a typed `Maze` value. This keeps the layout human-readable in source and version-controllable as text.

```
'#' = wall
'.' = path with pellet
'o' = path with power pellet
' ' = path with no pellet (intersections used by ghost pathing only)
'T' = tunnel tile (path + tunnel behavior)
'-' = pen door
'_' = pen interior
'F' = fruit spawn tile (path)
```

A separate metadata block declares scatter corners, ghost home tiles, the pen interior, tunnel endpoints, and the fruit spawn. The parser produces a `Maze` with pre-computed indices (pellet positions, power pellet positions, intersection map for ghost pathing).

Introduced by: [Core Gameplay Loop](features/core-gameplay-loop.md), [Replayability Modes](features/replayability-modes.md)

## 4. API Design

**Not Applicable.** The application is client-only. There is no server, no REST/GraphQL API, and no network traffic at runtime.

## 5. Page & Component Architecture

### Page Map

A single HTML page hosts the canvas and DOM overlays. There is no router. "Screens" are application states rendered by switching the active overlay and what the canvas draws.

```mermaid
graph TD
    Index["index.html (single page)"]
    Index --> Frame["Frame: pillarbox container + canvas + DOM overlays"]
    Frame --> Canvas["Canvas: playfield + HUD + in-canvas overlays (READY/PAUSED/GAME OVER)"]
    Frame --> Overlays["DOM overlay layer"]
    Overlays --> StartScreen["Start Screen UI (maze/difficulty/speedrun toggle)"]
    Overlays --> SettingsPanel["Settings Panel UI"]
    Overlays --> MuteIcon["Mute corner icon"]
    Overlays --> TouchHint["First-time touch swipe hint"]
```

The **start screen** is a DOM overlay rather than canvas-drawn because it carries the maze/difficulty/speedrun selectors that benefit from real form controls. Once the player starts a game, the DOM start screen hides and the canvas takes over.

In-canvas overlays (READY, PAUSED, GAME OVER text) are drawn on the playfield canvas at the logical resolution and scale uniformly with it. The Settings Panel and Mute Icon are DOM because they live outside the playfield's logical resolution and need real text-input/click behavior across viewports.

### Shared Components

The application is too small to justify a component library. The DOM surface is a handful of named modules:

| Module | Purpose | Features using it |
|---|---|---|
| `ui/start-screen.ts` | Title, maze picker, difficulty picker, speedrun toggle, best-score display, "Press Start" prompt | Core Gameplay Loop, Replayability Modes |
| `ui/settings-panel.ts` | Volume slider, mute, color-blind palette, reduced motion, difficulty, reset-to-defaults | Settings & Accessibility |
| `ui/touch-overlay.ts` | Swipe gesture detection on the canvas surface (no visible UI; just a transparent gesture-handler region) | Modern Web Polish |
| `ui/frame.ts` | Outer pillarbox container, persistent mute icon in a screen corner | Modern Web Polish |
| `render/draw-hud.ts` | Score header, lives row, earned-fruit row, power-pellet countdown ring | Core Gameplay Loop, Modern Web Polish |
| `render/draw-overlays.ts` | In-canvas "READY", "PAUSED", "GAME OVER", and the 1Hz-blinking "PRESS START" prompt | Core Gameplay Loop |

### Component Patterns

- **Rendering follows the stack convention** (`stack.md` §4): rendering is a pure function of state. No DOM updates from within the update step; the loop calls `render(state)` after each frame.
- **No framework, no virtual DOM.** DOM elements are created once in `main.ts` (or lazily for the settings panel) and updated by direct property writes.
- **Data fetching pattern:** Not applicable. All data is in-memory or in localStorage.
- **Form handling (settings panel):** Direct event listeners; settings auto-save on change (per the feature PRD's "no separate Save button" requirement).
- **Error boundary pattern:** Errors during `update` are caught by the loop and the game falls back to the attract screen with a developer-only console log. In production, an unrecoverable error must not leave the game in a stuck state.
- **Loading state:** Sprites and (optional) audio assets load at startup before the first tick. A minimal "LOADING" canvas screen shows during asset load.

## 6. Service & Integration Architecture

### Internal Services (Engine Modules)

The engine layer in `src/engine/` provides reusable services consumed by the game layer:

- **`loop.ts`** — Fixed 60Hz update + RAF render. Calls `update(state, fixedDelta)` accumulator-style and `render(state)` once per RAF frame. Caps catch-up updates at 5 to avoid death-spirals on a stalled tab.
- **`input.ts`** — Owns the keyboard listeners and the swipe-gesture handler. Maps raw events to an abstract `InputState`:
  ```ts
  type InputState = {
    direction: Direction;   // queued direction from latest input
    actions: Set<Action>;   // press-this-frame: 'start' | 'pause' | 'confirm' | 'back'
  };
  ```
  Game logic reads only `InputState`, never raw key codes (per `stack.md` §15).
- **`renderer.ts`** — Creates the playfield canvas at logical resolution 224x288, computes integer scale on resize, sets `imageSmoothingEnabled = false` after each context resize, and exposes a `drawContext` for the render layer. Letterboxing/pillarboxing is handled by CSS on the `<canvas>` element inside the pillarbox container.
- **`audio.ts`** — Web Audio chiptune synthesis. Owns a pool of oscillator+gain voices for SFX (chomp, fruit, ghost-eat, ghost-return, death, extra-life). The siren is a continuously-modulated oscillator whose frequency scales with `pelletsRemaining` and switches voices in frightened mode. Initialized lazily on the first user gesture (browser autoplay policy). Mute state is read from `engine/storage`.
- **`storage.ts`** — Single API for the localStorage save: `load(): Save`, `save(partial: Partial<Save>): void`, `reset(): void`. Validates on read; clamps numerics; defaults unknown enums.
- **`rng.ts`** — Seeded xorshift32 PRNG. Used for frightened-mode random direction selection. Game start seeds from `Date.now() ^ performance.now()`. Tests inject a known seed. **No update logic calls `Math.random()` or `Date.now()` directly** (per `stack.md` §15).
- **`timer.ts`** — Pause-aware countdown helper used by the mode cycle, the frightened timer, the fruit TTL, and the attract-mode idle threshold.

### External Integrations

- **GitHub Pages** — Static hosting. The Vite build emits `dist/` which the Actions workflow publishes via `actions/deploy-pages`.
- **GitHub Actions** — CI/CD.
- **(Optional) Google Fonts CDN** — Press Start 2P and VT323. Style guide allows either CDN-loaded or self-hosted; the implementing agent decides at build time. Self-hosting in `public/fonts/` is recommended to avoid an external runtime dependency and to keep asset/link integrity checks self-contained.

There are no other runtime third-party services.

### Background Jobs / Events

Not applicable in the traditional sense (no server-side queue). However, the **in-game event flow** for the implementing agent's reference:

```mermaid
sequenceDiagram
    participant L as Loop (engine)
    participant W as World (game)
    participant Systems
    participant E as Events
    participant R as Reducer

    L->>W: tick(state, fixedDelta)
    W->>Systems: updateMovement / updateGhostAI / updateModeCycle / ...
    Systems-->>E: emit (PelletEaten, PowerPelletEaten, GhostEaten, PlayerCaught, LevelCleared)
    E->>R: dispatch each event
    R->>W: apply mutation (e.g. score++, lives--, mode → frightened, level++)
    W-->>L: next state
    L->>L: render(state)
```

Events are typed; the reducer is exhaustive over the union. This pattern keeps systems pure and side-effect-free.

## 7. Authentication & Authorization Architecture

**Not Applicable.** The game has no accounts, no users, no auth, no permissions. All state is per-device via localStorage. No authentication flow exists.

## 8. Environment & Configuration

### Environment Variables

The game is a static client with **no runtime secrets and no runtime environment variables**. Build-time configuration is encoded in `vite.config.ts` and the GitHub Actions workflow.

The only build-time switch worth documenting:

| Variable | Purpose | Scope | Secret? |
|---|---|---|---|
| `VITE_BASE` | Optional override for the Vite `base` path. Defaults to `/maze-muncher/` (the expected GitHub Pages repo subpath). Set to `/` if deploying to a custom apex domain. | Build-time only | No |

The runtime `import.meta.env.BASE_URL` is the canonical way to prefix dynamic asset URLs (per `stack.md` §15). The game never reads `process.env` at runtime (no Node runtime exists).

### Configuration Files

| File | Purpose | Notable settings |
|---|---|---|
| `vite.config.ts` | Vite + bundler config | `base: process.env.VITE_BASE ?? '/maze-muncher/'`, `build.target: 'es2020'`, `build.assetsInlineLimit: 0` (so sprites are always referenced via URL for the linkinator check) |
| `tsconfig.json` | TypeScript compiler config | `"strict": true`, `"noUncheckedIndexedAccess": true`, `"target": "ES2020"`, `"module": "ESNext"`, `"moduleResolution": "Bundler"` |
| `package.json` | npm scripts + deps | See "Project Setup" below |
| `index.html` | Page shell | Loads Google Fonts (or local), mounts `#app` for DOM overlays, mounts `<canvas id="playfield">` |
| `styles.css` | Page shell + DOM overlays + design tokens (CSS custom properties from `style.md` §11) | Tokens, pillarbox layout, settings-panel styling, mute-icon position |
| `.github/workflows/deploy.yml` | CI/CD | typecheck → lint → test → build → linkinator → deploy-pages |

### Project Setup

```bash
# 1. Clone the repo and install
git clone <repo>
cd maze-muncher
npm install

# 2. Run locally
npm run dev        # Vite dev server with HMR at http://localhost:5173

# 3. Build for production
npm run build      # Outputs dist/

# 4. Preview the production build locally
npm run preview

# 5. Run the test suite
npm test           # Vitest
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
```

**Required dependencies** (pinned exact versions in `package.json`):

| Category | Package | Purpose |
|---|---|---|
| Build | `vite` | Dev server + production bundler |
| Language | `typescript` | Strict-mode type checking |
| Test | `vitest` | Unit tests |
| Lint | `eslint`, `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin` | Lint |
| Format | `prettier` | Formatting |
| CI verification | `linkinator` | Asset/link integrity check (required by `practices.md` §2.3) |

**No runtime dependencies.** Web Audio, Canvas, and localStorage are platform APIs.

## 9. Technical Gap Analysis

The architecture work surfaced the following gaps in the existing specs. Each is documented with what's missing, why it matters, the proposed resolution, and whether the resolution was confirmed with the user.

### Identified Gaps

#### G1. Orientation and logical resolution were not specified by either `stack.md` or `style.md`

- **What's missing:** Both foundation specs allow portrait or landscape; neither pinned the choice. The game's playfield, HUD layout, and mobile behavior all depend on this.
- **Why it matters:** Maze dimensions, ghost pathing tiles, HUD placement, and CSS pillarbox/letterbox math all flow from this.
- **Resolution:** **Portrait 224x288** at 8px per tile (28 cols x 36 rows; 28x31 playfield + 5 HUD rows; matches the original arcade game). Confirmed with the user.

#### G2. Mobile input style was ambiguous

- **What's missing:** The Modern Web Polish PRD listed swipe OR on-screen D-pad as implementation's choice; the style guide implied on-screen buttons.
- **Why it matters:** Determines the input module's shape and whether the DOM/canvas needs to render directional UI.
- **Resolution:** **Keyboard primary (arrows + WASD) on desktop; swipe gestures on touch devices.** No on-screen D-pad. Confirmed with the user. The Modern Web Polish PRD was updated to narrow the touch-controls capability to swipe explicitly.

#### G3. HUD rendering target (canvas vs. DOM) was unclear

- **What's missing:** `stack.md` §4 says "DOM is used only for the page shell, menus/overlays, and mounting the canvas." But the HUD is part of the original Pac-Man's logical playfield resolution.
- **Why it matters:** Determines whether the HUD scales with the playfield or floats over it in DOM.
- **Resolution:** **HUD is canvas-rendered.** The HUD is part of the 224x288 logical resolution (top and bottom rows reserved for it) and scales with the playfield. The Settings Panel, Mute Icon, Start Screen UI, and touch-overlay swipe-handler are DOM because they live outside the logical resolution. No user input needed; resolved by reading both specs together.

#### G4. Maze data format was undefined

- **What's missing:** The Core Gameplay Loop PRD specifies a 240-pellet, 4-power-pellet maze with tunnels and a pen, but doesn't specify the source-code representation.
- **Why it matters:** Affects how the maze is authored, version-controlled, and parsed at startup.
- **Resolution:** **ASCII-string layout in `src/game/levels/<id>.ts`** plus a metadata block declaring scatter corners, ghost homes, pen interior, tunnel endpoints, and fruit spawn. Parsed at module load into a typed `Maze`. Documented in §3 ("Maze Data Format"). No user input needed; standard convention for this kind of game.

#### G5. Coordinate system convention was unspecified

- **What's missing:** Tile-based vs. pixel-based, integer vs. sub-pixel, tile-origin (top-left vs. center).
- **Why it matters:** Ghost AI targeting math (especially Inky's vector algorithm and Clyde's 8-tile-distance check) is sensitive to the choice.
- **Resolution:** **Integer tile coordinates plus a sub-pixel offset (0-7 per axis)** stored on the entity. The "current tile" for targeting purposes is the tile whose top-left corner is at the entity's pixel-position floor-divided by 8. Tile origin is top-left. This matches the Pac-Man Dossier convention. No user input needed; faithful to the reference.

#### G6. RNG seeding strategy at runtime was undefined

- **What's missing:** `stack.md` §15 requires a seeded PRNG but doesn't say where the seed comes from in normal play.
- **Why it matters:** Frightened-mode ghosts make random direction choices; the source of randomness affects reproducibility.
- **Resolution:** **`engine/rng.ts` seeds from `Date.now() ^ performance.now()` at game start** for normal play. Tests inject a fixed seed via a constructor argument. The seed value is stored on `GameState.seed` so a session can be replayed in development if needed.

#### G7. localStorage versioning and validation were unspecified

- **What's missing:** `stack.md` §8 says to validate persisted values on read but didn't specify the schema-version pattern.
- **Why it matters:** Settings & Accessibility, Modern Web Polish, and Replayability Modes all persist different shapes; a schema change could otherwise crash the game.
- **Resolution:** **Single root key `maze-muncher:save:v1` with a `schemaVersion` field.** On mismatch, the save resets to defaults. All numeric reads are clamped; all enum reads fall back to defaults if unknown. Documented in §3 ("Storage Conventions").

#### G8. Color-blind palette specifics were not defined in the style guide

- **What's missing:** `style.md` §9 says "never encode critical state in color alone" and the Settings & Accessibility PRD requires a color-blind palette, but no alternate palette was defined.
- **Why it matters:** The four ghosts are primarily distinguished by color (red, pink, cyan, orange). Color-blind players need an alternative.
- **Proposed resolution:** **Use shape distinction in addition to color** when the color-blind palette is enabled — each ghost gains a unique 1-tile-pixel-art symbol on its body (e.g., dot, stripe, cross, ring). The colors also shift to a color-blind-safe palette (Wong palette or similar). This is a design decision delegated to the implementing agent during the Settings & Accessibility build, since the specific symbols need to be sketched alongside the sprites. **Resolution: deferred to implementation; see §10.**

#### G9. Reduced-motion specifics were enumerated only loosely

- **What's missing:** `style.md` §9 lists "screen shake, flashes, scanline shimmer, CRT curvature animation" as effects to honor `prefers-reduced-motion`. The Settings & Accessibility PRD lists "screen flash, ghost-eat animations, screen shake on death" but the lists overlap inconsistently.
- **Why it matters:** Players relying on reduced motion need a deterministic, complete set of effects to disable.
- **Resolution:** **When reduced motion is enabled (either via OS preference or settings toggle), the following are disabled:**
  - Screen shake on death
  - Full-screen color flash on power-pellet activation
  - Power-pellet "ghosts flashing" warning is replaced with a static color shift to a warning tone (no flashing)
  - Scanline shimmer animation (scanlines themselves remain static)
  - CRT-curvature animation (if implemented; static curvature remains)
  - Cutscene character bounce/strobe animations are simplified
  - The power-pellet countdown ring transitions linearly rather than pulsing
  - All other animations (sprite frames, maze blinking on level clear, ghost movement) continue normally

#### G10. Audio approach (synthesized vs. sampled)

- **What's missing:** `stack.md` §15 and `style.md` §8 both describe "chiptune / 8-bit sound" as the target style, but neither commits to Web Audio synthesis vs. pre-rendered sampled `.wav`/`.mp3` files.
- **Why it matters:** Bundle size, asset/link integrity check scope, audio engine complexity, and CI implications all differ.
- **Resolution:** **Web Audio synthesis** for all SFX and music. Square/triangle/noise oscillators with envelope shaping, driven by data tables in `src/game/tables/audio-cues.ts`. Rationale: zero runtime audio dependencies (matches the "near zero runtime deps" practice in `stack.md` §12), keeps bundle small, perfectly hits the chiptune brief, and avoids 8+ audio files in the asset graph. Inferred from the two specs together; no user input needed.

#### G11. Difficulty scaling of Cruise Elroy and frightened duration

- **What's missing:** The Settings & Accessibility PRD specifies Easy = 85% speed, Hard = 115% speed, and notes Cruise Elroy + frightened duration adjustments, but the exact scaling was not fixed.
- **Why it matters:** The game's tuning tables in `src/game/tables/*` need exact multipliers.
- **Proposed resolution:**
  - **Easy:** ghost speed multiplier 0.85; Cruise Elroy thresholds tightened by 30% (e.g., L1 Stage 1 triggers at 14 pellets instead of 20); frightened duration multiplier 1.20.
  - **Normal:** all multipliers = 1.0 (matches the original).
  - **Hard:** ghost speed multiplier 1.15; Cruise Elroy thresholds loosened by 30% (triggers earlier); frightened duration multiplier 0.80.
  - Difficulty multipliers apply per-frame to the per-level base values from `src/game/tables/speeds.ts`. **Resolution: deferred to implementation; see §10.** The implementing agent can tune these numbers during playtesting.

#### G12. Attract-mode autoplay AI behavior

- **What's missing:** The Visual Charm PRD says the autoplay demo "uses real game mechanics" with a non-deterministic autoplay character, but doesn't specify the autoplay AI's logic.
- **Why it matters:** Determines how the implementing agent builds the autoplay loop in `game/attract.ts`.
- **Resolution:** **Simple heuristic AI:** at each intersection, the autoplay character chooses the direction that minimizes Manhattan distance to the nearest unEaten pellet, subject to "do not reverse" unless the only option. No ghost-avoidance logic; the demo is allowed to die naturally. This is faithful to the original's deliberately-imperfect demo behavior. Documented in §6 implicitly via the `game/attract.ts` module purpose.

### Assumptions

The following assumptions were made and not explicitly stated in the specs:

- **A1.** The game is a single-player experience. Multiplayer (alternating or simultaneous) is out of scope and 2-player alternating mode was explicitly rejected during competitive research.
- **A2.** All sprite assets are created originally (hand-drawn pixel art or AI-generated) and are legally distinct from the original Pac-Man IP. Sourcing and creation are out of scope for this architecture document; the architecture only specifies the file location (`public/sprites/`) and asset-loading approach.
- **A3.** Fonts are loaded from Google Fonts CDN by default (matches `style.md` §3); the implementing agent may switch to self-hosted fonts in `public/fonts/` if desired without further spec changes.
- **A4.** The Vite `base` path defaults to `/maze-muncher/`. If the repository is named differently, `VITE_BASE` should be set accordingly. If a custom domain is later configured, `VITE_BASE=/`.
- **A5.** The Pac-Man Dossier (well-known community document by Jamey Pittman) is treated as the authoritative reference for ghost AI math, speed tables, mode timings, and dot-counter thresholds, per the research file. No alternate reference is needed.

## 10. Open Decisions

These items were intentionally deferred during architecture design and are flagged here so the implementing agent does not stall on them:

- **D1. Color-blind palette symbols (G8).** The specific shape symbols added to each ghost when the color-blind palette is active must be designed at implementation time alongside the base ghost sprites. The implementing agent may consult `style.md` for visual conventions; a simple approach is one distinct 2x2 pixel symbol per ghost (e.g., dot, two-bar stripe, cross, ring). Color choices should follow a color-blind-safe palette (e.g., the Wong palette).
- **D2. Exact Cruise Elroy + frightened-duration multipliers per difficulty (G11).** The proposed values (Easy: 0.85 / +30% thresholds / 1.20 frightened; Hard: 1.15 / -30% thresholds / 0.80 frightened) are reasonable starting points but should be tuned during playtesting. The architecture supports any per-difficulty multiplier set; the values are not load-bearing.

No other open decisions remain. All structural choices (file layout, data shapes, module boundaries, persistence schema, runtime flow) are pinned.
