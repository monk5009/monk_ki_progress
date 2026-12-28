import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { playClick } from '../utils/sounds';

export function DigitalStandbyClock() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  const [is24h, setIs24h] = useState(false);
  const [showSeconds, setShowSeconds] = useState(true);
  const [deskNote, setDeskNote] = useState('Focus mode · Take a breath');
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 250);
    return () => window.clearInterval(id);
  }, []);

  const toggleFs = async () => {
    playClick();
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
        setIsFs(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFs(false);
      }
    } catch {
      // ignore
    }
  };

  const hoursRaw = now.getHours();
  const displayHour = is24h ? hoursRaw : hoursRaw % 12 || 12;
  const hh = String(displayHour).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const period = hoursRaw >= 12 ? 'PM' : 'AM';

  // Build current month calendar grid
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDate = now.getDate();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setIs24h((v) => !v);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {is24h ? '24-hour' : '12-hour'}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowSeconds((v) => !v);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Seconds: {showSeconds ? 'On' : 'Off'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => void toggleFs()}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          {isFs ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          Full screen
        </button>
      </div>

      <div
        ref={stageRef}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-sky-50/70 p-6 sm:p-10"
      >
        <div className="lg:col-span-2 text-center lg:text-left space-y-3">
          <div className="flex items-baseline justify-center lg:justify-start gap-2 font-bold tracking-tight text-slate-900 tabular-nums">
            <span className="text-6xl sm:text-8xl leading-none" style={{ fontFamily: 'var(--font-display)' }}>
              {hh}:{mm}
            </span>
            {showSeconds && (
              <span className="text-2xl sm:text-3xl text-[#2f7ec4] font-semibold">:{ss}</span>
            )}
            {!is24h && <span className="text-lg sm:text-xl text-slate-500 font-medium">{period}</span>}
          </div>

          <p className="text-base sm:text-lg text-slate-600">
            {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>

          <input
            type="text"
            value={deskNote}
            onChange={(e) => setDeskNote(e.target.value)}
            aria-label="Personal desk note"
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white/90 px-3 py-2 text-sm text-slate-700 focus:border-[#2f7ec4] focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="mb-2 text-center text-xs font-semibold text-slate-700">
            {now.toLocaleDateString([], { month: 'long', year: 'numeric' })}
          </p>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400 mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <span key={`e-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const isToday = day === todayDate;
              return (
                <span
                  key={day}
                  className={`flex h-7 w-7 items-center justify-center rounded-full mx-auto ${
                    isToday ? 'bg-[#2f7ec4] text-white font-semibold' : 'text-slate-700'
                  }`}
                >
                  {day}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
