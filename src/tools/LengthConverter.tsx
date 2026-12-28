import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  LENGTH_UNIT_LABELS,
  convertAllLengths,
  convertLength,
  type LengthUnit,
} from '../utils/converters';
import { formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

const UNITS = Object.keys(LENGTH_UNIT_LABELS) as LengthUnit[];

export function LengthConverter() {
  const [value, setValue] = useState('10');
  const [fromUnit, setFromUnit] = useState<LengthUnit>('km');
  const [toUnit, setToUnit] = useState<LengthUnit>('mi');

  let error = '';
  let converted = 0;
  let all: Record<LengthUnit, number> | null = null;

  if (value.trim() !== '') {
    try {
      converted = convertLength(Number(value), fromUnit, toUnit);
      all = convertAllLengths(Number(value), fromUnit);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter a valid number.';
    }
  }

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_1fr] gap-3 items-end">
        <div>
          <label htmlFor="len-val" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Value
          </label>
          <input
            id="len-val"
            type="number"
            inputMode="decimal"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 10"
          />
        </div>

        <div>
          <label htmlFor="len-from" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            From
          </label>
          <select
            id="len-from"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value as LengthUnit)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {LENGTH_UNIT_LABELS[u].label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={swapUnits}
          aria-label="Swap units"
          className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mx-auto"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div>
          <label htmlFor="len-to" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            To
          </label>
          <select
            id="len-to"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value as LengthUnit)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {LENGTH_UNIT_LABELS[u].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {!error && all && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <ResultCard
                emphasis
                label={`${value} ${LENGTH_UNIT_LABELS[fromUnit].plural} equals`}
                value={`${formatLocaleNumber(converted, 'en-US', 6)} ${LENGTH_UNIT_LABELS[toUnit].plural}`}
              />
            </div>
            <CopyButton value={`${formatLocaleNumber(converted, 'en-US', 6)} ${LENGTH_UNIT_LABELS[toUnit].plural}`} />
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
              Same length in all units
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {UNITS.map((u) => (
                <div
                  key={u}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 px-3.5 py-2.5"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{LENGTH_UNIT_LABELS[u].label}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white truncate">
                    {formatLocaleNumber(all![u], 'en-US', 4)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
