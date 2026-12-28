import { useEffect, useRef, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { playClick, playTick, unlockAudio } from '../utils/sounds';

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const hundredths = Math.floor((ms % 1000) / 10);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(remMins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  }
  return `${String(remMins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

export function StopwatchTool() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Array<{ id: number; time: number; split: number }>>([]);
  const startRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    startRef.current = performance.now() - elapsed;
    const tick = (now: number) => {
      setElapsed(now - startRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const toggle = () => {
    unlockAudio();
    playClick();
    setRunning((r) => !r);
  };

  const addLap = () => {
    playTick(1.2, 0.06);
    setLaps((prev) => {
      const last = prev[0]?.time ?? 0;
      return [{ id: prev.length + 1, time: elapsed, split: elapsed - last }, ...prev];
    });
  };

  const reset = () => {
    playClick();
    setRunning(false);
    setElapsed(0);
    setLaps([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 py-12 px-4 space-y-6">
        <p className="text-5xl sm:text-7xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white select-none">
          {formatElapsed(elapsed)}
        </p>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          <button
            type="button"
            onClick={toggle}
            className={`kova-press inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white ${
              running ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#2f7ec4] hover:bg-[#2166a6]'
            }`}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={addLap}
            disabled={!running && elapsed === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 disabled:opacity-45 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <Flag className="w-4 h-4" />
            <span>Lap</span>
          </button>

          <button
            type="button"
            onClick={reset}
            disabled={elapsed === 0 && laps.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 disabled:opacity-45 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 text-left font-medium">Lap</th>
                <th className="py-2.5 px-4 text-right font-medium">Split</th>
                <th className="py-2.5 px-4 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
              {laps.map((lap) => (
                <tr key={lap.id}>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-400">#{lap.id}</td>
                  <td className="py-2 px-4 text-right text-slate-700 dark:text-slate-300">+{formatElapsed(lap.split)}</td>
                  <td className="py-2 px-4 text-right font-semibold text-slate-900 dark:text-white">{formatElapsed(lap.time)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
