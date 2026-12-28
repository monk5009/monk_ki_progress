import { useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import {
  applyChessMove,
  createChessBoard,
  getChessAiMove,
  getChessLegalMoves,
  getChessStatus,
  type CastlingRights,
  type ChessBoard,
  type ChessColor,
  type ChessKind,
  type ChessMove,
} from '../utils/boardGamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

const PIECE_GLYPH: Record<ChessColor, Record<ChessKind, string>> = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};

const INIT_CASTLING: CastlingRights = { wK: true, wQ: true, bK: true, bQ: true };

interface Snapshot {
  board: ChessBoard;
  turn: ChessColor;
  castling: CastlingRights;
}

export function ChessGame({ onBestScore }: { onBestScore: () => void }) {
  const [board, setBoard] = useState<ChessBoard>(() => createChessBoard());
  const [turn, setTurn] = useState<ChessColor>('w');
  const [castling, setCastling] = useState<CastlingRights>(INIT_CASTLING);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [vsAi, setVsAi] = useState(true);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [wins, setWins] = useState(0);

  const status = getChessStatus(board, turn, castling);
  const legalForSelected: ChessMove[] = selected
    ? getChessLegalMoves(board, turn, castling, selected)
    : [];

  const reset = () => {
    playGameSelect();
    setBoard(createChessBoard());
    setTurn('w');
    setCastling(INIT_CASTLING);
    setSelected(null);
    setHistory([]);
  };

  const undo = () => {
    if (history.length === 0) return;
    playGameSelect();
    const stepsBack = vsAi && history.length >= 2 && turn === 'w' ? 2 : 1;
    const snap = history[history.length - stepsBack];
    setBoard(snap.board);
    setTurn(snap.turn);
    setCastling(snap.castling);
    setHistory((h) => h.slice(0, -stepsBack));
    setSelected(null);
  };

  const performMove = (move: ChessMove, curBoard: ChessBoard, curTurn: ChessColor, curCastle: CastlingRights) => {
    const applied = applyChessMove(curBoard, move, curCastle);
    const nextTurn: ChessColor = curTurn === 'w' ? 'b' : 'w';
    const nextStatus = getChessStatus(applied.board, nextTurn, applied.castling);

    setHistory((h) => [...h, { board: curBoard, turn: curTurn, castling: curCastle }]);
    setBoard(applied.board);
    setCastling(applied.castling);
    setTurn(nextTurn);
    setSelected(null);

    if (nextStatus === 'checkmate') {
      if (curTurn === 'w') {
        const nw = wins + 1;
        setWins(nw);
        playGameWin();
        if (saveGameHighScore('chess', nw, 'higher')) onBestScore();
      } else {
        playGameOver();
      }
      return;
    }
    playGameMove(curBoard[move.to[0]][move.to[1]] ? 1.3 : 1);

    if (vsAi && nextTurn === 'b' && nextStatus !== 'stalemate') {
      window.setTimeout(() => {
        const aiMove = getChessAiMove(applied.board, 'b', applied.castling);
        if (!aiMove) return;
        const aiApplied = applyChessMove(applied.board, aiMove, applied.castling);
        const afterStatus = getChessStatus(aiApplied.board, 'w', aiApplied.castling);
        setHistory((h) => [...h, { board: applied.board, turn: 'b', castling: applied.castling }]);
        setBoard(aiApplied.board);
        setCastling(aiApplied.castling);
        setTurn('w');
        if (afterStatus === 'checkmate') playGameOver();
        else playGameMove(0.85);
      }, 280);
    }
  };

  const handleSquare = (r: number, c: number) => {
    if (status === 'checkmate' || status === 'stalemate') return;
    if (vsAi && turn === 'b') return;

    const chosen = legalForSelected.find((m) => m.to[0] === r && m.to[1] === c);
    if (chosen) {
      performMove(chosen, board, turn, castling);
      return;
    }
    const piece = board[r][c];
    if (piece && piece.color === turn) {
      setSelected([r, c]);
      playGameSelect();
    } else {
      setSelected(null);
    }
  };

  const statusText =
    status === 'checkmate'
      ? `Checkmate! ${turn === 'w' ? 'Black' : 'White'} wins.`
      : status === 'stalemate'
        ? 'Stalemate — Draw!'
        : status === 'check'
          ? `${turn === 'w' ? 'White' : 'Black'} is in check!`
          : turn === 'w'
            ? 'White to move'
            : vsAi
              ? 'Black Bot thinking…'
              : 'Black to move';

  return (
    <div className="space-y-4 max-w-[460px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { id: true, label: 'vs Bot' },
            { id: false, label: '2 Players' },
          ].map((m) => (
            <button
              key={String(m.id)}
              type="button"
              onClick={() => {
                setVsAi(m.id);
                reset();
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                vsAi === m.id ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white' : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={undo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New game</span>
          </button>
        </div>
      </div>

      <p
        role="status"
        className={`text-center text-sm font-semibold ${
          status === 'checkmate' || status === 'check' ? 'text-rose-700' : 'text-slate-800'
        }`}
      >
        {statusText}
      </p>

      <div className="grid grid-cols-8 border-2 border-slate-800 rounded-lg overflow-hidden select-none">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isTarget = legalForSelected.some((m) => m.to[0] === r && m.to[1] === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleSquare(r, c)}
                aria-label={`Square ${'abcdefgh'[c]}${8 - r}`}
                className={`aspect-square relative flex items-center justify-center text-2xl sm:text-3xl leading-none cursor-pointer transition-colors ${
                  isSel
                    ? 'bg-amber-200'
                    : isDark
                      ? 'bg-[#b7c5d3]'
                      : 'bg-[#f8fafc]'
                }`}
              >
                {isTarget && !piece && (
                  <span className="h-3 w-3 rounded-full bg-emerald-600/70" />
                )}
                {isTarget && piece && (
                  <span className="absolute inset-0.5 rounded-full border-2 border-rose-500/80" />
                )}
                {piece && (
                  <span className={piece.color === 'w' ? 'text-slate-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]' : 'text-slate-950'}>
                    {PIECE_GLYPH[piece.color][piece.kind]}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
