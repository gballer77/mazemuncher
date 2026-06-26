import { describe, it, expect } from 'vitest';
import { resetTimer, startTimer, tickTimer } from '../../src/engine/timer';

describe('timer', () => {
  it('starts with the configured frame count', () => {
    const t = startTimer(10);
    expect(t.framesRemaining).toBe(10);
    expect(t.done).toBe(false);
  });

  it('reports done immediately for a zero-frame timer', () => {
    const t = startTimer(0);
    expect(t.done).toBe(true);
  });

  it('decrements one frame per tick', () => {
    let t = startTimer(3);
    t = tickTimer(t);
    expect(t.framesRemaining).toBe(2);
    t = tickTimer(t);
    expect(t.framesRemaining).toBe(1);
    t = tickTimer(t);
    expect(t.done).toBe(true);
  });

  it('stays done after expiration', () => {
    let t = startTimer(1);
    t = tickTimer(t);
    expect(t.done).toBe(true);
    t = tickTimer(t);
    expect(t.done).toBe(true);
  });

  it('reset restores the timer to the new frame count', () => {
    let t = startTimer(2);
    t = tickTimer(t);
    t = resetTimer(t, 5);
    expect(t.framesRemaining).toBe(5);
    expect(t.done).toBe(false);
  });
});
