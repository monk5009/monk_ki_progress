import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { optimizePdfFile, validatePdfFile } from '../utils/pdfProcessing';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { ErrorBanner, FileDropzone, ResultCard } from '../components/ToolControls';

export function PdfCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<typeof optimizePdfFile>> | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFiles = (files: File[]) => {
    const f = files[0];
    const err = validatePdfFile(f);
    if (err) {
      setError(err);
      return;
    }
    setFile(f);
    setError('');
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const handleOptimize = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const out = await optimizePdfFile(file, stripMetadata);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return out;
      });
      recordToolUsage('pdf-compressor', 'complete');
    } catch (err) {
      recordToolUsage('pdf-compressor', 'fail');
      setError(err instanceof Error ? err.message : 'Could not optimize this PDF.');
    } finally {
      setBusy(false);
    }
  };

  const savedPct =
    result && result.originalBytes > 0
      ? ((result.savedBytes / result.originalBytes) * 100).toFixed(1)
      : '0';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        title={file ? `Selected: ${file.name} (${formatBytes(file.size)})` : 'Drop a PDF file here to optimize'}
        subtitle="Up to 40 MB. Runs privately in your browser while keeping selectable text crisp."
        onFilesSelected={handleFiles}
      />

      <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={stripMetadata}
          onChange={(e) => setStripMetadata(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-blue-700"
        />
        <span>Remove hidden title, author, and subject metadata</span>
      </label>

      {file && (
        <div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleOptimize()}
            className="rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition-colors min-h-[44px]"
          >
            {busy ? 'Optimizing PDF...' : 'Optimize PDF'}
          </button>
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Original size" value={formatBytes(result.originalBytes)} subtext={`${result.pageCount} pages`} />
            <ResultCard emphasis label="Optimized size" value={formatBytes(result.outputBytes)} />
            <ResultCard
              label={result.savedBytes > 0 ? 'Saved' : 'Change'}
              value={result.savedBytes > 0 ? `${savedPct}%` : 'Already compact'}
              subtext={
                result.savedBytes > 0
                  ? `${formatBytes(result.savedBytes)} smaller`
                  : 'Text PDFs or scanned images already tightly packed'
              }
            />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Note: Lossless structural optimization preserves original text and image sharpness without uploading your file. Heavily scanned PDFs may need their source photos compressed first using our Image Compressor.
          </p>
          <div className="flex justify-end">
            <a
              href={result.url}
              download={file ? `${file.name.replace(/\.pdf$/i, '')}-optimized.pdf` : 'optimized.pdf'}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download optimized PDF</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
