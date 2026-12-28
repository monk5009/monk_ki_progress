import { useEffect, useState } from 'react';
import { Download, Lock, Unlock } from 'lucide-react';
import {
  extensionForMime,
  loadImageElement,
  resizeImage,
  validateImageFile,
  type ProcessedImage,
} from '../utils/imageProcessing';
import { formatBytes } from '../utils/converters';
import { recordToolUsage } from '../utils/storage';
import { ErrorBanner, FileDropzone, ResultCard } from '../components/ToolControls';

export function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [lockRatio, setLockRatio] = useState(true);
  const [outputMime, setOutputMime] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<ProcessedImage | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    const validationErr = validateImageFile(f);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError('');
    try {
      const { img, objectUrl } = await loadImageElement(f);
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
      URL.revokeObjectURL(objectUrl);
      setFile(f);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read image.');
    }
  };

  const handleWidthChange = (next: string) => {
    setWidth(next);
    const num = Number(next);
    if (lockRatio && origW > 0 && origH > 0 && Number.isFinite(num) && num > 0) {
      setHeight(String(Math.max(1, Math.round((num / origW) * origH))));
    }
  };

  const handleHeightChange = (next: string) => {
    setHeight(next);
    const num = Number(next);
    if (lockRatio && origW > 0 && origH > 0 && Number.isFinite(num) && num > 0) {
      setWidth(String(Math.max(1, Math.round((num / origH) * origW))));
    }
  };

  const applyPreset = (targetWidth: number) => {
    if (origW <= 0 || origH <= 0) return;
    setWidth(String(targetWidth));
    setHeight(String(Math.max(1, Math.round((targetWidth / origW) * origH))));
  };

  const handleResize = async () => {
    if (!file) return;
    const w = Number(width);
    const h = Number(height);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 10 || h < 10 || w > 8000 || h > 8000) {
      setError('Width and height must be between 10 and 8,000 pixels.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const out = await resizeImage(file, {
        width: w,
        height: h,
        outputMime,
        quality: quality / 100,
      });
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return out;
      });
      recordToolUsage('image-resizer', 'complete');
    } catch (err) {
      recordToolUsage('image-resizer', 'fail');
      setError(err instanceof Error ? err.message : 'Resize failed.');
    } finally {
      setBusy(false);
    }
  };

  const downloadName = file
    ? `${file.name.replace(/\.[^.]+$/, '')}-${width}x${height}.${extensionForMime(result?.mimeType ?? outputMime)}`
    : 'resized-image.jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        title={file ? `Selected: ${file.name} (${origW} × ${origH} px)` : 'Drop a photo here to resize'}
        subtitle="JPG, PNG, or WebP up to 25 MB. Resized right inside your browser."
        onFilesSelected={(fs) => void handleFiles(fs)}
      />

      {file && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Quick widths:</span>
            {[640, 1080, 1280, 1920].map((pw) => (
              <button
                key={pw}
                type="button"
                onClick={() => applyPreset(pw)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {pw} px
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_1fr] gap-3 items-end">
            <div>
              <label htmlFor="ir-w" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Width (px)
              </label>
              <input
                id="ir-w"
                type="number"
                min={10}
                max={8000}
                value={width}
                onChange={(e) => handleWidthChange(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={() => setLockRatio((v) => !v)}
              aria-pressed={lockRatio}
              aria-label={lockRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
              title={lockRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors mx-auto ${
                lockRatio
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lockRatio ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>

            <div>
              <label htmlFor="ir-h" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Height (px)
              </label>
              <input
                id="ir-h"
                type="number"
                min={10}
                max={8000}
                value={height}
                onChange={(e) => handleHeightChange(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="ir-fmt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Format
              </label>
              <select
                id="ir-fmt"
                value={outputMime}
                onChange={(e) => setOutputMime(e.target.value as 'image/jpeg' | 'image/png' | 'image/webp')}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>

          {outputMime !== 'image/png' && (
            <div className="max-w-xs">
              <label htmlFor="ir-q" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Output quality ({quality}%)
              </label>
              <input
                id="ir-q"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleResize()}
            className="rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition-colors min-h-[44px]"
          >
            {busy ? 'Resizing...' : 'Resize image'}
          </button>
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Original dimensions" value={`${origW} × ${origH} px`} subtext={formatBytes(result.originalBytes)} />
            <ResultCard emphasis label="New dimensions" value={`${result.width} × ${result.height} px`} subtext={formatBytes(result.outputBytes)} />
            <ResultCard label="Format" value={extensionForMime(result.mimeType).toUpperCase()} />
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 flex justify-center">
            <img src={result.url} alt="Resized image preview" className="max-h-72 w-auto rounded-lg object-contain" />
          </div>
          <div className="flex justify-end">
            <a
              href={result.url}
              download={downloadName}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download resized image</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
