import { describe, it, expect } from 'vitest';
import {
  createPenExitState,
  firstGhostInPenInOrder,
  onPelletEaten,
  tickForceExitTimer,
} from '../../src/game/systems/pen-exit';
import { createClassicMaze } from '../../src/game/levels/classic';
import { createFourGhosts } from '../../src/game/entities/ghost';

describe('pen exit', () => {
  it('release order is pinky, then inky, then clyde', () => {
    const ghosts = createFourGhosts(createClassicMaze().meta);
    expect(firstGhostInPenInOrder(ghosts)).toBe('pinky');
    const pinky = ghosts.find((g) => g.kind === 'pinky');
    if (pinky) pinky.mode = { kind: 'scatter' };
    expect(firstGhostInPenInOrder(ghosts)).toBe('inky');
    const inky = ghosts.find((g) => g.kind === 'inky');
    if (inky) inky.mode = { kind: 'scatter' };
    expect(firstGhostInPenInOrder(ghosts)).toBe('clyde');
  });

  it('releases pinky immediately on the first pellet (threshold 0)', () => {
    const state = createPenExitState(1);
    const ghosts = createFourGhosts(createClassicMaze().meta);
    const { releaseGhost } = onPelletEaten(state, ghosts);
    expect(releaseGhost).toBe('pinky');
  });

  it('releases inky on the 30th pellet at level 1 once pinky has left', () => {
    const state = createPenExitState(1);
    const ghosts = createFourGhosts(createClassicMaze().meta);
    onPelletEaten(state, ghosts);
    const pinky = ghosts.find((g) => g.kind === 'pinky');
    if (pinky) pinky.mode = { kind: 'scatter' };

    let releaseKind = null;
    for (let i = 0; i < 30; i += 1) {
      const r = onPelletEaten(state, ghosts);
      if (r.releaseGhost) releaseKind = r.releaseGhost;
    }
    expect(releaseKind).toBe('inky');
  });

  it('force-exit timer trips after the configured frames with no pellet eaten', () => {
    const state = createPenExitState(1);
    const ghosts = createFourGhosts(createClassicMaze().meta);
    let tripped = false;
    for (let i = 0; i < state.dots.forceExitFrames + 1; i += 1) {
      if (tickForceExitTimer(state, ghosts)) tripped = true;
    }
    expect(tripped).toBe(true);
  });

  it('does not trip the force-exit timer when no ghost is in the pen', () => {
    const state = createPenExitState(1);
    const ghosts = createFourGhosts(createClassicMaze().meta);
    for (const g of ghosts) g.mode = { kind: 'scatter' };
    let tripped = false;
    for (let i = 0; i < state.dots.forceExitFrames * 2; i += 1) {
      if (tickForceExitTimer(state, ghosts)) tripped = true;
    }
    expect(tripped).toBe(false);
  });
});
