// Social (trong Thế giới): lướt các bài đăng ngắn theo chiều dọc như TikTok, không có câu hỏi.
// Mỗi bài: lĩnh vực, người đăng, nội dung, hashtag; có thể lưu ⭐, bình luận 💬, nghe 🔊 hoặc xóa 🗑.
// Dữ liệu ở bộ “posts” (đồng bộ như các dữ liệu khác). Nhập nhiều bài một lúc bằng cú pháp:
//   # Lĩnh vực          dòng bắt đầu bằng “# ” = lĩnh vực mới
//   @tên: …  @biểu tượng: 🐼  @tag: #a #b     (không bắt buộc, nằm đầu bài)
//   nội dung bài đăng …
//   ---                  ngăn cách các bài trong cùng lĩnh vực
import { $, $$, esc, toast, uid, pickFile, getLang, langInfo, bus, LANGS, looksViet } from './util.js';
import * as store from './store.js';
import { say } from './tts.js';
import { zhText } from './prefs.js';
import { flat } from './exparse.js';
import * as EP from './exprompts.js'; // nhập theo không gian tên để thiếu một mục (máy chủ còn bản cũ) không làm app chết khi khởi động
const { socialPrompt, SOCIAL_SYNTAX, FOCUS_SYNTAX } = EP, KEYWORD_SYNTAX = EP.KEYWORD_SYNTAX || '# Lĩnh vực\n@thuật ngữ: Tên thuật ngữ\n@tác giả: Tên tác giả (không bắt buộc)\nPhần giải thích.';
import { pix } from './pixicons.js';
import { ask } from './ask.js';

const COLORS = ['#ff8f3a', '#5fd068', '#ff8fc0', '#7ec3ff', '#a98bff', '#ffd84d', '#ff7b88', '#4fd1c5'];
const hash = s => [...String(s || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const colorOf = p => COLORS[hash(p.field || p.name) % COLORS.length];
export const KINDS = { flash: { icon: '⚡', name: 'Flash' }, focus: { icon: '🔍', name: 'Focus' }, keyword: { icon: '🔑', name: 'Keyword' } };
let kind = 'flash'; // Flash = bài ngắn (fact hay ho); Focus = bài dài (thông tin sâu); Keyword = giải thích một thuật ngữ (tên tác giả của thuật ngữ là tùy chọn). Bài cũ chưa có trường kind thuộc Flash.
const postsOf = lang => store.list('posts').filter(p => (p.lang || 'zh') === lang && (p.kind || 'flash') === kind);

const PAGE = 8, MAX_DOM = 40; // mỗi lượt rút 8 bài; trên trang chỉ giữ tối đa ~40 bài gần nhất
let bag = [], lastId = '', base = 0, trimT = 0, full = false;
let root = null, ctx = null, view = 'feed', fld = '';
const openC = new Set(); // các bài đang mở khung bình luận

// ---------- cú pháp nhập nhiều bài ----------
const META = { 'tieu de': 'title', title: 'title', 'thuat ngu': 'title', 'tu khoa': 'title', keyword: 'title', term: 'title', ten: 'name', name: 'name', 'tac gia': 'name', author: 'name', 'nguoi dang': 'name', 'bieu tuong': 'emoji', bieutuong: 'emoji', icon: 'emoji', emoji: 'emoji', tag: 'tags', hashtag: 'tags', the: 'tags' };
export function parseSocial(text, k0 = kind) {
  const posts = [], errors = [];
  let field = '', cur = null;
  const fresh = () => ({ name: '', emoji: '', title: '', tags: [], body: [] });
  const flush = () => {
    if (!cur) return;
    const body = cur.body.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (k0 === 'keyword' && body && !cur.title) errors.push({ msg: `lĩnh vực “${field || 'Chung'}”: có thuật ngữ chưa có tên (thiếu dòng @thuật ngữ:), mục này bị bỏ qua` });
    else if (body) posts.push({ field, name: cur.name, emoji: cur.emoji, title: cur.title, tags: cur.tags, body });
    else if (cur.name || cur.emoji || cur.title || cur.tags.length) errors.push({ msg: `lĩnh vực “${field || 'Chung'}”: có bài chưa có nội dung` });
    cur = null;
  };
  text.replace(/\r/g, '').split('\n').forEach(raw => {
    const h = raw.match(/^\s*#{1,2}\s+(.+?)\s*$/);
    if (h) { flush(); field = h[1].trim(); return; }
    if (/^\s*-{3,}\s*$/.test(raw)) { flush(); return; }
    cur ||= fresh();
    const m = !cur.body.some(l => l.trim()) && raw.match(/^\s*@\s*([^:：]+?)\s*[:：]\s*(.*)$/);
    const k = m && META[flat(m[1])];
    if (!k) { cur.body.push(raw); return; }
    const v = m[2].trim();
    if (k === 'tags') cur.tags = v.split(/[\s,，]+/).filter(Boolean).map(t => (t.startsWith('#') ? t : '#' + t));
    else cur[k] = v;
  });
  flush();
  return { posts, errors };
}

function importPosts(list) {
  const lang = getLang(), z = s => (lang === 'zh' ? zhText(s, 'zh') : s);
  const have = new Set(postsOf(lang).map(p => (p.field || '') + '\n' + (kind === 'keyword' ? (p.title || '') + '\n' : '') + p.body));
  let n = 0;
  const base = Date.now(); // cùng một mốc cho cả lượt nhập: bài viết trước nằm trên bài viết sau
  list.forEach((p, i) => {
    const body = z(p.body), field = z(p.field), key = field + '\n' + (kind === 'keyword' ? z(p.title || '') + '\n' : '') + body;
    if (have.has(key)) return;
    have.add(key);
    store.put('posts', uid(), { lang, kind, field, name: z(p.name), title: z(p.title || ''), emoji: p.emoji, tags: p.tags, body, created: base - i, saved: 0, comments: [], deleted: false });
    n++;
  });
  return n;
}

const SAMPLES = {
  zh: `# 美食
@tên: 小美
@biểu tượng: 🍜
@tag: #美食 #今天吃什么
今天中午我在学校旁边吃了一碗牛肉面，汤很鲜，面也很筋道。老板还多给了我一勺辣椒，真开心！😋
---
@tên: 阿杰
@biểu tượng: 🧋
周末和朋友去喝奶茶。我点了一杯珍珠奶茶，不太甜，刚刚好。你们喜欢几分糖？

# 旅行
@tên: 小林
@biểu tượng: ✈️
@tag: #旅行 #北京
终于来到北京了！今天去了故宫，人很多，但是特别漂亮。明天打算去长城，希望天气好。
---
@tên: 大卫
@biểu tượng: 🚄
坐高铁去上海只要四个小时，又快又舒服。窗外的风景真不错，我拍了很多照片。`,
  en: `# Food
@tên: Mia
@biểu tượng: 🍕
@tag: #foodie #weekend
Tried a new pizza place near my school today. The crust was thin and crispy, and the cheese was amazing. Totally worth the wait! 🍕
---
@tên: Ben
@biểu tượng: ☕
Coffee first, then work. That's my morning rule. What's your favourite way to start the day?

# Travel
@tên: Lily
@biểu tượng: ✈️
@tag: #travel #london
Finally in London! It rained all afternoon, but the museums were free and so much fun. Tomorrow I'm taking the train to Oxford.
---
@tên: Sam
@biểu tượng: 🚆
Took the night train to the coast. Slept for six hours and woke up to the sea. I could get used to this!`,
  vi: `# Ẩm thực
@tên: Mai
@biểu tượng: 🍜
@tag: #ămgì #trưanay
Trưa nay mình ăn bún chả ở quán gần trường. Chả thơm, nước chấm vừa miệng, ăn một bát là no luôn! 😋
---
@tên: Nam
@biểu tượng: ☕
Sáng nào cũng phải có một ly cà phê sữa đá rồi mới làm việc được. Mọi người thích uống kiểu nào?

# Du lịch
@tên: Linh
@biểu tượng: ✈️
@tag: #dulich #dalat
Cuối cùng cũng lên được Đà Lạt! Trời se lạnh, sương còn phủ trên đồi thông. Mai mình định đi chợ đêm.
---
@tên: Huy
@biểu tượng: 🚆
Đi tàu đêm ra biển, ngủ một giấc dậy là thấy sóng ngoài cửa sổ. Thích thật đấy!`,
  ko: `# 음식
@tên: 지민
@biểu tượng: 🍜
@tag: #맛집 #점심
오늘 점심에 학교 앞에서 비빔밥을 먹었어요. 야채가 신선하고 정말 맛있었어요! 여러분은 뭘 먹었어요?
---
@tên: 민수
@biểu tượng: 🧋
주말에 친구랑 카페에 갔어요. 커피는 조금 썼지만 케이크는 달고 맛있었어요.

# 여행
@tên: 하나
@biểu tượng: ✈️
@tag: #여행 #제주도
드디어 제주도에 왔어요! 날씨가 좋아서 바다를 오래 걸었어요. 내일은 한라산에 갈 거예요.
---
@tên: 도현
@biểu tượng: 🚄
KTX를 타고 부산에 갔어요. 두 시간 반밖에 안 걸려서 정말 편했어요.`,
  ja: `# グルメ
@tên: さくら
@biểu tượng: 🍣
@tag: #グルメ #ランチ
今日のお昼に友達と回転寿司に行きました。サーモンがとても美味しかったです！みなさんは何が好きですか？
---
@tên: けん
@biểu tượng: ☕
朝は必ずコーヒーを飲みます。静かな時間が好きです。

# 旅行
@tên: ゆい
@biểu tượng: ✈️
@tag: #旅行 #京都
やっと京都に着きました！お寺がきれいで、写真をたくさん撮りました。明日は奈良に行く予定です。
---
@tên: だいき
@biểu tượng: 🚄
新幹線で大阪まで行きました。窓からの景色が最高でした。`,
};

// Bài mẫu cho Focus (bài dài, có tiêu đề)
const FOCUS_SAMPLES = {
  zh: `# 科学
@tên: 科普君
@biểu tượng: 🔭
@tiêu đề: 为什么天空是蓝色的？
@tag: #科学 #天空
阳光看起来是白色的，其实它是由很多种颜色的光混合而成的。当阳光进入地球的大气层时，会撞上空气中的小分子。
蓝光的波长比较短，更容易被这些小分子向四面八方散射，所以不管你往天空的哪个方向看，都会有很多蓝光进入眼睛。
那为什么日落时天空是红色的呢？因为夕阳的光要穿过更厚的大气层才能到达我们这里，蓝光在路上几乎都被散射掉了，剩下的主要是红光和橙光。
所以，天空的颜色其实告诉我们：光和空气之间一直在发生有趣的“游戏”。
---
@tên: 历史迷
@biểu tượng: 🏯
@tiêu đề: 长城真的能在太空中看到吗？
很多人说，长城是唯一能在太空中用肉眼看到的人造建筑。但是，宇航员说，在轨道上几乎看不到它。
原因很简单：长城虽然很长，但是只有几米宽，颜色又和周围的山地很接近，所以从几百公里高的地方看过去，就像一根很细的线。
相反，夜晚的城市灯光反而更容易被看到。`,
  en: `# Science
@tên: Dr. Lee
@biểu tượng: 🔭
@tiêu đề: Why is the sky blue?
@tag: #science #sky
Sunlight looks white, but it is really a mix of many colours. When it enters the atmosphere, it collides with tiny gas molecules.
Blue light has a shorter wavelength, so it is scattered in every direction much more than red light. Wherever you look in the sky, some of that scattered blue light reaches your eyes.
At sunset the light has to travel through much more air. Most of the blue is scattered away on the way, and the red and orange are what is left.
---
@tên: Hana
@biểu tượng: 🏯
@tiêu đề: Can you really see the Great Wall from space?
It is often said that the Great Wall is the only human-made structure visible from space. Astronauts say it is almost impossible to spot from orbit.
It is very long but only a few metres wide, and its colour is close to the hills around it. From hundreds of kilometres up, it is like a thin thread. City lights at night are actually easier to see.`,
};

// Bài mẫu cho Keyword (giải thích thuật ngữ; @tác giả là tên người đặt ra / phát biểu thuật ngữ, không bắt buộc)
const KW_SAMPLES = {
  zh: `# 供应链
@thuật ngữ: 供应链
@biểu tượng: 🚚
@tag: #物流
从原材料采购到把产品送到消费者手里，所有相关的企业、仓库、运输和信息组成的一整条网络。
---
@thuật ngữ: 帕累托法则
@tác giả: 维尔弗雷多·帕累托
@biểu tượng: 📊
@tag: #二八定律
也叫“二八定律”：大约百分之八十的结果，往往来自百分之二十的原因。例如少数客户带来大部分利润。`,
  en: `# Supply chain
@keyword: Supply chain
@icon: 🚚
@tag: #logistics
The whole network of companies, warehouses, transport and information that moves a product from raw materials to the customer.
---
@keyword: Pareto principle
@author: Vilfredo Pareto
@icon: 📊
@tag: #80_20
Also called the 80/20 rule: roughly 80% of the results often come from 20% of the causes, for example a few customers bringing most of the profit.
---
@keyword: Kanban
@author: Taiichi Ohno
@icon: 🗂️
A visual signalling system from Toyota that tells a process what to make and when, so work is pulled by real demand instead of pushed.`,
  vi: `# Chuỗi cung ứng
@thuật ngữ: Chuỗi cung ứng
@biểu tượng: 🚚
@tag: #logistics
Toàn bộ mạng lưới doanh nghiệp, kho bãi, vận tải và thông tin đưa một sản phẩm từ nguyên liệu thô đến tay khách hàng.
---
@thuật ngữ: Nguyên lý Pareto
@tác giả: Vilfredo Pareto
@biểu tượng: 📊
@tag: #80_20
Còn gọi là quy tắc 80/20: khoảng 80% kết quả thường đến từ 20% nguyên nhân, ví dụ một số ít khách hàng mang lại phần lớn lợi nhuận.
---
@thuật ngữ: Kanban
@tác giả: Taiichi Ohno
@biểu tượng: 🗂️
Hệ thống tín hiệu trực quan của Toyota cho biết công đoạn nào cần làm gì và khi nào, để công việc được kéo theo nhu cầu thật thay vì bị đẩy dồn lên.`,
};
const sampleSet = () => (kind === 'focus' ? FOCUS_SAMPLES : kind === 'keyword' ? KW_SAMPLES : SAMPLES);
const sampleFor = lang => { const s = sampleSet(); return s[lang] || (kind === 'keyword' ? s.en : s.zh); };
// ---------- trang lướt ----------
const ago = t => {
  const m = Math.floor((Date.now() - (t || 0)) / 6e4);
  return m < 1 ? 'vừa xong' : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.floor(m / 60)} giờ trước` : `${Math.floor(m / 1440)} ngày trước`;
};
const textHtml = s => esc(s).replace(/\n/g, '<br>');

function commentsHtml(p) {
  const list = p.comments || [];
  return `<div class="sp-cm"><div class="sp-cl">${list.length ? list.map(c => `<div class="sp-c"><span class="sp-ct">${textHtml(c.text)}</span><small class="dim">${ago(c.t)}</small><button class="btn" data-a="cdel" data-c="${c.id}" title="Xóa bình luận này">✕</button></div>`).join('') : '<div class="dim">Chưa có bình luận.</div>'}</div>
    <div class="row"><input class="sp-ci" type="text" maxlength="500" placeholder="Viết bình luận…"><button class="btn primary" data-a="send">Gửi</button></div></div>`;
}

const openX = new Set(); // các bài dài (Focus) đã bấm “Đọc tiếp”
function postHtml(p) {
  const bcp = langInfo(p.lang || 'zh').bcp, n = (p.comments || []).length;
  const long = kind === 'focus' && String(p.body).length > 520, clamp = long && !openX.has(p.id); // bài dài chỉ hiện đoạn đầu cho tới khi bấm “Đọc tiếp”
  return `<article class="sp" data-id="${p.id}" style="--cc:${colorOf(p)}"><div class="sp-in">
    <header class="sp-h"><span class="sp-av">${esc(p.emoji || (kind === 'keyword' ? '🔑' : '🙂'))}</span><div class="sp-who">${kind === 'keyword' ? (p.name ? `<b class="gt sp-by">✍ ${esc(p.name)}</b>` : '<b class="sp-by dim">Thuật ngữ</b>') : `<b class="gt">${esc(p.name || '·')}</b>`}${p.field ? `<span class="nw-tag gt">${esc(p.field)}</span>` : ''}</div></header>
    ${p.title ? `<h3 class="sp-title gt" lang="${bcp}">${esc(p.title)}</h3>` : ''}
    <div class="sp-text ${clamp ? 'clamp' : ''}" lang="${bcp}">${textHtml(p.body)}</div>
    ${long ? `<button class="btn sp-more-btn" data-a="expand">${clamp ? '📖 Đọc tiếp ▾' : '▴ Thu gọn'}</button>` : ''}
    ${p.tags?.length ? `<div class="sp-tags gt">${p.tags.map(esc).join(' ')}</div>` : ''}
    <div class="sp-act"><button class="btn ${p.saved ? 'primary' : ''}" data-a="save" title="Lưu bài này để xem lại ở mục Đã lưu">⭐ ${p.saved ? 'Đã lưu' : 'Lưu'}</button><button class="btn ${openC.has(p.id) ? 'primary' : ''}" data-a="cmt" title="Bình luận">💬 ${n}</button><button class="btn" data-a="say" title="Nghe đọc bài">🔊</button><button class="btn" data-a="move" title="Chuyển bài này sang mục ngôn ngữ khác (ví dụ VN)">🔀</button><button class="btn" data-a="del" title="Xóa bài này">🗑</button></div>
    ${openC.has(p.id) ? commentsHtml(p) : ''}
  </div></article>`;
}

// Các bài đang được phép xuất hiện: theo bộ lọc lĩnh vực / Đã lưu
function eligible() {
  const all = postsOf(getLang());
  return fld === '_saved' ? all.filter(p => p.saved) : fld ? all.filter(p => (p.field || '') === fld) : all;
}

// ---------- lướt NGẪU NHIÊN, KHÔNG GIỚI HẠN ----------
// “Túi bài”: xáo trộn mọi bài đủ điều kiện rồi rút dần; hết túi thì xáo lại túi mới (bài cuối túi cũ không bị rút lại ngay).
// Nhờ vậy mọi bài đều được xem một lượt trước khi lặp lại, và lướt mãi không hết.
const shuffleIds = ids => { for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids; };
function draw(n) {
  const out = [];
  for (let guard = 0; out.length < n && guard < n * 4; guard++) {
    if (!bag.length) {
      const pool = shuffleIds(eligible().map(p => p.id));
      if (!pool.length) break;
      if (pool.length > 1 && pool[0] === lastId) pool.push(pool.shift());
      bag = pool;
    }
    const id = bag.shift(), p = store.get('posts', id);
    if (p && !p.deleted) { out.push({ ...p, id }); lastId = id; }
  }
  return out;
}

const open = { topics: false, more: false }; // các nhóm nút đang mở (mặc định thu gọn cho gọn mắt)
const chipsHtml =(all, fields, saved) => {
  const chip = (id, name, n, user) => `<button class="chip ${fld === id ? 'on' : ''}" data-f="${esc(id)}"><span class="${user ? 'gt' : ''}">${esc(name)}</span> <small>${n}</small></button>`;
  return chip('', 'Tất cả', all.length) + fields.map(f => chip(f, f, all.filter(p => p.field === f).length, true)).join('') + chip('_saved', '⭐ Đã lưu', saved);
};
const fieldsOf = all => [...new Set(all.map(p => p.field || '').filter(Boolean))].sort((a, b) => a.localeCompare(b));
function refreshChips() { // đổi số đếm ở các nút lọc sau khi lưu / bỏ lưu / xóa bài, không vẽ lại cả trang
  const el = $('.sp-fl', root);
  if (!el) return;
  const all = postsOf(getLang());
  el.innerHTML = chipsHtml(all, fieldsOf(all), all.filter(p => p.saved).length);
  $$('.sp-fl [data-f]', root).forEach(c => { c.onclick = () => { fld = c.dataset.f; drawFeed(); }; });
}

function drawFeed() {
  const lang = getLang(), all = postsOf(lang), fields = fieldsOf(all);
  if (fld && fld !== '_saved' && !fields.includes(fld)) fld = '';
  setFull(false);
  const bar = ctx.bar();
  if (!all.length) {
    root.innerHTML = `${bar}<div class="empty"><div class="emptyart">${pix('a_world')}</div>${kind === 'focus' ? `Chưa có bài Focus ${esc(langInfo().name)} nào.<br><span>Focus là nơi đọc các bài dài, thông tin sâu.</span>` : kind === 'keyword' ? `Chưa có thuật ngữ Keyword ${esc(langInfo().name)} nào.<br><span>Keyword là nơi giải thích các thuật ngữ, kèm tên tác giả của thuật ngữ nếu có.</span>` : `Chưa có bài Flash ${esc(langInfo().name)} nào.<br><span>Flash là nơi lướt các mẩu thông tin ngắn, đơn giản mà hay.</span>`} Nhập nhiều bài một lúc bằng cú pháp (kèm prompt nhờ AI), tự đăng một bài, hoặc thêm vài bài mẫu để xem thử.
      <div class="row c" style="margin-top:12px"><button class="btn primary" id="spImport">📥 Nhập nhiều bài</button><button class="btn" id="spNew">＋ Đăng bài</button><button class="btn" id="spSample">✨ Thêm bài mẫu</button></div></div>`;
    bind(); return;
  }
  bag = []; base = 0; lastId = '';
  const first = draw(PAGE);
  root.innerHTML = `${bar}
    <div class="row"><button class="btn primary" id="spFull" title="Chỉ hiện bài đọc và các nút tương tác, không có thư mục hay thanh phía trên (bấm Esc hoặc nút ← Thoát để quay lại)">📺 Đọc toàn màn hình</button><button class="btn" data-rdpick title="Đổi màu trang đọc">🎨 Màu trang</button><button class="btn ${open.topics ? 'on' : ''}" id="spTopics" title="Lọc theo chủ đề"><span>Chủ đề:</span> <b class="gt">${esc(fld === '_saved' ? '⭐ Đã lưu' : fld || 'Tất cả')}</b> <span class="ar">${open.topics ? '▲' : '▼'}</span></button><button class="btn ${open.more ? 'on' : ''}" id="spMore">＋ Thêm bài <span class="ar">${open.more ? '▲' : '▼'}</span></button></div>
    <div class="row sp-more" ${open.more ? '' : 'hidden'}><button class="btn" id="spImport">📥 Nhập nhiều bài</button><button class="btn" id="spNew">＋ Đăng bài</button><button class="btn" id="spMove" title="Chọn nhiều bài rồi chuyển sang mục ngôn ngữ khác (ví dụ VN)">🔀 Chuyển ngôn ngữ</button></div>
    <div class="chips sp-fl" ${open.topics ? '' : 'hidden'}>${chipsHtml(all, fields, all.filter(p => p.saved).length)}</div>
    ${first.length ? `<div class="dim sp-hint">Lướt ngẫu nhiên, không giới hạn: bài nào cũng được xem một lượt rồi mới xáo lại.</div>
      <div class="sp-wrap" id="spWrap"><div class="spf-bar"><button class="btn" id="spfClose">← Thoát</button><span class="grow"></span><button class="btn" data-rdpick title="Màu trang">🎨</button><button class="btn" id="spfLookup" data-lookup title="Bật rồi chạm vào từ trong bài để tra nghĩa">📖 Tra từ</button></div>
        <div id="spFeed" class="sp-feed ${kind === 'focus' ? 'sp-long' : ''}" tabindex="0">${first.map(postHtml).join('')}</div>
        <div class="sp-nav"><button class="btn" id="spUp">▲ Trước</button><span id="spPos" class="dim"></span><button class="btn" id="spDown">▼ Tiếp</button></div></div>` : '<div class="empty">Chưa có bài nào ở mục này.</div>'}`;
  bind();
  pos();
}

function pos() {
  const feed = $('#spFeed', root), el = $('#spPos', root);
  if (!feed || !el) return;
  const i = Math.min(feed.children.length - 1, Math.round(feed.scrollTop / Math.max(1, feed.clientHeight)));
  el.textContent = `🎲 Bài số ${base + i + 1}`;
}
// Gần tới cuối thì rút thêm bài từ túi (không bao giờ hết); bài quá cũ ở phía trên được gỡ bớt để trang luôn nhẹ
function maybeMore(feed) {
  if (feed.scrollTop + feed.clientHeight * 3 < feed.scrollHeight) return;
  const next = draw(PAGE);
  if (!next.length) return;
  feed.insertAdjacentHTML('beforeend', next.map(postHtml).join(''));
  clearTimeout(trimT);
  trimT = setTimeout(() => trim(feed), 250);
}
function trim(feed) {
  const extra = feed.children.length - MAX_DOM;
  if (extra < PAGE || !feed.isConnected) return;
  const h = feed.clientHeight, k = Math.floor(extra / PAGE) * PAGE;
  if (h < 50 || feed.scrollTop < (k + 2) * h) return; // chỉ gỡ khi bài đang đọc còn cách chỗ gỡ ít nhất 2 bài
  const st = feed.scrollTop;
  for (let i = 0; i < k; i++) feed.firstElementChild.remove();
  feed.style.scrollBehavior = 'auto'; feed.scrollTop = Math.max(0, st - k * h); feed.style.scrollBehavior = ''; // đặt lại vị trí tuyệt đối (trình duyệt có thể đã tự co scrollTop khi bớt nội dung)
  base += k;
}
function step(d) {
  const feed = $('#spFeed', root);
  if (feed) feed.scrollBy({ top: d * feed.clientHeight, behavior: 'smooth' });
}

// ---------- đọc toàn màn hình: chỉ còn bài đọc và nút tương tác ----------
function setFull(on) {
  const wrap = root ? $('#spWrap', root) : null, feed = root ? $('#spFeed', root) : null; // root còn null khi Social chưa được mở lần nào
  full = !!on && !!wrap;
  document.body.classList.toggle('sp-reading', full);
  if (!wrap) return;
  const idx = feed ? Math.round(feed.scrollTop / Math.max(1, feed.clientHeight)) : 0;
  wrap.classList.toggle('full', full);
  if (feed) { feed.style.scrollBehavior = 'auto'; feed.scrollTop = idx * feed.clientHeight; feed.style.scrollBehavior = ''; } // giữ nguyên bài đang đọc khi đổi khung
  if (full) {
    $('#spfLookup').classList.toggle('on', document.body.classList.contains('lookup'));
    try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {}); } catch { /* không hỗ trợ: vẫn là toàn khung của app */ }
    setTimeout(() => $('#spFeed')?.focus({ preventScroll: true }), 50);
  } else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  pos();
}

function redraw(id) {
  const p = store.get('posts', id);
  const els = $$(`.sp[data-id="${id}"]`, root);
  if (!els.length || !p) return;
  els.forEach(el => { el.outerHTML = postHtml({ ...p, id }); });
  const cm = $(`.sp[data-id="${id}"] .sp-cl`, root);
  if (cm) cm.scrollTop = cm.scrollHeight;
}

async function act(e) {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const card = b.closest('.sp'), id = card.dataset.id, p = store.get('posts', id);
  if (!p) return;
  const a = b.dataset.a, was = p.saved;
  if (a === 'save') { store.put('posts', id, { saved: was ? 0 : Date.now() }); toast(was ? 'Đã bỏ lưu' : 'Đã lưu ⭐', 1500); redraw(id); refreshChips(); }
  else if (a === 'cmt') { openC.has(id) ? openC.delete(id) : openC.add(id); redraw(id); $(`.sp[data-id="${id}"] .sp-ci`, root)?.focus(); }
  else if (a === 'expand') { openX.has(id) ? openX.delete(id) : openX.add(id); redraw(id); }
  else if (a === 'say') say(`${p.title ? p.title + '。\n' : ''}${p.body}`.replace(/#\S+/g, ' '), langInfo(p.lang || 'zh').bcp);
  else if (a === 'move') { // mở / đóng hàng chọn mục ngôn ngữ đích ngay dưới bài
    const old = $('.sp-mv', card);
    if (old) { old.remove(); return; }
    const to = LANGS.filter(l => l.id !== (p.lang || 'zh')).map(l => `<button class="chip" data-a="mvto" data-to="${l.id}">${l.short}<small class="lname"> ${l.name.replace('Tiếng ', '')}</small></button>`).join('');
    const others = Object.keys(KINDS).filter(k => k !== kind).map(k => `<button class="chip" data-a="mvkind" data-to="${k}">${KINDS[k].icon} ${KINDS[k].name}</button>`).join('');
    $('.sp-act', card).insertAdjacentHTML('afterend', `<div class="sp-mv"><span class="dim">Chuyển bài này sang:</span> ${to}${others}</div>`);
  } else if (a === 'mvkind') { // chuyển giữa Flash (ngắn), Focus (dài) và Keyword (thuật ngữ)
    store.put('posts', id, { kind: b.dataset.to });
    toast(`Đã chuyển sang ${KINDS[b.dataset.to].name} ✓`, 1800);
    openC.delete(id); bag = bag.filter(x => x !== id);
    removeShown();
  } else if (a === 'mvto') {
    store.put('posts', id, { lang: b.dataset.to });
    toast(`Đã chuyển sang mục ${langInfo(b.dataset.to).short} ✓`, 1800);
    openC.delete(id); bag = bag.filter(x => x !== id);
    removeShown();
  } else if (a === 'send') sendComment(card, id, p);
  else if (a === 'cdel') {
    store.put('posts', id, { comments: (p.comments || []).filter(c => c.id !== b.dataset.c) });
    redraw(id);
  } else if (a === 'del') {
    if (!await ask('Xóa bài này? (vào Thùng rác, giữ 30 ngày)')) return;
    store.del('posts', id); openC.delete(id); bag = bag.filter(x => x !== id);
    removeShown();
  }
}
// Gỡ khỏi trang các bài đã bị xóa (ở đây hoặc từ máy khác); hết bài thì vẽ lại trang
function removeShown() {
  const feed = $('#spFeed', root);
  if (!feed) return;
  const lang = getLang(); // bài đã bị xóa hoặc đã chuyển sang mục ngôn ngữ khác thì gỡ khỏi trang
  [...feed.children].forEach(el => { const p = store.get('posts', el.dataset.id); if (!p || p.deleted || (p.lang || 'zh') !== lang || (p.kind || 'flash') !== kind) el.remove(); });
  if (!feed.children.length) { drawFeed(); return; } // bỏ lưu bài cuối trong mục “Đã lưu” thì bài vẫn hiện tới khi bạn rời mục đó
  refreshChips(); pos();
}
function sendComment(card, id, p) {
  const inp = $('.sp-ci', card), text = (inp?.value || '').trim();
  if (!text) { inp?.focus(); return; }
  store.put('posts', id, { comments: [...(p.comments || []), { id: uid(), text, t: Date.now() }] });
  redraw(id);
  $(`.sp[data-id="${id}"] .sp-ci`, root)?.focus();
}

function bind() {
  ctx.bindBar();
  $('#spImport')?.addEventListener('click', () => { view = 'import'; drawImport(); scrollTo(0, 0); });
  $('#spNew')?.addEventListener('click', () => { view = 'compose'; drawCompose(); scrollTo(0, 0); });
  $('#spMove')?.addEventListener('click', () => { view = 'move'; drawMove(); scrollTo(0, 0); });
  $('#spSample')?.addEventListener('click', () => { const n = importPosts(parseSocial(sampleFor(getLang())).posts); toast(`Đã thêm ${n} bài mẫu`); drawFeed(); });
  $$('.sp-fl [data-f]', root).forEach(c => { c.onclick = () => { fld = c.dataset.f; open.topics = false; drawFeed(); }; });
  for (const [k, btn, box] of [['topics', '#spTopics', '.sp-fl'], ['more', '#spMore', '.sp-more']]) { // mở / đóng nhóm nút tại chỗ, không xáo lại bài
    $(btn, root)?.addEventListener('click', e => {
      const b = e.currentTarget, el = $(box, root);
      open[k] = !open[k]; el.hidden = !open[k]; b.classList.toggle('on', open[k]);
      $('.ar', b).textContent = open[k] ? '▲' : '▼';
    });
  }
  $('#spFull', root)?.addEventListener('click', () => setFull(true));
  $('#spfClose', root)?.addEventListener('click', () => setFull(false));
  $('#spfLookup', root)?.addEventListener('click', () => document.querySelector('#nwTools [data-lookup]')?.click()); // dùng chung nút Tra từ của Thế giới
  $('#spUp', root)?.addEventListener('click', () => step(-1));
  $('#spDown', root)?.addEventListener('click', () => step(1));
  const feed = $('#spFeed', root);
  if (!feed) return;
  feed.addEventListener('click', act);
  feed.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('sp-ci')) { e.preventDefault(); const card = e.target.closest('.sp'); sendComment(card, card.dataset.id, store.get('posts', card.dataset.id)); } });
  let raf = 0;
  feed.addEventListener('scroll', () => { maybeMore(feed); cancelAnimationFrame(raf); raf = requestAnimationFrame(pos); }, { passive: true });
}

// ---------- đăng một bài ----------
function drawCompose() {
  const lang = getLang(), kw = kind === 'keyword', fields = [...new Set(postsOf(lang).map(p => p.field || '').filter(Boolean))];
  root.innerHTML = `<div class="row"><button class="btn" id="cpBack">← Quay lại</button><b>${kw ? '＋ Thêm một thuật ngữ' : '＋ Đăng một bài'}</b><span class="nw-tag">${KINDS[kind].icon} ${KINDS[kind].name}</span></div>
    <div class="qcard">
      <div class="row"><label class="dim grow">Lĩnh vực<input id="cpField" type="text" list="cpFields" placeholder="${kw ? 'Kinh doanh, Logistics, Công nghệ…' : 'Đời sống, Công nghệ, Du lịch…'}"></label><datalist id="cpFields">${fields.map(f => `<option value="${esc(f)}">`).join('')}</datalist>
        <label class="dim grow">${kw ? 'Tác giả của thuật ngữ' : 'Tên người đăng'}<input id="cpName" type="text" placeholder="${kw ? '(không bắt buộc, bỏ trống nếu không có)' : '(không bắt buộc)'}"></label><label class="dim">Biểu tượng<input id="cpEmoji" type="text" maxlength="4" value="${kw ? '🔑' : '🙂'}" style="width:64px"></label></div>
      <label class="dim">${kw ? 'Thuật ngữ' : 'Tiêu đề'}<input id="cpTitle" type="text" lang="${langInfo(lang).bcp}" placeholder="${kw ? 'Tên thuật ngữ (bắt buộc)' : '(không bắt buộc, nên có với bài dài)'}"></label>
      <label class="dim">${kw ? 'Giải thích' : 'Nội dung'}<textarea id="cpBody" rows="${kind === 'focus' ? 14 : 7}" lang="${langInfo(lang).bcp}" placeholder="${kw ? 'Giải thích thuật ngữ bằng ' : 'Viết bài đăng bằng '}${esc(langInfo(lang).name)}…"></textarea></label>
      <label class="dim">Hashtag<input id="cpTags" type="text" placeholder="#a #b (không bắt buộc)"></label>
      <div class="row"><button class="btn primary" id="cpGo">📤 Đăng</button></div>
    </div>`;
  $('#cpBack').onclick = () => { view = 'feed'; drawFeed(); };
  $('#cpGo').onclick = () => {
    const body = $('#cpBody').value.trim();
    if (kind === 'keyword' && !$('#cpTitle').value.trim()) { toast('Hãy nhập tên thuật ngữ'); return; }
    if (!body) { toast(kind === 'keyword' ? 'Hãy viết phần giải thích' : 'Hãy viết nội dung bài đăng'); return; }
    const tags = $('#cpTags').value.split(/[\s,，]+/).filter(Boolean).map(t => (t.startsWith('#') ? t : '#' + t));
    const n = importPosts([{ field: $('#cpField').value.trim(), name: $('#cpName').value.trim(), emoji: $('#cpEmoji').value.trim(), title: $('#cpTitle').value.trim(), tags, body }]);
    toast(n ? 'Đã đăng bài ✓' : 'Bài này đã có rồi');
    view = 'feed'; fld = ''; drawFeed();
  };
}

// ---------- chuyển nhiều bài sang mục ngôn ngữ khác ----------
function drawMove() {
  const lang = getLang(), all = postsOf(lang), targets = LANGS.filter(l => l.id !== lang);
  const row = p => `<label class="mvrow"><input type="checkbox" data-id="${p.id}"><span class="gt">${p.field ? `<b>${esc(p.field)}</b> · ` : ''}${esc(String(p.body).replace(/\s+/g, ' ').slice(0, 90))}${p.body.length > 90 ? '…' : ''}</span></label>`;
  root.innerHTML = `<div class="row"><button class="btn" id="mvBack">← Quay lại</button><b>🔀 Chuyển ngôn ngữ</b></div>
    <div class="qcard">
      <div class="dim">Đang ở mục ${esc(langInfo().name)} (${all.length} bài). Tick các bài muốn chuyển, chọn mục đích rồi bấm Chuyển. Bài giữ nguyên nội dung, lượt lưu ⭐ và bình luận; chuyển nhầm thì chuyển lại được.</div>
      <div class="row"><button class="btn" id="mvViet" title="Tick các bài có dấu tiếng Việt và không có chữ Hán / Hàn / Nhật">✨ Chọn bài tiếng Việt</button><button class="btn" id="mvAll">Chọn hết</button><button class="btn" id="mvNone">Bỏ chọn</button></div>
      <div class="mvlist">${all.length ? all.map(row).join('') : '<div class="empty">Mục này chưa có bài nào.</div>'}</div>
      <div class="row"><label class="dim">Chuyển sang <select id="mvTo">${targets.map(l => `<option value="${l.id}" ${l.id === 'vi' ? 'selected' : ''}>${l.short} · ${esc(l.name)}</option>`).join('')}</select></label>
        <button class="btn primary" id="mvGo">🔀 Chuyển</button><span class="dim" id="mvCount"></span></div>
    </div>`;
  const boxes = () => $$('.mvrow input', root), picked = () => boxes().filter(b => b.checked);
  const count = () => { const n = picked().length; $('#mvCount', root).textContent = n ? `Đã chọn ${n} bài` : 'Chưa chọn bài nào'; };
  $('.mvlist', root).addEventListener('change', count);
  $('#mvBack').onclick = () => { view = 'feed'; drawFeed(); };
  $('#mvAll').onclick = () => { boxes().forEach(b => { b.checked = true; }); count(); };
  $('#mvNone').onclick = () => { boxes().forEach(b => { b.checked = false; }); count(); };
  $('#mvViet').onclick = () => {
    let n = 0;
    boxes().forEach(b => { const p = store.get('posts', b.dataset.id); b.checked = !!p && looksViet(p.body); if (b.checked) n++; });
    count(); toast(n ? `Đã tick ${n} bài tiếng Việt` : 'Không thấy bài tiếng Việt nào trong mục này');
  };
  $('#mvGo').onclick = () => {
    const ids = picked().map(b => b.dataset.id), to = $('#mvTo').value;
    if (!ids.length) { toast('Hãy tick ít nhất một bài'); return; }
    ids.forEach(id => store.put('posts', id, { lang: to }));
    toast(`Đã chuyển ${ids.length} bài sang mục ${langInfo(to).short} ✓`, 3000);
    view = 'feed'; fld = ''; drawFeed();
  };
  count();
}

// ---------- nhập nhiều bài ----------
function promptBox(host, onPaste) {
  const lang = getLang();
  host.innerHTML = `<label class="dim">Văn bản gốc để AI viết lại thành bài đăng (không bắt buộc)<textarea id="sgRaw" rows="4" spellcheck="false" placeholder="Dán một đoạn văn: AI sẽ viết lại thành các bài đăng ngắn. Để trống thì AI tự viết bài mới."></textarea></label>
    <div class="row"><label class="dim grow">Lĩnh vực<input id="sgF" type="text" placeholder="đời sống, công nghệ, du lịch (để trống: AI tự chọn)"></label><label class="dim">Số bài mỗi lĩnh vực <input id="sgN" type="number" min="1" max="10" value="3" style="width:72px"></label><label class="dim">Trình độ <input id="sgL" type="text" placeholder="HSK2, N4, A2…" style="width:120px"></label></div>
    <div class="row"><button class="btn primary" id="sgCopy">📤 Chép prompt</button><button class="btn" id="sgPaste">📥 Dán kết quả của AI</button></div>
    <textarea id="sgOut" class="mono" rows="9" readonly spellcheck="false"></textarea>
    <div class="dim">Cách dùng: bấm “Chép prompt” → dán vào ChatGPT hoặc Claude → chép toàn bộ kết quả AI trả về → quay lại bấm “Dán kết quả của AI”.</div>`;
  const out = $('#sgOut', host);
  const refresh = () => { out.value = socialPrompt({ kind, lang, fields: $('#sgF', host).value.trim(), posts: Math.max(1, Math.min(10, +$('#sgN', host).value || 3)), level: $('#sgL', host).value.trim(), source: $('#sgRaw', host).value.trim() }); };
  host.addEventListener('input', refresh); refresh();
  $('#sgCopy', host).onclick = async () => {
    refresh();
    try { await navigator.clipboard.writeText(out.value); toast('Đã chép prompt ✓'); }
    catch { out.select(); document.execCommand?.('copy'); toast('Đã chọn sẵn prompt: nhấn Ctrl+C để chép'); }
  };
  $('#sgPaste', host).onclick = async () => {
    let t = '';
    try { t = (await navigator.clipboard.readText()).trim(); } catch { /* bị chặn */ }
    if (!t) { toast('Chưa đọc được bộ nhớ tạm: hãy dán (Ctrl+V) kết quả vào ô nội dung'); return; }
    onPaste(t.replace(/^```\w*\n?|\n?```$/g, '').trim());
  };
}

function drawImport() {
  const lang = getLang();
  const K = KINDS[kind];
  root.innerHTML = `<div class="row"><button class="btn" id="imBack">← Quay lại</button><b>📥 Nhập nhiều bài</b><span class="nw-tag">${K.icon} ${K.name}</span></div>
    <div class="qcard">
      <details class="help"><summary>📖 Cú pháp bài viết</summary>
        <pre class="mono nw-syn">${esc(kind === 'focus' ? FOCUS_SYNTAX : kind === 'keyword' ? KEYWORD_SYNTAX : SOCIAL_SYNTAX)}</pre>
        ${kind === 'keyword' ? '<p>Dòng bắt đầu bằng “# ” là tên một lĩnh vực mới. Mỗi thuật ngữ cần dòng “@thuật ngữ:” (tên thuật ngữ), rồi đến phần giải thích. Dòng “@tác giả:” là tên người đặt ra / phát biểu thuật ngữ: CÓ HOẶC KHÔNG đều được, không có thì bỏ dòng đó. “@biểu tượng:” và “@tag:” cũng không bắt buộc. Các thuật ngữ cách nhau bằng một dòng chỉ có “---”. Các dòng “@…” phải nằm ngay đầu mỗi thuật ngữ.</p>' : '<p>Dòng bắt đầu bằng “# ” là tên một lĩnh vực mới. Các bài trong cùng lĩnh vực cách nhau bằng một dòng chỉ có “---”. Các dòng “@tiêu đề:”, “@tên:”, “@biểu tượng:”, “@tag:” không bắt buộc và nằm ngay đầu bài. Không có câu hỏi.</p>'}</details>
      <details class="help"><summary>🤖 Nhờ AI viết bài (prompt)</summary><div id="sgHost"></div></details>
      <label class="dim">Nội dung nhập<textarea id="imText" class="mono" rows="14" spellcheck="false" placeholder="Dán kết quả của AI (hoặc tự viết theo cú pháp) vào đây…"></textarea></label>
      <div id="imCheck" class="dim"></div>
      <div class="row"><button class="btn primary" id="imGo">📥 Nhập vào <b>${K.name}</b></button><button class="btn" id="imFile">📥 Mở file .txt</button><button class="btn" id="imEx">Chèn ví dụ</button></div>
    </div>`;
  const ta = $('#imText');
  const check = () => {
    const p = parseSocial(ta.value), fields = new Set(p.posts.map(x => x.field));
    $('#imCheck').innerHTML = (p.posts.length ? `<span class="ok">✓ ${p.posts.length} bài, ${fields.size} lĩnh vực</span>` : 'Chưa có bài nào.') +
      (p.errors.length ? `<div class="bad">${p.errors.length} lỗi:</div>` + p.errors.slice(0, 8).map(e => `<div class="bad">${esc(e.msg)}</div>`).join('') : '');
  };
  ta.addEventListener('input', check); check();
  promptBox($('#sgHost'), text => { ta.value = ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n\n' + text : text; check(); toast('Đã dán vào ô nội dung ✓'); });
  $('#imBack').onclick = () => { view = 'feed'; drawFeed(); };
  $('#imEx').onclick = async () => { if (!ta.value.trim() || await ask('Thay nội dung đang có bằng ví dụ?')) { ta.value = sampleFor(lang); check(); } };
  $('#imFile').onclick = () => pickFile('.txt,text/plain').then(async ([f]) => { if (f) { ta.value = await f.text(); check(); } });
  $('#imGo').onclick = () => {
    const p = parseSocial(ta.value);
    if (!p.posts.length) { toast('Chưa có bài hợp lệ nào để nhập'); return; }
    const n = importPosts(p.posts), skip = p.posts.length - n;
    toast(`Đã nhập ${n} bài vào ${K.name}${skip ? ` (bỏ qua ${skip} bài trùng)` : ''}${p.errors.length ? ` · ${p.errors.length} lỗi bị bỏ qua` : ''}`, 4000);
    view = 'feed'; fld = ''; drawFeed();
  };
}

// ---------- vào / ra ----------
// c: { bar(): html thanh chuyển Article / Social, bindBar(): gắn sự kiện cho thanh đó }
export function render(rt, c) {
  root = rt; ctx = c;
  if (view === 'import') return drawImport();
  if (view === 'compose') return drawCompose();
  if (view === 'move') return drawMove();
  drawFeed();
}
export function reset() { setFull(false); view = 'feed'; fld = ''; openC.clear(); openX.clear(); }
// Chọn Flash (bài ngắn) hay Focus (bài dài) trước khi vẽ; đổi loại thì bắt đầu lại từ trang lướt
export function setKind(k) {
  if (!KINDS[k] || k === kind) return;
  setFull(false); kind = k; view = 'feed'; fld = ''; bag = []; openC.clear(); openX.clear();
}
// Rời Social (sang mục Article, trang khác): thoát chế độ toàn màn hình
export const leave = () => setFull(false);

export function init() {
  // phím ↑ ↓ để lướt khi đang xem Social (không chặn khi đang gõ chữ); Esc thoát chế độ toàn màn hình
  document.addEventListener('keydown', e => {
    if (document.body.dataset.view !== 'world' || !$('#spFeed') || e.target.closest('input,textarea,select,dialog')) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    else if (e.key === 'Escape' && full && !document.querySelector('dialog[open]') && document.querySelector('#lkPop')?.hidden !== false) setFull(false);
  });
  bus.on('show', v => { if (v !== 'world') setFull(false); });
  // bài bị xóa từ máy khác: gỡ khỏi trang; bài mới thêm từ máy khác sẽ có mặt trong túi bài ở lần xáo kế tiếp
  bus.on('store', c => {
    if ((c !== 'posts' && c !== '*') || document.body.dataset.view !== 'world' || !$('#spFeed')) return;
    const ids = new Set(eligible().map(p => p.id));
    bag = bag.filter(id => ids.has(id));
    removeShown();
  });
}
