import { FIXED_FPS } from '../../constants';

export type ModePhase = { mode: 'scatter' | 'chase'; durationFrames: number };

/**
 * Per-level scatter/chase phase schedule. Frightened mode pauses (but does not
 * consume) the current phase.
 */
export function getModeCycle(level: number): ModePhase[] {
  if (level <= 1) {
    return [
      { mode: 'scatter', durationFrames: 7 * FIXED_FPS },
      { mode: 'chase', durationFrames: 20 * FIXED_FPS },
      { mode: 'scatter', durationFrames: 7 * FIXED_FPS },
      { mode: 'chase', durationFrames: 20 * FIXED_FPS },
      { mode: 'scatter', durationFrames: 5 * FIXED_FPS },
      { mode: 'chase', durationFrames: 20 * FIXED_FPS },
      { mode: 'scatter', durationFrames: 5 * FIXED_FPS },
      { mode: 'chase', durationFrames: Number.POSITIVE_INFINITY },
    ];
  }
  if (level >= 2 && level <= 4) {
    return [
      { mode: 'scatter', durationFrames: 7 * FIXED_FPS },
      { mode: 'chase', durationFrames: 20 * FIXED_FPS },
      { mode: 'scatter', durationFrames: 7 * FIXED_FPS },
      { mode: 'chase', durationFrames: 20 * FIXED_FPS },
      { mode: 'scatter', durationFrames: 5 * FIXED_FPS },
      { mode: 'chase', durationFrames: Number.POSITIVE_INFINITY },
    ];
  }
  return [
    { mode: 'scatter', durationFrames: 5 * FIXED_FPS },
    { mode: 'chase', durationFrames: 20 * FIXED_FPS },
    { mode: 'scatter', durationFrames: 5 * FIXED_FPS },
    { mode: 'chase', durationFrames: 20 * FIXED_FPS },
    { mode: 'scatter', durationFrames: 5 * FIXED_FPS },
    { mode: 'chase', durationFrames: Number.POSITIVE_INFINITY },
  ];
}

export function getFrightenedDurationFrames(level: number): number {
  if (level <= 1) return 6 * FIXED_FPS;
  if (level === 2 || level === 6 || level === 10) return 5 * FIXED_FPS;
  if (level === 3) return 4 * FIXED_FPS;
  if (level === 4 || level === 14) return 3 * FIXED_FPS;
  if (level === 5 || level === 7 || level === 8 || level === 11) return 2 * FIXED_FPS;
  if (level === 9 || level === 12 || level === 13 || level === 15 || level === 16 || level === 18)
    return 1 * FIXED_FPS;
  return 0;
}

export function getFrightenedFlashFrames(_level: number): number {
  return 2 * FIXED_FPS;
}
