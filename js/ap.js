// AVION Points (AP): kiếm từ việc học thật, từ rương ngày và thư quà; dùng để mở nước ở Passport.
// Chỉ ĐỌC số liệu học, chỉ ghi prefs/ap. Các bảng đều phẳng nên hai máy gộp được (store.mergePort):
//   hist {ngày: AP học được}   gift {'c@ngày' | 'm@ngày': AP từ rương / thư}   open {mã nước: ngày mở}   use {mã món: giá} (nâng máy bay)
// Số dư = hist + gift − giá các lượt mở (tính theo số lượt, không lưu giá).
import * as store from './store.js';
import * as tracker from './tracker.js';
import { vnDate } from './util.js';

export const START = '2026-12-11'; // chỉ tính từ ngày ra mắt
export const CAP = 35;
export const PRICES = [0, 60, 100, 150]; // từ nước thứ năm trở đi: 200
export const priceAt = n => PRICES[n] ?? 200;
// [trường trong số liệu ngày, mỗi bao nhiêu, được mấy AP, trần, nhãn]
export const RULES = [
  ['c', 10, 4, 12, ['Ôn 10 thẻ', 'Review 10 cards']],
  ['k', 5, 4, 8, ['Nói 5 câu', 'Speak 5 lines']],
  ['d', 5, 3, 6, ['Chép 5 câu', 'Dictate 5 lines']],
  ['read', 1, 4, 8, ['Đọc 1 bài', 'Read 1 piece']],
  ['x', 10, 2, 4, ['Viết 10 chữ', 'Write 10 characters']],
  ['tp', 1, 4, 4, ['Kiểm tra đạt từ 80%', 'Pass a test with 80%+']],
];
const amount = (day, key) => (key === 'read' ? (+day?.n || 0) + (+day?.st || 0) : +day?.[key] || 0);
export const parts = day => RULES.map(([key, per, ap, max, label]) => ({ label, max, got: Math.min(max, Math.floor(amount(day, key) / per) * ap) }));
export function dayAp(day) {
  const p = parts(day), mix = p.filter(x => x.got).length >= 3 ? 3 : 0; // đủ ba loại việc
  return Math.min(CAP, p.reduce((n, x) => n + x.got, 0) + mix);
}
export const studied = day => !!day && ['c', 'k', 'd', 'n', 'st', 'x', 'tp', 'q', 'r', 'w', 's'].some(k => day[k] > 0);
export const studiedToday = () => studied(tracker.byDate().get(vnDate()));

const doc = () => store.get('prefs', 'ap') || {};
// Máy mới chỉ tải số liệu học vài tháng gần đây nên AP mỗi ngày được ghi lại (chỉ ghi khi tăng)
export function keep() {
  const d = doc(), add = {};
  for (const [date, v] of tracker.byDate()) {
    const n = date >= START ? dayAp(v) : 0;
    if (n > (d.hist?.[date] || 0)) add[date] = n;
  }
  if (Object.keys(add).length) store.put('prefs', 'ap', { hist: { ...(d.hist || {}), ...add } });
}
const sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
export function earned() {
  const d = doc(), hist = { ...(d.hist || {}) };
  for (const [date, v] of tracker.byDate()) if (date >= START) hist[date] = Math.max(hist[date] || 0, dayAp(v));
  return sum(hist) + sum(d.gift);
}
export const openedCount = (d = doc()) => Object.keys(d.open || {}).length;
export const spent = (d = doc()) => Array.from({ length: openedCount(d) }, (_, i) => priceAt(i)).reduce((a, b) => a + b, 0) + sum(d.use);
export const balance = () => Math.max(0, earned() - spent());
export const nextPrice = () => priceAt(openedCount());
// mua thứ khác bằng AP (nâng máy bay ở cảng): mỗi mã mua một lần
export function spend(key, cost) {
  if (doc().use?.[key] || balance() < cost) return false;
  keep();
  store.put('prefs', 'ap', { use: { ...(doc().use || {}), [key]: cost } });
  return true;
}
export const bought = key => !!doc().use?.[key];
export const isOpened = cc => !!doc().open?.[cc];
export function open(cc) {
  if (isOpened(cc) || balance() < nextPrice()) return false;
  keep();
  store.put('prefs', 'ap', { open: { ...(doc().open || {}), [cc]: vnDate() } });
  return true;
}

// ---------- rương ngày và thư quà (ngoài trần 35) ----------
const pick = (r, table) => { let a = 0; for (const [n, w] of table) { a += w; if (r < a) return n; } return table.at(-1)[0]; };
export const CHEST = [[1, .40], [3, .35], [5, .18], [15, .06], [30, .01]];
export const MAIL = [[3, .6], [5, .3], [10, .1]];
const addGift = (key, n) => { if (doc().gift?.[key]) return false; store.put('prefs', 'ap', { gift: { ...(doc().gift || {}), [key]: n } }); return true; };
export const gift = addGift; // quà AP từ nơi khác (Cipher), mỗi mã một lần
export const claimed = key => doc().gift?.[key] || 0;
export function chest(r = Math.random()) { const n = pick(r, CHEST); return addGift('c@' + vnDate(), n) ? n : 0; }
// thư của ngày nào có kèm quà thì cố định theo ngày (mọi máy giống nhau), trung bình hai lá mỗi tuần
const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
export const mailGift = day => (day >= START && hash('ap-gift:' + day) / 4294967296 < 2 / 7 ? pick(hash('ap-size:' + day) / 4294967296, MAIL) : 0);
export function claimMail(day) {
  const n = mailGift(day);
  return n && day === vnDate() && studiedToday() && addGift('m@' + day, n) ? n : 0;
}

// huy hiệu cánh pixel: vòng tròn xanh viền vàng, chữ A trắng, hai cánh vàng cam
export const icon = (h = 16) => `<svg class="ap-ic" width="${h * 2}" height="${h}" viewBox="0 0 24 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ffc857" d="M0 2h7v2H0zM1 4h6v2H1zM3 6h4v2H3zM17 2h7v2h-7zM17 4h6v2h-6zM17 6h4v2h-4z"/><path fill="#f0913a" d="M1 3h5v1H1zM2 5h4v1H2zM18 3h5v1h-5zM18 5h4v1h-4z"/><path fill="#e9b23c" d="M9 0h6v1h2v2h1v6h-1v2h-2v1H9v-1H7V9H6V3h1V1h2z"/><path fill="#2f6fd0" d="M9 1h6v1h1v1h1v6h-1v1h-1v1H9v-1H8V9H7V3h1V2h1z"/><path fill="#fff" d="M11 3h2v1h1v6h-1V8h-2v2h-1V4h1zM11 5v2h2V5z"/></svg>`;
