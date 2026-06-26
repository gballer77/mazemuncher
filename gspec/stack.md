---
name: browser-typescript-game
gspec-version: v1
description: Pure browser-based 2D game in TypeScript rendered to HTML5 canvas, zero backend, bundled with Vite and deployed to GitHub Pages
---

# Technology Stack Definition

## 1. Overview

This is a **pure client-side 2D arcade game** that runs entirely in the browser. There is no server, no database, and no network dependency at runtime. The game renders to an HTML5 `<canvas>`, is written in TypeScript, bundled with Vite, and deployed as static files to GitHub Pages.

### Architecture Style
- **Single-page, client-only game.** All logic (game loop, physics, rendering, input, audio) runs in the browser. No API calls, no server-side runtime.
- **Canvas-rendered 2D.** Immediate-mode rendering to a 2D canvas context inside a fixed-timestep game loop. The DOM is used only for the page shell, menus/overlays, and mounting the canvas.
- **Entity-driven game model.** Game state is plain TypeScript data structures updated each tick and drawn each frame; rendering is a pure function of state.

### Deployment Target
- **GitHub Pages** via a GitHub Actions build-and-deploy workflow. Static bundle only.

### Scale & Performance Requirements
- A single bundle of HTML/CSS/JS plus sprite and audio assets served from the GitHub Pages CDN.
- **Hold a stable 60 frames per second** on a mid-range laptop and a recent phone. Frame budget is roughly 16ms; the update plus render path must stay within it.
- Fast first load: small bundle, lazy-load heavy assets where it does not hurt gameplay.

---

## 2. Open Questions & Clarifications

None at the stack level. Game-specific scope (genre, levels, scoring) is defined in feature specs.

---

## 3. Core Technology Stack

### Programming Languages

- **TypeScript (strict mode)** — All game and UI logic. Compiled to ES modules by Vite.
- **HTML** — A single `index.html` shell that mounts the canvas and any DOM overlays.
- **CSS** — Page shell, letterboxing, menus, HUD chrome, and CRT/retro post-effects that are cheaper in CSS than on canvas.

### Runtime Environment

- **The browser is the only runtime.** Modern evergreen browsers (Chrome, Firefox, Safari, Edge) with HTML5 Canvas, Web Audio, and ES2020+ support.
- **Node.js 20 LTS** — Build-time only (Vite, tests, tooling). Pinned in CI via GitHub Actions `setup-node`. Not present at runtime.

---

## 4. Frontend Stack

### Framework

- **No UI framework.** This is deliberately a vanilla TypeScript + canvas project. React/Vue/Svelte add bundle weight and a render model that fights a 60fps game loop. The DOM is too small a surface to justify a framework.
- **The game loop owns the frame.** Use `requestAnimationFrame` for the render cadence with a fixed-timestep accumulator for updates so simulation is deterministic and frame-rate independent.

### Rendering

- **HTML5 Canvas 2D context** as the default renderer. It is simple, universally supported, and more than sufficient for sprite-based 2D arcade games.
- **Pixel-perfect scaling**: render at a fixed low logical resolution and scale the canvas up by integer factors. Set `ctx.imageSmoothingEnabled = false` and CSS `image-rendering: pixelated` so scaled pixel art stays crisp.
- **Optional WebGL escape hatch**: only if profiling shows the 2D context cannot hold 60fps with the required sprite/particle counts. Do not reach for it pre-emptively.

### Build Tools

- **Vite** — Dev server with hot module replacement and the production bundler (Rollup under the hood). Chosen for fast startup, native TypeScript/ESM handling, and zero-config static output.
- **TypeScript compiler (`tsc --noEmit`)** — Type-checking in CI; Vite handles the actual transpilation.

### State Management

- **Plain TypeScript state.** Game state is a typed object graph (entities, score, level, lives) mutated by the update step. No external state library.
- **A small explicit state machine** governs top-level screens (attract, ready, playing, paused, game-over). Keep transitions explicit and centralized.
- **Persistence**: high scores, settings (mute, reduced motion), and progress are saved to `localStorage`. There is no server-side save.

### Styling Technology

- **Plain CSS** (or CSS modules) for the page shell and overlays. The surface is small; a utility framework is unnecessary.
- **Design tokens** from the style spec (`style.md`) are defined once as CSS custom properties and mirrored in a shared TypeScript constants module so canvas-rendered colors and DOM colors stay in sync.
- Retro post-effects (scanlines, glow, vignette) are implemented as CSS overlays where cheap, or as a canvas post-pass where they must track the rendered frame.

---

## 5. Backend Stack

Not Applicable. The game is fully client-side. There is no server, API, or database. If a global leaderboard is ever required, it would be a separate service defined in its own spec; it is explicitly out of scope here.

---

## 6. Infrastructure & DevOps

### Cloud Provider

- **GitHub** is the sole provider:
  - **GitHub Pages** — Static hosting for the built game.
  - **GitHub Actions** — CI/CD pipeline.

### CI/CD Pipeline

- **GitHub Actions.**

| Stage  | Trigger                          | Steps                                                                 |
| :----- | :------------------------------- | :------------------------------------------------------------------- |
| Build  | Push to `main`, PRs to `main`    | Checkout → Node 20 → install deps → `tsc --noEmit` → lint → test → `vite build` |
| Verify | After build                      | Asset/link integrity check against `dist/` (see Section 10)          |
| Deploy | Verify success on `main`         | Publish `dist/` to GitHub Pages via `actions/deploy-pages`           |

- The pipeline ships with the first deployable commit, not later. A failure at any stage blocks the deploy.

### Infrastructure as Code

Not Applicable. Configuration lives in `vite.config.ts` and the workflow YAML. GitHub Pages needs no IaC.

---

## 7. Data & Storage

- **`localStorage`** — High scores, player settings, and local progress. The only persistence layer.
- **Static assets** (sprites, spritesheets, audio, fonts) are bundled and served from the GitHub Pages CDN.
- No database, no server-side storage, no cookies for state.

---

## 8. Authentication & Security

- **No authentication.** Public game with no accounts.
- **No secrets in the build.** A pure static client has nothing to hide server-side; never embed keys or tokens.
- **Treat `localStorage` as untrusted on read.** Validate and clamp persisted values (scores, settings) before use so a tampered or corrupt entry cannot crash the game.
- Standard static-site hardening only (no inline-eval of user content; the game has no user-generated input surface beyond gameplay controls).

---

## 9. Monitoring & Observability

- Not Applicable at runtime. A static client game has no server to monitor.
- **Dev-time profiling**: use the browser DevTools Performance panel and an in-game FPS/frame-time counter (toggleable via a debug flag) to catch frame-budget regressions during development.

---

## 10. Testing Infrastructure

### Testing Frameworks

- **Vitest** — Unit tests. Integrates natively with Vite and TypeScript. Run in CI and locally.
- **What to unit-test** (pure, deterministic logic, no canvas needed):
  - Collision detection and resolution
  - Movement/physics math and the fixed-timestep update step
  - Scoring, level progression, spawn logic
  - Input mapping and the top-level state machine transitions
  - `localStorage` save/load serialization, including malformed-data handling
- **Determinism**: keep the simulation pure and seedable. Inject the time delta and any randomness (seeded PRNG) so update logic is testable without a real clock or real RNG. Do not call `Date.now()` or `Math.random()` directly inside update logic.
- **Rendering is not unit-tested** beyond smoke level; keep draw code thin so the testable logic lives outside it.

### Asset & Link Integrity (required)

- The game serves sprites, audio, fonts, stylesheets, and scripts, so an automated asset/link integrity check is mandatory in CI (per `uber-practices`).
- **Mechanism**: after `vite build`, run a link/asset checker against the `dist/` output (for example, `linkinator ./dist` or an equivalent crawler) so every referenced sprite, spritesheet, audio file, font, stylesheet, and script resolves with a success response. A broken reference fails the build before deploy.
- **Base path**: the checker must validate the GitHub Pages subpath prefix (see Section 15) so assets do not 404 under `/<repo>/`.

### Performance Testing

- **Frame-budget baseline**: establish 60fps on the reference devices as the baseline and do not regress it. Use the in-game frame-time counter and DevTools to verify before merging changes that add entities, particles, or effects.

---

## 11. Third-Party Integrations

- **GitHub Pages** — hosting. No other runtime third-party services.
- Optional dev-only libraries are allowed sparingly (see Section 12), but the runtime keeps dependencies minimal per `uber-practices`.

---

## 12. Development Tools

### Package Management

- **npm** — Package manager with a committed `package-lock.json`. Exact versions pinned.
- Key dependencies:
  - `typescript`
  - `vite`
  - `vitest`
  - `@vitejs/plugin-legacy` (only if older-browser support is required)
  - `linkinator` (or equivalent) for the asset/link integrity check
- **Keep runtime dependencies near zero.** A 2D arcade game can ship with no runtime libraries. Only add a small, well-scoped library (e.g. a tiny ECS, a tween helper, or `howler` for audio) if it earns its weight; prefer the platform APIs (Canvas, Web Audio, `requestAnimationFrame`) first.

### Project Structure

```
game/
├── src/
│   ├── main.ts            # Entry: bootstrap canvas, start the loop
│   ├── engine/            # Reusable engine pieces (loop, input, audio, renderer, storage)
│   │   ├── loop.ts        # Fixed-timestep game loop
│   │   ├── input.ts       # Keyboard + touch input mapping
│   │   ├── renderer.ts    # Canvas setup, integer scaling, draw helpers
│   │   ├── audio.ts       # Web Audio / chiptune playback
│   │   └── storage.ts     # localStorage save/load with validation
│   ├── game/              # Game-specific logic
│   │   ├── state.ts       # Game state types + top-level state machine
│   │   ├── entities/      # Player, enemies, bullets, pickups
│   │   ├── systems/       # Movement, collision, spawning, scoring
│   │   └── levels/        # Level/wave definitions (data)
│   ├── ui/                # DOM overlays: menus, HUD chrome, settings
│   └── constants.ts       # Shared design tokens, tuning values
├── public/                # Static assets (sprites, audio, fonts, favicon)
├── tests/                 # Vitest unit tests mirroring src/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── profile.md             # gspec living specs (co-located)
├── stack.md
└── style.md
```

### Code Quality Tools

- **TypeScript strict mode** (`"strict": true`) — non-negotiable. No implicit `any`.
- **ESLint** with the TypeScript plugin — catch bugs and enforce consistency.
- **Prettier** — consistent formatting across TS, HTML, and CSS.

### Local Development

- `npm run dev` — Vite dev server with HMR.
- `npm run build` — Production build to `dist/`.
- `npm run preview` — Serve the production build locally.
- `npm test` — Run Vitest.
- `npm run typecheck` — `tsc --noEmit`.
- `npm run lint` — ESLint.

---

## 13. Migration & Compatibility

- **Browsers**: target evergreen browsers. Add `@vitejs/plugin-legacy` only if analytics or requirements demand older support; otherwise keep the modern, smaller output.
- **TypeScript / Vite / Node**: track stable releases; upgrade major versions intentionally with the test suite green. Move Node 20 → 22 LTS when ready.
- **Renderer**: the Canvas-2D-first choice leaves WebGL as a contained future migration for the renderer module only, should performance demand it.

---

## 14. Technology Decisions & Tradeoffs

### Key Architectural Decisions

| Decision                        | Rationale                                                                                          | Alternatives Considered                                                              |
| :------------------------------ | :------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------- |
| **Vanilla TS over a game engine** | Full control of the loop and bundle, no engine learning curve or runtime weight for a small 2D game. | Phaser/PixiJS (heavier, more than needed), Unity/Godot web export (huge bundles, wrong tool) |
| **No UI framework**             | A 60fps canvas game does not benefit from a virtual DOM; the DOM surface is tiny.                  | React/Svelte (bundle weight, render model fights the game loop)                      |
| **Canvas 2D over WebGL**        | Simplest sufficient renderer for sprite-based 2D; universally supported.                            | WebGL/Three.js (overkill until proven necessary by profiling)                       |
| **Vite over Webpack/raw tsc**   | Fast HMR, native ESM/TS, simple static output for Pages.                                            | Webpack (slower, heavier config), bare `tsc` (no bundling/dev server)               |
| **GitHub Pages**                | Free, simple static hosting that matches a zero-backend client game.                               | Netlify/Cloudflare Pages (fine alternatives; Pages keeps it in one provider)        |

### Risk Mitigation

| Risk                              | Mitigation                                                                                       |
| :-------------------------------- | :---------------------------------------------------------------------------------------------- |
| Frame drops on low-end devices    | Fixed-timestep loop, object pooling, profile against reference devices, cap particle counts.     |
| Pixel art looks blurry            | Integer scaling, `imageSmoothingEnabled = false`, `image-rendering: pixelated`.                  |
| Asset 404s under the Pages subpath| Base-path config + asset/link integrity check in CI (Sections 10 and 15).                        |
| `localStorage` corruption/tamper  | Validate and clamp all persisted values on read.                                                 |
| Bundle bloat from dependencies    | Keep runtime deps near zero; prefer platform APIs.                                               |

---

## 15. Technology-Specific Practices

### Game Loop & Timing

- Use a **fixed-timestep update** with an accumulator, decoupled from `requestAnimationFrame`'s variable cadence, so physics is deterministic and frame-rate independent. Render interpolates between the last two states where smoothness demands it.
- Inject the time delta into update functions; never read the clock inside game logic. This keeps the simulation testable and deterministic (also required by the test practices in Section 10).
- Pause must halt the update step while continuing to render the frozen frame.

### Rendering Conventions

- Render at a fixed logical resolution; scale the canvas by integer factors only and letterbox the remainder in black.
- Set `ctx.imageSmoothingEnabled = false` once after each context resize.
- Keep draw code thin and free of game logic so the logic stays unit-testable.
- Batch draws and minimize state changes (fillStyle, font) per frame to protect the frame budget.

### Performance Patterns

- **Object pooling** for high-churn entities (bullets, particles) to avoid garbage-collection hitches.
- Avoid per-frame allocations in the hot path (no array/object creation inside the update/draw loop where it can be hoisted).
- Use spritesheets/atlases to reduce draw and load overhead.

### Input

- Map raw keyboard and touch events to a stable, abstract input state (e.g. `left`, `right`, `fire`) that the game logic reads. The game logic must not reference raw key codes directly.
- Support both keyboard (desktop) and on-screen touch controls (mobile); show touch controls only on touch devices.

### Audio

- Use the **Web Audio API** (directly or via a thin helper) for low-latency chiptune effects and music.
- Initialize/resume the audio context on the first user gesture to satisfy browser autoplay policies.
- Always provide a mute toggle; persist its state in `localStorage`.

### Language Idioms

- **TypeScript strict everywhere.** Model game state with explicit types and discriminated unions for entity kinds and screen states.
- **ES Modules** exclusively (`import`/`export`).
- Prefer `const`, pure functions for systems, and data-driven level/wave definitions over hardcoded logic.

### GitHub Pages Base Path

When deployed as a GitHub Pages project site (served from `https://<user>.github.io/<repo>/` rather than a custom domain at the root), the bundler must be told about the subpath, or asset URLs (e.g. `/assets/*.js`, sprite/audio paths) will point at the domain root and 404.

- **Set `base` in `vite.config.ts`** to the repo name with a leading and trailing slash, e.g. `base: '/<repo-name>/'`. It must match the Pages subpath exactly.
- **Reference assets through the base.** Use Vite's `import.meta.env.BASE_URL` (or import assets so Vite rewrites the URLs) rather than hardcoding absolute `/sprites/...` paths. For dynamically loaded sprites/audio, prefix paths with `import.meta.env.BASE_URL`.
- **Custom domain at the root:** if the game later moves to a custom apex/subdomain, set `base: '/'` and the `BASE_URL` pattern resolves to `/`, so links keep working.
- **Never invent a domain name.** Only use a custom domain if it is explicitly defined in `profile.md`. If none is specified, assume the default GitHub Pages project URL and configure `base` accordingly. Do not write placeholder domains (e.g. `example.com`) into config, `CNAME`, meta tags, or docs.

### Stack-Specific Anti-Patterns

- **Don't pull in a UI framework** for menus a few `<div>`s and event listeners can handle.
- **Don't add a game engine** (Phaser, PixiJS) unless the game's scope clearly outgrows vanilla canvas; revisit deliberately, not by default.
- **Don't drive game state from the DOM.** The canvas/game-state model is the source of truth; the DOM is presentation chrome only.
- **Don't read the clock or RNG inside update logic.** Inject delta and a seeded PRNG so the simulation stays deterministic and testable.
- **Don't allocate in the hot loop.** Pool and reuse objects for bullets and particles.
- **Don't scale the canvas by fractional factors.** Integer scaling only, to preserve crisp pixels.
