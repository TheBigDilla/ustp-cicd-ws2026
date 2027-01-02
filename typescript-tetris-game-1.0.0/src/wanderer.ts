import { COLUMNS, ROWS, isBonusCell, isIceCell } from './game-logic';
import type { Board, Piece } from './game-logic';

export type Wanderer = {
  x: number;
  y: number;
  direction: -1 | 1;
};

export type ExitDoor = {
  x: number;
  y: number;
};

export type WandererHealth = {
  lives: number;
  fallDistance: number;
  fallDamageApplied: boolean;
};

export type WandererStep = {
  wanderer: Wanderer;
  health: WandererHealth;
  lostLife: boolean;
};

export const WANDERER_STEP_INTERVAL_MS = 350;
export const WANDERER_MAX_LIVES = 3;
export const WANDERER_SAFE_FALL_CELLS = 3;
export const WANDERER_STAGE_SCORE = 1000;
export const WANDERER_SURPRISE_DURATION_MS = 450;

export function createWandererHealth(): WandererHealth {
  return {
    lives: WANDERER_MAX_LIVES,
    fallDistance: 0,
    fallDamageApplied: false,
  };
}

export function createWanderer(): Wanderer {
  return { x: 0, y: ROWS - 1, direction: 1 };
}

export function createExitDoor(
  random: () => number,
  avoid?: Pick<Wanderer, 'x' | 'y'>,
  stage = 1,
): ExitDoor {
  const stageHeight = Math.min(ROWS, Math.max(1, Math.floor(stage)));
  const door = {
    x: random() < 0.5 ? 0 : COLUMNS - 1,
    y: ROWS - stageHeight,
  };

  if (avoid?.x === door.x && avoid.y === door.y) {
    door.x = door.x === 0 ? COLUMNS - 1 : 0;
  }

  return door;
}

export function getWandererStageReward(stage: number): number {
  return stage * WANDERER_STAGE_SCORE;
}

export function hasReachedExit(wanderer: Wanderer, door: ExitDoor): boolean {
  return wanderer.x === door.x && wanderer.y === door.y;
}

export function hasClearedPathBelowWanderer(
  wanderer: Wanderer,
  board: Board,
  clearedRows: readonly number[],
): boolean {
  const supportY = wanderer.y + 1;
  return supportY < ROWS
    && clearedRows.includes(supportY)
    && board[supportY][wanderer.x] === null;
}

export function collectWandererGems(wanderer: Wanderer, board: Board): number {
  let collected = 0;

  for (const y of [wanderer.y, wanderer.y + 1]) {
    const cell = board[y]?.[wanderer.x];
    if (!isBonusCell(cell)) continue;

    board[y][wanderer.x] = isIceCell(cell)
      ? { type: cell.type, remainingClears: cell.remainingClears }
      : cell.type;
    collected += 1;
  }

  return collected;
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

export function advanceWanderer(
  wanderer: Wanderer,
  board: Board,
  health: WandererHealth,
): WandererStep {
  const nextWanderer = stepWanderer(wanderer, board);

  if (nextWanderer.y <= wanderer.y) {
    return {
      wanderer: nextWanderer,
      health: { ...health, fallDistance: 0, fallDamageApplied: false },
      lostLife: false,
    };
  }

  const fallDistance = health.fallDistance + nextWanderer.y - wanderer.y;
  const lostLife = fallDistance > WANDERER_SAFE_FALL_CELLS
    && !health.fallDamageApplied;

  return {
    wanderer: nextWanderer,
    health: {
      ...health,
      lives: lostLife ? Math.max(0, health.lives - 1) : health.lives,
      fallDistance,
      fallDamageApplied: health.fallDamageApplied || lostLife,
    },
    lostLife,
  };
}

export function pieceOverlapsWanderer(
  piece: Pick<Piece, 'x' | 'y' | 'matrix'>,
  wanderer: Wanderer,
): boolean {
  const pieceX = wanderer.x - piece.x;
  const pieceY = wanderer.y - piece.y;

  return Boolean(piece.matrix[pieceY]?.[pieceX]);
}

export function damageWanderer(health: WandererHealth): WandererHealth {
  return { ...health, lives: Math.max(0, health.lives - 1) };
}
