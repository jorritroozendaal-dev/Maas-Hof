import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initializeBox3Tool} from '../box3-tool.mjs';
const html=fs.readFileSync(new URL('../src/pages/rekentools.html',import.meta.url),'utf8');
function app(){
  const nodes=new Map(),doc={activeElement:null};
  class Element{
    constructor(attrs){this.attrs=attrs;this.id=attrs.id;this.value=attrs.value??'';this.checked='checked' in attrs;this.disabled='disabled' in attrs;this.hidden='hidden' in attrs;this.listeners={};this.textContent='';}
    addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
    fire(type){const e={defaultPrevented:false,preventDefault(){this.defaultPrevented=true}};for(const fn of this.listeners[type]??[])fn(e);return e;}
    setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}focus(){doc.activeElement=this}
    scrollIntoView(options){this.scrollOptions=options}
  }
  for(const match of html.matchAll(/<[a-z][^>]*\bid="[^"]+"[^>]*>/g)){
    const attrs=Object.fromEntries([...match[0].matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(m=>[m[1],m[2]??'']));
    nodes.set(attrs.id,new Element(attrs));
  }
  doc.getElementById=id=>nodes.get(id)??null;
  const outputs=[...nodes.values()].filter(e=>'data-box3-output' in e.attrs);
  nodes.get('box3-results').querySelectorAll=()=>outputs;
  nodes.get('box3-form').reset=()=>{for(const name of ['savings','investments','debts'])nodes.get('box3-'+name).value='';nodes.get('box3-partner').checked=false;};
  initializeBox3Tool(doc);
  return {nodes,doc,outputs,form:nodes.get('box3-form'),set(name,value){nodes.get('box3-'+name).value=String(value);nodes.get('box3-form').fire('input');},text(id){return nodes.get(id).textContent.replaceAll('\u00a0',' ');}};
}
test('box 3 starts without a fabricated result and rejects an entirely empty form',()=>{
  const a=app();assert.equal(a.nodes.get('box3-results').hidden,true);assert.equal(a.nodes.get('box3-submit').disabled,false);
  assert.equal(a.form.fire('submit').defaultPrevented,true);assert.equal(a.nodes.get('box3-error').hidden,false);assert.equal(a.doc.activeElement.id,'box3-savings');
  a.set('savings',0);a.form.fire('submit');assert.equal(a.text('box3-tax'),'€ 0');assert.equal(a.nodes.get('box3-results').hidden,false);
});
test('savings and a fiscal partner produce joint results without doubling entered assets',()=>{
  const a=app();a.set('savings','150.000');a.form.fire('submit');assert.equal(a.text('box3-tax'),'€ 418');assert.equal(a.text('box3-exemption'),'€ 59.357,00');
  assert.equal(a.nodes.get('box3-results').scrollOptions.block,'start');
  a.nodes.get('box3-partner').checked=true;a.form.fire('change');assert.equal(a.nodes.get('box3-results').hidden,true);assert.equal(a.nodes.get('box3-partner-note').hidden,false);
  a.form.fire('submit');assert.equal(a.text('box3-tax'),'€ 144');assert.equal(a.text('box3-net-assets'),'€ 150.000,00');assert.equal(a.text('box3-exemption'),'€ 118.714,00');assert.match(a.text('box3-result-scope'),/samen/);
});
test('invalid optional debts expand the field and edits invalidate all prior output',()=>{
  const a=app();a.set('savings','150000');a.set('investments','275000');a.set('debts','100000');a.form.fire('submit');
  assert.equal(a.text('box3-tax'),'€ 4.668');assert.equal(a.text('box3-deductible-debts'),'€ 96.200,00');
  a.set('debts','-10');assert.equal(a.nodes.get('box3-results').hidden,true);assert.ok(a.outputs.every(e=>e.textContent===''));
  a.form.fire('submit');assert.equal(a.nodes.get('box3-debt-details').open,true);assert.equal(a.doc.activeElement.id,'box3-debts');assert.equal(a.nodes.get('box3-debts').attrs['aria-invalid'],'true');
});
test('clearing removes amounts, partner choice, derived values and announcements about previous tax',()=>{
  const a=app();a.set('investments','100000');a.nodes.get('box3-partner').checked=true;a.form.fire('submit');
  a.nodes.get('box3-clear').fire('click');
  assert.equal(a.nodes.get('box3-investments').value,'');assert.equal(a.nodes.get('box3-partner').checked,false);assert.ok(a.outputs.every(e=>e.textContent===''));
  assert.equal(a.nodes.get('box3-results').hidden,true);assert.equal(a.doc.activeElement.id,'box3-savings');assert.match(a.text('box3-announcement'),/gewist/);
});
test('the fixed model is labelled in another browser year and input has no storage or forwarding',()=>{
  const OriginalDate=globalThis.Date;
  try{globalThis.Date=class extends OriginalDate{getFullYear(){return 2027}};assert.equal(app().nodes.get('box3-year-note').hidden,false);}finally{globalThis.Date=OriginalDate;}
  const source=fs.readFileSync(new URL('../box3-tool.mjs',import.meta.url),'utf8');assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie|innerHTML/);
  assert.doesNotThrow(()=>initializeBox3Tool({getElementById(){return null}}));
});
