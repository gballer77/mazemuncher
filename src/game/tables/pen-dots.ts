import { FIXED_FPS } from '../../constants';

export type PenDots = {
  pinky: number;
  inky: number;
  clyde: number;
  globalPinky: number;
  globalInky: number;
  globalClyde: number;
  forceExitFrames: number;
};

/**
 * Per-level pen-exit thresholds from the Pac-Man Dossier. Personal counters apply
 * on a normal level start; global counters apply after a life loss.
 */
export function getPenDots(level: number): PenDots {
  if (level <= 1) {
    return {
      pinky: 0,
      inky: 30,
      clyde: 60,
      globalPinky: 7,
      globalInky: 17,
      globalClyde: 32,
      forceExitFrames: 4 * FIXED_FPS,
    };
  }
  if (level === 2) {
    return {
      pinky: 0,
      inky: 0,
      clyde: 50,
      globalPinky: 7,
      globalInky: 17,
      globalClyde: 32,
      forceExitFrames: 4 * FIXED_FPS,
    };
  }
  return {
    pinky: 0,
    inky: 0,
    clyde: 0,
    globalPinky: 7,
    globalInky: 17,
    globalClyde: 32,
    forceExitFrames: level <= 4 ? 4 * FIXED_FPS : 3 * FIXED_FPS,
  };
}
