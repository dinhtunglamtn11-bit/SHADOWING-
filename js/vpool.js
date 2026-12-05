// Nguồn từ cho bài kiểm tra: Kho từ vựng (wwords) và Sổ thẻ (cards) đưa về cùng một dạng,
// chọn từ “thông minh” (ưu tiên từ chưa làm, từ hay sai, từ lâu chưa gặp; bớt hỏi lại từ vừa đúng),
// và ghi kết quả từng từ sau khi làm. Dùng chung cho Kho từ vựng → Làm bài tập, Bài tập của tôi (thư mục có nối từ vựng) và JETLAG.
import * as store from './store.js';
import * as cards from './cards.js';
import * as decks from './decks.js';
import * as cm from './cmeta.js';
import * as wp from './wplace.js';

const DAY = 864e5;
const HAN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
export const pairKey = w => encodeURIComponent(w.cat || '') + '/' + encodeURIComponent(w.group || ''); // một nhóm trong một mục lớn (giống vocabbank.js)

// Kho từ vựng: giữ nguyên bản ghi (đã có ok / bad / seen / st / lastBad), thêm src và ref
export const bankWords = lang => store.list('wwords').filter(w => (w.lang || 'zh') === lang && !w.deleted && w.word && w.meaning)
  .map(w => ({ ...w, src: 'w', ref: w.id }));

// Sổ thẻ: chỉ lấy thẻ từ (mặt trước ngắn) có nghĩa. Thẻ thêm từ Kho có dạng [phiên âm, nghĩa, câu ví dụ]:
// với tiếng Trung, nghĩa là ô cuối KHÔNG chứa chữ Hán. Kết quả làm bài lưu ở trường q* của thẻ để không đụng lịch ôn; thẻ nối với Kho (wref) thì dùng kết quả của từ trong Kho.
export function cardWords(lang) {
  return cards.allCards(lang).filter(c => !c.deleted && c.front && Array.isArray(c.back)).map(c => {
    const front = String(c.front).trim(), b = c.back.map(s => String(s || '').trim()).filter(Boolean);
    if ([...front].length > (HAN.test(front) ? 12 : 30)) return null;
    // tiếng khác: câu ví dụ chứa chính từ đó, nên nghĩa là ô cuối KHÔNG chứa từ
    const lf = front.toLowerCase(), mi = lang === 'zh' ? b.findLastIndex(s => !/\p{Script=Han}/u.test(s)) : b.findLastIndex(s => !s.toLowerCase().includes(lf)), meaning = mi >= 0 ? b[mi] : b[b.length - 1];
    if (!meaning) return null;
    const deck = decks.exists(c.deck) ? c.deck : '', k = c.wref && store.get('wwords', c.wref), st = k && !k.deleted ? { ok: k.ok || 0, bad: k.bad || 0, seen: k.seen || 0, st: k.st || 0, lastBad: k.lastBad || 0 } : { ok: c.qok || 0, bad: c.qbad || 0, seen: c.qseen || 0, st: c.qst || 0, lastBad: c.qlastBad || 0 }; // thẻ nối với Kho: dùng kết quả chung của từ
    return { id: 'c:' + c.id, ref: c.id, src: 'c', lang, word: front, pron: b.length > 1 && mi !== 0 ? b[0] : '', meaning, group: deck, deck,
      ...st, wref: c.wref || '', weak: !!c.weak || (c.lapses || 0) > 0, created: c.created || 0 };
  }).filter(Boolean);
}
export const inDeck = (w, id) => (id === '_none' ? !w.deck : decks.matches({ deck: w.deck }, id));

// Mức ưu tiên của một từ: càng lớn càng dễ được chọn
export function weight(w, now = Date.now()) {
  const n = (w.ok || 0) + (w.bad || 0);
  if (!n && !w.seen) return 8; // chưa làm bao giờ
  const miss = n ? (w.bad || 0) / n : 0;
  let x = 1 + 4 * miss + (w.weak ? 1.5 : 0) + (w.lastBad && now - w.lastBad < 3 * DAY ? 2 : 0);
  const days = w.seen ? (now - w.seen) / DAY : 30;
  x *= Math.min(3, 0.25 + days / 2); // vừa gặp hôm nay: ít hỏi lại; lâu chưa gặp: hỏi nhiều hơn
  x /= 1 + 0.6 * (w.st || 0); // đúng liên tiếp nhiều lần: giảm dần
  return Math.max(0.02, x);
}
const shuf = (a, r = Math.random) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// Bốc k từ theo trọng số (không lặp), rồi xáo thứ tự. k = 0 hoặc ≥ số từ: lấy hết.
export function smartPick(list, k, r = Math.random) {
  if (!k || k >= list.length) return shuf(list, r);
  const now = Date.now();
  return shuf(list.map(w => ({ w, key: Math.pow(r() || 1e-9, 1 / weight(w, now)) })).sort((a, b) => b.key - a.key).slice(0, k).map(x => x.w), r);
}

// Ghi kết quả: [{ w, ok }]. Một từ hỏi nhiều câu thì chỉ tính đúng khi đúng hết.
export function record(results) {
  const by = new Map(), now = Date.now();
  for (const { w, ok } of results) { if (!w) continue; const k = (w.src || 'w') + ':' + (w.ref || w.id); const x = by.get(k); by.set(k, { w, ok: x ? x.ok && ok : ok }); }
  for (const { w, ok } of by.values()) {
    if ((w.src || 'w') === 'c') {
      const cur = store.get('cards', w.ref); if (!cur || cur.deleted) continue;
      const k = cur.wref && store.get('wwords', cur.wref);
      if (k && !k.deleted) { // một từ, một nơi: thẻ nối với Kho thì ghi vào từ trong Kho (thẻ chỉ giữ dấu “câu yếu”)
        if (!by.has('w:' + cur.wref)) store.put('wwords', cur.wref, ok ? { ok: (k.ok || 0) + 1, seen: now, st: (k.st || 0) + 1 } : { bad: (k.bad || 0) + 1, lastBad: now, seen: now, st: 0 }); // từ Kho cũng có trong bài: chỉ tính một lần
        if (!ok && !cur.weak) store.put('cards', w.ref, { weak: true });
        continue;
      }
      store.put('cards', w.ref, ok ? { qok: (cur.qok || 0) + 1, qseen: now, qst: (cur.qst || 0) + 1 } : { qbad: (cur.qbad || 0) + 1, qlastBad: now, qseen: now, qst: 0, ...(cur.weak ? {} : { weak: true }) });
    } else {
      const id = w.ref || w.id, cur = store.get('wwords', id); if (!cur || cur.deleted) continue;
      store.put('wwords', id, ok ? { ok: (cur.ok || 0) + 1, seen: now, st: (cur.st || 0) + 1 } : { bad: (cur.bad || 0) + 1, lastBad: now, seen: now, st: 0 });
    }
  }
}

// Nối thư mục bài tập với từ vựng: link = { w: ['c:<mục>' | 'g:<mục/nhóm>'], c: ['<mã thư mục thẻ>' | '_none'], n: số từ mỗi lần }
export function linkWords(lang, link) {
  if (!link) return [];
  const ws = link.w || [], cs = link.c || [], out = new Map();
  if (ws.length) for (const w of bankWords(lang)) { const ps = wp.placesOf(w); if (ws.some(k => k.startsWith('c:') ? ps.some(p => p.cat === decodeURIComponent(k.slice(2))) : ps.some(p => pairKey(p) === k.slice(2)))) out.set(w.word, w); } // từ ở nhiều chỗ: khớp chỗ nào cũng được
  if (cs.length) for (const w of cardWords(lang)) if (!out.has(w.word) && cs.some(id => inDeck(w, id))) out.set(w.word, w); // trùng chữ với Kho: giữ bản trong Kho
  return [...out.values()];
}
export const linkSize = link => (link && ((link.w || []).length + (link.c || []).length)) || 0;
// Tên các nguồn đã nối, để hiện cho người dùng
export const linkLabel = link => [
  ...(link.w || []).map(k => k.startsWith('c:') ? '🗃 ' + decodeURIComponent(k.slice(2)) : (([c, g]) => '🔖 ' + (c ? decodeURIComponent(c) + ' › ' : '') + (decodeURIComponent(g || '') || '—'))(k.slice(2).split('/'))),
  ...(link.c || []).map(id => '📇 ' + (id === '_none' ? 'Thẻ chưa xếp thư mục' : decks.nameOf(id) || '?')),
];

// Khóa học: từ của các mục lớn (Kho) và thư mục thẻ đã chọn thuộc khóa học này
export function courseWords(lang, cid) {
  if (!cid) return [];
  const out = new Map();
  for (const w of bankWords(lang)) if (wp.placesOf(w).some(p => p.cat && cm.courseOf('vcat', p.cat, lang) === cid)) out.set(w.word, w);
  for (const w of cardWords(lang)) if (!out.has(w.word) && w.deck && cm.courseOf('deck', w.deck, lang) === cid) out.set(w.word, w);
  return [...out.values()];
}
// Từ vựng của một thư mục bài tập: phần nối tay (🔗) + từ của khóa học nếu đây là thư mục gốc (khóa học)
export function folderWords(lang, fid) {
  const f = store.get('folders', fid); if (!f || f.deleted) return [];
  const out = new Map(linkWords(lang, f.vlink).map(w => [w.word, w]));
  if (cm.courseOf('folders', fid, lang) === fid) for (const w of courseWords(lang, fid)) if (!out.has(w.word)) out.set(w.word, w);
  return [...out.values()];
}
