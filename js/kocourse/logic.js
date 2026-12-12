// Khóa tiếng Hàn từ số 0: phần không vẽ màn hình (mở bài, ra đề, chấm, lưu tiến độ, thêm từ vào Sổ thẻ).
// Tiến độ nằm trong MỘT tài liệu prefs/kocourse { d: { l1: { pass, best, tries, pn, ps, pr, pw, cards, ut } } }
// (đồng bộ rẻ; store.js gộp theo từng bài nhờ MERGE_MAP). “pass” chỉ được ghi true, không bao giờ ghi false.
import * as store from '../store.js';
import * as decks from '../decks.js';
import { addCards } from '../cardadd.js';
import { LESSONS, CHAPTER, PASS } from './data.js';

export const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
export const norm = s => String(s || '').normalize('NFC').replace(/[\s.,!?;:…'"“”()\[\]·\/-]/g, '');
const pick = (list, n) => shuffle(list).slice(0, n);

// ---------- tiến độ ----------
export const all = () => store.get('prefs', 'kocourse')?.d || {};
export const state = id => all()[id] || {};
export function save(id, patch) {
  const d = all(), next = { ...(d[id] || {}), ...patch, ut: Date.now() };
  if (!next.pass) delete next.pass;
  store.put('prefs', 'kocourse', { d: { ...d, [id]: next } });
  return next;
}
export const unlocked = (i, d = all()) => i === 0 || !!d[LESSONS[i - 1]?.id]?.pass;
export const passedCount = (d = all()) => LESSONS.filter(l => d[l.id]?.pass).length;
export const PARTS = [['pn', '🎧 Nghe'], ['ps', '🎙 Nói'], ['pr', '📖 Đọc'], ['pw', '✍ Viết']];

// nộp bài kiểm tra: trả về { pct, pass, first } (first = lần đầu đạt)
export function finishQuiz(id, ok, n) {
  const s = state(id), pct = n ? ok / n : 0, pass = pct >= PASS - 1e-9, first = pass && !s.pass;
  save(id, { tries: (s.tries || 0) + 1, best: Math.max(s.best || 0, Math.round(100 * pct)), ...(pass ? { pass: true } : {}) });
  return { pct: Math.round(100 * pct), pass, first };
}

// ---------- ra đề ----------
// q: { kind: 'choice' | 'listen' | 'type', prompt, say?, opts?, ans, note? }
const choice = (prompt, right, pool, extra = {}) => {
  const others = pick([...new Set(pool.filter(x => x !== right))], 3);
  return { kind: 'choice', prompt, ans: right, opts: shuffle([right, ...others]), ...extra };
};
const viOf = w => w.vi, koOf = w => w.w;
const wordQ = (w, pool) => choice(`“${w.w}” nghĩa là gì?`, w.vi, pool.map(viOf));
const meanQ = (w, pool) => choice(`“${w.vi}” tiếng Hàn là gì?`, w.w, pool.map(koOf), { ko: true });
const listenQ = (w, pool) => ({ ...choice('Nghe và chọn đúng', w.w, pool.map(koOf), { ko: true }), kind: 'listen', say: w.w });
const typeQ = w => ({ kind: 'type', prompt: `Gõ tiếng Hàn: “${w.vi}”`, ans: w.w, say: w.w });
const authored = ([prompt, opts]) => ({ kind: 'choice', prompt, ans: opts[0], opts: shuffle(opts) });

export function buildQuiz(lesson) {
  if (lesson.test) return buildMock();
  const ws = lesson.words, order = shuffle(ws), take = (from, n) => order.slice(from, from + n);
  const extra = pick(lesson.quiz, 3);
  const qs = [
    ...take(0, 3).map(w => (Math.random() < 0.5 ? wordQ(w, ws) : meanQ(w, ws))),
    ...take(3, 2).map(w => listenQ(w, ws)),
    ...extra.map(authored),
  ];
  const typed = take(5, 10 - qs.length).map(typeQ);
  return shuffle([...qs, ...typed]);
}
// đề mini bài 10: 10 câu nghe + 10 câu đọc, lấy từ cả chương
export function buildMock() {
  const before = LESSONS.filter(l => !l.test), ws = before.flatMap(l => l.words);
  const sents = before.slice(3).flatMap(l => [...l.listen, ...l.dialog.map(d => ({ ko: d.ko, vi: d.vi }))]);
  const uniq = [...new Map(sents.map(s => [s.ko, s])).values()];
  const hear = pick(ws, 5).map(w => ({ ...listenQ(w, ws), part: 'Nghe' }));
  const hearS = pick(uniq, 5).map(s => ({ ...choice('Nghe câu rồi chọn nghĩa', s.vi, uniq.map(x => x.vi)), kind: 'listen', say: s.ko, part: 'Nghe' }));
  const gram = pick(before.slice(3).flatMap(l => l.quiz), 6).map(a => ({ ...authored(a), part: 'Đọc' }));
  const reads = pick(before.slice(3), 4).map(l => { const [prompt, opts] = pick(l.read.q, 1)[0]; return { ...authored([prompt, opts]), passage: l.read.text, part: 'Đọc' }; });
  return [...shuffle([...hear, ...hearS]), ...shuffle([...gram, ...reads])];
}
export const typedOk = (q, text) => norm(text) === norm(q.ans);

// ---------- từ mới vào Sổ thẻ ----------
export const cardList = (lesson, deck = '') => lesson.words.map(w => ({ front: w.w, back: [w.rom, w.vi], title: 'Từ vựng', type: 'word', deck }));
export async function addLessonCards(lesson) {
  const top = decks.add('ko', CHAPTER.deck);
  const deck = decks.add('ko', `Bài ${LESSONS.indexOf(lesson) + 1}`, top) || top;
  const r = await addCards('ko', cardList(lesson, deck));
  if (!r.cancel) save(lesson.id, { cards: true });
  return r;
}
