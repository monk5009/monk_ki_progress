import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import { getPdfPageCount, mergePdfFiles, validatePdfFile } from '../utils/pdfProcessing';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { ErrorBanner, FileDropzone, ResultCard } from '../components/ToolControls';

interface PdfItem {
  file: File;
  pages?: number;
}

export function PdfMerger() {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ url: string; size: number; pageCount: number } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleAddFiles = async (incoming: File[]) => {
    setError('');
    const next: PdfItem[] = [];
    for (const f of incoming) {
      const err = validatePdfFile(f);
      if (err) {
        setError(err);
        return;
      }
      let pages: number | undefined;
      try {
        pages = await getPdfPageCount(f);
      } catch {
        setError(`Could not read "${f.name}". It may be password-protected or corrupted.`);
        return;
      }
      next.push({ file: f, pages });
    }
    setItems((prev) => [...prev, ...next]);
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const move = (idx: number, dir: -1 | 1) => {
    setItems((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const remove = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMerge = async () => {
    setBusy(true);
    setError('');
    try {
      const out = await mergePdfFiles(items.map((it) => it.file));
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { url: out.url, size: out.blob.size, pageCount: out.pageCount };
      });
      recordToolUsage('pdf-merger', 'complete');
    } catch (err) {
      recordToolUsage('pdf-merger', 'fail');
      setError(err instanceof Error ? err.message : 'Could not merge PDF files.');
    } finally {
      setBusy(false);
    }
  };

  const totalPages = items.reduce((sum, it) => sum + (it.pages ?? 0), 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        title="Add two or more PDF files to combine"
        subtitle="Up to 40 MB per file. Files stay private inside your browser."
        onFilesSelected={(fs) => void handleAddFiles(fs)}
      />

      {items.length > 0 && (
        <div className="space-y-4">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
            {items.map((it, idx) => (
              <li key={`${it.file.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {idx + 1}. {it.file.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {it.pages ?? '?'} {it.pages === 1 ? 'page' : 'pages'} · {formatBytes(it.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label={`Move ${it.file.name} up`}
                    className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label={`Move ${it.file.name} down`}
                    className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    aria-label={`Remove ${it.file.name}`}
                    className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={busy || items.length < 2}
            onClick={() => void handleMerge()}
            className="rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 transition-colors min-h-[44px]"
          >
            {busy ? 'Merging PDFs...' : items.length < 2 ? 'Add at least 1 more PDF' : `Merge ${items.length} PDFs (${totalPages} pages)`}
          </button>
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard emphasis label="Merged PDF ready" value={`${result.pageCount} total pages`} />
            <ResultCard label="Final file size" value={formatBytes(result.size)} />
          </div>
          <div className="flex justify-end">
            <a
              href={result.url}
              download="kova-merged.pdf"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download merged PDF</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
