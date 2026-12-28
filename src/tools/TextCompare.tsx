import { useMemo, useState } from 'react';
import { diffLines } from '../utils/utilityLogic';
import { playClick } from '../utils/sounds';

const SAMPLE_A = ['Kova Utilities', 'Fast browser tools', 'Works offline', 'Dark mode'].join('\n');
const SAMPLE_B = ['Kova Utilities', 'Calm, fast browser tools', 'Works offline', 'Pure light mode', 'Zero ads'].join('\n');

export function TextCompare() {
  const [left, setLeft] = useState(SAMPLE_A);
  const [right, setRight] = useState(SAMPLE_B);

  const rows = useMemo(() => diffLines(left, right), [left, right]);
  const addedCount = rows.filter((r) => r.type === 'added').length;
  const removedCount = rows.filter((r) => r.type === 'removed').length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="diff-left" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Original Text
          </label>
          <textarea
            id="diff-left"
            rows={7}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs sm:text-sm text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="diff-right" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Modified Text
          </label>
          <textarea
            id="diff-right"
            rows={7}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs sm:text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs font-medium tabular-nums">
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-emerald-700">
            +{addedCount} added
          </span>
          <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-rose-700">
            −{removedCount} removed
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            playClick();
            setLeft('');
            setRight('');
          }}
          className="text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          Clear both
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden font-mono text-xs sm:text-sm">
        {rows.map((row, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 px-3 py-1.5 border-b border-slate-100 last:border-b-0 ${
              row.type === 'added'
                ? 'bg-emerald-50 text-emerald-900'
                : row.type === 'removed'
                ? 'bg-rose-50 text-rose-900'
                : 'text-slate-700'
            }`}
          >
            <span className="w-5 shrink-0 select-none font-bold opacity-70">
              {row.type === 'added' ? '+' : row.type === 'removed' ? '−' : ' '}
            </span>
            <span className="whitespace-pre-wrap break-words flex-1">{row.text || ' '}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
