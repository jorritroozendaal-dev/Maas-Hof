export const BOX3_RULES = Object.freeze({
  year: 2026,
  referenceDate: '2026-01-01',
  verifiedOn: '2026-12-16',
  exemptionPerPerson: 59357,
  debtThresholdPerPerson: 3800,
  savingsRate: 0.0128,
  investmentRate: 0.06,
  debtRate: 0.027,
  taxRate: 0.36,
  provisionalSavingsAndDebtRates: true,
  source: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/box-3/content/berekening-box-3-inkomen-2026',
  exemptionSource: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/box-3/content/heffingsvrij-vermogen',
});

const MAX_AMOUNT = 1_000_000_000;
export function parseBox3Amount(value, label = 'Dit bedrag') {
  if (typeof value !== 'string') throw new TypeError('Vul het bedrag als tekst in.');
  let amount = value.trim().replace(/^€\s*/, '');
  if (!amount) return 0;
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(amount)) {
    amount = amount.replaceAll('.', '').replace(',', '.');
  } else if (/^\d+(?:[,.]\d{1,2})?$/.test(amount)) {
    amount = amount.replace(',', '.');
  } else {
    throw new RangeError(`${label}: gebruik een bedrag van 0 of hoger met maximaal twee decimalen, bijvoorbeeld 25.000,50.`);
  }
  const [whole, fraction = ''] = amount.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents > MAX_AMOUNT * 100) {
    throw new RangeError(`${label}: vul maximaal € 1.000.000.000 in.`);
  }
  return cents / 100;
}

export function calculateBox3(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Vul je vermogensgegevens in.');
  const {savings, investments, debts = 0, hasFiscalPartner = false} = input;
  for (const [field, value] of Object.entries({savings, investments, debts})) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > MAX_AMOUNT || Math.abs(value * 100 - Math.round(value * 100)) > 0.0001) {
      const error = new RangeError('Gebruik geldige bedragen van 0 of hoger met maximaal twee decimalen.');
      error.field = field;
      throw error;
    }
  }
  if (typeof hasFiscalPartner !== 'boolean') throw new TypeError('Geef aan of je een fiscale partner meeneemt.');
  const people = hasFiscalPartner ? 2 : 1;
  const exemption = BOX3_RULES.exemptionPerPerson * people;
  const debtThreshold = BOX3_RULES.debtThresholdPerPerson * people;
  const deductibleDebts = Math.max(0, debts - debtThreshold);
  const totalAssets = savings + investments;
  const netAssets = Math.max(0, totalAssets - deductibleDebts);
  const taxableBase = Math.max(0, netAssets - exemption);
  const taxableShare = netAssets > 0 ? taxableBase / netAssets : 0;
  const savingsReturn = savings * BOX3_RULES.savingsRate;
  const investmentReturn = investments * BOX3_RULES.investmentRate;
  const debtReturn = deductibleDebts * BOX3_RULES.debtRate;
  const netReturn = Math.max(0, savingsReturn + investmentReturn - debtReturn);
  const taxableReturn = netReturn * taxableShare;
  // Keep intermediate values unrounded. This is a household indication, not an assessment per partner.
  const annualTax = Math.round(taxableReturn * BOX3_RULES.taxRate * 100) / 100;
  return {year: BOX3_RULES.year, hasFiscalPartner, totalAssets, deductibleDebts, debtThreshold, netAssets, exemption, taxableBase, taxableShare, savingsReturn, investmentReturn, debtReturn, netReturn, taxableReturn, annualTax};
}
