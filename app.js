{
/* ========== 狀態與工具 ========== */
const KEY = 'fridge-recipe-v1';
const $ = (s, el = document) => el.querySelector(s);
const WD = ['日', '一', '二', '三', '四', '五', '六'];
const R = Object.fromEntries(RECIPES.map(r => [r.id, r]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const TODAY = ymd(new Date());
const WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const CAT_EN = {'蔬菜': 'Vegetables', '辛香': 'Aromatics', '菇類': 'Mushrooms', '肉類': 'Meat', '海鮮': 'Seafood', '蛋豆奶': 'Eggs · Tofu · Milk', '主食': 'Staples'};
const TYPE_EN = {main: 'Main', veg: 'Side', soup: 'Soup', one: 'One Bowl', sweet: 'Sweets'};
CAT_EN['水果'] = 'Fruit'; CAT_EN['烘焙點心'] = 'Baking'; CAT_EN['乾貨養生'] = 'Dried & Herbal';
const FAM_MODES = [['all', '一般'], ['vege', '素食'], ['well', '養生']];
const ME_MODES = [['care', '三高友善'], ['fit', '減脂'], ['carefit', '三高＋減脂']];
/* 調味料、步驟裡的用量跟著人數換算（基準 2 人份） */
function scaleText(t, f) {
  if (Math.abs(f - 1) < .01) return t;
  return t.replace(/(\d+(?:\.\d+)?|[½¼¾])\s*(大匙|小匙|ml|g|瓣)(油?)/g, (m, n, u, oil) => {
    const v = ({'½': .5, '¼': .25, '¾': .75}[n] ?? parseFloat(n)) * (oil ? Math.min(f, 1.5) : f);
    if (u === 'ml' || u === 'g') return `${Math.round(v / 5) * 5 || Math.round(v)} ${u}${oil}`;
    const w = Math.floor(v), q = Math.round((v - w) * 4), fr = ['', '¼', '½', '¾', ''][q], ww = q === 4 ? w + 1 : w;
    return `${ww || ''}${fr || (ww ? '' : '¼')} ${u}${oil}`;
  });
}
/* 三高／減脂版怎麼改（依調味料自動提示） */
function careTips(r) {
  const t = [], s = r.sea + r.steps.join('');
  if (/鹽|醬油|醬油膏|蠔油|豆瓣醬|味噌|甜麵醬|番茄醬/.test(s)) t.push('鹹的調味料（鹽、醬油、醬料）用量減半，醬油改低鈉醬油，多用蔥薑蒜、檸檬、胡椒提味。');
  if (/糖|蜂蜜|味醂|甜麵醬|番茄醬|黑糖|冰糖/.test(s)) t.push('糖、蜂蜜、味醂省略或改用代糖。');
  if (/麻油|油 [2-9] 大匙|奶油|五花|培根|鮮奶油/.test(s + r.ing.map(x => x[0]).join(''))) t.push('油量減半，五花肉、培根這類高脂肉改瘦肉或雞胸。');
  if (r.ing.some(([i]) => ['rice', 'noodle', 'ricenoodle', 'bread', 'potato', 'taro', 'sweetpotato', 'pumpkin', 'corn'].includes(i))) t.push('澱粉（飯、麵、根莖類）每餐約半碗到一碗，白飯可換糙米或五穀飯。');
  if (/太白粉/.test(s)) t.push('勾芡會讓血糖上升較快，可以不勾芡。');
  if (r.t === 'soup') t.push('湯只喝清湯，不要泡飯；鹹湯一天一碗為限。');
  return t;
}
const tagChips = r => (r.g || []).map(g => `<span class="tg tg-${g}">${TAG_NAME[g]}</span>`).join('');

function sampleFridge() {
  const f = {};
  [['tomato', 1], ['egg', 3], ['cabbage', 4], ['scallion', 2], ['garlic', 10], ['tofu', 3], ['porkmince', 1], ['carrot', 5], ['spinach', 2], ['onion', 6]]
    .forEach(([id, ago]) => f[id] = addD(TODAY, -ago));
  return f;
}
let S = {fridge: sampleFridge(), sample: true, plan: null, people: 4, lunch: true, snack: true, mode: 'all', checked: {}, pantry: {}, finish: '18:30', me: {on: true, mode: 'care', plan: null}, tab: 'fam', v: 3};
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.fridge) { S = Object.assign(S, s); if (s.v !== 3) S.v = 0; } } catch (e) {}
if (S.v !== 3) { S.people = 4; S.snack = true; S.mode = 'all'; S.me = {on: true, mode: 'care', plan: null}; S.tab = 'fam'; S.plan = null; S.v = 3; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ===== 自訂食材：清單裡沒有的，自己新增（存在 S.custom，沒有插圖就畫「手寫標籤」） ===== */
const CAT_COLOR = {蔬菜: '#9DBF8E', 辛香: '#C9B27A', 菇類: '#C7A98C', 肉類: '#E3A08C', 海鮮: '#8FB3C2', 蛋豆奶: '#E8D29A', 水果: '#EFA48B', 烘焙點心: '#D9B98F', 乾貨養生: '#B79A86', 主食: '#D6C6A6'};
const CAT_KEEP = {蔬菜: 7, 辛香: 14, 菇類: 5, 肉類: 3, 海鮮: 2, 蛋豆奶: 10, 水果: 7, 烘焙點心: 14, 乾貨養生: 90, 主食: 30};
S.custom = S.custom || {}; S.buy = S.buy || {}; S.where = S.where || {};
function regCustom(id) {
  const c = S.custom[id]; if (!c) return;
  ING[id] = {id, name: c.name, cat: c.cat, keep: c.keep, step: 1, unit: c.unit || '份', price: c.price || 0, shape: 'custom', c1: CAT_COLOR[c.cat] || '#C9C2B2', c2: '', tip: '', en: '', custom: true};
  if (!ING_RAW.some(x => x[0] === id)) ING_RAW.push([id, c.name, c.cat, c.keep, 1, c.unit || '份', c.price || 0, 'custom', CAT_COLOR[c.cat], '', '', '']);
}
Object.keys(S.custom).forEach(regCustom);
const findIng = name => { const n = name.trim(); return Object.values(ING).find(f => f.name === n); };
function addCustom(name, cat, keep, unit, price) {
  const ex = findIng(name); if (ex) return ex.id;
  const id = 'c' + Date.now().toString(36);
  S.custom[id] = {name: name.trim().slice(0, 12), cat, keep: +keep || CAT_KEEP[cat] || 7, unit: unit || '份', price: +price || 0};
  regCustom(id); return id;
}
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('show'), 2200); }
const ICON = {
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 4h2l2.4 11h10.2L20 7H6.3"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
  dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/></svg>',
  yt: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4" fill="#F2542D"/><path d="M10 9l5 3-5 3z" fill="#fff"/></svg>'
};

/* ========== 份量、冰箱、配對 ========== */
function fmtQ(n, u) {
  if (u === 'g') return `${Math.max(10, Math.round(n / 10) * 10)} g`;
  if (n < .15) return `少許`;
  const w = Math.floor(n), f = n - w, q = Math.round(f * 4);
  const fr = ['', '¼', '½', '¾', ''][q];
  const whole = q === 4 ? w + 1 : w;
  return `${whole ? whole : ''}${fr}${whole || fr ? '' : '少許'} ${u}`.trim();
}
const inFridge = id => !!S.fridge[id];
/* 冷凍可放比較久：肉類海鮮約 3 個月、點心 2 個月、其他 1 個月（不會比冷藏短） */
const FREEZE = {肉類: 90, 海鮮: 90, 烘焙點心: 60};
function keepOf(id) { const f = ING[id]; return S.where[id] === 'z' ? Math.max(f.keep, FREEZE[f.cat] || 30) : f.keep; }
const daysLeft = id => keepOf(id) - diff(S.fridge[id], TODAY);
const needIds = r => [...new Set(r.ing.map(x => x[0]).filter(i => !PANTRY.includes(i)))];
function match(r) {
  const need = needIds(r), have = need.filter(inFridge), miss = need.filter(i => !inFridge(i));
  const coreMiss = miss.filter(i => ING[i].cat !== '辛香');
  return {need, have, miss, coreMiss, pct: need.length ? have.length / need.length : 1, ok: coreMiss.length === 0};
}
const expiring = () => Object.keys(S.fridge).filter(i => ING[i]).map(i => ({id: i, left: daysLeft(i)})).sort((a, b) => a.left - b.left);

/* ========== 一週菜單產生 ========== */
const protein = r => { const ids = r.ing.map(x => x[0]); if (ids.some(i => i.startsWith('chicken'))) return 'chicken'; if (ids.some(i => i.startsWith('beef'))) return 'beef'; if (ids.some(i => i.startsWith('pork') || i === 'spareribs')) return 'pork'; if (ids.some(i => ['fish', 'mackerel', 'shrimp', 'clam'].includes(i))) return 'sea'; return 'egg'; };
const fam = id => id === 'softtofu' ? 'tofu' : id;
function poolFor(types, mode) {
  let pool = RECIPES.filter(r => types.includes(r.t));
  const has = g => r => r.g.includes(g);
  const narrow = f => { const n = pool.filter(f); if (n.length >= 2) pool = n; };
  if (mode === 'vege') { const v = RECIPES.filter(r => r.g.includes('vege') && (types.includes(r.t) || (types.includes('main') && r.t === 'veg' && r.ing.some(([i]) => ['tofu', 'egg', 'driedtofu', 'edamame', 'kingoyster'].includes(i))))); if (v.length) pool = v; }
  if (mode === 'care') narrow(has('care'));
  if (mode === 'fit') narrow(has('fit'));
  if (mode === 'carefit') { narrow(r => r.g.includes('care') || r.g.includes('fit')); narrow(r => r.g.includes('care') && r.g.includes('fit')); }
  return pool;
}
function makeDays(o, keep) {
  const used = new Set(), bought = new Set();
  const exp = new Set(expiring().filter(x => x.left <= 3).map(x => x.id));
  let dayIng = new Set();
  const score = (r, i, prevP) => {
    const m = match(r); let s = 1 + m.pct * 3 + Math.random() * 1.6;
    needIds(r).forEach(id => { if (dayIng.has(fam(id)) && ING[id].cat !== '辛香') s -= 3; });
    needIds(r).forEach(id => { if (exp.has(id) && i < 3) s += 2.2; if (bought.has(id)) s += .9; });
    if (o.mode === 'well' && r.g.includes('well')) s += 4;
    if (used.has(r.id)) s -= 8;
    if (prevP && protein(r) === prevP) s -= 3;
    return s;
  };
  const pick = (types, i, prevP) => {
    const list = poolFor([].concat(types), o.mode).map(r => [r, score(r, i, prevP)]).sort((a, b) => b[1] - a[1]);
    if (!list.length) return null;
    const r = list[0][0]; used.add(r.id); needIds(r).forEach(id => { bought.add(id); dayIng.add(fam(id)); }); return r.id;
  };
  const days = []; let prevP = null;
  for (let i = 0; i < 7; i++) {
    const k = keep && keep[i]; dayIng = new Set();
    const m = k ? k.m : pick('main', i, prevP); prevP = m && protein(R[m]);
    const v = k ? k.v : pick('veg', i), s = k ? k.s : pick('soup', i);
    let l = null;
    if (o.solo) l = pick(['one', 'main'], i, prevP);
    else if (S.lunch) l = i % 2 === 1 ? 'left' : pick('one', i);
    const x = o.snack ? ((k && k.x) || pick('sweet', i)) : null;
    days.push({l, m, v, s, x});
  }
  return days;
}
function makePlan(keep) {
  S.plan = {start: TODAY, days: makeDays({mode: S.mode, snack: S.snack}, keep)}; S.checked = {};
  if (!S.me.plan || S.me.plan.start !== TODAY) makeMe();
  save();
}
function makeMe() { S.me.plan = {start: TODAY, days: makeDays({mode: S.me.mode, snack: true, solo: true})}; S.checked = {}; save(); }
const PL = who => who === 'me' ? S.me.plan : S.plan;
function planIdx() { return S.plan ? diff(S.plan.start, TODAY) : -1; }
if (!S.plan || planIdx() > 6 || planIdx() < 0) { S.me.plan = null; makePlan(); }
if (!S.me.plan) makeMe();
const kcalOf = (d, i, plan) => [d.l === 'left' ? (i > 0 && plan.days[i - 1].m) : d.l, d.m, d.v, d.s, d.x].filter(x => x && R[x]).reduce((a, x) => a + R[x].k, 0);
const slotsOf = d => [['l', '午餐'], ['m', '主菜'], ['v', '配菜'], ['s', '湯'], ['x', '點心']].filter(([k]) => d[k]);

/* ========== 購物清單計算 ========== */
function shopping() {
  const from = Math.max(0, planIdx()), tot = {};
  const run = (plan, sc) => plan.days.forEach((d, i) => {
    if (i < from) return;
    const add = (rid, f) => { if (!rid || !R[rid]) return; R[rid].ing.forEach(([id, q]) => { if (PANTRY.includes(id)) return; const t = tot[id] || (tot[id] = {A: 0, B: 0, days: new Set(), recipes: new Set()}); const trip = ING[id].keep >= 5 || i <= 2 ? 'A' : 'B'; t[trip] += q * sc * f; t.days.add(i); t.recipes.add(R[rid].n); }); };
    const nextLeft = plan.days[i + 1] && plan.days[i + 1].l === 'left';
    if (d.l && d.l !== 'left') add(d.l, 1);
    add(d.m, nextLeft ? 1.5 : 1); add(d.v, 1); add(d.s, 1); add(d.x, 1);
  });
  run(S.plan, S.people / 2);
  if (S.me.on && S.me.plan) run(S.me.plan, .5);
  const lines = {A: [], B: [], have: []};
  Object.entries(tot).forEach(([id, t]) => {
    const f = ING[id];
    const mk = (q, trip) => { const steps = Math.max(1, Math.ceil(q / f.step - .05)); return {id, f, q, buy: steps * f.step, cost: steps * f.price, trip, days: [...t.days].sort(), recipes: [...t.recipes]}; };
    if (inFridge(id)) { lines.have.push(mk(t.A + t.B, 'have')); return; }
    if (t.A > 0) lines.A.push(mk(t.A, 'A'));
    if (t.B > 0) lines.B.push(mk(t.B, 'B'));
  });
  const ord = l => l.sort((a, b) => CATS.indexOf(a.f.cat) - CATS.indexOf(b.f.cat) || a.f.name.localeCompare(b.f.name, 'zh-Hant'));
  ord(lines.A); ord(lines.B); ord(lines.have);
  return lines;
}
function seasonings() {
  const set = new Map();
  const skip = /^(水|冷開水|熱水|溫水|高湯或水|無|水依米量)$/;
  const ids = new Set(); [S.plan, S.me.on && S.me.plan].filter(Boolean).forEach(p => p.days.forEach(d => slotsOf(d).forEach(([k]) => d[k] !== 'left' && R[d[k]] && ids.add(d[k]))));
  ids.forEach(id => R[id].sea.split('、').forEach(raw => {
    let n = raw.replace(/（.*?）/g, '').replace(/^.*?[：:]/, '').replace(/[\s\d½¼¾].*$/, '').replace(/(少許|適量|隨意|一小撮|一小把|一把|幾滴|一點)$/, '').trim();
    if (n === '太白粉水') n = '太白粉'; if (n === '油') n = '食用油';
    if (n && !skip.test(n)) { if (!set.has(n)) set.set(n, []); set.get(n).push(R[id].n); }
  }));
  return [...set.entries()];
}

/* ========== 共用元件 ========== */
const dayLabel = i => { const d = parse(addD(S.plan.start, i)); return {n: d.getDate(), m: d.getMonth() + 1, w: WD[d.getDay()], date: ymd(d)}; };
function recipeCard(r, showNeed = true) {
  const m = match(r);
  const need = !showNeed ? '' : m.miss.length === 0 ? `<div class="need"><span class="chip ok">冰箱食材全都有</span></div>`
    : `<div class="need">還要買：<b>${m.miss.map(i => ING[i].name).join('、')}</b><div class="bar" aria-hidden="true"><i style="width:${Math.round(m.pct * 100)}%"></i></div></div>`;
  const no = String(RECIPES.indexOf(r) + 1).padStart(2, '0');
  return `<button class="card rc t-${r.t}" data-r="${r.id}"><div class="pic"><span class="no">No. ${no}</span>${dishSVG(r)}</div><div class="bd">
    <div class="kicker"><span>${TYPE_NAME[r.t]}</span><i>${TYPE_EN[r.t]}</i></div><h3>${r.n}</h3>${r.g.length ? `<div class="tgs">${tagChips(r)}</div>` : ''}
    <div class="meta"><span>⏱ ${r.m} 分鐘</span><span>${'●'.repeat(r.d)}${'○'.repeat(3 - r.d)} 難度</span><span>約 ${r.k} 大卡</span></div>${need}</div></button>`;
}
const ytURL = r => `https://www.youtube.com/results?search_query=${encodeURIComponent(r.n + ' 做法 食譜')}`;

/* ========== 各頁面 ========== */
const V = {};
V.today = () => {
  const i = Math.max(0, Math.min(6, planIdx())), d = S.plan.days[i], L = dayLabel(i);
  const h = new Date().getHours(), greet = h < 11 ? '早安！' : h < 14 ? '午安，吃飽了嗎？' : h < 18 ? '下午好，晚餐想好了嗎？' : '晚安，辛苦了！';
  const dinner = ['m', 'v', 's'].map(k => R[d[k]]).filter(Boolean);
  const [fh, fm] = S.finish.split(':').map(Number);
  const tl = dinner.slice().sort((a, b) => b.m - a.m).map(r => { const t = fh * 60 + fm - r.m; return {r, t: `${pad(Math.floor(t / 60))}:${pad(t % 60)}`}; });
  const lunch = d.l === 'left' ? (i > 0 ? `帶便當：昨晚多煮的<b>${R[S.plan.days[i - 1].m].n}</b>＋白飯` : '帶便當') : d.l ? `<button class="lk" data-r="${d.l}">${R[d.l].n}</button>` : '外食或自由搭配';
  const exp = expiring().slice(0, 5);
  const can = RECIPES.map(r => [r, match(r)]).filter(([, m]) => m.ok).sort((a, b) => b[1].pct - a[1].pct).slice(0, 4).map(([r]) => r);
  return `<section class="band yellow"><div class="wrap hero">
    <div><p class="greet">${greet}　${L.m} 月 ${L.n} 日・星期${L.w}</p>
      <p class="eb">Tonight’s Table</p><h1>今晚的餐桌</h1><p class="sub">三菜一湯同時進行，約 ${Math.max(...dinner.map(r => r.m))} 分鐘上桌</p>
      <div class="card tonight"><div>${dishSVG(dinner[0])}</div><div>
        <div class="names">${dinner.map(r => `<button data-r="${r.id}"><i>${TYPE_NAME[r.t]}</i>${r.n}</button>`).join('')}</div>
        <div class="row"><button class="btn red" data-cook="${dinner[0].id}">${ICON.play}跟著做主菜</button><a class="btn" href="#week">看一週菜單</a></div>
      </div></div></div>
    <div><img class="hero-art" src="img/w/${Object.keys(S.fridge).length ? 'fridge-hero' : 'fridge-gpt'}.webp" onerror="this.onerror=null;this.src='img/w/fridge.webp'" alt=""><p class="row" style="justify-content:center;margin:8px 0 0"><a class="btn yel sm" href="#fridge">整理冰箱（${Object.keys(S.fridge).length} 樣）</a></p></div>
  </div></section>
  <section class="band"><div class="wrap two">
    <div class="card pad"><div class="sec-h"><div><p class="eb">Cooking Schedule</p><h2>做菜時間表</h2></div>
      <label class="row" style="gap:6px;font-weight:700">開飯時間 <input type="time" id="finish" value="${S.finish}" aria-label="開飯時間" data-tp-presets="17:30,18:00,18:30,19:00,19:30"></label></div>
      <ol class="timeline">${tl.map(x => `<li><span class="tm">${x.t}</span><div><b>開始做 ${x.r.n}</b>（約 ${x.r.m} 分）<br><span class="legend">${x.r.steps[0].split('|')[0]}</span></div></li>`).join('')}
      <li><span class="tm">${S.finish}</span><div><b>開飯！</b>　午餐：${lunch}${d.x ? `　點心：<button class="lk" data-r="${d.x}">${R[d.x].n}</button>` : ''}</div></li></ol>
      ${S.me.on ? (() => { const md = S.me.plan.days[i]; return `<div class="me-today"><p class="eb">My Plate</p><h3>我的個人餐・${ME_MODES.find(x => x[0] === S.me.mode)[1]}（1 人份）</h3>
        <ul>${[['l', '午餐'], ['m', '晚餐主菜'], ['v', '晚餐配菜'], ['s', '湯'], ['x', '點心']].filter(([k]) => md[k] && R[md[k]]).map(([k, n]) => `<li><span>${n}</span><button class="lk" data-r="${md[k]}" data-who="me">${R[md[k]].n}</button></li>`).join('')}</ul>
        <p class="legend">今天約 ${kcalOf(md, i, S.me.plan)} 大卡</p></div>`; })() : ''}</div>
    <div class="card pad"><div class="sec-h"><div><p class="eb">Use First</p><h2>冰箱先吃掉</h2></div><a class="btn sm" href="#fridge">全部</a></div>
      ${exp.length ? exp.map(x => `<div class="alert">${foodSVG(x.id)}<div><b>${ING[x.id].name}</b><br><span class="legend">${ING[x.id].cat}・放了 ${diff(S.fridge[x.id], TODAY)} 天</span></div><span class="d" style="color:${x.left <= 1 ? 'var(--tomato)' : x.left <= 3 ? '#B5874A' : 'var(--leaf)'}">${x.left <= 0 ? '今天要吃完' : `還有 ${x.left} 天`}</span></div>`).join('') : '<p class="legend">冰箱是空的，去「我的冰箱」放入食材吧。</p>'}
    </div></div></section>
  <section class="band green"><div class="wrap"><div class="sec-h"><div><p class="eb">From Your Fridge</p><h2>用冰箱現有的就能做</h2><p class="lead">缺的只有蔥薑蒜這類辛香料也算可以做。</p></div><a class="btn" href="#fridge">看更多</a></div>
    <div class="grid">${can.length ? can.map(r => recipeCard(r)).join('') : '<p class="empty-st">冰箱食材不夠湊成一道菜，看看「我的冰箱」差哪幾樣。</p>'}</div></div></section>`;
};

/* 保存說法（冰箱清單與食材圖鑑共用）：天數都是「買回來、還沒煮」的狀態 */
const DRY = ['rice','brownrice','ricenoodle','glassnoodle','pasta','flour','gelatin','biscuit','oats','redbean','goji','reddate','whitefungus'];
const ROOM = ['potato','onion','pumpkin','garlic','sweetpotato','taro'];
const fmtDays = d => d >= 60 ? `約 ${Math.round(d / 30)} 個月` : `約 ${d} 天`;
function storeOf(id) { const f = ING[id], k = DRY.includes(id) || (f.custom && f.keep >= 90) ? 'dry' : ROOM.includes(id) ? 'room' : 'cold';
  return {k, place: {dry: '常溫乾貨', room: '常溫陰涼處', cold: '冷藏'}[k], how: {dry: '密封放儲物櫃（陰涼乾燥處）；天熱或家裡習慣也可以放冰箱，比較不會受潮生蟲', room: '通風陰涼處，不用進冰箱；切開後要冷藏', cold: '放冰箱冷藏'}[k]}; }
const COOKED_NOTE = '以上天數是買回來、還沒煮的食材；煮熟的菜放涼後冷藏，2～3 天內吃完。';

/* 放哪裡：預設冷藏的進冰箱、乾貨與根莖類進儲物櫃；可以自己改（例如米放冰箱） */
const whereOf = id => S.where[id] || (storeOf(id).k === 'cold' ? 'f' : 'p');
let fz = 'f', popId = '';
const ZN = {f: '冰箱', z: '冷凍庫', p: '儲物櫃'}, ZN2 = {f: '冰箱', z: '冷凍', p: '櫃子'};
/* 儲物櫃插圖：畫在 art.js 的 cupboardSVG */
const cupboardHTML = ids => cupboardGptSVG(ids);
/* 家裡有什麼：分「冰箱」和「儲物櫃」兩區，依到期排序 */
function fridgeList(ids) {
  if (!ids.length) return '';
  const md = d => { const x = parse(d); return `${x.getMonth() + 1}/${x.getDate()}`; };
  const zone = (w, eb, title, hint) => { const l = ids.filter(id => whereOf(id) === w).map(id => ({id, left: daysLeft(id), ago: diff(S.fridge[id], TODAY)})).sort((a, b) => a.left - b.left);
    return `<div class="fl-zone ${w}"><div class="fl-h"><div><p class="eb">${eb}</p><h3>${title} <b class="num">${l.length}</b> 樣</h3></div><span class="legend">${hint}</span></div>
    ${l.length ? `<ul class="fl">${l.map(({id, left, ago}) => { const f = ING[id], st = left <= 0 ? ['bad', '快吃掉'] : left <= 2 ? ['warn', `剩 ${left} 天`] : [{f: 'ok', z: 'ice', p: 'dry'}[w], `還可放 ${fmtDays(left)}`];
      return `<li>${foodSVG(id)}<span class="fl-t"><b>${f.name}${f.custom ? '<em>自訂</em>' : ''}</b><small>${md(S.fridge[id])} 放入・${ago <= 0 ? '今天' : ago + ' 天前'}・${w === 'z' ? '冷凍' : storeOf(id).place}</small></span><span class="fl-st ${st[0]}">${st[1]}</span>
        <span class="fl-act">${['f', 'z', 'p'].filter(k => k !== w).map(k => `<button class="sl-x" data-mv="${id}:${k}" title="改放${ZN[k]}">→ ${ZN2[k]}</button>`).join('')}<button class="sl-x ${S.buy[id] ? 'on' : ''}" data-buy="${id}">${S.buy[id] ? '✓ 在清單' : '＋ 要買'}</button><button class="sl-x" data-f="${id}">吃完了</button></span></li>`; }).join('')}</ul>` : `<p class="legend fl-empty">${{f: '冰箱裡沒有東西。', z: '冷凍庫沒有東西；肉、海鮮、餃子、吐司可以冰這裡，放比較久。', p: '儲物櫃沒有登記東西；米、麵、乾貨可以放這裡。'}[w]}</p>`}</div>`; };
  return `<div class="card fl-card">${{f: () => zone('f', 'In the Fridge', '冰箱裡', '冷藏・快到期的排前面'), z: () => zone('z', 'In the Freezer', '冷凍庫', '冷凍・肉類海鮮約可放 3 個月'), p: () => zone('p', 'In the Cupboard', '儲物櫃', '常溫・米麵乾貨與根莖類')}[fz]()}
    <p class="legend fl-foot">上方切換「冰箱／冷凍／儲物櫃」看各區有什麼。放錯地方按「→ 冷凍／→ 冰箱／→ 櫃子」，例如肉買回來要冰起來、家裡米放冰箱，移過去就記得；冷凍的保存天數會自動拉長。「要買」加進購物清單；「吃完了」從家裡拿掉。<br>${COOKED_NOTE}</p></div>`;
}
/* 搜尋＋新增列：找得到就點，找不到就新增自訂食材 */
function addBar(where) {
  return `<form class="addbar" data-addbar="${where}" autocomplete="off"><div class="ab-row"><input name="nm" type="search" placeholder="${where === 'shop' ? '自己加一樣要買的，例如：牛奶、鴨血' : '找食材或打字新增，例如：櫛瓜、鴨血'}" aria-label="食材名稱" list="ingList">
      <select name="cat" aria-label="分類">${CATS.map(c => `<option>${c}</option>`).join('')}</select>
      <button class="btn red sm">${where === 'shop' ? '加入清單' : '放進冰箱'}</button></div>
    <p class="ab-hint legend"></p></form><datalist id="ingList">${Object.values(ING).map(f => `<option value="${f.name}">`).join('')}</datalist>`;
}
let fc = '全部';
/* 冰箱分類頁籤：點分類只看那一類，數字＝冰箱裡有幾樣 */
const CAT_REP = {蔬菜: 'cabbage', 辛香: 'garlic', 菇類: 'shiitake', 肉類: 'porkbelly', 海鮮: 'shrimp', 蛋豆奶: 'egg', 水果: 'apple', 烘焙點心: 'flour', 乾貨養生: 'reddate', 主食: 'rice'};
const CAT_EN2 = Object.assign({水果: 'Fruit', 烘焙點心: 'Baking', 乾貨養生: 'Dried Goods'}, CAT_EN);
const ICO_ALL = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="4"/><rect x="27" y="9" width="12" height="12" rx="4"/><rect x="9" y="27" width="12" height="12" rx="4"/><circle cx="33" cy="33" r="6.5"/></g></svg>';
const ICO_HOME = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22 24 9l16 13"/><path d="M12 19v20h24V19"/><path d="M20 39v-9h8v9"/></g></svg>';
/* 分類圖示磚（冰箱頁與食材圖鑑共用）：attr＝點擊用的 data 屬性，extra＝前面的特殊磚，n(c)＝右上角數字 */
function catTiles({cur, attr, extra = [], n = () => 0, sub}) {
  const tile = (key, ico, name, s2, k, cls = '') => `<button class="fc-t ${cls} ${cur === key ? 'on' : ''}" data-${attr}="${key}" role="tab" aria-selected="${cur === key}"><span class="fc-ic">${ico}</span><span class="fc-tx"><b>${name}</b><small>${s2}</small></span>${k ? `<i class="fc-n">${k}</i>` : ''}</button>`;
  return `<div class="fcat" role="tablist">${extra.map(e => tile(...e, 'sp')).join('')}${CATS.map(c => tile(c, foodSVG(CAT_REP[c] || ING_RAW.find(x => x[2] === c)[0]), c, sub(c), n(c))).join('')}</div>`;
}
const catCount = c => ING_RAW.filter(x => x[2] === c).length;
function frCats(ids) { const has = c => ids.filter(i => ING[i].cat === c).length;
  return `<div class="fcat-box"><div class="fcat-h"><span class="eb">Browse</span><span class="legend">點分類只看那一類・右上角綠色數字＝家裡有幾樣</span></div>
    ${catTiles({cur: fc, attr: 'fcat', n: has, sub: c => `${CAT_EN2[c]}・${catCount(c)}`, extra: [['全部', ICO_ALL, '全部', `All・${ING_RAW.length}`, 0], ['家裡有', ICO_HOME, '家裡有', 'At Home', ids.length]]})}</div>`; }
/* 固定區下方的一行摘要：這一區幾樣、幾樣快到期，點了捲到完整清單 */
function frSummary(ids) { if (!ids.length) return '';
  const l = ids.filter(i => whereOf(i) === fz), warn = l.filter(i => daysLeft(i) <= 2).length;
  return `<button class="fr-sum" data-goflist>${ZN[fz]}裡 <b>${l.length}</b> 樣${warn ? `・<em>${warn} 樣快到期</em>` : ''}<span>看清單 ↓</span></button>`; }
V.fridge = () => {
  const ids = Object.keys(S.fridge).filter(i => ING[i]);
  const res = RECIPES.map(r => [r, match(r)]).sort((a, b) => a[1].coreMiss.length - b[1].coreMiss.length || b[1].pct - a[1].pct);
  const ok = res.filter(([, m]) => m.ok), near = res.filter(([, m]) => !m.ok && m.coreMiss.length <= 2 && m.have.length);
  return `<section class="band sky"><div class="wrap fr-layout">
    <div class="fr-stick">${(() => { const fI = ids.filter(i => whereOf(i) === 'f'), zI = ids.filter(i => whereOf(i) === 'z'), pI = ids.filter(i => whereOf(i) === 'p');
      const art = fz === 'p' ? cupboardHTML(pI) : fz === 'z' ? freezerGptSVG(zI) : fridgeSVG(fI, undefined, zI.length);
      const tab = (k, name, en, n) => `<button class="zs-b ${fz === k ? 'on' : ''}" data-fz="${k}" role="tab" aria-selected="${fz === k}"><i>${en}</i><b>${name}</b><span>${n}</span></button>`;
      return art + `<div class="zone-sw ${fz}" role="tablist" aria-label="看冰箱、冷凍或儲物櫃">${tab('f', '冰箱', 'Fridge', fI.length)}<span class="zs-sep" aria-hidden="true"></span>${tab('z', '冷凍', 'Freezer', zI.length)}<span class="zs-sep" aria-hidden="true"></span>${tab('p', '儲物櫃', 'Cupboard', pI.length)}</div>`; })()}<div class="row" style="justify-content:center;margin-top:10px">
      <button class="btn sm" id="clearF">清空冰箱</button><button class="btn sm" id="sampleF">放回範例食材</button></div>
      ${S.sample ? '<p class="legend" style="text-align:center">目前是範例冰箱，清空後換成你家的食材。</p>' : ''}
      ${frSummary(ids)}</div>
    <div><p class="eb">My Fridge</p><h1>我的冰箱</h1><p class="lead">先點上面的分類，再點食材放進來或拿出來；放入日期記為今天，會依保存天數提醒先吃哪個。冷藏的自動進冰箱、米麵乾貨進儲物櫃，冰箱插圖下方切換「冰箱／冷凍／儲物櫃」查看（切到冷凍再點食材，會直接放進冷凍庫），清單裡可以改放哪裡。</p>
      ${addBar('fridge')}
      ${frCats(ids)}
      <div class="fr-picks">${CATS.map(c => `<div class="pg" data-cat="${c}" ${fc === '全部' || fc === c || (fc === '家裡有' && ids.some(i => ING[i].cat === c)) ? '' : 'hidden'}><div class="cat-h">${c}<i>${CAT_EN[c]}</i></div><div class="picks">${ING_RAW.filter(x => x[2] === c).map(x => { const id = x[0], on = inFridge(id); const left = on ? daysLeft(id) : 0; return `<button class="pk ${on ? 'on' : ''} ${ING[id].custom ? 'cu' : ''}" data-f="${id}" data-nm="${ING[id].name}" aria-pressed="${on}" ${fc === '家裡有' && !on ? 'hidden' : ''}>${foodSVG(id)}<span>${ING[id].name}</span>${on && left <= 2 ? `<span class="exp">${left <= 0 ? '快吃掉' : `剩 ${left} 天`}</span>` : ''}</button>`; }).join('')}</div></div>`).join('')}</div>
    </div></div></section>
  ${ids.length ? `<section class="band fl-band" id="flist"><div class="wrap">${fridgeList(ids)}</div></section>` : ''}
  <section class="band"><div class="wrap"><div class="sec-h"><div><p class="eb">Ready to Cook</p><h2>現在就能做 <span class="num" style="color:var(--leaf)">${ok.length}</span> 道</h2></div></div>
    <div class="grid">${ok.length ? ok.map(([r]) => recipeCard(r)).join('') : '<p class="empty-st">還湊不出一道完整的菜，看看下面差一點就能做的。</p>'}</div></div></section>
  <section class="band peach"><div class="wrap"><div class="sec-h"><div><p class="eb">Almost There</p><h2>再買 1～2 樣就能做</h2></div></div>
    <div class="grid">${near.slice(0, 12).map(([r]) => recipeCard(r)).join('') || '<p class="empty-st">先放幾樣食材進冰箱。</p>'}</div></div></section>`;
};

V.week = () => {
  const sh = shopping(), cost = [...sh.A, ...sh.B].reduce((s, x) => s + x.cost, 0);
  const ti = planIdx(), me = S.tab === 'me', plan = me ? S.me.plan : S.plan, who = me ? 'me' : 'fam';
  const n = new Set(plan.days.flatMap(d => slotsOf(d).map(([k]) => d[k]).filter(x => x && x !== 'left'))).size;
  const avg = Math.round(plan.days.reduce((a, d, i) => a + kcalOf(d, i, plan), 0) / 7);
  const controls = me
    ? `<div class="row"><span class="ctl-l">飲食需求</span><div class="seg" role="group" aria-label="個人飲食需求">${ME_MODES.map(([k, t]) => `<button data-mm="${k}" class="${S.me.mode === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        <button class="btn" id="meOn">${S.me.on ? '列入購物清單：是' : '列入購物清單：否'}</button>
        <button class="btn red" id="replanMe">${ICON.dice}重新排個人餐</button><a class="btn yel" href="#shop">${ICON.cart}看購物清單</a></div>`
    : `<div class="row"><span class="ctl-l">人數</span><div class="seg" role="group" aria-label="人數">${[1, 2, 3, 4, 5, 6].map(p => `<button data-ppl="${p}" class="${S.people === p ? 'on' : ''}">${p}</button>`).join('')}</div>
        <span class="ctl-l">風格</span><div class="seg" role="group" aria-label="家庭菜單風格">${FAM_MODES.map(([k, t]) => `<button data-fm="${k}" class="${S.mode === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      <div class="row" style="margin-top:10px"><button class="btn" id="lunchT">${S.lunch ? '午餐：有排' : '午餐：不排'}</button><button class="btn" id="snackT">${S.snack ? '點心：有排' : '點心：不排'}</button>
        <button class="btn red" id="replan">${ICON.dice}重新排一週</button><a class="btn yel" href="#shop">${ICON.cart}看購物清單</a></div>`;
  const care = me ? `<section class="band"><div class="wrap care-note"><div><p class="eb">Eating Guide</p><h2>${S.me.mode === 'fit' ? '減脂' : '三高友善'}的吃法</h2></div>
    <ul>${(S.me.mode === 'fit' ? ['每餐先吃蔬菜、再吃蛋白質、最後吃澱粉。', '蛋白質每餐一個手掌大（雞胸、魚、豆腐、蛋）。', '澱粉每餐半碗到一碗，多選糙米、燕麥、地瓜。', '少油炸、少勾芡、少含糖飲料，水果一天兩個拳頭。']
      : ['少鹽：醬料減半，改用蔥薑蒜、檸檬、香料提味，少吃加工肉品和醃漬物。', '控糖：飯麵每餐半碗到一碗，白飯換糙米或五穀；不喝含糖飲料，甜點改低 GI 水果。', '少油：用蒸、煮、燙、少油煎，少吃五花肉、培根、油炸物。', '吃的順序：先蔬菜、再蛋白質、最後澱粉，血糖比較穩。', '每道食譜頁都有「三高版怎麼改」，照著把鹽糖油減量。'])
      .map(t => `<li>${t}</li>`).join('')}</ul>
    <p class="legend">這是一般性的飲食原則，不能取代醫療建議；份量和限制請以醫師、營養師的建議為準，有用藥的人改變飲食前先和醫師討論。</p></div></section>` : '';
  return `<section class="band yellow"><div class="wrap"><div class="sec-h"><div><img class="ttl-pic" src="img/w/weekly-menu.webp" alt=""><p class="eb">${me ? 'My Plate' : 'Weekly Menu'}</p><h1>${me ? '我的個人餐' : '一週菜單'}</h1>
    <p class="lead">${me ? '一個人吃的份量（1 人份）。依你的飲食需求只挑合適的食譜，午餐、晚餐、湯和點心都排好，食材會一起算進購物清單。' : `家庭 ${S.people} 人份。晚餐三菜一湯、午餐隔天帶便當或一鍋料理，另外排了每天的點心；會優先用快到期的食材、同一種肉不連續兩天。`}</p></div>
    <div class="stats"><div class="card stat"><b>${n}</b><span>道不同的菜</span></div><div class="card stat"><b>${avg}</b><span>每人每天約大卡</span></div><div class="card stat"><b>$${cost.toLocaleString()}</b><span>本週食材費（合計）</span></div></div></div>
    <div class="wtabs" role="tablist"><button role="tab" data-tab="fam" class="${me ? '' : 'on'}" aria-selected="${!me}">家庭菜單<small>${S.people} 人份</small></button><button role="tab" data-tab="me" class="${me ? 'on' : ''}" aria-selected="${me}">我的個人餐<small>1 人份・${ME_MODES.find(x => x[0] === S.me.mode)[1]}</small></button></div>
    ${controls}</div></section>
  ${care}
  <section class="band"><div class="wrap week">${plan.days.map((d, i) => { const L = dayLabel(i); return `<div class="card day ${i === ti ? 'today' : ''}">
    <div class="day-h"><span class="dn">${L.n}</span><span class="wd"><i>${WD_EN[parse(L.date).getDay()]}</i>星期${L.w}${i === ti ? '・今天' : ''}</span></div>
    ${me || S.lunch ? `<div class="meal-l">午餐</div>${slot(d, i, 'l', who)}` : ''}<div class="meal-l">晚餐</div>${slot(d, i, 'm', who)}${slot(d, i, 'v', who)}${slot(d, i, 's', who)}
    ${d.x !== null && (me || S.snack) ? `<div class="meal-l">點心</div>${slot(d, i, 'x', who)}` : ''}
    <div class="kcal"><span>約 ${kcalOf(d, i, plan)}</span> 大卡／人</div></div>`; }).join('')}</div></section>`;
};
function slot(d, i, k, who = 'fam') {
  const id = d[k], plan = PL(who);
  if (id === 'left' || !id || !R[id]) { const prev = i > 0 && R[plan.days[i - 1].m]; return `<div class="slot empty"><span></span><span class="nm">${id === 'left' && prev ? `便當：昨晚的${prev.n}` : '不排'}</span><button class="sw" data-sw="${who}-${i}-${k}" aria-label="換一道">${ICON.swap}</button></div>`; }
  const r = R[id];
  return `<div class="slot">${dishSVG(r)}<button class="nm" data-r="${id}" data-who="${who}">${r.n}</button><button class="sw" data-sw="${who}-${i}-${k}" aria-label="換掉${r.n}">${ICON.swap}</button></div>`;
}

/* ========== 購物清單：要買／家裡有／已買 → 買完放進冰箱 ========== */
const SEA_PRICE = {醬油: 65, 低鈉醬油: 90, 蠔油: 75, 素蠔油: 75, 鹽: 25, 糖: 35, 冰糖: 45, 黑糖: 45, 米酒: 45, 紹興酒: 80, 香油: 95, 麻油: 150, 黑麻油: 150, 醋: 45, 白醋: 40, 烏醋: 45, 太白粉: 30, 番茄醬: 55, 味醂: 95, 豆瓣醬: 65, 白胡椒: 55, 黑胡椒: 65, 芝麻醬: 95, 胡麻醬: 95, 咖哩塊: 85, 味噌: 120, 食用油: 160, 橄欖油: 260, 魚露: 90, 柴魚片: 80, 蜂蜜: 220, 白芝麻: 45, 油蔥酥: 70, 甜麵醬: 55, 花椒: 60, 五香粉: 45, 奶油: 120, 泡打粉: 55, 香草精: 90, 檸檬汁: 60};
const seaPrice = n => SEA_PRICE[n] || 60;
/* 調味料插圖（img/w/sea/）：同類共用一張，沒有對應的顯示字 */
const SEA_IMG = {蜂蜜: 'honey', 糖或蜂蜜: 'honey', 油蔥酥: 'shallot', 白芝麻: 'sesame', 肉桂粉: 'cinnamon', 柴魚片: 'bonito', 咖哩塊: 'curry', 檸檬汁: 'lemonjuice', 檸檬: 'lemonjuice', 泡打粉: 'bakingpowder', 小蘇打粉: 'bakingpowder', 花椒: 'sichuanpepper', 花椒粉: 'sichuanpepper', 八角: 'staranise', 辣油: 'chilioil', 乾辣椒: 'driedchili', 甜麵醬: 'sweetbean', 海苔絲: 'nori', 魚露: 'fishsauce', 堅果: 'nuts', 無調味堅果: 'nuts', 熟花生: 'nuts', 二砂糖: 'sugar', 糖粉: 'sugar', 醬油: 'soy', 低鈉醬油: 'soy', 醬油膏: 'soy', 蠔油: 'oyster', 素蠔油: 'oyster', 鹽: 'salt', 糖: 'sugar', 冰糖: 'sugar', 黑糖: 'sugar', 米酒: 'ricewine', 紹興酒: 'ricewine', 香油: 'sesameoil', 麻油: 'sesameoil', 黑麻油: 'sesameoil', 醋: 'vinegar', 白醋: 'vinegar', 烏醋: 'blackvinegar', 太白粉: 'starch', 番茄醬: 'ketchup', 味醂: 'mirin', 豆瓣醬: 'doubanjiang', 白胡椒: 'pepper', 白胡椒粒: 'pepper', 黑胡椒: 'pepper', 五香粉: 'pepper', 花椒: 'pepper', 芝麻醬: 'sesamepaste', 胡麻醬: 'sesamepaste', 味噌: 'miso', 食用油: 'oil', 橄欖油: 'oil'};
const seaPic = (n, cls) => SEA_IMG[n] ? `<img class="${cls}" src="img/w/sea/${SEA_IMG[n]}.webp" alt="" loading="lazy">` : `<span class="${cls} sea-tx">${n.slice(0, 1)}</span>`;
/* 市場動線：先蔬果攤、再肉攤海鮮、最後超市乾貨與調味料 */
const STALL = [['蔬果攤', 'Produce', ['蔬菜', '水果', '辛香', '菇類']], ['肉攤', 'Butcher', ['肉類']], ['海鮮攤', 'Fishmonger', ['海鮮']], ['超市', 'Grocery', ['蛋豆奶', '主食', '烘焙點心', '乾貨養生']]];
function shopItems() {
  const sh = shopping(), need = S.need || {};
  const sea = seasonings().filter(([n]) => S.pantry[n] === false).map(([n, rs]) => ({id: 'sea-' + n, sea: true, f: {name: n, cat: '調味料', unit: '瓶'}, buy: 1, cost: seaPrice(n), trip: 'A', recipes: rs, days: []}));
  const extra = sh.have.filter(x => need[x.id]).map(x => ({...x, trip: 'A', buy: Math.max(1, Math.ceil(x.q / x.f.step - .05)) * x.f.step, cost: Math.max(1, Math.ceil(x.q / x.f.step - .05)) * x.f.price, extra: true}));
  const inPlan = new Set([...sh.A, ...sh.B, ...extra].map(x => x.id));
  const manual = Object.keys(S.buy).filter(id => ING[id] && !PANTRY.includes(id) && !inPlan.has(id)).map(id => { const f = ING[id]; return {id, f, q: f.step, buy: f.step, cost: f.price || 0, trip: 'A', recipes: [], days: [], manual: true}; });
  return {A: [...sh.A, ...extra, ...manual, ...sea], B: sh.B, have: sh.have.filter(x => !need[x.id] && !S.buy[x.id]), sea};
}
const ckKey = x => x.sea ? x.id : x.trip + '-' + x.id;
function shopStats(it) {
  const all = [...it.A, ...it.B], got = all.filter(x => S.checked[ckKey(x)]);
  return {n: all.length, got: got.length, total: all.reduce((s, x) => s + x.cost, 0), spent: got.reduce((s, x) => s + x.cost, 0), left: all.filter(x => !S.checked[ckKey(x)]).reduce((s, x) => s + x.cost, 0)};
}
V.shop = () => {
  const it = shopItems(), st = shopStats(it), L0 = dayLabel(0), L3 = dayLabel(3), run = S.shopMode === 'run';
  const sea = seasonings(), seaUnknown = sea.filter(([n]) => S.pantry[n] == null).length;
  const row = x => { const k = ckKey(x), done = S.checked[k];
    return `<div class="sl ${done ? 'done' : ''}"><label class="sl-ck"><input type="checkbox" data-ck="${k}" ${done ? 'checked' : ''} aria-label="已買 ${x.f.name}"><i></i></label>
      ${x.sea ? seaPic(x.f.name, 'sl-pic sea') : foodSVG(x.id)}<span class="sl-t"><b>${x.f.name}${x.extra ? '<em>補貨</em>' : ''}${x.manual ? '<em>自己加的</em>' : ''}</b><small>${x.manual ? (inFridge(x.id) ? '冰箱還有一些，補貨' : '不在這週菜單裡') : x.sea ? '調味料・' + x.recipes.slice(0, 2).join('、') : x.recipes.slice(0, 2).join('、') + (x.recipes.length > 2 ? ` 等 ${x.recipes.length} 道` : '')}</small></span>
      <span class="sl-q">${x.sea ? '1 瓶' : fmtQ(x.buy, x.f.unit)}<small>${x.cost ? '$' + x.cost : '價格未填'}</small></span>
      ${run ? '' : x.sea ? `<button class="sl-x" data-seahave="${x.f.name}" title="家裡其實有">家裡有</button>` : x.manual ? `<button class="sl-x" data-buy="${x.id}">不買了</button>` : x.extra ? `<button class="sl-x" data-noneed="${x.id}" title="家裡的夠用">夠用了</button>` : `<button class="sl-x" data-have="${x.id}" title="家裡已經有，不用買">家裡有</button>`}</div>`; };
  const byCat = list => CATS.map(c => { const l = list.filter(x => x.f.cat === c); return l.length ? `<div class="cat-h">${c}<i>${CAT_EN[c]}</i></div>${l.map(row).join('')}` : ''; }).join('') + (list.some(x => x.sea) ? `<div class="cat-h">調味料<i>Pantry</i></div>${list.filter(x => x.sea).map(row).join('')}` : '');
  const byStall = list => STALL.map(([n, en, cats]) => { const l = list.filter(x => cats.includes(x.f.cat)); return l.length ? `<div class="stall"><h4>${n}<i>${en}</i><span>${l.filter(x => S.checked[ckKey(x)]).length}/${l.length}</span></h4>${l.map(row).join('')}</div>` : ''; }).join('') + (list.some(x => x.sea) ? `<div class="stall"><h4>調味料<i>Pantry</i><span>${list.filter(x => x.sea && S.checked[ckKey(x)]).length}/${list.filter(x => x.sea).length}</span></h4>${list.filter(x => x.sea).map(row).join('')}</div>` : '');
  const sum = l => l.reduce((s, x) => s + x.cost, 0);
  const trip = (k, label, chip, date, l, empty) => `<div class="card pad trip"><h3><span class="chip ${chip}">${label}</span>${date.m}/${date.n}（${date.w}）<span class="trip-sum">$${sum(l).toLocaleString()}</span></h3>
    ${l.length ? byCat(l) : `<p class="legend">${empty}</p>`}
    ${l.length ? `<div class="trip-foot"><span>已買 ${l.filter(x => S.checked[ckKey(x)]).length}／${l.length}</span><button class="btn sm" data-done="${k}">這趟買完了，放進冰箱</button></div>` : ''}</div>`;
  const runList = (S.runTrip === 'B' ? it.B : S.runTrip === 'all' ? [...it.A, ...it.B] : it.A);
  const pct = st.n ? Math.round(st.got / st.n * 100) : 0;
  return `<section class="band yellow"><div class="wrap"><div class="sec-h"><div><img class="ttl-pic" src="img/w/market.webp" alt=""><p class="eb">Shopping List</p><h1>購物清單</h1>
    <p class="lead">依一週菜單算好份量（家庭 ${S.people} 人${S.me.on ? '＋我的個人餐' : ''}）。每樣可以標「家裡有」，就不用買；去買的時候切到「逛市場」，邊買邊勾，買完一鍵放進冰箱。</p></div>
    <div class="shop-sum"><div><b class="num">$${st.total.toLocaleString()}</b><span>預估總額</span></div><div><b class="num">${st.n}</b><span>要買幾樣</span></div><div><b class="num">${it.have.length}</b><span>家裡已有</span></div>
      <div class="ss-bar"><p><span>已買 ${st.got}／${st.n}</span><span>已花 $${st.spent.toLocaleString()}・還要 $${st.left.toLocaleString()}</span></p><i style="--p:${pct}%"></i></div></div></div>
    <div class="wtabs shop-tabs" role="tablist"><button role="tab" data-smode="plan" class="${run ? '' : 'on'}" aria-selected="${!run}">整理清單<small>確認家裡有什麼</small></button><button role="tab" data-smode="run" class="${run ? 'on' : ''}" aria-selected="${run}">逛市場<small>照攤位順序邊買邊勾</small></button></div>
  </div></section>
  ${run ? `<section class="band"><div class="wrap run">
    <div class="run-top"><div class="seg">${[['A', `第一次 ${L0.m}/${L0.n}`], ['B', `第二次 ${L3.m}/${L3.n}`], ['all', '全部']].map(([k, n]) => `<button data-rtrip="${k}" class="${(S.runTrip || 'A') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="row no-print"><button class="btn sm" id="copyList">複製清單文字</button><button class="btn sm" onclick="print()">列印</button></div></div>
    ${runList.length ? byStall(runList) : '<p class="legend">這一趟沒有要買的東西。</p>'}
    <div class="run-bar"><div><b>$${runList.filter(x => S.checked[ckKey(x)]).reduce((s, x) => s + x.cost, 0).toLocaleString()}</b><span>／預估 $${sum(runList).toLocaleString()}・已買 ${runList.filter(x => S.checked[ckKey(x)]).length}／${runList.length}</span></div>
      <button class="btn red" data-done="${S.runTrip || 'A'}">買完了，放進冰箱</button></div>
  </div></section>` : `<section class="band"><div class="wrap"><div class="card pad shop-add"><h3>自己加一樣</h3><p class="sub">菜單以外想買的，打名字加進第一次採買；清單裡沒有的食材會自動新增成「自訂」。</p>${addBar('shop')}</div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap trips">
    ${trip('A', '第一次', 'main', L0, it.A, '這次沒有要買的。')}
    ${trip('B', '第二次', 'soup', L3, it.B, '這週不用第二次採買，一次買齊就好。')}
    <div><div class="card pad trip"><h3><span class="chip veg">家裡已有</span>不用買</h3><p class="sub">冰箱裡有的食材。份量不夠就按「不夠，要買」，會加回第一次採買。</p>
      ${it.have.length ? it.have.map(x => `<div class="sl have">${foodSVG(x.id)}<span class="sl-t"><b>${x.f.name}</b><small>這週要用 ${fmtQ(x.q, x.f.unit)}</small></span><button class="sl-x" data-need="${x.id}">不夠，要買</button></div>`).join('') : '<p class="legend">冰箱裡沒有這週會用到的食材。</p>'}</div>
    <div class="card pad trip" style="margin-top:22px"><h3>調味料</h3><p class="sub">${seaUnknown ? `還有 ${seaUnknown} 樣沒確認。` : '都確認好了。'}點一下切換：家裡有／要買。要買的會加進第一次採買和總額。</p>
      <div class="sea-grid">${sea.map(([n, rs]) => { const v = S.pantry[n]; return `<button class="sea ${v === true ? 'ok' : v === false ? 'buy' : ''}" data-sea="${n}" title="${rs.join('、')}">${seaPic(n, 'sea-pic')}<b>${n}</b><small>${v === true ? '家裡有' : v === false ? `要買 $${seaPrice(n)}` : '還沒確認'}</small></button>`; }).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn sm" data-seaall="1">全部都有</button><button class="btn sm" id="resetCk">清除勾選</button><button class="btn sm" id="copyList">複製清單文字</button></div></div></div>
  </div></section>`}`;
};
function listText() {
  const it = shopItems(), st = shopStats(it), L0 = dayLabel(0), L3 = dayLabel(3), out = [`冰箱食譜小廚房・採買清單（家庭 ${S.people} 人${S.me.on ? '＋個人餐' : ''}）`, `預估 $${st.total}`];
  const add = (t, l) => { if (!l.length) return; out.push('', `${t}　$${l.reduce((s, x) => s + x.cost, 0)}`);
    STALL.forEach(([n, , cats]) => { const g = l.filter(x => cats.includes(x.f.cat)); if (g.length) { out.push(`〔${n}〕`); g.forEach(x => out.push(`${S.checked[ckKey(x)] ? '■' : '□'} ${x.f.name} ${fmtQ(x.buy, x.f.unit)}　約 $${x.cost}`)); } });
    const s = l.filter(x => x.sea); if (s.length) { out.push('〔調味料〕'); s.forEach(x => out.push(`${S.checked[ckKey(x)] ? '■' : '□'} ${x.f.name}　約 $${x.cost}`)); } };
  add(`【第一次 ${L0.m}/${L0.n}】`, it.A); add(`【第二次 ${L3.m}/${L3.n}】`, it.B);
  if (it.have.length) out.push('', '【家裡已有，不用買】', it.have.map(x => x.f.name).join('、'));
  return out.join('\n');
}
/* 買完：勾起來的食材放進冰箱（放入日＝今天）、調味料記成家裡有 */
function finishTrip(k) {
  const it = shopItems(), l = k === 'B' ? it.B : k === 'all' ? [...it.A, ...it.B] : it.A;
  const got = l.filter(x => S.checked[ckKey(x)]);
  if (!got.length) { toast('先勾選已經買到的東西'); return; }
  got.forEach(x => { if (x.sea) S.pantry[x.f.name] = true; else { S.fridge[x.id] = TODAY; if (S.need) delete S.need[x.id]; delete S.buy[x.id]; } delete S.checked[ckKey(x)]; });
  S.sample = false; save(); render(true); toast(`已放進冰箱 ${got.filter(x => !x.sea).length} 樣${got.some(x => x.sea) ? `、調味料 ${got.filter(x => x.sea).length} 樣` : ''}`);
}

/* ========== 食譜與食材圖鑑 ========== */
let rf = {t: 'all', q: '', quick: false, can: false, tag: '', st: ''};
V.recipes = () => `<section class="band yellow"><div class="wrap"><img class="ttl-pic" src="img/w/cook-along.webp" alt=""><p class="eb">Recipes</p><h1>食譜 ${RECIPES.length} 道</h1><p class="lead">家常菜、減脂、三高友善、素食、養生、點心糕點、主食飯麵粥都有。每道都有份量、步驟、計時器和小撇步；點「跟著做」會一步一步唸給你聽。</p></div></section>
  <section class="band"><div class="wrap"><div class="filters">
    <input class="search" id="q" type="search" placeholder="搜尋菜名或食材，例如：雞蛋、豆腐" value="${rf.q}" aria-label="搜尋食譜">
    ${[['all', '全部'], ['main', '主菜'], ['veg', '配菜'], ['soup', '湯品'], ['one', '主食飯麵粥'], ['sweet', '點心糕點']].map(([k, n]) => `<button class="fbtn ${rf.t === k ? 'on' : ''}" data-ft="${k}">${n}</button>`).join('')}
    ${rf.t === 'one' ? `<span class="fsub">${Object.keys(STAPLE).map(k => `<button class="fbtn sub ${rf.st === k ? 'on' : ''}" data-fst="${k}">${k} <small>${STAPLE[k].length}</small></button>`).join('')}</span>` : ''}
    <span class="fsep"></span>${Object.keys(TAG_NAME).map(g => `<button class="fbtn tagb tg-${g} ${rf.tag === g ? 'on' : ''}" data-tag="${g}">${TAG_NAME[g]} <small>${RECIPES.filter(r => r.g.includes(g)).length}</small></button>`).join('')}<span class="fsep"></span>
    <button class="fbtn ${rf.quick ? 'on' : ''}" data-fq>15 分鐘內</button><button class="fbtn ${rf.can ? 'on' : ''}" data-fc>冰箱能做</button></div>
    <div class="grid" id="rgrid">${recipeGrid()}</div></div></section>`;
function recipeGrid() {
  const q = rf.q.trim();
  const l = RECIPES.filter(r => (rf.t === 'all' || r.t === rf.t) && (!rf.st || rf.t !== 'one' || STAPLE[rf.st].includes(r.id)) && (!rf.tag || r.g.includes(rf.tag)) && (!rf.quick || r.m <= 15) && (!rf.can || match(r).ok) &&
    (!q || r.n.includes(q) || r.ing.some(([id]) => ING[id].name.includes(q))));
  return l.length ? l.map(r => recipeCard(r)).join('') : '<p class="empty-st">找不到符合的食譜，換個關鍵字試試。</p>';
}

let ff = '全部';
V.foods = () => `<section class="band yellow"><div class="wrap"><p class="eb">Ingredients</p><h1>食材圖鑑</h1><p class="lead">每樣食材怎麼挑、怎麼存、可以做哪些菜。點菜名直接看食譜。</p><p class="legend st-note"><span class="st-tag cold">冷藏</span><span class="st-tag room">常溫陰涼處</span><span class="st-tag dry">常溫乾貨</span>保存天數都是買回來、還沒煮的狀態；煮熟的菜放涼後冷藏，2～3 天內吃完。</p>
  <div class="fcat-box" style="margin-top:18px">${catTiles({cur: ff, attr: 'fc2', n: c => ING_RAW.filter(x => x[2] === c && inFridge(x[0])).length, sub: c => `${CAT_EN2[c]}・${catCount(c)} 種`, extra: [['全部', ICO_ALL, '全部', `All・${ING_RAW.length} 種`, 0]]})}</div></div></section>
  <section class="band"><div class="wrap foods">${ING_RAW.filter(x => ff === '全部' || x[2] === ff).map(x => { const f = ING[x[0]], uses = RECIPES.filter(r => r.ing.some(([i]) => i === f.id));
    return `<div class="card fd">${foodSVG(f.id)}<div><h3>${f.name}<span class="chip">${f.cat}</span>${inFridge(f.id) ? '<span class="chip ok">冰箱有</span>' : ''}</h3>
      ${f.custom ? '<p class="legend">自己新增的食材，還沒有插圖，先用虛線標籤代替。</p>' : ''}<p class="legend"><span class="st-tag ${storeOf(f.id).k}">${storeOf(f.id).place}</span>${inFridge(f.id) ? `<span class="st-tag at">你家放${whereOf(f.id) === 'f' ? '冰箱' : '儲物櫃'}</span>` : ''}未煮可放 <b>${fmtDays(f.keep)}</b>・${storeOf(f.id).how}<br>常見買法 ${fmtQ(f.step, f.unit)}${f.price ? ` 約 $${f.price}` : ''}</p><p>${f.tip}</p>
      <div class="uses">${uses.map(r => `<button data-r="${r.id}">${r.n}</button>`).join('')}</div>
      <div class="row fd-act"><button class="sl-x ${S.buy[f.id] ? 'on' : ''}" data-buy="${f.id}">${S.buy[f.id] ? '✓ 在購物清單' : '＋ 加入購物清單'}</button><button class="sl-x ${inFridge(f.id) ? 'on' : ''}" data-f="${f.id}">${inFridge(f.id) ? '✓ 在冰箱（點了拿出）' : '放進冰箱'}</button>${f.custom ? `<button class="sl-x" data-cdel="${f.id}">刪除這個自訂食材</button>` : ''}</div></div></div>`; }).join('')}</div></section>`;



/* ========== 食譜詳細頁 ========== */
let SP = 4;
function openRecipe(id, ppl) {
  if (ppl) SP = ppl;
  const r = R[id], m = match(r), sc = SP / 2;
  $('#sheet-body').innerHTML = `<button class="x" data-close aria-label="關閉">×</button>
  <div class="d-top t-${r.t}"><div>${dishSVG(r)}</div><div><div class="row" style="gap:6px"><span class="chip ${r.t}">${TYPE_NAME[r.t]}</span>${tagChips(r)}</div><p class="eb" style="margin-top:12px">${r.en}</p><h2 id="sheet-title" class="d-title">${r.n}</h2>
    <div class="meta"><span><b>${r.m}</b> 分鐘</span><span class="sp">${[1, 2, 4].concat(S.people > 4 ? [S.people] : []).map(p => `<button data-sp="${p}" class="${SP === p ? 'on' : ''}">${p} 人</button>`).join('')}</span><span>約 <b>${r.k}</b> 大卡／人</span><span>難度 ${'●'.repeat(r.d)}${'○'.repeat(3 - r.d)}</span></div>
    <div class="d-actions"><button class="btn red" data-cook="${r.id}">${ICON.play}跟著做</button><a class="btn" href="${ytURL(r)}" target="_blank" rel="noopener">${ICON.yt}看做菜影片</a></div></div></div>
  <div class="d-body"><div><p class="eb">Ingredients</p><h3>食材</h3><ul class="ilist">${r.ing.map(([i, q]) => `<li>${foodSVG(i)}<span><b>${ING[i].name}</b>${PANTRY.includes(i) ? '' : inFridge(i) ? '<span class="hv">冰箱有</span>' : '<span class="miss">要買</span>'}</span><span class="q">${fmtQ(q * sc, ING[i].unit)}</span></li>`).join('')}</ul>
    <div class="seas"><b>調味料</b>（${SP} 人份）<br>${scaleText(r.sea, sc)}</div>
    <p class="eb" style="margin-top:26px">Add to Menu</p><h3>加到菜單</h3><div class="addday">${PL(S.tab === 'me' ? 'me' : 'fam').days.map((d, i) => { const L = dayLabel(i); return `<button class="btn sm" data-add="${i}">${L.m}/${L.n} ${L.w}</button>`; }).join('')}</div>
    <p class="legend">${r.t === 'one' ? '會放在那天的午餐' : r.t === 'sweet' ? '會放在那天的點心' : `會換掉那天晚餐的${TYPE_NAME[r.t]}`}（${S.tab === 'me' ? '我的個人餐' : '家庭菜單'}）</p></div>
    <div><p class="eb">Method</p><h3>做法</h3><ol class="slist">${r.steps.map((s, si) => { const [t, sec] = s.split('|'); return `<li><span class="sn" aria-hidden="true">${si + 1}</span><div>${scaleText(t, sc)}${sec ? `<button class="tbtn" data-timer="${sec}" data-tn="${r.n}">⏱ ${fmtT(+sec)}</button>` : ''}</div></li>`; }).join('')}</ol>
    <div class="tip"><b>小撇步</b>　${r.tip}</div>${(() => { const ct = careTips(r); return ct.length ? `<details class="care" ${r.g.includes('care') || SP === 1 ? 'open' : ''}><summary>三高／減脂版怎麼改</summary><ul>${ct.map(x => `<li>${x}</li>`).join('')}</ul><p class="legend">一般原則，實際份量請依醫師、營養師建議。</p></details>` : ''; })()}${m.miss.length ? `<p class="legend" style="margin-top:12px">還缺：${m.miss.map(i => ING[i].name).join('、')}</p>` : ''}</div></div>`;
  $('#sheet-body').dataset.id = id;
  $('#sheet').hidden = false; $('#sheet-body').scrollTop = 0; $('#sheet-body .x').focus();
}
const fmtT = s => s >= 60 ? `${Math.round(s / 60)} 分` : `${s} 秒`;

/* ========== 計時器（全站共用一個） ========== */
let TM = null, actx = null;
function beep() { try { actx = actx || new AudioContext(); [0, .35, .7].forEach(t => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.25, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + t + .3); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .3); }); } catch (e) {} }
function startTimer(sec, name) {
  try { actx = actx || new AudioContext(); actx.resume(); } catch (e) {}
  clearInterval(TM && TM.h); TM = {end: Date.now() + sec * 1000, name, total: sec};
  TM.h = setInterval(tick, 250); tick(); toast(`${name}：計時 ${fmtT(sec)} 開始`);
}
function tick() {
  if (!TM) return;
  const left = Math.max(0, Math.round((TM.end - Date.now()) / 1000));
  const t = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
  document.querySelectorAll('[data-clock]').forEach(el => el.textContent = t); if (CK) ckTimerUI();
  if (left <= 0) { clearInterval(TM.h); beep(); if (CK && TM.ck === CK.i && CK.voice) setTimeout(() => say('時間到囉！'), 1200); toast(`⏰ ${TM.name} 時間到！`); TM = null; document.querySelectorAll('[data-clock]').forEach(el => el.textContent = '時間到'); }
}

/* 語音：和「起身小花園」同一個聲音——先播預錄的曉臻語音檔（voice/雜湊.mp3），沒有才用瀏覽器內建語音；說話時背景音樂自動調小 */
let zhVoice = null, QUIET = false;
function pickVoice() { try { const v = speechSynthesis.getVoices(), tw = v.filter(x => /zh[-_]TW/i.test(x.lang));
  zhVoice = null; for (const n of ['Meijia', '美佳', 'Yating', 'HsiaoChen', 'Hanhan', 'Sandy', 'Shelley', 'Flo']) { const f = tw.find(x => x.name.includes(n)); if (f) { zhVoice = f; break; } }
  if (!zhVoice) zhVoice = tw.find(x => !/Eddy|Grandpa|Reed|Rocko/.test(x.name)) || tw[0] || v.find(x => /zh/i.test(x.lang)) || null; } catch (e) {} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
const vhash = t => { let h = 5381; for (let k = 0; k < t.length; k++) h = ((h * 33) ^ t.charCodeAt(k)) >>> 0; return h.toString(36); };
let vAudio = null;
let vSrc = null, sayTok = 0; const VBUF = {};
function loadPack(id) { if (!AC || !window.VOICE_INDEX || !VOICE_INDEX[id]) return Promise.resolve(null); return VBUF[id] = VBUF[id] || fetch('voice/pack/' + id + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((res, rej) => AC.decodeAudioData(b, res, rej))).catch(() => null); }
function stopVoice() { if (QUIET) return; sayTok++; try { speechSynthesis.cancel(); } catch (e) {} if (vAudio) { try { vAudio.pause(); } catch (e) {} vAudio = null; } if (vSrc) { vSrc.onended = null; try { vSrc.stop(); } catch (e) {} vSrc = null; } try { Music.setDuck(1); } catch (e) {} }
function sayTTS(text, done) {
  if (!('speechSynthesis' in window)) return done && done(false);
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-TW'; if (zhVoice) u.voice = zhVoice; u.rate = 1.02; u.pitch = 1.1;
    u.onstart = () => Music.setDuck(.3); u.onend = () => { Music.setDuck(1); done && done(true); }; u.onerror = () => Music.setDuck(1); speechSynthesis.speak(u); } catch (e) { done && done(false); }
}
function sayFile(text, done) {
  try { const au = new Audio('voice/' + vhash(text) + '.mp3'); vAudio = au;
    const fb = () => { if (vAudio === au) { vAudio = null; sayTTS(text, done); } };
    au.onplaying = () => Music.setDuck(.3);
    au.onended = () => { if (vAudio === au) { vAudio = null; Music.setDuck(1); done && done(true); } }; au.onerror = fb;
    const pr = au.play(); if (pr && pr.catch) pr.catch(fb); } catch (e) { sayTTS(text, done); }
}
function say(text, done) {
  if (QUIET) return; stopVoice();
  const h = vhash(text), VI = window.VOICE_INDEX || {}, pid = CK && VI[CK.r.id] && VI[CK.r.id][h] ? CK.r.id : VI._common && VI._common[h] ? '_common' : null;
  if (!pid || !AC) return sayFile(text, done);
  const tok = sayTok, [st, dur] = VI[pid][h];
  loadPack(pid).then(buf => {
    if (tok !== sayTok) return;
    if (!buf) return sayFile(text, done);
    const src = AC.createBufferSource(); src.buffer = buf; src.connect(AC.destination); vSrc = src; Music.setDuck(.3);
    src.onended = () => { if (vSrc !== src) return; vSrc = null; Music.setDuck(1); done && done(true); };
    src.start(0, st, Math.min(dur, buf.duration - st));
  });
}
/* 跟著做會唸的句子（產生語音檔也用這個） */
function cookText(r, sc, k) { return k === 0 ? `今天做「${r.n}」，大約 ${r.m} 分鐘。先準備：${r.ing.map(([x, q]) => ING[x].name + ' ' + fmtQ(q * sc, ING[x].unit)).join('、')}。調味料：${scaleText(r.sea, sc)}。` : scaleText(r.steps[k - 1].split('|')[0], sc); }
window.FR_lines = () => { const m = {}; for (const r of RECIPES) for (const sc of [.5, 1, 2]) for (let k = 0; k <= r.steps.length; k++) { const t = cookText(r, sc, k); m[vhash(t)] = t; } ['完成了！辛苦了，開動吧！', '時間到囉！'].forEach(t => m[vhash(t)] = t); return Object.entries(m).map(([h, t]) => ({h, t})); };

/* ========== 跟著做（像影片一樣自動播放＋語音唸步驟＋背景音樂） ========== */
let CK = null, WL = null;
const CK_AUTO_TRACK = r => r.t === 'soup' ? 'rain' : r.t === 'sweet' ? 'forest' : /粥|蒸/.test(r.n) ? 'calm' : /涼拌|沙拉|水果|拌/.test(r.n) ? 'sea' : /炒|爆|宮保/.test(r.n) ? 'step' : 'box';
const ckTrack = () => MUSIC.track === 'auto' && CK ? CK_AUTO_TRACK(CK.r) : MUSIC.track;
function openCook(id) {
  const r = R[id]; CK = {r, i: -1, auto: true, voice: true, sc: SP / 2, got: {}, panel: false};
  unlockAudio(); loadPack(r.id); loadPack('_common'); $('#sheet').hidden = true; $('#cook').hidden = false; document.body.style.overflow = 'hidden';
  try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => WL = w).catch(() => {}); } catch (e) {}
  ckMusic(); showStep(0);
}
function ckMusic() { if (!AC) return; Music.stop(); if (MUSIC.on && CK) { const t = ckTrack(); const keep = MUSIC.track; MUSIC.track = t; setTimeout(() => { Music.start(); MUSIC.track = keep; }, 80); } }
/* 這一步用到哪些食材：步驟文字裡有提到的 */
function stepIng(r, txt) { return r.ing.map(x => x[0]).filter(i => { const n = ING[i].name, c = [n, n.slice(-2), n.slice(1)]; if (/[蛋蔥蒜薑蝦魚菇飯麵]$/.test(n)) c.push(n.slice(-1)); return c.some(w => w.length && w !== '菜' && txt.includes(w)); }).slice(0, 4); }
const ckPad = n => String(n).padStart(2, '0');
function showStep(i) {
  const r = CK.r, total = r.steps.length + 1, last = total - 1, prev = CK.i; CK.i = Math.max(0, Math.min(last + 1, i));
  clearTimeout(CK.h); stopVoice();
  if (CK.i > last) return ckDone();
  $('#cook').classList.remove('still'); if (prev !== -1 && prev !== CK.i) chime('tick');
  const intro = CK.i === 0, txt = cookText(r, CK.sc, CK.i), sec = intro ? '' : r.steps[CK.i - 1].split('|')[1];
  const dur = Math.max(5, txt.length * .24 + 2), pct = CK.i / total;
  const used = intro ? [] : stepIng(r, txt), C = 2 * Math.PI * 170;
  const short = k => k === 0 ? '備料' : r.steps[k - 1].split('|')[0].replace(/[，。；、].*$/, '').slice(0, 8);
  const tname = (TRACKS[ckTrack()] || TRACKS.box).name;
  $('#cook').innerHTML = `<div class="ck-glow" aria-hidden="true"></div>
  <header class="ck-top">
    <button class="ck-x" id="ckClose" aria-label="結束跟著做"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="ck-ttl"><p>Cook Along<span>·</span>${CK.sc * 2} 人份</p><h2>${r.n}</h2></div>
    <div class="ck-tools">
      <button class="ck-pill ${MUSIC.on ? 'on' : ''}" id="ckMusic" aria-expanded="${CK.panel}"><span class="eq ${MUSIC.on ? 'play' : ''}"><i></i><i></i><i></i></span><span class="lbl">${MUSIC.on ? tname : '音樂關'}</span></button>
      <button class="ck-pill ${CK.voice ? 'on' : ''}" id="ckVoice" aria-pressed="${CK.voice}">${CK.voice ? '語音 開' : '語音 關'}</button>
    </div>
    ${CK.panel ? `<div class="ck-panel" role="dialog" aria-label="選擇背景音樂"><p class="ck-ph">Background Music<b>背景音樂</b></p>
      <button class="ck-trk ${MUSIC.track === 'auto' ? 'on' : ''}" data-trk="auto"><b>依菜色自動配</b><small>這道菜會播「${TRACKS[CK_AUTO_TRACK(r)].name}」</small></button>
      ${TRACK_IDS.map(k => `<button class="ck-trk ${MUSIC.track === k ? 'on' : ''}" data-trk="${k}"><b>${TRACKS[k].name}</b><small>${TRACKS[k].desc}</small></button>`).join('')}
      <div class="ck-vol"><span>音量</span><input type="range" id="ckVol" min="0" max="1" step=".05" value="${MUSIC.vol}" aria-label="音樂音量"><button class="ck-pill sm ${MUSIC.on ? '' : 'on'}" id="ckMute">${MUSIC.on ? '關掉音樂' : '打開音樂'}</button></div></div>` : ''}
  </header>
  <main class="ck-main">
    <div class="ck-plate">
      <svg class="ck-ring" viewBox="0 0 360 360" aria-hidden="true"><circle cx="180" cy="180" r="170" class="bg"/><circle cx="180" cy="180" r="170" class="fg" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/>
        ${Array.from({length: total}, (_, k) => { const a = -Math.PI / 2 + 2 * Math.PI * k / total; return `<circle cx="${(180 + 170 * Math.cos(a)).toFixed(1)}" cy="${(180 + 170 * Math.sin(a)).toFixed(1)}" r="${k === CK.i ? 7 : 4}" class="dot ${k < CK.i ? 'done' : k === CK.i ? 'now' : ''}"/>`; }).join('')}</svg>
      <div class="ck-dish">${dishSVG(r)}${ckFx(r)}</div>
      ${used.length ? `<div class="ck-used"><p>這一步用到</p>${used.map(u => `<span>${foodSVG(u)}<b>${ING[u].name}</b></span>`).join('')}</div>` : ''}
    </div>
    <section class="ck-card" aria-live="polite">
      <p class="ck-no"><b>${intro ? 'Prep' : ckPad(CK.i)}</b><span>${intro ? '準備食材' : `步驟 ${CK.i}／${last}`}</span></p>
      ${intro ? `<p class="ck-st">今天做「${r.n}」，約 ${r.m} 分鐘。先把食材點一點，備好就打勾。</p>
        <ul class="ck-prep">${r.ing.map(([x, q]) => `<li><button class="${CK.got[x] ? 'got' : ''}" data-got="${x}" aria-pressed="${!!CK.got[x]}">${foodSVG(x)}<b>${ING[x].name}</b><span>${fmtQ(q * CK.sc, ING[x].unit)}</span><i aria-hidden="true"></i></button></li>`).join('')}</ul>
        <p class="ck-sea"><b>調味料</b>${scaleText(r.sea, CK.sc)}</p>`
      : `<p class="ck-st">${txt}</p>
        ${sec ? `<div class="ck-dial ${TM && TM.ck === CK.i ? (TM.paused ? 'paused' : 'run') : ''}">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" data-ring style="stroke-dasharray:${2 * Math.PI * 52};stroke-dashoffset:0"/></svg>
          <div class="ck-dt"><span class="clock" data-ckclock>${TM && TM.ck === CK.i ? '' : `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`}</span><small>${fmtT(+sec)}</small></div>
          <div class="ck-db"><button class="ck-pill on" id="ckTm">${TM && TM.ck === CK.i ? (TM.paused ? '繼續' : '暫停') : '開始計時'}</button><button class="ck-pill" id="ckTm30">＋30 秒</button>${TM && TM.ck === CK.i ? '<button class="ck-pill" id="ckTmR">重設</button>' : ''}</div></div>` : ''}
        ${CK.i === last && r.tip ? `<p class="ck-tip"><b>小撇步</b>${r.tip}</p>` : ''}`}
      <div class="ck-bar ${CK.auto ? '' : 'paused'}"><i style="--dur:${dur}s"></i></div>
    </section>
  </main>
  <footer class="ck-bot">
    <ol class="ck-rail">${Array.from({length: total}, (_, k) => `<li><button class="${k < CK.i ? 'done' : k === CK.i ? 'now' : ''}" data-go="${k}" aria-label="跳到${k ? '步驟 ' + k : '準備食材'}"><b>${k ? ckPad(k) : '備'}</b><span>${short(k)}</span></button></li>`).join('')}</ol>
    <div class="ck-ctl">
      <button class="ck-rb" id="ckPrev" ${CK.i === 0 ? 'disabled' : ''} aria-label="上一步"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="ck-play" id="ckAuto" aria-label="${CK.auto ? '暫停自動播放' : '自動播放'}">${CK.auto ? '<svg viewBox="0 0 24 24"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>'}</button>
      <button class="ck-rb next" id="ckNext" aria-label="${CK.i === last ? '完成' : '下一步'}">${CK.i === last ? '完成' : '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'}</button>
    </div>
  </footer>`;
  ckTimerUI();
  const rail = $('.ck-rail .now'); if (rail) rail.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'});
  const next = () => { if (!CK || !CK.auto) return; if (sec && !(TM && TM.ck === CK.i)) { CK.auto = false; showStep(CK.i); toast('這一步要計時，按「開始計時」，好了再按下一步'); return; } if (sec) return; if (CK.i < last) showStep(CK.i + 1); };
  if (CK.auto) {
    const me = CK, at = CK.i;
    if (CK.voice) say(txt, ok => { if (CK !== me || CK.i !== at || !CK.auto) return; CK.h = setTimeout(next, ok ? 900 : dur * 1000); });
    else CK.h = setTimeout(next, dur * 1000);
  }
}
function ckRerender() { if (!CK) return; const a = CK.auto, h = CK.h, pi = CK.i; QUIET = true; CK.auto = false; CK.i = -1; try { showStep(pi); $('#cook').classList.add('still'); } finally { QUIET = false; CK.auto = a; CK.h = h; } }
/* 熱的冒煙、冰的閃冰晶、常溫的不加效果 */
function ckFx(r) { const t = tempOf(r); return t === 'hot' ? '<span class="steam"><i></i><i></i><i></i></span>' : t === 'cold' ? '<span class="chill"><i></i><i></i><i></i><i></i></span>' : ''; }
function ckDone() {
  const r = CK.r; chime('done'); stopVoice(); if (CK.voice) say('完成了！辛苦了，開動吧！');
  $('#cook').innerHTML = `<div class="ck-glow" aria-hidden="true"></div><div class="ck-fin">
    <div class="conf" aria-hidden="true">${Array.from({length: 26}, (_, k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 7) * .18}s;--c:${['#E9876B', '#A9C4AF', '#EFE8DC', '#B7CCD3', '#F2C9A8'][k % 5]}"></i>`).join('')}</div>
    <div class="ck-dish big">${dishSVG(r)}${ckFx(r)}</div>
    <p class="ck-no"><b>Bon Appétit</b></p><h2>${r.n} 完成！</h2><p class="ck-st sm">辛苦了，趁熱開動吧。${r.tip ? `<br><small>下次試試：${r.tip}</small>` : ''}</p>
    <div class="ck-ctl"><button class="ck-pill" data-go="0">再看一次</button><button class="ck-pill on" id="ckClose">結束</button></div></div>`;
}
/* 計時器：暫停／＋30 秒／重設，和全站計時器共用 */
function ckTimerUI() {
  const el = $('[data-ckclock]'), ring = $('[data-ring]'); if (!el || !CK) return;
  if (!TM || TM.ck !== CK.i) return;
  const left = TM.paused != null ? TM.paused / 1000 : Math.max(0, (TM.end - Date.now()) / 1000);
  const L = Math.ceil(left); el.textContent = `${pad(Math.floor(L / 60))}:${pad(L % 60)}`;
  if (ring) ring.style.strokeDashoffset = 2 * Math.PI * 52 * (1 - left / TM.total);
}
function ckTimer(act) {
  const sec = +CK.r.steps[CK.i - 1].split('|')[1];
  if (act === 'go') {
    if (TM && TM.ck === CK.i) { if (TM.paused != null) { TM.end = Date.now() + TM.paused; TM.paused = null; TM.h = setInterval(tick, 250); } else { TM.paused = Math.max(0, TM.end - Date.now()); clearInterval(TM.h); } }
    else { startTimer(sec, CK.r.n); TM.ck = CK.i; }
  } else if (act === 'add') { if (TM && TM.ck === CK.i) { if (TM.paused != null) TM.paused += 30000; else TM.end += 30000; TM.total += 30; } else { startTimer(sec + 30, CK.r.n); TM.ck = CK.i; } }
  else if (act === 'reset') { clearInterval(TM && TM.h); TM = null; }
  clearTimeout(CK.h); stopVoice(); CK.auto = false; ckRerender();
}
function closeCook() { clearTimeout(CK && CK.h); stopVoice(); try { Music.stop(); } catch (e) {} try { WL && WL.release(); WL = null; } catch (e) {} CK = null; $('#cook').hidden = true; document.body.style.overflow = ''; }

/* ========== 換菜選單 ========== */
function openPicker(who, i, k) {
  const me = who === 'me', types = {l: me ? ['one', 'main'] : ['one'], m: ['main'], v: ['veg'], s: ['soup'], x: ['sweet']}[k];
  const list = poolFor(types, me ? S.me.mode : S.mode).sort((a, b) => match(b).pct - match(a).pct);
  const L = dayLabel(i), nm = {l: '午餐', m: '主菜', v: '配菜', s: '湯品', x: '點心'}[k];
  $('#picker-body').innerHTML = `<button class="x" data-close aria-label="關閉">×</button><p class="eb">${me ? 'My Plate' : 'Family Menu'}</p><h2>${L.m}/${L.n} 星期${L.w}・換${nm}</h2><p class="legend">${me ? `只列出符合「${ME_MODES.find(x => x[0] === S.me.mode)[1]}」的食譜，` : ''}依冰箱食材符合度排序</p>
    <div class="pick-list">${k === 'l' && !me ? `<button data-pick="left">帶便當<small>前一天晚餐多煮</small></button>` : ''}${k === 'l' || k === 'x' ? `<button data-pick="">不排<small>外食或自由</small></button>` : ''}
    ${list.map(r => `<button data-pick="${r.id}">${dishSVG(r)}${r.n}<small>${r.m} 分・${r.k} 大卡・冰箱有 ${Math.round(match(r).pct * 100)}%</small></button>`).join('')}</div>`;
  $('#picker-body').dataset.slot = `${who}-${i}-${k}`; $('#picker').hidden = false; $('#picker-body .x').focus();
}

/* ========== 路由與事件 ========== */
/* ===== 健康計畫：個人＋全家 ===== */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const ACT = [['sit', '久坐', 1.2, '辦公室、很少走動'], ['light', '輕度', 1.375, '每週運動 1–3 天'], ['mid', '中度', 1.55, '每週運動 3–5 天'], ['high', '高度', 1.725, '每天運動或勞力工作']];
const GOALS = [['lose', '減重'], ['keep', '維持'], ['gain', '增重']];
const CONDS = [['dm', '糖尿病'], ['htn', '高血壓'], ['lipid', '高血脂']];
/* 國健署 每日飲食指南（大卡層級 → 六大類份數） */
const GUIDE_LV = [1200, 1500, 1800, 2000, 2200, 2500, 2700];
const GUIDE = [
  ['全穀雜糧類', '碗', 'rice', [1.5, 2.5, 3, 3, 3.5, 4, 4], '1 碗＝白飯 1 碗／麵條 2 碗／地瓜 1 個半；三分之一以上選未精製'],
  ['豆魚蛋肉類', '份', 'egg', [3, 4, 5, 6, 6, 7, 8], '1 份＝雞蛋 1 顆／板豆腐 80 g／魚或肉約 35 g（3 根手指大小）'],
  ['乳品類', '杯', 'milk', [1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 2], '1 杯＝鮮奶 240 ml／無糖優格 210 g'],
  ['蔬菜類', '份', 'cabbage', [3, 3, 3, 4, 4, 5, 5], '1 份＝煮熟約半碗；深色蔬菜要佔三分之一'],
  ['水果類', '份', 'banana', [2, 2, 2, 3, 3.5, 4, 4], '1 份＝切塊約 1 碗（拳頭大）；糖尿病的人分散在兩餐之間'],
  ['油脂與堅果種子', '份', 'edamame', [4, 4, 5, 5, 6, 6, 8], '1 份＝油 1 茶匙（5 ml）；其中 1 份換成一湯匙堅果']
];
const KID_DRI = [[4, 6, 1550, 1800, 1400, 1650], [7, 9, 1800, 2100, 1650, 1900], [10, 12, 2050, 2350, 1950, 2250], [13, 15, 2400, 2800, 2050, 2350], [16, 18, 2500, 2900, 2050, 2350]];
const MEALS = [['早餐', .25], ['午餐', .3], ['晚餐', .3], ['點心', .15]];

function hDefault() {
  return {sel: 'me', view: 'one', members: [
    {id: 'me', name: '我', me: true, sex: 'f', age: 45, h: 160, w: 68, act: 'light', goal: 'lose', gw: 60, cond: {dm: true, htn: true, lipid: false}},
    {id: 'm2', name: '另一半', sex: 'm', age: 47, h: 172, w: 76, act: 'light', goal: 'keep', gw: 72, cond: {}},
    {id: 'm3', name: '大孩子', sex: 'f', age: 14, h: 158, w: 48, act: 'mid', goal: 'keep', gw: 48, cond: {}},
    {id: 'm4', name: '小孩子', sex: 'm', age: 10, h: 140, w: 35, act: 'mid', goal: 'keep', gw: 35, cond: {}}
  ], log: {me: []}, demo: true};
}
if (!S.health) S.health = hDefault();
const HL = () => S.health;
const hMember = id => HL().members.find(m => m.id === id) || HL().members[0];
const r50 = x => Math.round(x / 50) * 50;
const r1 = x => Math.round(x * 10) / 10;

function hCalc(m) {
  const kid = m.age < 18, hm = m.h / 100, bmi = m.w / (hm * hm);
  const bmiCls = kid ? ['看生長曲線', 'kid'] : bmi < 18.5 ? ['過輕', 'lo'] : bmi < 24 ? ['正常', 'ok'] : bmi < 27 ? ['過重', 'hi'] : ['肥胖', 'hi2'];
  const bmr = 10 * m.w + 6.25 * m.h - 5 * m.age + (m.sex === 'm' ? 5 : -161);
  const act = ACT.find(a => a[0] === m.act) || ACT[1];
  let tdee = bmr * act[2], target, note = '';
  if (kid) {
    const row = KID_DRI.find(r => m.age >= r[0] && m.age <= r[1]) || (m.age < 4 ? [0, 3, 1250, 1450, 1150, 1350] : KID_DRI[4]);
    const hiAct = m.act === 'mid' || m.act === 'high';
    tdee = m.sex === 'm' ? row[hiAct ? 3 : 2] : row[hiAct ? 5 : 4];
    target = tdee; note = '成長中不建議節食，依國人膳食營養素參考攝取量（DRIs）';
  } else {
    const floor = m.sex === 'm' ? 1500 : 1200;
    if (m.goal === 'lose') { target = Math.max(floor, tdee - 500); note = target > floor ? '每天少 500 大卡，約一週減 0.5 公斤' : `已到下限 ${floor} 大卡，再少容易掉肌肉`; }
    else if (m.goal === 'gain') { target = tdee + 300; note = '每天多 300 大卡，搭配肌力訓練'; }
    else { target = tdee; note = '吃進去的＝用掉的'; }
  }
  target = r50(target);
  const lose = !kid && m.goal === 'lose';
  const pPerKg = kid ? 1.1 : lose ? 1.2 : m.goal === 'gain' ? 1.4 : 1.0;
  const refW = !kid && bmi >= 27 ? 24 * hm * hm : m.w; // 肥胖時用理想體重算，避免蛋白質過量
  const protein = Math.round(refW * pPerKg);
  const cPct = m.cond.dm ? .45 : .5;
  const carb = Math.round(target * cPct / 4);
  const fat = Math.max(0, Math.round((target - protein * 4 - carb * 4) / 9));
  const sodium = m.cond.htn ? 2000 : 2400;
  const fiber = Math.round(Math.min(38, Math.max(kid ? 15 : 20, target / 1000 * 14)));
  const sugar = Math.round(target * (m.cond.dm ? .05 : .1) / 4);
  const water = Math.round(Math.min(kid ? 2000 : 3000, m.w * 30) / 50) * 50;
  const lvI = GUIDE_LV.reduce((bi, v, i) => Math.abs(v - target) < Math.abs(GUIDE_LV[bi] - target) ? i : bi, 0);
  const ideal = [r1(18.5 * hm * hm), r1(24 * hm * hm)];
  return {kid, bmi: r1(bmi), bmiCls, bmr: Math.round(bmr), tdee: Math.round(tdee), target, note, protein, carb, fat, cPct, sodium, salt: r1(sodium / 400), fiber, sugar, water, lvI, ideal, satFat: Math.round(target * (m.cond.lipid ? .07 : .1) / 9), waistMax: m.sex === 'm' ? 90 : 80};
}

/* 菜單供應的熱量（午＋晚＋點心，不含早餐） */
function planKcal(plan) { if (!plan || !plan.days) return 0; return Math.round(plan.days.reduce((a, d, i) => a + kcalOf(d, i, plan), 0) / plan.days.length); }
function portionTip(m, c) {
  const pk = planKcal(m.me && S.me.on ? S.me.plan : S.plan); if (!pk) return null;
  const want = c.target * .75, f = want / pk;
  const lab = f < .75 ? ['小份', '約一般份量的 2/3'] : f < .92 ? ['少一點', '飯和主菜各少一兩口'] : f <= 1.1 ? ['一般', '照菜單份量'] : f <= 1.3 ? ['多一點', '飯多半碗、蛋白質多一份'] : ['大份', '約一般份量的 1.5 倍'];
  return {pk, f: r1(f), lab, breakfast: r50(Math.max(250, c.target - pk))};
}

function wTrend(m) {
  const log = (HL().log[m.id] || []).slice().sort((a, b) => a[0] < b[0] ? -1 : 1);
  if (!log.length) return {log, cur: m.w};
  const cur = log[log.length - 1][1], first = log[0][1];
  const recent = log.slice(-8); let rate = null;
  if (recent.length >= 2) {
    const t0 = new Date(recent[0][0]).getTime(), xs = recent.map(x => (new Date(x[0]).getTime() - t0) / 864e5), ys = recent.map(x => x[1]);
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0); if (den > 0) rate = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / den * 7;
  }
  const span = first - m.gw, done = span ? Math.max(0, Math.min(1, (first - cur) / span)) : 1;
  let eta = null; const left = cur - m.gw;
  if (Math.abs(left) < .2) eta = '已達成';
  else if (rate && Math.sign(rate) === -Math.sign(left)) { const wk = Math.abs(left / rate); const d = new Date(); d.setDate(d.getDate() + Math.round(wk * 7)); eta = wk > 104 ? '超過兩年' : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}（約 ${Math.ceil(wk)} 週）`; }
  return {log, cur, first, rate: rate == null ? null : r1(rate), done, eta, left: r1(left)};
}

function wChart(m, t) {
  const log = t.log; if (log.length < 1) return `<div class="w-empty"><p>還沒有紀錄。量完體重填在左邊，就會畫出趨勢線。</p></div>`;
  const W = 640, H = 230, P = {l: 44, r: 16, t: 18, b: 30};
  const ys = log.map(x => x[1]).concat([m.gw]), lo = Math.floor(Math.min(...ys) - 1), hi = Math.ceil(Math.max(...ys) + 1);
  const t0 = new Date(log[0][0]).getTime(), t1 = Math.max(new Date(log[log.length - 1][0]).getTime(), t0 + 6 * 864e5);
  const X = d => P.l + (new Date(d).getTime() - t0) / (t1 - t0) * (W - P.l - P.r), Y = v => P.t + (hi - v) / (hi - lo) * (H - P.t - P.b);
  const step = Math.max(1, Math.ceil((hi - lo) / 5)), grid = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) grid.push(v);
  const pts = log.map(x => `${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ');
  const area = `${P.l},${H - P.b} ${pts.split(' ').map((p, i) => i === 0 ? `${X(log[0][0]).toFixed(1)},${H - P.b} ${p}` : p).join(' ')} ${X(log[log.length - 1][0]).toFixed(1)},${H - P.b}`;
  const md = d => { const x = new Date(d); return `${x.getMonth() + 1}/${x.getDate()}`; };
  const lbl = log.length <= 8 ? log : log.filter((_, i) => i === 0 || i === log.length - 1 || i % Math.ceil(log.length / 6) === 0);
  return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="體重趨勢圖">
    ${grid.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="${P.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    <line x1="${P.l}" x2="${W - P.r}" y1="${Y(m.gw)}" y2="${Y(m.gw)}" class="goal"/><text x="${W - P.r}" y="${Y(m.gw) - 7}" text-anchor="end" class="goal-t">目標 ${m.gw} kg</text>
    ${log.length > 1 ? `<polygon points="${area.replace(/^\S+\s/, '')}" class="ar"/>` : ''}
    <polyline points="${pts}" class="ln"/>
    ${log.map((x, i) => `<circle cx="${X(x[0])}" cy="${Y(x[1])}" r="${i === log.length - 1 ? 5.5 : 3.5}" class="${i === log.length - 1 ? 'last' : ''}"><title>${md(x[0])}　${x[1]} kg</title></circle>`).join('')}
    ${lbl.map(x => `<text x="${X(x[0])}" y="${H - 9}" text-anchor="middle">${md(x[0])}</text>`).join('')}
  </svg>`;
}

const seg = (key, id, opts, cur) => `<div class="seg" role="group">${opts.map(([k, t]) => `<button data-hset="${key}" data-hid="${id}" data-hv="${k}" class="${cur === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const hnum = (key, m, unit, min, max, step) => `<span class="hf-n"><input type="number" inputmode="decimal" data-hf="${key}" data-hid="${m.id}" value="${m[key]}" min="${min}" max="${max}" step="${step || 1}"><span>${unit}</span></span>`;

function memberForm(m, c) {
  return `<div class="card pad hform"><div class="hform-h"><input class="hname" data-hf="name" data-hid="${m.id}" value="${esc(m.name)}" aria-label="名字" maxlength="8">${m.me ? '<span class="chip ok">我自己</span>' : `<button class="sl-x" data-hdel="${m.id}">移除</button>`}</div>
    <div class="hrow"><span class="hl">性別</span>${seg('sex', m.id, [['f', '女'], ['m', '男']], m.sex)}</div>
    <div class="hpair"><label><span class="hl">年齡</span>${hnum('age', m, '歲', 2, 100)}</label><label><span class="hl">身高</span>${hnum('h', m, 'cm', 80, 220)}</label>
      <label><span class="hl">體重</span>${hnum('w', m, 'kg', 10, 250, .1)}</label><label><span class="hl">目標體重</span>${hnum('gw', m, 'kg', 10, 250, .1)}</label></div>
    <div class="hrow col"><span class="hl">活動量</span><div class="act">${ACT.map(([k, t, f, d]) => `<button data-hset="act" data-hid="${m.id}" data-hv="${k}" class="${m.act === k ? 'on' : ''}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>
    ${c.kid ? `<p class="legend hkid">未滿 18 歲：以「成長」為主，不設減重；BMI 請對照兒童生長曲線。</p>` : `<div class="hrow"><span class="hl">方向</span>${seg('goal', m.id, GOALS, m.goal)}</div>`}
    <div class="hrow col"><span class="hl">健康狀況</span><div class="conds">${CONDS.map(([k, t]) => `<button data-hcond="${k}" data-hid="${m.id}" class="${m.cond[k] ? 'on' : ''}" aria-pressed="${!!m.cond[k]}"><i></i>${t}</button>`).join('')}</div></div>
  </div>`;
}

function bmiBar(c) {
  const lo = 15, hi = 35, p = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  return `<div class="bmi"><div class="bmi-top"><span>BMI <b class="num">${c.bmi}</b></span><span class="bmi-tag ${c.bmiCls[1]}">${c.bmiCls[0]}</span></div>
    <div class="bmi-bar"><i style="left:0;width:${p(18.5)}%" class="z1"></i><i style="left:${p(18.5)}%;width:${p(24) - p(18.5)}%" class="z2"></i><i style="left:${p(24)}%;width:${p(27) - p(24)}%" class="z3"></i><i style="left:${p(27)}%;right:0" class="z4"></i><b style="left:${p(c.bmi)}%"></b></div>
    <div class="bmi-sc"><span style="left:${p(18.5)}%">18.5</span><span style="left:${p(24)}%">24</span><span style="left:${p(27)}%">27</span></div>
    ${c.kid ? '' : `<p class="legend">身高對應的健康體重：<b>${c.ideal[0]}–${c.ideal[1]} kg</b></p>`}</div>`;
}

function macroBlock(c) {
  const pk = c.protein * 4, ck = c.carb * 4, fk = c.fat * 9, tot = pk + ck + fk || 1;
  const row = (n, g, k, cls, tip) => `<div class="mac ${cls}"><div class="mac-h"><b>${n}</b><span><b class="num">${g}</b> g</span><small>${Math.round(k / tot * 100)}%</small></div><div class="mac-bar"><i style="width:${k / tot * 100}%"></i></div><p>${tip}</p></div>`;
  return `<div class="macs">${row('蛋白質', c.protein, pk, 'p', '每餐都要有一掌心的豆魚蛋肉')}${row('碳水化合物', c.carb, ck, 'c', c.cPct < .5 ? '控醣：約 45%，平均分到三餐' : '約 50%，主食選未精製的')}${row('脂肪', c.fat, fk, 'f', `飽和脂肪 ≤ ${c.satFat} g`)}</div>`;
}

function limitBlock(m, c) {
  const L = [['鈉', `${c.sodium}`, 'mg 以下', `≈ 鹽 ${c.salt} g${m.cond.htn ? '・高血壓建議更低' : ''}`, m.cond.htn], ['添加糖', `${c.sugar}`, 'g 以下', m.cond.dm ? '糖尿病：越少越好' : '約 10% 熱量內', m.cond.dm], ['膳食纖維', `${c.fiber}`, 'g 以上', '蔬菜＋全穀＋水果'], ['水', `${c.water}`, 'ml', '白開水為主（體重 × 30）']];
  if (!c.kid) L.push(['腰圍', `${c.waistMax}`, 'cm 以下', m.sex === 'm' ? '男性腹部肥胖標準' : '女性腹部肥胖標準']);
  return `<div class="lims">${L.map(([n, v, u, t, w]) => `<div class="lim ${w ? 'w' : ''}"><span>${n}</span><b class="num">${v}</b><em>${u}</em><small>${t}</small></div>`).join('')}</div>`;
}

function guideTable(cs, names) {
  return `<div class="gtab" style="--n:${cs.length}"><div class="gr gh"><span></span>${names.map((n, i) => `<span><b>${n}</b><small>${GUIDE_LV[cs[i].lvI]} 大卡</small></span>`).join('')}</div>
    ${GUIDE.map(([n, u, img, arr, tip]) => `<div class="gr"><span class="gn"><img src="img/w/food/${img}.webp" alt="" loading="lazy"><span><b>${n}</b><small>${tip}</small></span></span>${cs.map(c => `<span class="gv"><b class="num">${arr[c.lvI]}</b>${u}</span>`).join('')}</div>`).join('')}</div>`;
}

function mealSplit(m, c) {
  return `<div class="meals">${MEALS.map(([n, f]) => `<div><span>${n}</span><b class="num">${r50(c.target * f)}</b><small>大卡${m.cond.dm ? `・醣 ${Math.round(c.carb * f)} g` : ''}</small></div>`).join('')}</div>
    ${m.cond.dm ? '<p class="legend">糖尿病：每餐醣量平均、先吃菜和蛋白質再吃飯，水果放兩餐之間。</p>' : ''}`;
}

function weightCard(m, c) {
  const t = wTrend(m), pct = Math.round((t.done || 0) * 100), today = TODAY;
  const dir = m.gw < (t.first || m.w) ? '減' : m.gw > (t.first || m.w) ? '增' : '維持';
  return `<div class="card pad wcard"><div class="w-head"><div><p class="eb">Weight Log</p><h3>體重紀錄與目標</h3></div>
      <div class="w-stats"><div><span>目前</span><b class="num">${t.cur}</b><em>kg</em></div><div><span>目標</span><b class="num">${m.gw}</b><em>kg</em></div><div><span>還差</span><b class="num">${t.left == null ? r1(m.w - m.gw) : Math.abs(t.left)}</b><em>kg</em></div><div><span>近期速度</span><b class="num">${t.rate == null ? '—' : (t.rate > 0 ? '+' : '') + t.rate}</b><em>kg／週</em></div></div></div>
    <div class="w-prog"><div class="w-prog-h"><span>目標進度（${dir}重 ${Math.abs(r1((t.first || m.w) - m.gw))} kg）</span><b>${t.log.length ? pct : 0}%</b></div><div class="w-track"><i style="width:${t.log.length ? pct : 0}%"></i></div>
      <p class="legend">${t.eta ? (t.eta === '已達成' ? '🎉 已經達到目標體重，改成「維持」吧！' : `照目前速度，預計 <b>${t.eta}</b> 達標`) : t.log.length >= 2 ? '趨勢還沒往目標前進，先看看菜單份量和活動量' : '記兩次以上就能估算達標日期'}${!c.kid && m.goal === 'lose' ? '；健康的速度是每週 0.25–0.5 kg' : ''}</p></div>
    <div class="w-body"><form class="w-add" data-hlog="${m.id}"><label><span>日期</span><input type="date" name="d" value="${today}" max="${today}"></label><label><span>體重</span><span class="hf-n"><input type="number" name="w" inputmode="decimal" step="0.1" min="10" max="250" value="${t.cur}" required><span>kg</span></span></label><button class="btn red">記錄</button></form>
      ${wChart(m, t)}</div>
    ${t.log.length ? `<details class="w-list"><summary>全部 ${t.log.length} 筆紀錄</summary><ul>${t.log.slice().reverse().map(x => `<li><span>${x[0].replace(/-/g, '/')}</span><b class="num">${x[1]} kg</b><button class="sl-x" data-hwdel="${m.id}|${x[0]}">刪除</button></li>`).join('')}</ul></details>` : ''}
  </div>`;
}

function hMeLink(m) {
  if (!m.me) return '';
  const want = (m.cond.dm || m.cond.htn || m.cond.lipid) ? (m.goal === 'lose' ? 'carefit' : 'care') : 'fit';
  const cur = S.me.mode, nm = k => ME_MODES.find(x => x[0] === k)[1];
  return cur === want ? `<p class="hlink ok">個人餐目前是「${nm(cur)}」，跟你的狀況相符。</p>` : `<p class="hlink">建議個人餐改成「${nm(want)}」<button class="btn sm" data-hmode="${want}">套用並重排個人菜單</button></p>`;
}

V.health = function () {
  const H = HL(), m = hMember(H.sel), c = hCalc(m), fam = H.view === 'fam';
  const cs = H.members.map(hCalc), tot = cs.reduce((a, x) => a + x.target, 0);
  const pt = portionTip(m, c);
  const chips = H.members.map((x, i) => `<button class="hm ${x.id === m.id && !fam ? 'on' : ''}" data-hsel="${x.id}"><span class="hav ${x.sex}">${esc(x.name).slice(0, 1)}</span><span><b>${esc(x.name)}</b><small>${cs[i].target} 大卡</small></span></button>`).join('');
  const one = `<div class="hgrid">${memberForm(m, c)}
    <div class="hres"><div class="card pad htarget"><div class="ht-ring" style="--p:${Math.min(100, c.target / 3000 * 100)}"><div><b class="num">${c.target.toLocaleString()}</b><span>大卡／天</span></div></div>
        <div class="ht-info"><p class="eb">Daily Target</p><h3>${esc(m.name)}每天建議熱量</h3><p class="legend">${c.note}</p>
          <dl><div><dt>基礎代謝</dt><dd>${c.bmr.toLocaleString()}</dd></div><div><dt>每日消耗</dt><dd>${c.tdee.toLocaleString()}</dd></div><div><dt>差距</dt><dd>${c.target - c.tdee > 0 ? '+' : ''}${c.target - c.tdee}</dd></div></dl></div></div>
      <div class="card pad">${bmiBar(c)}</div>
      ${hMeLink(m)}</div></div>
    <div class="hsec"><h2>營養素分配</h2><p class="legend">一天的三大營養素和要注意的上限。</p>${macroBlock(c)}${limitBlock(m, c)}</div>
    <div class="hsec two"><div><h2>六大類怎麼吃</h2><p class="legend">對照國健署每日飲食指南 ${GUIDE_LV[c.lvI]} 大卡層級。</p>${guideTable([c], [m.name])}</div>
      <div><h2>三餐熱量分配</h2><p class="legend">照比例分，不用每口都算。</p>${mealSplit(m, c)}
        ${pt ? `<div class="card pad hplan"><p class="eb">With This Week's Menu</p><h3>跟這週菜單比一比</h3><p>菜單的午餐＋晚餐＋點心平均 <b>${pt.pk}</b> 大卡／人，${esc(m.name)}吃 <b class="hpt">${pt.lab[0]}</b>（${pt.lab[1]}），早餐再留 <b>${pt.breakfast}</b> 大卡。</p><a class="btn sm" href="#week">看一週菜單</a></div>` : `<div class="card pad hplan"><p>排好一週菜單後，這裡會告訴你每個人該吃多少份量。</p><a class="btn sm" href="#week">去排菜單</a></div>`}</div></div>
    <div class="hsec">${weightCard(m, c)}</div>`;
  const pkF = planKcal(S.plan);
  const famV = `<div class="hsec"><div class="fam-sum"><div><span>全家每天合計</span><b class="num">${tot.toLocaleString()}</b><em>大卡</em></div><div><span>蛋白質合計</span><b class="num">${cs.reduce((a, x) => a + x.protein, 0)}</b><em>g</em></div><div><span>菜單（午晚點心）</span><b class="num">${pkF ? (pkF * S.people).toLocaleString() : '—'}</b><em>大卡／${S.people} 人</em></div></div>
      <div class="fam-tab"><div class="fr fh"><span>成員</span><span>BMI</span><span>建議熱量</span><span>蛋白質</span><span>碳水</span><span>鈉上限</span><span>份量</span></div>
      ${H.members.map((x, i) => { const c2 = cs[i], p2 = portionTip(x, c2); return `<button class="fr" data-hsel="${x.id}"><span class="fn"><span class="hav ${x.sex}">${esc(x.name).slice(0, 1)}</span><b>${esc(x.name)}</b><small>${x.age} 歲${CONDS.filter(([k]) => x.cond[k]).map(([, t]) => '・' + t).join('')}</small></span><span><b class="num">${c2.bmi}</b><small class="bmi-tag ${c2.bmiCls[1]}">${c2.bmiCls[0]}</small></span><span><b class="num">${c2.target}</b><small>大卡</small></span><span><b class="num">${c2.protein}</b><small>g</small></span><span><b class="num">${c2.carb}</b><small>g</small></span><span><b class="num">${c2.sodium}</b><small>mg</small></span><span>${p2 ? `<b class="hpt">${p2.lab[0]}</b>` : '—'}</span></button>`; }).join('')}</div>
      <div class="row" style="margin-top:14px"><button class="btn sm" data-hadd="1">＋ 新增家人</button></div></div>
    <div class="hsec"><h2>全家六大類份數</h2><p class="legend">同一鍋菜，每個人夾的份量不一樣就好。</p>${guideTable(cs, H.members.map(x => x.name))}</div>
    <div class="hsec"><h2>全家體重目標</h2><div class="fam-w">${H.members.map(x => { const t = wTrend(x); return `<button class="card pad fw" data-hsel="${x.id}"><span class="hav ${x.sex}">${esc(x.name).slice(0, 1)}</span><b>${esc(x.name)}</b><span class="num">${x.age < 18 ? `${t.cur} kg<small style="display:inline;margin-left:6px">成長中</small>` : `${t.cur} → ${x.gw} kg`}</span><div class="w-track"><i style="width:${t.log.length ? Math.round((t.done || 0) * 100) : 0}%"></i></div><small>${t.log.length ? `${t.log.length} 筆紀錄${t.eta ? '・' + t.eta : ''}` : '還沒有紀錄'}</small></button>`; }).join('')}</div></div>`;
  return `<section class="band yellow"><div class="wrap"><div class="sec-h"><div><img class="ttl-pic" src="img/w/health.webp" alt=""><p class="eb">Health Plan</p><h1>健康計畫</h1>
      <p class="lead">輸入身高體重、活動量和健康狀況，算出每個人每天該吃多少熱量和營養，再對照這週菜單決定份量；體重記下來，看離目標還有多遠。</p></div></div>
    ${H.demo ? `<div class="hdemo"><span>目前是示範數值，請點每位成員改成真實資料。</span><button class="btn sm" data-hdemo="1">知道了</button></div>` : ''}
    <div class="hms">${chips}<button class="hm add" data-hadd="1"><span class="hav">＋</span><span><b>新增</b><small>家人</small></span></button></div>
    <div class="wtabs" role="tablist"><button role="tab" data-hview="one" class="${fam ? '' : 'on'}" aria-selected="${!fam}">個人計畫<small>${esc(m.name)}</small></button><button role="tab" data-hview="fam" class="${fam ? 'on' : ''}" aria-selected="${fam}">全家總覽<small>${H.members.length} 人</small></button></div>
  </div></section>
  <section class="band"><div class="wrap">${fam ? famV : one}
    <div class="card pad hnote"><b>提醒</b>這裡的數字是依一般公式（Mifflin-St Jeor、國人膳食營養素參考攝取量、國健署每日飲食指南）估算，只是生活上的參考，不是醫療建議。有糖尿病、高血壓、腎臟病或正在用藥的人，熱量、醣量和鈉的目標請以醫師、營養師的建議為準；調整飲食或開始減重前，先跟醫療團隊討論。</div>
  </div></section>`;
};

function hClick(d) {
  const H = HL();
  if (d.hsel) { H.sel = d.hsel; H.view = 'one'; save(); render(); scrollTo({top: 0, behavior: 'smooth'}); return true; }
  if (d.hview) { H.view = d.hview; save(); render(true); return true; }
  if (d.hset) { const m = hMember(d.hid); m[d.hset] = d.hv; save(); render(true); return true; }
  if (d.hcond) { const m = hMember(d.hid); m.cond[d.hcond] = !m.cond[d.hcond]; save(); render(true); return true; }
  if (d.hadd) { const id = 'm' + Date.now().toString(36); H.members.push({id, name: '家人' + H.members.length, sex: 'f', age: 40, h: 160, w: 58, act: 'light', goal: 'keep', gw: 58, cond: {}}); H.sel = id; H.view = 'one'; save(); render(); toast('已新增，改一下名字和身高體重'); return true; }
  if (d.hdel) { const m = hMember(d.hdel); if (!confirm(`移除「${m.name}」和他的體重紀錄？`)) return true; H.members = H.members.filter(x => x.id !== d.hdel); delete H.log[d.hdel]; H.sel = 'me'; save(); render(); return true; }
  if (d.hdemo) { H.demo = false; save(); render(true); return true; }
  if (d.hwdel) { const [id, dt] = d.hwdel.split('|'); H.log[id] = (H.log[id] || []).filter(x => x[0] !== dt); save(); render(true); return true; }
  if (d.hmode) { S.me.mode = d.hmode; S.me.on = true; if (typeof makeMe === "function") makeMe(); save(); render(true); toast(`個人餐改成「${ME_MODES.find(x => x[0] === d.hmode)[1]}」`); return true; }
  return false;
}
function hChange(t) {
  if (!t.dataset.hf) return false;
  const m = hMember(t.dataset.hid), k = t.dataset.hf;
  if (k === 'name') m.name = t.value.trim() || m.name;
  else { const v = parseFloat(t.value); if (isNaN(v)) return true; m[k] = k === 'age' || k === 'h' ? Math.round(v) : r1(v); if (k === 'age' && m.age < 18) m.goal = 'keep'; }
  HL().demo = false; save(); render(true); return true;
}
document.addEventListener('submit', e => {
  const fm = e.target; if (fm.dataset.addbar) { e.preventDefault();
    const nm = fm.nm.value.trim(); if (!nm) { fm.nm.focus(); return; }
    const ex = findIng(nm), id = ex ? ex.id : addCustom(nm, fm.cat.value);
    if (fm.dataset.addbar === 'shop') { S.buy[id] = 1; toast(`${ING[id].name}：加進購物清單${ex ? '' : '（新增為自訂食材）'}`); }
    else { S.fridge[id] = TODAY; S.sample = false; toast(`${ING[id].name}：放進冰箱${ex ? '' : '（新增為自訂食材）'}`); }
    save(); render(true); return; }
});
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.hlog) return; e.preventDefault();
  const id = f.dataset.hlog, dt = f.d.value || TODAY, w = r1(parseFloat(f.w.value)); if (!w) return;
  const H = HL(), log = (H.log[id] = (H.log[id] || []).filter(x => x[0] !== dt)); log.push([dt, w]); log.sort((a, b) => a[0] < b[0] ? -1 : 1);
  const m = hMember(id); if (log[log.length - 1][0] === dt) m.w = w;
  H.demo = false; save(); render(true); toast(`已記錄 ${dt.slice(5).replace('-', '/')}　${w} kg`);
});

const VIEWS = ['today', 'fridge', 'week', 'shop', 'health', 'recipes', 'foods'];
function render(keepScroll) {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today';
  const y = scrollY;
  $('#app').innerHTML = V[v]();
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  if (keepScroll) scrollTo(0, y);
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

document.addEventListener('click', e => {
  const t = e.target.closest('button,a,label,[data-close]'); if (!t) return;
  const d = t.dataset;
  if (hClick(d)) return;
  if (d.buy) { const f = ING[d.buy]; if (S.buy[d.buy]) { delete S.buy[d.buy]; toast(`${f.name}：從購物清單拿掉`); } else { S.buy[d.buy] = 1; toast(`${f.name}：加進購物清單（第一次採買）`); } save(); render(true); return; }
  if (d.cdel) { const f = ING[d.cdel]; if (!confirm(`刪除自訂食材「${f.name}」？冰箱和購物清單裡的也會一起拿掉。`)) return; delete S.custom[d.cdel]; delete S.fridge[d.cdel]; delete S.buy[d.cdel]; delete ING[d.cdel]; const k = ING_RAW.findIndex(x => x[0] === d.cdel); if (k >= 0) ING_RAW.splice(k, 1); save(); render(true); return; }
  if ('close' in d) { t.closest('.sheet').hidden = true; return; }
  if (d.r) { openRecipe(d.r, d.who === 'me' ? 1 : S.people); return; }
  if (d.sp) { openRecipe($('#sheet-body').dataset.id, +d.sp); return; }
  if (d.cook) { openCook(d.cook); return; }
  if (d.have) { S.fridge[d.have] = TODAY; S.sample = false; save(); render(true); toast(`${ING[d.have].name}：記成家裡有`); return; }
  if (d.need) { (S.need = S.need || {})[d.need] = 1; save(); render(true); toast(`${ING[d.need].name}：加回採買清單`); return; }
  if (d.noneed) { delete (S.need || {})[d.noneed]; save(); render(true); return; }
  if (d.sea) { const v = S.pantry[d.sea]; S.pantry[d.sea] = v === true ? false : true; save(); render(true); return; }
  if (d.seahave) { S.pantry[d.seahave] = true; save(); render(true); return; }
  if (d.seaall) { seasonings().forEach(([n]) => { if (S.pantry[n] == null) S.pantry[n] = true; }); save(); render(true); return; }
  if (d.smode) { S.shopMode = d.smode; save(); render(true); return; }
  if (d.rtrip) { S.runTrip = d.rtrip; save(); render(true); return; }
  if (d.done) { finishTrip(d.done); return; }
  if (CK && d.go != null) { CK.auto = true; showStep(+d.go); return; }
  if (CK && d.got) { CK.got[d.got] = !CK.got[d.got]; t.classList.toggle('got'); t.setAttribute('aria-pressed', !!CK.got[d.got]); chime('tick'); if (CK.r.ing.every(([x]) => CK.got[x])) { toast('食材都備好了，開始做吧！'); clearTimeout(CK.h); stopVoice(); CK.auto = true; showStep(1); } return; }
  if (CK && d.trk) { MUSIC.track = d.trk; MUSIC.on = true; saveMusic(); ckMusic(); const a = CK.auto; CK.auto = false; CK.panel = true; ckRerender(); CK.auto = a; return; }
  if (d.timer) { startTimer(+d.timer, d.tn); return; }
  if (d.f) { if (inFridge(d.f)) { delete S.fridge[d.f]; if (S.where[d.f] === 'z') delete S.where[d.f]; } else { S.fridge[d.f] = TODAY; if (location.hash === '#fridge' && fz === 'z') S.where[d.f] = 'z'; if (location.hash === '#fridge') { toast(`${ING[d.f].name}：放進${ZN[whereOf(d.f)]}`); fz = whereOf(d.f); popId = d.f; } } S.sample = false; save(); render(true);
    if (popId) { const el = document.querySelector(`.fr-layout [data-id="${popId}"]`); if (el) el.classList.add('pop'); popId = ''; } return; }
  if (d.sw) { const [w, i, k] = d.sw.split('-'); openPicker(w, +i, k); return; }
  if ('pick' in d) { const [w, i, k] = $('#picker-body').dataset.slot.split('-'); PL(w).days[+i][k] = d.pick || null; save(); $('#picker').hidden = true; render(true); toast('已換好'); return; }
  if (d.add) { const id = $('#sheet-body').dataset.id, r = R[id], k = {one: 'l', main: 'm', veg: 'v', soup: 's', sweet: 'x'}[r.t]; PL(S.tab === 'me' ? 'me' : 'fam').days[+d.add][k] = id; save(); const L = dayLabel(+d.add); toast(`${r.n} 已排進 ${L.m}/${L.n}（${L.w}）`); render(true); return; }
  if (d.ppl) { S.people = +d.ppl; save(); render(true); return; }
  if (d.tab) { S.tab = d.tab; save(); render(true); return; }
  if (d.fm) { S.mode = d.fm; makePlan(); render(true); toast(`已依「${FAM_MODES.find(x => x[0] === d.fm)[1]}」重新排家庭菜單`); return; }
  if (d.mm) { S.me.mode = d.mm; makeMe(); render(true); toast(`已依「${ME_MODES.find(x => x[0] === d.mm)[1]}」重新排個人餐`); return; }
  if (d.tag) { rf.tag = rf.tag === d.tag ? '' : d.tag; render(true); return; }
  if (d.ft) { rf.t = d.ft; rf.st = ''; render(true); return; }
  if (d.fst) { rf.st = rf.st === d.fst ? '' : d.fst; render(true); return; }
  if ('fq' in d) { rf.quick = !rf.quick; render(true); return; }
  if ('fc' in d && t.classList.contains('fbtn')) { rf.can = !rf.can; render(true); return; }
  if (d.fc2) { ff = d.fc2; render(true); return; }
  if (d.fcat) { fc = d.fcat; render(true); return; }
  if (t.closest('[data-goflist]')) { $('#flist')?.scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
  if (d.fz) { if (fz === d.fz) return; fz = d.fz; const sw = $('.zone-sw'); sw.classList.remove('f', 'z', 'p'); sw.classList.add(fz); sw.querySelectorAll('.zs-b').forEach(b => { b.classList.toggle('on', b.dataset.fz === fz); b.setAttribute('aria-selected', b.dataset.fz === fz); }); setTimeout(() => render(true), 220); return; }
  if (d.mv) { const [id, w] = d.mv.split(':'); S.where[id] = w; save(); toast(`${ING[id].name}：改放${ZN[w]}${w === 'z' ? `，可放 ${fmtDays(daysLeft(id))}` : ''}，切到上面「${ZN2[w] === '櫃子' ? '儲物櫃' : ZN2[w]}」可看到`); render(true); return; }
  if (d.copy) { copyText(document.getElementById(d.copy).textContent, t); return; }
  switch (t.id) {
    case 'replan': makePlan(); render(true); toast('新的一週排好了！'); break;
    case 'lunchT': S.lunch = !S.lunch; makePlan(S.plan.days); render(true); break;
    case 'snackT': S.snack = !S.snack; S.plan.days = makeDays({mode: S.mode, snack: S.snack}, S.plan.days.map(d => ({...d, x: null}))); save(); render(true); break;
    case 'replanMe': makeMe(); render(true); toast('個人餐重新排好了！'); break;
    case 'meOn': S.me.on = !S.me.on; save(); render(true); break;
    case 'clearF': S.fridge = {}; S.sample = false; save(); render(true); break;
    case 'sampleF': S.fridge = sampleFridge(); S.sample = true; save(); render(true); break;
    case 'resetCk': S.checked = {}; save(); render(true); break;
    case 'copyList': copyText(listText(), t); break;
    case 'ckClose': closeCook(); break;
    case 'ckPrev': showStep(CK.i - 1); break;
    case 'ckNext': showStep(CK.i + 1); break;
    case 'ckMusic': CK.panel = !CK.panel; ckRerender(); break;
    case 'ckMute': MUSIC.on = !MUSIC.on; saveMusic(); ckMusic(); ckRerender(); break;
    case 'ckTm': ckTimer('go'); break;
    case 'ckTm30': ckTimer('add'); break;
    case 'ckTmR': ckTimer('reset'); break;
    case 'ckAuto': CK.auto = !CK.auto; if (!CK.auto) { clearTimeout(CK.h); stopVoice(); ckRerender(); } else showStep(CK.i); break;
    case 'ckVoice': CK.voice = !CK.voice; if (!CK.voice) stopVoice(); else say(cookText(CK.r, CK.sc, CK.i)); ckRerender(); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (hChange(t)) return;
  if (t.dataset.ck) { S.checked[t.dataset.ck] = t.checked; save(); render(true); }
  if (t.id === 'finish' && t.value) { S.finish = t.value; save(); render(true); }
});
document.addEventListener('input', e => {
  const fm = e.target.form; if (fm && fm.dataset.addbar && e.target.name === 'nm') { const v = e.target.value.trim(), ex = v && findIng(v), hint = fm.querySelector('.ab-hint');
    fm.cat.hidden = !v || !!ex; hint.textContent = !v ? '' : ex ? `清單裡有「${ex.name}」（${ex.cat}）` : `清單裡沒有「${v}」，會新增成自訂食材，選一下分類`;
    if (fm.dataset.addbar === 'fridge') { document.querySelectorAll('.fr-picks .pg').forEach(g => { const show = v ? true : fc === '全部' || fc === g.dataset.cat || fc === '家裡有'; let k = 0;
      g.querySelectorAll('.pk').forEach(b => { b.hidden = v ? !b.dataset.nm.includes(v) : fc === '家裡有' && !b.classList.contains('on'); if (!b.hidden) k++; }); g.hidden = !show || !k; }); }
    return; }
});
document.addEventListener('input', e => { if (e.target.id === 'ckVol') { MUSIC.vol = +e.target.value; saveMusic(); Music.setDuck(Music.duck); return; } if (e.target.id === 'q') { rf.q = e.target.value; $('#rgrid').innerHTML = recipeGrid(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#cook').hidden) closeCook(); document.querySelectorAll('.sheet').forEach(s => s.hidden = true); }
  if (!$('#cook').hidden && CK) { if (e.key === 'ArrowRight') showStep(CK.i + 1); if (e.key === 'ArrowLeft') showStep(CK.i - 1); if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('#ckAuto') && $('#ckAuto').click(); } }
});
async function copyText(txt, btn) {
  try { await navigator.clipboard.writeText(txt); toast('已複製'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'width:100%;height:200px;margin-top:10px'; btn.after(ta); ta.select(); toast('請用 ⌘C／長按複製'); }
}
const _d = new Date();
document.querySelector('.top').insertAdjacentHTML('beforeend', `<span class="hd-date"><i>Kitchen Journal</i>${_d.getMonth() + 1}.${pad(_d.getDate())} ${WD_EN[_d.getDay()]}</span>`);
render();
}
