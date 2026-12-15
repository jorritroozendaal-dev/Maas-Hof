import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { initializeFundVideo } from '../fund-video.mjs';

const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');

function page() {
  const html = read('src/pages/beleggen.html');
  const nodes = new Map();
  const created = [];
  const doc = { activeElement: null };
  class Element {
    constructor(attrs = {}) {
      this.attrs = attrs; this.dataset = {}; this.listeners = {}; this.children = [];
      this.hidden = 'hidden' in attrs; this.textContent = '';
      if (attrs['data-youtube-id']) this.dataset.youtubeId = attrs['data-youtube-id'];
    }
    addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
    fire(type, key) {
      const event = { key, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      for (const fn of this.listeners[type] ?? []) fn(event);
      return event;
    }
    setAttribute(k, v) { this.attrs[k] = v; }
    getAttribute(k) { return this.attrs[k] ?? null; }
    replaceChildren(...children) { this.children = children; }
    focus() { doc.activeElement = this; }
  }
  for (const m of html.matchAll(/<[a-z][^>]*>/g)) {
    const attrs = Object.fromEntries([...m[0].matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(a => [a[1], a[2] ?? '']));
    if (attrs.id) nodes.set(attrs.id, new Element(attrs));
  }
  doc.getElementById = id => nodes.get(id) ?? null;
  doc.createElement = tag => { const node = new Element(); node.tagName = tag; created.push(node); return node; };
  return { doc, nodes, created, html, preview: nodes.get('fund-video-preview'), player: nodes.get('fund-video-player'), play: nodes.get('fund-video-play') };
}

test('initialization makes no iframe or remote request and preserves the working YouTube link', () => {
  const p = page(); initializeFundVideo(p.doc);
  assert.equal(p.created.length, 0);
  assert.equal(p.preview.hidden, false);
  assert.equal(p.player.hidden, true);
  assert.equal(p.play.getAttribute('href'), 'https://www.youtube.com/watch?v=2hp6CY_dW5c');
  assert.equal(p.play.getAttribute('role'), 'button');
  assert.equal(p.play.getAttribute('aria-controls'), 'fund-video-player');
  assert.doesNotMatch(read('fund-video.mjs'), /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie|innerHTML/);
});

test('an explicit click opens the supplied video in the privacy-enhanced player with controls and fullscreen', () => {
  const p = page(); initializeFundVideo(p.doc);
  assert.equal(p.play.fire('click').defaultPrevented, true);
  assert.equal(p.created.length, 1);
  const frame = p.player.children[0];
  const url = new URL(frame.getAttribute('src'));
  assert.equal(url.origin, 'https://www.youtube-nocookie.com');
  assert.equal(url.pathname, '/embed/2hp6CY_dW5c');
  assert.equal(url.searchParams.get('autoplay'), '1');
  assert.equal(url.searchParams.get('playsinline'), '1');
  assert.equal(url.searchParams.get('controls'), null); // YouTube's native controls remain enabled.
  assert.match(frame.getAttribute('title'), /Groen & Roozendaal fonds/);
  assert.equal(frame.getAttribute('allowfullscreen'), '');
  assert.equal(frame.getAttribute('referrerpolicy'), 'strict-origin-when-cross-origin');
  assert.equal(p.preview.hidden, true);
  assert.equal(p.player.hidden, false);
  assert.equal(p.doc.activeElement, frame);
  assert.match(p.nodes.get('fund-video-status').textContent, /speler is geopend/);
});

test('Space activates the enhanced button and repeat activation does not restart the player', () => {
  const p = page(); initializeFundVideo(p.doc); initializeFundVideo(p.doc);
  assert.equal(p.play.fire('keydown', 'Tab').defaultPrevented, false);
  assert.equal(p.created.length, 0);
  assert.equal(p.play.fire('keydown', ' ').defaultPrevented, true);
  const frame = p.player.children[0];
  p.play.fire('click');
  assert.equal(p.created.length, 1);
  assert.equal(p.player.children[0], frame);
});

test('missing markup and invalid video IDs leave the fallback link functional', () => {
  assert.doesNotThrow(() => initializeFundVideo({ getElementById() { return null; } }));
  for (const id of ['', 'https://example.com', '../../bad', '2hp6CY_dW5c?x=1']) {
    const p = page(); p.preview.dataset.youtubeId = id;
    initializeFundVideo(p.doc);
    assert.equal(p.play.getAttribute('role'), null);
    assert.equal(p.play.fire('click').defaultPrevented, false);
    assert.equal(p.created.length, 0);
  }
});

test('the preview is placed directly after the house fund and has a visible external fallback without JavaScript', () => {
  const p = page();
  assert.ok(p.html.indexOf('id="huisfonds"') < p.html.indexOf('id="huisfonds-toelichting"'));
  assert.ok(p.html.indexOf('id="huisfonds-toelichting"') < p.html.indexOf('id="beleggingsaanpak"'));
  const section = p.html.split('<section class="fund-video section-shell"')[1].split('</section>')[0];
  assert.doesNotMatch(section, /<iframe|<img|<video/);
  assert.match(section, /Bekijk op YouTube/);
  assert.match(section, /toelichting op het Groen &amp; Roozendaal fonds/);
  assert.equal([...section.matchAll(/href="https:\/\/www\.youtube\.com\/watch\?v=2hp6CY_dW5c"/g)].length, 2);
  assert.match(section, /href="privacy\.html#privacy-video"/);
  assert.match(read('src/pages/privacy.html'), /id="privacy-video"/);
});

test('the build publishes versioned video assets only on the investing page', () => {
  assert.match(read('beleggen.html'), /href="fund-video\.css\?v=[a-f0-9]{10}"/);
  assert.match(read('beleggen.html'), /src="fund-video\.mjs\?v=[a-f0-9]{10}"/);
  assert.doesNotMatch(read('index.html'), /src="fund-video/);
  assert.doesNotMatch(read('intranet.html'), /src="fund-video/);
});
