import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EyeOff, Maximize2, RotateCcw, Shuffle, X } from 'lucide-react';
import { playClick, playTick, playWin, unlockAudio } from '../utils/sounds';

const PASTEL_SLICES = [
  '#60a5fa',
  '#86efac',
  '#fde68a',
  '#fca5a5',
  '#c4b5fd',
  '#67e8f9',
  '#fdba74',
  '#f9a8d4',
  '#93c5fd',
  '#a7f3d0',
  '#fcd34d',
  '#d8b4fe',
];

const PRESETS: Record<string, string[]> = {
  'Numbers 1–12': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  'Yes / No': ['Yes', 'No', 'Maybe', 'Yes', 'No', 'Ask Again'],
  'Meal Choices': ['Ramen', 'Pizza', 'Tacos', 'Pasta', 'Salad', 'Sushi', 'Burger', 'Curry'],
  'Study Breaks': ['Stretch 5m', 'Drink Water', 'Short Walk', 'Rest Eyes', 'Listen Music', 'Deep Breaths'],
  'Movie Night': ['Comedy', 'Sci-Fi', 'Mystery', 'Documentary', 'Animation', 'Classic'],
  'Quick Activities': ['Read 10 pages', 'Tidy desk', 'Sketch', 'Message a friend', 'Go outside', 'Brew tea'],
};

const STORAGE_KEY = 'kova_wheel_items_v1';

function loadSavedItems(): string[] {
  try {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('items');
    if (shared) {
      const parsed = shared
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsed.length >= 2) return parsed.slice(0, 100);
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 2) return parsed.map(String);
    }
  } catch {
    // ignore
  }
  return PRESETS['Numbers 1–12'];
}

export function SpinWheel({ onShareParamsChange }: { onShareParamsChange?: (p: string) => void } = {}) {
  const [items, setItems] = useState<string[]>(() => loadSavedItems());
  const [hiddenItems, setHiddenItems] = useState<string[]>([]);
  const [textDraft, setTextDraft] = useState(() => loadSavedItems().join('\n'));
  const [activePreset, setActivePreset] = useState<string>('Numbers 1–12');
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [angle, setAngle] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastSliceRef = useRef<number>(-1);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const visibleItems = useMemo(() => {
    const hiddenSet = new Set(hiddenItems);
    return items.filter((it) => it.trim().length > 0 && !hiddenSet.has(it));
  }, [items, hiddenItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
    if (onShareParamsChange) {
      const encoded = encodeURIComponent(items.join('|').slice(0, 1400));
      onShareParamsChange(`items=${encoded}`);
    }
  }, [items, onShareParamsChange]);

  // Draw wheel on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 440;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);

    const list = visibleItems.length > 0 ? visibleItems : ['Add items'];
    const sliceAngle = (Math.PI * 2) / list.length;

    list.forEach((label, i) => {
      const start = angle + i * sliceAngle;
      const end = start + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = PASTEL_SLICES[i % PASTEL_SLICES.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label text (auto-flip on left half so numbers/names stay readable)
      const mid = start + sliceAngle / 2;
      const normMid = ((mid % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const isLeft = normMid > Math.PI / 2 && normMid < (Math.PI * 3) / 2;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(isLeft ? mid + Math.PI : mid);
      ctx.textAlign = isLeft ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0f172a';
      const fontSize = list.length > 20 ? 11 : list.length > 12 ? 14 : 17;
      ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const trimmed = label.length > 18 ? `${label.slice(0, 17)}…` : label;
      ctx.fillText(trimmed, isLeft ? -(r - 22) : r - 22, 0);
      ctx.restore();
    });

    // Subtle outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [angle, visibleItems]);

  const getIndexAtPointer = useCallback((currentAngle: number, count: number) => {
    if (count <= 0) return 0;
    const slice = (Math.PI * 2) / count;
    // Pointer sits at right side (0 radians)
    const normalized = ((-currentAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(normalized / slice) % count;
  }, []);

  const spin = useCallback(() => {
    if (spinning || visibleItems.length < 2) return;
    unlockAudio();
    setWinner(null);
    setSpinning(true);

    const startAngle = angleRef.current;
    const extraSpins = 5 + Math.random() * 3;
    const targetDelta = extraSpins * Math.PI * 2 + Math.random() * Math.PI * 2;
    const duration = 4200 + Math.random() * 900;
    const startTime = performance.now();
    lastSliceRef.current = getIndexAtPointer(startAngle, visibleItems.length);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic-like deceleration
      const ease = 1 - Math.pow(1 - t, 3.6);
      const nextAngle = startAngle + targetDelta * ease;
      angleRef.current = nextAngle;
      setAngle(nextAngle);

      const sliceIdx = getIndexAtPointer(nextAngle, visibleItems.length);
      if (sliceIdx !== lastSliceRef.current) {
        lastSliceRef.current = sliceIdx;
        // Slightly higher, crisper tick as wheel slows down
        const pitch = 0.85 + (1 - t) * 0.35;
        playTick(pitch, 0.065);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setSpinning(false);
        const finalIdx = getIndexAtPointer(nextAngle, visibleItems.length);
        setWinner(visibleItems[finalIdx] ?? null);
        playWin();
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [spinning, visibleItems, getIndexAtPointer]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleReset = useCallback(() => {
    playClick();
    setHiddenItems([]);
    setWinner(null);
  }, []);

  const handleHideWinner = useCallback(() => {
    if (!winner) return;
    playClick();
    setHiddenItems((prev) => (prev.includes(winner) ? prev : [...prev, winner]));
    setWinner(null);
  }, [winner]);

  const handleShuffle = () => {
    playClick();
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setItems(copy);
    setTextDraft(copy.join('\n'));
  };

  const applyPreset = (name: string) => {
    playClick();
    const list = PRESETS[name];
    setActivePreset(name);
    setItems(list);
    setHiddenItems([]);
    setWinner(null);
    setTextDraft(list.join('\n'));
  };

  const toggleFullscreen = () => {
    playClick();
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  // Keyboard shortcuts like classic interactive wheel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        spin();
      } else if (e.key.toLowerCase() === 'x') {
        setWinner(null);
      } else if (e.key.toLowerCase() === 's' && winner) {
        handleHideWinner();
      } else if (e.key.toLowerCase() === 'r') {
        handleReset();
      } else if (e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsEditing(true);
        setTimeout(() => textAreaRef.current?.focus(), 50);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [spin, winner, handleHideWinner, handleReset]);

  const handleApplyText = (val: string) => {
    setTextDraft(val);
    const lines = val
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 100);
    if (lines.length > 0) setItems(lines);
  };

  return (
    <div ref={wrapperRef} className="space-y-6 bg-white dark:bg-slate-900 rounded-xl">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 items-start">
        {/* Wheel Stage */}
        <div className="relative flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[440px] aspect-square select-none">
            <canvas
              ref={canvasRef}
              onClick={spin}
              role="img"
              aria-label="Spinning wheel of options"
              className="w-full h-full cursor-pointer"
            />
            {/* Right-side red pointer arrow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[-6px] top-1/2 -translate-y-1/2"
            >
              <svg width="28" height="32" viewBox="0 0 28 32">
                <polygon points="0,16 26,3 26,29" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
              </svg>
            </div>

            {!spinning && !winner && (
              <button
                type="button"
                onClick={spin}
                className="kova-press absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-slate-900/75 hover:bg-slate-900/90 px-5 py-2.5 text-sm sm:text-base font-medium text-white shadow-md backdrop-blur-sm whitespace-nowrap"
              >
                Click to spin
              </button>
            )}

            {winner && (
              <div
                role="status"
                className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 p-5 text-center shadow-2xl space-y-3"
              >
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Selected</p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white break-words">
                  {winner}
                </p>
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={handleHideWinner}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide (S)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWinner(null)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Close (X)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          {visibleItems.length < 2 && (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
              Add at least 2 visible options (or press Reset) to spin.
            </p>
          )}
        </div>

        {/* Right Controls Panel */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={spin}
              disabled={spinning || visibleItems.length < 2}
              className="kova-press flex-1 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white"
            >
              {spinning ? 'Spinning…' : 'Start'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={hiddenItems.length === 0 && !winner}
              className="kova-press inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-rose-50 dark:bg-rose-950/40 px-3 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-300 disabled:opacity-45"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <label htmlFor="wheel-items" className="font-medium">
                Options ({visibleItems.length} active{hiddenItems.length > 0 ? `, ${hiddenItems.length} hidden` : ''})
              </label>
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1 text-[#2f7ec4] hover:underline"
              >
                <Shuffle className="w-3 h-3" />
                <span>Shuffle</span>
              </button>
            </div>

            <textarea
              ref={textAreaRef}
              id="wheel-items"
              rows={9}
              value={textDraft}
              onFocus={() => setIsEditing(true)}
              onBlur={() => setIsEditing(false)}
              onChange={(e) => handleApplyText(e.target.value)}
              placeholder="One option per line..."
              className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 font-mono transition-colors ${
                isEditing
                  ? 'border-[#2f7ec4]'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
            />

            {hiddenItems.length > 0 && (
              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-1.5">
                <span>Hidden:</span>
                {hiddenItems.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHiddenItems((prev) => prev.filter((x) => x !== h))}
                    className="line-through text-slate-500 hover:text-[#2f7ec4]"
                    title="Click to restore"
                  >
                    {h}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen (F)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setItems(PRESETS['Numbers 1–12']);
                setTextDraft(PRESETS['Numbers 1–12'].join('\n'));
                setHiddenItems([]);
                setWinner(null);
              }}
              className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Default
            </button>
          </div>

          {/* Keyboard shortcut hints */}
          <ul className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <li><kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[11px] bg-slate-50 dark:bg-slate-800">SPACE</kbd> Spin wheel</li>
            <li><kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[11px] bg-slate-50 dark:bg-slate-800">X</kbd> Close result banner</li>
            <li><kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[11px] bg-slate-50 dark:bg-slate-800">S</kbd> Hide selected item</li>
            <li><kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[11px] bg-slate-50 dark:bg-slate-800">R</kbd> Restore hidden items</li>
          </ul>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Presets:</span>
        {Object.keys(PRESETS).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => applyPreset(name)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              activePreset === name
                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                : 'border-slate-300 dark:border-slate-700 text-[#2f7ec4] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
