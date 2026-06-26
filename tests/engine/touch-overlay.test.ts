import { describe, it, expect, vi } from 'vitest';
import { createTouchOverlay } from '../../src/ui/touch-overlay';

function makeEl(): HTMLElement {
  return document.createElement('div');
}

function dispatchTouch(el: HTMLElement, type: string, touches: Array<{ clientX: number; clientY: number }>): void {
  const ev = new Event(type, { bubbles: true, cancelable: true });
  const touchList = touches.map((t) => ({ clientX: t.clientX, clientY: t.clientY }));
  Object.defineProperty(ev, 'touches', { value: touchList });
  Object.defineProperty(ev, 'changedTouches', { value: touchList });
  el.dispatchEvent(ev);
}

describe('touch overlay swipe', () => {
  it('detects horizontal right swipe', () => {
    const el = makeEl();
    const onSwipe = vi.fn();
    createTouchOverlay(el, onSwipe);
    dispatchTouch(el, 'touchstart', [{ clientX: 100, clientY: 100 }]);
    dispatchTouch(el, 'touchend', [{ clientX: 150, clientY: 105 }]);
    expect(onSwipe).toHaveBeenCalledWith('right');
  });

  it('detects vertical down swipe', () => {
    const el = makeEl();
    const onSwipe = vi.fn();
    createTouchOverlay(el, onSwipe);
    dispatchTouch(el, 'touchstart', [{ clientX: 100, clientY: 100 }]);
    dispatchTouch(el, 'touchend', [{ clientX: 102, clientY: 200 }]);
    expect(onSwipe).toHaveBeenCalledWith('down');
  });

  it('ignores movement below the swipe threshold', () => {
    const el = makeEl();
    const onSwipe = vi.fn();
    createTouchOverlay(el, onSwipe);
    dispatchTouch(el, 'touchstart', [{ clientX: 100, clientY: 100 }]);
    dispatchTouch(el, 'touchend', [{ clientX: 110, clientY: 105 }]);
    expect(onSwipe).not.toHaveBeenCalled();
  });
});
