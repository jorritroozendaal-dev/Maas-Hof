import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE_BASE, canonicalFor, decodeHtml } from '../src/seo.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const names = (await readdir(path.join(root, 'src/pages'))).filter(n => n.endsWith('.html')).sort();
const titles = new Set(), descriptions = new Set(), publicUrls = [];
for (const name of names) {
  const html = await readFile(path.join(root, name), 'utf8');
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, `${name}: exactly one main heading`);
  if (name === 'intranet.html' || name === 'budgetplanner.html') {
    assert.match(html, /<meta name="robots" content="[^"]*noindex/);
    assert.doesNotMatch(html, /id="site-schema"/);
    if (name === 'budgetplanner.html') assert.ok(html.includes('https://jorritroozendaal-dev.github.io/Maas-Hof/rekentools.html'));
    continue;
  }
  const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const description = decodeHtml(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  assert.ok(title.length >= 12 && title.length <= 75, `${name}: useful page title (${title.length})`);
  assert.ok(description.length >= 75 && description.length <= 200, `${name}: useful description (${description.length})`);
  assert.ok(!titles.has(title), `${name}: duplicate title`); titles.add(title);
  assert.ok(!descriptions.has(description), `${name}: duplicate description`); descriptions.add(description);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical, canonicalFor(name), `${name}: stable canonical URL`);
  assert.equal(html.match(/<meta property="og:url" content="([^"]+)"/)?.[1], canonical);
  assert.equal(decodeHtml(html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ?? ''), title);
  assert.equal(decodeHtml(html.match(/<meta property="og:description" content="([^"]+)"/)?.[1] ?? ''), description);
  assert.match(html, /<meta property="og:locale" content="nl_NL"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) assert.ok(JSON.parse(match[1]));
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json" id="site-schema">([\s\S]*?)<\/script>/)?.[1] ?? '{}');
  const page = schema['@graph']?.find(n => n['@id'] === canonical + '#webpage');
  assert.equal(page?.url, canonical); assert.equal(page?.name, title); assert.equal(page?.description, description);
  if (name !== 'index.html') {
    const breadcrumb = schema['@graph'].find(n => n['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumb.itemListElement.length >= 2);
    assert.equal(breadcrumb.itemListElement.at(-1).item, canonical);
    breadcrumb.itemListElement.forEach((item, index) => assert.equal(item.position, index + 1));
  }
  const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(image?.startsWith(SITE_BASE), `${name}: local social image`);
  await readFile(path.join(root, image.slice(SITE_BASE.length)));
  publicUrls.push(canonical);
}
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.deepEqual(locations.sort(), publicUrls.sort(), 'Sitemap must contain exactly the public canonical URLs');
assert.equal(new Set(locations).size, locations.length);
const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
assert.ok(robots.includes(`Sitemap: ${SITE_BASE}sitemap.xml`));
console.log(`SEO audit passed: ${publicUrls.length} unique public pages, canonical and social metadata, structured data, sitemap and intranet exclusion.`);
