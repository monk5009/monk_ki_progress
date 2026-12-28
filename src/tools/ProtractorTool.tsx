import { useState } from 'react';
import { playClick } from '../utils/sounds';

export function ProtractorTool() {
  const [angle, setAngle] = useState(45);
  const [boxWidth, setBoxWidth] = useState(180);
  const [boxHeight, setBoxHeight] = useState(110);

  const rad = (angle * Math.PI) / 180;
  const x2 = 220 + Math.cos(rad) * 165;
  const y2 = 210 - Math.sin(rad) * 165;

  const slopePct = angle === 90 ? '∞' : `${(Math.tan(rad) * 100).toFixed(1)}%`;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6 flex flex-col items-center gap-4">
        <svg viewBox="0 0 440 240" className="w-full max-w-[520px] select-none" aria-label="Interactive protractor">
          {/* Semicircle base */}
          <path
            d="M 55 210 A 165 165 0 0 1 385 210 Z"
            fill="#ffffff"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          {/* Inner arc */}
          <path
            d="M 95 210 A 125 125 0 0 1 345 210"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />

          {/* Shaded angle wedge */}
          <path
            d={`M 220 210 L 385 210 A 165 165 0 0 0 ${x2} ${y2} Z`}
            fill="#2f7ec4"
            opacity="0.16"
          />

          {/* Degree ticks */}
          {Array.from({ length: 37 }).map((_, i) => {
            const deg = i * 5;
            const r = (deg * Math.PI) / 180;
            const major = deg % 30 === 0;
            const mid = deg % 15 === 0;
            const inner = major ? 142 : mid ? 150 : 156;
            const outer = 165;
            return (
              <g key={deg}>
                <line
                  x1={220 + Math.cos(r) * inner}
                  y1={210 - Math.sin(r) * inner}
                  x2={220 + Math.cos(r) * outer}
                  y2={210 - Math.sin(r) * outer}
                  stroke="#475569"
                  strokeWidth={major ? 1.8 : 1}
                />
                {major && (
                  <text
                    x={220 + Math.cos(r) * 124}
                    y={210 - Math.sin(r) * 124 + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#334155"
                  >
                    {deg}°
                  </text>
                )}
              </g>
            );
          })}

          {/* Rotating ray */}
          <line x1="220" y1="210" x2={x2} y2={y2} stroke="#2f7ec4" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={x2} cy={y2} r="7" fill="#2f7ec4" stroke="#ffffff" strokeWidth="2" />
          <circle cx="220" cy="210" r="5" fill="#1e293b" />
        </svg>

        <div className="w-full max-w-md space-y-2">
          <input
            type="range"
            min={0}
            max={180}
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            aria-label="Angle in degrees"
            className="w-full accent-[#2f7ec4]"
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[15, 30, 45, 60, 90, 120, 135, 180].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  playClick();
                  setAngle(d);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                  angle === d
                    ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {d}°
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-md text-center">
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <p className="text-[11px] text-slate-500">Angle</p>
            <p className="text-lg font-bold text-[#2f7ec4] tabular-nums">{angle}°</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <p className="text-[11px] text-slate-500">Supplement</p>
            <p className="text-lg font-bold text-slate-800 tabular-nums">{180 - angle}°</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <p className="text-[11px] text-slate-500">Slope</p>
            <p className="text-lg font-bold text-slate-800 tabular-nums">{slopePct}</p>
          </div>
        </div>
      </div>

      {/* Pixel box measurer */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-800">Pixel Box Preview</h3>
          <span className="font-mono text-xs text-[#2f7ec4] tabular-nums">
            {boxWidth} × {boxHeight} px · Ratio {(boxWidth / Math.max(1, boxHeight)).toFixed(2)}:1
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium text-slate-600">
          <label className="space-y-1">
            <span>Width ({boxWidth} px)</span>
            <input
              type="range"
              min={40}
              max={420}
              value={boxWidth}
              onChange={(e) => setBoxWidth(Number(e.target.value))}
              className="w-full accent-[#2f7ec4]"
            />
          </label>
          <label className="space-y-1">
            <span>Height ({boxHeight} px)</span>
            <input
              type="range"
              min={40}
              max={240}
              value={boxHeight}
              onChange={(e) => setBoxHeight(Number(e.target.value))}
              className="w-full accent-[#2f7ec4]"
            />
          </label>
        </div>
        <div className="flex items-center justify-center rounded-lg bg-slate-50 border border-dashed border-slate-300 p-4 min-h-[140px] overflow-x-auto">
          <div
            className="flex items-center justify-center rounded-md border-2 border-[#2f7ec4] bg-sky-100/70 text-xs font-mono font-semibold text-[#1e40af] shrink-0 tabular-nums"
            style={{ width: `${boxWidth}px`, height: `${boxHeight}px` }}
          >
            {boxWidth} × {boxHeight}
          </div>
        </div>
      </div>
    </div>
  );
}
