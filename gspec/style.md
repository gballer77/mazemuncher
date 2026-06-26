---
name: retro-arcade
gspec-version: v1
description: 1980s arcade cabinet aesthetic with neon-on-black palette, pixel typography, scanlines, and CRT glow
---

# Visual Style Guide

## 1. Overview

- **Design Vision**: A loving recreation of the golden-age arcade cabinet. Crisp pixel art glowing against a deep black void, saturated neon accents, chunky bitmap type, and the warm imperfection of a CRT monitor. The screen should feel like a coin-op machine from 1983: high-energy, high-contrast, and unapologetically synthetic.
- **Target Platforms**: Desktop and mobile web browsers, rendered to an HTML5 `<canvas>`. Portrait-first (this product is a vertically-oriented maze chase), pillarboxing into the bezel on landscape monitors.
- **Visual Personality**: Energetic, Nostalgic, Punchy, Playful, Synthetic.
- **Design Rationale**: Retro arcade games live or die on feel. The neon-on-black palette maximizes contrast so fast-moving sprites read instantly against the background. Pixel fonts and a snapped-to-grid layout reinforce the era. CRT effects (scanlines, glow, slight curvature) are not decoration; they soften the harsh edges of modern flat displays and sell the illusion of a physical cabinet. Every choice serves readability of action first and atmosphere second.

---

## 2. Color Palette

Built for maximum contrast on a black background. Colors are vivid, near-saturated neons drawn from a limited arcade-era ramp. Use few colors per screen; restraint reads as more authentic than a rainbow.

### Core Colors

| Color Name      | Hex       | Usage                                                            |
| :-------------- | :-------- | :-------------------------------------------------------------- |
| **Void Black**  | `#0A0A0F` | Primary background. The empty space of the playfield.           |
| **CRT Black**   | `#000000` | True black for the area outside the play area (cabinet bezel).  |
| **Neon Cyan**   | `#21E6E6` | Primary accent. Key UI accents, menu selection, highlights.     |
| **Neon Magenta**| `#FF3CAC` | Secondary accent. Generic enemy color, danger states.           |
| **Neon Yellow** | `#FFE14D` | Player character, pickups, attention highlights.                |
| **Neon Green**  | `#39FF6A` | Success, power-ups, "ready" and "go" states.                    |

### Extended Sprite Ramp

A tight palette keeps sprite art cohesive. Pick from this ramp for entities and effects.

| Color Name       | Hex       | Usage                                            |
| :--------------- | :-------- | :----------------------------------------------- |
| **Hot Red**      | `#FF2D4B` | Enemy bullets, explosions, low-health warnings.  |
| **Electric Blue**| `#3C6CFF` | Shields, water, cool effects.                    |
| **Orange**       | `#FF8A1E` | Fire, mid-tier enemies, energy.                  |
| **Purple**       | `#9D4EDD` | Boss enemies, special states.                    |
| **Bone White**   | `#F2F2F2` | Text on dark, star field, neutral pixels.        |
| **Dim Gray**     | `#3A3A4A` | Inactive UI, depleted meters, grid lines.        |

### Semantic Colors

| State        | Color       | Hex       | Usage                                       |
| :----------- | :---------- | :-------- | :------------------------------------------ |
| **Player**   | Neon Yellow | `#FFE14D` | Player character and player-owned UI (lives row, player-icon glyphs). Matches the canonical arcade-yellow protagonist. |
| **Enemy**    | Neon Magenta| `#FF3CAC` | Generic enemy semantic. Individual ghosts use their canonical hues from the Extended Sprite Ramp (red, pink, cyan, orange). |
| **Danger**   | Hot Red     | `#FF2D4B` | Imminent damage, game-over, low lives.      |
| **Reward**   | Bone White  | `#F2F2F2` | Score text and HUD numeric readouts. Matches the original arcade's white score display. |
| **Success**  | Neon Green  | `#39FF6A` | Level clear, power-up acquired.             |

### Palette Discipline

- **Black is the canvas.** The playfield background is `#0A0A0F`, never a gradient or photographic image. Negative space is a feature.
- **Limit on-screen hues.** Aim for one player color, one enemy color, and one or two accents per screen. A muddy palette breaks the retro illusion.
- **Glow comes from color, not gradients.** Bright neon on pure black reads as self-illuminated. Reinforce with the bloom effect in Section 7, not with soft pastel fills.

---

## 3. Typography

Type is bitmap-style and pixel-snapped. There is no anti-aliasing on display type; jagged edges are correct and intentional.

### Font Families

- **Display & UI (headings, score, menus)**: **"Press Start 2P"** (Google Fonts) as the signature arcade bitmap face. It is monospaced and renders one character per grid cell.
- **Body & long text (instructions, credits, dialogs)**: **"VT323"** (Google Fonts), a more readable terminal-style bitmap font for blocks of text where "Press Start 2P" would be too dense.
- **Fallback**: `monospace` system font. Type must remain legible if a webfont fails to load.

### Type Treatment

- **Pixel-perfect rendering**: Set `image-rendering: pixelated` on any scaled canvas text; render bitmap fonts at integer multiples of their base size (e.g. 8px, 16px, 24px, 32px) to avoid blurry sub-pixel scaling.
- **No anti-aliasing on display type**: Where text is drawn to canvas, render at integer scale so edges stay crisp.
- **Generous letter spacing**: "Press Start 2P" already carries built-in spacing; do not add tracking that breaks the grid.

### Type Scale

Bitmap fonts scale by integer multiples of an 8px base cell.

| Level          | Size         | Font            | Usage                                  |
| :------------- | :----------- | :-------------- | :------------------------------------- |
| **Title**      | `32px` (4x)  | Press Start 2P  | Game title, "GAME OVER", "GET READY"   |
| **Heading**    | `24px` (3x)  | Press Start 2P  | Menu headers, level names              |
| **Score / HUD**| `16px` (2x)  | Press Start 2P  | Score, lives, level, high score        |
| **Menu Item**  | `16px` (2x)  | Press Start 2P  | Selectable menu entries                |
| **Body**       | `20px`       | VT323           | Instructions, story text, credits      |
| **Caption**    | `16px`       | VT323           | Footnotes, version string, hints       |

---

## 4. Spacing & Layout

The entire interface snaps to a pixel grid. Nothing sits on a fractional coordinate.

### Grid System

- **Base unit**: 8px tile. All sprites, UI elements, and spacing are multiples of 8px.
- **Logical resolution**: Design the playfield at a fixed low logical resolution of **224x288** (28 columns x 36 rows at 8px per tile, matching the original arcade dimensions for a vertically-oriented maze chase) and scale the canvas up by integer factors to fill the viewport. This guarantees crisp pixels at any size.
- **Integer scaling only**: Scale the canvas by whole numbers (2x, 3x, 4x). Never scale by 1.5x or other fractions, which produces uneven, blurry pixels. Letterbox with `#000000` bars rather than stretching to a non-integer fit.

### Layout Zones

- **Playfield**: The central action area, sized to the logical resolution.
- **HUD**: A fixed top (and/or bottom) band for score, lives, level, and high score. Reserve a whole number of tile rows for it; do not overlap the playfield.
- **Bezel / letterbox**: Pure black (`#000000`) fills any space between the scaled playfield and the viewport edges.

### Layout Patterns

- **Centered playfield**: The scaled canvas is centered in the viewport both axes, with black letterbox/pillarbox bars.
- **Menu layout**: Vertically stacked, center-aligned menu items with a blinking or animated selection indicator (e.g. a `>` arrow or flashing highlight).
- **HUD alignment**: 1UP score top-left, HIGH SCORE top-center, 2UP score top-right (when 2P mode is active — currently out of scope), lives bottom-left, earned-level fruit indicators bottom-right. This matches the original arcade layout for a faithful maze-chase tribute.

---

## 5. Screens & States

Arcade games are a sequence of full-screen states rather than scrollable pages.

### Attract / Title Screen

- Animated title in `32px` Press Start 2P with the bloom/glow effect.
- Blinking "PRESS START" or "INSERT COIN" prompt (1Hz blink).
- Optional looping star field or demo gameplay in the background.
- High score table may cycle in on a timer (classic attract-mode behavior).

### Get Ready / Level Intro

- Brief full-screen state: level name/number and a "GET READY" message before play begins.
- Short, snappy timing (1 to 2 seconds); never block the player for long.

### Gameplay (HUD)

- Persistent HUD band with score, lives, level, and high score in `16px` Press Start 2P.
- Lives shown as small sprite icons rather than a number where it fits the theme.
- Power-up/state indicators use the semantic colors from Section 2.

### Pause

- Dim the playfield with a translucent black overlay (`rgba(0,0,0,0.6)`) and show "PAUSED" centered.
- Freeze all animation and the game loop's update step; keep rendering so the dimmed scene stays visible.

### Game Over

- "GAME OVER" in `32px` with bloom, centered.
- Final score, and a high-score-entry flow if the score qualifies.
- Return to attract screen after a timeout or input.

---

## 6. Component Styling

> Visual styling only. Component behavior and game logic are defined in feature specs.

### Buttons & Menu Items

- **Menu item (default)**: Bone White text, no background.
- **Menu item (selected)**: Neon Cyan text with a blinking `>` indicator to its left, or a full-width highlight bar in `Neon Cyan` with Void Black text.

### HUD Elements

- **Score / numbers**: Bone White, `16px` Press Start 2P, leading-zero padded (e.g. `001250`) for that authentic fixed-width arcade look.
- **Lives**: Row of small player-sprite icons in Neon Yellow.
- **Meters / bars**: Segmented (tile-based) bars rather than smooth fills. Filled segments in the relevant semantic color, empty segments in Dim Gray.

### Dialogs & Overlays

- Bordered boxes drawn with a chunky pixel border (2px to 4px) in a neon accent on a Void Black or translucent black fill.
- Corners are square or use deliberate stair-stepped "pixel-rounded" corners, never smooth `border-radius`.

### Sprites

- Pixel art at the logical resolution. Hard edges, no anti-aliasing.
- Read silhouettes first: player and enemy shapes must be distinguishable in solid color before detailing.

---

## 7. Visual Effects

These effects sell the CRT cabinet illusion. Apply them as post-processing over the rendered playfield, and keep them subtle enough not to hurt gameplay readability.

### Scanlines

- Horizontal dark lines across the playfield simulating CRT raster lines.
- Implemented as a repeating overlay (1px transparent, 1px `rgba(0,0,0,0.25)`) scaled with the canvas, or via a shader/CSS overlay.
- Intensity should be tasteful; lines must not obscure small sprites.

### Bloom / Neon Glow

- Bright neon pixels emit a soft glow into surrounding black.
- Achieve via a blurred, additively-blended copy of the bright pixels, or `text-shadow`/`box-shadow` glow for DOM-based UI (e.g. `0 0 8px` and `0 0 16px` in the element's own color).
- Reserve the strongest glow for titles, score pops, and power-ups.

### CRT Curvature & Vignette (optional)

- Subtle barrel distortion and edge vignette to imply a curved glass tube.
- Keep curvature minimal; heavy distortion harms aim and readability. Offer a toggle to disable.

### Screen Shake & Flash

- Short, sharp camera shake on impacts, explosions, and player death.
- Full-screen color flash (1 to 2 frames) on big hits; use sparingly to avoid fatigue and respect reduced-motion settings.

### Particle & Sprite Effects

- Chunky, pixel-sized particles for explosions, thrusters, and pickups. Particles snap to the pixel grid.
- Simple frame-based sprite animation (2 to 4 frames) for idle, move, and destroy states.

### Transitions

- Hard cuts or retro wipes (e.g. a tile-by-tile dissolve, a horizontal "curtain", or a quick fade through black) between screens.
- Avoid smooth modern easing on screen transitions; snappy and stepped fits the era.

---

## 8. Audio-Visual Pairing

Retro feel is half visual, half audio. While audio assets are defined in feature specs, the visual style assumes:

- **Chiptune / 8-bit sound**: Square, triangle, and noise-channel style effects and music.
- **Tight feedback**: Every visible action (shoot, hit, pickup, menu move) pairs with a short sound, reinforcing the synthetic, responsive feel.
- **A mute toggle** is always available and its state is reflected in the HUD.

---

## 9. Accessibility

Retro aesthetics must not exclude players. The neon-on-black palette already helps contrast; the following are required.

### Contrast & Color

- Neon accents on Void Black far exceed WCAG AA contrast for the action layer.
- **Never encode critical state in color alone.** Pair color with shape, position, icon, or motion (e.g. enemy bullets differ in shape from player bullets, not just hue) so color-blind players can distinguish them.

### Motion

- Honor `prefers-reduced-motion`. When set, disable or strongly reduce screen shake, flashes, scanline shimmer, and CRT curvature animation.
- Never ship a full-screen strobe; cap flash frequency well below photosensitivity thresholds.

### Controls

- Support keyboard for desktop (arrows and WASD) and swipe gestures for touch devices.
- Swipe distance threshold is calibrated so incidental taps and short drags do not register as direction changes.

### Text Legibility

- Bitmap fonts are rendered at integer scale so they stay sharp.
- Provide an option to reduce scanline/CRT intensity for players who find it straining.

---

## 10. Responsive Design

The fixed logical resolution makes responsiveness a scaling problem, not a reflow problem.

### Scaling Strategy

- Render at the fixed logical resolution, then scale the canvas to the largest integer factor that fits the viewport.
- Center the result and letterbox/pillarbox the remainder in `#000000`.
- Recompute the scale factor on window resize and orientation change.

### Orientation

- **Portrait (default)**: The playfield is portrait at 224x288 logical pixels. On portrait phone viewports the canvas fills vertically with minimal letterbox bars; on landscape monitors and tablets, pillarbox the canvas with `#000000` bars to either side.
- **Landscape**: Not the default for this product. The pillarbox bars accommodate landscape viewports without changing the playfield orientation.

### Mobile Controls

- Touch devices use **swipe gestures** on the playfield surface to set direction. The dominant axis of the swipe wins. No on-screen D-pad is rendered.
- A transparent gesture-handler region covers the canvas surface; it captures touch events without obscuring the playfield or HUD.
- Desktop devices use keyboard (arrows and WASD); the swipe handler remains active so devices with both touch and keyboard work either way.

---

## 11. Usage Examples

### Design Tokens

Framework-agnostic CSS custom properties for the DOM-based shell (menus, overlays, HUD chrome). In-canvas rendering reads the same hex values from a shared constants module.

```css
:root {
  /* Backgrounds */
  --color-void: #0a0a0f;
  --color-crt-black: #000000;

  /* Neon accents */
  --color-cyan: #21e6e6;
  --color-magenta: #ff3cac;
  --color-yellow: #ffe14d;
  --color-green: #39ff6a;

  /* Sprite ramp */
  --color-red: #ff2d4b;
  --color-blue: #3c6cff;
  --color-orange: #ff8a1e;
  --color-purple: #9d4edd;
  --color-bone: #f2f2f2;
  --color-gray: #3a3a4a;

  /* Semantic */
  --color-player: var(--color-yellow);
  --color-enemy: var(--color-magenta);
  --color-danger: var(--color-red);
  --color-reward: var(--color-bone);
  --color-success: var(--color-green);

  /* Typography */
  --font-display: 'Press Start 2P', monospace;
  --font-body: 'VT323', monospace;
  --font-size-title: 32px;
  --font-size-heading: 24px;
  --font-size-hud: 16px;
  --font-size-body: 20px;

  /* Grid */
  --tile: 8px;

  /* Glow */
  --glow-sm: 0 0 4px currentColor;
  --glow-md: 0 0 8px currentColor, 0 0 16px currentColor;
  --glow-lg: 0 0 12px currentColor, 0 0 24px currentColor;
}

/* Crisp pixel scaling for canvas and bitmap images */
canvas,
img.pixel {
  image-rendering: pixelated;
}

/* Reduced motion: kill the heavy CRT/shake effects */
@media (prefers-reduced-motion: reduce) {
  .crt-curvature,
  .screen-shake,
  .scanline-shimmer {
    animation: none !important;
  }
}
```

### HUD Score Example

```html
<div class="hud" style="font-family: var(--font-display); color: var(--color-reward); text-shadow: var(--glow-md);">
  SCORE 001250
</div>
```

### Component Combinations

To be defined as feature specs are authored.
