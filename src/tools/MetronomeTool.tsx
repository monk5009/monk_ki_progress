import { useEffect, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus } from 'lucide-react';
import { playClick, playTick, unlockAudio } from '../utils/sounds';

export function MetronomeTool() {
  const [bpm, setBpm] = useState(100);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [running, setRunning] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const beatRef = useRef(0);
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!running) {
      setActiveBeat(0);
      return;
    }
    const intervalMs = (60 / bpm) * 1000;
    const fire = () => {
      const b = (beatRef.current % beatsPerBar) + 1;
      beatRef.current += 1;
      setActiveBeat(b);
      playTick(b === 1 ? 1.45 : 0.92, b === 1 ? 0.14 : 0.08);
    };
    fire();
    const id = window.setInterval(fire, intervalMs);
    return () => window.clearInterval(id);
  }, [running, bpm, beatsPerBar]);

  const handleTapTempo = () => {
    unlockAudio();
    playClick(0.06);
    const now = performance.now();
    const recent = [...tapsRef.current.filter((t) => now - t < 2500), now];
    tapsRef.current = recent;
    if (recent.length >= 2) {
      const gaps: number[] = [];
      for (let i = 1; i < recent.length; i += 1) {
        gaps.push(recent[i] - recent[i - 1]);
      }
      const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      const estimated = Math.round(60000 / avg);
      if (estimated >= 30 && estimated <= 240) setBpm(estimated);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-8 text-center space-y-6">
        <div className="flex items-center justify-center gap-3">
          {Array.from({ length: beatsPerBar }).map((_, idx) => {
            const beatNum = idx + 1;
            const lit = running && activeBeat === beatNum;
            const isAccent = beatNum === 1;
            return (
              <span
                key={beatNum}
                className={`h-8 w-8 rounded-full border-2 transition-transform duration-75 ${
                  lit
                    ? isAccent
                      ? 'scale-125 bg-[#2f7ec4] border-[#2f7ec4] shadow-md'
                      : 'scale-110 bg-emerald-500 border-emerald-500'
                    : 'bg-white border-slate-300'
                }`}
              />
            );
          })}
        </div>

        <div>
          <p className="text-6xl font-bold text-slate-900 tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
            {bpm}
          </p>
          <p className="text-xs font-medium text-slate-500">BPM (Beats per minute)</p>
        </div>

        <div className="flex items-center justify-center gap-3 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              playClick();
              setBpm((v) => Math.max(30, v - 1));
            }}
            aria-label="Decrease BPM"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100"
          >
            <Minus className="w-4 h-4" />
          </button>
          <input
            type="range"
            min={30}
            max={240}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo BPM"
            className="flex-1 accent-[#2f7ec4]"
          />
          <button
            type="button"
            onClick={() => {
              playClick();
              setBpm((v) => Math.min(240, v + 1));
            }}
            aria-label="Increase BPM"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              beatRef.current = 0;
              setRunning((r) => !r);
            }}
            className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-7 py-2.5 text-sm font-semibold text-white"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Stop' : 'Start Metronome'}
          </button>
          <button
            type="button"
            onClick={handleTapTempo}
            className="kova-press rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-700"
          >
            Tap Tempo
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="font-medium text-slate-600 mr-1">Time signature:</span>
        {[2, 3, 4, 5, 6].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => {
              playClick();
              setBeatsPerBar(n);
              beatRef.current = 0;
            }}
            className={`rounded-full border px-3 py-1 font-medium ${
              beatsPerBar === n
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {n}/4
          </button>
        ))}
      </div>
    </div>
  );
}
