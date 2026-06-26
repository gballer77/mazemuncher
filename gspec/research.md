---
spec-version: v1
---

# Competitive Research

## 1. Research Summary

- **Date of research:** 2026-06-26
- **Competitors analyzed:** Pac-Man (Namco, 1980 — original arcade cabinet release)
- **Research scope and focus areas:** Full mechanics + UX of the original 1980s arcade game. Because Our Product is a faithful tribute to one specific historical title, this research functions as a **fidelity reference** rather than a market analysis. The original is the sole benchmark.
- **Source product profile:** `gspec/profile.md`
- **Existing feature specs:** None at time of research (no `gspec/features/` directory). Gap analysis is therefore performed against the product profile only.

## 2. Competitor Profiles

### Pac-Man (Namco, 1980)

- **What they do:** Single-player maze-chase arcade game. Player navigates a fixed maze eating 240 small pellets and 4 large power pellets while avoiding four ghosts. Eating a power pellet temporarily makes ghosts vulnerable. Clearing all pellets advances to the next level. Three lives, then game over.

- **Key features and capabilities:**
  - **Maze:** Single fixed layout, 28 tiles wide x 31 tiles tall (approximate). 240 pellets, 4 power pellets in the corners. Tunnels on left and right at the middle row provide wraparound.
  - **Four ghosts with distinct chase algorithms:**
    - **Blinky (red, "Shadow")** — targets Pac-Man's tile directly.
    - **Pinky (pink, "Speedy")** — targets 4 tiles ahead of Pac-Man's facing direction (with the well-known "up" overflow quirk: when Pac-Man faces up, the target is 4 tiles up AND 4 tiles left).
    - **Inky (cyan, "Bashful")** — targets a tile derived from a vector through Blinky's position to a point 2 tiles ahead of Pac-Man, then doubled.
    - **Clyde (orange, "Pokey")** — chases Pac-Man directly when more than 8 tiles away, retreats to his scatter corner when within 8 tiles.
  - **Three ghost modes** cycling on a timed schedule per level:
    - **Scatter** — each ghost heads to its assigned corner.
    - **Chase** — each ghost targets Pac-Man per its algorithm.
    - **Frightened** — entered when Pac-Man eats a power pellet; ghosts turn blue, slow down, and choose direction randomly at intersections.
  - **Mode schedule:** First level alternates roughly 7s scatter → chase → 7s scatter → chase → 5s scatter → chase → 5s scatter → indefinite chase. Schedule shortens at higher levels.
  - **Speed tables:** Pac-Man ~80% of base normal, ~90% on power pellet. Ghosts ~75% normal, ~50% in frightened mode, ~40% in tunnels. Speeds increase per level.
  - **Cruise Elroy:** Blinky speeds up to or above Pac-Man's speed once pellet count drops below a level-dependent threshold (two-stage acceleration).
  - **Ghost pen exit logic:** Ghosts wait inside a central pen and leave based on a dot counter — each ghost is assigned a threshold of pellets Pac-Man must eat before it can leave. Also a global timer fallback when Pac-Man hasn't eaten dots for a while.
  - **Eaten ghosts** return to pen as a pair of floating eyes, then respawn.
  - **Bonus fruits** appear twice per level at the center, scoring by level:
    - L1: cherry (100), L2: strawberry (300), L3-4: orange (500), L5-6: apple (700), L7-8: melon (1000), L9-10: Galaxian (2000), L11-12: bell (3000), L13+: key (5000)
  - **Score values:** pellet 10, power pellet 50, ghost chain 200/400/800/1600 per consecutive ghost within one power-pellet window, fruits per table above.
  - **Lives:** 3 default. Extra life awarded at 10,000 points.
  - **Intermission cutscenes:** Short animations after levels 2, 5, and 9 (three total). Pac-Man/ghost gags with no gameplay.
  - **Attract mode:** When the cabinet is idle, autoplays a demo round and a character introduction (each ghost runs across the screen with its name and color).
  - **2-player alternating mode:** Two players take full turns; no simultaneous play.
  - **HUD:** Top shows "1UP" score, "HIGH SCORE", "2UP" score (when 2P mode). Bottom shows lives remaining (left, as Pac-Man icons) and earned-level fruits (right).
  - **Audio:** Intro fanfare, continuous "waka-waka" chomp while eating dots, ghost siren whose pitch rises as the maze depletes, distinct frightened-mode siren, death sound, fruit-eat sound, extra-life sound, intermission jingles.
  - **Controls:** 4-direction joystick. No buttons during gameplay (1P/2P start buttons on cabinet only).

- **UX patterns and design decisions:**
  - **Distinct ghost personalities** make each chase feel different — the player learns to fear each ghost differently.
  - **Mode cycling creates rhythm** — scatter phases give predictable breathing room, which the player learns to exploit.
  - **Power pellet decay** (frightened duration shortens at higher levels) creates increasing pressure to use them strategically.
  - **No pause, no menu, no settings** — arcade design philosophy. Drop coin, play, die, repeat.
  - **Single fixed maze** — the player masters the layout, not just the mechanics.

- **Strengths:**
  - Mechanically tight loop that has aged remarkably well.
  - Each ghost feels like a character, not a copy of the others.
  - Score targets (10K extra life, high-score chasing) create motivation to extend runs.
  - HUD is dense but readable at a glance.

- **Weaknesses (relative to a modern-web reimagining):**
  - Fixed pixel resolution — doesn't scale.
  - Joystick-only input — no touch, no keyboard configuration, no accessibility.
  - Audio is on or nothing — no volume, no mute.
  - No pause, no save, no restart UI beyond inserting a coin.
  - Level 256 kill screen — an integer overflow bug corrupts the right half of the maze. (Modern integer types make this trivially avoidable.)
  - No accessibility options (color-blind palette, reduced motion, etc.).

## 3. Competitive Feature Matrix

| Feature / Capability | Pac-Man (1980) | Our Product (per profile) |
|---|---|---|
| Maze + 240 pellets + 4 power pellets | ✅ | ✅ |
| Pac-Man player movement | ✅ | ✅ |
| 4 ghosts with distinct AI algorithms | ✅ | ⚠️ Mentioned, not detailed |
| Scatter / Chase / Frightened mode cycling | ✅ | ⚠️ Not explicit |
| Ghost pen dot-counter exit logic | ✅ | ⚠️ Not explicit |
| Tunnel wraparound with ghost slowdown | ✅ | ⚠️ Not explicit |
| Eaten ghost returns as eyes to pen | ✅ | ⚠️ Not explicit |
| Per-level speed tables | ✅ | ⚠️ Not explicit |
| Cruise Elroy (Blinky speed-up) | ✅ | ⚠️ Not explicit |
| Score values (10 / 50 / 200-1600 / fruit) | ✅ | ⚠️ "Score" mentioned, values not specified |
| Bonus fruits per level | ✅ | ⚠️ Not explicit |
| Extra life at 10,000 points | ✅ | ⚠️ Not explicit |
| Lives system (3 default) | ✅ | ✅ |
| Level progression | ✅ | ✅ |
| HUD: 1UP / HIGH SCORE header | ✅ | ⚠️ Not explicit |
| HUD: lives + earned-fruit indicators | ✅ | ⚠️ Not explicit |
| Intermission cutscenes | ✅ | ❌ (gap) |
| Attract mode (idle autoplay) | ✅ | ❌ (gap) |
| 2-player alternating mode | ✅ | ❌ (excluded by design) |
| Keyboard controls | ❌ (joystick only) | ✅ (implied) |
| Mobile touch controls | ❌ | ✅ (near-term) |
| Responsive scaling | ❌ | ✅ (near-term) |
| Pause / resume | ❌ | ✅ (near-term) |
| Audio mute toggle | ❌ | ✅ (near-term) |
| Local high-score persistence | ❌ | ✅ (near-term) |
| Multiple maze layouts | ❌ | ✅ (long-term) |
| Difficulty modes | ❌ | ✅ (long-term) |
| Speedrun timer | ❌ | ✅ (long-term) |
| Color-blind palette | ❌ | ✅ (long-term) |
| Reduced-motion mode | ❌ | ✅ (long-term) |
| Power pellet countdown indicator | ❌ | ❌ (white-space opportunity) |
| Settings menu | ❌ | ❌ (white-space opportunity) |
| Configurable key bindings | ❌ | ❌ (proposed, rejected) |
| Shareable score URL | ❌ | ❌ (proposed, rejected) |

Legend: ✅ supported · ⚠️ implied but not specified · ❌ absent.

## 4. Categorized Findings

### Table-Stakes Features

Features the original includes that any faithful clone must replicate. The product profile's "faithful core plus modern polish" positioning means these are non-negotiable.

- **Four ghosts with distinct chase algorithms** — Blinky direct-target, Pinky 4-ahead (with up-overflow quirk), Inky vector-from-Blinky, Clyde 8-tile-distance toggle. Offered by: Pac-Man (1980). Our status: implied but not specified — **gap**.
- **Scatter / Chase / Frightened mode cycling** — Timed alternation creates the game's rhythm. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Ghost pen exit logic** — Per-ghost dot counters control when each ghost leaves the pen. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Tunnel wraparound with ghost slowdown** — Left/right edges connect; ghosts move at ~40% speed inside tunnels. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Eaten ghost returns as eyes to pen** — Eaten ghosts visually persist as a pair of eyes until they respawn in the pen. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Per-level speed tables** — Pac-Man and ghost speeds scale up by level per a documented table. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Cruise Elroy** — Blinky accelerates in two stages as pellet count drops. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Bonus fruits per level** — Cherry → strawberry → orange → apple → melon → Galaxian → bell → key, appearing twice per level at the center. Offered by: Pac-Man (1980). Our status: not specified — **gap**.
- **Score values & extra life at 10K** — Pellet 10, power pellet 50, ghost chain 200/400/800/1600, fruits per table, extra life awarded at 10,000 points. Offered by: Pac-Man (1980). Our status: partially specified — **gap on specifics**.
- **HUD: 1UP / HIGH SCORE header + lives/fruit indicators** — Top score header and bottom-row lives + earned-fruit displays. Offered by: Pac-Man (1980). Our status: not specified — **gap**.

### Differentiating Features

Features that the original lacks but the profile already commits to. These are the modern-polish layer that distinguishes Our Product from a naive port.

- **Mobile touch controls** — Swipe or on-screen D-pad. Offered by: neither original nor most freeware clones. Our status: in profile (near-term). Alignment with differentiation: strong — directly supports the "casual web players" audience.
- **Responsive scaling** — Maze scales gracefully to viewport. Offered by: neither original nor most clones. Our status: in profile (near-term). Alignment: strong — table-stakes for "feels native to the modern web."
- **Pause / resume** — Player can pause mid-round. Our status: in profile (near-term). Alignment: strong — quality-of-life expected by browser-game players.
- **Audio mute toggle** — Sound on/off independent of system volume. Our status: in profile (near-term). Alignment: strong — browser games that blast audio on load are universally hated.
- **Local high-score persistence** — Best score persists across sessions, stored locally (no account). Our status: in profile (near-term). Alignment: strong — extends session value without adding friction.
- **Multiple maze layouts** — Beyond the single original maze. Our status: in profile (long-term). Alignment: medium — adds replayability but risks diluting "faithful" positioning.
- **Difficulty modes** — Adjustable ghost speed or aggression. Our status: in profile (long-term). Alignment: medium — broadens audience but original purists may skip.
- **Speedrun timer mode** — Tracks time to clear N levels. Our status: in profile (long-term). Alignment: medium — niche but adds engagement for skilled players.
- **Color-blind palette** — Alternate ghost colors for accessibility. Our status: in profile (long-term). Alignment: strong with mission's quality positioning.
- **Reduced-motion mode** — Disable screen-shake/flash for vestibular accessibility. Our status: in profile (long-term). Alignment: strong with quality positioning.

### White-Space Features

Capabilities neither the original nor typical clones execute well. These align with the product's "feels native to the modern web" positioning.

- **Power pellet countdown indicator** — Visual bar or ring showing remaining frightened-mode duration. Why it matters: lets players make informed tactical decisions about chasing additional ghosts. Subtle, doesn't break visual fidelity. Alignment with mission: strong — exactly the kind of polish that distinguishes a thoughtful clone from a faithful-but-rough one.
- **Settings menu** — Aggregated panel for volume/mute, palette (color-blind), reduced motion, possibly difficulty. Why it matters: collects all the modern-polish toggles into one discoverable surface. Alignment: strong — turns scattered toggles into a single quality signal.

### Optional Original Features (Accepted)

These exist in the original but are not gameplay-critical. The user has accepted them.

- **Intermission cutscenes** — Short animations between specific levels. Adds charm and authenticity. Original had three (after L2, L5, L9).
- **Attract mode** — Idle autoplay demo and character introduction. Greets first-time visitors and signals craft. Especially valuable for portfolio-reviewer secondary audience.

### Excluded by Design

Features explicitly out of scope.

- **2-player alternating mode** — Original supported this. Excluded: casual-web-player audience is single-session; turn-taking doesn't fit the use case.
- **Configurable key bindings** — Proposed as white-space. Excluded: out of scope for v1; arrow keys + WASD as fixed defaults will cover the audience.
- **Shareable score URL** — Proposed as white-space. Excluded: out of scope for v1; product is not optimizing for virality.
- **Account systems, leaderboards, ads, in-app purchases** — From profile's "What It Isn't" section. Excluded permanently.
- **Level 256 kill-screen bug reproduction** — Original had this due to integer overflow. Modern integer types make it trivially avoidable. No need to "feature" it.

## 5. Gap Analysis

### Specified Features Already Aligned

- Maze, pellets, player movement, four ghosts, power pellets, lives, level progression, score, game over, restart — all in profile.
- Mobile touch, responsive scaling, pause, audio mute, local high score — in profile (near-term).
- Multiple mazes, difficulty modes, speedrun timer, color-blind palette, reduced motion — in profile (long-term).

### Table-Stakes Gaps (High Priority)

The profile names the broad features but doesn't detail the mechanics that make them feel right. These are all **P0** for the "faithful core" positioning:

- **Ghost AI** — distinct algorithms per ghost (Blinky/Pinky/Inky/Clyde).
- **Mode cycling** — scatter/chase/frightened with documented timing per level.
- **Ghost pen exit logic** — per-ghost dot counters + global timer fallback.
- **Tunnel wraparound** — with ghost slowdown in tunnel tiles.
- **Eaten ghost eyes** — visual return-to-pen animation.
- **Per-level speed tables** — Pac-Man and ghost speeds scale by level.
- **Cruise Elroy** — Blinky two-stage acceleration as pellets deplete.
- **Bonus fruits per level** — fruit progression and score values.
- **Score values & extra life at 10K** — specific point values and life award.
- **HUD** — 1UP/HIGH SCORE header, lives and earned-fruit indicators.

### Differentiation Gaps

- **Intermission cutscenes** (P2) — accepted optional original. Charm feature.
- **Attract mode** (P2) — accepted optional original. Polish signal for first-time visitors.

### White-Space Opportunities

- **Power pellet countdown indicator** (P1) — accepted. Tactical clarity without breaking fidelity.
- **Settings menu** (P1) — accepted. Aggregates polish toggles.

### Excluded by Design

- 2-player alternating mode.
- Configurable key bindings.
- Shareable score URL.
- Accounts, leaderboards, ads, IAP.
- Level 256 kill-screen bug.

## 6. Additional Feature Proposals

The following were proposed during interactive review and resolved:

### Proposed and Accepted

- **Power pellet countdown indicator** — Visual indicator (e.g., a thinning ring on the player or a top-bar timer) of remaining frightened-mode duration. Rationale: helps players make tactical decisions about chasing ghosts; modern-feel polish without breaking the original look. Suggested priority: P1. Relationship to existing features: enhances Power Pellet capability.
- **Settings menu** — Single in-game panel collecting volume, mute, palette (color-blind), reduced motion, possibly difficulty. Rationale: turns scattered toggles into one discoverable surface; serves the "feels native to the modern web" positioning. Suggested priority: P1. Relationship to existing features: hosts UI for audio mute, color-blind palette, reduced motion, and difficulty modes.
- **Intermission cutscenes** — Short between-level animations. Rationale: authentic to the original; charm for nostalgia secondary audience. Suggested priority: P2. Relationship: enhances level-progression flow.
- **Attract mode** — Idle autoplay demo + character introduction. Rationale: serves portfolio-reviewer secondary audience by signaling craft before the visitor presses any keys. Suggested priority: P2. Relationship: introduces the game to first-time visitors.

### Proposed and Rejected

- **Configurable key bindings** — Rejected for v1. Arrow keys + WASD as fixed defaults will cover the audience.
- **Shareable score URL** — Rejected for v1. Product is not optimizing for virality.

## 7. Accepted Findings & Proposals

### Accepted for Feature Development

| Feature / Capability | Source | Category | Recommended Priority |
|---|---|---|---|
| Ghost AI (Blinky/Pinky/Inky/Clyde distinct algorithms) | Competitive | Table-stakes | P0 |
| Ghost mode cycling (Scatter/Chase/Frightened) | Competitive | Table-stakes | P0 |
| Ghost pen exit logic (dot counter + timer) | Competitive | Table-stakes | P0 |
| Tunnel wraparound with ghost slowdown | Competitive | Table-stakes | P0 |
| Eaten ghost returns as eyes to pen | Competitive | Table-stakes | P0 |
| Per-level speed tables | Competitive | Table-stakes | P0 |
| Cruise Elroy (Blinky two-stage acceleration) | Competitive | Table-stakes | P0 |
| Bonus fruits per level with score values | Competitive | Table-stakes | P0 |
| Score values + extra life at 10K | Competitive | Table-stakes | P0 |
| HUD: 1UP/HIGH score header + lives/fruit indicators | Competitive | Table-stakes | P0 |
| Mobile touch controls | Profile | Differentiator | P0 |
| Responsive scaling | Profile | Differentiator | P1 |
| Pause / resume | Profile | Differentiator | P1 |
| Audio mute toggle | Profile | Differentiator | P1 |
| Local high-score persistence | Profile | Differentiator | P1 |
| Power pellet countdown indicator | Proposal | White-space | P1 |
| Settings menu | Proposal | White-space | P1 |
| Multiple maze layouts | Profile | Differentiator | P2 |
| Difficulty modes | Profile | Differentiator | P2 |
| Speedrun timer mode | Profile | Differentiator | P2 |
| Color-blind palette | Profile | Differentiator | P2 |
| Reduced-motion mode | Profile | Differentiator | P2 |
| Intermission cutscenes | Competitive | Optional original | P2 |
| Attract mode | Competitive | Optional original | P2 |

### Rejected

- **2-player alternating mode** — Out of scope; audience is single-session casual web players.
- **Configurable key bindings** — Out of scope for v1; fixed arrows + WASD will cover the audience.
- **Shareable score URL** — Out of scope for v1; not optimizing for virality.

### Modified

- None. All accepted items retained their proposed scope.

## 8. Strategic Recommendations

**Overall positioning assessment:** The product profile's "faithful core plus modern polish" framing is well-supported by this research. The original's mechanics are the table-stakes; the modern-web layer (touch, pause, responsive, mute, high-score persistence, settings menu, power-pellet indicator) is the differentiator. There is no real competitor pressure — the space is full of clones that are either faithful-but-rough (emulators) or smooth-but-shallow (typical JS clones). Hitting both is the entire opportunity.

**Top priorities (P0 — block playable v1):**

1. Core loop with maze, player movement, pellets, power pellets, lives, score, game over, restart.
2. **Four ghosts with the four distinct AI algorithms** — the single most important fidelity decision. Getting these wrong is the most common failure mode for clones.
3. Ghost mode cycling (scatter/chase/frightened) on a per-level schedule.
4. Ghost pen exit logic with dot counters.
5. Tunnel wraparound with ghost slowdown.
6. Eaten ghost eyes return-to-pen animation.
7. Per-level speed tables.
8. Cruise Elroy.
9. Bonus fruits per level with the correct score values.
10. Score values (10/50/200-1600/fruits) and extra life at 10K.
11. HUD (1UP/HIGH SCORE header, lives, earned-fruit indicators).
12. Mobile touch controls.

**Second tier (P1 — required for polished v1):**

13. Responsive scaling.
14. Pause / resume.
15. Audio mute toggle.
16. Local high-score persistence.
17. Power pellet countdown indicator.
18. Settings menu.

**Third tier (P2 — post-v1 enhancements):**

19. Multiple maze layouts.
20. Difficulty modes.
21. Speedrun timer mode.
22. Color-blind palette.
23. Reduced-motion mode.
24. Intermission cutscenes.
25. Attract mode.

**Suggested next steps:**

1. Run `/gspec-stack` to pick the technology stack (vanilla Canvas vs. a small game framework like Phaser, hosting target, audio approach).
2. Run `/gspec-feature` to draft feature PRDs from the accepted list above — or accept the offer at the end of this command to auto-generate them.
3. Run `/gspec-architect` once features are drafted, since ghost AI, mode cycling, and the dot-counter pen logic together represent enough non-trivial state to benefit from a documented state-machine design before implementation.
4. **Source the original Pac-Man dossier.** The Pac-Man Dossier (a well-known community document) catalogs the exact ghost-targeting math, scatter/chase timings, speed tables, and dot-counter thresholds. Treat it as the authoritative reference during implementation.
