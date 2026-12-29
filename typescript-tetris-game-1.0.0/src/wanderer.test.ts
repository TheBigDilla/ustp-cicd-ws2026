import { describe, expect, it } from 'vitest';
import { COLUMNS, createBoard, ROWS } from './game-logic';
import {
  createExitDoor,
  createWanderer,
  hasReachedExit,
  stepWanderer,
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
