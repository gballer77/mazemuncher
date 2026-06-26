import { getElroyThresholds } from '../tables/elroy';

export type ElroyStage = 0 | 1 | 2;

export function computeElroyStage(
  level: number,
  pelletsRemaining: number,
  suspended: boolean,
): ElroyStage {
  if (suspended) return 0;
  const t = getElroyThresholds(level);
  if (pelletsRemaining <= t.stage2Threshold) return 2;
  if (pelletsRemaining <= t.stage1Threshold) return 1;
  return 0;
}
