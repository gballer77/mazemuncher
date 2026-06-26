import { describe, it, expect } from 'vitest';
import { chooseAutoplayDirection } from '../../src/game/attract';
import { createInitialState } from '../../src/game/state';

describe('attract autoplay AI', () => {
  it('returns a walkable direction toward the nearest pellet', () => {
    const state = createInitialState({ seed: 1 });
    const d = chooseAutoplayDirection(state.world);
    expect(d).not.toBe('none');
  });

  it('does not reverse direction when forward moves exist', () => {
    const state = createInitialState({ seed: 1 });
    state.world.player.tile = { x: 13, y: 23 };
    state.world.player.subPixel = { x: 4, y: 4 };
    state.world.player.direction = 'left';
    const d = chooseAutoplayDirection(state.world);
    expect(d).not.toBe('right');
  });
});
