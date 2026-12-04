/* 給 ChatGPT 的插圖指令（網站「插圖指令」頁） */
const STYLE_PROMPT = `請幫我畫「冰箱食譜小廚房」網站用的插圖，之後每一張都沿用同一套風格：

【風格】北歐清新廚房風的可愛插畫（Scandinavian minimal kawaii illustration），細而柔和的深墨綠外框線（#3B4743，線條纖細），扁平上色、低彩度、帶一點紙張顆粒感，留白多、乾淨簡約；不要寫實照片感、不要 3D 塑膠感、不要高飽和螢光色。
【角色】食材都有小臉：兩顆小圓點眼睛、細細的微笑、淡淡的珊瑚色腮紅；表情溫和開心，可愛但不幼稚。
【色彩】柔和自然、讓人放鬆又有食慾：鼠尾草綠 #7F9C86、珊瑚橘 #E9876B、砂色 #EFE8DC、霧藍 #B7CCD3、暖灰白 #F6F5F1；食材保留原本顏色但降低飽和度。
【構圖】主體置中、四周留白，背景透明（transparent background），輸出 PNG、正方形 1024×1024。
【不要】文字、浮水印、品牌 logo、真實人物。`;

const PROMPTS = [
  {t: '主視覺：打開的冰箱', p: `延續上面的風格。畫一台打開門的鼠尾草綠色北歐風冰箱，裡面三層架子擺滿會笑的食材角色：番茄、雞蛋、高麗菜、紅蘿蔔、青蔥、豆腐、一盒豬肉片、牛奶瓶。冰箱內透出溫暖的光，門上貼著一個珊瑚色圓形磁鐵和一張小紙卡。冰箱下方有淡淡的影子。正方形、透明背景。`},
  {t: '食材角色表 1：蔬菜', p: `延續上面的風格。做一張「食材角色貼紙表」，4×4 排列 16 個角色，彼此間距相等、不重疊、每個一樣大：番茄、高麗菜、大白菜、菠菜、空心菜、青江菜、青花菜、紅蘿蔔、馬鈴薯、洋蔥、青椒、茄子、小黃瓜、玉米、白蘿蔔、南瓜。每個都要有可愛小臉。透明背景，不要文字。`},
  {t: '食材角色表 2：辛香、菇、肉、海鮮', p: `延續上面的風格。做一張 4×4 的食材角色貼紙表，16 個角色等距排列、不重疊：絲瓜、青蔥、蒜頭、薑、辣椒、九層塔、香菇、金針菇、去骨雞腿、雞胸肉、豬肉片、豬絞肉、五花肉、排骨、牛肉片、整條鱸魚。肉類畫成粉嫩可愛的肉塊造型，不要血腥。透明背景，不要文字。`},
  {t: '食材角色表 3：海鮮、蛋豆、主食', p: `延續上面的風格。做一張 3×3 的食材角色貼紙表，9 個角色等距排列：鯖魚片、蝦仁、蛤蜊、雞蛋、板豆腐、嫩豆腐、牛奶瓶、一碗麵條、一碗白飯。每個都有可愛小臉。透明背景，不要文字。`},
  {t: '食材角色表 4：水果', p: `延續上面的風格。做一張 4×3 的食材角色貼紙表，12 個角色等距排列、不重疊：香蕉、蘋果、草莓、芭樂、柳丁、芒果、鳳梨、奇異果（切半看得到果肉）、葡萄、藍莓、檸檬、酪梨（切半有果核）、木瓜。每個都有小臉。透明背景，不要文字。`},
  {t: '食材角色表 5：烘焙點心與乾貨養生', p: `延續上面的風格。做一張 4×3 的食材角色貼紙表，12 個角色等距排列：低筋麵粉袋、無鹽奶油塊、鮮奶油瓶、吉利丁片、奶油乳酪盒、消化餅、吐司、燕麥片袋、紅豆袋、枸杞、紅棗、白木耳。每個都有小臉。透明背景，不要文字。`},
  {t: '食材角色表 6：更多蔬菜、菇、海鮮', p: `延續上面的風格。做一張 4×4 的食材角色貼紙表，16 個角色等距排列：地瓜、芋頭、山藥、櫛瓜、紅甜椒、蘆筍、秋葵、四季豆、豆芽菜、地瓜葉、毛豆仁、杏鮑菇、鴻喜菇、黑木耳、鮭魚片、透抽。另外加上培根、豆干、無糖優格杯、糙米。每個都有小臉。透明背景，不要文字。`},
  {t: '情境：去市場買菜', p: `延續上面的風格。一個藤編菜籃裝滿了蔬菜角色（青蔥從籃子探出頭、番茄和紅蘿蔔在揮手），旁邊有一張手寫感的購物清單紙（紙上只畫線條不要寫字）。正方形、透明背景。`},
  {t: '情境：跟著做菜', p: `延續上面的風格。一口冒著愛心形狀熱氣的平底鍋，鍋裡番茄和雞蛋角色開心地跳舞，旁邊有一個可愛的廚房計時器角色。正方形、透明背景。`},
  {t: '情境：一週菜單月曆', p: `延續上面的風格。一本攤開的月曆手帳，七個格子裡各放一個小盤子，盤子上有不同的菜（番茄炒蛋、三杯雞、清蒸魚、青菜、湯），旁邊有一支鉛筆角色。不要文字和數字。正方形、透明背景。`},
  {t: '空狀態：冰箱空空的', p: `延續上面的風格。一台打開的冰箱裡面空空的，只有一顆雞蛋角色孤單地坐在架子上，表情有點委屈但還是很可愛。正方形、透明背景。`},
  {t: '網站小圖示 8 個', p: `延續上面的風格，但線條簡化、適合 64px 小尺寸。做一張 4×2 的圖示表，8 個圖示等距排列：太陽（今天）、冰箱、月曆（一週菜單）、購物車、食譜書、放大鏡食材、計時器、播放鍵（跟著做）。透明背景，不要文字。`},
  {t: '背景花紋（可無縫拼接）', p: `延續上面的風格，做一張可以無縫拼接的背景花紋（seamless pattern），在很淡的暖灰白底上散落小小的食材線稿：番茄、雞蛋、蔥、湯匙、愛心、星星，顏色淡、不搶主體。正方形 1024×1024。`}
];

function dishPrompt(r) {
  const ing = r.ing.filter(([i]) => !PANTRY.includes(i)).map(([i]) => ING[i].name).join('、');
  const vessel = r.t === 'soup' ? '一個圓圓的湯碗' : r.t === 'one' ? '一個大碗或深盤' : r.t === 'sweet' ? '一個小甜點盤或透明玻璃杯' : '一個圓盤子';
  const t = tempOf(r);
  const mood = t === 'hot' ? '菜色油亮、冒著三條可愛的熱氣' : t === 'cold' ? '冰冰涼涼的感覺：杯盤上有細小水珠、旁邊一兩個小冰晶閃光，絕對不要畫熱氣或蒸氣' : '常溫擺盤、乾淨清爽，不要畫熱氣或蒸氣';
  return `延續上面的風格。畫一道台灣家常菜「${r.n}」（${r.en}）：用${vessel}盛裝，看得出主要食材（${ing}），${mood}，讓人看了很想吃。可以有一兩個食材角色在盤邊開心探頭。正方形、透明背景、不要文字。
存檔名稱：${r.id}.png`;
}

function artView() {
  const all = RECIPES.map(r => `【${r.n}】\n${dishPrompt(r)}`).join('\n\n');
  return `<section class="band yellow"><div class="wrap"><p class="eb">Illustration Prompts</p><h1>給 ChatGPT 的插圖指令</h1>
    <p class="lead">網站裡的食材角色和盤子是先用程式畫的。想換成更精緻的手繪插圖，照下面四步做，風格會整套一致。</p></div></section>
  <section class="band"><div class="wrap">
    <ol class="steps-how"><li class="card">新開一個 ChatGPT 對話，先貼「共用風格」那段。</li><li class="card">同一個對話裡，一次貼一段指令，一張一張生成。</li><li class="card">下載 PNG（背景透明），食材表可用剪裁工具切成單張。</li><li class="card">菜色圖存成 <code>img/dish/菜的id.png</code>、食材存成 <code>img/food/食材id.png</code>，再把 id 加進 data.js 最下面的 DISH_IMG／FOOD_IMG。</li></ol>
    <div class="card prompt" style="margin-top:26px;background:var(--butter2)"><h3>① 共用風格（每個新對話先貼這段）<button class="btn sm red" data-copy="pStyle">複製</button></h3><pre id="pStyle">${STYLE_PROMPT}</pre></div>
    ${PROMPTS.map((x, i) => `<div class="card prompt"><h3>${x.t}<button class="btn sm" data-copy="p${i}">複製</button></h3><pre id="p${i}">${x.p}</pre></div>`).join('')}
    <div class="card prompt"><h3>每道菜的插圖<span class="row"><select id="dishSel" style="min-height:40px;border:2px solid var(--line);border-radius:12px;padding:4px 10px;background:var(--card)">${RECIPES.map(r => `<option value="${r.id}">${r.n}</option>`).join('')}</select><button class="btn sm" data-copy="dishPrompt">複製</button></span></h3>
      <pre id="dishPrompt">${dishPrompt(RECIPES[0])}</pre></div>
    <details class="card prompt"><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">全部 ${RECIPES.length} 道菜的指令（一次複製，再分段貼給 ChatGPT）</summary>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-copy="allDish">複製全部</button></div><pre id="allDish">${all}</pre></details>
  </div></section>`;
}
