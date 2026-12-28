import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import QRCode from 'qrcode';
import { playClick } from '../utils/sounds';

export function QrCodeGenerator() {
  const [text, setText] = useState('https://kova.app');
  const [size, setSize] = useState(280);
  const [fgColor, setFgColor] = useState('#111827');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clean = text.trim();
    if (!clean) {
      setDataUrl('');
      setError(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(clean, {
      width: size,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not generate QR code for this input.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [text, size, fgColor, bgColor]);

  const download = () => {
    if (!dataUrl) return;
    playClick();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'kova-qrcode.png';
    a.click();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-6 items-start">
      <div className="space-y-4">
        <div>
          <label htmlFor="qr-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Website link, text, email, or Wi-Fi note
          </label>
          <textarea
            id="qr-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="qr-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Size (px)
            </label>
            <select
              id="qr-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value={200}>200 px</option>
              <option value={280}>280 px</option>
              <option value={400}>400 px</option>
              <option value={600}>600 px</option>
            </select>
          </div>
          <div>
            <label htmlFor="qr-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Code color
            </label>
            <input
              id="qr-fg"
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white p-1 cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="qr-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Background
            </label>
            <input
              id="qr-bg"
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white p-1 cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-6 space-y-4">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt="Generated QR code"
            className="h-52 w-52 rounded-lg border border-slate-200 dark:border-slate-700 bg-white object-contain"
          />
        ) : (
          <div className="flex h-52 w-52 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 text-center p-4">
            {error ?? 'Type text to generate a QR code'}
          </div>
        )}
        <button
          type="button"
          onClick={download}
          disabled={!dataUrl}
          className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Download className="w-4 h-4" />
          <span>Download PNG</span>
        </button>
      </div>
    </div>
  );
}
