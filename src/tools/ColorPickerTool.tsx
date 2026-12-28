import { useState } from 'react';
import { Copy } from 'lucide-react';
import { getContrastRatio, hexToRgb, rgbToHsl } from '../utils/marketToolsLogic';
import { playCopy } from '../utils/sounds';

function hslToHex(h: number, s: number, l: number): string {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h % 360) + 360) % 360 / 60 % 2 - 1));
  const m = ln - c / 2;
  const hn = ((h % 360) + 360) % 360;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function ColorPickerTool() {
  const [fg, setFg] = useState('#2f7ec4');
  const [bg, setBg] = useState('#ffffff');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const rgb = hexToRgb(fg) ?? { r: 47, g: 126, b: 196 };
  const hsl = rgbToHsl(rgb);
  const ratio = getContrastRatio(fg, bg);

  const hexText = fg.toUpperCase();
  const rgbText = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslText = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  const palette = [
    { label: 'Light tint', hex: hslToHex(hsl.h, hsl.s, Math.min(92, hsl.l + 28)) },
    { label: 'Analogous −', hex: hslToHex(hsl.h - 30, hsl.s, hsl.l) },
    { label: 'Base', hex: hexText },
    { label: 'Analogous +', hex: hslToHex(hsl.h + 30, hsl.s, hsl.l) },
    { label: 'Complementary', hex: hslToHex(hsl.h + 180, hsl.s, hsl.l) },
    { label: 'Deep shade', hex: hslToHex(hsl.h, hsl.s, Math.max(16, hsl.l - 22)) },
  ];

  const copyVal = async (val: string, label: string) => {
    try {
      await navigator.clipboard.writeText(val);
      playCopy();
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(null), 1500);
    } catch {
      // ignore
    }
  };

  const passAA = ratio >= 4.5;
  const passAAA = ratio >= 7;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Foreground / Main Color</span>
            <input
              type="color"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="h-9 w-14 rounded border border-slate-300 bg-white cursor-pointer"
            />
          </label>
          <input
            type="text"
            value={fg}
            onChange={(e) => setFg(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900"
          />
          <div className="space-y-1.5">
            {[
              { label: 'HEX', val: hexText },
              { label: 'RGB', val: rgbText },
              { label: 'HSL', val: hslText },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => void copyVal(item.val, item.label)}
                className="kova-press flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs hover:border-[#2f7ec4]"
              >
                <span className="font-semibold text-slate-500">{item.label}</span>
                <span className="font-mono text-slate-900">{item.val}</span>
                <Copy className="w-3.5 h-3.5 text-[#2f7ec4]" />
              </button>
            ))}
          </div>
          {copiedLabel && <p className="text-xs font-medium text-emerald-700">Copied {copiedLabel}!</p>}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
          <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Background Color (WCAG Check)</span>
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="h-9 w-14 rounded border border-slate-300 bg-white cursor-pointer"
            />
          </label>

          <div
            className="rounded-xl border border-slate-200 p-6 text-center space-y-1"
            style={{ backgroundColor: bg, color: fg }}
          >
            <p className="text-2xl font-bold">Readable Text Preview</p>
            <p className="text-sm">Calm browser utilities built for everyday clarity.</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 tabular-nums">
              Contrast ratio: <strong className="text-slate-900">{ratio.toFixed(2)}:1</strong>
            </span>
            <div className="flex gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold border ${
                  passAA
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                AA {passAA ? 'Pass' : 'Fail'}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold border ${
                  passAAA
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-amber-50 border-amber-200 text-amber-700'
                }`}
              >
                AAA {passAAA ? 'Pass' : 'Fail'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-700">Harmonious Palette (click any swatch to copy)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {palette.map((swatch) => (
            <button
              key={swatch.label}
              type="button"
              onClick={() => void copyVal(swatch.hex, swatch.hex)}
              className="kova-press rounded-lg border border-slate-200 bg-white p-1.5 text-left hover:border-[#2f7ec4]"
            >
              <div
                className="h-12 w-full rounded-md border border-black/5 mb-1.5"
                style={{ backgroundColor: swatch.hex }}
              />
              <p className="text-[11px] font-medium text-slate-600 truncate">{swatch.label}</p>
              <p className="font-mono text-[11px] text-slate-900">{swatch.hex}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
