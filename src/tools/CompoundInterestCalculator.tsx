import { useMemo, useState } from 'react';
import { calculateCompoundInterest } from '../utils/marketToolsLogic';

export function CompoundInterestCalculator() {
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(10);

  const res = useMemo(
    () =>
      calculateCompoundInterest({
        initialPrincipal: initial,
        monthlyContribution: monthly,
        annualRatePct: rate,
        years,
      }),
    [initial, monthly, rate, years]
  );

  const fmt = (n: number) =>
    n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  const principalPct = res.futureValue > 0 ? (res.totalPrincipal / res.futureValue) * 100 : 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="space-y-1 text-xs font-semibold text-slate-700">
          <span>Starting Amount</span>
          <input
            type="number"
            min={0}
            value={initial}
            onChange={(e) => setInitial(Number(e.target.value))}
            className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-base font-semibold tabular-nums"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700">
          <span>Monthly Deposit (SIP)</span>
          <input
            type="number"
            min={0}
            value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))}
            className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-base font-semibold tabular-nums"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700">
          <span>Annual Return (%)</span>
          <input
            type="number"
            min={0}
            max={40}
            step={0.5}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-base font-semibold tabular-nums"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700">
          <span>Years</span>
          <input
            type="number"
            min={1}
            max={50}
            value={years}
            onChange={(e) => setYears(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
            className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-base font-semibold tabular-nums"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#c9dcf0] bg-[#f4f9ff] p-4">
          <p className="text-xs text-slate-600">Projected Value</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#2f7ec4] tabular-nums">{fmt(res.futureValue)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-600">Total Invested</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">{fmt(res.totalPrincipal)}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs text-emerald-700">Estimated Growth</p>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">{fmt(res.totalInterest)}</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="bg-[#2f7ec4]" style={{ width: `${principalPct}%` }} />
          <div className="bg-emerald-500 flex-1" />
        </div>
        <div className="flex justify-between text-xs text-slate-600 tabular-nums">
          <span>Invested ({principalPct.toFixed(0)}%)</span>
          <span>Returns ({(100 - principalPct).toFixed(0)}%)</span>
        </div>
      </div>

      <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-xs tabular-nums">
          <thead className="sticky top-0 bg-slate-100 text-slate-700">
            <tr>
              <th className="px-3 py-2 font-semibold">Year</th>
              <th className="px-3 py-2 font-semibold">Invested</th>
              <th className="px-3 py-2 font-semibold">Growth</th>
              <th className="px-3 py-2 font-semibold text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {res.yearlyRows.map((row) => (
              <tr key={row.year}>
                <td className="px-3 py-2 font-medium text-slate-800">{row.year}</td>
                <td className="px-3 py-2 text-slate-600">{fmt(row.invested)}</td>
                <td className="px-3 py-2 text-emerald-700">+{fmt(row.interest)}</td>
                <td className="px-3 py-2 text-right font-semibold text-slate-900">{fmt(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
