export type ElroyThresholds = {
  stage1Threshold: number;
  stage2Threshold: number;
};

/**
 * Pellet counts (pellets remaining) at which Cruise Elroy stage 1 and 2 activate.
 * Triggered when `pelletsRemaining <= threshold`.
 */
export function getElroyThresholds(level: number): ElroyThresholds {
  const table: Record<number, ElroyThresholds> = {
    1: { stage1Threshold: 20, stage2Threshold: 10 },
    2: { stage1Threshold: 30, stage2Threshold: 15 },
    3: { stage1Threshold: 40, stage2Threshold: 20 },
    4: { stage1Threshold: 40, stage2Threshold: 20 },
    5: { stage1Threshold: 40, stage2Threshold: 20 },
    6: { stage1Threshold: 50, stage2Threshold: 25 },
    7: { stage1Threshold: 50, stage2Threshold: 25 },
    8: { stage1Threshold: 50, stage2Threshold: 25 },
    9: { stage1Threshold: 60, stage2Threshold: 30 },
    10: { stage1Threshold: 60, stage2Threshold: 30 },
    11: { stage1Threshold: 60, stage2Threshold: 30 },
    12: { stage1Threshold: 80, stage2Threshold: 40 },
  };
  if (level in table) {
    const entry = table[level];
    if (entry) return entry;
  }
  return { stage1Threshold: 120, stage2Threshold: 60 };
}
