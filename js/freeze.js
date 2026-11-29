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
export const qDone = x => (x?.q || 0) + (x?.c || 0);
export const reached = (x, goal) => !!x && ((x.sec || 0) >= goal || (x.date >= START && qGoal() > 0 && qDone(x) >= qGoal()));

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
