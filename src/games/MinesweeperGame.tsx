import { useEffect, useState } from 'react';
import { Flag, RotateCcw } from 'lucide-react';
import {
  checkMinesweeperWin,
  createEmptyMineBoard,
  populateMinesweeperBoard,
  revealMinesweeperCell,
  type MineCell,
} from '../utils/gamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

const NUM_COLORS: Record<number, string> = {
  1: 'text-blue-600',
  2: 'text-emerald-600',
  3: 'text-rose-600',
  4: 'text-indigo-700',
  5: 'text-amber-700',
  6: 'text-teal-700',
  7: 'text-slate-900',
  8: 'text-slate-500',
};

type Preset = { id: 'easy' | 'medium'; label: string; rows: number; cols: number; mines: number };
const PRESETS: Preset[] = [
  { id: 'easy', label: 'Easy (9×9)', rows: 9, cols: 9, mines: 10 },
  { id: 'medium', label: 'Medium (12×12)', rows: 12, cols: 12, mines: 24 },
];

export function MinesweeperGame({ onBestScore }: { onBestScore: () => void }) {
  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [board, setBoard] = useState<MineCell[][]>(() => createEmptyMineBoard(9, 9));
  const [initialized, setInitialized] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!initialized || status !== 'playing') return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [initialized, status]);

  const reset = (nextPreset = preset) => {
    playGameSelect();
    setPreset(nextPreset);
    setBoard(createEmptyMineBoard(nextPreset.rows, nextPreset.cols));
    setInitialized(false);
    setStatus('playing');
    setSeconds(0);
    setFlagMode(false);
  };

  const toggleFlag = (r: number, c: number) => {
    if (status !== 'playing' || !initialized) return;
    setBoard((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      if (!next[r][c].revealed) {
        next[r][c].flagged = !next[r][c].flagged;
        playGameSelect();
      }
      return next;
    });
  };

  const handleCell = (r: number, c: number) => {
    if (status !== 'playing') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    let active = board;
    if (!initialized) {
      active = populateMinesweeperBoard(preset.rows, preset.cols, preset.mines, r, c);
      setInitialized(true);
    }
    const res = revealMinesweeperCell(active, r, c);
    setBoard(res.board);
    if (res.hitMine) {
      setStatus('lost');
      playGameOver();
    } else if (checkMinesweeperWin(res.board)) {
      setStatus('won');
      playGameWin();
      if (saveGameHighScore('minesweeper', Math.max(1, seconds), 'lower')) onBestScore();
    } else {
      playGameMove(1.05);
    }
  };

  const flaggedCount = board.flat().filter((c) => c.flagged).length;

  return (
    <div className="space-y-4 max-w-[460px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => reset(p)}
              className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                preset.id === p.id
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New board</span>
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 tabular-nums">
        <span>Mines left: {Math.max(0, preset.mines - flaggedCount)}</span>
        <span>Time: {seconds}s</span>
        <button
          type="button"
          onClick={() => setFlagMode((f) => !f)}
          aria-pressed={flagMode}
          className={`inline-flex items-center gap-1 rounded px-2 py-1 border cursor-pointer ${
            flagMode ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-white border-slate-200 text-slate-600'
          }`}
        >
          <Flag className="w-3 h-3" />
          <span>{flagMode ? 'Flagging' : 'Digging'}</span>
        </button>
      </div>

      {status !== 'playing' && (
        <p
          role="status"
          className={`text-center text-sm font-semibold ${
            status === 'won' ? 'text-emerald-700' : 'text-rose-600'
          }`}
        >
          {status === 'won' ? `Cleared in ${seconds}s!` : 'Boom! Hit a mine. Try again.'}
        </p>
      )}

      <div
        className="grid gap-1 rounded-xl bg-slate-200/80 p-2 select-none"
        style={{ gridTemplateColumns: `repeat(${preset.cols}, minmax(0, 1fr))` }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handleCell(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleFlag(r, c);
              }}
              aria-label={`Cell ${r + 1}, ${c + 1}`}
              className={`aspect-square rounded-[4px] flex items-center justify-center text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                cell.revealed
                  ? cell.isMine
                    ? 'bg-rose-500 text-white'
                    : 'bg-white text-slate-700'
                  : 'bg-slate-300 hover:bg-slate-400/70 shadow-inner'
              } ${cell.revealed && !cell.isMine ? NUM_COLORS[cell.adjacent] ?? '' : ''}`}
            >
              {cell.revealed
                ? cell.isMine
                  ? '●'
                  : cell.adjacent > 0
                    ? cell.adjacent
                    : ''
                : cell.flagged
                  ? '⚑'
                  : ''}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
