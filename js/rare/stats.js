// Đo các con số dùng cho điều kiện mở khóa vật phẩm Hiếm / Huyền thoại, từ chính dữ liệu của app (tính cả lịch sử cũ).
// Máy mới chỉ tải số liệu "days" vài tháng gần đây, nên các số tính từ nhật ký học được ghi lại mức cao nhất trong Passport (P.rs).
import * as store from '../store.js';
import * as tracker from '../tracker.js';
import * as freeze from '../freeze.js';
import * as ap from '../ap.js';
import * as port from '../port/core.js';
import { studyStats } from '../titles.js';
import { LESSONS as KO } from '../kocourse/data.js';
import { LESSONS as JA } from '../jacourse/data.js';
import { prefs } from '../prefs.js';
import { vnDate } from '../util.js';

export const DAY_KEYS = ['streak', 'reviews', 'goalDays', 'speak', 'tests', 'written']; // các số đo lấy từ nhật ký học

export function fromDays(m, goal) {
  const s = studyStats(m, goal), out = { streak: s.streak, reviews: 0, goalDays: 0, speak: 0, tests: 0, written: 0 };
  for (const x of m.values()) {
    out.reviews += x.c || 0; out.speak += (x.s || 0) + (x.d || 0) + (x.k || 0); out.tests += x.tp || 0; out.written += x.x || 0;
    if (freeze.reached(x, goal)) out.goalDays++;
  }
  return out;
}
export const chaptersDone = doc => {
  let n = 0;
  for (let i = 0; i < port.ALL.length; i += 4) if (port.ALL.slice(i, i + 4).every(b => port.doneCount(doc, b) === b.parts.length)) n++;
  return n;
};
export const coursePct = (ko, ja) => {
  const total = KO.length + JA.length, ok = KO.filter(l => (ko[l.id]?.best || 0) >= 95).length + JA.filter(l => (ja[l.id]?.best || 0) >= 95).length;
  return total ? Math.floor(ok / total * 100) : 0;
};
// các số đo không phụ thuộc Passport; high = mức cao nhất đã ghi
export function metrics(high = {}) {
  const m = tracker.byDate(), today = vnDate(), d = fromDays(m, (prefs.goalMin || 15) * 60);
  for (const k of DAY_KEYS) d[k] = Math.max(d[k], high[k] || 0);
  const doc = store.get('prefs', 'port') || {}, sum = port.summary(doc, m, today);
  return {
    ...d,
    cipher: Object.values(store.get('cipher', 'state')?.ans || {}).filter(a => a.ok).length,
    chapters: chaptersDone(doc),
    ap: ap.earned(),
    mastered: store.list('cards').filter(c => (c.interval || 0) >= 21).length,
    bricks: sum.gift + sum.earned + Object.values(doc.cx || {}).reduce((a, b) => a + b, 0),
    course: coursePct(store.get('prefs', 'kocourse')?.d || {}, store.get('prefs', 'jacourse')?.d || {}),
  };
}
