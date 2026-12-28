import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { playClick, playTick } from '../utils/sounds';

type DialStyle = 'classic' | 'minimal' | 'warm';

const DIAL_STYLES: Record<
  DialStyle,
  { label: string; bg: string; face: string; border: string; ink: string; accent: string }
> = {
  classic: {
    label: 'Classic White',
    bg: '#f8fafc',
    face: '#ffffff',
    border: '#334155',
    ink: '#1e293b',
    accent: '#dc2626',
  },
  minimal: {
    label: 'Calm Sky',
    bg: '#eff6ff',
    face: '#ffffff',
    border: '#2f7ec4',
    ink: '#1e3a5f',
    accent: '#2f7ec4',
  },
  warm: {
    label: 'Cream Studio',
    bg: '#fef9ee',
    face: '#fffdf7',
    border: '#854d0e',
    ink: '#422006',
    accent: '#d97706',
  },
};

export function AnalogClock() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  const [sweep, setSweep] = useState(true);
  const [tickSound, setTickSound] = useState(false);
  const [showDate, setShowDate] = useState(true);
  const [styleKey, setStyleKey] = useState<DialStyle>('classic');
  const [isFs, setIsFs] = useState(false);
  const lastSecRef = useRef(now.getSeconds());

  useEffect(() => {
    const intervalMs = sweep ? 50 : 250;
    const id = window.setInterval(() => {
      const next = new Date();
      setNow(next);
      if (tickSound && next.getSeconds() !== lastSecRef.current) {
        playTick(0.85, 0.04);
      }
      lastSecRef.current = next.getSeconds();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [sweep, tickSound]);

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

  const s = now.getSeconds() + (sweep ? now.getMilliseconds() / 1000 : 0);
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  const dial = DIAL_STYLES[styleKey];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(DIAL_STYLES) as DialStyle[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                playClick();
                setStyleKey(k);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                styleKey === k
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {DIAL_STYLES[k].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setSweep((v) => !v);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Hand: {sweep ? 'Smooth' : 'Step'}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowDate((v) => !v);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Date: {showDate ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTickSound((v) => !v);
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-medium ${
              tickSound
                ? 'border-[#2f7ec4] bg-sky-50 text-[#2f7ec4]'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {tickSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Tick
          </button>
          <button
            type="button"
            onClick={() => void toggleFs()}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {isFs ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            Full screen
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 py-10 px-4 kova-perspective"
        style={{ backgroundColor: dial.bg }}
      >
        <div
          className="relative h-64 w-64 sm:h-80 sm:w-80 rounded-full shadow-[0_18px_40px_rgba(15,23,42,0.12)]"
          style={{ transform: 'rotateX(6deg)' }}
        >
          <svg viewBox="0 0 240 240" className="h-full w-full" aria-label="Analog wall clock">
            <circle
              cx="120"
              cy="120"
              r="112"
              fill={dial.face}
              stroke={dial.border}
              strokeWidth="6"
            />
            {Array.from({ length: 60 }).map((_, idx) => {
              const angle = (idx * 6 * Math.PI) / 180;
              const isHour = idx % 5 === 0;
              const r1 = isHour ? 92 : 98;
              const r2 = 104;
              return (
                <line
                  key={idx}
                  x1={120 + Math.sin(angle) * r1}
                  y1={120 - Math.cos(angle) * r1}
                  x2={120 + Math.sin(angle) * r2}
                  y2={120 - Math.cos(angle) * r2}
                  stroke={dial.ink}
                  strokeWidth={isHour ? 3 : 1}
                  strokeLinecap="round"
                  opacity={isHour ? 0.9 : 0.35}
                />
              );
            })}
            {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
              const angle = (idx * 30 * Math.PI) / 180;
              return (
                <text
                  key={num}
                  x={120 + Math.sin(angle) * 76}
                  y={120 - Math.cos(angle) * 76 + 5}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="600"
                  fill={dial.ink}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {num}
                </text>
              );
            })}

            {/* Hour hand */}
            <line
              x1="120"
              y1="120"
              x2="120"
              y2="68"
              stroke={dial.ink}
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${h * 30} 120 120)`}
            />
            {/* Minute hand */}
            <line
              x1="120"
              y1="120"
              x2="120"
              y2="46"
              stroke={dial.ink}
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${m * 6} 120 120)`}
            />
            {/* Second hand */}
            <line
              x1="120"
              y1="138"
              x2="120"
              y2="34"
              stroke={dial.accent}
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${s * 6} 120 120)`}
            />
            <circle cx="120" cy="120" r="6" fill={dial.ink} />
            <circle cx="120" cy="120" r="2.5" fill={dial.accent} />
          </svg>
        </div>

        {showDate && (
          <div className="mt-6 text-center space-y-1">
            <p className="text-xl font-semibold text-slate-900 tabular-nums">
              {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
            <p className="text-sm text-slate-600">
              {now.toLocaleDateString([], {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
