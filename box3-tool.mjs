const mathModuleUrl = new URL('./box3-math.mjs', import.meta.url);
mathModuleUrl.search = new URL(import.meta.url).search;
const {calculateBox3, parseBox3Amount, BOX3_RULES} = await import(mathModuleUrl.href);

export function initializeBox3Tool(doc = document) {
  const find = id => doc.getElementById(id);
  const form = find('box3-form');
  if (!form) return;
  const results = find('box3-results');
  const placeholder = find('box3-placeholder');
  const error = find('box3-error');
  const announcement = find('box3-announcement');
  const fields = {savings: find('box3-savings'), investments: find('box3-investments'), debts: find('box3-debts')};
  const labels = {savings: 'Spaargeld', investments: 'Beleggingen en ander bezit', debts: 'Schulden in box 3'};
  const money = new Intl.NumberFormat('nl-NL', {style:'currency',currency:'EUR',maximumFractionDigits:0});
  const detailedMoney = new Intl.NumberFormat('nl-NL', {style:'currency',currency:'EUR',minimumFractionDigits:2});
  const outputs = [...results.querySelectorAll('[data-box3-output]')];

  function clearResults(changed = true) {
    results.hidden = true;
    placeholder.hidden = false;
    find('box3-placeholder-text').textContent = changed ? 'Je invoer is gewijzigd. Bereken opnieuw om de nieuwe indicatie te zien.' : 'Vul je spaargeld en beleggingen in om je indicatie te berekenen.';
    error.hidden = true;
    error.textContent = '';
    announcement.textContent = '';
    for (const node of Object.values(fields)) node.removeAttribute('aria-invalid');
    for (const node of outputs) node.textContent = '';
    find('box3-partner-note').hidden = !find('box3-partner').checked;
  }
  function calculate() {
    clearResults(false);
    try {
      if (Object.values(fields).every(node => !node.value.trim())) {
        const missing = new RangeError('Vul je spaargeld of beleggingen in. Heb je geen vermogen, vul dan 0 in.');
        missing.field = 'savings';
        throw missing;
      }
      const values = {};
      for (const [name, node] of Object.entries(fields)) {
        try {values[name] = parseBox3Amount(node.value, labels[name]);}
        catch (cause) {cause.field = name; throw cause;}
      }
      const result = calculateBox3({...values,hasFiscalPartner:find('box3-partner').checked});
      find('box3-tax').textContent = money.format(result.annualTax);
      find('box3-result-scope').textContent = result.hasFiscalPartner ? 'Indicatie voor jou en je fiscale partner samen.' : 'Indicatie voor jouw vermogen.';
      find('box3-result-note').textContent = result.taxableBase === 0 ? 'Je rendementsgrondslag blijft binnen het heffingsvrij vermogen.' : result.annualTax === 0 ? 'Bij deze verdeling is er in dit rekenvoorbeeld geen positief belastbaar rendement.' : 'Een schatting op basis van fictief rendement, afgerond op hele euro’s.';
      for (const [id, value] of Object.entries({
        'box3-net-assets':result.netAssets,'box3-exemption':result.exemption,'box3-taxable-base':result.taxableBase,
        'box3-deductible-debts':result.deductibleDebts,'box3-savings-return':result.savingsReturn,
        'box3-investment-return':result.investmentReturn,'box3-debt-return':result.debtReturn,
        'box3-taxable-return':result.taxableReturn,
      })) find(id).textContent = detailedMoney.format(value);
      find('box3-share').textContent = new Intl.NumberFormat('nl-NL',{style:'percent',maximumFractionDigits:3}).format(result.taxableShare);
      placeholder.hidden = true;
      results.hidden = false;
      announcement.textContent = `Indicatie box 3-belasting ${result.year}: ${money.format(result.annualTax)} per jaar${result.hasFiscalPartner ? ', samen met je fiscale partner' : ''}. De percentages voor spaargeld en schulden zijn voorlopig.`;
      results.focus();
      results.scrollIntoView({block:'start',behavior:'instant'});
    } catch (cause) {
      error.textContent = cause instanceof RangeError ? cause.message : 'De berekening is niet gelukt. Controleer je invoer.';
      error.hidden = false;
      const field = fields[cause.field];
      if (field) {
        if (cause.field === 'debts') find('box3-debt-details').open = true;
        field.setAttribute('aria-invalid','true');
        field.focus();
      }
    }
  }
  form.addEventListener('submit', event => {event.preventDefault();calculate();});
  form.addEventListener('input', () => clearResults());
  form.addEventListener('change', () => clearResults());
  find('box3-clear').addEventListener('click', () => {
    form.reset();
    find('box3-debt-details').open = false;
    clearResults(false);
    fields.savings.focus();
    announcement.textContent = 'Je invoer en de berekening zijn gewist.';
  });
  find('box3-year-note').hidden = new Date().getFullYear() === BOX3_RULES.year;
  find('box3-submit').disabled = false;
  find('box3-clear').disabled = false;
  clearResults(false);
}
if (typeof document !== 'undefined') initializeBox3Tool();
