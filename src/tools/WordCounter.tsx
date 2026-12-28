import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { analyzeText, formatReadingTime } from '../utils/textAndJson';
import { formatLocaleNumber } from '../utils/calculations';
import { CopyButton, ResultCard } from '../components/ToolControls';

const SAMPLE_TEXT =
  'Good tools stay out of your way. Whether you are checking an essay word count, preparing a newsletter, or trimming a job application paragraph, instant feedback makes writing calm and clear.\n\nPaste or type your draft here to count words, characters, sentences, paragraphs, and reading time privately inside your browser.';

export function WordCounter() {
  const [text, setText] = useState('');
  const stats = useMemo(() => analyzeText(text), [text]);

  const summaryText = `Words: ${stats.words} | Characters: ${stats.characters} | No spaces: ${stats.charactersNoSpaces} | Sentences: ${stats.sentences} | Paragraphs: ${stats.paragraphs} | Reading time: ${formatReadingTime(stats.readingTimeMinutes)}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <ResultCard emphasis label="Words" value={formatLocaleNumber(stats.words, 'en-US', 0)} />
        <ResultCard label="Characters" value={formatLocaleNumber(stats.characters, 'en-US', 0)} subtext={`${stats.charactersNoSpaces} without spaces`} />
        <ResultCard label="Sentences" value={formatLocaleNumber(stats.sentences, 'en-US', 0)} subtext={`${stats.paragraphs} paragraphs`} />
        <ResultCard
          label="Reading time"
          value={formatReadingTime(stats.readingTimeMinutes)}
          subtext={`Speaking: ${formatReadingTime(stats.speakingTimeMinutes)}`}
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="wc-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Your text
          </label>
          <div className="flex items-center gap-2">
            {!text && (
              <button
                type="button"
                onClick={() => setText(SAMPLE_TEXT)}
                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                Load sample text
              </button>
            )}
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
        <textarea
          id="wc-input"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your essay, note, or message here..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-white leading-relaxed focus:border-blue-600 dark:focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
          <span>Lines: <strong className="text-slate-900 dark:text-white">{stats.lines}</strong></span>
          <span>Avg. word length: <strong className="text-slate-900 dark:text-white">{stats.averageWordLength} chars</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton value={summaryText} label="Copy stats" />
          {text && <CopyButton value={text} label="Copy text" />}
        </div>
      </div>

      {stats.topKeywords.length > 0 && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Most used words (excluding short filler words)
          </h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {stats.topKeywords.map((kw) => (
              <span key={kw.word} className="tabular-nums">
                <strong className="text-slate-900 dark:text-white">{kw.word}</strong>
                <span className="text-slate-500 dark:text-slate-400"> ({kw.count})</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
