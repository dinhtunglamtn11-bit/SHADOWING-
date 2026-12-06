// “Đối chiếu Kho ↔ Sổ thẻ”: so từng khóa học, từ trong các mục lớn Kho của khóa với thẻ trong các thư mục thẻ của khóa.
// Mỗi từ chỉ có MỘT thẻ (nối bằng wref, hoặc cùng chữ), nên từ nằm ở hai khóa (HSK2 và HSK3) chỉ có thẻ ở một bên: đó là bình thường.
// Mở từ bảng “🎓 Gán khóa học” (courses.js). Chỉ nạp khi mở.
import { esc, toast } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as decks from './decks.js';
import * as cm from './cmeta.js';
import * as wp from './wplace.js';
import { fold, toDeckDialog } from './cardadd.js';
import { ask, undoable } from './ask.js';

// so sánh (không vẽ gì, để kiểm tra tự động được). Trả về mỗi khóa một dòng:
//  noCard: từ của khóa chưa có thẻ nào · shared: thẻ của từ đang ở khóa khác mà từ cũng thuộc (bình thường)
//  stray: thẻ của từ đang ở thư mục ngoài các khóa của từ (lạc chỗ) · extra: thẻ trong thư mục của khóa mà từ không thuộc khóa
export function compare(lang) {
  const ws = store.list('wwords').filter(w => (w.lang || 'zh') === lang && w.word);
  const byId = new Map(ws.map(w => [w.id, w])), byFold = new Map(ws.map(w => [fold(w.word), w]));
  const wc = new Map(ws.map(w => [w.id, new Set(wp.placesOf(w).map(p => p.cat && cm.courseOf('vcat', p.cat, lang)).filter(Boolean))]));
  const cs = cards.allCards(lang), cc = c => cm.courseOf('deck', c.deck, lang);
  const wordOf = c => (c.wref && byId.get(c.wref)) || byFold.get(fold(c.front)) || null;
  const cardsOf = new Map(); for (const c of cs) { const w = wordOf(c); if (w) { if (!cardsOf.has(w.id)) cardsOf.set(w.id, []); cardsOf.get(w.id).push(c); } }
  const used = new Set([...[...wc.values()].flatMap(s => [...s]), ...cs.map(cc).filter(Boolean)]);
  return cm.courses(lang).filter(c => used.has(c.id)).map(c => {
    const K = ws.filter(w => wc.get(w.id).has(c.id)), D = cs.filter(x => cc(x) === c.id);
    const noCard = [], shared = [], stray = [];
    for (const w of K) {
      const mine = cardsOf.get(w.id) || [];
      if (!mine.length) { noCard.push(w); continue; }
      if (mine.some(x => cc(x) === c.id)) continue;
      const other = mine.find(x => cc(x) && wc.get(w.id).has(cc(x)));
      if (other) shared.push({ w, card: other, crs: cc(other) }); else stray.push({ w, card: mine[0], crs: cc(mine[0]) });
    }
    const extra = []; for (const x of D) { if (x.type === 'sentence') continue; /* thẻ câu từ video: không phải thẻ từ, không so với Kho */ const w = wordOf(x); if (!w || !wc.get(w.id).has(c.id)) extra.push({ card: x, w }); }
    const dks = decks.list(lang).filter(d => !d.depth && cm.courseOf('deck', d.id, lang) === c.id);
    return { id: c.id, name: c.name, words: K.length, cards: D.length, decks: dks, noCard, shared, stray, extra };
  });
}

const MAX = 300; // mỗi danh sách hiện tối đa ngần này từ, còn lại ghi “… +n”
const deckName = id => (decks.exists(id) ? decks.nameOf(id) : 'chưa xếp thư mục');
const where = w => wp.placesOf(w).filter(p => p.cat).map(wp.label).join(' · ') || 'chưa có mục';
export function openCheck(lang, done) {
  const d = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg crs-dlg kc-dlg';
  const open = new Set(); let rows = [];
  const list = (arr, f) => `<div class="kc-list gt">${arr.slice(0, MAX).map(f).join('')}${arr.length > MAX ? `<span class="dim"> … +${arr.length - MAX}</span>` : ''}</div>`;
  const chip = (word, note) => `<span class="kc-w"><b>${esc(word)}</b>${note ? ` <span class="dim">${esc(note)}</span>` : ''}</span>`;
  const sec = (key, title, help, body) => `<details class="kc-sec" data-o="${esc(key)}" ${open.has(key) ? 'open' : ''}><summary>${title}</summary><div class="dim">${help}</div>${body}</details>`;
  const draw = () => {
    rows = compare(lang);
    d.innerHTML = `<div class="hd"><span class="grow">🔍 Đối chiếu Kho ↔ Sổ thẻ</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd"><div class="dim">So từng khóa học: từ trong các mục lớn Kho của khóa với thẻ trong các thư mục thẻ của khóa. Mỗi từ chỉ có một thẻ, nên từ nằm ở hai khóa chỉ có thẻ ở một bên, như vậy là bình thường.</div>
      ${rows.length ? rows.map(r => {
        const bad = r.noCard.length + r.stray.length + r.extra.length, k = s => r.id + ':' + s;
        const pick = r.decks.length ? `<select data-dk="${esc(r.id)}">${r.decks.map(x => `<option value="${esc(x.id)}">${esc(x.n)}</option>`).join('')}</select>` : '';
        return `<div class="dup-row kc-crs"><b>🎓 <span class="gt">${esc(r.name)}</span> <span class="dim">· ${r.words} từ trong Kho · ${r.cards} thẻ</span> ${bad ? '' : '<span class="ok">✓ khớp</span>'}</b>
          ${!r.decks.length && r.words ? '<div class="dim">Khóa này chưa có thư mục thẻ nào. Tạo ở Sổ thẻ rồi gán khóa (bảng Gán khóa học) nếu muốn ôn bằng thẻ.</div>' : ''}
          ${r.noCard.length ? sec(k('no'), `📭 ${r.noCard.length} từ chưa có thẻ`, 'Từ có trong Kho nhưng chưa tạo thẻ ở đâu cả.', list(r.noCard, w => chip(w.word)) + `<div class="row"><button class="btn primary" data-mk="${esc(r.id)}">📒 Tạo thẻ cho ${r.noCard.length} từ này…</button></div>`) : ''}
          ${r.stray.length ? sec(k('st'), `⚠ ${r.stray.length} thẻ lạc chỗ`, 'Từ thuộc khóa này nhưng thẻ của nó nằm ở thư mục không thuộc khóa nào của từ.', list(r.stray, x => chip(x.w.word, '→ ' + deckName(x.card.deck))) + (pick ? `<div class="row"><span class="dim">Đưa về</span>${pick}<button class="btn primary" data-mv="${esc(r.id)}">↩ Chuyển ${r.stray.length} thẻ</button></div>` : '')) : ''}
          ${r.extra.length ? sec(k('ex'), `➕ ${r.extra.length} thẻ không có từ trong khóa`, 'Thẻ nằm trong thư mục thẻ của khóa này, nhưng từ của nó không có trong mục lớn Kho nào của khóa (hoặc không có trong Kho).', list(r.extra, x => chip(x.card.front, x.w ? '· Kho: ' + where(x.w) : '· không có trong Kho'))) : ''}
          ${r.shared.length ? sec(k('sh'), `<span class="dim">↔ ${r.shared.length} từ có thẻ ở khóa khác (bình thường)</span>`, 'Từ nằm ở cả khóa này và khóa khác; thẻ duy nhất của từ đang ở khóa kia. Không cần làm gì.', list(r.shared, x => chip(x.w.word, '→ ' + cm.courseName(x.crs)))) : ''}
        </div>`;
      }).join('') : '<div class="dim">Chưa có khóa học nào có từ hoặc thẻ. Gán khóa cho mục lớn Kho và thư mục thẻ trước (bảng 🎓 Gán khóa học).</div>'}
      <div class="row"><span class="grow"></span><button class="btn" data-x>Đóng</button></div></div>`;
  };
  draw();
  document.body.appendChild(d); d.showModal();
  const close = () => { d.close(); d.remove(); done?.(); };
  d.addEventListener('toggle', e => { const s = e.target.closest?.('[data-o]'); if (s) { if (s.open) open.add(s.dataset.o); else open.delete(s.dataset.o); } }, true);
  d.addEventListener('click', async e => {
    if (e.target === d || e.target.closest('[data-x]')) { close(); return; }
    const mk = e.target.closest('[data-mk]'), mv = e.target.closest('[data-mv]');
    if (mk) { const r = rows.find(x => x.id === mk.dataset.mk); if (r) toDeckDialog(lang, r.noCard, draw, { deck: r.decks[0]?.id }); return; }
    if (mv) {
      const r = rows.find(x => x.id === mv.dataset.mv), to = d.querySelector(`[data-dk="${CSS.escape(mv.dataset.mv)}"]`)?.value; if (!r || !to) return;
      if (!await ask(`Chuyển ${r.stray.length} thẻ về thư mục “${deckName(to)}”? Lịch ôn của thẻ giữ nguyên.`)) return;
      undoable(`Đã chuyển ${r.stray.length} thẻ`, () => { for (const x of r.stray) store.put('cards', x.card.id, { deck: to }); }, draw);
      draw();
    }
  });
}
