import { useEffect, useState } from 'react';
import { Bell, Pause, Play, RotateCcw } from 'lucide-react';
import { playBell, playClick, playTick, unlockAudio } from '../utils/sounds';

type Mode = 'focus' | 'short' | 'long';

const MODES: Record<Mode, { label: string; minutes: number; color: string }> = {
  focus: { label: 'Focus', minutes: 25, color: '#2f7ec4' },
  short: { label: 'Short break', minutes: 5, color: '#16a34a' },
  long: { label: 'Long break', minutes: 15, color: '#7c3aed' },
};

export function PomodoroTimer() {
  const [mode, setMode] = useState<Mode>('focus');
  const [customMinutes, setCustomMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [softTick, setSoftTick] = useState(false);

  const totalSeconds = Math.max(60, customMinutes * 60);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playBell();
          if (mode === 'focus') setSessions((s) => s + 1);
          return 0;
        }
        if (softTick) playTick(0.95, 0.025);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, softTick]);

  const switchMode = (next: Mode) => {
    playClick();
    setRunning(false);
    setMode(next);
    setCustomMinutes(MODES[next].minutes);
    setSecondsLeft(MODES[next].minutes * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = Math.min(100, Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100));
  const ringR = 104;
  const circ = 2 * Math.PI * ringR;
  const dashOffset = circ - (pct / 100) * circ;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              mode === m
                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {MODES[m].label} ({MODES[m].minutes}m)
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 py-8 px-4 space-y-6">
        <div className="relative h-60 w-60 flex items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
            <circle cx="120" cy="120" r={ringR} fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-200 dark:text-slate-800" />
            <circle
              cx="120"
              cy="120"
              r={ringR}
              fill="none"
              stroke={MODES[mode].color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
            <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {MODES[mode].label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              playClick();
              if (secondsLeft === 0) setSecondsLeft(totalSeconds);
              setRunning((r) => !r);
            }}
            className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-6 py-2.5 text-sm font-semibold text-white"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setRunning(false);
              setSecondsLeft(totalSeconds);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-400">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={softTick}
              onChange={(e) => setSoftTick(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Gentle tick sound</span>
          </label>
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              playBell();
            }}
            className="inline-flex items-center gap-1 text-[#2f7ec4] hover:underline"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Test bell chime</span>
          </button>
          <span className="tabular-nums">Completed focus sessions: {sessions}</span>
        </div>
      </div>
    </div>
  );
}
