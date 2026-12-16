const moduleUrl = new URL(import.meta.url);
const cryptoModuleUrl = new URL('./intranet-crypto.mjs', moduleUrl);
cryptoModuleUrl.search = moduleUrl.search;
const { decryptIntranet, decodeIntranetDocument } = await import(cryptoModuleUrl.href);
const form = document.querySelector('#intranet-login');
const password = document.querySelector('#intranet-password');
const error = document.querySelector('#intranet-error');
const panel = document.querySelector('#intranet-private');
const content = document.querySelector('#intranet-content');
const submit = form.querySelector('button');
let lockTimer;
let generation = 0;
const downloadUrls = new Set();
const payloadUrl = new URL('./intranet-payload.json', moduleUrl);
payloadUrl.search = moduleUrl.search;
function revokeDownloads() {
  for (const url of downloadUrls) URL.revokeObjectURL(url);
  downloadUrls.clear();
}
function lock(focus = false) {
  generation += 1;
  clearTimeout(lockTimer);
  revokeDownloads();
  content.replaceChildren();
  panel.hidden = true;
  form.hidden = false;
  password.value = '';
  submit.disabled = false;
  error.textContent = '';
  password.removeAttribute('aria-invalid');
  if (focus) password.focus();
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const attempt = ++generation;
  submit.disabled = true;
  error.textContent = 'Bezig met ontsleutelen…';
  try {
    const response = await fetch(payloadUrl, {cache:'no-store'});
    if (!response.ok) throw new Error('Unavailable');
    const data = await decryptIntranet(await response.json(), password.value);
    if (attempt !== generation) return;
    revokeDownloads();
    const title = document.createElement('h2'); title.textContent = data.title;
    const intro = document.createElement('p'); intro.textContent = data.intro;
    const items = [title, intro];
    for (const section of data.sections) {
      const h = document.createElement('h3'); h.textContent = String(section.heading);
      const p = document.createElement('p'); p.textContent = String(section.text);
      items.push(h, p);
    }
    if (data.documents?.length) {
      const documents = document.createElement('section');
      documents.className = 'intranet-documents';
      documents.setAttribute('aria-labelledby', 'intranet-documents-title');
      const heading = document.createElement('h3');
      heading.id = 'intranet-documents-title';
      heading.textContent = 'Documenten';
      documents.append(heading);
      for (const file of data.documents) {
        const decoded = decodeIntranetDocument(file);
        let blob;
        try { blob = new Blob([decoded], {type:file.type}); }
        finally { decoded.fill(0); }
        const url = URL.createObjectURL(blob);
        downloadUrls.add(url);
        const card = document.createElement('article');
        card.className = 'intranet-document';
        const name = document.createElement('h4');
        name.textContent = file.title;
        const details = document.createElement('p');
        const size = new Intl.NumberFormat('nl-NL', {maximumFractionDigits:1}).format(file.size / 1000000);
        details.textContent = `Word-document · ${size} MB`;
        const link = document.createElement('a');
        link.className = 'button';
        link.setAttribute('href', url);
        link.setAttribute('download', file.filename);
        link.textContent = 'Download document';
        card.append(name, details, link);
        documents.append(card);
      }
      items.push(documents);
    }
    content.replaceChildren(...items);
    password.value = '';
    error.textContent = '';
    form.hidden = true;
    panel.hidden = false;
    panel.focus();
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => lock(true), 15 * 60 * 1000);
  } catch {
    if (attempt !== generation) return;
    revokeDownloads();
    content.replaceChildren();
    panel.hidden = true;
    form.hidden = false;
    password.value = '';
    password.setAttribute('aria-invalid','true');
    error.textContent = 'Openen is niet gelukt. Controleer je wachtwoord en probeer opnieuw.';
    password.focus();
  } finally {
    if (attempt === generation) submit.disabled = false;
  }
});
document.querySelector('#intranet-lock').addEventListener('click', () => lock(true));
window.addEventListener('pagehide', () => lock());
window.addEventListener('pageshow', event => { if (event.persisted) lock(); });
submit.disabled = false;
