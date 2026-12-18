// HOME: trạng thái đang chơi và môi trường (ngày học, xu). Ghi máy ngay, đẩy mạng gom lại (gói Firebase miễn phí).
import * as store from '../store.js';
import * as tracker from '../tracker.js';
import { bus, vnDate, vnHour, addDays, toast } from '../util.js';
import { snd } from './sound.js';
import { tea, items } from '../passport.js';
import { KEY, newest, remoteState } from './ledger.js';
import * as R from './rules.js';
import * as clock from './clock.js';

export let S = null;
let pushT = 0, dirty = false, onRemote = () => {}, stats = null, statAt = 0;

function study() { // số liệu học, tính lại thưa
  if (stats && Date.now() - statAt < 30000) return stats;
  const m = tracker.byDate(), today = vnDate(), goal = (store.get('prefs', 'main')?.goalMin || 15) * 60;
  let days = 0, sec = 0, streak = 0;
  for (const x of m.values()) { sec += x.sec || 0; if ((x.sec || 0) >= goal) days++; }
  const met = d => (m.get(d)?.sec || 0) >= goal;
  for (let d = met(today) ? today : addDays(today, -1); met(d); d = addDays(d, -1)) streak++;
  const words = store.list('cards').filter(c => !c.deleted && c.reps >= 3).length;
  statAt = Date.now();
  return stats = { days, streak, words, studySec: sec, todaySec: m.get(today)?.sec || 0 };
}
export const env = () => ({ day: vnDate(), hour: vnHour(), rand: Math.random, coins: () => tea.balance(), ...study() });

async function waitSync() {
  for (let i = 0; i < 30 && navigator.onLine && store.account() && !store.synced('prefs'); i++) await new Promise(r => setTimeout(r, 200));
}
export async function load() {
  await items(); // cần bảng giá đồ Passport để số xu đúng
  await waitSync();
  statAt = 0;
  S = R.repair(structuredClone(newest() || R.newState(vnDate())), vnDate());
  tick();
  return S;
}

function push() {
  clearTimeout(pushT); pushT = 0;
  if (!dirty || !S) return;
  dirty = false;
  store.put('prefs', 'home', { s: JSON.stringify(S), t: S.t });
}
// quiet: thời gian trôi. Chỉ ghi máy, không đổi giờ sửa, để máy lâu không dùng không đè lên bản mới ở máy khác.
export function save(quiet = false) {
  if (!S) return;
  if (!quiet) { S.t = Date.now(); dirty = true; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ }
  if (dirty && !pushT) pushT = setTimeout(push, 4000);
}
export const flush = push;

export function tick() { // lấy thời gian đã dùng app từ đồng hồ
  if (!S) return;
  const t = clock.take(), E = env();
  R.today(S, E);
  if (!t.g && !t.o) return;
  const had = new Set(S.orders);
  R.advance(S, E, t.g, t.o);
  // mèo Xiêm nói nhiều: có đơn mới thì kêu
  if (S.orders.some(o => !had.has(o)) && S.pets.some(p => p.breed === 'xiem' && !R.petHungry(p, E.day))) { snd('meow');toast('🐱 Mèo Xiêm kêu: có đơn mới!', 3500); }
  save(true);
}

export function watch(fn) { onRemote = fn; }
bus.on('flush', push);
bus.on('prefRemote', (id, d) => {
  if (id !== 'home' || !S) return;
  const r = remoteState(d);
  if (!r || (r.t || 0) <= (S.t || 0)) return;
  S = R.repair(structuredClone(r), vnDate()); dirty = false;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ }
  onRemote();
});
addEventListener('pagehide', push);
