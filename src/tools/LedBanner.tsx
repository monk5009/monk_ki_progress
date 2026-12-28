import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import { playClick } from '../utils/sounds';

const PRESET_THEMES = [
  { label: 'Classic LED', text: '#22c55e', bg: '#0d1117' },
  { label: 'Warm Amber', text: '#f59e0b', bg: '#111827' },
  { label: 'Sky Chill', text: '#38bdf8', bg: '#0f172a' },
  { label: 'Soft Rose', text: '#fb7185', bg: '#171717' },
  { label: 'High Contrast', text: '#ffffff', bg: '#000000' },
  { label: 'Sunny Paper', text: '#1e293b', bg: '#fef08a' },
];

export function LedBanner({ onShareParamsChange }: { onShareParamsChange?: (p: string) => void } = {}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const [text, setText] = useState(() => params?.get('msg') || 'Welcome to Kova ✨  Grab a coffee & stay chill');
  const [textColor, setTextColor] = useState(() => params?.get('tc') || '#22c55e');
  const [bgColor, setBgColor] = useState(() => params?.get('bg') || '#0d1117');
  const [speedSec, setSpeedSec] = useState(() => {
    const n = Number(params?.get('sp'));
    return Number.isFinite(n) && n >= 4 && n <= 24 ? n : 11;
  });
  const [fontSize, setFontSize] = useState(96);
  const [direction, setDirection] = useState<'left' | 'right'>(() =>
    params?.get('dir') === 'right' ? 'right' : 'left'
  );
  const [blink, setBlink] = useState(() => params?.get('blink') === '1');
  const [mirror, setMirror] = useState(false);
  const [paused, setPaused] = useState(false);
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    if (!onShareParamsChange) return;
    const qs = new URLSearchParams({
      msg: text.slice(0, 200),
      tc: textColor,
      bg: bgColor,
      sp: String(speedSec),
      dir: direction,
      ...(blink ? { blink: '1' } : {}),
    });
    onShareParamsChange(qs.toString());
  }, [text, textColor, bgColor, speedSec, direction, blink, onShareParamsChange]);

  const toggleFullscreen = async () => {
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
      // ignore if fullscreen denied
    }
  };

  return (
    <div className="space-y-5">
      <div
        ref={stageRef}
        onClick={() => {
          playClick();
          setPaused((p) => !p);
        }}
        className={`relative flex items-center overflow-hidden rounded-xl border border-slate-200 cursor-pointer select-none ${
          isFs ? 'h-screen w-screen rounded-none' : 'h-56 sm:h-64'
        }`}
        style={{ backgroundColor: bgColor }}
      >
        <div
          className={`whitespace-nowrap font-bold tracking-wide px-6 ${
            direction === 'left' ? 'kova-marquee-left' : 'kova-marquee-right'
          } ${blink ? 'kova-led-blink' : ''}`}
          style={{
            color: textColor,
            fontSize: `${fontSize}px`,
            lineHeight: 1.1,
            animationDuration: `${speedSec}s`,
            animationDelay: `${-(speedSec * 0.34)}s`,
            animationPlayState: paused ? 'paused' : 'running',
            transform: mirror ? 'scaleX(-1)' : undefined,
            textShadow: `0 0 18px ${textColor}55`,
          }}
        >
          {text || 'Type a message below'}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void toggleFullscreen();
          }}
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm"
        >
          {isFs ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{isFs ? 'Exit' : 'Full screen'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="led-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Banner Message
          </label>
          <input
            id="led-message"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter scrolling text..."
            className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_THEMES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                playClick();
                setTextColor(preset.text);
                setBgColor(preset.bg);
              }}
              className="kova-press inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-[#2f7ec4]"
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-300"
                style={{ backgroundColor: preset.text }}
              />
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <label className="space-y-1 text-xs font-medium text-slate-700">
            <span>Speed ({speedSec}s loop)</span>
            <input
              type="range"
              min={4}
              max={24}
              value={speedSec}
              onChange={(e) => setSpeedSec(Number(e.target.value))}
              className="w-full accent-[#2f7ec4]"
            />
          </label>

          <label className="space-y-1 text-xs font-medium text-slate-700">
            <span>Font size ({fontSize}px)</span>
            <input
              type="range"
              min={40}
              max={170}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-[#2f7ec4]"
            />
          </label>

          <div className="flex items-center gap-3 text-xs font-medium text-slate-700">
            <label className="flex flex-col gap-1">
              <span>Text</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="h-8 w-11 rounded border border-slate-300 bg-white cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span>Background</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-8 w-11 rounded border border-slate-300 bg-white cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                setPaused((p) => !p);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {paused ? 'Play' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setDirection((d) => (d === 'left' ? 'right' : 'left'));
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Dir: {direction === 'left' ? '← Left' : 'Right →'}
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setBlink((b) => !b);
              }}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                blink ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white' : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              Blink
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setMirror((m) => !m);
              }}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                mirror ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white' : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              Mirror
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
