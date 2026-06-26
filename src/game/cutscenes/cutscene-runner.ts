import { FIXED_FPS } from '../../constants';

export const CUTSCENE_FRAMES = 8 * FIXED_FPS;

export type CutsceneId = 'after-2' | 'after-5' | 'after-9';

export function cutsceneForCompletedLevel(level: number): CutsceneId | null {
  if (level === 2) return 'after-2';
  if (level === 5) return 'after-5';
  if (level === 9) return 'after-9';
  return null;
}
