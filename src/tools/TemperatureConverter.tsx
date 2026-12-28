import { useState } from 'react';
import { convertTemperature, type TempUnit } from '../utils/marketToolsLogic';
import { playClick } from '../utils/sounds';

const REFS = [
  { label: 'Water Freezes', c: 0 },
  { label: 'Cool Room', c: 20 },
  { label: 'Body Temperature', c: 37 },
  { label: 'Water Boils', c: 100 },
];

export function TemperatureConverter() {
  const [value, setValue] = useState('25');
  const [unit, setUnit] = useState<TempUnit>('C');

  const num = Number(value);
  const valid = Number.isFinite(num);
  const c = valid ? convertTemperature(num, unit, 'C') : 0;
  const f = valid ? convertTemperature(num, unit, 'F') : 0;
  const k = valid ? convertTemperature(num, unit, 'K') : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <label className="flex-1 space-y-1 text-xs font-semibold text-slate-600">
          <span>Enter temperature</span>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full h-12 rounded-lg border border-slate-300 bg-white px-4 text-xl font-bold text-slate-900 tabular-nums"
          />
        </label>

        <div className="flex items-center gap-1.5">
          {(['C', 'F', 'K'] as TempUnit[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                playClick();
                setUnit(u);
              }}
              className={`kova-press h-12 px-5 rounded-lg border text-sm font-semibold ${
                unit === u
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              °{u}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Celsius (°C)', val: c.toFixed(2), unit: '°C' },
          { label: 'Fahrenheit (°F)', val: f.toFixed(2), unit: '°F' },
          { label: 'Kelvin (K)', val: k.toFixed(2), unit: 'K' },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-[#c9dcf0] bg-[#f4f9ff] p-4">
            <p className="text-xs font-medium text-slate-600">{card.label}</p>
            <p className="mt-1 text-3xl font-bold text-[#2f7ec4] tabular-nums">
              {valid ? card.val : '—'}
              <span className="ml-1 text-base font-medium text-slate-500">{card.unit}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-600">Quick reference points</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {REFS.map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={() => {
                playClick();
                setUnit('C');
                setValue(String(r.c));
              }}
              className="kova-press rounded-lg border border-slate-200 bg-white hover:border-[#2f7ec4] px-3 py-2 text-left"
            >
              <p className="text-xs font-semibold text-slate-800">{r.label}</p>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {r.c}°C · {convertTemperature(r.c, 'C', 'F').toFixed(0)}°F
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
