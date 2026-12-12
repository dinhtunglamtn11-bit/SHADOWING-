// Khóa tiếng Nhật từ số 0: phần không vẽ màn hình (mở bài, ra đề, chấm, lưu tiến độ, thêm từ vào Sổ thẻ).
// Tiến độ nằm trong MỘT tài liệu prefs/jacourse { d: { j1: { pass, best, tries, pv, pe, pn, ps, pr, pw, pf, cards, ut } } }
// (store.js gộp theo từng bài nhờ MERGE_MAP). “pass” chỉ được ghi true, không bao giờ ghi false.
import * as store from '../store.js';
import * as decks from '../decks.js';
import { addCards } from '../cardadd.js';
import { LESSONS, CHAPTER, PASS } from './data.js';
import { toHira, isKata } from '../jalab-data.js';

export const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
export const norm = s => String(s || '').normalize('NFC').replace(/[\s.,!?;:…'"“”「」()\[\]·\/。、！？]/g, '');
const pick = (list, n) => shuffle(list).slice(0, n);
const uniqBy = (list, key) => [...new Map(list.map(x => [x[key], x])).values()];

// ---------- tiến độ ----------
export const all = () => store.get('prefs', 'jacourse')?.d || {};
export const state = id => all()[id] || {};
export function save(id, patch) {
  const d = all(), next = { ...(d[id] || {}), ...patch, ut: Date.now() };
  if (!next.pass) delete next.pass;
  store.put('prefs', 'jacourse', { d: { ...d, [id]: next } });
  return next;
}
// Mở khi: bài trước đã đạt, HOẶC đã từng học bài này, HOẶC đã đạt một bài phía sau.
// (Chèn thêm bài mới vào giữa chương thì không khóa lại những gì người dùng đã mở.)
export const unlocked = (i, d = all()) => i === 0 || !!d[LESSONS[i - 1]?.id]?.pass || !!d[LESSONS[i]?.id] || LESSONS.slice(i + 1).some(l => d[l.id]?.pass);
export const passedCount = (d = all()) => LESSONS.filter(l => d[l.id]?.pass).length;
// các phần luyện của một bài (bài 1 chưa có gì để ôn)
export const PARTS = [['pv', '🔁 Ôn bài trước'], ['pe', '🧩 Bài tập'], ['pn', '🎧 Nghe'], ['ps', '🎙 Nói'], ['pr', '📖 Đọc'], ['pw', '✍ Viết']];
export const SPEED = ['pf', '⚡ Đọc nhanh'];
export const partsOf = i => [...(i ? PARTS : PARTS.slice(1)), ...(LESSONS[i]?.speed ? [SPEED] : [])];

// nộp bài kiểm tra: trả về { pct, pass, first } (first = lần đầu đạt)
export function finishQuiz(id, ok, n) {
  const s = state(id), pct = n ? ok / n : 0, pass = pct >= PASS - 1e-9, first = pass && !s.pass;
  save(id, { tries: (s.tries || 0) + 1, best: Math.max(s.best || 0, Math.round(100 * pct)), ...(pass ? { pass: true } : {}) });
  return { pct: Math.round(100 * pct), pass, first };
}

// ---------- ra đề ----------
// q: { kind: 'choice' | 'listen' | 'type', prompt, say?, opts?, ans, note?, part? }
const choice = (prompt, right, pool, extra = {}) => {
  const others = pick([...new Set(pool.filter(x => x !== right))], 3);
  return { kind: 'choice', prompt, ans: right, opts: shuffle([right, ...others]), ...extra };
};
const wordQ = (w, pool) => choice(`“${w.w}” nghĩa là gì?`, w.vi, pool.map(x => x.vi), { say: w.w });
const meanQ = (w, pool) => choice(`“${w.vi}” tiếng Nhật là gì?`, w.w, pool.map(x => x.w));
const listenQ = (w, pool) => ({ ...choice('Nghe và chọn đúng', w.w, pool.map(x => x.w)), kind: 'listen', say: w.w });
// từ viết bằng kanji thì gõ cách đọc kana (bàn phím trong app chỉ gõ kana)
const typeQ = w => ({ kind: 'type', prompt: w.kana ? `Gõ cách đọc (kana): “${w.vi}”` : `Gõ tiếng Nhật: “${w.vi}”`, ans: w.kana || w.w, say: w.w });
const kanjiQ = (k, pool) => (Math.random() < 0.5
  ? choice(`Chữ “${k.ch}” nghĩa là gì?`, k.vi, pool.map(x => x.vi), { say: k.say })
  : choice(`Chữ nào nghĩa là “${k.vi}”?`, k.ch, pool.map(x => x.ch)));
// đọc nhanh: 20 từ liên tiếp, đáp án nhiễu là cách đọc dài gần bằng để phải đọc kỹ từng chữ
export function speedRounds(l, n = 20) {
  const pool = uniqBy([...l.words.map(w => ({ ja: w.w, rom: w.rom })), ...l.speed], 'ja');
  return pick(pool, n).map(x => {
    const near = shuffle(pool.filter(y => y.rom !== x.rom)).sort((a, b) => Math.abs(a.rom.length - x.rom.length) - Math.abs(b.rom.length - x.rom.length)).slice(0, 6);
    return { ...choice('Chữ này đọc là gì?', x.rom, near.map(y => y.rom)), big: x.ja };
  });
}
const letterQ = (x, pool) => (Math.random() < 0.5
  ? choice(`Chữ “${x.ch}” đọc là gì?`, x.rom, pool.map(y => y.rom), { say: x.ch })
  : choice(`Chữ nào đọc là “${x.rom}”?`, x.ch, pool.filter(y => y.rom !== x.rom).map(y => y.ch)));
const authored = ([prompt, opts, note]) => ({ kind: 'choice', prompt, ans: opts[0], opts: shuffle(opts), note });
const letterPool = upto => LESSONS.slice(0, upto + 1).flatMap(l => l.letters || []); // chỉ lấy chữ đã học làm đáp án nhiễu

export const drillRounds = l => shuffle(l.drills).map(authored);
export function listenRounds(l) {
  const pool = uniqBy([...l.words.map(w => ({ ja: w.w, rom: w.rom, vi: w.vi })), ...l.listen], 'ja');
  return shuffle(pool).slice(0, 8).map((x, i) => {
    const byMean = i % 2 === 1; // xen kẽ: chọn chữ nghe được / chọn nghĩa
    const q = byMean ? choice('Nghe rồi chọn nghĩa', x.vi, pool.map(y => y.vi)) : choice('Nghe và chọn đúng', x.ja, pool.map(y => y.ja));
    return { ...q, kind: 'listen', say: x.ja, after: `${x.ja} · ${x.rom} · ${x.vi}` };
  });
}
export const readRounds = l => l.read.q.map(([prompt, o]) => ({ kind: 'choice', prompt, ans: o[0], opts: shuffle(o), passage: l.read.text }));
export const writeRounds = l => l.write.map(w => ({ kind: 'type', prompt: `Gõ tiếng Nhật: “${w.vi}”`, ans: w.ja }));
// ôn các bài trước: phần lớn là bài ngay trước, thêm vài từ xa hơn (nhắc lại ngắt quãng)
export function reviewRounds(i) {
  if (i < 1) return [];
  const prev = LESSONS[i - 1], older = LESSONS.slice(0, i - 1).flatMap(l => l.words);
  const all = LESSONS.slice(0, i).flatMap(l => l.words);
  const far = pick(older, 3);
  const qs = [...pick(prev.words, far.length ? 4 : 6), ...far].map(w => (Math.random() < 0.5 ? wordQ(w, all) : meanQ(w, all)));
  const chars = prev.letters ? pick(prev.letters, 3).map(x => letterQ(x, letterPool(i - 1)))
    : prev.kanji ? pick(prev.kanji, 3).map(k => kanjiQ(k, prev.kanji)) : pick(prev.drills, 3).map(authored);
  return shuffle([...qs, ...chars]);
}

// kiểm tra cuối bài: 15 câu (chữ / bài tập, từ, nghe, gõ, câu soạn sẵn)
export function buildQuiz(lesson) {
  if (lesson.test) return buildMock();
  const ws = lesson.words, order = shuffle(ws);
  const head = lesson.letters
    ? pick(lesson.letters, 4).map(x => letterQ(x, letterPool(LESSONS.indexOf(lesson))))
    : lesson.kanji ? pick(lesson.kanji, 4).map(k => kanjiQ(k, lesson.kanji)) : pick(lesson.drills, 4).map(authored);
  const qs = [
    ...head,
    ...order.slice(0, 3).map(w => (Math.random() < 0.5 ? wordQ(w, ws) : meanQ(w, ws))),
    ...order.slice(3, 6).map(w => listenQ(w, ws)),
    ...order.slice(6, 8).map(typeQ),
    ...pick(lesson.quiz, 3).map(authored),
  ];
  return shuffle(qs);
}
// đề mini bài 10 (30 câu, kiểu N5): Từ vựng 8 · Ngữ pháp 8 · Đọc 4 · Nghe 10
// bài bổ sung (7A, 9A, 9B, 9C) nào cũng có ít nhất 1 câu từ vựng và 1 câu ngữ pháp
export function buildMock() {
  const before = LESSONS.filter(l => !l.test), ws = before.flatMap(l => l.words);
  const extra = before.filter(l => /[a-z]$/.test(l.id.slice(1)));
  const late = before.slice(before.findIndex(l => l.id === 'j8'));
  const sents = uniqBy(late.flatMap(l => [...l.listen, ...l.dialog]), 'ja');
  const mustW = extra.map(l => pick(l.words, 1)[0]);
  const vocab = [...mustW, ...pick(ws.filter(w => !mustW.includes(w)), 8 - mustW.length)].map((w, i) => ({ ...(i % 2 ? wordQ(w, ws) : meanQ(w, ws)), part: 'Từ vựng' }));
  const mustG = extra.map(l => pick(l.quiz, 1)[0]);
  const gramPool = late.flatMap(l => [...l.quiz, ...l.drills]).filter(a => !mustG.some(b => b[0] === a[0]));
  const gram = [...mustG, ...pick(uniqBy(gramPool, 0), 8 - mustG.length)].map(a => ({ ...authored(a), part: 'Ngữ pháp' }));
  const reads = pick(before.slice(5).flatMap(l => l.read.q.map(q => [l, q])), 4)
    .map(([l, q]) => ({ ...authored(q), passage: l.read.text, part: 'Đọc' }));
  const hear = pick(ws, 5).map(w => ({ ...listenQ(w, ws), part: 'Nghe' }));
  const hearS = pick(sents, 5).map(s => ({ ...choice('Nghe câu rồi chọn nghĩa', s.vi, sents.map(x => x.vi)), kind: 'listen', say: s.ja, part: 'Nghe' }));
  return [...shuffle(vocab), ...shuffle(gram), ...reads, ...shuffle([...hear, ...hearS])];
}
// đáp án trộn hai loại chữ (ベトナムじん): gõ hiragana hay katakana đều được; còn lại phải đúng loại chữ
export const mixedKana = s => /[ぁ-ゖ]/.test(s) && isKata(s);
export const typedOk = (q, text) => (mixedKana(q.ans) ? toHira(norm(text)) === toHira(norm(q.ans)) : norm(text) === norm(q.ans));

// ---------- từ mới vào Sổ thẻ ----------
export const cardList = (lesson, deck = '') => lesson.words.map(w => ({ front: w.w, back: [w.kana ? `${w.kana} · ${w.rom}` : w.rom, w.vi], title: 'Từ vựng', type: 'word', deck }));
export async function addLessonCards(lesson) {
  const top = decks.add('ja', CHAPTER.deck);
  const deck = decks.add('ja', `Bài ${lesson.no}`, top) || top;
  const r = await addCards('ja', cardList(lesson, deck));
  if (!r.cancel) save(lesson.id, { cards: true });
  return r;
}
