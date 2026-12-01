import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMaximumMortgage, MAXIMUM_MORTGAGE_ASSUMPTIONS, ENERGY_LABEL_METADATA } from '../mortgage-maximum.mjs';

const standard = { annualIncome: 40000, partnerIncome: 0, energyLabel: 'unknown' };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.00001, `${actual} differs from ${expected}`);

test('fixed income illustration agrees with an independent 2026 annuity benchmark', () => {
  const result = calculateMaximumMortgage(standard);
  const r = 0.04 / 12;
  const base = (40000 * 0.226 / 12) * (1 - (1 + r) ** -360) / r;
  close(result.basePrincipal, base);
  assert.equal(result.principal, Math.floor(base));
  assert.equal(result.principal, 157794);
  close(result.mortgage.firstPayment, result.principal * r / (1 - (1 + r) ** -360));
  assert.equal(result.mortgage.principal, result.principal);
  assert.equal(result.mortgage.months, 360);
});

test('each 2026 purchase-label allowance is added once and reflected in the monthly payment', () => {
  const base = calculateMaximumMortgage(standard);
  const allowances = { unknown: 0, G: 0, F: 0, E: 0, D: 5000, C: 5000, B: 10000, A: 10000, 'A+': 20000, 'A++': 20000, 'A+++': 25000, 'A++++': 30000 };
  for (const [energyLabel, allowance] of Object.entries(allowances)) {
    const result = calculateMaximumMortgage({ ...standard, energyLabel });
    assert.equal(result.energyAllowance, allowance);
    assert.equal(result.principal, base.principal + allowance);
    assert.equal(result.basePrincipal, base.basePrincipal);
    close(result.mortgage.firstPayment, result.principal * (0.04 / 12) / (1 - (1 + 0.04 / 12) ** -360));
  }
  assert.equal(ENERGY_LABEL_METADATA.normYear, 2026);
  assert.equal(ENERGY_LABEL_METADATA.validThrough, '2026-12-31');
});

test('changes to settings from other modes cannot affect the fixed income model', () => {
  const expected = calculateMaximumMortgage(standard);
  const supplied = { ...standard, annualRate: 0, fixedRateYears: 1, years: 40, repayment: 'linear', monthlyObligations: 50000, principal: 900000 };
  assert.deepEqual(calculateMaximumMortgage(supplied), expected);
  assert.equal(MAXIMUM_MORTGAGE_ASSUMPTIONS.annualRate, 4);
  assert.equal(MAXIMUM_MORTGAGE_ASSUMPTIONS.fixedRateYears, 10);
  assert.ok(Object.isFrozen(MAXIMUM_MORTGAGE_ASSUMPTIONS));
});

test('partner income counts fully, is symmetric, and defaults to zero without single-person extras', () => {
  const one = calculateMaximumMortgage({ annualIncome: 45000, partnerIncome: 35000, energyLabel: 'A' });
  const two = calculateMaximumMortgage({ annualIncome: 35000, partnerIncome: 45000, energyLabel: 'A' });
  assert.deepEqual(one, two);
  assert.equal(one.combinedIncome, 80000);
  assert.equal(calculateMaximumMortgage({ annualIncome: 40000 }).principal, 157794);
  assert.deepEqual(calculateMaximumMortgage({ ...standard, annualIncome: 0, partnerIncome: 40000 }), calculateMaximumMortgage(standard));
});

test('labels do not produce a loan without income; small amounts and the combined income limit are handled', () => {
  assert.throws(() => calculateMaximumMortgage({ annualIncome: 0, energyLabel: 'A++++' }), /groter dan/);
  const small = calculateMaximumMortgage({ annualIncome: 0.01 });
  assert.equal(small.principal, 0);
  assert.equal(small.mortgage.firstPayment, 0);
  assert.deepEqual(small.mortgage.yearlyBalances, []);
  assert.ok(calculateMaximumMortgage({ annualIncome: 250000, partnerIncome: 250000, energyLabel: 'A++++' }).principal < 5000000);
  assert.throws(() => calculateMaximumMortgage({ annualIncome: 250000, partnerIncome: 250000.01 }), /500\.000/);
});

test('invalid inputs and unsupported labels cannot produce a displayed result', () => {
  for (const input of [undefined, null, [], '40000']) assert.throws(() => calculateMaximumMortgage(input), RangeError);
  for (const [change, field] of [
    [{ annualIncome: NaN }, 'annualIncome'], [{ annualIncome: -1 }, 'annualIncome'],
    [{ partnerIncome: NaN }, 'partnerIncome'], [{ partnerIncome: -1 }, 'partnerIncome'],
    ...['', 'a', 'A++++ guarantee', '__proto__', null, 0].map(energyLabel => [{ energyLabel }, 'energyLabel']),
  ]) {
    assert.throws(() => calculateMaximumMortgage({ ...standard, ...change }), error => error instanceof RangeError && error.field === field);
  }
});
