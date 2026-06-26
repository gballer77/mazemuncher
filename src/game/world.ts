import { FIXED_FPS, PELLET_EAT_PAUSE_FRAMES, POWER_PELLET_EAT_PAUSE_FRAMES } from '../constants';
import type { GhostKind, InputState, Screen } from '../types';
import type { GameEvent } from './events';
import type { MazeMeta } from './maze';
import { getTile, isTunnelTile, isWalkableForGhost } from './maze';
import {
  applyTickMovement,
  canStepInto,
  isOppositeDirection,
} from './systems/movement';
import type { Ghost } from './entities/ghost';
import { resetGhost } from './entities/ghost';
import {
  chooseGhostDirection,
  computeChaseTarget,
  computeScatterTarget,
  reverseDirection,
} from './systems/ghost-ai';
import { tickModeCycle } from './systems/mode-cycle';
import {
  firstGhostInPenInOrder,
  onPelletEaten as penOnPelletEaten,
  tickForceExitTimer,
  activateGlobalCounter,
} from './systems/pen-exit';
import { applyEventToScore } from './systems/scoring';
import { detectCollision } from './systems/collision';
import { tickFruitSpawn, tickFruitTtl } from './systems/fruit-spawn';
import { computeElroyStage } from './systems/elroy';
import {
  createInitialWorld,
  type GameState,
  type World,
} from './state';
import { findMazeDef } from './levels';
import { applyDifficultyMultiplier, getLevelSpeeds, type LevelSpeeds } from './tables/speeds';
import { getDifficultyModifiers } from './tables/difficulty';
import { getElroyThresholds } from './tables/elroy';
import {
  ATTRACT_DEMO_FRAMES,
  ATTRACT_INTRO_FRAMES_PER_GHOST,
  GHOST_INTRO_ORDER,
  chooseAutoplayDirection,
} from './attract';
import { CUTSCENE_FRAMES, cutsceneForCompletedLevel } from './cutscenes/cutscene-runner';
import { getFrightenedDurationFrames, getFrightenedFlashFrames } from './tables/modes';
import { resetPlayer } from './entities/player';

const DEATH_ANIM_FRAMES = 90;
const EYES_RESPAWN_DELAY_FRAMES = 30;

export type TickResult = {
  events: GameEvent[];
};

export function applyInputToScreen(state: GameState, input: InputState): void {
  const screen = state.screen;

  if (screen.kind === 'attract' && (input.actions.has('confirm') || input.actions.has('start'))) {
    startFreshGame(state);
    return;
  }

  if (screen.kind === 'ready' && input.actions.has('confirm')) {
    state.screen = { kind: 'playing' };
    return;
  }

  if (screen.kind === 'gameOver' && input.actions.has('confirm')) {
    restartGame(state);
    return;
  }

  if (screen.kind === 'playing' && input.actions.has('pause')) {
    state.screen = { kind: 'paused', resumeTo: { kind: 'playing' } };
    return;
  }

  if (screen.kind === 'paused' && input.actions.has('pause')) {
    state.screen = screen.resumeTo;
    return;
  }
}

function startFreshGame(state: GameState): void {
  state.world = createInitialWorld(findMazeDef(state.settings.selectedMazeId).factory, 1, state.settings.speedrunEnabled);
  state.hud.score = 0;
  state.hud.lives = 3;
  state.hud.level = 1;
  state.hud.extraLifeAwarded = false;
  state.hud.earnedFruits = [];
  state.screen = { kind: 'ready', framesRemaining: 2 * FIXED_FPS };
}

export function applyInputToPlayer(state: GameState, input: InputState): void {
  if (input.direction !== 'none') {
    state.world.player.queuedDirection = input.direction;
  }
}

export function tick(state: GameState, input: InputState): TickResult {
  const events: GameEvent[] = [];

  applyInputToScreen(state, input);
  applyInputToPlayer(state, input);

  state.frame += 1;

  switch (state.screen.kind) {
    case 'ready':
      state.screen = tickReady(state.screen);
      return { events };
    case 'playing':
      tickWorld(state, events);
      break;
    case 'gameOver': {
      const s = state.screen;
      s.framesUntilAttract -= 1;
      if (s.framesUntilAttract <= 0) {
        enterAttract(state);
      }
      return { events };
    }
    case 'attract':
      tickAttract(state, events);
      break;
    case 'cutscene':
      tickCutscene(state, input);
      return { events };
    case 'paused':
    case 'settingsOpen':
      return { events };
  }

  if (
    state.screen.kind === 'playing' &&
    state.world.speedrun.status === 'running'
  ) {
    state.world.speedrun.framesElapsed += 1;
  }

  if (
    state.screen.kind === 'playing' &&
    state.world.pelletsRemaining === 0 &&
    state.world.powerPelletsRemaining === 0
  ) {
    events.push({ kind: 'LevelCleared' });
    handleLevelCleared(state);
  }

  return { events };
}

function enterAttract(state: GameState): void {
  state.screen = { kind: 'attract', phase: 'intro', phaseFrames: 0, introIndex: 0 };
  state.world = createInitialWorld(findMazeDef(state.settings.selectedMazeId).factory, 1, state.settings.speedrunEnabled);
  state.hud.score = 0;
  state.hud.lives = 3;
  state.hud.level = 1;
  state.hud.earnedFruits = [];
  state.hud.extraLifeAwarded = false;
}

function tickAttract(state: GameState, events: GameEvent[]): void {
  if (state.screen.kind !== 'attract') return;
  state.screen.phaseFrames += 1;
  if (state.screen.phase === 'intro') {
    if (state.screen.phaseFrames >= ATTRACT_INTRO_FRAMES_PER_GHOST) {
      state.screen.phaseFrames = 0;
      state.screen.introIndex += 1;
      if (state.screen.introIndex >= GHOST_INTRO_ORDER.length) {
        state.screen.phase = 'demo';
        state.screen.introIndex = 0;
        // Force playing-like world ticking; do not change Screen kind.
      }
    }
    return;
  }
  // demo: drive player by autoplay AI and step world like 'playing'.
  state.world.player.queuedDirection = chooseAutoplayDirection(state.world);
  // Substitute playing path: temporarily mark screen as playing for tickWorld helpers.
  const saved = state.screen;
  state.screen = { kind: 'playing' };
  tickWorld(state, events);
  state.screen = saved;

  // Detect demo end: pellets cleared, player caught, or time elapsed.
  if (
    state.screen.phaseFrames >= ATTRACT_DEMO_FRAMES ||
    !state.world.player.alive ||
    state.world.pelletsRemaining === 0
  ) {
    state.screen = { kind: 'attract', phase: 'intro', phaseFrames: 0, introIndex: 0 };
    state.world = createInitialWorld(findMazeDef(state.settings.selectedMazeId).factory, 1, state.settings.speedrunEnabled);
  }
}

function tickReady(screen: Extract<Screen, { kind: 'ready' }>): Screen {
  const next = screen.framesRemaining - 1;
  if (next <= 0) return { kind: 'playing' };
  return { kind: 'ready', framesRemaining: next };
}

function tickWorld(state: GameState, events: GameEvent[]): void {
  if (state.world.framesUntilRespawn > 0) {
    state.world.framesUntilRespawn -= 1;
    state.world.player.deathAnimFrame += 1;
    if (state.world.framesUntilRespawn === 0) handleRespawnOrGameOver(state);
    return;
  }

  const difficulty = getDifficultyModifiers(state.settings.difficulty);
  const speeds = applyDifficultyMultiplier(
    getLevelSpeeds(state.world.level),
    difficulty.ghostSpeedMultiplier,
  );
  const meta = state.world.maze.meta;

  // Mode cycle (suspended while frightened)
  tickModeCycle(state.world.modeCycle, state.world.frightened !== null);
  if (state.world.modeCycle.reverseRequested) {
    for (const g of state.world.ghosts) {
      if (g.mode.kind === 'scatter' || g.mode.kind === 'chase') {
        g.reverseScheduled = true;
      }
    }
  }

  // Frightened timer
  if (state.world.frightened) {
    state.world.frightened.framesRemaining -= 1;
    if (state.world.frightened.framesRemaining <= getFrightenedFlashFrames(state.world.level)) {
      state.world.frightened.flashing = true;
    }
    if (state.world.frightened.framesRemaining <= 0) {
      endFrightened(state);
    }
  }

  // Elroy stage (with difficulty threshold adjustment)
  const elroyT = getElroyThresholds(state.world.level);
  const elroyAdjusted = {
    stage1Threshold: Math.floor(elroyT.stage1Threshold * difficulty.elroyThresholdMultiplier),
    stage2Threshold: Math.floor(elroyT.stage2Threshold * difficulty.elroyThresholdMultiplier),
  };
  if (state.world.pelletsRemaining <= elroyAdjusted.stage2Threshold) state.world.elroy.stage = 2;
  else if (state.world.pelletsRemaining <= elroyAdjusted.stage1Threshold) state.world.elroy.stage = 1;
  else state.world.elroy.stage = 0;
  void computeElroyStage;

  updatePlayer(state, events, speeds);
  applyScoreEvents(state, events);
  handlePelletEvents(state, events);

  for (const ghost of state.world.ghosts) {
    updateGhost(ghost, state.world, meta, speeds);
  }

  // Collision (post-movement)
  const col = detectCollision(state.world.player, state.world.ghosts);
  if (col.kind === 'eaten') {
    state.world.ghostChain += 1;
    events.push({ kind: 'GhostEaten', chain: state.world.ghostChain });
    col.ghost.mode = { kind: 'eyes', targetTile: { ...meta.penInteriorTile } };
    col.ghost.stepAccumulator = 0;
    applyScoreEvents(state, events);
  } else if (col.kind === 'caught') {
    events.push({ kind: 'PlayerCaught' });
    onPlayerCaught(state);
    return;
  }

  // Fruit spawn + TTL
  const spawn = tickFruitSpawn(
    state.world.fruitSpawn,
    state.world.level,
    state.world.pelletsEaten,
    meta,
    state.world.fruit,
  );
  if (spawn.spawnedFruit) state.world.fruit = spawn.spawnedFruit;
  state.world.fruit = tickFruitTtl(state.world.fruit);

  // Fruit eating
  if (state.world.fruit) {
    const f = state.world.fruit;
    if (state.world.player.tile.x === f.tile.x && state.world.player.tile.y === f.tile.y) {
      events.push({ kind: 'FruitEaten', tile: { ...f.tile }, score: f.score });
      state.hud.earnedFruits = [f.kind, ...state.hud.earnedFruits].slice(0, 7);
      state.world.fruit = null;
      applyScoreEvents(state, events);
    }
  }

  if (tickForceExitTimer(state.world.penExit, state.world.ghosts)) {
    const next = firstGhostInPenInOrder(state.world.ghosts);
    if (next) releaseGhostFromPen(state.world, next);
  }
}

function updatePlayer(
  state: GameState,
  events: GameEvent[],
  speeds: LevelSpeeds,
): void {
  const p = state.world.player;
  if (!p.alive) return;

  if (p.framesUntilNextMove > 0) {
    p.framesUntilNextMove -= 1;
    return;
  }

  attemptPlayerTurn(state);
  if (p.direction === 'none') return;

  const speed = state.world.frightened ? speeds.playerWithPower : speeds.playerNormal;
  applyTickMovement(p, state.world.maze, speed, true);
  eatAtCurrentTile(state, events);
}

function attemptPlayerTurn(state: GameState): void {
  const p = state.world.player;
  const q = p.queuedDirection;
  if (q === 'none' || q === p.direction) return;

  if (isOppositeDirection(q, p.direction)) {
    p.direction = q;
    p.queuedDirection = 'none';
    return;
  }
  const centered = p.subPixel.x === 4 && p.subPixel.y === 4;
  if (!centered) return;
  if (canStepInto(state.world.maze, p.tile, q)) {
    p.direction = q;
    p.queuedDirection = 'none';
  }
}

function eatAtCurrentTile(state: GameState, events: GameEvent[]): void {
  const p = state.world.player;
  if (p.subPixel.x !== 4 || p.subPixel.y !== 4) return;
  const row = state.world.maze.tiles[p.tile.y];
  if (!row) return;
  const tile = row[p.tile.x];
  if (!tile || tile.kind !== 'path') return;

  if (tile.hasPellet) {
    tile.hasPellet = false;
    state.world.pelletsRemaining -= 1;
    state.world.pelletsEaten += 1;
    events.push({ kind: 'PelletEaten', tile: { ...p.tile } });
    p.framesUntilNextMove = PELLET_EAT_PAUSE_FRAMES;
  }
  if (tile.hasPowerPellet) {
    tile.hasPowerPellet = false;
    state.world.powerPelletsRemaining -= 1;
    events.push({ kind: 'PowerPelletEaten', tile: { ...p.tile } });
    p.framesUntilNextMove = POWER_PELLET_EAT_PAUSE_FRAMES;
    triggerFrightened(state);
  }
}

function triggerFrightened(state: GameState): void {
  const diffMod = getDifficultyModifiers(state.settings.difficulty);
  const base = getFrightenedDurationFrames(state.world.level);
  const dur = Math.floor(base * diffMod.frightenedDurationMultiplier);
  if (dur <= 0) {
    // High levels: ghosts do not become vulnerable; still flash briefly via flashing=true.
    state.world.frightened = { framesRemaining: 0, flashing: true };
    state.world.ghostChain = 0;
    return;
  }
  state.world.frightened = { framesRemaining: dur, flashing: false };
  state.world.ghostChain = 0;
  for (const g of state.world.ghosts) {
    if (g.mode.kind === 'scatter' || g.mode.kind === 'chase') {
      g.mode = { kind: 'frightened', framesRemaining: dur, flashing: false };
      g.reverseScheduled = true;
    }
  }
}

function endFrightened(state: GameState): void {
  state.world.frightened = null;
  for (const g of state.world.ghosts) {
    if (g.mode.kind === 'frightened') {
      g.mode =
        state.world.modeCycle.currentMode === 'scatter' ? { kind: 'scatter' } : { kind: 'chase' };
    }
  }
}

function handlePelletEvents(state: GameState, events: GameEvent[]): void {
  for (const event of events) {
    if (event.kind !== 'PelletEaten' && event.kind !== 'PowerPelletEaten') continue;
    const { releaseGhost } = penOnPelletEaten(state.world.penExit, state.world.ghosts);
    if (releaseGhost) releaseGhostFromPen(state.world, releaseGhost);
  }
}

function releaseGhostFromPen(world: World, kind: GhostKind): void {
  const ghost = world.ghosts.find((g) => g.kind === kind);
  if (!ghost || ghost.mode.kind !== 'inPen') return;
  ghost.tile = { x: 13, y: 11 };
  ghost.subPixel = { x: 4, y: 4 };
  ghost.direction = 'left';
  ghost.mode =
    world.modeCycle.currentMode === 'scatter' ? { kind: 'scatter' } : { kind: 'chase' };
  ghost.stepAccumulator = 0;
}

function updateGhost(
  ghost: Ghost,
  world: World,
  meta: MazeMeta,
  speeds: LevelSpeeds,
): void {
  if (ghost.mode.kind === 'inPen') return;

  if (ghost.mode.kind === 'eyes') {
    advanceEyes(ghost, world, meta, speeds);
    return;
  }

  if (ghost.reverseScheduled) {
    ghost.direction = reverseDirection(ghost.direction);
    ghost.reverseScheduled = false;
  }

  // Sync to mode-cycle if scatter/chase
  if (ghost.mode.kind === 'scatter' || ghost.mode.kind === 'chase') {
    if (world.modeCycle.currentMode === 'scatter' && ghost.mode.kind !== 'scatter') {
      ghost.mode = { kind: 'scatter' };
    } else if (world.modeCycle.currentMode === 'chase' && ghost.mode.kind !== 'chase') {
      ghost.mode = { kind: 'chase' };
    }
  }

  // Determine target
  if (ghost.mode.kind === 'scatter') {
    ghost.target = computeScatterTarget(ghost.kind, meta);
  } else if (ghost.mode.kind === 'chase') {
    const blinky = world.ghosts.find((g) => g.kind === 'blinky');
    const blinkyTile = blinky?.tile ?? world.player.tile;
    ghost.target = computeChaseTarget(
      ghost.kind,
      ghost.tile,
      world.player.tile,
      world.player.direction,
      blinkyTile,
      meta,
    );
  }

  const speed = ghostCurrentSpeed(ghost, world, speeds);
  const result = applyTickMovement(ghost, world.maze, speed, true);

  if (result.passedThroughCenter) {
    if (ghost.mode.kind === 'frightened') {
      ghost.direction = chooseFrightenedDirection(ghost, world);
    } else {
      ghost.direction = chooseGhostDirection(
        world.maze,
        ghost.tile,
        ghost.direction,
        ghost.target,
        false,
      );
    }
  }
}

function ghostCurrentSpeed(ghost: Ghost, world: World, speeds: LevelSpeeds): number {
  if (ghost.mode.kind === 'frightened') return speeds.ghostFrightened;
  const onTunnel = isTunnelTile(getTile(world.maze, ghost.tile.x, ghost.tile.y));
  if (onTunnel) return speeds.ghostTunnel;
  if (ghost.kind === 'blinky') {
    if (world.elroy.stage === 2) return speeds.elroy2;
    if (world.elroy.stage === 1) return speeds.elroy1;
  }
  return speeds.ghostNormal;
}

function chooseFrightenedDirection(ghost: Ghost, world: World): import('../types').Direction {
  const opposite = reverseDirection(ghost.direction);
  const candidates: import('../types').Direction[] = [];
  for (const d of ['up', 'left', 'down', 'right'] as const) {
    if (d === opposite) continue;
    // Frightened uses ghost walkability without pen access.
    const v = dirVecLocal(d);
    const next = { x: ghost.tile.x + v.x, y: ghost.tile.y + v.y };
    const wrapped = {
      x: ((next.x % world.maze.width) + world.maze.width) % world.maze.width,
      y: next.y,
    };
    const tile = getTile(world.maze, wrapped.x, wrapped.y);
    if (isWalkableForGhost(tile, false)) candidates.push(d);
  }
  if (candidates.length === 0) return opposite;
  // Pseudo-random based on tile to avoid using a seed here; deterministic for testing.
  const idx = Math.abs(ghost.tile.x * 31 + ghost.tile.y * 17) % candidates.length;
  return candidates[idx] ?? ghost.direction;
}

function dirVecLocal(d: import('../types').Direction): { x: number; y: number } {
  switch (d) {
    case 'up':
      return { x: 0, y: -1 };
    case 'down':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
    case 'none':
      return { x: 0, y: 0 };
  }
}

function advanceEyes(ghost: Ghost, world: World, meta: MazeMeta, speeds: LevelSpeeds): void {
  if (ghost.mode.kind !== 'eyes') return;
  ghost.target = { ...meta.penInteriorTile };
  const speed = speeds.ghostInEyes;
  applyTickMovement(ghost, world.maze, speed, false);
  if (
    ghost.tile.x === meta.penInteriorTile.x &&
    ghost.tile.y === meta.penInteriorTile.y &&
    ghost.subPixel.x === 4 &&
    ghost.subPixel.y === 4
  ) {
    ghost.mode = { kind: 'inPen', framesUntilLeave: EYES_RESPAWN_DELAY_FRAMES };
    queueGhostRelease(world, ghost.kind);
    return;
  }
  // Eyes ignore wall enforcement; still choose direction toward target at center.
  if (ghost.subPixel.x === 4 && ghost.subPixel.y === 4) {
    ghost.direction = chooseGhostDirection(world.maze, ghost.tile, ghost.direction, ghost.target, true);
  }
}

function queueGhostRelease(world: World, kind: GhostKind): void {
  // Re-emerge after a brief delay by piggy-backing on the force-exit timer.
  void world;
  void kind;
}

function applyScoreEvents(state: GameState, events: GameEvent[]): void {
  let scoreState = {
    score: state.hud.score,
    extraLifeAwarded: state.hud.extraLifeAwarded,
  };
  for (const event of events) {
    const { state: next, awardedExtraLife } = applyEventToScore(scoreState, event);
    scoreState = next;
    if (awardedExtraLife) {
      state.hud.lives += 1;
    }
  }
  state.hud.score = scoreState.score;
  state.hud.extraLifeAwarded = scoreState.extraLifeAwarded;
  if (state.hud.score > state.hud.highScore) {
    state.hud.highScore = state.hud.score;
  }
}

function onPlayerCaught(state: GameState): void {
  state.world.player.alive = false;
  state.world.player.deathAnimFrame = 0;
  state.world.framesUntilRespawn = DEATH_ANIM_FRAMES;
  state.world.frightened = null;
}

function handleRespawnOrGameOver(state: GameState): void {
  state.hud.lives -= 1;
  if (state.hud.lives <= 0) {
    if (state.world.speedrun.enabled && state.world.speedrun.status === 'running') {
      state.world.speedrun.status = 'dnf';
    }
    state.screen = { kind: 'gameOver', framesUntilAttract: 5 * FIXED_FPS };
    return;
  }
  // Respawn: reset player + all ghosts to home; activate global counter for the rest of the level.
  resetPlayer(
    state.world.player,
    state.world.maze.meta.playerStartTile,
    state.world.maze.meta.playerStartDirection,
  );
  for (const g of state.world.ghosts) resetGhost(g, state.world.maze.meta);
  activateGlobalCounter(state.world.penExit);
  state.screen = { kind: 'ready', framesRemaining: 2 * FIXED_FPS };
}

function handleLevelCleared(state: GameState): void {
  const justFinished = state.hud.level;
  state.hud.level += 1;
  if (state.world.speedrun.enabled && state.world.speedrun.status === 'running') {
    state.world.speedrun.levelsCleared += 1;
    if (state.world.speedrun.levelsCleared >= state.world.speedrun.levelsToClear) {
      state.world.speedrun.status = 'done';
    }
  }
  const cutsceneId = cutsceneForCompletedLevel(justFinished);
  if (cutsceneId) {
    state.screen = { kind: 'cutscene', id: cutsceneId, framesRemaining: CUTSCENE_FRAMES };
    return;
  }
  const fresh = createInitialWorld(findMazeDef(state.settings.selectedMazeId).factory, state.hud.level, state.settings.speedrunEnabled);
  fresh.fruit = null;
  state.world = fresh;
  state.screen = { kind: 'ready', framesRemaining: 2 * FIXED_FPS };
}

function tickCutscene(state: GameState, input: InputState): void {
  if (state.screen.kind !== 'cutscene') return;
  state.screen.framesRemaining -= 1;
  if (state.screen.framesRemaining <= 0 || input.actions.has('confirm')) {
    const fresh = createInitialWorld(findMazeDef(state.settings.selectedMazeId).factory, state.hud.level, state.settings.speedrunEnabled);
    state.world = fresh;
    state.screen = { kind: 'ready', framesRemaining: 2 * FIXED_FPS };
  }
}

function restartGame(state: GameState): void {
  state.hud.score = 0;
  state.hud.lives = 3;
  state.hud.level = 1;
  state.hud.extraLifeAwarded = false;
  state.hud.earnedFruits = [];
  state.world = createInitialWorld(findMazeDef(state.settings.selectedMazeId).factory, 1, state.settings.speedrunEnabled);
  state.screen = { kind: 'ready', framesRemaining: 2 * FIXED_FPS };
}
