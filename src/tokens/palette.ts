export const PALETTE = {
  void: '#0a0a0f',
  crtBlack: '#000000',

  cyan: '#21e6e6',
  magenta: '#ff3cac',
  yellow: '#ffe14d',
  green: '#39ff6a',

  red: '#ff2d4b',
  blue: '#3c6cff',
  orange: '#ff8a1e',
  purple: '#9d4edd',
  bone: '#f2f2f2',
  gray: '#3a3a4a',
} as const;

export const SEMANTIC = {
  player: PALETTE.yellow,
  enemy: PALETTE.magenta,
  danger: PALETTE.red,
  reward: PALETTE.bone,
  success: PALETTE.green,
} as const;

export const GHOST_COLORS = {
  blinky: PALETTE.red,
  pinky: PALETTE.magenta,
  inky: PALETTE.cyan,
  clyde: PALETTE.orange,
} as const;

export const COLOR_BLIND_GHOSTS = {
  blinky: '#d55e00',
  pinky: '#cc79a7',
  inky: '#0072b2',
  clyde: '#e69f00',
} as const;

export const FRIGHTENED_COLOR = PALETTE.blue;
export const FRIGHTENED_FLASH_COLOR = PALETTE.bone;
export const EYES_COLOR = PALETTE.bone;
