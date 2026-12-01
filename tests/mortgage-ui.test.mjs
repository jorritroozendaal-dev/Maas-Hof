import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { initializeMortgageTool } from '../mortgage-tool.mjs';

const html = fs.readFileSync(new URL('../src/pages/rekentools.html', import.meta.url), 'utf8');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(m => [m[1], m[2] ?? '']));

// Small DOM adapter for the real source form and UI module; no browser claims.
function app(start = true) {
  const nodes = new Map();
  const doc = { activeElement: null };
  class Element {
    constructor(a = {}) {
      this.attrs = a; this.id = a.id; this.type = a.type; this.value = a.value ?? '';
      this.disabled = 'disabled' in a; this.hidden = 'hidden' in a; this.required = 'required' in a;
      this.checked = 'checked' in a; this.dataset = {}; this.listeners = {}; this.children = []; this.textContent = '';
    }
    get valueAsNumber() { return this.value === '' ? NaN : Number(this.value); }
    setAttribute(k, v) { this.attrs[k] = v; }
    removeAttribute(k) { delete this.attrs[k]; }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
    fire(type) {
      const event = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      for (const fn of this.listeners[type] ?? []) fn(event);
      return event;
    }
    focus() { doc.activeElement = this; }
    reportValidity() { this.focus(); return this.checkValidity(); }
    checkValidity() {
      if (this.disabled) return true;
      if (this.badInput) return false;
      if (this.value === '') return !this.required;
      if (this.options) return this.options.includes(this.value);
      if (this.type !== 'number') return true;
      const v = this.valueAsNumber;
      if (!Number.isFinite(v) || v < Number(this.attrs.min) || v > Number(this.attrs.max)) return false;
      const steps = (v - Number(this.attrs.min ?? 0)) / Number(this.attrs.step ?? 1);
      return Math.abs(steps - Math.round(steps)) < 0.00001;
    }
  }
  for (const match of html.matchAll(/<[a-z][^>]*\bid="[^"]+"[^>]*>/g)) {
    const a = attrs(match[0]); nodes.set(a.id, new Element(a));
  }
  const formMarkup = /<form id="mortgage-form"[\s\S]*?<\/form>/.exec(html)[0];
  const controls = [];
  const radios = [];
  for (const match of formMarkup.matchAll(/<(input|select)\b[^>]*>/g)) {
    const a = attrs(match[0]);
    const e = a.id ? nodes.get(a.id) : new Element(a);
    if (match[1] === 'select') {
      const block = formMarkup.slice(match.index, formMarkup.indexOf('</select>', match.index));
      const options = [...block.matchAll(/<option\b[^>]*>/g)].map(m => attrs(m[0]));
      e.options = options.map(o => o.value);
      e.value = (options.find(o => 'selected' in o) ?? options[0]).value;
    }
    controls.push(e);
    if (a.name === 'mortgage-mode') radios.push(e);
  }
  const group = (id, endId) => {
    const block = formMarkup.slice(formMarkup.indexOf(`id="${id}"`), formMarkup.indexOf(`id="${endId}"`));
    const ids = [...block.matchAll(/<(?:input|select)\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
    nodes.get(id).querySelectorAll = s => { assert.equal(s, 'input,select'); return ids.map(id => nodes.get(id)); };
  };
  group('mortgage-income-fields', 'mortgage-principal-field');
  group('mortgage-custom-fields', 'mortgage-error');
  const form = nodes.get('mortgage-form');
  form.querySelector = s => { assert.equal(s, 'input[name="mortgage-mode"]:checked'); return radios.find(r => r.checked); };
  form.querySelectorAll = s => s === '[aria-invalid]' ? controls.filter(e => 'aria-invalid' in e.attrs) : controls;
  const submit = new Element(attrs(/<button class="button mortgage-submit"[^>]*>/.exec(formMarkup)[0]));
  const placeholderCopy = new Element();
  doc.querySelector = s => {
    const e = s === '.mortgage-submit' ? submit : s === '#mortgage-placeholder p' ? placeholderCopy : nodes.get(s.slice(1));
    assert.ok(e, `Missing selector ${s}`); return e;
  };
  doc.createElement = () => new Element();
  const result = {
    nodes, form, doc, controls, submit,
    set(id, value) { nodes.get(id).value = String(value); form.fire('input'); },
    text(id) { return nodes.get(id).textContent.replaceAll('\u00a0', ' '); },
    selectMode(value) { for (const r of radios) r.checked = r.value === value; form.fire('change'); },
    start() { initializeMortgageTool(doc); },
  };
  if (start) result.start();
  return result;
}

test('only three income controls are enabled; result explains fixed assumptions and starts as an example', () => {
  const a = app(false);
  assert.equal(a.submit.disabled, true);
  a.start();
  assert.equal(a.submit.disabled, false);
  assert.deepEqual(a.controls.filter(e => !e.disabled && e.type !== 'radio').map(e => e.id), ['mortgage-annual-income', 'mortgage-partner-income', 'mortgage-energy-label']);
  assert.equal(a.nodes.get('mortgage-custom-fields').hidden, true);
  assert.equal(a.nodes.get('mortgage-partner-income').required, false);
  assert.equal(a.nodes.get('mortgage-income-basis').hidden, false);
  assert.equal(a.nodes.get('mortgage-result-details').hidden, true);
  assert.equal(a.text('mortgage-main-amount'), '€ 177.518');
  assert.equal(a.text('mortgage-basis-rate'), '4,00% rekenrente, 10 jaar rentevast');
  assert.equal(a.text('mortgage-example'), 'Voorbeeld · 2026');
  assert.equal(a.text('mortgage-announcement'), '');
});

test('label changes hide the previous result, then update both loan and matching gross monthly payment', () => {
  const a = app();
  a.set('mortgage-annual-income', 40000);
  a.set('mortgage-energy-label', 'A');
  assert.equal(a.nodes.get('mortgage-results').hidden, true);
  assert.equal(a.form.fire('submit').defaultPrevented, true);
  assert.equal(a.text('mortgage-main-amount'), '€ 167.794');
  const payment = 167794 * (0.04 / 12) / (1 - (1 + 0.04 / 12) ** -360);
  assert.equal(a.text('mortgage-income-payment-amount'), new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(payment).replaceAll('\u00a0', ' '));
  assert.equal(a.text('mortgage-basis-energy'), 'Energielabel A: € 10.000 extra leenruimte');
  assert.match(a.text('mortgage-announcement'), /167\.794/);
  a.set('mortgage-energy-label', 'unknown');
  assert.equal(a.text('mortgage-announcement'), '');
  a.form.fire('submit');
  assert.equal(a.text('mortgage-main-amount'), '€ 157.794');
  assert.match(a.text('mortgage-basis-energy'), /onbekend/);
});

test('optional partner income can be blank or fund the calculation without own income', () => {
  const a = app();
  a.set('mortgage-partner-income', ''); a.form.fire('submit');
  assert.equal(a.text('mortgage-main-amount'), '€ 177.518');
  a.set('mortgage-annual-income', 0); a.set('mortgage-partner-income', 50000); a.form.fire('submit');
  assert.equal(a.text('mortgage-main-amount'), '€ 197.242');
  a.set('mortgage-partner-income', 0); a.form.fire('submit');
  assert.equal(a.nodes.get('mortgage-results').hidden, true);
  assert.equal(a.nodes.get('mortgage-error').hidden, false);
  assert.equal(a.doc.activeElement.id, 'mortgage-annual-income');
});

test('monthly and budget settings are preserved while income results always use the fixed model', () => {
  const a = app();
  a.selectMode('monthly');
  assert.equal(a.nodes.get('mortgage-custom-fields').hidden, false);
  a.set('mortgage-rate', 3); a.set('mortgage-years', 20); a.set('mortgage-repayment', 'linear'); a.form.fire('submit');
  assert.equal(a.text('mortgage-main-amount'), '€ 2.000,00');
  assert.equal(a.nodes.get('mortgage-result-details').hidden, false);
  assert.equal(a.nodes.get('mortgage-income-basis').hidden, true);
  a.selectMode('income'); a.form.fire('submit');
  assert.equal(a.text('mortgage-main-amount'), '€ 177.518');
  assert.equal(a.text('mortgage-basis-rate'), '4,00% rekenrente, 10 jaar rentevast');
  assert.equal(a.text('mortgage-basis-repayment'), 'Annuïtair aflossen in 30 jaar');
  a.selectMode('budget'); a.form.fire('submit');
  assert.equal(a.nodes.get('mortgage-rate').value, '3');
  assert.equal(a.nodes.get('mortgage-years').value, '20');
  assert.equal(a.nodes.get('mortgage-repayment').value, 'linear');
  assert.equal(a.text('mortgage-main-amount'), '€ 210.000');
  assert.equal(a.nodes.get('mortgage-budget-limit').hidden, false);
  assert.equal(a.nodes.get('mortgage-income-limit').hidden, true);
  assert.equal(a.nodes.get('mortgage-income-payment').hidden, true);
  assert.equal(a.nodes.get('mortgage-income-basis').hidden, true);
});

test('inactive invalid fields are ignored while invalid active fields remove results and receive focus', () => {
  const a = app();
  a.selectMode('monthly'); a.set('mortgage-rate', ''); a.set('mortgage-years', '');
  a.selectMode('income'); a.form.fire('submit');
  assert.equal(a.nodes.get('mortgage-results').hidden, false);
  a.set('mortgage-partner-income', -1); a.form.fire('submit');
  assert.equal(a.nodes.get('mortgage-results').hidden, true);
  assert.equal(a.nodes.get('mortgage-partner-income').attrs['aria-invalid'], 'true');
  assert.equal(a.doc.activeElement.id, 'mortgage-partner-income');
  a.set('mortgage-partner-income', '');
  a.nodes.get('mortgage-partner-income').badInput = true; a.form.fire('submit');
  assert.equal(a.nodes.get('mortgage-results').hidden, true);
  a.nodes.get('mortgage-partner-income').badInput = false;
  a.set('mortgage-energy-label', ''); a.form.fire('submit');
  assert.equal(a.doc.activeElement.id, 'mortgage-energy-label');
  a.set('mortgage-energy-label', 'unknown'); a.set('mortgage-annual-income', 500000); a.set('mortgage-partner-income', 1); a.form.fire('submit');
  assert.match(a.text('mortgage-error'), /500\.000/);
  assert.equal(a.nodes.get('mortgage-results').hidden, true);
});

test('zero displayed loan is valid and does not render a misleading payment or invalid chart', () => {
  const a = app(); a.set('mortgage-annual-income', 0.01); a.form.fire('submit');
  assert.equal(a.text('mortgage-main-amount'), '€ 0');
  assert.equal(a.nodes.get('mortgage-error').hidden, true);
  assert.equal(a.nodes.get('mortgage-income-payment').hidden, true);
  assert.equal(a.nodes.get('mortgage-result-details').hidden, true);
  assert.doesNotMatch(a.nodes.get('mortgage-chart-area').attrs.d, /NaN|Infinity/);
});

test('the 2026 model visibly warns in a different browser year', () => {
  const OriginalDate = globalThis.Date;
  try {
    globalThis.Date = class extends OriginalDate { getFullYear() { return 2027; } };
    const a = app();
    assert.equal(a.nodes.get('mortgage-norm-expired').hidden, false);
    a.selectMode('monthly'); a.form.fire('submit');
    assert.equal(a.nodes.get('mortgage-norm-expired').hidden, true);
  } finally { globalThis.Date = OriginalDate; }
});
