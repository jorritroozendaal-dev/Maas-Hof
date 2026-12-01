import { calculateIncomeMortgage, INCOME_NORM_METADATA } from './mortgage-income.mjs';
import { calculateMortgage } from './mortgage-math.mjs';

// A fixed illustration, not a lender's interest quote or a mortgage offer.
export const MAXIMUM_MORTGAGE_ASSUMPTIONS = Object.freeze({
  annualRate: 4,
  fixedRateYears: 10,
  years: 30,
  repayment: 'annuity',
  monthlyObligations: 0,
  normYear: INCOME_NORM_METADATA.normYear,
});

// Purchase allowances, article 4(3), effective 1 January 2026.
// This does not include renovation finance, single-applicant allowances,
// or the additional amount for an energy-performance guarantee.
export const ENERGY_LABEL_ALLOWANCES_2026 = Object.freeze({
  unknown: 0, G: 0, F: 0, E: 0, D: 5000, C: 5000,
  B: 10000, A: 10000, 'A+': 20000, 'A++': 20000,
  'A+++': 25000, 'A++++': 30000,
});
export const ENERGY_LABEL_METADATA = Object.freeze({
  normYear: 2026,
  verifiedOn: '2026-12-01',
  validThrough: '2026-12-31',
  source: 'https://zoek.officielebekendmakingen.nl/stcrt-2025-36471.html',
  explanation: 'https://www.volkshuisvestingnederland.nl/onderwerpen/huren-en-wonen/tijdelijke-regeling-hypothecair-krediet/maximale-hypotheek-op-basis-van-energielabel',
});

export function calculateMaximumMortgage(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new RangeError('Vul je bruto jaarinkomen en eventueel partnerinkomen in.');
  }
  const { annualIncome, partnerIncome = 0, energyLabel = 'unknown' } = input;
  const base = calculateIncomeMortgage({
    annualIncome, partnerIncome, hasPartner: true,
    annualRate: MAXIMUM_MORTGAGE_ASSUMPTIONS.annualRate,
    fixedRateYears: MAXIMUM_MORTGAGE_ASSUMPTIONS.fixedRateYears,
    monthlyObligations: MAXIMUM_MORTGAGE_ASSUMPTIONS.monthlyObligations,
  });
  if (typeof energyLabel !== 'string' || !Object.hasOwn(ENERGY_LABEL_ALLOWANCES_2026, energyLabel)) {
    const error = new RangeError('Kies een geldig energielabel of kies Onbekend.');
    error.field = 'energyLabel';
    throw error;
  }
  const energyAllowance = ENERGY_LABEL_ALLOWANCES_2026[energyLabel];
  const principal = Math.floor(base.principal + energyAllowance);
  // Use the amount shown to the visitor for the corresponding monthly payment.
  const mortgage = principal > 0
    ? calculateMortgage({ mode: 'monthly', principal, ...MAXIMUM_MORTGAGE_ASSUMPTIONS })
    : { principal: 0, firstPayment: 0, lastPayment: 0, firstInterest: 0, firstPrincipal: 0, totalInterest: 0, yearlyBalances: [] };
  return { ...base, principal, basePrincipal: base.principal, energyLabel, energyAllowance, mortgage };
}
