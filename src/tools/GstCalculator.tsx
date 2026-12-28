import { useState } from 'react';
import { calculateGst, formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

const QUICK_RATES = [5, 12, 18, 28];

export function GstCalculator() {
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState('18');
  const [showSplit, setShowSplit] = useState(true);

  let error = '';
  let result: ReturnType<typeof calculateGst> | null = null;

  if (amount.trim() !== '' && rate.trim() !== '') {
    try {
      result = calculateGst(Number(amount), Number(rate), mode);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter valid numbers.';
    }
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="GST mode" className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1.5">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'exclusive'}
          onClick={() => setMode('exclusive')}
          className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors min-h-[42px] ${
            mode === 'exclusive'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Add GST (Exclusive)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'inclusive'}
          onClick={() => setMode('inclusive')}
          className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors min-h-[42px] ${
            mode === 'inclusive'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Remove GST (Inclusive)
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="gst-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {mode === 'exclusive' ? 'Price before tax' : 'Total price including tax'}
          </label>
          <input
            id="gst-amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 1000"
          />
        </div>
        <div>
          <label htmlFor="gst-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Tax / GST rate (%)
          </label>
          <input
            id="gst-rate"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="any"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 18"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_RATES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(String(r))}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors min-h-[32px] ${
                  Number(rate) === r
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
        <input
          type="checkbox"
          checked={showSplit}
          onChange={(e) => setShowSplit(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-blue-700"
        />
        <span>Show equal half split (CGST / SGST)</span>
      </label>

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Base amount" value={formatLocaleNumber(result.baseAmount, 'en-US', 2)} />
            <ResultCard
              label={`Total GST (${result.rate}%)`}
              value={formatLocaleNumber(result.gstAmount, 'en-US', 2)}
              subtext={
                showSplit
                  ? `CGST ${formatLocaleNumber(result.halfGstAmount, 'en-US', 2)} + SGST ${formatLocaleNumber(result.halfGstAmount, 'en-US', 2)}`
                  : undefined
              }
            />
            <ResultCard
              emphasis
              label="Final total"
              value={formatLocaleNumber(result.totalAmount, 'en-US', 2)}
            />
          </div>

          <div className="flex justify-end">
            <CopyButton
              value={`Base: ${result.baseAmount.toFixed(2)} | GST (${result.rate}%): ${result.gstAmount.toFixed(2)} | Total: ${result.totalAmount.toFixed(2)}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
