import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../constants';

export type Renderer = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scale: number;
  onResize: (cb: (scale: number) => void) => () => void;
};

export function computeIntegerScale(
  viewportWidth: number,
  viewportHeight: number,
  logicalWidth: number = LOGICAL_WIDTH,
  logicalHeight: number = LOGICAL_HEIGHT,
  margin: number = 16,
): number {
  const availableW = Math.max(1, viewportWidth - margin * 2);
  const availableH = Math.max(1, viewportHeight - margin * 2);
  const scale = Math.floor(Math.min(availableW / logicalWidth, availableH / logicalHeight));
  return Math.max(1, scale);
}

export function setupRenderer(canvas: HTMLCanvasElement, container: HTMLElement): Renderer {
  canvas.width = LOGICAL_WIDTH;
  canvas.height = LOGICAL_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('renderer: 2D context unavailable');
  ctx.imageSmoothingEnabled = false;

  const subscribers = new Set<(scale: number) => void>();
  let scale = 1;

  const applyScale = (): void => {
    scale = computeIntegerScale(window.innerWidth, window.innerHeight);
    canvas.style.width = `${LOGICAL_WIDTH * scale}px`;
    canvas.style.height = `${LOGICAL_HEIGHT * scale}px`;
    container.style.width = `${LOGICAL_WIDTH * scale}px`;
    container.style.height = `${LOGICAL_HEIGHT * scale}px`;
    ctx.imageSmoothingEnabled = false;
    for (const cb of subscribers) cb(scale);
  };

  applyScale();
  window.addEventListener('resize', applyScale);
  window.addEventListener('orientationchange', applyScale);

  return {
    canvas,
    ctx,
    get scale(): number {
      return scale;
    },
    onResize: (cb): (() => void) => {
      subscribers.add(cb);
      return () => subscribers.delete(cb);
    },
  };
}

export function clearCanvas(ctx: CanvasRenderingContext2D, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
}
