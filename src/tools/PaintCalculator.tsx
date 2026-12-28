import { useState } from 'react';
import { calculatePaint } from '../utils/paintLogic';

export function PaintCalculator() {
  const [unit, setUnit] = useState<'imperial' | 'metric'>('imperial');
  const [length, setLength] = useState('14');
  const [width, setWidth] = useState('12');
  const [height, setHeight] = useState('9');
  const [doors, setDoors] = useState('1');
  const [windows, setWindows] = useState('2');
  const [coats, setCoats] = useState('2');
  const [coverage, setCoverage] = useState('350');
  const [price, setPrice] = useState('38');

  const switchUnit = (next: 'imperial' | 'metric') => {
    setUnit(next);
    if (next === 'metric') {
      setLength('4.2');
      setWidth('3.6');
      setHeight('2.8');
      setCoverage('10');
      setPrice('12');
    } else {
      setLength('14');
      setWidth('12');
      setHeight('9');
      setCoverage('350');
      setPrice('38');
    }
  };

  const res = calculatePaint(
    {
      length: Number(length),
      width: Number(width),
      height: Number(height),
      doors: Number(doors),
      windows: Number(windows),
      coats: Number(coats),
      coveragePerUnit: Number(coverage),
      pricePerUnit: Number(price),
    },
    unit
  );

  const areaUnit = unit === 'imperial' ? 'sq ft' : 'sq m';
  const dimUnit = unit === 'imperial' ? 'ft' : 'm';
  const paintUnit = unit === 'imperial' ? 'gallons' : 'liters';

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {[
          { id: 'imperial' as const, label: 'Feet & Gallons' },
          { id: 'metric' as const, label: 'Meters & Liters' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => switchUnit(opt.id)}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer ${
              unit === opt.id
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: `Room length (${dimUnit})`, val: length, set: setLength },
          { label: `Room width (${dimUnit})`, val: width, set: setWidth },
          { label: `Wall height (${dimUnit})`, val: height, set: setHeight },
          { label: 'Coats', val: coats, set: setCoats },
          { label: 'Doors', val: doors, set: setDoors },
          { label: 'Windows', val: windows, set: setWindows },
          { label: `Coverage (${areaUnit}/${unit === 'imperial' ? 'gal' : 'L'})`, val: coverage, set: setCoverage },
          { label: `Price per ${unit === 'imperial' ? 'gallon' : 'liter'}`, val: price, set: setPrice },
        ].map((f) => (
          <label key={f.label} className="block space-y-1 text-xs font-medium text-slate-700">
            <span>{f.label}</span>
            <input
              type="number"
              min="0"
              step="any"
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 tabular-nums"
            />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
          <p className="text-xs font-medium text-sky-800">Paint to buy</p>
          <p className="text-3xl font-bold text-[#1b5a94] tabular-nums mt-0.5">
            {res.unitsToBuy} {paintUnit}
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            Exact: {res.unitsNeededExact.toFixed(2)} {paintUnit}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-600">Total coat area</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
            {Math.round(res.totalPaintArea)} {areaUnit}
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            Net wall: {Math.round(res.netWallArea)} {areaUnit} (deducted {Math.round(res.deductions)})
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs font-medium text-emerald-800">Estimated cost</p>
          <p className="text-3xl font-bold text-emerald-700 tabular-nums mt-0.5">
            {res.estimatedCost.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            Based on {res.unitsToBuy} {paintUnit} × {price || 0}
          </p>
        </div>
      </div>
    </div>
  );
}
