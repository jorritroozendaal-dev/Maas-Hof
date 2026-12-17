const TOPICS = ['Hypotheekadvies', 'Beleggen en vermogen', 'Jaarlijkse financiële evaluatie', 'Een andere vraag'];
export const APPOINTMENT_TIMES = Array.from({ length: 17 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

export function amsterdamClock(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date).map(p => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function prepareContactRequest(values, now = new Date()) {
  const text = name => String(values[name] ?? '').trim();
  const invalid = (field, message) => ({ ok: false, field, message });
  const name = text('name'), email = text('email'), message = text('message'), topic = text('topic');
  const requestType = text('requestType');
  if (text('_gotcha')) return invalid('_gotcha', 'Het formulier kon niet worden verwerkt. Neem rechtstreeks contact met ons op.');
  if (!name || name.length > 100) return invalid('name', 'Vul je naam in, met maximaal 100 tekens.');
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return invalid('email', 'Vul een geldig e-mailadres in.');
  if (!TOPICS.includes(topic)) return invalid('topic', 'Kies het onderwerp van je vraag.');
  if (!['appointment', 'question'].includes(requestType)) return invalid('requestType', 'Kies of je wilt kennismaken of een vraag wilt stellen.');
  if (message.length > 2000) return invalid('message', 'Gebruik maximaal 2.000 tekens voor je toelichting.');
  if (requestType === 'question' && !message) return invalid('message', 'Beschrijf kort je vraag.');
  const payload = { name, email, topic, message, requestType: requestType === 'appointment' ? 'Afspraakaanvraag' : 'Vraag', subject: `${requestType === 'appointment' ? 'Afspraakaanvraag' : 'Vraag'} Maas & Hof — ${topic}` };
  if (requestType === 'appointment') {
    const date = text('preferredDate'), time = text('preferredTime');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return invalid('preferredDate', 'Kies je voorkeursdatum.');
    const stamp = new Date(`${date}T12:00:00Z`);
    if (!Number.isFinite(stamp.getTime()) || stamp.toISOString().slice(0, 10) !== date) return invalid('preferredDate', 'Kies een geldige datum.');
    const clock = amsterdamClock(now);
    if (date < clock.date) return invalid('preferredDate', 'Kies vandaag of een datum in de toekomst.');
    if ([0, 6].includes(stamp.getUTCDay())) return invalid('preferredDate', 'Kies een maandag tot en met vrijdag.');
    if (!APPOINTMENT_TIMES.includes(time)) return invalid('preferredTime', 'Kies een voorkeurtijd uit de lijst.');
    if (date === clock.date && time <= clock.time) return invalid('preferredTime', 'Dit tijdstip is al voorbij. Kies een later moment.');
    payload.preferredDate = date; payload.preferredTime = time; payload.timeZone = 'Europe/Amsterdam';
  }
  return { ok: true, payload };
}

export function contactMessage(payload) {
  const lines = [`Hallo Maas & Hof,`, '', payload.requestType === 'Afspraakaanvraag' ? 'Ik wil graag een kennismaking op jullie kosten aanvragen.' : 'Ik wil graag een vraag stellen.', '', `Naam: ${payload.name}`, `E-mailadres: ${payload.email}`, `Onderwerp: ${payload.topic}`];
  if (payload.preferredDate) lines.push(`Voorkeursdatum: ${payload.preferredDate}`, `Voorkeurtijd: ${payload.preferredTime} uur (Nederlandse tijd)`, 'Dit is een voorkeursmoment; ik ontvang graag jullie bevestiging.');
  if (payload.message) lines.push('', payload.message);
  lines.push('', 'Met vriendelijke groet,', payload.name);
  return lines.join('\n');
}

export async function sendContactRequest(payload, endpoint, { fetcher = globalThis.fetch, timeoutMs = 15000 } = {}) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Geen geldige formulierverbinding.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(url.href, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin', body: JSON.stringify(payload), signal: controller.signal });
    if (!response.ok) throw new Error('De verzending is niet bevestigd.');
    const result = await response.json();
    if (/activat|(?:email|e-mail).*verif|confirm.*(?:email|e-mail)/i.test(String(result.message ?? ''))) throw new Error('De ontvangende formulierkoppeling moet eerst bevestigd worden.');
    if (result.ok !== true && result.success !== true && result.success !== 'true') throw new Error('De verzending is niet bevestigd.');
    return true;
  } finally { clearTimeout(timer); }
}

export function initializeContact(doc = document, options = {}) {
  const form = doc.getElementById('contact-form');
  if (!form || form.dataset.initialized) return;
  const find = id => doc.getElementById(id);
  const field = name => form.elements.namedItem(name);
  const clockNow = options.now ?? (() => new Date());
  const values = options.values ?? (() => Object.fromEntries(new FormData(form)));
  const endpoint = form.getAttribute('action');
  const direct = /^https:\/\//.test(endpoint ?? '');
  const status = find('form-status');
  const submit = find('contact-submit');
  const label = find('contact-submit-label');
  const date = field('preferredDate'), time = field('preferredTime');
  const radios = [...form.querySelectorAll('input[name="requestType"]')];
  const controls = [...form.querySelectorAll('input,select,textarea,button')];
  let busy = false;

  function updateTime() {
    const clock = amsterdamClock(clockNow());
    date.min = clock.date;
    for (const option of time.options) if (option.value) option.disabled = date.value === clock.date && option.value <= clock.time;
    if ([...time.options].some(o => o.value === time.value && o.disabled)) time.value = '';
  }
  function updateMode() {
    const appointment = field('requestType').value === 'appointment';
    find('appointment-fields').hidden = !appointment;
    date.required = appointment; time.required = appointment;
    date.disabled = !appointment; time.disabled = !appointment;
    field('message').required = !appointment;
    if (!appointment) { date.value = ''; time.value = ''; }
    updateTime();
  }
  function checkedPayload() {
    for (const control of controls) control.setCustomValidity?.('');
    if (!form.reportValidity()) return null;
    const result = prepareContactRequest(values(), clockNow());
    if (!result.ok) {
      const control = field(result.field);
      if (result.field !== '_gotcha') { control.setCustomValidity?.(result.message); control.reportValidity?.(); control.focus?.(); }
      status.textContent = result.message;
      return null;
    }
    return result.payload;
  }
  function setBusy(value) {
    busy = value; form.setAttribute('aria-busy', String(value));
    for (const control of controls) control.disabled = value;
    if (!value) updateMode();
    label.textContent = value ? 'Bezig met versturen…' : direct ? 'Verstuur je aanvraag' : 'Open je kennismakingsmail';
  }

  for (const radio of radios) radio.addEventListener('change', updateMode);
  date.addEventListener('change', updateTime);
  form.addEventListener('input', event => { event.target?.setCustomValidity?.(''); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const payload = checkedPayload();
    if (!payload) return;
    if (!direct) {
      const link = doc.createElement('a');
      link.href = `mailto:Contact@maasenhof.nl?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(contactMessage(payload))}`;
      link.click();
      status.textContent = 'Je aanvraag is nog niet verzonden. Verstuur het bericht in je mailprogramma. Je voorkeursmoment is pas een afspraak nadat wij dit bevestigen.';
      return;
    }
    setBusy(true); status.textContent = 'Je aanvraag wordt verstuurd…';
    try {
      await sendContactRequest(payload, endpoint, { fetcher: options.fetcher });
      form.reset();
      status.textContent = payload.preferredDate ? `Je afspraakaanvraag voor ${payload.preferredDate} om ${payload.preferredTime} uur is verstuurd. Wij nemen contact op om het moment te bevestigen.` : 'Je bericht is verstuurd. Wij nemen contact met je op.';
    } catch {
      status.textContent = 'We kunnen de verzending niet bevestigen. Je invoer blijft staan. Probeer het later opnieuw of bel 06 4913 4208. Een afspraak is pas definitief na onze bevestiging.';
    } finally { setBusy(false); }
  });
  find('copy-message').addEventListener('click', async () => {
    const payload = checkedPayload(); if (!payload) return;
    const text = `Aan: Contact@maasenhof.nl\nOnderwerp: ${payload.subject}\n\n${contactMessage(payload)}`;
    try {
      await (options.clipboard ?? globalThis.navigator.clipboard).writeText(text);
      status.textContent = 'Je bericht is gekopieerd, nog niet verzonden. Plak het in je e-mail en verstuur het naar Contact@maasenhof.nl.';
    } catch {
      find('copy-fallback-field').hidden = false;
      find('copy-fallback').value = text; find('copy-fallback').focus(); find('copy-fallback').select();
      status.textContent = 'Kopieer de geselecteerde tekst en verstuur die via je eigen e-mail. Je aanvraag is nog niet verzonden.';
    }
  });
  submit.disabled = false;
  find('copy-message').disabled = false;
  find('copy-message').hidden = direct;
  find('form-delivery-note').textContent = direct ? 'Verstuur je aanvraag rechtstreeks via dit formulier. Een voorkeursmoment is pas definitief nadat wij dit bevestigen.' : 'De knop opent je eigen mailprogramma met je aanvraag. Verstuur de mail daar. Een voorkeursmoment is pas definitief nadat wij dit bevestigen.';
  find('contact-data-note').textContent = direct ? 'Je gegevens worden gebruikt om je vraag te beantwoorden of een kennismaking af te spreken. Lees onze privacyverklaring.' : 'Je invoer wordt op deze pagina gebruikt om je mail op te stellen. Je verstuurt het bericht zelf vanuit je mailprogramma.';
  label.textContent = direct ? 'Verstuur je aanvraag' : 'Open je kennismakingsmail';
  updateMode();
  form.dataset.initialized = 'true';
}

if (typeof document !== 'undefined') initializeContact();
