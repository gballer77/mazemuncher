import type { Maze } from '../maze';
import { CLASSIC_TEMPLATE, createClassicMaze } from './classic';
import { MIRROR_TEMPLATE, createMirrorMaze } from './mirror';
import { TIGHT_TEMPLATE, createTightMaze } from './tight';

export type MazeDef = {
  id: string;
  label: string;
  factory: () => Maze;
  description: string;
};

export const MAZE_REGISTRY: readonly MazeDef[] = [
  {
    id: CLASSIC_TEMPLATE.id,
    label: 'CLASSIC',
    factory: createClassicMaze,
    description: 'The original layout',
  },
  {
    id: MIRROR_TEMPLATE.id,
    label: 'MIRROR',
    factory: createMirrorMaze,
    description: 'Classic, flipped left/right',
  },
  {
    id: TIGHT_TEMPLATE.id,
    label: 'TIGHT',
    factory: createTightMaze,
    description: 'Closer corridors, tighter chase',
  },
];

export function findMazeDef(id: string): MazeDef {
  return MAZE_REGISTRY.find((m) => m.id === id) ?? MAZE_REGISTRY[0]!;
}
