import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { decodeIntranetDocument } from '../intranet-crypto.mjs';
const source=fs.readFileSync(new URL('../intranet.mjs',import.meta.url),'utf8').replace(/^const \{ decryptIntranet, decodeIntranetDocument \} = await import[^\n]*\n/m,'');
class Element{
  constructor(tagName){this.tagName=tagName;this.hidden=false;this.value='';this.listeners={};this.attrs={};this.children=[];}
  addEventListener(t,fn){this.listeners[t]=fn} reportValidity(){return true}
  setAttribute(k,v){this.attrs[k]=v} removeAttribute(k){delete this.attrs[k]}
  replaceChildren(...children){this.children=children} focus(){this.focused=true}
  append(...children){this.children.push(...children)}
}
function load(decrypt){
  const ids=['intranet-login','intranet-password','intranet-error','intranet-private','intranet-content','intranet-lock'];
  const elements=Object.fromEntries(ids.map(id=>['#'+id,new Element()]));
  const submit=new Element();elements['#intranet-login'].querySelector=()=>submit;
  elements['#intranet-private'].hidden=true;
  const events={},blobs=new Map(),created=[],revoked=[],requests=[];let timer;
  class ObjectURL extends URL {
    static createObjectURL(blob){const url='blob:https://example.test/'+(created.length+1);created.push(url);blobs.set(url,blob);return url;}
    static revokeObjectURL(url){revoked.push(url);blobs.delete(url);}
  }
  const document={querySelector:s=>elements[s],createElement:tag=>new Element(tag)};
  // Only the module URL needs adapting for the VM; no production logic changes.
  const code=source.replace('import.meta.url',"'https://example.test/intranet.mjs?v=fixture-build'");
  vm.runInNewContext(code,{document,decryptIntranet:decrypt,decodeIntranetDocument,Blob,fetch:async(url,options)=>{requests.push({url:String(url),cache:options.cache});return {ok:true,json:async()=>({})};},URL:ObjectURL,window:{addEventListener:(type,fn)=>events[type]=fn},setTimeout:fn=>(timer=fn,1),clearTimeout(){}});
  return {elements,submit,events,blobs,created,revoked,requests,timeout:()=>timer()};
}
test('login fails closed, successful decryption clears password, and lock removes readable content',async()=>{
  const app=load(async(_p,password)=>{if(password!=='fixture-only')throw new Error();return {title:'Private fixture',intro:'Internal text',sections:[]}});
  const form=app.elements['#intranet-login'],input=app.elements['#intranet-password'],panel=app.elements['#intranet-private'],content=app.elements['#intranet-content'];
  input.value='wrong';await form.listeners.submit({preventDefault(){}});
  assert.equal(panel.hidden,true);assert.equal(content.children.length,0);assert.equal(input.value,'');
  input.value='fixture-only';await form.listeners.submit({preventDefault(){}});
  assert.equal(panel.hidden,false);assert.equal(form.hidden,true);assert.equal(input.value,'');assert.equal(content.children[0].textContent,'Private fixture');
  app.timeout();assert.equal(panel.hidden,true);assert.equal(content.children.length,0);assert.equal(form.hidden,false);
});
test('navigation away cancels a pending unlock and cannot restore decrypted content on back navigation',async()=>{
  let resolve,start;
  const started=new Promise(r=>start=r);
  const app=load(()=>{start();return new Promise(r=>resolve=r)});
  const form=app.elements['#intranet-login'];app.elements['#intranet-password'].value='fixture-only';
  const pending=form.listeners.submit({preventDefault(){}});await started;
  app.events.pagehide();resolve({title:'Late content',intro:'Should not appear',sections:[]});await pending;
  app.events.pageshow({persisted:true});
  assert.equal(app.elements['#intranet-private'].hidden,true);assert.equal(app.elements['#intranet-content'].children.length,0);assert.equal(app.submit.disabled,false);
  assert.equal(app.created.length,0);
});

const originalBytes=Buffer.from([80,75,3,4,0,255,128,65]);
const fixtureDocument={title:'Fixture canvas',filename:'Fixture canvas.docx',type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',size:originalBytes.length,data:originalBytes.toString('base64')};
const privateContent={title:'Private fixture',intro:'Internal text',sections:[],documents:[fixtureDocument]};
test('document links exist only after unlock, download original bytes, and are revoked when locked',async()=>{
  const app=load(async(_payload,password)=>{if(password!=='fixture-only')throw new Error();return privateContent;});
  const form=app.elements['#intranet-login'];
  assert.equal(app.created.length,0);
  app.elements['#intranet-password'].value='wrong';await form.listeners.submit({preventDefault(){}});
  assert.equal(app.created.length,0);
  app.elements['#intranet-password'].value='fixture-only';await form.listeners.submit({preventDefault(){}});
  const documents=app.elements['#intranet-content'].children.at(-1),card=documents.children[1],link=card.children[2];
  assert.equal(card.children[0].textContent,'Fixture canvas');
  assert.equal(link.attrs.download,'Fixture canvas.docx');
  const blob=app.blobs.get(link.attrs.href);
  assert.equal(blob.type,fixtureDocument.type);
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()),originalBytes);
  assert.deepEqual(app.requests.at(-1),{url:'https://example.test/intranet-payload.json?v=fixture-build',cache:'no-store'});
  app.timeout();
  assert.deepEqual(app.revoked,[link.attrs.href]);assert.equal(app.blobs.size,0);
  assert.equal(app.elements['#intranet-content'].children.length,0);
  assert.equal(app.elements['#intranet-private'].hidden,true);
});
test('manual lock and navigation revoke every document URL before another unlock',async()=>{
  const app=load(async()=>privateContent);
  for(const close of [()=>app.elements['#intranet-lock'].listeners.click(),()=>app.events.pagehide(),()=>app.events.pageshow({persisted:true})]){
    app.elements['#intranet-password'].value='fixture-only';await app.elements['#intranet-login'].listeners.submit({preventDefault(){}});
    assert.equal(app.blobs.size,1);
    close();assert.equal(app.blobs.size,0);assert.equal(app.elements['#intranet-content'].children.length,0);
  }
  assert.equal(app.created.length,3);assert.deepEqual(app.revoked,app.created);
});
test('an invalid attachment keeps the page locked and revokes URLs already created in that attempt',async()=>{
  const app=load(async()=>({...privateContent,documents:[fixtureDocument,{...fixtureDocument,size:999}]}));
  app.elements['#intranet-password'].value='fixture-only';await app.elements['#intranet-login'].listeners.submit({preventDefault(){}});
  assert.equal(app.created.length,1);assert.deepEqual(app.revoked,app.created);assert.equal(app.blobs.size,0);
  assert.equal(app.elements['#intranet-private'].hidden,true);assert.equal(app.elements['#intranet-login'].hidden,false);
  assert.equal(app.elements['#intranet-content'].children.length,0);assert.equal(app.submit.disabled,false);
  assert.equal(app.elements['#intranet-password'].value,'');
});
