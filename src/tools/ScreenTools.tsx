import { useEffect, useRef, useState } from 'react';
import { Maximize2, Monitor } from 'lucide-react';
import { playClick } from '../utils/sounds';

const SCREEN_COLORS = [
  { name: 'Pure White', hex: '#ffffff', text: '#0f172a' },
  { name: 'Warm Desk', hex: '#fff4d6', text: '#422006' },
  { name: 'Cool Light', hex: '#e0f2fe', text: '#0c4a6e' },
  { name: 'Pure Black', hex: '#000000', text: '#f8fafc' },
  { name: 'Test Red', hex: '#ef4444', text: '#ffffff' },
  { name: 'Test Green', hex: '#22c55e', text: '#ffffff' },
  { name: 'Test Blue', hex: '#2563eb', text: '#ffffff' },
  { name: 'Soft Gray', hex: '#808080', text: '#ffffff' },
];

export function ScreenTools() {
  const lightRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const current = SCREEN_COLORS[activeIdx];

  const openFullscreenColor = async (idx: number) => {
    playClick();
    setActiveIdx(idx);
    try {
      if (lightRef.current && !document.fullscreenElement) {
        await lightRef.current.requestFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const infoRows = [
    { label: 'Viewport Size', value: `${viewport.w} × ${viewport.h} px` },
    { label: 'Screen Resolution', value: `${window.screen.width} × ${window.screen.height} px` },
    { label: 'Available Area', value: `${window.screen.availWidth} × ${window.screen.availHeight} px` },
    { label: 'Pixel Ratio (DPR)', value: `${window.devicePixelRatio || 1}×` },
    { label: 'Color Depth', value: `${window.screen.colorDepth}-bit` },
    { label: 'Touch Points', value: `${navigator.maxTouchPoints ?? 0}` },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-800">Screen Light & Dead-Pixel Color Test</h3>
          <button
            type="button"
            onClick={() => void openFullscreenColor(activeIdx)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2f7ec4] hover:bg-[#2166a6] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Full screen color
          </button>
        </div>

        <div
          ref={lightRef}
          onClick={() => {
            playClick();
            setActiveIdx((i) => (i + 1) % SCREEN_COLORS.length);
          }}
          className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-xl border border-slate-300 transition-colors select-none"
          style={{ backgroundColor: current.hex, color: current.text }}
        >
          <p className="text-lg font-semibold">{current.name}</p>
          <p className="text-xs opacity-75 font-mono">{current.hex} · Click to cycle next color</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SCREEN_COLORS.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                playClick();
                setActiveIdx(idx);
              }}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                idx === activeIdx
                  ? 'border-[#2f7ec4] bg-sky-50 text-[#2f7ec4]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full border border-slate-300 shrink-0"
                style={{ backgroundColor: c.hex }}
              />
              <span className="truncate">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-[#2f7ec4]" />
          <h3 className="text-sm font-semibold text-slate-800">My Screen & Device Info</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {infoRows.map((row) => (
            <div key={row.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs text-slate-500">{row.label}</p>
              <p className="mt-0.5 text-base font-bold text-slate-900 font-mono tabular-nums">{row.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
