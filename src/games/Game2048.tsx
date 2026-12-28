import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import {
  canMove2048,
  createInitialGrid2048,
  moveGrid2048,
  spawnTile2048,
  type Dir2048,
  type Grid2048,
} from '../utils/gamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

const TILE_STYLES: Record<number, string> = {
  0: 'bg-slate-200/70 text-transparent',
  2: 'bg-[#fefcf8] text-slate-800 border border-slate-200',
  4: 'bg-[#f8efe0] text-slate-800 border border-amber-100',
  8: 'bg-[#f7b267] text-white',
  16: 'bg-[#f48c42] text-white',
  32: 'bg-[#ef6c48] text-white',
  64: 'bg-[#e14938] text-white',
  128: 'bg-[#eab308] text-white',
  256: 'bg-[#d97706] text-white',
  512: 'bg-[#ca8a04] text-white',
  1024: 'bg-[#0284c7] text-white',
  2048: 'bg-[#059669] text-white',
};

export function Game2048({ onBestScore }: { onBestScore: () => void }) {
  const [grid, setGrid] = useState<Grid2048>(() => createInitialGrid2048());
  const [score, setScore] = useState(0);
  const [prevState, setPrevState] = useState<{ grid: Grid2048; score: number } | null>(null);
  const [wonShown, setWonShown] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const performMove = useCallback(
    (dir: Dir2048) => {
      if (gameOver) return;
      const res = moveGrid2048(grid, dir);
      if (!res.moved) return;

      setPrevState({ grid, score });
      const withSpawn = spawnTile2048(res.grid);
      const nextScore = score + res.gained;
      setGrid(withSpawn);
      setScore(nextScore);
      playGameMove(res.gained > 0 ? 1.25 : 0.9);

      if (saveGameHighScore('2048', nextScore, 'higher')) {
        onBestScore();
      }
      if (!wonShown && !keepPlaying && withSpawn.some((r) => r.some((v) => v >= 2048))) {
        setWonShown(true);
        playGameWin();
      }
      if (!canMove2048(withSpawn)) {
        setGameOver(true);
        playGameOver();
      }
    },
    [gameOver, grid, keepPlaying, onBestScore, score, wonShown]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const map: Record<string, Dir2048> = {
        ArrowLeft: 'left',
        a: 'left',
        A: 'left',
        ArrowRight: 'right',
        d: 'right',
        D: 'right',
        ArrowUp: 'up',
        w: 'up',
        W: 'up',
        ArrowDown: 'down',
        s: 'down',
        S: 'down',
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        performMove(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [performMove]);

  const restart = () => {
    playGameSelect();
    setGrid(createInitialGrid2048());
    setScore(0);
    setPrevState(null);
    setWonShown(false);
    setKeepPlaying(false);
    setGameOver(false);
  };

  const undo = () => {
    if (!prevState) return;
    playGameSelect();
    setGrid(prevState.grid);
    setScore(prevState.score);
    setPrevState(null);
    setGameOver(false);
  };

  return (
    <div className="space-y-4 max-w-[380px] mx-auto">
      <div className="flex items-center justify-between gap-2">
        <div className="rounded-lg bg-slate-100 border border-slate-200 px-3.5 py-1.5 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Score</p>
          <p className="text-lg font-bold text-slate-900 tabular-nums">{score}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={!prevState}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center gap-1 rounded-lg bg-[#2f7ec4] hover:bg-[#23659f] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      <div
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStart.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStart.current.x;
          const dy = t.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) performMove(dx > 0 ? 'right' : 'left');
          else performMove(dy > 0 ? 'down' : 'up');
        }}
        className="relative rounded-xl bg-slate-300/80 p-2.5 grid grid-cols-4 gap-2.5 touch-none select-none"
      >
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={`aspect-square rounded-lg flex items-center justify-center font-bold tabular-nums transition-colors ${
              TILE_STYLES[val] ?? 'bg-slate-900 text-white'
            } ${val >= 1024 ? 'text-xl' : val >= 128 ? 'text-2xl' : 'text-3xl'}`}
          >
            {val > 0 ? val : ''}
          </div>
        ))}

        {wonShown && !keepPlaying && (
          <div className="absolute inset-0 rounded-xl bg-white/90 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="text-2xl font-bold text-emerald-700">You reached 2048!</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setKeepPlaying(true)}
                className="rounded-lg bg-emerald-600 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Keep playing
              </button>
              <button
                type="button"
                onClick={restart}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                New game
              </button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 rounded-xl bg-white/90 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="text-2xl font-bold text-slate-900">Game over</p>
            <p className="text-sm text-slate-600">Final score: {score}</p>
            <button
              type="button"
              onClick={restart}
              className="rounded-lg bg-[#2f7ec4] text-white px-5 py-2 text-sm font-semibold cursor-pointer"
            >
              Play again
            </button>
          </div>
        )}
      </div>

      {/* Touch-friendly directional buttons */}
      <div className="grid grid-cols-3 gap-1.5 max-w-[180px] mx-auto sm:hidden">
        <div />
        <button type="button" onClick={() => performMove('up')} className="rounded-lg border border-slate-200 bg-white py-2 text-sm font-bold">↑</button>
        <div />
        <button type="button" onClick={() => performMove('left')} className="rounded-lg border border-slate-200 bg-white py-2 text-sm font-bold">←</button>
        <button type="button" onClick={() => performMove('down')} className="rounded-lg border border-slate-200 bg-white py-2 text-sm font-bold">↓</button>
        <button type="button" onClick={() => performMove('right')} className="rounded-lg border border-slate-200 bg-white py-2 text-sm font-bold">→</button>
      </div>
    </div>
  );
}
