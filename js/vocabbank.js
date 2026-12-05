// Mục “Từ vựng” trong Ôn tập: kho từ vựng đầy đủ (nhập nhiều từ bằng cú pháp, sửa, nhóm, xuất ra) và bài tập từ vựng
// (trắc nghiệm 4 ý hoặc gõ từ, chọn khi làm bài). Dùng chung bộ “wwords” với Từ vựng của Thế giới nên từ tra khi đọc bài cũng nằm trong kho này.
// Cú pháp nhập (mỗi từ một dòng, các cột cách nhau bằng dấu | hoặc Tab):
//   từ | phiên âm | nghĩa | câu ví dụ | ghi chú   (chỉ cần “từ | nghĩa” cũng được; muốn kèm nghĩa câu ví dụ thì viết sau câu, cách bằng “ = ”)
//   @mục: Tên mục lớn                                    (mục lớn chứa nhiều nhóm; các nhóm phía dưới thuộc mục đó)
//   # Tên nhóm   hoặc   @nhóm: Tên nhóm                  (các từ phía dưới thuộc nhóm đó)
//   Dòng “T: từ | phiên âm | nghĩa” của bài tập cũ cũng nhập được.
import * as combo from './combo.js';
import { $, $$, esc, toast, pickFile, getLang, langInfo, uid } from './util.js';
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
import { toDeckDialog } from './cardadd.js';
const SYN = EP.VOCAB_BANK_SYNTAX || '@mục: Giao tiếp\n# Bài 1\n你好 | nǐ hǎo | xin chào | 你好，我叫小明。 = Xin chào, mình tên là Tiểu Minh.\n谢谢 | xièxie | cảm ơn';
const vocabBankPrompt = EP.vocabBankPrompt || (() => 'Chưa có prompt này: file exprompts.js trên máy chủ còn bản cũ, hãy tải lên đủ các gói cập nhật.');

const wordsOf = lang => store.list('wwords').filter(w => (w.lang || 'zh') === lang && !w.deleted);
let root = null, view = 'bank', run = null, editId = '', catEdit = null; // catEdit: đang tạo / sửa mục lớn { name, orig }
let carry = null; // “Lưu và thêm tiếp”: giữ mục lớn và nhóm vừa dùng cho từ kế tiếp
const F = { q: '', cat: '', group: '', sort: 'new', n: 60, pick: false }; // cat: mục lớn ('' = tất cả, '_none' = chưa có mục)
const picked = new Set(); // các từ đang tích khi bật “Chọn nhiều”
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
function addParts(oldV, newV, f = norm) {
  const o = String(oldV || '').trim(), have = partsOf(o, f), add = [];
  for (const p of String(newV || '').split(/[;；]/).map(x => x.trim()).filter(Boolean)) {
    const sub = String(p).split(/[,，/／]/).map(f).filter(Boolean);
    if (have.has(f(p)) || (sub.length && sub.every(x => have.has(x)))) continue;
    add.push(p); for (const x of partsOf(p, f)) have.add(x);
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
    if (T.accept && q.w.pron && normPron(given) === normPron(q.w.pron) && normPron(given)) return { ok: true, near: 'phiên âm' };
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
    const w = c.length === 2 ? { word: c[0], pron: '', meaning: c[1], sentence: '', sentMean: '', note: '' } : { word: c[0], pron: c[1], meaning: c[2], sentence, sentMean, note: c[4] || '' };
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
function putWord(lang, d, mode = 'fill') {
  const word = (d.word || '').trim(); if (!word) return null;
  adopt(lang, d.cat);
  const id = lang + '_' + word, old = store.get('wwords', id);
  if (old && !old.deleted) {
    if (mode === 'skip') return 'skip';
    const patch = {}; for (const k of ['pron', 'meaning', 'sentence', 'sentMean', 'note', 'group', 'cat']) { const v = (d[k] || '').trim(); if (v && (mode === 'over' || !old[k])) patch[k] = v; }
    let mrg = false;
    if (mode === 'fill') for (const [k, f] of [['meaning', norm], ...(d.autoPron ? [] : [['pron', normPron]])]) { // cùng chữ khác nghĩa (行 đi / 行 hàng): nối thêm nghĩa, phiên âm mới thay vì bỏ mất
      const m = addParts(old[k], d[k], f); if (m !== (old[k] || '') && old[k]) { patch[k] = m; mrg = true; }
    }
    if (Object.keys(patch).length) { store.put('wwords', id, patch); wl.propagate(id, old); } return mrg ? 'mrg' : Object.keys(patch).length ? 'upd' : 'same';
  }
  store.put('wwords', id, { lang, word, pron: (d.pron || '').trim(), meaning: (d.meaning || '').trim(), sentence: (d.sentence || '').trim(), sentMean: (d.sentMean || '').trim(), note: (d.note || '').trim(), group: (d.group || '').trim(), cat: (d.cat || '').trim(), article: '', title: '', created: Date.now(), deleted: false });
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
export const reset = () => { view = 'bank'; run = null; editId = ''; F.q = ''; F.cat = ''; catEdit = null; F.group = ''; F.n = 60; F.pick = false; F.range = false; F.paste = false; anchor = null; picked.clear(); };
const nav = cur => `<div class="seg vc-nav"><button data-v="bank" class="${cur === 'bank' ? 'on' : ''}">🔠 Kho từ vựng</button><button data-v="test" class="${cur === 'test' ? 'on' : ''}">✍️ Làm bài tập</button><button data-v="import" class="${cur === 'import' ? 'on' : ''}">📥 Nhập từ</button></div>`;
function bindNav() { $$('.vc-nav button', root).forEach(b => { b.onclick = () => { view = b.dataset.v; editId = ''; catEdit = null; render(root); }; }); }

// ---------- kho từ vựng ----------
function drawBank() {
  wl.migrate(getLang());
  const lang = getLang(), bcp = langInfo(lang).bcp, crs = cm.filter(lang), every = wordsOf(lang), inCrsW = w => !!w.cat && cm.courseOf('vcat', w.cat, lang) === crs;
  if (!crs) F.out = false; // F.out: đang xem các từ không thuộc khóa học đang lọc (để xếp chúng vào mục của khóa)
  const nOut = crs ? every.filter(w => !inCrsW(w)).length : 0, crsCats = crs ? catsOf(every.filter(inCrsW)) : [];
  const all = !crs ? every : every.filter(w => (F.out ? !inCrsW(w) : inCrsW(w))), cats = catsOf(all).sort(cm.pinSort('vcat', lang));
  // lựa chọn cũ không còn trong danh sách (mục đã xóa / đổi tên, hoặc “Chưa có mục” mà mọi từ đã có mục): về “Tất cả”,
  // không thì ô chọn hiện “Tất cả mục” mà danh sách vẫn lọc theo lựa chọn cũ → Kho trông như trống
  if (F.cat === '_none' ? !all.some(w => !w.cat) : F.cat && !cats.includes(F.cat)) F.cat = '';
  const inC = all.filter(w => inCat(w, F.cat)), groups = groupsOf(inC), allGroups = groupsOf(all); // nhóm trong mục đang chọn
  if (F.group === '_none' ? !inC.some(w => !w.group) : F.group && !groups.includes(F.group)) F.group = '';
  const q = F.q.trim().toLowerCase();
  let shown = inC.filter(w => (!F.group || (F.group === '_none' ? !w.group : w.group === F.group)) && (!q || [w.word, w.pron, w.meaning, w.sentence, w.sentMean].some(x => (x || '').toLowerCase().includes(q))));
  const pc = cm.pinSort('vcat', lang), pg = cm.pinSort('vgrp', lang, pairKey), byGrp = (a, b) => (!a.cat) - (!b.cat) || pc(a.cat, b.cat) || (a.cat || '').localeCompare(b.cat || '') || (!a.group) - (!b.group) || pg(a, b) || (a.group || '').localeCompare(b.group || '') || a.word.localeCompare(b.word); // theo mục → nhóm A→Z, chưa có mục / nhóm xếp cuối
  shown.sort(F.sort === 'az' ? (a, b) => a.word.localeCompare(b.word) : F.sort === 'grp' ? byGrp : F.sort === 'weak' ? (a, b) => (b.bad || 0) - (a.bad || 0) || (b.created || 0) - (a.created || 0) : (a, b) => (b.created || 0) - (a.created || 0));
  for (const id of [...picked]) if (!all.some(w => w.id === id)) picked.delete(id); // từ đã xóa hoặc đổi ngôn ngữ: bỏ khỏi danh sách đang tích
  const list = shown.slice(0, F.n), nWeak = all.filter(weak).length, ed = editId && store.get('wwords', editId), adding = editId === '_new';
  const mark = (s, w) => esc(s).split(esc(w)).join(`<mark>${esc(w)}</mark>`);
  const realGrp = F.group && F.group !== '_none', realCat = F.cat && F.cat !== '_none', heads = F.sort === 'grp' && !F.group; // xếp theo nhóm mà đang xem nhiều nhóm: chèn tiêu đề mục / nhóm
  const nIn = (c, g) => shown.filter(w => (w.cat || '') === c && (w.group || '') === g).length, nCat = c => shown.filter(w => (w.cat || '') === c).length;
  const hasCat = cats.length > 0;
  const pairs = []; if (F.pick) { const m = new Map(); for (const w of inC.slice().sort(byGrp)) { const k = pairKey(w); if (!m.has(k)) m.set(k, [k, (hasCat && !realCat ? (w.cat || 'Chưa có mục') + ' › ' : '') + (w.group || 'Chưa phân nhóm'), []]); m.get(k)[2].push(w); } pairs.push(...m.values()); } // ô “Chọn cả một nhóm”
  const head = (w, i) => {
    if (!heads) return ''; const p = list[i - 1], c = w.cat || '', g = w.group || '', newCat = !p || (p.cat || '') !== c;
    const ck = ws => F.pick ? `<span class="vc-hk">${ws.length && ws.every(x => picked.has(x.id)) ? '☑' : '☐'}</span> ` : ''; // chọn nhiều: chạm tiêu đề = chọn / bỏ cả mục hoặc nhóm
    return (newCat && hasCat && !F.cat ? `<div class="vc-ch" data-hc="${esc(encodeURIComponent(c))}">${ck(shown.filter(x => (x.cat || '') === c))}${c ? `${cm.icon('vcat', c, lang)} <span class="gt">${esc(c)}</span>` : '📭 Chưa có mục'} <span class="dim">(${nCat(c)})</span></div>` : '')
      + (newCat || (p.group || '') !== g ? `<div class="vc-gh" data-hg="${esc(pairKey(w))}">${ck(shown.filter(x => pairKey(x) === pairKey(w)))}${g ? `${cm.icon('vgrp', pairKey(w), lang)} <span class="gt">${esc(g)}</span>` : '🔖 Chưa phân nhóm'} <span class="dim">(${nIn(c, g)})</span></div>` : '');
  };
  const row = (w, i) => `${head(w, i)}<div class="card wvrow ${F.pick ? 'vc-pk' : ''} ${picked.has(w.id) ? 'on' : ''}" style="cursor:${F.pick ? 'pointer' : 'default'}" data-id="${esc(w.id)}">${F.pick ? `<input type="checkbox" class="vc-ck" ${picked.has(w.id) ? 'checked' : ''} aria-label="Chọn">` : ''}<div class="ci"><span><b class="wvw" lang="${bcp}">${esc(w.word)}</b> <span class="wvp dim">${esc(w.pron || '')}</span></span>`;
  root.innerHTML = `${nav('bank')}
    <div class="qcard"><div class="dim">${all.length} từ ${esc(langInfo().name)}${hasCat ? ` · ${cats.length} mục` : ''} · ${allGroups.length} nhóm${nWeak ? ` · <span class="bad">${nWeak} từ hay sai</span>` : ''}</div>
      <div class="row"><button class="btn primary" id="vcAdd">＋ Thêm từ</button><button class="btn" id="vcCards" ${all.length ? '' : 'disabled'} title="Thêm các từ đang lọc (hoặc đang tích) vào Sổ thẻ, chọn thư mục thẻ để cho vào">📒 Thêm vào sổ thẻ</button><button class="btn" id="vcCopy" ${shown.length ? '' : 'disabled'} title="Chép các từ đang hiển thị theo cú pháp nhập, để lưu hoặc dán sang nơi khác">📤 Chép cú pháp</button><button class="btn ${F.pick ? 'on' : ''}" id="vcPick" ${all.length ? '' : 'disabled'} title="Tích nhiều từ để chuyển nhóm hoặc xóa cùng lúc">${F.pick ? '✔ Xong chọn' : '☑ Chọn nhiều'}</button><button class="btn" id="vcNewCat" ${all.length ? '' : 'disabled'} title="Mục lớn gom nhiều nhóm lại, giúp chia kho từ cho dễ theo dõi">🗃 Tạo mục lớn</button></div>
      ${adding || ed ? formHtml(ed || carry || { cat: realCat ? F.cat : '', group: realGrp ? F.group : '' }, allGroups, bcp, [...new Set([...crsCats, ...cats])]) : ''}</div>
    ${cm.bar(lang)}${crs && (nOut || F.out) ? `<div class="row vc-out"><span class="dim grow">${F.out ? `👁 Đang xem ${nOut} từ không thuộc khóa “${esc(cm.courseName(crs))}”. Bấm “Chọn nhiều”, tích từ rồi “Chuyển vào mục” một mục lớn của khóa để xếp vào.` : `🎓 ${nOut} từ không thuộc khóa “${esc(cm.courseName(crs))}” đang bị ẩn (chưa có mục lớn, hoặc mục lớn chưa gán khóa).`}</span><button class="btn" id="vcOut">${F.out ? "← Về khóa học" : "👁 Xem các từ này"}</button></div>` : ""}
    <div class="row vc-filter"><input id="vcSearch" type="search" placeholder="🔍 Tìm từ, phiên âm, nghĩa…" value="${esc(F.q)}" style="flex:1;min-width:150px">
      ${hasCat ? `<select id="vcCat"><option value="">🗃 Tất cả mục</option>${cats.map(c => `<option value="${esc(c)}" ${F.cat === c ? 'selected' : ''}>${esc(c)} (${all.filter(w => w.cat === c).length})</option>`).join('')}${all.some(w => !w.cat) ? `<option value="_none" ${F.cat === '_none' ? 'selected' : ''}>Chưa có mục</option>` : ''}</select>` : ''}
      <select id="vcGroup"><option value="">Tất cả nhóm</option>${groups.map(g => `<option value="${esc(g)}" ${F.group === g ? 'selected' : ''}>${esc(g)} (${inC.filter(w => w.group === g).length})</option>`).join('')}${inC.some(w => !w.group) && groups.length ? `<option value="_none" ${F.group === '_none' ? 'selected' : ''}>Chưa phân nhóm</option>` : ''}</select>
      <select id="vcSort"><option value="new" ${F.sort === 'new' ? 'selected' : ''}>Mới nhất</option><option value="grp" ${F.sort === 'grp' ? 'selected' : ''}>Theo nhóm</option><option value="az" ${F.sort === 'az' ? 'selected' : ''}>A → Z</option><option value="weak" ${F.sort === 'weak' ? 'selected' : ''}>Hay sai nhất</option></select></div>
    ${catEdit ? catPanelHtml(all) : ''}
    ${realCat ? `<div class="row vc-gtools"><span class="dim grow">🗃 <b class="gt">${esc(F.cat)}</b> (${inC.length})</span><button class="btn" id="vcCatAdd" title="Đưa các nhóm có sẵn vào mục này">＋ Thêm nhóm vào mục</button><button class="btn" id="vcCatRen">✏️ Đổi tên mục</button><button class="btn" id="vcCatMeta" title="Màu, biểu tượng, khóa học, ghim lên đầu">🎨 Màu, khóa học</button><button class="btn" id="vcCatDel" title="Các từ và nhóm vẫn còn, chỉ không thuộc mục nào nữa">↩ Bỏ mục này</button></div>` : ''}
    ${realGrp ? `<div class="row vc-gtools"><span class="dim grow">🔖 <b class="gt">${esc(F.group)}</b> (${inC.filter(w => w.group === F.group).length})</span><button class="btn" id="vcRen">✏️ Đổi tên nhóm</button><button class="btn" id="vcGrpMeta" title="Màu, biểu tượng, ghim lên đầu">🎨 Màu, biểu tượng</button><button class="btn" id="vcGrpCat" title="Chuyển cả nhóm này sang một mục lớn">🗃 Chuyển nhóm sang mục</button><button class="btn" id="vcUngrp" title="Các từ vẫn còn trong kho, chỉ không thuộc nhóm nào nữa">↩ Bỏ nhóm này</button></div>` : ''}
    ${F.pick ? `<div class="qcard vc-pickbar"><div class="row"><span class="grow">Đã chọn: <b id="vcPkN">${picked.size}</b></span><button class="btn" id="vcPkAll">Chọn hết ${shown.length} từ đang lọc</button><button class="btn" id="vcPkNone">Bỏ chọn</button></div>
      <div class="row"><select id="vcPkG" style="flex:1;min-width:150px"><option value="">＋ Chọn cả một nhóm…</option>${pairs.map(([k, n, ws]) => `<option value="${esc(k)}">${esc(n)} (${ws.length})</option>`).join('')}</select><button class="btn ${F.range ? 'on' : ''}" id="vcPkRange" title="Chạm từ đầu rồi chạm từ cuối: chọn hết các từ ở giữa (trên máy tính: giữ Shift khi bấm)">↕ Chọn liên tiếp</button><button class="btn ${F.paste ? 'on' : ''}" id="vcPkPaste" title="Dán danh sách từ, app tự tích các từ đó trong kho">📋 Chọn theo danh sách</button></div>
      ${F.range ? `<div class="dim" id="vcPkRh">${anchor ? 'Đã đánh dấu từ đầu. Chạm từ cuối để chọn cả đoạn.' : 'Chạm từ đầu tiên, rồi chạm từ cuối cùng của đoạn cần chọn.'}</div>` : ''}
      ${F.paste ? `<div class="vc-pkpaste"><textarea id="vcPkTxt" rows="4" lang="${bcp}" spellcheck="false" placeholder="Dán các từ cần chọn: mỗi dòng một từ, hoặc cách nhau bằng dấu phẩy. Dán cả dòng cú pháp “từ | phiên âm | nghĩa” cũng được."></textarea><div class="row"><button class="btn primary" id="vcPkFind">✔ Tích các từ này</button><span class="dim grow" id="vcPkRes"></span></div></div>` : ''}
      <div class="row"><input id="vcPkGrp" type="text" list="vcPkGrps" placeholder="Tên nhóm (có sẵn hoặc gõ tên mới)" style="flex:1;min-width:150px">${cm.datalist('vcPkGrps', getLang(), 'sub', groups)}<button class="btn primary" id="vcPkMove">🔖 Chuyển vào nhóm</button><button class="btn" id="vcPkUn">↩ Bỏ nhóm</button></div>
      <div class="row"><input id="vcPkCat" type="text" list="vcPkCats" placeholder="Tên mục lớn (có sẵn hoặc gõ tên mới)" style="flex:1;min-width:150px">${cm.datalist('vcPkCats', getLang(), 'top', [...new Set([...crsCats, ...cats])])}<button class="btn primary" id="vcPkCatMove">🗃 Chuyển vào mục</button><button class="btn" id="vcPkCatUn">↩ Bỏ mục</button><button class="btn" id="vcPkCard" title="Thêm các từ đã tích vào Sổ thẻ, chọn thư mục thẻ">📒 Vào sổ thẻ</button><button class="btn" id="vcPkDel">🗑 Xóa</button></div></div>` : ''}
    <div class="cards wvl">${list.length ? list.map((w, i) => `${row(w, i)}
        <span class="wvm">${esc(w.meaning || '—')}</span>${w.sentence ? `<span class="wvs" lang="${bcp}">${mark(w.sentence, w.word)}</span>` : ''}${w.sentMean ? `<span class="dim gt vc-sm">${esc(w.sentMean)}</span>` : ''}${w.note ? `<span class="dim">📝 ${esc(w.note)}</span>` : ''}
        <span class="dim vc-meta">${w.cat ? `<span class="vc-chip vc-cc gt">🗃 ${esc(w.cat)}</span> ` : ''}${w.group ? `<span class="vc-chip gt">🔖 ${esc(w.group)}</span> ` : ''}${w.title ? 'Từ bài: ' + esc(w.title) + ' · ' : ''}${(w.ok || w.bad) ? `<span class="ok">✓ ${w.ok || 0}</span> <span class="${weak(w) ? 'bad' : 'dim'}">✗ ${w.bad || 0}</span>` : 'chưa làm bài'}</span></div>
        <span class="lbtns"><button class="btn" data-a="say" title="Nghe">🔊</button><button class="btn" data-a="edit" title="Sửa">✏️</button><button class="btn" data-a="card" title="Thêm vào sổ thẻ">📒</button><button class="btn" data-a="del" title="Xóa">🗑</button></span></div>`).join('')
      : `<div class="empty">${all.length ? `Không có từ nào khớp. <button class="btn" id="vcClr">✖ Bỏ lọc, hiện tất cả</button>` : 'Kho từ vựng đang trống. Bấm “＋ Thêm từ”, hoặc “📥 Nhập từ” để dán nhiều từ cùng lúc bằng cú pháp (có prompt nhờ AI).'}</div>`}</div>
    ${shown.length > list.length ? `<div class="row c"><button class="btn" id="vcMore">▼ Hiện thêm ${Math.min(60, shown.length - list.length)} từ (còn ${shown.length - list.length})</button></div>` : ''}`;
  bindNav();
  $('#vcAdd').onclick = () => { editId = '_new'; drawBank(); $('#vfWord')?.focus(); };
  $('#vcOut')?.addEventListener('click', () => { F.out = !F.out; F.cat = ''; F.group = ''; F.n = 60; picked.clear(); drawBank(); });
  $('#vcCards').onclick = () => toDeckDialog(lang, F.pick && picked.size ? all.filter(w => picked.has(w.id)) : shown, drawBank); // đang chọn nhiều: chỉ các từ đã tích; không thì các từ đang lọc
  $('#vcCopy').onclick = async () => { const t = exportVocab(shown); try { await navigator.clipboard.writeText(t); toast(`Đã chép ${shown.length} từ theo cú pháp nhập ✓`); } catch { const ta = document.createElement('textarea'); ta.value = t; document.body.append(ta); ta.select(); document.execCommand?.('copy'); ta.remove(); toast('Đã chép ✓'); } };
  $('#vcSearch').oninput = e => { F.q = e.target.value; F.n = 60; const p = e.target.selectionStart; drawBank(); const s = $('#vcSearch'); s.focus(); s.setSelectionRange(p, p); };
  $('#vcCat')?.addEventListener('change', e => { F.cat = e.target.value; F.group = ''; F.n = 60; drawBank(); });
  $('#vcGroup').onchange = e => { F.group = e.target.value; F.n = 60; drawBank(); };
  $('#vcClr')?.addEventListener('click', () => { F.q = ''; F.cat = ''; F.group = ''; F.n = 60; drawBank(); });
  $('#vcSort').onchange = e => { F.sort = e.target.value; drawBank(); };
  $('#vcMore')?.addEventListener('click', () => { F.n += 60; const y = scrollY; drawBank(); scrollTo(0, y); });
  cm.wireBar(root, lang, drawBank);  $('#vcCatMeta')?.addEventListener('click', () => cm.edit('vcat', F.cat, lang, drawBank, { name: F.cat }));  $('#vcGrpMeta')?.addEventListener('click', () => { const w0 = inC.find(w => w.group === F.group); cm.edit('vgrp', pairKey({ cat: w0?.cat || '', group: F.group }), lang, drawBank, { name: F.group }); });
  // ----- nhóm: đổi tên, bỏ nhóm, chọn nhiều từ để chuyển nhóm (chỉ trong mục lớn đang chọn) -----
  const setGrp = (ws, g) => { ws.forEach(w => store.put('wwords', w.id, { group: g })); return ws.length; };
  const setCat = (ws, c) => { adopt(lang, c); ws.forEach(w => store.put('wwords', w.id, { cat: c })); return ws.length; };
  const inGrpNow = () => inC.filter(w => w.group === F.group);
  $('#vcRen')?.addEventListener('click', () => {
    const old = F.group, name = (prompt(`Tên mới cho nhóm “${old}”:`, old) || '').trim(); if (!name || name === old) return;
    if (groups.includes(name) && !confirm(`Đã có nhóm “${name}”. Gộp ${inGrpNow().length} từ của “${old}” vào nhóm đó?`)) return;
    [...new Set(inGrpNow().map(w => w.cat || ''))].forEach(c => cm.rename('vgrp', lang, pairKey({ cat: c, group: old }), pairKey({ cat: c, group: name }))); const n = setGrp(inGrpNow(), name); F.group = name; toast(`Đã đổi tên nhóm (${n} từ) ✓`); drawBank();
  });
  $('#vcUngrp')?.addEventListener('click', () => {
    const ws = inGrpNow(); if (!confirm(`Bỏ nhóm “${F.group}”? ${ws.length} từ vẫn ở trong kho, chỉ chuyển sang “Chưa phân nhóm”.`)) return;
    setGrp(ws, ''); toast(`Đã bỏ nhóm, ${ws.length} từ chuyển sang “Chưa phân nhóm”`); F.group = ''; drawBank();
  });
  $('#vcGrpCat')?.addEventListener('click', () => {
    const ws = inGrpNow(), name = prompt(`Chuyển nhóm “${F.group}” (${ws.length} từ) sang mục lớn nào?\nGõ tên mục (có sẵn hoặc mới)${cats.length ? '. Mục đang có: ' + cats.join(', ') : ''}.\nĐể trống = không thuộc mục nào.`, F.cat && F.cat !== '_none' ? F.cat : (cats[0] || ''));
    if (name === null) return; const c = name.trim(); setCat(ws, c);
    toast(c ? `Đã chuyển ${ws.length} từ vào mục “${c}” ✓` : `Đã bỏ mục cho ${ws.length} từ`); if (F.cat) F.cat = c || '_none'; drawBank();
  });
  // ----- mục lớn: tạo (chọn nhóm đưa vào), đổi tên, bỏ mục -----
  $('#vcNewCat')?.addEventListener('click', () => { catEdit = { name: '', orig: '' }; editId = ''; drawBank(); $('#vcCpName')?.focus(); });
  $('#vcCatAdd')?.addEventListener('click', () => { catEdit = { name: F.cat, orig: F.cat }; drawBank(); $('.vc-catpanel')?.scrollIntoView({ block: 'nearest' }); });
  $('#vcCatRen')?.addEventListener('click', () => {
    const old = F.cat, name = (prompt(`Tên mới cho mục “${old}”:`, old) || '').trim(); if (!name || name === old) return;
    const ws = all.filter(w => w.cat === old); if (cats.includes(name) && !confirm(`Đã có mục “${name}”. Gộp ${ws.length} từ của “${old}” vào mục đó?`)) return;
    cm.rename('vcat', lang, old, name); setCat(ws, name); F.cat = name; toast(`Đã đổi tên mục (${ws.length} từ) ✓`); drawBank();
  });
  $('#vcCatDel')?.addEventListener('click', () => {
    const ws = all.filter(w => w.cat === F.cat); if (!confirm(`Bỏ mục “${F.cat}”? ${ws.length} từ và các nhóm vẫn còn, chỉ không thuộc mục nào nữa.`)) return;
    setCat(ws, ''); toast(`Đã bỏ mục, ${ws.length} từ chuyển sang “Chưa có mục”`); F.cat = ''; F.group = ''; drawBank();
  });
  if (catEdit) wireCatPanel(all, () => { catEdit = null; drawBank(); });
  $('#vcPick').onclick = () => { F.pick = !F.pick; if (!F.pick) { picked.clear(); F.range = F.paste = false; } anchor = null; editId = ''; drawBank(); };
  const redraw = () => { const y = scrollY; drawBank(); scrollTo(0, y); };
  $('#vcPkG')?.addEventListener('change', e => { const p = pairs.find(x => x[0] === e.target.value); if (!p) return; const before = picked.size; p[2].forEach(w => picked.add(w.id)); toast(`Đã chọn thêm ${picked.size - before} từ của “${p[1]}”`); redraw(); });
  $('#vcPkRange')?.addEventListener('click', () => { F.range = !F.range; anchor = null; redraw(); });
  $('#vcPkPaste')?.addEventListener('click', () => { F.paste = !F.paste; redraw(); if (F.paste) $('#vcPkTxt')?.focus(); });
  $('#vcPkFind')?.addEventListener('click', () => {
    const toks = [...new Set($('#vcPkTxt').value.split(/\r?\n/).flatMap(l => l.replace(/^\s*[#@].*$/, '').split('|')[0].split(/[,，、;；\t]+/)).map(s => s.trim()).filter(Boolean))];
    if (!toks.length) { toast('Hãy dán ít nhất một từ'); return; }
    const by = new Map(); all.forEach(w => { const k = w.word.trim().toLowerCase(); if (!by.has(k)) by.set(k, []); by.get(k).push(w); });
    const miss = []; let n = 0; for (const t of toks) { const ws = by.get(t.toLowerCase()); if (!ws) { miss.push(t); continue; } ws.forEach(w => { if (!picked.has(w.id)) { picked.add(w.id); n++; } }); }
    const txt = $('#vcPkTxt').value; redraw(); F.paste && ($('#vcPkTxt').value = txt);
    $('#vcPkRes').innerHTML = `<span class="ok">✓ Tích thêm ${n} từ</span>${miss.length ? ` · không có trong kho (${miss.length}): <span class="gt">${esc(miss.slice(0, 12).join(', '))}${miss.length > 12 ? '…' : ''}</span>` : ''}`;
  });
  const pkN = () => { const n = $('#vcPkN'); if (n) n.textContent = picked.size; };
  const pickedWords = () => { const ws = all.filter(w => picked.has(w.id)); if (!ws.length) toast('Hãy tích chọn ít nhất một từ'); return ws; };
  $('#vcPkAll')?.addEventListener('click', () => { shown.forEach(w => picked.add(w.id)); drawBank(); });
  $('#vcPkNone')?.addEventListener('click', () => { picked.clear(); drawBank(); });
  $('#vcPkMove')?.addEventListener('click', () => {
    const g = $('#vcPkGrp').value.trim(); if (!g) { toast('Hãy gõ hoặc chọn tên nhóm'); $('#vcPkGrp').focus(); return; }
    const ws = pickedWords(); if (!ws.length) return;
    toast(`Đã chuyển ${setGrp(ws, g)} từ vào nhóm “${g}” ✓`); picked.clear(); drawBank();
  });
  $('#vcPkUn')?.addEventListener('click', () => { const ws = pickedWords(); if (!ws.length) return; toast(`Đã bỏ nhóm cho ${setGrp(ws, '')} từ`); picked.clear(); drawBank(); });
  $('#vcPkCatMove')?.addEventListener('click', () => {
    const c = $('#vcPkCat').value.trim(); if (!c) { toast('Hãy gõ hoặc chọn tên mục lớn'); $('#vcPkCat').focus(); return; }
    const ws = pickedWords(); if (!ws.length) return;
    toast(`Đã chuyển ${setCat(ws, c)} từ vào mục “${c}” ✓`); picked.clear(); drawBank();
  });
  $('#vcPkCard')?.addEventListener('click', () => { const ws = pickedWords(); if (ws.length) toDeckDialog(lang, ws, () => { picked.clear(); drawBank(); }); });
  $('#vcPkCatUn')?.addEventListener('click', () => { const ws = pickedWords(); if (!ws.length) return; toast(`Đã bỏ mục cho ${setCat(ws, '')} từ`); picked.clear(); drawBank(); });
  $('#vcPkDel')?.addEventListener('click', () => { const ws = pickedWords(); if (!ws.length || !confirm(`Xóa ${ws.length} từ đã chọn? (vào Thùng rác, giữ 30 ngày)`)) return; ws.forEach(w => store.del('wwords', w.id)); toast(`Đã xóa ${ws.length} từ`); picked.clear(); drawBank(); });
  $('.wvl', root).onclick = e => {
    if (F.pick && !e.target.closest('[data-a]')) { // đang chọn nhiều: chạm vào thẻ là tích / bỏ tích
      const h = e.target.closest('[data-hc],[data-hg]');
      if (h) { const ws = shown.filter(x => h.dataset.hg != null ? pairKey(x) === h.dataset.hg : encodeURIComponent(x.cat || '') === h.dataset.hc), off = ws.every(x => picked.has(x.id)); ws.forEach(x => off ? picked.delete(x.id) : picked.add(x.id)); redraw(); return; }
      const card = e.target.closest('[data-id]'); if (!card) return; const id = card.dataset.id, on = !picked.has(id);
      if ((F.range || e.shiftKey) && anchor && anchor !== id) { // chọn cả đoạn từ anchor đến từ vừa chạm
        const a = shown.findIndex(x => x.id === anchor), b = shown.findIndex(x => x.id === id);
        if (a >= 0 && b >= 0) { const [s, t] = a < b ? [a, b] : [b, a]; shown.slice(s, t + 1).forEach(x => picked.add(x.id)); toast(`Đã chọn ${t - s + 1} từ liên tiếp`); anchor = F.range ? null : id; redraw(); return; }
      }
      anchor = on || !F.range ? id : null; const rh = $('#vcPkRh'); if (rh) rh.textContent = anchor ? 'Đã đánh dấu từ đầu. Chạm từ cuối để chọn cả đoạn.' : 'Chạm từ đầu tiên, rồi chạm từ cuối cùng của đoạn cần chọn.';
      on ? picked.add(id) : picked.delete(id); card.classList.toggle('on', on); const ck = card.querySelector('.vc-ck'); if (ck) ck.checked = on; pkN(); return;
    }
    const b = e.target.closest('[data-a]'); if (!b) return; const id = b.closest('[data-id]').dataset.id, w = store.get('wwords', id); if (!w) return;
    if (b.dataset.a === 'say') say(w.word, bcp);
    else if (b.dataset.a === 'edit') { editId = id; drawBank(); scrollTo(0, 0); $('#vfWord')?.focus(); }
    else if (b.dataset.a === 'card') toDeckDialog(lang, [{ ...w, id }]);
    else if (b.dataset.a === 'del') { if (confirm(`Xóa từ “${w.word}”? (vào Thùng rác, giữ 30 ngày)`)) { store.del('wwords', id); drawBank(); } }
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
      if (on.has(key(w))) { if (w.cat !== name) { store.put('wwords', w.id, { cat: name }); n++; } } // nhóm được tích: vào mục (kể cả khi vừa đổi tên mục)
      else if (cur && w.cat === cur) { store.put('wwords', w.id, { cat: '' }); n++; } // bỏ tích nhóm đang thuộc mục: đưa ra khỏi mục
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
    <div class="row"><label class="dim grow">Mục lớn<input id="vfCat" type="text" list="vfCats" value="${esc(w.cat || '')}" placeholder="HSK 1, Đời sống…"></label>${cm.datalist('vfCats', getLang(), 'top', cats)}<label class="dim grow">Nhóm<input id="vfGroup" type="text" list="vfGroups" value="${esc(w.group || '')}" placeholder="Bài 1, Chủ đề…"></label>${cm.datalist('vfGroups', getLang(), 'sub', groups)}</div>
    <div class="row"><button class="btn primary" id="vfSave">${w.id ? 'Lưu thay đổi' : 'Lưu từ'}</button>${w.id ? '' : '<button class="btn" id="vfNext" title="Lưu rồi mở ô trống để thêm từ kế tiếp, giữ nguyên mục lớn và nhóm">＋ Lưu và thêm tiếp</button>'}<button class="btn" id="vfCancel">Hủy</button></div></div>`;
}
function wireForm(lang) {
  $('#vfCancel').onclick = () => { editId = ''; carry = null; drawBank(); };
  $('#vfNext')?.addEventListener('click', () => { const c = $('#vfCat').value.trim(), g = $('#vfGroup').value.trim(); $('#vfSave').click(); if (editId) return; carry = { cat: c, group: g }; editId = '_new'; drawBank(); $('#vfWord')?.focus(); });
  $('#vfSave').onclick = () => {
    const word = $('#vfWord').value.trim(); if (!word) { toast('Hãy nhập từ'); return; }
    const d = { word, pron: $('#vfPron').value, meaning: $('#vfMean').value, sentence: $('#vfSent').value, sentMean: $('#vfSentM').value, note: $('#vfNote').value, group: $('#vfGroup').value, cat: $('#vfCat').value };
    if (editId && editId !== '_new') { adopt(lang, d.cat); const before = { ...store.get('wwords', editId) }; store.put('wwords', editId, { pron: d.pron.trim(), meaning: d.meaning.trim(), sentence: d.sentence.trim(), sentMean: d.sentMean.trim(), note: d.note.trim(), group: d.group.trim(), cat: d.cat.trim() }); const nl = wl.propagate(editId, before); toast(nl ? `Đã lưu thay đổi ✓ (cập nhật ${nl} thẻ / từ Viết chữ liên kết)` : 'Đã lưu thay đổi ✓'); }
    else { const r = putWord(lang, d, 'fill'); toast(r === 'new' ? 'Đã thêm từ ✓' : 'Từ này đã có (đã bổ sung phần còn thiếu nếu có)'); }
    editId = ''; carry = null; drawBank();
  };
}

// ---------- nhập nhiều từ ----------
function drawImport() {
  const lang = getLang(), groups = groupsOf(wordsOf(lang));
  root.innerHTML = `${nav('import')}
    <div class="qcard">
      <details class="help"><summary>📖 Cú pháp nhập từ</summary><pre class="mono nw-syn">${esc(SYN)}</pre>
        <p>Mỗi từ một dòng, các cột: <b>từ | phiên âm | nghĩa | câu ví dụ | ghi chú</b>, cách nhau bằng dấu | hoặc Tab (dán thẳng từ Excel, Google Sheets, Quizlet đều được). Chỉ cần <b>từ | nghĩa</b> cũng được: khi đó phiên âm để trống. Câu ví dụ và ghi chú có thể bỏ trống. Muốn kèm nghĩa của câu ví dụ (không bắt buộc) thì viết ngay sau câu, cách bằng “ = ” (có dấu cách hai bên).</p>
        <p>Dòng “<b class="gt">@mục: Tên mục</b>” mở một <b>mục lớn</b>; các nhóm phía dưới thuộc mục đó. Dòng bắt đầu bằng “<b># </b>” (hoặc “@nhóm:”) là tên nhóm cho các từ bên dưới. Nghĩa có nhiều cách hiểu thì cách nhau bằng dấu ; để bài tập gõ từ nhận cả hai. Dòng “T: …” của bài tập cũ cũng nhập được.</p></details>
      <details class="help"><summary>🤖 Nhờ AI lập danh sách từ (prompt)</summary>
        <div class="row"><label class="dim grow">Chủ đề<input id="vpTopic" type="text" placeholder="đồ ăn, du lịch, công việc… (để trống: AI tự chọn)"></label><label class="dim">Số từ <input id="vpN" type="number" min="5" max="100" value="20" style="width:76px"></label><label class="dim">Trình độ <input id="vpLv" type="text" placeholder="HSK2, N4, A2…" style="width:110px"></label></div>
        <div class="row"><label class="dim grow">Mục lớn (không bắt buộc)<input id="vpCat" type="text" list="vpCats" placeholder="để trống: AI tự chia mục nếu cần"></label><datalist id="vpCats">${catsOf(wordsOf(lang)).map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
        <textarea id="vpOut" class="mono" rows="9" readonly spellcheck="false"></textarea>
        <div class="row"><button class="btn primary" id="vpCopy">📤 Chép prompt</button><button class="btn" id="vpPaste">📋 Dán kết quả của AI</button></div>
        <div class="dim">Chép prompt → dán vào ChatGPT hoặc Claude → chép kết quả → quay lại bấm “Dán kết quả của AI”.</div></details>
      <label class="dim">Nội dung nhập<textarea id="viText" class="mono" rows="12" spellcheck="false" lang="${langInfo(lang).bcp}" placeholder="Dán danh sách từ theo cú pháp ở trên vào đây…"></textarea></label>
      <div class="row"><label class="dim grow">Mục lớn mặc định (cho các từ chưa có dòng @mục)<input id="viCat" type="text" list="viCats" placeholder="(không bắt buộc)" value="${esc(F.cat && F.cat !== '_none' ? F.cat : '')}"></label>${cm.datalist('viCats', getLang(), 'top', catsOf(wordsOf(lang)))}
        <label class="dim grow">Nhóm mặc định (cho các từ chưa có dòng nhóm)<input id="viGroup" type="text" list="viGroups" placeholder="(không bắt buộc)" value="${esc(F.group && F.group !== '_none' ? F.group : '')}"></label>${cm.datalist('viGroups', getLang(), 'sub', groups)}</div>
      <div class="row"><label class="dim grow">🎓 Gắn thẳng vào khóa học<select id="viCrs"><option value="">Không gắn khóa nào</option>${cm.courses(lang).map(c => `<option value="${esc(c.id)}" ${c.id === cm.filter(lang) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="_new">＋ Tạo khóa học mới…</option></select></label></div>
      <div class="dim">Với từ đã có trong kho:</div>
      <div class="seg" id="viMode"><button data-m="fill" class="on">Bổ sung ô còn trống</button><button data-m="over">Ghi đè bằng dữ liệu mới</button><button data-m="skip">Bỏ qua</button></div>
      ${lang === 'zh' ? '<label class="dim"><input type="checkbox" id="viPin" checked> Tự thêm pinyin cho từ chữ Hán chưa có phiên âm (cần mạng)</label>' : ''}
      <div id="viCheck" class="dim"></div>
      <div class="row"><button class="btn primary" id="viGo">📥 Nhập vào kho</button><button class="btn" id="viFile">📥 Mở file .txt / .csv</button><button class="btn" id="viEx">Chèn ví dụ</button></div>
    </div>`;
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
  const elsewhere = ws => ws.filter(w => { const o = store.get('wwords', lang + '_' + (w.word || '').trim()); return o && !o.deleted && o.cat && w.cat && o.cat !== w.cat; }).length;
  const merges = ws => { // số từ trùng chữ khác nghĩa sẽ được nối thêm nghĩa (so với Kho và với các dòng trước trong cùng đợt)
    if (mode !== 'fill') return 0; const cur = new Map(), hit = new Set();
    for (const w of ws) { const k = (w.word || '').trim(); if (!k) continue; const o = store.get('wwords', lang + '_' + k), m0 = cur.has(k) ? cur.get(k) : (o && !o.deleted ? o.meaning || '' : null);
      if (m0 === null) { cur.set(k, w.meaning || ''); continue; } const m = addParts(m0, w.meaning); if (m0 && m !== m0) hit.add(k); cur.set(k, m); }
    return hit.size;
  };
  const check = () => {
    const v = $('#viCrs').value, p = parseVocab(ta.value, $('#viGroup').value, defCat(v)), ws = p.words, ew = elsewhere(ws), mg = merges(ws), g = new Set(ws.map(w => (w.cat || '') + '\u0001' + w.group).filter(x => !x.endsWith('\u0001'))), k = new Set(ws.map(w => w.cat).filter(Boolean)), have = new Set(wordsOf(lang).map(w => w.word));
    $('#viCheck').innerHTML = ws.length ? `<span class="ok">✓ ${ws.length} từ</span> · ${ws.filter(w => w.pron).length} có phiên âm · ${ws.filter(w => w.sentence).length} có ví dụ${ws.some(w => w.sentMean) ? ` (${ws.filter(w => w.sentMean).length} có nghĩa câu)` : ''}${k.size ? ` · ${k.size} mục` : ''}${g.size ? ` · ${g.size} nhóm` : ''} · ${ws.filter(w => have.has(w.word)).length} từ đã có trong kho` + (mg ? `<div>🔀 ${mg} từ trùng chữ nhưng khác nghĩa: sẽ nối thêm nghĩa mới vào sau dấu “;” (vẫn là một từ, không mất nghĩa nào).</div>` : "") + (ew ? `<div class="crs-warn">${ew} từ đã nằm ở mục khác: chọn “Ghi đè” bên dưới để chuyển sang mục mới, không thì giữ chỗ cũ (mỗi từ chỉ ở một nơi).</div>` : '') + crsInfo(ws, v) + (p.errors.length ? `<div class="bad">${p.errors.length} dòng chưa có nghĩa (vẫn nhập, bạn bổ sung sau):</div>` + p.errors.slice(0, 6).map(e => `<div class="bad">${esc(e.msg)}</div>`).join('') : '') : 'Chưa có từ nào.';
  };
  ta.addEventListener('input', check); $('#viGroup').addEventListener('input', check); $('#viCat').addEventListener('input', check); $('#viCrs').addEventListener('change', check); check();
  $$('#viMode button', root).forEach(b => { b.onclick = () => { mode = b.dataset.m; $$('#viMode button', root).forEach(x => x.classList.toggle('on', x === b)); check(); }; });
  const refreshP = () => { $('#vpOut').value = vocabBankPrompt({ lang, topic: $('#vpTopic').value.trim(), n: Math.max(5, Math.min(100, +$('#vpN').value || 20)), level: $('#vpLv').value.trim(), cat: $('#vpCat').value.trim() }); }; $('#vpTopic').addEventListener('input', refreshP); $('#vpCat').addEventListener('input', refreshP); $('#vpN').addEventListener('input', refreshP); $('#vpLv').addEventListener('input', refreshP); refreshP();
  $('#vpCopy').onclick = async () => { refreshP(); try { await navigator.clipboard.writeText($('#vpOut').value); toast('Đã chép prompt ✓'); } catch { $('#vpOut').select(); document.execCommand?.('copy'); toast('Đã chọn sẵn prompt: nhấn Ctrl+C để chép'); } };
  $('#vpPaste').onclick = async () => { let t = ''; try { t = (await navigator.clipboard.readText()).trim(); } catch { /* bị chặn */ } if (!t) { toast('Chưa đọc được bộ nhớ tạm: hãy dán (Ctrl+V) kết quả vào ô nội dung'); return; } ta.value = (ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n\n' : '') + t.replace(/^```\w*\n?|\n?```$/g, '').trim(); check(); toast('Đã dán vào ô nội dung ✓'); };
  $('#viEx').onclick = () => { if (!ta.value.trim() || confirm('Thay nội dung đang có bằng ví dụ?')) { ta.value = sampleFor(lang); check(); } };
  $('#viFile').onclick = () => pickFile('.txt,.csv,text/plain,text/csv').then(async ([f]) => { if (f) { let t = await f.text(); if (/\.csv$/i.test(f.name)) t = t.replace(/^﻿/, '').split(/\r?\n/).map(l => l.replace(/"([^"]*)"/g, (m, s) => s.replace(/,/g, '\u0001')).split(',').map(c => c.replace(/\u0001/g, ',').trim()).join(' | ')).join('\n'); ta.value = t.replace(/^﻿/, ''); check(); } });
  $('#viGo').onclick = async () => {
    if (!parseVocab(ta.value, $('#viGroup').value, $('#viCat').value).words.length) { toast('Chưa có từ nào để nhập'); return; }
    let v = $('#viCrs').value;
    if (v === '_new') {
      const name = (prompt('Tên khóa học mới (ví dụ: HSK 1):') || '').trim(); if (!name) return;
      const ex = cm.courses(lang).find(c => c.name.trim().toLowerCase() === name.toLowerCase());
      v = ex ? ex.id : uid(); if (!ex) store.put('folders', v, { name, lang, parent: '', created: Date.now() });
    }
    const p = parseVocab(ta.value, $('#viGroup').value, defCat(v));
    if (v) { // gắn mục lớn vào khóa trước khi lưu từ, để từ hiện ngay trong khóa đó
      const o = others(p.words, v), move = o.length && confirm(`Mục ${o.join(', ')} đang thuộc khóa ${[...new Set(o.map(k => cm.courseName(cm.courseOf('vcat', k, lang))))].join(', ')}.\nChuyển cả mục sang khóa “${cm.courseName(v)}”? (Bấm Hủy để giữ mục đó ở khóa cũ.)`);
      for (const k of new Set(p.words.map(w => w.cat).filter(Boolean))) { const c = cm.courseOf('vcat', k, lang); if (!c || (c !== v && move)) cm.set('vcat', k, lang, { course: v }); }
      if (cm.filter(lang) && cm.filter(lang) !== v) cm.setFilter(lang, v); // đang lọc khóa khác thì chuyển sang khóa vừa nhập, không thì từ mới bị ẩn
    }
    const z = s => (lang === 'zh' ? zhText(s, 'zh') : s); p.words.forEach(w => { w.word = z(w.word); w.sentence = z(w.sentence); });
    let pn = 0; if ($('#viPin')?.checked) { try { pn = await autoPinyin(p.words); } catch { toast('Không tải được thư viện pinyin (cần mạng): đã nhập mà chưa thêm pinyin', 3500); } }
    const c = { new: 0, upd: 0, mrg: 0, same: 0, skip: 0 }; noAdopt = !v; try { for (const w of p.words) { const r = putWord(lang, w, mode); if (r) c[r]++; } } finally { noAdopt = false; }
    if (!v && cm.filter(lang)) cm.setFilter(lang, ''); // không gắn khóa: bỏ lọc khóa để thấy các từ vừa nhập
    toast(`Đã nhập: ${c.new} từ mới${c.upd ? `, cập nhật ${c.upd}` : ''}${c.mrg ? `, nối thêm nghĩa cho ${c.mrg} từ trùng chữ` : ''}${c.skip + c.same ? `, bỏ qua ${c.skip + c.same} từ đã có` : ''}${pn ? ` · thêm pinyin cho ${pn} từ` : ''}${v ? ` · vào khóa ${cm.courseName(v)}` : ''}`, 4500);
    view = 'bank'; F.cat = ''; F.group = ''; F.q = ''; F.sort = 'new'; render(root);
  };
}

// ---------- bài tập từ vựng ----------
function drawSetup() {
  const lang = getLang(), all = wordsOf(lang), groups = groupsOf(all), nWeak = all.filter(weak).length, week = Date.now() - 7 * 864e5, nNew = all.filter(w => (w.created || 0) > week).length;
  const withMeaning = all.filter(w => w.meaning).length;
  const cats = catsOf(all), catOfT = T.group.startsWith('_c:') ? T.group.slice(3) : null; // '_c:Tên mục' = lấy cả mục lớn
  const gopts = groups.flatMap(g => { const ws = all.filter(w => w.group === g), cs = [...new Set(ws.map(w => w.cat || ''))]; // nhóm trùng tên ở nhiều mục lớn: tách riêng từng mục
    return cs.length < 2 ? [{ v: g, t: g, ws }] : cs.map(c => ({ v: '_g:' + encodeURIComponent(c) + '/' + encodeURIComponent(g), t: (c || 'Chưa có mục') + ' › ' + g, ws: ws.filter(w => (w.cat || '') === c) })); });
  // Sổ thẻ: '_d:*' = toàn bộ thẻ từ, '_d:<mã thư mục>' (gồm cả nhóm con), '_d:_none' = thẻ chưa xếp thư mục
  const cw = vp.cardWords(lang), dopts = [{ v: '_d:*', t: 'Toàn bộ sổ thẻ', ws: cw }, ...decks.list(lang).map(d => ({ v: '_d:' + d.id, t: (d.depth ? '└ ' : '') + d.n, ws: cw.filter(w => vp.inDeck(w, d.id)) })), { v: '_d:_none', t: 'Chưa xếp thư mục', ws: cw.filter(w => !w.deck) }].filter(o => o.ws.length);
  if (T.group && !['_weak', '_new', '_none'].includes(T.group) && !(T.group.startsWith('_d:') ? dopts.some(o => o.v === T.group) : catOfT !== null ? cats.includes(catOfT) : gopts.some(o => o.v === T.group))) T.group = '';
  const seg = (id, cur, items) => `<div class="seg" id="${id}">${items.map(([v, t]) => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  root.innerHTML = `${nav('test')}
    <div class="qcard"><b>✍️ Làm bài tập từ vựng</b>
      <div class="dim">${all.length} từ trong kho · ${withMeaning} từ có nghĩa dùng được cho bài tập${cw.length ? ` · ${cw.length} thẻ từ trong Sổ thẻ` : ''}</div>
      <label class="dim">Lấy từ<select id="vsGroup"><option value="">Tất cả từ (${all.length})</option>${cats.map(c => `<option value="_c:${esc(c)}" ${T.group === "_c:" + c ? "selected" : ""}>🗃 Mục: ${esc(c)} (${all.filter(w => w.cat === c).length})</option>`).join("")}${gopts.map(o => `<option value="${esc(o.v)}" ${T.group === o.v ? 'selected' : ''}>🔖 Nhóm: ${esc(o.t)} (${o.ws.length})</option>`).join('')}${nWeak ? `<option value="_weak" ${T.group === '_weak' ? 'selected' : ''}>Từ hay sai (${nWeak})</option>` : ''}${nNew ? `<option value="_new" ${T.group === '_new' ? 'selected' : ''}>Từ mới thêm 7 ngày qua (${nNew})</option>` : ''}${dopts.length ? `<optgroup label="🗂 Sổ thẻ">${dopts.map(o => `<option value="${esc(o.v)}" ${T.group === o.v ? 'selected' : ''}>${o.v === '_d:*' ? '🗂' : o.v === '_d:_none' ? '📭' : '📇'} ${esc(o.t)} (${o.ws.length})</option>`).join('')}</optgroup>` : ''}</select></label>
      <div class="dim">Cách chọn từ</div>${seg('vsPickM', T.pickM, [['smart', '📈 Ưu tiên từ cần ôn'], ['rand', '🎲 Ngẫu nhiên']])}
      <div class="dim" id="vsPickH"></div>
      <label class="dim">Số câu <select id="vsCount">${[10, 20, 30, 50, 0].map(n => `<option value="${n}" ${T.count === n ? 'selected' : ''}>${n ? n : 'Tất cả'}</option>`).join('')}</select></label>
      <div class="dim">Dạng bài</div>${seg('vsForm', T.form, [['mc', '🔘 Trắc nghiệm 4 ý'], ['type', '⌨️ Gõ từ'], ...(canWrite(lang) ? [['write', '✍️ Viết chữ']] : []), ['mix', canWrite(lang) ? '🔀 Trộn cả ba' : '🔀 Trộn cả hai']])}
      <div class="dim">Chiều hỏi</div>${seg('vsDir', T.dir, [['w2m', 'Từ → Nghĩa'], ['m2w', 'Nghĩa → Từ'], ['mix', '🔀 Trộn']])}
      <div class="dim" id="vsHint"></div>
      <label class="dim"><input type="checkbox" id="vsHintOn" ${T.hint ? 'checked' : ''}> Hiện phiên âm gợi ý khi hỏi “Từ → Nghĩa”</label>
      <label class="dim"><input type="checkbox" id="vsSpeak" ${T.speak ? 'checked' : ''}> Máy đọc từ khi hiện câu hỏi</label>
      <label class="dim"><input type="checkbox" id="vsAcc" ${T.accept ? 'checked' : ''}> Khi gõ từ, chấp nhận gõ phiên âm (không dấu) thay cho chữ gốc</label>
      <div class="row"><button class="btn primary big" id="vsGo">▶ Bắt đầu</button></div></div>`;
  bindNav();
  const hint = () => { $('#vsHint').textContent = T.form === 'mc' ? 'Mỗi câu có 4 đáp án, bấm hoặc nhấn phím 1–4.' : T.form === 'type' ? 'Gõ đáp án rồi nhấn Enter. Hỏi “Từ → Nghĩa” thì gõ nghĩa (nhận nhiều nghĩa cách nhau bằng ;, châm chước gõ sai một chữ); hỏi “Nghĩa → Từ” thì gõ từ.' : T.form === 'write' ? 'Hiện nghĩa và phiên âm, bạn viết chữ vào ô theo đúng thứ tự nét rồi bấm Nộp. Đạt từ 70 điểm; Gợi ý trừ điểm, Xem nét thì chữ đó tối đa 40. Từ không có chữ Hán / kana hoặc dài quá 6 chữ sẽ chuyển sang gõ từ.' : canWrite(lang) ? 'Mỗi câu ngẫu nhiên là trắc nghiệm, gõ từ hoặc viết chữ.' : 'Mỗi câu ngẫu nhiên là trắc nghiệm hoặc gõ từ.'; };
  hint();
  const pickH = () => { $('#vsPickH').textContent = T.pickM === 'smart' ? 'Hay hỏi từ chưa làm bao giờ, từ hay sai và từ lâu chưa gặp; từ vừa làm đúng sẽ ít bị hỏi lại.' : 'Bốc ngẫu nhiên, mọi từ có cơ hội như nhau.'; };
  pickH();
  for (const [id, key] of [['vsForm', 'form'], ['vsDir', 'dir'], ['vsPickM', 'pickM']]) $$('#' + id + ' button', root).forEach(b => { b.onclick = () => { T[key] = b.dataset.v; saveSetup(); $$('#' + id + ' button', root).forEach(x => x.classList.toggle('on', x === b)); hint(); pickH(); }; });
  $('#vsGo').onclick = () => {
    Object.assign(T, { group: $('#vsGroup').value, count: +$('#vsCount').value, hint: $('#vsHintOn').checked, speak: $('#vsSpeak').checked, accept: $('#vsAcc').checked }); saveSetup();
    if (T.group.startsWith('_d:')) { const o = dopts.find(x => x.v === T.group); start(o ? o.ws : [], cw); return; }
    let ws = all.filter(w => w.meaning); if (T.group.startsWith('_c:')) ws = ws.filter(w => w.cat === T.group.slice(3)); else if (T.group === '_weak') ws = ws.filter(weak); else if (T.group === '_new') ws = ws.filter(w => (w.created || 0) > week); else if (T.group) { const o = gopts.find(x => x.v === T.group); ws = o ? ws.filter(w => o.ws.includes(w)) : []; }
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
    const dir = T.dir === 'mix' ? (Math.random() < 0.5 ? 'w2m' : 'm2w') : T.dir; const wOk = writable(w), forms = ['mc', 'type', ...(wOk ? ['write'] : [])];
    let form = T.form === 'mix' ? forms[Math.floor(Math.random() * forms.length)] : T.form, opts = null;
    if (form === 'write') { if (wOk) return { w, dir: 'm2w', form, opts: null, st: null }; form = 'type'; } // từ không viết được (không có chữ Hán / kana, hoặc quá dài): chuyển sang gõ từ
    if (form === 'mc') { const d = distractors(w, dir, pool); if (d) opts = shuf([dir === 'w2m' ? w.meaning : w.word, ...d]); else form = 'type'; } // quá ít từ để ghép đủ 4 đáp án: câu này chuyển sang gõ từ
    return { w, dir, form, opts };
  });
}
function start(words, pool) {
  if (!words.length) { toast('Chưa có từ nào (có nghĩa) trong phần đã chọn'); return; }
  const qs = makeQs(words, pool); if (!qs.length) return;
  run = { qs, i: 0, res: [], answered: false, pool, done: false }; view = 'run'; drawQ();
}
function drawQ() {
  const r = run, q = r.qs[r.i], bcp = langInfo(q.w.lang || 'zh').bcp, w = q.w, ok = r.res.filter(x => x.ok).length;
  const prompt = q.form === 'write' ? '' : q.dir === 'w2m' ? `<div class="vq-main gt" lang="${bcp}">${esc(w.word)}</div>${T.hint && w.pron ? `<div class="vq-pron dim">${esc(w.pron)}</div>` : ''}` : `<div class="vq-main vq-mean">${esc(w.meaning)}</div>`;
  const dirLbl = q.dir === 'w2m' ? 'Chọn / gõ NGHĨA của từ' : 'Chọn / gõ TỪ có nghĩa';
  root.innerHTML = `<div class="vq-top"><button class="btn" id="vqExit">✕ Thoát</button><progress max="${r.qs.length}" value="${r.i}"></progress><span class="dim">Câu ${r.i + 1}/${r.qs.length} · ✓ ${ok}</span></div>
    <div class="qcard vq" data-form="${q.form}"><div class="dim">${q.form === 'mc' ? '🔘 Trắc nghiệm' : q.form === 'write' ? '✍️ Viết chữ' : '⌨️ Gõ từ'} · ${q.form === 'write' ? 'Viết TỪ có nghĩa' : dirLbl}</div>
      ${prompt}<div class="row c"><button class="btn" id="vqSay" title="Nghe từ">🔊 Nghe từ</button></div>
      ${q.form === 'mc' ? `<div class="vq-opts">${q.opts.map((o, k) => `<button class="btn vq-o" data-k="${k}"><i>${k + 1}</i><span class="${q.dir === 'm2w' ? 'gt' : ''}" ${q.dir === 'm2w' ? `lang="${bcp}"` : ''}>${esc(o)}</span></button>`).join('')}</div>`
        : q.form === 'write' ? `<div class="vnhost"></div><div class="row c"><button class="btn" id="vqDk" title="Không biết: tính là sai và xem đáp án">Không biết</button></div>`
        : `<div class="row"><input id="vqIn" class="vq-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ${q.dir === 'm2w' ? `lang="${bcp}"` : ''} placeholder="${q.dir === 'm2w' ? 'Gõ từ…' : 'Gõ nghĩa…'}"><button class="btn primary" id="vqCheck">Kiểm tra</button><button class="btn" id="vqDk" title="Không biết: tính là sai và xem đáp án">Không biết</button></div>`}
      <div id="vqFb"></div><div class="row c"><button class="btn primary big" id="vqNext" hidden>Tiếp →</button></div></div>`;
  r.answered = false; $('#vqExit').onclick = exitRun;
  const speak = () => say(w.word, bcp); $('#vqSay').onclick = speak; if (T.speak && q.dir === 'w2m') setTimeout(speak, 150);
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
  const e = X.emptyCount(q.st); if (e && !confirm(`${e} ô chưa viết gì. Vẫn nộp?`)) return;
  q.grading = true; const wr = await X.gradeWrite(wqOf(q), lang, q.st).finally(() => { q.grading = false; });
  if (run !== r || r.qs[r.i] !== q || r.answered) return; // đã thoát hoặc sang câu khác trong lúc chấm
  X.recordWrite(lang, q.st, wr); $('#vqDk')?.closest('.row')?.remove();
  finishAnswer(q, wr.ok, `viết được ${wr.score} điểm`, `${wr.score} điểm`); mountW(q, wr);
}
function giveUpW(q) {
  if (!run || run.answered || q.grading) return; $('#vqDk')?.closest('.row')?.remove();
  const h = $('.vnhost', root); if (h) { h.style.pointerEvents = 'none'; h.style.opacity = '.45'; }
  finishAnswer(q, false, '');
}
function feedback(q, ok, extra) {
  const w = q.w, ans = q.dir === 'w2m' ? w.meaning : w.word;
  $('#vqFb').innerHTML = `<div class="vq-fb ${ok ? 'good' : 'bad'}"><b>${ok ? '✓ Đúng' + (extra ? ` (${extra})` : '') : '✗ Chưa đúng'}</b><div>Đáp án: <b class="${q.dir === 'm2w' ? 'gt' : ''}">${esc(ans)}</b>${w.pron ? ` <span class="dim">${esc(w.pron)}</span>` : ''}</div>${q.dir === 'm2w' ? '' : `<div class="dim">${esc(w.word)}</div>`}${w.sentence ? `<div class="dim gt">${esc(w.sentence)}</div>` : ''}${w.note ? `<div class="dim">📝 ${esc(w.note)}</div>` : ''}</div>${!ok && q.form === 'type' ? '<div class="row c"><button class="btn" id="vqForce" title="Đáp án của bạn đúng nghĩa nhưng app chưa nhận ra (ví dụ từ đồng nghĩa)">Tính là đúng</button></div>' : ''}`;
  $('#vqForce')?.addEventListener('click', () => { const x = run.res[run.res.length - 1]; if (x && !x.ok) { x.ok = true; x.forced = true; combo.undoMiss(); tracker.forced(); sfx.answer(true); feedback(q, true, 'bạn tự xác nhận'); updateTop(); } });
}
function updateTop() { const r = run; const s = $('.vq-top .dim', root); if (s) s.textContent = `Câu ${r.i + 1}/${r.qs.length} · ✓ ${r.res.filter(x => x.ok).length}`; }
function finishAnswer(q, ok, given, extra) {
  const r = run; r.answered = true; r.res.push({ w: q.w, q, ok, given, forced: false }); combo.hit(ok); sfx.answer(ok); if (given !== '') tracker.quiz(ok, { silent: true }); // tính vào “Câu và thẻ”; bấm “không biết” thì không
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
  const j = giveUp ? { ok: false } : judge(q, given); inp.disabled = true; $('#vqCheck').disabled = true; $('#vqDk').disabled = true;
  finishAnswer(q, j.ok, given, j.near);
}
function next() { const r = run; if (!r.answered) return; if (r.i + 1 >= r.qs.length) { finish(); return; } r.i++; drawQ(); scrollTo(0, 0); }
function flushStats(res) { // ghi kết quả vào từng từ (đếm đúng / sai) một lần khi kết thúc
  vp.record(res.map(x => ({ w: x.w, ok: x.ok }))); // Kho hoặc Sổ thẻ, kèm lần gặp gần nhất để lần sau chọn từ thông minh
}
function finish() { const r = run; r.done = true; flushStats(r.res); tracker.test(Math.round(100 * r.res.filter(x => x.ok).length / Math.max(1, r.res.length))); view = 'result'; drawResult(); scrollTo(0, 0); }
function exitRun() { const r = run; if (r && r.res.length && !r.done && !confirm('Thoát bài? Kết quả các câu đã làm vẫn được ghi nhận.')) return; if (r && r.res.length && !r.done) flushStats(r.res); run = null; view = 'test'; render(root); }
function drawResult() {
  const r = run, n = r.res.length, ok = r.res.filter(x => x.ok).length, pct = Math.round(100 * ok / Math.max(1, n)), bad = r.res.filter(x => !x.ok), bcp = langInfo(getLang()).bcp;
  root.innerHTML = `<div class="qcard"><div class="rvbig">${pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'} ${ok}/${n} câu đúng (${pct}%)</div>
    <div class="dim">${bad.length ? `${bad.length} từ chưa đúng, các từ này sẽ hay xuất hiện ở mục “Từ hay sai”.` : 'Không sai từ nào, rất tốt!'}</div>
    <div class="row">${bad.length ? '<button class="btn primary" id="vrRetry">🔁 Làm lại các từ sai</button>' : ''}<button class="btn ${bad.length ? '' : 'primary'}" id="vrAgain">🎲 Bài mới</button>${bad.some(x => x.w.src !== 'c') ? '<button class="btn" id="vrCards" title="Thêm các từ sai vào Sổ thẻ để ôn theo lịch lặp lại">📒 Lưu từ sai</button>' : ''}<button class="btn" id="vrBank">← Kho từ vựng</button></div></div>
    <div class="cards wvl">${r.res.map(x => `<div class="card wvrow" style="cursor:default"><div class="ci"><span><b class="wvw" lang="${bcp}">${esc(x.w.word)}</b> <span class="wvp dim">${esc(x.w.pron || '')}</span></span><span class="wvm">${esc(x.w.meaning || '')}</span>${!x.ok && x.given ? `<span class="bad">Bạn chọn / gõ: ${esc(x.given)}</span>` : ''}</div><span class="${x.ok ? 'ok' : 'bad'}">${x.ok ? '✓' : '✗'}</span></div>`).join('')}</div>`;
  $('#vrBank').onclick = () => { run = null; view = 'bank'; render(root); };
  $('#vrAgain').onclick = () => { run = null; view = 'test'; render(root); };
  $('#vrRetry')?.addEventListener('click', () => { const pool = r.pool; start(bad.map(x => x.w.src === 'c' ? x.w : { ...(store.get('wwords', x.w.id) || x.w), id: x.w.id }), pool); }); // store.get trả bản ghi không có id: gắn lại để còn ghi kết quả
  $('#vrCards')?.addEventListener('click', () => toDeckDialog(getLang(), bad.filter(x => x.w.src !== 'c').map(x => ({ ...(store.get('wwords', x.w.id) || x.w), id: x.w.id }))));
}

// bàn phím khi đang làm bài: 1–4 chọn đáp án, Enter kiểm tra / sang câu tiếp
document.addEventListener('keydown', e => {
  if (!run || run.done || view !== 'run' || document.body.dataset.view !== 'review' || !root?.querySelector('.vq')) return;
  const r = run, q = r.qs[r.i];
  if (e.key === 'Enter') { e.preventDefault(); if (r.answered) next(); else if (q.form === 'type') answerType(); return; }
  if (q.form === 'mc' && !r.answered && /^[1-4]$/.test(e.key) && !e.target.matches('input,textarea,select')) { e.preventDefault(); answerMc(+e.key - 1); }
});
export function init() { /* không có gì cần khởi tạo trước: màn vẽ khi mở tab */ }
export function focus(cat = '', group = '') { reset(); F.cat = cat; F.group = group; } // màn Khóa học mở Kho tại một mục lớn / nhóm
