// Thưởng theo con dấu: thử thách mỗi tuần và “dấu tháng”. Không lưu gì thêm, tính lại từ nhật ký học (như freeze.js).
import { addDays } from './util.js';
import * as freeze from './freeze.js';

export const WEEK_FROM = '2026-11-30'; // thứ Hai đầu tiên áp dụng
export const MONTH_FROM = '2026-12';   // tháng đầu tiên có thưởng
export const MONTH_MIN = 20;           // số ngày có dấu tối thiểu
export const MONTH_VALUE = [0, 200, 300, 450, 800, 1500]; // xu ứng với tỉ lệ dấu mức 1…5
export const FULL_BONUS = 1.5;         // đóng dấu đủ mọi ngày trong tháng

// Xu: mỗi thử thách tối đa 800 (vé galaxy); dễ 120–180, vừa 240–320, khó 450–800.
// Kho thử thách: mỗi tuần tự bốc ngẫu nhiên 2 dễ, 1 vừa, 1 khó (khác loại), người học không chọn. Bốc theo ngày thứ Hai nên mọi máy giống nhau.
// type: count = số ngày đạt từ mức arg; run = số ngày liền đạt từ mức arg; sum = tổng số sao; colors = số màu khác nhau;
// days = đúng các thứ trong arg (0 = thứ Hai), từ mức min; total = cộng cả tuần một số liệu (done = câu + thẻ + chữ, min = phút học)
export const POOL = [
  { id: 's3', tier: 'easy', type: 'count', arg: 1, goal: 3, coins: 120, icon: '🛂', name: '3 ngày có dấu' },
  { id: 'q100', tier: 'easy', type: 'total', arg: 'done', goal: 100, coins: 140, icon: '🧩', name: 'Làm 100 câu và thẻ' },
  { id: 'm60', tier: 'easy', type: 'total', arg: 'min', goal: 60, coins: 140, icon: '⏱', name: 'Học đủ 60 phút' },
  { id: 'c50', tier: 'easy', type: 'total', arg: 'c', goal: 50, coins: 140, icon: '📒', name: 'Ôn 50 lượt thẻ' },
  { id: 'x20', tier: 'easy', type: 'total', arg: 'x', goal: 20, coins: 150, icon: '🖊', name: 'Viết 20 chữ' },
  { id: 'd10', tier: 'easy', type: 'total', arg: 'd', goal: 10, coins: 150, icon: '🎧', name: 'Chép chính tả 10 câu' },
  { id: 'k10', tier: 'easy', type: 'total', arg: 'k', goal: 10, coins: 150, icon: '🎤', name: 'Luyện nói 10 câu' },
  { id: 'sh30', tier: 'easy', type: 'total', arg: 's', goal: 30, coins: 150, icon: '🗣', name: 'Shadowing 30 câu' },
  { id: 'n2', tier: 'easy', type: 'total', arg: 'n', goal: 2, coins: 160, icon: '🌏', name: 'Đọc xong 2 bài ở Thế giới' },
  { id: 'p1', tier: 'easy', type: 'total', arg: 'tp', goal: 1, coins: 160, icon: '📝', name: '1 bài kiểm tra đạt từ 80 điểm' },
  { id: 's4', tier: 'easy', type: 'count', arg: 1, goal: 4, coins: 120, icon: '🛂', name: '4 ngày có dấu' },
  { id: 's5', tier: 'easy', type: 'count', arg: 1, goal: 5, coins: 180, icon: '🛂', name: '5 ngày có dấu' },
  { id: 'r3', tier: 'easy', type: 'run', arg: 1, goal: 3, coins: 130, icon: '🔥', name: '3 ngày liền đều có dấu' },
  { id: 'b2', tier: 'easy', type: 'count', arg: 2, goal: 2, coins: 150, icon: '🔵', name: '2 ngày đạt dấu xanh trở lên' },
  { id: 'we', tier: 'easy', type: 'days', arg: [5,6], goal: 2, coins: 150, icon: '📅', name: 'Có dấu cả thứ Bảy và Chủ nhật' },
  { id: 'mo', tier: 'easy', type: 'days', arg: [0,1], goal: 2, coins: 120, icon: '📅', name: 'Có dấu cả thứ Hai và thứ Ba' },
  { id: 'q300', tier: 'mid', type: 'total', arg: 'done', goal: 300, coins: 280, icon: '🧩', name: 'Làm 300 câu và thẻ' },
  { id: 'm180', tier: 'mid', type: 'total', arg: 'min', goal: 180, coins: 300, icon: '⏱', name: 'Học đủ 180 phút' },
  { id: 'c150', tier: 'mid', type: 'total', arg: 'c', goal: 150, coins: 270, icon: '📒', name: 'Ôn 150 lượt thẻ' },
  { id: 'x80', tier: 'mid', type: 'total', arg: 'x', goal: 80, coins: 270, icon: '🖊', name: 'Viết 80 chữ' },
  { id: 'sh150', tier: 'mid', type: 'total', arg: 's', goal: 150, coins: 280, icon: '🗣', name: 'Shadowing 150 câu' },
  { id: 'p3', tier: 'mid', type: 'total', arg: 'tp', goal: 3, coins: 300, icon: '📝', name: '3 bài kiểm tra đạt từ 80 điểm' },
  { id: 'we2', tier: 'mid', type: 'days', arg: [5, 6], min: 2, goal: 2, coins: 300, icon: '📅', name: 'Dấu xanh cả thứ Bảy và Chủ nhật' },
  { id: 's6', tier: 'mid', type: 'count', arg: 1, goal: 6, coins: 270, icon: '🛂', name: '6 ngày có dấu' },
  { id: 'r5', tier: 'mid', type: 'run', arg: 1, goal: 5, coins: 300, icon: '🔥', name: '5 ngày liền đều có dấu' },
  { id: 'b3', tier: 'mid', type: 'count', arg: 2, goal: 3, coins: 270, icon: '🔵', name: '3 ngày đạt dấu xanh trở lên' },
  { id: 'g1', tier: 'mid', type: 'count', arg: 3, goal: 1, coins: 240, icon: '🟡', name: '1 ngày đạt dấu vàng trở lên' },
  { id: 't12', tier: 'mid', type: 'sum', arg: 0, goal: 12, coins: 320, icon: '⭐', name: 'Gom đủ 12 sao trong tuần' },
  { id: 'c3', tier: 'mid', type: 'colors', arg: 0, goal: 3, coins: 320, icon: '🎨', name: 'Sưu tầm 3 màu dấu khác nhau' },
  { id: 'q800', tier: 'hard', type: 'total', arg: 'done', goal: 800, coins: 600, icon: '🧩', name: 'Làm 800 câu và thẻ' },
  { id: 'm420', tier: 'hard', type: 'total', arg: 'min', goal: 420, coins: 650, icon: '⏱', name: 'Học đủ 420 phút' },
  { id: 'c400', tier: 'hard', type: 'total', arg: 'c', goal: 400, coins: 550, icon: '📒', name: 'Ôn 400 lượt thẻ' },
  { id: 'x200', tier: 'hard', type: 'total', arg: 'x', goal: 200, coins: 520, icon: '🖊', name: 'Viết 200 chữ' },
  { id: 'p7', tier: 'hard', type: 'total', arg: 'tp', goal: 7, coins: 600, icon: '📝', name: '7 bài kiểm tra đạt từ 80 điểm' },
  { id: 'rb4', tier: 'hard', type: 'run', arg: 2, goal: 4, coins: 520, icon: '🔥', name: '4 ngày liền đạt dấu xanh trở lên' },
  { id: 's7', tier: 'hard', type: 'count', arg: 1, goal: 7, coins: 450, icon: '🏁', name: 'Cả 7 ngày đều có dấu' },
  { id: 'b5', tier: 'hard', type: 'count', arg: 2, goal: 5, coins: 500, icon: '🔵', name: '5 ngày đạt dấu xanh trở lên' },
  { id: 'g3', tier: 'hard', type: 'count', arg: 3, goal: 3, coins: 580, icon: '🟡', name: '3 ngày đạt dấu vàng trở lên' },
  { id: 't18', tier: 'hard', type: 'sum', arg: 0, goal: 18, coins: 580, icon: '⭐', name: 'Gom đủ 18 sao trong tuần' },
  { id: 'e1', tier: 'hard', type: 'count', arg: 4, goal: 1, coins: 680, icon: '💚', name: '1 ngày đạt dấu ngọc lục bảo trở lên' },
  { id: 'x1', tier: 'hard', type: 'count', arg: 5, goal: 1, coins: 800, icon: '🌌', name: '1 ngày đạt vé galaxy' },
];
const kind = q => (q.type === 'count' || q.type === 'total' || q.type === 'run' ? q.type + q.arg : q.type);
function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return n => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return Math.floor(h / 4294967296 * n); };
}
export function pickWeek(start) {
  const r = seeded('week:' + start), out = [];
  for (const tier of ['easy', 'easy', 'mid', 'hard']) {
    const list = POOL.filter(q => q.tier === tier && !out.some(x => kind(x) === kind(q)));
    out.push(list[r(list.length)]);
  }
  return out;
}
function value(q, lv, days) {
  if (q.type === 'total') {
    const sum = days.reduce((n, x) => n + (q.arg === 'done' ? freeze.qDone(x) : q.arg === 'min' ? x?.sec || 0 : x?.[q.arg] || 0), 0);
    return q.arg === 'min' ? Math.floor(sum / 60) : sum;
  }
  if (q.type === 'count') return lv.filter(x => x >= q.arg).length;
  if (q.type === 'sum') return lv.reduce((a, b) => a + b, 0);
  if (q.type === 'colors') return new Set(lv.filter(Boolean)).size;
  if (q.type === 'days') return q.arg.filter(i => lv[i] >= (q.min || 1)).length;
  let run = 0, best = 0; // run
  for (const x of lv) { run = x >= q.arg ? run + 1 : 0; best = Math.max(best, run); }
  return best;
}

export const weekStart = d => addDays(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));

// bốn thử thách của tuần bắt đầu ngày “start”: v = tiến độ hiện tại
export function week(m, start, goal) {
  const days = Array.from({ length: 7 }, (_, i) => m.get(addDays(start, i))), lv = days.map(x => freeze.level(x, goal));
  return pickWeek(start).map(q => { const v = Math.min(q.goal, value(q, lv, days)); return { ...q, v, ok: v >= q.goal }; });
}
export function weekCoins(m, goal, today) {
  let sum = 0;
  for (let s = WEEK_FROM; s <= today; s = addDays(s, 7)) sum += week(m, s, goal).reduce((a, q) => a + (q.ok ? q.coins : 0), 0);
  return sum;
}

const nextMonth = ym => { const d = new Date(ym + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 7); };
// “dấu tháng”: xu = trung bình giá trị theo tỉ lệ từng mức; tỉ lệ mức cao càng nhiều càng được nhiều
export function month(m, ym, goal) {
  const count = Array(freeze.TOP + 1).fill(0);
  let days = 0;
  for (let d = ym + '-01'; d.startsWith(ym); d = addDays(d, 1)) { days++; count[freeze.level(m.get(d), goal)]++; }
  const stamps = days - count[0];
  const pct = count.map((n, k) => (k && stamps ? Math.round(100 * n / stamps) : 0));
  const full = stamps === days, ready = stamps >= MONTH_MIN, on = ym >= MONTH_FROM;
  const base = stamps ? count.reduce((a, n, k) => a + n * MONTH_VALUE[k], 0) / stamps : 0;
  return { ym, days, stamps, count, pct, full, ready, on, coins: on && ready ? Math.round(base * (full ? FULL_BONUS : 1)) : 0 };
}
// xu dấu tháng chỉ phát khi tháng đã kết thúc (tỉ lệ các mức đã chốt)
export function monthCoins(m, goal, today) {
  let sum = 0;
  for (let ym = MONTH_FROM; ym < today.slice(0, 7); ym = nextMonth(ym)) sum += month(m, ym, goal).coins;
  return sum;
}
