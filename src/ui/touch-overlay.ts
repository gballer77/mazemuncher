import type { Direction } from '../types';

export type TouchOverlay = {
  dispose: () => void;
};

const MIN_SWIPE_PX = 18;
const MAX_GESTURE_MS = 600;

export function createTouchOverlay(
  target: HTMLElement,
  onSwipe: (direction: Direction) => void,
): TouchOverlay {
  let startX = 0;
  let startY = 0;
  let startT = 0;
  let active = false;

  const onStart = (e: TouchEvent): void => {
    const t = e.touches[0];
    if (!t) return;
    startX = t.clientX;
    startY = t.clientY;
    startT = Date.now();
    active = true;
  };

  const onMove = (e: TouchEvent): void => {
    if (!active) return;
    e.preventDefault();
  };

  const onEnd = (e: TouchEvent): void => {
    if (!active) return;
    active = false;
    const elapsed = Date.now() - startT;
    if (elapsed > MAX_GESTURE_MS) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    if (Math.max(adx, ady) < MIN_SWIPE_PX) return;
    if (adx >= ady) {
      onSwipe(dx > 0 ? 'right' : 'left');
    } else {
      onSwipe(dy > 0 ? 'down' : 'up');
    }
  };

  target.addEventListener('touchstart', onStart, { passive: true });
  target.addEventListener('touchmove', onMove, { passive: false });
  target.addEventListener('touchend', onEnd, { passive: true });
  target.addEventListener('touchcancel', onEnd, { passive: true });

  return {
    dispose: (): void => {
      target.removeEventListener('touchstart', onStart);
      target.removeEventListener('touchmove', onMove);
      target.removeEventListener('touchend', onEnd);
      target.removeEventListener('touchcancel', onEnd);
    },
  };
}
