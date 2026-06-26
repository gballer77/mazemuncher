---
spec-version: v1
---

# Feature: Settings & Accessibility

## Overview

**Name:** Settings & Accessibility

**Summary:** A single in-game settings panel that aggregates user preferences — volume/mute, color-blind palette, reduced-motion mode, and difficulty selector. Turns scattered toggles into one discoverable surface and broadens the audience to include players with accessibility needs.

**Problem being solved:** Without a settings menu, modern-polish toggles (mute, palette, motion) end up scattered across screen corners or buried in the URL. Players with accessibility needs (color blindness, motion sensitivity) can't engage with the game at all if the defaults don't accommodate them. Players who want a different challenge level (easier or harder than the original) have no way to ask for it.

**Why now:** The base mute and high-score persistence already exist (in the Modern Web Polish feature). Aggregating preferences into a settings menu is the natural next step and unlocks the color-blind, reduced-motion, and difficulty capabilities that depend on a surface to live on.

## Users & Use Cases

**Primary users:**
- Casual web players who want to adjust volume, mute, or change ghost colors for any reason.
- Players with color vision deficiency who cannot distinguish the four ghosts as colored.
- Players with vestibular sensitivity who need reduced motion (no screen shake, no flash effects).
- Players who want an easier or harder game than the original's default.

**Use cases:**
1. A player opens the settings menu, lowers volume to 30%, and continues playing.
2. A color-blind player switches to a high-contrast or shape-coded ghost palette and immediately distinguishes the four ghosts.
3. A player who finds flashing power-pellet effects uncomfortable enables reduced motion and continues playing with no flashes.
4. A casual player who finds the original difficulty too hard switches to "easy" mode and gets slower ghosts.
5. A skilled player switches to "hard" mode for faster ghosts and a steeper challenge.

## Scope

**In scope:**
- A settings panel reachable from the start screen and from a pause overlay
- Volume slider (0-100%) with persistent value
- Mute toggle (reflects the same state used by the Modern Web Polish feature's mute control)
- Color-blind palette toggle (default off; on uses high-contrast or shape-coded ghost rendering)
- Reduced-motion toggle (default off; on disables screen shake, power-pellet flash effects, and other motion that could trigger sensitivity)
- Difficulty selector: Easy / Normal / Hard, with documented ghost speed multipliers
- All settings persist across sessions via local storage
- "Reset to defaults" action

**Out of scope:**
- Configurable key bindings (rejected during research)
- Custom maze selection (covered in `replayability-modes.md`)
- Speedrun mode toggle (covered in `replayability-modes.md`)
- Account-based settings sync across devices

**Deferred:**
- Per-ghost color customization beyond the color-blind preset.
- Sound effect volume separate from music volume (single volume slider for v1).

## Capabilities

### P1 — Required for polished v1

- [x] **Settings panel UI** — A reachable panel surfaces all user-adjustable preferences in one place.
  - Panel is accessible from the start screen and from the pause overlay
  - Panel closes on Esc keypress or close-button click
  - Panel uses the same visual language as the rest of the game's HUD (decisions in style.md)
  - Closing the panel without explicit save still persists the changes (no separate "Save" button — changes apply immediately)

- [x] **Volume slider** — Player can adjust audio volume from 0-100%.
  - Slider visually shows current level
  - Audio volume changes in real time as the slider is dragged
  - Volume value persists across sessions
  - At 0%, behavior is equivalent to mute

- [x] **Mute toggle integration** — The settings panel includes a mute toggle that reflects and controls the same state as the Modern Web Polish feature's mute control.
  - Toggling mute in the settings panel updates the persistent mute state
  - Toggling mute via the corner icon (Modern Web Polish) updates the settings panel reflection
  - Both controls operate on a single source of truth

### P2 — Post-v1 enhancements

- [x] **Color-blind palette** — Player can switch to an accessible ghost palette.
  - Toggle in the settings panel enables/disables the color-blind palette
  - When enabled, the four ghosts are visually distinguishable by means other than color alone — e.g., shape outlines, patterns, or a high-contrast palette per established color-blind safe choices
  - State persists across sessions
  - Frightened-mode ghost appearance also remains distinguishable when the palette is active

- [x] **Reduced-motion mode** — Player can disable motion effects that may cause vestibular issues.
  - Toggle in the settings panel enables/disables reduced motion
  - When enabled: power-pellet screen flash is replaced by a non-flashing indicator; ghost-eat animations are simplified; any screen shake on death is removed
  - Default mode (off) preserves the original's full visual effects
  - Reduced motion respects the OS-level `prefers-reduced-motion` user agent setting by default (auto-enable when OS preference is set)
  - State persists across sessions

- [x] **Difficulty modes** — Player can select Easy, Normal, or Hard difficulty.
  - Normal: matches the original's speed tables and ghost behavior
  - Easy: ghosts move at ~85% of Normal speed, Cruise Elroy thresholds are tighter (later trigger)
  - Hard: ghosts move at ~115% of Normal speed, frightened duration is shortened by 20%, Cruise Elroy triggers earlier
  - Difficulty selection takes effect on the next game-start; mid-game changes do not apply until restart
  - High scores are tracked per difficulty (three separate high-score entries in local storage)
  - Difficulty selection persists across sessions

- [x] **Reset to defaults** — Player can restore all settings to their initial values.
  - A "Reset to defaults" action in the settings panel restores: volume to 100%, mute off, color-blind off, reduced motion off (or OS preference), difficulty Normal
  - Action requires no confirmation (changes are non-destructive)
  - High scores are not affected by reset-to-defaults

## Dependencies

- **Internal:** Depends on the **Modern Web Polish** feature for the mute state and local-storage persistence pattern. Depends on the **Ghost AI & Behavior** feature for the speed-table parameters that difficulty modes scale. Depends on the **Core Gameplay Loop** feature for the high-score storage pattern.
- **External:** Browser local storage API. Browser `prefers-reduced-motion` media query.

## Assumptions & Risks

**Assumptions:**
- A single volume slider (no per-channel control) is sufficient for v1.
- Three difficulty levels (Easy / Normal / Hard) is the right granularity.
- The color-blind palette can be designed within the existing visual language without breaking the retro aesthetic.
- Reduced motion only needs to address the most common triggers (flashing, shake); subtler motion (smooth scrolling, animations) is acceptable.

**Risks:**
- *Risk:* Color-blind palette feels visually inconsistent with the rest of the game, putting accessibility users in a degraded experience. *Mitigation:* design the palette with the same care as the default (decisions in style.md); test with color-blind simulation tools.
- *Risk:* Difficulty modes diverge from the original's "feel" so much that purists complain. *Mitigation:* Normal is the original; Easy/Hard are explicitly labeled as variants, not the canonical experience.
- *Risk:* Settings panel adds enough UI surface that the game starts to feel like a SaaS app rather than an arcade game. *Mitigation:* keep the panel minimal — six toggles maximum, no nested submenus, single screen.

**Notes:**
- The settings menu itself was identified as a **white-space** opportunity during competitive analysis (see `gspec/research.md`) — no competitor or the original handles preferences in a unified way.
- Color-blind palette, reduced motion, and difficulty modes were named in the product profile (long-term roadmap) and accepted by the user during research.

## Success Metrics

- A color-blind player can confidently distinguish all four ghosts within 30 seconds of enabling the palette.
- A player with reported motion sensitivity can play a full session with reduced motion enabled without discomfort.
- Players selecting Hard mode report it feels meaningfully harder than Normal; players selecting Easy report it feels meaningfully more forgiving.
- Settings panel can be opened, adjusted, and closed in under 10 seconds for any single change.
- All settings correctly persist across browser sessions.

## Implementation Context

This PRD is **technology-agnostic**. The settings panel's rendering approach (DOM overlay vs. canvas-rendered UI), local-storage schema, color-blind palette specifics, and reduced-motion behavior details are determined by `gspec/stack.md`, `gspec/architecture.md`, and `gspec/style.md`. The capability requirements above describe behavior and presence, not implementation.
