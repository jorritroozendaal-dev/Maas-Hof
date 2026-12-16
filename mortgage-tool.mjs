import {calculateMaximumMortgage, MAXIMUM_MORTGAGE_ASSUMPTIONS} from './mortgage-maximum.mjs';

export function initializeMortgageTool(doc = document) {
  const find = selector => doc.querySelector(selector);
  const form = find('#mortgage-form');
  if (!form) return;
  const money = new Intl.NumberFormat('nl-NL', {style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2});
  const wholeMoney = new Intl.NumberFormat('nl-NL', {style:'currency',currency:'EUR',maximumFractionDigits:0});
  const ratePercent = new Intl.NumberFormat('nl-NL', {minimumFractionDigits:2,maximumFractionDigits:2});
  form.dataset.mode = 'income';
  function markPending() {
    find('#mortgage-results').hidden = true;
    find('#mortgage-placeholder').hidden = false;
    find('#mortgage-placeholder p').textContent = 'Je invoer is gewijzigd. Kies Berekenen om je nieuwe uitkomst te zien.';
    find('#mortgage-error').hidden = true;
    find('#mortgage-announcement').textContent = '';
    for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
  }
  function calculate(example = false) {
    find('#mortgage-error').hidden = true;
    find('#mortgage-announcement').textContent = '';
    for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
    const invalid = [...form.querySelectorAll('input,select')].filter(input => !input.disabled && !input.checkValidity());
    if (invalid.length) {
      find('#mortgage-results').hidden = true;
      find('#mortgage-placeholder').hidden = false;
      find('#mortgage-error').textContent = 'Controleer de gemarkeerde velden. Vul geldige jaarinkomens in en kies een energielabel of Onbekend.';
      find('#mortgage-error').hidden = false;
      for (const input of invalid) input.setAttribute('aria-invalid','true');
      invalid[0].reportValidity();
      return;
    }
    try {
      const partner = find('#mortgage-partner-income');
      const incomeResult = calculateMaximumMortgage({annualIncome:find('#mortgage-annual-income').valueAsNumber,partnerIncome:partner.value === '' ? 0 : partner.valueAsNumber,energyLabel:find('#mortgage-energy-label').value});
      const result = incomeResult.mortgage;
      const settings = MAXIMUM_MORTGAGE_ASSUMPTIONS;
      find('#mortgage-result-label').textContent = 'INDICATIE MAXIMALE HYPOTHEEK';
      find('#mortgage-main-amount').textContent = wholeMoney.format(Math.floor(result.principal));
      find('#mortgage-main-unit').textContent = 'op basis van je inkomen en energielabel';
      find('#mortgage-context').textContent = result.principal > 0 ? `Bij ${wholeMoney.format(incomeResult.combinedIncome)} gezamenlijk bruto jaarinkomen.` : 'Je inkomen geeft in dit rekenvoorbeeld minder dan € 1 leenruimte. Bespreek je situatie met een adviseur.';
      find('#mortgage-example').textContent = example ? 'Voorbeeld · 2026' : 'Normen 2026';
      find('#mortgage-example').hidden = false;
      find('#mortgage-income-limit').hidden = false;
      find('#mortgage-norm-expired').hidden = new Date().getFullYear() === 2026;
      find('#mortgage-income-payment').hidden = result.principal === 0;
      find('#mortgage-income-payment-amount').textContent = money.format(result.firstPayment);
      find('#mortgage-income-basis').hidden = false;
      find('#mortgage-basis-repayment').textContent = `Annuïtair aflossen in ${settings.years} jaar`;
      find('#mortgage-basis-rate').textContent = `${ratePercent.format(settings.annualRate)}% rekenrente, ${settings.fixedRateYears} jaar rentevast`;
      find('#mortgage-basis-energy').textContent = incomeResult.energyLabel === 'unknown' ? 'Energielabel onbekend: geen extra leenruimte' : `Energielabel ${incomeResult.energyLabel}: ${incomeResult.energyAllowance > 0 ? `${wholeMoney.format(incomeResult.energyAllowance)} extra leenruimte` : 'geen extra leenruimte'}`;
      find('#mortgage-basis-norm').textContent = `Financieringslastnormen ${incomeResult.normYear}`;
      find('#mortgage-placeholder').hidden = true;
      find('#mortgage-results').hidden = false;
      if (!example) find('#mortgage-announcement').textContent = `Indicatie maximale hypotheek: ${wholeMoney.format(result.principal)}, met ${money.format(result.firstPayment)} bruto per maand. Op basis van inkomen, energielabel en normen ${incomeResult.normYear}. De werkelijke hypotheek wordt persoonlijk beoordeeld.`;
    } catch (error) {
      find('#mortgage-results').hidden = true;
      find('#mortgage-placeholder').hidden = false;
      find('#mortgage-error').textContent = error instanceof RangeError ? error.message : 'De berekening kon niet worden uitgevoerd. Controleer je invoer en probeer opnieuw.';
      find('#mortgage-error').hidden = false;
      const fields = {annualIncome:'#mortgage-annual-income',partnerIncome:'#mortgage-partner-income',energyLabel:'#mortgage-energy-label'};
      if (fields[error.field]) {const input=find(fields[error.field]);input.setAttribute('aria-invalid','true');input.focus();}
    }
  }
  form.addEventListener('input',markPending);
  form.addEventListener('change',markPending);
  form.addEventListener('submit',event=>{event.preventDefault();calculate();});
  calculate(true);
  find('.mortgage-submit').disabled = false;
}
if (typeof document !== 'undefined') initializeMortgageTool();
