import { TILE } from '../constants';
import {
  COLOR_BLIND_GHOSTS,
  EYES_COLOR,
  FRIGHTENED_COLOR,
  FRIGHTENED_FLASH_COLOR,
  GHOST_COLORS,
  PALETTE,
} from '../tokens/palette';
import type { Player } from '../game/entities/player';
import type { Ghost } from '../game/entities/ghost';
import { MAZE_Y_OFFSET_PX } from './draw-maze';
import type { Direction, GhostKind } from '../types';

export type DrawOptions = {
  colorBlind: boolean;
  reducedMotion: boolean;
};

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: Player,
  frame: number,
): void {
  const px = player.tile.x * TILE + player.subPixel.x;
  const py = player.tile.y * TILE + player.subPixel.y + MAZE_Y_OFFSET_PX;

  const cx = px + 0.5;
  const cy = py + 0.5;
  const radius = Math.max(3, TILE / 2 - 1);

  if (!player.alive) {
    const phase = Math.min(1, player.deathAnimFrame / 60);
    const open = Math.PI * phase;
    ctx.fillStyle = PALETTE.yellow;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, Math.max(0, radius * (1 - phase * 0.6)), open, Math.PI * 2 - open);
    ctx.closePath();
    ctx.fill();
    return;
  }

  const mouth = Math.floor(frame / 4) % 2 === 0 ? 0.18 : 0.55;
  const baseAngle = directionAngleCenter(player.direction);

  ctx.fillStyle = PALETTE.yellow;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, radius, baseAngle + mouth, baseAngle + Math.PI * 2 - mouth);
  ctx.closePath();
  ctx.fill();
}

function directionAngleCenter(d: Direction): number {
  switch (d) {
    case 'right':
      return 0;
    case 'down':
      return Math.PI / 2;
    case 'left':
      return Math.PI;
    case 'up':
      return -Math.PI / 2;
    case 'none':
      return Math.PI;
  }
}

export function drawGhost(
  ctx: CanvasRenderingContext2D,
  ghost: Ghost,
  frame: number,
  opts: DrawOptions = { colorBlind: false, reducedMotion: false },
): void {
  const px = ghost.tile.x * TILE + ghost.subPixel.x;
  const py = ghost.tile.y * TILE + ghost.subPixel.y + MAZE_Y_OFFSET_PX;

  const bodyColor = ghostBodyColor(ghost, frame, opts);
  const cx = px + 0.5;
  const cy = py + 0.5;
  const radius = TILE / 2;

  if (ghost.mode.kind !== 'eyes') {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 0.5, radius - 0.5, Math.PI, 0);
    ctx.rect(cx - radius + 0.5, cy - 0.5, (radius - 0.5) * 2, radius);
    ctx.fill();

    const baseY = cy + radius - 1;
    const teethPhase = opts.reducedMotion ? 0 : Math.floor(frame / 8) % 2;
    const teethY = baseY + (teethPhase === 0 ? 0 : 1);
    ctx.beginPath();
    ctx.moveTo(cx - radius + 0.5, baseY);
    for (let i = 0; i < 3; i += 1) {
      const startX = cx - radius + 0.5 + i * ((radius * 2 - 1) / 3);
      const midX = startX + ((radius * 2 - 1) / 3) / 2;
      const endX = startX + (radius * 2 - 1) / 3;
      ctx.lineTo(midX, teethY);
      ctx.lineTo(endX, baseY);
    }
    ctx.closePath();
    ctx.fill();

    if (opts.colorBlind && ghost.mode.kind !== 'frightened') {
      drawColorBlindSymbol(ctx, ghost.kind, cx, cy);
    }
  }

  drawGhostEyes(ctx, cx, cy - 1, ghost);
}

function ghostBodyColor(ghost: Ghost, frame: number, opts: DrawOptions): string {
  if (ghost.mode.kind === 'frightened') {
    if (ghost.mode.flashing) {
      if (opts.reducedMotion) return FRIGHTENED_FLASH_COLOR;
      return Math.floor(frame / 8) % 2 === 0 ? FRIGHTENED_FLASH_COLOR : FRIGHTENED_COLOR;
    }
    return FRIGHTENED_COLOR;
  }
  if (ghost.mode.kind === 'eyes') return PALETTE.crtBlack;
  const palette = opts.colorBlind ? COLOR_BLIND_GHOSTS : GHOST_COLORS;
  return palette[ghost.kind];
}

function drawColorBlindSymbol(
  ctx: CanvasRenderingContext2D,
  kind: GhostKind,
  cx: number,
  cy: number,
): void {
  ctx.fillStyle = PALETTE.bone;
  switch (kind) {
    case 'blinky':
      ctx.fillRect(cx - 1, cy - 1, 2, 2);
      break;
    case 'pinky':
      ctx.fillRect(cx - 2, cy - 1, 4, 1);
      break;
    case 'inky':
      ctx.fillRect(cx - 2, cy - 1, 1, 1);
      ctx.fillRect(cx, cy - 1, 1, 1);
      ctx.fillRect(cx - 2, cy + 1, 1, 1);
      ctx.fillRect(cx, cy + 1, 1, 1);
      break;
    case 'clyde':
      ctx.strokeStyle = PALETTE.bone;
      ctx.strokeRect(cx - 2, cy - 2, 4, 4);
      break;
  }
}

function drawGhostEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ghost: Ghost,
): void {
  ctx.fillStyle = EYES_COLOR;
  ctx.fillRect(cx - 3, cy - 1, 2, 2);
  ctx.fillRect(cx + 1, cy - 1, 2, 2);

  const v = pupilVector(ghost.direction);
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(cx - 3 + v.x, cy - 1 + v.y, 1, 1);
  ctx.fillRect(cx + 1 + v.x, cy - 1 + v.y, 1, 1);
}

function pupilVector(d: Direction): { x: number; y: number } {
  switch (d) {
    case 'left':
      return { x: 0, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
    case 'up':
      return { x: 0, y: 0 };
    case 'down':
      return { x: 0, y: 1 };
    case 'none':
      return { x: 0, y: 0 };
  }
}

export function drawPowerPelletRing(
  ctx: CanvasRenderingContext2D,
  player: Player,
  framesRemaining: number,
  totalFrames: number,
  flashing: boolean,
  frame: number,
  reducedMotion: boolean = false,
): void {
  if (totalFrames <= 0) return;
  const px = player.tile.x * TILE + player.subPixel.x;
  const py = player.tile.y * TILE + player.subPixel.y + MAZE_Y_OFFSET_PX;
  const cx = px + 0.5;
  const cy = py + 0.5;
  const radius = TILE / 2 + 2;
  const ratio = Math.max(0, Math.min(1, framesRemaining / totalFrames));
  if (flashing) {
    ctx.strokeStyle = reducedMotion
      ? PALETTE.bone
      : Math.floor(frame / 6) % 2 === 0
        ? PALETTE.bone
        : PALETTE.cyan;
  } else {
    ctx.strokeStyle = PALETTE.cyan;
  }
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
  ctx.stroke();
}
