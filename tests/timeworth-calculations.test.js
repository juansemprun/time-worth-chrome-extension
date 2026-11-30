const test = require('node:test');
const assert = require('node:assert/strict');
const calculations = require('../timeworth-calculations.js');

test('parsePrice parses US, EU, and French space-separated formats', () => {
  assert.equal(calculations.parsePrice('$19.99'), 19.99);
  assert.equal(calculations.parsePrice('$1,299.50'), 1299.5);
  assert.equal(calculations.parsePrice('19,99 €'), 19.99);
  assert.equal(calculations.parsePrice('1.299,50 €'), 1299.5);
  assert.equal(calculations.parsePrice('1 234,56 €'), 1234.56);
});

test('parsePrice distinguishes thousands-only prices from 3-decimal unit prices', () => {
  assert.equal(calculations.parsePrice('$1,299'), 1299);
  assert.equal(calculations.parsePrice('1.299 €'), 1299);
  assert.equal(calculations.parsePrice('1,234,567'), 1234567);
  assert.equal(calculations.parsePrice('$0.025'), 0.025);
  assert.equal(calculations.parsePrice('0,025 €'), 0.025);
});

test('parsePrice handles ranges, trailing unit counts, and repeated separators', () => {
  assert.equal(calculations.parsePrice('$10 - $25'), 10);
  assert.equal(calculations.parsePrice('$10.99 – $24.99'), 10.99);
  assert.equal(calculations.parsePrice('$15 to $30'), 15);
  assert.equal(calculations.parsePrice('$19.99 / 2 pack'), 19.99);
  assert.equal(calculations.parsePrice('1.234.56'), 1234.56);
  assert.equal(calculations.parsePrice('1,234,56'), 1234.56);
});

test('parsePrice accepts positive finite numbers and rejects invalid/zero/negative inputs', () => {
  assert.equal(calculations.parsePrice(49.99), 49.99);
  assert.equal(calculations.parsePrice(''), null);
  assert.equal(calculations.parsePrice('Free'), null);
  assert.equal(calculations.parsePrice('$0.00'), null);
  assert.equal(calculations.parsePrice(-5), null);
  assert.equal(calculations.parsePrice('-5'), null);
  assert.equal(calculations.parsePrice(null), null);
});

test('formatHours formats sub-0.1 values to 2 decimals and larger values to 1 decimal', () => {
  assert.equal(calculations.formatHours(0), '0.00');
  assert.equal(calculations.formatHours(0.05), '0.05');
  assert.equal(calculations.formatHours(0.095), '0.10');
  assert.equal(calculations.formatHours(0.1), '0.1');
  assert.equal(calculations.formatHours(2.36), '2.4');
  assert.equal(calculations.formatHours(-1), '0.00');
  assert.equal(calculations.formatHours(Number.NaN), '0.00');
});

test('calculateHourlyRate computes annual and monthly rates and handles invalid/default settings', () => {
  assert.equal(calculations.calculateHourlyRate({
    salaryType: 'annual',
    salaryAmount: 52000,
    weeklyHours: 40
  }), 25);

  const expectedMonthly = 4000 / (40 * (52 / 12));
  assert.equal(calculations.calculateHourlyRate({
    salaryType: 'monthly',
    salaryAmount: 4000,
    weeklyHours: 40
  }), expectedMonthly);

  assert.equal(calculations.calculateHourlyRate({ salaryAmount: 0, weeklyHours: 40 }), 0);
  assert.equal(calculations.calculateHourlyRate({ salaryAmount: 50000, weeklyHours: 0 }), 0);

  const defaultRate = 50000 / (40 * 52);
  assert.equal(calculations.calculateHourlyRate(null), defaultRate);
  assert.equal(calculations.calculateHourlyRate({ salaryType: 'annual' }), defaultRate);
});

test('validators enforce positive salary and weekly hours bounds (1..168)', () => {
  assert.equal(calculations.isValidSalaryAmount(100), true);
  assert.equal(calculations.isValidSalaryAmount(0), false);
  assert.equal(calculations.isValidSalaryAmount(-1), false);
  assert.equal(calculations.isValidSalaryAmount(Number.NaN), false);
  assert.equal(calculations.isValidSalaryAmount(Number.POSITIVE_INFINITY), false);

  assert.equal(calculations.isValidWeeklyHours(1), true);
  assert.equal(calculations.isValidWeeklyHours(168), true);
  assert.equal(calculations.isValidWeeklyHours(0), false);
  assert.equal(calculations.isValidWeeklyHours(169), false);
  assert.equal(calculations.isValidWeeklyHours(Number.NaN), false);
  assert.equal(calculations.isValidWeeklyHours(Number.POSITIVE_INFINITY), false);
});
