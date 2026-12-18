// Ghi lại thời gian và hoạt động học, tính theo giờ Việt Nam.
// Mỗi máy ghi vào tài liệu riêng (ngày_máy) nên hai máy học cùng lúc không đè dữ liệu nhau.
import * as store from './store.js';
import * as combo from './combo.js';
import * as sfx from './sfx.js';
import { vnDate, vnHour, deviceId, bus } from './util.js';

const sources = [];
let pend = {};
let ticks = 0;

// fn trả về mã ngôn ngữ nếu đang có media phát, ngược lại trả về null
export const addSource = fn => sources.push(fn);

function ensure() {
  const d = vnDate();
  if (pend.date && pend.date !== d) flush();
  if (!pend.date) pend = { date: d, h: {}, l: {}, sec: 0, s: 0, r: 0, w: 0, d: 0, k: 0, c: 0, q: 0, qc: 0, x: 0, n: 0, t: 0, tp: 0, tl: 0, cm: 0, st: 0 };
  return pend;
}

setInterval(() => {
  let l = null;
  for (const f of sources) { l = f(); if (l) break; }
  if (!l) return;
  const p = ensure(), h = vnHour();
  p.h[h] = (p.h[h] || 0) + 1;
  p.l[l] = (p.l[l] || 0) + 1;
  p.sec++;
  if (++ticks % 15 === 0) flush();
}, 1000);

export const sentence = () => { ensure().s++; };
export const read = () => { ensure().r++; flush(); };
export const write = () => { ensure().w++; flush(); };
export const dictation = () => { ensure().d++; flush(); };
export const speak = () => { ensure().k++; flush(); };
export const hw = () => { ensure().x++; flush(); };                  // viết xong 1 chữ
export const card = () => { ensure().c++; flush(); };               // ôn 1 thẻ
export const world = () => { ensure().n++; flush(); };               // đọc xong 1 bài ở Thế giới của tôi
export const PASS_PCT = 80; // bài kiểm tra đạt từ ngưỡng này (tp)
export const test = pct => { const p = ensure(); p.t++; if (pct >= PASS_PCT) p.tp++; flush(); bus.emit('lamefx', pct >= PASS_PCT ? 'cheer' : 'bad'); }; // nộp 1 bài kiểm tra (tp = đạt từ 80%)
export const tea = () => { ensure().tl++; flush(); };               // bán xong 1 buổi ở TEALAB
export const calc = () => { ensure().cm++; flush(); };              // 1 phép tính bằng máy tính TEALAB
export const chapter = () => { ensure().st++; flush(); };           // đọc hết 1 chương Story
export const quiz = (ok, { silent = false } = {}) => { const p = ensure(); p.q++; if (ok) p.qc++; flush(); bus.emit('lamefx', ok ? 'ok' : 'bad'); if (!silent) { combo.hit(ok); sfx.answer(ok); } }; // làm 1 câu bài tập; silent: chấm cả tờ một lượt thì không tính combo
export const forced = () => { ensure().qc++; flush(); };            // câu vừa chấm sai được tự xác nhận là đúng
export const unforced = () => { ensure().qc--; flush(); };         // người dùng đổi ý: câu đang tính đúng nay tính sai (trừ lại đúng một lần)

export function flush() {
  const p = pend;
  if (!p.date || !(p.sec || p.s || p.r || p.w || p.d || p.k || p.c || p.q || p.qc || p.x || p.n || p.t || p.tl || p.cm || p.st)) return;
  pend = {};
  const id = p.date + '_' + deviceId();
  const c = store.get('days', id) || {};
  const sum = (a = {}, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
  store.put('days', id, {
    date: p.date, dev: deviceId(),
    sec: (c.sec || 0) + p.sec, s: (c.s || 0) + p.s, r: (c.r || 0) + p.r, w: (c.w || 0) + p.w, d: (c.d || 0) + (p.d || 0), k: (c.k || 0) + (p.k || 0),
    c: (c.c || 0) + (p.c || 0), q: (c.q || 0) + (p.q || 0), qc: Math.max(0, (c.qc || 0) + (p.qc || 0)), x: (c.x || 0) + (p.x || 0), n: (c.n || 0) + (p.n || 0), t: (c.t || 0) + (p.t || 0), tp: (c.tp || 0) + (p.tp || 0), tl: (c.tl || 0) + (p.tl || 0), cm: (c.cm || 0) + (p.cm || 0), st: (c.st || 0) + (p.st || 0),
    h: sum(c.h, p.h), l: sum(c.l, p.l),
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
addEventListener('pagehide', flush);

// Gộp số liệu của mọi máy theo ngày
export function byDate() {
  flush();
  const m = new Map();
  for (const d of store.list('days')) {
    const a = m.get(d.date) || { date: d.date, sec: 0, s: 0, r: 0, w: 0, d: 0, k: 0, c: 0, q: 0, qc: 0, x: 0, n: 0, t: 0, tp: 0, tl: 0, cm: 0, st: 0, h: {}, l: {} };
    a.tl += d.tl || 0; a.cm += d.cm || 0; a.st += d.st || 0;
    a.sec += d.sec || 0; a.s += d.s || 0; a.r += d.r || 0; a.w += d.w || 0; a.d += d.d || 0; a.k += d.k || 0; a.c += d.c || 0; a.q += d.q || 0; a.qc += d.qc || 0; a.x += d.x || 0; a.n += d.n || 0; a.t += d.t || 0; a.tp += d.tp || 0;
    for (const k in d.h) a.h[k] = (a.h[k] || 0) + d.h[k];
    for (const k in d.l) a.l[k] = (a.l[k] || 0) + d.l[k];
    m.set(d.date, a);
  }
  return m;
}
