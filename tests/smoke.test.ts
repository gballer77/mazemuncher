import { describe, it, expect } from 'vitest';
import {
  TILE,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
  COLS,
  ROWS,
  FIXED_FPS,
  FIXED_DT_MS,
} from '../src/constants';
import { PALETTE, SEMANTIC, GHOST_COLORS } from '../src/tokens/palette';

describe('scaffold sanity', () => {
  it('logical resolution matches the architecture spec (224x288 portrait, 8px tiles)', () => {
    expect(TILE).toBe(8);
    expect(LOGICAL_WIDTH).toBe(224);
    expect(LOGICAL_HEIGHT).toBe(288);
    expect(COLS).toBe(28);
    expect(ROWS).toBe(36);
  });

  it('fixed timestep is 60 Hz', () => {
    expect(FIXED_FPS).toBe(60);
    expect(FIXED_DT_MS).toBeCloseTo(1000 / 60);
  });

  it('palette token hexes are syntactically valid', () => {
    for (const [name, hex] of Object.entries(PALETTE)) {
      expect(hex, `${name} should be a 6-digit hex`).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('semantic colors and ghost colors resolve to palette entries', () => {
    const all = Object.values(PALETTE) as string[];
    expect(all).toContain(SEMANTIC.player);
    expect(all).toContain(SEMANTIC.enemy);
    expect(all).toContain(GHOST_COLORS.blinky);
    expect(all).toContain(GHOST_COLORS.clyde);
  });
});
