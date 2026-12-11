// Cảng AVION: luật của truyện chương 1 (thuần, không đụng DOM, không đọc kho), để thử tự động được.
// Tiến độ nằm trong tài liệu prefs/port, các bảng đều phẳng (khóa theo mã / ngày) nên hai máy gộp được:
//   seen {cảnh: ngày}   got {cảnh: số ngày học lúc lấy được manh mối}   try {cảnh: {n, day, date}}
//   pz {câu đố: ngày giải}   pzt {'câu@ngày': số lượt đã dùng}   side {chuyện: ngày}   snip {số mẩu: ngày}
//   msg số của lời nhắn đã cất   rem màu rèm   board {ok: ngày}
import * as K from './core.js';
import { SCENES, PUZZLES, VOICES, SIDES, ITEMS, SNIPS, BOARD, BOARDS, SAYS } from './story.js';

export const scene = id => SCENES.find(s => s.id === id);
// số ngày có học kể từ khi mở cảng
export const studyDays = (doc, days, today) => Object.keys(K.dayMap(doc, days, today)).length;

// cảnh trước phải xem rồi (cảnh phụ không chặn mạch chính)
const AFTER = { c2: ['c1'], c3: ['c2'], c4: ['c3'], c5: ['c4'], c6: ['c5'], c7: ['c6'], sa: ['c4'], c8: ['c7'], c9: ['c8'], kho: ['c9'], sb: ['c6'], c10: ['c9'], c11: ['c10', 'kho'],
  d0: ['c11'], d1: ['d0'], d2: ['d1'], d3: ['d2'], d4: ['d3'], d5: ['d4'], d6: ['d5'], d6b: ['d6'], da: ['d6b'], d7: ['d6b'], d8: ['d7'], d9: ['d8'], db: ['d8'], d10: ['d9'], d11: ['d10'],
  r0: ['d11'], r1: ['r0'], r2: ['r1'], r3: ['r2'], r4: ['r3'], r5: ['r4'], r6: ['r5'], r6b: ['r6'], ra: ['r6'], r7: ['r6b'], r8: ['r7'], r9: ['r8'], rb: ['r8'], r10: ['r9'], r11: ['r10'], r11b: ['r11'], r12: ['r11b'],
  f0: ['r12'], f1: ['f0'], f2: ['f1'], f3: ['f2'], f4: ['f3'], f4b: ['f4'], f5: ['f4b'], f5b: ['f5'], f6: ['f5b'], fa: ['f6'], f7: ['f6'], f8: ['f7'], f9: ['f8'], fb: ['f8'], f10: ['f9'], f11: ['f10'], f12: ['f11'],
  g0: ['f12'], g1: ['g0'], g2: ['g1'], g3: ['g2'], g4: ['g3'], g5: ['g4'], g5b: ['g5'], g6: ['g5b'], ga: ['g6'], g7: ['g6'], gb: ['g7'], g8: ['g7'], g9: ['g8'], g10: ['g9'], g11: ['g10'], g12: ['g11'],
  j0: ['g12'], j1: ['j0'], j2: ['j1'], j3: ['j2'], j4: ['j3'], j5: ['j4'], j6: ['j5'], ja: ['j6'], j7: ['j6'], j8: ['j7'], j9: ['j8'], jb: ['j8'], j10: ['j9'], j11: ['j10'], j12: ['j11'], j13: ['j12'], jn: ['j13'], j13b: ['jn'], j14: ['j13b'], jz: ['j14'] };
const built = (doc, need) => {
  if (!need) return true;
  const b = K.ALL.find(x => x.id === need);
  return b ? K.doneCount(doc, b) === b.parts.length : !!doc?.built?.[need];
};
const has = (map, k) => map != null && Object.prototype.hasOwnProperty.call(map, k);

// số ngày học của chương: chương 2 đếm từ sau khi khai trương (m2), chương 3 từ sau đêm có tiếng gọi (m3), chương 4 từ sau hội chợ (m4), chương 5 từ sau chuyến bay đầu (m5), chương 6 từ sau đêm Cole bay lên (m6)
const GATE = { 2: 'c11', 3: 'd11', 4: 'r12', 5: 'f12', 6: 'g12' }; // cảnh cuối của chương trước
export const chapterOpen = (doc, ch) => (GATE[ch] ? !!doc?.seen?.[GATE[ch]] : true);
export const dayOf = (doc, n, ch) => (GATE[ch] ? (chapterOpen(doc, ch) ? n - (doc['m' + ch] ?? n) : -1) : n);
export function canPlay(doc, n, s) {
  const k = dayOf(doc, n, s.ch);
  if (doc?.seen?.[s.id] || k < s.day || !built(doc, s.need)) return false;
  // chờ giải câu đố; không giải thì hai ngày học sau vẫn đi tiếp
  if (s.wait && !(doc?.pz?.[s.wait] || k >= s.day + 2)) return false;
  if (s.needGot && !has(doc?.got, s.needGot)) return false;
  if (!(AFTER[s.id] || []).every(a => doc?.seen?.[a])) return false;
  // Mia đưa chìa kho khi giải xong câu 6; chưa giải thì hai ngày học sau chị vẫn đưa (“không giải đố vẫn qua chương”)
  if (s.after9 && !(has(doc?.got, 'c9') && (doc?.pz?.p6 || n >= doc.got.c9 + 2))) return false;
  if (s.after10 && !has(doc?.got, 'c10')) return false;
  return true;
}

// người giữ manh mối quay lại hỏi: lần 2 ở ngày học kế tiếp, lần 3 hai ngày học sau; mỗi ngày chỉ một người
export function returnDue(doc, n, today) {
  if (Object.values(doc?.try || {}).some(t => t.date === today)) return null;
  return SCENES.find(s => {
    if (!s.clue || !doc?.seen?.[s.id] || has(doc?.got, s.id)) return false;
    const t = doc?.try?.[s.id];
    return !t || n >= t.day + (t.n === 2 ? 2 : 1);
  }) || null;
}

// lựa chọn còn lại ở lần hỏi thứ n: lần 3 bớt một câu sai, từ lần 4 chỉ còn hai câu
export function choicesAt(list, tries) {
  if (tries < 2) return list;
  const right = list.filter(c => c[2]), wrong = list.filter(c => !c[2]);
  return [...right, ...wrong.slice(0, tries === 2 ? Math.max(1, wrong.length - 1) : 1)];
}

// những gì đang chờ người chơi
export function pending(doc, n, today) {
  const fresh = SCENES.filter(s => canPlay(doc, n, s)).map(s => ({ scene: s, back: false }));
  const r = returnDue(doc, n, today);
  return r ? [...fresh, { scene: r, back: true }] : fresh;
}
export const stageNow = doc => SCENES.reduce((m, s) => (doc?.seen?.[s.id] ? Math.max(m, s.stage) : m), 1);

// ---------- câu đố ----------
export function puzzleOpen(doc, n, id) {
  const got = k => has(doc?.got, k);
  return ({ p1: () => !!doc?.seen?.c3, p2: () => got('c4'), p3: () => got('c9'), p4: () => got('c6'), p5: () => got('c7'), p6: () => got('c9') && (!!doc?.pz?.p3 || n >= doc.got.c9 + 1),
    q1: () => got('d2'), q2: () => got('d4'), q3: () => !!doc?.seen?.d6, q4: () => got('d7'), q5: () => !!doc?.seen?.d9, q6: () => !!doc?.seen?.d10,
    h1: () => got('r4'), h2: () => got('r5'), h3: () => !!doc?.seen?.r6b, h4: () => got('r9'), h5: () => !!doc?.seen?.r11, h6: () => !!doc?.seen?.r11 && (!!doc?.pz?.h5 || dayOf(doc, n, 3) >= 31),
    k1: () => !!doc?.seen?.f2, k2: () => got('f4'), k3: () => !!doc?.seen?.f5, k4: () => !!doc?.seen?.f7, k5: () => !!doc?.seen?.f9, k6: () => !!doc?.seen?.f10,
    e1: () => got('g1'), e2: () => got('g5'), e3: () => !!doc?.seen?.g6, e4: () => got('g8'), e5: () => !!doc?.seen?.g9, e6: () => !!doc?.seen?.g11,
    m1: () => got('j1'), m2: () => got('j4'), m3: () => !!doc?.seen?.j6, m4: () => !!doc?.seen?.j9, m5: () => !!doc?.seen?.j10, m6: () => !!doc?.seen?.j14 })[id]?.() || false;
}
export const triesLeft = (doc, id, today) => Math.max(0, (PUZZLES[id]?.tries ?? 1) - (doc?.pzt?.[id + '@' + today] || 0));
export const voiceOpen = doc => VOICES.filter(v => v.stage <= stageNow(doc));

// ---------- chuyện nhỏ, đồ trang trí, mẩu hằng ngày ----------
export const sideDue = (doc, n) => SIDES.filter(s => dayOf(doc, n, s.ch) >= s.day && !doc?.side?.[s.id]);
export function decor(doc) {
  const out = new Set(Object.values(doc?.dec || {}));
  for (const s of SIDES) if (doc?.side?.[s.id]) out.add(s.dec);
  return out;
}
// mỗi ngày có học một mẩu; đang đọc chậm thì được hai
export function snipNext(doc, n, today, studiedToday) {
  const read = Object.keys(doc?.snip || {}).length, todayRead = Object.values(doc?.snip || {}).filter(d => d === today).length;
  if (!studiedToday || read >= SNIPS.length || todayRead >= (read < n - 1 ? 2 : 1)) return null;
  const s = SNIPS[read];
  return s[0] <= stageNow(doc) ? { i: read, who: s[1], text: s[2] } : null;
}

// ---------- Va li, bảng manh mối ----------
const CLUED = { key: 'c4', drawing: 'c7', map: 'c8', vdpil: 'c9', stub: 'c6' }; // món chỉ có khi lấy được manh mối
export function hasItem(doc, id) {
  const it = ITEMS.find(i => i.id === id); if (!it) return false;
  if (!doc?.seen?.[it.at]) return false;
  if (it.clue) return has(doc?.got, it.clue);
  return CLUED[id] ? has(doc?.got, CLUED[id]) : true;
}
export const boardOpen = doc => [...BOARD.right, ...BOARD.noise].every(([, at]) => doc?.seen?.[at]);
export function boardCheck(cards, answer) {
  const want = BOARD.right.map(r => r[0]);
  return cards.length === 3 && want.every(c => cards.includes(c)) && answer === BOARD.answer;
}

// ---------- thoại theo tình huống ----------
export function situation({ hour, away, streak, met, clean, newland, clock, jack, built3, built4, lands3 }) {
  const on = { morning: hour >= 5 && hour < 11, evening: hour >= 18 && hour < 19, night19: hour >= 19, away: away >= 3, streak7: streak >= 7, late: hour >= 22, noon: hour >= 11 && hour < 14, clean, newland, clock, jack, built3, built4, lands3 };
  return SAYS.filter(([who, when]) => on[when] && met.includes(who));
}
export const met = doc => ['lame', 'pip', 'daisy', ...[['mia', 'c3'], ['walter', 'c4'], ['ruby', 'c5'], ['henry', 'c6'], ['sunny', 'c7'], ['felix', 'c8'], ['arthur', 'c10'], ['tom', 'd2'], ['noah', 'd3'], ['nora', 'd4'], ['cole', 'd5'], ['hazel', 'd7'], ['stella', 'd8'], ['rosie', 'r1'], ['hugo', 'r2'], ['leo', 'r4'], ['ivy', 'r5'], ['jack', 'r6'], ['black', 'r7'], ['lily', 'r9'], ['clara', 'f1'], ['max', 'f2'], ['bella', 'f3'], ['grace', 'g1'], ['oliver', 'g2'], ['grant', 'g5'], ['elias', 'j13']].filter(([, s]) => doc?.seen?.[s]).map(([w]) => w)];

// ---------- đèn thân thiết (tuong-tac.md mục 3) ----------
// Tính lại từ tiến độ đã có nên đèn không bao giờ tắt: đọc mẩu ở ghế chờ 1 điểm, chọn câu trong cảnh 1 điểm, chọn đúng 2 điểm.
export const LAMP_AT = [3, 8, 15];
export function bonds(doc) {
  const pts = {};
  const add = (who, k) => { pts[who] = (pts[who] || 0) + k; };
  for (const i of Object.keys(doc?.snip || {})) if (SNIPS[i]) add(SNIPS[i][1], 1);
  for (const s of SCENES) if (doc?.seen?.[s.id]) {
    if (s.clue) { if (has(doc?.got, s.id)) add(s.who, 2); else add(s.who, 0); }
    else add(s.who, s.asks || s.message ? 1 : 0);
  }
  for (const who of Object.keys(doc?.gifts || {})) add(who, 2); // tặng đúng món (extra.js)
  return pts;
}
export const lamps = points => LAMP_AT.filter(k => points >= k).length;

// bảng manh mối chương 2…6: mở khi đã tới cảnh `at`; chương 1 vẫn theo sáu mảnh chuyện
export const boardOpenAt = (doc, b) => (b.ch === 1 ? boardOpen(doc) : !!doc?.seen?.[b.at]);
export const boardRight = (b, cards, answer) => cards.length === 3 && b.right.every(c => cards.includes(c)) && answer === b.answer;
export const boardKey = ch => (ch === 1 ? 'ok' : 'ok' + ch);
export const boardTried = (ch, today) => (ch === 1 ? 't@' : `t${ch}@`) + today;
// ai được đứng cạnh bạn trong đêm gọi: đủ ba đèn
export const nightReady = doc => Object.entries(bonds(doc)).filter(([, p]) => lamps(p) >= 3).map(([w]) => w);

// ---------- còn gì nữa thì tới cảnh chính kế tiếp ----------
// n: số ngày đã học. Trả null nếu đang có cảnh chờ sẵn hoặc đã hết truyện.
// {days: ngày học còn thiếu, need: công trình phải xây, quiz: giải câu đố thì khỏi chờ, ask: chờ người cũ quay lại hỏi}
export function nextStory(doc, n) {
  const out = [];
  for (const s of SCENES) {
    if (doc?.seen?.[s.id] || !(AFTER[s.id] || []).every(a => doc?.seen?.[a])) continue;
    if (canPlay(doc, n, s)) return null;
    const k = dayOf(doc, n, s.ch);
    let days = Math.max(0, s.day - k), quiz = false, ask = false;
    const need = built(doc, s.need) ? null : s.need;
    if (s.wait && !doc?.pz?.[s.wait] && k >= s.day && k < s.day + 2 && puzzleOpen(doc, n, s.wait)) { quiz = true; days = Math.max(days, s.day + 2 - k); }
    if ((s.needGot && !has(doc?.got, s.needGot)) || (s.after10 && !has(doc?.got, 'c10')) || (s.after9 && !has(doc?.got, 'c9'))) ask = true;
    else if (s.after9 && !doc?.pz?.p6 && n < doc.got.c9 + 2) days = Math.max(days, doc.got.c9 + 2 - n);
    out.push({ days, need, quiz, ask });
  }
  const cost = x => (x.ask ? 1000 : 0) + (x.need ? 100 : 0) + x.days;
  return out.sort((a, b) => cost(a) - cost(b))[0] || null;
}
