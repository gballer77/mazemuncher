export const TILE = 8;
export const LOGICAL_WIDTH = 224;
export const LOGICAL_HEIGHT = 288;
export const COLS = LOGICAL_WIDTH / TILE;
export const ROWS = LOGICAL_HEIGHT / TILE;

export const FIXED_FPS = 60;
export const FIXED_DT_MS = 1000 / FIXED_FPS;
export const MAX_CATCH_UP_STEPS = 5;

export const STARTING_LIVES = 3;
export const EXTRA_LIFE_SCORE = 10_000;

export const POINTS_PER_PELLET = 10;
export const POINTS_PER_POWER_PELLET = 50;

export const POWER_PELLET_TOTAL = 4;
export const PELLET_TOTAL = 240;

export const PELLET_EAT_PAUSE_FRAMES = 1;
export const POWER_PELLET_EAT_PAUSE_FRAMES = 3;

export const FRUIT_FIRST_THRESHOLD = 70;
export const FRUIT_SECOND_THRESHOLD = 170;
export const FRUIT_TTL_FRAMES = 10 * FIXED_FPS;

export const HUD_TOP_ROWS = 3;
export const HUD_BOTTOM_ROWS = 2;

export const ATTRACT_IDLE_THRESHOLD_FRAMES = 10 * FIXED_FPS;

export const STORAGE_KEY = 'maze-muncher:save:v1';
export const SCHEMA_VERSION = 1;

export const DEBUG_FPS_OVERLAY = false;
