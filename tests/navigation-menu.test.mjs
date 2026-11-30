import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code = fs.readFileSync(new URL('../navigation-menu.js', import.meta.url), 'utf8');
function load(count=2) {
  const make=()=>({listeners:{},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},fire(type,event={}){for(const fn of this.listeners[type]??[])fn(event)}});
  const groups=Array.from({length:count},()=>{
    const group=make();group.open=false;group.summary=make();group.link=make();group.summary.owner=group;group.link.owner=group;
    group.summary.focus=()=>{doc.activeElement=group.summary};
    group.contains=node=>node===group||node?.owner===group;
    group.querySelectorAll=()=>[group.link];group.querySelector=()=>group.summary;return group;
  });
  const doc=make();doc.activeElement=null;doc.querySelectorAll=()=>groups;
  const toggle=make();doc.querySelector=()=>toggle;const media=make();
  vm.runInNewContext(code,{document:doc,window:{matchMedia:()=>media}});
  return {groups,doc,toggle,media};
}
test('opening one submenu closes the other without replacing native disclosure behavior',()=>{
  const {groups:[a,b]}=load();a.open=true;b.open=true;b.fire('toggle');
  assert.equal(a.open,false);assert.equal(b.open,true);
  b.open=false;b.fire('toggle');assert.equal(b.open,false);
});
test('Escape closes a submenu and returns keyboard focus to its own summary',()=>{
  const {groups:[a],doc}=load();a.open=true;doc.activeElement=a.link;let prevented=false;
  doc.fire('keydown',{key:'Escape',preventDefault(){prevented=true}});
  assert.equal(a.open,false);assert.equal(doc.activeElement,a.summary);assert.equal(prevented,true);
});
test('inside pointer and internal focus keep a submenu open; leaving closes it',()=>{
  const {groups:[a],doc}=load();a.open=true;doc.fire('pointerdown',{target:a.link});assert.equal(a.open,true);
  a.fire('focusout',{relatedTarget:a.link});assert.equal(a.open,true);
  a.fire('focusout',{relatedTarget:{}});assert.equal(a.open,false);
  a.open=true;doc.fire('pointerdown',{target:{}});assert.equal(a.open,false);
});
test('navigation, mobile menu toggling and responsive changes close stale submenus',()=>{
  const {groups:[a,b],toggle,media}=load();a.open=true;a.link.fire('click');assert.equal(a.open,false);
  b.open=true;toggle.fire('click');assert.equal(b.open,false);
  a.open=true;media.fire('change');assert.equal(a.open,false);
});
test('shared menu script is harmless if no disclosure navigation is present',()=>{
  assert.doesNotThrow(()=>load(0));
});
