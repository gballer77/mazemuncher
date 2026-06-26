import { getModeCycle, type ModePhase } from '../tables/modes';

export type ModeCycleState = {
  level: number;
  phaseIndex: number;
  phaseFramesRemaining: number;
  currentMode: 'scatter' | 'chase';
  reverseRequested: boolean;
};

export function createModeCycleState(level: number): ModeCycleState {
  const phases = getModeCycle(level);
  const first = phases[0];
  if (!first) throw new Error('mode-cycle: empty phase list for level');
  return {
    level,
    phaseIndex: 0,
    phaseFramesRemaining: first.durationFrames,
    currentMode: first.mode,
    reverseRequested: false,
  };
}

export function tickModeCycle(state: ModeCycleState, suspended: boolean): void {
  state.reverseRequested = false;
  if (suspended) return;
  if (!Number.isFinite(state.phaseFramesRemaining)) return;

  state.phaseFramesRemaining -= 1;
  if (state.phaseFramesRemaining > 0) return;

  const phases = getModeCycle(state.level);
  const nextIndex = state.phaseIndex + 1;
  const nextPhase: ModePhase | undefined = phases[nextIndex];
  if (!nextPhase) {
    state.phaseFramesRemaining = Number.POSITIVE_INFINITY;
    return;
  }
  state.phaseIndex = nextIndex;
  state.currentMode = nextPhase.mode;
  state.phaseFramesRemaining = nextPhase.durationFrames;
  state.reverseRequested = true;
}
