import { useState } from 'react';
import {
  calculatePercentChange,
  calculatePercentOf,
  calculateWhatPercent,
  formatLocaleNumber,
} from '../utils/calculations';
import { recordToolUsage } from '../utils/storage';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

type Mode = 'of' | 'what' | 'change';

export function PercentageCalculator({
  resetKey,
  onShareParamsChange,
}: {
  resetKey?: number;
  onShareParamsChange?: (params: string) => void;
}) {
  const [mode, setMode] = useState<Mode>(() => {
    const p = new URLSearchParams(window.location.search).get('mode');
    return p === 'what' || p === 'change' ? p : 'of';
  });
  const [a, setA] = useState(() => new URLSearchParams(window.location.search).get('a') ?? '15');
  const [b, setB] = useState(() => new URLSearchParams(window.location.search).get('b') ?? '200');

  const updateParams = (nextMode: Mode, nextA: string, nextB: string) => {
    onShareParamsChange?.(new URLSearchParams({ mode: nextMode, a: nextA, b: nextB }).toString());
  };

  let error = '';
  let primaryValue = '';
  let formula = '';
  let secondaryLabel = '';
  let secondaryValue = '';

  const numA = a.trim() === '' ? NaN : Number(a);
  const numB = b.trim() === '' ? NaN : Number(b);

  if (a.trim() !== '' && b.trim() !== '') {
    try {
      if (mode === 'of') {
        const res = calculatePercentOf(numA, numB);
        primaryValue = formatLocaleNumber(res.value, 'en-US', 4);
        formula = res.formula;
        secondaryLabel = `${a}% added to ${b}`;
        secondaryValue = formatLocaleNumber(numB + res.value, 'en-US', 4);
      } else if (mode === 'what') {
        const res = calculateWhatPercent(numA, numB);
        primaryValue = `${formatLocaleNumber(res.percent, 'en-US', 2)}%`;
        formula = res.formula;
        secondaryLabel = 'Remaining to 100%';
        secondaryValue = `${formatLocaleNumber(100 - res.percent, 'en-US', 2)}%`;
      } else {
        const res = calculatePercentChange(numA, numB);
        const sign = res.changePercent > 0 ? '+' : '';
        primaryValue = `${sign}${formatLocaleNumber(res.changePercent, 'en-US', 2)}%`;
        formula = res.formula;
        secondaryLabel = res.direction === 'increase' ? 'Increase amount' : res.direction === 'decrease' ? 'Decrease amount' : 'Difference';
        secondaryValue = formatLocaleNumber(Math.abs(res.difference), 'en-US', 4);
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter valid numbers.';
    }
  }

  return (
    <div key={resetKey} className="space-y-6">
      <div role="tablist" aria-label="Percentage calculation type" className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1.5">
        {([
          { id: 'of', label: 'X% of a number' },
          { id: 'what', label: 'What % is X of Y?' },
          { id: 'change', label: 'Percentage change' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => {
              setMode(tab.id);
              const nextA = tab.id === 'of' ? '15' : tab.id === 'what' ? '45' : '80';
              const nextB = tab.id === 'of' ? '200' : tab.id === 'what' ? '60' : '100';
              setA(nextA);
              setB(nextB);
              updateParams(tab.id, nextA, nextB);
            }}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap min-h-[42px] border ${
              mode === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-200/80 dark:border-slate-700 shadow-xs'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pct-a" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {mode === 'of' ? 'Percentage (%)' : mode === 'what' ? 'Part value (X)' : 'Starting value'}
          </label>
          <input
            id="pct-a"
            type="number"
            inputMode="decimal"
            step="any"
            value={a}
            onChange={(e) => {
              setA(e.target.value);
              updateParams(mode, e.target.value, b);
              recordToolUsage('percentage-calculator', 'complete');
            }}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 15"
          />
        </div>
        <div>
          <label htmlFor="pct-b" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {mode === 'of' ? 'Total number' : mode === 'what' ? 'Total value (Y)' : 'New value'}
          </label>
          <input
            id="pct-b"
            type="number"
            inputMode="decimal"
            step="any"
            value={b}
            onChange={(e) => {
              setB(e.target.value);
              updateParams(mode, a, e.target.value);
              recordToolUsage('percentage-calculator', 'complete');
            }}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 200"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {!error && primaryValue && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Result" value={primaryValue} subtext={formula} emphasis />
            <ResultCard label={secondaryLabel} value={secondaryValue} />
          </div>
          <div className="flex justify-end">
            <CopyButton value={`${primaryValue} (${formula})`} />
          </div>
        </div>
      )}
    </div>
  );
}
