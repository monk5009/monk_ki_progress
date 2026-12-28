import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canMove2048,
  checkConnectFourWin,
  checkMinesweeperWin,
  checkTicTacToeWinner,
  createC4Board,
  dropConnectFourDisc,
  getConnectFourAiColumn,
  getSudokuConflicts,
  getTicTacToeBestMove,
  isSudokuSolved,
  moveGrid2048,
  parseSudokuGrid,
  populateMinesweeperBoard,
  revealMinesweeperCell,
  slideRow2048,
  stepSnake,
  SUDOKU_PUZZLES,
} from './gamesLogic.ts';

test('Tic-Tac-Toe detects wins, draws, and unbeatable AI blocks threats', () => {
  assert.equal(checkTicTacToeWinner(['X', 'X', 'X', null, null, null, null, null, null]).winner, 'X');
  assert.equal(checkTicTacToeWinner(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']).winner, 'draw');
  // AI (O) must block X threatening top row
  const blockIdx = getTicTacToeBestMove(['X', 'X', null, null, 'O', null, null, null, null], 'unbeatable');
  assert.equal(blockIdx, 2);
});

test('2048 row merge and grid movement compute exact scores and detect game over', () => {
  const row = slideRow2048([2, 2, 4, 4]);
  assert.deepEqual(row.row, [4, 8, 0, 0]);
  assert.equal(row.gained, 12);
  assert.equal(row.moved, true);

  const moved = moveGrid2048(
    [
      [0, 2, 0, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    'right'
  );
  assert.deepEqual(moved.grid[0], [0, 0, 0, 4]);
  assert.equal(moved.gained, 4);

  const fullBlocked = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(canMove2048(fullBlocked), false);
});

test('Minesweeper safe first click zone avoids mines and flood-fill reveals correctly', () => {
  const board = populateMinesweeperBoard(9, 9, 10, 4, 4, () => 0.42);
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      assert.equal(board[4 + dr][4 + dc].isMine, false);
    }
  }
  const revealed = revealMinesweeperCell(board, 4, 4);
  assert.equal(revealed.hitMine, false);
  assert.equal(revealed.board[4][4].revealed, true);
  assert.equal(checkMinesweeperWin(revealed.board), false);
});

test('Connect Four detects 4-in-a-row and AI blocks winning column', () => {
  let b = createC4Board();
  b = dropConnectFourDisc(b, 0, 1)!.board;
  b = dropConnectFourDisc(b, 1, 1)!.board;
  b = dropConnectFourDisc(b, 2, 1)!.board;
  assert.equal(getConnectFourAiColumn(b, 2), 3);
  b = dropConnectFourDisc(b, 3, 1)!.board;
  assert.equal(checkConnectFourWin(b).winner, 1);
});

test('Snake moves, grows on food, and stops on wall collision', () => {
  const start = [
    { x: 3, y: 3 },
    { x: 2, y: 3 },
  ];
  const ateRes = stepSnake(start, 'right', { x: 4, y: 3 }, 10);
  assert.equal(ateRes.ate, true);
  assert.equal(ateRes.dead, false);
  assert.equal(ateRes.snake.length, 3);

  const wallRes = stepSnake([{ x: 0, y: 0 }], 'left', { x: 5, y: 5 }, 10);
  assert.equal(wallRes.dead, true);
});

test('All curated Sudoku solutions are strictly valid with zero conflicts', () => {
  for (const puzzle of SUDOKU_PUZZLES) {
    const sol = parseSudokuGrid(puzzle.solution);
    assert.equal(getSudokuConflicts(sol).size, 0);
    assert.equal(isSudokuSolved(sol), true);
  }
});
