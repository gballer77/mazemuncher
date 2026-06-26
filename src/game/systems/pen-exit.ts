import type { GhostKind } from '../../types';
import { getPenDots, type PenDots } from '../tables/pen-dots';
import type { Ghost } from '../entities/ghost';

export type PenExitState = {
  level: number;
  dots: PenDots;
  personalCounters: Record<GhostKind, number>;
  activeGhost: GhostKind | null;
  forceExitFramesRemaining: number;
  globalCounterActive: boolean;
  globalCounter: number;
};

const RELEASE_ORDER: readonly GhostKind[] = ['pinky', 'inky', 'clyde'];

export function createPenExitState(level: number): PenExitState {
  return {
    level,
    dots: getPenDots(level),
    personalCounters: { blinky: 0, pinky: 0, inky: 0, clyde: 0 },
    activeGhost: 'pinky',
    forceExitFramesRemaining: getPenDots(level).forceExitFrames,
    globalCounterActive: false,
    globalCounter: 0,
  };
}

export function activateGlobalCounter(state: PenExitState): void {
  state.globalCounterActive = true;
  state.globalCounter = 0;
  state.activeGhost = nextInPenGhost(state) ?? null;
}

function thresholdForGhost(state: PenExitState, kind: GhostKind): number {
  if (state.globalCounterActive) {
    switch (kind) {
      case 'pinky':
        return state.dots.globalPinky;
      case 'inky':
        return state.dots.globalInky;
      case 'clyde':
        return state.dots.globalClyde;
      case 'blinky':
        return 0;
    }
  }
  switch (kind) {
    case 'pinky':
      return state.dots.pinky;
    case 'inky':
      return state.dots.inky;
    case 'clyde':
      return state.dots.clyde;
    case 'blinky':
      return 0;
  }
}

function nextInPenGhost(state: PenExitState): GhostKind | null {
  void state;
  // Strict order: pinky → inky → clyde
  return RELEASE_ORDER[0] ?? null;
}

export type PenExitResult = {
  releaseGhost: GhostKind | null;
};

/**
 * Increment counters for a pellet eaten. Returns the GhostKind to release if a
 * threshold was crossed this pellet.
 */
export function onPelletEaten(
  state: PenExitState,
  ghosts: readonly Ghost[],
): PenExitResult {
  state.forceExitFramesRemaining = state.dots.forceExitFrames;

  if (state.globalCounterActive) {
    state.globalCounter += 1;
    const waitingNext = firstGhostInPenInOrder(ghosts);
    if (!waitingNext) return { releaseGhost: null };
    const threshold = thresholdForGhost(state, waitingNext);
    if (state.globalCounter >= threshold) {
      return { releaseGhost: waitingNext };
    }
    return { releaseGhost: null };
  }

  const active = firstGhostInPenInOrder(ghosts);
  if (!active) return { releaseGhost: null };
  state.activeGhost = active;
  state.personalCounters[active] += 1;
  const threshold = thresholdForGhost(state, active);
  if (state.personalCounters[active] >= threshold) {
    return { releaseGhost: active };
  }
  return { releaseGhost: null };
}

export function firstGhostInPenInOrder(ghosts: readonly Ghost[]): GhostKind | null {
  for (const kind of RELEASE_ORDER) {
    const ghost = ghosts.find((g) => g.kind === kind);
    if (ghost && ghost.mode.kind === 'inPen') return kind;
  }
  return null;
}

/**
 * Tick the no-pellet-eaten timer. Returns true if a force-exit should fire.
 */
export function tickForceExitTimer(state: PenExitState, ghosts: readonly Ghost[]): boolean {
  const anyInPen = firstGhostInPenInOrder(ghosts);
  if (!anyInPen) {
    state.forceExitFramesRemaining = state.dots.forceExitFrames;
    return false;
  }
  state.forceExitFramesRemaining -= 1;
  if (state.forceExitFramesRemaining <= 0) {
    state.forceExitFramesRemaining = state.dots.forceExitFrames;
    return true;
  }
  return false;
}
