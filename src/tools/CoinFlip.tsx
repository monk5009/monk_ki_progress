import { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { playClick, playCoin, unlockAudio } from '../utils/sounds';

export function CoinFlip() {
  const [result, setResult] = useState<'Heads' | 'Tails'>('Heads');
  const [rotation, setRotation] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [counts, setCounts] = useState({ Heads: 0, Tails: 0 });
  const [history, setHistory] = useState<Array<'Heads' | 'Tails'>>([]);

  const flip = useCallback(() => {
    if (flipping) return;
    unlockAudio();
    playCoin();
    setFlipping(true);
    const next: 'Heads' | 'Tails' = Math.random() < 0.5 ? 'Heads' : 'Tails';
    // Ensure landing face matches rotation mod 360 (0 = Heads, 180 = Tails)
    const baseSpins = 4 * 360;
    const currentMod = rotation % 360;
    const targetMod = next === 'Heads' ? 0 : 180;
    const delta = baseSpins + ((targetMod - currentMod + 360) % 360);
    setRotation((prev) => prev + delta);

    window.setTimeout(() => {
      setResult(next);
      setCounts((prev) => ({ ...prev, [next]: prev[next] + 1 }));
      setHistory((prev) => [next, ...prev].slice(0, 14));
      setFlipping(false);
    }, 880);
  }, [flipping, rotation]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        flip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flip]);

  const total = counts.Heads + counts.Tails;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center gap-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 py-10 px-4">
        <div
          className="coin-scene h-44 w-44 cursor-pointer select-none"
          onClick={flip}
          role="button"
          tabIndex={0}
          aria-label="Flip coin"
          onKeyDown={(e) => {
            if (e.key === 'Enter') flip();
          }}
        >
          <div
            className="coin-inner relative h-full w-full"
            style={{ transform: `rotateY(${rotation}deg)` }}
          >
            {/* Heads */}
            <div className="coin-face absolute inset-0 flex flex-col items-center justify-center rounded-full border-4 border-amber-600 bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 shadow-lg">
              <span className="text-4xl font-bold text-amber-950">H</span>
              <span className="text-xs font-semibold tracking-wider text-amber-900">HEADS</span>
            </div>
            {/* Tails */}
            <div className="coin-face coin-back absolute inset-0 flex flex-col items-center justify-center rounded-full border-4 border-slate-500 bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 shadow-lg">
              <span className="text-4xl font-bold text-slate-900">T</span>
              <span className="text-xs font-semibold tracking-wider text-slate-700">TAILS</span>
            </div>
          </div>
        </div>

        <p className="text-2xl font-bold text-slate-900 dark:text-white">
          {flipping ? 'Flipping…' : total === 0 ? 'Tap coin to flip' : result}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={flip}
            disabled={flipping}
            className="kova-press rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Flip coin (Space)
          </button>
          {total > 0 && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setCounts({ Heads: 0, Tails: 0 });
                setHistory([]);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Heads</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{counts.Heads}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tails</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{counts.Tails}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Flips</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{total}</p>
        </div>
      </div>

      {history.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 mr-1">History:</span>
          {history.map((h, i) => (
            <span
              key={i}
              className={`rounded-md px-2 py-0.5 font-semibold ${
                h === 'Heads'
                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                  : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
              }`}
            >
              {h[0]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
