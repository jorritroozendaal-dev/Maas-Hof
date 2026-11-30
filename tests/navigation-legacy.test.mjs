import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../navigation.js',import.meta.url),'utf8');
function load(href) {
  const url=new URL(href);let replaced;const listeners={};
  const location={pathname:url.pathname,hash:url.hash,href,replace(value){replaced=value}};
  vm.runInNewContext(code,{location,URL,window:{addEventListener(type,fn){listeners[type]=fn}}});
  return {replaced,listeners};
}
test('bookmarks for all four team stories reach the new profile and retain the current version',()=>{
  for(const person of ['jorrit-roozendaal','megan-breumelhof','lars-groen','wessel-stolk']) {
    const result=load(`https://jorritroozendaal-dev.github.io/Maas-Hof/over-ons.html?v=current#${person}`);
    assert.equal(result.replaced,`https://jorritroozendaal-dev.github.io/Maas-Hof/team.html?v=current#${person}`);
  }
});
test('old mission links redirect while business information and normal About visits stay on the overview',()=>{
  assert.match(load('https://example.com/Maas-Hof/over-ons.html#onze-overtuiging').replaced,/missie-visie-strategie.html#onze-overtuiging$/);
  assert.equal(load('https://example.com/Maas-Hof/over-ons.html#bedrijfsinformatie').replaced,undefined);
  assert.equal(load('https://example.com/Maas-Hof/over-ons.html').replaced,undefined);
  assert.equal(load('https://example.com/Maas-Hof/over-ons.html#over-ons').replaced,undefined);
});
test('old homepage links still reach calculators and the customer journey without loops',()=>{
  assert.equal(load('https://example.com/Maas-Hof/#over-ons').replaced,'https://example.com/Maas-Hof/over-ons.html');
  assert.equal(load('https://example.com/Maas-Hof/index.html#hypotheek-berekenen').replaced,'https://example.com/Maas-Hof/rekentools.html#hypotheek-berekenen');
  assert.equal(load('https://example.com/Maas-Hof/index.html#onze-aanpak').replaced,'https://example.com/Maas-Hof/werkwijze.html#onze-aanpak');
});
