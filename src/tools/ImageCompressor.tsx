import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  compressImage,
  extensionForMime,
  validateImageFile,
  type ProcessedImage,
} from '../utils/imageProcessing';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { ErrorBanner, FileDropzone, ResultCard } from '../components/ToolControls';

export function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [outputMime, setOutputMime] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [maxWidth, setMaxWidth] = useState<string>('');
  const [result, setResult] = useState<ProcessedImage | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const runCompression = async (
    targetFile: File,
    q: number,
    mime: 'image/jpeg' | 'image/webp' | 'image/png',
    mw: string
  ) => {
    setBusy(true);
    setError('');
    try {
      const parsedMaxW = mw.trim() ? Math.max(100, Number(mw)) : undefined;
      const out = await compressImage(targetFile, {
        quality: q / 100,
        outputMime: mime,
        maxWidth: Number.isFinite(parsedMaxW) ? parsedMaxW : undefined,
      });
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return out;
      });
      recordToolUsage('image-compressor', 'complete');
    } catch (err) {
      recordToolUsage('image-compressor', 'fail');
      setError(err instanceof Error ? err.message : 'Could not compress this image.');
    } finally {
      setBusy(false);
    }
  };

  const handleFiles = (files: File[]) => {
    const f = files[0];
    const validationErr = validateImageFile(f);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setFile(f);
    const preferredMime = f.type === 'image/png' ? 'image/webp' : (f.type as 'image/jpeg' | 'image/webp');
    setOutputMime(preferredMime);
    void runCompression(f, quality, preferredMime, maxWidth);
  };

  const savedPercent =
    result && result.originalBytes > 0
      ? (((result.originalBytes - result.outputBytes) / result.originalBytes) * 100).toFixed(1)
      : '0';

  const downloadName = file
    ? `${file.name.replace(/\.[^.]+$/, '')}-compressed.${extensionForMime(result?.mimeType ?? outputMime)}`
    : 'compressed-image.jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        title={file ? `Selected: ${file.name} (${formatBytes(file.size)})` : 'Drop a photo here to compress'}
        subtitle="Supports JPG, PNG, and WebP up to 25 MB. Stays completely on your device."
        onFilesSelected={handleFiles}
      />

      {file && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="ic-quality" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Quality ({quality}%)
            </label>
            <input
              id="ic-quality"
              type="range"
              min={15}
              max={95}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-blue-700 h-10"
            />
          </div>
          <div>
            <label htmlFor="ic-format" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Output format
            </label>
            <select
              id="ic-format"
              value={outputMime}
              onChange={(e) => setOutputMime(e.target.value as 'image/jpeg' | 'image/webp' | 'image/png')}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
            >
              <option value="image/jpeg">JPG (best compatibility)</option>
              <option value="image/webp">WebP (smallest size)</option>
              <option value="image/png">PNG (lossless)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ic-maxw" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Max width px (optional)
            </label>
            <input
              id="ic-maxw"
              type="number"
              min="100"
              max="8000"
              placeholder="Keep original"
              value={maxWidth}
              onChange={(e) => setMaxWidth(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>
      )}

      {file && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void runCompression(file, quality, outputMime, maxWidth)}
          className="rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition-colors min-h-[44px]"
        >
          {busy ? 'Compressing...' : 'Apply compression settings'}
        </button>
      )}

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Original size" value={formatBytes(result.originalBytes)} />
            <ResultCard
              emphasis
              label="Compressed size"
              value={formatBytes(result.outputBytes)}
              subtext={`${result.width} × ${result.height} px`}
            />
            <ResultCard
              label={Number(savedPercent) >= 0 ? 'Size reduced by' : 'Size changed by'}
              value={`${Math.abs(Number(savedPercent))}%`}
              subtext={Number(savedPercent) < 0 ? 'Try lower quality or WebP' : 'Ready to download'}
            />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 flex justify-center">
            <img
              src={result.url}
              alt="Compressed image preview"
              className="max-h-72 w-auto rounded-lg object-contain"
            />
          </div>

          <div className="flex justify-end">
            <a
              href={result.url}
              download={downloadName}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download compressed image</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
