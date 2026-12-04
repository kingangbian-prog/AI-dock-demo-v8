/* PC AI Dock Demo7: task bookmark and reusable recipe, using synthetic records. */
(() => {
  'use strict';

  const storageKey = 'pc-ai-dock-demo7.weekly-report-draft';
  const title = '每周项目周报';
  const svg = {
    report: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6M9 16h6"/>',
    history: '<path d="M3 11a9 9 0 1 1 2.3 7M3 5v6h6m3-4v5l3 2"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    share: '<path d="M12 15V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    shield: '<path d="m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    x: '<path d="m6 6 12 12m0-12L6 18"/>',
    arrow: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    table: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16m-11 0v9m5-9v9"/>',
    chat: '<path d="M5 5h14v11H9l-4 4z"/><path d="M8 9h8m-8 4h5"/>'
  };
  const icon = (name, size = 20) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svg[name] + '</svg>';
  const badge = (label, tone = '') => '<span class="d7c-badge ' + tone + '">' + label + '</span>';
  const button = (label, action, style = '', symbol = '') => '<button type="button" class="d7c-button ' + style + '" data-d7c="' + action + '">' + (symbol ? icon(symbol, 17) : '') + label + '</button>';

  let dialog, page = 'menu', priorFocus, draftReady = false, timer;
  try { draftReady = localStorage.getItem(storageKey) === 'ready'; } catch {}
  const known = new Set(['menu', 'history', 'evidence', 'new', 'running', 'draft', 'older', 'share']);
  const panels = {
    menu: () => `
      <div class="d7c-hero"><div class="d7c-eyebrow">开始菜单 / 我的任务</div><h2 id="d7c-title">每周项目周报</h2><p>回到上次审过的版本，或沿用做法、用本周资料另做一份。</p><div class="d7c-tags">${badge('由 WorkBuddy 运行', 'blue')}${badge('按需运行 · 未设置定时')}</div></div>
      <div class="d7c-options">
        <button type="button" class="d7c-option" data-d7c="history"><span class="d7c-tile mint">${icon('history')}</span><strong>看上次</strong><small>11 月 27 日 · V2 · 已审阅</small><span class="d7c-chevron" aria-hidden="true">›</span></button>
        <button type="button" class="d7c-option" data-d7c="${draftReady ? 'draft' : 'new'}"><span class="d7c-tile">${icon('play')}</span><strong>${draftReady ? '看本周草稿' : '做本周'}</strong><small>${draftReady ? '12 月 4 日 · V1 · 待审阅' : '沿用模板，核对本周资料'}</small><span class="d7c-chevron" aria-hidden="true">›</span></button>
      </div>
      <div class="d7c-footer"><span class="d7c-muted">任务书签 · 只显示演示数据</span>${button('分享做法', 'share', 'quiet', 'share')}</div>`,
    history: () => `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">任务成果 / 已审阅版本</div><h2 id="d7c-title">联调项目周报</h2><div class="d7c-tags">${badge('11 月 27 日 · V2', 'blue')}${badge('已审阅', 'mint')}${badge('11 月 23 日–27 日')}</div></div>
      <div class="d7c-columns"><section class="d7c-content">
      <div class="d7c-notice">${icon('history',18)}这份周报是当时审过的 V2，不会随本周的新稿更新。</div>
      <h3>本周结论</h3><p>接口联调已完成 8/10 项；剩余两项待核对正式报价。</p>
      <h3>审阅备注</h3><div class="d7c-note"><strong>这张报价表只是内部估算，不能发给客户。</strong><small>11 月 27 日 16:24 保存</small></div>
      <div class="d7c-source">${icon('table')}<span><strong>联调报价表 · V2</strong><small>当时引用：第 18 行</small></span>${button('查看原依据', 'evidence', 'secondary')}</div>
      </section>${versions('history')}</div>`,
    evidence: () => `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">V2 的原依据 / 行级引用</div><h2 id="d7c-title">联调报价表 · V2</h2><div class="d7c-tags">${badge('第 18 行', 'blue')}${badge('审阅时的摘录', 'mint')}</div></div>
      <section class="d7c-content"><div class="d7c-notice">${icon('shield',18)}仅展示周报引用的示例摘录，不读取文件或刷新当前数据。</div>
      <div class="d7c-table-wrap"><table><thead><tr><th>行号</th><th>项目</th><th>金额</th><th>状态</th></tr></thead><tbody><tr><td>18</td><td>客户端联调服务</td><td>¥18,000</td><td>${badge('内部估算', 'amber')}</td></tr></tbody></table></div>
      <div class="d7c-note"><strong>审阅备注：估算不可用作正式报价。</strong><small>记录于 11 月 27 日 16:24 · 已审阅 V2</small></div></section>
      <div class="d7c-footer">${button('返回已审阅 V2','history','secondary','arrow')}</div>`,
    older: () => `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">任务成果 / 历史初稿</div><h2 id="d7c-title">联调项目周报</h2><div class="d7c-tags">${badge('11 月 27 日 · V1', 'blue')}${badge('历史初稿', 'amber')}</div></div>
      <div class="d7c-columns"><section class="d7c-content"><div class="d7c-notice">${icon('history',18)}这是上周初稿，不是已审阅的 V2。</div><h3>本周结论</h3><p>联调回归中；报价口径待复核。</p>${button('打开已审阅 V2','history','secondary')}</section>${versions('older')}</div>`,
    new: () => `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">新任务 / 手动开始</div><h2 id="d7c-title">生成本周项目周报</h2><p>11 月 30 日–12 月 4 日 · 由 WorkBuddy 运行</p></div>
      <section class="d7c-content"><div class="d7c-notice">${icon('report',18)}只沿用「进展 / 风险 / 下周事项」的栏目和引用要求，不复制上周正文。</div>
      <h3>这次用的资料</h3>
      <div class="d7c-source">${icon('table')}<span><strong>联调进展表</strong><small>联调项目 · 本周更新</small></span>${badge('示例资料', 'blue')}</div>
      <div class="d7c-source">${icon('chat')}<span><strong>联调群记录</strong><small>11 月 30 日–12 月 4 日</small></span>${badge('示例资料', 'blue')}</div>
      <p class="d7c-muted">只生成草稿，不覆盖上周版本，不会发送或设置定时。</p></section>
      <div class="d7c-footer"><span class="d7c-muted">${icon('shield',16)}演示中不会读取真实资料</span>${button('生成本周草稿','generate','primary','play')}</div>`,
    running: () => `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">新任务 / 生成中</div><h2 id="d7c-title">正在生成本周草稿</h2><p>模拟 WorkBuddy 汇总联调进展表与群记录。</p></div>
      <section class="d7c-content"><div class="d7c-progress" role="status" aria-label="模拟生成中"><div></div></div><p class="d7c-muted">这不影响上周审阅版，也不会发送。</p></section>
      <div class="d7c-footer">${button('取消生成','new','secondary')}</div>`,
    draft: () => draftReady ? `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">任务成果 / 本周草稿</div><h2 id="d7c-title">联调项目周报</h2><div class="d7c-tags">${badge('12 月 4 日 · V1', 'blue')}${badge('待审阅', 'amber')}${badge('11 月 30 日–12 月 4 日')}</div></div>
      <div class="d7c-columns"><section class="d7c-content">
       <div class="d7c-notice good">${icon('check',18)}本周草稿已保存到此演示。上周 V2 保留不变。</div>
       <div class="d7c-report-lines"><div><strong>进展</strong><span>接口联调完成 10/10 项，回归通过。<small>联调进展表 · 12 月 4 日</small></span></div><div><strong>风险</strong><span>正式报价仍待确认，内部估算不是对外口径。<small>联调群 · 12 月 4 日</small></span></div><div><strong>下周事项</strong><span>周一核对正式报价，再更新交付清单。<small>联调进展表 · 后续行动</small></span></div></div>
       <p class="d7c-muted">这是示例草稿，不代表已审阅或已发送。</p>
      </section>${versions('draft')}</div>` : panels.new(),
    share: () => `
      <div class="d7c-hero compact"><div class="d7c-eyebrow">任务书签 / 分享做法</div><h2 id="d7c-title">分享「每周项目周报」的做法</h2><p>同事可用自己的项目资料复用，不会收到你的周报或源文件。</p></div>
      <section class="d7c-content"><div class="d7c-source">${icon('report')}<span><strong>模板内容</strong><small>进展 / 风险 / 下周事项；每项附出处</small></span>${badge('包含', 'mint')}</div>
       <div class="d7c-source">${icon('table')}<span><strong>资料位置</strong><small>联调进展表、群记录都由接收者自行选择</small></span>${badge('留空', 'blue')}</div>
       <div class="d7c-notice">${icon('shield',18)}不包含历史结果、资料链接、权限、定时设置或 Artifact 状态。</div>
      </section><div class="d7c-footer"><span class="d7c-muted" id="d7c-export-status" aria-live="polite">仅保存模板，不直接发给任何人。</span>${button('下载做法模板','export','primary','share')}</div>`
  };
  function versions(active) {
    return '<aside class="d7c-versions" aria-label="版本记录"><h3>版本记录</h3>' +
      (draftReady ? version('12 月 4 日 · V1', '本周草稿 · 待审阅', 'draft', active) : '') +
      version('11 月 27 日 · V2', '上周已审阅', 'history', active) +
      version('11 月 27 日 · V1', '上周初稿', 'older', active) +
      '<small class="d7c-revision-help">本周与上周是不同任务运行，版本分别保留。</small></aside>';
  }
  function version(label, sub, action, active) {
    return '<button type="button" class="d7c-version' + (action === active ? ' selected' : '') + '" data-d7c="' + action + '"' + (action === active ? ' aria-current="true"' : '') + '><strong>' + label + '</strong><small>' + sub + '</small></button>';
  }
  function make() {
    dialog = document.createElement('dialog');
    dialog.className = 'demo7-clip';
    dialog.id = 'demo7-agent-clip-dialog';
    dialog.setAttribute('aria-labelledby', 'd7c-title');
    document.body.append(dialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) { close(); return; }
      const control = event.target.closest('[data-d7c]');
      if (!control || control.disabled) return;
      const action = control.dataset.d7c;
      if (action === 'close') close();
      else if (action === 'generate') generate();
      else if (action === 'export') downloadTemplate();
      else if (known.has(action)) go(action);
    });
    dialog.addEventListener('close', () => {
      if (timer) clearTimeout(timer);
      timer = undefined;
      try { if (priorFocus && priorFocus.isConnected) priorFocus.focus({preventScroll:true}); } catch {}
    });
  }
  function render() {
    dialog.innerHTML = '<div class="d7c-shell"><header class="d7c-header">' +
      (page === 'menu' ? '<span class="d7c-brand">' + icon('report',17) + ' Agent Clip</span>' : button('任务卡','menu','quiet','arrow')) +
      '<span class="d7c-top-label">我的任务</span><button type="button" class="d7c-close" data-d7c="close" aria-label="关闭 Agent Clip">' + icon('x',20) + '</button></header><div class="d7c-body">' + panels[page]() + '</div></div>';
    dialog.querySelector('.d7c-body').scrollTop = 0;
    const heading = dialog.querySelector('#d7c-title');
    heading.tabIndex = -1;
    if (dialog.open) heading.focus({preventScroll:true});
  }
  function go(mode) {
    if (timer && mode !== 'running') { clearTimeout(timer); timer = undefined; }
    page = mode === 'new' && draftReady ? 'draft' : mode;
    render();
  }
  function open(mode = 'menu') {
    if (!dialog) make();
    if (!dialog.open) priorFocus = document.activeElement;
    go(known.has(mode) && mode !== 'running' ? mode : 'menu');
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('#d7c-title').focus({preventScroll:true});
  }
  function close() { if (dialog && dialog.open) dialog.close(); }
  function generate() {
    if (timer || draftReady) return;
    go('running');
    timer = setTimeout(() => {
      timer = undefined;
      if (!dialog.open || page !== 'running') return;
      draftReady = true;
      try { localStorage.setItem(storageKey, 'ready'); } catch {}
      go('draft');
      window.dispatchEvent(new CustomEvent('demo7:clip-draft', {detail: {title, version: 'V1', status: '待审阅'}}));
    }, 850);
  }
  function downloadTemplate() {
    const method = {title, provider:'WorkBuddy', methodVersion:1, sections:['进展','风险','下周事项'], includeSourcePerItem:true,
      inputs:[{label:'项目进展表',source:null},{label:'本周沟通记录',source:null}], outputMode:'review-only'};
    const url = URL.createObjectURL(new Blob([JSON.stringify(method,null,2)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = '每周项目周报-做法模板.json';
    dialog.append(link); link.click(); link.remove();
    URL.revokeObjectURL(url);
    const status = dialog.querySelector('#d7c-export-status');
    if (status) status.textContent = '已发起下载 · 只包含做法和空白资料槽';
  }
  window.Demo7Clip = Object.freeze({open, close, hasDraft: () => draftReady});
})();
