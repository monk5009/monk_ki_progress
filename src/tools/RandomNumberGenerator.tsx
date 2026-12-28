import { useState } from 'react';
import { Copy, RotateCcw, Shuffle } from 'lucide-react';
import { generateRandomNumbers } from '../utils/utilityLogic';
import { playClick, playCopy, playWhoosh, unlockAudio } from '../utils/sounds';

export function RandomNumberGenerator() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [sortResult, setSortResult] = useState(true);
  const [results, setResults] = useState<number[]>([42]);
  const [history, setHistory] = useState<number[][]>([]);
  const [copied, setCopied] = useState(false);

  const roll = () => {
    unlockAudio();
    playWhoosh();
    const nums = generateRandomNumbers({ min, max, count, allowDuplicates, sort: sortResult });
    setResults(nums);
    setHistory((prev) => [nums, ...prev].slice(0, 8));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(results.join(', '));
      playCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="space-y-1 text-xs font-medium text-slate-600">
          <span>Minimum</span>
          <input
            type="number"
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 tabular-nums"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-600">
          <span>Maximum</span>
          <input
            type="number"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 tabular-nums"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-600">
          <span>How many numbers</span>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 tabular-nums"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={allowDuplicates}
            onChange={(e) => {
              playClick();
              setAllowDuplicates(e.target.checked);
            }}
            className="accent-[#2f7ec4]"
          />
          Allow duplicates
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={sortResult}
            onChange={(e) => {
              playClick();
              setSortResult(e.target.checked);
            }}
            className="accent-[#2f7ec4]"
          />
          Sort ascending
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-8 text-center space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {results.map((n, i) => (
            <span
              key={`${n}-${i}`}
              className="inline-flex min-w-[68px] items-center justify-center rounded-xl border border-[#c9dcf0] bg-white px-4 py-3 text-3xl sm:text-4xl font-bold text-[#2f7ec4] shadow-sm tabular-nums"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {n}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={roll}
            className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-6 py-2.5 text-sm font-semibold text-white"
          >
            <Shuffle className="w-4 h-4" />
            Generate
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-500">Recent draws</h3>
            <button
              type="button"
              onClick={() => {
                playClick();
                setHistory([]);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="w-3 h-3" />
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((row, idx) => (
              <span
                key={idx}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 tabular-nums"
              >
                {row.join(', ')}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
