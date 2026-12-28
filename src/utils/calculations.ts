export interface PercentageOfResult {
  value: number;
  formula: string;
}

export interface WhatPercentResult {
  percent: number;
  formula: string;
}

export interface PercentChangeResult {
  changePercent: number;
  difference: number;
  direction: 'increase' | 'decrease' | 'none';
  formula: string;
}

export function calculatePercentOf(percent: number, total: number): PercentageOfResult {
  if (!Number.isFinite(percent) || !Number.isFinite(total)) {
    throw new Error('Please enter valid numbers for both fields.');
  }
  const value = (percent / 100) * total;
  return {
    value: roundTo(value, 6),
    formula: `${percent}% × ${total} = ${roundTo(value, 4)}`,
  };
}

export function calculateWhatPercent(part: number, total: number): WhatPercentResult {
  if (!Number.isFinite(part) || !Number.isFinite(total)) {
    throw new Error('Please enter valid numbers for both fields.');
  }
  if (total === 0) {
    throw new Error('The total value cannot be zero.');
  }
  const percent = (part / total) * 100;
  return {
    percent: roundTo(percent, 6),
    formula: `(${part} ÷ ${total}) × 100 = ${roundTo(percent, 2)}%`,
  };
}

export function calculatePercentChange(fromValue: number, toValue: number): PercentChangeResult {
  if (!Number.isFinite(fromValue) || !Number.isFinite(toValue)) {
    throw new Error('Please enter valid numbers for both values.');
  }
  if (fromValue === 0) {
    throw new Error('The starting value cannot be zero when calculating percentage change.');
  }
  const difference = toValue - fromValue;
  const changePercent = (difference / Math.abs(fromValue)) * 100;
  const direction = difference > 0 ? 'increase' : difference < 0 ? 'decrease' : 'none';
  return {
    changePercent: roundTo(changePercent, 6),
    difference: roundTo(difference, 6),
    direction,
    formula: `(${toValue} − ${fromValue}) ÷ |${fromValue}| × 100 = ${roundTo(changePercent, 2)}%`,
  };
}

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
  totalHours: number;
  dayOfWeekBorn: string;
  nextBirthdayDays: number;
  nextBirthdayWeekday: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function parseLocalDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return d;
}

export function calculateAge(birthDateIso: string, targetDateIso: string): AgeResult {
  const birth = parseLocalDate(birthDateIso);
  const target = parseLocalDate(targetDateIso);
  if (!birth) {
    throw new Error('Please enter a valid date of birth.');
  }
  if (!target) {
    throw new Error('Please enter a valid target date.');
  }
  if (birth.getTime() > target.getTime()) {
    throw new Error('Date of birth cannot be after the selected date.');
  }

  let years = target.getFullYear() - birth.getFullYear();
  let months = target.getMonth() - birth.getMonth();
  let days = target.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(target.getFullYear(), target.getMonth(), 0);
    days += prevMonthEnd.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const msPerDay = 86_400_000;
  const utcBirth = Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate());
  const utcTarget = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const totalDays = Math.floor((utcTarget - utcBirth) / msPerDay);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;

  // Next birthday relative to target date
  let nextBdayYear = target.getFullYear();
  let nextBday = createBirthdayDate(nextBdayYear, birth.getMonth(), birth.getDate());
  if (nextBday.getTime() <= target.getTime()) {
    nextBdayYear += 1;
    nextBday = createBirthdayDate(nextBdayYear, birth.getMonth(), birth.getDate());
  }
  const utcNext = Date.UTC(nextBday.getFullYear(), nextBday.getMonth(), nextBday.getDate());
  const nextBirthdayDays = Math.floor((utcNext - utcTarget) / msPerDay);

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    totalMonths,
    totalHours,
    dayOfWeekBorn: WEEKDAYS[birth.getDay()],
    nextBirthdayDays,
    nextBirthdayWeekday: WEEKDAYS[nextBday.getDay()],
  };
}

function createBirthdayDate(year: number, monthZeroBased: number, day: number): Date {
  // Handle Feb 29 birthdays on non-leap years by observing on Feb 28
  if (monthZeroBased === 1 && day === 29) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return new Date(year, 1, isLeap ? 29 : 28);
  }
  return new Date(year, monthZeroBased, day);
}

export interface GstResult {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  halfGstAmount: number;
  rate: number;
  mode: 'exclusive' | 'inclusive';
}

export function calculateGst(
  amount: number,
  rate: number,
  mode: 'exclusive' | 'inclusive'
): GstResult {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Please enter an amount of 0 or greater.');
  }
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error('Tax rate must be between 0% and 100%.');
  }

  if (mode === 'exclusive') {
    const gstAmount = (amount * rate) / 100;
    const totalAmount = amount + gstAmount;
    return {
      baseAmount: roundTo(amount, 2),
      gstAmount: roundTo(gstAmount, 2),
      totalAmount: roundTo(totalAmount, 2),
      halfGstAmount: roundTo(gstAmount / 2, 2),
      rate,
      mode,
    };
  }

  const baseAmount = amount / (1 + rate / 100);
  const gstAmount = amount - baseAmount;
  return {
    baseAmount: roundTo(baseAmount, 2),
    gstAmount: roundTo(gstAmount, 2),
    totalAmount: roundTo(amount, 2),
    halfGstAmount: roundTo(gstAmount / 2, 2),
    rate,
    mode,
  };
}

export interface AmortizationYear {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  principal: number;
  interestSharePercent: number;
  principalSharePercent: number;
  months: number;
  yearlySchedule: AmortizationYear[];
}

export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error('Loan amount must be greater than zero.');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100) {
    throw new Error('Annual interest rate must be between 0% and 100%.');
  }
  if (!Number.isFinite(tenureMonths) || tenureMonths < 1 || tenureMonths > 600) {
    throw new Error('Loan tenure must be between 1 and 600 months.');
  }

  const n = Math.round(tenureMonths);
  const r = annualRatePercent / 12 / 100;

  let monthlyEmi: number;
  if (r === 0) {
    monthlyEmi = principal / n;
  } else {
    const factor = Math.pow(1 + r, n);
    monthlyEmi = (principal * r * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * n;
  const totalInterest = totalPayment - principal;

  // Build yearly amortization summary
  const yearlySchedule: AmortizationYear[] = [];
  let balance = principal;
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= n; m++) {
    const interestForMonth = balance * r;
    let principalForMonth = monthlyEmi - interestForMonth;
    if (principalForMonth > balance) principalForMonth = balance;
    balance = Math.max(0, balance - principalForMonth);
    yearPrincipal += principalForMonth;
    yearInterest += interestForMonth;

    if (m % 12 === 0 || m === n) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        principalPaid: roundTo(yearPrincipal, 2),
        interestPaid: roundTo(yearInterest, 2),
        endingBalance: roundTo(balance, 2),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  return {
    monthlyEmi: roundTo(monthlyEmi, 2),
    totalPayment: roundTo(totalPayment, 2),
    totalInterest: roundTo(totalInterest, 2),
    principal: roundTo(principal, 2),
    principalSharePercent: roundTo((principal / totalPayment) * 100, 1),
    interestSharePercent: roundTo((totalInterest / totalPayment) * 100, 1),
    months: n,
    yearlySchedule,
  };
}

export interface DiscountResult {
  originalPrice: number;
  firstDiscountAmount: number;
  extraDiscountAmount: number;
  totalSavings: number;
  effectiveDiscountPercent: number;
  priceBeforeTax: number;
  taxAmount: number;
  finalPrice: number;
}

export function calculateDiscount(
  originalPrice: number,
  discountPercent: number,
  extraDiscountPercent = 0,
  taxPercent = 0
): DiscountResult {
  if (!Number.isFinite(originalPrice) || originalPrice < 0) {
    throw new Error('Original price must be 0 or greater.');
  }
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new Error('Discount percentage must be between 0% and 100%.');
  }
  if (!Number.isFinite(extraDiscountPercent) || extraDiscountPercent < 0 || extraDiscountPercent > 100) {
    throw new Error('Extra discount percentage must be between 0% and 100%.');
  }
  if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
    throw new Error('Sales tax percentage must be between 0% and 100%.');
  }

  const firstDiscountAmount = (originalPrice * discountPercent) / 100;
  const afterFirst = originalPrice - firstDiscountAmount;
  const extraDiscountAmount = (afterFirst * extraDiscountPercent) / 100;
  const priceBeforeTax = afterFirst - extraDiscountAmount;
  const totalSavings = firstDiscountAmount + extraDiscountAmount;
  const effectiveDiscountPercent = originalPrice === 0 ? 0 : (totalSavings / originalPrice) * 100;
  const taxAmount = (priceBeforeTax * taxPercent) / 100;
  const finalPrice = priceBeforeTax + taxAmount;

  return {
    originalPrice: roundTo(originalPrice, 2),
    firstDiscountAmount: roundTo(firstDiscountAmount, 2),
    extraDiscountAmount: roundTo(extraDiscountAmount, 2),
    totalSavings: roundTo(totalSavings, 2),
    effectiveDiscountPercent: roundTo(effectiveDiscountPercent, 2),
    priceBeforeTax: roundTo(priceBeforeTax, 2),
    taxAmount: roundTo(taxAmount, 2),
    finalPrice: roundTo(finalPrice, 2),
  };
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatLocaleNumber(
  value: number,
  locale = 'en-US',
  maximumFractionDigits = 2
): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
}

export function formatCurrency(
  value: number,
  currencyCode = 'USD',
  locale = 'en-US'
): string {
  if (!Number.isFinite(value)) return '—';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currencyCode} ${formatLocaleNumber(value, locale, 2)}`;
  }
}
