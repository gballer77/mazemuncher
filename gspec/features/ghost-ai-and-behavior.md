---
spec-version: v1
---

# Feature: Ghost AI & Behavior

## Overview

**Name:** Ghost AI & Behavior

**Summary:** Four ghosts with distinct personalities, faithful targeting algorithms, mode cycling (Scatter / Chase / Frightened), pen exit logic, eaten-ghost eye return, per-level speed tables, Cruise Elroy acceleration, and tunnel slowdown. The fidelity backbone of the game.

**Problem being solved:** The original's brilliance is the distinct feel of each ghost and the rhythm of mode cycling. Getting these wrong is the most common failure mode for clones — the game ends up feeling generic, the ghosts feel like clones of each other, and retro enthusiasts can tell within seconds.

**Why now:** The Core Gameplay Loop is unplayable without ghosts to dodge. The two features must ship together for a meaningful v1. Ghost AI is also the part most likely to take multiple iterations to feel right, so starting early creates room for tuning.

## Users & Use Cases

**Primary users:** All players. Casual players experience the ghosts as four distinct opponents with different behaviors. Retro enthusiasts evaluate the ghost AI as the primary fidelity test.

**Use cases:**
1. A player learns over multiple runs that the red ghost is aggressive, the pink ghost ambushes, the cyan ghost behaves unpredictably, and the orange ghost is timid up close.
2. A player times their movement to scatter phases for a brief tactical breather.
3. A player eats a power pellet, turns to chase ghosts for bonus points, and the ghosts visibly flee in random directions.
4. A player eats a ghost during frightened mode and watches the eyes float back to the pen.
5. Late in a level, the player notices the red ghost is suddenly faster (Cruise Elroy) and adjusts strategy.
6. A player escapes a ghost by ducking through the side tunnel, where the ghost slows down.

## Scope

**In scope:**
- Four ghosts (red, pink, cyan, orange) with distinct chase algorithms matching the original
- Scatter / Chase / Frightened mode state machine with per-level timing
- Ghost pen exit logic (per-ghost dot counters + global timer fallback)
- Eaten-ghost "eyes" state and return-to-pen animation
- Tunnel wraparound with ghost slowdown
- Per-level speed tables for Pac-Man and ghosts
- Cruise Elroy: two-stage Blinky acceleration triggered by remaining pellet count
- Collision detection between Pac-Man and ghosts
- Events emitted to Core Gameplay Loop: player-caught, ghost-eaten (with chain score 200/400/800/1600)

**Out of scope:**
- The base maze, pellets, score display (covered in `core-gameplay-loop.md`)
- The frightened-mode visual countdown indicator (covered in `modern-web-polish.md`)
- Difficulty modes that adjust ghost speed (covered in `settings-and-accessibility.md`)

**Deferred:**
- Custom ghost behaviors for alternate maze layouts.

## Capabilities

### P0 — Required for playable v1

- [x] **Four ghosts with distinct chase algorithms** — Each ghost has its own targeting logic during Chase mode.
  - Red ghost ("Blinky" equivalent): targets the player's current tile directly
  - Pink ghost ("Pinky" equivalent): targets the tile 4 tiles ahead of the player's facing direction; when the player faces up, target is 4 tiles up AND 4 tiles left (matches original's overflow quirk)
  - Cyan ghost ("Inky" equivalent): targets a tile computed by taking the vector from the red ghost's position to a point 2 tiles ahead of the player, then doubling it from the red ghost's position
  - Orange ghost ("Clyde" equivalent): targets the player directly when more than 8 tiles away (Euclidean); when within 8 tiles, targets its own scatter corner

- [x] **Ghost movement and pathing** — Each ghost moves through the maze tile-by-tile, choosing direction at each intersection based on its current target.
  - At each intersection, the ghost picks the direction that minimizes Euclidean distance to its current target tile (matches original's tie-breaker: up > left > down)
  - Ghosts cannot reverse direction except at mode transitions (matches original behavior)
  - Ghosts cannot enter the ghost pen except when returning as eyes

- [x] **Scatter / Chase / Frightened mode cycling** — Ghost modes follow a timed schedule per level.
  - Default level-1 schedule (in seconds): Scatter 7 → Chase 20 → Scatter 7 → Chase 20 → Scatter 5 → Chase 20 → Scatter 5 → Chase (indefinite)
  - Higher levels reduce scatter durations per the original's documented per-level table
  - All non-pen, non-eyes ghosts switch modes simultaneously
  - When mode transitions Scatter↔Chase, ghosts reverse direction at the moment of transition (matches original)
  - Eating a power pellet immediately transitions all eligible ghosts into Frightened mode; previous mode timer is paused and resumes after Frightened ends
  - Frightened duration also decreases per level per the documented table; at high levels, ghosts may not enter Frightened at all (only flash briefly)

- [x] **Scatter targets** — During Scatter mode, each ghost targets a fixed corner.
  - Red: upper-right corner
  - Pink: upper-left corner
  - Cyan: lower-right corner
  - Orange: lower-left corner

- [x] **Frightened behavior** — In Frightened mode, ghosts move randomly and are vulnerable.
  - Ghosts visually change appearance (color shift) to indicate vulnerability
  - At each intersection, ghosts pick a random valid direction (excluding reversal)
  - Frightened ghosts move at the reduced frightened-mode speed
  - Near the end of frightened duration, ghosts flash to warn the player (~last 2 seconds, frequency increases on higher levels)
  - If the player collides with a frightened ghost, the ghost is eaten and enters Eyes state

- [x] **Eaten-ghost "eyes" state** — Eaten ghosts persist as floating eyes returning to the pen.
  - Eyes move at increased speed directly toward the pen along the shortest valid maze path
  - Eyes are visually distinct (no body, just eyes) and cannot be eaten
  - Upon reaching the pen, the ghost respawns and re-enters the active mode rotation
  - Eating successive ghosts within a single Frightened activation awards 200, 400, 800, 1600 points respectively (event sent to Core Gameplay Loop)
  - Ghost-eat counter resets on each new power-pellet trigger

- [x] **Ghost pen exit logic** — Ghosts leave the pen based on a dot counter plus a global timer fallback.
  - Red ghost starts outside the pen (no exit delay)
  - Pink, Cyan, Orange wait inside the pen and leave when Pac-Man has eaten enough dots
  - Per-ghost dot thresholds match the original (Pink 0, Cyan 30, Orange 60 on level 1; thresholds change for life-loss respawn)
  - On life loss, a separate per-ghost dot counter is used for exit (matches original)
  - Global timer fallback: if 4 seconds pass without Pac-Man eating a dot (3 seconds on level 5+), force-release the next-waiting ghost

- [x] **Per-level speed tables** — Pac-Man and ghost speeds scale by level per a documented table.
  - Pac-Man base: ~80% of game-base speed on L1, scaling up per level
  - Pac-Man with power pellet: ~90% on L1
  - Ghost normal: ~75% on L1
  - Ghost frightened: ~50% on L1
  - Ghost in tunnel: ~40% on L1
  - All values follow the original's documented per-level table (reference: the Pac-Man Dossier)

- [x] **Cruise Elroy** — Red ghost accelerates in two stages as pellets deplete.
  - Stage 1: red ghost reaches Pac-Man's speed when pellet count drops below a level-dependent threshold (e.g., 20 pellets remaining on L1)
  - Stage 2: red ghost slightly exceeds Pac-Man's speed when pellet count drops further (e.g., 10 pellets remaining on L1)
  - Thresholds follow the original's per-level documented values
  - Cruise Elroy temporarily suspends if Pac-Man loses a life; resumes after respawn

- [x] **Tunnel wraparound + ghost slowdown** — The maze has left and right tunnels that wrap around. Ghosts slow inside tunnels.
  - When any entity exits the left edge of the tunnel row, it reappears on the right (and vice versa)
  - Ghosts inside tunnel tiles move at the reduced tunnel speed
  - Pac-Man's speed is not reduced in tunnels (matches original)

- [x] **Collision events** — Pac-Man-vs-ghost collisions are detected and the appropriate event is emitted.
  - Collision with a non-frightened, non-eyes ghost emits a player-caught event (consumed by Core Gameplay Loop, deducts a life)
  - Collision with a frightened ghost emits a ghost-eaten event with the current chain multiplier (200/400/800/1600)
  - Collision with an eyes-state ghost has no effect
  - On player-caught, a brief animation plays before respawn (Pac-Man "death" animation in the original; this clone may render a simpler version)

## Dependencies

- **Internal:** Depends on the **Core Gameplay Loop** feature for the maze, pellet count, power-pellet triggers, and the player position. Emits events that Core Gameplay Loop consumes (player-caught, ghost-eaten with chain score).
- **External:** None.

## Assumptions & Risks

**Assumptions:**
- The Pac-Man Dossier (community-documented reference) is treated as authoritative for ghost AI math, mode timings, speed tables, and dot-counter thresholds.
- The maze tile grid is the same as the original's (28 columns x 31 rows of playable tiles).
- The four-ghost cap is fixed for v1. Future modes may vary ghost count.

**Risks:**
- *Risk:* Subtle errors in the Inky algorithm (the most complex) result in cyan ghost feeling random instead of strategic. *Mitigation:* visualize the target tile during development; compare against documented expected behavior on known maze positions.
- *Risk:* Mode-transition direction reversal is missed, making the rhythm feel wrong. *Mitigation:* explicit reversal on Scatter↔Chase transitions in the state machine.
- *Risk:* Cruise Elroy state interacts poorly with life-loss respawn. *Mitigation:* explicit suspend/resume on respawn events; test by losing lives at low pellet counts.
- *Risk:* Frightened-mode timing diverges from the original's per-level table, making higher levels too easy or impossibly hard. *Mitigation:* implement the per-level table exactly as documented.
- *Risk:* Tile-based pathing introduces "stuck at junction" bugs. *Mitigation:* clear separation of intersection-decision logic from per-frame movement.

**Notes:**
- This feature was identified as a **table-stakes** feature during competitive analysis (see `gspec/research.md`). The original Pac-Man (1980) is the sole reference. The Pac-Man Dossier is the canonical implementation reference.

## Success Metrics

- Each ghost is recognizably distinct after 1-2 runs: a knowledgeable player can identify which ghost is chasing them by behavior alone.
- Mode-cycling rhythm is perceptible: players notice the periodic "breathing room" of scatter phases.
- Eating ghosts in chain awards correct 200/400/800/1600 scores.
- Cruise Elroy is observable: red ghost is visibly more aggressive near level end.
- No "stuck" ghosts, no ghosts inside walls, no ghosts going through closed pen door inappropriately.

## Implementation Context

This PRD is **technology-agnostic**. Specific framework choices, AI implementation patterns (state machines, behavior trees, etc.), and pathing approaches are determined by `gspec/stack.md` and `gspec/architecture.md`. The capability requirements above describe behavior, not implementation.
