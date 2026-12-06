// Thêm thẻ có kiểm tra trùng: thẻ cùng chữ đã có thì không tạo thêm mà hỏi bạn từng từ.
//  - cùng nghĩa: “Bỏ qua (đã có)” hoặc “Vẫn thêm”; nếu sổ đã có sẵn 2 thẻ trở lên thì có nút xóa bớt thẻ trùng
//  - khác nghĩa: “Giữ thẻ cũ” / “Thay bằng nghĩa mới” / “Gộp hai nghĩa” / “Giữ cả hai”
// Dùng cho: Thêm thẻ (Sổ thẻ), Câu sai → thẻ (2 màn làm bài), Từ vựng trong video. Hàm so khớp cũng dùng cho “Kiểm tra từ trùng”.
import { esc, toast } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as decks from './decks.js';
import * as cm from './cmeta.js';
import { undoBar } from './ask.js';

// khóa so khớp: bỏ khoảng trắng thừa, không phân biệt hoa / thường, bỏ dấu câu ở hai đầu; conv = hàm đổi phồn → giản (nếu đã tải)
export const fold = (s, conv = null) => { let t = String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase().replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu, ''); if (conv) t = conv(t); return t; };
const fm = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase().replace(/[.。!！?？;；,，]+$/u, '');
// thẻ dùng lâu nhất (ôn nhiều nhất) được giữ khi gộp
export const bestCard = cs => cs.slice().sort((a, b) => (b.reps || 0) - (a.reps || 0) || (b.last || 0) - (a.last || 0) || (a.created || 0) - (b.created || 0))[0];
const backText = c => (c.back || []).filter(Boolean).join(' · ');
// mặt sau mới có nằm trọn trong mặt sau đã có không
const sameMeaning = (back, olds) => { const have = new Set(olds.flatMap(c => (c.back || []).map(fm)).filter(Boolean)); const mine = (back || []).map(fm).filter(Boolean); return !mine.length || mine.every(x => have.has(x)); };
// gộp nhiều thẻ vào một: giữ lịch ôn của thẻ giữ, lấy thư mục / nối Kho / dấu câu yếu từ thẻ khác nếu thẻ giữ chưa có; thẻ bỏ vào Thùng rác
export function mergeCards(keep, others) {
  const p = {};
  for (const o of others) {
    if (!keep.deck && !p.deck && o.deck) p.deck = o.deck;
    if (!keep.wref && !p.wref && o.wref) p.wref = o.wref;
    if (o.weak && !keep.weak) p.weak = true;
    p.qok = (p.qok ?? keep.qok ?? 0) + (o.qok || 0); p.qbad = (p.qbad ?? keep.qbad ?? 0) + (o.qbad || 0);
    store.del('cards', o.id);
  }
  if (Object.keys(p).length) store.put('cards', keep.id, p);
  return others.length;
}

// list: [{ front, back: [...], title?, type?, deck? }] → Promise<{ added, skipped, changed, removed }>
export function addCards(lang, list, defaults = {}) {
  const all = cards.allCards(lang), by = new Map();
  for (const c of all) { const k = fold(c.front); if (k) (by.get(k) || by.set(k, []).get(k)).push(c); }
  const fresh = [], dups = [], seen = new Set();
  for (const x of list) {
    const front = String(x.front || '').trim(), k = fold(front); if (!k) continue;
    const back = (x.back || []).map(s => String(s || '').trim()).filter(Boolean);
    if (seen.has(k)) continue; seen.add(k); // cùng một từ hai lần trong danh sách mới: chỉ thêm một lần
    const olds = by.get(k);
    if (!olds) fresh.push({ ...defaults, ...x, front, back });
    else dups.push({ x: { ...defaults, ...x, front, back }, olds, same: sameMeaning(back, olds) });
  }
  const add = x => cards.addManual({ lang, front: x.front, back: x.back, ...(x.title ? { title: x.title } : {}), ...(x.type ? { type: x.type } : {}), deck: x.deck || '' });
  if (!dups.length) { fresh.forEach(add); return Promise.resolve({ added: fresh.length, skipped: 0, changed: 0, removed: 0 }); }
  return new Promise(resolve => dialog(dups, fresh, add, resolve));
}

function dialog(dups, fresh, add, resolve) {
  const pick = dups.map(d => (d.same ? 'skip' : 'old')), d = document.createElement('dialog');
  d.className = 'fcl-dlg dup-dlg';
  const opts = x => (x.same ? [['skip', '⏭ Bỏ qua (đã có)'], ['add', '＋ Vẫn thêm']] : [['old', '✔ Giữ thẻ cũ'], ['new', '✏️ Thay bằng nghĩa mới'], ['merge', '🔗 Gộp hai nghĩa'], ['add', '＋ Giữ cả hai']]);
  const row = (x, i) => `<div class="dup-row" data-i="${i}"><b class="gt">${esc(x.x.front)}</b>
      <div class="dim">${x.same ? '✓ Đã có trong Sổ thẻ, cùng nghĩa' : '⚠ Đã có trong Sổ thẻ nhưng khác nghĩa'}${x.olds.length > 1 ? ` · đang có ${x.olds.length} thẻ trùng` : ''}</div>
      ${x.olds.map(o => `<div class="dup-v"><span class="dim">Thẻ đang có:</span> <span class="gt">${esc(backText(o)) || '—'}</span></div>`).join('')}
      ${x.same ? '' : `<div class="dup-v dup-new"><span class="dim">Thẻ mới:</span> <span class="gt">${esc(x.x.back.join(' · ')) || '—'}</span></div>`}
      <div class="seg">${opts(x).map(([v, t]) => `<button type="button" data-v="${v}" class="${pick[i] === v ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${x.olds.length > 1 ? `<button type="button" class="btn" data-clean="${i}">🗑 Xóa ${x.olds.length - 1} thẻ trùng sẵn có (giữ thẻ đã ôn nhiều nhất)</button>` : ''}</div>`;
  const draw = () => {
    d.innerHTML = `<div class="hd"><span class="grow">🔍 <span>Từ đã có trong Sổ thẻ</span> (${dups.length})</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd form"><div class="dim">${fresh.length ? `${fresh.length} thẻ mới sẽ được thêm. ` : ''}Các từ dưới đây đã có thẻ, chọn cách xử lý từng từ:</div>
        ${dups.length > 2 ? `<div class="row"><button class="btn" data-allv="safe">Bỏ qua / giữ cũ hết</button><button class="btn" data-allv="add">Thêm hết</button></div>` : ''}
        <div class="dup-list">${dups.map(row).join('')}</div>
        <div class="row"><button class="btn primary" data-ok>✔ Xác nhận</button><button class="btn" data-x>Hủy</button></div></div>`;
  };
  const finish = r => { d.close(); d.remove(); resolve(r); };
  draw(); document.body.appendChild(d); d.showModal();
  d.addEventListener('click', e => {
    const t = e.target;
    const v = t.closest('[data-v]'); if (v) { pick[+v.closest('[data-i]').dataset.i] = v.dataset.v; draw(); return; }
    const al = t.closest('[data-allv]'); if (al) { dups.forEach((x, i) => { pick[i] = al.dataset.allv === 'add' ? 'add' : x.same ? 'skip' : 'old'; }); draw(); return; }
    const cl = t.closest('[data-clean]'); if (cl) { const x = dups[+cl.dataset.clean], keep = bestCard(x.olds), n = mergeCards(keep, x.olds.filter(o => o !== keep)); x.olds = [store.get('cards', keep.id) ? { ...store.get('cards', keep.id), id: keep.id } : keep]; toast(`Đã xóa ${n} thẻ trùng của “${x.x.front}” (vào Thùng rác)`); draw(); return; }
    if (t.closest('[data-ok]')) {
      let added = 0, skipped = 0, changed = 0;
      fresh.forEach(x => { add(x); added++; });
      dups.forEach((x, i) => {
        const p = pick[i], keep = bestCard(x.olds);
        if (p === 'add') { add(x.x); added++; }
        else if (p === 'new') { store.put('cards', keep.id, { back: x.x.back }); changed++; }
        else if (p === 'merge') { // ghép theo từng ô: ô cùng vị trí khác nội dung thành “cũ; mới”
          const b = [...(keep.back || [])]; x.x.back.forEach((s, j) => { if (b.some(o => fm(o) === fm(s))) return; if (j < b.length && b[j]) b[j] = b[j] + '; ' + s; else b.push(s); });
          store.put('cards', keep.id, { back: b }); changed++;
        }
        else skipped++;
      });
      finish({ added, skipped, changed }); return;
    }
    if (t === d || t.closest('[data-x]')) finish({ added: 0, skipped: 0, changed: 0, cancel: true });
  });
}
// câu báo kết quả dùng chung
export const report = (r, unit = 'thẻ') => (r.cancel ? '' : [r.added ? `Đã thêm ${r.added} ${unit}` : '', r.changed ? `cập nhật ${r.changed} thẻ cũ` : '', r.skipped ? `bỏ qua ${r.skipped} từ đã có` : ''].filter(Boolean).join(' · ') || 'Không thêm thẻ nào');

// Kho → Sổ thẻ: chọn thư mục thẻ cho các từ. “Theo mục lớn / nhóm của từ”: từ ở mục lớn “HSK1”, nhóm “Bài 1”
// vào thư mục thẻ “HSK1” › nhóm con “Bài 1” (tự tạo nếu chưa có, thư mục mới theo khóa học của mục lớn).
const BY = '__bycat';
function deckFor(lang, w) {
  const cat = String(w.cat || '').trim(), grp = String(w.group || '').trim();
  if (!cat && !grp) return '';
  if (!cat) return decks.add(lang, grp);
  const had = new Set(decks.list(lang).map(x => x.id)), top = decks.add(lang, cat), c = cm.courseOf('vcat', cat, lang);
  // thư mục vừa tạo theo khóa của mục lớn (không theo khóa đang lọc); thư mục có sẵn chỉ nhận khóa khi chưa có
  if (top && c && (!had.has(top) || !cm.courseOf('deck', top, lang))) cm.set('deck', top, lang, { course: c });
  return grp ? decks.add(lang, grp, top) : top;
}
export function toDeckDialog(lang, words, done, { deck: pre = '' } = {}) { // pre: thư mục thẻ chọn sẵn (Đối chiếu Kho ↔ Sổ thẻ)
  words = words.filter(w => w && w.word); if (!words.length) { toast('Hãy chọn ít nhất một từ'); return; }
  const LK = 'kho2deck:' + lang, last = (() => { try { return localStorage.getItem(LK) || ''; } catch { return ''; } })();
  const sorted = words.some(w => w.cat || w.group), pairs = [...new Set(words.map(w => [w.cat, w.group].filter(Boolean).join(' › ') || 'Chưa xếp thư mục'))];
  const first = decks.exists(pre) ? pre : sorted && (last === BY || !last) ? BY : decks.exists(last) ? last : '';
  const opts = sel => (sorted ? `<option value="${BY}" ${sel === BY ? 'selected' : ''}>📇 Theo mục lớn / nhóm của từng từ (tự tạo thư mục cùng tên)</option>` : '') + decks.options(lang, sel === BY ? '\u0001' : sel, { create: true }); // '\u0001': không chọn dòng nào của danh sách thư mục
  const d = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg';
  d.innerHTML = `<div class="hd"><span class="grow">📒 <span>Thêm vào Sổ thẻ</span> (${words.length})</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
    <div class="bd form"><div class="dim gt">${esc(words.slice(0, 12).map(w => w.word).join(', '))}${words.length > 12 ? '…' : ''}</div>
      <label class="dim">📇 Cho vào thư mục thẻ<select id="tdDeck">${opts(first)}</select></label>
      <div class="dim" id="tdBy" ${first === BY ? '' : 'hidden'}>Sẽ vào: <span class="gt">${esc(pairs.slice(0, 6).join(' · '))}${pairs.length > 6 ? '…' : ''}</span></div>
      <div class="dim td-warn" id="tdWarn" hidden></div>
      <label class="row" style="align-items:center;gap:6px"><input type="checkbox" id="tdMove" checked> <span>Từ đã có thẻ: chuyển thẻ đó sang thư mục này</span></label>
      <div class="row"><button class="btn primary" data-ok>✔ Thêm</button><button class="btn" data-x>Hủy</button></div></div>`;
  document.body.appendChild(d); d.showModal();
  const close = () => { d.close(); d.remove(); };
  // từ đã có thẻ nằm trong MỘT thư mục thẻ khác: tick “chuyển” sẽ kéo thẻ đó khỏi thư mục cũ (mỗi từ chỉ có một thẻ), nên báo số lượng
  // và chỉ tự tick khi không có thẻ nào như vậy (thẻ chưa xếp thư mục thì chuyển luôn, như trước)
  const haveBy = new Map(cards.allCards(lang).map(c => [fold(c.front), c])); let touched = false;
  const lowName = s => String(s || '').trim().toLowerCase();
  const nElsewhere = sel => words.reduce((n, w) => {
    const c = haveBy.get(fold(w.word)); if (!c || !decks.exists(c.deck)) return n;
    const want = sel === BY ? (w.cat ? (w.group ? `${w.cat} / ${w.group}` : w.cat) : w.group || '') : decks.nameOf(sel);
    return lowName(decks.nameOf(c.deck)) === lowName(want) ? n : n + 1;
  }, 0);
  const upWarn = () => {
    const sel = d.querySelector('#tdDeck').value, n = sel === '__new' ? 0 : nElsewhere(sel), w = d.querySelector('#tdWarn');
    w.hidden = !n; w.textContent = n ? `⚠ ${n} từ đã có thẻ ở thư mục thẻ khác. Tick ô dưới thì các thẻ đó bị chuyển sang đây và không còn ở thư mục cũ (mỗi từ chỉ có một thẻ). Bỏ tick thì thẻ cũ giữ nguyên chỗ.` : '';
    if (!touched) d.querySelector('#tdMove').checked = !n;
  };
  d.querySelector('#tdMove').onchange = () => { touched = true; };
  d.querySelector('#tdDeck').onchange = async e => {
    d.querySelector('#tdBy').hidden = e.target.value !== BY;
    if (e.target.value === '__new') {
      const id = decks.add(lang, await cm.askName('📇 Thư mục thẻ mới', { lang, level: 'top' }));
      e.target.innerHTML = opts(id || '');
    }
    upWarn();
  };
  upWarn();
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-x]')) { close(); return; }
    if (!e.target.closest('[data-ok]')) return;
    let sel = d.querySelector('#tdDeck').value; if (sel === '__new') sel = '';
    const move = d.querySelector('#tdMove').checked, by = new Map(cards.allCards(lang).map(c => [fold(c.front), c]));
    let added = 0, moved = 0, same = 0; const used = new Set();
    const { rec } = store.track(() => { for (const w of words) {
      const deck = sel === BY ? deckFor(lang, w) : sel; used.add(deck);
      const wid = w.id || lang + '_' + w.word, old = by.get(fold(w.word));
      if (old) {
        const p = {}; if (!old.wref) p.wref = wid; if (move && (old.deck || '') !== deck) { p.deck = deck; moved++; } else same++;
        if (Object.keys(p).length) store.put('cards', old.id, p);
      } else { const id = cards.addManual({ lang, front: w.word, back: [w.pron, w.meaning, w.sentence].filter(Boolean), title: 'Từ vựng', type: 'word', deck }); store.put('cards', id, { wref: wid }); by.set(fold(w.word), { id, deck }); added++; }
    } });
    try { localStorage.setItem(LK, sel); } catch { /* bỏ qua */ }
    close();
    const one = used.size === 1 ? [...used][0] : null;
    const where = one === null ? `${used.size} thư mục thẻ` : one ? `thư mục thẻ “${decks.nameOf(one)}”` : 'Sổ thẻ (chưa xếp thư mục)';
    const msg = [added ? `Đã thêm ${added} thẻ vào ${where}` : '', moved ? `chuyển ${moved} thẻ đã có` : '', same ? `${same} từ đã có thẻ` : ''].filter(Boolean).join(' · ') || 'Không có thay đổi';
    if ((added || moved) && rec.size) undoBar(msg, () => { store.revert(rec); toast('Đã hoàn tác ✓'); done?.(); }, 15000); else toast(msg, 4000);
    done?.();
  });
}
