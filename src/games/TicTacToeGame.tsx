import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  checkTicTacToeWinner,
  getTicTacToeBestMove,
  type TttCell,
} from '../utils/gamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

type Mode = 'unbeatable' | 'easy' | '2p';

export function TicTacToeGame({ onBestScore }: { onBestScore: () => void }) {
  const [board, setBoard] = useState<TttCell[]>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<Mode>('unbeatable');
  const [stats, setStats] = useState({ x: 0, o: 0, draw: 0, streak: 0 });

  const result = checkTicTacToeWinner(board);

  const finalize = (winner: 'X' | 'O' | 'draw') => {
    setStats((prev) => {
      const nextStreak = winner === 'X' ? prev.streak + 1 : 0;
      if (winner === 'X') {
        playGameWin();
        if (saveGameHighScore('tic-tac-toe', nextStreak, 'higher')) onBestScore();
      } else if (winner === 'O' && mode !== '2p') {
        playGameOver();
      }
      return {
        x: prev.x + (winner === 'X' ? 1 : 0),
        o: prev.o + (winner === 'O' ? 1 : 0),
        draw: prev.draw + (winner === 'draw' ? 1 : 0),
        streak: nextStreak,
      };
    });
  };

  const resetBoard = () => {
    playGameSelect();
    setBoard(Array(9).fill(null));
    setTurn('X');
  };

  const handleCell = (idx: number) => {
    if (board[idx] !== null || result.winner !== null) return;
    const next = [...board];
    next[idx] = turn;
    playGameMove(turn === 'X' ? 1 : 1.25);

    const check = checkTicTacToeWinner(next);
    if (check.winner) {
      setBoard(next);
      finalize(check.winner);
      return;
    }

    if (mode !== '2p' && turn === 'X') {
      const aiIdx = getTicTacToeBestMove(next, mode);
      if (aiIdx >= 0) {
        next[aiIdx] = 'O';
        const afterAi = checkTicTacToeWinner(next);
        setBoard(next);
        if (afterAi.winner) {
          finalize(afterAi.winner);
        } else {
          setTurn('X');
        }
        return;
      }
    }

    setBoard(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  const statusText = result.winner
    ? result.winner === 'draw'
      ? "It's a draw!"
      : mode === '2p'
        ? `Player ${result.winner} wins!`
        : result.winner === 'X'
          ? 'You win!'
          : 'Bot wins!'
    : mode === '2p'
      ? `Turn: Player ${turn}`
      : turn === 'X'
        ? 'Your turn (X)'
        : 'Bot thinking (O)';

  return (
    <div className="space-y-5 max-w-md mx-auto">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(
          [
            { id: 'unbeatable', label: 'Unbeatable Bot' },
            { id: 'easy', label: 'Easy Bot' },
            { id: '2p', label: '2 Players' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMode(m.id);
              setBoard(Array(9).fill(null));
              setTurn('X');
              playGameSelect();
            }}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              mode === m.id
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 tabular-nums">
        <span>X Wins: {stats.x}</span>
        <span>Draws: {stats.draw}</span>
        <span>O Wins: {stats.o}</span>
      </div>

      <p
        role="status"
        className={`text-center text-sm font-semibold ${
          result.winner === 'X'
            ? 'text-emerald-700'
            : result.winner === 'O' && mode !== '2p'
              ? 'text-rose-600'
              : 'text-slate-800'
        }`}
      >
        {statusText}
      </p>

      <div className="grid grid-cols-3 gap-2.5 max-w-[300px] mx-auto">
        {board.map((cell, idx) => {
          const isWin = result.line?.includes(idx) ?? false;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCell(idx)}
              aria-label={`Square ${idx + 1}, ${cell ?? 'empty'}`}
              className={`aspect-square rounded-xl border text-4xl font-bold flex items-center justify-center transition-all cursor-pointer select-none ${
                isWin
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-700 scale-[1.03]'
                  : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300'
              } ${cell === 'X' ? 'text-[#2563eb]' : 'text-rose-600'}`}
            >
              {cell}
            </button>
          );
        })}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={resetBoard}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>New round</span>
        </button>
      </div>
    </div>
  );
}
