import { useState } from 'react';
import { Crop, Download, Upload } from 'lucide-react';
import { playClick, playWin } from '../utils/sounds';

const RATIOS = [
  { id: '1:1', label: 'Square (1:1)', ratio: 1 },
  { id: '4:3', label: 'Standard (4:3)', ratio: 4 / 3 },
  { id: '16:9', label: 'Widescreen (16:9)', ratio: 16 / 9 },
  { id: 'passport', label: 'Passport (35:45)', ratio: 35 / 45 },
];

export function ImageCropper() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('cropped.png');
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [ratioKey, setRatioKey] = useState('1:1');
  const [panX, setPanX] = useState(50);
  const [panY, setPanY] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [outUrl, setOutUrl] = useState<string | null>(null);

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    if (srcUrl) URL.revokeObjectURL(srcUrl);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setNatW(img.naturalWidth);
      setNatH(img.naturalHeight);
      setSrcUrl(url);
      setFileName(`cropped-${file.name.replace(/\.[^.]+$/, '')}.png`);
    };
    img.src = url;
  };

  const applyCrop = () => {
    if (!srcUrl || !natW || !natH) return;
    playClick();
    const target = RATIOS.find((r) => r.id === ratioKey)?.ratio ?? 1;
    const baseCropW = natW / natH > target ? natH * target : natW;
    const baseCropH = natW / natH > target ? natH : natW / target;
    const cropW = baseCropW / zoom;
    const cropH = baseCropH / zoom;
    const maxOffsetX = Math.max(0, natW - cropW);
    const maxOffsetY = Math.max(0, natH - cropH);
    const sx = (panX / 100) * maxOffsetX;
    const sy = (panY / 100) * maxOffsetY;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(cropW));
    canvas.height = Math.max(1, Math.round(cropH));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) return;
        if (outUrl) URL.revokeObjectURL(outUrl);
        setOutUrl(URL.createObjectURL(blob));
        playWin();
      }, 'image/png');
    };
    img.src = srcUrl;
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 hover:border-[#2f7ec4] px-6 py-8 cursor-pointer transition-colors">
        <Upload className="w-7 h-7 text-[#2f7ec4] mb-2" />
        <span className="text-sm font-medium text-slate-800">
          {srcUrl ? `Loaded (${natW} × ${natH} px) — click to replace` : 'Choose a photo to crop'}
        </span>
        <span className="text-xs text-slate-500 mt-1">Zero server uploads · PNG download</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />
      </label>

      {srcUrl && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {RATIOS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  playClick();
                  setRatioKey(r.id);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  ratioKey === r.id
                    ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium text-slate-700">
            <label className="space-y-1">
              <span>Zoom ({zoom.toFixed(1)}×)</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#2f7ec4]"
              />
            </label>
            <label className="space-y-1">
              <span>Horizontal Position ({panX}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={panX}
                onChange={(e) => setPanX(Number(e.target.value))}
                className="w-full accent-[#2f7ec4]"
              />
            </label>
            <label className="space-y-1">
              <span>Vertical Position ({panY}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={panY}
                onChange={(e) => setPanY(Number(e.target.value))}
                className="w-full accent-[#2f7ec4]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={applyCrop}
              className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Crop className="w-4 h-4" />
              Crop & Preview
            </button>
            {outUrl && (
              <a
                href={outUrl}
                download={fileName}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white"
              >
                <Download className="w-4 h-4" />
                Download PNG
              </a>
            )}
          </div>

          {outUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-center">
              <img src={outUrl} alt="Cropped preview" className="mx-auto max-h-72 rounded-md border border-slate-200" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
