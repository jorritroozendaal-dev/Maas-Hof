import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,root),'utf8');
test('all public page and shared-template links refer only to the two current calculators',()=>{
  for(const name of fs.readdirSync(new URL('src/pages/',root)).filter(n=>n.endsWith('.html')).map(n=>'src/pages/'+n).concat(['templates/footer.html','templates/header.html','templates/chat.html'])){
    const html=read(name);
    assert.doesNotMatch(html,/<a\b[^>]*href="(?:budgetplanner\.html|rekentools\.html#eerste-inzicht)/,name);
  }
  const tools=read('src/pages/rekentools.html');
  assert.deepEqual([...tools.matchAll(/<form\b[^>]*id="([^"]+)"/g)].map(m=>m[1]),['mortgage-form','box3-form']);
  assert.doesNotMatch(tools,/name="mortgage-mode"|id="goal"|id="budget-form"/);
  const legacy=read('src/pages/budgetplanner.html');assert.match(legacy,/noindex,follow/);assert.match(legacy,/url=rekentools\.html#box-3-berekenen/);
  assert.doesNotMatch(read('sitemap.xml'),/budgetplanner\.html/);
});
