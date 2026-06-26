import { FIXED_FPS, LOGICAL_HEIGHT, LOGICAL_WIDTH, TILE } from '../constants';
import { PALETTE } from '../tokens/palette';
import type { Hud, SpeedrunState } from '../game/state';
import { drawFruitIcon } from './draw-fruit';

const HUD_FONT = '8px "Press Start 2P", monospace';

function pad(n: number, width: number): string {
  const s = String(Math.max(0, Math.floor(n)));
  return s.length >= width ? s : '0'.repeat(width - s.length) + s;
}

export function formatSpeedrunTime(framesElapsed: number): string {
  const totalCs = Math.floor((framesElapsed / FIXED_FPS) * 100);
  const minutes = Math.floor(totalCs / 6000);
  const seconds = Math.floor((totalCs % 6000) / 100);
  const cs = totalCs % 100;
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
}

export function drawSpeedrunTimer(
  ctx: CanvasRenderingContext2D,
  speedrun: SpeedrunState,
): void {
  if (!speedrun.enabled) return;
  ctx.font = HUD_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const color =
    speedrun.status === 'done'
      ? PALETTE.green
      : speedrun.status === 'dnf'
        ? PALETTE.red
        : PALETTE.cyan;
  ctx.fillStyle = color;
  const label =
    speedrun.status === 'done'
      ? `DONE ${formatSpeedrunTime(speedrun.framesElapsed)}`
      : speedrun.status === 'dnf'
        ? 'DNF'
        : formatSpeedrunTime(speedrun.framesElapsed);
  ctx.fillText(label, LOGICAL_WIDTH / 2, TILE * 2 + 2);
}

export function drawHud(ctx: CanvasRenderingContext2D, hud: Hud): void {
  ctx.font = HUD_FONT;
  ctx.textBaseline = 'top';

  ctx.fillStyle = PALETTE.bone;
  ctx.textAlign = 'left';
  ctx.fillText('1UP', TILE * 3, 0);
  ctx.fillText(pad(hud.score, 6), TILE * 3, TILE);

  ctx.textAlign = 'center';
  ctx.fillText('HIGH SCORE', LOGICAL_WIDTH / 2, 0);
  ctx.fillText(pad(hud.highScore, 6), LOGICAL_WIDTH / 2, TILE);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.gray;
  ctx.fillText(`L ${hud.level}`, LOGICAL_WIDTH - TILE * 3, 0);

  drawLives(ctx, hud.lives);
  drawEarnedFruits(ctx, hud);
}

function drawLives(ctx: CanvasRenderingContext2D, lives: number): void {
  const baseY = LOGICAL_HEIGHT - TILE * 2 + 2;
  const startX = TILE * 1;
  ctx.fillStyle = PALETTE.yellow;
  for (let i = 0; i < lives - 1; i += 1) {
    const cx = startX + i * (TILE + 2) + TILE / 2;
    const cy = baseY + TILE / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 3, Math.PI * 0.25, Math.PI * 1.75);
    ctx.closePath();
    ctx.fill();
  }
}

function drawEarnedFruits(ctx: CanvasRenderingContext2D, hud: Hud): void {
  const baseY = LOGICAL_HEIGHT - TILE * 2 + 2;
  const startX = LOGICAL_WIDTH - TILE * 2;
  const fruits = hud.earnedFruits.slice(0, 7);
  for (let i = 0; i < fruits.length; i += 1) {
    const kind = fruits[i];
    if (!kind) continue;
    const cx = startX - i * (TILE + 2);
    const cy = baseY + TILE / 2;
    drawFruitIcon(ctx, kind, cx, cy);
  }
}
