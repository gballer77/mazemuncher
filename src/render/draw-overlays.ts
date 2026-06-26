import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../constants';
import { GHOST_COLORS, PALETTE } from '../tokens/palette';
import type { Screen } from '../types';
import { GHOST_INTRO_NAMES, GHOST_INTRO_ORDER } from '../game/attract';

const TITLE_FONT = '16px "Press Start 2P", monospace';
const SMALL_FONT = '8px "Press Start 2P", monospace';

function centeredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  color: string,
  font = TITLE_FONT,
  glow = true,
): void {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (glow) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.fillText(text, LOGICAL_WIDTH / 2 + 1, y + 1);
    ctx.fillText(text, LOGICAL_WIDTH / 2 - 1, y - 1);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = color;
  ctx.fillText(text, LOGICAL_WIDTH / 2, y);
}

export function drawScreenOverlay(
  ctx: CanvasRenderingContext2D,
  screen: Screen,
  frame: number,
): void {
  switch (screen.kind) {
    case 'ready':
      centeredText(ctx, 'READY', LOGICAL_HEIGHT / 2 + 8, PALETTE.yellow);
      return;
    case 'paused':
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      centeredText(ctx, 'PAUSED', LOGICAL_HEIGHT / 2, PALETTE.cyan);
      return;
    case 'gameOver': {
      centeredText(ctx, 'GAME OVER', LOGICAL_HEIGHT / 2 - 8, PALETTE.red);
      if (Math.floor(frame / 30) % 2 === 0) {
        centeredText(
          ctx,
          'PRESS ENTER',
          LOGICAL_HEIGHT / 2 + 12,
          PALETTE.bone,
          SMALL_FONT,
          false,
        );
      }
      return;
    }
    case 'attract':
      drawAttract(ctx, screen, frame);
      return;
    case 'cutscene':
    case 'settingsOpen':
    case 'playing':
      return;
  }
}

function drawAttract(
  ctx: CanvasRenderingContext2D,
  screen: Extract<Screen, { kind: 'attract' }>,
  frame: number,
): void {
  ctx.fillStyle = 'rgba(10, 10, 15, 0.85)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  centeredText(ctx, 'MAZE MUNCHER', 40, PALETTE.yellow);

  if (screen.phase === 'intro') {
    const kind = GHOST_INTRO_ORDER[Math.min(screen.introIndex, GHOST_INTRO_ORDER.length - 1)];
    if (!kind) return;
    const info = GHOST_INTRO_NAMES[kind];
    const color = GHOST_COLORS[kind];

    // Walk ghost across the screen
    const progress = Math.min(1, screen.phaseFrames / 90);
    const cx = -16 + progress * (LOGICAL_WIDTH + 32);
    const cy = 120;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy - 0.5, 6, Math.PI, 0);
    ctx.rect(cx - 6, cy - 0.5, 12, 6);
    ctx.fill();

    centeredText(ctx, info.name, 160, color, SMALL_FONT, false);
    centeredText(ctx, info.nickname, 176, PALETTE.bone, SMALL_FONT, false);
    return;
  }

  // demo overlay: faint "DEMO" label so users know it's not interactive
  if (Math.floor(frame / 30) % 2 === 0) {
    centeredText(ctx, 'DEMO', 60, PALETTE.cyan, SMALL_FONT, false);
  }
  centeredText(ctx, 'PRESS START', LOGICAL_HEIGHT - 24, PALETTE.bone, SMALL_FONT, false);
}
