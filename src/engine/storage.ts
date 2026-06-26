import { SCHEMA_VERSION, STORAGE_KEY } from '../constants';
import type { Difficulty, FruitKind, MazeId } from '../types';

export type HighScoreEntry = {
  difficulty: Difficulty;
  mazeId: MazeId;
  score: number;
};

export type SpeedrunBestEntry = {
  difficulty: Difficulty;
  mazeId: MazeId;
  timeCentiseconds: number;
};

export type SettingsSave = {
  mute: boolean;
  volume: number;
  colorBlindPalette: boolean;
  reducedMotion: boolean | 'os-preference';
  difficulty: Difficulty;
};

export type ProgressSave = {
  lastMazeId: MazeId;
  lastDifficulty: Difficulty;
};

export type Save = {
  schemaVersion: number;
  settings: SettingsSave;
  highScores: HighScoreEntry[];
  speedrunBests: SpeedrunBestEntry[];
  progress: ProgressSave;
};

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal', 'hard'];
const FRUIT_KINDS: readonly FruitKind[] = [
  'cherry',
  'strawberry',
  'orange',
  'apple',
  'melon',
  'galaxian',
  'bell',
  'key',
];
void FRUIT_KINDS;

export function defaultSave(): Save {
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: {
      mute: false,
      volume: 1.0,
      colorBlindPalette: false,
      reducedMotion: 'os-preference',
      difficulty: 'normal',
    },
    highScores: [],
    speedrunBests: [],
    progress: {
      lastMazeId: 'classic',
      lastDifficulty: 'normal',
    },
  };
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

type Record_ = { [k: string]: unknown };

function asObject(value: unknown): Record_ | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record_) : null;
}

function validateSettings(raw: unknown): SettingsSave {
  const obj = asObject(raw);
  const fallback = defaultSave().settings;
  if (!obj) return fallback;
  const rm = obj['reducedMotion'];
  const reducedMotion: boolean | 'os-preference' =
    rm === true || rm === false || rm === 'os-preference' ? rm : 'os-preference';
  return {
    mute: asBool(obj['mute'], fallback.mute),
    volume: clamp(Number(obj['volume']), 0, 1, fallback.volume),
    colorBlindPalette: asBool(obj['colorBlindPalette'], fallback.colorBlindPalette),
    reducedMotion,
    difficulty: isDifficulty(obj['difficulty']) ? obj['difficulty'] : fallback.difficulty,
  };
}

function validateHighScores(raw: unknown): HighScoreEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: HighScoreEntry[] = [];
  for (const item of raw) {
    const obj = asObject(item);
    if (!obj) continue;
    if (!isDifficulty(obj['difficulty'])) continue;
    if (typeof obj['mazeId'] !== 'string') continue;
    const score = clamp(Number(obj['score']), 0, 9_999_999, 0);
    out.push({ difficulty: obj['difficulty'], mazeId: obj['mazeId'], score });
  }
  return out;
}

function validateSpeedrunBests(raw: unknown): SpeedrunBestEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: SpeedrunBestEntry[] = [];
  for (const item of raw) {
    const obj = asObject(item);
    if (!obj) continue;
    if (!isDifficulty(obj['difficulty'])) continue;
    if (typeof obj['mazeId'] !== 'string') continue;
    const t = clamp(Number(obj['timeCentiseconds']), 0, 60 * 60 * 100, 0);
    out.push({ difficulty: obj['difficulty'], mazeId: obj['mazeId'], timeCentiseconds: t });
  }
  return out;
}

function validateProgress(raw: unknown): ProgressSave {
  const obj = asObject(raw);
  const fallback = defaultSave().progress;
  if (!obj) return fallback;
  return {
    lastMazeId: asString(obj['lastMazeId'], fallback.lastMazeId),
    lastDifficulty: isDifficulty(obj['lastDifficulty'])
      ? obj['lastDifficulty']
      : fallback.lastDifficulty,
  };
}

export function validateSave(raw: unknown): Save {
  const obj = asObject(raw);
  if (!obj) return defaultSave();
  const version = Number(obj['schemaVersion']);
  if (!Number.isFinite(version) || version !== SCHEMA_VERSION) {
    return defaultSave();
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: validateSettings(obj['settings']),
    highScores: validateHighScores(obj['highScores']),
    speedrunBests: validateSpeedrunBests(obj['speedrunBests']),
    progress: validateProgress(obj['progress']),
  };
}

export type StorageBackend = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

export function memoryStorage(): StorageBackend {
  const map = new Map<string, string>();
  return {
    getItem: (key): string | null => map.get(key) ?? null,
    setItem: (key, value): void => {
      map.set(key, value);
    },
    removeItem: (key): void => {
      map.delete(key);
    },
  };
}

function getLocalStorage(): StorageBackend {
  try {
    if (typeof localStorage !== 'undefined') {
      const probe = `__probe_${Math.random()}`;
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return localStorage;
    }
  } catch {
    // Private mode or disabled storage; fall back to memory.
  }
  return memoryStorage();
}

export type SaveStore = {
  load: () => Save;
  save: (partial: Partial<Save>) => Save;
  patchSettings: (partial: Partial<SettingsSave>) => Save;
  upsertHighScore: (entry: HighScoreEntry) => Save;
  upsertSpeedrunBest: (entry: SpeedrunBestEntry) => Save;
  reset: () => Save;
};

export function createSaveStore(backend: StorageBackend = getLocalStorage()): SaveStore {
  const read = (): Save => {
    try {
      const raw = backend.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      return validateSave(JSON.parse(raw));
    } catch {
      return defaultSave();
    }
  };

  const write = (save: Save): Save => {
    try {
      backend.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Storage may throw on quota; we silently fall back to in-memory state in caller.
    }
    return save;
  };

  return {
    load: read,
    save: (partial): Save => {
      const current = read();
      return write({ ...current, ...partial, schemaVersion: SCHEMA_VERSION });
    },
    patchSettings: (partial): Save => {
      const current = read();
      return write({
        ...current,
        settings: { ...current.settings, ...partial },
        schemaVersion: SCHEMA_VERSION,
      });
    },
    upsertHighScore: (entry): Save => {
      const current = read();
      const others = current.highScores.filter(
        (e) => !(e.difficulty === entry.difficulty && e.mazeId === entry.mazeId),
      );
      const existing = current.highScores.find(
        (e) => e.difficulty === entry.difficulty && e.mazeId === entry.mazeId,
      );
      const best = Math.max(existing?.score ?? 0, entry.score);
      return write({
        ...current,
        highScores: [...others, { ...entry, score: best }],
        schemaVersion: SCHEMA_VERSION,
      });
    },
    upsertSpeedrunBest: (entry): Save => {
      const current = read();
      const others = current.speedrunBests.filter(
        (e) => !(e.difficulty === entry.difficulty && e.mazeId === entry.mazeId),
      );
      const existing = current.speedrunBests.find(
        (e) => e.difficulty === entry.difficulty && e.mazeId === entry.mazeId,
      );
      const best =
        existing && existing.timeCentiseconds > 0
          ? Math.min(existing.timeCentiseconds, entry.timeCentiseconds)
          : entry.timeCentiseconds;
      return write({
        ...current,
        speedrunBests: [...others, { ...entry, timeCentiseconds: best }],
        schemaVersion: SCHEMA_VERSION,
      });
    },
    reset: (): Save => write(defaultSave()),
  };
}
