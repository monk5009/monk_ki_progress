// Pure, decoupled game logic engines for Kova Games & Entertainment.
// Zero React or DOM dependencies so every algorithm can be unit-tested cleanly.

// ---------------------------------------------------------------------------
// 1. Tic-Tac-Toe (with unbeatable Minimax AI)
// ---------------------------------------------------------------------------
export type TttCell = 'X' | 'O' | null;

const TTT_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkTicTacToeWinner(
  board: readonly TttCell[]
): { winner: 'X' | 'O' | 'draw' | null; line: readonly number[] | null } {
  for (const line of TTT_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

function minimaxTtt(board: TttCell[], isMaximizing: boolean, depth: number): number {
  const { winner } = checkTicTacToeWinner(board);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (winner === 'draw') return 0;

  let best = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (board[i] === null) {
      board[i] = isMaximizing ? 'O' : 'X';
      const score = minimaxTtt(board, !isMaximizing, depth + 1);
      board[i] = null;
      best = isMaximizing ? Math.max(best, score) : Math.min(best, score);
    }
  }
  return best;
}

export function getTicTacToeBestMove(
  board: readonly TttCell[],
  difficulty: 'easy' | 'unbeatable' = 'unbeatable',
  rng: () => number = Math.random
): number {
  const empty = board
    .map((cell, idx) => (cell === null ? idx : -1))
    .filter((idx) => idx >= 0);
  if (empty.length === 0) return -1;
  if (difficulty === 'easy') {
    return empty[Math.floor(rng() * empty.length)];
  }
  const copy = [...board];
  let bestScore = -Infinity;
  let bestMove = empty[0];
  for (const idx of empty) {
    copy[idx] = 'O';
    const score = minimaxTtt(copy, false, 0);
    copy[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return bestMove;
}

// ---------------------------------------------------------------------------
// 2. 2048
// ---------------------------------------------------------------------------
export type Grid2048 = number[][];
export type Dir2048 = 'left' | 'right' | 'up' | 'down';

export function slideRow2048(row: readonly number[]): { row: number[]; gained: number; moved: boolean } {
  const compact = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < compact.length; i += 1) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const merged = compact[i] * 2;
      out.push(merged);
      gained += merged;
      i += 1;
    } else {
      out.push(compact[i]);
    }
  }
  while (out.length < 4) out.push(0);
  const moved = out.some((v, i) => v !== row[i]);
  return { row: out, gained, moved };
}

export function moveGrid2048(
  grid: readonly (readonly number[])[],
  dir: Dir2048
): { grid: Grid2048; gained: number; moved: boolean } {
  const next: Grid2048 = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  let gained = 0;
  let moved = false;

  for (let i = 0; i < 4; i += 1) {
    let line: number[];
    if (dir === 'left') line = [...grid[i]];
    else if (dir === 'right') line = [...grid[i]].reverse();
    else if (dir === 'up') line = [grid[0][i], grid[1][i], grid[2][i], grid[3][i]];
    else line = [grid[3][i], grid[2][i], grid[1][i], grid[0][i]];

    const res = slideRow2048(line);
    gained += res.gained;
    if (res.moved) moved = true;

    const finalLine = dir === 'right' || dir === 'down' ? [...res.row].reverse() : res.row;
    if (dir === 'left' || dir === 'right') {
      next[i] = finalLine;
    } else {
      for (let r = 0; r < 4; r += 1) next[r][i] = finalLine[r];
    }
  }
  return { grid: next, gained, moved };
}

export function spawnTile2048(
  grid: readonly (readonly number[])[],
  rng: () => number = Math.random
): Grid2048 {
  const next = grid.map((row) => [...row]);
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  next[r][c] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function canMove2048(grid: readonly (readonly number[])[]): boolean {
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const val = grid[r][c];
      if (val === 0) return true;
      if (c < 3 && grid[r][c + 1] === val) return true;
      if (r < 3 && grid[r + 1][c] === val) return true;
    }
  }
  return false;
}

export function createInitialGrid2048(rng: () => number = Math.random): Grid2048 {
  const empty = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  return spawnTile2048(spawnTile2048(empty, rng), rng);
}

// ---------------------------------------------------------------------------
// 3. Minesweeper
// ---------------------------------------------------------------------------
export interface MineCell {
  isMine: boolean;
  adjacent: number;
  revealed: boolean;
  flagged: boolean;
}

export function createEmptyMineBoard(rows: number, cols: number): MineCell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      adjacent: 0,
      revealed: false,
      flagged: false,
    }))
  );
}

export function populateMinesweeperBoard(
  rows: number,
  cols: number,
  mineCount: number,
  safeRow: number,
  safeCol: number,
  rng: () => number = Math.random
): MineCell[][] {
  const board = createEmptyMineBoard(rows, cols);
  const candidates: [number, number][] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const isSafeZone = Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;
      if (!isSafeZone) candidates.push([r, c]);
    }
  }
  const actualMines = Math.min(mineCount, candidates.length);
  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  for (let i = 0; i < actualMines; i += 1) {
    const [r, c] = candidates[i];
    board[r][c].isMine = true;
  }
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (board[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].isMine) {
            count += 1;
          }
        }
      }
      board[r][c].adjacent = count;
    }
  }
  return board;
}

export function revealMinesweeperCell(
  board: readonly (readonly MineCell[])[],
  row: number,
  col: number
): { board: MineCell[][]; hitMine: boolean } {
  const rows = board.length;
  const cols = board[0].length;
  const next = board.map((r) => r.map((c) => ({ ...c })));
  if (next[row][col].revealed || next[row][col].flagged) {
    return { board: next, hitMine: false };
  }
  if (next[row][col].isMine) {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (next[r][c].isMine) next[r][c].revealed = true;
      }
    }
    return { board: next, hitMine: true };
  }
  const stack: [number, number][] = [[row, col]];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    const cell = next[r][c];
    if (cell.revealed || cell.flagged || cell.isMine) continue;
    cell.revealed = true;
    if (cell.adjacent === 0) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !next[nr][nc].revealed) {
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
  return { board: next, hitMine: false };
}

export function checkMinesweeperWin(board: readonly (readonly MineCell[])[]): boolean {
  return board.every((row) => row.every((cell) => cell.isMine || cell.revealed));
}

// ---------------------------------------------------------------------------
// 4. Connect Four
// ---------------------------------------------------------------------------
export type C4Cell = 0 | 1 | 2;
export const C4_ROWS = 6;
export const C4_COLS = 7;

export function createC4Board(): C4Cell[][] {
  return Array.from({ length: C4_ROWS }, () => Array.from({ length: C4_COLS }, () => 0 as C4Cell));
}

export function dropConnectFourDisc(
  board: readonly (readonly C4Cell[])[],
  col: number,
  player: 1 | 2
): { board: C4Cell[][]; row: number } | null {
  if (col < 0 || col >= C4_COLS) return null;
  for (let r = C4_ROWS - 1; r >= 0; r -= 1) {
    if (board[r][col] === 0) {
      const next = board.map((row) => [...row]) as C4Cell[][];
      next[r][col] = player;
      return { board: next, row: r };
    }
  }
  return null;
}

export function checkConnectFourWin(
  board: readonly (readonly C4Cell[])[]
): { winner: 1 | 2 | 'draw' | null; cells: [number, number][] | null } {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < C4_ROWS; r += 1) {
    for (let c = 0; c < C4_COLS; c += 1) {
      const p = board[r][c];
      if (p === 0) continue;
      for (const [dr, dc] of dirs) {
        const cells: [number, number][] = [[r, c]];
        for (let step = 1; step < 4; step += 1) {
          const nr = r + dr * step;
          const nc = c + dc * step;
          if (nr < 0 || nr >= C4_ROWS || nc < 0 || nc >= C4_COLS || board[nr][nc] !== p) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) {
          return { winner: p, cells };
        }
      }
    }
  }
  if (board[0].every((c) => c !== 0)) return { winner: 'draw', cells: null };
  return { winner: null, cells: null };
}

export function getConnectFourAiColumn(
  board: readonly (readonly C4Cell[])[],
  aiPlayer: 1 | 2 = 2
): number {
  const human: 1 | 2 = aiPlayer === 2 ? 1 : 2;
  const validCols = Array.from({ length: C4_COLS }, (_, c) => c).filter((c) => board[0][c] === 0);
  if (validCols.length === 0) return -1;

  // 1. Take immediate winning move
  for (const col of validCols) {
    const res = dropConnectFourDisc(board, col, aiPlayer);
    if (res && checkConnectFourWin(res.board).winner === aiPlayer) return col;
  }
  // 2. Block immediate human win
  for (const col of validCols) {
    const res = dropConnectFourDisc(board, col, human);
    if (res && checkConnectFourWin(res.board).winner === human) return col;
  }
  // 3. Prefer center columns
  const preferredOrder = [3, 2, 4, 1, 5, 0, 6];
  for (const col of preferredOrder) {
    if (validCols.includes(col)) return col;
  }
  return validCols[0];
}

// ---------------------------------------------------------------------------
// 5. Snake
// ---------------------------------------------------------------------------
export interface Point {
  x: number;
  y: number;
}
export type SnakeDir = 'up' | 'down' | 'left' | 'right';

export function spawnSnakeFood(
  size: number,
  snake: readonly Point[],
  rng: () => number = Math.random
): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(rng() * free.length)];
}

export function stepSnake(
  snake: readonly Point[],
  dir: SnakeDir,
  food: Point,
  size: number
): { snake: Point[]; ate: boolean; dead: boolean; won: boolean } {
  const head = snake[0];
  const delta: Record<SnakeDir, Point> = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const nextHead = { x: head.x + delta[dir].x, y: head.y + delta[dir].y };
  if (nextHead.x < 0 || nextHead.x >= size || nextHead.y < 0 || nextHead.y >= size) {
    return { snake: [...snake], ate: false, dead: true, won: false };
  }
  const ate = nextHead.x === food.x && nextHead.y === food.y;
  const bodyToCheck = ate ? snake : snake.slice(0, -1);
  if (bodyToCheck.some((p) => p.x === nextHead.x && p.y === nextHead.y)) {
    return { snake: [...snake], ate: false, dead: true, won: false };
  }
  const nextSnake = [nextHead, ...bodyToCheck];
  const won = nextSnake.length >= size * size;
  return { snake: nextSnake, ate, dead: false, won };
}

// ---------------------------------------------------------------------------
// 6. Sudoku (verified puzzles + conflict/completion engine)
// ---------------------------------------------------------------------------
export interface SudokuPuzzle {
  id: string;
  difficulty: 'easy' | 'medium' | 'hard';
  given: string; // 81 chars, '0' for blank
  solution: string; // 81 chars
}

export const SUDOKU_PUZZLES: readonly SudokuPuzzle[] = [
  {
    id: 'easy-1',
    difficulty: 'easy',
    given: '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
    solution: '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
  },
  {
    id: 'medium-1',
    difficulty: 'medium',
    given: '009748000700000000020109000007000240064010590098000300000803020000000006000275900',
    solution: '519748632783652419426139875357986241264317598198524367975863124832491756641275983',
  },
  {
    id: 'hard-1',
    difficulty: 'hard',
    given: '800000000003600000070090200050007000000045700000100030001000068008500010090000400',
    solution: '812753649943682175675491283154237896369845721287169534521974368438526917796318452',
  },
];

export function parseSudokuGrid(str: string): number[][] {
  return Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => Number(str[r * 9 + c] || '0'))
  );
}

export function getSudokuConflicts(grid: readonly (readonly number[])[]): Set<string> {
  const conflicts = new Set<string>();
  // Rows & cols
  for (let i = 0; i < 9; i += 1) {
    const rowSeen = new Map<number, number[]>();
    const colSeen = new Map<number, number[]>();
    for (let j = 0; j < 9; j += 1) {
      const rv = grid[i][j];
      if (rv > 0) {
        rowSeen.set(rv, [...(rowSeen.get(rv) ?? []), j]);
      }
      const cv = grid[j][i];
      if (cv > 0) {
        colSeen.set(cv, [...(colSeen.get(cv) ?? []), j]);
      }
    }
    rowSeen.forEach((cols) => {
      if (cols.length > 1) cols.forEach((c) => conflicts.add(`${i},${c}`));
    });
    colSeen.forEach((rows) => {
      if (rows.length > 1) rows.forEach((r) => conflicts.add(`${r},${i}`));
    });
  }
  // 3x3 boxes
  for (let br = 0; br < 3; br += 1) {
    for (let bc = 0; bc < 3; bc += 1) {
      const boxSeen = new Map<number, string[]>();
      for (let dr = 0; dr < 3; dr += 1) {
        for (let dc = 0; dc < 3; dc += 1) {
          const r = br * 3 + dr;
          const c = bc * 3 + dc;
          const val = grid[r][c];
          if (val > 0) {
            boxSeen.set(val, [...(boxSeen.get(val) ?? []), `${r},${c}`]);
          }
        }
      }
      boxSeen.forEach((coords) => {
        if (coords.length > 1) coords.forEach((key) => conflicts.add(key));
      });
    }
  }
  return conflicts;
}

export function isSudokuSolved(grid: readonly (readonly number[])[]): boolean {
  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      if (grid[r][c] < 1 || grid[r][c] > 9) return false;
    }
  }
  return getSudokuConflicts(grid).size === 0;
}
