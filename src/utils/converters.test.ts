import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cmToFeetAndInches,
  convertLength,
  feetAndInchesToCm,
  formatBytes,
  gajToLandBreakdown,
  pixelsPerInchFromPxPerMm,
  pixelsPerMmFromCardPx,
  sqFeetToLandBreakdown,
} from './converters';

test('length converter matches exact international standards', () => {
  assert.equal(convertLength(1, 'm', 'cm'), 100);
  assert.equal(convertLength(1, 'in', 'mm'), 25.4);
  assert.equal(convertLength(1, 'ft', 'cm'), 30.48);
  assert.equal(convertLength(10, 'km', 'mi'), 6.213712);
});

test('height and feet-to-cm converters handle decimals and rollovers', () => {
  assert.equal(feetAndInchesToCm(5, 0), 152.4);
  assert.equal(feetAndInchesToCm(5, 6), 167.64);

  const h = cmToFeetAndInches(177.8);
  assert.equal(h.feet, 5);
  assert.equal(h.inches, 10);
  assert.equal(h.meters, 1.778);

  // Near-rollover 182.88 cm = exact 6 ft 0 in
  const sixFt = cmToFeetAndInches(182.88);
  assert.equal(sixFt.feet, 6);
  assert.equal(sixFt.inches, 0);
});

test('Gaj and square feet regional converters are exact and reciprocal', () => {
  const toSqFt = gajToLandBreakdown(100, 'standard');
  assert.equal(toSqFt.sqFeet, 900);
  assert.equal(toSqFt.sqYards, 100);

  const toGaj = sqFeetToLandBreakdown(900, 'standard');
  assert.equal(toGaj.gaj, 100);
  assert.ok(toGaj.sqMeters > 83.6 && toGaj.sqMeters < 83.62);

  assert.throws(() => gajToLandBreakdown(-10));
});

test('ruler calibration and byte formatting helpers work properly', () => {
  const pxPerMm = pixelsPerMmFromCardPx(342.4);
  assert.equal(Number(pxPerMm.toFixed(1)), 4.0);
  assert.equal(Math.round(pixelsPerInchFromPxPerMm(pxPerMm)), 102);

  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MB');
});
