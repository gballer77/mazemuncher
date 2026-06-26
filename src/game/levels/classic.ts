import type { MazeTemplate } from '../maze';
import { parseMaze } from '../maze';

// 28 columns × 31 rows.
// Characters:  # wall  . pellet  o power pellet  ' ' path  T tunnel  - pen door  _ pen interior  F fruit spawn
const ROWS: readonly string[] = [
  '############################',
  '#............##............#',
  '#.####.#####.##.#####.####.#',
  '#o####.#####.##.#####.####o#',
  '#.####.#####.##.#####.####.#',
  '#..........................#',
  '#.####.##.########.##.####.#',
  '#.####.##.########.##.####.#',
  '#......##....##....##......#',
  '######.##### ## #####.######',
  '     #.##### ## #####.#     ',
  '     #.##          ##.#     ',
  '     #.## ###--### ##.#     ',
  '######.## #______# ##.######',
  'T     .   #______#   .     T',
  '######.## #______# ##.######',
  '     #.## ######## ##.#     ',
  '     #.##    F     ##.#     ',
  '     #.## ######## ##.#     ',
  '######.## ######## ##.######',
  '#............##............#',
  '#.####.#####.##.#####.####.#',
  '#.####.#####.##.#####.####.#',
  '#o..##.......  .......##..o#',
  '###.##.##.########.##.##.###',
  '###.##.##.########.##.##.###',
  '#......##....##....##......#',
  '#.##########.##.##########.#',
  '#.##########.##.##########.#',
  '#..........................#',
  '############################',
];

export const CLASSIC_TEMPLATE: MazeTemplate = {
  id: 'classic',
  rows: ROWS,
  meta: {
    scatterCorners: {
      blinky: { x: 25, y: 0 },
      pinky: { x: 2, y: 0 },
      inky: { x: 27, y: 30 },
      clyde: { x: 0, y: 30 },
    },
    ghostHomeTiles: {
      blinky: { x: 13, y: 11 },
      pinky: { x: 13, y: 14 },
      inky: { x: 11, y: 14 },
      clyde: { x: 15, y: 14 },
    },
    penInteriorTile: { x: 13, y: 14 },
    penDoorTile: { x: 13, y: 12 },
    tunnelLeft: { x: 0, y: 14 },
    tunnelRight: { x: 27, y: 14 },
    fruitSpawnTile: { x: 13, y: 17 },
    playerStartTile: { x: 13, y: 23 },
    playerStartDirection: 'left',
  },
};

export function createClassicMaze() {
  return parseMaze(CLASSIC_TEMPLATE);
}
