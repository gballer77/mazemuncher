import { describe, it, expect } from 'vitest';
import { STORAGE_KEY, SCHEMA_VERSION } from '../../src/constants';
import {
  createSaveStore,
  defaultSave,
  memoryStorage,
  validateSave,
} from '../../src/engine/storage';

describe('save validation', () => {
  it('returns defaults for garbage input', () => {
    expect(validateSave(null)).toEqual(defaultSave());
    expect(validateSave(42)).toEqual(defaultSave());
    expect(validateSave('not json')).toEqual(defaultSave());
    expect(validateSave([])).toEqual(defaultSave());
  });

  it('returns defaults when schemaVersion mismatches', () => {
    const v0 = { ...defaultSave(), schemaVersion: 0 };
    expect(validateSave(v0)).toEqual(defaultSave());
    const v999 = { ...defaultSave(), schemaVersion: 999 };
    expect(validateSave(v999)).toEqual(defaultSave());
  });

  it('clamps numeric ranges', () => {
    const raw = {
      ...defaultSave(),
      settings: { ...defaultSave().settings, volume: 9999 },
    };
    expect(validateSave(raw).settings.volume).toBe(1);

    const raw2 = {
      ...defaultSave(),
      settings: { ...defaultSave().settings, volume: -5 },
    };
    expect(validateSave(raw2).settings.volume).toBe(0);
  });

  it('falls back to defaults for unknown enum values', () => {
    const raw = {
      ...defaultSave(),
      settings: { ...defaultSave().settings, difficulty: 'extreme' },
    };
    expect(validateSave(raw).settings.difficulty).toBe('normal');
  });

  it('rejects malformed high-score entries', () => {
    const raw = {
      ...defaultSave(),
      highScores: [
        { difficulty: 'normal', mazeId: 'classic', score: 1000 },
        { difficulty: 'bogus', mazeId: 'classic', score: 50 },
        'not-an-object',
        { difficulty: 'easy', mazeId: 42, score: 200 },
      ],
    };
    const result = validateSave(raw);
    expect(result.highScores).toHaveLength(1);
    expect(result.highScores[0]).toEqual({ difficulty: 'normal', mazeId: 'classic', score: 1000 });
  });
});

describe('save store', () => {
  it('round-trips a save through serialized storage', () => {
    const backend = memoryStorage();
    const store = createSaveStore(backend);
    store.patchSettings({ mute: true, volume: 0.5 });
    const loaded = store.load();
    expect(loaded.settings.mute).toBe(true);
    expect(loaded.settings.volume).toBe(0.5);
    expect(loaded.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it('upserts high scores per (difficulty, mazeId), keeping the max', () => {
    const backend = memoryStorage();
    const store = createSaveStore(backend);
    store.upsertHighScore({ difficulty: 'normal', mazeId: 'classic', score: 1500 });
    store.upsertHighScore({ difficulty: 'normal', mazeId: 'classic', score: 900 });
    store.upsertHighScore({ difficulty: 'normal', mazeId: 'classic', score: 2200 });
    store.upsertHighScore({ difficulty: 'easy', mazeId: 'classic', score: 1700 });
    const { highScores } = store.load();
    expect(highScores).toHaveLength(2);
    const normal = highScores.find((h) => h.difficulty === 'normal');
    expect(normal?.score).toBe(2200);
  });

  it('upserts speedrun bests by keeping the min positive time', () => {
    const backend = memoryStorage();
    const store = createSaveStore(backend);
    store.upsertSpeedrunBest({ difficulty: 'normal', mazeId: 'classic', timeCentiseconds: 12000 });
    store.upsertSpeedrunBest({ difficulty: 'normal', mazeId: 'classic', timeCentiseconds: 11500 });
    store.upsertSpeedrunBest({ difficulty: 'normal', mazeId: 'classic', timeCentiseconds: 14000 });
    const { speedrunBests } = store.load();
    expect(speedrunBests).toHaveLength(1);
    expect(speedrunBests[0]?.timeCentiseconds).toBe(11500);
  });

  it('recovers from corrupt JSON by returning defaults', () => {
    const backend = memoryStorage();
    backend.setItem(STORAGE_KEY, '{ not valid');
    const store = createSaveStore(backend);
    expect(store.load()).toEqual(defaultSave());
  });

  it('reset clears to defaults', () => {
    const backend = memoryStorage();
    const store = createSaveStore(backend);
    store.patchSettings({ mute: true });
    store.reset();
    expect(store.load()).toEqual(defaultSave());
  });
});
