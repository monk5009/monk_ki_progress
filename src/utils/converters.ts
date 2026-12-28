import { roundTo } from './calculations';

export type LengthUnit = 'mm' | 'cm' | 'm' | 'km' | 'in' | 'ft' | 'yd' | 'mi';

export const LENGTH_UNIT_LABELS: Record<LengthUnit, { label: string; plural: string; toMeters: number }> = {
  mm: { label: 'Millimeter (mm)', plural: 'mm', toMeters: 0.001 },
  cm: { label: 'Centimeter (cm)', plural: 'cm', toMeters: 0.01 },
  m: { label: 'Meter (m)', plural: 'm', toMeters: 1 },
  km: { label: 'Kilometer (km)', plural: 'km', toMeters: 1000 },
  in: { label: 'Inch (in)', plural: 'in', toMeters: 0.0254 },
  ft: { label: 'Foot (ft)', plural: 'ft', toMeters: 0.3048 },
  yd: { label: 'Yard (yd)', plural: 'yd', toMeters: 0.9144 },
  mi: { label: 'Mile (mi)', plural: 'mi', toMeters: 1609.344 },
};

export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  if (!Number.isFinite(value)) {
    throw new Error('Please enter a valid number.');
  }
  const meters = value * LENGTH_UNIT_LABELS[from].toMeters;
  return roundTo(meters / LENGTH_UNIT_LABELS[to].toMeters, 6);
}

export function convertAllLengths(value: number, from: LengthUnit): Record<LengthUnit, number> {
  if (!Number.isFinite(value)) {
    throw new Error('Please enter a valid number.');
  }
  const meters = value * LENGTH_UNIT_LABELS[from].toMeters;
  const result = {} as Record<LengthUnit, number>;
  (Object.keys(LENGTH_UNIT_LABELS) as LengthUnit[]).forEach((unit) => {
    result[unit] = roundTo(meters / LENGTH_UNIT_LABELS[unit].toMeters, 6);
  });
  return result;
}

export function feetAndInchesToCm(feet: number, inches = 0): number {
  if (!Number.isFinite(feet) || !Number.isFinite(inches)) {
    throw new Error('Please enter valid numbers for feet and inches.');
  }
  const totalInches = feet * 12 + inches;
  return roundTo(totalInches * 2.54, 4);
}

export function cmToFeetAndInches(cm: number): { feet: number; inches: number; totalInches: number; meters: number } {
  if (!Number.isFinite(cm) || cm < 0) {
    throw new Error('Please enter a non-negative height in centimeters.');
  }
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = roundTo(totalInches - feet * 12, 2);
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return {
    feet,
    inches,
    totalInches: roundTo(totalInches, 2),
    meters: roundTo(cm / 100, 4),
  };
}

export interface GajStandard {
  id: string;
  label: string;
  region: string;
  sqFtPerGaj: number;
  note: string;
}

// Standard Gaj / Square Yard equals exactly 9 square feet (3 ft × 3 ft).
// Local deeds in some states or regions may round differently; we allow choosing explicit standard.
export const GAJ_STANDARDS: GajStandard[] = [
  {
    id: 'standard',
    label: 'Standard Gaj (9 sq ft)',
    region: 'India / Pakistan / Nepal (Standard)',
    sqFtPerGaj: 9,
    note: '1 Gaj (Square Yard) = 3 ft × 3 ft = 9 sq ft = 0.836127 sq m.',
  },
  {
    id: 'metric_rounded',
    label: 'Approximate Metric (8.999 sq ft)',
    region: 'Legacy rounded metric records (0.836 sq m)',
    sqFtPerGaj: 8.998629,
    note: 'Based on documents that round 1 Gaj to 0.836 sq m.',
  },
];

export interface LandAreaBreakdown {
  gaj: number;
  sqFeet: number;
  sqMeters: number;
  sqYards: number;
  acres: number;
  hectares: number;
  marlaStandard: number; // 272.25 sq ft (standard revenue marla)
  standard: GajStandard;
}

export function gajToLandBreakdown(gaj: number, standardId = 'standard'): LandAreaBreakdown {
  if (!Number.isFinite(gaj) || gaj < 0) {
    throw new Error('Please enter a non-negative value in Gaj.');
  }
  const standard = GAJ_STANDARDS.find((s) => s.id === standardId) ?? GAJ_STANDARDS[0];
  const sqFeet = gaj * standard.sqFtPerGaj;
  const sqMeters = sqFeet * 0.09290304;
  return {
    gaj: roundTo(gaj, 4),
    sqFeet: roundTo(sqFeet, 4),
    sqMeters: roundTo(sqMeters, 4),
    sqYards: roundTo(sqFeet / 9, 4),
    acres: roundTo(sqFeet / 43560, 6),
    hectares: roundTo(sqMeters / 10000, 6),
    marlaStandard: roundTo(sqFeet / 272.25, 4),
    standard,
  };
}

export function sqFeetToLandBreakdown(sqFeet: number, standardId = 'standard'): LandAreaBreakdown {
  if (!Number.isFinite(sqFeet) || sqFeet < 0) {
    throw new Error('Please enter a non-negative value in square feet.');
  }
  const standard = GAJ_STANDARDS.find((s) => s.id === standardId) ?? GAJ_STANDARDS[0];
  const gaj = sqFeet / standard.sqFtPerGaj;
  const sqMeters = sqFeet * 0.09290304;
  return {
    gaj: roundTo(gaj, 4),
    sqFeet: roundTo(sqFeet, 4),
    sqMeters: roundTo(sqMeters, 4),
    sqYards: roundTo(sqFeet / 9, 4),
    acres: roundTo(sqFeet / 43560, 6),
    hectares: roundTo(sqMeters / 10000, 6),
    marlaStandard: roundTo(sqFeet / 272.25, 4),
    standard,
  };
}

// Physical ruler calibration helpers (ISO/IEC 7810 ID-1 credit/bank card standard)
export const CREDIT_CARD_WIDTH_MM = 85.6;
export const CREDIT_CARD_WIDTH_IN = 85.6 / 25.4;

export function pixelsPerMmFromCardPx(cardWidthPx: number): number {
  const safe = Math.max(120, Math.min(1200, cardWidthPx));
  return safe / CREDIT_CARD_WIDTH_MM;
}

export function pixelsPerInchFromPxPerMm(pxPerMm: number): number {
  return pxPerMm * 25.4;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
