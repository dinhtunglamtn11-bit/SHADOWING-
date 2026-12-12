// Khóa tiếng Trung từ số 0: phần không vẽ màn hình (mở bài, ra đề, chấm, lưu tiến độ, thêm từ vào Sổ thẻ).
// Tiến độ nằm trong MỘT tài liệu prefs/zhcourse { d: { z1: { pass, best, tries, pv, pe, pn, ps, pr, pw, cards, ut } } }
// (store.js gộp theo từng bài nhờ MERGE_MAP). “pass” chỉ được ghi true, không bao giờ ghi false.
import * as store from '../store.js';
import * as decks from '../decks.js';
import * as cm from '../cmeta.js';
import { addCards } from '../cardadd.js';
import { LESSONS, CHAPTER, PASS } from './data.js';

export const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const pick = (list, n) => shuffle(list).slice(0, n);
const uniqBy = (list, key) => [...new Map(list.map(x => [x[key], x])).values()];

// ---------- chấm chữ gõ ----------
// bỏ dấu câu và dấu cách để so
export const norm = s => String(s || '').normalize('NFC').toLowerCase().replace(/[\s.,!?;:…'"“”‘’「」()\[\]·\/\-。、！？，：；]/g, '');
const TONES = { '̄': '1', '́': '2', '̌': '3', '̀': '4' };
// pinyin có dấu, tách từng âm tiết → dạng số thanh: “nǐ hǎo” → “ni3hao3”, ü → v, thanh nhẹ không có số
export const numbered = py => String(py || '').split(/\s+/).map(s => {
  let tone = '';
  const base = s.normalize('NFD').replace(/[̀́̄̌]/g, m => { tone = TONES[m]; return ''; }).normalize('NFC').toLowerCase().replace(/ü/g, 'v');
  return norm(base) + tone;
}).join('');
// chữ Hán, hoặc pinyin có dấu, hoặc pinyin số thanh (ni3 hao3; số 0 / 5 cho thanh nhẹ được bỏ qua) đều đúng
// cách ghi khác cũng đúng: từ điển ghi thanh gốc cho âm tiết thường đọc nhẹ
const ALSO = { '没有': 'méi yǒu', '哪里': 'nǎ lǐ' };
// 不 và 一: gõ thanh gốc (bù, yī) hay thanh đọc thật (bú, yí, yì) đều được
const cite = s => s.replace(/bu2/g, 'bu4').replace(/yi[24]/g, 'yi1').replace(/bú/g, 'bù').replace(/y[íì](?!n)/g, 'yī');
export function typedOk(q, text) {
  const t = norm(text);
  if (!t) return false;
  if (t === norm(q.ans)) return true;
  const same = /[不一]/.test(q.ans) ? cite : s => s;
  const num = same(t.replace(/u:|ü/g, 'v').replace(/[05]/g, ''));
  return [q.py, q.alt, ALSO[q.ans]].filter(Boolean).some(p => same(t) === same(norm(p)) || num === same(numbered(p)));
}

// ---------- tiến độ ----------
export const all = () => store.get('prefs', 'zhcourse')?.d || {};
export const state = id => all()[id] || {};
export function save(id, patch) {
  const d = all(), next = { ...(d[id] || {}), ...patch, ut: Date.now() };
  if (!next.pass) delete next.pass;
  store.put('prefs', 'zhcourse', { d: { ...d, [id]: next } });
  return next;
}
// Mở khi: bài trước đã đạt, HOẶC đã từng học bài này, HOẶC đã đạt một bài phía sau.
export const unlocked = (i, d = all()) => i === 0 || !!d[LESSONS[i - 1]?.id]?.pass || !!d[LESSONS[i]?.id] || LESSONS.slice(i + 1).some(l => d[l.id]?.pass);
export const passedCount = (d = all()) => LESSONS.filter(l => d[l.id]?.pass).length;
// các phần luyện của một bài (bài 1 chưa có gì để ôn)
export const PARTS = [['pv', '🔁 Ôn bài trước'], ['pe', '🧩 Bài tập'], ['pn', '🎧 Nghe'], ['ps', '🎙 Nói'], ['pr', '📖 Đọc'], ['pw', '✍ Viết']];
export const partsOf = i => (i ? PARTS : PARTS.slice(1));

// nộp bài kiểm tra: trả về { pct, pass, first } (first = lần đầu đạt)
export function finishQuiz(id, ok, n) {
  const s = state(id), pct = n ? ok / n : 0, pass = pct >= PASS - 1e-9, first = pass && !s.pass;
  save(id, { tries: (s.tries || 0) + 1, best: Math.max(s.best || 0, Math.round(100 * pct)), ...(pass ? { pass: true } : {}) });
  return { pct: Math.round(100 * pct), pass, first };
}

// ---------- ra đề ----------
// q: { kind: 'choice' | 'listen' | 'type', prompt, say?, opts?, ans, py?, alt?, note?, big?, passage?, part? }
const choice = (prompt, right, pool, extra = {}) => {
  const others = pick([...new Set(pool.filter(x => x !== right))], 3);
  return { kind: 'choice', prompt, ans: right, opts: shuffle([right, ...others]), ...extra };
};
const wordQ = (w, pool) => choice(`“${w.w}” nghĩa là gì?`, w.vi, pool.map(x => x.vi), { say: w.w });
const meanQ = (w, pool) => choice(`“${w.vi}” tiếng Trung là gì?`, w.w, pool.map(x => x.w));
const pyQ = (w, pool) => choice(`“${w.w}” đọc là gì?`, w.py, pool.map(x => x.py), { say: w.w });
// từ đồng âm (茶 / 查) không bao giờ làm đáp án nhiễu của câu nghe
const listenQ = (w, pool) => ({ ...choice('Nghe và chọn đúng', w.w, pool.filter(x => x.py !== w.py).map(x => x.w)), kind: 'listen', say: w.w });
const typeQ = w => ({ kind: 'type', prompt: `Gõ chữ Hán hoặc pinyin: “${w.vi}”`, ans: w.w, py: w.py, say: w.w });
const hanziQ = (k, pool) => (Math.random() < 0.5
  ? choice(`Chữ “${k.ch}” có mấy nét?`, String(k.n), [...new Set([k.n - 1, k.n + 1, k.n + 2, k.n + 3].filter(n => n > 0).map(String))], { say: k.ch })
  : choice(`Chữ nào đọc là “${k.py}”?`, k.ch, pool.map(x => x.ch), { say: k.ch }));
const authored = ([prompt, opts, note]) => ({ kind: 'choice', prompt, ans: opts[0], opts: shuffle(opts), note });

export const drillRounds = l => shuffle(l.drills).map(authored);
export function listenRounds(l) {
  const pool = uniqBy([...l.words.map(w => ({ zh: w.w, py: w.py, vi: w.vi })), ...l.listen], 'zh');
  return shuffle(pool).slice(0, 9).map((x, i) => {
    const m = i % 3; // xen kẽ: chọn chữ nghe được / chọn nghĩa / chọn pinyin (đúng thanh)
    const q = m === 0 ? choice('Nghe và chọn đúng', x.zh, pool.map(y => y.zh))
      : m === 1 ? choice('Nghe rồi chọn nghĩa', x.vi, pool.map(y => y.vi))
      : choice('Nghe rồi chọn pinyin', x.py, pool.map(y => y.py));
    return { ...q, kind: 'listen', say: x.zh, after: `${x.zh} · ${x.py} · ${x.vi}` };
  });
}
export const readRounds = l => l.read.q.map(([prompt, o]) => ({ kind: 'choice', prompt, ans: o[0], opts: shuffle(o), passage: l.read.text }));
export const writeRounds = l => l.write.map(w => ({ kind: 'type', prompt: `Gõ chữ Hán hoặc pinyin: “${w.vi}”`, ans: w.zh, py: w.py, alt: w.alt, say: w.zh }));
// ôn các bài trước: phần lớn là bài ngay trước, thêm vài từ xa hơn (nhắc lại ngắt quãng)
export function reviewRounds(i) {
  if (i < 1) return [];
  const prev = LESSONS[i - 1], older = LESSONS.slice(0, i - 1).flatMap(l => l.words);
  const seen = LESSONS.slice(0, i).flatMap(l => l.words);
  const far = pick(older, 3);
  const qs = [...pick(prev.words, far.length ? 4 : 6), ...far].map((w, k) => [wordQ, meanQ, pyQ][k % 3](w, seen));
  return shuffle([...qs, ...pick(prev.drills, 3).map(authored)]);
}

// kiểm tra cuối bài: 15 câu (chữ / pinyin, từ, nghe, gõ, câu soạn sẵn)
export function buildQuiz(lesson) {
  if (lesson.test) return buildMock();
  const ws = lesson.words, order = shuffle(ws);
  const head = lesson.hanzi
    ? pick(lesson.hanzi, 3).map(k => hanziQ(k, lesson.hanzi))
    : pick(order, 3).map(w => pyQ(w, ws));
  return shuffle([
    ...head,
    ...order.slice(0, 3).map(w => (Math.random() < 0.5 ? wordQ(w, ws) : meanQ(w, ws))),
    ...order.slice(3, 6).map(w => listenQ(w, ws)),
    ...order.slice(6, 8).map(typeQ),
    ...pick(lesson.quiz, 4).map(authored),
  ]);
}
// đề mini bài 15 (30 câu, dạng gần HSK 1): Từ vựng 8 · Ngữ pháp 8 · Đọc 4 · Nghe 10
// Mỗi bài trước đó đều có ít nhất 1 câu từ vựng hoặc ngữ pháp.
export function buildMock() {
  const before = LESSONS.filter(l => !l.test), ws = before.flatMap(l => l.words);
  const order = shuffle(before);
  const vocab = order.slice(0, 8).map((l, i) => ({ ...[wordQ, meanQ, pyQ][i % 3](pick(l.words, 1)[0], ws), part: 'Từ vựng' }));
  const gramLessons = [...order.slice(8), ...pick(order.slice(0, 8), 8 - order.slice(8).length)];
  const used = new Set();
  const gram = gramLessons.slice(0, 8).map(l => {
    const a = pick([...l.quiz, ...l.drills].filter(x => !used.has(x[0])), 1)[0];
    used.add(a[0]);
    return { ...authored(a), part: 'Ngữ pháp' };
  });
  const late = before.slice(7);
  const reads = pick(late.flatMap(l => l.read.q.map(q => [l, q])), 4).map(([l, q]) => ({ ...authored(q), passage: l.read.text, part: 'Đọc' }));
  const sentsAll = uniqBy(late.flatMap(l => [...l.listen, ...l.dialog]), 'zh');
  const hear = pick(ws, 5).map(w => ({ ...listenQ(w, ws), part: 'Nghe' }));
  const hearS = pick(sentsAll, 5).map(s => ({ ...choice('Nghe câu rồi chọn nghĩa', s.vi, sentsAll.map(x => x.vi)), kind: 'listen', say: s.zh, part: 'Nghe' }));
  return [...shuffle(vocab), ...shuffle(gram), ...reads, ...shuffle([...hear, ...hearS])];
}

// ---------- từ mới vào Sổ thẻ ----------
export const cardList = (lesson, deck = '') => lesson.words.map(w => ({ front: w.w, back: [w.py, w.hv ? `${w.vi} (Hán Việt: ${w.hv})` : w.vi], title: 'Từ vựng', type: 'word', deck }));
// Thư mục của khóa để NGOÀI mọi khóa học người dùng đã tạo (HSK…), kể cả khi đang lọc một khóa.
// Từ đã có thẻ thì addCards hỏi từng từ, không tự gộp hay chuyển thẻ cũ.
function folder(name, parent) {
  const had = new Set(decks.list('zh').map(x => x.id));
  const id = decks.add('zh', name, parent);
  if (id && !had.has(id) && cm.courseOf('deck', id, 'zh')) cm.set('deck', id, 'zh', { course: '' });
  return id;
}
export async function addLessonCards(lesson) {
  const top = folder(CHAPTER.deck);
  const deck = folder(`Bài ${lesson.no}`, top) || top;
  const r = await addCards('zh', cardList(lesson, deck));
  if (!r.cancel) save(lesson.id, { cards: true });
  return r;
}
