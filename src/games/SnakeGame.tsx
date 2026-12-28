import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { spawnSnakeFood, stepSnake, type Point, type SnakeDir } from '../utils/gamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

const GRID = 16;
const INIT_SNAKE: Point[] = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];

export function SnakeGame({ onBestScore }: { onBestScore: () => void }) {
  const [snake, setSnake] = useState<Point[]>(INIT_SNAKE);
  const [food, setFood] = useState<Point>(() => spawnSnakeFood(GRID, INIT_SNAKE));
  const [dir, setDir] = useState<SnakeDir>('right');
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dead, setDead] = useState(false);
  const [won, setWon] = useState(false);
  const [score, setScore] = useState(0);
  const nextDirRef = useRef<SnakeDir>('right');

  const changeDir = useCallback((candidate: SnakeDir) => {
    const opp: Record<SnakeDir, SnakeDir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (opp[nextDirRef.current] !== candidate) {
      nextDirRef.current = candidate;
      setDir(candidate);
    }
  }, []);

  const startGame = () => {
    playGameSelect();
    setSnake(INIT_SNAKE);
    setFood(spawnSnakeFood(GRID, INIT_SNAKE));
    nextDirRef.current = 'right';
    setDir('right');
    setScore(0);
    setDead(false);
    setWon(false);
    setPaused(false);
    setRunning(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        if (running && !dead && !won) {
          e.preventDefault();
          setPaused((p) => !p);
        }
        return;
      }
      const map: Record<string, SnakeDir> = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right',
      };
      if (map[e.key]) {
        e.preventDefault();
        changeDir(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [changeDir, dead, running, won]);

  useEffect(() => {
    if (!running || paused || dead || won) return;
    const speedMs = Math.max(85, 165 - Math.min(80, score * 3));
    const timer = window.setInterval(() => {
      setSnake((current) => {
        const res = stepSnake(current, nextDirRef.current, food, GRID);
        if (res.dead) {
          setDead(true);
          setRunning(false);
          playGameOver();
          return current;
        }
        if (res.ate) {
          const nextScore = score + 1;
          setScore(nextScore);
          if (saveGameHighScore('snake', nextScore, 'higher')) onBestScore();
          if (res.won) {
            setWon(true);
            setRunning(false);
            playGameWin();
          } else {
            playGameMove(1.2);
            setFood(spawnSnakeFood(GRID, res.snake));
          }
        }
        return res.snake;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [dead, food, onBestScore, paused, running, score, won]);

  const snakeSet = new Map<string, number>();
  snake.forEach((p, idx) => snakeSet.set(`${p.x},${p.y}`, idx));

  return (
    <div className="space-y-4 max-w-[380px] mx-auto">
      <div className="flex items-center justify-between gap-2">
        <div className="rounded-lg bg-slate-100 border border-slate-200 px-3.5 py-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Score</p>
          <p className="text-lg font-bold text-slate-900 tabular-nums">{score}</p>
        </div>

        <div className="flex items-center gap-2">
          {running && !dead && !won && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{running ? 'Restart' : 'Start Game'}</span>
          </button>
        </div>
      </div>

      <div className="relative rounded-xl border-2 border-slate-300 bg-[#f6faf6] p-1.5">
        <div
          className="grid gap-[1px]"
          style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}
          aria-label={`Snake board, direction ${dir}, score ${score}`}
        >
          {Array.from({ length: GRID * GRID }, (_, idx) => {
            const x = idx % GRID;
            const y = Math.floor(idx / GRID);
            const segIdx = snakeSet.get(`${x},${y}`);
            const isFood = food.x === x && food.y === y;
            return (
              <div
                key={idx}
                className={`aspect-square rounded-[2px] ${
                  segIdx === 0
                    ? 'bg-emerald-700'
                    : segIdx !== undefined
                      ? 'bg-emerald-500'
                      : isFood
                        ? 'bg-rose-500 rounded-full scale-90'
                        : 'bg-white/70'
                }`}
              />
            );
          })}
        </div>

        {!running && (
          <div className="absolute inset-0 rounded-xl bg-white/85 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="text-xl font-bold text-slate-900">
              {won ? 'You cleared the board!' : dead ? `Game Over — Score ${score}` : 'Ready to play Snake?'}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 text-sm font-semibold cursor-pointer"
            >
              {dead || won ? 'Play again' : 'Start'}
            </button>
          </div>
        )}

        {running && paused && (
          <div className="absolute inset-0 rounded-xl bg-white/80 flex items-center justify-center">
            <p className="text-xl font-bold text-slate-800">Paused</p>
          </div>
        )}
      </div>

      {/* Touch D-pad */}
      <div className="grid grid-cols-3 gap-1.5 max-w-[180px] mx-auto">
        <div />
        <button type="button" onClick={() => changeDir('up')} aria-label="Up" className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-sm font-bold cursor-pointer">↑</button>
        <div />
        <button type="button" onClick={() => changeDir('left')} aria-label="Left" className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-sm font-bold cursor-pointer">←</button>
        <button type="button" onClick={() => changeDir('down')} aria-label="Down" className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-sm font-bold cursor-pointer">↓</button>
        <button type="button" onClick={() => changeDir('right')} aria-label="Right" className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-sm font-bold cursor-pointer">→</button>
      </div>
    </div>
  );
}
