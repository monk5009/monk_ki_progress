import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  C4_COLS,
  checkConnectFourWin,
  createC4Board,
  dropConnectFourDisc,
  getConnectFourAiColumn,
  type C4Cell,
} from '../utils/gamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

export function ConnectFourGame({ onBestScore }: { onBestScore: () => void }) {
  const [board, setBoard] = useState<C4Cell[][]>(() => createC4Board());
  const [turn, setTurn] = useState<1 | 2>(1);
  const [vsAi, setVsAi] = useState(true);
  const [wins, setWins] = useState(0);

  const check = checkConnectFourWin(board);
  const winSet = new Set(check.cells?.map(([r, c]) => `${r},${c}`) ?? []);

  const reset = () => {
    playGameSelect();
    setBoard(createC4Board());
    setTurn(1);
  };

  const handleCol = (col: number) => {
    if (check.winner) return;
    const dropped = dropConnectFourDisc(board, col, turn);
    if (!dropped) return;
    playGameMove(turn === 1 ? 0.9 : 1.15);

    const afterHuman = checkConnectFourWin(dropped.board);
    if (afterHuman.winner) {
      setBoard(dropped.board);
      if (afterHuman.winner === 1) {
        const nextWins = wins + 1;
        setWins(nextWins);
        playGameWin();
        if (saveGameHighScore('connect-four', nextWins, 'higher')) onBestScore();
      } else if (afterHuman.winner === 2 && vsAi) {
        playGameOver();
      }
      return;
    }

    if (vsAi && turn === 1) {
      const aiCol = getConnectFourAiColumn(dropped.board, 2);
      const aiDropped = dropConnectFourDisc(dropped.board, aiCol, 2);
      if (aiDropped) {
        const afterAi = checkConnectFourWin(aiDropped.board);
        setBoard(aiDropped.board);
        if (afterAi.winner === 2) playGameOver();
        else setTurn(1);
        return;
      }
    }

    setBoard(dropped.board);
    setTurn(turn === 1 ? 2 : 1);
  };

  const statusText = check.winner
    ? check.winner === 'draw'
      ? "It's a draw!"
      : check.winner === 1
        ? vsAi
          ? 'You win! (Blue)'
          : 'Player 1 wins! (Blue)'
        : vsAi
          ? 'Bot wins! (Coral)'
          : 'Player 2 wins! (Coral)'
    : turn === 1
      ? vsAi
        ? 'Your turn (Blue)'
        : 'Player 1 (Blue)'
      : vsAi
        ? 'Bot turn (Coral)'
        : 'Player 2 (Coral)';

  return (
    <div className="space-y-4 max-w-[460px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { id: true, label: 'vs Smart Bot' },
            { id: false, label: '2 Players' },
          ].map((m) => (
            <button
              key={String(m.id)}
              type="button"
              onClick={() => {
                setVsAi(m.id);
                setBoard(createC4Board());
                setTurn(1);
                playGameSelect();
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                vsAi === m.id
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-200 bg-white text-slate-700'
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

      <div className="rounded-2xl bg-[#1e3a8a] p-2.5 sm:p-3 shadow-inner space-y-2">
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: C4_COLS }, (_, col) => (
            <button
              key={col}
              type="button"
              onClick={() => handleCol(col)}
              disabled={Boolean(check.winner) || board[0][col] !== 0}
              aria-label={`Drop disc in column ${col + 1}`}
              className="rounded-md bg-white/15 hover:bg-white/30 disabled:opacity-30 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              ↓
            </button>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isWin = winSet.has(`${r},${c}`);
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCol(c)}
                  aria-label={`Row ${r + 1}, Column ${c + 1}`}
                  className={`aspect-square rounded-full transition-all cursor-pointer ${
                    cell === 1
                      ? 'bg-sky-400'
                      : cell === 2
                        ? 'bg-rose-500'
                        : 'bg-[#f8fafc]'
                  } ${isWin ? 'ring-4 ring-amber-300 scale-105' : ''}`}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
