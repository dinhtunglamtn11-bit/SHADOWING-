// Bài tập của tôi: nhập nhiều câu cùng lúc bằng một đoạn văn bản theo cú pháp riêng, rồi làm bài.
// Bộ bài tập có thể gắn với một video / tài liệu / ghi chú trong thư viện; danh sách chia mục theo đó.
// Cú pháp từng dạng câu nằm ở exparse.js, phần làm bài ở exrun.js, prompt nhờ AI tạo bài ở exprompts.js.
import { $, $$, esc, toast, uid, pickFile, getLang, langInfo, LANGS, bus, isStudying, tickNew } from './util.js';
import * as fcl from './foldercolor.js';
import * as cm from './cmeta.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as tracker from './tracker.js';
import * as tree from './tree.js';
import { migrateExFolders } from './xfmigrate.js';
import { byOrder } from './order.js';
import { rngOf, shuffle } from './quiz.js';
import { zhText } from './prefs.js';
import { trLines } from './i18n.js';
import { parseSet, build, countKinds, buildTest, roundSizes, shuffleQs } from './exparse.js';
import { runSheet, timeHtml, wireTime, readTime } from './exsheet.js';
import { pix } from './pixicons.js';
import { plain } from './richtext.js';
import { runQuiz } from './exrun.js';
import { KIND_ORDER, setPrompt, promptPanel } from './exprompts.js';
import * as vp from './vpool.js';
import * as VS from './vsub.js';
import * as wp from './wplace.js';
import * as decks from './decks.js';
import { ask } from './ask.js';

export { parseSet, build };

export const EXAMPLES = {
  zh: `# Bài 1: Chào hỏi
T: 你好 | nǐ hǎo | Xin chào
T: 谢谢 | xièxie | Cảm ơn
T: 再见 | zàijiàn | Tạm biệt
T: 对不起 | duìbuqǐ | Xin lỗi
TN: “Cảm ơn” nói thế nào? | *谢谢 | 你好 | 再见 | 对不起
DS: 再见 nghĩa là “Xin chào” | sai ~ 再见 (zàijiàn) là tạm biệt
Đ: 我[每天]去学校 | Tôi đi học mỗi ngày
G: Xin chào | 你好 / nǐ hǎo
S: 我 / 喜欢 / 学 / 中文 | Tôi thích học tiếng Trung
K: 我每天[早上]喝[咖啡]，不喝茶。 | 晚上 / 牛奶 | Tôi uống cà phê mỗi sáng
N: 谢谢 | *Cảm ơn | Xin chào | Tạm biệt | Xin lỗi
NG: 你好吗？ | 你好吗
VN: 谢谢 | xièxie | Cảm ơn
VN: 我喜欢学中文。 | wǒ xǐhuan xué zhōngwén | Tôi thích học tiếng Trung`,
  en: `# Unit 1: Daily life
T: breakfast | bữa sáng
T: library | thư viện
T: weather | thời tiết
T: neighbour | hàng xóm
TN: What do you eat in the morning? | *breakfast | library | weather | neighbour
DS: A library is a place to buy food | sai ~ Library là thư viện
Đ: She [goes/went] to the [library] every day | Cô ấy đến thư viện mỗi ngày
G: bữa sáng | breakfast
S: I / like / to / read / books | Tôi thích đọc sách
K: Every [morning] I drink [coffee] before [work]. | evening / tea / school | Mỗi sáng tôi uống cà phê trước giờ làm
N: breakfast | *Bữa sáng | Thư viện | Thời tiết | Hàng xóm
NG: How are you today?`,
  ko: `# Bài 1: Chào hỏi
T: 안녕하세요 | annyeonghaseyo | Xin chào
T: 감사합니다 | gamsahamnida | Cảm ơn
T: 죄송합니다 | joesonghamnida | Xin lỗi
T: 안녕히 가세요 | annyeonghi gaseyo | Tạm biệt
TN: “Cảm ơn” nói thế nào? | *감사합니다 | 안녕하세요 | 죄송합니다 | 안녕히 가세요
DS: 안녕하세요 nghĩa là “Tạm biệt” | sai
Đ: 저는 [학생]입니다 | Tôi là học sinh
G: Xin lỗi | 죄송합니다
S: 저는 / 학생 / 입니다 | Tôi là học sinh
K: 저는 [매일] [학교]에 갑니다. | 집 / 가끔 | Tôi đi học mỗi ngày
N: 감사합니다 | *Cảm ơn | Xin chào | Xin lỗi | Tạm biệt
NG: 안녕하세요`,
  ja: `# Bài 1: Chào hỏi
T: こんにちは | konnichiwa | Xin chào
T: ありがとう | arigatou | Cảm ơn
T: すみません | sumimasen | Xin lỗi
T: さようなら | sayounara | Tạm biệt
TN: “Cảm ơn” nói thế nào? | *ありがとう | こんにちは | すみません | さようなら
DS: こんにちは nghĩa là “Tạm biệt” | sai
Đ: 私は[学生]です | Tôi là học sinh
G: Xin lỗi | すみません
S: 私は / 学生 / です | Tôi là học sinh
K: 私は[毎日]、[学校]に行きます。 | 家 / 時々 | Tôi đi học mỗi ngày
N: ありがとう | *Cảm ơn | Xin chào | Xin lỗi | Tạm biệt
NG: こんにちは
VN: 学生 | がくせい | học sinh`,
};

// ---------- trạng thái ----------
let box = null, mode = 'list', editId = null, draft = null, promptCtx = null, runner = null, runLang = null, backTo = null;
// quay lại nơi đã mở màn này (ví dụ thư mục bài học) hoặc về danh sách
const goBack = () => { runner = null; mode = 'list'; if (backTo) { const f = backTo; backTo = null; f(); } else drawList(); };
const runOpts = { listen: true, count: 0, order: 'mix', skip: new Set() }; // order: mix = lẫn lộn, kind = theo từng dạng, file = đúng thứ tự trong bộ
let pickArgs = null; // bộ đang chọn dạng câu để làm
const pk = { kinds: ['TN', 'DS', 'S', 'K', 'N', 'G'], count: 5 };

const SHORT = { mc: 'Trắc nghiệm', multi: 'Chọn nhiều', tf: 'Đúng/Sai', type: 'Tự luận', fill: 'Điền từ', order: 'Sắp xếp câu', listen: 'Nghe-chọn', listentype: 'Nghe-gõ', cloze: 'Kéo thả', vocab: 'Từ vựng', seq: 'Sắp xếp đoạn', read: 'Đọc hiểu', dlisten: 'Nghe hội thoại', chain: 'Hội thoại', match: 'Ghép cặp', stroke: 'Viết chữ', pinyin: 'Gõ phiên âm' };
const kindOfQ = q => q.tag || (q.listen ? 'listen' : q.kind);

const setsOf = lang => store.list('sets').filter(s => (s.lang || 'zh') === lang).sort(byOrder);
const itemsOfLang = lang => store.list('items').filter(i => (i.lang || 'zh') === lang);
const iconOf = i => (i.type === 'video' ? '🎬' : i.type === 'note' ? '📝' : i.type === 'pdf' ? '📄' : '📃');
const countOf = (p, listen = runOpts.listen) => p.qs.length + (p.vocab.length >= 2 ? p.vocab.length * (listen ? 3 : 2) : 0) + roundSizes((p.pairs || []).length).length;

export function render(el) {
  box = el;
  if (mode === 'run' && runner) {
    if (runLang && runLang !== getLang()) { runner.stop(); runner = null; mode = 'list'; }
    else { runner.attach(el); return; }
  }
  if (mode === 'sheet') { if (el.querySelector('.sheet')) return; mode = 'list'; }
  if (mode === 'pick' && pickArgs) { if (pickArgs.lang !== getLang()) mode = 'list'; else { if (!el.querySelector('.xpick')) start(pickArgs.ids, pickArgs.title, pickArgs.vf); return; } }
  if (mode === 'edit') return drawEditor();
  if (mode === 'prompt') return drawPromptView();
  mode = 'list'; drawList();
}

// Từ thư viện: mở bài tập của một video / tài liệu (chưa có thì mở màn soạn, đã gắn sẵn mục đó)
document.addEventListener('exercises-for', e => {
  const id = e.detail;
  runner?.stop(); runner = null; mode = 'list';
  document.dispatchEvent(new CustomEvent('review-tab', { detail: 'mine' }));
  if (!box) return;
  const hit = setsOf(getLang()).filter(s => s.itemId === id);
  if (hit.length) {
    const fm = new Map(tree.allFolders(getLang()).map(f => [f.id, f])), at = tree.setFolderOf(getLang());
    for (const s of hit) {
      if (!fm.has(s.folder)) openG.add('I:' + id);
      for (let x = at(s), g = 0; fm.has(x) && g < 30; x = fm.get(x).parent, g++) openG.add('N:' + x);
    }
    drawList(); box.querySelector('[data-g="' + id + '"]')?.scrollIntoView();
  }
  else { editId = null; draft = { itemId: id, title: store.get('items', id)?.title || '' }; mode = 'edit'; drawEditor(); }
});

// Từ thư mục bài học (lessons.js): soạn / làm bộ bài tập rồi quay lại thư mục
document.addEventListener('sets-open', e => {
  const d = e.detail || {};
  runner?.stop(); runner = null; backTo = d.back || null;
  document.dispatchEvent(new CustomEvent('review-tab', { detail: 'mine' }));
  if (!box) return;
  if (d.run) { start(d.run, d.title); return; }
  if (d.edit) { editId = d.edit; draft = null; }
  else { editId = null; draft = { folder: d.newIn || '' }; }
  mode = 'edit'; drawEditor();
});

// ---------- danh sách, chia mục theo thư mục bài học / video / tài liệu ----------
function setCard(s) {
  const p = parseOf(s), kc = countKinds(p);
  const chips = Object.keys(kc).map(k => `<span class="kb">${esc(SHORT[k])} ${kc[k]}</span>`).join('');
  return `<div class="card" style="cursor:default"><div class="thumb">${pix('a_exercise')}</div><div class="ci"><b>${esc(s.title || 'Bộ bài tập')}</b><span class="dim">${countOf(p)} câu hỏi${p.errors.length ? ` · <span class="bad">${p.errors.length} dòng lỗi</span>` : ''}</span><span class="kbs">${chips}</span></div>
    <button class="btn primary" data-run="${s.id}">▶ Làm</button><button class="btn" data-move="${s.id}" title="Cho vào thư mục">📁</button><button class="btn" data-edit="${s.id}">✎</button><button class="btn" data-del="${s.id}">🗑</button></div>`;
}

function newFolder(lang) {
  const name = (prompt('Tên thư mục mới (ví dụ: HSK1, Phim, TikTok):') || '').trim();
  if (!name) return '';
  const id = uid(); store.put('folders', id, { name, lang, parent: '', created: Date.now() }); openG.add('N:' + id); justMade.add(id);
  return id;
}
const justMade = new Set(); // thư mục vừa tạo ở đây: còn trống vẫn hiện để cho bài vào
// chọn nơi đặt cho một hoặc nhiều bộ bài tập
function moveSets(ids, lang) {
  if (!ids.length) return;
  let dlg = $('#xfDlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'xfDlg'; document.body.appendChild(dlg); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); }
  const where = tree.setFolderOf(lang), cur = new Set(ids.map(id => where(store.get('sets', id) || {}))); // tô sáng thư mục đang chứa (kể cả theo video)
  dlg.innerHTML = `<div class="xfbox"><b>Cho ${ids.length} bộ bài tập vào thư mục nào?</b>
    ${tree.flatTree(lang).map(f => `<button type="button" class="btn ${cur.size === 1 && cur.has(f.id) ? 'primary' : ''}" data-to="${f.id}">📁 <span class="gt">${esc(f.label)}</span></button>`).join('')}
    <button type="button" class="btn" data-to="+">＋ Thư mục mới…</button><button type="button" class="btn" data-to="">Không thư mục</button><button type="button" class="btn" data-to="x">Hủy</button></div>`;
  $$('[data-to]', dlg).forEach(b => b.onclick = () => {
    let to = b.dataset.to;
    if (to === 'x') { dlg.close(); return; }
    if (to === '+') { to = newFolder(lang); if (!to) return; }
    for (const id of ids) store.put('sets', id, { folder: to });
    if (to) openG.add('N:' + to);
    const at = tree.setFolderOf(lang), stuck = !to && ids.some(id => at(store.get('sets', id) || {}));
    dlg.close(); drawList(); toast(stuck ? 'Bộ gắn với video vẫn nằm cùng thư mục của video đó' : 'Đã chuyển ✓', stuck ? 3200 : 1600);
  });
  dlg.showModal();
}

// Nối thư mục bài tập với từ vựng: chọn mục lớn / nhóm trong Kho từ vựng và thư mục trong Sổ thẻ.
// Lưu ở folders.vlink = { w: ['c:<mục>' | 'g:<mục/nhóm>'], c: [mã thư mục thẻ | '_none'], n: số từ mỗi lần (0 = tất cả) }
function linkDialog(fid, lang) {
  let dlg = $('#xlDlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'xlDlg'; dlg.className = 'xldlg'; document.body.appendChild(dlg); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); }
  const f = store.get('folders', fid) || {}, lk = f.vlink || {}, onW = new Set(lk.w || []), onC = new Set(lk.c || []), n0 = lk.n ?? 20;
  const bw = wp.views(vp.bankWords(lang)), cw = vp.cardWords(lang), enc = encodeURIComponent; // từ ở nhiều chỗ: có mặt ở mọi mục / nhóm của nó
  const row = (kind, v, label, cnt, depth, on, tail = '') => `<label class="xlrow" style="padding-left:${6 + depth * 18}px"><input type="checkbox" data-k="${kind}" value="${esc(v)}" ${on ? 'checked' : ''}> <span class="${label.includes('<i>') ? '' : 'gt'}">${label}</span>${tail} <small class="dim">(${cnt})</small></label>`;
  const grpRows = (ws, depth) => [...new Map(ws.map(w => [vp.pairKey(w), w])).values()].sort((a, b) => (!a.group) - (!b.group) || (a.group || '').localeCompare(b.group || ''))
    .map(w => { const k = 'g:' + vp.pairKey(w); return row('w', k, '🔖 ' + (w.group ? esc(w.group) : '<i>Chưa phân nhóm</i>'), ws.filter(x => vp.pairKey(x) === vp.pairKey(w)).length, depth, onW.has(k)); }).join('');
  const cats = [...new Set(bw.map(w => w.cat || '').filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const bankHtml = cats.map(c => { const ws = bw.filter(w => w.cat === c); return row('w', 'c:' + enc(c), '🗃 ' + esc(c), wp.nIds(ws), 0, onW.has('c:' + enc(c)), ' <i class="dim">(cả mục)</i>') + grpRows(ws, 1); }).join('') + grpRows(bw.filter(w => !w.cat), 0);
  const deckHtml = [...decks.list(lang).map(d => ({ id: d.id, n: '📇 ' + esc(d.n), depth: d.depth, k: cw.filter(w => vp.inDeck(w, d.id)).length })), { id: '_none', n: '<i>Thẻ chưa xếp thư mục</i>', depth: 0, k: cw.filter(w => !w.deck).length }]
    .filter(d => d.k).map(d => row('c', d.id, d.n, d.k, d.depth, onC.has(d.id))).join('');
  dlg.innerHTML = `<div class="xfbox"><b>🔗 Nối với từ vựng: <span class="gt">${esc(f.name || '')}</span></b>
    <div class="dim">Khi bấm “Làm cả thư mục”, app tự thêm câu hỏi từ vựng (từ → nghĩa, nghĩa → từ, nghe → nghĩa) của các từ được nối, cùng với các bộ bài tập trong thư mục.</div>
    <b>🔠 Kho từ vựng</b><div class="xllist">${bankHtml || '<span class="dim">Kho chưa có từ nào có nghĩa.</span>'}</div>
    <b>🗂 Sổ thẻ</b><div class="xllist">${deckHtml || '<span class="dim">Sổ thẻ chưa có thẻ từ nào.</span>'}</div>
    <label class="dim">Số từ mỗi lần làm <select id="xlN">${[10, 20, 30, 50, 0].map(k => `<option value="${k}" ${k === n0 ? 'selected' : ''}>${k || 'Tất cả'}</option>`).join('')}</select></label>
    <div class="dim">Ít hơn tổng số từ thì app ưu tiên từ chưa làm, từ hay sai và từ lâu chưa gặp.</div>
    <div class="dim">Số từ đã chọn: <b id="xlCnt">0</b></div>
    <div class="row"><button type="button" class="btn primary" id="xlSave">💾 Lưu</button>${vp.linkSize(lk) ? '<button type="button" class="btn" id="xlOff">✕ Bỏ nối</button>' : ''}<button type="button" class="btn" id="xlCancel">Hủy</button></div></div>`;
  const read = () => ({ w: $$('input[data-k="w"]:checked', dlg).map(x => x.value), c: $$('input[data-k="c"]:checked', dlg).map(x => x.value), n: +$('#xlN', dlg).value });
  const count = () => { $('#xlCnt', dlg).textContent = vp.linkWords(lang, read()).length; };
  $$('input[type=checkbox]', dlg).forEach(x => x.onchange = count); count();
  const done = msg => { dlg.close(); drawList(); toast(msg); };
  $('#xlSave', dlg).onclick = () => { const v = read(); if (!vp.linkSize(v)) { toast('Hãy tích ít nhất một mục, nhóm hoặc thư mục thẻ'); return; } openG.add('N:' + fid); store.put('folders', fid, { vlink: v }); done(`Đã nối ${vp.linkWords(lang, v).length} từ ✓`); };
  $('#xlOff', dlg)?.addEventListener('click', () => { store.put('folders', fid, { vlink: null }); done('Đã bỏ nối từ vựng'); });
  $('#xlCancel', dlg).onclick = () => dlg.close();
  dlg.showModal();
}
// nút “Nối từ vựng” ở đầu trang: chọn thư mục (kể cả thư mục chưa có bộ bài tập) rồi mở bảng nối
function pickLinkFolder(lang) {
  let dlg = $('#xfDlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'xfDlg'; document.body.appendChild(dlg); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); }
  const fm = new Map(tree.allFolders(lang).map(f => [f.id, f]));
  dlg.innerHTML = `<div class="xfbox"><b>🔗 Nối thư mục nào với từ vựng?</b>
    ${tree.flatTree(lang).map(f => `<button type="button" class="btn ${vp.linkSize(fm.get(f.id)?.vlink) ? 'primary' : ''}" data-to="${f.id}">📁 <span class="gt">${esc(f.label)}</span>${vp.linkSize(fm.get(f.id)?.vlink) ? ' 🔗' : ''}</button>`).join('')}
    <button type="button" class="btn" data-to="+">＋ Thư mục mới…</button><button type="button" class="btn" data-to="x">Hủy</button></div>`;
  $$('[data-to]', dlg).forEach(b => b.onclick = () => {
    let to = b.dataset.to; if (to === 'x') { dlg.close(); return; }
    if (to === '+') { to = newFolder(lang); if (!to) return; }
    dlg.close(); linkDialog(to, lang);
  });
  dlg.showModal();
}

const openG = new Set(); // các mục đang mở: mặc định thu gọn hết, bấm mới mở
const parsed = new Map(); // nhớ kết quả đọc bộ bài tập: bộ hàng nghìn câu không phải đọc lại mỗi lần vẽ
const parseOf = s => { const c = parsed.get(s.id); if (c && c.text === s.text) return c.p; const p = parseSet(s.text || ''); parsed.set(s.id, { text: s.text, p }); return p; };

function drawList() {
  migrateExFolders();
  const lang = getLang(), list = setsOf(lang), items = new Map(itemsOfLang(lang).map(i => [i.id, i]));
  const at = tree.setFolderOf(lang), fmap = new Map(tree.allFolders(lang).map(f => [f.id, f]));
  const total = ss => ss.reduce((n, x) => n + countOf(parseOf(x)), 0);
  const bodies = new Map(), ids = new Map(); // nội dung chỉ dựng khi mục được mở
  const details = (key, head, info, extra, body) => {
    bodies.set(key, body);
    return `<details class="grp xgrp" data-key="${esc(key)}"${extra}${openG.has(key) ? ' open' : ''}><summary>${head} <small class="dim">${info}</small></summary><div class="xbody">${openG.has(key) ? body() : ''}</div></details>`;
  };
  const cardsOf = ss => (ss.length ? `<div class="cards">${ss.map(setCard).join('')}</div>` : '');
  // nhóm theo video / tài liệu, hoặc bài chưa gắn gì (bộ chưa nằm trong thư mục)
  const sub = (k, ss) => {
    const it = k.startsWith('I:') ? items.get(k.slice(2)) : null, key = it ? k : 'I:';
    ids.set(key, { ids: ss.map(s => s.id), itemId: it ? k.slice(2) : '', title: it?.title });
    const head = `<span class="gt">${it ? iconOf(it) + ' ' + esc(it.title || 'Không tên') : '🧩 Chung (chưa gắn với video / tài liệu)'}</span>`;
    return details(key, head, `${ss.length} bộ · ${total(ss)} câu hỏi`, ` data-g="${esc(k.slice(2))}"`,
      () => `<div class="row"><button class="btn primary" data-grun="${esc(key)}">▶ Làm cả nhóm</button><button class="btn" data-gmove="${esc(key)}">📁 Cho vào thư mục</button><button class="btn" data-gnew="${esc(key)}">＋ Bộ mới</button><button class="btn" data-gprompt="${esc(key)}">🤖 Prompt</button></div>
        ${cardsOf(ss)}`);
  };
  const byItem = ss => {
    const m = new Map();
    for (const s of ss) { const k = items.has(s.itemId) ? 'I:' + s.itemId : ''; (m.get(k) || m.set(k, []).get(k)).push(s); }
    return [...m].sort(([a], [b]) => (a === '') - (b === '') || byOrder(items.get(a.slice(2)), items.get(b.slice(2))));
  };
  // cây thư mục: chỉ hiện thư mục có bộ bài tập (ở chính nó hoặc thư mục con)
  const node = f => {
    const own = list.filter(s => at(s) === f.id);
    const direct = own.filter(s => s.folder === f.id), linked = byItem(own.filter(s => s.folder !== f.id)); // bộ theo video: gom riêng theo video
    const kids = tree.childrenOf(f.id, lang).map(node).filter(Boolean);
    const all = [...own, ...kids.flatMap(k => k.sets)];
    const lk = vp.linkSize(f.vlink) ? f.vlink : null, nw = vp.folderWords(lang, f.id).length, nc = !f.parent && nw ? vp.courseWords(lang, f.id).length : 0, vfs = [...(nw ? [f.id] : []), ...kids.flatMap(k => k.vfs)]; // thư mục có từ vựng: nối tay (🔗) hoặc là khóa học có Kho / thư mục thẻ thuộc về
    if (!all.length && !vfs.length && !justMade.has(f.id)) return null;
    const key = 'N:' + f.id;
    ids.set(key, { ids: all.map(s => s.id), own: own.map(s => s.id), folder: f.id, title: tree.pathLabel(f.id, lang), vf: vfs });
    const html = details(key, `${cm.icon('folders', f.id, lang)} <span class="gt">${esc(f.name)}</span>`, `${all.length} bộ · ${total(all)} câu hỏi${nw ? ` · ${lk ? '🔗' : '🎓'} ${nw} từ` : ''}`, '',
      () => `<div class="row">${all.length || vfs.length ? `<button class="btn primary" data-grun="${esc(key)}">▶ Làm cả thư mục</button>` : ''}${own.length ? `<button class="btn" data-gmove="${esc(key)}">📁 Chuyển thư mục</button>` : ''}<button class="btn" data-gnew="${esc(key)}">＋ Bộ mới</button><button class="btn ${lk ? 'on' : ''}" data-flink="${f.id}" title="Nối thư mục này với mục / nhóm trong Kho từ vựng và thư mục trong Sổ thẻ: “Làm cả thư mục” sẽ tự thêm câu hỏi từ vựng">🔗 Nối từ vựng</button><button class="btn" data-gprompt="${esc(key)}">🤖 Prompt</button><button class="btn" data-fren="${f.id}">✎ Đổi tên</button><button class="btn" data-fcolor="${f.id}" title="Màu, biểu tượng, ghim lên đầu">🎨 Màu, biểu tượng</button><button class="btn" data-fdel="${f.id}">🗑 Xóa thư mục</button></div>
        ${nc ? `<div class="dim xlink">🎓 Khóa học: tự thêm ${nc} từ của các mục lớn (Kho) và thư mục thẻ thuộc khóa học này khi “Làm cả thư mục”</div>` : ''}${lk ? `<div class="dim xlink">🔗 Nối với: <span class="gt">${esc(vp.linkLabel(lk).join(', '))}</span> · ${nw} từ, mỗi lần làm lấy ${lk.n ? lk.n + ' từ (ưu tiên từ cần ôn)' : 'tất cả'}</div>` : ''}
        ${kids.length || linked.length ? `<div class="xsubs">${kids.map(k => k.html).join('')}${linked.map(([k, g]) => sub(k, g)).join('')}</div>` : ''}${cardsOf(direct)}${all.length || nw ? '' : '<div class="dim">Thư mục đang trống. Bấm 📁 trên một bộ bài tập để cho vào đây, hoặc 🔗 để nối với từ vựng.</div>'}`);
    return { sets: all, html, vfs };
  };
  const crs = cm.filter(lang), roots = tree.childrenOf('', lang).filter(f => !crs || f.id === crs).map(node).filter(Boolean);
  // thứ tự: thư mục có bài → thư mục mới còn trống → “Chưa xếp thư mục” (bộ theo video, rồi bộ chưa gắn gì)
  const loose = list.filter(s => !at(s));
  const looseHtml = loose.length && !crs ? `<div class="nw-sec">📭 Chưa xếp thư mục</div>` + byItem(loose).map(([k, g]) => sub(k, g)).join('') : '';
  const html = roots.filter(r => r.sets.length).map(r => r.html).join('') + roots.filter(r => !r.sets.length).map(r => r.html).join('') + looseHtml;
  box.innerHTML = `<div class="row"><button class="btn primary" id="msNew">＋ Tạo bộ bài tập</button><button class="btn" id="msXf">📁 Thư mục mới</button><button class="btn" id="msLink" title="Nối một thư mục với Kho từ vựng / Sổ thẻ để “Làm cả thư mục” tự thêm câu hỏi từ vựng">🔗 Nối từ vựng</button><button class="btn" id="msPrompt" title="Tạo prompt để nhờ ChatGPT / Claude tách văn bản thành nhiều câu hỏi">🤖 Prompt nhờ AI</button>${list.length ? '<button class="btn" id="msQuick" title="Ra một bài kiểm tra ngẫu nhiên từ các bộ đang tick “Đang học”, hiện trên một trang">🧾 Kiểm tra nhanh</button>' + timeHtml('msQT', 0) : ''}<span class="grow"></span>
      <label class="dim"><input type="checkbox" id="msListen" ${runOpts.listen ? 'checked' : ''}> Có câu nghe</label></div>
    ${cm.bar(lang)}    <div class="dim" style="margin:4px 2px">Bấm vào tên để mở. Thư mục ở đây cũng là thư mục bên tab Bài học.</div>
    <div id="xfRoot">${html ? html : `<div class="empty">Chưa có bộ bài tập ${esc(langInfo().name)} nào.</div>`}</div>`;
  $('#msNew', box).onclick = () => { editId = null; draft = null; mode = 'edit'; drawEditor(); };
  $('#msXf', box).onclick = () => { if (newFolder(lang)) drawList(); };
  $('#msLink', box).onclick = () => pickLinkFolder(lang);
  $('#msPrompt', box).onclick = () => { promptCtx = { itemId: '' }; mode = 'prompt'; drawPromptView(); };
  $('#msListen', box).onchange = e => { runOpts.listen = e.target.checked; drawList(); };
  cm.wireBar(box, lang, drawList);

  const draftOf = key => { const g = ids.get(key); return g.folder ? { folder: g.folder } : g.itemId ? { itemId: g.itemId } : {}; };
  const wire = scope => {
    $$('details.xgrp', scope).forEach(d => d.ontoggle = () => {
      const key = d.dataset.key, body = $(':scope > .xbody', d);
      if (!d.open) { openG.delete(key); return; }
      openG.add(key);
      if (!body.childElementCount) { body.innerHTML = bodies.get(key)(); wire(body); }
    });
    $$('[data-run]', scope).forEach(b => b.onclick = () => start([b.dataset.run]));
    $$('[data-edit]', scope).forEach(b => b.onclick = () => { editId = b.dataset.edit; draft = null; mode = 'edit'; drawEditor(); });
    $$('[data-del]', scope).forEach(b => b.onclick = async () => { if (await ask('Xóa bộ bài tập này?')) { store.del('sets', b.dataset.del); drawList(); } });
    $$('[data-move]', scope).forEach(b => b.onclick = () => moveSets([b.dataset.move], lang));
    $$('[data-grun]', scope).forEach(b => b.onclick = () => { const g = ids.get(b.dataset.grun); start(g.ids, g.title, g.vf || []); });
    $$('[data-flink]', scope).forEach(b => b.onclick = () => linkDialog(b.dataset.flink, lang));
    $$('[data-gmove]', scope).forEach(b => b.onclick = () => moveSets(ids.get(b.dataset.gmove).own || ids.get(b.dataset.gmove).ids, lang));
    $$('[data-gnew]', scope).forEach(b => b.onclick = () => { editId = null; draft = draftOf(b.dataset.gnew); mode = 'edit'; drawEditor(); });
    $$('[data-gprompt]', scope).forEach(b => b.onclick = () => { promptCtx = { itemId: ids.get(b.dataset.gprompt).itemId || '' }; mode = 'prompt'; drawPromptView(); });
    $$('[data-fcolor]', scope).forEach(b => b.onclick = () => cm.edit('folders', b.dataset.fcolor, lang, drawList, { name: fmap.get(b.dataset.fcolor)?.name }));
    $$('[data-fren]', scope).forEach(b => b.onclick = () => { const name = (prompt('Tên mới:', fmap.get(b.dataset.fren)?.name || '') || '').trim(); if (name) { store.put('folders', b.dataset.fren, { name }); drawList(); } });
    $$('[data-fdel]', scope).forEach(b => b.onclick = async () => {
      if (!await ask('Xóa thư mục này? Thư mục dùng chung với tab Bài học: video, tài liệu và bài tập bên trong không bị xóa, chỉ chuyển về “Chưa xếp thư mục”.')) return;
      justMade.delete(b.dataset.fdel); tree.removeFolder(b.dataset.fdel, lang, false); drawList();
    });
  };
  wire($('#xfRoot', box));
  if ($('#msQT', box)) wireTime(box, 'msQT');
  $('#msQuick', box)?.addEventListener('click', () => quickTest(list, readTime(box, 'msQT')));
}

// ---------- prompt nhờ AI ----------
async function sourceOf(id) {
  const it = id && store.get('items', id);
  if (!it || it.deleted) return '';
  let t = '';
  try {
    if (it.type === 'note') t = plain((it.body || '').replace(/\[\[(?:audio|video):[^|\]]*\|?([^\]]*)\]\]/g, '$1'));
    else if (it.type === 'video' && it.cues) t = JSON.parse(it.cues).map(c => (c.lines || [])[0] || '').filter(Boolean).join('\n');
    else if (it.type === 'text' && it.assetId) { const a = await store.getAsset(it.assetId); if (a?.blob) t = await a.blob.text(); }
  } catch { /* không đọc được thì để trống */ }
  return t.trim().slice(0, 8000);
}

function drawPromptView() {
  const lang = getLang(), it = promptCtx.itemId ? store.get('items', promptCtx.itemId) : null;
  box.innerHTML = `<div class="row"><button class="btn" id="pvBack">← Quay lại</button><b>🤖 Prompt nhờ AI tạo bài tập</b>${it ? ` <span class="gt">${esc(it.title || '')}</span>` : ''}</div><div class="qcard"><div id="pvHost"></div></div>`;
  $('#pvBack', box).onclick = () => { mode = 'list'; drawList(); };
  promptPanel($('#pvHost', box), {
    state: pk, source: () => sourceOf(promptCtx.itemId), build: o => setPrompt({ lang, kinds: o.kinds, count: o.count, title: it?.title || '', source: o.source }),
    onPaste: text => { editId = null; draft = { itemId: promptCtx.itemId, text, title: it?.title || '' }; mode = 'edit'; drawEditor(); },
  });
}

// ---------- soạn ----------
const HELP = `<details class="help"><summary>📖 Cú pháp nhập nhiều câu cùng lúc</summary>
<p>Mỗi dòng là một câu hỏi: <code>LOẠI: phần 1 | phần 2 | …</code> (các phần cách nhau bằng dấu <code>|</code>).</p>
<table>
<tr><td><code>TN:</code> trắc nghiệm</td><td><code>TN: Cảm ơn nói thế nào? | *谢谢 | 你好 | 再见 | 对不起</code><br><small>Dấu <code>*</code> đứng trước đáp án đúng (đúng một đáp án, thường 4 đáp án).</small></td></tr>
<tr><td><code>DS:</code> đúng/sai</td><td><code>DS: 再见 nghĩa là “Xin chào” | sai</code></td></tr>
<tr><td><code>S:</code> sắp xếp câu</td><td><code>S: 我 / 喜欢 / 学 / 中文 | Tôi thích học tiếng Trung</code><br><small>Các từ cách nhau bằng /, viết đúng thứ tự (app tự xáo trộn); phần sau | là gợi ý. Có nhiều cách xếp đúng: ngăn cách bằng <code>;;</code>. Từ gây nhiễu: đặt <code>+</code> trước từ.</small></td></tr>
<tr><td><code>G:</code> tự luận ngắn</td><td><code>G: Xin chào | 你好 / nǐ hǎo</code><br><small>Các đáp án chấp nhận cách nhau bằng /.</small></td></tr>
<tr><td><code>Đ:</code> điền từ</td><td><code>Đ: She [goes/went] to the [library] | Cô ấy đến thư viện</code><br><small>Đáp án để trong [ ]. Nhiều đáp án chấp nhận cách nhau bằng /. Có thể nhiều chỗ trống. Phần sau | là gợi ý.</small></td></tr>
<tr><td><code>K:</code> đoạn văn khuyết (kéo thả)</td><td><code>K: 我每天[早上]喝[咖啡]。 | 晚上 / 牛奶 | gợi ý</code><br><small>Từ đúng để trong [ ]; phần sau | là các từ gây nhiễu (cách nhau bằng /). Người học kéo từ vào chỗ trống.</small></td></tr>
<tr><td><code>N:</code> nghe và chọn</td><td><code>N: 谢谢 | *Cảm ơn | Xin chào | Tạm biệt | Xin lỗi</code><br><small>Máy đọc phần đầu thành tiếng (người học không thấy chữ), chọn nghĩa đúng.</small></td></tr>
<tr><td><code>NG:</code> nghe và gõ</td><td><code>NG: 你好吗？ | 你好吗</code><br><small>Nghe rồi gõ. Bỏ phần sau | thì đáp án chính là câu được đọc (chép chính tả).</small></td></tr>
<tr><td><code>PA:</code> gõ phiên âm</td><td><code>PA: 眼睛 | yǎnjing | mắt</code><br><small>Chỉ tiếng Trung. Người học thấy chữ Hán và nghĩa rồi gõ pinyin kèm số thanh (yan3 jing); sai thanh là tính sai. Trong đề có thể viết pinyin kiểu dấu hay kiểu số, app luôn hiện kiểu dấu. Bỏ nghĩa được.</small></td></tr>
<tr><td><code>VN:</code> viết chữ theo nét</td><td><code>VN: 我喜欢学中文。 | wǒ xǐhuan xué zhōngwén | Tôi thích học tiếng Trung</code><br><small>Chỉ tiếng Trung và Nhật. Người học thấy nghĩa và phiên âm, viết từng chữ vào ô theo đúng thứ tự nét; viết xong bấm Nộp mới chấm. Một từ hoặc câu ngắn (tối đa 12 chữ), dấu câu không phải viết. Bỏ phiên âm được: <code>VN: 谢谢 | Cảm ơn</code>.</small></td></tr>
<tr><td><code>T:</code> từ vựng</td><td><code>T: 你好 | nǐ hǎo | Xin chào</code><br><small>(phiên âm có thể bỏ). App tự sinh 3 câu: từ→nghĩa, nghĩa→từ, nghe→nghĩa.</small></td></tr>
</table>
<p><b>Thêm giải thích:</b> đặt <code>~ lời giải thích</code> ở cuối dòng. <b>Tiêu đề:</b> dòng <code>#  Tên bộ</code>. <b>Ghi chú:</b> dòng bắt đầu bằng <code>//</code> bị bỏ qua. Muốn viết dấu | trong chữ thì gõ <code>\\|</code>, xuống dòng thì gõ <code>\\n</code>.</p>
<p>Khi làm bài, chữ tiếng đang học có <b>🔊</b> bên cạnh, bấm là máy đọc.</p></details>`;

function drawEditor() {
  const s = editId ? store.get('sets', editId) : null;
  const lang = s?.lang || draft?.lang || getLang(), start0 = s?.itemId ?? draft?.itemId ?? '';
  box.innerHTML = `${HELP}
    <label class="dim">Tên bộ bài tập<input id="msTitle" type="text" value="${esc(s?.title || draft?.title || '')}" placeholder="Ví dụ: Bài 1: Chào hỏi"></label>
    <label class="dim">Ngôn ngữ<select id="msLang">${LANGS.map(l => `<option value="${l.id}" ${l.id === lang ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
    <label class="dim">Thư mục bài học (ví dụ HSK1 › HSK bài 1)<select id="msFolder"></select></label>
    <label class="dim">Thuộc bài (video / tài liệu / ghi chú)<select id="msItem"></select></label>
    <details class="help" id="msAi"><summary>🤖 Nhờ AI tách văn bản thành nhiều câu (prompt)</summary><div id="msAiHost"></div></details>
    <label class="dim">Nội dung (mỗi dòng một câu)<textarea id="msText" class="mono" rows="14" spellcheck="false" placeholder="Dán hoặc gõ nhiều dòng ở đây. Bấm “Chèn ví dụ” để xem mẫu.">${esc(s?.text || draft?.text || '')}</textarea></label>
    <div id="msCheck" class="dim"></div>
    <div class="row"><button class="btn primary" id="msSave">💾 Lưu</button><button class="btn" id="msTry">▶ Lưu và làm thử</button><button class="btn" id="msEx">Chèn ví dụ</button><button class="btn" id="msFile">📥 Mở file .txt</button><span class="grow"></span><button class="btn" id="msCards">📒 Từ vựng → sổ thẻ</button><button class="btn" id="msBack">← Quay lại</button></div>`;
  const ta = $('#msText', box), sel = $('#msItem', box);
  const fillItems = (lg, cur) => {
    const items = itemsOfLang(lg).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    sel.innerHTML = `<option value="">🧩 Chung (không gắn)</option>` + items.map(i => `<option value="${i.id}" ${i.id === cur ? 'selected' : ''}>${iconOf(i)} ${esc(i.title || 'Không tên')}</option>`).join('');
  };
  fillItems(lang, start0);
  const fsel = $('#msFolder', box);
  fsel.innerHTML = tree.options(lang, s?.folder ?? draft?.folder ?? '', 'Không thuộc thư mục nào');
  const check = () => {
    const p = parseSet(ta.value), total = p.qs.length + p.vocab.length, kc = countKinds(p);
    $('#msCheck', box).innerHTML = (total ? `<span class="ok">✓ ${p.qs.length} câu + ${p.vocab.length} từ vựng hợp lệ</span> <span class="kbs">${Object.keys(kc).map(k => `<span class="kb">${esc(SHORT[k])} ${kc[k]}</span>`).join('')}</span>` : 'Chưa có dòng nào.') +
      (p.errors.length ? `<div class="bad">${p.errors.length} dòng có lỗi:</div>` + p.errors.slice(0, 8).map(e => `<div class="bad">dòng ${e.line}: ${esc(e.msg)}</div>`).join('') : '');
  };
  ta.addEventListener('input', check); check();
  $('#msLang', box).onchange = e => { fillItems(e.target.value, ''); fsel.innerHTML = tree.options(e.target.value, '', 'Không thuộc thư mục nào'); panel?.reload(); };

  let panel = null;
  $('#msAi', box).addEventListener('toggle', () => {
    if (!$('#msAi', box).open || panel) return;
    panel = promptPanel($('#msAiHost', box), {
      state: pk, source: () => sourceOf(sel.value),
      build: o => setPrompt({ lang: $('#msLang', box).value, kinds: o.kinds, count: o.count, title: $('#msTitle', box).value.trim(), source: o.source }),
      onPaste: text => { ta.value = ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n' + text : text; check(); toast('Đã dán vào ô nội dung ✓'); },
    });
  });
  sel.addEventListener('change', () => panel?.reload());
  $('#msTitle', box).addEventListener('change', () => panel?.reload());

  const save = () => {
    const lg = $('#msLang', box).value;
    if (lg === 'zh') { const c = zhText(ta.value, 'zh'); if (c !== ta.value) { ta.value = c; check(); toast('Đã chuyển chữ Trung sang giản thể'); } }
    const p = parseSet(ta.value);
    if (!p.qs.length && !p.vocab.length) { toast('Chưa có câu hỏi hợp lệ nào để lưu'); return null; }
    const id = editId || uid(); editId = id;
    store.put('sets', id, { lang: lg, title: zhText($('#msTitle', box).value.trim(), lg) || p.title || 'Bộ bài tập', text: ta.value, itemId: sel.value, folder: fsel.value, created: s?.created || Date.now(), deleted: false, ...(store.get('sets', id) ? {} : { study: tickNew() }) });
    toast('Đã lưu ✓');
    return id;
  };
  $('#msSave', box).onclick = save;
  $('#msTry', box).onclick = () => { const id = save(); if (id) start([id]); };
  $('#msEx', box).onclick = async () => { if (!ta.value.trim() || await ask('Thay nội dung đang có bằng ví dụ?')) { ta.value = trLines(EXAMPLES[$('#msLang', box).value] || EXAMPLES.zh); check(); } };
  $('#msFile', box).onclick = () => pickFile('.txt,text/plain').then(async ([f]) => { if (f) { ta.value = await f.text(); check(); if (!$('#msTitle', box).value) $('#msTitle', box).value = parseSet(ta.value).title || f.name.replace(/\.[^.]+$/, ''); } });
  $('#msCards', box).onclick = () => {
    const p = parseSet(ta.value), lg = $('#msLang', box).value; let n = 0;
    if (!p.vocab.length) { toast('Chưa có dòng từ vựng (T:) nào'); return; }
    const have = new Set(cards.allCards(lg).map(c => c.front));
    for (const v of p.vocab) if (!have.has(v.word)) { cards.addManual({ lang: lg, front: v.word, back: [v.pron, v.meaning] }); n++; }
    toast(n ? `Đã thêm ${n} từ vào sổ thẻ 📒` : 'Các từ này đã có trong sổ thẻ');
  };
  $('#msBack', box).onclick = goBack;
}

// Kiểm tra nhanh: trộn câu của mọi bộ bài tập (ngôn ngữ đang học), 20 câu, hiện trên một trang
function quickTest(list, time = 0) {
  const on = list.filter(isStudying);
  if (list.length && !on.length) { toast('Chưa tick bộ nào ở Ôn tập → Đang học'); return; }
  const lang = getLang(), qs = buildTest(on, { mode: 'random', count: 20, listen: runOpts.listen }, rngOf('qt' + Date.now()));
  if (!qs.length) { toast('Chưa có câu hỏi để ra bài kiểm tra'); return; }
  mode = 'sheet';
  const again = () => quickTest(setsOf(lang), time);
  box.innerHTML = '<div class="row"><button class="btn" id="qtQuit">← Thoát</button></div><div id="qtSheet"></div>';
  $('#qtQuit', box).onclick = goBack;
  runSheet($('#qtSheet', box), {
    qs, lang, title: '', src: 'Kiểm tra nhanh', submitLabel: 'Hoàn thành & nộp bài', timeLimit: time,
    intro: `<div class="dim">${qs.length} câu ngẫu nhiên</div>${time ? '<div class="dim">Có giới hạn thời gian: hết giờ bài tự nộp.</div>' : ''}<div class="dim">Làm hết rồi bấm nút nộp bài ở cuối trang để chấm điểm.</div>`,
    onDone: r => tracker.test(r.pct), onAgain: again, onExit: goBack, exitLabel: 'Danh sách',
  });
}

// ---------- làm bài ----------
// vf: các thư mục có nối từ vựng (Kho / Sổ thẻ). Mỗi thư mục bốc số từ đã đặt theo kiểu “ưu tiên từ cần ôn”,
// rồi sinh câu từ vựng như dòng T: (từ → nghĩa, nghĩa → từ, nghe → nghĩa). V: danh sách từ đã bốc (giữ nguyên giữa bước chọn và lúc làm).
function pickLinked(vf) {
  const lang = getLang(), m = new Map();
  for (const fid of vf || []) { const ws = vp.folderWords(lang, fid); if (!ws.length) continue; for (const w of vp.smartPick(ws, store.get('folders', fid)?.vlink?.n ?? 20)) if (!m.has(w.word)) m.set(w.word, w); }
  return [...m.values()];
}
function gather(ids, vf = [], V = null) {
  const sets = ids.map(id => { const d = store.get('sets', id); return d && { ...d, id }; }).filter(Boolean);
  const rnd = rngOf('set' + ids.join() + Date.now());
  const qs = sets.flatMap(s => build(parseSet(s.text || ''), { shuffle: false, listen: runOpts.listen, count: 0 }, rnd).map(q => ({ ...q, sid: s.id })));
  if (!V) V = vf.length ? pickLinked(vf) : [];
  if (V.length >= 2) { const by = new Map(V.map(w => [w.word, w])); for (const q of build({ qs: [], vocab: V.map(w => ({ word: w.word, pron: w.pron || '', meaning: w.meaning })), pairs: [], errors: [] }, { shuffle: false, listen: runOpts.listen, count: 0 }, rnd)) qs.push({ ...q, vw: by.get(q.card?.front) }); }
  else V = [];
  return { sets, qs, rnd, V };
}

// bước chọn trước khi làm: dạng câu nào, lẫn lộn hay theo dạng, bao nhiêu câu
function start(ids, title, vf = []) {
  const { sets, qs, V } = gather(ids, vf);
  if (!sets.length && !V.length) { if (vf.length) toast('Các mục đã nối chưa có đủ 2 từ có nghĩa'); return; }
  if (!qs.length) { toast('Bộ này chưa đủ câu hỏi hợp lệ'); return; }
  const n = new Map();
  for (const q of qs) n.set(kindOfQ(q), (n.get(kindOfQ(q)) || 0) + 1);
  const kinds = [...n.keys()], picked = new Set(kinds.filter(k => !runOpts.skip.has(k)));
  if (!picked.size) kinds.forEach(k => picked.add(k));
  runner?.stop(); runner = null;
  mode = 'pick'; pickArgs = { ids, title, vf, lang: sets[0]?.lang || getLang() };
  const radio = (name, v, cur, label) => `<label class="pk"><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''}> <span>${label}</span></label>`;
  box.innerHTML = `<div class="xpick"><div class="row"><button class="btn" id="xpBack">← Quay lại</button><b class="gt">${esc(title || sets[0]?.title || 'Bộ bài tập')}</b></div>
    ${V.length ? `<div class="qcard dim xplink">🔗 Thêm ${V.length} từ từ Kho từ vựng / Sổ thẻ đã nối hoặc thuộc khóa học (ưu tiên từ chưa làm, hay sai, lâu chưa gặp). Câu hỏi của các từ này nằm ở dạng “Trắc nghiệm” và “Nghe-chọn”.</div>` : ''}
    <div class="qcard"><div class="row"><b>Chọn dạng câu hỏi</b><span class="grow"></span><button class="btn" id="xpAll">Chọn tất cả</button><button class="btn" id="xpNone">Bỏ chọn</button></div>
      <div class="xpkinds">${kinds.map(k => `<button type="button" class="btn xpk" data-k="${k}"><span class="xpm"></span><span>${esc(SHORT[k] || k)}</span><small>${n.get(k)} câu</small></button>`).join('')}</div>
      <div class="xprow"><b>Thứ tự</b>${radio('xpOrd', 'mix', runOpts.order, 'Làm lẫn lộn các dạng')}${radio('xpOrd', 'kind', runOpts.order, 'Theo từng dạng')}${radio('xpOrd', 'file', runOpts.order, 'Đúng thứ tự trong bộ')}</div>
      <div class="xprow"><b>Số câu</b>${[0, 10, 20, 50].map(c => radio('xpNum', c, runOpts.count, c || 'Tất cả')).join('')}</div>
      <div class="row"><button class="btn primary big" id="xpGo"></button></div></div></div>`;
  const paint = () => {
    $$('.xpk', box).forEach(b => { const on = picked.has(b.dataset.k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('.xpm', b).textContent = on ? '✓' : ''; });
    const total = kinds.reduce((a, k) => a + (picked.has(k) ? n.get(k) : 0), 0), go = $('#xpGo', box);
    go.disabled = !total;
    go.textContent = !total ? 'Hãy chọn ít nhất một dạng' : `▶ Bắt đầu làm ${runOpts.count ? Math.min(runOpts.count, total) : total} câu`;
  };
  $$('.xpk', box).forEach(b => b.onclick = () => { const k = b.dataset.k; if (picked.has(k)) picked.delete(k); else picked.add(k); paint(); });
  $('#xpAll', box).onclick = () => { kinds.forEach(k => picked.add(k)); paint(); };
  $('#xpNone', box).onclick = () => { picked.clear(); paint(); };
  $$('[name=xpOrd]', box).forEach(r => r.onchange = () => { runOpts.order = r.value; });
  $$('[name=xpNum]', box).forEach(r => r.onchange = () => { runOpts.count = +r.value; paint(); });
  $('#xpBack', box).onclick = goBack;
  $('#xpGo', box).onclick = () => { runOpts.skip = new Set(kinds.filter(k => !picked.has(k))); run(ids, title, picked, vf, V); };
  paint();
  box.scrollIntoView({ block: 'start' });
}

function run(ids, title, picked, vf = [], V = null) {
  const g = gather(ids, vf, V), { sets, rnd } = g, order = [...picked];
  let qs = g.qs.filter(q => picked.has(kindOfQ(q)));
  if ((!sets.length && !g.V.length) || !qs.length) { toast('Không có câu thuộc dạng đã chọn'); goBack(); return; }
  bus.emit('duck'); // vào bài tập: nhạc nền nhường chỗ một chút (music.js)
  const lang = sets[0]?.lang || getLang();
  if (runOpts.order !== 'file') qs = shuffleQs(qs, rnd); // câu cùng đoạn văn / hội thoại vẫn đi liền nhau
  if (runOpts.count > 0) qs = qs.slice(0, runOpts.count);
  if (runOpts.order === 'kind') qs = qs.slice().sort((a, b) => order.indexOf(kindOfQ(a)) - order.indexOf(kindOfQ(b)));
  runner?.stop();
  mode = 'run'; runLang = lang;
  let lastRes = null; // kết quả lượt vừa làm: cho nút “Lưu các từ hay sai”
  const wrongWords = () => (lastRes ? lastRes.qs.map((q, i) => (q.vw && !lastRes.res[i]?.ok ? q.vw : null)).filter(Boolean) : []);
  runner = runQuiz(box, {
    qs, lang, title: title || sets[0]?.title,
    extra: [{ label: '⚠ Lưu các từ hay sai', when: () => wrongWords().length > 0, fn: () => VS.saveWrong({ lang, words: wrongWords() }) }],
    onExit: goBack,
    onAgain: () => run(ids, title, picked, vf), // làm lại: bốc từ mới
    // ghi lại mỗi bộ đã làm (số lần + điểm cao nhất) để thư mục bài học tính tiến độ
    onDone: r => {
      lastRes = r;
      const by = {};
      r.qs.forEach((q, i) => { if (!q.sid) return; (by[q.sid] ||= { ok: 0, n: 0 }); by[q.sid].n++; if (r.res[i]?.ok) by[q.sid].ok++; });
      for (const [sid, x] of Object.entries(by)) { const c = store.get('sets', sid) || {}; store.put('sets', sid, { tries: (c.tries || 0) + 1, best: Math.max(c.best ?? 0, Math.round(100 * x.ok / x.n)) }); }
      vp.record(r.qs.map((q, i) => q.vw && { w: q.vw, ok: !!r.res[i]?.ok }).filter(Boolean)); // từ nối từ Kho / Sổ thẻ: ghi đúng / sai và lần gặp
    },
  });
}
