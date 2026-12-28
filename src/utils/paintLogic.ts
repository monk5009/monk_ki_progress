// Pure, decoupled logic for Paint Calculator.
export interface PaintInput {
  length: number;
  width: number;
  height: number;
  doors: number;
  windows: number;
  coats: number;
  coveragePerUnit: number; // sq ft or sq m per liter/gallon
  pricePerUnit: number;
}

export interface PaintResult {
  grossWallArea: number;
  deductions: number;
  netWallArea: number;
  totalPaintArea: number;
  unitsNeededExact: number;
  unitsToBuy: number;
  estimatedCost: number;
}

export function calculatePaint(input: PaintInput, unitSystem: 'imperial' | 'metric'): PaintResult {
  const l = Math.max(0, Number(input.length) || 0);
  const w = Math.max(0, Number(input.width) || 0);
  const h = Math.max(0, Number(input.height) || 0);
  const doors = Math.max(0, Math.floor(Number(input.doors) || 0));
  const windows = Math.max(0, Math.floor(Number(input.windows) || 0));
  const coats = Math.max(1, Math.min(6, Math.floor(Number(input.coats) || 1)));
  const cov = Math.max(1, Number(input.coveragePerUnit) || 1);
  const price = Math.max(0, Number(input.pricePerUnit) || 0);

  // Standard deductions: door ~21 sq ft (~1.95 sq m), window ~15 sq ft (~1.4 sq m)
  const doorArea = unitSystem === 'imperial' ? 21 : 1.95;
  const windowArea = unitSystem === 'imperial' ? 15 : 1.4;

  const grossWallArea = 2 * (l + w) * h;
  const deductions = doors * doorArea + windows * windowArea;
  const netWallArea = Math.max(0, grossWallArea - deductions);
  const totalPaintArea = netWallArea * coats;
  const unitsNeededExact = totalPaintArea / cov;
  const unitsToBuy = Math.ceil(unitsNeededExact);
  const estimatedCost = unitsToBuy * price;

  return {
    grossWallArea,
    deductions,
    netWallArea,
    totalPaintArea,
    unitsNeededExact,
    unitsToBuy,
    estimatedCost,
  };
}
