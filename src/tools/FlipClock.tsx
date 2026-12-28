import { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { playClick, playTick, unlockAudio } from '../utils/sounds';

export function FlipClock() {
  const [now, setNow] = useState(() => new Date());
  const [use24h, setUse24h] = useState(false);
  const [showSeconds, setShowSeconds] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [tickSound, setTickSound] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
      if (tickSound) playTick(0.85, 0.02);
    }, 1000);
    return () => window.clearInterval(id);
  }, [tickSound]);

  let hours = now.getHours();
  const period = hours >= 12 ? 'PM' : 'AM';
  if (!use24h) {
    hours = hours % 12 || 12;
  }
  const hh = String(hours).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const toggleFullscreen = () => {
    playClick();
    if (!document.fullscreenElement) {
      void stageRef.current?.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={use24h}
              onChange={(e) => {
                playClick();
                setUse24h(e.target.checked);
              }}
            />
            <span>24-hour</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showSeconds}
              onChange={(e) => {
                playClick();
                setShowSeconds(e.target.checked);
              }}
            />
            <span>Show seconds</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showDate}
              onChange={(e) => {
                playClick();
                setShowDate(e.target.checked);
              }}
            />
            <span>Show date</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={tickSound}
              onChange={(e) => {
                unlockAudio();
                setTickSound(e.target.checked);
              }}
            />
            <span>Soft tick sound</span>
          </label>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Full screen</span>
        </button>
      </div>

      <div
        ref={stageRef}
        className="flex flex-col items-center justify-center rounded-xl bg-[#111317] text-white py-14 sm:py-20 px-4 select-none"
      >
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <div className="flip-digit relative flex h-28 w-24 sm:h-40 sm:w-36 items-center justify-center rounded-xl">
            <span className="text-5xl sm:text-7xl font-bold font-mono tabular-nums tracking-tight">{hh}</span>
            {!use24h && (
              <span className="absolute left-2.5 bottom-2 text-[11px] font-semibold tracking-wider text-slate-400">
                {period}
              </span>
            )}
            <span className="absolute inset-x-0 top-1/2 h-[2px] bg-black/45" aria-hidden="true" />
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-3 w-1 rounded-r bg-slate-600/60" aria-hidden="true" />
            <span className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-1 rounded-l bg-slate-600/60" aria-hidden="true" />
          </div>

          <div className="flip-digit relative flex h-28 w-24 sm:h-40 sm:w-36 items-center justify-center rounded-xl">
            <span className="text-5xl sm:text-7xl font-bold font-mono tabular-nums tracking-tight">{mm}</span>
            <span className="absolute inset-x-0 top-1/2 h-[2px] bg-black/45" aria-hidden="true" />
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-3 w-1 rounded-r bg-slate-600/60" aria-hidden="true" />
            <span className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-1 rounded-l bg-slate-600/60" aria-hidden="true" />
          </div>

          {showSeconds && (
            <div className="flip-digit relative flex h-20 w-16 sm:h-28 sm:w-24 self-end items-center justify-center rounded-xl">
              <span className="text-3xl sm:text-5xl font-bold font-mono tabular-nums text-slate-200">{ss}</span>
              <span className="absolute inset-x-0 top-1/2 h-[2px] bg-black/45" aria-hidden="true" />
              <span className="absolute left-0 top-1/2 -translate-y-1/2 h-2.5 w-1 rounded-r bg-slate-600/60" aria-hidden="true" />
              <span className="absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-1 rounded-l bg-slate-600/60" aria-hidden="true" />
            </div>
          )}
        </div>

        {showDate && (
          <p className="mt-7 text-sm sm:text-base text-slate-400 tracking-wide">
            {dateLabel}
          </p>
        )}
      </div>
    </div>
  );
}
