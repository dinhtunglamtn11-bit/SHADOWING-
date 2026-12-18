// AQUA: bản lưu và sổ xu. Tách riêng, thật nhẹ, để Passport đọc được mà không cần nạp cả game.
// Bản trong máy (localStorage) và bản đồng bộ (prefs/aqua, chuỗi JSON): bản có t mới hơn thắng.
import * as store from '../store.js';

export const KEY = 'aqua:v1';
let raw = '', cached = null;

const parse = s => { try { return JSON.parse(s) || null; } catch { return null; } };
export function localState() {
  let s = null;
  try { s = localStorage.getItem(KEY); } catch { /* bỏ qua */ }
  if (s !== raw) { raw = s; cached = s ? parse(s) : null; }
  return cached;
}
// d: bản vừa về từ mạng. Kho báo 'prefRemote' TRƯỚC khi ghi vào máy, nên phải đọc từ chính bản được báo.
export function remoteState(d = store.get('prefs', 'aqua')) {
  return d?.s ? parse(d.s) : null;
}
export function newest() {
  const a = localState(), d = store.get('prefs', 'aqua');
  if (d?.s && (!a || (d.t || 0) > (a.t || 0))) return parse(d.s) || a;
  return a;
}
const sum = o => Object.values(o || {}).reduce((n, v) => n + (+v || 0), 0);
// xu AQUA đã tiêu và đã rơi ra (cộng vào xu chung của Passport)
export const aqSpent = () => sum(newest()?.spent);
export const aqCoins = () => sum(newest()?.income);
