// Xóa từ cho gọn và nhất quán. Kho từ vựng là bản gốc; mỗi từ có thể có thêm một thẻ (Sổ thẻ) và một từ Viết chữ
// (nối bằng wref, hoặc cùng chữ). Quy tắc:
//   - xóa từ trong Kho: hỏi một lần, mặc định xóa luôn thẻ và từ Viết chữ của từ đó (bỏ tích thì giữ lại)
//   - xóa thẻ hoặc từ Viết chữ riêng lẻ: từ trong Kho giữ nguyên (thẻ chỉ là một cách ôn)
//   - thẻ / từ Viết chữ còn trỏ về từ Kho đã xóa gọi là “sót”: nút 🧹 Dọn sót tìm và dọn chúng
//   - mọi lần xóa đều vào Thùng rác và có thanh Hoàn tác; chỉ khi tích “Xóa hẳn” mới không quay lại được
import { esc, toast } from './util.js';
import * as store from './store.js';
import { fold } from './cardadd.js';
import { undoable } from './ask.js';
import { trLines, tr } from './i18n.js';

const langOf = x => x.lang || 'zh';
const T = s => { const a = tr(s); return a !== s ? a : trLines(s); };

// thẻ và từ Viết chữ của một từ Kho. Thẻ câu (video) không tính. Nối bằng wref, hoặc cùng chữ khi chưa có wref.
export function linksOf(w) {
  const lang = langOf(w), key = fold(w.word);
  const cards = store.list('cards').filter(c => langOf(c) === lang && (c.wref === w.id || (!c.wref && c.type !== 'sentence' && key && fold(c.front) === key)));
  const hw = store.list('hwwords').filter(h => langOf(h) === lang && (h.wref === w.id || (!h.wref && key && fold(h.word) === key)));
  return { cards, hw };
}
// gom cho nhiều từ (không lặp)
export function scan(ws) {
  const words = new Map(), cards = new Map(), hw = new Map();
  for (const w of ws) { if (!w?.id || words.has(w.id)) continue; words.set(w.id, w); const l = linksOf(w); l.cards.forEach(c => cards.set(c.id, c)); l.hw.forEach(h => hw.set(h.id, h)); }
  return { words: [...words.values()], cards: [...cards.values()], hw: [...hw.values()] };
}
// xóa. o: { cards, hw } có xóa kèm không; hard: xóa hẳn khỏi Thùng rác (không hoàn tác được). Trả về số lượng.
export function wipe(ws, o = {}, after) {
  const s = scan(ws), cs = o.cards === false ? [] : s.cards, hs = o.hw === false ? [] : s.hw;
  const run = () => { s.words.forEach(w => store.del('wwords', w.id)); cs.forEach(c => store.del('cards', c.id)); hs.forEach(h => store.del('hwwords', h.id)); };
  const n = { words: s.words.length, cards: cs.length, hw: hs.length };
  if (o.hard) { run(); s.words.forEach(w => store.purge('wwords', w.id)); cs.forEach(c => store.purge('cards', c.id)); hs.forEach(h => store.purge('hwwords', h.id)); after?.(); }
  else undoable(summary(n), run, after);
  return n;
}
export const summary = n => `Đã xóa ${n.words} từ${n.cards ? `, ${n.cards} thẻ` : ''}${n.hw ? `, ${n.hw} từ Viết chữ` : ''}`;

// thẻ / từ Viết chữ còn trỏ về từ Kho đã bị xóa (chỉ tính khi từ Kho còn dấu “đã xóa”; từ chưa từng có trong Kho thì không phải sót)
export function orphans(lang) {
  const gone = id => { const w = store.get('wwords', id); return !!w && !!w.deleted; };
  return { cards: store.list('cards').filter(c => langOf(c) === lang && c.wref && gone(c.wref)), hw: store.list('hwwords').filter(h => langOf(h) === lang && h.wref && gone(h.wref)) };
}
export function cleanOrphans(lang, after) {
  const o = orphans(lang), n = o.cards.length + o.hw.length; if (!n) return 0;
  undoable(`Đã dọn ${o.cards.length ? o.cards.length + ' thẻ' : ''}${o.cards.length && o.hw.length ? ', ' : ''}${o.hw.length ? o.hw.length + ' từ Viết chữ' : ''}`, () => { o.cards.forEach(c => store.del('cards', c.id)); o.hw.forEach(h => store.del('hwwords', h.id)); }, after);
  return n;
}

// ---------- hộp hỏi khi xóa từ trong Kho ----------
// trả về null (hủy) hoặc { cards, hw, hard }; note: dòng cảnh báo thêm
export function askWipe(ws, { note = '' } = {}) {
  const s = scan(ws), n = s.words.length;
  if (typeof askWipe.answer === 'function') return Promise.resolve(askWipe.answer(s, note));
  return new Promise(res => {
    const d = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg ask-dlg ask-danger';
    const one = n === 1 ? `“${s.words[0].word}”` : `${n} từ`;
    const box = (id, on, label) => `<label class="wp-ck"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> <span>${esc(T(label))}</span></label>`;
    d.innerHTML = `<div class="hd"><span class="grow">⚠ ${esc(T('Xóa từ'))}</span></div>
      <div class="bd"><div class="ask-msg"><b>${esc(T(n === 1 ? 'Xóa từ' : 'Xóa các từ'))} ${esc(one)} ${esc(T('khỏi Kho từ vựng?'))}</b>${note ? '\n' + esc(T(note)) : ''}</div>
        ${s.cards.length ? box('wpC', true, `Xóa luôn ${s.cards.length} thẻ của từ này trong Sổ thẻ`) : ''}
        ${s.hw.length ? box('wpH', true, `Xóa luôn ${s.hw.length} từ này trong Viết chữ`) : ''}
        ${s.cards.length || s.hw.length ? `<div class="dim">${esc(T('Bỏ tích thì thẻ / từ Viết chữ được giữ lại nhưng mất từ gốc trong Kho; dùng nút 🧹 Dọn sót để dọn sau.'))}</div>` : `<div class="dim">${esc(T('Từ này chưa có thẻ hay từ Viết chữ nào.'))}</div>`}
        ${box('wpD', false, 'Xóa hẳn, không giữ trong Thùng rác (không hoàn tác được)')}
        <div class="row ask-btns"><button class="btn" data-no>${esc(T('Hủy'))}</button><button class="btn primary ask-warn" data-yes>${esc(T('Xóa'))}</button></div></div>`;
    document.body.appendChild(d); d.showModal();
    const end = v => { d.close(); d.remove(); res(v); };
    d.addEventListener('click', e => {
      if (e.target.closest('[data-yes]')) { const g = id => d.querySelector('#' + id); end({ cards: g('wpC') ? g('wpC').checked : false, hw: g('wpH') ? g('wpH').checked : false, hard: g('wpD').checked }); }
      else if (e.target === d || e.target.closest('[data-no]')) end(null);
    });
    d.addEventListener('cancel', e => { e.preventDefault(); end(null); });
    d.querySelector('[data-no]').focus();
  });
}

// ---------- 🧹 Dọn sót ----------
export function openClean(lang, done) {
  const d = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg ask-dlg';
  const draw = () => {
    const o = orphans(lang), n = o.cards.length + o.hw.length, chips = (a, f) => `<div class="kc-list gt">${a.slice(0, 200).map(x => `<span class="kc-w"><b>${esc(f(x))}</b></span>`).join('')}${a.length > 200 ? `<span class="dim"> … +${a.length - 200}</span>` : ''}</div>`;
    d.innerHTML = `<div class="hd"><span class="grow">🧹 ${esc(T('Dọn sót'))}</span><button class="btn" data-x aria-label="${esc(T('Đóng'))}">✕</button></div>
      <div class="bd"><div class="dim">${esc(T('Tìm thẻ và từ Viết chữ còn nối với một từ đã bị xóa khỏi Kho. Thẻ thêm từ video hay không nối với Kho thì không bị đụng tới.'))}</div>
        ${n ? '' : `<div class="ok">✓ ${esc(T('Không còn gì sót'))}</div>`}
        ${o.cards.length ? `<div class="dup-row"><b>${esc(T('Thẻ còn sót'))}: ${o.cards.length}</b>${chips(o.cards, c => c.front)}</div>` : ''}
        ${o.hw.length ? `<div class="dup-row"><b>${esc(T('Từ Viết chữ còn sót'))}: ${o.hw.length}</b>${chips(o.hw, h => h.word)}</div>` : ''}
        <div class="row ask-btns">${n ? `<button class="btn primary ask-warn" data-go>🧹 ${esc(T('Dọn tất cả'))} (${n})</button>` : ''}<button class="btn" data-x>${esc(T('Đóng'))}</button></div></div>`;
  };
  draw(); document.body.appendChild(d); d.showModal();
  const close = () => { d.close(); d.remove(); done?.(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) close(); else if (e.target.closest('[data-go]')) { cleanOrphans(lang, () => { draw(); done?.(); }); draw(); } });
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
}
export { toast };
