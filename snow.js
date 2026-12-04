/* Demo8 Snowhush-inspired treatment, original Canvas implementation. */
(() => {
  'use strict';
  if (document.getElementById('demo7-snow-layer')) return;
  const c = document.createElement('canvas');
  c.id = 'demo7-snow-layer';
  c.setAttribute('aria-hidden', 'true');
  const toggle = document.createElement('button');
  toggle.id = 'demo7-snow-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', '桌面飘雪效果');
  toggle.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8.8 4.8 12 8l3.2-3.2m3 3.1-1.1 4.4 4.4 1.1m-3.3 2.7-4.4-1.1-1.1 4.4m-.7 2.3-3.2-3.2-3.2 3.2M5.9 16.1 7 11.7 2.6 10.6m3.3-2.7 4.4 1.1 1.1-4.4"/></svg><span>飘雪</span>';
  document.body.append(c, toggle);
  const ctx = c.getContext('2d');
  if (!ctx) { toggle.disabled = true; toggle.title = '当前浏览器未启用画布'; return; }
  const key = 'pc-ai-dock-demo8-snow-v1';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const look = [
    ['dock', '#dock-mount > .dock', 22], ['assistant', '#demo7-assistant-root .d7a-card:not([hidden]), #demo7-assistant-root .d8-capsule:not([hidden])', 23],
    ['window', '.window-stage > .window', 15], ['launcher','.launcher',17]
  ];
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  let W = 1, H = 1, flakes = [], edges = [], raf = 0, last = 0, surveyAt = 0;
  const piles = new Map();
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (seed, n) => {
    const x = Math.sin((seed + n * 23.15) * 91.733) * 41758.5453;
    return x - Math.floor(x);
  };
  function addFlake(initial) {
    const r = rand(.72, 2.65);
    return { x: rand(1, W), y: initial ? rand(42, H) : rand(36, 43), v: rand(17, 32) + r * 7, dx: rand(-13, 14), r, phase: rand(0, 6.28), opacity: rand(.36, .82), crystal: r > 2.41 && Math.random() < .48 };
  }
  function resize() {
    const w0 = W, h0 = H;
    W = Math.max(1, innerWidth); H = Math.max(1, innerHeight);
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const f of flakes) { f.x = f.x / w0 * W; f.y = Math.max(39, f.y / h0 * H); }
    const n = Math.min(135, Math.max(30, Math.round(W * H / 10200)));
    if (flakes.length > n) flakes.length = n;
    while (flakes.length < n) flakes.push(addFlake(true));
    surveyAt = 0;
    if (enabled) draw(0);
  }
  function visibleAt(el, x, y) {
    const hits = document.elementsFromPoint(x, y);
    const surfaceIndex = hits.indexOf(el);
    if (surfaceIndex < 0) return false;
    for (let i = 0; i < surfaceIndex; i++) {
      const hit = hits[i];
      if (!el.contains(hit) && hit.matches('.window,.launcher,.dock,.d7a-card')) return false;
    }
    return true;
  }
  function survey() {
    const next = [];
    for (const [kind, selector, radius] of look) document.querySelectorAll(selector).forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20 || r.top > H || r.bottom < 38 || r.right < 0 || r.left > W) return;
      const id = kind + ':' + (el.dataset.window || i);
      const corner = Math.min(radius, r.width * .25, r.height * .5);
      // Keep local x offsets in normalized coordinates, so accumulation stays on a dragged window.
      const spans = [];
      for (let j = 0; j < 12; j++) {
        const x = r.left + r.width * ((j + .5) / 12);
        spans.push(x > 0 && x < W && visibleAt(el, x, Math.max(0, r.top + Math.min(corner, 10))));
      }
      if (!spans.some(Boolean)) return;
      next.push({ id, left: r.left, top: r.top, width: r.width, corner, spans });
      if (!piles.has(id)) {
        const seed = Array.from(id).reduce((s, a) => s + a.codePointAt(0), 0);
        const n = kind === 'dock' ? 16 : 8;
        piles.set(id, Array.from({length:n}, (_, j) => ({ u:.035 + .93 * pick(seed, j), r:1.1 + 1.75 * pick(seed + 19, j), a:.62 + .34 * pick(seed + 42, j) })));
      }
    });
    edges = next.sort((a,b) => a.top - b.top);
    // Keep hidden-window snow if it comes back, but cap long browsing sessions.
    if (piles.size > 35) {
      const keep = new Set(edges.map(e => e.id));
      for (const id of piles.keys()) if (!keep.has(id)) piles.delete(id);
    }
  }
  function topAt(edge, x) {
    const d = Math.max(0, edge.corner - Math.min(x - edge.left, edge.left + edge.width - x));
    return edge.top + edge.corner - Math.sqrt(Math.max(0, edge.corner * edge.corner - d * d));
  }
  function onSpan(edge, u) { return u >= .01 && u <= .99 && edge.spans[Math.min(11, Math.floor(u * 12))]; }
  function dot(x, y, r, opacity, crystal = false) {
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
    if (crystal) {
      ctx.beginPath(); ctx.lineWidth = .7;
      for (let n = 0; n < 6; n++) {
        const a = n * Math.PI / 3;
        ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7);
      }
      ctx.stroke();
    }
  }
  function draw(dt, t = performance.now()) {
    if (t >= surveyAt) { survey(); surveyAt = t + 220; }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f8fcff'; ctx.strokeStyle = '#e4f1ff';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (dt > 0) {
        const oy = f.y;
        const breeze = Math.sin(t / 4900) * 7;
        f.x += (f.dx + breeze + Math.sin(f.y / 31 + f.phase) * 11) * dt;
        f.y += f.v * dt;
        if (f.x < -8) f.x = W + 6;
        else if (f.x > W + 8) f.x = -6;
        if (f.r >= 1.1) for (const e of edges) {
          const u = (f.x - e.left) / e.width;
          if (!onSpan(e, u)) continue;
          const y = topAt(e, f.x);
          if (oy > y || f.y < y - .6) continue;
          const pile = piles.get(e.id);
          pile.push({u, r:Math.min(3.25, f.r * 1.12), a: Math.min(.98, f.opacity + .23)});
          if (pile.length > (e.id.startsWith('dock:') ? 82 : 48)) pile.shift();
          f.y = H + 15;
          break;
        }
        if (f.y > H + 12) { flakes[i] = addFlake(false); continue; }
      }
      // Reduce motion renders only the settled details, never stationary flakes over work.
      if (!reduced.matches) dot(f.x, f.y, f.r, f.opacity, f.crystal);
    }
    ctx.fillStyle = '#f7fbff'; ctx.strokeStyle = '#c9e4ff'; ctx.lineWidth = .6;
    for (const e of edges) for (const p of piles.get(e.id)) {
      if (!onSpan(e, p.u)) continue;
      const x = e.left + e.width * p.u, y = topAt(e, x) - .7;
      dot(x, y, p.r, p.a);
    }
    ctx.globalAlpha = 1;
  }
  function loop(t) {
    raf = 0;
    if (!enabled || reduced.matches || document.hidden) return;
    if (!last) last = t;
    const elapsed = t - last;
    if (elapsed > 24) { draw(Math.min(.055, elapsed / 1000), t); last = t; }
    raf = requestAnimationFrame(loop);
  }
  let observer;
  let staticTick = 0;
  function staticRefresh() {
    if (staticTick || !enabled || !reduced.matches || document.hidden) return;
    staticTick = requestAnimationFrame(() => { staticTick = 0; surveyAt = 0; draw(0); });
  }
  function sync() {
    cancelAnimationFrame(raf); raf = 0; last = 0;
    if (staticTick) cancelAnimationFrame(staticTick); staticTick = 0;
    if (observer) observer.disconnect();
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = !enabled ? '开启飘雪' : reduced.matches ? '关闭静态积雪（已遵循减弱动态效果设置）' : '关闭飘雪';
    c.hidden = !enabled;
    if (!enabled || document.hidden) return;
    surveyAt = 0; draw(0);
    if (!reduced.matches) raf = requestAnimationFrame(loop);
    else if (typeof MutationObserver === 'function' && document.getElementById('desktop')) {
      observer = observer || new MutationObserver(staticRefresh);
      observer.observe(document.getElementById('desktop'), { childList:true, subtree:true, attributes:true, attributeFilter:['class','style','hidden'] });
    }
  }
  toggle.addEventListener('click', () => {
    enabled = !enabled; try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
    sync();
  });
  window.addEventListener('resize', resize, {passive:true});
  if (reduced.addEventListener) reduced.addEventListener('change', sync);
  else if (reduced.addListener) reduced.addListener(sync);
  document.addEventListener('visibilitychange', sync);
  resize(); sync();
})();
