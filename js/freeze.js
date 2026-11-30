// Vé nghỉ giữ chuỗi ngày. Không lưu gì thêm: mọi thứ tính lại từ nhật ký học, nên các máy luôn khớp nhau.
// - Từ ngày START: có sẵn 1 vé; chuỗi cứ đủ 7 ngày đạt mục tiêu thì được thêm 1 vé, giữ tối đa 2.
// - Nghỉ (không đạt mục tiêu) mà số ngày nghỉ liền nhau không quá số vé: vé tự dùng, chuỗi giữ nguyên (ngày nghỉ không được cộng).
// - Nghỉ lâu hơn số vé: chuỗi về 0, vé vẫn còn (vé chỉ mất khi thật sự cứu được chuỗi).
import { addDays } from './util.js';
import { prefs } from './prefs.js';

export const START = '2026-11-30';
export const MAX = 2, EVERY = 7;

// Một ngày được tính vào chuỗi khi đủ phút mục tiêu HOẶC đủ số câu bài tập + thẻ ôn (cách thứ hai tính từ ngày START; 0 = tắt)
export const qGoal = () => Math.max(0, Math.round(+(prefs.goalQ ?? 20) || 0));
export const qDone = x => (x?.q || 0) + (x?.c || 0) + (x?.x || 0); // câu bài tập (gồm Kho từ vựng) + thẻ ôn + chữ đã viết
// Năm mức của một ngày (đủ phút HOẶC đủ câu + thẻ). Mức 1 là đã giữ chuỗi.
//  mức 1–3: phút = 1, 2, 3 lần mục tiêu; câu và thẻ = 20, 50, 150 (đổi mức 1 thì mức 2, 3 đổi cùng tỉ lệ)
//  mức 4: 2h30 hoặc 500 câu; mức 5: 3h30 hoặc 1000 câu (cố định)
export const COINS = [15, 20, 40, 200, 400]; // xu thưởng thêm khi đạt từng mức (cộng dồn)
export const TOP = COINS.length;
export const coins = lv => COINS.slice(0, lv).reduce((a, b) => a + b, 0);
const cap = (v, first, top) => Math.min(v, Math.max(first, top)); // mục tiêu lớn thì mức 2, 3 không vượt quá mức 4
export const secTargets = goal => [goal, cap(goal * 2, goal, 9000), cap(goal * 3, goal, 9000), 9000, 12600];
export const qTargets = () => { const g = qGoal(); return g ? [g, cap(Math.round(g * 2.5), g, 500), cap(Math.round(g * 7.5), g, 500), 500, 1000] : null; };
export function level(x, goal) {
  if (!x) return 0;
  const st = secTargets(goal), qt = x.date >= START ? qTargets() : null;
  for (let n = TOP; n > 0; n--) if ((x.sec || 0) >= st[n - 1] || (qt && qDone(x) >= qt[n - 1])) return n;
  return 0;
}
export const reached = (x, goal) => level(x, goal) > 0;
// ngày “có học”: có phút học, hoặc (từ ngày START) có làm câu bài tập / ôn thẻ; không tính ngược để khỏi nhảy xu, huy hiệu cũ
export const studied = (x, minSec = 1) => !!x && ((x.sec || 0) >= minSec || (x.date >= START && qDone(x) > 0));

// m: tracker.byDate(); goal: mục tiêu số giây mỗi ngày
export function calc(m, goal, today) {
  const met = d => reached(m.get(d), goal);
  const keys = [...m.keys()].filter(d => d <= today).sort();
  let run = 0, best = 0, tickets = 0, welcomed = false, gap = [];
  const frozen = new Set(), welcome = () => { if (!welcomed) { welcomed = true; tickets = Math.min(MAX, tickets + 1); } };
  // chốt đợt nghỉ vừa qua: đủ vé (và đều từ ngày START) thì giữ chuỗi
  const settle = () => {
    if (!gap.length) return;
    if (gap[0] >= START && gap.length <= tickets) { tickets -= gap.length; gap.forEach(d => frozen.add(d)); }
    else run = 0;
    gap = [];
  };
  for (let d = keys[0] || today; d <= today; d = addDays(d, 1)) {
    if (d >= START) welcome();
    if (met(d)) {
      settle(); run++;
      if (d >= START && run % EVERY === 0) tickets = Math.min(MAX, tickets + 1);
      if (run > best) best = run;
    } else if (d < today && run) gap.push(d); // hôm nay chưa đạt thì chưa tính là nghỉ
  }
  if (today >= START) welcome();
  settle();
  return { days: run, best, tickets, frozen, toNext: tickets >= MAX ? 0 : EVERY - (run % EVERY), usedYesterday: frozen.has(addDays(today, -1)) };
}

// ngày d có nối tiếp ngày đạt trước đó (prev) không: liền kề, hoặc ở giữa toàn ngày đã dùng vé
export function follows(prev, d, frozen) {
  if (!prev) return false;
  let x = addDays(d, -1);
  while (x > prev && frozen.has(x)) x = addDays(x, -1);
  return x === prev;
}
