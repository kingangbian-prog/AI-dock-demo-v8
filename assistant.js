/* Demo8 • sample interactions only, no messages sent or files modified. */
(() => {
'use strict';
const root=document.getElementById('demo7-assistant-root');
if(!root || root.dataset.mounted)return;
root.dataset.mounted='true';
const S={
 spark:'<path d="M12 2.8c1.2 5.1 4.1 8 9.2 9.2-5.1 1.2-8 4.1-9.2 9.2-1.2-5.1-4.1-8-9.2-9.2 5.1-1.2 8-4.1 9.2-9.2Z"/>',
 minus:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 right:'<path d="m9 6 6 6-6 6"/>', left:'<path d="m15 6-6 6 6 6"/>'};
const icon=(k,z=16)=>'<svg aria-hidden="true" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+S[k]+'</svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='pc-ai-dock-assistant-v8';
const state={collapsed:false,quote:false,draft:'',links:[],priority:true,watch:true,noted:false};
try{const cached=JSON.parse(localStorage.getItem(KEY)||'{}'); for(const k of Object.keys(state))if(Object.hasOwn(cached,k)&&typeof cached[k]===typeof state[k])state[k]=cached[k];if(!Array.isArray(state.links))state.links=[];}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}};
const scenes=[
 ['quote','我该交的','15:00 前，你要发正式报价','你答应今天给客户。手头的 V2 不能外发。','检查附件','为什么提醒？','amber'],
 ['chase','等别人交的','李工还没给确认结果','约好 14:30 给。「收到」不算确认。','看催办草稿','看原消息','amber'],
 ['meeting','开会前','15:30 联调会，先看这两点','不用翻记录。上次定了什么、今天要定什么。','看会前小抄','看上次纪要','blue'],
 ['files','找项目资料','这件事的资料，不用到处翻','报价、纪要、排期都找到了。版本也在。','一键关联','看资料历史','teal'],
 ['people','重要的人交办','王总要的是风险清单，不是周报','这份清单影响今天的评审决定。','去做风险清单','为什么排前面？','violet'],
 ['insight','我最近关注','先别放行：低配机还没测','一篇新评测提醒：低配机的续航不能照搬高配。','看依据和建议','不再关注这件事','violet']
];
const files=['正式报价表 V3','12 月 2 日联调纪要','12 月 4 日排期表'];
const btn=(action,label,type='sub')=>'<button type="button" class="d8-btn '+type+'" data-pa="'+action+'">'+esc(label)+'</button>';
const glyph=(action,label,k)=>'<button type="button" class="d8-icon-btn" data-pa="'+action+'" title="'+label+'" aria-label="'+label+'">'+icon(k)+'</button>';
const actions=(...all)=>'<div class="d8-actions">'+all.join('')+'</div>';
const fact=(label,value)=>'<div class="d8-fact"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
const head=(s,title=s[2],line=s[3])=>'<span class="d8-tag '+s[6]+'">'+esc(s[1])+'</span><h3 id="d8-dialog-title" tabindex="-1">'+esc(title)+'</h3>'+(line?'<p class="d8-lead">'+esc(line)+'</p>':'');
root.innerHTML='<section class="d7a-card d8-glass" aria-labelledby="d8-label"><header class="d8-card-header"><span class="d8-mark">'+icon('spark',17)+'</span><h2 id="d8-label">个人工作助手</h2><span class="d8-sample">示例</span>'+glyph('collapse','收起助手','minus')+'</header><div class="d8-note"><p class="d8-now"><i></i><span id="d8-now"></span></p><p class="d8-keyline" id="d8-focus"></p><p class="d8-support" id="d8-support"></p></div>'+actions(btn('quote','去处理','primary'),btn('all','看全部'))+'</section>'+
  '<button type="button" class="d8-capsule d8-glass" hidden aria-label="展开个人工作助手" aria-expanded="false" data-pa="expand"><i></i><strong>助手</strong><span id="d8-capsule-count">1 件待办</span>'+icon('left')+'</button>'+
  '<dialog class="d8-dialog d8-glass" aria-labelledby="d8-dialog-title"><header class="d8-bar"><span class="d8-mark">'+icon('spark',15)+'</span><strong>个人工作助手</strong><span class="d8-bar-spacer"></span><button type="button" class="d8-back" data-pa="back">返回全部</button>'+glyph('close','关闭助手详情','close')+'</header><div class="d8-content"></div></dialog><p class="d8-sr" role="status" aria-live="polite"></p>';
const q=s=>root.querySelector(s), card=q('.d7a-card'), cap=q('.d8-capsule'), dlg=q('.d8-dialog'), content=q('.d8-content'), go=q('button[data-pa="quote"]');
let route='all', returning=null;
function notify(s){q('.d8-sr').textContent=s;}
function drawCard(){
 root.classList.toggle('d8-collapsed',state.collapsed);
 card.hidden=state.collapsed;cap.hidden=!state.collapsed;
 q('#d8-now').textContent=state.quote?'下一件事':'快到时间了';
 q('#d8-focus').textContent=state.quote?'15:30 联调会，先看这两点':'15:00 前，你要发正式报价';
 q('#d8-support').textContent=state.quote?'报价草稿已备好，未发送。':'别发 V2，那是内部估算。';
 q('#d8-capsule-count').textContent=state.quote?'会前小抄':'1 件待办';
 go.dataset.pa=state.quote?'meeting':'quote';
 go.textContent=state.quote?'看小抄':'去处理';
}
drawCard();
function summary(){
 const headlines=['15:00 前发正式报价',state.draft?'催办草稿已保存，未发送':'李工还没给确认结果','15:30 联调会怎么准备',state.links.length?'已关联 '+state.links.length+' 份资料':'把报价、纪要、排期放一起',state.priority?'王总要风险清单，不是周报':'王总的交办已调回普通',state.watch?'先别放行：低配机还没测':'已关闭这项提醒'];
 return '<h3 id="d8-dialog-title" tabindex="-1">先做这件，其他按需看</h3><div class="d8-lines">'+scenes.map((s,i)=>'<button type="button" data-pa="'+s[0]+'" class="d8-line"><span>'+s[1]+'</span><strong>'+esc(headlines[i])+'</strong>'+icon('right')+'</button>').join('')+'</div>';
}
function sceneRows(id){
 switch(id){
 case 'quote': return fact('你答应的','“今天 15:00 前发正式报价。”')+fact('现在找到的',state.quote?'V3 已放到模拟草稿，仍未发送。':'V2 是内部估算；正式版 V3 待你核对。');
 case 'chase': return fact('等的是什么','正式报价能不能对外，不是要一句「收到」。')+fact('怎么催',state.draft?'已经有一份草稿，没发。':'只问预计时间，不抄送、不施压。');
 case 'meeting': return fact('上次定了','先联调核心接口，验收口径单独确认。')+fact('今天要定','数据范围谁确认？什么时候进入验收？');
 case 'files': return fact('建议加到联调项目','报价表 V3、联调纪要、排期。')+fact('别把旧版当新版','V2 是当时审过的估算；V3 是现在找到的新版。');
 case 'people': return fact('原话','“14:50 前发三个风险和各自负责人。”')+fact('凭什么排前面',state.priority?'王总是本次评审拍板人，没这份清单就不能定。':'你已把这条设为普通。');
 case 'insight': return fact('被漏掉的','我们的报告也只测了插电高配。低配待机还未知。')+fact('建议怎么选','先小范围开，补测低配机，再决定全量。');
 }
}
function source(id,s){
 if(id==='quote')return head(s,'为什么提醒你？','')+fact('联调项目群 · 12 月 3 日 17:42','你答应今天 15:00 前给客户发正式报价。')+fact('提醒条件','快到时间了，草稿里还没确认对外版。');
 if(id==='chase')return head(s,'群消息原文','')+fact('李工 · 13:56','“收到，14:30 给正式确认。”')+fact('截至 14:42','只看到“收到”，未找到确认结果。');
 if(id==='meeting')return head(s,'12 月 2 日联调纪要','')+fact('上次的结论','先测两条核心接口。数据范围和验收人留到下次定。');
 if(id==='files')return head(s,'报价表版本','')+fact('V3 · 12 月 4 日更新','待你核对对外审批。')+fact('V2 · 11 月 27 日审阅','当时审过的内部估算，不可外发。')+actions(btn('reviewed','打开上周审阅版','primary'));
 if(id==='people')return head(s,'为什么排在前面？','不因为职位高就自动置顶。')+fact('系统看到的','会议邀请列王总为本次评审拍板人；原话要求 14:50 前给清单。')+actions(btn('adjust-priority',state.priority?'调回普通':'恢复优先','primary'));
 return head(s,state.watch?'不再关注这件事？':'已关闭这项提醒','不会删除任务、资料或历史。')+actions(btn('adjust-watch',state.watch?'关闭提醒':'重新关注','primary'));
}
function detail(id,s){
 if(id==='quote')return head(s,'先核对 V3，再准备发','V2 是内部估算，不能用。')+fact('附件候选','V3 正式报价 · 演示审批记录：可对外。')+fact('仍由你决定','只把附件放到演示草稿，不替你发。')+actions(btn('save-quote',state.quote?'返回事项':'选 V3 放进草稿','primary'));
 if(id==='chase')return head(s,'李工，几点能给正式确认？','收件人：李工。只是草稿，不会发消息。')+'<label class="d8-field" for="d8-draft">催办草稿</label><textarea id="d8-draft" rows="4" maxlength="1200">'+esc(state.draft||'李工，方便确认一下正式报价预计几点能发吗？如果今天来不及，我可以先和客户对齐时间。谢谢！')+'</textarea>'+actions(btn('save-draft','保存草稿','primary'));
 if(id==='meeting')return head(s,'联调会 · 15:30','开会前只看这三条。')+fact('上次','先联调两条核心接口。')+fact('现在','两条都已测完，等待客户确认数据范围。')+fact('会上要定','验收人和验收日期。')+actions(btn('meeting-source','看上次纪要'));
 if(id==='files')return head(s,'把资料放到联调项目','保存的是链接，不复制文件、不改权限。')+'<fieldset class="d8-picker"><legend>选要关联的资料</legend>'+files.map((f,i)=>'<label><input type="checkbox" value="'+i+'" '+(!state.links.length||state.links.includes(i)?'checked':'')+'> '+f+'</label>').join('')+'</fieldset>'+actions(btn('save-links','关联选中资料','primary'),btn('files-source','看资料历史'));
 if(id==='people')return head(s,'先写这三个风险','14:50 前给王总。清单是草稿，不会发送。')+fact('风险 1','正式报价未核对 · 负责人：李工')+fact('风险 2','客户数据范围待定 · 负责人：小陈')+fact('风险 3','验收日期未定 · 负责人：项目负责人');
 return head(s,'先小范围开，别直接全量','外部新消息与项目数据放在一起看。')+fact('外部评测 · 示例','低配机的后台耗电表现，不能拿插电高配来替代。')+fact('对照你在看的报告','你们的续航报告 V4 只测了插电高配。低配待机还没数据。')+actions(btn('save-insight',state.noted?'已记下建议':'记下建议','primary'));
}
function viewed(code){
 const parts=code.split('-'), kind=parts[1], id=parts[0], s=scenes.find(x=>x[0]===id);
 if(!s&&code!=='all')return;
 route=code;
 q('.d8-back').hidden=code==='all';
 q('.d8-back').textContent=kind?'返回事项':'返回全部';
 content.innerHTML=code==='all'?summary():kind==='detail'?detail(id,s):kind==='source'?source(id,s):
 head(s)+sceneRows(id)+actions(btn(id+'-detail',s[4],'primary'),btn(id+'-source',s[5]));
 if(!dlg.open){returning=document.activeElement;dlg.showModal();}
 content.scrollTop=0;content.querySelector('h3').focus({preventScroll:true});
}
dlg.addEventListener('close',()=>{if(returning instanceof HTMLElement&&returning.offsetParent)returning.focus();returning=null;});
root.addEventListener('click',e=>{
 if(e.target===dlg){dlg.close();return;}
 const b=e.target.closest('[data-pa]');if(!b||!root.contains(b))return;
 const a=b.dataset.pa;
 if(a==='collapse'||a==='expand'){
  state.collapsed=a==='collapse';persist();drawCard();(state.collapsed?cap:q('[data-pa="collapse"]')).focus();return;
 }
 if(a==='close')return dlg.close();
 if(a==='back')return viewed(route.includes('-')?route.split('-')[0]:'all');
 if(a==='reviewed'){if(typeof window.Demo7Clip?.open==='function'){dlg.close();window.Demo7Clip.open('history');}return;}
 if(a==='save-quote'){state.quote=true;persist();drawCard();notify('V3 已放到演示草稿，未发送');return viewed('quote');}
 if(a==='save-draft'){
  const area=q('#d8-draft');
  if(!area.value.trim()){area.setCustomValidity('请先写一句催办内容');area.reportValidity();area.addEventListener('input',()=>area.setCustomValidity(''),{once:true});return;}
  state.draft=area.value.trim();persist();notify('草稿已保存，未发送');return viewed('chase');
 }
 if(a==='save-links'){
  const select=[...content.querySelectorAll('input:checked')].map(n=>Number(n.value));
  if(!select.length){const box=content.querySelector('input');box.setCustomValidity('先选一份资料');box.reportValidity();box.addEventListener('change',()=>box.setCustomValidity(''),{once:true});return;}
  state.links=select;persist();notify('已关联 '+select.length+' 份资料');viewed('files');
  content.querySelector('h3').textContent='已关联 '+select.length+' 份资料';return;
 }
 if(a==='adjust-priority'){state.priority=!state.priority;persist();notify(state.priority?'已恢复优先':'已调回普通');return viewed('people');}
 if(a==='adjust-watch'){state.watch=!state.watch;persist();notify(state.watch?'已重新关注':'已关闭提醒');return viewed('insight-source');}
 if(a==='save-insight'){state.noted=true;persist();notify('已记下建议');b.textContent='已记下建议';b.disabled=true;return;}
 viewed(a);
});
window.Demo8Assistant={open:viewed};
})();
