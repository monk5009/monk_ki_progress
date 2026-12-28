import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  extensionForMime,
  reduceImageToTargetKb,
  validateImageFile,
} from '../utils/imageProcessing';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { ErrorBanner, FileDropzone, ResultCard } from '../components/ToolControls';

const KB_PRESETS = [20, 50, 100, 200, 500];

export function PhotoSizeReducerKb() {
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState('100');
  const [outputMime, setOutputMime] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [result, setResult] = useState<Awaited<ReturnType<typeof reduceImageToTargetKb>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFiles = (files: File[]) => {
    const f = files[0];
    const validationErr = validateImageFile(f);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setFile(f);
    setError('');
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const handleReduce = async () => {
    if (!file) return;
    const kb = Number(targetKb);
    if (!Number.isFinite(kb) || kb < 5 || kb > 10000) {
      setError('Target size must be between 5 KB and 10,000 KB.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const out = await reduceImageToTargetKb(file, kb, outputMime);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return out;
      });
      recordToolUsage('photo-size-reducer-kb', 'complete');
    } catch (err) {
      recordToolUsage('photo-size-reducer-kb', 'fail');
      setError(err instanceof Error ? err.message : 'Could not reduce this photo.');
    } finally {
      setBusy(false);
    }
  };

  const downloadName = file
    ? `${file.name.replace(/\.[^.]+$/, '')}-under-${targetKb}kb.${extensionForMime(result?.mimeType ?? outputMime)}`
    : `photo-${targetKb}kb.jpg`;

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        title={file ? `Selected: ${file.name} (${formatBytes(file.size)})` : 'Drop a photo or signature here'}
        subtitle="Fits your image under 20 KB, 50 KB, 100 KB, or any exact KB limit. Zero uploads."
        onFilesSelected={handleFiles}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div>
          <label htmlFor="kb-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Target max file size (KB)
          </label>
          <input
            id="kb-target"
            type="number"
            inputMode="numeric"
            min={5}
            max={10000}
            value={targetKb}
            onChange={(e) => setTargetKb(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base font-medium tabular-nums text-slate-900 dark:text-white"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {KB_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setTargetKb(String(p))}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium min-h-[32px] ${
                  Number(targetKb) === p
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {p} KB
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="kb-fmt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Output format
          </label>
          <select
            id="kb-fmt"
            value={outputMime}
            onChange={(e) => setOutputMime(e.target.value as 'image/jpeg' | 'image/webp')}
            className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
          >
            <option value="image/jpeg">JPG (accepted by most portals)</option>
            <option value="image/webp">WebP (smaller at same quality)</option>
          </select>
        </div>
      </div>

      {file && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleReduce()}
          className="rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition-colors min-h-[44px]"
        >
          {busy ? 'Fitting under target KB...' : `Reduce photo under ${targetKb} KB`}
        </button>
      )}

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Original size" value={formatBytes(result.originalBytes)} />
            <ResultCard
              emphasis
              label="Final size"
              value={formatBytes(result.outputBytes)}
              subtext={result.hitTarget ? `Fits under ${targetKb} KB` : 'Closest possible size'}
            />
            <ResultCard
              label="Final dimensions"
              value={`${result.width} × ${result.height} px`}
              subtext={`Quality ~${Math.round(result.qualityUsed * 100)}%`}
            />
          </div>

          {result.note && <ErrorBanner message={result.note} />}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 flex justify-center">
            <img src={result.url} alt="Reduced photo preview" className="max-h-72 w-auto rounded-lg object-contain" />
          </div>

          <div className="flex justify-end">
            <a
              href={result.url}
              download={downloadName}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download {formatBytes(result.outputBytes)} image</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
