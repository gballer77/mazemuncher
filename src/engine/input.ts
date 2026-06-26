import type { Action, Direction, InputState } from '../types';

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};

const KEY_TO_ACTION: Record<string, Action> = {
  Escape: 'pause',
  KeyP: 'pause',
  Enter: 'confirm',
  Space: 'confirm',
  KeyM: 'back',
};

const START_KEYS = new Set([
  'Enter',
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
]);

export type InputController = {
  state: InputState;
  endFrame: () => void;
  setDirection: (direction: Direction) => void;
  pressAction: (action: Action) => void;
  dispose: () => void;
};

export function createKeyboardInput(target: EventTarget = window): InputController {
  const state: InputState = {
    direction: 'none',
    actions: new Set(),
  };

  const handleKeyDown = (raw: Event): void => {
    if (!(raw instanceof KeyboardEvent)) return;
    if (raw.repeat) return;

    const dir = KEY_TO_DIRECTION[raw.code];
    if (dir) {
      state.direction = dir;
      raw.preventDefault?.();
    }
    const action = KEY_TO_ACTION[raw.code];
    if (action) {
      state.actions.add(action);
    }
    if (START_KEYS.has(raw.code)) {
      state.actions.add('start');
    }
  };

  target.addEventListener('keydown', handleKeyDown as EventListener);

  return {
    state,
    endFrame: (): void => {
      state.actions.clear();
    },
    setDirection: (direction: Direction): void => {
      state.direction = direction;
    },
    pressAction: (action: Action): void => {
      state.actions.add(action);
    },
    dispose: (): void => {
      target.removeEventListener('keydown', handleKeyDown as EventListener);
    },
  };
}

export const KEY_MAP = {
  directions: KEY_TO_DIRECTION,
  actions: KEY_TO_ACTION,
  startKeys: START_KEYS,
} as const;
