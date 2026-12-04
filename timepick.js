/* TimePick：取代瀏覽器內建的時間選擇器（冰箱食譜、小日子手帳共用）
   用法：放進頁面即可，會自動把所有 <input type="time"> 換成好看的按鈕＋彈出面板，
   原本的 input 還在（隱藏），值一樣用 input.value 讀，選好會觸發 input / change 事件。
   配色：在 :root 設定 --tp-bg --tp-ink --tp-soft --tp-line --tp-accent --tp-accent-ink --tp-hover --tp-num-font；
   可選屬性：data-tp-after="另一個 input 的 id"（空白時預設那個時間＋1 小時）、data-tp-presets="17:30,18:00,18:30"（快速選）、data-tp-step="5"（分鐘間隔）、data-tp-clear（可清除） */
(() => {
  if (window.TimePick) return;
  const CSS = `
.tp-btn{display:inline-flex;align-items:center;gap:10px;min-height:42px;padding:0 14px 0 16px;border:1px solid var(--tp-line,#ddd);border-radius:999px;background:var(--tp-bg,#fff);color:var(--tp-ink,#333);cursor:pointer;font:inherit;line-height:1;white-space:nowrap;transition:border-color .2s,box-shadow .2s}
.tp-btn:hover{border-color:var(--tp-accent,#7f9c86)}
.tp-btn:focus-visible{outline:2px solid var(--tp-accent,#7f9c86);outline-offset:2px}
.tp-btn[aria-expanded=true]{border-color:var(--tp-accent,#7f9c86);box-shadow:0 0 0 4px color-mix(in srgb,var(--tp-accent,#7f9c86) 16%,transparent)}
.tp-btn .tp-ap{font-size:.78em;letter-spacing:.12em;color:var(--tp-soft,#888)}
.tp-btn .tp-t{font-family:var(--tp-num-font,inherit);font-size:1.12em;font-weight:600;font-variant-numeric:lining-nums tabular-nums;letter-spacing:.02em}
.tp-btn .tp-ph{color:var(--tp-soft,#888);font-size:.92em}
.tp-btn svg{width:15px;height:15px;fill:none;stroke:var(--tp-soft,#888);stroke-width:1.7;stroke-linecap:round;margin-left:2px}
.tp-btn.sm{min-height:34px;padding:0 10px 0 12px;gap:6px;font-size:14px}
.tp-pop{position:fixed;z-index:9999;width:304px;background:var(--tp-bg,#fff);color:var(--tp-ink,#333);border:1px solid var(--tp-line,#ddd);border-radius:20px;box-shadow:0 24px 60px -18px rgba(0,0,0,.32),0 2px 6px rgba(0,0,0,.05);padding:18px 18px 14px;animation:tpIn .18s ease-out;font-size:14px}
@keyframes tpIn{from{opacity:0;transform:translateY(-4px) scale(.98)}}
.tp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--tp-line,#ddd)}
.tp-big{font-family:var(--tp-num-font,inherit);font-size:40px;line-height:.9;font-weight:600;font-variant-numeric:lining-nums tabular-nums;letter-spacing:.01em}
.tp-big i{font-style:normal;color:var(--tp-soft,#888);margin:0 2px}
.tp-big span{cursor:pointer;border-radius:8px;padding:0 2px;transition:background .15s}
.tp-big span.on{background:color-mix(in srgb,var(--tp-accent,#7f9c86) 16%,transparent);color:var(--tp-accent,#7f9c86)}
.tp-seg{display:inline-flex;padding:3px;border-radius:999px;background:var(--tp-hover,#f2f2f2)}
.tp-seg button{border:0;background:transparent;color:var(--tp-soft,#888);font:inherit;font-size:13px;letter-spacing:.1em;padding:6px 12px;border-radius:999px;cursor:pointer;min-height:32px}
.tp-seg button.on{background:var(--tp-bg,#fff);color:var(--tp-ink,#333);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.tp-lbl{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 8px;font-size:12px;letter-spacing:.16em;color:var(--tp-soft,#888)}
.tp-lbl em{font-style:normal;letter-spacing:.04em}
.tp-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.tp-grid button{border:0;background:transparent;color:var(--tp-ink,#333);font-family:var(--tp-num-font,inherit);font-size:16px;font-variant-numeric:lining-nums tabular-nums;height:38px;border-radius:10px;cursor:pointer;transition:background .12s,color .12s}
.tp-grid button:hover{background:var(--tp-hover,#f2f2f2)}
.tp-grid button.on{background:var(--tp-accent,#7f9c86);color:var(--tp-accent-ink,#fff);font-weight:700}
.tp-grid button.near{box-shadow:inset 0 0 0 1px var(--tp-line,#ddd)}
.tp-fine{display:flex;gap:4px}
.tp-fine button{border:1px solid var(--tp-line,#ddd);background:transparent;color:var(--tp-soft,#888);width:28px;height:24px;border-radius:7px;cursor:pointer;font-size:13px;line-height:1}
.tp-fine button:hover{color:var(--tp-ink,#333);border-color:var(--tp-soft,#888)}
.tp-pre{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px;padding-top:12px;border-top:1px dashed var(--tp-line,#ddd)}
.tp-pre button{border:1px solid var(--tp-line,#ddd);background:transparent;color:var(--tp-ink,#333);border-radius:999px;padding:0 11px;height:30px;font:inherit;font-size:13px;font-variant-numeric:lining-nums;cursor:pointer}
.tp-pre button:hover{border-color:var(--tp-accent,#7f9c86);color:var(--tp-accent,#7f9c86)}
.tp-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}
.tp-foot button{border:0;border-radius:999px;padding:0 18px;height:38px;font:inherit;font-size:14px;font-weight:700;letter-spacing:.06em;cursor:pointer}
.tp-foot .tp-ok{background:var(--tp-ink,#333);color:var(--tp-bg,#fff)}
.tp-foot .tp-no{background:transparent;color:var(--tp-soft,#888);font-weight:500}
.tp-foot .tp-no:hover{color:var(--tp-ink,#333)}
.tp-foot .tp-clr{margin-right:auto;background:transparent;color:var(--tp-soft,#888);font-weight:500;padding:0 6px}
.tp-mask{position:fixed;inset:0;z-index:9998;background:rgba(20,22,24,.32);animation:tpFade .2s}
@keyframes tpFade{from{opacity:0}}
@media(max-width:560px){
  .tp-pop{left:0!important;right:0;top:auto!important;bottom:0;width:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(16px + env(safe-area-inset-bottom));animation:tpUp .24s cubic-bezier(.2,.8,.2,1)}
  .tp-pop::before{content:"";display:block;width:40px;height:4px;border-radius:4px;background:var(--tp-line,#ddd);margin:-6px auto 12px}
  .tp-grid button{height:44px;font-size:17px}
  .tp-big{font-size:46px}
}
@keyframes tpUp{from{transform:translateY(100%)}}
@media(prefers-reduced-motion:reduce){.tp-pop,.tp-mask{animation:none}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const pad = n => String(n).padStart(2, '0');
  const parse = v => { const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? [+m[1], +m[2]] : null; };
  const ap = h => h < 12 ? '上午' : '下午';
  const h12 = h => (h % 12) || 12;
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  let cur = null;

  function label(inp) {
    const t = parse(desc.get.call(inp)), b = inp._tpBtn; if (!b) return;
    b.innerHTML = t ? `<span class="tp-ap">${ap(t[0])}</span><span class="tp-t">${h12(t[0])}:${pad(t[1])}</span>${ICON}`
      : `<span class="tp-ph">${inp.dataset.tpPlaceholder || (inp.getAttribute('aria-label') || '時間').replace('時間', '') || '時間'}</span>${ICON}`;
    b.setAttribute('aria-label', `${inp.getAttribute('aria-label') || '時間'}：${t ? ap(t[0]) + ' ' + h12(t[0]) + ' 點 ' + pad(t[1]) + ' 分' : '未設定'}`);
  }
  function enhance(inp) {
    if (inp._tpBtn || inp.dataset.tpNative != null) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tp-btn' + (inp.classList.contains('sm') || inp.dataset.tpSize === 'sm' ? ' sm' : '');
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    inp._tpBtn = b; inp.style.display = 'none'; inp.after(b);
    Object.defineProperty(inp, 'value', {configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); label(this); }});
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); cur && cur.inp === inp ? close() : open(inp); });
    label(inp);
  }
  function scan(root) { (root.querySelectorAll ? root : document).querySelectorAll('input[type=time]').forEach(enhance); }

  function open(inp) {
    close();
    const af = inp.dataset.tpAfter && document.getElementById(inp.dataset.tpAfter), at = af && parse(af.value);
    const t = parse(desc.get.call(inp)) || (at ? [(at[0] + 1) % 24, at[1]] : (() => { const d = new Date(), m = Math.ceil(d.getMinutes() / 5) * 5; return [(d.getHours() + (m >= 60 ? 1 : 0)) % 24, m % 60]; })());
    cur = {inp, h: t[0], m: t[1], part: 'h', step: +(inp.dataset.tpStep || 5)};
    const mobile = matchMedia('(max-width:560px)').matches;
    if (mobile) { cur.mask = document.createElement('div'); cur.mask.className = 'tp-mask'; cur.mask.onclick = close; document.body.appendChild(cur.mask); }
    const p = cur.pop = document.createElement('div'); p.className = 'tp-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', inp.getAttribute('aria-label') || '選擇時間');
    document.body.appendChild(p); draw(); place();
    inp._tpBtn.setAttribute('aria-expanded', 'true');
    setTimeout(() => { const f = p.querySelector('.tp-grid button.on') || p.querySelector('button'); f && f.focus(); }, 30);
  }
  function place() {
    if (!cur || matchMedia('(max-width:560px)').matches) return;
    const r = cur.inp._tpBtn.getBoundingClientRect(), p = cur.pop, w = p.offsetWidth, h = p.offsetHeight;
    let x = Math.min(Math.max(8, r.left), innerWidth - w - 8), y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8 > 8 ? r.top - h - 8 : innerHeight - h - 8;
    p.style.left = x + 'px'; p.style.top = Math.max(8, y) + 'px';
  }
  function draw() {
    const c = cur, p = c.pop, pm = c.h >= 12, hh = h12(c.h), inp = c.inp;
    const pre = (inp.dataset.tpPresets || '').split(',').filter(Boolean);
    const mins = Array.from({length: 60 / c.step}, (_, k) => k * c.step);
    p.innerHTML = `<div class="tp-head"><div class="tp-big"><span data-part="h" class="${c.part === 'h' ? 'on' : ''}">${hh}</span><i>:</i><span data-part="m" class="${c.part === 'm' ? 'on' : ''}">${pad(c.m)}</span></div>
      <div class="tp-seg" role="group" aria-label="上午或下午"><button data-ap="0" class="${pm ? '' : 'on'}" aria-pressed="${!pm}">上午</button><button data-ap="1" class="${pm ? 'on' : ''}" aria-pressed="${pm}">下午</button></div></div>
      <p class="tp-lbl">時 HOUR</p>
      <div class="tp-grid" data-g="h">${Array.from({length: 12}, (_, k) => k + 1).map(n => `<button data-h="${n}" class="${n === hh ? 'on' : ''}" aria-label="${n} 點">${n}</button>`).join('')}</div>
      <p class="tp-lbl">分 MINUTE<span class="tp-fine"><button data-dm="-1" aria-label="少一分鐘">−</button><button data-dm="1" aria-label="多一分鐘">＋</button></span></p>
      <div class="tp-grid" data-g="m">${mins.map(n => `<button data-m="${n}" class="${n === c.m ? 'on' : Math.abs(n - c.m) < c.step && n <= c.m ? 'near' : ''}" aria-label="${n} 分">${pad(n)}</button>`).join('')}</div>
      ${pre.length ? `<div class="tp-pre">${pre.map(v => { const t = parse(v); return t ? `<button data-pre="${v}">${ap(t[0])} ${h12(t[0])}:${pad(t[1])}</button>` : v === 'now' ? '<button data-pre="now">現在</button>' : ''; }).join('')}</div>` : ''}
      <div class="tp-foot">${inp.dataset.tpClear != null ? '<button class="tp-clr" data-act="clear">清除</button>' : ''}<button class="tp-no" data-act="cancel">取消</button><button class="tp-ok" data-act="ok">確定</button></div>`;
  }
  function commit(v) {
    const inp = cur.inp; desc.set.call(inp, v); label(inp); close(true);
    inp.dispatchEvent(new Event('input', {bubbles: true})); inp.dispatchEvent(new Event('change', {bubbles: true}));
  }
  function close(keepFocus) {
    if (!cur) return; const b = cur.inp._tpBtn; cur.pop.remove(); cur.mask && cur.mask.remove(); b.setAttribute('aria-expanded', 'false'); cur = null; if (keepFocus !== false) try { b.focus(); } catch (e) {}
  }
  document.addEventListener('click', e => {
    if (!cur) return;
    if (!cur.pop.contains(e.target)) { if (!e.target.closest('.tp-btn')) close(false); return; }
    const t = e.target.closest('button,[data-part]'); if (!t) return; const d = t.dataset, c = cur;
    if (d.part) c.part = d.part;
    else if (d.ap != null) c.h = (c.h % 12) + (+d.ap ? 12 : 0);
    else if (d.h) { c.h = (+d.h % 12) + (c.h >= 12 ? 12 : 0); c.part = 'm'; }
    else if (d.m != null) { c.m = +d.m; c.part = 'm'; }
    else if (d.dm) { const tot = (c.h * 60 + c.m + +d.dm + 1440) % 1440; c.h = Math.floor(tot / 60); c.m = tot % 60; }
    else if (d.pre) { if (d.pre === 'now') { const n = new Date(); return commit(`${pad(n.getHours())}:${pad(n.getMinutes())}`); } return commit(d.pre); }
    else if (d.act === 'ok') return commit(`${pad(c.h)}:${pad(c.m)}`);
    else if (d.act === 'clear') return commit('');
    else if (d.act === 'cancel') return close();
    const g = t.closest('.tp-grid'), fk = g ? g.dataset.g + (g.dataset.g === 'h' ? (d.h) : d.m) : null;
    draw(); if (fk) { const n = cur.pop.querySelector(fk[0] === 'h' ? `[data-h="${fk.slice(1)}"]` : `[data-m="${fk.slice(1)}"]`); n && n.focus(); }
  });
  document.addEventListener('keydown', e => {
    if (!cur) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Enter' && !e.target.closest('.tp-pop button')) { e.preventDefault(); commit(`${pad(cur.h)}:${pad(cur.m)}`); return; }
    const b = e.target.closest('.tp-grid button'); if (!b) return;
    const list = [...b.parentNode.children], i = list.indexOf(b), mv = {ArrowRight: 1, ArrowLeft: -1, ArrowDown: 6, ArrowUp: -6}[e.key];
    if (mv) { e.preventDefault(); const n = list[Math.max(0, Math.min(list.length - 1, i + mv))]; n.focus(); }
  }, true);
  addEventListener('resize', place); addEventListener('scroll', e => { if (cur && !cur.pop.contains(e.target)) place(); }, true);
  const mo = new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches && n.matches('input[type=time]')) enhance(n); else if (n.querySelector) scan(n); }); });
  const boot = () => { scan(document); mo.observe(document.body, {childList: true, subtree: true}); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
  window.TimePick = {scan, enhance, close};
})();
