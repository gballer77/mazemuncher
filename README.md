# Maze Muncher

A faithful, modern-polished tribute to the 1980s arcade maze-chase classic, playable instantly in any browser. No install, no login, no waiting.

This is a pure client-side TypeScript game rendered to an HTML5 canvas. There is no server, no database, and no network dependency at runtime. The bundle is deployed as static files to GitHub Pages.

## Prerequisites

- **Node.js 20 LTS** (build-time only; not present at runtime)
- **npm** (ships with Node)
- A modern evergreen browser (Chrome, Firefox, Safari, Edge) for development

## Local development setup

```bash
git clone <repo>
cd maze-muncher
npm install
npm run dev
```

The dev server starts on http://localhost:5173 with hot module replacement.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server with HMR. |
| `npm run build` | Production build to `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm test` | Run the Vitest unit test suite once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run typecheck` | TypeScript strict-mode type checking (`tsc --noEmit`). |
| `npm run lint` | ESLint over `src/` and `tests/`. |
| `npm run format` | Format with Prettier. |
| `npm run format:check` | Verify formatting without writing. |
| `npm run check-links` | Linkinator pass over `dist/` (run after `npm run build`). |

## Environment variables

| Variable | Purpose | Required | Example |
| --- | --- | --- | --- |
| `VITE_BASE` | Vite `base` path. Override when deploying to a project subpath (e.g. `/maze-muncher/`). Defaults to `/`. | No | `/` |

There are no runtime secrets; the bundle never reads `process.env` at runtime.

## Project structure

```
maze-muncher/
├── src/
│   ├── main.ts              # Entry: bootstrap canvas + start loop
│   ├── engine/              # Game loop, input, renderer, audio, storage, rng, timer
│   ├── game/                # State, world, entities, systems, tables, levels, cutscenes, attract
│   ├── render/              # Pure draw functions consuming game state
│   ├── ui/                  # DOM overlays (start screen, settings, touch, frame)
│   ├── tokens/              # TS mirror of CSS design tokens
│   ├── constants.ts
│   └── types.ts
├── public/                  # Static assets bundled verbatim
├── tests/                   # Vitest unit tests mirroring src/
├── gspec/                   # Living specifications (profile/stack/style/practices/architecture/features)
├── index.html
├── styles.css
├── vite.config.ts
└── .github/workflows/deploy.yml
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the production deployment process.
