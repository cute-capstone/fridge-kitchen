/* 小工具頁尾串聯（三個站共用同一支檔，改這裡後複製到另外兩個資料夾）
   用法：<script src="tools-foot.js" data-site="daily|garden|fridge" defer></script>
   - 自動加在頁面最後；顏色跟著網站的 --tf-* 變數（沒設就用預設）
   - 計數器：abacus.jasoncameron.dev，只有在 github.io 上才 +1，本機與其他地方只讀數字 */
(() => {
  const me = document.currentScript || document.querySelector('script[data-site][src*="tools-foot"]');
  const SITE = (me && me.dataset.site) || '';
  const host = location.hostname;
  const local = /^(localhost|127\.|\[::1\])/.test(host) || location.protocol === 'file:';
  const onPages = /\.github\.io$/.test(host);
  const TOOLS = [
    { id: 'daily', zh: '小日子手帳', en: 'Daily Planner', d: '手帳・課程表・記帳', repo: 'daily-planner', dir: '小日子手帳', c: '#c4718a', icon: 'img/favicon.svg',
      ic: '<rect x="4" y="6" width="20" height="18" rx="5"/><path d="M4 11.5h20M9.5 3.5v5M18.5 3.5v5"/><circle cx="10" cy="17" r="1.3" fill="currentColor" stroke="none"/><circle cx="14" cy="17" r="1.3" fill="currentColor" stroke="none"/>' },
    { id: 'garden', zh: '起身小花園', en: 'A Stand-up Garden', d: '久坐提醒・溫和運動', repo: 'standup-garden', dir: '起身小花園', c: '#7fa874', icon: 'img/favicon.svg',
      ic: '<path d="M8 17h12l-1.6 7H9.6z"/><path d="M14 17v-6"/><path d="M14 12c-3.6 0-5.5-2-5.5-5 3.4 0 5.5 2 5.5 5zM14 11c0-3 2-5 5.5-5 0 3-1.9 5-5.5 5z"/>' },
    { id: 'fridge', zh: '冰箱食譜', en: 'Kitchen Journal', d: '冰箱・一週菜單・購物清單', repo: 'fridge-kitchen', dir: '冰箱食譜', c: '#e0876b', icon: 'img/favicon-512.png',
      ic: '<rect x="7" y="3.5" width="14" height="21" rx="3.5"/><path d="M7 11.5h14M10.5 7v2M10.5 15v3"/>' }
  ];
  const base = t => local ? `../${t.dir}/` : `https://cute-capstone.github.io/${t.repo}/`;
  const href = t => local ? base(t) + 'index.html' : base(t);
  /* 圖示用各站自己的 favicon；讀不到時退回線條小圖 */
  const icon = t => `<img src="${t.id === SITE ? '' : base(t)}${t.icon}" alt="" width="20" height="20" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><svg viewBox="0 0 28 28" aria-hidden="true" hidden>${t.ic}</svg>`;
  const css = `
.tf{--tf-c-ink:var(--tf-ink,var(--ink,#33303a));--tf-c-soft:var(--tf-soft,var(--soft,#83808e));--tf-c-line:var(--tf-line,var(--line,#e6e3ec));
  width:min(1080px,100% - 32px);margin:40px auto 0;padding:18px 0 calc(22px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--tf-c-line);color:var(--tf-c-soft);font-size:12.5px;line-height:1.5;box-sizing:border-box;
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 24px}
.tf *{box-sizing:border-box}
.tf i{font-family:"Cormorant Garamond","Playfair Display",Georgia,serif;font-size:14px;letter-spacing:.02em}
.tf-more{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:0;padding:0;list-style:none}
.tf-more li:first-child{margin-right:-4px}
.tf-a{display:inline-flex;align-items:center;gap:7px;color:var(--tf-c-soft);text-decoration:none;opacity:.85;transition:opacity .2s,color .2s}
.tf-a:hover{opacity:1;color:var(--tf-c-ink)}
.tf-a img,.tf-a svg{width:20px;height:20px;border-radius:5px;display:block;filter:saturate(.8);transition:filter .2s}
.tf-a svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tf-a:hover img{filter:none}
.tf-a [hidden]{display:none}
.tf-a span{border-bottom:1px solid transparent;transition:border-color .2s}
.tf-a:hover span{border-color:currentColor}
.tf-by{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0}
.tf-by a{color:var(--tf-c-ink);text-decoration:none;border-bottom:1px solid var(--tf-c-line)}
.tf-by a:hover{border-color:currentColor}
.tf-v{display:inline-flex;align-items:baseline;gap:5px;padding-left:14px;border-left:1px solid var(--tf-c-line)}
.tf-v[hidden]{display:none}
.tf-v b{font:600 16px "Cormorant Garamond","Playfair Display",Georgia,serif;color:var(--tf-c-ink);font-variant-numeric:oldstyle-nums;letter-spacing:.03em}
@media(max-width:640px){.tf{justify-content:center;text-align:center}.tf-more,.tf-by{justify-content:center}}
@media(prefers-reduced-motion:reduce){.tf-a,.tf-a img{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const cur = TOOLS.find(t => t.id === SITE);
  /* 低調版：一行小連結，只列另外兩個工具 */
  const link = t => `<li><a class="tf-a" href="${href(t)}" ${local ? '' : 'target="_blank" rel="noopener"'} title="${t.zh}・${t.d}">${icon(t)}<span>${t.zh}</span></a></li>`;
  const f = document.createElement('footer');
  f.className = 'tf';
  f.innerHTML = `<ul class="tf-more"><li><i>More little tools</i></li>${TOOLS.filter(t => t.id !== SITE).map(link).join('')}</ul>
    <p class="tf-by"><span><i>Designed by</i> <a href="http://mepopedia.com/~jinjin/" target="_blank" rel="noopener">JinJinWang</a></span>
      <span class="tf-v" id="tfVisit" hidden><i>Visitors</i><b id="tfN">—</b></span></p>`;
  (document.querySelector('[data-tools-foot]') || document.body).appendChild(f);

  /* 計數器：先顯示上次存的數字，讀到再更新（服務偶爾很慢） */
  if (!cur) return;
  const key = `cute-capstone-${cur.repo}`, CK = 'tf-visits-' + cur.repo;
  const show = n => { f.querySelector('#tfN').textContent = n.toLocaleString('zh-TW'); f.querySelector('#tfVisit').hidden = false; };
  let last = 0; try { last = +localStorage.getItem(CK) || 0; } catch (e) {}
  if (last) show(onPages ? last + 1 : last);
  const url = `https://abacus.jasoncameron.dev/${onPages ? 'hit' : 'get'}/${key}/visits`;
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 25000);
  fetch(url, { signal: ac.signal, cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject())
    .then(j => { clearTimeout(t); if (typeof j.value !== 'number') return; const v = Math.max(j.value, last); show(v); try { localStorage.setItem(CK, v); } catch (e) {} })
    .catch(() => clearTimeout(t));
})();
