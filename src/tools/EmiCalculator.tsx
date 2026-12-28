import { useState } from 'react';
import { calculateEmi, formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

export function EmiCalculator() {
  const [principal, setPrincipal] = useState('500000');
  const [rate, setRate] = useState('8.5');
  const [tenureValue, setTenureValue] = useState('5');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
  const [showSchedule, setShowSchedule] = useState(false);

  const tenureMonths =
    tenureUnit === 'years' ? Number(tenureValue) * 12 : Number(tenureValue);

  let error = '';
  let result: ReturnType<typeof calculateEmi> | null = null;

  if (principal.trim() !== '' && rate.trim() !== '' && tenureValue.trim() !== '') {
    try {
      result = calculateEmi(Number(principal), Number(rate), tenureMonths);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Please enter valid loan values.';
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="emi-principal" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Loan amount
          </label>
          <input
            id="emi-principal"
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 500000"
          />
        </div>
        <div>
          <label htmlFor="emi-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Annual interest rate (%)
          </label>
          <input
            id="emi-rate"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="any"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            placeholder="e.g. 8.5"
          />
        </div>
        <div>
          <label htmlFor="emi-tenure" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Loan tenure
          </label>
          <div className="flex gap-2">
            <input
              id="emi-tenure"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={tenureValue}
              onChange={(e) => setTenureValue(e.target.value)}
              className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
            />
            <select
              aria-label="Tenure unit"
              value={tenureUnit}
              onChange={(e) => setTenureUnit(e.target.value as 'years' | 'months')}
              className="h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard
              emphasis
              label="Monthly EMI"
              value={formatLocaleNumber(result.monthlyEmi, 'en-US', 2)}
              subtext={`For ${result.months} monthly payments`}
            />
            <ResultCard
              label="Total interest"
              value={formatLocaleNumber(result.totalInterest, 'en-US', 2)}
              subtext={`${result.interestSharePercent}% of total payment`}
            />
            <ResultCard
              label="Total payment"
              value={formatLocaleNumber(result.totalPayment, 'en-US', 2)}
              subtext={`Principal ${result.principalSharePercent}%`}
            />
          </div>

          {/* Simple accessible principal vs interest bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Principal ({result.principalSharePercent}%)</span>
              <span>Interest ({result.interestSharePercent}%)</span>
            </div>
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
              <div
                className="bg-blue-700 dark:bg-blue-500 h-full"
                style={{ width: `${result.principalSharePercent}%` }}
              />
              <div
                className="bg-amber-500 dark:bg-amber-400 h-full"
                style={{ width: `${result.interestSharePercent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowSchedule((prev) => !prev)}
              aria-expanded={showSchedule}
              className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline min-h-[40px]"
            >
              {showSchedule ? 'Hide yearly payoff schedule' : 'View yearly payoff schedule'}
            </button>
            <CopyButton
              value={`Monthly EMI: ${result.monthlyEmi.toFixed(2)} | Total Interest: ${result.totalInterest.toFixed(2)} | Total Payment: ${result.totalPayment.toFixed(2)}`}
            />
          </div>

          {showSchedule && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Year</th>
                    <th className="px-4 py-2.5 text-right">Principal Paid</th>
                    <th className="px-4 py-2.5 text-right">Interest Paid</th>
                    <th className="px-4 py-2.5 text-right">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                  {result.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Year {row.year}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">{formatLocaleNumber(row.principalPaid, 'en-US', 2)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">{formatLocaleNumber(row.interestPaid, 'en-US', 2)}</td>
                      <td className="px-4 py-2.5 text-right font-medium text-slate-900 dark:text-white">{formatLocaleNumber(row.endingBalance, 'en-US', 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
