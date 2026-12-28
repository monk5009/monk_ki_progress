import { useState } from 'react';
import { calculateAge, formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ErrorBanner, ResultCard } from '../components/ToolControls';

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AgeCalculator() {
  const [dob, setDob] = useState('1996-06-15');
  const [targetDate, setTargetDate] = useState(todayIso());

  let error = '';
  let result: ReturnType<typeof calculateAge> | null = null;

  if (dob && targetDate) {
    try {
      result = calculateAge(dob, targetDate);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Invalid dates selected.';
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="age-dob" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Date of birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            max={targetDate}
            onChange={(e) => setDob(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="age-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Calculate age on
          </label>
          <input
            id="age-target"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4">
          <ResultCard
            emphasis
            label="Your exact age"
            value={`${result.years} years, ${result.months} months, ${result.days} days`}
            subtext={`Born on a ${result.dayOfWeekBorn}`}
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ResultCard label="Total months" value={formatLocaleNumber(result.totalMonths, 'en-US', 0)} />
            <ResultCard label="Total weeks" value={formatLocaleNumber(result.totalWeeks, 'en-US', 0)} />
            <ResultCard label="Total days" value={formatLocaleNumber(result.totalDays, 'en-US', 0)} />
            <ResultCard
              label="Next birthday"
              value={`${result.nextBirthdayDays} days`}
              subtext={`Falls on ${result.nextBirthdayWeekday}`}
            />
          </div>

          <div className="flex justify-end">
            <CopyButton
              value={`${result.years} years, ${result.months} months, ${result.days} days (${formatLocaleNumber(result.totalDays, 'en-US', 0)} total days)`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
