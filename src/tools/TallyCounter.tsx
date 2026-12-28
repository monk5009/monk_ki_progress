import { useCallback, useEffect, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { playClick, playTick, playWin, unlockAudio } from '../utils/sounds';

export function TallyCounter() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [target, setTarget] = useState<string>('');
  const [label, setLabel] = useState('Counter');

  const goalNum = target.trim() ? Number(target) : null;

  const increment = useCallback(() => {
    unlockAudio();
    setCount((prev) => {
      const next = prev + step;
      if (goalNum && next === goalNum) {
        playWin();
      } else {
        playTick(1.15, 0.08);
      }
      return next;
    });
  }, [step, goalNum]);

  const decrement = useCallback(() => {
    unlockAudio();
    playTick(0.75, 0.06);
    setCount((prev) => prev - step);
  }, [step]);

  const reset = useCallback(() => {
    playClick();
    setCount(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === '+') {
        e.preventDefault();
        increment();
      } else if (e.key === 'ArrowDown' || e.key === '-') {
        e.preventDefault();
        decrement();
      } else if (e.key.toLowerCase() === 'r') {
        reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [increment, decrement, reset]);

  const progress = goalNum && goalNum > 0 ? Math.min(100, Math.max(0, (count / goalNum) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="counter-label" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Label
          </label>
          <input
            id="counter-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="counter-step" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Step size
          </label>
          <input
            id="counter-step"
            type="number"
            min={1}
            value={step}
            onChange={(e) => setStep(Math.max(1, Number(e.target.value) || 1))}
            className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="counter-target" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Goal chime (optional)
          </label>
          <input
            id="counter-target"
            type="number"
            min={1}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="e.g. 50"
            className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
          />
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 py-10 px-4 space-y-5">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label || 'Counter'}</p>
        <p className="text-7xl sm:text-8xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums select-none">
          {count}
        </p>

        {goalNum && goalNum > 0 && (
          <div className="w-full max-w-xs space-y-1">
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-[#2f7ec4] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-center text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {count >= goalNum ? 'Goal reached!' : `${Math.round(progress)}% of ${goalNum}`}
            </p>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={decrement}
            aria-label="Subtract"
            className="kova-press inline-flex h-16 w-20 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <Minus className="w-7 h-7" />
          </button>
          <button
            type="button"
            onClick={increment}
            aria-label="Add"
            className="kova-press inline-flex h-16 w-36 items-center justify-center gap-2 rounded-xl bg-[#2f7ec4] hover:bg-[#2166a6] text-white text-lg font-bold shadow-sm"
          >
            <Plus className="w-7 h-7" />
            <span>+{step}</span>
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset counter"
            className="kova-press inline-flex h-16 w-16 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Shortcuts: <kbd className="font-mono">Space</kbd> / <kbd className="font-mono">↑</kbd> add · <kbd className="font-mono">↓</kbd> subtract · <kbd className="font-mono">R</kbd> reset
        </p>
      </div>
    </div>
  );
}
