import { useState } from 'react';
import {
  GAJ_STANDARDS,
  gajToLandBreakdown,
  sqFeetToLandBreakdown,
} from '../utils/converters';
import { formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

export function LandAreaConverter({
  direction,
}: {
  direction: 'gaj-to-sqft' | 'sqft-to-gaj';
}) {
  const [inputValue, setInputValue] = useState(direction === 'gaj-to-sqft' ? '100' : '900');
  const [standardId, setStandardId] = useState(GAJ_STANDARDS[0].id);

  let error = '';
  let breakdown: ReturnType<typeof gajToLandBreakdown> | null = null;

  if (inputValue.trim() !== '') {
    try {
      breakdown =
        direction === 'gaj-to-sqft'
          ? gajToLandBreakdown(Number(inputValue), standardId)
          : sqFeetToLandBreakdown(Number(inputValue), standardId);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter a valid non-negative number.';
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="land-val" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {direction === 'gaj-to-sqft' ? 'Area in Gaj (Square Yards)' : 'Area in Square Feet (sq ft)'}
          </label>
          <input
            id="land-val"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder={direction === 'gaj-to-sqft' ? 'e.g. 100' : 'e.g. 900'}
          />
        </div>

        <div>
          <label htmlFor="land-std" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Regional standard
          </label>
          <select
            id="land-std"
            value={standardId}
            onChange={(e) => setStandardId(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
          >
            {GAJ_STANDARDS.map((std) => (
              <option key={std.id} value={std.id}>
                {std.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {GAJ_STANDARDS.find((s) => s.id === standardId)?.note}
          </p>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {!error && breakdown && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <ResultCard
                emphasis
                label={direction === 'gaj-to-sqft' ? 'Square feet' : 'Gaj (square yards)'}
                value={
                  direction === 'gaj-to-sqft'
                    ? `${formatLocaleNumber(breakdown.sqFeet, 'en-US', 4)} sq ft`
                    : `${formatLocaleNumber(breakdown.gaj, 'en-US', 4)} Gaj`
                }
                subtext={`Using ${breakdown.standard.label} · ${breakdown.standard.region}`}
              />
            </div>
            <CopyButton
              value={
                direction === 'gaj-to-sqft'
                  ? `${breakdown.gaj} Gaj = ${breakdown.sqFeet} sq ft (${breakdown.sqMeters} sq m)`
                  : `${breakdown.sqFeet} sq ft = ${breakdown.gaj} Gaj (${breakdown.sqMeters} sq m)`
              }
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ResultCard label="Square meters" value={`${formatLocaleNumber(breakdown.sqMeters, 'en-US', 2)} m²`} />
            <ResultCard label="Acres" value={formatLocaleNumber(breakdown.acres, 'en-US', 5)} />
            <ResultCard label="Hectares" value={formatLocaleNumber(breakdown.hectares, 'en-US', 5)} />
            <ResultCard
              label="Standard Marla"
              value={formatLocaleNumber(breakdown.marlaStandard, 'en-US', 3)}
              subtext="272.25 sq ft/marla"
            />
          </div>
        </div>
      )}
    </div>
  );
}
