// HOME: bản lưu và sổ xu. Tách riêng, thật nhẹ, để Passport đọc được mà không cần nạp cả game.
// Bản trong máy (localStorage) và bản đồng bộ (prefs/home, chuỗi JSON): bản có t mới hơn thắng.
import * as store from '../store.js';

export const KEY = 'home:v1';
let raw = '', cached = null;

const parse = s => { try { return JSON.parse(s) || null; } catch { return null; } };
export function localState() {
  let s = null;
  try { s = localStorage.getItem(KEY); } catch { /* bỏ qua */ }
  if (s !== raw) { raw = s; cached = s ? parse(s) : null; }
  return cached;
}
// d: bản vừa về từ mạng. Kho báo 'prefRemote' TRƯỚC khi ghi vào máy, nên phải đọc từ chính bản được báo.
export function remoteState(d = store.get('prefs', 'home')) {
  return d?.s ? parse(d.s) : null;
}
export function newest() {
  const a = localState(), d = store.get('prefs', 'home');
  if (d?.s && (!a || (d.t || 0) > (a.t || 0))) return parse(d.s) || a;
  return a;
}
const sum = o => Object.values(o || {}).reduce((n, v) => n + (+v || 0), 0);
export const hmSpent = () => sum(newest()?.spent);
export const hmCoins = () => sum(newest()?.income);
