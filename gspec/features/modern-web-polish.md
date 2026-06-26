---
spec-version: v1
---

# Feature: Modern Web Polish

## Overview

**Name:** Modern Web Polish

**Summary:** The layer that distinguishes this product from naive clones — mobile touch input, responsive maze scaling, pause/resume, audio mute toggle, local high-score persistence, and a power pellet countdown indicator. These features have no parallel in the original arcade game but are table-stakes for a polished modern-web experience.

**Problem being solved:** Casual web players land on the page from a link and expect the game to feel native to whatever device they're using — phone, laptop, or desktop. The original (and most clones) ignore this: audio blasts at full volume, the maze doesn't scale, there's no pause, and there's no way to remember the best score across sessions. Fixing these is what makes the game feel modern rather than emulated.

**Why now:** Once the Core Gameplay Loop is playable, polish determines whether visitors stay or bounce. These items are not optional for the product's "feels native to the modern web" positioning. Mobile touch in particular is P0 because the primary audience includes phone users.

## Users & Use Cases

**Primary users:** Casual web players on any device — desktop keyboard, laptop, or phone. They expect a smooth, native-feeling experience.

**Use cases:**
1. A user opens the page on their phone, sees a maze sized to their viewport, and starts playing with touch controls.
2. A user gets interrupted mid-round, presses Esc (or a pause control), and resumes later from the same state.
3. A user opens the page in a quiet office, immediately mutes audio, and plays without bothering coworkers.
4. A returning visitor's previous best score is shown without requiring an account.
5. A user eats a power pellet and sees a clear visual indicator of how much frightened-mode time remains, letting them make tactical decisions about chasing ghosts.

## Scope

**In scope:**
- Mobile touch controls (swipe-based or on-screen D-pad)
- Responsive maze scaling to fit the viewport on any device
- Pause / resume functionality
- Audio mute toggle (separate from system volume)
- Local high-score persistence (no account, no server)
- Power pellet countdown indicator (visual)

**Out of scope:**
- Account systems, server-side leaderboards, social features
- Custom key bindings (rejected during research)
- Shareable score URLs (rejected during research)
- Color-blind palette and reduced-motion (covered in `settings-and-accessibility.md`)
- The Settings menu UI itself (covered in `settings-and-accessibility.md`); this feature provides the underlying mute and persistence functionality that the Settings menu will surface

**Deferred:**
- Haptic feedback on touch devices.

## Capabilities

### P0 — Required for playable v1

- [x] **Mobile touch controls (swipe)** — Players on touch devices can control the player character via swipe gestures.
  - Swipe gestures on the playfield map to the four cardinal directions (the dominant axis of the swipe wins)
  - Minimum swipe distance is calibrated so that incidental taps and short drags do not register as direction changes
  - Swipe latency is under ~100ms from gesture end to direction change
  - Swipe input works in both portrait and landscape viewports
  - On a desktop device with touch capability, swipe input does not interfere with keyboard input (both work simultaneously)

### P1 — Required for polished v1

- [x] **Responsive maze scaling** — The maze scales to fit the viewport on any reasonable device size.
  - Maze maintains its aspect ratio
  - On portrait phone viewports (e.g., 375x667), the maze fits with HUD elements still visible
  - On desktop viewports (e.g., 1920x1080), the maze scales up without becoming pixelated (or with appropriate retro pixel rendering, the decision documented in style.md)
  - Window resize updates the rendered maze size dynamically without restarting the game

- [x] **Pause / resume** — Player can pause the game mid-round and resume from the same state.
  - Pause is triggered by a keyboard shortcut (e.g., Esc or P) and a visible touch control on mobile
  - When paused, all game state freezes: player position, ghost positions, mode timers, pellet counts, fruit timers
  - A "PAUSED" overlay appears centered in the maze
  - Resuming continues from the exact frozen state with no drift
  - Pause does not pause the high-score persistence or the audio mute state

- [x] **Audio mute toggle** — Player can mute and unmute audio independently of system volume.
  - A visible mute control is available on all screens (e.g., a corner icon)
  - Mute state persists across sessions (uses local storage)
  - Mute defaults to **unmuted** on first visit, but audio does not play until the player presses a key or interacts (browser autoplay policy)
  - Mute affects all game audio: chomp, sirens, fruit, ghost-eat, death, extra-life, intermissions

- [x] **Local high-score persistence** — The player's best score persists across browser sessions on the same device.
  - High score is stored in browser local storage
  - High score is displayed in the HUD continuously
  - On game over, if the player's score exceeds the stored high score, the new high score is saved
  - If local storage is unavailable (private browsing in some browsers), the game continues to function with high score only persisting in memory
  - No accounts, no server, no cross-device sync

- [x] **Power pellet countdown indicator** — A visual indicator shows remaining frightened-mode time.
  - Indicator appears when a power pellet is eaten and disappears when frightened mode ends
  - Visual form is subtle enough not to break the retro aesthetic (e.g., a thinning ring around Pac-Man, a small top-bar timer, or a depleting bar near the HUD — chosen in style.md)
  - Indicator transitions to a "flashing" state during the warning period (when ghosts start to flash before reverting)
  - Indicator's position is consistent across levels even though frightened duration shortens at higher levels

## Dependencies

- **Internal:** Depends on the **Core Gameplay Loop** feature for the player input pipeline and pause-eligible state. Depends on the **Ghost AI & Behavior** feature for the frightened-mode duration that the power pellet countdown indicator reflects. The audio mute toggle controls audio assets from any feature that emits sound.
- **External:** Browser local storage API (for high score and mute state persistence).

## Assumptions & Risks

**Assumptions:**
- Browser local storage is sufficient persistence; the product is explicitly not building accounts or server-side state.
- Browser audio autoplay policies require user gesture before audio plays; this is handled in the audio initialization flow.
- Touch controls are a single primary input on mobile; the team is not implementing both swipe and on-screen D-pad in v1 (one or the other, decided during implementation).
- The retro aesthetic permits modern UI elements (countdown indicator, mute icon, pause overlay) — the style.md will resolve how to render them so they don't clash.

**Risks:**
- *Risk:* Swipe controls feel sluggish or imprecise, causing mobile users to bounce. *Mitigation:* tight latency target, calibrated swipe-distance threshold, test on real devices, allow direction queuing (matches keyboard behavior).
- *Risk:* Responsive scaling causes maze tile boundaries to misalign with pellet positions or ghost pathing. *Mitigation:* compute tile size from viewport and snap entity positions to the tile grid; render at logical units and scale uniformly.
- *Risk:* Mute state is forgotten across sessions, frustrating users. *Mitigation:* persist mute via local storage; default to unmuted only on truly first visit.
- *Risk:* Power pellet countdown indicator visually clashes with retro aesthetic. *Mitigation:* design choices deferred to style.md; allow the indicator to be subtle (ring around Pac-Man) rather than a prominent UI element.

**Notes:**
- The mobile touch, responsive scaling, pause, mute, and high-score capabilities were already named in the product profile (near-term roadmap).
- The power pellet countdown indicator was identified as a **white-space** opportunity during competitive analysis (see `gspec/research.md`) and accepted by the user.

## Success Metrics

- A first-time visitor on a phone can start playing within 5 seconds of page load and feels in control of the touch input.
- The game looks intentional and clean on viewports from 375px wide (phone portrait) to 2560px wide (desktop).
- Pause/resume has zero observable state drift — the game resumes exactly where it left off.
- Mute state correctly persists across browser sessions.
- High score correctly persists across browser sessions on the same device.
- A player can clearly see how much frightened-mode time remains and reports the indicator feels helpful rather than intrusive.

## Implementation Context

This PRD is **technology-agnostic**. Touch input library, viewport-scaling approach, local-storage abstraction, and audio engine choices are determined by `gspec/stack.md` and `gspec/architecture.md`. The visual treatment of the countdown indicator, pause overlay, and mute icon is determined by `gspec/style.md`.
