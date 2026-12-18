// Câu đã lưu (Ôn tập): bấm ⭐ ở bất kỳ câu hỏi nào để giữ lại luyện sau. Dữ liệu ở collection `qsave` (đồng bộ như Sổ lỗi, ghi gom qua store).
// Mã = ngôn ngữ + mã nội dung câu GỐC (mistakes.keyOf) nên lưu cùng một câu ở nhiều nơi vẫn chỉ một dòng; sửa đáp án KHÔNG đổi mã (qsid).
// Chỉ phần dữ liệu và nút ⭐ ở đây; màn danh sách / sửa / luyện lại ở qsaveui.js.
import * as store from './store.js';
import * as M from './mistakes.js';
import { kindKey } from './exparse.js';

export const COL = 'qsave';
export const idOf = (lang, q) => (q.qsid || lang + '_' + M.keyOf(q));
const slim = q => { const c = { ...q }; for (const k of ['vw', 'sid', 'qsid', 'pnote']) delete c[k]; return c; }; // gắn với Kho / bộ bài tập thì không cần mang theo
export const get = id => { const d = store.get(COL, id); return d && !d.deleted ? { id, ...d } : null; };
export const isSaved = (lang, q) => !!get(idOf(lang, q));
export const all = lang => store.list(COL).filter(d => (d.lang || 'zh') === lang).sort((a, b) => (b.at || 0) - (a.at || 0));
export const qOf = d => { try { const q = JSON.parse(d.qj); return q && { ...q, qsid: d.id, ...(d.note ? { pnote: d.note } : {}) }; } catch { return null; } };

// Lưu hoặc bỏ lưu. Trả về true nếu giờ đang lưu. Bỏ lưu là xóa mềm (có Thùng rác); lưu lại thì bắt đầu mới (ghi chú cũ không quay lại ngầm).
export function toggle(lang, q, src = '') {
  const id = idOf(lang, q), d = store.get(COL, id);
  if (d && !d.deleted) { store.del(COL, id); return false; }
  store.put(COL, id, { lang, kind: kindKey(q), label: M.labelOf(q).slice(0, 160), qj: JSON.stringify(slim(q)), src, note: '', edited: false, at: Date.now(), deleted: false, deletedAt: 0, purged: false });
  return true;
}

// ---------- đổi câu của các màn khác sang dạng câu của bộ bài tập (exrun) để lưu và luyện lại ----------
// Đề hằng ngày / luyện ngẫu nhiên (quiz.js)
export function fromQuiz(q) {
  const opts = q.options ? q.options.map((t, k) => ({ t, ok: k === q.answer })) : null;
  if (q.type === 'mc-meaning') return { kind: 'mc', prompt: q.prompt, label: 'Chọn nghĩa đúng', sayPrompt: true, options: opts, lines: q.lines };
  if (q.type === 'mc-listen') return { kind: 'mc', listen: q.lines[0], label: 'Nghe và chọn câu đúng', options: opts, lines: q.lines };
  if (q.type === 'cloze-choice') return { kind: 'mc', prompt: `${q.before}＿＿${q.after || ''}`, label: 'Điền vào chỗ trống', options: opts, lines: q.lines };
  if (q.type === 'pinyin') return { kind: 'type', prompt: q.word, py: true, answers: [q.pron], meaning: q.meaning || '' };
  return { kind: 'type', prompt: `${q.before}＿＿${q.after || ''}`, label: 'Điền vào chỗ trống', answers: [q.ans], explain: q.hint ? q.hint : '' };
}
// Câu của bài tập Kho từ vựng (vocabbank.js): q = { w, dir, form, opts }
export function fromVocab(q, lang) {
  const w = q.w, mean = w.meaning || '';
  if (q.form === 'write') return { kind: 'stroke', text: w.word, pron: w.pron || '', meaning: mean };
  if (q.form === 'py') return { kind: 'type', prompt: w.word, py: true, answers: [w.pron || ''], meaning: mean };
  const w2m = q.dir === 'w2m', prompt = w2m ? w.word : mean, right = w2m ? mean : w.word;
  if (q.form === 'mc') return { kind: 'mc', prompt, label: w2m ? 'Chọn NGHĨA của từ' : 'Chọn TỪ có nghĩa', sayPrompt: w2m, options: q.opts.map(t => ({ t, ok: t === right })) };
  return { kind: 'type', prompt, label: w2m ? 'Gõ NGHĨA của từ' : 'Gõ TỪ có nghĩa', answers: [right] };
}

// ---------- nút ⭐ nhỏ ở góc thẻ câu hỏi ----------
export const btnHtml = on => `<button type="button" class="qsv ${on ? 'on' : ''}" data-qsv aria-pressed="${!!on}" title="${on ? 'Đã lưu. Bấm để bỏ lưu' : 'Lưu câu này để luyện lại'}">⭐</button>`;
// host: khung chứa nút; get(): câu hiện tại (dạng exrun) hoặc null; fn(on) chạy sau khi đổi (tùy chọn)
export function wire(host, lang, get, src = '', fn) {
  const b = host.querySelector('[data-qsv]'); if (!b) return;
  b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    const q = get(); if (!q) return;
    const on = toggle(lang, q, src);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Đã lưu. Bấm để bỏ lưu' : 'Lưu câu này để luyện lại';
    fn?.(on);
  });
}
export const count = lang => all(lang).length;
