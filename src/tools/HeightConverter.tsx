import { useState } from 'react';
import { cmToFeetAndInches, feetAndInchesToCm } from '../utils/converters';
import { formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

export function HeightConverter() {
  const [mode, setMode] = useState<'ft-to-cm' | 'cm-to-ft'>('ft-to-cm');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('8');
  const [cmInput, setCmInput] = useState('173');

  let error = '';
  let resultCm = 0;
  let resultFtIn: ReturnType<typeof cmToFeetAndInches> | null = null;

  try {
    if (mode === 'ft-to-cm' && (feet.trim() !== '' || inches.trim() !== '')) {
      resultCm = feetAndInchesToCm(Number(feet || 0), Number(inches || 0));
      resultFtIn = cmToFeetAndInches(resultCm);
    } else if (mode === 'cm-to-ft' && cmInput.trim() !== '') {
      resultCm = Number(cmInput);
      resultFtIn = cmToFeetAndInches(resultCm);
    }
  } catch (err) {
    error = err instanceof Error ? err.message : 'Please enter a valid height.';
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Height conversion direction" className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1.5">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'ft-to-cm'}
          onClick={() => setMode('ft-to-cm')}
          className={`rounded-lg px-3 py-2.5 text-sm font-medium min-h-[42px] transition-colors ${
            mode === 'ft-to-cm'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Feet &amp; Inches → cm
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'cm-to-ft'}
          onClick={() => setMode('cm-to-ft')}
          className={`rounded-lg px-3 py-2.5 text-sm font-medium min-h-[42px] transition-colors ${
            mode === 'cm-to-ft'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Centimeters → Feet &amp; Inches
        </button>
      </div>

      {mode === 'ft-to-cm' ? (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="h-ft" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Feet
            </label>
            <input
              id="h-ft"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={feet}
              onChange={(e) => setFeet(e.target.value)}
              className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="h-in" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Inches
            </label>
            <input
              id="h-in"
              type="number"
              inputMode="decimal"
              min="0"
              max="11.99"
              step="any"
              value={inches}
              onChange={(e) => setInches(e.target.value)}
              className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="h-cm" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Height in centimeters (cm)
          </label>
          <input
            id="h-cm"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={cmInput}
            onChange={(e) => setCmInput(e.target.value)}
            className="w-full sm:max-w-xs h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
          />
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      {!error && resultFtIn && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard
              emphasis
              label={mode === 'ft-to-cm' ? 'Height in centimeters' : 'Height in feet & inches'}
              value={
                mode === 'ft-to-cm'
                  ? `${formatLocaleNumber(resultCm, 'en-US', 2)} cm`
                  : `${resultFtIn.feet} ft ${formatLocaleNumber(resultFtIn.inches, 'en-US', 2)} in`
              }
            />
            <ResultCard
              label="Meters"
              value={`${formatLocaleNumber(resultFtIn.meters, 'en-US', 3)} m`}
            />
            <ResultCard
              label="Total inches"
              value={`${formatLocaleNumber(resultFtIn.totalInches, 'en-US', 2)} in`}
            />
          </div>
          <div className="flex justify-end">
            <CopyButton
              value={`${resultFtIn.feet} ft ${resultFtIn.inches} in = ${formatLocaleNumber(resultCm, 'en-US', 2)} cm (${formatLocaleNumber(resultFtIn.meters, 'en-US', 3)} m)`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
