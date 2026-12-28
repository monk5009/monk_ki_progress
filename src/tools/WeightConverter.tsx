import { useState } from 'react';
import { ArrowLeftRight, Copy } from 'lucide-react';
import { convertWeight, type WeightUnit } from '../utils/marketToolsLogic';
import { playClick, playCopy } from '../utils/sounds';

const UNITS: Array<{ id: WeightUnit; label: string }> = [
  { id: 'kg', label: 'Kilograms (kg)' },
  { id: 'lb', label: 'Pounds (lb)' },
  { id: 'g', label: 'Grams (g)' },
  { id: 'oz', label: 'Ounces (oz)' },
  { id: 'st', label: 'Stones (st)' },
  { id: 'mg', label: 'Milligrams (mg)' },
  { id: 't', label: 'Metric Tons (t)' },
];

export function WeightConverter() {
  const [value, setValue] = useState('70');
  const [from, setFrom] = useState<WeightUnit>('kg');
  const [to, setTo] = useState<WeightUnit>('lb');
  const [copied, setCopied] = useState(false);

  const num = Number(value);
  const valid = Number.isFinite(num);
  const converted = valid ? convertWeight(num, from, to) : 0;

  const formatNum = (n: number) => {
    if (n === 0) return '0';
    if (Math.abs(n) >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 3 });
    if (Math.abs(n) < 0.001) return n.toExponential(4);
    return Number(n.toPrecision(6)).toString();
  };

  const copyMain = async () => {
    try {
      await navigator.clipboard.writeText(formatNum(converted));
      playCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-600">Value</label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-semibold text-slate-900 tabular-nums"
          />
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value as WeightUnit)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800"
          >
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            setFrom(to);
            setTo(from);
          }}
          aria-label="Swap units"
          className="kova-press inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 mx-auto"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-600">Converted</label>
          <div className="flex h-11 items-center justify-between rounded-lg border border-[#c9dcf0] bg-[#f4f9ff] px-3.5">
            <span className="text-lg font-bold text-[#2f7ec4] tabular-nums">{formatNum(converted)}</span>
            <button
              type="button"
              onClick={() => void copyMain()}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2f7ec4] hover:underline"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value as WeightUnit)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800"
          >
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {UNITS.map((u) => (
          <div key={u.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-xs text-slate-500">{u.label}</p>
            <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
              {valid ? formatNum(convertWeight(num, from, u.id)) : '—'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
