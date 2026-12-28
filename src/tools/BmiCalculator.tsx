import { useState } from 'react';
import { calculateBmi } from '../utils/marketToolsLogic';
import { playClick } from '../utils/sounds';

export function BmiCalculator() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [kg, setKg] = useState(70);
  const [cm, setCm] = useState(175);
  const [lbs, setLbs] = useState(154);
  const [ft, setFt] = useState(5);
  const [inches, setInches] = useState(9);

  const weightKg = unit === 'metric' ? kg : lbs * 0.45359237;
  const heightCm = unit === 'metric' ? cm : (ft * 12 + inches) * 2.54;
  const res = calculateBmi(weightKg, heightCm);

  const badgeTone =
    res?.category === 'Normal range'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : res?.category === 'Underweight'
      ? 'bg-sky-50 border-sky-200 text-sky-800'
      : res?.category === 'Overweight'
      ? 'bg-amber-50 border-amber-200 text-amber-800'
      : 'bg-rose-50 border-rose-200 text-rose-800';

  const markerPct = res ? Math.max(2, Math.min(98, ((res.bmi - 14) / (40 - 14)) * 100)) : 50;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        {(['metric', 'imperial'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              playClick();
              setUnit(m);
            }}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
              unit === m ? 'bg-[#2f7ec4] text-white' : 'border border-slate-300 bg-white text-slate-700'
            }`}
          >
            {m === 'metric' ? 'Metric (kg / cm)' : 'Imperial (lb / ft)'}
          </button>
        ))}
      </div>

      {unit === 'metric' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Weight (kg)</span>
            <input
              type="number"
              min={10}
              max={300}
              value={kg}
              onChange={(e) => setKg(Number(e.target.value))}
              className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Height (cm)</span>
            <input
              type="number"
              min={50}
              max={250}
              value={cm}
              onChange={(e) => setCm(Number(e.target.value))}
              className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-semibold tabular-nums"
            />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Weight (lb)</span>
            <input
              type="number"
              min={20}
              max={660}
              value={lbs}
              onChange={(e) => setLbs(Number(e.target.value))}
              className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Height (ft)</span>
            <input
              type="number"
              min={2}
              max={8}
              value={ft}
              onChange={(e) => setFt(Number(e.target.value))}
              className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Inches (in)</span>
            <input
              type="number"
              min={0}
              max={11}
              value={inches}
              onChange={(e) => setInches(Number(e.target.value))}
              className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-base font-semibold tabular-nums"
            />
          </label>
        </div>
      )}

      {res && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Estimated BMI</p>
              <p className="text-4xl sm:text-5xl font-bold text-[#2f7ec4] tabular-nums">{res.bmi.toFixed(1)}</p>
            </div>
            <span className={`rounded-full border px-3.5 py-1 text-sm font-semibold ${badgeTone}`}>
              {res.category}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="relative h-3 w-full rounded-full overflow-hidden flex">
              <div className="bg-sky-300 flex-[18]" />
              <div className="bg-emerald-400 flex-[25]" />
              <div className="bg-amber-300 flex-[20]" />
              <div className="bg-rose-400 flex-[37]" />
              <span
                className="absolute top-[-3px] h-[18px] w-1.5 rounded bg-slate-900"
                style={{ left: `${markerPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
              <span>14</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>40</span>
            </div>
          </div>

          <p className="text-xs text-slate-600">
            Typical healthy weight range for this height:{' '}
            <strong className="text-slate-900 tabular-nums">
              {res.healthyMinKg.toFixed(1)} – {res.healthyMaxKg.toFixed(1)} kg
            </strong>
            . Note: BMI is a general screening estimate and does not account for muscle mass, bone density, or age.
          </p>
        </div>
      )}
    </div>
  );
}
