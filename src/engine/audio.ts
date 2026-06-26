export type SfxKind =
  | 'chomp'
  | 'fruit'
  | 'ghost-eat'
  | 'ghost-return'
  | 'death'
  | 'extra-life'
  | 'power-up'
  | 'level-start'
  | 'menu-move'
  | 'menu-select';

export type SirenLevel = 'quiet' | 'normal' | 'urgent' | 'frightened' | 'returning';

export type Audio = {
  init: () => Promise<void>;
  playSfx: (kind: SfxKind) => void;
  setSiren: (level: SirenLevel) => void;
  setMute: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  isMuted: () => boolean;
  getVolume: () => number;
};

type SfxConfig = {
  type: OscillatorType;
  freqStart: number;
  freqEnd: number;
  durationMs: number;
  gain: number;
};

const SFX_CONFIG: Record<SfxKind, SfxConfig> = {
  chomp: { type: 'square', freqStart: 440, freqEnd: 220, durationMs: 60, gain: 0.18 },
  fruit: { type: 'triangle', freqStart: 880, freqEnd: 1320, durationMs: 200, gain: 0.22 },
  'ghost-eat': { type: 'square', freqStart: 200, freqEnd: 1500, durationMs: 300, gain: 0.24 },
  'ghost-return': { type: 'sine', freqStart: 600, freqEnd: 100, durationMs: 500, gain: 0.18 },
  death: { type: 'sawtooth', freqStart: 880, freqEnd: 60, durationMs: 1500, gain: 0.28 },
  'extra-life': { type: 'square', freqStart: 660, freqEnd: 990, durationMs: 200, gain: 0.22 },
  'power-up': { type: 'square', freqStart: 220, freqEnd: 660, durationMs: 300, gain: 0.22 },
  'level-start': { type: 'square', freqStart: 440, freqEnd: 880, durationMs: 600, gain: 0.20 },
  'menu-move': { type: 'square', freqStart: 660, freqEnd: 660, durationMs: 60, gain: 0.15 },
  'menu-select': { type: 'square', freqStart: 880, freqEnd: 1320, durationMs: 120, gain: 0.18 },
};

const SIREN_FREQ: Record<SirenLevel, number> = {
  quiet: 110,
  normal: 165,
  urgent: 220,
  frightened: 90,
  returning: 280,
};

export function createWebAudio(): Audio {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let sirenOsc: OscillatorNode | null = null;
  let sirenGain: GainNode | null = null;
  let muted = false;
  let volume = 1.0;
  let currentSiren: SirenLevel = 'quiet';

  const applyMasterGain = (): void => {
    if (!masterGain || !ctx) return;
    const target = muted ? 0 : volume;
    masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.02);
  };

  const init = async (): Promise<void> => {
    if (ctx) {
      if (ctx.state === 'suspended') await ctx.resume();
      return;
    }
    type WindowWithWebkit = Window & {
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtor =
      typeof AudioContext !== 'undefined'
        ? AudioContext
        : (window as WindowWithWebkit).webkitAudioContext;
    if (!AudioCtor) return;
    ctx = new AudioCtor();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : volume;
    masterGain.connect(ctx.destination);

    sirenGain = ctx.createGain();
    sirenGain.gain.value = 0.06;
    sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'square';
    sirenOsc.frequency.value = SIREN_FREQ[currentSiren];
    sirenOsc.connect(sirenGain);
    sirenGain.connect(masterGain);
    sirenOsc.start();
  };

  const playSfx = (kind: SfxKind): void => {
    if (!ctx || !masterGain) return;
    const cfg = SFX_CONFIG[kind];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = cfg.type;
    osc.frequency.setValueAtTime(cfg.freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, cfg.freqEnd),
      t + cfg.durationMs / 1000,
    );
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(cfg.gain, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + cfg.durationMs / 1000);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + cfg.durationMs / 1000 + 0.05);
  };

  const setSiren = (level: SirenLevel): void => {
    currentSiren = level;
    if (!sirenOsc || !ctx || !sirenGain) return;
    sirenOsc.frequency.setTargetAtTime(SIREN_FREQ[level], ctx.currentTime, 0.05);
    // Quieter when frightened / returning to deemphasize against music.
    const targetGain = level === 'quiet' ? 0 : 0.06;
    sirenGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.05);
  };

  return {
    init,
    playSfx,
    setSiren,
    setMute: (next): void => {
      muted = next;
      applyMasterGain();
    },
    setVolume: (next): void => {
      volume = Math.max(0, Math.min(1, next));
      applyMasterGain();
    },
    isMuted: (): boolean => muted,
    getVolume: (): number => volume,
  };
}

export function createStubAudio(): Audio {
  let muted = false;
  let volume = 1.0;
  return {
    init: async (): Promise<void> => {
      /* no-op */
    },
    playSfx: (): void => {
      /* no-op */
    },
    setSiren: (): void => {
      /* no-op */
    },
    setMute: (next): void => {
      muted = next;
    },
    setVolume: (next): void => {
      volume = Math.max(0, Math.min(1, next));
    },
    isMuted: (): boolean => muted,
    getVolume: (): number => volume,
  };
}
