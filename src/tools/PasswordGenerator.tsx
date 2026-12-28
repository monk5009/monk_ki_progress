import { useCallback, useState } from 'react';
import { Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { estimatePasswordEntropyBits, generatePassword, type PasswordOptions } from '../utils/utilityLogic';
import { playClick, playCopy } from '../utils/sounds';

export function PasswordGenerator() {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [password, setPassword] = useState(() =>
    generatePassword({
      length: 16,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    })
  );
  const [copied, setCopied] = useState(false);

  const regenerate = useCallback((nextOpts: PasswordOptions) => {
    setPassword(generatePassword(nextOpts));
    setCopied(false);
  }, []);

  const updateOpt = <K extends keyof PasswordOptions>(key: K, val: PasswordOptions[K]) => {
    playClick();
    const next = { ...opts, [key]: val };
    setOpts(next);
    regenerate(next);
  };

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      playCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const bits = estimatePasswordEntropyBits(password);
  const strength =
    bits >= 80
      ? { label: 'Very strong', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
      : bits >= 60
      ? { label: 'Strong', color: 'text-[#2f7ec4] bg-sky-50 border-sky-200' }
      : bits >= 40
      ? { label: 'Moderate', color: 'text-amber-700 bg-amber-50 border-amber-200' }
      : { label: 'Weak', color: 'text-red-700 bg-red-50 border-red-200' };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${strength.color}`}>
            <ShieldCheck className="w-3.5 h-3.5" />
            {strength.label} (~{bits} bits)
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            readOnly
            value={password}
            aria-label="Generated password"
            className="flex-1 h-12 rounded-lg border border-slate-300 bg-white px-4 font-mono text-base sm:text-lg text-slate-900 select-all"
          />
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="kova-press inline-flex h-12 items-center justify-center gap-1.5 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-5 text-sm font-semibold text-white shrink-0"
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              regenerate(opts);
            }}
            aria-label="Generate new password"
            className="kova-press inline-flex h-12 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-4 text-sm font-medium text-slate-700 shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            New
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Length: {opts.length} characters</span>
          <input
            type="range"
            min={6}
            max={64}
            value={opts.length}
            onChange={(e) => updateOpt('length', Number(e.target.value))}
            className="w-full accent-[#2f7ec4]"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-sm text-slate-700">
          {(
            [
              ['uppercase', 'Uppercase (A–Z)'],
              ['lowercase', 'Lowercase (a–z)'],
              ['numbers', 'Numbers (0–9)'],
              ['symbols', 'Symbols (!@#$)'],
              ['excludeAmbiguous', 'Skip ambiguous (0, O, l, 1)'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 cursor-pointer hover:border-[#2f7ec4]"
            >
              <input
                type="checkbox"
                checked={opts[key]}
                onChange={(e) => updateOpt(key, e.target.checked)}
                className="accent-[#2f7ec4]"
              />
              <span className="text-xs font-medium">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
