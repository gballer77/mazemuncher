export type LevelSpeeds = {
  playerNormal: number;
  playerWithPower: number;
  ghostNormal: number;
  ghostFrightened: number;
  ghostTunnel: number;
  ghostInEyes: number;
  elroy1: number;
  elroy2: number;
};

/**
 * Per-level speed multipliers, expressed as pixels per 60-Hz tick where
 * 1.0 = roughly 7.5 tiles per second. Values trace the Pac-Man Dossier.
 */
export function getLevelSpeeds(level: number): LevelSpeeds {
  if (level <= 1) {
    return {
      playerNormal: 0.8,
      playerWithPower: 0.9,
      ghostNormal: 0.75,
      ghostFrightened: 0.5,
      ghostTunnel: 0.4,
      ghostInEyes: 1.5,
      elroy1: 0.8,
      elroy2: 0.85,
    };
  }
  if (level >= 2 && level <= 4) {
    return {
      playerNormal: 0.9,
      playerWithPower: 0.95,
      ghostNormal: 0.85,
      ghostFrightened: 0.55,
      ghostTunnel: 0.45,
      ghostInEyes: 1.5,
      elroy1: 0.9,
      elroy2: 0.95,
    };
  }
  if (level >= 5 && level <= 20) {
    return {
      playerNormal: 1.0,
      playerWithPower: 1.0,
      ghostNormal: 0.95,
      ghostFrightened: 0.6,
      ghostTunnel: 0.5,
      ghostInEyes: 1.5,
      elroy1: 1.0,
      elroy2: 1.05,
    };
  }
  return {
    playerNormal: 0.9,
    playerWithPower: 0.9,
    ghostNormal: 0.95,
    ghostFrightened: 0,
    ghostTunnel: 0.5,
    ghostInEyes: 1.5,
    elroy1: 1.0,
    elroy2: 1.05,
  };
}

export function applyDifficultyMultiplier(
  base: LevelSpeeds,
  ghostSpeedMultiplier: number,
): LevelSpeeds {
  return {
    ...base,
    ghostNormal: base.ghostNormal * ghostSpeedMultiplier,
    ghostFrightened: base.ghostFrightened * ghostSpeedMultiplier,
    ghostTunnel: base.ghostTunnel * ghostSpeedMultiplier,
    elroy1: base.elroy1 * ghostSpeedMultiplier,
    elroy2: base.elroy2 * ghostSpeedMultiplier,
  };
}
