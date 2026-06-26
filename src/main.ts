import { DEBUG_FPS_OVERLAY } from './constants';
import { createStubAudio, createWebAudio, type Audio } from './engine/audio';
import { createKeyboardInput } from './engine/input';
import { startLoop } from './engine/loop';
import { clearCanvas, setupRenderer } from './engine/renderer';
import { seedFromTime } from './engine/rng';
import { createSaveStore } from './engine/storage';
import { createInitialState } from './game/state';
import { tick } from './game/world';
import { getFrightenedDurationFrames } from './game/tables/modes';
import { drawMazeBackground, drawPellets } from './render/draw-maze';
import { drawGhost, drawPlayer, drawPowerPelletRing } from './render/draw-entities';
import { drawFruit } from './render/draw-fruit';
import { drawHud, drawSpeedrunTimer } from './render/draw-hud';
import { MAZE_REGISTRY } from './game/levels';
import { drawScreenOverlay } from './render/draw-overlays';
import { drawCutscene } from './render/draw-cutscene';
import { CUTSCENE_FRAMES } from './game/cutscenes/cutscene-runner';
import { createTouchOverlay } from './ui/touch-overlay';
import { createMuteIcon } from './ui/frame';
import { createSettingsPanel } from './ui/settings-panel';
import { defaultSave } from './engine/storage';
import { PALETTE } from './tokens/palette';

function fail(message: string): never {
  throw new Error(`Maze Muncher startup failed: ${message}`);
}

function getElement<T extends HTMLElement>(id: string, ctor: new () => T): T {
  const el = document.getElementById(id);
  if (!(el instanceof ctor)) fail(`Element #${id} not found or wrong type`);
  return el;
}

function bootstrap(): void {
  const pillarbox = getElement('pillarbox', HTMLDivElement);
  const overlayLayer = document.getElementById('overlay-layer');
  if (!overlayLayer) fail('#overlay-layer missing');
  const canvas = getElement('playfield', HTMLCanvasElement);

  const renderer = setupRenderer(canvas, pillarbox);
  const store = createSaveStore();
  const input = createKeyboardInput(window);

  const initialSave = store.load();

  const supportsWebAudio =
    typeof window !== 'undefined' && typeof window.AudioContext !== 'undefined';
  const audio: Audio = supportsWebAudio ? createWebAudio() : createStubAudio();
  audio.setMute(initialSave.settings.mute);
  audio.setVolume(initialSave.settings.volume);

  const highScoreEntry = initialSave.highScores.find(
    (h) => h.difficulty === initialSave.settings.difficulty && h.mazeId === 'classic',
  );

  const state = createInitialState({
    seed: seedFromTime(),
    highScore: highScoreEntry?.score ?? 0,
    difficulty: initialSave.settings.difficulty,
  });
  state.settings.mute = initialSave.settings.mute;
  state.settings.volume = initialSave.settings.volume;
  state.settings.colorBlindPalette = initialSave.settings.colorBlindPalette;
  state.settings.reducedMotion =
    initialSave.settings.reducedMotion === 'os-preference'
      ? typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
      : initialSave.settings.reducedMotion;
  state.settings.difficulty = initialSave.settings.difficulty;
  state.settings.selectedMazeId = initialSave.progress.lastMazeId;

  // Audio initializes on first interaction.
  const triggerAudioInit = (): void => {
    void audio.init();
    window.removeEventListener('keydown', triggerAudioInit);
    window.removeEventListener('pointerdown', triggerAudioInit);
    window.removeEventListener('touchstart', triggerAudioInit);
  };
  window.addEventListener('keydown', triggerAudioInit);
  window.addEventListener('pointerdown', triggerAudioInit);
  window.addEventListener('touchstart', triggerAudioInit);

  // Mute icon in the overlay layer.
  const muteIcon = createMuteIcon(overlayLayer, state.settings.mute, () => {
    state.settings.mute = !state.settings.mute;
    audio.setMute(state.settings.mute);
    store.patchSettings({ mute: state.settings.mute });
    muteIcon.setMuted(state.settings.mute);
  });

  // Touch swipe -> input.direction
  createTouchOverlay(canvas, (d) => input.setDirection(d));

  // Settings panel
  const settingsPanel = createSettingsPanel(overlayLayer, {
    onChange: (partial) => {
      if (partial.volume !== undefined) {
        state.settings.volume = partial.volume;
        audio.setVolume(partial.volume);
      }
      if (partial.mute !== undefined) {
        state.settings.mute = partial.mute;
        audio.setMute(partial.mute);
        muteIcon.setMuted(partial.mute);
      }
      if (partial.colorBlindPalette !== undefined)
        state.settings.colorBlindPalette = partial.colorBlindPalette;
      if (partial.reducedMotion !== undefined)
        state.settings.reducedMotion = partial.reducedMotion;
      if (partial.difficulty !== undefined) state.settings.difficulty = partial.difficulty;
      if (partial.selectedMazeId !== undefined)
        state.settings.selectedMazeId = partial.selectedMazeId;
      if (partial.speedrunEnabled !== undefined)
        state.settings.speedrunEnabled = partial.speedrunEnabled;
      store.patchSettings({
        ...(partial.volume !== undefined ? { volume: partial.volume } : {}),
        ...(partial.mute !== undefined ? { mute: partial.mute } : {}),
        ...(partial.colorBlindPalette !== undefined
          ? { colorBlindPalette: partial.colorBlindPalette }
          : {}),
        ...(partial.reducedMotion !== undefined
          ? { reducedMotion: partial.reducedMotion }
          : {}),
        ...(partial.difficulty !== undefined ? { difficulty: partial.difficulty } : {}),
      });
      if (partial.selectedMazeId !== undefined) {
        store.save({
          progress: {
            lastMazeId: partial.selectedMazeId,
            lastDifficulty: state.settings.difficulty,
          },
        });
      }
    },
    onReset: () => {
      const def = defaultSave().settings;
      state.settings.mute = def.mute;
      state.settings.volume = def.volume;
      state.settings.colorBlindPalette = def.colorBlindPalette;
      state.settings.reducedMotion = false;
      state.settings.difficulty = def.difficulty;
      audio.setMute(def.mute);
      audio.setVolume(def.volume);
      muteIcon.setMuted(def.mute);
      store.patchSettings({ ...def, reducedMotion: 'os-preference' });
      settingsPanel.sync(panelValues());
    },
    onClose: () => settingsPanel.close(),
  });

  const currentBestScore = (): number => {
    const save = store.load();
    return (
      save.highScores.find(
        (h) =>
          h.difficulty === state.settings.difficulty &&
          h.mazeId === state.settings.selectedMazeId,
      )?.score ?? 0
    );
  };
  const currentBestSpeedrun = (): string => {
    const save = store.load();
    const entry = save.speedrunBests.find(
      (s) =>
        s.difficulty === state.settings.difficulty &&
        s.mazeId === state.settings.selectedMazeId,
    );
    if (!entry || entry.timeCentiseconds <= 0) return '—';
    const cs = entry.timeCentiseconds;
    const minutes = Math.floor(cs / 6000);
    const seconds = Math.floor((cs % 6000) / 100);
    const c = cs % 100;
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${c.toString().padStart(2, '0')}`;
  };

  const panelValues = () => ({
    volume: state.settings.volume,
    mute: state.settings.mute,
    colorBlindPalette: state.settings.colorBlindPalette,
    reducedMotion: state.settings.reducedMotion,
    difficulty: state.settings.difficulty,
    selectedMazeId: state.settings.selectedMazeId,
    speedrunEnabled: state.settings.speedrunEnabled,
    mazeOptions: MAZE_REGISTRY.map((m) => ({ id: m.id, label: m.label })),
    bestScore: currentBestScore(),
    bestSpeedrunTime: currentBestSpeedrun(),
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyS' && !settingsPanel.isOpen()) {
      settingsPanel.open(panelValues());
    } else if (e.code === 'Escape' && settingsPanel.isOpen()) {
      settingsPanel.close();
    }
  });

  // Track score saves
  let lastSavedHigh = highScoreEntry?.score ?? 0;
  let lastScreenKind = state.screen.kind;

  let lastFpsSample = performance.now();
  let framesSinceSample = 0;
  let measuredFps = 60;

  startLoop({
    update: (): void => {
      const result = tick(state, input.state);
      input.endFrame();

      // Audio event reactions
      for (const event of result.events) {
        switch (event.kind) {
          case 'PelletEaten':
            audio.playSfx('chomp');
            break;
          case 'PowerPelletEaten':
            audio.playSfx('power-up');
            audio.setSiren('frightened');
            break;
          case 'GhostEaten':
            audio.playSfx('ghost-eat');
            break;
          case 'FruitEaten':
            audio.playSfx('fruit');
            break;
          case 'PlayerCaught':
            audio.playSfx('death');
            audio.setSiren('quiet');
            break;
          case 'ExtraLifeAwarded':
            audio.playSfx('extra-life');
            break;
          case 'LevelCleared':
            audio.playSfx('level-start');
            audio.setSiren('normal');
            break;
        }
      }

      // Update siren based on world state
      if (state.screen.kind === 'playing' && state.world.frightened === null) {
        const remaining = state.world.pelletsRemaining;
        if (remaining <= 40) audio.setSiren('urgent');
        else if (remaining > 0) audio.setSiren('normal');
        else audio.setSiren('quiet');
      } else if (state.screen.kind !== 'playing') {
        audio.setSiren('quiet');
      }

      // Persist high score when it changes meaningfully (every game-over).
      if (state.screen.kind === 'gameOver' && lastScreenKind !== 'gameOver') {
        if (state.hud.score > lastSavedHigh) {
          store.upsertHighScore({
            difficulty: state.settings.difficulty,
            mazeId: state.world.mazeId,
            score: state.hud.score,
          });
          lastSavedHigh = state.hud.score;
        }
        if (state.world.speedrun.status === 'done') {
          const cs = Math.floor((state.world.speedrun.framesElapsed / 60) * 100);
          store.upsertSpeedrunBest({
            difficulty: state.settings.difficulty,
            mazeId: state.world.mazeId,
            timeCentiseconds: cs,
          });
        }
      }
      // Also persist speedrun best on direct completion (player still alive)
      if (
        state.world.speedrun.enabled &&
        state.world.speedrun.status === 'done' &&
        state.screen.kind === 'playing'
      ) {
        const cs = Math.floor((state.world.speedrun.framesElapsed / 60) * 100);
        store.upsertSpeedrunBest({
          difficulty: state.settings.difficulty,
          mazeId: state.world.mazeId,
          timeCentiseconds: cs,
        });
      }
      lastScreenKind = state.screen.kind;
    },
    render: (): void => {
      clearCanvas(renderer.ctx, PALETTE.crtBlack);
      if (state.screen.kind === 'cutscene') {
        const sceneFrame = CUTSCENE_FRAMES - state.screen.framesRemaining;
        drawCutscene(renderer.ctx, state.screen.id, sceneFrame, CUTSCENE_FRAMES);
        return;
      }
      drawMazeBackground(renderer.ctx, state.world.maze);
      drawPellets(renderer.ctx, state.world.maze, state.frame);
      if (state.world.fruit) drawFruit(renderer.ctx, state.world.fruit);
      const drawOpts = {
        colorBlind: state.settings.colorBlindPalette,
        reducedMotion: state.settings.reducedMotion,
      };
      for (const ghost of state.world.ghosts) {
        drawGhost(renderer.ctx, ghost, state.frame, drawOpts);
      }
      drawPlayer(renderer.ctx, state.world.player, state.frame);

      if (state.world.frightened) {
        const total = getFrightenedDurationFrames(state.world.level);
        drawPowerPelletRing(
          renderer.ctx,
          state.world.player,
          state.world.frightened.framesRemaining,
          total,
          state.world.frightened.flashing,
          state.frame,
          state.settings.reducedMotion,
        );
      }

      drawHud(renderer.ctx, state.hud);
      drawSpeedrunTimer(renderer.ctx, state.world.speedrun);
      drawScreenOverlay(renderer.ctx, state.screen, state.frame);

      if (DEBUG_FPS_OVERLAY) {
        const now = performance.now();
        framesSinceSample += 1;
        const elapsed = now - lastFpsSample;
        if (elapsed >= 500) {
          measuredFps = (framesSinceSample * 1000) / elapsed;
          framesSinceSample = 0;
          lastFpsSample = now;
        }
        renderer.ctx.font = '8px "Press Start 2P", monospace';
        renderer.ctx.textAlign = 'left';
        renderer.ctx.textBaseline = 'top';
        renderer.ctx.fillStyle = PALETTE.green;
        renderer.ctx.fillText(`${measuredFps.toFixed(0)} FPS`, 4, 4);
      }
    },
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
