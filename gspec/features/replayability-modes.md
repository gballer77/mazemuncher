---
spec-version: v1
---

# Feature: Replayability Modes

## Overview

**Name:** Replayability Modes

**Summary:** Two post-v1 modes that extend the game's value for repeat players: multiple maze layouts beyond the original, and a speedrun timer mode that tracks time to clear N levels. Neither exists in the original arcade game, but both broaden the audience and reward skilled players.

**Problem being solved:** A single fixed maze and an open-ended score chase work well for casual sessions, but skilled players exhaust the depth quickly. Adding maze variety and a time-based challenge gives the game more reasons to return after the initial visit.

**Why now:** P2 — strictly post-v1. These modes should only be added after the Core Gameplay Loop, Ghost AI, and Modern Web Polish features are solid. Building them earlier risks adding complexity that distracts from getting the fundamentals right.

## Users & Use Cases

**Primary users:**
- Returning players who have mastered the original maze and want a fresh challenge.
- Skilled players who enjoy time-attack challenges and want a measurable performance metric.
- Casual players who like variety and want to see different maze layouts even on a single visit.

**Use cases:**
1. A returning player selects a different maze layout from a menu and plays a familiar game on an unfamiliar map.
2. A skilled player switches to speedrun mode, sees a running clock, and tries to clear the first 3 levels as fast as possible.
3. A player finishes a speedrun and sees their time recorded as a separate "speedrun best" alongside their normal high score.

## Scope

**In scope:**
- 2-4 additional maze layouts beyond the original (decision on count made during implementation)
- A maze-selection control on the start screen, allowing players to pick a layout for their next run
- Speedrun timer mode toggle on the start screen
- Speedrun timer that displays during gameplay when active
- Speedrun mode tracks time to clear a fixed number of levels (e.g., 3 levels for "Sprint" mode); after completion, the timer stops and the time is shown
- Speedrun best time persisted locally, separate from the score-based high score

**Out of scope:**
- User-generated mazes (level editor)
- Online speedrun leaderboards (no server, no accounts per profile)
- Speedrun categories beyond a single "first N levels" challenge in v1
- Procedurally-generated mazes

**Deferred:**
- Multiple speedrun categories (e.g., "all-fruits", "no-death", "100-pellets").
- Daily-challenge maze (a different layout each day).

## Capabilities

### P2 — Post-v1 enhancements

- [x] **Multiple maze layouts** — Players can choose from several maze layouts before starting a run.
  - 2-4 additional layouts are designed, each maintaining the structural requirements of the original (single connected pellet path, 4 power pellets, central ghost pen, left-right tunnels)
  - Each layout has the same pellet count or a deliberately documented different count
  - A maze-selection control on the start screen lets players pick a layout
  - Selected layout persists across sessions (last-used)
  - Ghost AI works correctly on each layout: scatter corners are defined per layout, pen exit logic functions, tunnel slowdown applies

- [ ] **Maze layout previews** — The maze-selection control shows a small visual preview of each layout.
  - Each maze in the selector shows a thumbnail of its layout
  - The currently-selected layout is visually distinguished
  - Hover or focus on a layout shows its name (e.g., "Classic", "Mirror", "Compact")

- [x] **Speedrun timer mode** — Players can enable a time-attack mode that tracks completion time.
  - A speedrun toggle on the start screen enables the mode for the next run
  - When enabled, a visible timer displays during gameplay (top of screen, distinct from the score HUD)
  - The timer starts when the player makes their first move and pauses with the pause control
  - The timer stops when the configured number of levels is cleared (default: 3 levels)
  - On completion, a "Time: M:SS.cs" result is displayed (centiseconds precision)
  - On death before completing the configured levels, the speedrun is marked DNF (did not finish) and the timer stops

- [x] **Speedrun best time persistence** — The best speedrun time is persisted locally.
  - Best time is stored in browser local storage, separate from the score-based high score
  - Best time displays on the start screen when speedrun mode is selected
  - Best time is tracked per maze layout (so changing layout doesn't overwrite a different layout's best)
  - If local storage is unavailable, best time only persists in memory

- [x] **Speedrun mode integration with difficulty** — Speedrun times are tracked per difficulty level.
  - Best times are stored separately for Easy, Normal, and Hard difficulties
  - The start screen surfaces only the best time for the currently-selected difficulty
  - Switching difficulty in the settings panel does not overwrite the best time for the other difficulties

## Dependencies

- **Internal:** Depends on the **Core Gameplay Loop** feature for the level-progression flow and the start-screen state. Depends on the **Ghost AI & Behavior** feature for ghost behavior that must adapt to alternate maze layouts (scatter corners, pen position). Depends on the **Modern Web Polish** feature for the pause control (timer pauses during pause). Depends on the **Settings & Accessibility** feature for difficulty selection that segments best times.
- **External:** Browser local storage API.

## Assumptions & Risks

**Assumptions:**
- 2-4 additional mazes is the right amount for v1+1; more would be diminishing returns.
- A single speedrun category (first N levels) is sufficient; multi-category support is deferred.
- Ghost AI from the original maze transfers cleanly to alternate layouts as long as the structural requirements (pen, tunnels, scatter corners) are met.

**Risks:**
- *Risk:* Alternate maze layouts feel less polished than the original because the original's ghost AI was tuned to its specific layout. *Mitigation:* design each maze with the same structural conventions; tune scatter corners and pen position per layout; playtest each maze before shipping.
- *Risk:* Speedrun mode incentivizes degenerate strategies (e.g., losing a life to skip ghost setup) that don't feel like the intended game. *Mitigation:* DNF on death prevents this in the default category; alternative speedrun categories can be designed in later versions.
- *Risk:* Maze selection adds enough start-screen UI that the game stops feeling instant-play. *Mitigation:* default to last-used maze on return visits; only show the maze selector on first visit or on an explicit "change maze" action.
- *Risk:* Persistent best times across difficulty + layout create a lot of stored state and a confusing UI. *Mitigation:* clean schema, surface only the relevant best time per current selection.

**Notes:**
- Multiple maze layouts and speedrun timer mode were named in the product profile (long-term roadmap) and accepted by the user during competitive research (see `gspec/research.md`).

## Success Metrics

- Returning players (anecdotal feedback) report that maze variety extended their engagement.
- Speedrun mode users report the timer feels responsive and the challenge feels well-calibrated.
- No regressions in Ghost AI behavior across alternate mazes.
- Best times correctly persist across sessions, per maze + difficulty.

## Implementation Context

This PRD is **technology-agnostic**. Maze layout file format, the maze-design tool (if any), the speedrun timer's rendering, and the local-storage schema for best times are determined by `gspec/stack.md`, `gspec/architecture.md`, and `gspec/style.md`. The capability requirements above describe behavior and presence, not implementation.
