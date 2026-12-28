import { useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  CREDIT_CARD_WIDTH_MM,
  pixelsPerInchFromPxPerMm,
  pixelsPerMmFromCardPx,
} from '../utils/converters';
import { getRulerPxPerMm, setRulerPxPerMm } from '../utils/storage';

export function OnlineRuler({ unit }: { unit: 'cm' | 'in' }) {
  const [pxPerMm, setPxPerMm] = useState<number>(() => getRulerPxPerMm());
  const [showCalibrate, setShowCalibrate] = useState(false);
  const [cardWidthPx, setCardWidthPx] = useState<number>(() =>
    Math.round(getRulerPxPerMm() * CREDIT_CARD_WIDTH_MM)
  );
  const [markerMm, setMarkerMm] = useState<number>(unit === 'cm' ? 50 : 25.4 * 2);
  const [savedNotice, setSavedNotice] = useState(false);
  const rulerRef = useRef<HTMLDivElement>(null);

  const pxPerInch = pixelsPerInchFromPxPerMm(pxPerMm);
  const maxCm = 30;
  const maxInches = 12;
  const totalWidthPx = unit === 'cm' ? maxCm * 10 * pxPerMm : maxInches * pxPerInch;

  const handleRulerPointer = (clientX: number) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const offsetPx = Math.max(0, Math.min(totalWidthPx, clientX - rect.left));
    setMarkerMm(offsetPx / pxPerMm);
  };

  const applyCalibration = () => {
    const nextPxPerMm = pixelsPerMmFromCardPx(cardWidthPx);
    setPxPerMm(nextPxPerMm);
    setRulerPxPerMm(nextPxPerMm);
    setSavedNotice(true);
    setShowCalibrate(false);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const resetCalibration = () => {
    const def = 96 / 25.4;
    setCardWidthPx(Math.round(def * CREDIT_CARD_WIDTH_MM));
    setPxPerMm(def);
    setRulerPxPerMm(def);
  };

  const readingText =
    unit === 'cm'
      ? `${(markerMm / 10).toFixed(2)} cm (${markerMm.toFixed(1)} mm)`
      : `${(markerMm / 25.4).toFixed(2)} in (${(markerMm / 10).toFixed(2)} cm)`;

  // Generate tick marks
  const cmTicks = unit === 'cm' ? Array.from({ length: maxCm * 10 + 1 }, (_, i) => i) : [];
  const inchTicks = unit === 'in' ? Array.from({ length: maxInches * 16 + 1 }, (_, i) => i) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Marker measurement</p>
          <p className="text-2xl font-bold tabular-nums text-blue-800 dark:text-blue-300" aria-live="polite">
            {readingText}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowCalibrate((prev) => !prev)}
            aria-expanded={showCalibrate}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 transition-opacity min-h-[40px]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showCalibrate ? 'Hide calibration' : 'Calibrate with a card'}</span>
          </button>
          {savedNotice && (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Calibration saved on this device
            </span>
          )}
        </div>
      </div>

      {/* Mandatory Screen Calibration Panel */}
      {showCalibrate && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/60 dark:bg-blue-950/30 p-4 space-y-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Match this box to a real bank or ID card
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Hold a debit, credit, or ID card horizontally against the screen (85.6 mm / 3.37 in wide). Adjust the slider until edges align (keep browser zoom at 100%).
            </p>
          </div>

          <div className="overflow-x-auto pb-1">
            <div
              data-testid="calibration-card-box"
              style={{
                width: `${cardWidthPx}px`,
                height: `${Math.round(cardWidthPx * (53.98 / 85.6) * 0.72)}px`,
              }}
              className="rounded-xl border-2 border-blue-700 dark:border-blue-400 bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-2.5 text-center select-none shadow-xs"
            >
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                Standard Bank / ID Card Width
              </p>
              <p className="mt-0.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                85.6 mm / 3.37 in ({cardWidthPx} px)
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="ruler-cal-slider" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Card width adjustment ({(cardWidthPx / CREDIT_CARD_WIDTH_MM * 25.4).toFixed(1)} pixels per inch)
            </label>
            <input
              id="ruler-cal-slider"
              type="range"
              min={220}
              max={600}
              value={cardWidthPx}
              onChange={(e) => setCardWidthPx(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={applyCalibration}
              className="rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-4 py-2 text-xs font-semibold text-white min-h-[40px]"
            >
              Save calibration
            </button>
            <button
              type="button"
              onClick={resetCalibration}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 min-h-[40px]"
            >
              Reset default (96 PPI)
            </button>
          </div>
        </div>
      )}

      {/* Interactive Ruler Strip */}
      <div className="space-y-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tap or click anywhere along the ruler to move the blue measuring line. Scroll right on narrow screens.
        </p>
        <div className="overflow-x-auto scrollbar-thin rounded-xl border border-slate-300 dark:border-slate-700 bg-amber-50/40 dark:bg-slate-950 p-4">
          <div
            ref={rulerRef}
            data-testid="online-ruler-surface"
            onClick={(e) => handleRulerPointer(e.clientX)}
            style={{ width: `${Math.ceil(totalWidthPx)}px` }}
            className="relative h-28 select-none cursor-crosshair border-t-2 border-slate-800 dark:border-slate-200"
          >
            {unit === 'cm'
              ? cmTicks.map((mm) => {
                  const isCm = mm % 10 === 0;
                  const isHalf = mm % 5 === 0 && !isCm;
                  const h = isCm ? 36 : isHalf ? 24 : 13;
                  return (
                    <div
                      key={mm}
                      style={{ left: `${mm * pxPerMm}px`, height: `${h}px` }}
                      className="absolute top-0 w-px bg-slate-800 dark:bg-slate-200"
                    >
                      {isCm && (
                        <span className="absolute top-10 -translate-x-1/2 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {mm / 10}
                        </span>
                      )}
                    </div>
                  );
                })
              : inchTicks.map((sixteenth) => {
                  const isInch = sixteenth % 16 === 0;
                  const isHalf = sixteenth % 8 === 0 && !isInch;
                  const isQuarter = sixteenth % 4 === 0 && !isInch && !isHalf;
                  const isEighth = sixteenth % 2 === 0 && !isInch && !isHalf && !isQuarter;
                  const h = isInch ? 40 : isHalf ? 28 : isQuarter ? 20 : isEighth ? 14 : 9;
                  return (
                    <div
                      key={sixteenth}
                      style={{ left: `${(sixteenth / 16) * pxPerInch}px`, height: `${h}px` }}
                      className="absolute top-0 w-px bg-slate-800 dark:bg-slate-200"
                    >
                      {isInch && (
                        <span className="absolute top-11 -translate-x-1/2 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {sixteenth / 16}
                        </span>
                      )}
                    </div>
                  );
                })}

            {/* Movable marker line */}
            <div
              style={{ left: `${Math.min(totalWidthPx, markerMm * pxPerMm)}px` }}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-blue-600 dark:bg-blue-400"
            >
              <span className="absolute bottom-1 left-2 whitespace-nowrap rounded bg-blue-700 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-white">
                {unit === 'cm' ? `${(markerMm / 10).toFixed(2)} cm` : `${(markerMm / 25.4).toFixed(2)} in`}
              </span>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Current scale: <span className="font-mono tabular-nums">{pxPerInch.toFixed(1)} PPI</span> ({pxPerMm.toFixed(2)} px/mm).
        </p>
      </div>
    </div>
  );
}
