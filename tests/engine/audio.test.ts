import { describe, it, expect } from 'vitest';
import { createStubAudio } from '../../src/engine/audio';

describe('audio stub', () => {
  it('starts unmuted at full volume', () => {
    const audio = createStubAudio();
    expect(audio.isMuted()).toBe(false);
    expect(audio.getVolume()).toBe(1);
  });

  it('setMute reflects the new state', () => {
    const audio = createStubAudio();
    audio.setMute(true);
    expect(audio.isMuted()).toBe(true);
    audio.setMute(false);
    expect(audio.isMuted()).toBe(false);
  });

  it('setVolume clamps to [0, 1]', () => {
    const audio = createStubAudio();
    audio.setVolume(-5);
    expect(audio.getVolume()).toBe(0);
    audio.setVolume(99);
    expect(audio.getVolume()).toBe(1);
    audio.setVolume(0.42);
    expect(audio.getVolume()).toBeCloseTo(0.42);
  });

  it('playSfx and setSiren are no-ops that do not throw', () => {
    const audio = createStubAudio();
    expect(() => audio.playSfx('chomp')).not.toThrow();
    expect(() => audio.setSiren('normal')).not.toThrow();
  });

  it('init resolves without error', async () => {
    const audio = createStubAudio();
    await expect(audio.init()).resolves.toBeUndefined();
  });
});
