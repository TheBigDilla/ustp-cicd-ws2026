
export const COLUMNS = 10;
export const ROWS = 20;

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L' | 'B' | 'G';
export type Matrix = number[][];
export type IceCell = {
  type: PieceType;
  remainingClears: number;
  bonus?: true;
};
export type BonusCell = {
  type: PieceType;
  bonus: true;
};
export type BoardCell = PieceType | IceCell | BonusCell | null;
export type Board = BoardCell[][];
export type ClearParticle = {
  type: PieceType;
  x: number;
  y: number;
  vx: number;
  vy: number;
};
export type ClearedLine = {
  y: number;
  cells: PieceType[];
};
export type Piece = {
  type: PieceType;
  matrix: Matrix;
  x: number;
  y: number;
};

export const LOCK_DELAY_MS = 500;
export const GRAVITY_FLIP_LINE_INTERVAL = 10;
export const SHAPESHIFT_INTERVAL_MS = 1000;
export const RISING_ROW_INTERVAL_MS = 30_000;
export const WIND_INTERVAL_MS = 20_000;
export const WIND_WARNING_MS = 2000;
export const SLOW_MOTION_DURATION_MS = 10_000;
export const BOMB_SPAWN_CHANCE = 0.05;
export const ICE_CELL_SPAWN_CHANCE = 0.12;
export const ICE_CELL_DURABILITY = 2;
export const BONUS_ITEM_SPAWN_CHANCE = 0.06;
export const BOSS_LEVEL_INTERVAL = 5;

export function getDropInterval(level: number, slowMotion = false): number {
  const interval = Math.max(90, 800 - (level - 1) * 65);
  return slowMotion ? interval * 2 : interval;
}

export function crossesBossLevelMilestone(
  previousLevel: number,
  currentLevel: number,
): boolean {
  return Math.floor(currentLevel / BOSS_LEVEL_INTERVAL)
    > Math.floor(previousLevel / BOSS_LEVEL_INTERVAL);
}

export function shouldSpawnBomb(randomValue: number): boolean {
  return randomValue >= 0 && randomValue < BOMB_SPAWN_CHANCE;
}

export function shouldSpawnIceCell(randomValue: number): boolean {
  return randomValue >= 0 && randomValue < ICE_CELL_SPAWN_CHANCE;
}

export function createIceCell(type: PieceType, bonus = false): IceCell {
  return {
    type,
    remainingClears: ICE_CELL_DURABILITY,
    ...(bonus ? { bonus: true as const } : {}),
  };
}

export function createBonusCell(type: PieceType): BonusCell {
  return { type, bonus: true };
}

export function isIceCell(cell: BoardCell): cell is IceCell {
  return typeof cell === 'object' && cell !== null && 'remainingClears' in cell;
}

export function isBonusCell(
  cell: BoardCell,
): cell is (IceCell | BonusCell) & { bonus: true } {
  return typeof cell === 'object' && cell !== null && cell.bonus === true;
}

export function shouldSpawnBonusItem(randomValue: number): boolean {
  return randomValue >= 0 && randomValue < BONUS_ITEM_SPAWN_CHANCE;
}

export function clearCompletedLines(
  board: Board,
): { board: Board; clearedLines: ClearedLine[]; collectedBonusItems: number } {
  const clearedLines: ClearedLine[] = [];
  const remainingRows: Board[number][] = [];
  let collectedBonusItems = 0;

  board.forEach((row, y) => {
    if (!row.every((cell) => cell !== null)) {
      remainingRows.push(row);
      return;
    }

    clearedLines.push({
      y,
      cells: row.map((cell) =>
        isIceCell(cell) || isBonusCell(cell) ? cell.type : cell as PieceType,
      ),
    });
    collectedBonusItems += row.filter((cell) =>
      isBonusCell(cell) && (!isIceCell(cell) || cell.remainingClears <= 1),
    ).length;

    const crackedRow = row.map((cell) => {
      if (!isIceCell(cell)) return null;
      if (cell.remainingClears <= 1) return null;
      return { ...cell, remainingClears: cell.remainingClears - 1 };
    });

    if (crackedRow.some((cell) => cell !== null)) remainingRows.push(crackedRow);
  });

  return {
    board: [
      ...Array.from(
        { length: ROWS - remainingRows.length },
        () => Array<BoardCell>(COLUMNS).fill(null),
      ),
      ...remainingRows,
    ],
    clearedLines,
    collectedBonusItems,
  };
}

export type GravityDirection = 1 | -1;

export function getGravityDirection(reversed: boolean): GravityDirection {
  return reversed ? -1 : 1;
}

export function getGravitySpawnY(
  pieceHeight: number,
  reversed: boolean,
): number {
  return reversed ? ROWS - pieceHeight : 0;
}

export function crossesGravityFlipMilestone(
  previousLines: number,
  currentLines: number,
): boolean {
  return Math.floor(currentLines / GRAVITY_FLIP_LINE_INTERVAL)
    > Math.floor(previousLines / GRAVITY_FLIP_LINE_INTERVAL);
}

export function formatPlayTime(elapsedMs: number): string {
  const totalSeconds = Math.floor(Math.max(0, elapsedMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getLinesPerMinute(lines: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.max(0, lines) * 60_000 / elapsedMs;
}

export function updateLockDelay(
  grounded: boolean,
  startedAt: number | null,
  now: number,
  delayMs = LOCK_DELAY_MS,
): { startedAt: number | null; shouldLock: boolean } {
  if (!grounded) return { startedAt: null, shouldLock: false };

  const groundedAt = startedAt ?? now;

  return {
    startedAt: groundedAt,
    shouldLock: now - groundedAt >= delayMs,
  };
}

export function getComboBonus(combo: number, level: number): number {
  return Math.max(0, combo - 1) * 50 * level;
}

export function getNextCombo(combo: number, clearedLines: number): number {
  return clearedLines > 0 ? combo + 1 : 0;
}

export function createLineClearParticles(
  lines: ClearedLine[],
  random: () => number = Math.random,
): ClearParticle[] {
  return lines.flatMap(({ y, cells }) =>
    cells.map((type, x) => ({
      type,
      x: x + random(),
      y: y + random(),
      vx: (random() - 0.5) * 4,
      vy: random(),
    })),
  );
}

export function createSeededRandom(seed: string): () => number {
  let state = 2166136261;

  for (let index = 0; index < seed.length; index++) {
    state = Math.imul(state ^ seed.charCodeAt(index), 16777619);
  }

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export const SHAPES: Record<Exclude<PieceType, 'B' | 'G'>, Matrix> = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
};

export function getPieceShape(type: PieceType): Matrix {
  if (type === 'B') return [[1]];
  if (type === 'G') return [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
  return SHAPES[type];
}

export function createBoard(): Board {
  return Array.from(
    { length: ROWS },
    () => Array<BoardCell>(COLUMNS).fill(null),
  );
}

export function raiseBoard(board: Board, gapX: number): boolean {
  if (board[0].some((cell) => cell !== null)) return true;

  board.shift();
  const row = Array<BoardCell>(COLUMNS).fill('J');
  row[gapX] = null;
  board.push(row);
  return false;
}

export function pushPiece(
  piece: Piece,
  board: Board,
  direction: -1 | 1,
  gravityDirection: GravityDirection = 1,
): Piece {
  if (collision(piece, board, direction, 0, piece.matrix, gravityDirection)) {
    return piece;
  }

  return { ...piece, x: piece.x + direction };
}

export function createPiece(type: PieceType): Piece {
  const matrix = getPieceShape(type).map((row) => [...row]);

  return {
    type,
    matrix,
    x: Math.floor((COLUMNS - matrix[0].length) / 2),
    y: 0,
  };
}

export function shapeshiftPiece(
  piece: Piece,
  board: Board,
  random: () => number = Math.random,
  gravityDirection: GravityDirection = 1,
): Piece {
  const alternatives = (Object.keys(SHAPES) as (keyof typeof SHAPES)[])
    .filter((type) => type !== piece.type);
  const type = alternatives[Math.floor(random() * alternatives.length)];
  const matrix = SHAPES[type].map((row) => [...row]);
  const candidate: Piece = {
    type,
    matrix,
    x: piece.x + Math.floor((piece.matrix[0].length - matrix[0].length) / 2),
    y: piece.y + Math.floor((piece.matrix.length - matrix.length) / 2),
  };

  return collision(candidate, board, 0, 0, matrix, gravityDirection)
    ? piece
    : candidate;
}

export function clearBombArea(
  board: Board,
  centerX: number,
  centerY: number,
): number {
  let cleared = 0;

  for (
    let y = Math.max(0, centerY - 1);
    y <= Math.min(ROWS - 1, centerY + 1);
    y++
  ) {
    for (
      let x = Math.max(0, centerX - 1);
      x <= Math.min(COLUMNS - 1, centerX + 1);
      x++
    ) {
      if (board[y][x] !== null) {
        board[y][x] = null;
        cleared++;
      }
    }
  }

  return cleared;
}

export function clearBottomRow(board: Board): number {
  const bottomRow = board[ROWS - 1];
  const cleared = bottomRow.filter((cell) => cell !== null).length;
  board[ROWS - 1] = Array<BoardCell>(COLUMNS).fill(null);
  return cleared;
}

export function rotate(matrix: Matrix): Matrix {
  return matrix[0].map((_, column) =>
    matrix.map((row) => row[column]).reverse(),
  );
}

export function collision(
  piece: Piece,
  board: Board,
  dx = 0,
  dy = 0,
  matrix = piece.matrix,
  gravityDirection: GravityDirection = 1,
): boolean {
  return matrix.some((row, rowIndex) =>
    row.some((value, columnIndex) => {
      if (!value) return false;

      const x = piece.x + columnIndex + dx;
      const y = piece.y + rowIndex + dy;

      return (
        x < 0 ||
        x >= COLUMNS ||
        y >= ROWS ||
        (gravityDirection === -1 && y < 0) ||
        (y >= 0 && board[y][x] !== null)
      );
    }),
  );
}

export function getGhostY(
  piece: Piece,
  board: Board,
  enabled = true,
  gravityDirection: GravityDirection = 1,
): number | null {
  if (!enabled) return null;

  let ghostY = piece.y;

  while (!collision(
    piece,
    board,
    0,
    ghostY - piece.y + gravityDirection,
    piece.matrix,
    gravityDirection,
  )) {
    ghostY += gravityDirection;
  }

  return ghostY;
}
