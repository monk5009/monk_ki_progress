import { useState } from 'react';
import { feetAndInchesToCm } from '../utils/converters';
import { formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

const REFERENCE_FEET = [1, 2, 3, 4, 5, 5.5, 6, 7, 10, 12];

export function FeetToCmConverter() {
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('6');

  let error = '';
  let cm = 0;
  let valid = false;

  if (feet.trim() !== '' || inches.trim() !== '') {
    try {
      cm = feetAndInchesToCm(Number(feet || 0), Number(inches || 0));
      valid = true;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter valid numbers.';
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ft-cm-ft" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Feet (ft)
          </label>
          <input
            id="ft-cm-ft"
            type="number"
            inputMode="decimal"
            step="any"
            value={feet}
            onChange={(e) => setFeet(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 5"
          />
        </div>
        <div>
          <label htmlFor="ft-cm-in" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Extra inches (optional)
          </label>
          <input
            id="ft-cm-in"
            type="number"
            inputMode="decimal"
            step="any"
            value={inches}
            onChange={(e) => setInches(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 6"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {valid && !error && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard
              emphasis
              label="Centimeters"
              value={`${formatLocaleNumber(cm, 'en-US', 2)} cm`}
            />
            <ResultCard
              label="Meters"
              value={`${formatLocaleNumber(cm / 100, 'en-US', 4)} m`}
            />
            <ResultCard
              label="Total inches"
              value={`${formatLocaleNumber(cm / 2.54, 'en-US', 2)} in`}
            />
          </div>
          <div className="flex justify-end">
            <CopyButton value={`${formatLocaleNumber(cm, 'en-US', 2)} cm`} />
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
          Quick reference chart
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2">Feet</th>
                <th className="px-4 py-2 text-right">Centimeters</th>
                <th className="px-4 py-2 text-right">Meters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {REFERENCE_FEET.map((f) => {
                const val = feetAndInchesToCm(f, 0);
                return (
                  <tr key={f} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2 font-medium text-slate-800 dark:text-slate-200">{f} ft</td>
                    <td className="px-4 py-2 text-right text-slate-700 dark:text-slate-300">{formatLocaleNumber(val, 'en-US', 2)} cm</td>
                    <td className="px-4 py-2 text-right text-slate-600 dark:text-slate-400">{formatLocaleNumber(val / 100, 'en-US', 3)} m</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
