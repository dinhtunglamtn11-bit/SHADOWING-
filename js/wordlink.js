// “Một từ, một nơi”: Kho từ vựng (wwords, mã = <ngôn ngữ>_<từ>) là bản gốc của mỗi từ.
// Thẻ từ (cards) và từ Viết chữ (hwwords) trỏ về từ trong Kho bằng trường wref:
//   - sửa phiên âm / nghĩa / câu ví dụ trong Kho thì thẻ và từ Viết chữ đổi theo (propagate)
//   - kết quả làm bài của thẻ có wref được ghi vào từ trong Kho (vpool.record)
//   - thêm từ bằng Tra từ hoặc Viết chữ thì tạo (hoặc dùng lại) từ trong Kho (ensure)
import * as store from './store.js';

export const widOf = (lang, word) => lang + '_' + String(word || '').trim();
export function kho(lang, word) { const id = widOf(lang, word), w = store.get('wwords', id); return w && !w.deleted ? { ...w, id } : null; }
const live = c => store.list(c);

// ghép các thẻ / từ Viết chữ cùng chữ (chưa có wref) với một từ trong Kho
export function linkWord(lang, id) {
  const w = store.get('wwords', id); if (!w || w.deleted) return 0;
  const word = String(w.word || '').trim(); let n = 0;
  for (const c of live('cards')) if ((c.lang || 'zh') === lang && !c.wref && String(c.front || '').trim() === word) { store.put('cards', c.id, { wref: id }); n++; }
  for (const h of live('hwwords')) if ((h.lang || 'zh') === lang && !h.wref && String(h.word || '').trim() === word) { store.put('hwwords', h.id, { wref: id }); n++; }
  return n;
}
// tạo từ trong Kho nếu chưa có (có rồi thì chỉ bổ sung ô còn trống), trả về mã từ
export function ensure(lang, { word, pron = '', meaning = '', sentence = '' }) {
  word = String(word || '').trim(); if (!word) return '';
  const id = widOf(lang, word), old = store.get('wwords', id);
  if (old && !old.deleted) {
    const p = {}; if (!old.pron && pron) p.pron = pron; if (!old.meaning && meaning) p.meaning = meaning; if (!old.sentence && sentence) p.sentence = sentence;
    if (Object.keys(p).length) store.put('wwords', id, p);
  } else store.put('wwords', id, { lang, word, pron, meaning, sentence, sentMean: '', note: '', group: '', cat: '', also: [], article: '', title: '', created: Date.now(), deleted: false, deletedAt: 0, purged: false });
  linkWord(lang, id);
  return id;
}
// ghép một lần cho dữ liệu cũ: thẻ / từ Viết chữ có chữ trùng với một từ trong Kho
const done = new Set();
export function migrate(lang) {
  if (done.has(lang)) return; done.add(lang);
  const ids = new Set(live('wwords').filter(w => (w.lang || 'zh') === lang).map(w => w.id));
  for (const c of live('cards')) if ((c.lang || 'zh') === lang && !c.wref && c.front && ids.has(widOf(lang, c.front))) store.put('cards', c.id, { wref: widOf(lang, c.front) });
  for (const h of live('hwwords')) if ((h.lang || 'zh') === lang && !h.wref && h.word && ids.has(widOf(lang, h.word))) store.put('hwwords', h.id, { wref: widOf(lang, h.word) });
}
// sửa từ trong Kho → cập nhật thẻ và từ Viết chữ đang trỏ về nó. before = bản trước khi sửa.
export function propagate(id, before) {
  const w = store.get('wwords', id); if (!w || w.deleted || !before) return 0;
  const ch = ['pron', 'meaning', 'sentence'].filter(k => (w[k] || '') !== (before[k] || '')); if (!ch.length) return 0;
  let n = 0;
  for (const c of live('cards')) if (c.wref === id) {
    // thay đúng ô có nội dung cũ (giữ các ô riêng của thẻ, ví dụ câu ví dụ chỉ thẻ mới có)
    const back = (c.back || []).map(b => { const k = ch.find(x => before[x] && b === before[x]); return k ? w[k] || '' : b; });
    if (c.type === 'word') { // thẻ từ [phiên âm, nghĩa, câu ví dụ]: ô trước đây để trống thì chèn vào đúng chỗ
      if (ch.includes('pron') && !before.pron && w.pron && !back.includes(w.pron)) back.unshift(w.pron);
      if (ch.includes('meaning') && !before.meaning && w.meaning && !back.includes(w.meaning)) back.splice(w.pron && back[0] === w.pron ? 1 : 0, 0, w.meaning);
      if (ch.includes('sentence') && !before.sentence && w.sentence && !back.includes(w.sentence)) back.push(w.sentence);
    }
    const nb = back.filter(Boolean);
    if (JSON.stringify(nb) !== JSON.stringify(c.back || [])) { store.put('cards', c.id, { back: nb }); n++; }
  }
  for (const h of live('hwwords')) if (h.wref === id) {
    const p = {}; if (ch.includes('pron') && w.pron) p.pron = w.pron; if (ch.includes('meaning') && w.meaning) p.meaning = w.meaning;
    if (Object.keys(p).length) { store.put('hwwords', h.id, p); n++; }
  }
  return n;
}
export const linkedCount = id => live('cards').filter(c => c.wref === id).length + live('hwwords').filter(h => h.wref === id).length;
