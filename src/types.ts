export type Vec2 = { x: number; y: number };

export type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

export type Tile =
  | { kind: 'wall' }
  | { kind: 'path'; hasPellet: boolean; hasPowerPellet: boolean }
  | { kind: 'tunnel' }
  | { kind: 'pen-door' }
  | { kind: 'pen-interior' }
  | { kind: 'fruit-spawn' }
  | { kind: 'out-of-bounds' };

export type GhostKind = 'blinky' | 'pinky' | 'inky' | 'clyde';

export type Mode = 'scatter' | 'chase';

export type GhostMode =
  | { kind: 'inPen'; framesUntilLeave: number }
  | { kind: 'leavingPen' }
  | { kind: 'scatter' }
  | { kind: 'chase' }
  | { kind: 'frightened'; framesRemaining: number; flashing: boolean }
  | { kind: 'eyes'; targetTile: Vec2 }
  | { kind: 'returningToPen' };

export type FruitKind =
  | 'cherry'
  | 'strawberry'
  | 'orange'
  | 'apple'
  | 'melon'
  | 'galaxian'
  | 'bell'
  | 'key';

export type Screen =
  | { kind: 'attract'; phase: 'intro' | 'demo'; phaseFrames: number; introIndex: number }
  | { kind: 'ready'; framesRemaining: number }
  | { kind: 'playing' }
  | { kind: 'paused'; resumeTo: PlayingLikeScreen }
  | { kind: 'gameOver'; framesUntilAttract: number }
  | { kind: 'cutscene'; id: 'after-2' | 'after-5' | 'after-9'; framesRemaining: number }
  | { kind: 'settingsOpen'; returnTo: Screen };

export type PlayingLikeScreen =
  | { kind: 'playing' }
  | { kind: 'ready'; framesRemaining: number };

export type Action = 'start' | 'pause' | 'confirm' | 'back';

export type InputState = {
  direction: Direction;
  actions: Set<Action>;
};

export type Difficulty = 'easy' | 'normal' | 'hard';

export type MazeId = string;
