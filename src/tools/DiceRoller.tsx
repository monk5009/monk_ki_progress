import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Dices, RotateCcw } from 'lucide-react';
import { playClick, playDice, unlockAudio } from '../utils/sounds';

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

function DieFace({ value }: { value: number }) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <div className="dice-3d-card kova-die-item flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl border-2 border-slate-300 bg-white select-none">
      <svg viewBox="0 0 100 100" className="h-full w-full p-2" aria-label={`Die showing ${value}`}>
        {pips.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={value === 1 ? 11.5 : 8.5}
            fill={value === 1 || value === 4 ? '#dc2626' : '#1e293b'}
          />
        ))}
      </svg>
    </div>
  );
}

export function DiceRoller() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(2);
  const [values, setValues] = useState<number[]>([3, 5]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<Array<{ dice: number[]; total: number }>>([]);

  const roll = useCallback(() => {
    if (rolling) return;
    unlockAudio();
    playDice();
    setRolling(true);

    if (stageRef.current) {
      const diceEls = stageRef.current.querySelectorAll('.kova-die-item');
      gsap.fromTo(
        diceEls,
        { rotationX: 0, rotationY: 0, rotationZ: 0, y: 0 },
        {
          rotationX: () => 360 + Math.floor(Math.random() * 2) * 360,
          rotationY: () => 360 + Math.floor(Math.random() * 2) * 360,
          y: -18,
          duration: 0.24,
          yoyo: true,
          repeat: 1,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }

    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      const temp = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
      setValues(temp);
      if (ticks >= 7) {
        window.clearInterval(timer);
        const finalDice = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
        const total = finalDice.reduce((a, b) => a + b, 0);
        setValues(finalDice);
        setHistory((prev) => [{ dice: finalDice, total }, ...prev].slice(0, 10));
        setRolling(false);
      }
    }, 55);
  }, [count, rolling]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        roll();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [roll]);

  const handleSetCount = (n: number) => {
    playClick();
    setCount(n);
    setValues(Array.from({ length: n }, () => Math.floor(Math.random() * 6) + 1));
  };

  const sum = values.reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-slate-600 mr-1">Dice count:</span>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleSetCount(n)}
              className={`h-9 w-9 rounded-md border text-sm font-semibold tabular-nums transition-colors ${
                count === n
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            playClick();
            setHistory([]);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear history</span>
        </button>
      </div>

      {/* 3D Dice stage */}
      <div
        ref={stageRef}
        onClick={roll}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') roll();
        }}
        className="dice-3d-scene flex flex-col items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50/70 py-10 px-4 cursor-pointer select-none"
      >
        <div className="flex flex-wrap items-center justify-center gap-4">
          {values.map((v, i) => (
            <DieFace key={i} value={v} />
          ))}
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500">Total</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">{sum}</p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            roll();
          }}
          disabled={rolling}
          className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white"
        >
          <Dices className="w-4 h-4" />
          <span>{rolling ? 'Rolling…' : 'Roll dice (Space)'}</span>
        </button>
      </div>

      {history.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-500">Recent rolls</h3>
          <div className="flex flex-wrap gap-2">
            {history.map((h, i) => (
              <span
                key={i}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-700 tabular-nums"
              >
                [{h.dice.join(', ')}] = {h.total}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
