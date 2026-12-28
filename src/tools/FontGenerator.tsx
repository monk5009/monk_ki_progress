import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { FONT_STYLES } from '../utils/fontStyles';
import { playCopy, unlockAudio } from '../utils/sounds';

export function FontGenerator() {
  const [text, setText] = useState('Hello Kova');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    unlockAudio();
    playCopy();
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1400);
  };

  const displayText = text.trim() || 'Hello Kova';

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="font-gen-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Type your text below to preview and copy styles anywhere
        </label>
        <input
          id="font-gen-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something chill..."
          className="w-full h-12 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {FONT_STYLES.map((preset) => {
          const out = preset.transform(displayText);
          const copied = copiedId === preset.id;
          return (
            <div
              key={preset.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 px-4 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">{preset.label}</p>
                <p className="mt-0.5 text-lg sm:text-xl text-slate-900 dark:text-white break-words">
                  {out}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy(preset.id, out)}
                className={`kova-press inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold shrink-0 min-h-[38px] ${
                  copied
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2f7ec4] hover:text-[#2f7ec4]'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
