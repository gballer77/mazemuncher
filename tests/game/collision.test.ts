import { describe, it, expect } from 'vitest';
import { detectCollision } from '../../src/game/systems/collision';
import { createFourGhosts } from '../../src/game/entities/ghost';
import { createPlayer } from '../../src/game/entities/player';
import { createClassicMaze } from '../../src/game/levels/classic';

describe('collision', () => {
  const meta = createClassicMaze().meta;

  it('returns none when ghosts are on different tiles', () => {
    const player = createPlayer({ x: 13, y: 23 }, 'left');
    const ghosts = createFourGhosts(meta);
    expect(detectCollision(player, ghosts).kind).toBe('none');
  });

  it('returns caught when a scatter/chase ghost shares the players tile', () => {
    const player = createPlayer({ x: 10, y: 10 }, 'left');
    const ghosts = createFourGhosts(meta);
    const blinky = ghosts.find((g) => g.kind === 'blinky');
    if (blinky) {
      blinky.tile = { x: 10, y: 10 };
      blinky.mode = { kind: 'chase' };
    }
    expect(detectCollision(player, ghosts).kind).toBe('caught');
  });

  it('returns eaten when colliding with a frightened ghost', () => {
    const player = createPlayer({ x: 10, y: 10 }, 'left');
    const ghosts = createFourGhosts(meta);
    const pinky = ghosts.find((g) => g.kind === 'pinky');
    if (pinky) {
      pinky.tile = { x: 10, y: 10 };
      pinky.mode = { kind: 'frightened', framesRemaining: 100, flashing: false };
    }
    expect(detectCollision(player, ghosts).kind).toBe('eaten');
  });

  it('ignores eyes-mode ghosts', () => {
    const player = createPlayer({ x: 10, y: 10 }, 'left');
    const ghosts = createFourGhosts(meta);
    const inky = ghosts.find((g) => g.kind === 'inky');
    if (inky) {
      inky.tile = { x: 10, y: 10 };
      inky.mode = { kind: 'eyes', targetTile: { x: 13, y: 14 } };
    }
    expect(detectCollision(player, ghosts).kind).toBe('none');
  });
});
