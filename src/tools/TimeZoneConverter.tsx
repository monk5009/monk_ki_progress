import { useMemo, useState } from 'react';
import { formatTimeInZone } from '../utils/utilityLogic';
import { playClick } from '../utils/sounds';

const CITIES = [
  { label: 'Local Device', zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' },
  { label: 'New Delhi (IST)', zone: 'Asia/Kolkata' },
  { label: 'London (GMT/BST)', zone: 'Europe/London' },
  { label: 'New York (ET)', zone: 'America/New_York' },
  { label: 'San Francisco (PT)', zone: 'America/Los_Angeles' },
  { label: 'Tokyo (JST)', zone: 'Asia/Tokyo' },
  { label: 'Singapore (SGT)', zone: 'Asia/Singapore' },
  { label: 'Sydney (AET)', zone: 'Australia/Sydney' },
  { label: 'Dubai (GST)', zone: 'Asia/Dubai' },
  { label: 'Berlin (CET)', zone: 'Europe/Berlin' },
];

export function TimeZoneConverter() {
  const [offsetMinutes, setOffsetMinutes] = useState(0);
  const [selectedZones, setSelectedZones] = useState<string[]>([
    'Asia/Kolkata',
    'Europe/London',
    'America/New_York',
    'Asia/Tokyo',
  ]);

  const targetDate = useMemo(() => new Date(Date.now() + offsetMinutes * 60_000), [offsetMinutes]);

  const toggleZone = (zone: string) => {
    playClick();
    setSelectedZones((prev) =>
      prev.includes(zone) ? (prev.length > 1 ? prev.filter((z) => z !== zone) : prev) : [...prev, zone]
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-800">
            Slide time offset:{' '}
            <span className="text-[#2f7ec4] tabular-nums">
              {offsetMinutes === 0
                ? 'Right now'
                : `${offsetMinutes > 0 ? '+' : ''}${(offsetMinutes / 60).toFixed(1)} hrs`}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              playClick();
              setOffsetMinutes(0);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Jump to now
          </button>
        </div>

        <input
          type="range"
          min={-720}
          max={720}
          step={30}
          value={offsetMinutes}
          onChange={(e) => setOffsetMinutes(Number(e.target.value))}
          className="w-full accent-[#2f7ec4]"
          aria-label="Time offset in minutes"
        />
        <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
          <span>−12h</span>
          <span>Now</span>
          <span>+12h</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CITIES.map((city) => {
          const active = selectedZones.includes(city.zone);
          return (
            <button
              key={city.label}
              type="button"
              onClick={() => toggleZone(city.zone)}
              className={`kova-press rounded-full border px-3 py-1 text-xs font-medium ${
                active
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#2f7ec4]'
              }`}
            >
              {city.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedZones.map((zone) => {
          const meta = CITIES.find((c) => c.zone === zone);
          const info = formatTimeInZone(targetDate, zone);
          const isWorkHours = info.hour24 >= 9 && info.hour24 < 18;
          return (
            <div
              key={zone}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900 truncate">{meta?.label ?? zone}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isWorkHours ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isWorkHours ? 'Daytime' : 'Off-hours'}
                </span>
              </div>
              <p className="text-2xl font-bold text-[#2f7ec4] tabular-nums">{info.time}</p>
              <p className="text-xs text-slate-500">{info.day}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
