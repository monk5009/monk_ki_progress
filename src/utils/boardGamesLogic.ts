// Pure decoupled game engines for Checkers, Chess, Word Search, Solitaire, and Mahjong Solitaire.
// Zero React or DOM dependencies for reliable unit testing.

// ===========================================================================
// 1. CHECKERS (8x8 English Draughts)
// ===========================================================================
export type CheckersPiece = 'r' | 'R' | 'b' | 'B' | null; // r/R = player (red/bottom), b/B = bot/p2 (dark/top)
export type CheckersBoard = CheckersPiece[][];

export interface CheckersMove {
  from: [number, number];
  to: [number, number];
  capture?: [number, number];
}

export function createCheckersBoard(): CheckersBoard {
  const b: CheckersBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if ((r + c) % 2 === 1) b[r][c] = 'b';
    }
  }
  for (let r = 5; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if ((r + c) % 2 === 1) b[r][c] = 'r';
    }
  }
  return b;
}

export function isCheckersOwner(piece: CheckersPiece, side: 'r' | 'b'): boolean {
  if (!piece) return false;
  return side === 'r' ? piece === 'r' || piece === 'R' : piece === 'b' || piece === 'B';
}

export function getCheckersMovesForPiece(board: CheckersBoard, r: number, c: number): CheckersMove[] {
  const p = board[r][c];
  if (!p) return [];
  const side: 'r' | 'b' = p === 'r' || p === 'R' ? 'r' : 'b';
  const isKing = p === 'R' || p === 'B';
  const rowDirs = isKing ? [-1, 1] : side === 'r' ? [-1] : [1];
  const captures: CheckersMove[] = [];
  const steps: CheckersMove[] = [];

  for (const dr of rowDirs) {
    for (const dc of [-1, 1]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
      if (board[nr][nc] === null) {
        steps.push({ from: [r, c], to: [nr, nc] });
      } else if (!isCheckersOwner(board[nr][nc], side)) {
        const jr = nr + dr;
        const jc = nc + dc;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && board[jr][jc] === null) {
          captures.push({ from: [r, c], to: [jr, jc], capture: [nr, nc] });
        }
      }
    }
  }
  return captures.length > 0 ? captures : steps;
}

export function getAllCheckersMoves(board: CheckersBoard, side: 'r' | 'b'): CheckersMove[] {
  const all: CheckersMove[] = [];
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if (isCheckersOwner(board[r][c], side)) {
        all.push(...getCheckersMovesForPiece(board, r, c));
      }
    }
  }
  const captures = all.filter((m) => m.capture);
  return captures.length > 0 ? captures : all;
}

export function applyCheckersMove(
  board: CheckersBoard,
  move: CheckersMove
): { board: CheckersBoard; promoted: boolean; canChainCapture: boolean } {
  const next = board.map((row) => [...row]);
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  let piece = next[fr][fc];
  next[fr][fc] = null;
  if (move.capture) {
    next[move.capture[0]][move.capture[1]] = null;
  }
  let promoted = false;
  if (piece === 'r' && tr === 0) {
    piece = 'R';
    promoted = true;
  } else if (piece === 'b' && tr === 7) {
    piece = 'B';
    promoted = true;
  }
  next[tr][tc] = piece;
  const canChainCapture =
    Boolean(move.capture) &&
    !promoted &&
    getCheckersMovesForPiece(next, tr, tc).some((m) => Boolean(m.capture));
  return { board: next, promoted, canChainCapture };
}

export function getCheckersWinner(board: CheckersBoard, turn: 'r' | 'b'): 'r' | 'b' | null {
  let rCount = 0;
  let bCount = 0;
  for (const row of board) {
    for (const p of row) {
      if (p === 'r' || p === 'R') rCount += 1;
      if (p === 'b' || p === 'B') bCount += 1;
    }
  }
  if (rCount === 0) return 'b';
  if (bCount === 0) return 'r';
  if (getAllCheckersMoves(board, turn).length === 0) {
    return turn === 'r' ? 'b' : 'r';
  }
  return null;
}

// ===========================================================================
// 2. CHESS (Full rules: legal moves, check, checkmate, stalemate, castling, promotion)
// ===========================================================================
export type ChessColor = 'w' | 'b';
export type ChessKind = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export interface ChessPiece {
  color: ChessColor;
  kind: ChessKind;
}
export type ChessBoard = (ChessPiece | null)[][];

export interface ChessMove {
  from: [number, number];
  to: [number, number];
  isCastle?: 'K' | 'Q';
  isPromotion?: boolean;
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export function createChessBoard(): ChessBoard {
  const b: ChessBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back: ChessKind[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  for (let c = 0; c < 8; c += 1) {
    b[0][c] = { color: 'b', kind: back[c] };
    b[1][c] = { color: 'b', kind: 'P' };
    b[6][c] = { color: 'w', kind: 'P' };
    b[7][c] = { color: 'w', kind: back[c] };
  }
  return b;
}

export function findKing(board: ChessBoard, color: ChessColor): [number, number] | null {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (p && p.color === color && p.kind === 'K') return [r, c];
    }
  }
  return null;
}

function getPseudoMoves(board: ChessBoard, r: number, c: number): ChessMove[] {
  const p = board[r][c];
  if (!p) return [];
  const moves: ChessMove[] = [];
  const inside = (rr: number, cc: number) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;
  const enemy = (rr: number, cc: number) => board[rr][cc] && board[rr][cc]!.color !== p.color;

  if (p.kind === 'P') {
    const dir = p.color === 'w' ? -1 : 1;
    const startRow = p.color === 'w' ? 6 : 1;
    const promoRow = p.color === 'w' ? 0 : 7;
    if (inside(r + dir, c) && !board[r + dir][c]) {
      moves.push({ from: [r, c], to: [r + dir, c], isPromotion: r + dir === promoRow });
      if (r === startRow && !board[r + 2 * dir][c]) {
        moves.push({ from: [r, c], to: [r + 2 * dir, c] });
      }
    }
    for (const dc of [-1, 1]) {
      if (inside(r + dir, c + dc) && enemy(r + dir, c + dc)) {
        moves.push({ from: [r, c], to: [r + dir, c + dc], isPromotion: r + dir === promoRow });
      }
    }
  } else if (p.kind === 'N') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inside(nr, nc) && (!board[nr][nc] || enemy(nr, nc))) moves.push({ from: [r, c], to: [nr, nc] });
    }
  } else if (p.kind === 'B' || p.kind === 'R' || p.kind === 'Q') {
    const dirs: [number, number][] = [];
    if (p.kind !== 'B') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    if (p.kind !== 'R') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inside(nr, nc)) {
        if (!board[nr][nc]) {
          moves.push({ from: [r, c], to: [nr, nc] });
        } else {
          if (enemy(nr, nc)) moves.push({ from: [r, c], to: [nr, nc] });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (p.kind === 'K') {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inside(nr, nc) && (!board[nr][nc] || enemy(nr, nc))) moves.push({ from: [r, c], to: [nr, nc] });
      }
    }
  }
  return moves;
}

export function isSquareAttacked(board: ChessBoard, targetR: number, targetC: number, byColor: ChessColor): boolean {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (!p || p.color !== byColor) continue;
      if (p.kind === 'P') {
        const dir = byColor === 'w' ? -1 : 1;
        if (r + dir === targetR && Math.abs(c - targetC) === 1) return true;
      } else if (getPseudoMoves(board, r, c).some((m) => m.to[0] === targetR && m.to[1] === targetC)) {
        return true;
      }
    }
  }
  return false;
}

export function isKingInCheck(board: ChessBoard, color: ChessColor): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king[0], king[1], color === 'w' ? 'b' : 'w');
}

export function applyChessMove(
  board: ChessBoard,
  move: ChessMove,
  castling: CastlingRights
): { board: ChessBoard; castling: CastlingRights } {
  const next = board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  const rights: CastlingRights = { ...castling };
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const piece = next[fr][fc];
  if (!piece) return { board: next, castling: rights };

  next[fr][fc] = null;
  if (move.isCastle === 'K') {
    next[tr][5] = next[tr][7];
    next[tr][7] = null;
  } else if (move.isCastle === 'Q') {
    next[tr][3] = next[tr][0];
    next[tr][0] = null;
  }
  next[tr][tc] = move.isPromotion ? { color: piece.color, kind: 'Q' } : piece;

  if (piece.kind === 'K') {
    if (piece.color === 'w') { rights.wK = false; rights.wQ = false; }
    else { rights.bK = false; rights.bQ = false; }
  }
  if (fr === 7 && fc === 0) rights.wQ = false;
  if (fr === 7 && fc === 7) rights.wK = false;
  if (fr === 0 && fc === 0) rights.bQ = false;
  if (fr === 0 && fc === 7) rights.bK = false;
  return { board: next, castling: rights };
}

export function getChessLegalMoves(
  board: ChessBoard,
  color: ChessColor,
  castling: CastlingRights,
  onlyFrom?: [number, number]
): ChessMove[] {
  const legal: ChessMove[] = [];
  const enemy: ChessColor = color === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if (onlyFrom && (onlyFrom[0] !== r || onlyFrom[1] !== c)) continue;
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      const pseudo = getPseudoMoves(board, r, c);
      for (const m of pseudo) {
        const res = applyChessMove(board, m, castling);
        if (!isKingInCheck(res.board, color)) legal.push(m);
      }
      // Castling
      if (p.kind === 'K' && !isKingInCheck(board, color)) {
        const row = color === 'w' ? 7 : 0;
        const canK = color === 'w' ? castling.wK : castling.bK;
        const canQ = color === 'w' ? castling.wQ : castling.bQ;
        if (canK && !board[row][5] && !board[row][6] && board[row][7]?.kind === 'R' &&
            !isSquareAttacked(board, row, 5, enemy) && !isSquareAttacked(board, row, 6, enemy)) {
          legal.push({ from: [row, 4], to: [row, 6], isCastle: 'K' });
        }
        if (canQ && !board[row][3] && !board[row][2] && !board[row][1] && board[row][0]?.kind === 'R' &&
            !isSquareAttacked(board, row, 3, enemy) && !isSquareAttacked(board, row, 2, enemy)) {
          legal.push({ from: [row, 4], to: [row, 2], isCastle: 'Q' });
        }
      }
    }
  }
  return legal;
}

export function getChessStatus(
  board: ChessBoard,
  turn: ChessColor,
  castling: CastlingRights
): 'playing' | 'check' | 'checkmate' | 'stalemate' {
  const moves = getChessLegalMoves(board, turn, castling);
  const inCheck = isKingInCheck(board, turn);
  if (moves.length === 0) return inCheck ? 'checkmate' : 'stalemate';
  return inCheck ? 'check' : 'playing';
}

const PIECE_VAL: Record<ChessKind, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 100 };

export function getChessAiMove(
  board: ChessBoard,
  color: ChessColor,
  castling: CastlingRights
): ChessMove | null {
  const moves = getChessLegalMoves(board, color, castling);
  if (moves.length === 0) return null;
  let bestScore = -Infinity;
  let bestMove = moves[0];
  for (const m of moves) {
    const cap = board[m.to[0]][m.to[1]];
    let score = cap ? PIECE_VAL[cap.kind] * 10 : 0;
    if (m.isPromotion) score += 80;
    const centerDist = Math.abs(3.5 - m.to[0]) + Math.abs(3.5 - m.to[1]);
    score += (7 - centerDist) * 0.4;
    const next = applyChessMove(board, m, castling);
    const enemy: ChessColor = color === 'w' ? 'b' : 'w';
    if (isKingInCheck(next.board, enemy)) score += 3;
    if (getChessStatus(next.board, enemy, next.castling) === 'checkmate') score += 9999;
    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
}

// ===========================================================================
// 3. WORD SEARCH
// ===========================================================================
export const WORD_SEARCH_THEMES: Record<string, string[]> = {
  Nature: ['RIVER', 'FOREST', 'OCEAN', 'STONE', 'CLOUD', 'BREEZE', 'VALLEY'],
  Space: ['PLANET', 'COMET', 'ORBIT', 'GALAXY', 'LUNAR', 'SATURN', 'STAR'],
  Tech: ['PIXEL', 'CACHE', 'STACK', 'ROUTER', 'CODE', 'CLOUD', 'LOGIC'],
  Travel: ['MAP', 'TRAIN', 'HOTEL', 'BEACH', 'ISLAND', 'FLIGHT', 'CAMP'],
};

export interface WordSearchGrid {
  size: number;
  grid: string[][];
  words: string[];
  placements: Record<string, [number, number][]>;
}

export function generateWordSearch(words: string[], size = 10, rng: () => number = Math.random): WordSearchGrid {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
  const placements: Record<string, [number, number][]> = {};
  const dirs: [number, number][] = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  const placedWords: string[] = [];

  for (const raw of words) {
    const word = raw.toUpperCase();
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const sr = Math.floor(rng() * size);
      const sc = Math.floor(rng() * size);
      const er = sr + dr * (word.length - 1);
      const ec = sc + dc * (word.length - 1);
      if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
      let ok = true;
      const coords: [number, number][] = [];
      for (let i = 0; i < word.length; i += 1) {
        const r = sr + dr * i;
        const c = sc + dc * i;
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) {
          ok = false;
          break;
        }
        coords.push([r, c]);
      }
      if (!ok) continue;
      coords.forEach(([r, c], i) => { grid[r][c] = word[i]; });
      placements[word] = coords;
      placedWords.push(word);
      break;
    }
  }
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c] === '') grid[r][c] = letters[Math.floor(rng() * letters.length)];
    }
  }
  return { size, grid, words: placedWords, placements };
}

export function getWordLineCells(a: [number, number], b: [number, number]): [number, number][] | null {
  const dr = b[0] - a[0];
  const dc = b[1] - a[1];
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [a];
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
  const stepR = dr === 0 ? 0 : dr / steps;
  const stepC = dc === 0 ? 0 : dc / steps;
  return Array.from({ length: steps + 1 }, (_, i) => [a[0] + stepR * i, a[1] + stepC * i]);
}

// ===========================================================================
// 4. KLONDIKE SOLITAIRE
// ===========================================================================
export type Suit = 'S' | 'H' | 'D' | 'C';
export interface PlayingCard {
  id: string;
  suit: Suit;
  rank: number; // 1 = A .. 13 = K
  faceUp: boolean;
}

export interface SolitaireState {
  stock: PlayingCard[];
  waste: PlayingCard[];
  foundations: PlayingCard[][]; // 4 piles
  tableau: PlayingCard[][]; // 7 columns
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'H' || suit === 'D';
}

export function canPlaceOnTableau(card: PlayingCard, dest: PlayingCard[]): boolean {
  if (dest.length === 0) return card.rank === 13;
  const top = dest[dest.length - 1];
  return top.faceUp && isRedSuit(top.suit) !== isRedSuit(card.suit) && top.rank === card.rank + 1;
}

export function canPlaceOnFoundation(card: PlayingCard, pile: PlayingCard[]): boolean {
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function createSolitaireGame(rng: () => number = Math.random): SolitaireState {
  const suits: Suit[] = ['S', 'H', 'D', 'C'];
  const deck: PlayingCard[] = [];
  for (const suit of suits) {
    for (let rank = 1; rank <= 13; rank += 1) {
      deck.push({ id: `${suit}${rank}`, suit, rank, faceUp: false });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const tableau: PlayingCard[][] = [];
  let cursor = 0;
  for (let col = 0; col < 7; col += 1) {
    const pile: PlayingCard[] = [];
    for (let r = 0; r <= col; r += 1) {
      pile.push({ ...deck[cursor], faceUp: r === col });
      cursor += 1;
    }
    tableau.push(pile);
  }
  return {
    stock: deck.slice(cursor),
    waste: [],
    foundations: [[], [], [], []],
    tableau,
  };
}

// ===========================================================================
// 5. MAHJONG SOLITAIRE (Layered Pair-Matching)
// ===========================================================================
export interface MahjongTile {
  id: string;
  symbol: string;
  label: string;
  color: string;
  row: number;
  col: number;
  layer: number;
  removed: boolean;
}

const MJ_KINDS = [
  { symbol: '萬', label: 'Wan', color: '#dc2626' },
  { symbol: '筒', label: 'Dot', color: '#2563eb' },
  { symbol: '索', label: 'Bam', color: '#059669' },
  { symbol: '東', label: 'East', color: '#0f172a' },
  { symbol: '南', label: 'South', color: '#0f172a' },
  { symbol: '西', label: 'West', color: '#0f172a' },
  { symbol: '北', label: 'North', color: '#0f172a' },
  { symbol: '中', label: 'Red', color: '#b91c1c' },
  { symbol: '發', label: 'Green', color: '#15803d' },
  { symbol: '白', label: 'White', color: '#475569' },
  { symbol: '春', label: 'Spring', color: '#db2777' },
  { symbol: '夏', label: 'Summer', color: '#d97706' },
];

export function createMahjongBoard(rng: () => number = Math.random): MahjongTile[] {
  // 36 tiles (18 pairs) arranged in a clean 2-layer balanced layout:
  // Layer 0: 4x6 = 24 tiles; Layer 1: 2x6 = 12 tiles centered
  const coords: { row: number; col: number; layer: number }[] = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 6; c += 1) coords.push({ row: r, col: c, layer: 0 });
  }
  for (let r = 1; r < 3; r += 1) {
    for (let c = 0; c < 6; c += 1) coords.push({ row: r, col: c, layer: 1 });
  }
  const pool: typeof MJ_KINDS = [];
  for (let i = 0; i < coords.length / 2; i += 1) {
    const kind = MJ_KINDS[i % MJ_KINDS.length];
    pool.push(kind, kind);
  }
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return coords.map((pos, idx) => ({
    id: `mj-${idx}`,
    ...pool[idx],
    ...pos,
    removed: false,
  }));
}

export function isMahjongTileFree(tiles: readonly MahjongTile[], target: MahjongTile): boolean {
  if (target.removed) return false;
  const blockedAbove = tiles.some(
    (t) => !t.removed && t.layer > target.layer && t.row === target.row && t.col === target.col
  );
  if (blockedAbove) return false;
  const hasLeft = tiles.some(
    (t) => !t.removed && t.layer === target.layer && t.row === target.row && t.col === target.col - 1
  );
  const hasRight = tiles.some(
    (t) => !t.removed && t.layer === target.layer && t.row === target.row && t.col === target.col + 1
  );
  return !(hasLeft && hasRight);
}

export function findMahjongPairHint(tiles: readonly MahjongTile[]): [string, string] | null {
  const free = tiles.filter((t) => isMahjongTileFree(tiles, t));
  for (let i = 0; i < free.length; i += 1) {
    for (let j = i + 1; j < free.length; j += 1) {
      if (free[i].symbol === free[j].symbol) return [free[i].id, free[j].id];
    }
  }
  return null;
}
