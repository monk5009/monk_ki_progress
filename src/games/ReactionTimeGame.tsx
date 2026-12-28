import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

type Phase = 'idle' | 'waiting' | 'ready' | 'early' | 'result';

export function ReactionTimeGame({ onBestScore }: { onBestScore: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [ms, setMs] = useState<number | null>(null);
  const [rounds, setRounds] = useState<number[]>([]);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const beginRound = useCallback(() => {
    clearTimer();
    playGameSelect();
    setPhase('waiting');
    setMs(null);
    const delay = 1400 + Math.random() * 2400;
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setPhase('ready');
      playGameMove(1.3);
    }, delay);
  }, []);

  const handleTap = useCallback(() => {
    if (phase === 'idle' || phase === 'result' || phase === 'early') {
      beginRound();
      return;
    }
    if (phase === 'waiting') {
      clearTimer();
      setPhase('early');
      playGameOver();
      return;
    }
    if (phase === 'ready') {
      const elapsed = Math.max(1, Math.round(performance.now() - startRef.current));
      setMs(elapsed);
      setPhase('result');
      playGameWin();
      setRounds((prev) => [...prev.slice(-4), elapsed]);
      if (saveGameHighScore('reaction-time', elapsed, 'lower')) onBestScore();
    }
  }, [beginRound, onBestScore, phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleTap]);

  const avg = rounds.length > 0 ? Math.round(rounds.reduce((a, b) => a + b, 0) / rounds.length) : null;

  const panelClass =
    phase === 'ready'
      ? 'bg-emerald-600 text-white border-emerald-700'
      : phase === 'waiting'
        ? 'bg-rose-600 text-white border-rose-700'
        : phase === 'early'
          ? 'bg-amber-500 text-white border-amber-600'
          : 'bg-sky-50 text-slate-900 border-sky-200 hover:bg-sky-100';

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <button
        type="button"
        onClick={handleTap}
        className={`w-full min-h-[240px] rounded-2xl border-2 px-6 py-10 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer select-none ${panelClass}`}
      >
        {phase === 'idle' && (
          <>
            <p className="text-2xl font-bold">Tap or press Space to start</p>
            <p className="text-sm opacity-80">Click as soon as the panel turns green.</p>
          </>
        )}
        {phase === 'waiting' && (
          <>
            <p className="text-3xl font-bold">Wait for green...</p>
            <p className="text-sm opacity-90">Hold steady — do not click early.</p>
          </>
        )}
        {phase === 'ready' && (
          <p className="text-4xl font-bold">TAP NOW!</p>
        )}
        {phase === 'early' && (
          <>
            <p className="text-2xl font-bold">Too soon!</p>
            <p className="text-sm opacity-90">Tap anywhere to try again.</p>
          </>
        )}
        {phase === 'result' && (
          <>
            <p className="text-5xl font-bold tabular-nums">{ms} ms</p>
            <p className="text-sm opacity-80">Tap to run another round ({rounds.length}/5)</p>
          </>
        )}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-700 tabular-nums">
        <span>Rounds: {rounds.length > 0 ? rounds.map((r) => `${r}ms`).join(', ') : '—'}</span>
        <div className="flex items-center gap-3">
          {avg !== null && (
            <strong className="text-slate-900">Average: {avg} ms</strong>
          )}
          {rounds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setRounds([]);
                setPhase('idle');
                setMs(null);
              }}
              className="inline-flex items-center gap-1 text-[#2f7ec4] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
