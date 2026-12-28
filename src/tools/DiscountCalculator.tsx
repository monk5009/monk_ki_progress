import { useState } from 'react';
import { calculateDiscount, formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

const QUICK_DISCOUNTS = [10, 15, 20, 25, 30, 50];

export function DiscountCalculator() {
  const [price, setPrice] = useState('120');
  const [discount, setDiscount] = useState('15');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [extraDiscount, setExtraDiscount] = useState('0');
  const [tax, setTax] = useState('0');

  let error = '';
  let result: ReturnType<typeof calculateDiscount> | null = null;

  if (price.trim() !== '' && discount.trim() !== '') {
    try {
      result = calculateDiscount(
        Number(price),
        Number(discount),
        showAdvanced ? Number(extraDiscount || 0) : 0,
        showAdvanced ? Number(tax || 0) : 0
      );
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter valid numbers.';
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="disc-price" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Original price
          </label>
          <input
            id="disc-price"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 120"
          />
        </div>
        <div>
          <label htmlFor="disc-pct" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Discount (%)
          </label>
          <input
            id="disc-pct"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="any"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 15"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_DISCOUNTS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiscount(String(d))}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors min-h-[32px] ${
                  Number(discount) === d
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {d}%
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
        >
          {showAdvanced ? 'Hide extra coupon & tax options' : '+ Add extra coupon discount or sales tax'}
        </button>

        {showAdvanced && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="disc-extra" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Extra coupon discount (%)
              </label>
              <input
                id="disc-extra"
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="any"
                value={extraDiscount}
                onChange={(e) => setExtraDiscount(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="disc-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Sales tax after discount (%)
              </label>
              <input
                id="disc-tax"
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="any"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
          </div>
        )}
      </div>

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard
              emphasis
              label="Final price to pay"
              value={formatLocaleNumber(result.finalPrice, 'en-US', 2)}
              subtext={result.taxAmount > 0 ? `Includes ${formatLocaleNumber(result.taxAmount, 'en-US', 2)} tax` : undefined}
            />
            <ResultCard
              label="You save"
              value={formatLocaleNumber(result.totalSavings, 'en-US', 2)}
              subtext={`${result.effectiveDiscountPercent}% effective discount`}
            />
            <ResultCard
              label="Original price"
              value={formatLocaleNumber(result.originalPrice, 'en-US', 2)}
            />
          </div>
          <div className="flex justify-end">
            <CopyButton
              value={`Final price: ${result.finalPrice.toFixed(2)} (saved ${result.totalSavings.toFixed(2)}, ${result.effectiveDiscountPercent}% off)`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
