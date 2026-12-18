import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { SITE_BASE, createPageSchema, decodeHtml } from '../src/seo.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const header = await readFile(path.join(root, 'templates/header.html'), 'utf8');
const footer = await readFile(path.join(root, 'templates/footer.html'), 'utf8');
const chat = await readFile(path.join(root, 'templates/chat.html'), 'utf8');
const files = (await readdir(path.join(root, 'src/pages'))).filter(p => p.endsWith('.html')).sort();
const sources = new Map(await Promise.all(files.map(async name => [name, await readFile(path.join(root, 'src/pages', name), 'utf8')])));
const assets = (await readdir(root)).filter(name => /\.(css|js|mjs)$/.test(name)).sort();
const assetContents = await Promise.all(assets.map(name => readFile(path.join(root, name))));
const revision = createHash('sha256').update(header).update(footer).update(chat);
revision.update(await readFile(fileURLToPath(import.meta.url)));
revision.update(await readFile(path.join(root, 'src/seo.mjs')));
revision.update(await readFile(path.join(root, 'intranet-payload.json')));
for (const source of sources.values()) revision.update(source);
for (const asset of assetContents) revision.update(asset);
const version = revision.digest('hex').slice(0, 10);
const unindexedPages = new Set(['intranet.html', 'budgetplanner.html']);
const aboutPages = new Set(['over-ons.html', 'waarom-maas-hof.html', 'voor-wie.html', 'missie-visie-strategie.html', 'duurzaamheidsstrategie.html', 'team.html', 'klachten.html']);
const servicePages = new Set(['diensten.html', 'tarieven.html', 'hypotheekadvies.html', 'beleggen.html', 'partners.html', 'werkwijze.html', 'vergelijkingskaart.html']);
for (const name of files) {
  const source = sources.get(name);
  const parent = aboutPages.has(name) ? 'over-ons.html' : servicePages.has(name) ? 'diensten.html' : name.startsWith('blog-') ? 'blog.html' : null;
  let active = header.replaceAll(`href="${name}"`, `href="${name}" aria-current="page"`);
  if (parent && parent !== name) active = active.replaceAll(`href="${parent}"`, `href="${parent}" aria-current="true"`);
  const publicChat = unindexedPages.has(name) ? '' : chat;
  const title = decodeHtml(source.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const description = decodeHtml(source.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const image = decodeHtml(source.match(/<meta property="og:image" content="([^"]*)"/)?.[1] ?? '');
  if (!title || !description) throw new Error(`Missing SEO title or description: ${name}`);
  const schema = publicChat ? `<script type="application/ld+json" id="site-schema">${JSON.stringify(createPageSchema(name, { title, description, image, parent })).replaceAll('<', '\\u003c')}</script>\n` : '';
  const page = source.replace('{{header}}', active).replace('{{footer}}', `${footer}\n${publicChat}`)
    .replace('</head>', `${publicChat ? '<link rel="stylesheet" href="chat-assistant.css">\n' : ''}${schema}</head>`)
    // Refresh local navigation and assets together after a content update.
    .replace(/(<a\b[^>]*\bhref=")([a-z0-9-]+\.html)(#[^"]*)?(")/g, (_, start, target, hash = '', end) => `${start}${target}?v=${version}${hash}${end}`)
    .replace(/((?:src|href)=")([a-z0-9-]+\.(?:css|js|mjs))(")/g, (_, start, target, end) => `${start}${target}?v=${version}${end}`);
  if (/\{\{\w+\}\}/.test(page)) throw new Error(`Unresolved template: ${name}`);
  await writeFile(path.join(root, name), page);
}
const base = SITE_BASE;
await writeFile(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + files.filter(name => !unindexedPages.has(name)).map(name => `  <url><loc>${base}${name === 'index.html' ? '' : name}</loc></url>`).join('\n') + '\n</urlset>\n');
await writeFile(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
console.log(`Built ${files.length} pages, sitemap and robots.txt. Version ${version}.`);
