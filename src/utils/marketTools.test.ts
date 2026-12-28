import assert from 'node:assert/strict';
import test from 'node:test';
import {
  base64ToUtf8,
  calculateBmi,
  calculateCompoundInterest,
  convertTemperature,
  convertWeight,
  getContrastRatio,
  hexToRgb,
  rgbToHsl,
  utf8ToBase64,
} from './marketToolsLogic.ts';

test('convertWeight accurately converts metric and imperial mass units', () => {
  assert.ok(Math.abs(convertWeight(1, 'kg', 'lb') - 2.2046226) < 0.0001);
  assert.ok(Math.abs(convertWeight(16, 'oz', 'lb') - 1) < 0.0001);
});

test('convertTemperature handles Celsius, Fahrenheit, and Kelvin', () => {
  assert.equal(convertTemperature(0, 'C', 'F'), 32);
  assert.equal(convertTemperature(100, 'C', 'F'), 212);
  assert.ok(Math.abs(convertTemperature(0, 'C', 'K') - 273.15) < 0.001);
});

test('calculateBmi classifies healthy and invalid inputs correctly', () => {
  assert.equal(calculateBmi(0, 175), null);
  const normal = calculateBmi(70, 175);
  assert.ok(normal);
  assert.equal(normal.category, 'Normal range');
  assert.ok(normal.bmi > 22 && normal.bmi < 23);
});

test('calculateCompoundInterest compounds monthly contributions accurately', () => {
  const res = calculateCompoundInterest({
    initialPrincipal: 10000,
    monthlyContribution: 500,
    annualRatePct: 8,
    years: 10,
  });
  assert.equal(res.yearlyRows.length, 10);
  assert.equal(res.totalPrincipal, 10000 + 500 * 120);
  assert.ok(res.futureValue > res.totalPrincipal);
});

test('color helpers compute RGB, HSL, and WCAG contrast ratio', () => {
  const rgb = hexToRgb('#000000');
  assert.deepEqual(rgb, { r: 0, g: 0, b: 0 });
  assert.deepEqual(rgbToHsl({ r: 255, g: 0, b: 0 }), { h: 0, s: 100, l: 50 });
  assert.ok(getContrastRatio('#000000', '#ffffff') > 20.9);
});

test('UTF-8 Base64 round-trips emoji and unicode strings', () => {
  const sample = 'Kova ✨ नमस्ते';
  assert.equal(base64ToUtf8(utf8ToBase64(sample)), sample);
});
