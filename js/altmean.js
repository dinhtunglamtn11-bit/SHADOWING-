// Nghĩa ở nơi khác: cạnh nghĩa của một từ có icon nhỏ (chỉ hiện khi từ có nghĩa khác ở chỗ khác).
// Bấm icon mở bảng chỉ để xem: nghĩa của cùng chữ ở từng nơi (Kho theo mục › nhóm, Sổ thẻ theo thư mục, Viết chữ theo cấp).
// Trong bảng có hai nút lưu, không sửa ở đây: ❗ “cần sửa” và ★ “xem lại”. Từ được đánh dấu (wwords.fix / wwords.rev),
// học xong vào Kho, lọc theo hai nút đó rồi mới sửa.
// Dữ liệu: wwords.pm = [{ cat, group, m }] nghĩa riêng của từng chỗ (ghi lúc nhập / thêm từ); từ cũ chưa có pm thì
// các nghĩa nối bằng “;” trong ô nghĩa được tách ra làm các dòng.
import { esc } from './util.js';
import * as store from './store.js';
import * as wp from './wplace.js';
import * as wl from './wordlink.js';
import * as decks from './decks.js';
import { fold } from './cardadd.js';
import { tr } from './i18n.js';

const nm = s => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
const langOf = x => x.lang || 'zh';
const pk = p => String(p?.cat ?? '').trim() + '\u0001' + String(p?.group ?? '').trim();
export const partsOf = m => String(m ?? '').split(/[;；]/).map(x => x.trim()).filter(Boolean);
export const pmOf = w => (Array.isArray(w?.pm) ? w.pm : []).filter(x => x && String(x.m ?? '').trim());

/* ---------- ghi nghĩa theo chỗ ---------- */
// thêm / thay nghĩa của một chỗ; chưa có pm mà từ đã có mục thì lấy nghĩa hiện tại làm nghĩa của chỗ chính
export function pmWith(w, cat, group, m) {
  cat = String(cat ?? '').trim(); group = String(group ?? '').trim(); m = String(m ?? '').trim();
  const base = pmOf(w).length ? pmOf(w) : (w?.cat && w?.meaning ? [{ cat: String(w.cat).trim(), group: String(w.group ?? '').trim(), m: String(w.meaning).trim() }] : []);
  if (!cat || !m) return base;
  return [...base.filter(x => pk(x) !== pk({ cat, group })), { cat, group, m }];
}
// sửa nghĩa bằng tay: bỏ nghĩa theo chỗ không còn nằm trong ô nghĩa mới
export function pmPrune(w) {
  const text = nm(w?.meaning);
  return pmOf(w).filter(x => { const first = nm(String(x.m).split(/[;；,，/／]/)[0]); return first && text.includes(first); });
}

/* ---------- nghĩa gọn ---------- */
// nghĩa hiện ra khi học / đọc / kiểm tra: nghĩa của chỗ đang xét (nếu có ghi riêng), không thì nghĩa đầu tiên
export function mainMean(w, at) {
  if (!w) return '';
  const p = at || wp.placesOf(w)[0], x = pmOf(w).find(e => pk(e) === pk(p));
  return x ? String(x.m).trim() : (partsOf(w.meaning)[0] || String(w.meaning ?? '').trim());
}

/* ---------- các nơi có cùng chữ ---------- */
let memo = { t: 0, lang: '', cards: new Map(), hw: new Map() };
function index(lang) {
  const now = Date.now();
  if (memo.lang === lang && now - memo.t < 150) return memo;
  const cards = new Map(), hw = new Map(), add = (m, k, v) => { if (k) (m.get(k) || m.set(k, []).get(k)).push(v); };
  for (const c of store.list('cards')) if (langOf(c) === lang && !c.wref && c.front && Array.isArray(c.back)) add(cards, fold(c.front), c);
  for (const h of store.list('hwwords')) if (langOf(h) === lang && !h.wref && h.word && h.meaning) add(hw, fold(h.word), h);
  memo = { t: now, lang, cards, hw };
  return memo;
}
const cardMean = (c, lang) => {
  const b = c.back.map(s => String(s ?? '').trim()).filter(Boolean), lf = String(c.front).toLowerCase();
  const i = lang === 'zh' ? b.findLastIndex(s => !/\p{Script=Han}/u.test(s)) : b.findLastIndex(s => !s.toLowerCase().includes(lf));
  return i >= 0 ? b[i] : b[b.length - 1] || '';
};
const deckName = id => (id ? decks.nameOf(id) || '' : '');
export const _reset = () => { memo.t = 0; };
export const lbl = s => tr(s); /* nhãn đọc cho nút chỉ có icon, theo ngôn ngữ giao diện */
// [{ kind: 'kho' | 'card' | 'hw', tag, m }]
export function sources(lang, word) {
  const out = [], w = wl.kho(lang, word), key = fold(word);
  if (w) {
    const pm = pmOf(w), prim = wp.label(wp.placesOf(w)[0]);
    pm.forEach(x => out.push({ kind: 'kho', tag: wp.label(x), m: String(x.m).trim() }));
    for (const p of partsOf(w.meaning)) if (!pm.some(x => partsOf(x.m).some(q => nm(q) === nm(p)) || nm(x.m) === nm(p))) out.push({ kind: 'kho', tag: prim, m: p });
  }
  const ix = index(lang);
  for (const c of ix.cards.get(key) || []) { const m = cardMean(c, lang); if (m) out.push({ kind: 'card', tag: deckName(c.deck) || tr('Sổ thẻ'), m }); }
  for (const h of ix.hw.get(key) || []) out.push({ kind: 'hw', tag: [h.level, h.chapter].filter(Boolean).join(' › ') || tr('Viết chữ'), m: String(h.meaning).trim() });
  return out;
}
// có nghĩa nào khác nghĩa đang hiện không
export function hasOther(lang, word, cur) {
  const c = nm(cur);
  return sources(lang, word).some(s => nm(s.m) !== c && !nm(s.m).split(/[;；]/).some(x => x.trim() === c));
}

/* ---------- icon ---------- */
const GL = {
  bang: ['....##....', '....##....', '....##....', '....##....', '....##....', '....##....', '..........', '....##....', '....##....', '..........'],
  star: ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '..........'],
};
export function glyph(name, color) {
  let s = '<svg viewBox="0 0 10 10" aria-hidden="true">';
  GL[name].forEach((r, y) => { for (let x = 0; x < 10; x++) if (r[x] === '#') s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`; });
  return s + '</svg>';
}
// cur: nghĩa đang hiện (không có thì lấy nghĩa gọn của từ trong Kho)
export function icon(lang, word, cur) {
  word = String(word ?? '').trim(); if (!word) return '';
  const w = wl.kho(lang, word); if (cur == null && !w) return '';
  const c = cur ?? mainMean(w);
  if (!hasOther(lang, word, c)) return '';
  return `<span class="am-ic" role="button" tabindex="0" aria-label="${esc(tr('Nghĩa ở nơi khác'))}" data-l="${esc(lang)}" data-w="${esc(word)}" data-c="${esc(c)}"></span>`;
}
// dấu đã lưu của từ (cho danh sách Kho)
export const marksOf = w => (w?.fix ? 'fix' : '') + (w?.rev ? 'rev' : '');
export const markChips = w => `${w?.fix ? `<span class="am-mk am-fix" data-a="unfix" role="button" tabindex="0" aria-label="${esc(tr('Cần sửa'))}">${glyph('bang', '#a85a0c')}</span>` : ''}${w?.rev ? `<span class="am-mk am-rev" data-a="unrev" role="button" tabindex="0" aria-label="${esc(tr('Xem lại'))}">${glyph('star', '#1f5fb0')}</span>` : ''}`;

/* ---------- đánh dấu ---------- */
export function toggleMark(lang, word, kind, cur) { // kind: 'fix' | 'rev'; trả về giá trị mới
  const id = wl.ensure(lang, { word, meaning: cur || '' }); if (!id) return false;
  const v = !store.get('wwords', id)?.[kind];
  store.put('wwords', id, { [kind]: v });
  return v;
}
export const isMarked = (lang, word, kind) => !!wl.kho(lang, word)?.[kind];

/* ---------- bảng ---------- */
export function openPanel(lang, word, cur, from) {
  document.querySelectorAll('dialog.am-dlg').forEach(d => d.remove());
  const d = document.createElement('dialog'); d.className = 'am-dlg';
  const w = wl.kho(lang, word), pron = w?.pron || '';
  const rows = sources(lang, word), c = nm(cur);
  let seen = false;
  const row = s => { const isCur = !seen && nm(s.m) === c; if (isCur) seen = true; return `<div class="am-rw${isCur ? ' cur' : ''}"><span class="am-tg am-${s.kind}" title="${esc(s.tag)}">${esc(tr(s.tag))}</span><span class="am-m">${esc(s.m)}</span></div>`; };
  const btn = (k, g, col, cls, lb) => `<span class="am-b ${cls}${isMarked(lang, word, k) ? ' s' : ''}" data-k="${k}" role="button" tabindex="0" aria-label="${esc(tr(lb))}">${glyph(g, col)}</span>`;
  d.innerHTML = `<div class="am-top"><span class="am-w" lang="${esc(lang)}">${esc(word)}</span>${pron ? `<span class="am-p">${esc(pron)}</span>` : ''}</div>
    <div class="am-list">${rows.map(row).join('')}</div>
    <div class="am-bt">${btn('fix', 'bang', '#a85a0c', 'am-or', 'Cần sửa')}${btn('rev', 'star', '#1f5fb0', 'am-bu', 'Lưu xem lại')}</div>`;
  document.body.appendChild(d); d.showModal(); from?.classList.add('on');
  const end = () => { d.close(); d.remove(); from?.classList.remove('on'); };
  d.addEventListener('click', e => {
    const b = e.target.closest('.am-b');
    if (b) { b.classList.toggle('s', toggleMark(lang, word, b.dataset.k, cur)); return; }
    if (e.target === d) end();
  });
  d.addEventListener('keydown', e => { const b = e.target.closest?.('.am-b'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.click(); } });
  d.addEventListener('cancel', e => { e.preventDefault(); end(); });
  return d;
}

if (!window.__amInit) {
  window.__amInit = true;
  const go = e => {
    const b = e.target.closest?.('.am-ic'); if (!b) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation();
    openPanel(b.dataset.l, b.dataset.w, b.dataset.c, b);
  };
  document.addEventListener('click', go, true);
  document.addEventListener('keydown', go, true);
}
