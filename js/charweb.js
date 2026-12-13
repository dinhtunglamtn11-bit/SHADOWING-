// Mạng chữ: bấm một chữ Hán → danh sách từ bạn đã lưu (Sổ thẻ + Kho từ vựng) có chứa chữ đó.
// Không lưu gì thêm, mỗi lần bấm lọc lại từ dữ liệu đang có.
import { esc, langInfo } from './util.js';
import * as store from './store.js';

const HAN = /\p{Script=Han}/u;
const KNOWN_DAYS = 21; // thẻ giãn cách từ 3 tuần trở lên coi là đã thuộc
const PAGE = 8;
export const usable = lang => lang === 'zh' || lang === 'ja';
// chữ Hán bấm được, chữ khác giữ nguyên
export const wrap = text => [...String(text || '')].map(c => (HAN.test(c) ? `<span class="cw-ch" role="button" tabindex="0" data-cw="${c}">${c}</span>` : esc(c))).join('');

// thẻ câu dài không tính là “từ”
const isWord = w => w && [...w].length <= 8 && !/[\s。，？！?!,.、；;]/.test(w);

export function find(ch, cards, words, lang) {
  const mine = x => !x.deleted && (x.lang || 'zh') === lang;
  const out = new Map();
  for (const w of words.filter(mine)) {
    if (isWord(w.word) && w.word.includes(ch)) out.set(w.word, { word: w.word, pron: w.pron || '', mean: w.meaning || '', known: false });
  }
  for (const c of cards.filter(mine)) {
    if (!isWord(c.front) || !c.front.includes(ch)) continue;
    const back = c.back || [], known = (c.interval || 0) >= KNOWN_DAYS;
    const old = out.get(c.front);
    if (old) old.known = old.known || known;
    else out.set(c.front, { word: c.front, pron: back.length > 1 ? back[0] : '', mean: (back.length > 1 ? back[1] : back[0]) || '', known });
  }
  // đã thuộc xếp trước, rồi từ ngắn trước
  return [...out.values()].sort((a, b) => b.known - a.known || [...a.word].length - [...b.word].length || a.word.localeCompare(b.word, 'zh'));
}

function panel(ch, lang, n) {
  const list = find(ch, store.list('cards'), store.list('wwords'), lang), bcp = langInfo(lang).bcp;
  const rows = list.slice(0, n).map(r => `<div class="cw-row"><b lang="${bcp}">${esc(r.word)}</b><span class="dim">${esc(r.pron)}</span><span>${esc(r.mean)}</span>${r.known ? '<span class="cw-ok" role="img" title="Đã thuộc" aria-label="Đã thuộc">✅</span>' : '<span></span>'}</div>`).join('');
  return `<div class="cw-hd"><b lang="${bcp}" class="cw-big">${ch}</b><span class="dim grow">${list.length ? `${list.length} từ bạn đã lưu có chữ này` : 'Chưa có từ nào bạn lưu có chữ này'}</span><button type="button" class="btn" data-cwx aria-label="Đóng">✖</button></div>${rows}${list.length > n ? `<button type="button" class="btn" data-cwmore>▼ Xem thêm ${list.length - n} từ</button>` : ''}`;
}

const close = host => { host.querySelectorAll('.cw-box').forEach(b => b.remove()); host.querySelectorAll('.cw-on').forEach(c => c.classList.remove('cw-on')); };

function open(chip) {
  const host = chip.closest('[data-cwhost]'); if (!host) return;
  const same = chip.classList.contains('cw-on'), ch = chip.dataset.cw, lang = host.dataset.cwhost;
  close(document);
  if (same) return;
  chip.classList.add('cw-on');
  const box = document.createElement('div');
  box.className = 'cw-box'; box.innerHTML = panel(ch, lang, PAGE);
  box.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.closest('[data-cwx]')) close(host);
    else if (e.target.closest('[data-cwmore]')) box.innerHTML = panel(ch, lang, Infinity);
  });
  const at = host.querySelector('[data-cwat]');
  if (at) at.after(box); else host.append(box); // Kho từ vựng: khung nằm cuối thẻ, rộng hết thẻ
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const chip = e.target.closest?.('[data-cw]');
    if (chip) { e.preventDefault(); e.stopPropagation(); open(chip); }
  }, true);
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-cw]')) { e.preventDefault(); e.stopPropagation(); open(e.target); }
  }, true);
}
