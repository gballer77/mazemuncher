import { FIXED_FPS, STARTING_LIVES } from '../constants';
import type { Difficulty, FruitKind, Screen } from '../types';
import type { Player } from './entities/player';
import { createPlayer } from './entities/player';
import type { Ghost } from './entities/ghost';
import { createFourGhosts } from './entities/ghost';
import { cloneMaze } from './maze';
import { createClassicMaze } from './levels/classic';
import type { Maze } from './maze';
import type { ModeCycleState } from './systems/mode-cycle';
import { createModeCycleState } from './systems/mode-cycle';
import type { PenExitState } from './systems/pen-exit';
import { createPenExitState } from './systems/pen-exit';
import type { Fruit } from './entities/fruit';
import type { FruitSpawnState } from './systems/fruit-spawn';
import { createFruitSpawnState } from './systems/fruit-spawn';

export type Hud = {
  score: number;
  highScore: number;
  lives: number;
  level: number;
  earnedFruits: FruitKind[];
  extraLifeAwarded: boolean;
};

export type Settings = {
  mute: boolean;
  volume: number;
  colorBlindPalette: boolean;
  reducedMotion: boolean;
  difficulty: Difficulty;
  selectedMazeId: string;
  speedrunEnabled: boolean;
};

export type SpeedrunStatus = 'idle' | 'running' | 'done' | 'dnf';

export type SpeedrunState = {
  enabled: boolean;
  levelsToClear: number;
  levelsCleared: number;
  framesElapsed: number;
  status: SpeedrunStatus;
};

export type FrightenedState = {
  framesRemaining: number;
  flashing: boolean;
} | null;

export type ElroyState = { stage: 0 | 1 | 2 };

export type World = {
  mazeId: string;
  maze: Maze;
  player: Player;
  ghosts: Ghost[];
  fruit: Fruit | null;
  fruitSpawn: FruitSpawnState;
  pelletsRemaining: number;
  powerPelletsRemaining: number;
  pelletsEaten: number;
  ghostChain: number;
  frightened: FrightenedState;
  modeCycle: ModeCycleState;
  penExit: PenExitState;
  elroy: ElroyState;
  level: number;
  framesUntilRespawn: number;
  speedrun: SpeedrunState;
};

export type GameState = {
  screen: Screen;
  hud: Hud;
  world: World;
  settings: Settings;
  seed: number;
  frame: number;
};

export type InitialStateOptions = {
  seed: number;
  highScore?: number;
  difficulty?: Difficulty;
  mazeTemplate?: () => Maze;
  level?: number;
};

export function createInitialWorld(
  mazeTemplate: () => Maze,
  level: number = 1,
  speedrunEnabled: boolean = false,
): World {
  const maze = cloneMaze(mazeTemplate());
  const player = createPlayer(maze.meta.playerStartTile, maze.meta.playerStartDirection);
  const ghosts = createFourGhosts(maze.meta);
  return {
    mazeId: maze.id,
    maze,
    player,
    ghosts,
    fruit: null,
    fruitSpawn: createFruitSpawnState(),
    pelletsRemaining: maze.totalPellets,
    powerPelletsRemaining: maze.totalPowerPellets,
    pelletsEaten: 0,
    ghostChain: 0,
    frightened: null,
    modeCycle: createModeCycleState(level),
    penExit: createPenExitState(level),
    elroy: { stage: 0 },
    level,
    framesUntilRespawn: 0,
    speedrun: {
      enabled: speedrunEnabled,
      levelsToClear: 3,
      levelsCleared: 0,
      framesElapsed: 0,
      status: speedrunEnabled ? 'running' : 'idle',
    },
  };
}

export function createInitialState(opts: InitialStateOptions): GameState {
  const mazeFactory = opts.mazeTemplate ?? createClassicMaze;
  const world = createInitialWorld(mazeFactory, opts.level ?? 1);
  const hud: Hud = {
    score: 0,
    highScore: opts.highScore ?? 0,
    lives: STARTING_LIVES,
    level: world.level,
    earnedFruits: [],
    extraLifeAwarded: false,
  };
  const settings: Settings = {
    mute: false,
    volume: 1,
    colorBlindPalette: false,
    reducedMotion: false,
    difficulty: opts.difficulty ?? 'normal',
    selectedMazeId: 'classic',
    speedrunEnabled: false,
  };
  const screen: Screen = { kind: 'attract', phase: 'intro', phaseFrames: 0, introIndex: 0 };
  void FIXED_FPS;
  return {
    screen,
    hud,
    world,
    settings,
    seed: opts.seed,
    frame: 0,
  };
}

export function isUpdatingScreen(screen: Screen): boolean {
  switch (screen.kind) {
    case 'playing':
      return true;
    case 'ready':
    case 'attract':
    case 'paused':
    case 'gameOver':
    case 'cutscene':
    case 'settingsOpen':
      return false;
  }
}

export type { PenExitState, ModeCycleState };
