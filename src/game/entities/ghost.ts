import type { Direction, GhostKind, GhostMode, Vec2 } from '../../types';
import type { MazeMeta } from '../maze';

export type Ghost = {
  kind: GhostKind;
  tile: Vec2;
  subPixel: Vec2;
  direction: Direction;
  mode: GhostMode;
  target: Vec2;
  reverseScheduled: boolean;
  stepAccumulator: number;
};

const INITIAL_GHOST_DIR: Record<GhostKind, Direction> = {
  blinky: 'left',
  pinky: 'down',
  inky: 'up',
  clyde: 'up',
};

function ghostStartMode(kind: GhostKind): GhostMode {
  return kind === 'blinky' ? { kind: 'scatter' } : { kind: 'inPen', framesUntilLeave: 0 };
}

export function createGhost(kind: GhostKind, meta: MazeMeta): Ghost {
  const tile = meta.ghostHomeTiles[kind];
  return {
    kind,
    tile: { ...tile },
    subPixel: { x: 4, y: 4 },
    direction: INITIAL_GHOST_DIR[kind],
    mode: ghostStartMode(kind),
    target: { ...meta.scatterCorners[kind] },
    reverseScheduled: false,
    stepAccumulator: 0,
  };
}

export function createFourGhosts(meta: MazeMeta): Ghost[] {
  return [
    createGhost('blinky', meta),
    createGhost('pinky', meta),
    createGhost('inky', meta),
    createGhost('clyde', meta),
  ];
}

export function resetGhost(ghost: Ghost, meta: MazeMeta): void {
  const tile = meta.ghostHomeTiles[ghost.kind];
  ghost.tile = { ...tile };
  ghost.subPixel = { x: 4, y: 4 };
  ghost.direction = INITIAL_GHOST_DIR[ghost.kind];
  ghost.mode = ghostStartMode(ghost.kind);
  ghost.target = { ...meta.scatterCorners[ghost.kind] };
  ghost.reverseScheduled = false;
  ghost.stepAccumulator = 0;
}

export function ghostIsActiveInMaze(ghost: Ghost): boolean {
  return (
    ghost.mode.kind === 'scatter' ||
    ghost.mode.kind === 'chase' ||
    ghost.mode.kind === 'frightened' ||
    ghost.mode.kind === 'eyes' ||
    ghost.mode.kind === 'leavingPen' ||
    ghost.mode.kind === 'returningToPen'
  );
}

export function ghostIsHomebound(ghost: Ghost): boolean {
  return ghost.mode.kind === 'inPen' || ghost.mode.kind === 'leavingPen';
}
