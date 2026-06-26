---
spec-version: v1
---

# Feature: Core Gameplay Loop

## Overview

**Name:** Core Gameplay Loop

**Summary:** The fundamental moment-to-moment experience of playing the game — navigating a maze, eating pellets and power pellets, losing lives to ghosts, advancing through levels, earning score, and reaching game over. This is the smallest playable version of the game.

**Problem being solved:** Players landing on the page need to start playing within seconds and immediately understand the loop. Every other feature exists to enhance or support this core loop, so it must be implemented first and feel right before polish is layered on.

**Why now:** Nothing else can be tested, polished, or even meaningfully specified until the core loop runs. This is the foundation.

## Users & Use Cases

**Primary users:** Casual web players who open the URL and want to be playing within seconds. They expect the maze-chase loop to feel familiar from the original arcade game.

**Use cases:**
1. A visitor lands on the page, presses a key, and is immediately moving through the maze eating pellets.
2. A player eats a power pellet and the ghosts become temporarily vulnerable.
3. A player gets caught by a ghost (without an active power pellet) and loses a life.
4. A player clears all pellets on a level and advances to the next.
5. A player loses their last life, sees a game-over screen, and can restart.

## Scope

**In scope:**
- Fixed-layout maze (single original-style layout for v1)
- Player character with 4-direction movement
- 240 pellets and 4 power pellets in the maze
- Lives system (3 default)
- Score tracking with the original's point values
- Extra life award at 10,000 points
- Level progression (clearing all pellets advances)
- Game over and restart flow
- HUD showing current score, high score (this session only — persistence handled by the Modern Web Polish feature), lives remaining, and earned-level fruit indicators
- Bonus fruits appearing twice per level at the center with per-level fruit and score progression

**Out of scope:**
- Ghost AI and behavior (covered in `ghost-ai-and-behavior.md`)
- Mobile touch input, responsive scaling, pause, audio mute, persistent high score (covered in `modern-web-polish.md`)
- Settings, accessibility options (covered in `settings-and-accessibility.md`)
- Cutscenes, attract mode (covered in `visual-charm.md`)
- Multiple maze layouts, speedrun mode (covered in `replayability-modes.md`)

**Deferred:**
- None.

## Capabilities

### P0 — Required for playable v1

- [x] **Maze rendering** — A fixed maze layout renders on the page with walls, paths, pellet positions, and power pellet positions.
  - Maze is visually distinguishable: walls are clearly walls, paths are clearly traversable
  - All 240 pellet positions and 4 power pellet positions are visible
  - The center ghost pen and its door are visually present (even if ghost logic isn't yet)

- [x] **Player movement** — Player can move the character through the maze using keyboard input (arrow keys and WASD).
  - Player moves in one of four cardinal directions at a constant base speed
  - Player cannot move into walls; movement halts cleanly against a wall
  - Direction can be "queued" — pressing a new direction at a non-junction tile applies the change at the next valid intersection (matches the original's input feel)

- [x] **Pellet eating** — Player eats pellets by moving over their tiles.
  - Each pellet eaten awards 10 points
  - The pellet visually disappears upon being eaten
  - Eating a pellet briefly slows the player by ~1 frame (matches original's "cog" timing)

- [x] **Power pellet eating** — Player eats power pellets by moving over their tiles.
  - Each power pellet awards 50 points
  - The power pellet visually disappears
  - Power pellet eating triggers the frightened ghost mode (handled by the Ghost AI feature) — this feature signals the event; Ghost AI consumes it

- [x] **Lives system** — Player starts with 3 lives.
  - The HUD displays remaining lives as a row of player icons
  - When the player is caught by a ghost (signaled by the Ghost AI feature), one life is deducted
  - When lives reach 0, the game transitions to game over

- [x] **Score tracking & extra life** — Current score is tracked, displayed in the HUD, and grants a life award at 10,000 points.
  - Score increments on pellet, power pellet, ghost-eat (event from Ghost AI), and fruit-eat
  - HUD updates immediately on score change
  - Crossing 10,000 points awards one extra life (one-time per game)
  - HUD displays a "HIGH SCORE" field reflecting the session's best (persistence handled elsewhere)

- [x] **Level progression** — Clearing all 240 pellets and 4 power pellets advances the player to the next level.
  - On level clear, the maze visually resets (pellets, power pellets, player position, ghost positions all reset to starting state)
  - A new bonus fruit appears for the new level
  - Level counter increments internally and is reflected in the HUD's earned-fruit indicator row

- [x] **Bonus fruits per level** — A bonus fruit appears at the center of the maze twice per level and awards points if eaten.
  - Fruit appears once after the 70th pellet is eaten and again after the 170th pellet (matching original timing)
  - Fruit disappears after ~10 seconds if not eaten
  - Fruit type and score follow the original's progression: L1 cherry (100), L2 strawberry (300), L3-4 orange (500), L5-6 apple (700), L7-8 melon (1000), L9-10 Galaxian (2000), L11-12 bell (3000), L13+ key (5000)
  - Earned fruits accumulate in the bottom-right HUD indicator, capped at the most-recent 7 levels (matches original)

- [x] **Game over & restart** — When the player loses all lives, a game-over state is shown and the player can restart.
  - A "GAME OVER" message appears centered in the maze
  - The player can restart the game with a single keypress or click
  - Restart resets score to 0, lives to 3, level to 1, and the maze to its initial state

- [x] **HUD: score header + lives + fruit indicators** — A heads-up display shows score, high score, lives, and earned-level fruits.
  - Top row shows "1UP" current score and "HIGH SCORE" (visually styled to match original's layout)
  - Bottom-left shows lives remaining as player-icon glyphs
  - Bottom-right shows earned-level fruit icons in reverse chronological order

## Dependencies

- **Internal:** Depends on the **Ghost AI & Behavior** feature for collision events (player caught, ghost eaten) and for the power-pellet → frightened-mode signal. The two features should be developed in parallel with a clear event interface, but Ghost AI is required for the loop to be fully playable.
- **External:** None.

## Assumptions & Risks

**Assumptions:**
- A single fixed maze layout is sufficient for v1. Multiple layouts are deferred to the Replayability Modes feature.
- Keyboard input is the v1 primary input. Touch is added by the Modern Web Polish feature.
- The original game's pellet count (240) and power pellet count (4) are the target. If a custom maze layout is later chosen, counts may vary.
- The game runs at a stable 60 FPS on modern browser hardware. Movement and timing assume frame-rate-independent updates.

**Risks:**
- *Risk:* Movement feel doesn't match the original's "queued direction" responsiveness, making controls feel sluggish. *Mitigation:* implement input-queuing explicitly; test against muscle memory before declaring done.
- *Risk:* Pellet eating doesn't feel weighty (no cog/slowdown), making the loop feel hollow. *Mitigation:* match original's per-pellet timing pause; test by playing alongside a reference recording of the original.
- *Risk:* Bonus fruit appearance timing diverges from the original, making the rhythm feel off to retro fans. *Mitigation:* use the documented 70-pellet / 170-pellet thresholds from the original's behavior tables.

**Notes:**
- This feature was identified as a **table-stakes** feature during competitive analysis (see `gspec/research.md`). The original Pac-Man (1980) is the sole reference.

## Success Metrics

- A new visitor can press a key and be moving through the maze within 1 second of the page load completing.
- Pellet, power pellet, fruit, score, and lives behavior matches the original's documented values exactly.
- A complete game (start → lose all lives → game over → restart) runs without errors or stuck states.
- HUD reflects the current state at all times with no stale or missing values.

## Implementation Context

This PRD is **technology-agnostic**. Specific framework choices (vanilla Canvas, Phaser, PixiJS, etc.), file structure, asset format, and rendering approach are determined by `gspec/stack.md` and `gspec/architecture.md`. The capability requirements above describe behavior, not implementation.
