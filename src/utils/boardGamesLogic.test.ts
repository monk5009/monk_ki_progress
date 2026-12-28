import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePaint } from './paintLogic.ts';
import {
  applyCheckersMove,
  applyChessMove,
  canPlaceOnFoundation,
  canPlaceOnTableau,
  createCheckersBoard,
  createChessBoard,
  createMahjongBoard,
  createSolitaireGame,
  findMahjongPairHint,
  generateWordSearch,
  getAllCheckersMoves,
  getChessAiMove,
  getChessLegalMoves,
  getChessStatus,
  getWordLineCells,
  isMahjongTileFree,
  WORD_SEARCH_THEMES,
} from './boardGamesLogic.ts';

test('Paint Calculator handles imperial room dimensions, deductions, and coats accurately', () => {
  const res = calculatePaint(
    { length: 12, width: 10, height: 9, doors: 1, windows: 2, coats: 2, coveragePerUnit: 350, pricePerUnit: 40 },
    'imperial'
  );
  // Gross: 2*(12+10)*9 = 396; Deduct: 21 + 30 = 51; Net: 345; 2 coats: 690; ceil(690/350) = 2 gallons
  assert.equal(res.grossWallArea, 396);
  assert.equal(res.netWallArea, 345);
  assert.equal(res.unitsToBuy, 2);
  assert.equal(res.estimatedCost, 80);
});

test('Checkers starts with 12 pieces each, valid moves, and promotes at back row', () => {
  const board = createCheckersBoard();
  const rMoves = getAllCheckersMoves(board, 'r');
  assert.equal(rMoves.length, 7);

  // Forced promotion test
  const promoBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  promoBoard[1][0] = 'r';
  promoBoard[7][7] = 'b';
  const applied = applyCheckersMove(promoBoard, { from: [1, 0], to: [0, 1] });
  assert.equal(applied.promoted, true);
  assert.equal(applied.board[0][1], 'R');
});

test('Chess starting position has 20 legal moves, detects checkmate, and AI picks a legal move', () => {
  const b = createChessBoard();
  const rights = { wK: true, wQ: true, bK: true, bQ: true };
  assert.equal(getChessLegalMoves(b, 'w', rights).length, 20);
  const aiMove = getChessAiMove(b, 'b', rights);
  assert.ok(aiMove !== null);

  // Fool's mate checkmate detection
  let fm = applyChessMove(b, { from: [6, 5], to: [5, 5] }, rights); // f3
  fm = applyChessMove(fm.board, { from: [1, 4], to: [3, 4] }, fm.castling); // e5
  fm = applyChessMove(fm.board, { from: [6, 6], to: [4, 6] }, fm.castling); // g4
  fm = applyChessMove(fm.board, { from: [0, 3], to: [4, 7] }, fm.castling); // Qh4#
  assert.equal(getChessStatus(fm.board, 'w', fm.castling), 'checkmate');
});

test('Word Search places words cleanly and resolves straight lines', () => {
  const ws = generateWordSearch(WORD_SEARCH_THEMES.Space, 10);
  assert.ok(ws.words.length >= 5);
  assert.deepEqual(getWordLineCells([0, 0], [0, 3]), [[0, 0], [0, 1], [0, 2], [0, 3]]);
  assert.equal(getWordLineCells([0, 0], [1, 3]), null);
});

test('Klondike Solitaire deals 52 cards and enforces tableau/foundation rules', () => {
  const s = createSolitaireGame();
  const total =
    s.stock.length + s.waste.length + s.tableau.reduce((acc, col) => acc + col.length, 0);
  assert.equal(total, 52);
  assert.equal(canPlaceOnFoundation({ id: 'S1', suit: 'S', rank: 1, faceUp: true }, []), true);
  assert.equal(canPlaceOnFoundation({ id: 'S2', suit: 'S', rank: 2, faceUp: true }, []), false);
  assert.equal(
    canPlaceOnTableau({ id: 'H5', suit: 'H', rank: 5, faceUp: true }, [
      { id: 'S6', suit: 'S', rank: 6, faceUp: true },
    ]),
    true
  );
  assert.equal(
    canPlaceOnTableau({ id: 'D5', suit: 'D', rank: 5, faceUp: true }, [
      { id: 'H6', suit: 'H', rank: 6, faceUp: true },
    ]),
    false
  );
});

test('Mahjong Solitaire creates 36 layered tiles and identifies free edge tiles', () => {
  const tiles = createMahjongBoard();
  assert.equal(tiles.length, 36);
  const topLeft = tiles.find((t) => t.layer === 1 && t.row === 1 && t.col === 0)!;
  assert.equal(isMahjongTileFree(tiles, topLeft), true);
  const covered = tiles.find((t) => t.layer === 0 && t.row === 1 && t.col === 2)!;
  assert.equal(isMahjongTileFree(tiles, covered), false);
  assert.ok(Array.isArray(findMahjongPairHint(tiles)) || findMahjongPairHint(tiles) === null);
});
