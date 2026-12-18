// AQUA: trạng thái đang chơi. Chỉ ghi khi có việc xảy ra (gói Firebase miễn phí): ghi máy ngay, đẩy mạng gom lại.
import * as store from '../store.js';
import { bus, vnDate } from '../util.js';
import { tea, ownedIds, stampOf, items } from '../passport.js';
import { KEY, newest, remoteState } from './ledger.js';
import { newState, newTank, dailyTick } from './rules.js';
import { BY_ID } from './species.js';

export let S = null;
let owned = null, pushT = 0, dirty = false, onRemote = () => {};

const PROF = ['Khung hồ sơ', 'Nền hồ sơ'], TIER_SUB = { say: 'Khung thoại', av: 'Avatar', fr: 'Khung hồ sơ', bg: 'Nền hồ sơ', idle: 'Hoạt ảnh Lame' };
let shop = []; // món cửa hàng, để đếm điều kiện
const has = id => (owned ||= new Set(ownedIds())).has(id);
export const env = () => {
  const now = Date.now(), d = new Date(now);
  return {
    day: vnDate(), now, hour: d.getHours(), rand: Math.random,
    coins: () => tea.balance(),
    owns: has,
    stamp: cc => stampOf(cc),
    com: sub => { const l = shop.filter(i => i.sub === sub && !i.rare && !i.sty); return [l.filter(i => has(i.id)).length, l.length]; }, // đồ thường của một ngăn
    hi: g => shop.filter(i => (i.rare || i.sty === 'h' || i.sty === 't') && (!g || (g === 'frbg' ? PROF : [TIER_SUB[g]]).includes(i.sub)) && has(i.id)).length,
    prof: () => shop.some(i => i.sty && PROF.includes(i.sub) && has(i.id)),
  };
};

// bù các ô còn thiếu khi bản lưu cũ hơn mã
export function repair(s, day) {
  const base = newState(day);
  for (const [k, v] of Object.entries(base)) if (s[k] === undefined) s[k] = v;
  for (const t of Object.values(s.tanks)) for (const [k, v] of Object.entries(newTank(day))) if (t[k] === undefined) t[k] = v;
  if (!s.tanks[s.cur]) s.cur = Object.keys(s.tanks)[0];
  // loài máy này chưa biết (bản mã cũ) thì cất riêng, không xóa: cập nhật xong cá tự về
  for (const [id, f] of Object.entries(s.fish)) if (!BY_ID[f.sp]) { (s.lost ||= {})[id] = f; delete s.fish[id]; }
  for (const [id, f] of Object.entries(s.lost || {})) if (BY_ID[f.sp]) { s.fish[id] = f; delete s.lost[id]; }
  return s;
}

// đã đăng nhập mà bản trên mạng chưa về thì chờ một lát, khỏi chơi đè lên bể cũ; mất mạng thì thôi
async function waitSync() {
  for (let i = 0; i < 30 && navigator.onLine && store.account() && !store.synced('prefs'); i++) await new Promise(r => setTimeout(r, 200));
}
export async function load() {
  owned = null;
  shop = (await items('sh')).items.filter(i => i.shop); // cũng nạp bảng giá đồ Passport để số xu đúng
  await waitSync();
  S = repair(structuredClone(newest() || newState(vnDate())), vnDate());
  return S;
}
export const refreshOwned = () => { owned = null; };

function push() {
  clearTimeout(pushT); pushT = 0;
  if (!dirty || !S) return;
  dirty = false;
  store.put('prefs', 'aqua', { s: JSON.stringify(S), t: S.t });
}
// quiet: việc game tự làm (qua ngày, khách ghé, dọn tin). Chỉ ghi máy, không đổi giờ sửa, không đẩy mạng,
// để máy lâu không dùng không đè lên bể mới hơn ở máy khác. Lần bạn làm gì đó thì mọi thứ được đẩy cùng.
export function save(quiet = false) {
  if (!S) return;
  if (!quiet) { S.t = Date.now(); dirty = true; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ }
  if (dirty && !pushT) pushT = setTimeout(push, 4000);
  bus.emit('aqchange');
}
export function flush() { push(); }

// qua ngày / mở game: tính đói, rêu, trứng, đồ rơi, nhiệm vụ mới. Chỉ lưu khi có gì đổi.
export function tick() {
  if (!S) return false;
  const before = JSON.stringify(S);
  const first = dailyTick(S, env());
  if (JSON.stringify(S) !== before) save(true);
  return first;
}

export function watch(fn) { onRemote = fn; }
bus.on('flush', push);
bus.on('prefRemote', (id, d) => {
  if (id !== 'aqua' || !S) return;
  const r = remoteState(d);
  if (!r || (r.t || 0) <= (S.t || 0)) return;
  S = repair(structuredClone(r), vnDate()); dirty = false;
  dailyTick(S, env());
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ }
  onRemote();
});
addEventListener('pagehide', push);
