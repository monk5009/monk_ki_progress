import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  applyCheckersMove,
  createCheckersBoard,
  getAllCheckersMoves,
  getCheckersMovesForPiece,
  getCheckersWinner,
  isCheckersOwner,
  type CheckersBoard,
  type CheckersMove,
} from '../utils/boardGamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

export function CheckersGame({ onBestScore }: { onBestScore: () => void }) {
  const [board, setBoard] = useState<CheckersBoard>(() => createCheckersBoard());
  const [turn, setTurn] = useState<'r' | 'b'>('r');
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [vsAi, setVsAi] = useState(true);
  const [forcedPiece, setForcedPiece] = useState<[number, number] | null>(null);
  const [wins, setWins] = useState(0);

  const winner = getCheckersWinner(board, turn);
  const allValid = getAllCheckersMoves(board, turn);
  const activeMoves: CheckersMove[] = selected
    ? allValid.filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1])
    : [];

  const reset = () => {
    playGameSelect();
    setBoard(createCheckersBoard());
    setTurn('r');
    setSelected(null);
    setForcedPiece(null);
  };

  const runBotTurn = (currentBoard: CheckersBoard) => {
    window.setTimeout(() => {
      let active = currentBoard;
      let chainFrom: [number, number] | null = null;
      for (let guard = 0; guard < 6; guard += 1) {
        const pool: CheckersMove[] = chainFrom
          ? getCheckersMovesForPiece(active, chainFrom[0], chainFrom[1]).filter((m) => Boolean(m.capture))
          : getAllCheckersMoves(active, 'b');
        if (pool.length === 0) break;
        const pick: CheckersMove = pool.find((m) => Boolean(m.capture)) ?? pool[Math.floor(Math.random() * pool.length)];
        const applied = applyCheckersMove(active, pick);
        active = applied.board;
        if (applied.canChainCapture) {
          chainFrom = pick.to;
        } else {
          break;
        }
      }
      setBoard(active);
      setTurn('r');
      setSelected(null);
      setForcedPiece(null);
      playGameMove(0.85);
      if (getCheckersWinner(active, 'r') === 'b') playGameOver();
    }, 260);
  };

  const handleCellClick = (r: number, c: number) => {
    if (winner) return;
    if (vsAi && turn === 'b') return;

    const chosenMove = activeMoves.find((m) => m.to[0] === r && m.to[1] === c);
    if (chosenMove) {
      const applied = applyCheckersMove(board, chosenMove);
      setBoard(applied.board);
      playGameMove(chosenMove.capture ? 1.3 : 1);

      if (applied.canChainCapture) {
        setSelected(chosenMove.to);
        setForcedPiece(chosenMove.to);
        return;
      }

      const nextTurn: 'r' | 'b' = turn === 'r' ? 'b' : 'r';
      setSelected(null);
      setForcedPiece(null);
      const nextWinner = getCheckersWinner(applied.board, nextTurn);
      if (nextWinner) {
        setTurn(nextTurn);
        if (nextWinner === 'r') {
          const nw = wins + 1;
          setWins(nw);
          playGameWin();
          if (saveGameHighScore('checkers', nw, 'higher')) onBestScore();
        } else {
          playGameOver();
        }
        return;
      }
      setTurn(nextTurn);
      if (vsAi && nextTurn === 'b') runBotTurn(applied.board);
      return;
    }

    if (forcedPiece && (forcedPiece[0] !== r || forcedPiece[1] !== c)) return;
    if (isCheckersOwner(board[r][c], turn) && allValid.some((m) => m.from[0] === r && m.from[1] === c)) {
      setSelected([r, c]);
      playGameSelect();
    } else {
      setSelected(null);
    }
  };

  const statusText = winner
    ? winner === 'r'
      ? 'Red wins!'
      : vsAi
        ? 'Dark Bot wins!'
        : 'Dark wins!'
    : turn === 'r'
      ? forcedPiece
        ? 'Chain capture! Keep jumping'
        : 'Red turn (click a piece)'
      : vsAi
        ? 'Bot thinking…'
        : 'Dark turn';

  return (
    <div className="space-y-4 max-w-[440px] mx-auto">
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
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New game</span>
        </button>
      </div>

      <p role="status" className="text-center text-sm font-semibold text-slate-800">
        {statusText}
      </p>

      <div className="grid grid-cols-8 border-2 border-slate-800 rounded-lg overflow-hidden select-none">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isTarget = activeMoves.some((m) => m.to[0] === r && m.to[1] === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                aria-label={`Row ${r + 1}, Col ${c + 1}`}
                className={`aspect-square flex items-center justify-center relative cursor-pointer ${
                  isSel
                    ? 'bg-amber-200'
                    : isDark
                      ? 'bg-[#b5c3d1]'
                      : 'bg-[#f8fafc]'
                }`}
              >
                {isTarget && (
                  <span className="h-3.5 w-3.5 rounded-full bg-emerald-500/80 ring-2 ring-white" />
                )}
                {piece && !isTarget && (
                  <span
                    className={`w-[72%] h-[72%] rounded-full border-2 flex items-center justify-center text-xs font-bold shadow-sm ${
                      piece === 'r' || piece === 'R'
                        ? 'bg-rose-600 border-rose-800 text-amber-200'
                        : 'bg-slate-800 border-slate-950 text-amber-300'
                    }`}
                  >
                    {piece === 'R' || piece === 'B' ? '♛' : ''}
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
