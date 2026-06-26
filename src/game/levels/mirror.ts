import type { MazeTemplate } from '../maze';
import { parseMaze } from '../maze';
import { CLASSIC_TEMPLATE } from './classic';

function mirrorRow(row: string): string {
  return row.split('').reverse().join('');
}

const ROWS = CLASSIC_TEMPLATE.rows.map(mirrorRow);

export const MIRROR_TEMPLATE: MazeTemplate = {
  id: 'mirror',
  rows: ROWS,
  meta: {
    scatterCorners: {
      blinky: { x: 2, y: 0 },
      pinky: { x: 25, y: 0 },
      inky: { x: 0, y: 30 },
      clyde: { x: 27, y: 30 },
    },
    ghostHomeTiles: {
      blinky: { x: 14, y: 11 },
      pinky: { x: 14, y: 14 },
      inky: { x: 16, y: 14 },
      clyde: { x: 12, y: 14 },
    },
    penInteriorTile: { x: 14, y: 14 },
    penDoorTile: { x: 14, y: 12 },
    tunnelLeft: { x: 0, y: 14 },
    tunnelRight: { x: 27, y: 14 },
    fruitSpawnTile: { x: 14, y: 17 },
    playerStartTile: { x: 14, y: 23 },
    playerStartDirection: 'right',
  },
};

export function createMirrorMaze() {
  return parseMaze(MIRROR_TEMPLATE);
}
