import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../constants';
import { GHOST_COLORS, PALETTE } from '../tokens/palette';

type CutsceneId = 'after-2' | 'after-5' | 'after-9';

export function drawCutscene(
  ctx: CanvasRenderingContext2D,
  id: CutsceneId,
  sceneFrame: number,
  totalFrames: number,
): void {
  ctx.fillStyle = PALETTE.crtBlack;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`INTERMISSION ${idLabel(id)}`, LOGICAL_WIDTH / 2, 24);

  switch (id) {
    case 'after-2':
      drawAfterTwo(ctx, sceneFrame, totalFrames);
      return;
    case 'after-5':
      drawAfterFive(ctx, sceneFrame, totalFrames);
      return;
    case 'after-9':
      drawAfterNine(ctx, sceneFrame, totalFrames);
      return;
  }
}

function idLabel(id: CutsceneId): string {
  return id === 'after-2' ? '1' : id === 'after-5' ? '2' : '3';
}

function pacShape(ctx: CanvasRenderingContext2D, cx: number, cy: number, mouth: number): void {
  ctx.fillStyle = PALETTE.yellow;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, 8, mouth, Math.PI * 2 - mouth);
  ctx.closePath();
  ctx.fill();
}

function ghostShape(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, scale = 1): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, 8 * scale, Math.PI, 0);
  ctx.rect(cx - 8 * scale, cy, 16 * scale, 8 * scale);
  ctx.fill();
  ctx.fillStyle = PALETTE.bone;
  ctx.fillRect(cx - 4 * scale, cy - 2 * scale, 2 * scale, 2 * scale);
  ctx.fillRect(cx + 2 * scale, cy - 2 * scale, 2 * scale, 2 * scale);
}

function drawAfterTwo(ctx: CanvasRenderingContext2D, frame: number, total: number): void {
  const half = total / 2;
  const y = LOGICAL_HEIGHT / 2;
  if (frame < half) {
    // Pac-Man flees left to right with Blinky chasing
    const p = frame / half;
    const px = -16 + p * (LOGICAL_WIDTH + 32);
    pacShape(ctx, px, y, 0.4);
    ghostShape(ctx, px - 24, y - 4, GHOST_COLORS.blinky, 1.5);
  } else {
    // Power-up: Pac-Man chases frightened Blinky leftward
    const p = (frame - half) / half;
    const px = LOGICAL_WIDTH + 16 - p * (LOGICAL_WIDTH + 32);
    pacShape(ctx, px, y, 0.4);
    ghostShape(ctx, px - 28, y - 4, PALETTE.blue, 0.8);
  }
}

function drawAfterFive(ctx: CanvasRenderingContext2D, frame: number, total: number): void {
  const p = Math.min(1, frame / total);
  const px = -16 + p * (LOGICAL_WIDTH + 32);
  const y = LOGICAL_HEIGHT / 2;
  pacShape(ctx, px, y, 0.3);
  // Blinky with a torn shirt: stretched and uneven skirt
  ctx.fillStyle = GHOST_COLORS.blinky;
  ctx.beginPath();
  ctx.arc(px - 30, y - 1, 9, Math.PI, 0);
  ctx.rect(px - 39, y - 1, 18, 9);
  ctx.fill();
  ctx.fillStyle = PALETTE.crtBlack;
  ctx.fillRect(px - 36, y + 6, 4, 4);
  ctx.fillRect(px - 28, y + 6, 4, 4);
}

function drawAfterNine(ctx: CanvasRenderingContext2D, frame: number, total: number): void {
  const p = Math.min(1, frame / total);
  const y = LOGICAL_HEIGHT / 2;
  const px = -16 + p * (LOGICAL_WIDTH + 32);
  pacShape(ctx, px, y, 0.3);
  // Floating Blinky eyes drifting after Pac-Man
  const bx = px - 30;
  const by = y - 2 + Math.sin(frame / 6) * 2;
  ctx.fillStyle = PALETTE.bone;
  ctx.fillRect(bx - 3, by, 2, 2);
  ctx.fillRect(bx + 2, by, 2, 2);
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(bx - 2, by, 1, 1);
  ctx.fillRect(bx + 3, by, 1, 1);
}
