import { COLUMNS, ROWS } from './game-logic';
import type { Board } from './game-logic';

export type Wanderer = {
  x: number;
  y: number;
  direction: -1 | 1;
};

export type ExitDoor = {
  x: number;
  y: number;
};

export const WANDERER_STEP_INTERVAL_MS = 350;

export function createWanderer(): Wanderer {
  return { x: 0, y: ROWS - 1, direction: 1 };
}

export function createExitDoor(
  random: () => number,
  avoid?: Pick<Wanderer, 'x' | 'y'>,
): ExitDoor {
  const door = { x: random() < 0.5 ? 0 : COLUMNS - 1, y: ROWS - 1 };

  if (avoid?.x === door.x && avoid.y === door.y) {
    door.x = door.x === 0 ? COLUMNS - 1 : 0;
  }

  return door;
}

export function hasReachedExit(wanderer: Wanderer, door: ExitDoor): boolean {
  return wanderer.x === door.x && wanderer.y === door.y;
}

export function stepWanderer(wanderer: Wanderer, board: Board): Wanderer {
  if (wanderer.y < ROWS - 1 && board[wanderer.y + 1][wanderer.x] === null) {
    return { ...wanderer, y: wanderer.y + 1 };
  }

  const nextX = wanderer.x + wanderer.direction;

  if (nextX < 0 || nextX >= COLUMNS) {
    return { ...wanderer, direction: wanderer.direction === 1 ? -1 : 1 };
  }

  if (board[wanderer.y][nextX] !== null) {
    if (wanderer.y > 0 && board[wanderer.y - 1][nextX] === null) {
      return { ...wanderer, x: nextX, y: wanderer.y - 1 };
    }

    return { ...wanderer, direction: wanderer.direction === 1 ? -1 : 1 };
  }

  return { ...wanderer, x: nextX };
}
