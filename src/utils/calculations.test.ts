import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAge,
  calculateDiscount,
  calculateEmi,
  calculateGst,
  calculatePercentChange,
  calculatePercentOf,
  calculateWhatPercent,
} from './calculations';

test('percentage calculations are accurate and guard division by zero', () => {
  assert.equal(calculatePercentOf(15, 200).value, 30);
  assert.equal(calculatePercentOf(12.5, 80).value, 10);
  assert.equal(calculateWhatPercent(45, 60).percent, 75);
  assert.throws(() => calculateWhatPercent(10, 0), /zero/i);

  const inc = calculatePercentChange(80, 100);
  assert.equal(inc.changePercent, 25);
  assert.equal(inc.direction, 'increase');

  const dec = calculatePercentChange(100, 75);
  assert.equal(dec.changePercent, -25);
  assert.equal(dec.direction, 'decrease');
  assert.throws(() => calculatePercentChange(0, 50), /zero/i);
});

test('age calculator handles exact dates, leap years, and invalid order', () => {
  const exact = calculateAge('1995-05-15', '2026-05-15');
  assert.equal(exact.years, 31);
  assert.equal(exact.months, 0);
  assert.equal(exact.days, 0);
  assert.equal(exact.nextBirthdayDays, 365);

  const leap = calculateAge('2000-02-29', '2026-02-27');
  assert.equal(leap.years, 25);
  assert.equal(leap.nextBirthdayDays, 1);

  assert.throws(() => calculateAge('2030-01-01', '2026-01-01'), /after/i);
});

test('GST exclusive and inclusive calculations match exactly', () => {
  const excl = calculateGst(1000, 18, 'exclusive');
  assert.equal(excl.baseAmount, 1000);
  assert.equal(excl.gstAmount, 180);
  assert.equal(excl.totalAmount, 1180);
  assert.equal(excl.halfGstAmount, 90);

  const incl = calculateGst(1180, 18, 'inclusive');
  assert.equal(incl.baseAmount, 1000);
  assert.equal(incl.gstAmount, 180);
  assert.equal(incl.totalAmount, 1180);

  assert.throws(() => calculateGst(-5, 18, 'exclusive'));
  assert.throws(() => calculateGst(100, 120, 'exclusive'));
});

test('EMI calculator matches financial formula and zeros out balance', () => {
  const std = calculateEmi(100000, 10, 60);
  assert.equal(std.monthlyEmi, 2124.7);
  assert.equal(std.yearlySchedule.length, 5);
  assert.equal(std.yearlySchedule[4].endingBalance, 0);

  const zero = calculateEmi(12000, 0, 12);
  assert.equal(zero.monthlyEmi, 1000);
  assert.equal(zero.totalInterest, 0);
  assert.throws(() => calculateEmi(0, 8, 12));
});

test('discount calculator supports sequential coupon and tax', () => {
  const simple = calculateDiscount(120, 25);
  assert.equal(simple.finalPrice, 90);
  assert.equal(simple.totalSavings, 30);

  const stacked = calculateDiscount(100, 20, 10, 10);
  assert.equal(stacked.priceBeforeTax, 72);
  assert.equal(stacked.effectiveDiscountPercent, 28);
  assert.equal(stacked.taxAmount, 7.2);
  assert.equal(stacked.finalPrice, 79.2);
});
