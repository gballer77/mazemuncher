import { describe, it, expect } from 'vitest';
import { FIXED_FPS } from '../../src/constants';
import type { InputState } from '../../src/types';
import { createInitialState } from '../../src/game/state';
import { tick } from '../../src/game/world';

const emptyInput = (): InputState => ({ direction: 'none', actions: new Set() });
const inputWith = (overrides: Partial<InputState>): InputState => ({
  direction: 'none',
  actions: new Set(),
  ...overrides,
});

describe('tick', () => {
  it('counts down the READY screen and transitions to playing', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'ready', framesRemaining: 2 * FIXED_FPS };

    let safety = 200;
    while (state.screen.kind === 'ready' && safety > 0) {
      tick(state, emptyInput());
      safety -= 1;
    }
    expect(state.screen.kind).toBe('playing');
  });

  it('moves the player when the screen is playing', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'playing' };
    const startTile = { ...state.world.player.tile };

    // Run enough frames for the player to traverse at least a couple of tiles.
    for (let i = 0; i < 40; i += 1) {
      tick(state, emptyInput());
    }
    expect(state.world.player.tile.x).not.toEqual(startTile.x);
  });

  it('eats pellets the player walks onto and increments the score', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'playing' };
    const startingPellets = state.world.pelletsRemaining;
    const startingScore = state.hud.score;

    for (let i = 0; i < 200; i += 1) {
      tick(state, emptyInput());
    }

    expect(state.world.pelletsRemaining).toBeLessThan(startingPellets);
    expect(state.hud.score).toBeGreaterThan(startingScore);
  });

  it('updates highScore in lockstep with score', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'playing' };
    for (let i = 0; i < 200; i += 1) tick(state, emptyInput());
    expect(state.hud.highScore).toBe(state.hud.score);
  });

  it('queues a direction from input and applies an immediate reversal', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'playing' };
    // Player starts facing 'left'. 'right' is the reverse so it applies immediately.
    tick(state, inputWith({ direction: 'right' }));
    expect(state.world.player.direction).toBe('right');
  });

  it('queues a non-reversal direction until the next tile center', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'playing' };
    // Player starts facing 'left'. 'up' is perpendicular and blocked by a wall above.
    tick(state, inputWith({ direction: 'up' }));
    expect(state.world.player.queuedDirection).toBe('up');
  });

  it('pauses on the pause action and resumes on another pause press', () => {
    const state = createInitialState({ seed: 1 });
    state.screen = { kind: 'playing' };
    tick(state, inputWith({ actions: new Set(['pause']) }));
    expect(state.screen.kind).toBe('paused');
    tick(state, inputWith({ actions: new Set(['pause']) }));
    expect(state.screen.kind).toBe('playing');
  });
});
