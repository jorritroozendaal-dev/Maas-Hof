import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APPOINTMENT_TIMES, amsterdamClock, prepareContactRequest, contactMessage, sendContactRequest, initializeContact } from '../contact-form.mjs';

const now = new Date('2026-12-15T10:00:00Z');
const initial = () => ({ requestType: 'appointment', name: 'Zoë & Sam', email: 'zoe@example.nl', topic: 'Hypotheekadvies', message: 'Graag kennismaken over onze woning en onderneming.', preferredDate: '2026-12-16', preferredTime: '10:00', _gotcha: '' });

test('appointment data is validated in Dutch time, including midnight and daylight-saving transitions', () => {
  assert.deepEqual(amsterdamClock(new Date('2026-12-15T23:30:00Z')), { date: '2026-12-16', time: '00:30' });
  assert.deepEqual(amsterdamClock(new Date('2026-03-29T00:30:00Z')), { date: '2026-03-29', time: '01:30' });
  assert.deepEqual(amsterdamClock(new Date('2026-03-29T01:30:00Z')), { date: '2026-03-29', time: '03:30' });
  const result = prepareContactRequest(initial(), now);
  assert.equal(result.ok, true);
  assert.equal(result.payload.preferredDate, '2026-12-16');
  assert.equal(result.payload.preferredTime, '10:00');
  assert.equal(result.payload.timeZone, 'Europe/Amsterdam');
  for (const [changes, field] of [
    [{ preferredDate: '2026-02-31' }, 'preferredDate'], [{ preferredDate: '2026-12-14' }, 'preferredDate'],
    [{ preferredDate: '2026-12-19' }, 'preferredDate'], [{ preferredDate: '2026-12-20' }, 'preferredDate'],
    [{ preferredDate: '' }, 'preferredDate'], [{ preferredTime: '17:30' }, 'preferredTime'],
    [{ preferredTime: '10:15' }, 'preferredTime'], [{ preferredTime: '' }, 'preferredTime'],
    [{ preferredDate: '2026-12-15', preferredTime: '10:30' }, 'preferredTime'],
  ]) assert.equal(prepareContactRequest({ ...initial(), ...changes }, now).field, field);
  assert.equal(prepareContactRequest({ ...initial(), preferredDate: '2026-12-15', preferredTime: '11:30' }, now).ok, true);
});

test('a general question never includes a stale appointment; malformed contact data cannot be sent', () => {
  const result = prepareContactRequest({ ...initial(), requestType: 'question' }, now);
  assert.equal(result.ok, true);
  assert.equal(result.payload.preferredDate, undefined);
  assert.equal(result.payload.preferredTime, undefined);
  for (const changes of [{ name: '  ' }, { name: 'x'.repeat(101) }, { email: 'invalid' }, { email: 'a@b.nl\nBcc:x@y.nl' }, { topic: 'Financiële planning' }, { message: 'x'.repeat(2001) }, { requestType: 'other' }, { requestType: 'question', message: ' ' }, { _gotcha: 'spam' }]) {
    assert.equal(prepareContactRequest({ ...initial(), ...changes }, now).ok, false);
  }
});

test('direct sending makes one POST with the chosen moment and accepts only an explicit positive response', async () => {
  const payload = prepareContactRequest(initial(), now).payload;
  let request;
  assert.equal(await sendContactRequest(payload, 'https://forms.example/receive', { fetcher: async (url, opts) => { request = { url, opts }; return { ok: true, json: async () => ({ ok: true }) }; } }), true);
  assert.equal(request.url, 'https://forms.example/receive');
  assert.equal(request.opts.method, 'POST');
  assert.equal(request.opts.credentials, 'omit');
  assert.equal(request.opts.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(request.opts.body), payload);
  for (const response of [{ ok: false, json: async () => ({ success: true }) }, { ok: true, json: async () => ({ success: false }) }, { ok: true, json: async () => ({ success: 'false' }) }, { ok: true, json: async () => ({ success: true, message: 'Please activate your form by confirming your email.' }) }, { ok: true, json: async () => ({}) }, { ok: true, json: async () => { throw new Error('not JSON'); } }]) {
    await assert.rejects(sendContactRequest(payload, 'https://forms.example/receive', { fetcher: async () => response }));
  }
  for (const body of [{ success: true }, { success: 'true' }]) assert.equal(await sendContactRequest(payload, 'https://forms.example/receive', { fetcher: async () => ({ ok: true, json: async () => body }) }), true);
});

test('invalid endpoints never receive data and a timed-out request is not retried', async () => {
  let count = 0;
  const fetcher = async () => { count++; return { ok: true, json: async () => ({ ok: true }) }; };
  for (const endpoint of ['mailto:a@example.nl', 'http://forms.example', 'javascript:alert(1)', 'https://secret:token@forms.example']) await assert.rejects(sendContactRequest({}, endpoint, { fetcher }));
  assert.equal(count, 0);
  await assert.rejects(sendContactRequest({}, 'https://forms.example', { timeoutMs: 20, fetcher: (_url, opts) => { count++; return new Promise((_resolve, reject) => opts.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true })); } }), /aborted/);
  assert.equal(count, 1);
});

// Test actual handlers against the source form; browser checks cover native validity and layout.
function page({ direct = true, fetcher, clipboard } = {}) {
  const html = fs.readFileSync(new URL('../src/pages/contact.html', import.meta.url), 'utf8');
  const nodes = new Map(), fields = new Map(), controls = [], radios = [];
  const doc = { activeElement: null };
  let mail;
  class Element {
    constructor(a = {}) { this.attrs = { ...a }; this.dataset = {}; this.value = a.value ?? ''; this.disabled = 'disabled' in a; this.hidden = 'hidden' in a; this.required = 'required' in a; this.listeners = {}; this.textContent = ''; }
    addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
    async fire(type, extra = {}) { const event = { preventDefault() { this.defaultPrevented = true; }, target: this, ...extra }; for (const fn of this.listeners[type] ?? []) await fn(event); return event; }
    setAttribute(k, v) { this.attrs[k] = v; }
    getAttribute(k) { return this.attrs[k] ?? null; }
    setCustomValidity(value) { this.validity = value; }
    reportValidity() { return true; }
    focus() { doc.activeElement = this; }
    select() { this.selected = true; }
  }
  for (const match of html.matchAll(/<([a-z][a-z-]*)\b([^>]*)>/g)) {
    const a = Object.fromEntries([...match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(m => [m[1], m[2] ?? '']));
    if (!a.id && !a.name) continue;
    const element = new Element(a);
    if (a.id) nodes.set(a.id, element);
    if (a.name && a.name !== 'requestType') fields.set(a.name, element);
    if (a.name === 'requestType') radios.push(element);
    if (['input', 'textarea', 'select', 'button'].includes(match[1])) controls.push(element);
  }
  fields.set('requestType', { value: 'appointment' });
  fields.get('preferredTime').options = [{ value: '', disabled: false }, ...APPOINTMENT_TIMES.map(value => ({ value, disabled: false }))];
  for (const [key, value] of Object.entries(initial())) fields.get(key).value = value;
  const form = nodes.get('contact-form');
  form.setAttribute('action', direct ? 'https://forms.example/receive' : 'mailto:Contact@maasenhof.nl');
  form.elements = { namedItem: name => fields.get(name) };
  form.querySelectorAll = selector => selector.startsWith('input[name=') ? radios : controls;
  form.reset = () => { for (const field of fields.values()) field.value = ''; fields.get('requestType').value = 'appointment'; fields.get('topic').value = 'Hypotheekadvies'; };
  doc.getElementById = id => nodes.get(id) ?? null;
  doc.createElement = () => ({ click() { mail = this.href; } });
  const values = () => Object.fromEntries([...fields].map(([key, field]) => [key, field.value]));
  initializeContact(doc, { now: () => now, values, fetcher, clipboard });
  return { doc, nodes, fields, form, controls, radios, mail: () => mail, values };
}

test('initialization sends nothing; question mode hides and clears appointment fields', async () => {
  let calls = 0;
  const p = page({ fetcher: async () => { calls++; } });
  assert.equal(calls, 0); assert.equal(p.mail(), undefined);
  assert.equal(p.fields.get('preferredDate').min, '2026-12-15');
  assert.equal(p.nodes.get('copy-message').hidden, true);
  p.fields.get('requestType').value = 'question'; await p.radios[1].fire('change');
  assert.equal(p.nodes.get('appointment-fields').hidden, true);
  assert.equal(p.fields.get('preferredDate').value, '');
  assert.equal(p.fields.get('preferredTime').value, '');
  assert.equal(p.fields.get('message').required, true);
  p.fields.get('requestType').value = 'appointment'; await p.radios[0].fire('change');
  assert.equal(p.nodes.get('appointment-fields').hidden, false);
  assert.equal(p.fields.get('preferredDate').disabled, false);
});

test('direct submit prevents duplicate requests and claims success only after backend acceptance', async () => {
  let resolve, calls = 0;
  const p = page({ fetcher: async () => { calls++; return new Promise(r => { resolve = r; }); } });
  const request = p.form.fire('submit');
  assert.equal(calls, 1);
  assert.equal(p.nodes.get('contact-submit').disabled, true);
  assert.ok(p.controls.every(c => c.disabled));
  assert.match(p.nodes.get('form-status').textContent, /wordt verstuurd/);
  await p.form.fire('submit'); assert.equal(calls, 1);
  resolve({ ok: true, json: async () => ({ ok: true }) }); await request;
  assert.equal(p.mail(), undefined);
  assert.match(p.nodes.get('form-status').textContent, /2026-12-16 om 10:00/);
  assert.match(p.nodes.get('form-status').textContent, /moment te bevestigen/);
  assert.equal(p.fields.get('name').value, '');
  assert.equal(p.nodes.get('contact-submit').disabled, false);
});

test('a rejected response keeps the data and restores controls without opening a mail application', async () => {
  const p = page({ fetcher: async () => ({ ok: true, json: async () => ({ success: false }) }) });
  await p.form.fire('submit');
  assert.equal(p.fields.get('name').value, 'Zoë & Sam');
  assert.equal(p.fields.get('preferredDate').value, '2026-12-16');
  assert.equal(p.nodes.get('contact-submit').disabled, false);
  assert.match(p.nodes.get('form-status').textContent, /verzending niet bevestigen/);
  assert.equal(p.mail(), undefined);
});

test('the unconfigured mail fallback includes the preference and never pretends that an email was sent', async () => {
  const p = page({ direct: false }); await p.form.fire('submit');
  const url = new URL(p.mail());
  assert.equal(url.protocol, 'mailto:');
  assert.match(url.searchParams.get('body'), /Zoë & Sam/);
  assert.match(url.searchParams.get('body'), /Voorkeursdatum: 2026-12-16/);
  assert.match(url.searchParams.get('body'), /Voorkeurtijd: 10:00/);
  assert.match(p.nodes.get('form-status').textContent, /nog niet verzonden/);
  assert.match(contactMessage(prepareContactRequest(initial(), now).payload), /voorkeursmoment/);
});

test('clipboard failure provides a readable, selectable alternative with the appointment preference', async () => {
  const p = page({ direct: false, clipboard: { async writeText() { throw new Error('denied'); } } });
  await p.nodes.get('copy-message').fire('click');
  assert.equal(p.nodes.get('copy-fallback-field').hidden, false);
  assert.match(p.nodes.get('copy-fallback').value, /Voorkeursdatum: 2026-12-16/);
  assert.equal(p.nodes.get('copy-fallback').selected, true);
  assert.equal(p.mail(), undefined);
});
