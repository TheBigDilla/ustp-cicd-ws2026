import { describe, expect, it } from 'vitest';
import {
  COLUMNS,
  createBoard,
  createBonusCell,
  createIceCell,
  clearCompletedLines,
  ROWS,
} from './game-logic';
import {
  advanceWanderer,
  collectWandererGems,
  createExitDoor,
  createWandererHealth,
  createWanderer,
  damageWanderer,
  getWandererStageReward,
  hasClearedPathBelowWanderer,
  hasReachedExit,
  pieceOverlapsWanderer,
  stepWanderer,
  type Wanderer,
  type WandererStep,
  WANDERER_MAX_LIVES,
  WANDERER_SAFE_FALL_CELLS,
  WANDERER_STAGE_SCORE,
} from './wanderer';

describe('wanderer movement', () => {
  it('starts on the floor and walks forward one cell', () => {
    const board = createBoard();
    const wanderer = createWanderer();

    expect(wanderer).toEqual({ x: 0, y: ROWS - 1, direction: 1 });
    expect(stepWanderer(wanderer, board)).toEqual({
      x: 1,
      y: ROWS - 1,
      direction: 1,
    });
  });

  it('climbs up one cell when a block is in the way', () => {
    const board = createBoard();
    board[ROWS - 1][1] = 'T';

    expect(stepWanderer(createWanderer(), board)).toEqual({
      x: 1,
      y: ROWS - 2,
      direction: 1,
    });
  });

  describe('wanderer exit door', () => {
    it('places a seeded door at either bottom edge', () => {
      expect(createExitDoor(() => 0)).toEqual({ x: 0, y: ROWS - 1 });
      expect(createExitDoor(() => 0.5)).toEqual({
        x: COLUMNS - 1,
        y: ROWS - 1,
      });
    });

    it('places each new stage door one row higher, up to the top edge', () => {
      expect(createExitDoor(() => 0, undefined, 2)).toEqual({
        x: 0,
        y: ROWS - 2,
      });
      expect(createExitDoor(() => 0, undefined, ROWS + 1).y).toBe(0);
    });

    it('awards more points for clearing later stages', () => {
      expect(getWandererStageReward(1)).toBe(WANDERER_STAGE_SCORE);
      expect(getWandererStageReward(2)).toBe(WANDERER_STAGE_SCORE * 2);
    });

    it('avoids placing a new door under the wanderer', () => {
      expect(createExitDoor(() => 0, { x: 0, y: ROWS - 1 })).toEqual({
        x: COLUMNS - 1,
        y: ROWS - 1,
      });
    });

    it('detects when the wanderer reaches the door', () => {
      const door = { x: COLUMNS - 1, y: ROWS - 1 };

      expect(hasReachedExit({ x: COLUMNS - 1, y: ROWS - 1, direction: 1 }, door))
        .toBe(true);
      expect(hasReachedExit({ x: COLUMNS - 2, y: ROWS - 1, direction: 1 }, door))
        .toBe(false);
    });
  });

  it('falls one cell at a time when there is no ground', () => {
    const board = createBoard();
    const wanderer = { x: 3, y: 4, direction: 1 as const };

    expect(stepWanderer(wanderer, board)).toEqual({
      x: 3,
      y: 5,
      direction: 1,
    });
  });

  describe('line clears beneath the Wanderer', () => {
    it('opens a path and lets the Wanderer fall into the gap', () => {
      const board = createBoard();
      board[ROWS - 1].fill('T');
      const result = clearCompletedLines(board);
      const wanderer = { x: 3, y: ROWS - 2, direction: 1 as const };

      expect(hasClearedPathBelowWanderer(
        wanderer,
        result.board,
        result.clearedLines.map(({ y }) => y),
      )).toBe(true);
      expect(stepWanderer(wanderer, result.board).y).toBe(ROWS - 1);
    });

    it('does not open a path if a block still supports the Wanderer', () => {
      const board = createBoard();
      board[ROWS - 2][3] = 'T';
      board[ROWS - 1].fill('T');
      const result = clearCompletedLines(board);
      const wanderer = { x: 3, y: ROWS - 3, direction: 1 as const };

      expect(hasClearedPathBelowWanderer(
        wanderer,
        result.board,
        result.clearedLines.map(({ y }) => y),
      )).toBe(false);
    });
  });

  describe('wanderer gems', () => {
    it('collects a gem from the block it walks over without removing the block', () => {
      const board = createBoard();
      board[ROWS - 1][1] = createBonusCell('T');

      expect(collectWandererGems(
        { x: 1, y: ROWS - 2, direction: 1 },
        board,
      )).toBe(1);
      expect(board[ROWS - 1][1]).toBe('T');
      expect(collectWandererGems(
        { x: 1, y: ROWS - 2, direction: 1 },
        board,
      )).toBe(0);
    });

    it('keeps ice durability when collecting a gem on an ice block', () => {
      const board = createBoard();
      board[ROWS - 1][1] = createIceCell('I', true);

      expect(collectWandererGems(
        { x: 1, y: ROWS - 2, direction: 1 },
        board,
      )).toBe(1);
      expect(board[ROWS - 1][1]).toEqual({
        type: 'I',
        remainingClears: 2,
      });
    });
  });

  describe('wanderer danger and lives', () => {
    it('starts with three lives', () => {
      expect(createWandererHealth()).toEqual({
        lives: WANDERER_MAX_LIVES,
        fallDistance: 0,
        fallDamageApplied: false,
      });
    });

    it('loses one life after falling more than three cells, only once per fall', () => {
      const board = createBoard();
      let wanderer: Wanderer = { x: 3, y: 2, direction: 1 };
      let health = createWandererHealth();
      let result: WandererStep = { wanderer, health, lostLife: false };

      for (let distance = 0; distance <= WANDERER_SAFE_FALL_CELLS; distance++) {
        result = advanceWanderer(wanderer, board, health);
        wanderer = result.wanderer;
        health = result.health;
      }

      expect(result.lostLife).toBe(true);
      expect(health.lives).toBe(WANDERER_MAX_LIVES - 1);

      result = advanceWanderer(wanderer, board, health);
      expect(result.lostLife).toBe(false);
      expect(result.health.lives).toBe(WANDERER_MAX_LIVES - 1);
    });

    it('does not lose a life on a safe fall and resets the fall when grounded', () => {
      const board = createBoard();
      board[ROWS - 1][3] = 'T';
      let wanderer: Wanderer = { x: 3, y: ROWS - 3, direction: 1 };
      let health = createWandererHealth();

      for (let distance = 0; distance < WANDERER_SAFE_FALL_CELLS; distance++) {
        const result = advanceWanderer(wanderer, board, health);
        wanderer = result.wanderer;
        health = result.health;
        expect(result.lostLife).toBe(false);
      }

      const step = advanceWanderer(wanderer, board, health);
      const grounded = advanceWanderer(step.wanderer, board, step.health);
      expect(grounded.health.lives).toBe(WANDERER_MAX_LIVES);
      expect(grounded.health.fallDistance).toBe(0);
    });

    it('detects a piece locking in the Wanderer cell', () => {
      const piece = { x: 2, y: 3, matrix: [[1, 1], [1, 0]] };

      expect(pieceOverlapsWanderer(piece, { x: 3, y: 3, direction: 1 })).toBe(true);
      expect(pieceOverlapsWanderer(piece, { x: 4, y: 4, direction: 1 })).toBe(false);
    });

    it('removes one life for a piece impact without going below zero', () => {
      expect(damageWanderer(createWandererHealth()).lives).toBe(2);
      expect(damageWanderer({ ...createWandererHealth(), lives: 0 }).lives).toBe(0);
    });

    it('does not take lives below zero when a dangerous fall occurs at zero lives', () => {
      const result = advanceWanderer(
        { x: 3, y: 4, direction: 1 },
        createBoard(),
        { lives: 0, fallDistance: WANDERER_SAFE_FALL_CELLS, fallDamageApplied: false },
      );

      expect(result.health.lives).toBe(0);
    });
  });

  it('turns around at either board edge', () => {
    const board = createBoard();

    expect(stepWanderer({ x: 9, y: ROWS - 1, direction: 1 }, board)).toEqual({
      x: 9,
      y: ROWS - 1,
      direction: -1,
    });
    expect(stepWanderer({ x: 0, y: ROWS - 1, direction: -1 }, board)).toEqual({
      x: 0,
      y: ROWS - 1,
      direction: 1,
    });
  });
});
