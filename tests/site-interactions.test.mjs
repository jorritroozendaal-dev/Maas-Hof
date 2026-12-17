import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getStartRoute, initializeStartRoute, initializeBlogFilters } from '../site-interactions.mjs';

const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(m => [m[1], m[2] ?? '']));

// Test the real markup and event handlers with a small DOM adapter.
// These are interaction checks, not a browser or screen-reader test.
function page(name, version = 'testversion') {
  let html = read(`src/pages/${name}`);
  if (version) html = html.replace(/href="([a-z0-9-]+\.html)(#[^"]*)?"/g, (_, file, hash = '') => `href="${file}?v=${version}${hash}"`);
  const nodes = new Map();
  const controls = [];
  const articles = [];
  const sections = [];
  const radios = [];
  const doc = { activeElement: null };
  class Element {
    constructor(a) {
      this.attrs = { ...a }; this.id = a.id; this.value = a.value;
      this.hidden = 'hidden' in a; this.disabled = 'disabled' in a; this.checked = 'checked' in a;
      this.textContent = ''; this.listeners = {}; this.children = [];
      this.dataset = Object.fromEntries(Object.entries(a).filter(([k]) => k.startsWith('data-')).map(([k, v]) => [k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v]));
    }
    addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
    fire(type) {
      const event = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      for (const fn of this.listeners[type] ?? []) fn(event);
      return event;
    }
    setAttribute(k, v) { this.attrs[k] = v; }
    getAttribute(k) { return this.attrs[k] ?? null; }
    replaceChildren(...children) { this.children = children; }
    focus() { doc.activeElement = this; }
  }
  for (const match of html.matchAll(/<[a-z][^>]*>/g)) {
    const a = attrs(match[0]);
    if (!a.id && a.type !== 'radio' && !('data-blog-filter' in a) && !('data-blog-topic' in a) && !('data-blog-section' in a)) continue;
    const node = new Element(a);
    if (a.id) nodes.set(a.id, node);
    if (a.type === 'radio') radios.push(node);
    if ('data-blog-filter' in a) controls.push(node);
    if ('data-blog-topic' in a) articles.push(node);
    if ('data-blog-section' in a) sections.push(node);
  }
  doc.querySelector = s => nodes.get(s.slice(1)) ?? null;
  doc.querySelectorAll = s => { assert.ok(['[data-blog-topic]', '[data-blog-section]'].includes(s)); return s === '[data-blog-topic]' ? articles : sections; };
  doc.createElement = () => new Element({});
  const form = nodes.get('start-route-form');
  if (form) {
    form.querySelector = selector => {
      const match = /^input\[name="([^"]+)"\](:checked)?$/.exec(selector);
      assert.ok(match, selector);
      return radios.find(r => r.attrs.name === match[1] && (!match[2] || r.checked)) ?? null;
    };
    form.reset = () => { for (const r of radios) r.checked = false; };
  }
  if (nodes.has('blog-filters')) nodes.get('blog-filters').querySelectorAll = s => { assert.equal(s, '[data-blog-filter]'); return controls; };
  return {
    doc, nodes, form, radios, controls, articles, sections, html,
    choose(group, value) { for (const r of radios.filter(r => r.attrs.name === group)) r.checked = r.value === value; form.fire('change'); },
    filter(topic) { controls.find(b => b.dataset.blogFilter === topic).fire('click'); },
    text(id) { return nodes.get(id).textContent; },
  };
}

test('all eight resource routes point to real local pages and anchors, with no numerical financial assessment', () => {
  for (const topic of ['wonen', 'ondernemen', 'vermogen', 'box3']) {
    for (const stage of ['verkennen', 'concreet']) {
      const route = getStartRoute(topic, stage);
      assert.equal(route.questions.length, 2);
      assert.ok(route.title && route.description);
      for (const [href, label] of [route.primary, route.secondary]) {
        assert.ok(label.length > 10);
        assert.match(href, /^[a-z-]+\.html(?:#[a-z0-9-]+)?$/);
        const [file, hash] = href.split('#');
        const target = read(`src/pages/${file}`);
        if (hash) assert.ok(target.includes(`id="${hash}"`), href);
      }
      assert.doesNotMatch(route.title + route.description, /€|\d+%/);
    }
  }
  for (const [topic, stage] of [['__proto__', 'verkennen'], ['wonen', '__proto__'], [undefined, 'verkennen'], ['box3', undefined]]) assert.equal(getStartRoute(topic, stage), null);
});

test('route helper starts without an assumed answer and only enables the second question after a topic', () => {
  const p = page('index.html');
  assert.equal(p.form.hidden, true);
  assert.equal(p.nodes.get('route-fallback').hidden, false);
  initializeStartRoute(p.doc);
  assert.equal(p.form.hidden, false);
  assert.equal(p.nodes.get('route-fallback').hidden, true);
  assert.ok(p.radios.every(r => !r.checked));
  assert.equal(p.nodes.get('route-stage').disabled, true);
  assert.equal(p.nodes.get('route-result').hidden, true);
  p.choose('route-topic', 'wonen');
  assert.equal(p.nodes.get('route-stage').hidden, false);
  assert.equal(p.nodes.get('route-stage').disabled, false);
  assert.equal(p.nodes.get('route-result').hidden, true);
  assert.equal(p.text('route-progress'), 'Nog een keuze');
});

test('two choices reveal actual resource links, preserve the publication version and can be changed', () => {
  const p = page('index.html'); initializeStartRoute(p.doc);
  p.choose('route-topic', 'wonen'); p.choose('route-stage', 'verkennen');
  assert.equal(p.nodes.get('route-result').hidden, false);
  assert.equal(p.nodes.get('route-primary').getAttribute('href'), 'rekentools.html?v=testversion#hypotheek-berekenen');
  assert.equal(p.nodes.get('route-secondary').getAttribute('href'), 'blog-eerste-huis-kopen.html?v=testversion');
  assert.equal(p.nodes.get('route-questions').children.length, 2);
  assert.match(p.text('route-announcement'), /Je route staat klaar/);
  p.choose('route-stage', 'concreet');
  assert.equal(p.nodes.get('route-primary').getAttribute('href'), 'werkwijze.html?v=testversion#hypotheektraject');
  p.choose('route-topic', 'vermogen');
  assert.equal(p.nodes.get('route-primary').getAttribute('href'), 'beleggen.html?v=testversion#vermogen-aanpak');
  assert.equal(p.nodes.get('route-secondary').getAttribute('href'), 'tarieven.html?v=testversion#beleggingsadviesfee');
  assert.equal(p.text('route-progress'), 'Je route staat klaar');
});

test('reset clears both choices, removes stale results and returns focus to the first option', () => {
  const p = page('index.html'); initializeStartRoute(p.doc);
  p.choose('route-topic', 'ondernemen'); p.choose('route-stage', 'concreet');
  p.nodes.get('route-reset').fire('click');
  assert.ok(p.radios.every(r => !r.checked));
  assert.equal(p.nodes.get('route-result').hidden, true);
  assert.equal(p.nodes.get('route-stage').hidden, true);
  assert.equal(p.nodes.get('route-stage').disabled, true);
  assert.equal(p.nodes.get('route-reset').hidden, true);
  assert.equal(p.text('route-announcement'), '');
  assert.equal(p.doc.activeElement, p.radios[0]);
  assert.equal(p.form.fire('submit').defaultPrevented, true);
});

test('unversioned source links work and an incomplete choice does not retain a visible earlier result', () => {
  const p = page('index.html', null); initializeStartRoute(p.doc);
  p.choose('route-topic', 'box3'); p.choose('route-stage', 'verkennen');
  assert.equal(p.nodes.get('route-primary').getAttribute('href'), 'rekentools.html#box-3-berekenen');
  p.choose('route-stage', 'unknown');
  assert.equal(p.nodes.get('route-result').hidden, true);
  assert.equal(p.text('route-announcement'), '');
});

test('blog filters include the featured article, update counts and expose exactly one pressed control', () => {
  const p = page('blog.html');
  assert.equal(p.nodes.get('blog-filters').hidden, true);
  assert.equal(p.articles.length, 6);
  assert.ok(p.articles.every(a => !a.hidden));
  initializeBlogFilters(p.doc);
  assert.equal(p.nodes.get('blog-filters').hidden, false);
  for (const [topic, count] of [['ondernemen', 2], ['wonen', 2], ['vermogen', 1], ['duurzaam', 1], ['all', 6]]) {
    p.filter(topic);
    const visible = p.articles.filter(a => !a.hidden);
    assert.equal(visible.length, count);
    assert.ok(visible.every(a => topic === 'all' || a.dataset.blogTopic === topic));
    assert.match(p.text('blog-filter-count'), new RegExp(`^${count} ${count === 1 ? 'artikel ·' : 'artikelen ·'}`));
    assert.equal(p.controls.filter(b => b.getAttribute('aria-pressed') === 'true').length, 1);
    assert.equal(p.controls.find(b => b.dataset.blogFilter === topic).getAttribute('aria-pressed'), 'true');
    assert.equal(p.sections.find(s => s.dataset.blogSection === 'ondernemen').hidden, !['all', 'ondernemen'].includes(topic));
    assert.equal(p.sections.find(s => s.dataset.blogSection === 'algemeen').hidden, topic === 'ondernemen');
  }
  assert.equal(p.text('blog-list-title'), 'Meer om over na te denken.');
});

test('enhancements are harmless on other pages and preserve static resource links without JavaScript', () => {
  const p = page('tarieven.html');
  assert.doesNotThrow(() => { initializeStartRoute(p.doc); initializeBlogFilters(p.doc); });
  const home = page('index.html');
  const fallback = /<nav class="route-fallback".*?<\/nav>/.exec(home.html)[0];
  assert.equal([...fallback.matchAll(/<a\b/g)].length, 4);
  const blog = page('blog.html');
  assert.ok(blog.articles.every(a => !a.hidden));
});
