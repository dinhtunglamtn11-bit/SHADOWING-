// Mục “Từ vựng” trong Ôn tập: kho từ vựng đầy đủ (nhập nhiều từ bằng cú pháp, sửa, nhóm, xuất ra) và bài tập từ vựng
// (trắc nghiệm 4 ý hoặc gõ từ, chọn khi làm bài). Dùng chung bộ “wwords” với Từ vựng của Thế giới nên từ tra khi đọc bài cũng nằm trong kho này.
// Cú pháp nhập (mỗi từ một dòng, các cột cách nhau bằng dấu | hoặc Tab):
//   từ | phiên âm | nghĩa | câu ví dụ | ghi chú   (chỉ cần “từ | nghĩa” cũng được; muốn kèm nghĩa câu ví dụ thì viết sau câu, cách bằng “ = ”)
//   @mục: Tên mục lớn                                    (mục lớn chứa nhiều nhóm; các nhóm phía dưới thuộc mục đó)
//   # Tên nhóm   hoặc   @nhóm: Tên nhóm                  (các từ phía dưới thuộc nhóm đó)
//   Dòng “T: từ | phiên âm | nghĩa” của bài tập cũ cũng nhập được.
import * as combo from './combo.js';
import * as qsave from './qsave.js';
import * as VS from './vsub.js';
import { $, $$, esc, toast, pickFile, getLang, langInfo, uid, keepScroll } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as tracker from './tracker.js';
import * as sfx from './sfx.js';
import { say } from './tts.js';
import { zhText } from './prefs.js';
import * as EP from './exprompts.js'; // nhập theo không gian tên để thiếu một mục (máy chủ còn bản cũ) không làm app chết khi khởi động
import * as vp from './vpool.js';
import * as decks from './decks.js';
import * as cm from './cmeta.js';
import * as wl from './wordlink.js';
import * as am from './altmean.js';
import { toDeckDialog } from './cardadd.js';
import * as wp from './wplace.js';
import * as charweb from './charweb.js';
import { ask, undoable } from './ask.js';
import { askable, checkPinyin, toMarks, PY_HINT } from './pyin.js';
const SYN = EP.VOCAB_BANK_SYNTAX || '@mục: Giao tiếp\n# Bài 1\n你好 | nǐ hǎo | xin chào | 你好，我叫小明。 = Xin chào, mình tên là Tiểu Minh.\n谢谢 | xièxie | cảm ơn';
const vocabBankPrompt = EP.vocabBankPrompt || (() => 'Chưa có prompt này: file exprompts.js trên máy chủ còn bản cũ, hãy tải lên đủ các gói cập nhật.');

const wordsOf = lang => store.list('wwords').filter(w => (w.lang || 'zh') === lang && !w.deleted);
let root = null, view = 'bank', run = null, editId = '', editAt = null, catEdit = null; // catEdit: đang tạo / sửa mục lớn { name, orig }
let carry = null; // “Lưu và thêm tiếp”: giữ mục lớn và nhóm vừa dùng cho từ kế tiếp
const F = { q: '', cat: '', group: '', sort: 'new', n: 60, pick: false, mark: '' }; /* mark: '' | 'fix' | 'rev' = chỉ từ đã đánh dấu “cần sửa” / “xem lại” */ // cat: mục lớn ('' = tất cả, '_none' = chưa có mục)
const picked = new Set(); // các chỗ đang tích khi bật “Chọn nhiều” (khóa wp.vkey: từ + mục + nhóm, vì một từ có thể ở nhiều chỗ)
let anchor = null; // “Chọn liên tiếp”: từ đầu đoạn đang chờ chạm từ cuối
const pairKey = w => encodeURIComponent(w.cat || '') + '/' + encodeURIComponent(w.group || ''); // một nhóm trong một mục lớn
const SETUP_KEY = 'vocab:setup';
const T = (() => { const d = { group: '', count: 20, form: 'mix', dir: 'mix', speak: false, hint: true, accept: true, pickM: 'smart' }; try { return { ...d, ...JSON.parse(localStorage.getItem(SETUP_KEY) || '{}') }; } catch { return d; } })();
const saveSetup = () => { try { localStorage.setItem(SETUP_KEY, JSON.stringify(T)); } catch { /* bỏ qua */ } };
const shuf = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// ---------- chuẩn hóa để so đáp án ----------
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const normPron = s => norm(s).replace(/\d/g, ''); // pinyin gõ không dấu hoặc kèm số thanh (ni3hao3) đều được
const altsOf = m => [...new Set([String(m || ''), ...String(m || '').split(/[;；,，/／]|\s{2,}/)].map(norm).filter(Boolean))];
// nối phần mới (cách nhau bằng ;) vào chuỗi cũ, bỏ phần đã có (so không dấu, không phân biệt hoa thường; “đi, chạy” coi là đã có “chạy, đi”)
const partsOf = (s, f) => new Set([String(s || ''), ...String(s || '').split(/[;；,，/／]/)].map(f).filter(Boolean));
// phiên âm khi GỘP (không phải khi chấm): phân biệt thanh điệu, để 好 hǎo / hào là hai cách đọc khác nhau.
// “hǎo” và “hao3” coi là một; viết không dấu (“hao”) thì coi như trùng với mọi thanh của cùng âm.
const TONE = { '̄': '1', '́': '2', '̌': '3', '̀': '4' };
function pronKey(s) {
  let l = '', t = '';
  for (const ch of String(s || '').normalize('NFD').toLowerCase()) {
    if (TONE[ch]) t += TONE[ch]; else if (ch === '̈') l += ':'; else if (/[1-4]/.test(ch)) t += ch; else if (/[\p{L}]/u.test(ch) && !/\p{M}/u.test(ch)) l += ch;
  }
  return { l: l.replace(/u:|ü/g, 'v'), t };
}
const samePron = (a, b) => a.l === b.l && (!a.t || !b.t || a.t === b.t);
const pronParts = s => [String(s || ''), ...String(s || '').split(/[;；,，/／]/)].map(x => x.trim()).filter(Boolean);
function addPron(oldV, newV) {
  const o = String(oldV || '').trim(), have = pronParts(o).map(pronKey), add = [];
  for (const p of String(newV || '').split(/[;；]/).map(x => x.trim()).filter(Boolean)) {
    const k = pronKey(p); if (!k.l || have.some(h => samePron(h, k))) continue;
    add.push(p); have.push(k);
  }
  return add.length ? (o ? o + '; ' : '') + add.join('; ') : o;
}
const pronEq = (a, b) => addPron(a, b) === String(a || '').trim() && addPron(b, a) === String(b || '').trim();
function addParts(oldV, newV, f = norm) {
  const o = String(oldV || '').trim(), have = partsOf(o, f), add = [];
  for (const p of String(newV || '').split(/[;；]/).map(x => x.trim()).filter(Boolean)) {
    const sub = String(p).split(/[,，/／]/).map(x => x.trim()).filter(x => f(x));
    if (have.has(f(p)) || (sub.length && sub.every(x => have.has(f(x))))) continue;
    // đã có một phần (“yêu” + “yêu, thích”): chỉ thêm phần còn thiếu → “yêu; thích”, không lặp “yêu; yêu, thích”
    const miss = sub.length > 1 ? sub.filter(x => !have.has(f(x))) : [p];
    add.push(miss.length < sub.length ? miss.join(', ') : p); for (const x of partsOf(p, f)) have.add(x);
  }
  return add.length ? (o ? o + '; ' : '') + add.join('; ') : o;
}
function lev(a, b) { // khoảng cách sửa chữ, dùng để châm chước lỗi gõ nhầm một chữ ở từ dài
  const m = a.length, n = b.length; if (!m || !n) return Math.max(m, n); let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
function judge(q, given) { // q: { w, dir } → { ok, near }
  const g = norm(given); if (!g) return { ok: false };
  if (q.dir === 'm2w') {
    const lang = q.w.lang || 'zh', z = s => norm(lang === 'zh' ? zhText(s, 'zh') : s);
    if (g === norm(q.w.word) || z(given) === z(q.w.word)) return { ok: true };
    if (T.accept && q.w.pron && normPron(given) && [q.w.pron, ...q.w.pron.split(/[;；]/)].some(p => normPron(p) === normPron(given))) return { ok: true, near: 'phiên âm' }; // chữ nhiều cách đọc (xíng; háng): cách nào cũng được
    return { ok: false };
  }
  const alts = altsOf(q.w.meaning); if (alts.includes(g)) return { ok: true };
  if (g.length >= 5 && alts.some(a => a.length >= 5 && lev(a, g) <= 1)) return { ok: true, near: 'gần đúng' };
  return { ok: false };
}

// ---------- cú pháp nhập / xuất ----------
const splitCols = line => { // tách theo | (không tách \|) hoặc Tab
  if (line.includes('\t') && !/(^|[^\\])\|/.test(line)) return line.split('\t').map(x => x.trim());
  const out = []; let cur = ''; for (let i = 0; i < line.length; i++) { const c = line[i]; if (c === '\\' && line[i + 1] === '|') { cur += '|'; i++; } else if (c === '|') { out.push(cur.trim()); cur = ''; } else cur += c; } out.push(cur.trim()); return out;
};
const CAT_RE = /^@\s*(?:m[uụ]c(?:\s*l[oớ]n)?|category)\s*[:：]\s*(.*)$/i; // @mục: / @muc: / @mục lớn: / @category:
const splitSent = s => { const m = String(s || '').match(/^(.*?)\s+[=＝]\s+(.+)$/); return m ? [m[1].trim(), m[2].trim()] : [String(s || '').trim(), '']; }; // “câu = nghĩa câu”
export function parseVocab(text, defGroup = '', defCat = '') {
  const words = [], errors = []; let group = defGroup.trim(), cat = defCat.trim();
  String(text || '').replace(/\r/g, '').split('\n').forEach((raw, i) => {
    let line = raw.trim(); if (!line || /^(\/\/|--)/.test(line)) return;
    const k = line.match(CAT_RE); if (k) { cat = k[1].trim(); group = defGroup.trim(); return; } // sang mục lớn mới: nhóm bắt đầu lại
    const h = line.match(/^#{1,3}\s+(.+)$/) || line.match(/^@\s*(?:nh[oó]m|group)\s*[:：]\s*(.*)$/i); if (h) { group = h[1].trim(); return; }
    line = line.replace(/^T\s*[:：]\s*/i, '');
    let c = splitCols(line);
    if (c.length === 1) { const m = line.match(/^(.+?)\s+[=＝]\s+(.+)$/); if (m) c = [m[1].trim(), m[2].trim()]; }
    if (!c[0]) return;
    if (c.length === 1) { errors.push({ line: i + 1, msg: `dòng ${i + 1}: “${c[0].slice(0, 24)}” chưa có nghĩa` }); words.push({ word: c[0], pron: '', meaning: '', sentence: '', sentMean: '', note: '', group, cat }); return; }
    const [sentence, sentMean] = splitSent(c[3]);
    const w = c.length === 2 ? { word: c[0], pron: '', meaning: c[1], sentence: '', sentMean: '', note: '' } : { word: c[0], pron: toMarks(c[1], c[0]), meaning: c[2], sentence, sentMean, note: c[4] || '' };
    words.push({ ...w, group, cat });
  });
  return { words, errors };
}
const e1 = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();
export function exportVocab(list) { // theo mục lớn → nhóm, giữ thứ tự xuất hiện
  const out = []; let lastCat = null, lastGrp = null;
  const sorted = list.slice().sort((a, b) => (!a.cat) - (!b.cat) || (a.cat || '').localeCompare(b.cat || '') || (a.group || '').localeCompare(b.group || ''));
  for (const w of sorted) {
    const c = w.cat || '', g = w.group || '';
    if (c !== lastCat) { if (out.length) out.push(''); if (c || lastCat) out.push(`@mục: ${c}`); lastCat = c; lastGrp = null; }
    if (g !== lastGrp) { if (g) { if (out.length && out[out.length - 1] !== '' && !out[out.length - 1].startsWith('@mục')) out.push(''); out.push(`# ${g}`); } lastGrp = g; }
    const sent = w.sentence ? w.sentence + (w.sentMean ? ' = ' + w.sentMean : '') : '';
    out.push([w.word, w.pron || '', w.meaning || '', sent, w.note || ''].map(e1).join(' | ').replace(/( \|\s*)+$/, ''));
  }
  return out.join('\n');
}
const SAMPLE = {
  zh: SYN,
  en: `# Daily life
hello | /həˈləʊ/ | xin chào | Hello, how are you?
thank you | | cảm ơn
goodbye | /ˌɡʊdˈbaɪ/ | tạm biệt

# Family
mother | /ˈmʌðər/ | mẹ
brother | /ˈbrʌðər/ | anh / em trai`,
  vi: `# Chào hỏi
xin chào | | hello
cảm ơn | | thank you`,
};
const sampleFor = lang => SAMPLE[lang] || SAMPLE.en;
// ---------- lưu / cập nhật từ ----------
// mode: 'fill' = chỉ bổ sung ô còn trống, 'over' = ghi đè bằng ô có dữ liệu, 'skip' = bỏ qua từ đã có
// đang lọc một khóa học: mục lớn mới (chưa thuộc khóa nào) tự thuộc khóa đó, để từ không bị ẩn ngay sau khi xếp vào
let noAdopt = false; // lúc nhập nhiều từ mà bạn chọn “Không gắn khóa nào”: không tự gắn mục mới vào khóa đang lọc
function adopt(lang, c) { c = String(c || '').trim(); const crs = !noAdopt && cm.filter(lang); if (c && crs && !cm.courseOf('vcat', c, lang)) cm.set('vcat', c, lang, { course: crs }); }
// ---------- đợt nhập: ghi lại mỗi lần “Nhập vào kho” để hoàn tác cả đợt nếu nhập nhầm ----------
// lưu trong máy (localStorage), giữ 12 đợt gần nhất. Mỗi đợt: từ mới tạo (ids), từ cũ bị đổi (bản trước / sau của từng ô), mục lớn được gắn khóa (khóa cũ)
const BK = 'vbatches', BF = ['pron', 'meaning', 'sentence', 'sentMean', 'note', 'group', 'cat', 'also', 'pm'];
const fv = (o, f) => (f === 'also' ? JSON.stringify(wp.placesOf(o).slice(1)) : f === 'pm' ? JSON.stringify(am.pmOf(o)) : o?.[f] || ''); // giá trị một ô để so sánh (also = các chỗ thêm)
const loadB = () => { try { const a = JSON.parse(localStorage.getItem(BK) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
function saveB(list) {
  if (!list.length) { try { localStorage.setItem(BK, '[]'); } catch { /* bỏ qua */ } return true; }
  for (let n = Math.min(12, list.length); n >= 1; n--) { try { localStorage.setItem(BK, JSON.stringify(list.slice(0, n))); return true; } catch { /* đầy bộ nhớ: bớt đợt cũ rồi thử lại */ } }
  return false;
}
// bắt đầu ghi một đợt; trả về { note(id, before, r), cat(k, prev), done(extra) }
function batchRec(lang) {
  const news = [], seen = new Set(), upd = new Map(), cats = [];
  return {
    note(id, before, r) {
      if (r === 'new') { if (!seen.has(id)) { seen.add(id); news.push(id); } return; }
      if ((r !== 'upd' && r !== 'mrg') || seen.has(id) || !before) return;
      const after = store.get('wwords', id) || {}, u = upd.get(id) || { id, b: {}, a: {} };
      for (const f of BF) if (fv(before, f) !== fv(after, f)) { if (!(f in u.b)) u.b[f] = fv(before, f); u.a[f] = fv(after, f); }
      if (Object.keys(u.a).length) upd.set(id, u);
    },
    cat(k, prev) { cats.push({ k, prev: prev || '' }); },
    done(extra) {
      if (!news.length && !upd.size) return null;
      const b = { id: uid(), at: Date.now(), lang, news, upd: [...upd.values()], cats, ...extra };
      return saveB([b, ...loadB()]) ? b : null;
    },
  };
}
// hoàn tác: từ mới vào Thùng rác; từ cũ trả về như trước, trừ ô bạn đã sửa sau đợt nhập; mục lớn trả về khóa cũ
function undoPlan(b) {
  const lang = b.lang, live = id => { const w = store.get('wwords', id); return w && !w.deleted ? w : null; };
  const del = b.news.filter(live), studied = del.filter(id => { const w = live(id); return (w.ok || 0) + (w.bad || 0) > 0; }).length;
  const refs = new Set([...store.list('cards'), ...store.list('hwwords')].map(x => x.wref).filter(Boolean)), linked = del.filter(id => refs.has(id)).length; // từ đã có thẻ ở Sổ thẻ / Viết chữ: thẻ vẫn giữ, giống xóa từ trong Kho
  let kept = 0; const back = [];
  for (const u of b.upd) { const w = live(u.id); if (!w) continue; const p = {}; for (const f in u.a) { if (fv(w, f) === u.a[f]) p[f] = f === 'also' || f === 'pm' ? JSON.parse(u.b[f]) : u.b[f]; else kept++; } if (Object.keys(p).length) back.push({ id: u.id, p }); }
  const cats = (b.cats || []).filter(c => b.crs && cm.courseOf('vcat', c.k, lang) === b.crs);
  return { del, studied, linked, back, kept, cats };
}
function runUndo(b, pl) {
  pl.del.forEach(id => store.del('wwords', id));
  for (const { id, p } of pl.back) { const before = { ...store.get('wwords', id) }; store.put('wwords', id, p); wl.propagate(id, before); }
  for (const c of pl.cats) cm.set('vcat', c.k, b.lang, { course: c.prev });
  saveB(loadB().map(x => (x.id === b.id ? { ...x, undone: Date.now() } : x)));
}

// khung “Đợt nhập gần đây” ở tab Nhập từ: xem từ của từng đợt, hoàn tác cả đợt
// chỗ của từ đã có ở mục / nhóm khác khi nhập (xem wp.planPlace); mặc định ở cả hai chỗ để không mất chỗ cũ
const PLC = [['both', 'Ở cả chỗ cũ và chỗ mới'], ['keep', 'Chỉ giữ ở chỗ cũ'], ['move', 'Chuyển hẳn sang chỗ mới (bỏ chỗ cũ)']];
let placeDef = 'both';
let bOpen = '', justB = ''; // justB: đợt vừa nhập, hiện dải “Hoàn tác” trên Kho đến khi ẩn hoặc rời màn
const FLBL = { pm: 'nghĩa từng chỗ', also: 'chỗ thêm', meaning: 'nghĩa', pron: 'phiên âm', cat: 'mục', group: 'nhóm', sentence: 'ví dụ', sentMean: 'nghĩa câu', note: 'ghi chú' };
function drawBatches(lang) {
  const box = $('#viBatch'); if (!box) return;
  const list = loadB().filter(b => b.lang === lang);
  if (!list.length) { box.innerHTML = '<b>🕘 Đợt nhập gần đây</b><div class="dim">Chưa có đợt nào. Mỗi lần bấm “Nhập vào kho”, app ghi lại một đợt; nếu nhập nhầm bạn hoàn tác cả đợt ở đây thay vì xóa từng từ.</div>'; return; }
  const tm = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
  const bare = id => id.slice(id.indexOf('_') + 1), nm = id => store.get('wwords', id)?.word || bare(id);
  const isLive = id => { const w = store.get('wwords', id); return !!w && !w.deleted; };
  const words = b => `<div class="vi-bw dim">${b.news.length ? `<div>🆕 Từ mới: <span class="gt" lang="${langInfo(lang).bcp}">${b.news.slice(0, 300).map(id => esc(nm(id))).join('、')}</span>${b.news.length > 300 ? ` … (+${b.news.length - 300})` : ''}</div>` : ''}${b.upd.length ? `<div>✏️ Từ cũ bị đổi: ${b.upd.slice(0, 100).map(u => `<span class="gt">${esc(nm(u.id))}</span> (${Object.keys(u.a).map(f => FLBL[f] || f).join(', ')})`).join(' · ')}${b.upd.length > 100 ? ` … (+${b.upd.length - 100})` : ''}</div>` : ''}</div>`;
  const head = b => { const live = b.news.filter(isLive).length;
    return `<b>${tm(b.at)}</b> · ${b.news.length} từ mới${b.upd.length ? ` · ${b.upd.length} từ cũ bị đổi` : ''}${b.cats0?.length ? ` · 🗃 ${b.cats0.map(esc).join(', ')}` : ''}${b.crsName ? ` · 🎓 ${esc(b.crsName)}` : ''}${b.undone ? ` · <span class="dim">đã hoàn tác lúc ${tm(b.undone)}</span>` : live < b.news.length ? ` · <span class="dim">còn ${live}/${b.news.length} từ mới</span>` : ''}`; };
  box.innerHTML = `<b>🕘 Đợt nhập gần đây</b><div class="dim">Nhập nhầm thì bấm “Hoàn tác cả đợt”: từ mới của đợt vào Thùng rác (khôi phục được trong 30 ngày), từ cũ bị đổi trở về như trước khi nhập. Lưu trong máy này, giữ 12 đợt gần nhất.</div>
    <div class="vi-bl">${list.map(b => `<div class="vi-b${b.undone ? ' vi-bdone' : ''}" data-b="${esc(b.id)}"><div>${head(b)}</div>
      <div class="row"><button class="btn" data-bv>${bOpen === b.id ? '▲ Ẩn từ' : '👁 Xem từ'}</button>${b.undone ? '<button class="btn" data-bx>✖ Bỏ khỏi danh sách</button>' : '<button class="btn" data-bu>↩ Hoàn tác cả đợt</button>'}</div>
      ${bOpen === b.id ? words(b) : ''}</div>`).join('')}</div>`;
  $$('.vi-b', box).forEach(el => {
    const b = list.find(x => x.id === el.dataset.b); if (!b) return;
    $('[data-bv]', el).onclick = () => { bOpen = bOpen === b.id ? '' : b.id; drawBatches(lang); };
    $('[data-bx]', el)?.addEventListener('click', () => { saveB(loadB().filter(x => x.id !== b.id)); drawBatches(lang); });
    $('[data-bu]', el)?.addEventListener('click', async () => {
      const pl = undoPlan(b);
      if (!pl.del.length && !pl.back.length && !pl.cats.length) { toast('Đợt này không còn gì để hoàn tác (từ đã bị xóa hoặc đã sửa hết sau đó)'); saveB(loadB().map(x => (x.id === b.id ? { ...x, undone: Date.now() } : x))); drawBatches(lang); return; }
      const lines = [
        pl.del.length ? `• Xóa ${pl.del.length} từ mới của đợt (vào Thùng rác, khôi phục được trong 30 ngày)` + (pl.studied ? `\n   ⚠ trong đó ${pl.studied} từ đã làm bài: kết quả của các từ này đi theo vào Thùng rác` : '') + (pl.linked ? `\n   ℹ ${pl.linked} từ đã có thẻ ở Sổ thẻ / Viết chữ: các thẻ đó vẫn giữ, xóa riêng nếu không cần` : '') : '',
        pl.back.length ? `• Trả ${pl.back.length} từ cũ về như trước khi nhập` + (pl.kept ? ` (giữ nguyên ${pl.kept} ô bạn đã sửa sau đợt nhập)` : '') : '',
        pl.cats.length ? `• Trả mục ${pl.cats.map(c => c.k).join(', ')} về khóa cũ` : '',
        b.made ? `• Khóa “${b.crsName}” tạo trong đợt này vẫn giữ (xóa ở Thư viện nếu không cần)` : '',
      ].filter(Boolean);
      if (!await ask(`Hoàn tác cả đợt nhập lúc ${tm(b.at)}?\n\n${lines.join('\n')}`, { ok: 'Hoàn tác đợt nhập' })) return;
      runUndo(b, pl); toast(`Đã hoàn tác đợt nhập: xóa ${pl.del.length} từ mới${pl.back.length ? `, trả ${pl.back.length} từ cũ về như trước` : ''}`, 4500); drawBatches(lang);
    });
  });
}

// place: từ đã có nằm ở mục khác thì 'keep' giữ chỗ cũ, 'move' chuyển hẳn sang chỗ mới (bỏ chỗ cũ), 'both' ở cả chỗ cũ và chỗ mới (vẫn là một từ, một nghĩa, một tiến độ)
// (cách đặt chỗ: wp.planPlace, dùng chung với phần xem trước ở màn Nhập từ)
function putWord(lang, d, mode = 'fill', place = 'keep') {
  const word = (d.word || '').trim(); if (!word) return null;
  adopt(lang, d.cat);
  const id = lang + '_' + word, old = store.get('wwords', id);
  if (old && !old.deleted) {
    if (mode === 'skip') return 'skip';
    const hasCat = !!wp.placesOf(old)[0].cat; // đã có mục thì mục / nhóm đi theo lựa chọn chỗ (place), không bị ghi đè
    const patch = {}; for (const k of ['pron', 'meaning', 'sentence', 'sentMean', 'note', ...(hasCat ? [] : ['group', 'cat'])]) { const v = (d[k] || '').trim(); if (v && (mode === 'over' || !old[k])) patch[k] = v; }
    let mrg = false;
    if (mode === 'fill') for (const [k, add] of [['meaning', (a, b) => addParts(a, b)], ...(d.autoPron ? [] : [['pron', addPron]])]) { // cùng chữ khác nghĩa (行 đi / 行 hàng): nối thêm nghĩa, phiên âm mới thay vì bỏ mất
      const m = add(old[k], d[k]); if (m !== (old[k] || '').trim() && old[k]) { patch[k] = m; mrg = true; }
    }
    if (patch.meaning !== undefined && (d.meaning || '').trim() && (d.cat || '').trim()) patch.pm = am.pmWith(mode === 'over' ? { cat: '', meaning: '' } : old, d.cat, d.group, d.meaning); // nghĩa của chỗ vừa nhập, để bảng “nghĩa ở nơi khác” biết nghĩa nào thuộc nơi nào
    if (Object.keys(patch).length) { store.put('wwords', id, patch); wl.propagate(id, old); }
    const moved = hasCat && wp.applyPlace(id, d.cat, d.group, place);
    return mrg ? 'mrg' : Object.keys(patch).length || moved ? 'upd' : 'same';
  }
  store.put('wwords', id, { lang, word, pron: (d.pron || '').trim(), meaning: (d.meaning || '').trim(), sentence: (d.sentence || '').trim(), sentMean: (d.sentMean || '').trim(), note: (d.note || '').trim(), group: (d.group || '').trim(), cat: (d.cat || '').trim(), also: [], pm: (d.cat || '').trim() && (d.meaning || '').trim() ? [{ cat: d.cat.trim(), group: (d.group || '').trim(), m: d.meaning.trim() }] : [], fix: false, rev: false, article: '', title: '', created: Date.now(), deleted: false, deletedAt: 0, purged: false });
  wl.linkWord(lang, id);
  return 'new';
}
async function autoPinyin(words) { // thêm pinyin cho từ chữ Hán chưa có phiên âm (cần mạng để tải thư viện, không có mạng thì bỏ qua)
  const need = words.filter(w => !w.pron && /\p{Script=Han}/u.test(w.word)); if (!need.length) return 0;
  const { pinyin } = await import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/pinyin-pro@3.29.5/+esm'); let n = 0;
  for (const w of need) { const chars = [...w.word]; let arr = pinyin(w.word, { type: 'array', toneType: 'symbol' }); if (arr.length !== chars.length) arr = chars.map(c => pinyin(c, { toneType: 'symbol' })); const syl = []; chars.forEach((c, i) => { if (/[\p{L}\p{N}]/u.test(c)) syl.push(arr[i]); }); if (syl.length) { w.pron = syl.join(' '); w.autoPron = true; n++; } }
  return n;
}
const groupsOf = ws => [...new Set(ws.map(w => w.group || '').filter(Boolean))].sort((a, b) => a.localeCompare(b));
const catsOf = ws => [...new Set(ws.map(w => w.cat || '').filter(Boolean))].sort((a, b) => a.localeCompare(b)); // mục lớn
const inCat = (w, c) => !c || (c === '_none' ? !w.cat : w.cat === c);
const weak = w => (w.bad || 0) > 0 && (w.bad || 0) * 2 >= (w.ok || 0);

// ---------- vào / ra ----------
export function render(el) {
  root = el;
  if (view === 'run' && run && root.querySelector('.vq')) return;
  if (view === 'result' && run?.done) return drawResult();
  if (view === 'run') view = 'test';
  ({ bank: drawBank, import: drawImport, test: drawSetup }[view] || drawBank)();
}
export const reset = () => { view = 'bank'; run = null; editId = ''; editAt = null; F.q = ''; F.cat = ''; F.mark = ''; catEdit = null; F.group = ''; F.n = 60; F.pick = false; F.range = false; F.paste = false; anchor = null; picked.clear(); };
const nav = cur => `<div class="seg vc-nav"><button data-v="bank" class="${cur === 'bank' ? 'on' : ''}">🔠 Kho từ vựng</button><button data-v="test" class="${cur === 'test' ? 'on' : ''}">✍️ Làm bài tập</button><button data-v="import" class="${cur === 'import' ? 'on' : ''}">📥 Nhập từ</button></div>`;
function bindNav() { $$('.vc-nav button', root).forEach(b => { b.onclick = () => { view = b.dataset.v; editId = ''; editAt = null; catEdit = null; render(root); }; }); }

// ---------- kho từ vựng ----------
function drawBank() {
  wl.migrate(getLang());
  // mỗi từ có thể nằm ở nhiều chỗ (mục › nhóm): lọc / đếm theo từng chỗ (views), còn số từ thì đếm không lặp (nIds)
  const lang = getLang(), bcp = langInfo(lang).bcp, crs = cm.filter(lang), every = wordsOf(lang), allV = wp.views(every), inCrsW = w => !!w.cat && cm.courseOf('vcat', w.cat, lang) === crs;
  if (!crs) F.out = false; // F.out: đang xem các từ không thuộc khóa học đang lọc (để xếp chúng vào mục của khóa)
  const inIds = crs ? new Set(allV.filter(inCrsW).map(w => w.id)) : null, nOut = crs ? every.filter(w => !inIds.has(w.id)).length : 0, crsCats = crs ? catsOf(allV.filter(inCrsW)) : [];
  const all = !crs ? allV : allV.filter(w => (F.out ? !inIds.has(w.id) : inCrsW(w))), cats = catsOf(all).sort(cm.pinSort('vcat', lang));
  // lựa chọn cũ không còn trong danh sách (mục đã xóa / đổi tên, hoặc “Chưa có mục” mà mọi từ đã có mục): về “Tất cả”,
  // không thì ô chọn hiện “Tất cả mục” mà danh sách vẫn lọc theo lựa chọn cũ → Kho trông như trống
  if (F.cat === '_none' ? !all.some(w => !w.cat) : F.cat && !cats.includes(F.cat)) F.cat = '';
  const inC = all.filter(w => inCat(w, F.cat)), groups = groupsOf(inC), allGroups = groupsOf(all); // nhóm trong mục đang chọn
  if (F.group === '_none' ? !inC.some(w => !w.group) : F.group && !groups.includes(F.group)) F.group = '';
  const q = F.q.trim().toLowerCase();
  const nFix = wp.nIds(all.filter(w => w.fix)), nRev = wp.nIds(all.filter(w => w.rev));
  if ((F.mark === 'fix' && !nFix) || (F.mark === 'rev' && !nRev)) F.mark = ''; /* hết từ cần sửa thì tự về xem tất cả */
  let shown = inC.filter(w => (!F.mark || w[F.mark]) && (!F.group || (F.group === '_none' ? !w.group : w.group === F.group)) && (!q || [w.word, w.pron, w.meaning, w.sentence, w.sentMean].some(x => (x || '').toLowerCase().includes(q))));
  const pc = cm.pinSort('vcat', lang), pg = cm.pinSort('vgrp', lang, pairKey), byGrp = (a, b) => (!a.cat) - (!b.cat) || pc(a.cat, b.cat) || (a.cat || '').localeCompare(b.cat || '') || (!a.group) - (!b.group) || pg(a, b) || (a.group || '').localeCompare(b.group || '') || a.word.localeCompare(b.word); // theo mục → nhóm A→Z, chưa có mục / nhóm xếp cuối
  shown.sort(F.sort === 'az' ? (a, b) => a.word.localeCompare(b.word) : F.sort === 'grp' ? byGrp : F.sort === 'weak' ? (a, b) => (b.bad || 0) - (a.bad || 0) || (b.created || 0) - (a.created || 0) : (a, b) => (b.created || 0) - (a.created || 0));
  if (F.sort !== 'grp') shown = wp.uniqById(shown); // danh sách phẳng: mỗi từ một dòng (chỗ chính, hoặc chỗ trong mục đang lọc); xếp theo nhóm thì từ hiện ở từng nhóm của nó
  const vk = wp.vkey, allK = new Set(all.map(vk));
  for (const k of [...picked]) if (!allK.has(k)) picked.delete(k); // chỗ đã đổi, từ đã xóa hoặc đổi ngôn ngữ: bỏ khỏi danh sách đang tích
  const list = shown.slice(0, F.n), nWeak = every.filter(w => (!crs || (F.out ? !inIds.has(w.id) : inIds.has(w.id))) && weak(w)).length, ed = editId && store.get('wwords', editId), adding = editId === '_new';
  // bản để sửa: mục / nhóm là chỗ của dòng đã bấm ✏️ (không có thì chỗ chính)
  const edView = w => { const ps = wp.placesOf(w), p = (editAt && ps.find(x => x.cat === editAt.cat && x.group === editAt.group)) || ps[0]; editAt = p; return { ...w, cat: p.cat, group: p.group, _others: ps.filter(x => x !== p) }; };
  const mark = (s, w) => esc(s).split(esc(w)).join(`<mark>${esc(w)}</mark>`);
  const realGrp = F.group && F.group !== '_none', realCat = F.cat && F.cat !== '_none', heads = F.sort === 'grp' && !F.group; // xếp theo nhóm mà đang xem nhiều nhóm: chèn tiêu đề mục / nhóm
  const nIn = (c, g) => shown.filter(w => (w.cat || '') === c && (w.group || '') === g).length, nCat = c => wp.nIds(shown.filter(w => (w.cat || '') === c));
  const hasCat = cats.length > 0;
  // nhãn chỗ của từ: một chỗ thì như cũ (mục, nhóm); nhiều chỗ thì mỗi chỗ một nhãn “mục › nhóm”, chỗ của dòng đang xem viền đậm
  const chips = w => { const ps = wp.placesOf(store.get('wwords', w.id) || w);
    if (ps.length < 2) return `${w.cat ? `<span class="vc-chip vc-cc gt">🗃 ${esc(w.cat)}</span> ` : ''}${w.group ? `<span class="vc-chip gt">🔖 ${esc(w.group)}</span> ` : ''}`;
    return `<span class="vc-pl" title="Từ này nằm ở ${ps.length} chỗ (vẫn là một từ, một tiến độ ôn)">📌 ${ps.length} chỗ:</span> ` + ps.map(p => `<span class="vc-chip vc-cc gt${p.cat === (w.cat || '') && p.group === (w.group || '') ? ' vc-here' : ''}">🗃 ${esc(wp.label(p))}</span> `).join(''); };
  const pairs = []; if (F.pick) { const m = new Map(); for (const w of inC.slice().sort(byGrp)) { const k = pairKey(w); if (!m.has(k)) m.set(k, [k, (hasCat && !realCat ? (w.cat || 'Chưa có mục') + ' › ' : '') + (w.group || 'Chưa phân nhóm'), []]); m.get(k)[2].push(w); } pairs.push(...m.values()); } // ô “Chọn cả một nhóm”
  const head = (w, i) => {
    if (!heads) return ''; const p = list[i - 1], c = w.cat || '', g = w.group || '', newCat = !p || (p.cat || '') !== c;
    const ck = ws => F.pick ? `<span class="vc-hk">${ws.length && ws.every(x => picked.has(vk(x))) ? '☑' : '☐'}</span> ` : ''; // chọn nhiều: chạm tiêu đề = chọn / bỏ cả mục hoặc nhóm
    return (newCat && hasCat && !F.cat ? `<div class="vc-ch" data-hc="${esc(encodeURIComponent(c))}">${ck(shown.filter(x => (x.cat || '') === c))}${c ? `${cm.icon('vcat', c, lang)} <span class="gt">${esc(c)}</span>` : '📭 Chưa có mục'} <span class="dim">(${nCat(c)})</span></div>` : '')
      + (newCat || (p.group || '') !== g ? `<div class="vc-gh" data-hg="${esc(pairKey(w))}">${ck(shown.filter(x => pairKey(x) === pairKey(w)))}${g ? `${cm.icon('vgrp', pairKey(w), lang)} <span class="gt">${esc(g)}</span>` : '🔖 Chưa phân nhóm'} <span class="dim">(${nIn(c, g)})</span></div>` : '');
  };
  const row = (w, i) => `${head(w, i)}<div class="card wvrow ${F.pick ? 'vc-pk' : ''} ${picked.has(vk(w)) ? 'on' : ''}" style="cursor:${F.pick ? 'pointer' : 'default'}" data-id="${esc(w.id)}" data-vk="${esc(vk(w))}" ${!F.pick && charweb.usable(lang) ? `data-cwhost="${lang}"` : ''}>${F.pick ? `<input type="checkbox" class="vc-ck" ${picked.has(vk(w)) ? 'checked' : ''} aria-label="Chọn">` : ''}<div class="ci"><span><b class="wvw" lang="${bcp}">${!F.pick && charweb.usable(lang) ? charweb.wrap(w.word) : esc(w.word)}</b> <span class="wvp dim">${esc(w.pron || '')}</span>${am.markChips(w)}</span>`;
  const jb = justB && loadB().find(b => b.id === justB && !b.undone && b.lang === lang); if (!jb) justB = '';
  root.innerHTML = `${nav('bank')}${jb ? `<div class="qcard vi-just"><span>📥 Vừa nhập ${jb.news.length} từ mới${jb.upd.length ? ` · đổi ${jb.upd.length} từ cũ` : ''}. Nhập nhầm?</span><button class="btn" id="vcUndoB">↩ Hoàn tác cả đợt</button><button class="btn" id="vcJustX" title="Ẩn">✖</button></div>` : ''}
    <div class="qcard"><div class="dim">${wp.nIds(all)} từ ${esc(langInfo().name)}${hasCat ? ` · ${cats.length} mục` : ''} · ${allGroups.length} nhóm${nWeak ? ` · <span class="bad">${nWeak} từ hay sai</span>` : ''}</div>
      <div class="row"><button class="btn primary" id="vcAdd">＋ Thêm từ</button><button class="btn" id="vcCards" ${all.length ? '' : 'disabled'} title="Thêm các từ đang lọc (hoặc đang tích) vào Sổ thẻ, chọn thư mục thẻ để cho vào">📒 Thêm vào sổ thẻ</button><button class="btn" id="vcCopy" ${shown.length ? '' : 'disabled'} title="Chép các từ đang hiển thị theo cú pháp nhập, để lưu hoặc dán sang nơi khác">📤 Chép cú pháp</button><button class="btn ${F.pick ? 'on' : ''}" id="vcPick" ${all.length ? '' : 'disabled'} title="Tích nhiều từ để chuyển nhóm hoặc xóa cùng lúc">${F.pick ? '✔ Xong chọn' : '☑ Chọn nhiều'}</button><button class="btn" id="vcNewCat" ${all.length ? '' : 'disabled'} title="Mục lớn gom nhiều nhóm lại, giúp chia kho từ cho dễ theo dõi">🗃 Tạo mục lớn</button><button class="btn" id="vcClean" title="Tìm thẻ và từ Viết chữ còn sót lại sau khi bạn xóa từ khỏi Kho, rồi dọn chúng">🧹 Dọn sót</button></div>
      ${adding || ed ? formHtml(ed ? edView(ed) : carry || { cat: realCat ? F.cat : '', group: realGrp ? F.group : '' }, allGroups, bcp, [...new Set([...crsCats, ...cats])]) : ''}</div>
    ${cm.bar(lang)}${crs && (nOut || F.out) ? `<div class="row vc-out"><span class="dim grow">${F.out ? `👁 Đang xem ${nOut} từ không thuộc khóa “${esc(cm.courseName(crs))}”. Bấm “Chọn nhiều”, tích từ rồi “Chuyển vào mục” một mục lớn của khóa để xếp vào.` : `🎓 ${nOut} từ không thuộc khóa “${esc(cm.courseName(crs))}” đang bị ẩn (chưa có mục lớn, hoặc mục lớn chưa gán khóa).`}</span><button class="btn" id="vcOut">${F.out ? "← Về khóa học" : "👁 Xem các từ này"}</button></div>` : ""}
    <div class="row vc-filter"><input id="vcSearch" type="search" placeholder="🔍 Tìm từ, phiên âm, nghĩa…" value="${esc(F.q)}" style="flex:1;min-width:150px">
      ${hasCat ? `<select id="vcCat"><option value="">🗃 Tất cả mục</option>${cats.map(c => `<option value="${esc(c)}" ${F.cat === c ? 'selected' : ''}>${esc(c)} (${wp.nIds(all.filter(w => w.cat === c))})</option>`).join('')}${all.some(w => !w.cat) ? `<option value="_none" ${F.cat === '_none' ? 'selected' : ''}>Chưa có mục</option>` : ''}</select>` : ''}
      <select id="vcGroup"><option value="">Tất cả nhóm</option>${groups.map(g => `<option value="${esc(g)}" ${F.group === g ? 'selected' : ''}>${esc(g)} (${wp.nIds(inC.filter(w => w.group === g))})</option>`).join('')}${inC.some(w => !w.group) && groups.length ? `<option value="_none" ${F.group === '_none' ? 'selected' : ''}>Chưa phân nhóm</option>` : ''}</select>
      <select id="vcSort"><option value="new" ${F.sort === 'new' ? 'selected' : ''}>Mới nhất</option><option value="grp" ${F.sort === 'grp' ? 'selected' : ''}>Theo nhóm</option><option value="az" ${F.sort === 'az' ? 'selected' : ''}>A → Z</option><option value="weak" ${F.sort === 'weak' ? 'selected' : ''}>Hay sai nhất</option></select>${nFix || F.mark === 'fix' ? `<button class="btn am-f ${F.mark === 'fix' ? 'on' : ''}" id="vcFix" aria-pressed="${F.mark === 'fix'}" aria-label="${esc(am.lbl('Cần sửa'))}">${am.glyph('bang', '#a85a0c')}<span>${nFix}</span></button>` : ''}${nRev || F.mark === 'rev' ? `<button class="btn am-f ${F.mark === 'rev' ? 'on' : ''}" id="vcRev" aria-pressed="${F.mark === 'rev'}" aria-label="${esc(am.lbl('Xem lại'))}">${am.glyph('star', '#1f5fb0')}<span>${nRev}</span></button>` : ''}</div>
    ${catEdit ? catPanelHtml(all) : ''}
    ${realCat ? `<div class="row vc-gtools"><span class="dim grow">🗃 <b class="gt">${esc(F.cat)}</b> (${wp.nIds(inC)})</span><button class="btn" id="vcCatAdd" title="Đưa các nhóm có sẵn vào mục này">＋ Thêm nhóm vào mục</button><button class="btn" id="vcCatRen">✏️ Đổi tên mục</button><button class="btn" id="vcCatMeta" title="Màu, biểu tượng, khóa học, ghim lên đầu">🎨 Màu, khóa học</button><button class="btn" id="vcCatDel" title="Các từ và nhóm vẫn còn, chỉ không thuộc mục nào nữa">↩ Bỏ mục này</button></div>` : ''}
    ${realGrp ? `<div class="row vc-gtools"><span class="dim grow">🔖 <b class="gt">${esc(F.group)}</b> (${wp.nIds(inC.filter(w => w.group === F.group))})</span><button class="btn" id="vcRen">✏️ Đổi tên nhóm</button><button class="btn" id="vcGrpMeta" title="Màu, biểu tượng, ghim lên đầu">🎨 Màu, biểu tượng</button><button class="btn" id="vcGrpCat" title="Chuyển cả nhóm này sang một mục lớn">🗃 Chuyển nhóm sang mục</button><button class="btn" id="vcUngrp" title="Các từ vẫn còn trong kho, chỉ không thuộc nhóm nào nữa">↩ Bỏ nhóm này</button></div>` : ''}
    ${F.pick ? `<div class="qcard vc-pickbar"><div class="row"><span class="grow">Đã chọn: <b id="vcPkN">${picked.size}</b></span><button class="btn" id="vcPkAll">Chọn hết ${shown.length} từ đang lọc</button><button class="btn" id="vcPkNone">Bỏ chọn</button></div>
      <div class="row"><select id="vcPkG" style="flex:1;min-width:150px"><option value="">＋ Chọn cả một nhóm…</option>${pairs.map(([k, n, ws]) => `<option value="${esc(k)}">${esc(n)} (${ws.length})</option>`).join('')}</select><button class="btn ${F.range ? 'on' : ''}" id="vcPkRange" title="Chạm từ đầu rồi chạm từ cuối: chọn hết các từ ở giữa (trên máy tính: giữ Shift khi bấm)">↕ Chọn liên tiếp</button><button class="btn ${F.paste ? 'on' : ''}" id="vcPkPaste" title="Dán danh sách từ, app tự tích các từ đó trong kho">📋 Chọn theo danh sách</button></div>
      ${F.range ? `<div class="dim" id="vcPkRh">${anchor ? 'Đã đánh dấu từ đầu. Chạm từ cuối để chọn cả đoạn.' : 'Chạm từ đầu tiên, rồi chạm từ cuối cùng của đoạn cần chọn.'}</div>` : ''}
      ${F.paste ? `<div class="vc-pkpaste"><textarea id="vcPkTxt" rows="4" lang="${bcp}" spellcheck="false" placeholder="Dán các từ cần chọn: mỗi dòng một từ, hoặc cách nhau bằng dấu phẩy. Dán cả dòng cú pháp “từ | phiên âm | nghĩa” cũng được."></textarea><div class="row"><button class="btn primary" id="vcPkFind">✔ Tích các từ này</button><span class="dim grow" id="vcPkRes"></span></div></div>` : ''}
      <div class="row"><input id="vcPkGrp" type="text" list="vcPkGrps" placeholder="Tên nhóm (có sẵn hoặc gõ tên mới)" style="flex:1;min-width:150px">${cm.datalist('vcPkGrps', getLang(), 'sub', groups)}<button class="btn primary" id="vcPkMove">🔖 Chuyển vào nhóm</button><button class="btn" id="vcPkUn">↩ Bỏ nhóm</button></div>
      <div class="row"><input id="vcPkCat" type="text" list="vcPkCats" placeholder="Tên mục lớn (có sẵn hoặc gõ tên mới)" style="flex:1;min-width:150px">${cm.datalist('vcPkCats', getLang(), 'top', [...new Set([...crsCats, ...cats])])}<button class="btn primary" id="vcPkCatMove">🗃 Chuyển vào mục</button><button class="btn" id="vcPkCatUn">↩ Bỏ mục</button><button class="btn" id="vcPkCard" title="Thêm các từ đã tích vào Sổ thẻ, chọn thư mục thẻ">📒 Vào sổ thẻ</button><button class="btn" id="vcPkDel">🗑 Xóa</button></div></div>` : ''}
    <div class="cards wvl">${list.length ? list.map((w, i) => `${row(w, i)}
        <span class="wvm">${esc(w.meaning || '—')}</span>${w.sentence ? `<span class="wvs" lang="${bcp}">${mark(w.sentence, w.word)}</span>` : ''}${w.sentMean ? `<span class="dim gt vc-sm">${esc(w.sentMean)}</span>` : ''}${w.note ? `<span class="dim">📝 ${esc(w.note)}</span>` : ''}
        <span class="dim vc-meta">${chips(w)}${w.title ? 'Từ bài: ' + esc(w.title) + ' · ' : ''}${(w.ok || w.bad) ? `<span class="ok">✓ ${w.ok || 0}</span> <span class="${weak(w) ? 'bad' : 'dim'}">✗ ${w.bad || 0}</span>` : 'chưa làm bài'}</span></div>
        <span class="lbtns"><button class="btn" data-a="say" title="Nghe">🔊</button><button class="btn" data-a="edit" title="Sửa">✏️</button><button class="btn" data-a="card" title="Thêm vào sổ thẻ">📒</button><button class="btn" data-a="del" title="Xóa">🗑</button></span></div>`).join('')
      : `<div class="empty">${all.length ? `Không có từ nào khớp. <button class="btn" id="vcClr">✖ Bỏ lọc, hiện tất cả</button>` : 'Kho từ vựng đang trống. Bấm “＋ Thêm từ”, hoặc “📥 Nhập từ” để dán nhiều từ cùng lúc bằng cú pháp (có prompt nhờ AI).'}</div>`}</div>
    ${shown.length > list.length ? `<div class="row c"><button class="btn" id="vcMore">▼ Hiện thêm ${Math.min(60, shown.length - list.length)} từ (còn ${shown.length - list.length})</button></div>` : ''}`;
  bindNav();
  $('#vcJustX')?.addEventListener('click', () => { justB = ''; drawBank(); });
  $('#vcUndoB')?.addEventListener('click', () => { view = 'import'; render(root); $(`#viBatch [data-b="${justB}"] [data-bu]`)?.click(); });
  $('#vcAdd').onclick = () => { editId = '_new'; editAt = null; drawBank(); $('#vfWord')?.focus(); };
  $('#vcOut')?.addEventListener('click', () => { F.out = !F.out; F.cat = ''; F.group = ''; F.n = 60; picked.clear(); drawBank(); });
  $('#vcCards').onclick = () => toDeckDialog(lang, wp.uniqById(F.pick && picked.size ? all.filter(w => picked.has(vk(w))) : shown), drawBank); // đang chọn nhiều: chỉ các từ đã tích; không thì các từ đang lọc
  $('#vcCopy').onclick = async () => { const t = exportVocab(realCat || F.cat === '_none' || F.group ? shown : wp.views(wp.uniqById(shown).map(w => store.get('wwords', w.id) || w))); /* không lọc mục / nhóm: chép từ ở mọi chỗ của nó (nhập lại thì về đủ các chỗ) */ try { await navigator.clipboard.writeText(t); toast(`Đã chép ${wp.nIds(shown)} từ theo cú pháp nhập ✓`); } catch { const ta = document.createElement('textarea'); ta.value = t; document.body.append(ta); ta.select(); document.execCommand?.('copy'); ta.remove(); toast('Đã chép ✓'); } };
  $('#vcSearch').oninput = e => { F.q = e.target.value; F.n = 60; const p = e.target.selectionStart; drawBank(); const s = $('#vcSearch'); s.focus(); s.setSelectionRange(p, p); };
  $('#vcCat')?.addEventListener('change', e => { F.cat = e.target.value; F.group = ''; F.n = 60; drawBank(); });
  $('#vcGroup').onchange = e => { F.group = e.target.value; F.n = 60; drawBank(); };
  $('#vcClr')?.addEventListener('click', () => { F.q = ''; F.cat = ''; F.group = ''; F.n = 60; drawBank(); });
  $('#vcSort').onchange = e => { F.sort = e.target.value; drawBank(); };
  $('#vcFix')?.addEventListener('click', () => { F.mark = F.mark === 'fix' ? '' : 'fix'; F.n = 60; drawBank(); });
  $('#vcRev')?.addEventListener('click', () => { F.mark = F.mark === 'rev' ? '' : 'rev'; F.n = 60; drawBank(); });
  $('#vcMore')?.addEventListener('click', () => { F.n += 60; keepScroll($('#vcMore'), drawBank); });
  cm.wireBar(root, lang, drawBank);  $('#vcCatMeta')?.addEventListener('click', () => cm.edit('vcat', F.cat, lang, drawBank, { name: F.cat }));  $('#vcGrpMeta')?.addEventListener('click', () => { const w0 = inC.find(w => w.group === F.group); cm.edit('vgrp', pairKey({ cat: w0?.cat || '', group: F.group }), lang, drawBank, { name: F.group }); });
  // ----- nhóm: đổi tên, bỏ nhóm, chọn nhiều từ để chuyển nhóm (chỉ trong mục lớn đang chọn) -----
  // ws là các chỗ (views): chỉ đổi đúng chỗ đó của từ, các chỗ khác của từ giữ nguyên
  const setGrp = (ws, g) => { ws.forEach(w => wp.setPlace(w.id, w, { group: g })); return wp.nIds(ws); };
  const setCat = (ws, c) => { adopt(lang, c); ws.forEach(w => wp.setPlace(w.id, w, { cat: c })); return wp.nIds(ws); };
  const inGrpNow = () => inC.filter(w => w.group === F.group);
  $('#vcRen')?.addEventListener('click', async () => {
    const old = F.group, name = (prompt(`Tên mới cho nhóm “${old}”:`, old) || '').trim(); if (!name || name === old) return;
    if (groups.includes(name) && !await ask(`Đã có nhóm “${name}”. Gộp ${wp.nIds(inGrpNow())} từ của “${old}” vào nhóm đó?`)) return;
    [...new Set(inGrpNow().map(w => w.cat || ''))].forEach(c => cm.rename('vgrp', lang, pairKey({ cat: c, group: old }), pairKey({ cat: c, group: name }))); const n = setGrp(inGrpNow(), name); F.group = name; toast(`Đã đổi tên nhóm (${n} từ) ✓`); drawBank();
  });
  $('#vcUngrp')?.addEventListener('click', async () => {
    const ws = inGrpNow(); if (!await ask(`Bỏ nhóm “${F.group}”? ${wp.nIds(ws)} từ vẫn ở trong kho, chỉ chuyển sang “Chưa phân nhóm”.`)) return;
    undoable(`Đã bỏ nhóm, ${wp.nIds(ws)} từ chuyển sang “Chưa phân nhóm”`, () => setGrp(ws, ''), drawBank); F.group = ''; drawBank();
  });
  $('#vcGrpCat')?.addEventListener('click', () => {
    const ws = inGrpNow(), name = prompt(`Chuyển nhóm “${F.group}” (${wp.nIds(ws)} từ) sang mục lớn nào?\nGõ tên mục (có sẵn hoặc mới)${cats.length ? '. Mục đang có: ' + cats.join(', ') : ''}.\nĐể trống = không thuộc mục nào.`, F.cat && F.cat !== '_none' ? F.cat : (cats[0] || ''));
    if (name === null) return; const c = name.trim(); setCat(ws, c);
    toast(c ? `Đã chuyển ${wp.nIds(ws)} từ vào mục “${c}” ✓` : `Đã bỏ mục cho ${wp.nIds(ws)} từ`); if (F.cat) F.cat = c || '_none'; drawBank();
  });
  // ----- mục lớn: tạo (chọn nhóm đưa vào), đổi tên, bỏ mục -----
  $('#vcNewCat')?.addEventListener('click', () => { catEdit = { name: '', orig: '' }; editId = ''; drawBank(); $('#vcCpName')?.focus(); });
  $('#vcCatAdd')?.addEventListener('click', () => { catEdit = { name: F.cat, orig: F.cat }; drawBank(); $('.vc-catpanel')?.scrollIntoView({ block: 'nearest' }); });
  $('#vcCatRen')?.addEventListener('click', async () => {
    const old = F.cat, name = (prompt(`Tên mới cho mục “${old}”:`, old) || '').trim(); if (!name || name === old) return;
    const ws = allV.filter(w => w.cat === old); if (cats.includes(name) && !await ask(`Đã có mục “${name}”. Gộp ${ws.length} từ của “${old}” vào mục đó?`)) return;
    cm.rename('vcat', lang, old, name); setCat(ws, name); F.cat = name; toast(`Đã đổi tên mục (${wp.nIds(ws)} từ) ✓`); drawBank();
  });
  $('#vcCatDel')?.addEventListener('click', async () => {
    const ws = allV.filter(w => w.cat === F.cat), n = wp.nIds(ws), nm = wp.nIds(ws.filter(w => wp.hasMore(w))); if (!await ask(`Bỏ mục “${F.cat}”? ${n} từ và các nhóm vẫn còn, chỉ không thuộc mục nào nữa.${nm ? `\n(${nm} từ cũng nằm ở mục khác: chỉ bỏ khỏi mục này, vẫn ở mục kia.)` : ''}`)) return;
    undoable(`Đã bỏ mục “${F.cat}” cho ${n} từ`, () => setCat(ws, ''), drawBank); F.cat = ''; F.group = ''; drawBank();
  });
  if (catEdit) wireCatPanel(all, () => { catEdit = null; drawBank(); });
  $('#vcClean')?.addEventListener('click', async () => (await import('./wipe.js')).openClean(getLang(), drawBank));
  $('#vcPick').onclick = () => { F.pick = !F.pick; if (!F.pick) { picked.clear(); F.range = F.paste = false; } anchor = null; editId = ''; drawBank(); };
  const redraw = () => { const y = scrollY; drawBank(); scrollTo(0, y); };
  $('#vcPkG')?.addEventListener('change', e => { const p = pairs.find(x => x[0] === e.target.value); if (!p) return; const before = picked.size; p[2].forEach(w => picked.add(vk(w))); toast(`Đã chọn thêm ${picked.size - before} từ của “${p[1]}”`); redraw(); });
  $('#vcPkRange')?.addEventListener('click', () => { F.range = !F.range; anchor = null; redraw(); });
  $('#vcPkPaste')?.addEventListener('click', () => { F.paste = !F.paste; redraw(); if (F.paste) $('#vcPkTxt')?.focus(); });
  $('#vcPkFind')?.addEventListener('click', () => {
    const toks = [...new Set($('#vcPkTxt').value.split(/\r?\n/).flatMap(l => l.replace(/^\s*[#@].*$/, '').split('|')[0].split(/[,，、;；\t]+/)).map(s => s.trim()).filter(Boolean))];
    if (!toks.length) { toast('Hãy dán ít nhất một từ'); return; }
    const by = new Map(); wp.uniqById(inC).forEach(w => { const k = w.word.trim().toLowerCase(); if (!by.has(k)) by.set(k, []); by.get(k).push(w); });
    const miss = []; let n = 0; for (const t of toks) { const ws = by.get(t.toLowerCase()); if (!ws) { miss.push(t); continue; } ws.forEach(w => { if (!picked.has(vk(w))) { picked.add(vk(w)); n++; } }); }
    const txt = $('#vcPkTxt').value; redraw(); F.paste && ($('#vcPkTxt').value = txt);
    $('#vcPkRes').innerHTML = `<span class="ok">✓ Tích thêm ${n} từ</span>${miss.length ? ` · không có trong kho (${miss.length}): <span class="gt">${esc(miss.slice(0, 12).join(', '))}${miss.length > 12 ? '…' : ''}</span>` : ''}`;
  });
  const pkN = () => { const n = $('#vcPkN'); if (n) n.textContent = picked.size; };
  const pickedWords = () => { const ws = all.filter(w => picked.has(vk(w))); if (!ws.length) toast('Hãy tích chọn ít nhất một từ'); return ws; };
  $('#vcPkAll')?.addEventListener('click', () => { shown.forEach(w => picked.add(vk(w))); drawBank(); });
  $('#vcPkNone')?.addEventListener('click', () => { picked.clear(); drawBank(); });
  $('#vcPkMove')?.addEventListener('click', () => {
    const g = $('#vcPkGrp').value.trim(); if (!g) { toast('Hãy gõ hoặc chọn tên nhóm'); $('#vcPkGrp').focus(); return; }
    const ws = pickedWords(); if (!ws.length) return;
    undoable(`Đã chuyển ${wp.nIds(ws)} từ vào nhóm “${g}”`, () => setGrp(ws, g), drawBank); picked.clear(); drawBank();
  });
  $('#vcPkUn')?.addEventListener('click', () => { const ws = pickedWords(); if (!ws.length) return; undoable(`Đã bỏ nhóm cho ${wp.nIds(ws)} từ`, () => setGrp(ws, ''), drawBank); picked.clear(); drawBank(); });
  $('#vcPkCatMove')?.addEventListener('click', () => {
    const c = $('#vcPkCat').value.trim(); if (!c) { toast('Hãy gõ hoặc chọn tên mục lớn'); $('#vcPkCat').focus(); return; }
    const ws = pickedWords(); if (!ws.length) return;
    undoable(`Đã chuyển ${wp.nIds(ws)} từ vào mục “${c}”`, () => setCat(ws, c), drawBank); picked.clear(); drawBank();
  });
  $('#vcPkCard')?.addEventListener('click', () => { const ws = pickedWords(); if (ws.length) toDeckDialog(lang, wp.uniqById(ws), () => { picked.clear(); drawBank(); }); });
  $('#vcPkCatUn')?.addEventListener('click', () => { const ws = pickedWords(); if (!ws.length) return; undoable(`Đã bỏ mục cho ${wp.nIds(ws)} từ`, () => setCat(ws, ''), drawBank); picked.clear(); drawBank(); });
  $('#vcPkDel')?.addEventListener('click', async () => { const ws = wp.uniqById(pickedWords()), nm = ws.filter(w => wp.hasMore(store.get('wwords', w.id))).length; if (!ws.length) return; const W = await import('./wipe.js'), o = await W.askWipe(ws, { note: nm ? `⚠ ${nm} từ trong số này còn nằm ở mục / nhóm khác: xóa thì mất ở mọi chỗ. Chỉ muốn bỏ khỏi chỗ đang chọn thì bấm Hủy rồi dùng “↩ Bỏ mục” hoặc “↩ Bỏ nhóm”.` : '' }); if (!o) return; W.wipe(ws, o, drawBank); picked.clear(); drawBank(); });
  $('.wvl', root).onclick = async e => {
    if (F.pick && !e.target.closest('[data-a]')) { // đang chọn nhiều: chạm vào thẻ là tích / bỏ tích
      const h = e.target.closest('[data-hc],[data-hg]');
      if (h) { const ws = shown.filter(x => h.dataset.hg != null ? pairKey(x) === h.dataset.hg : encodeURIComponent(x.cat || '') === h.dataset.hc), off = ws.every(x => picked.has(vk(x))); ws.forEach(x => off ? picked.delete(vk(x)) : picked.add(vk(x))); redraw(); return; }
      const card = e.target.closest('[data-vk]'); if (!card) return; const id = card.dataset.vk, on = !picked.has(id);
      if ((F.range || e.shiftKey) && anchor && anchor !== id) { // chọn cả đoạn từ anchor đến từ vừa chạm
        const a = shown.findIndex(x => vk(x) === anchor), b = shown.findIndex(x => vk(x) === id);
        if (a >= 0 && b >= 0) { const [s, t] = a < b ? [a, b] : [b, a]; shown.slice(s, t + 1).forEach(x => picked.add(vk(x))); toast(`Đã chọn ${t - s + 1} từ liên tiếp`); anchor = F.range ? null : id; redraw(); return; }
      }
      anchor = on || !F.range ? id : null; const rh = $('#vcPkRh'); if (rh) rh.textContent = anchor ? 'Đã đánh dấu từ đầu. Chạm từ cuối để chọn cả đoạn.' : 'Chạm từ đầu tiên, rồi chạm từ cuối cùng của đoạn cần chọn.';
      on ? picked.add(id) : picked.delete(id); card.classList.toggle('on', on); const ck = card.querySelector('.vc-ck'); if (ck) ck.checked = on; pkN(); return;
    }
    const b = e.target.closest('[data-a]'); if (!b) return; const rowEl = b.closest('[data-id]'), id = rowEl.dataset.id, w = store.get('wwords', id); if (!w) return;
    const at = shown.find(x => vk(x) === rowEl.dataset.vk) || w; // chỗ của dòng đang bấm
    if (b.dataset.a === 'unfix' || b.dataset.a === 'unrev') { store.put('wwords', id, { [b.dataset.a === 'unfix' ? 'fix' : 'rev']: false }); drawBank(); }
    else if (b.dataset.a === 'say') say(w.word, bcp);
    else if (b.dataset.a === 'edit') { editId = id; editAt = { cat: at.cat || '', group: at.group || '' }; drawBank(); scrollTo(0, 0); $('#vfWord')?.focus(); }
    else if (b.dataset.a === 'card') toDeckDialog(lang, [{ ...w, id }]);
    else if (b.dataset.a === 'del') {
      const ps = wp.placesOf(w);
      if (ps.length > 1 && await ask(`“${w.word}” đang nằm ở ${ps.length} chỗ: ${ps.map(wp.label).join(' · ')}.\n\nBạn muốn chỉ bỏ khỏi “${wp.label(at)}” (vẫn giữ ở các chỗ còn lại), hay xóa hẳn từ này?`, { ok: 'Chỉ bỏ khỏi chỗ này', cancel: 'Xóa hẳn…', danger: false })) { undoable(`Đã bỏ “${w.word}” khỏi ${wp.label(at)}`, () => wp.setPlace(id, at, { cat: '' }), redraw); redraw(); return; }
      const W = await import('./wipe.js'), o = await W.askWipe([{ ...w, id }], { note: ps.length > 1 ? `Từ đang nằm ở ${ps.length} chỗ: xóa thì mất ở mọi chỗ.` : '' });
      if (o) { W.wipe([{ ...w, id }], o, redraw); redraw(); }
    }
  };
  if (adding || ed) wireForm(lang);
}
// bảng tạo / sửa mục lớn: đặt tên rồi tích các nhóm đưa vào mục (một nhóm chỉ thuộc một mục)
const cpKey = w => encodeURIComponent(w.cat || '') + '/' + (w.group ? 'g' + encodeURIComponent(w.group) : '-'); // khóa dòng trong bảng mục lớn
function catPanelHtml(all) {
  const cur = catEdit.orig, m = new Map(); // mỗi dòng = một nhóm trong một mục (nhóm trùng tên ở hai mục là hai dòng riêng)
  for (const w of all) { const id = cpKey(w); if (!m.has(id)) m.set(id, { id, n: w.group || 'Chưa phân nhóm', sys: !w.group, c: w.cat || '', ws: [] }); m.get(id).ws.push(w); }
  const gs = [...m.values()].sort((a, b) => a.sys - b.sys || (a.c !== cur) - (b.c !== cur) || a.n.localeCompare(b.n) || a.c.localeCompare(b.c));
  return `<div class="qcard vc-catpanel"><b>🗃 ${cur ? 'Thêm nhóm vào mục lớn' : 'Tạo mục lớn'}</b>
    <label class="dim">Tên mục lớn<input id="vcCpName" type="text" list="vcCpList" value="${esc(catEdit.name)}" placeholder="Ví dụ: HSK 1, Đời sống, Công việc…"></label>${cm.datalist('vcCpList', getLang(), 'top')}
    <div class="dim">Tích các nhóm muốn đưa vào mục này (nhóm đang ở mục khác sẽ được chuyển sang):</div>
    <div class="vc-cpl">${gs.length ? gs.map(g => { const cs = g.c ? [g.c] : [], on = cur && g.c === cur;
      return `<label class="vc-cpi"><input type="checkbox" value="${esc(g.id)}" ${on ? 'checked' : ''}> <span class="${g.sys ? '' : 'gt'}">${esc(g.n)}</span> <span class="dim">(${g.ws.length})${cs.length && !on ? ` · 🗃 <span class="gt">${esc(cs.join(', '))}</span>` : ''}</span></label>`; }).join('') : '<span class="dim">Kho chưa có nhóm nào: hãy xếp từ vào nhóm trước.</span>'}</div>
    <div class="row"><button class="btn primary" id="vcCpSave">💾 Lưu mục</button><button class="btn" id="vcCpCancel">Hủy</button></div></div>`;
}
function wireCatPanel(all, close) {
  $('#vcCpCancel').onclick = close;
  $('#vcCpSave').onclick = () => {
    const name = $('#vcCpName').value.trim(); if (!name) { toast('Hãy đặt tên cho mục lớn'); $('#vcCpName').focus(); return; }
    const on = new Set($$('.vc-cpl input:checked', root).map(x => x.value)), cur = catEdit.orig, key = cpKey;
    if (!on.size && !cur) { toast('Hãy tích ít nhất một nhóm cho mục này'); return; }
    adopt(getLang(), name);
    let n = 0;
    for (const w of all) {
      if (on.has(key(w))) { if (w.cat !== name) { wp.setPlace(w.id, w, { cat: name }); n++; } } // nhóm được tích: vào mục (kể cả khi vừa đổi tên mục); chỉ đổi chỗ đó của từ
      else if (cur && w.cat === cur) { wp.setPlace(w.id, w, { cat: '' }); n++; } // bỏ tích nhóm đang thuộc mục: đưa ra khỏi mục
    }
    toast(`Đã lưu mục “${name}” (${n} từ thay đổi) ✓`); catEdit = null; F.cat = on.size ? name : ''; F.group = ''; drawBank();
  };
}
function formHtml(w, groups, bcp, cats = []) {
  return `<div class="vc-form"><b>${w.id ? '✏️ Sửa từ' : '＋ Thêm một từ'}</b>
    <div class="row"><label class="dim grow">Từ<input id="vfWord" type="text" lang="${bcp}" value="${esc(w.word || '')}" ${w.id ? 'readonly title="Muốn đổi chữ của từ, hãy xóa rồi thêm lại"' : ''}></label><label class="dim grow">Phiên âm<input id="vfPron" type="text" value="${esc(w.pron || '')}"></label></div>
    <label class="dim">Nghĩa<input id="vfMean" type="text" value="${esc(w.meaning || '')}" placeholder="nhiều nghĩa cách nhau bằng dấu ;"></label>
    <label class="dim">Câu ví dụ (không bắt buộc)<input id="vfSent" type="text" lang="${bcp}" value="${esc(w.sentence || '')}"></label>
    <label class="dim">Nghĩa câu ví dụ (không bắt buộc)<input id="vfSentM" type="text" value="${esc(w.sentMean || '')}"></label>
    <div class="row"><label class="dim grow">Ghi chú (không bắt buộc)<input id="vfNote" type="text" value="${esc(w.note || '')}"></label></div>
    ${w._others?.length ? `<div class="dim vc-also">📌 Đang sửa chỗ <b class="gt">${esc(wp.label(w))}</b>. Từ này cũng nằm ở: <span class="gt">${w._others.map(p => esc(wp.label(p))).join(' · ')}</span> (đổi mục / nhóm ở đây chỉ đổi chỗ này; nghĩa, phiên âm… dùng chung mọi chỗ).</div>` : ''}
    <div class="row"><label class="dim grow">Mục lớn<input id="vfCat" type="text" list="vfCats" value="${esc(w.cat || '')}" placeholder="HSK 1, Đời sống…"></label>${cm.datalist('vfCats', getLang(), 'top', cats)}<label class="dim grow">Nhóm<input id="vfGroup" type="text" list="vfGroups" value="${esc(w.group || '')}" placeholder="Bài 1, Chủ đề…"></label>${cm.datalist('vfGroups', getLang(), 'sub', groups)}</div>
    <div class="row"><button class="btn primary" id="vfSave">${w.id ? 'Lưu thay đổi' : 'Lưu từ'}</button>${w.id ? '' : '<button class="btn" id="vfNext" title="Lưu rồi mở ô trống để thêm từ kế tiếp, giữ nguyên mục lớn và nhóm">＋ Lưu và thêm tiếp</button>'}<button class="btn" id="vfCancel">Hủy</button></div></div>`;
}
function wireForm(lang) {
  $('#vfCancel').onclick = () => { editId = ''; editAt = null; carry = null; drawBank(); };
  $('#vfNext')?.addEventListener('click', () => { const c = $('#vfCat').value.trim(), g = $('#vfGroup').value.trim(); $('#vfSave').click(); if (editId) return; carry = { cat: c, group: g }; editId = '_new'; drawBank(); $('#vfWord')?.focus(); });
  $('#vfSave').onclick = async () => {
    const word = $('#vfWord').value.trim(); if (!word) { toast('Hãy nhập từ'); return; }
    const d = { word, pron: toMarks($('#vfPron').value, word), meaning: $('#vfMean').value, sentence: $('#vfSent').value, sentMean: $('#vfSentM').value, note: $('#vfNote').value, group: $('#vfGroup').value, cat: $('#vfCat').value };
    if (editId && editId !== '_new') { adopt(lang, d.cat); const before = { ...store.get('wwords', editId) }; store.put('wwords', editId, { pron: d.pron.trim(), meaning: d.meaning.trim(), sentence: d.sentence.trim(), sentMean: d.sentMean.trim(), note: d.note.trim(), pm: before.pm ? am.pmPrune({ ...before, meaning: d.meaning.trim() }) : [], fix: false }); /* sửa xong thì bỏ dấu “cần sửa” */ const nl = wl.propagate(editId, before);
      const at = editAt || wp.placesOf(before)[0]; if (at.cat !== d.cat.trim() || at.group !== d.group.trim()) wp.setPlace(editId, at, { cat: d.cat, group: d.group }); /* mục / nhóm: chỉ đổi chỗ đang sửa */ toast(nl ? `Đã lưu thay đổi ✓ (cập nhật ${nl} thẻ / từ Viết chữ liên kết)` : 'Đã lưu thay đổi ✓'); }
    else {
      // từ đã có: không gộp ngầm, cho xem bản cũ và bản vừa gõ rồi để bạn quyết
      const oid = lang + '_' + word, old = store.get('wwords', oid);
      if (old && !old.deleted) {
        const m = addParts(old.meaning, d.meaning), ps = wp.placesOf(old), mv = d.cat.trim() && ps[0].cat && !ps.some(p => p.cat === d.cat.trim() && (!d.group.trim() || !p.group || p.group === d.group.trim())); // gõ mục / nhóm mà từ chưa ở đó (cùng mục mà chưa có nhóm thì chỉ điền nhóm)
        if (m !== (old.meaning || '').trim() || mv) {
          const pl = x => `${x.meaning || '—'}${x.pron ? ' · ' + x.pron : ''} · ${x.where}`, nw = wp.label({ cat: d.cat.trim(), group: d.group.trim() });
          if (!await ask(`“${word}” đã có trong Kho:\n   ${pl({ ...old, where: ps.map(wp.label).join(' · ') })}\nBản bạn vừa gõ:\n   ${pl({ meaning: d.meaning.trim(), pron: d.pron.trim(), where: nw })}\n\nGiữ bản cũ và nối thêm nghĩa mới → ${m || '—'}${mv ? `\n      và đặt từ ở cả “${nw}” (vẫn ở chỗ cũ; vẫn là một từ, một tiến độ ôn)` : ''}?\nHoặc không lưu, mở bản cũ để bạn tự sửa (đổi mục, sửa nghĩa…).`, { ok: 'Giữ bản cũ, nối nghĩa', cancel: 'Mở bản cũ để sửa', danger: false })) {
            editId = oid; editAt = null; carry = null; drawBank(); $('#vfMean')?.focus(); toast('Đây là bản đang có trong Kho: sửa rồi bấm Lưu'); return;
          }
        }
      }
      const r = putWord(lang, d, 'fill', 'both');
      toast(r === 'new' ? 'Đã thêm từ ✓' : r === 'mrg' ? 'Từ này đã có: đã nối thêm nghĩa mới ✓' : r === 'upd' ? 'Từ này đã có: đã bổ sung phần còn thiếu ✓' : 'Từ này đã có sẵn, giống hệt nên không đổi gì');
    }
    editId = ''; editAt = null; carry = null; drawBank();
  };
}

// ---------- nhập nhiều từ ----------
function drawImport() {
  placeDef = 'both'; // mỗi lần mở màn Nhập từ: về mặc định (như nút “Bổ sung ô còn trống”)
  const lang = getLang(), groups = groupsOf(wp.views(wordsOf(lang)));
  root.innerHTML = `${nav('import')}
    <div class="qcard">
      <details class="help"><summary>📖 Cú pháp nhập từ</summary><pre class="mono nw-syn">${esc(SYN)}</pre>
        <p>Mỗi từ một dòng, các cột: <b>từ | phiên âm | nghĩa | câu ví dụ | ghi chú</b>, cách nhau bằng dấu | hoặc Tab (dán thẳng từ Excel, Google Sheets, Quizlet đều được). Chỉ cần <b>từ | nghĩa</b> cũng được: khi đó phiên âm để trống. Câu ví dụ và ghi chú có thể bỏ trống. Muốn kèm nghĩa của câu ví dụ (không bắt buộc) thì viết ngay sau câu, cách bằng “ = ” (có dấu cách hai bên).</p>
        <p>Dòng “<b class="gt">@mục: Tên mục</b>” mở một <b>mục lớn</b>; các nhóm phía dưới thuộc mục đó. Dòng bắt đầu bằng “<b># </b>” (hoặc “@nhóm:”) là tên nhóm cho các từ bên dưới. Nghĩa có nhiều cách hiểu thì cách nhau bằng dấu ; để bài tập gõ từ nhận cả hai. Dòng “T: …” của bài tập cũ cũng nhập được.</p></details>
      <details class="help"><summary>🤖 Nhờ AI lập danh sách từ (prompt)</summary>
        <div class="row"><label class="dim grow">Chủ đề<input id="vpTopic" type="text" placeholder="đồ ăn, du lịch, công việc… (để trống: AI tự chọn)"></label><label class="dim">Số từ <input id="vpN" type="number" min="5" max="100" value="20" style="width:76px"></label><label class="dim">Trình độ <input id="vpLv" type="text" placeholder="HSK2, N4, A2…" style="width:110px"></label></div>
        <div class="row"><label class="dim grow">Mục lớn (không bắt buộc)<input id="vpCat" type="text" list="vpCats" placeholder="để trống: AI tự chia mục nếu cần"></label><datalist id="vpCats">${catsOf(wp.views(wordsOf(lang))).map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
        <textarea id="vpOut" class="mono" rows="9" readonly spellcheck="false"></textarea>
        <div class="row"><button class="btn primary" id="vpCopy">📤 Chép prompt</button><button class="btn" id="vpPaste">📋 Dán kết quả của AI</button></div>
        <div class="dim">Chép prompt → dán vào ChatGPT hoặc Claude → chép kết quả → quay lại bấm “Dán kết quả của AI”.</div></details>
      <label class="dim">Nội dung nhập<textarea id="viText" class="mono" rows="12" spellcheck="false" lang="${langInfo(lang).bcp}" placeholder="Dán danh sách từ theo cú pháp ở trên vào đây…"></textarea></label>
      <div class="row"><label class="dim grow">Mục lớn mặc định (cho các từ chưa có dòng @mục)<input id="viCat" type="text" list="viCats" placeholder="(không bắt buộc)" value="${esc(F.cat && F.cat !== '_none' ? F.cat : '')}"></label>${cm.datalist('viCats', getLang(), 'top', catsOf(wp.views(wordsOf(lang))))}
        <label class="dim grow">Nhóm mặc định (cho các từ chưa có dòng nhóm)<input id="viGroup" type="text" list="viGroups" placeholder="(không bắt buộc)" value="${esc(F.group && F.group !== '_none' ? F.group : '')}"></label>${cm.datalist('viGroups', getLang(), 'sub', groups)}</div>
      <div class="row"><label class="dim grow">🎓 Gắn thẳng vào khóa học<select id="viCrs"><option value="">Không gắn khóa nào</option>${cm.courses(lang).map(c => `<option value="${esc(c.id)}" ${c.id === cm.filter(lang) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="_new">＋ Tạo khóa học mới…</option></select></label></div>
      <div class="dim">Với từ đã có trong kho:</div>
      <div class="seg" id="viMode"><button data-m="fill" class="on">Bổ sung ô còn trống</button><button data-m="over">Ghi đè bằng dữ liệu mới</button><button data-m="skip">Bỏ qua</button></div>
      <label class="dim" id="viPlaceL" style="display:none">📌 Từ đã có nhưng đang ở mục / nhóm khác<select id="viPlace">${PLC.map(([v, t]) => `<option value="${v}" ${placeDef === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${lang === 'zh' ? '<label class="dim"><input type="checkbox" id="viPin" checked> Tự thêm pinyin cho từ chữ Hán chưa có phiên âm (cần mạng)</label>' : ''}
      <div id="viCheck" class="dim"></div><div id="viDups"></div>
      <div class="row"><button class="btn primary" id="viGo">📥 Nhập vào kho</button><button class="btn" id="viFile">📥 Mở file .txt / .csv</button><button class="btn" id="viEx">Chèn ví dụ</button></div>
    </div>
    <div class="qcard" id="viBatch"></div>`;
  bindNav();
  const ta = $('#viText'); let mode = 'fill';
  // khóa học được chọn: từ chưa có mục lớn sẽ vào mục mang tên khóa (mục lớn là thứ gắn được vào khóa)
  const defCat = v => $('#viCat').value.trim() || (v && v !== '_new' ? cm.courseName(v) : '');
  const others = (ws, v) => [...new Set(ws.map(w => w.cat).filter(Boolean))].filter(k => { const c = cm.courseOf('vcat', k, lang); return c && c !== v; });
  const crsInfo = (ws, v) => {
    if (!v || !ws.length) return '';
    const cats = new Set(ws.map(w => w.cat).filter(Boolean)), o = v === '_new' ? [] : others(ws, v), nm = v === '_new' ? 'khóa mới (đặt tên khi bấm Nhập)' : cm.courseName(v);
    return `<div>🎓 Vào khóa <b>${esc(nm)}</b>: ${cats.size ? `${cats.size} mục lớn (${[...cats].slice(0, 4).map(esc).join(', ')}${cats.size > 4 ? '…' : ''})` : 'các từ chưa có mục sẽ vào mục mang tên khóa'}${o.length ? ` · <span class="crs-warn">mục ${o.map(esc).join(', ')} đang thuộc khóa khác, sẽ hỏi trước khi chuyển</span>` : ''}</div>`;
  };
  // ---------- từ trùng: xem từng từ và tự quyết giữ / nối / thay ----------
  // dec: quyết định riêng từng từ (ghi đè lựa chọn chung ở trên); bấm nút chung thì xóa các quyết định riêng
  const z = s => (lang === 'zh' ? zhText(s, 'zh') : s), keyOf = w => z((w.word || '').trim());
  const dec = new Map(), actOf = k => dec.get(k)?.act || mode, placeOf = k => dec.get(k)?.place || placeDef;
  const oldOf = k => { const o = store.get('wwords', lang + '_' + k); return o && !o.deleted ? o : null; };
  const same = (a, b) => norm(a) === norm(b);
  // gom các từ trùng: trùng với Kho, hoặc lặp lại trong chính danh sách dán. Mỗi từ: bản cũ, các bản mới, kết quả dự kiến
  function dupsOf(ws) {
    const by = new Map();
    for (const w of ws) { const k = keyOf(w); if (!k) continue; if (!by.has(k)) by.set(k, []); by.get(k).push(w); }
    const out = [];
    for (const [k, items] of by) {
      const old = oldOf(k); if (!old && items.length < 2) continue;
      // xem trước đúng như lúc lưu (putWord): nghĩa / phiên âm theo cách xử lý, chỗ (mục › nhóm) theo wp.planPlace
      const act = actOf(k), pl = placeOf(k), base = old || items[0], news = old ? items : items.slice(1), bp = wp.placesOf(base), c0 = n => (n.cat || '').trim(), g0 = n => (n.group || '').trim();
      let r = { meaning: base.meaning || '', pron: base.pron || '' }, ps = bp;
      for (const n of news) {
        if (act === 'skip') continue;
        const hasCat = !!ps[0].cat;
        if (act === 'over') { for (const f of ['meaning', 'pron']) if ((n[f] || '').trim()) r[f] = n[f].trim(); if (!hasCat) ps = [{ cat: c0(n) || ps[0].cat, group: g0(n) || ps[0].group }, ...ps.slice(1)]; }
        else {
          if (!hasCat) ps = [{ cat: ps[0].cat || c0(n), group: ps[0].group || g0(n) }, ...ps.slice(1)];
          r.meaning = r.meaning ? addParts(r.meaning, n.meaning) : (n.meaning || '').trim();
          r.pron = r.pron && n.pron && !n.autoPron ? addPron(r.pron, n.pron) : r.pron || (n.pron || '').trim();
        }
        if (hasCat) ps = wp.planPlace(ps, n.cat, n.group, pl);
      }
      r.ps = ps;
      const inPl = n => (!c0(n) && !g0(n)) || bp.some(p => p.cat === c0(n) && p.group === g0(n)); // dòng mới đúng một chỗ từ đang ở
      const diffMean = news.some(n => (n.meaning || '').trim() && !same(n.meaning, base.meaning) && addParts(base.meaning, n.meaning) !== (base.meaning || '').trim());
      const diffCat = !!bp[0].cat && news.some(n => c0(n) && !bp.some(p => p.cat === c0(n)));
      const diffGrp = !diffCat && !!bp[0].cat && news.some(n => c0(n) && g0(n) && !bp.some(p => p.cat === c0(n) && (p.group === g0(n) || !p.group)));
      const ident = news.every(n => same(n.meaning, base.meaning) && pronEq(n.pron, base.pron) && inPl(n));
      out.push({ k, old, base, news, act, pl, r, diffMean, diffCat, diffGrp, ident });
    }
    return out;
  }
  const where = x => { const ps = x.ps || wp.placesOf(x); return ps.map(p => `${p.cat ? '🗃 ' + esc(p.cat) : 'chưa có mục'}${p.group ? ' › ' + esc(p.group) : ''}`).join(' <b>+</b> '); };
  const brief = x => `<b>${esc(x.meaning || '—')}</b>${x.pron ? ` <span class="dim">${esc(x.pron)}</span>` : ''} <span class="dim">· ${where(x)}</span>`;
  const resLine = d => d.act === 'skip' ? `<span class="dim">→ Giữ nguyên bản ${d.old ? 'trong Kho' : 'đầu tiên'}, bỏ ${d.news.length > 1 ? 'các bản' : 'bản'} mới.</span>` : `→ Sau khi nhập: ${brief(d.r)}`;
  const tags = d => [d.ident ? '<span class="vc-chip">giống hệt</span>' : '', d.diffMean ? '<span class="vc-chip">khác nghĩa</span>' : '', d.diffCat ? '<span class="vc-chip">khác mục</span>' : '', d.diffGrp ? '<span class="vc-chip">khác nhóm</span>' : '', d.old ? '' : '<span class="vc-chip">lặp trong danh sách</span>'].join(' ');
  const dupRow = d => `<div class="vi-dup" data-k="${esc(d.k)}">
      <div class="vi-dh"><b class="gt" lang="${langInfo(lang).bcp}">${esc(d.k)}</b> ${tags(d)}</div>
      <div class="vi-dl">${d.old ? '📦 Trong kho' : '① Dòng đầu'}: ${brief(d.base)}</div>
      ${d.news.map((n, i) => `<div class="vi-dl">🆕 Bản mới${d.news.length > 1 ? ' ' + (i + 1) : ''}: ${brief(n)}</div>`).join('')}
      <div class="row vi-dact"><select data-act><option value="fill" ${d.act === 'fill' ? 'selected' : ''}>Giữ bản cũ, nối thêm nghĩa mới</option><option value="over" ${d.act === 'over' ? 'selected' : ''}>Thay bằng bản mới</option><option value="skip" ${d.act === 'skip' ? 'selected' : ''}>Giữ nguyên bản cũ, bỏ bản mới</option></select>${(d.diffCat || d.diffGrp) && d.act !== 'skip' ? `<select data-pl title="Từ đã có ở mục / nhóm khác">${PLC.map(([v, t]) => `<option value="${v}" ${d.pl === v ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}</div>
      <div class="vi-dres">${resLine(d)}</div></div>`;
  let lastWs = [], dupF = 'all', dupN = 60, dupOpen = false;
  const DF = { all: ['Tất cả', () => true], mean: ['Khác nghĩa', d => d.diffMean], cat: ['Khác mục', d => d.diffCat], grp: ['Khác nhóm', d => d.diffGrp], same: ['Giống hệt', d => d.ident], list: ['Lặp trong danh sách', d => !d.old] };
  function drawDups() {
    const box = $('#viDups'), ds = dupsOf(lastWs); if (!box) return;
    if (!ds.length) { box.innerHTML = ''; return; }
    if (!DF[dupF]) dupF = 'all';
    const sh = ds.filter(DF[dupF][1]), list = sh.slice(0, dupN);
    box.innerHTML = `<details class="vi-dupbox" ${dupOpen ? 'open' : ''}><summary>🔍 Xem từng từ trùng (${ds.length}) và tự chọn giữ, nối hay thay</summary>
      <div class="dim">Mỗi từ chỉ có một bản trong Kho, nên với từ trùng bạn chọn: <b>giữ bản cũ và nối nghĩa mới</b>, <b>thay bằng bản mới</b>, hoặc <b>giữ nguyên bản cũ</b>. Không chọn thì theo lựa chọn chung ở trên. <span>Nút đang áp dụng hiện màu cam, có dấu ✓.</span></div>
      <div class="seg" id="viDf">${Object.entries(DF).map(([v, [t, f]]) => { const n = ds.filter(f).length; return n || v === 'all' ? `<button data-f="${v}" class="${dupF === v ? 'on' : ''}">${t} (${n})</button>` : ''; }).join('')}</div>
      <div id="viDbulk"></div>
      <div class="vi-dups">${list.map(dupRow).join('')}</div>
      ${sh.length > list.length ? `<div class="row c"><button class="btn" id="viDMore">▼ Hiện thêm (còn ${sh.length - list.length})</button></div>` : ''}</details>`;
    const dt = $('.vi-dupbox', box); dt.addEventListener('toggle', () => { dupOpen = dt.open; });
    $$('#viDf button', box).forEach(b => { b.onclick = () => { dupF = b.dataset.f; dupN = 60; keepScroll(box, drawDups); }; });
    $('#viDMore', box)?.addEventListener('click', () => { dupN += 100; keepScroll(box, drawDups); });
    drawBulk(); wireRows();
  }
  // hai hàng nút chọn hàng loạt: vẽ lại riêng mỗi khi đổi lựa chọn (kể cả đổi ô chọn của một từ), để nút sáng luôn đúng
  function drawBulk() {
    const el = $('#viDbulk'); if (!el) return;
    const ds = dupsOf(lastWs), sh = ds.filter((DF[dupF] || DF.all)[1]), own = [...dec.keys()].filter(k => ds.some(d => d.k === k)).length;
    const plSh = sh.filter(d => (d.diffCat || d.diffGrp) && d.act !== 'skip'); // chỉ từ còn được nhập mới cần chọn chỗ
    // nút đang áp cho MỌI từ đang lọc thì tô sáng; các từ chọn khác nhau thì không nút nào sáng, ghi “đang lẫn”
    const onBtn = (k, v, t, on) => `<button class="btn${on ? ' on' : ''}" data-${k}="${v}" aria-pressed="${on}">${on ? '<span aria-hidden="true">✓ </span>' : ''}${t}</button>`; // ✓ để riêng: chữ trên nút vẫn khớp bản dịch
    const mixNote = vs => (new Set(vs).size > 1 ? '<span class="dim vi-mix">(đang lẫn: mỗi từ chọn khác nhau)</span>' : '');
    el.innerHTML = `<div class="row vi-dbulk"><span class="dim">Cho ${sh.length} từ đang lọc:</span>${[['fill', 'Giữ cũ + nối nghĩa'], ['over', 'Thay bằng bản mới'], ['skip', 'Giữ nguyên bản cũ']].map(([v, t]) => onBtn('bulk', v, t, sh.length && sh.every(d => d.act === v))).join('')}${mixNote(sh.map(d => d.act))}${own ? `<button class="btn" data-bulk="reset" title="Bỏ các lựa chọn riêng của từng từ">↺ Theo lựa chọn chung (${own} từ đang chọn riêng)</button>` : ''}</div>
      ${plSh.length ? `<div class="row vi-dbulk"><span class="dim">Chỗ của ${plSh.length} từ đã ở mục / nhóm khác:</span>${PLC.map(([v, t]) => onBtn('bpl', v, t, plSh.every(d => d.pl === v))).join('')}${mixNote(plSh.map(d => d.pl))}</div>` : ''}`;
    $$('[data-bulk]', el).forEach(b => { b.onclick = () => { const a = b.dataset.bulk; for (const d of sh) { if (a === 'reset') dec.delete(d.k); else dec.set(d.k, { ...dec.get(d.k), act: a }); } refresh(); }; });
    $$('[data-bpl]', el).forEach(b => { b.onclick = () => { for (const d of sh) if (d.diffCat || d.diffGrp) dec.set(d.k, { ...dec.get(d.k), place: b.dataset.bpl }); refresh(); }; });
  }
  function wireRows() {
    $$('#viDups .vi-dup').forEach(row => {
      const k = row.dataset.k, upd = () => { summary(); drawBulk(); const d = dupsOf(lastWs).find(x => x.k === k); if (!d) return; const n = document.createElement('div'); n.innerHTML = dupRow(d); row.replaceWith(n.firstElementChild); wireRows(); };
      const s = $('[data-act]', row); if (s) s.onchange = () => { dec.set(k, { ...dec.get(k), act: s.value }); upd(); };
      const c = $('[data-pl]', row); if (c) c.onchange = () => { dec.set(k, { ...dec.get(k), place: c.value }); upd(); };
    });
  }
  function summary() {
    const v = $('#viCrs').value, ws = lastWs, ds = dupsOf(ws), have = ds.filter(d => d.old).length;
    const g = new Set(ws.map(w => (w.cat || '') + '\u0001' + w.group).filter(x => !x.endsWith('\u0001'))), k = new Set(ws.map(w => w.cat).filter(Boolean));
    const mg = ds.filter(d => d.act === 'fill' && d.diffMean).length, keep = ds.filter(d => d.act === 'skip' && !d.ident).length, over = ds.filter(d => d.act === 'over' && !d.ident).length;
    const ec = ds.filter(d => (d.diffCat || d.diffGrp) && d.act !== 'skip'), bothN = ec.filter(d => d.pl === 'both').length, mvN = ec.filter(d => d.pl === 'move').length, stay = ec.filter(d => d.pl === 'keep').length;
    $('#viCheck').innerHTML = ws.length ? `<span class="ok">✓ ${ws.length} từ</span> · ${ws.filter(w => w.pron).length} có phiên âm · ${ws.filter(w => w.sentence).length} có ví dụ${ws.some(w => w.sentMean) ? ` (${ws.filter(w => w.sentMean).length} có nghĩa câu)` : ''}${k.size ? ` · ${k.size} mục` : ''}${g.size ? ` · ${g.size} nhóm` : ''} · ${have} từ đã có trong kho${ds.length > have ? ` · ${ds.length - have} từ lặp trong danh sách` : ''}`
      + (mg ? `<div>🔀 ${mg} từ trùng chữ nhưng khác nghĩa: giữ bản cũ và nối thêm nghĩa mới sau dấu “;”.</div>` : '')
      + (over ? `<div class="crs-warn">♻️ ${over} từ sẽ bị thay bằng bản mới (nghĩa, phiên âm cũ mất).</div>` : '')
      + (keep ? `<div>✋ ${keep} từ giữ nguyên bản cũ, bỏ bản mới.</div>` : '')
      + (bothN ? `<div>📌 ${bothN} từ đã có ở mục / nhóm khác: đặt ở cả chỗ mới, vẫn giữ chỗ cũ (vẫn là một từ, một nghĩa, một tiến độ ôn).</div>` : '')
      + (mvN ? `<div>📦 ${mvN} từ đang ở mục / nhóm khác sẽ chuyển sang chỗ mới (bỏ chỗ cũ).</div>` : '')
      + (stay ? `<div class="crs-warn">${stay} từ đã có ở mục / nhóm khác sẽ chỉ giữ ở chỗ cũ, không vào chỗ mới. Đổi ở ô “📌 Từ đã có nhưng đang ở mục / nhóm khác” bên trên, hoặc chọn riêng từng từ trong “Xem từng từ trùng”.</div>` : '')
      + (ds.length ? '<div class="dim">Mở “🔍 Xem từng từ trùng” bên dưới để xem trùng thế nào và tự quyết từng từ.</div>' : '')
      + crsInfo(ws, v) + (lastErr.length ? `<div class="bad">${lastErr.length} dòng chưa có nghĩa (vẫn nhập, bạn bổ sung sau):</div>` + lastErr.slice(0, 6).map(e => `<div class="bad">${esc(e.msg)}</div>`).join('') : '') : 'Chưa có từ nào.';
    $('#viPlaceL').style.display = ws.length && mode !== 'skip' && ds.some(d => d.diffCat || d.diffGrp) ? '' : 'none'; // không dùng hidden: label.dim có display riêng nên hidden không ẩn được
  }
  let lastErr = [], tDup = 0;
  const refresh = () => { summary(); drawDups(); };
  const check = () => {
    const p = parseVocab(ta.value, $('#viGroup').value, defCat($('#viCrs').value)); lastWs = p.words; lastErr = p.errors;
    summary(); clearTimeout(tDup); tDup = setTimeout(drawDups, 250); // gõ liên tục thì chờ dừng tay mới vẽ lại danh sách trùng
  };
  ta.addEventListener('input', check); $('#viGroup').addEventListener('input', check); $('#viCat').addEventListener('input', check); $('#viCrs').addEventListener('change', check);
  $('#viPlace').addEventListener('change', e => { placeDef = e.target.value; for (const [k, d] of dec) { delete d.place; if (!d.act) dec.delete(k); } refresh(); }); // ô chung: áp cho mọi từ, bỏ lựa chọn riêng về chỗ
  check(); drawBatches(lang);
  $$('#viMode button', root).forEach(b => { b.onclick = () => { mode = b.dataset.m; $$('#viMode button', root).forEach(x => x.classList.toggle('on', x === b)); for (const [k, d] of dec) { delete d.act; if (!d.place) dec.delete(k); } refresh(); }; }); // nút chung: áp cho mọi từ, bỏ lựa chọn riêng
  const refreshP = () => { $('#vpOut').value = vocabBankPrompt({ lang, topic: $('#vpTopic').value.trim(), n: Math.max(5, Math.min(100, +$('#vpN').value || 20)), level: $('#vpLv').value.trim(), cat: $('#vpCat').value.trim() }); }; $('#vpTopic').addEventListener('input', refreshP); $('#vpCat').addEventListener('input', refreshP); $('#vpN').addEventListener('input', refreshP); $('#vpLv').addEventListener('input', refreshP); refreshP();
  $('#vpCopy').onclick = async () => { refreshP(); try { await navigator.clipboard.writeText($('#vpOut').value); toast('Đã chép prompt ✓'); } catch { $('#vpOut').select(); document.execCommand?.('copy'); toast('Đã chọn sẵn prompt: nhấn Ctrl+C để chép'); } };
  $('#vpPaste').onclick = async () => { let t = ''; try { t = (await navigator.clipboard.readText()).trim(); } catch { /* bị chặn */ } if (!t) { toast('Chưa đọc được bộ nhớ tạm: hãy dán (Ctrl+V) kết quả vào ô nội dung'); return; } ta.value = (ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n\n' : '') + t.replace(/^```\w*\n?|\n?```$/g, '').trim(); check(); toast('Đã dán vào ô nội dung ✓'); };
  $('#viEx').onclick = async () => { if (!ta.value.trim() || await ask('Thay nội dung đang có bằng ví dụ?')) { ta.value = sampleFor(lang); check(); } };
  $('#viFile').onclick = () => pickFile('.txt,.csv,text/plain,text/csv').then(async ([f]) => { if (f) { let t = await f.text(); if (/\.csv$/i.test(f.name)) t = t.replace(/^﻿/, '').split(/\r?\n/).map(l => l.replace(/"([^"]*)"/g, (m, s) => s.replace(/,/g, '\u0001')).split(',').map(c => c.replace(/\u0001/g, ',').trim()).join(' | ')).join('\n'); ta.value = t.replace(/^﻿/, ''); check(); } });
  $('#viGo').onclick = async () => {
    if (!parseVocab(ta.value, $('#viGroup').value, $('#viCat').value).words.length) { toast('Chưa có từ nào để nhập'); return; }
    const rec = batchRec(lang); let made = '';
    let v = $('#viCrs').value;
    if (v === '_new') {
      const name = (prompt('Tên khóa học mới (ví dụ: HSK 1):') || '').trim(); if (!name) return;
      const ex = cm.courses(lang).find(c => c.name.trim().toLowerCase() === name.toLowerCase());
      v = ex ? ex.id : uid(); if (!ex) { store.put('folders', v, { name, lang, parent: '', created: Date.now() }); made = v; }
    }
    const p = parseVocab(ta.value, $('#viGroup').value, defCat(v));
    if (v) { // gắn mục lớn vào khóa trước khi lưu từ, để từ hiện ngay trong khóa đó
      const o = others(p.words, v), move = o.length && await ask(`Mục ${o.join(', ')} đang thuộc khóa ${[...new Set(o.map(k => cm.courseName(cm.courseOf('vcat', k, lang))))].join(', ')}.\nChuyển cả mục sang khóa “${cm.courseName(v)}”? (Chọn “Giữ ở khóa cũ” nếu không muốn đổi.)`, { ok: 'Chuyển cả mục', cancel: 'Giữ ở khóa cũ', danger: false });
      for (const k of new Set(p.words.map(w => w.cat).filter(Boolean))) { const c = cm.courseOf('vcat', k, lang); if (!c || (c !== v && move)) { rec.cat(k, c); cm.set('vcat', k, lang, { course: v }); } }
      if (cm.filter(lang) && cm.filter(lang) !== v) cm.setFilter(lang, v); // đang lọc khóa khác thì chuyển sang khóa vừa nhập, không thì từ mới bị ẩn
    }
    const z = s => (lang === 'zh' ? zhText(s, 'zh') : s); p.words.forEach(w => { w.word = z(w.word); w.sentence = z(w.sentence); });
    let pn = 0; if ($('#viPin')?.checked) { try { pn = await autoPinyin(p.words); } catch { toast('Không tải được thư viện pinyin (cần mạng): đã nhập mà chưa thêm pinyin', 3500); } }
    const ec = dupsOf(p.words).filter(d => (d.diffCat || d.diffGrp) && d.act !== 'skip'), nMv = ec.filter(d => d.pl === 'move').length, nBoth = ec.filter(d => d.pl === 'both').length;
    const c = { new: 0, upd: 0, mrg: 0, same: 0, skip: 0 }; noAdopt = !v; try { for (const w of p.words) { const k = keyOf(w), id = lang + '_' + (w.word || '').trim(), o = store.get('wwords', id), before = o && !o.deleted ? { ...o } : null, r = putWord(lang, w, actOf(k), placeOf(k)); if (r) c[r]++; rec.note(id, before, r); } } finally { noAdopt = false; }
    if (!v && cm.filter(lang)) cm.setFilter(lang, ''); // không gắn khóa: bỏ lọc khóa để thấy các từ vừa nhập
    const bt = rec.done({ total: p.words.length, crs: v || '', crsName: v ? cm.courseName(v) : '', made, cats0: [...new Set(p.words.map(w => w.cat).filter(Boolean))].slice(0, 6) });
    toast(`Đã nhập: ${c.new} từ mới${c.upd ? `, cập nhật ${c.upd}` : ''}${c.mrg ? `, nối thêm nghĩa cho ${c.mrg} từ trùng chữ` : ''}${nBoth ? `, đặt ${nBoth} từ ở cả chỗ mới` : ''}${nMv ? `, chuyển ${nMv} từ sang chỗ mới` : ''}${c.skip + c.same ? `, bỏ qua ${c.skip + c.same} từ đã có` : ''}${pn ? ` · thêm pinyin cho ${pn} từ` : ''}${v ? ` · vào khóa ${cm.courseName(v)}` : ''}${bt ? ' · Nhập nhầm thì hoàn tác cả đợt ở tab Nhập từ → Đợt nhập gần đây' : ''}`, 6000);
    justB = bt ? bt.id : ''; view = 'bank'; F.cat = ''; F.group = ''; F.q = ''; F.sort = 'new'; render(root);
  };
}

// ---------- bài tập từ vựng ----------
function drawSetup() {
  const lang = getLang(), all = wordsOf(lang), nWeak = all.filter(weak).length, week = Date.now() - 7 * 864e5, nNew = all.filter(w => (w.created || 0) > week).length;
  const withMeaning = all.filter(w => w.meaning).length;
  const V = wp.views(all); // từ ở nhiều chỗ: có mặt ở mọi mục / nhóm của nó (mỗi bài vẫn hỏi mỗi từ một lần)
  const tree = VS.sourceTree(V, all, VS.all(lang)); // cây: mục lớn → nhóm con thụt vào → mục con “Từ hay sai”; nhóm chưa thuộc mục nào ở cuối “Chưa xếp mục”
  T.group = VS.upgrade(tree, T.group); // lựa chọn cũ (tên nhóm trần) chuyển sang mã của cây
  // Sổ thẻ: '_d:*' = toàn bộ thẻ từ, '_d:<mã thư mục>' (gồm cả nhóm con), '_d:_none' = thẻ chưa xếp thư mục
  const cw = vp.cardWords(lang), dopts = [{ v: '_d:*', t: 'Toàn bộ sổ thẻ', ws: cw }, ...decks.list(lang).map(d => ({ v: '_d:' + d.id, t: (d.depth ? '└ ' : '') + d.n, ws: cw.filter(w => vp.inDeck(w, d.id)) })), { v: '_d:_none', t: 'Chưa xếp thư mục', ws: cw.filter(w => !w.deck) }].filter(o => o.ws.length);
  if (T.group && !['_weak', '_new', '_none'].includes(T.group) && !(T.group.startsWith('_d:') ? dopts.some(o => o.v === T.group) : VS.pick(tree, T.group))) T.group = '';
  const seg = (id, cur, items) => `<div class="seg" id="${id}">${items.map(([v, t]) => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  root.innerHTML = `${nav('test')}
    <div class="qcard"><b>✍️ Làm bài tập từ vựng</b>
      <div class="dim">${all.length} từ trong kho · ${withMeaning} từ có nghĩa dùng được cho bài tập${cw.length ? ` · ${cw.length} thẻ từ trong Sổ thẻ` : ''}</div>
      <label class="dim">Lấy từ<select id="vsGroup"><option value="">Tất cả từ (${all.length})</option>${tree.map(o => `<option value="${esc(o.v)}" ${T.group === o.v ? 'selected' : ''}>${esc(VS.label(o))}</option>`).join('')}${nWeak ? `<option value="_weak" ${T.group === '_weak' ? 'selected' : ''}>Từ hay sai (${nWeak})</option>` : ''}${nNew ? `<option value="_new" ${T.group === '_new' ? 'selected' : ''}>Từ mới thêm 7 ngày qua (${nNew})</option>` : ''}${dopts.length ? `<optgroup label="🗂 Sổ thẻ">${dopts.map(o => `<option value="${esc(o.v)}" ${T.group === o.v ? 'selected' : ''}>${o.v === '_d:*' ? '🗂' : o.v === '_d:_none' ? '📭' : '📇'} ${esc(o.t)} (${o.ws.length})</option>`).join('')}</optgroup>` : ''}</select></label>
      <div id="vsSub"></div>
      <div class="dim">Cách chọn từ</div>${seg('vsPickM', T.pickM, [['smart', '📈 Ưu tiên từ cần ôn'], ['rand', '🎲 Ngẫu nhiên']])}
      <div class="dim" id="vsPickH"></div>
      <label class="dim">Số câu <select id="vsCount">${[10, 20, 30, 50, 0].map(n => `<option value="${n}" ${T.count === n ? 'selected' : ''}>${n ? n : 'Tất cả'}</option>`).join('')}</select></label>
      <div class="dim">Dạng bài</div>${seg('vsForm', T.form, [['mc', '🔘 Trắc nghiệm 4 ý'], ['type', '⌨️ Gõ từ'], ...(lang === 'zh' ? [['py', '🔤 Gõ phiên âm']] : []), ...(canWrite(lang) ? [['write', '✍️ Viết chữ']] : []), ['mix', '🔀 Trộn tất cả']])}
      <div class="dim">Chiều hỏi</div>${seg('vsDir', T.dir, [['w2m', 'Từ → Nghĩa'], ['m2w', 'Nghĩa → Từ'], ['mix', '🔀 Trộn']])}
      <div class="dim" id="vsHint"></div>
      <label class="dim"><input type="checkbox" id="vsHintOn" ${T.hint ? 'checked' : ''}> Hiện phiên âm gợi ý khi hỏi “Từ → Nghĩa”</label>
      <label class="dim"><input type="checkbox" id="vsAcc" ${T.accept ? 'checked' : ''}> Khi gõ từ, chấp nhận gõ phiên âm (không dấu) thay cho chữ gốc</label>
      <div class="row"><button class="btn primary big" id="vsGo">▶ Bắt đầu</button></div></div>`;
  bindNav();
  const subTools = () => { // mục con “Từ hay sai”: đổi tên / xóa (xóa chỉ gỡ danh sách, từ vẫn ở Kho)
    const v = $('#vsGroup').value, s = v.startsWith('_s:') ? VS.get(v.slice(3)) : null, h = $('#vsSub');
    h.innerHTML = s ? `<div class="dim vs-subnote">⚠ Mục con là danh sách tham chiếu tới ${s.ids.length} từ đã có trong Kho, không tạo từ mới.</div><div class="row"><button class="btn" data-sub="ren">✏️ Đổi tên</button><button class="btn" data-sub="del">🗑 Xóa mục con</button></div>` : '';
    $$('[data-sub]', h).forEach(b => { b.onclick = () => (b.dataset.sub === 'ren' ? VS.rename(s.id, () => render(root)) : VS.remove(s.id, () => { if (T.group === v) { T.group = ''; saveSetup(); } render(root); })); });
  };
  $('#vsGroup').addEventListener('change', subTools); subTools();
  const hint = () => { $('#vsHint').textContent = T.form === 'py' ? `Hiện chữ Hán và nghĩa, bạn gõ PHIÊN ÂM (${PY_HINT}) rồi nhấn Enter; sai thanh là tính sai. Từ chưa ghi phiên âm đủ thanh sẽ chuyển sang gõ từ. Chiều hỏi không áp dụng cho dạng này.` : T.form === 'mc' ? 'Mỗi câu có 4 đáp án, bấm hoặc nhấn phím 1–4.' : T.form === 'type' ? 'Gõ đáp án rồi nhấn Enter. Hỏi “Từ → Nghĩa” thì gõ nghĩa (nhận nhiều nghĩa cách nhau bằng ;, châm chước gõ sai một chữ); hỏi “Nghĩa → Từ” thì gõ từ.' : T.form === 'write' ? 'Hiện nghĩa và phiên âm, bạn viết chữ vào ô theo đúng thứ tự nét rồi bấm Nộp. Đạt từ 70 điểm; Gợi ý trừ điểm, Xem nét thì chữ đó tối đa 40. Từ không có chữ Hán / kana hoặc dài quá 6 chữ sẽ chuyển sang gõ từ.' : canWrite(lang) ? 'Mỗi câu ngẫu nhiên là trắc nghiệm, gõ từ hoặc viết chữ.' : 'Mỗi câu ngẫu nhiên là trắc nghiệm hoặc gõ từ.'; };
  hint();
  const pickH = () => { $('#vsPickH').textContent = T.pickM === 'smart' ? 'Hay hỏi từ chưa làm bao giờ, từ hay sai và từ lâu chưa gặp; từ vừa làm đúng sẽ ít bị hỏi lại.' : 'Bốc ngẫu nhiên, mọi từ có cơ hội như nhau.'; };
  pickH();
  for (const [id, key] of [['vsForm', 'form'], ['vsDir', 'dir'], ['vsPickM', 'pickM']]) $$('#' + id + ' button', root).forEach(b => { b.onclick = () => { T[key] = b.dataset.v; saveSetup(); $$('#' + id + ' button', root).forEach(x => x.classList.toggle('on', x === b)); hint(); pickH(); }; });
  $('#vsGo').onclick = () => {
    Object.assign(T, { group: $('#vsGroup').value, count: +$('#vsCount').value, hint: $('#vsHintOn').checked, accept: $('#vsAcc').checked }); saveSetup();
    if (T.group.startsWith('_d:')) { const o = dopts.find(x => x.v === T.group); start(o ? o.ws : [], cw); return; }
    let ws = all.filter(w => w.meaning); if (T.group.startsWith('_c:')) ws = ws.filter(w => wp.inCatAny(w, T.group.slice(3))); else if (T.group.startsWith('_g:') || T.group.startsWith('_s:') || T.group === '_nocat') { const o = VS.pick(tree, T.group), ids = new Set((o?.ws || []).map(x => x.id)); ws = ws.filter(w => ids.has(w.id)); } else if (T.group === '_weak') ws = ws.filter(weak); else if (T.group === '_new') ws = ws.filter(w => (w.created || 0) > week);
    start(ws, all);
  };
}
// dạng viết chữ theo nét (chỉ tiếng Trung, tiếng Nhật): dùng chung bộ viết với dạng VN của Bài tập
const canWrite = lang => EP.STROKE_LANGS?.includes(lang);
const WR = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const writable = w => { const ch = [...String(w.word || '')].filter(c => !/\s/.test(c)); return canWrite(w.lang || 'zh') && ch.length && ch.length <= 6 && ch.every(c => WR.test(c) || /[\p{P}\p{S}]/u.test(c)) && ch.some(c => WR.test(c)); };
function distractors(w, dir, pool) {
  const key = x => (dir === 'w2m' ? x.meaning : x.word), seen = new Set([norm(key(w))]), cand = pool.filter(x => x.id !== w.id && key(x));
  const same = shuf(cand.filter(x => (x.group || '') === (w.group || ''))), rest = shuf(cand.filter(x => (x.group || '') !== (w.group || ''))), out = [];
  for (const x of [...same.slice(0, 2), ...rest, ...same.slice(2)]) { const k = norm(key(x)); if (!k || seen.has(k)) continue; seen.add(k); out.push(key(x)); if (out.length === 3) break; }
  return out.length === 3 ? out : null;
}
function makeQs(words, pool) {
  return (T.pickM === 'rand' ? shuf(words).slice(0, T.count || words.length) : vp.smartPick(words, T.count)).map(w => {
    const dir = T.dir === 'mix' ? (Math.random() < 0.5 ? 'w2m' : 'm2w') : T.dir; const wOk = writable(w), pOk = (w.lang || 'zh') === 'zh' && askable(w.word, w.pron), forms = ['mc', 'type', ...(wOk ? ['write'] : []), ...(pOk ? ['py'] : [])];
    let form = T.form === 'mix' ? forms[Math.floor(Math.random() * forms.length)] : T.form, opts = null;
    if (form === 'write') { if (wOk) return { w, dir: 'm2w', form, opts: null, st: null }; form = 'type'; } // từ không viết được (không có chữ Hán / kana, hoặc quá dài): chuyển sang gõ từ
    if (form === 'py') { if (pOk) return { w, dir: 'py', form, opts: null }; form = 'type'; }
    if (form === 'mc') { const d = distractors(w, dir, pool); if (d) opts = shuf([dir === 'w2m' ? w.meaning : w.word, ...d]); else form = 'type'; } // quá ít từ để ghép đủ 4 đáp án: câu này chuyển sang gõ từ
    return { w, dir, form, opts };
  });
}
function start(words, pool) {
  if (!words.length) { toast('Chưa có từ nào (có nghĩa) trong phần đã chọn'); return; }
  const qs = makeQs(words, pool); if (!qs.length) return;
  run = { qs, i: 0, res: [], answered: false, pool, done: false, src: T.group }; view = 'run'; drawQ();
}
function drawQ() {
  const r = run, q = r.qs[r.i], bcp = langInfo(q.w.lang || 'zh').bcp, w = q.w, ok = r.res.filter(x => x.ok).length;
  const py = q.form === 'py';
  const prompt = q.form === 'write' ? '' : py ? `<div class="vq-main gt" lang="${bcp}">${esc(w.word)}</div><div class="vq-pron dim">${esc(am.mainMean(w) || '')}</div>` : q.dir === 'w2m' ? `<div class="vq-main gt" lang="${bcp}">${esc(w.word)}</div>${T.hint && w.pron ? `<div class="vq-pron dim">${esc(toMarks(w.pron, w.word))}</div>` : ''}` : `<div class="vq-main vq-mean">${esc(am.mainMean(w))}${am.icon(w.lang || 'zh', w.word, am.mainMean(w))}</div>`;
  const zh = (w.lang || 'zh') === 'zh';
  const dirLbl = py ? `Gõ PHIÊN ÂM (${PY_HINT}), không gõ chữ Hán` : q.dir === 'w2m' ? 'Chọn / gõ NGHĨA của từ' : q.form === 'type' && zh ? `Gõ CHỮ HÁN có nghĩa${T.accept ? ' (hoặc phiên âm)' : ''}` : 'Chọn / gõ TỪ có nghĩa';
  root.innerHTML = `<div class="vq-top"><button class="btn" id="vqExit">✕ Thoát</button><progress max="${r.qs.length}" value="${r.i}"></progress><span class="dim">Câu ${r.i + 1}/${r.qs.length} · ✓ ${ok}</span></div>
    <div class="qcard vq" data-form="${q.form}">${qsave.btnHtml(qsave.isSaved(w.lang || getLang(), qsave.fromVocab(q)))}<div class="dim">${q.form === 'mc' ? '🔘 Trắc nghiệm' : q.form === 'write' ? '✍️ Viết chữ' : py ? '🔤 Gõ phiên âm' : '⌨️ Gõ từ'} · ${q.form === 'write' ? 'Viết TỪ có nghĩa' : dirLbl}</div>
      ${prompt}<div class="row c"><button class="btn" id="vqSay" title="Nghe từ" ${py ? 'hidden' : ''}>🔊 Nghe từ</button></div>
      ${q.form === 'mc' ? `<div class="vq-opts">${q.opts.map((o, k) => `<button class="btn vq-o" data-k="${k}"><i>${k + 1}</i><span class="${q.dir === 'm2w' ? 'gt' : ''}" ${q.dir === 'm2w' ? `lang="${bcp}"` : ''}>${esc(o)}</span></button>`).join('')}</div>`
        : q.form === 'write' ? `<div class="vnhost"></div><div class="row c"><button class="btn" id="vqDk" title="Không biết: tính là sai và xem đáp án">Không biết</button></div>`
        : `<div class="row"><input id="vqIn" class="vq-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ${q.dir === 'm2w' ? `lang="${bcp}"` : ''} placeholder="${py ? 'Gõ phiên âm, ví dụ ni3 hao3' : q.dir === 'm2w' ? (zh ? 'Gõ chữ Hán…' : 'Gõ từ…') : 'Gõ nghĩa…'}"><button class="btn primary" id="vqCheck">Kiểm tra</button><button class="btn" id="vqDk" title="Không biết: tính là sai và xem đáp án">Không biết</button></div>`}
      <div id="vqFb"></div><div class="row c"><button class="btn primary big" id="vqNext" hidden>Tiếp →</button></div></div>`;
  r.answered = false; $('#vqExit').onclick = exitRun;
  qsave.wire($('.qcard', root), w.lang || getLang(), () => qsave.fromVocab(q), 'Kho từ vựng');
  const speak = () => say(w.word, bcp); $('#vqSay').onclick = speak; /* không tự đọc: chỉ đọc khi bấm loa */
  if (q.form === 'mc') $$('.vq-o', root).forEach(b => { b.onclick = () => answerMc(+b.dataset.k); });
  else if (q.form === 'write') { mountW(q); $('#vqDk').onclick = () => giveUpW(q); }
  else { $('#vqCheck').onclick = () => answerType(); $('#vqDk').onclick = () => answerType(true); setTimeout(() => $('#vqIn')?.focus(), 50); }
  $('#vqNext').onclick = next;
}
// ---------- dạng viết chữ: viết xong bấm Nộp mới chấm (giống dạng VN của Bài tập), điểm từng chữ ghi vào mục Viết chữ ----------
const wqOf = q => (q.wq ||= { text: q.w.word, meaning: q.w.meaning, pron: q.w.pron || '' });
async function mountW(q, result = null) {
  const X = await import('./exwrite.js'), lang = q.w.lang || getLang(), wq = wqOf(q);
  q.st ||= X.newState(wq, lang);
  const host = $('.vnhost', root); if (!host || !run || run.qs[run.i] !== q) return;
  X.mountWrite(host, { q: wq, lang, st: q.st, result, submit: result || run.answered ? null : { label: '✔ Nộp', fn: () => submitW(q, X) } });
}
async function submitW(q, X) {
  const r = run, lang = q.w.lang || getLang(); if (!r || r.answered || q.grading) return;
  if (!X.written(q.st)) { toast('Hãy viết chữ vào ô rồi mới nộp'); return; }
  const e = X.emptyCount(q.st); if (e && !await ask(`${e} ô chưa viết gì. Vẫn nộp?`)) return;
  q.grading = true; const wr = await X.gradeWrite(wqOf(q), lang, q.st).finally(() => { q.grading = false; });
  if (run !== r || r.qs[r.i] !== q || r.answered) return; // đã thoát hoặc sang câu khác trong lúc chấm
  X.recordWrite(lang, q.st, wr); $('#vqDk')?.closest('.row')?.remove();
  q.wr = wr; q.X = X; finishAnswer(q, wr.ok, `viết được ${wr.score} điểm`, `${wr.score} điểm`); mountW(q, wr);
}
// bạn tự quyết đúng / sai câu viết chữ: đổi kết quả đúng một lần (xu, chuỗi); kết quả từng từ ghi vào Kho khi kết thúc bài nên theo đúng quyết định cuối
function reviseW(q, nowOk, pick) {
  const r = run, x = r?.res[r.res.length - 1]; if (!x || x.q !== q || !r.answered) return;
  q.pick = pick;
  if (nowOk !== x.ok) {
    x.ok = nowOk; x.ov = nowOk !== x.base;
    q.X.reviseWrite(q.w.lang || getLang(), q.st, q.wr, nowOk, x.base);
    if (nowOk) combo.undoMiss(); else combo.hit(false);
    sfx.answer(nowOk);
    updateTop();
  }
  feedback(q, x.ok, `${q.wr.score} điểm${x.ov ? ' · bạn tự quyết' : ''}`);
}
function giveUpW(q) {
  if (!run || run.answered || q.grading) return; $('#vqDk')?.closest('.row')?.remove();
  const h = $('.vnhost', root); if (h) { h.style.pointerEvents = 'none'; h.style.opacity = '.45'; }
  finishAnswer(q, false, '');
}
function feedback(q, ok, extra) {
  const w = q.w, ans = q.form === 'py' ? toMarks(w.pron, w.word) : q.dir === 'w2m' ? w.meaning : w.word;
  if (q.form === 'py') { const s = $('#vqSay'); if (s) s.hidden = false; } // trả lời xong mới cho nghe
  $('#vqFb').innerHTML = `<div class="vq-fb ${ok ? 'good' : 'bad'}"><b>${ok ? '✓ Đúng' + (extra ? ` (${extra})` : '') : '✗ Chưa đúng'}</b><div>Đáp án: <b class="${q.dir === 'm2w' ? 'gt' : ''}">${esc(ans)}</b>${w.pron && q.form !== 'py' ? ` <span class="dim">${esc(toMarks(w.pron, w.word))}</span>` : ''}</div>${q.dir === 'm2w' ? '' : `<div class="dim">${esc(w.word)}</div>`}${w.sentence ? `<div class="dim gt">${esc(w.sentence)}</div>` : ''}${w.note ? `<div class="dim">📝 ${esc(w.note)}</div>` : ''}</div>${!ok && q.form === 'type' ? '<div class="row c"><button class="btn" id="vqForce" title="Đáp án của bạn đúng nghĩa nhưng app chưa nhận ra (ví dụ từ đồng nghĩa)">Tính là đúng</button></div>' : ''}${q.form === 'write' && q.wr ? q.X.overrideHtml(q.pick) : ''}`;
  if (q.form === 'write' && q.wr) q.X.wireOverride($('#vqFb'), (nowOk, pick) => reviseW(q, nowOk, pick));
  $('#vqForce')?.addEventListener('click', () => { const x = run.res[run.res.length - 1]; if (x && !x.ok) { x.ok = true; x.forced = true; combo.undoMiss(); tracker.forced(); sfx.answer(true); feedback(q, true, 'bạn tự xác nhận'); updateTop(); } });
}
function updateTop() { const r = run; const s = $('.vq-top .dim', root); if (s) s.textContent = `Câu ${r.i + 1}/${r.qs.length} · ✓ ${r.res.filter(x => x.ok).length}`; }
function finishAnswer(q, ok, given, extra) {
  const r = run; r.answered = true; r.res.push({ w: q.w, q, ok, base: ok, given, forced: false }); combo.hit(ok); sfx.answer(ok); if (given !== '') tracker.quiz(ok, { silent: true }); // tính vào “Câu và thẻ”; bấm “không biết” thì không
  feedback(q, ok, extra); const nx = $('#vqNext'); nx.hidden = false; nx.textContent = r.i + 1 >= r.qs.length ? 'Xem kết quả →' : 'Tiếp →'; updateTop();
}
function answerMc(k) {
  const r = run; if (r.answered) return; const q = r.qs[r.i], right = q.dir === 'w2m' ? q.w.meaning : q.w.word, pick = q.opts[k];
  $$('.vq-o', root).forEach((b, i) => { b.disabled = true; if (q.opts[i] === right) b.classList.add('right'); else if (i === k) b.classList.add('wrong'); });
  finishAnswer(q, pick === right, pick);
}
function answerType(giveUp) {
  const r = run; if (r.answered) return; const q = r.qs[r.i], inp = $('#vqIn'), given = giveUp ? '' : inp.value;
  if (!giveUp && !given.trim()) { inp.focus(); return; }
  const j = giveUp ? { ok: false } : q.form === 'py' ? { ok: checkPinyin(given, q.w.pron, q.w.word) } : judge(q, given); inp.disabled = true; $('#vqCheck').disabled = true; $('#vqDk').disabled = true;
  finishAnswer(q, j.ok, given, j.near);
}
function next() { const r = run; if (!r.answered) return; if (r.i + 1 >= r.qs.length) { finish(); return; } r.i++; drawQ(); scrollTo(0, 0); }
function flushStats(res) { // ghi kết quả vào từng từ (đếm đúng / sai) một lần khi kết thúc
  vp.record(res.map(x => ({ w: x.w, ok: x.ok }))); // Kho hoặc Sổ thẻ, kèm lần gặp gần nhất để lần sau chọn từ thông minh
}
function finish() { const r = run; r.done = true; flushStats(r.res); tracker.test(Math.round(100 * r.res.filter(x => x.ok).length / Math.max(1, r.res.length))); view = 'result'; drawResult(); scrollTo(0, 0); }
async function exitRun() { const r = run; if (r && r.res.length && !r.done && !await ask('Thoát bài? Kết quả các câu đã làm vẫn được ghi nhận.')) return; if (r && r.res.length && !r.done) flushStats(r.res); run = null; view = 'test'; render(root); }
function drawResult() {
  const r = run, n = r.res.length, ok = r.res.filter(x => x.ok).length, pct = Math.round(100 * ok / Math.max(1, n)), bad = r.res.filter(x => !x.ok), bcp = langInfo(getLang()).bcp;
  root.innerHTML = `<div class="qcard"><div class="rvbig">${pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'} ${ok}/${n} câu đúng (${pct}%)</div>
    <div class="dim">${bad.length ? `${bad.length} từ chưa đúng, các từ này sẽ hay xuất hiện ở mục “Từ hay sai”.` : 'Không sai từ nào, rất tốt!'}</div>
    <div class="row">${bad.length ? '<button class="btn primary" id="vrRetry">🔁 Làm lại các từ sai</button>' : ''}<button class="btn ${bad.length ? '' : 'primary'}" id="vrAgain">🎲 Bài mới</button>${bad.some(x => x.w.src !== 'c') ? '<button class="btn" id="vrCards" title="Thêm các từ sai vào Sổ thẻ để ôn theo lịch lặp lại">📒 Từ sai → sổ thẻ</button>' : ''}${bad.some(x => x.w.src !== 'c' || x.w.wref) ? '<button class="btn" id="vrSave" title="Gom các từ sai thành một mục con để luyện lại riêng">⚠ Lưu các từ hay sai</button>' : ''}<button class="btn" id="vrBank">← Kho từ vựng</button></div></div>
    <div class="cards wvl">${r.res.map(x => `<div class="card wvrow" style="cursor:default"><div class="ci"><span><b class="wvw" lang="${bcp}">${esc(x.w.word)}</b> <span class="wvp dim">${esc(toMarks(x.w.pron, x.w.word))}</span></span><span class="wvm">${esc(am.mainMean(x.w) || '')}${am.icon(x.w.lang || 'zh', x.w.word, am.mainMean(x.w))}</span>${!x.ok && x.given ? `<span class="bad">Bạn chọn / gõ: ${esc(x.given)}</span>` : ''}</div><span class="${x.ok ? 'ok' : 'bad'}">${x.ok ? '✓' : '✗'}</span></div>`).join('')}</div>`;
  $('#vrSave')?.addEventListener('click', () => VS.saveWrong({ lang: getLang(), words: bad.map(x => x.w), src: r.src }));
  $('#vrBank').onclick = () => { run = null; view = 'bank'; render(root); };
  $('#vrAgain').onclick = () => { run = null; view = 'test'; render(root); };
  $('#vrRetry')?.addEventListener('click', () => { const pool = r.pool; start(bad.map(x => x.w.src === 'c' ? x.w : { ...(store.get('wwords', x.w.id) || x.w), id: x.w.id }), pool); }); // store.get trả bản ghi không có id: gắn lại để còn ghi kết quả
  $('#vrCards')?.addEventListener('click', () => toDeckDialog(getLang(), bad.filter(x => x.w.src !== 'c').map(x => ({ ...(store.get('wwords', x.w.id) || x.w), id: x.w.id }))));
}

// bàn phím khi đang làm bài: 1–4 chọn đáp án, Enter kiểm tra / sang câu tiếp
document.addEventListener('keydown', e => {
  if (!run || run.done || view !== 'run' || document.body.dataset.view !== 'review' || !root?.querySelector('.vq')) return;
  const r = run, q = r.qs[r.i];
  if (e.key === 'Enter') { e.preventDefault(); if (r.answered) next(); else if (q.form === 'type' || q.form === 'py') answerType(); return; }
  if (q.form === 'mc' && !r.answered && /^[1-4]$/.test(e.key) && !e.target.matches('input,textarea,select')) { e.preventDefault(); answerMc(+e.key - 1); }
});
export function init() { /* không có gì cần khởi tạo trước: màn vẽ khi mở tab */ }
export function focus(cat = '', group = '') { reset(); F.cat = cat; F.group = group; } // màn Khóa học mở Kho tại một mục lớn / nhóm
// Cho trang kiểm tra tự động (tests/): các hàm bên trong của Kho từ vựng
export const _test = { putWord, addPron, pronEq, addParts, judge, batchRec, undoPlan, runUndo, loadB, saveB, T };
