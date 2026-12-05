// Thêm thẻ có kiểm tra trùng: thẻ cùng chữ đã có thì không tạo thêm mà hỏi bạn từng từ.
//  - cùng nghĩa: “Bỏ qua (đã có)” hoặc “Vẫn thêm”; nếu sổ đã có sẵn 2 thẻ trở lên thì có nút xóa bớt thẻ trùng
//  - khác nghĩa: “Giữ thẻ cũ” / “Thay bằng nghĩa mới” / “Gộp hai nghĩa” / “Giữ cả hai”
// Dùng cho: Thêm thẻ (Sổ thẻ), Câu sai → thẻ (2 màn làm bài), Từ vựng trong video. Hàm so khớp cũng dùng cho “Kiểm tra từ trùng”.
import { esc, toast } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';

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
