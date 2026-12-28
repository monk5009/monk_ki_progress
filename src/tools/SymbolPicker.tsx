import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { SYMBOLS, SYMBOL_CATEGORIES } from '../utils/symbolsData';
import { playClick, playCopy, unlockAudio } from '../utils/sounds';

export function SymbolPicker() {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [copiedChar, setCopiedChar] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYMBOLS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.char === q;
    });
  }, [category, query]);

  const handleCopy = async (ch: string) => {
    unlockAudio();
    playCopy();
    try {
      await navigator.clipboard.writeText(ch);
    } catch {
      // ignore if clipboard unavailable
    }
    setCopiedChar(ch);
    setRecent((prev) => [ch, ...prev.filter((c) => c !== ch)].slice(0, 12));
    window.setTimeout(() => setCopiedChar((cur) => (cur === ch ? null : cur)), 1400);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbols or emojis (e.g. star, heart, arrow, sun)..."
            className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        {copiedChar && (
          <div role="status" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
            <Check className="w-3.5 h-3.5" />
            <span>Copied {copiedChar}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin pb-1">
        {SYMBOL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              playClick();
              setCategory(cat);
            }}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              category === cat
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {recent.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 mr-1">Recently copied:</span>
          {recent.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => void handleCopy(c)}
              className="kova-press h-9 w-9 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-lg hover:border-[#2f7ec4]"
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
        {filtered.map((item) => {
          const isCopied = copiedChar === item.char;
          return (
            <button
              key={`${item.category}-${item.char}`}
              type="button"
              title={`Copy ${item.name}`}
              onClick={() => void handleCopy(item.char)}
              className={`kova-press flex h-14 items-center justify-center rounded-lg border text-2xl transition-colors ${
                isCopied
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 scale-95'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#2f7ec4] hover:bg-sky-50/50 dark:hover:bg-slate-800'
              }`}
            >
              {item.char}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-8">
          No matching symbols found for &ldquo;{query}&rdquo;.
        </p>
      )}
    </div>
  );
}
