import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const script=fs.readFileSync(new URL('../assistant.js',import.meta.url),'utf8');
function core(store=new Map()){
 class El {
  constructor(){this.dataset={};this.hidden=false;this.open=false;this.textContent='';this.value='';this.offsetParent={};this.checked=[];this.events={};}
  focus(){document.activeElement=this}
  addEventListener(k,f){this.events[k]=f}
  setCustomValidity(v){this.validity=v}
  reportValidity(){this.reported=true}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  closest(){return this}
 }
 const pool=new Map(), get=s=>{if(!pool.has(s))pool.set(s,new El());return pool.get(s);};
 const root=get('root');root.contains=()=>true;root.classList={toggle:(key,val)=>{root[key]=val}};root.querySelector=get;
 const content=get('.d8-content');content.querySelector=get;content.querySelectorAll=()=>content.checked;
 const document={getElementById:()=>root,activeElement:null};let history;
 const window={Demo7Clip:{open:s=>history=s}};
 vm.runInNewContext(script,{document,window,HTMLElement:El,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
 const click=a=>{let b=a==='actual close'?get('.d8-dialog'):new El();b.dataset.pa=a;root.events.click({target:b});return b};
 return {root,click,get,content,store,history:()=>history,document};
}
test('desktop focus, collapse into the capsule, restore, and retain tucked state across reload',()=>{
 const m=core();assert.match(m.get('#d8-focus').textContent,/15:00/);
 m.click('collapse');assert.equal(m.get('.d7a-card').hidden,true);assert.equal(m.get('.d8-capsule').hidden,false);
 assert.equal(m.document.activeElement,m.get('.d8-capsule'));assert.equal(core(m.store).get('.d8-capsule').hidden,false);
 m.click('expand');assert.equal(m.get('.d7a-card').hidden,false);assert.equal(m.get('.d8-capsule').hidden,true);
});
test('six scenarios, source links and back navigation open through one assistant surface',()=>{
 const m=core();m.click('all');assert.equal((m.content.innerHTML.match(/class="d8-line"/g)||[]).length,6);
 for(const k of ['quote','chase','meeting','files','people','insight']){
  m.click(k);assert.equal(m.get('.d8-dialog').open,true);assert.match(m.content.innerHTML,new RegExp(k+'-detail'));
  m.click(k+'-detail');assert.match(m.content.innerHTML,/d8-dialog-title/);
  m.click('back');assert.match(m.content.innerHTML,new RegExp(k+'-source'));
  m.click(k+'-source');assert.match(m.content.innerHTML,/d8-dialog-title/);
  m.click('back');m.click('back');assert.match(m.content.innerHTML,/其他按需看/);
 }
});
test('actions change only demo state: quote preparation, draft, file association and read-only history',()=>{
 const m=core();m.click('quote-detail');m.click('save-quote');assert.match(m.get('#d8-focus').textContent,/15:30/);
 m.click('chase-detail');const area=m.get('#d8-draft');area.value='';m.click('save-draft');assert.equal(area.reported,true);
 area.value='<好，请回复>';m.click('save-draft');m.click('chase-detail');assert.match(m.content.innerHTML,/&lt;好，请回复&gt;/);
 m.click('files-detail');m.content.checked=[{value:'0'},{value:'2'}];m.click('save-links');
 assert.equal(m.get('h3').textContent,'已关联 2 份资料');
 m.click('files-source');m.click('reviewed');assert.equal(m.history(),'history');
 m.click('people-source');m.click('adjust-priority');assert.match(m.content.innerHTML,/普通/);
 m.click('insight-source');m.click('adjust-watch');assert.match(m.content.innerHTML,/已关闭这项提醒/);
 const state=JSON.parse(m.store.get('pc-ai-dock-assistant-v8'));assert.deepEqual(state.links,[0,2]);assert.equal(state.quote,true);assert.equal(state.watch,false);
});
