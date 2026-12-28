import { useMemo, useState } from 'react';
import { runRegexTest } from '../utils/utilityLogic';
import { playClick } from '../utils/sounds';

export function RegexTester() {
  const [pattern, setPattern] = useState('\\b[A-Z][a-z]+\\b');
  const [flags, setFlags] = useState('g');
  const [sample, setSample] = useState(
    'Hello Kova! Build chill browser tools for New Delhi, London, and Tokyo in 2026.'
  );

  const result = useMemo(() => runRegexTest(pattern, flags, sample), [pattern, flags, sample]);

  const toggleFlag = (f: string) => {
    playClick();
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : `${prev}${f}`));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex flex-1 items-center rounded-lg border border-slate-300 bg-white px-3">
          <span className="font-mono text-sm text-slate-400">/</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Regular expression..."
            aria-label="Regular expression pattern"
            className="h-11 flex-1 bg-transparent px-2 font-mono text-sm text-slate-900 focus:outline-none"
          />
          <span className="font-mono text-sm text-slate-400">/{flags}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {['g', 'i', 'm'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => toggleFlag(f)}
              className={`h-11 w-10 rounded-lg border font-mono text-sm font-semibold ${
                flags.includes(f)
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {!result.valid && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
          Syntax error: {result.error}
        </div>
      )}

      <div>
        <label htmlFor="regex-sample" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Test text
        </label>
        <textarea
          id="regex-sample"
          rows={5}
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-sm text-slate-900"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-700">
          Matches found:{' '}
          <span className="text-[#2f7ec4] tabular-nums">{result.matches.length}</span>
        </p>

        {result.matches.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {result.matches.map((m, i) => (
              <span
                key={`${m.index}-${i}`}
                className="rounded-md border border-[#c9dcf0] bg-white px-2.5 py-1 font-mono text-xs text-slate-800"
              >
                <strong className="text-[#2f7ec4]">{m.match}</strong>{' '}
                <span className="text-slate-400">@{m.index}</span>
                {m.groups.length > 0 && (
                  <span className="text-slate-500"> ({m.groups.join(', ')})</span>
                )}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">No matches yet.</p>
        )}
      </div>
    </div>
  );
}
