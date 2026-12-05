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

/* 大冰箱：門打開，架上排著冰箱裡的食材 */
function fridgeSVG(ids) {
  /* 配合 ChatGPT 插圖的奶油黃冰箱：門往右打開、內部暖光；裡面的食材用插圖（沒有插圖的才用程式畫的角色） */
  const L = '#5F6660', shelves = [[], [], [], []];
  const order = ['蔬菜', '水果', '辛香', '菇類', '蛋豆奶', '肉類', '海鮮', '烘焙點心', '乾貨養生', '主食'];
  const sorted = ids.slice().sort((a, b) => order.indexOf(ING[a].cat) - order.indexOf(ING[b].cat));
  sorted.slice(0, 16).forEach((id, i) => shelves[Math.floor(i / 4)].push(id));
  const rows = shelves.map((row, si) => row.map((id, i) => {
    const f = ING[id], x = 66 + i * 54, y = 40 + si * 72;
    if (f.custom) return `<g class="fr-item" transform="translate(${x - 2} ${y}) scale(.5)"><title>${f.name}（自訂）</title><rect x="16" y="20" width="68" height="62" rx="16" fill="${f.c1}" opacity=".35"/><rect x="16" y="20" width="68" height="62" rx="16" fill="none" stroke="#5F6660" stroke-width="2.4" stroke-dasharray="5 5"/><text x="50" y="62" text-anchor="middle" font-size="30" font-weight="700" fill="#3B4743">${f.name.slice(0, 1)}</text></g>`;
    return FOOD_IMG.includes(id)
      ? `<image class="fr-item" href="img/w/food/${id}.webp" x="${x - 4}" y="${y - 2}" width="54" height="54"><title>${f.name}</title></image>`
      : `<g class="fr-item" transform="translate(${x} ${y}) scale(.5)"><title>${f.name}</title>${(SHAPES[f.shape] || SHAPES.round)(f.c1, f.c2)}</g>`;
  }).join('')).join('');
  const more = ids.length > 16 ? `<text x="170" y="326" text-anchor="middle" font-size="12.5" font-weight="700" fill="${L}" opacity=".7">還有 ${ids.length - 16} 樣</text>` : '';
  const empty = ids.length ? '' : `<text x="170" y="176" text-anchor="middle" font-size="15" fill="${L}" opacity=".6">冰箱空空的～</text><text x="170" y="198" text-anchor="middle" font-size="12.5" fill="${L}" opacity=".5">點右邊的食材放進來</text>`;
  const ln = `stroke="${L}" stroke-width="2.2" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 400 372" class="fridge-svg" role="img" aria-label="打開的冰箱，裡面有 ${ids.length} 樣食材">
    <defs><radialGradient id="frGlow" cx="50%" cy="8%" r="95%"><stop offset="0" stop-color="#FFF8E2"/><stop offset=".55" stop-color="#FBF1D9"/><stop offset="1" stop-color="#F1E3C2"/></radialGradient>
      <linearGradient id="frBody" x1="0" x2="1"><stop offset="0" stop-color="#F7E8BC"/><stop offset="1" stop-color="#F1DDA6"/></linearGradient></defs>
    <ellipse cx="205" cy="356" rx="168" ry="9" fill="${L}" opacity=".12"/>
    <rect x="68" y="336" width="18" height="12" rx="4" fill="#B9AE92" ${ln} stroke-width="1.6"/><rect x="256" y="336" width="18" height="12" rx="4" fill="#B9AE92" ${ln} stroke-width="1.6"/>
    <rect x="38" y="12" width="266" height="330" rx="30" fill="url(#frBody)" ${ln}/>
    <rect x="52" y="26" width="238" height="302" rx="18" fill="url(#frGlow)" ${ln} stroke-width="1.6"/>
    <rect x="150" y="30" width="42" height="8" rx="4" fill="#FFFDF4" opacity=".9"/>
    ${[96, 168, 240].map(y => `<path d="M54 ${y + 4} H288" stroke="#E2CFA3" stroke-width="5" stroke-linecap="round"/><path d="M54 ${y + 1} H288" stroke="#FFFDF4" stroke-width="1.4" opacity=".8"/>`).join('')}
    ${rows}${empty}${more}
    <path d="M304 20 C318 20 332 24 352 34 L366 42 C372 46 374 50 374 58 L374 312 C374 320 370 324 362 326 L304 340Z" fill="#F4E2AF" ${ln}/>
    <path d="M314 40 L360 54 L360 308 L314 322Z" fill="#FBF0CF" ${ln} stroke-width="1.4"/>
    ${[110, 196, 278].map(y => `<path d="M316 ${y} L358 ${y + 6} L358 ${y + 22} L316 ${y + 18}Z" fill="#E9D7A6" ${ln} stroke-width="1.3"/>`).join('')}
    <rect x="296" y="136" width="7" height="58" rx="3.5" fill="#B9C6BB" ${ln} stroke-width="1.4"/>
    <g transform="translate(330 64) rotate(6)"><rect width="26" height="34" rx="3" fill="#FFFDF4" ${ln} stroke-width="1.3"/><path d="M13 27 C13 20 13 14 14 9 M14 15 C10 13 8 14 7 17 M14 13 C18 11 20 12 21 15" fill="none" stroke="#8FAE95" stroke-width="1.6" stroke-linecap="round"/></g>
    <circle cx="352" cy="66" r="6" fill="#E9876B" ${ln} stroke-width="1.2"/>
  </svg>`;
}
