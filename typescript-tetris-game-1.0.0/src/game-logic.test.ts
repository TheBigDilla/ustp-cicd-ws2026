
import { describe, it, expect } from 'vitest';
import {
  COLUMNS,
  ROWS,
  SHAPES,
  BOSS_LEVEL_INTERVAL,
  crossesBossLevelMilestone,
  crossesGravityFlipMilestone,
  createBoard,
  createBonusCell,
  createIceCell,
  createPiece,
  createSeededRandom,
  clearCompletedLines,
  clearBombArea,
  clearBottomRow,
  createLineClearParticles,
  getComboBonus,
  getNextCombo,
  formatPlayTime,
  getLinesPerMinute,
  getGravityDirection,
  getGravitySpawnY,
  RISING_ROW_INTERVAL_MS,
  ICE_CELL_DURABILITY,
  ICE_CELL_SPAWN_CHANCE,
  BONUS_ITEM_SPAWN_CHANCE,
  SLOW_MOTION_DURATION_MS,
  getDropInterval,
  WIND_INTERVAL_MS,
  WIND_WARNING_MS,
  raiseBoard,
  pushPiece,
  SHAPESHIFT_INTERVAL_MS,
  shapeshiftPiece,
  updateLockDelay,
  rotate,
  collision,
  getGhostY,
  getPieceShape,
  shouldSpawnBomb,
  shouldSpawnIceCell,
  shouldSpawnBonusItem,
} from './game-logic';
import type { BoardCell } from './game-logic';
import { getSoundProfile } from './sound-effects';
import { TimedEventScheduler } from './timed-event-scheduler';

describe('TimedEventScheduler', () => {
  it('warns before triggering and schedules the next interval', () => {
    const warnings: (number | null)[] = [];
    let triggered = 0;
    const scheduler = new TimedEventScheduler([{
      id: 'test',
      intervalMs: 10_000,
      warningMs: 2000,
      enabled: () => true,
      onWarning: (secondsLeft) => warnings.push(secondsLeft),
      onTrigger: () => triggered++,
    }]);

    scheduler.update(7999);
    scheduler.update(8000);
    scheduler.update(9999);
    expect(warnings).toEqual([null, 2, 1]);
    expect(triggered).toBe(0);

    scheduler.update(10_000);
    scheduler.update(19_999);
    expect(triggered).toBe(1);
    scheduler.update(20_000);
    expect(triggered).toBe(2);
  });

  it('does not trigger disabled events and resets event deadlines', () => {
    let enabled = false;
    let triggered = 0;
    const scheduler = new TimedEventScheduler([{
      id: 'test',
      intervalMs: 1000,
      enabled: () => enabled,
      onTrigger: () => triggered++,
    }]);

    scheduler.update(5000);
    expect(triggered).toBe(0);
    enabled = true;
    scheduler.update(5000);
    expect(triggered).toBe(1);

    scheduler.resetEvent('test', 5000);
    scheduler.update(5999);
    expect(triggered).toBe(1);
    scheduler.update(6000);
    expect(triggered).toBe(2);

    scheduler.reset();
    scheduler.update(999);
    expect(triggered).toBe(2);
    scheduler.update(1000);
    expect(triggered).toBe(3);
  });
});

describe('createBoard', () => {
  it('creates a board with 20 rows and 10 columns', () => {
    const board = createBoard();

    expect(board).toHaveLength(ROWS);
    expect(board.every((row) => row.length === COLUMNS)).toBe(true);
  });

  it('initializes every cell as empty', () => {
    const board = createBoard();

    expect(board.every((row) => row.every((cell) => cell === null))).toBe(true);
  });
});

describe('rising rows', () => {
  it('pushes the stack up and adds a row with one gap at the bottom', () => {
    const board = createBoard();
    board[1][0] = 'T';

    expect(raiseBoard(board, 4)).toBe(false);
    expect(board[0][0]).toBe('T');
    expect(board[ROWS - 1][4]).toBeNull();
    expect(board[ROWS - 1].filter((cell) => cell === null)).toHaveLength(1);
    expect(board[ROWS - 1].filter((cell) => cell !== null)).toHaveLength(COLUMNS - 1);
    expect(RISING_ROW_INTERVAL_MS).toBe(30_000);
  });

  it('does not rise when occupied cells would be pushed off the top', () => {
    const board = createBoard();
    board[0][0] = 'T';
    const original = board.map((row) => [...row]);

    expect(raiseBoard(board, 4)).toBe(true);
    expect(board).toEqual(original);
  });
});

describe('wind', () => {
  it('pushes a piece one cell sideways when the path is clear', () => {
    const piece = createPiece('O');
    const pushed = pushPiece(piece, createBoard(), -1);

    expect(pushed.x).toBe(piece.x - 1);
    expect(piece.x).not.toBe(pushed.x);
    expect(WIND_INTERVAL_MS).toBe(20_000);
    expect(WIND_WARNING_MS).toBe(2000);
  });

  it('leaves a piece in place when the wind would cause a collision', () => {
    const piece = createPiece('O');
    piece.x = 0;

    expect(pushPiece(piece, createBoard(), -1)).toBe(piece);
  });
});

describe('ice cells', () => {
  it('spawns ice cells only within the configured random range', () => {
    expect(shouldSpawnIceCell(0)).toBe(true);
    expect(shouldSpawnIceCell(ICE_CELL_SPAWN_CHANCE - 0.001)).toBe(true);
    expect(shouldSpawnIceCell(ICE_CELL_SPAWN_CHANCE)).toBe(false);
    expect(shouldSpawnIceCell(-0.001)).toBe(false);
    expect(ICE_CELL_DURABILITY).toBe(2);
  });

  it('cracks on the first cleared line and breaks on the next', () => {
    const board = createBoard();
    board[ROWS - 1] = Array.from({ length: COLUMNS }, (_, x) =>
      x === 3 ? createIceCell('T') : 'J',
    );

    const firstClear = clearCompletedLines(board);

    expect(firstClear.clearedLines).toHaveLength(1);
    expect(firstClear.board[ROWS - 1][3]).toEqual({
      type: 'T',
      remainingClears: 1,
    });
    expect(firstClear.board[ROWS - 1].filter((cell) => cell !== null))
      .toHaveLength(1);

    firstClear.board[ROWS - 1] = firstClear.board[ROWS - 1].map((cell) =>
      cell === null ? 'J' : cell,
    );
    const secondClear = clearCompletedLines(firstClear.board);

    expect(secondClear.clearedLines).toHaveLength(1);
    expect(secondClear.board.every((row) => row.every((cell) => cell === null)))
      .toBe(true);
  });

  it('keeps cracked cells in order when multiple lines clear', () => {
    const board = createBoard();
    board[5] = Array<BoardCell>(COLUMNS).fill('J');
    board[10] = Array.from({ length: COLUMNS }, (_, x) =>
      x === 3 ? createIceCell('T') : 'J',
    );
    board[15][0] = 'L';

    const result = clearCompletedLines(board);

    expect(result.clearedLines.map(({ y }) => y)).toEqual([5, 10]);
    expect(result.board[10][3]).toEqual({
      type: 'T',
      remainingClears: 1,
    });
    expect(result.board[15][0]).toBe('L');
  });
});

describe('bonus items', () => {
  it('spawns hidden bonus items only within the configured random range', () => {
    expect(shouldSpawnBonusItem(0)).toBe(true);
    expect(shouldSpawnBonusItem(BONUS_ITEM_SPAWN_CHANCE - 0.001)).toBe(true);
    expect(shouldSpawnBonusItem(BONUS_ITEM_SPAWN_CHANCE)).toBe(false);
    expect(shouldSpawnBonusItem(-0.001)).toBe(false);
  });

  it('collects bonus items when their line is cleared', () => {
    const board = createBoard();
    board[ROWS - 1] = Array.from({ length: COLUMNS }, (_, x) =>
      x === 3 ? createBonusCell('T') : 'J',
    );

    const result = clearCompletedLines(board);

    expect(result.collectedBonusItems).toBe(1);
    expect(result.clearedLines[0].cells[3]).toBe('T');
    expect(result.board.every((row) => row.every((cell) => cell === null)))
      .toBe(true);
  });

  it('keeps a bonus hidden in ice until the ice cell breaks', () => {
    const board = createBoard();
    board[ROWS - 1] = Array.from({ length: COLUMNS }, (_, x) =>
      x === 3 ? createIceCell('T', true) : 'J',
    );

    const firstClear = clearCompletedLines(board);

    expect(firstClear.collectedBonusItems).toBe(0);
    expect(firstClear.board[ROWS - 1][3]).toEqual({
      type: 'T',
      remainingClears: 1,
      bonus: true,
    });

    firstClear.board[ROWS - 1] = firstClear.board[ROWS - 1].map((cell) =>
      cell === null ? 'J' : cell,
    );
    const secondClear = clearCompletedLines(firstClear.board);

    expect(secondClear.collectedBonusItems).toBe(1);
  });
});

describe('SHAPES', () => {
  it('contains all seven Tetris piece types', () => {
    expect(Object.keys(SHAPES).sort()).toEqual(
      ['I', 'J', 'L', 'O', 'S', 'T', 'Z'].sort(),
    );
  });

  it('defines the correct number of blocks for every piece', () => {
    for (const shape of Object.values(SHAPES)) {
      const blockCount = shape.flat().filter((cell) => cell === 1).length;
      expect(blockCount).toBe(4);
    }
  });
});

describe('boss pieces', () => {
  it('detects transitions into every fifth level', () => {
    expect(crossesBossLevelMilestone(4, 5)).toBe(true);
    expect(crossesBossLevelMilestone(9, 10)).toBe(true);
    expect(crossesBossLevelMilestone(5, 6)).toBe(false);
    expect(crossesBossLevelMilestone(4, 4)).toBe(false);
    expect(BOSS_LEVEL_INTERVAL).toBe(5);
  });

  it('creates a solid 3 by 3 boss without adding it to the regular bag shapes', () => {
    const boss = createPiece('G');

    expect(getPieceShape('G')).toEqual([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]);
    expect(boss.matrix).toEqual(getPieceShape('G'));
    expect(Object.keys(SHAPES)).toHaveLength(7);
  });
});

describe('createPiece', () => {
  it('creates a piece at the top of the board', () => {
    const piece = createPiece('T');

    expect(piece.type).toBe('T');
    expect(piece.y).toBe(0);
    expect(piece.matrix).toEqual(SHAPES.T);
  });

  it('centers pieces horizontally', () => {
    const piece = createPiece('I');

    expect(piece.x).toBe(3);
  });

  it('creates an independent matrix for each piece', () => {
    const first = createPiece('T');
    const second = createPiece('T');

    first.matrix[0][1] = 0;

    expect(second.matrix).toEqual(SHAPES.T);
  });
});

describe('shapeshiftPiece', () => {
  it('changes to a different shape while keeping the piece centered', () => {
    const piece = createPiece('I');

    const shifted = shapeshiftPiece(piece, createBoard(), () => 0);

    expect(shifted.type).toBe('O');
    expect(shifted.matrix).toEqual(SHAPES.O);
    expect(shifted.x).toBe(piece.x + 1);
    expect(shifted.y).toBe(-1);
    expect(SHAPESHIFT_INTERVAL_MS).toBe(1000);
  });

  it('keeps the original shape if the new shape would collide', () => {
    const piece = createPiece('I');
    const board = createBoard();
    board[0][4] = 'T';

    expect(shapeshiftPiece(piece, board, () => 0)).toBe(piece);
  });
});

describe('bomb pieces', () => {
  it('uses a single-cell shape without changing the seven-piece bag shapes', () => {
    expect(Object.keys(SHAPES)).toHaveLength(7);
    expect(getPieceShape('B')).toEqual([[1]]);
    expect(createPiece('B').matrix).toEqual([[1]]);
  });

  it('spawns bombs rarely within the configured random range', () => {
    expect(shouldSpawnBomb(0)).toBe(true);
    expect(shouldSpawnBomb(0.049)).toBe(true);
    expect(shouldSpawnBomb(0.05)).toBe(false);
    expect(shouldSpawnBomb(1)).toBe(false);
  });

  it('clears occupied cells in a bounded 3 by 3 area', () => {
    const board = createBoard();
    board[9][4] = 'T';
    board[10][5] = 'I';
    board[8][3] = 'O';
    board[11][5] = 'J';

    expect(clearBombArea(board, 4, 9)).toBe(3);
    expect(board[9][4]).toBeNull();
    expect(board[10][5]).toBeNull();
    expect(board[8][3]).toBeNull();
    expect(board[11][5]).toBe('J');
  });

  it('handles explosions at board edges', () => {
    const board = createBoard();
    board[0][0] = 'T';
    board[0][1] = 'I';
    board[1][0] = 'O';

    expect(clearBombArea(board, 0, 0)).toBe(3);
    expect(board[0][0]).toBeNull();
    expect(board[0][1]).toBeNull();
    expect(board[1][0]).toBeNull();
  });
});

describe('bottom-row zap', () => {
  it('clears occupied cells in the bottom row without changing other rows', () => {
    const board = createBoard();
    board[ROWS - 1][0] = 'T';
    board[ROWS - 1][1] = createIceCell('I');
    board[ROWS - 2][0] = 'J';

    expect(clearBottomRow(board)).toBe(2);
    expect(board[ROWS - 1].every((cell) => cell === null)).toBe(true);
    expect(board[ROWS - 2][0]).toBe('J');
  });

  it('returns zero when the bottom row is already empty', () => {
    expect(clearBottomRow(createBoard())).toBe(0);
  });
});

describe('createSeededRandom', () => {
  it('returns the same sequence for the same seed', () => {
    const first = createSeededRandom('2026-12-11');
    const second = createSeededRandom('2026-12-11');

    expect(Array.from({ length: 10 }, first)).toEqual(
      Array.from({ length: 10 }, second),
    );
  });

  it('returns values from zero up to but not including one', () => {
    const random = createSeededRandom('2026-12-11');

    for (let index = 0; index < 100; index++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('createLineClearParticles', () => {
  it('creates one colored particle per cleared cell with randomized motion', () => {
    const particles = createLineClearParticles(
      [{ y: 8, cells: ['I', 'T'] }],
      () => 0.5,
    );

    expect(particles).toEqual([
      { type: 'I', x: 0.5, y: 8.5, vx: 0, vy: 0.5 },
      { type: 'T', x: 1.5, y: 8.5, vx: 0, vy: 0.5 },
    ]);
  });

  it('returns no particles when no lines were cleared', () => {
    expect(createLineClearParticles([])).toEqual([]);
  });
});

describe('slow motion', () => {
  it('doubles the gravity interval for ten seconds without going below the normal floor', () => {
    expect(SLOW_MOTION_DURATION_MS).toBe(10_000);
    expect(getDropInterval(1)).toBe(800);
    expect(getDropInterval(1, true)).toBe(1600);
    expect(getDropInterval(20)).toBe(90);
    expect(getDropInterval(20, true)).toBe(180);
  });
});

describe('getComboBonus', () => {
  it('does not award a bonus for the first clear in a combo', () => {
    expect(getComboBonus(1, 1)).toBe(0);
  });

  it('increases the bonus with each consecutive clear and level', () => {
    expect(getComboBonus(2, 1)).toBe(50);
    expect(getComboBonus(3, 2)).toBe(200);
  });

  it('does not award a bonus without an active combo', () => {
    expect(getComboBonus(0, 3)).toBe(0);
  });
});

describe('getNextCombo', () => {
  it('increments after a line clear and resets when a piece clears no lines', () => {
    expect(getNextCombo(0, 1)).toBe(1);
    expect(getNextCombo(1, 2)).toBe(2);
    expect(getNextCombo(2, 0)).toBe(0);
  });
});

describe('formatPlayTime', () => {
  it('formats elapsed time as minutes and seconds', () => {
    expect(formatPlayTime(0)).toBe('00:00');
    expect(formatPlayTime(65_000)).toBe('01:05');
    expect(formatPlayTime(3_600_000)).toBe('60:00');
  });

  it('clamps negative elapsed time to zero', () => {
    expect(formatPlayTime(-1)).toBe('00:00');
  });
});

describe('getLinesPerMinute', () => {
  it('calculates the line-clearing pace from elapsed play time', () => {
    expect(getLinesPerMinute(3, 60_000)).toBe(3);
    expect(getLinesPerMinute(3, 120_000)).toBe(1.5);
  });

  it('returns zero when no time has elapsed or lines are negative', () => {
    expect(getLinesPerMinute(3, 0)).toBe(0);
    expect(getLinesPerMinute(-1, 60_000)).toBe(0);
  });
});

describe('updateLockDelay', () => {
  it('starts the delay when a piece first becomes grounded', () => {
    expect(updateLockDelay(true, null, 1000)).toEqual({
      startedAt: 1000,
      shouldLock: false,
    });
  });

  it('locks after the delay expires', () => {
    expect(updateLockDelay(true, 1000, 1499).shouldLock).toBe(false);
    expect(updateLockDelay(true, 1000, 1500).shouldLock).toBe(true);
  });

  it('resets the delay when the piece is no longer grounded', () => {
    expect(updateLockDelay(false, 1000, 1200)).toEqual({
      startedAt: null,
      shouldLock: false,
    });
  });
});

describe('gravity flip', () => {
  it('detects when a line clear crosses a ten-line milestone', () => {
    expect(crossesGravityFlipMilestone(9, 10)).toBe(true);
    expect(crossesGravityFlipMilestone(8, 12)).toBe(true);
    expect(crossesGravityFlipMilestone(10, 10)).toBe(false);
    expect(crossesGravityFlipMilestone(10, 19)).toBe(false);
  });

  it('reverses the fall direction and spawns pieces at the opposite edge', () => {
    expect(getGravityDirection(false)).toBe(1);
    expect(getGravityDirection(true)).toBe(-1);
    expect(getGravitySpawnY(2, false)).toBe(0);
    expect(getGravitySpawnY(2, true)).toBe(ROWS - 2);
  });
});

describe('rotate', () => {
  it('rotates a matrix clockwise', () => {
    const matrix = [
      [1, 0],
      [1, 1],
    ];

    expect(rotate(matrix)).toEqual([
      [1, 1],
      [1, 0],
    ]);
  });

  it('rotates a rectangular matrix and changes its dimensions', () => {
    const matrix = [
      [1, 1, 1],
      [0, 1, 0],
    ];

    const result = rotate(matrix);

    expect(result).toEqual([
      [0, 1],
      [1, 1],
      [0, 1],
    ]);
    expect(result).toHaveLength(3);
    expect(result[0]).toHaveLength(2);
  });
});

describe('collision', () => {
  it('does not detect a collision on an empty board', () => {
    const board = createBoard();
    const piece = createPiece('O');

    expect(collision(piece, board)).toBe(false);
  });

  it('detects the left board boundary', () => {
    const board = createBoard();
    const piece = createPiece('O');
    piece.x = 0;

    expect(collision(piece, board, -1, 0)).toBe(true);
  });

  it('detects the right board boundary', () => {
    const board = createBoard();
    const piece = createPiece('O');
    piece.x = COLUMNS - 2;

    expect(collision(piece, board, 1, 0)).toBe(true);
  });

  it('detects the bottom board boundary', () => {
    const board = createBoard();
    const piece = createPiece('O');
    piece.y = ROWS - 2;

    expect(collision(piece, board, 0, 1)).toBe(true);
  });

  it('detects a collision with an occupied cell', () => {
    const board = createBoard();
    const piece = createPiece('O');

    board[1][piece.x] = 'T';

    expect(collision(piece, board)).toBe(true);
  });

  it('allows pieces to move above the top of the board', () => {
    const board = createBoard();
    const piece = createPiece('I');
    piece.y = -1;

    expect(collision(piece, board)).toBe(false);
  });

  it('treats the top edge as a boundary when gravity is reversed', () => {
    const board = createBoard();
    const piece = createPiece('O');
    piece.y = 0;

    expect(collision(piece, board, 0, -1, piece.matrix, -1)).toBe(true);
  });
});

describe('getGhostY', () => {
  it('finds the landing row on an empty board', () => {
    const piece = createPiece('O');

    expect(getGhostY(piece, createBoard())).toBe(ROWS - piece.matrix.length);
  });

  it('stops above occupied cells', () => {
    const board = createBoard();
    const piece = createPiece('O');
    board[ROWS - 1][piece.x] = 'T';

    expect(getGhostY(piece, board)).toBe(ROWS - piece.matrix.length - 1);
  });

  it('returns null when the ghost piece is disabled', () => {
    expect(getGhostY(createPiece('O'), createBoard(), false)).toBeNull();
  });

  it('finds the landing row at the top when gravity is reversed', () => {
    const piece = createPiece('O');
    piece.y = ROWS - piece.matrix.length;

    expect(getGhostY(piece, createBoard(), true, -1)).toBe(0);
  });
});

describe('getSoundProfile', () => {
  it('provides a short tone for moves, rotations and locks', () => {
    for (const effect of ['move', 'rotate', 'lock'] as const) {
      const [note] = getSoundProfile(effect);

      expect(note.frequency).toBeGreaterThan(0);
      expect(note.duration).toBeGreaterThan(0);
      expect(note.duration).toBeLessThan(0.2);
    }
  });

  it('plays a rising two-tone cue for a line clear', () => {
    const profile = getSoundProfile('clear');

    expect(profile).toHaveLength(2);
    expect(profile[1].frequency).toBeGreaterThan(profile[0].frequency);
    expect(profile[1].delay).toBeGreaterThan(profile[0].delay);
  });
});
