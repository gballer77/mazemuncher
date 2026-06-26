import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { createKeyboardInput, KEY_MAP } from '../../src/engine/input';

describe('keyboard input', () => {
  let target: EventTarget;
  let input: ReturnType<typeof createKeyboardInput>;

  beforeEach(() => {
    target = new EventTarget();
    input = createKeyboardInput(target);
  });

  afterEach(() => {
    input.dispose();
  });

  const press = (code: string): void => {
    const ev = new KeyboardEvent('keydown', { code });
    target.dispatchEvent(ev);
  };

  it('maps arrow keys to directions', () => {
    press('ArrowUp');
    expect(input.state.direction).toBe('up');
    press('ArrowLeft');
    expect(input.state.direction).toBe('left');
    press('ArrowDown');
    expect(input.state.direction).toBe('down');
    press('ArrowRight');
    expect(input.state.direction).toBe('right');
  });

  it('maps WASD to directions', () => {
    press('KeyW');
    expect(input.state.direction).toBe('up');
    press('KeyA');
    expect(input.state.direction).toBe('left');
    press('KeyS');
    expect(input.state.direction).toBe('down');
    press('KeyD');
    expect(input.state.direction).toBe('right');
  });

  it('press queues an action for the current frame', () => {
    press('Escape');
    expect(input.state.actions.has('pause')).toBe(true);
  });

  it('endFrame clears all pending actions', () => {
    press('Enter');
    expect(input.state.actions.has('confirm')).toBe(true);
    input.endFrame();
    expect(input.state.actions.size).toBe(0);
  });

  it('exposes a stable KEY_MAP for ghost/debug introspection', () => {
    expect(KEY_MAP.directions['ArrowUp']).toBe('up');
    expect(KEY_MAP.startKeys.has('Enter')).toBe(true);
  });

  it('any movement key also presses the start action', () => {
    press('ArrowUp');
    expect(input.state.actions.has('start')).toBe(true);
  });

  it('ignores autorepeat events', () => {
    target.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', repeat: true }));
    expect(input.state.direction).toBe('none');
  });
});
