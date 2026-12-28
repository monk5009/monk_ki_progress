/**
 * Pure decoupled calculations for high-traffic utility tools.
 */

export type WeightUnit = 'kg' | 'g' | 'mg' | 'lb' | 'oz' | 'st' | 't';

const WEIGHT_TO_KG: Record<WeightUnit, number> = {
  kg: 1,
  g: 0.001,
  mg: 0.000001,
  lb: 0.45359237,
  oz: 0.028349523125,
  st: 6.35029318,
  t: 1000,
};

export function convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
  if (!Number.isFinite(value)) return 0;
  const kg = value * WEIGHT_TO_KG[from];
  return kg / WEIGHT_TO_KG[to];
}

export type TempUnit = 'C' | 'F' | 'K';

export function convertTemperature(value: number, from: TempUnit, to: TempUnit): number {
  if (!Number.isFinite(value)) return 0;
  if (from === to) return value;
  const celsius =
    from === 'C' ? value : from === 'F' ? ((value - 32) * 5) / 9 : value - 273.15;
  if (to === 'C') return celsius;
  if (to === 'F') return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
}

export interface BmiResult {
  bmi: number;
  category: 'Underweight' | 'Normal range' | 'Overweight' | 'Obesity';
  healthyMinKg: number;
  healthyMaxKg: number;
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult | null {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg <= 0 || heightCm <= 0) {
    return null;
  }
  const hM = heightCm / 100;
  const bmi = weightKg / (hM * hM);
  const category: BmiResult['category'] =
    bmi < 18.5
      ? 'Underweight'
      : bmi < 25
      ? 'Normal range'
      : bmi < 30
      ? 'Overweight'
      : 'Obesity';
  return {
    bmi,
    category,
    healthyMinKg: 18.5 * hM * hM,
    healthyMaxKg: 24.9 * hM * hM,
  };
}

export interface CompoundInterestResult {
  futureValue: number;
  totalPrincipal: number;
  totalInterest: number;
  yearlyRows: Array<{ year: number; balance: number; invested: number; interest: number }>;
}

export function calculateCompoundInterest(params: {
  initialPrincipal: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  compoundsPerYear?: number;
}): CompoundInterestResult {
  const initial = Math.max(0, Number.isFinite(params.initialPrincipal) ? params.initialPrincipal : 0);
  const monthly = Math.max(0, Number.isFinite(params.monthlyContribution) ? params.monthlyContribution : 0);
  const rate = Math.max(0, Number.isFinite(params.annualRatePct) ? params.annualRatePct : 0) / 100;
  const years = Math.max(1, Math.min(60, Math.round(params.years || 1)));
  const n = Math.max(1, params.compoundsPerYear ?? 12);

  // Simulate month-by-month so monthly deposits & compounding stay exact
  const monthlyRate = Math.pow(1 + rate / n, n / 12) - 1;
  let balance = initial;
  let invested = initial;
  const yearlyRows: CompoundInterestResult['yearlyRows'] = [];

  for (let y = 1; y <= years; y += 1) {
    for (let m = 0; m < 12; m += 1) {
      balance = balance * (1 + monthlyRate) + monthly;
      invested += monthly;
    }
    yearlyRows.push({
      year: y,
      balance,
      invested,
      interest: balance - invested,
    });
  }

  return {
    futureValue: balance,
    totalPrincipal: invested,
    totalInterest: balance - invested,
    yearlyRows,
  };
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RgbColor | null {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHsl({ r, g, b }: RgbColor): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

function relativeLuminance({ r, g, b }: RgbColor): number {
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 1;
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export function base64ToUtf8(b64: string): string {
  const binary = atob(b64.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSharePayload(raw: string): string {
  return encodeURIComponent(raw.slice(0, 1800));
}

export function decodeSharePayload(encoded: string | null): string | null {
  if (!encoded) return null;
  try {
    return decodeURIComponent(encoded);
  } catch {
    return null;
  }
}
