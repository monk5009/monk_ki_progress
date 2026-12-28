import { useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { processJson, type JsonProcessResult } from '../utils/textAndJson';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { CopyButton, ErrorBanner } from '../components/ToolControls';

const SAMPLE_JSON =
  '{"brand":"Kova","free":true,"categories":25,"release1":{"tools":20,"uploadsRequired":false,"stack":["React","TypeScript","Canvas","pdf-lib"]}}';

export function JsonFormatter() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<2 | 4 | 'tab'>(2);
  const [result, setResult] = useState<JsonProcessResult>(() => processJson(SAMPLE_JSON, 'format', 2));

  const run = (mode: 'format' | 'minify' | 'validate') => {
    const out = processJson(input, mode, indent);
    setResult(out);
    recordToolUsage('json-formatter', out.ok ? 'complete' : 'fail');
  };

  const handleDownload = () => {
    if (!result.ok || !result.output) return;
    const blob = new Blob([result.output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => run('format')}
            className="rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-4 py-2 text-xs font-semibold text-white min-h-[40px]"
          >
            Format (Prettify)
          </button>
          <button
            type="button"
            onClick={() => run('minify')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 min-h-[40px]"
          >
            Minify
          </button>
          <button
            type="button"
            onClick={() => run('validate')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 min-h-[40px]"
          >
            Validate
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="json-indent" className="text-xs text-slate-600 dark:text-slate-400">
            Indent
          </label>
          <select
            id="json-indent"
            value={indent}
            onChange={(e) => {
              const val = e.target.value === 'tab' ? 'tab' : (Number(e.target.value) as 2 | 4);
              setIndent(val);
              if (input.trim()) setResult(processJson(input, 'format', val));
            }}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-900 dark:text-white"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="json-input" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Input JSON
            </label>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setInput(SAMPLE_JSON);
                  setResult(processJson(SAMPLE_JSON, 'format', indent));
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline"
              >
                Sample
              </button>
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setResult({ ok: false, output: '', error: '' });
                }}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            id="json-input"
            rows={12}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"name": "example"}'
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Output
            </span>
            {result.ok && result.stats && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Valid JSON</span>
              </span>
            )}
          </div>
          <textarea
            aria-label="Formatted JSON output"
            readOnly
            rows={12}
            spellCheck={false}
            value={result.output}
            placeholder="Formatted JSON will appear here..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed"
          />
        </div>
      </div>

      {!result.ok && result.error && <ErrorBanner message={result.error} />}

      {result.ok && result.stats && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {result.stats.type} · {result.stats.keys} keys · Depth {result.stats.maxDepth} · {formatBytes(result.stats.bytes)}
          </p>
          <div className="flex items-center gap-2">
            <CopyButton value={result.output} label="Copy JSON" />
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 min-h-[40px]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download .json</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
