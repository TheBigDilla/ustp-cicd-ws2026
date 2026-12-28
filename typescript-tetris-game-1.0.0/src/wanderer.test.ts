import { describe, expect, it } from 'vitest';
import { createBoard, ROWS } from './game-logic';
import { createWanderer, stepWanderer } from './wanderer';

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
