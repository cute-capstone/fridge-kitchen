/* 可愛食材插圖：每個食材都是 100×100 的 SVG 小角色（圓眼、腮紅、小微笑） */
const INK = '#3B4743';
function face(x, y, s = 1, dark) {
  const e = dark ? '#fff' : INK;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-9" cy="0" rx="3" ry="3.6" fill="${e}"/><ellipse cx="9" cy="0" rx="3" ry="3.6" fill="${e}"/>
    <circle cx="-8" cy="-1.3" r="1" fill="#fff" opacity="${dark ? 0 : .9}"/><circle cx="10" cy="-1.3" r="1" fill="#fff" opacity="${dark ? 0 : .9}"/>
    <path d="M-4 5 Q0 9 4 5" stroke="${e}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-15" cy="6" rx="4.5" ry="2.6" fill="#F2A08C" opacity=".45"/><ellipse cx="15" cy="6" rx="4.5" ry="2.6" fill="#F2A08C" opacity=".45"/></g>`;
}
const shine = (x, y, rx, ry, r = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".45"/>`;
const shadow = (w = 30) => `<ellipse cx="50" cy="92" rx="${w}" ry="4.5" fill="${INK}" opacity=".12"/>`;
const ol = `stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"`;

const SHAPES = {
  round: (a, b) => shadow(30) + `<circle cx="50" cy="56" r="33" fill="${a}" ${ol}/>` + shine(36, 42, 9, 5) +
    `<path d="M50 26 l-10 -6 l7 9 l-9 3 l12 1 l0 9 l3 -9 l11 2 l-8 -6 l7 -8z" fill="${b}" ${ol} stroke-width="2"/>` + face(50, 60),
  potato: (a, b) => shadow(32) + `<path d="M20 60 C16 36 40 26 58 30 C82 34 88 56 80 72 C72 88 30 90 20 60Z" fill="${a}" ${ol}/>` +
    `<circle cx="32" cy="46" r="2" fill="${b}"/><circle cx="72" cy="52" r="2.2" fill="${b}"/><circle cx="64" cy="78" r="1.8" fill="${b}"/>` + shine(40, 40, 8, 4) + face(52, 60),
  onion: (a, b) => shadow(30) + `<path d="M50 14 C54 30 84 40 82 64 C80 84 62 90 50 90 C38 90 20 84 18 64 C16 40 46 30 50 14Z" fill="${a}" ${ol}/>` +
    `<path d="M50 20 C46 40 42 60 46 88 M50 20 C56 40 60 60 56 88" stroke="${b}" stroke-width="1.8" fill="none" opacity=".6"/>` + shine(34, 52, 6, 10, 10) + face(50, 64),
  pepper: (a, b) => shadow(30) + `<path d="M22 50 C20 28 38 24 50 32 C62 24 80 28 78 50 C80 76 66 88 50 86 C34 88 20 76 22 50Z" fill="${a}" ${ol}/>` +
    `<path d="M50 32 C50 22 54 16 60 14" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>` + shine(34, 44, 7, 4) + face(50, 60),
  pumpkin: (a, b) => shadow(36) + `<ellipse cx="50" cy="60" rx="36" ry="28" fill="${a}" ${ol}/><path d="M50 32 C38 46 38 76 50 88 M50 32 C62 46 62 76 50 88 M30 38 C22 54 24 78 34 84 M70 38 C78 54 76 78 66 84" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".25"/>` +
    `<path d="M48 34 C46 24 50 18 56 16" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/>` + shine(30, 50, 7, 4) + face(50, 62),
  leafy: (a, b) => shadow(34) + `<circle cx="50" cy="56" r="35" fill="${b}" ${ol}/><circle cx="50" cy="58" r="27" fill="${a}" stroke="${b}" stroke-width="2"/>` +
    `<path d="M50 30 C42 44 44 62 50 84 M50 52 C60 46 66 44 72 46 M50 62 C40 56 34 54 28 56" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>` + face(50, 62),
  bunch: (a, b) => shadow(26) + [[-16, -14], [0, -2], [16, 14]].map(([x, r]) => `<g transform="rotate(${r} 50 80)"><path d="M50 84 L50 44" stroke="${b}" stroke-width="5"/><ellipse cx="${50}" cy="${34}" rx="13" ry="22" fill="${a}" ${ol} stroke-width="2.2"/><path d="M50 18 L50 50" stroke="#fff" stroke-width="1.6" opacity=".5"/></g>`).join('') +
    `<rect x="34" y="62" width="32" height="20" rx="8" fill="#EADCC0" ${ol} stroke-width="1.6"/>` + face(50, 70, .7),
  broc: (a, b) => shadow(28) + `<path d="M40 60 L36 88 L64 88 L60 60Z" fill="${b}" ${ol}/>` +
    [[30, 46, 16], [50, 36, 19], [70, 46, 16], [50, 56, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" ${ol}/>`).join('') +
    `<circle cx="42" cy="30" r="4" fill="#fff" opacity=".35"/>` + face(50, 50, .85, true),
  carrot: (a, b) => shadow(18) + `<path d="M38 22 C30 10 36 6 44 18 M50 20 C50 6 56 6 54 20 M60 22 C68 12 72 18 62 26" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M30 30 C40 20 62 20 70 30 C66 54 58 76 50 92 C42 76 34 54 30 30Z" fill="${a}" ${ol}/>` +
    `<path d="M38 48 l6 0 M56 60 l6 0 M42 70 l5 0" stroke="${INK}" stroke-width="1.8" opacity=".3" stroke-linecap="round"/>` + face(50, 40, .9),
  eggplant: (a, b) => shadow(26) + `<path d="M40 30 C24 40 18 70 34 84 C48 94 72 90 78 72 C82 58 70 50 60 36 C54 26 46 26 40 30Z" fill="${a}" ${ol}/>` +
    `<path d="M36 30 L50 24 L60 32 L52 36 L44 34Z" fill="${b}" ${ol} stroke-width="2"/><path d="M50 24 L52 12" stroke="${b}" stroke-width="4" stroke-linecap="round"/>` + shine(36, 56, 5, 12, 20) + face(52, 64, .9, true),
  cucumber: (a, b) => shadow(30) + `<rect x="14" y="40" width="72" height="34" rx="17" fill="${a}" ${ol} transform="rotate(-12 50 57)"/>` +
    `<g fill="${b}" opacity=".7"><circle cx="26" cy="56" r="1.6"/><circle cx="74" cy="46" r="1.6"/><circle cx="66" cy="62" r="1.6"/><circle cx="34" cy="66" r="1.6"/></g>` + shine(34, 48, 10, 3, -12) + face(50, 58, .9),
  corn: (a, b) => shadow(22) + `<path d="M28 88 C20 60 32 40 50 44 C40 60 42 76 50 90Z M72 88 C80 60 68 40 50 44 C60 60 58 76 50 90Z" fill="${b}" ${ol} stroke-width="2"/>` +
    `<path d="M36 70 C34 40 42 14 50 12 C58 14 66 40 64 70 C60 86 40 86 36 70Z" fill="${a}" ${ol}/>` +
    `<g stroke="#E6A800" stroke-width="1.4" opacity=".6"><path d="M40 28 L60 28 M38 38 L62 38 M38 48 L62 48"/><path d="M46 16 L46 56 M54 16 L54 56"/></g>` + face(50, 64, .75),
  daikon: (a, b) => shadow(18) + `<path d="M40 20 C30 6 40 4 46 16 M54 16 C58 2 68 8 60 22" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    `<path d="M32 26 C40 18 60 18 68 26 C68 56 60 80 50 94 C40 80 32 56 32 26Z" fill="${a}" ${ol}/><path d="M34 30 C42 26 58 26 66 30 L66 36 C58 32 42 32 34 36Z" fill="#CFE6A8" opacity=".8"/>` + face(50, 48, .9),
  scallion: (a, b) => shadow(20) + `<path d="M42 92 L42 50 M50 92 L50 46 M58 92 L58 50" stroke="${b}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M42 54 C38 30 30 16 26 8 M50 50 C50 30 52 14 54 6 M58 54 C64 32 72 20 78 12" stroke="${a}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
    `<path d="M38 74 L62 74" stroke="${INK}" stroke-width="0"/>` + face(50, 76, .7),
  garlic: (a, b) => shadow(26) + `<path d="M50 14 C54 30 82 40 80 62 C78 82 62 90 50 90 C38 90 22 82 20 62 C18 40 46 30 50 14Z" fill="${a}" ${ol}/>` +
    `<path d="M50 30 C40 46 38 70 44 88 M50 30 C60 46 62 70 56 88" stroke="${b}" stroke-width="2" fill="none"/><path d="M44 90 l0 4 M50 90 l0 5 M56 90 l0 4" stroke="${b}" stroke-width="2"/>` + face(50, 66, .85),
  ginger: (a, b) => shadow(32) + `<path d="M18 64 C14 50 26 44 34 48 C34 34 48 30 54 40 C60 30 76 32 76 46 C88 48 88 66 76 70 C70 84 34 86 18 64Z" fill="${a}" ${ol}/>` +
    `<path d="M30 60 l8 0 M60 56 l8 2 M48 74 l6 0" stroke="${b}" stroke-width="2" stroke-linecap="round"/>` + face(52, 60, .85),
  chili: (a, b) => shadow(22) + `<path d="M30 30 C46 26 62 36 70 54 C78 72 70 88 62 92 C64 76 54 56 36 48 C26 44 24 34 30 30Z" fill="${a}" ${ol}/>` +
    `<path d="M30 30 C26 22 28 14 34 10" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>` + shine(46, 38, 6, 3, 20) + face(54, 56, .75, true),
  mushroom: (a, b) => shadow(28) + `<path d="M38 56 L36 86 C42 92 58 92 64 86 L62 56Z" fill="${b}" ${ol}/>` +
    `<path d="M14 58 C14 30 34 18 50 18 C66 18 86 30 86 58 C70 62 30 62 14 58Z" fill="${a}" ${ol}/>` +
    `<circle cx="34" cy="38" r="4" fill="#fff" opacity=".4"/><circle cx="62" cy="32" r="3" fill="#fff" opacity=".4"/>` + face(50, 74, .75),
  enoki: (a, b) => shadow(26) + [32, 40, 48, 56, 64, 72].map((x, i) => `<path d="M50 90 Q${x} 60 ${x - 4 + i * 1.6} ${22 + (i % 2) * 6}" stroke="${a}" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="${x - 4 + i * 1.6}" cy="${20 + (i % 2) * 6}" rx="5.5" ry="4" fill="${a}" ${ol} stroke-width="1.8"/>`).join('') +
    `<rect x="30" y="66" width="40" height="22" rx="9" fill="${b}" ${ol} stroke-width="2.2"/>` + face(50, 76, .7),
  meat: (a, b) => shadow(34) + `<path d="M18 50 C16 30 46 22 66 28 C86 34 88 58 80 70 C70 86 34 88 22 74 C18 68 18 58 18 50Z" fill="${a}" ${ol}/>` +
    `<path d="M28 44 C40 38 56 40 66 36 M30 72 C44 66 60 70 74 62" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>` + face(50, 56, .9),
  fish: (a, b) => shadow(36) + `<path d="M74 56 L94 38 L92 74Z" fill="${a}" ${ol}/><path d="M10 56 C22 30 62 28 78 56 C62 84 22 82 10 56Z" fill="${a}" ${ol}/>` +
    `<path d="M10 56 C22 70 58 74 78 56 C62 84 22 82 10 56Z" fill="${b}" opacity=".7"/><path d="M52 40 C56 48 56 64 52 72" stroke="${INK}" stroke-width="1.8" fill="none" opacity=".35"/>` + face(32, 54, .8),
  shrimp: (a, b) => shadow(28) + `<path d="M70 30 C86 44 82 74 58 84 C40 90 24 80 22 66 C34 72 50 70 58 60 C64 52 62 40 54 34 C58 28 64 26 70 30Z" fill="${a}" ${ol}/>` +
    `<path d="M62 40 C70 44 72 52 70 58 M54 56 C62 60 64 66 62 72 M40 64 C46 68 48 74 46 80" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M22 66 L10 60 L14 72Z" fill="${b}" ${ol} stroke-width="2"/>` + face(70, 44, .55),
  clam: (a, b) => shadow(32) + `<path d="M14 66 C14 36 34 22 50 22 C66 22 86 36 86 66 C70 76 30 76 14 66Z" fill="${a}" ${ol}/>` +
    `<path d="M50 24 L50 72 M50 24 L34 70 M50 24 L66 70 M50 24 L22 64 M50 24 L78 64" stroke="${b}" stroke-width="2" opacity=".6"/><rect x="40" y="70" width="20" height="8" rx="3" fill="${b}" ${ol} stroke-width="2"/>` + face(50, 50, .85),
  egg: (a, b) => shadow(26) + `<path d="M50 12 C70 12 82 46 80 64 C78 82 66 90 50 90 C34 90 22 82 20 64 C18 46 30 12 50 12Z" fill="${a}" ${ol}/>` + shine(38, 34, 6, 10, 20) + face(50, 62),
  tofu: (a, b) => shadow(34) + `<path d="M16 40 L50 26 L84 40 L84 74 L50 88 L16 74Z" fill="${a}" ${ol}/><path d="M16 40 L50 54 L84 40 M50 54 L50 88" stroke="${INK}" stroke-width="2" fill="none" opacity=".5"/>` +
    `<path d="M50 54 L84 40 L84 74 L50 88Z" fill="${b}" opacity=".6"/>` + face(33, 64, .7),
  milk: (a, b) => shadow(24) + `<path d="M30 34 L50 18 L70 34 L70 88 L30 88Z" fill="${a}" ${ol}/><path d="M30 34 L70 34 M42 14 L58 14 L58 22" stroke="${INK}" stroke-width="2.2" fill="none"/>` +
    `<path d="M30 58 C40 52 60 64 70 56 L70 88 L30 88Z" fill="${b}"/>` + face(50, 46, .8),
  noodle: (a, b) => shadow(34) + `<path d="M14 50 L86 50 C84 74 70 88 50 88 C30 88 16 74 14 50Z" fill="#FFFFFF" ${ol}/>` +
    `<path d="M22 50 C26 34 30 50 34 36 C38 50 42 34 46 44 C50 30 54 48 58 36 C62 50 66 32 70 44 C74 32 78 48 80 50" stroke="${b}" stroke-width="4" fill="${a}" stroke-linejoin="round"/>` +
    `<path d="M20 62 L80 62" stroke="#F2542D" stroke-width="4" opacity=".8"/>` + face(50, 74, .8),
  rice: (a, b) => shadow(34) + `<path d="M18 46 C18 22 82 22 82 46Z" fill="${a}" ${ol}/><g fill="${b}">${[[34, 36], [46, 30], [58, 34], [68, 40], [40, 42], [54, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.4"/>`).join('')}</g>` +
    `<path d="M14 46 L86 46 C84 72 70 88 50 88 C30 88 16 72 14 46Z" fill="#7FB3E8" ${ol}/><path d="M24 58 L76 58" stroke="#fff" stroke-width="3" opacity=".7"/>` + face(50, 72, .8, true)
};


Object.assign(SHAPES, {
  banana: (a, b) => shadow(32) + `<path d="M16 40 C20 72 52 86 84 62 C86 58 84 54 80 56 C56 70 34 62 26 38 C24 32 16 32 16 40Z" fill="${a}" ${ol}/>` +
    `<path d="M16 40 L12 30 L20 32Z" fill="${b}" ${ol} stroke-width="1.4"/><path d="M30 46 C38 62 56 66 74 60" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/>` + face(48, 62, .75),
  apple: (a, b) => shadow(30) + `<path d="M50 30 C40 22 18 26 18 52 C18 76 36 90 50 84 C64 90 82 76 82 52 C82 26 60 22 50 30Z" fill="${a}" ${ol}/>` +
    `<path d="M50 30 C50 22 52 16 56 12" stroke="#7A5634" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M54 20 C62 10 74 14 72 20 C66 24 58 24 54 20Z" fill="${b}" ${ol} stroke-width="1.4"/>` + shine(32, 44, 6, 9, 20) + face(50, 60),
  berry: (a, b) => shadow(26) + `<path d="M24 38 C24 28 76 28 76 38 C76 62 60 84 50 88 C40 84 24 62 24 38Z" fill="${a}" ${ol}/>` +
    `<g fill="#FFF3C4">${[[36, 46], [64, 46], [44, 66], [58, 66], [50, 78], [34, 58], [66, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2"/>`).join('')}</g>` +
    `<path d="M30 34 L40 22 L46 32 L50 18 L54 32 L60 22 L70 34Z" fill="${b}" ${ol} stroke-width="1.4"/>` + face(50, 52, .7),
  grape: (a, b) => shadow(26) + [[38, 36], [54, 34], [70, 40], [30, 52], [46, 52], [62, 54], [38, 68], [54, 70], [46, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${a}" ${ol} stroke-width="1.6"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".4"/>`).join('') +
    `<path d="M54 26 C54 18 58 12 64 10" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round"/>` + face(48, 58, .6, true),
  kiwi: (a, b) => shadow(30) + `<circle cx="50" cy="54" r="34" fill="${b}" ${ol}/><circle cx="50" cy="54" r="28" fill="${a}"/><ellipse cx="50" cy="54" rx="9" ry="7" fill="#F4F1DC"/>` +
    `<g fill="#2E2A22">${Array.from({length: 12}, (_, i) => { const t = i / 12 * Math.PI * 2; return `<ellipse cx="${50 + Math.cos(t) * 15}" cy="${54 + Math.sin(t) * 13}" rx="1.3" ry="2" transform="rotate(${i * 30} ${50 + Math.cos(t) * 15} ${54 + Math.sin(t) * 13})"/>`; }).join('')}</g>` + face(50, 74, .55),
  avocado: (a, b) => shadow(28) + `<path d="M50 12 C66 12 70 34 76 52 C84 76 68 92 50 92 C32 92 16 76 24 52 C30 34 34 12 50 12Z" fill="${a}" ${ol}/>` +
    `<path d="M50 20 C62 20 64 38 68 54 C74 74 62 84 50 84 C38 84 26 74 32 54 C36 38 38 20 50 20Z" fill="${b}"/><circle cx="50" cy="62" r="13" fill="#8A5A3A" ${ol} stroke-width="1.6"/>` + face(50, 40, .7),
  bag: (a, b) => shadow(28) + `<path d="M24 30 L76 30 L80 88 L20 88Z" fill="${a}" ${ol}/><path d="M24 30 L30 18 L70 18 L76 30" fill="${b}" ${ol} stroke-width="1.6"/>` +
    `<rect x="34" y="62" width="32" height="16" rx="4" fill="${b}" opacity=".6"/>` + face(50, 48, .8),
  cup: (a, b) => shadow(26) + `<path d="M24 30 L76 30 L70 86 C70 90 30 90 30 86Z" fill="${a}" ${ol}/><ellipse cx="50" cy="30" rx="26" ry="6" fill="${b}" ${ol} stroke-width="1.6"/>` +
    `<path d="M27 50 L73 50" stroke="${b}" stroke-width="5" opacity=".6"/>` + face(50, 66, .8),
  bread: (a, b) => shadow(30) + `<path d="M22 46 C10 46 10 22 30 22 L70 22 C90 22 90 46 78 46 L78 86 L22 86Z" fill="${b}" ${ol}/>` +
    `<path d="M28 44 C20 42 20 30 32 30 L68 30 C80 30 80 42 72 44 L72 80 L28 80Z" fill="${a}"/>` + face(50, 58, .8),
  cookie: (a, b) => shadow(30) + `<circle cx="50" cy="54" r="32" fill="${a}" ${ol}/><g fill="${b}">${[[36, 40], [62, 38], [40, 72], [66, 66], [52, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}</g>` + face(50, 56, .8)
});

function foodSVG(id, cls = '') {
  const f = ING[id];
  if (!f) return '';
  if (f.custom) return `<svg class="art cust ${cls}" viewBox="0 0 100 100" role="img" aria-label="${f.name}（自訂，還沒有插圖）"><rect x="16" y="20" width="68" height="62" rx="16" fill="${f.c1}" opacity=".28"/><rect x="16" y="20" width="68" height="62" rx="16" fill="none" stroke="#5F6660" stroke-width="2.2" stroke-dasharray="5 5"/><circle cx="74" cy="26" r="5" fill="#fff" stroke="#5F6660" stroke-width="2"/><text x="50" y="62" text-anchor="middle" font-size="30" font-family="Noto Serif TC,serif" font-weight="700" fill="#3B4743">${f.name.slice(0, 1)}</text></svg>`;
  if (FOOD_IMG.includes(id)) return `<img class="${cls}" src="img/w/food/${id}.webp" loading="lazy" alt="${f.name}">`;
  const draw = SHAPES[f.shape] || SHAPES.round;
  return `<svg class="art ${cls}" viewBox="0 0 100 100" role="img" aria-label="${f.name}">${draw(f.c1, f.c2)}</svg>`;
}

/* 一道菜：盤子＋最多 3 個主食材角色擠在盤裡 */
const PLATE = {main: '#D9CBB0', veg: '#B9CDB8', soup: '#B7CCD3', one: '#EDC2B2', sweet: '#E6C9D1'};
function dishSVG(r, cls = '') {
  if (DISH_IMG.includes(r.id)) return `<img class="${cls}" src="img/w/dish/${r.id}.webp" loading="lazy" alt="${r.n}">`;
  const ids = r.ing.map(x => x[0]).filter(i => !PANTRY.includes(i)).slice(0, 3);
  const pos = ids.length === 1 ? [[60, 52, 1.1]] : ids.length === 2 ? [[34, 50, .95], [84, 54, .95]] : [[30, 40, .82], [86, 42, .82], [58, 74, .9]];
  const rim = PLATE[r.t] || '#FFC94A';
  const bowl = r.t === 'soup';
  const base = bowl
    ? `<ellipse cx="80" cy="128" rx="66" ry="10" fill="${INK}" opacity=".12"/><path d="M8 66 L152 66 C148 108 120 126 80 126 C40 126 12 108 8 66Z" fill="${rim}" ${ol}/><ellipse cx="80" cy="66" rx="72" ry="16" fill="#FDFCF9" ${ol}/><path d="M24 92 C60 100 100 100 136 92" stroke="#fff" stroke-width="4" opacity=".5" fill="none"/>`
    : `<ellipse cx="80" cy="120" rx="70" ry="10" fill="${INK}" opacity=".12"/><ellipse cx="80" cy="78" rx="76" ry="42" fill="${rim}" ${ol}/><ellipse cx="80" cy="74" rx="60" ry="31" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2" opacity=".98"/>`;
  const items = ids.map((id, i) => {
    const [x, y, s] = pos[i];
    const f = ING[id];
    return `<g transform="translate(${x - 50 * s * .62} ${y - 58 * s * .62}) scale(${s * .62})">${(SHAPES[f.shape] || SHAPES.round)(f.c1, f.c2)}</g>`;
  }).join('');
  const steam = `<g stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".3" class="steam"><path d="M58 18 C52 10 64 6 58 -2"/><path d="M80 14 C74 6 86 2 80 -6"/><path d="M102 18 C96 10 108 6 102 -2"/></g>`;
  /* 熱的才冒煙；冰涼的畫冰晶閃光，常溫的什麼都不加 */
  const tp = typeof tempOf === 'function' ? tempOf(r) : 'hot';
  const chill = `<g fill="none" stroke="#8FB3C4" stroke-width="1.6" stroke-linecap="round" class="chill"><path d="M40 10 v10 M35 15 h10"/><path d="M120 4 v8 M116 8 h8"/><path d="M84 -2 v6 M81 1 h6"/></g>`;
  return `<svg class="art ${cls}" viewBox="0 -8 160 140" role="img" aria-label="${r.n}">${tp === 'hot' ? steam : tp === 'cold' ? chill : ''}${base}${items}</svg>`;
}

/* === 冰箱／儲物櫃插圖（北歐質感版 12/05）=== */
/* 架上一樣食材：有插圖用插圖，自訂的畫虛線標籤，其他用程式角色；底下加接觸陰影 */
function shelfItem(id, x, y, s) {
  const f = ING[id], sh = `<ellipse cx="${x + s / 2}" cy="${y + s - 2}" rx="${s * .36}" ry="${s * .07}" fill="#24302B" opacity=".16"/>`;
  if (f.custom) return sh + `<g class="fr-item" data-id="${id}" transform="translate(${x} ${y}) scale(${s / 100})"><title>${f.name}（自訂）</title><rect x="14" y="22" width="72" height="66" rx="14" fill="${f.c1}" opacity=".35"/><rect x="14" y="22" width="72" height="66" rx="14" fill="none" stroke="#5F6660" stroke-width="2.4" stroke-dasharray="5 5"/><text x="50" y="66" text-anchor="middle" font-size="30" font-weight="700" fill="#3B4743">${f.name.slice(0, 1)}</text></g>`;
  return sh + (FOOD_IMG.includes(id)
    ? `<image class="fr-item" data-id="${id}" href="img/w/food/${id}.webp" x="${x}" y="${y}" width="${s}" height="${s}"><title>${f.name}</title></image>`
    : `<g class="fr-item" data-id="${id}" transform="translate(${x} ${y}) scale(${s / 100})"><title>${f.name}</title>${(SHAPES[f.shape] || SHAPES.round)(f.c1, f.c2)}</g>`);
}
const CAT_ORDER = ['蔬菜', '水果', '辛香', '菇類', '蛋豆奶', '肉類', '海鮮', '烘焙點心', '乾貨養生', '主食'];
const sortCat = ids => ids.slice().sort((a, b) => CAT_ORDER.indexOf(ING[a].cat) - CAT_ORDER.indexOf(ING[b].cat));

/* 冰箱門兩種畫法：a＝透視（門朝我們打開約 110°，外緣離我們近所以比較高）；b＝門完全攤平在右邊 */
const FRIDGE_STYLE = 'g';
const DOOR_BOTTLES = (dx = 0, k = 1) => `<g transform="translate(${dx} 0)">
  <g><rect x="320" y="62" width="10" height="26" rx="3" fill="#E9876B" opacity=".85"/><rect x="322" y="56" width="6" height="7" rx="1.5" fill="#3A4440"/>
    <rect x="334" y="64" width="11" height="24" rx="3" fill="#F3EFE6" stroke="#C9C2B2" stroke-width=".8"/><rect x="336" y="59" width="7" height="6" rx="1.5" fill="#7F9C86"/>
    <rect x="348" y="66" width="9" height="22" rx="3" fill="#C9A06C" opacity=".9"/><rect x="349.5" y="61" width="6" height="6" rx="1.5" fill="#3A4440"/></g>
  <g><rect x="320" y="150" width="16" height="36" rx="4" fill="#FBFAF6" stroke="#CFCAC0" stroke-width=".8"/><path d="M320 158 H336" stroke="#7F9C86" stroke-width="5"/><path d="M322 150 L326 142 H330 L334 150" fill="#FBFAF6" stroke="#CFCAC0" stroke-width=".8"/>
    <rect x="340" y="158" width="14" height="28" rx="4" fill="#D9E8E6" opacity=".9" stroke="#A9C3BF" stroke-width=".8"/><rect x="343" y="153" width="8" height="6" rx="1.5" fill="#B98A55"/></g>
  <g><ellipse cx="324" cy="270" rx="6" ry="7.5" fill="#FBF6EC" stroke="#D9CDB6" stroke-width=".8"/><ellipse cx="337" cy="270" rx="6" ry="7.5" fill="#F4E6D2" stroke="#D9CDB6" stroke-width=".8"/><ellipse cx="350" cy="270" rx="6" ry="7.5" fill="#FBF6EC" stroke="#D9CDB6" stroke-width=".8"/></g></g>`;
const HINGES = x => `<rect x="${x - 7}" y="9" width="15" height="9" rx="2.5" fill="#6B7A71"/><rect x="${x - 7}" y="344" width="15" height="9" rx="2.5" fill="#6B7A71"/><rect x="${x - 5}" y="11" width="11" height="2" rx="1" fill="#FFFFFF" opacity=".3"/>`;
const DOOR_PERSP = `
  <ellipse cx="350" cy="452" rx="40" ry="5" fill="#24302B" opacity=".1"/>
  <path d="M306 14 L366 3 Q373 2 373 9 V353 Q373 360 366 359 L306 348Z" fill="url(#frDoor)" stroke="#8FA294" stroke-width="1"/>
  <path d="M373 9 L380 11.5 V350.5 L373 353Z" fill="#93A699" stroke="#7E9185" stroke-width=".8"/>
  <path d="M312 25 L363 16 V346 L312 337Z" fill="#B7C5BB" opacity=".9"/>
  <path d="M315 28.5 L360 20.5 V342.5 L315 333.5Z" fill="url(#frLiner)"/>
  <path d="M315 28.5 L360 20.5 V342.5 L315 333.5Z" fill="none" stroke="#FFFFFF" stroke-width="1" opacity=".7"/>
  ${DOOR_BOTTLES()}
  ${[[92, 89], [188, 186], [280, 279]].map(([a, b]) => `<path d="M316 ${a} L359 ${b} L359 ${b + 21} L316 ${a + 16}Z" fill="#E1EBEA" opacity=".8" stroke="#A9C3BF" stroke-width="1"/><path d="M317 ${a + 1.5} L358 ${b + 1.5}" stroke="#FFFFFF" stroke-width="1"/>`).join('')}
  <rect x="379" y="128" width="6" height="96" rx="3" fill="url(#frOak)"/><rect x="380.3" y="132" width="1.4" height="88" rx=".7" fill="#FFFFFF" opacity=".35"/>
  ${HINGES(306)}
  <path d="M306 16 V346" stroke="#24302B" stroke-width="2.5" opacity=".12"/>`;
const DOOR_FLAT = `
  <ellipse cx="368" cy="452" rx="70" ry="7" fill="#24302B" opacity=".1"/>
  <path d="M310 14 H404 Q428 14 428 38 V324 Q428 348 404 348 H310Z" fill="url(#frDoor)" stroke="#8FA294" stroke-width="1"/>
  <rect x="320" y="26" width="96" height="310" rx="14" fill="#B7C5BB" opacity=".9"/>
  <rect x="324" y="30" width="88" height="302" rx="11" fill="url(#frLiner)"/>
  ${DOOR_BOTTLES(22)}
  ${[94, 190, 284].map(y => `<rect x="330" y="${y}" width="76" height="20" rx="3" fill="#E1EBEA" opacity=".8" stroke="#A9C3BF" stroke-width="1"/><path d="M332 ${y + 1.5} H404" stroke="#FFFFFF" stroke-width="1"/>`).join('')}
  <rect x="430" y="128" width="6" height="96" rx="3" fill="url(#frOak)"/>
  ${HINGES(308)}`;
const FR_DEFS = `<defs>
    <linearGradient id="frBody" x1="0" x2="1"><stop offset="0" stop-color="#AFC2B4"/><stop offset=".12" stop-color="#CBD9CE"/><stop offset=".7" stop-color="#BCCDC0"/><stop offset="1" stop-color="#A3B8A8"/></linearGradient>
    <linearGradient id="frIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F4F7F5"/><stop offset="1" stop-color="#E6ECE8"/></linearGradient>
    <linearGradient id="frSide" x1="0" x2="1"><stop offset="0" stop-color="#24302B" stop-opacity=".16"/><stop offset=".1" stop-color="#24302B" stop-opacity="0"/><stop offset=".9" stop-color="#24302B" stop-opacity="0"/><stop offset="1" stop-color="#24302B" stop-opacity=".14"/></linearGradient>
    <radialGradient id="frLed" cx="50%" cy="0%" r="75%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".45" stop-color="#EAF5F5" stop-opacity=".35"/><stop offset="1" stop-color="#EAF5F5" stop-opacity="0"/></radialGradient>
    <linearGradient id="frShelfSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24302B" stop-opacity=".1"/><stop offset="1" stop-color="#24302B" stop-opacity="0"/></linearGradient>
    <linearGradient id="frDoor" x1="0" x2="1"><stop offset="0" stop-color="#A9BBAE"/><stop offset="1" stop-color="#CBD8CD"/></linearGradient>
    <linearGradient id="frLiner" x1="0" x2="1"><stop offset="0" stop-color="#E4EAE6"/><stop offset="1" stop-color="#F7F9F7"/></linearGradient>
    <linearGradient id="frOak" x1="0" x2="1"><stop offset="0" stop-color="#B98A55"/><stop offset=".5" stop-color="#D9B07C"/><stop offset="1" stop-color="#A97C49"/></linearGradient>
    <linearGradient id="frFrost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F8F7" stop-opacity=".45"/><stop offset="1" stop-color="#E2ECEA" stop-opacity=".85"/></linearGradient>
  </defs>`;
/* 大冰箱：鼠尾草綠琺瑯機身、門往右打開；內部 LED 冷光、玻璃層板、霧面蔬果抽屜、門邊放瓶罐 */
function fridgeSVG(ids, v = FRIDGE_STYLE, nz = 0) {
  if (v === 'g') return fridgeGptSVG(ids, nz);
  const sorted = sortCat(ids), F = 'font-family="Noto Sans TC,sans-serif"';
  /* 蔬菜水果先放進下方抽屜，其餘依分類放三層玻璃架 */
  const veg = sorted.filter(id => ['蔬菜', '水果'].includes(ING[id].cat));
  const crisper = veg.slice(0, 4), rest = sorted.filter(id => !crisper.includes(id));
  while (crisper.length < 4 && rest.length > 12) crisper.push(rest.pop());
  const shelf = rest.slice(0, 12), shown = shelf.length + crisper.length;
  const SY = [104, 178, 252], S = 52, per = Math.max(1, Math.ceil(shelf.length / 3));
  /* 平均分到三層、每層置中，東西少時也不會只擠在最上層 */
  const rows = [0, 1, 2].map(r => { const row = shelf.slice(r * per, r * per + per), off = 170 - row.length * 29;
    return row.map((id, i) => shelfItem(id, off + i * 58 + 3, SY[r] - S, S)).join(''); }).join('');
  const crisp = crisper.map((id, i) => shelfItem(id, 170 - crisper.length * 28 + i * 56 + 5, 266, 46)).join('');
  const more = ids.length > shown ? `<g><rect x="132" y="314" width="76" height="16" rx="8" fill="#FFFFFF" opacity=".85"/><text x="170" y="326" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5E7C66" ${F}>還有 ${ids.length - shown} 樣</text></g>` : '';
  const empty = ids.length ? '' : `<text x="170" y="170" text-anchor="middle" font-size="15" fill="#5F6E66" ${F}>冰箱空空的</text><text x="170" y="192" text-anchor="middle" font-size="11.5" fill="#7D8A83" ${F}>點右邊的食材放進來</text>`;
  const glass = y => `<rect x="51" y="${y + 5}" width="238" height="12" fill="url(#frShelfSh)"/><rect x="51" y="${y}" width="238" height="5" rx="1" fill="#CFE3E2" opacity=".75"/><path d="M52 ${y + .7} H288" stroke="#FFFFFF" stroke-width="1.2"/><path d="M52 ${y + 5} H288" stroke="#9DB8B5" stroke-width=".8" opacity=".8"/>`;
  return `<svg viewBox="0 -34 ${v === 'b' ? 470 : 410} 496" class="fridge-svg fr-v2 fr-${v}" role="img" aria-label="打開的冰箱，裡面有 ${ids.length} 樣食材">
  ${FR_DEFS}
  <ellipse cx="206" cy="450" rx="178" ry="10" fill="#24302B" opacity=".13"/>
  <!-- 冰箱上的小擺設：陶盆小植物、玻璃罐 -->
  <g transform="translate(62 -30)"><path d="M18 22 C10 10 4 8 0 10 C6 2 16 6 20 18 M22 20 C24 6 32 0 40 2 C32 6 28 12 24 22 M20 22 C18 12 20 2 26 -4" fill="none" stroke="#6E8F76" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="9" cy="10" rx="7" ry="3.5" transform="rotate(-30 9 10)" fill="#8DAE93"/><ellipse cx="34" cy="4" rx="8" ry="3.6" transform="rotate(-20 34 4)" fill="#7FA387"/><ellipse cx="25" cy="-3" rx="3.4" ry="7" transform="rotate(20 25 -3)" fill="#9BBBA0"/><path d="M8 22 H34 L31 42 H11Z" fill="#D49A7A"/><rect x="6" y="20" width="30" height="6" rx="2" fill="#C98B6A"/></g>
  <g transform="translate(226 -16)"><rect x="0" y="4" width="26" height="26" rx="6" fill="#EAF2F1" opacity=".85" stroke="#9DB8B5" stroke-width="1"/><rect x="3" y="0" width="20" height="6" rx="2" fill="#C9A06C"/><path d="M5 14 H21 M5 20 H17" stroke="#C2A98A" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>
  <rect x="264" y="-10" width="30" height="24" rx="3" fill="#E9DCC6" stroke="#CDB998" stroke-width="1"/><path d="M268 -2 H290 M268 4 H286" stroke="#BCA585" stroke-width="1.5" stroke-linecap="round"/>
  <!-- 機身 -->
  <rect x="64" y="430" width="16" height="12" rx="3" fill="#56635C"/><rect x="262" y="430" width="16" height="12" rx="3" fill="#56635C"/>
  ${FREEZER_CLOSED(nz)}
  <path d="M58 14 H301 Q306 14 306 19 V343 Q306 348 301 348 H38 Q34 348 34 344 V38 Q34 14 58 14Z" fill="url(#frBody)" stroke="#8FA294" stroke-width="1"/>
  <path d="M44 30 C44 22 50 18 58 18 H282" stroke="#FFFFFF" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>
  <!-- 內部 -->
  <rect x="48" y="28" width="244" height="306" rx="12" fill="url(#frIn)"/>
  <rect x="48" y="28" width="244" height="306" rx="12" fill="url(#frSide)"/>
  <rect x="48" y="28" width="244" height="150" rx="12" fill="url(#frLed)"/>
  <rect x="120" y="31" width="100" height="4" rx="2" fill="#FFFFFF"/><rect x="120" y="31" width="100" height="4" rx="2" fill="#DFF3F3" opacity=".6" filter="blur(2px)"/>
  <g ${F}><rect x="248" y="38" width="34" height="15" rx="4" fill="#2F3A35"/><text x="265" y="49" text-anchor="middle" font-size="9.5" fill="#BFE3DA" font-weight="600" letter-spacing=".04em">3°C</text></g>
  ${rows}
  ${SY.map(glass).join('')}
  <!-- 蔬果抽屜：霧面玻璃 -->
  <rect x="56" y="262" width="228" height="68" rx="8" fill="#EEF3F1" stroke="#C9D6D1" stroke-width="1"/>
  ${crisp}
  <rect x="56" y="304" width="228" height="26" rx="6" fill="url(#frFrost)" stroke="#BCCCC6" stroke-width="1"/>
  <path d="M62 306.5 H278" stroke="#FFFFFF" stroke-width="1.2" opacity=".9"/>
  <rect x="146" y="310" width="48" height="5" rx="2.5" fill="#A9BCB5" opacity=".8"/>
  <text x="270" y="324" text-anchor="end" font-size="8.5" fill="#7E948C" letter-spacing=".18em" font-style="italic" font-family="Cormorant Garamond,serif">CRISPER</text>
  ${empty}${more}
  ${v === 'b' ? DOOR_FLAT : DOOR_PERSP}
  </svg>`;
}

/* ChatGPT 畫的綠色冰箱當底圖（img/w/fridge-gpt.webp，空架子），食材依座標疊在三層玻璃架與蔬果抽屜上（座標以 1024 原圖為準） */
function fridgeGptSVG(ids, nz = 0) {
  const sorted = sortCat(ids), F = 'font-family="Noto Sans TC,sans-serif"';
  const veg = sorted.filter(id => ['蔬菜', '水果'].includes(ING[id].cat));
  const crisper = veg.slice(0, 4), rest = sorted.filter(id => !crisper.includes(id));
  while (crisper.length < 4 && rest.length > 12) crisper.push(rest.pop());
  const shelf = rest.slice(0, 12), shown = shelf.length + crisper.length;
  const SY = [312, 405, 502], S = 86, per = Math.max(1, Math.ceil(shelf.length / 3)), CX = 427, GAP = 94;
  const rows = [0, 1, 2].map(r => { const row = shelf.slice(r * per, r * per + per);
    return row.map((id, i) => shelfItem(id, CX - row.length * GAP / 2 + i * GAP + (GAP - S) / 2, SY[r] - S + 2, S)).join(''); }).join('');
  const crisp = crisper.map((id, i) => shelfItem(id, CX - crisper.length * GAP / 2 + i * GAP + 6, 584, 82)).join('');
  const more = ids.length > shown ? `<rect x="377" y="532" width="100" height="26" rx="13" fill="#FFFFFF" opacity=".9"/><text x="427" y="550" text-anchor="middle" font-size="15" font-weight="700" fill="#5E7C66" ${F}>還有 ${ids.length - shown} 樣</text>` : '';
  const empty = ids.length ? '' : `<text x="427" y="380" text-anchor="middle" font-size="24" fill="#5F6E66" ${F}>冰箱空空的</text><text x="427" y="414" text-anchor="middle" font-size="17" fill="#7D8A83" ${F}>點右邊的食材放進來</text>`;
  const fz = nz ? `<rect x="355" y="812" width="144" height="34" rx="17" fill="#2F3A35" opacity=".82"/><text x="427" y="835" text-anchor="middle" font-size="16" fill="#CFE6EE" font-weight="600" ${F}>冷凍 ${nz} 樣</text>` : '';
  return `<svg viewBox="150 10 760 990" class="fridge-svg fr-v2 fr-g" role="img" aria-label="打開的冰箱，裡面有 ${ids.length} 樣食材">
  <image href="img/w/fridge-gpt.webp" x="0" y="0" width="1024" height="1024"/>
  ${rows}${crisp}
  <!-- 蔬果抽屜前緣霧面：食材下半部藏在抽屜裡 -->
  <path d="M242 640 H614 V676 Q614 684 606 684 H250 Q242 684 242 676Z" fill="#EEF4F3" opacity=".6"/>
  <path d="M244 641 H612" stroke="#FFFFFF" stroke-width="2" opacity=".9"/>
  ${empty}${more}${fz}
  </svg>`;
}

/* ChatGPT 畫的冷凍抽屜（img/w/freezer-gpt.webp，抽屜拉出、空的），食材分後排小、前排大放進抽屜；便條紙上寫件數（座標以 1024 原圖為準） */
function freezerGptSVG(ids) {
  const sorted = sortCat(ids), back = sorted.slice(0, 4), front = sorted.slice(4, 8), F = 'font-family="Noto Sans TC,sans-serif"';
  const row = (l, s, bottom, gap, cx = 432) => l.map((id, i) => shelfItem(id, cx - l.length * gap / 2 + i * gap + (gap - s) / 2, bottom - s, s)).join('');
  const more = ids.length > 8 ? `<rect x="372" y="836" width="120" height="30" rx="15" fill="#FFFFFF" opacity=".92"/><text x="432" y="857" text-anchor="middle" font-size="16" font-weight="700" fill="#3F6E84" ${F}>還有 ${ids.length - 8} 樣</text>` : '';
  const empty = ids.length ? '' : `<text x="432" y="712" text-anchor="middle" font-size="24" fill="#4F7F95" ${F}>冷凍庫空空的</text>`;
  return `<svg viewBox="52 10 760 990" class="fridge-svg fr-v2 fr-g fr-z" role="img" aria-label="拉開的冷凍抽屜，裡面有 ${ids.length} 樣">
  <image href="img/w/freezer-gpt.webp" x="0" y="0" width="1024" height="1024"/>
  <g transform="rotate(-3 534 329)"><text x="534" y="309" text-anchor="middle" font-size="15" fill="#8A958F" font-style="italic" font-family="Cormorant Garamond,serif" letter-spacing=".12em">Freezer</text>
    <text x="534" y="343" text-anchor="middle" font-size="32" fill="#3F6E84" font-weight="600" font-family="Cormorant Garamond,serif">${ids.length}</text><text x="534" y="362" text-anchor="middle" font-size="12" fill="#6F7A75" ${F}>樣冷凍中</text></g>
  ${row(back, 84, 728, 96)}${row(front, 100, 766, 106)}
  ${empty}${more}
  </svg>`;
}

/* ChatGPT 畫的儲物櫃（img/w/cupboard-gpt.webp，三層空層板），每層最多 4 樣，層板前緣貼牛皮紙小標籤 */
function cupboardGptSVG(ids) {
  const sorted = sortCat(ids), show = sorted.slice(0, 12), F = 'font-family="Noto Sans TC,sans-serif"';
  const SY = [304, 454, 602], S = 104, GAP = 116, CX = 508, per = Math.max(1, Math.ceil(show.length / 3));
  let items = '', labels = '';
  [0, 1, 2].forEach(r => { const row = show.slice(r * per, r * per + per);
    row.forEach((id, i) => { const x = CX - row.length * GAP / 2 + i * GAP + (GAP - S) / 2, nm = ING[id].name, t = nm.length > 5 ? nm.slice(0, 5) + '…' : nm, w = Math.min(100, t.length * 15 + 16);
      items += shelfItem(id, x, SY[r] - S + 4, S);
      labels += `<rect x="${x + S / 2 - w / 2}" y="${SY[r] + 8}" width="${w}" height="20" rx="3" fill="#F6EEDD" stroke="#C4A574" stroke-width="1"/><text x="${x + S / 2}" y="${SY[r] + 22.5}" text-anchor="middle" font-size="13" fill="#6B5232" ${F}>${t}</text>`; }); });
  const more = ids.length > 12 ? `<rect x="448" y="690" width="120" height="30" rx="15" fill="#FFFFFF" opacity=".92"/><text x="508" y="711" text-anchor="middle" font-size="16" font-weight="700" fill="#6B5232" ${F}>還有 ${ids.length - 12} 樣</text>` : '';
  const empty = ids.length ? '' : `<text x="508" y="380" text-anchor="middle" font-size="26" fill="#6B5232" ${F}>儲物櫃還空空的</text><text x="508" y="414" text-anchor="middle" font-size="18" fill="#8C7556" ${F}>米、麵、乾貨可以放這裡</text>`;
  return `<svg viewBox="129 4 760 990" class="fridge-svg cb-v2 cb-g" role="img" aria-label="儲物櫃，放了 ${ids.length} 樣">
  <image href="img/w/cupboard-gpt.webp" x="0" y="0" width="1024" height="1024"/>
  ${items}${labels}${empty}${more}
  <g ${F} font-size="15" fill="#6B5232" text-anchor="middle"><text x="509" y="696">米・麵</text><text x="509" y="831">乾貨・其他</text></g>
  </svg>`;
}

/* 冷凍抽屜（關著）：冰箱下方一格，把手＋FREEZER＋件數 */
const FREEZER_CLOSED = nz => `<path d="M34 356 Q34 352 38 352 H301 Q306 352 306 357 V408 Q306 432 282 432 H58 Q34 432 34 408Z" fill="url(#frBody)" stroke="#8FA294" stroke-width="1"/>
  <path d="M40 355 H300" stroke="#FFFFFF" stroke-width="1.2" opacity=".5"/>
  <rect x="120" y="364" width="100" height="7" rx="3.5" fill="url(#frOak)"/>
  <text x="56" y="416" font-size="11" fill="#5C7366" letter-spacing=".2em" font-style="italic" font-family="Cormorant Garamond,serif">FREEZER</text>
  <g font-family="Noto Sans TC,sans-serif"><rect x="232" y="402" width="56" height="18" rx="9" fill="#2F3A35" opacity=".85"/><text x="260" y="415" text-anchor="middle" font-size="10" fill="#CFE6EE" font-weight="600">−18°C${nz ? `・${nz}` : ''}</text></g>`;

/* 冷凍檢視：冰箱門關著，下方冷凍抽屜拉出來，裡面結霜，前後兩排食材 */
function freezerSVG(ids) {
  const sorted = sortCat(ids), back = sorted.slice(0, 4), front = sorted.slice(4, 8), F = 'font-family="Noto Sans TC,sans-serif"';
  const row = (l, s, y, span) => l.map((id, i) => shelfItem(id, 170 - l.length * span / 2 + i * span + (span - s) / 2, y, s)).join('');
  const more = ids.length > 8 ? `<text x="170" y="483" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3F6E84" ${F}>還有 ${ids.length - 8} 樣</text>` : '';
  const empty = ids.length ? '' : `<text x="170" y="402" text-anchor="middle" font-size="13" fill="#4F7F95" ${F}>冷凍庫空空的</text>`;
  const flake = (x, y, r) => `<g transform="translate(${x} ${y})" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity=".9"><path d="M0 -${r} V${r} M-${r * .87} -${r / 2} L${r * .87} ${r / 2} M-${r * .87} ${r / 2} L${r * .87} -${r / 2}"/></g>`;
  return `<svg viewBox="0 -34 410 544" class="fridge-svg fr-v2 fr-z" role="img" aria-label="拉開的冷凍抽屜，裡面有 ${ids.length} 樣">
  ${FR_DEFS}
  <defs><linearGradient id="fzIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCEBF1"/><stop offset="1" stop-color="#F4F9FB"/></linearGradient>
    <linearGradient id="fzCave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26322D"/><stop offset="1" stop-color="#46544D"/></linearGradient></defs>
  <ellipse cx="172" cy="500" rx="170" ry="10" fill="#24302B" opacity=".13"/>
  <!-- 冰箱上的小擺設 -->
  <g transform="translate(62 -30)"><path d="M18 22 C10 10 4 8 0 10 C6 2 16 6 20 18 M22 20 C24 6 32 0 40 2 C32 6 28 12 24 22 M20 22 C18 12 20 2 26 -4" fill="none" stroke="#6E8F76" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="9" cy="10" rx="7" ry="3.5" transform="rotate(-30 9 10)" fill="#8DAE93"/><ellipse cx="34" cy="4" rx="8" ry="3.6" transform="rotate(-20 34 4)" fill="#7FA387"/><ellipse cx="25" cy="-3" rx="3.4" ry="7" transform="rotate(20 25 -3)" fill="#9BBBA0"/><path d="M8 22 H34 L31 42 H11Z" fill="#D49A7A"/><rect x="6" y="20" width="30" height="6" rx="2" fill="#C98B6A"/></g>
  <g transform="translate(226 -16)"><rect x="0" y="4" width="26" height="26" rx="6" fill="#EAF2F1" opacity=".85" stroke="#9DB8B5" stroke-width="1"/><rect x="3" y="0" width="20" height="6" rx="2" fill="#C9A06C"/></g>
  <!-- 關著的冰箱門 -->
  <path d="M58 14 H282 Q306 14 306 38 V343 Q306 348 301 348 H38 Q34 348 34 344 V38 Q34 14 58 14Z" fill="url(#frBody)" stroke="#8FA294" stroke-width="1"/>
  <path d="M44 30 C44 22 50 18 58 18 H282" stroke="#FFFFFF" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>
  <rect x="44" y="132" width="7" height="96" rx="3.5" fill="url(#frOak)"/>
  <g transform="translate(200 70) rotate(3)"><rect width="66" height="78" rx="2" fill="#FBF8F1" stroke="#D8D0C0" stroke-width=".8"/><circle cx="33" cy="4" r="5" fill="#E9876B"/>
    <text x="33" y="30" text-anchor="middle" font-size="9" fill="#8A958F" font-style="italic" font-family="Cormorant Garamond,serif" letter-spacing=".1em">Freezer</text>
    <text x="33" y="56" text-anchor="middle" font-size="22" fill="#3F6E84" font-family="Cormorant Garamond,serif" font-weight="600">${ids.length}</text><text x="33" y="70" text-anchor="middle" font-size="8.5" fill="#6F7A75" ${F}>樣冷凍中</text></g>
  <!-- 抽屜拉出後的空洞 -->
  <rect x="34" y="352" width="272" height="80" rx="4" fill="url(#fzCave)"/>
  <path d="M46 360 L36 430 M294 360 L304 430" stroke="#8FA294" stroke-width="2" opacity=".6"/>
  <!-- 拉出來的抽屜：內部結霜＋兩排食材 -->
  <path d="M50 366 H290 L312 430 H28Z" fill="url(#fzIce)" stroke="#A9C3CC" stroke-width="1"/>
  <path d="M50 366 H290" stroke="#FFFFFF" stroke-width="1.4"/>
  ${row(back, 40, 356, 52)}
  ${row(front, 50, 382, 66)}
  ${empty}
  ${flake(66, 382, 5)}${flake(282, 390, 4)}${flake(300, 418, 3)}
  <!-- 抽屜前板 -->
  <path d="M26 424 Q26 420 30 420 H310 Q314 420 314 424 V470 Q314 488 296 488 H44 Q26 488 26 470Z" fill="url(#frBody)" stroke="#8FA294" stroke-width="1"/>
  <path d="M32 423.5 H308" stroke="#FFFFFF" stroke-width="1.4" opacity=".7"/>
  <rect x="120" y="432" width="100" height="7" rx="3.5" fill="url(#frOak)"/>
  <text x="48" y="474" font-size="11" fill="#5C7366" letter-spacing=".2em" font-style="italic" font-family="Cormorant Garamond,serif">FREEZER</text>
  <g ${F}><rect x="236" y="460" width="58" height="18" rx="9" fill="#2F3A35" opacity=".85"/><text x="265" y="473" text-anchor="middle" font-size="10" fill="#CFE6EE" font-weight="600">−18°C</text></g>
  ${more}
  <rect x="44" y="488" width="16" height="10" rx="3" fill="#56635C"/><rect x="280" y="488" width="16" height="10" rx="3" fill="#56635C"/>
  </svg>`;
}

/* 儲物櫃：淺橡木開放層架，背板直條紋；每層 4 樣，層板前緣貼牛皮紙小標籤；下方兩個抽屜 */
function cupboardSVG(ids) {
  const sorted = sortCat(ids), show = sorted.slice(0, 12), F = 'font-family="Noto Sans TC,sans-serif"';
  const SY = [118, 192, 266], S = 50;
  const label = (nm, cx, y) => { const w = Math.min(64, nm.length * 10 + 12);
    return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="13" rx="2" fill="#F3E9D6" stroke="#CDB58C" stroke-width=".7"/><text x="${cx}" y="${y + 9.6}" text-anchor="middle" font-size="8.6" fill="#6B5232" ${F}>${nm.length > 5 ? nm.slice(0, 5) + '…' : nm}</text>`; };
  const per = Math.max(1, Math.ceil(show.length / 3));
  let items = '', labels = '';
  [0, 1, 2].forEach(r => { const row = show.slice(r * per, r * per + per), off = 210 - row.length * 36;
    row.forEach((id, i) => { const x = off + i * 72 + 11; items += shelfItem(id, x, SY[r] - S, S); labels += label(ING[id].name, x + S / 2, SY[r] + 1.5); }); });
  const board = y => `<rect x="54" y="${y + 13}" width="312" height="12" fill="url(#cbShelfSh)"/><rect x="54" y="${y}" width="312" height="16" fill="url(#cbOakH)"/><path d="M54 ${y + .6} H366" stroke="#F1D8AE" stroke-width="1.2"/><path d="M54 ${y + 15.5} H366" stroke="#8C6538" stroke-width=".8" opacity=".6"/>`;
  const more = ids.length > 12 ? `<text x="210" y="${SY[2] + 34}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6B5232" ${F}>還有 ${ids.length - 12} 樣</text>` : '';
  const empty = ids.length ? '' : `<text x="210" y="150" text-anchor="middle" font-size="15" fill="#6B5232" ${F}>儲物櫃還空空的</text><text x="210" y="172" text-anchor="middle" font-size="11.5" fill="#8C7556" ${F}>米、麵、乾貨可以放這裡</text>`;
  const drawer = (x, t, en) => `<rect x="${x}" y="300" width="150" height="40" rx="3" fill="url(#cbOakV)" stroke="#9C7443" stroke-width="1"/><path d="M${x + 2} 301.5 H${x + 148}" stroke="#F1D8AE" stroke-width="1" opacity=".8"/>
    <rect x="${x + 51}" y="308" width="48" height="16" rx="2" fill="#F3E9D6" stroke="#B89A6A" stroke-width=".8"/><text x="${x + 75}" y="319.5" text-anchor="middle" font-size="9" fill="#5C4320" ${F}>${t}</text>
    <rect x="${x + 63}" y="328" width="24" height="5" rx="2.5" fill="#5A4A3A"/><text x="${x + 140}" y="335" text-anchor="end" font-size="7.5" fill="#8C6538" font-style="italic" font-family="Cormorant Garamond,serif" letter-spacing=".12em">${en}</text>`;
  return `<svg viewBox="0 -34 420 410" class="fridge-svg cb-v2" role="img" aria-label="儲物櫃，放了 ${ids.length} 樣">
  <defs>
    <linearGradient id="cbOakV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0BF8E"/><stop offset="1" stop-color="#CFA772"/></linearGradient>
    <linearGradient id="cbOakH" x1="0" x2="1"><stop offset="0" stop-color="#C99D66"/><stop offset=".5" stop-color="#DDB884"/><stop offset="1" stop-color="#C4975F"/></linearGradient>
    <linearGradient id="cbBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6DDCB"/><stop offset="1" stop-color="#F1EADC"/></linearGradient>
    <linearGradient id="cbShelfSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2A14" stop-opacity=".18"/><stop offset="1" stop-color="#3A2A14" stop-opacity="0"/></linearGradient>
    <linearGradient id="cbIn" x1="0" x2="1"><stop offset="0" stop-color="#3A2A14" stop-opacity=".16"/><stop offset=".08" stop-color="#3A2A14" stop-opacity="0"/><stop offset=".92" stop-color="#3A2A14" stop-opacity="0"/><stop offset="1" stop-color="#3A2A14" stop-opacity=".16"/></linearGradient>
    <pattern id="cbGrain" width="120" height="16" patternUnits="userSpaceOnUse"><path d="M0 4 C30 2 60 6 120 3 M0 11 C40 13 80 9 120 12" stroke="#9C7443" stroke-width=".6" fill="none" opacity=".35"/></pattern>
  </defs>
  <ellipse cx="210" cy="362" rx="190" ry="10" fill="#3A2A14" opacity=".14"/>
  <!-- 櫃上擺設：陶罐、藤籃、麵包 -->
  <g transform="translate(64 -26)"><path d="M4 10 C2 30 6 40 20 40 C34 40 38 30 36 10Z" fill="#EDE6D8" stroke="#BFB29C" stroke-width="1"/><rect x="2" y="4" width="36" height="8" rx="3" fill="#D9CDB6"/><path d="M8 24 H32" stroke="#7F9C86" stroke-width="3"/></g>
  <g transform="translate(272 -14)"><path d="M0 8 H70 L64 28 H6Z" fill="#D4B07A" stroke="#A9804B" stroke-width="1"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${6 + i * 14} 9 L${10 + i * 12} 27" stroke="#A9804B" stroke-width=".8"/>`).join('')}<ellipse cx="24" cy="6" rx="16" ry="7" fill="#D9A465"/><ellipse cx="46" cy="5" rx="14" ry="6" fill="#E3B57A"/><path d="M16 4 L20 8 M26 2 L30 6 M40 3 L44 7" stroke="#B8833F" stroke-width="1.2" stroke-linecap="round"/></g>
  <!-- 櫃體 -->
  <rect x="46" y="346" width="14" height="14" rx="2" fill="#8C6538"/><rect x="360" y="346" width="14" height="14" rx="2" fill="#8C6538"/>
  <rect x="30" y="14" width="360" height="16" rx="4" fill="url(#cbOakH)" stroke="#9C7443" stroke-width="1"/><path d="M32 15.5 H388" stroke="#F1D8AE" stroke-width="1"/>
  <rect x="38" y="28" width="344" height="320" rx="4" fill="url(#cbOakV)" stroke="#9C7443" stroke-width="1"/>
  <rect x="38" y="28" width="344" height="320" rx="4" fill="url(#cbGrain)"/>
  <rect x="54" y="42" width="312" height="240" fill="url(#cbBack)"/>
  ${Array.from({length: 13}, (_, i) => `<path d="M${54 + (i + 1) * 24} 42 V282" stroke="#CDBFA4" stroke-width=".8" opacity=".55"/>`).join('')}
  <rect x="54" y="42" width="312" height="240" fill="url(#cbIn)"/>
  <rect x="54" y="42" width="312" height="14" fill="url(#cbShelfSh)"/>
  ${items}
  ${SY.map(board).join('')}${labels}
  ${empty}${more}
  ${drawer(56, '米・麵', 'Grains')}${drawer(214, '乾貨', 'Dry Goods')}
  </svg>`;
}
/* === 冰箱／儲物櫃插圖 結束 === */
