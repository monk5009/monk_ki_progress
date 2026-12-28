import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import {
  imagesToPdf,
  type PdfOrientation,
  type PdfPagePreset,
} from '../utils/pdfProcessing';
import { validateImageFile } from '../utils/imageProcessing';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { ErrorBanner, FileDropzone, ResultCard } from '../components/ToolControls';

export function JpgToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<PdfPagePreset>('a4');
  const [orientation, setOrientation] = useState<PdfOrientation>('auto');
  const [marginPt, setMarginPt] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ url: string; size: number; pageCount: number } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleAddFiles = (incoming: File[]) => {
    setError('');
    const valid: File[] = [];
    for (const f of incoming) {
      const err = validateImageFile(f);
      if (err) {
        setError(err);
        return;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid]);
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const remove = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBuild = async () => {
    setBusy(true);
    setError('');
    try {
      const out = await imagesToPdf(files, { pageSize, orientation, marginPt });
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { url: out.url, size: out.blob.size, pageCount: out.pageCount };
      });
      recordToolUsage('jpg-to-pdf', 'complete');
    } catch (err) {
      recordToolUsage('jpg-to-pdf', 'fail');
      setError(err instanceof Error ? err.message : 'Could not create PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        multiple
        title="Add one or more photos to turn into a PDF"
        subtitle="JPG, PNG, and WebP supported. Reorder pages anytime before creating the PDF."
        onFilesSelected={handleAddFiles}
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {idx + 1}. {f.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{formatBytes(f.size)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label={`Move ${f.name} up`}
                    className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === files.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label={`Move ${f.name} down`}
                    className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    aria-label={`Remove ${f.name}`}
                    className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="j2p-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Page size
              </label>
              <select
                id="j2p-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PdfPagePreset)}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
              >
                <option value="a4">A4 (international standard)</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to each image</option>
              </select>
            </div>
            <div>
              <label htmlFor="j2p-orient" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Orientation
              </label>
              <select
                id="j2p-orient"
                disabled={pageSize === 'fit'}
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as PdfOrientation)}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white disabled:opacity-50"
              >
                <option value="auto">Auto (match photo)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
            <div>
              <label htmlFor="j2p-margin" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Margin
              </label>
              <select
                id="j2p-margin"
                value={marginPt}
                onChange={(e) => setMarginPt(Number(e.target.value))}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
              >
                <option value={0}>None</option>
                <option value={24}>Small</option>
                <option value={48}>Large</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleBuild()}
            className="rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition-colors min-h-[44px]"
          >
            {busy ? 'Creating PDF...' : `Create PDF (${files.length} ${files.length === 1 ? 'page' : 'pages'})`}
          </button>
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard emphasis label="PDF ready" value={`${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}`} />
            <ResultCard label="File size" value={formatBytes(result.size)} />
          </div>
          <div className="flex justify-end">
            <a
              href={result.url}
              download="kova-images.pdf"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
