---
spec-version: v1
---

# Feature: Visual Charm & Authenticity

## Overview

**Name:** Visual Charm & Authenticity

**Summary:** Two non-essential but charm-defining features from the original arcade game: between-level intermission cutscenes and an attract mode that greets idle visitors with a character introduction and autoplay demo. These signal craft and authenticity, especially to nostalgia-driven players and portfolio reviewers.

**Problem being solved:** A faithful clone without these elements feels mechanically complete but emotionally flat. The original's intermissions and attract mode were intentional design choices that gave the cabinet personality. Reproducing them is what makes the difference between "this is a Pac-Man clone" and "this person actually loved Pac-Man enough to do it right."

**Why now:** These are P2 enhancements — the game is fully playable without them. They should be implemented after the Core Gameplay Loop, Ghost AI, and Modern Web Polish features are stable, because they depend on the level-progression flow and the title-screen flow being in place.

## Users & Use Cases

**Primary users:**
- Retro/arcade enthusiasts (secondary audience per profile) who notice and appreciate the authentic touches.
- Portfolio reviewers (secondary audience per profile) who see the attract mode before pressing a key and form a first impression of the developer's craft.
- Casual web players who get small bursts of charm and personality across a session.

**Use cases:**
1. A visitor lands on the page and watches a brief autoplay demo and the four ghosts introducing themselves before they ever press a key.
2. A player clears level 2 and sees a short animation of Pac-Man being chased by ghosts before level 3 begins.
3. A player clears level 5 and sees a different short animation; same for level 9.
4. A visitor leaves the page idle for ~10 seconds without interacting and the attract mode begins.

## Scope

**In scope:**
- Intermission cutscenes after levels 2, 5, and 9 (matching the original's schedule)
- Attract mode that activates on idle (start screen with no input for ~10 seconds)
- Attract mode includes a character introduction (each ghost runs across the screen with its name and color) and a brief autoplay demo round
- Player input during attract mode immediately transitions to the start-game state

**Out of scope:**
- New original intermission animations beyond the three from the arcade (could be added later)
- Persistent attract-mode personalization (e.g., showing the high score's player name)
- Cutscenes that are interactive

**Deferred:**
- Cutscene skip option (could be added if users find them annoying on replay).

## Capabilities

### P2 — Post-v1 enhancements

- [x] **Intermission cutscene: after level 2** — A short non-interactive animation plays between level 2 and level 3.
  - The animation matches the spirit of the original's first intermission (a chase sequence with Pac-Man and a ghost; specifics decided in style.md)
  - The animation runs at a consistent duration (~7-10 seconds, matching the original)
  - Player input during the cutscene is ignored or, optionally, skips to the next level
  - No game state changes during the cutscene (lives, score, level state are frozen)
  - The cutscene respects the audio mute toggle and any reduced-motion setting

- [x] **Intermission cutscene: after level 5** — A second short animation between level 5 and level 6.
  - Same constraints as the level-2 intermission, with a distinct animation matching the spirit of the original's second intermission
  - Player input during the cutscene is ignored or, optionally, skips

- [x] **Intermission cutscene: after level 9** — A third short animation between level 9 and level 10.
  - Same constraints as the previous intermissions, with a distinct animation matching the spirit of the original's third intermission

- [x] **Attract mode: character introduction** — When the start screen has been idle, each ghost is introduced one at a time.
  - Each ghost walks across the screen accompanied by its color block, its name, and its nickname (matching the original's "Shadow"/"Speedy"/"Bashful"/"Pokey" intro style)
  - The order matches the original: red, pink, cyan, orange
  - Each ghost intro lasts ~2-3 seconds
  - The character introduction can be interrupted at any time by a player input, which immediately transitions to the start-game state

- [x] **Attract mode: autoplay demo** — After the character introduction (or in alternation), the game plays a short demo round.
  - The demo plays an autoplay character moving through the maze, eating pellets, and being chased by ghosts
  - The demo is non-deterministic in detail but uses real game mechanics (not a pre-recorded animation)
  - The demo runs for ~15-30 seconds or until the autoplay character dies
  - Player input during the demo immediately transitions to the start-game state

- [x] **Attract mode trigger** — Idle behavior on the start screen begins attract mode after a configurable interval.
  - Idle threshold defaults to ~10 seconds of no input
  - Attract mode cycles indefinitely (character intro → demo → character intro → demo) until input is received
  - Attract mode respects the audio mute toggle (silent if muted) and reduced-motion setting (simplified visuals if enabled)
  - Attract mode does not consume the high-score state or any save state

## Dependencies

- **Internal:** Depends on the **Core Gameplay Loop** feature for level-progression triggers (intermissions) and the start-screen state (attract mode). Depends on the **Ghost AI & Behavior** feature for the autoplay demo (uses real ghost mechanics). Depends on the **Modern Web Polish** feature for the mute toggle. Depends on the **Settings & Accessibility** feature for the reduced-motion setting.
- **External:** None.

## Assumptions & Risks

**Assumptions:**
- The clone will create original-art animations inspired by the original's intermissions, not direct copies (matching the legally-distinct stance from the product profile).
- ~10 seconds is the right idle threshold for attract mode. Shorter feels intrusive on first visit; longer means many visitors never see it.
- The autoplay demo can be implemented as a simple AI driving Pac-Man rather than a recorded sequence.

**Risks:**
- *Risk:* Cutscenes annoy returning players who don't want to watch them repeatedly. *Mitigation:* allow input to skip the cutscene; consider a "seen cutscenes" persistent flag that auto-skips on subsequent runs (deferred).
- *Risk:* Attract mode autoplay AI looks janky or makes obvious mistakes, undermining the polish signal. *Mitigation:* the autoplay AI can be deliberately simple (just move toward pellets and avoid the nearest ghost); the goal is to look "alive," not to play optimally.
- *Risk:* Character introduction text/names get into IP territory if too close to the original's "Shadow/Speedy/Bashful/Pokey" naming. *Mitigation:* use original character names invented for this product; the nickname pattern (descriptor + name) is fair game.
- *Risk:* These features feel like polish-for-the-sake-of-polish if shipped too early. *Mitigation:* P2 priority — only built after core game and modern polish are stable.

**Notes:**
- These features were identified as **optional original** capabilities during competitive analysis (see `gspec/research.md`). The original Pac-Man included them; many clones skip them. Implementing them is a deliberate quality signal.

## Success Metrics

- A first-time visitor who lands on the page and doesn't immediately interact sees the attract mode within 15 seconds.
- Portfolio-reviewer audience members notice the attract mode unprompted and comment on the polish.
- Intermission cutscenes do not cause any state drift or bugs on level progression.
- Cutscenes and attract mode add charm without feeling padded or annoying — players continue playing rather than closing the tab after watching them.

## Implementation Context

This PRD is **technology-agnostic**. Animation approach (sprite sheets, vector animation, programmatic), the autoplay AI implementation, and the visual rendering of intermissions and character intros are determined by `gspec/stack.md`, `gspec/architecture.md`, and `gspec/style.md`. The capability requirements above describe behavior and presence, not implementation.
