// Passport: sưu tầm thẻ văn hóa các nước bằng xu kiếm được từ việc học. Chưa mua = hình đen trắng; mua rồi hiện màu và đọc được nguồn gốc;
// mua đủ một mục nhỏ / mục lớn thì mở câu chuyện của mục đó. Xu = tổng xu kiếm được từ số liệu học (tài liệu "days", nên tự đồng bộ) trừ giá các thẻ đã mua.
// Văn bản giao diện ở đây chọn theo ngôn ngữ app bằng t(việt, anh); tiếng Trung hiện bản tiếng Anh. Thẻ chỉ có tiếng Việt / tiếng Anh, không kèm tiếng của nước đó.
import * as freeze from './freeze.js';
import * as combo from './combo.js';
import { $, $$, esc, toast, bus, vnDate, addDays, whenNotTyping } from './util.js';
import { flipCard } from './celebrate.js';
import { corners, motifName } from './pass-motif.js';
import * as store from './store.js';
import * as tracker from './tracker.js';
import * as rewards from './rewards.js';
import * as gacha from './gacha.js';
import * as A from './achieve.js';
import * as bonus from './bonusq.js';
import * as ap from './ap.js';
import { TITLES, isTitle, studyStats } from './titles.js';
import { prefs } from './prefs.js';
import * as sfx from './sfx.js';
import * as habsky from './habsky.js';
import { uiLang } from './i18n.js';
import { WORLD } from './pass-world.js';
import { BY_ID as RARE_ITEM, isRare } from './rare/data.js';
import { BY_ID as STYLE_ITEM, STYLE_SUBS, CATS as STYLE_CATS, isStyle } from './style/data.js';
import { CC2ISO } from './pass-iso.js';
import { coinsOf as skyCoinsOf } from './sky-data.js';
let COUNT = {}; // số thẻ từng nước (nạp riêng để thiếu file này không làm hỏng cả app)
import('./pass-count.js').then(m => { COUNT = m.COUNT; if (active && K) draw(); }).catch(() => { /* bỏ qua: số thẻ sẽ được đếm khi nạp nước đó */ });
import { ask } from './ask.js';
import { aqCoins, aqSpent } from './aqua/ledger.js';
import { hmCoins, hmSpent } from './home/ledger.js';

let K = null, ST = null; // K: kho thẻ (nạp khi mở lần đầu), ST: câu chuyện
const KEY = 'passport:v1', WELCOME = 100;
const HWV = 2;
const START_BONUS = 300; // thưởng khởi đầu cố định: cộng cùng WELCOME vào số xu của mọi người chơi (tổng 400 🪙 đầu game)
let P = load(), root = null, active = false, pushT = 0, dirty = false, hdirty = false;
const S = { wv: 'explore', group: 1, cc: 'jp', cont: '', lv: 'world', shopSub: 'Mũ và tóc', habOpen: false, he: '', hn: '', hc: '10' };
// CC / CC_CONT / CC_REG lấy từ pass-world.js: chỉ các nước đã có thẻ (có mã) mới vào đây
const CC = {}, CC_CONT = {}, CC_REG = {};
for (const ct of WORLD) for (const rg of ct.regions) for (const e of rg.c) { const [vi, en, code] = e.split('|'); if (code) { CC[code] = [vi, en]; CC_CONT[code] = ct.k; CC_REG[code] = rg.k; } }
const kk = (cc, x) => (cc === 'jp' ? x : cc + ':' + x); // khóa câu chuyện: Nhật giữ khóa cũ, nước khác thêm tiền tố
const mine = () => K.items.filter(i => i.cc === S.cc);
const t = (vi, en) => (uiLang === 'vi' ? vi : en);
const SUBEN = { 'Quốc kỳ': 'National flag', 'Địa danh': 'Landmarks', 'Mùa và thiên nhiên': 'Seasons and nature', 'Vùng miền': 'Regions', 'Hiện tượng đặc biệt': 'Natural phenomena', 'Trang phục': 'Clothing', 'Phụ kiện': 'Accessories', 'Nhà ở và đồ dùng': 'Home and household', 'Thói quen và phép tắc': 'Habits and etiquette', 'Món ăn': 'Dishes', 'Đồ uống và trà đạo': 'Drinks and tea ceremony', 'Món theo mùa và dịp lễ': 'Seasonal and festive food', 'Quy tắc bàn ăn': 'Table manners', 'Lễ hội và ngày lễ': 'Festivals and holidays', 'Nhạc cụ': 'Instruments', 'Nghệ thuật biểu diễn': 'Performing arts', 'Nghệ thuật truyền thống khác': 'Other traditional arts', 'Văn hóa hiện đại': 'Modern culture', 'Động vật': 'Animals', 'Linh vật': 'Mascots and spirits', 'Tín ngưỡng': 'Beliefs', 'Nhân vật và lịch sử': 'History and figures', 'Người nổi tiếng': 'Famous people' };
const subName = s => t(s, SUBEN[s] || s);
const EARN = { 'Thời gian học': 'Study time', 'Ôn thẻ': 'Card reviews', 'Trả lời đúng': 'Correct answers', 'Đọc, viết, nghe, nói': 'Reading, writing, listening, speaking', 'Nhiệm vụ ngày': 'Daily quests', 'Đạt mục tiêu ngày': 'Daily goal reached', 'Thói quen': 'Habits', 'Thưởng chuỗi ngày': 'Streak bonus', 'Bài đọc Thế giới': 'World articles', 'Nhiệm vụ thêm': 'Bonus quests' };

// ---------- lưu / đồng bộ ----------
function load() {
  // hwv 2: lần đổi xu thử nghiệm 3000 → 300, đặt lại mức xu cao nhất một lần (xu thử cũ bị thu hồi)
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) { const mig = !(o.hwv >= HWV); return { td: o.td, tt: o.tt || {}, own: o.own || [], since: o.since || '', hw: mig ? 0 : o.hw || 0, hwv: HWV, seen: o.seen || [], last: mig ? 0 : o.last || 0, eq: o.eq || {}, eqT: o.eqT || 0, paid: o.paid || {}, extra: o.extra || 0, chestD: o.chestD || '', qz: o.qz || { d: '', n: 0 }, wk: o.wk || null, stamps: o.stamps || [], forgive: o.forgive || 0, fv: o.fv || 0, deco: o.deco || {}, decoT: o.decoT || 0, rk: o.rk || {}, rs: o.rs || {}, tea: o.tea }; } } catch { /* bỏ qua */ }
  return { tt: {}, own: [], since: '', hw: 0, hwv: HWV, seen: [], last: 0, eq: {}, eqT: 0, paid: {}, extra: 0, chestD: '', qz: { d: '', n: 0 }, wk: null, stamps: [], forgive: 0, fv: 1, deco: {}, decoT: 0, rk: {} };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* bỏ qua */ } dirty = true; clearTimeout(pushT); pushT = setTimeout(pushP, 2000); }
function pushP() { dirty = false; store.put('prefs', 'passport', { ...P }); }
// máy này đang giữ nhiều hơn bản đã đồng bộ (lần trước đóng app khi chưa kịp đẩy): đẩy lên lại
function catchUp(rIn) {
  if (!P.since) return;
  const r = rIn || store.get('prefs', 'passport');
  if (!r || ['own', 'seen', 'tt', 'paid', 'stamps', 'rk', 'rs', 'qz', 'wk', 'tea'].some(k => hasMore(P[k], r[k])) || (P.hw || 0) > (r.hw || 0) || (P.extra || 0) > (r.extra || 0) || (P.decoT || 0) > (r.decoT || 0) || (P.eqT || 0) > (r.eqT || 0)) { if (!dirty) save(); }
}
// a có phần nào mà b chưa có không (số lớn hơn, phần tử mảng chưa có, khóa chưa có)? Dùng để biết máy này có gì cần đẩy lên không
function hasMore(a, b) {
  if (a == null || a === '') return false;
  if (b == null) return typeof a === 'object' ? Object.keys(a).length > 0 : a !== 0 && a !== false;
  if (typeof a === 'number') return typeof b !== 'number' || a > b;
  if (Array.isArray(a)) return !Array.isArray(b) || a.some(x => !b.some(y => JSON.stringify(y) === JSON.stringify(x)));
  if (typeof a === 'object') return typeof b !== 'object' || Object.keys(a).some(k => hasMore(a[k], b[k]));
  return false;
}
function pull(rIn) { // gộp với bản từ máy khác: thẻ đã mua lấy hợp, xu cao nhất lấy số lớn hơn
  if (hpull() && active && K) draw();
  const r = rIn || store.get('prefs', 'passport'); if (!r) return;
  const own = new Set([...P.own, ...(r.own || [])]), seen = new Set([...P.seen, ...(r.seen || [])]);
  const since = [P.since, r.since].filter(Boolean).sort()[0] || '';
  let hw = P.hw, hwv = P.hwv || 0; // bản xu mới hơn (hwv lớn hơn) thắng; cùng bản thì lấy xu cao hơn
  if ((r.hwv || 0) > hwv) { hw = r.hw || 0; hwv = r.hwv; } else if ((r.hwv || 0) === hwv) hw = Math.max(hw, r.hw || 0);
  const paid = { ...(r.paid || {}), ...(P.paid || {}) };
  const extra = Math.max(P.extra || 0, r.extra || 0), chestD = [P.chestD || '', r.chestD || ''].sort().pop(), stamps = [...new Set([...(P.stamps || []), ...(r.stamps || [])])];
  const qz = (r.qz?.d || '') > (P.qz?.d || '') || ((r.qz?.d || '') === (P.qz?.d || '') && (r.qz?.n || 0) > (P.qz?.n || 0)) ? r.qz : (P.qz || { d: '', n: 0 });
  let wk = P.wk; if (r.wk && (!wk || r.wk.k > wk.k)) wk = r.wk; else if (r.wk && wk && r.wk.k === wk.k) wk = { ...wk, n: Math.max(wk.n || 0, r.wk.n || 0), claimed: !!(wk.claimed || r.wk.claimed) };
  const decoNew = (r.decoT || 0) > (P.decoT || 0), deco = decoNew ? (r.deco || {}) : (P.deco || {}), decoT = Math.max(P.decoT || 0, r.decoT || 0);
  const forgive = Math.max(P.forgive || 0, r.forgive || 0), fv = Math.max(P.fv || 0, r.fv || 0);
  const rk = { ...(P.rk || {}) }; for (const [c, v] of Object.entries(r.rk || {})) rk[c] = Math.max(rk[c] || 0, v); // dấu hạng: mỗi nước lấy hạng cao hơn
  const rs = maxKeys(P.rs || {}, r.rs || {}); // mức cao nhất của các số đo dùng cho điều kiện vật phẩm Hiếm
  const more = JSON.stringify(rs) !== JSON.stringify(P.rs || {}) || decoNew || forgive !== (P.forgive || 0) || fv !== (P.fv || 0) || extra !== (P.extra || 0) || chestD !== (P.chestD || '') || stamps.length !== (P.stamps || []).length || JSON.stringify(qz) !== JSON.stringify(P.qz) || JSON.stringify(wk) !== JSON.stringify(P.wk) || JSON.stringify(rk) !== JSON.stringify(P.rk || {});
  const tt = { ...(r.tt || {}), ...(P.tt || {}) }; // danh hiệu đã đạt: lấy hợp
  const ch = more || Object.keys(tt).length !== Object.keys(P.tt || {}).length || own.size !== P.own.length || seen.size !== P.seen.length || since !== P.since || hw !== P.hw || hwv !== (P.hwv || 0) || Object.keys(paid).length !== Object.keys(P.paid || {}).length || (r.eqT || 0) > (P.eqT || 0);
  const eqNew = (r.eqT || 0) > (P.eqT || 0);
  const teaM = mergeTea(P.tea, r.tea), teaNew = JSON.stringify(teaM) !== JSON.stringify(P.tea);
  // phần xu đã cộng bù: bản ngày / tuần mới hơn thắng, cùng ngày thì lấy số lớn
  const a = P.td, b = r.td, td = !a ? b : !b ? a : { d: a.d > b.d ? a.d : b.d, v: a.d === b.d ? Math.max(a.v, b.v) : a.d > b.d ? a.v : b.v, w: a.w > b.w ? a.w : b.w, wv: a.w === b.w ? Math.max(a.wv, b.wv) : a.w > b.w ? a.wv : b.wv, s: typeof a.s === 'object' && typeof b.s === 'object' ? maxKeys(a.s, b.s) : typeof a.s === 'object' ? a.s : b.s };
  P = { td, tt, tea: teaM, own: [...own], seen: [...seen], since, hw, hwv, paid, forgive, fv, deco, decoT, rk, rs, extra, chestD, qz, wk, stamps, last: Math.max(P.last, r.last || 0), eq: eqNew ? (r.eq || {}) : (P.eq || {}), eqT: Math.max(P.eqT || 0, r.eqT || 0) };
  if (K && missing()) ensure(S.cc).then(() => { bus.emit('lame'); if (active) draw(); }); // thẻ mới mua ở máy khác thuộc nước chưa nạp
  if (decoNew) bus.emit('skin');
  if (eqNew) bus.emit('lame');
  if (ch || teaNew) { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* bỏ qua */ } if (active && K) draw(); }
}

// ---------- xu ----------
export const priceOf = it => it.price ?? (it.scene ? 40 : it.use === 'wear' ? 60 : it.use === 'pet' ? 50 : it.use === 'hold' ? 40 : 35) + (it.gr === 5 ? 5 : 0);
function dayParts(date, d) {
  const m = Math.floor((d.sec || 0) / 60), act = (d.r || 0) + (d.w || 0) + (d.d || 0) + (d.k || 0) + (d.x || 0);
  const ds = A.dailyFor(date), done = ds.filter(q => A.isDone(q, d)).length, goal = (prefs.goalMin || 15) * 60;
  return [
    ['Thời gian học', m * 2], ['Ôn thẻ', Math.floor((d.c || 0) / 2)], ['Trả lời đúng', d.qc || 0], // không có trần mỗi ngày
    ['Đọc, viết, nghe, nói', act * 2], ['Bài đọc Thế giới', (d.n || 0) * 13], ['Nhiệm vụ ngày', done * 8 + (ds.length && done === ds.length ? 20 : 0)], ['Đạt mục tiêu ngày', date >= freeze.START ? freeze.coins(freeze.level({ ...d, date }, goal)) : (d.sec || 0) >= goal ? 15 : 0],
  ];
}
function earned() {
  if (!P.since) return 0;
  const m = tracker.byDate(), today = vnDate();
  let sum = WELCOME + START_BONUS + (P.extra || 0) + titleCoins() + rankCoins() + scmCoins() + tlCoins() + skyCoins() + aqCoins() + hmCoins() + bonus.total() + rewards.weekCoins(m, (prefs.goalMin || 15) * 60, today) + rewards.monthCoins(m, (prefs.goalMin || 15) * 60, today); // bonus: sổ xu nhiệm vụ thêm; extra: xu từ rương, đố vui, thử thách tuần, tem; rankCoins: thưởng dấu hạng (tính từ hạng đã đạt)
  for (const d of Object.keys(HB.days)) if (d <= today) sum += habitCoins(d);
  for (const [d, x] of m) if (d >= P.since && d <= today) { const b = dayParts(d, x).reduce((n, [, v]) => n + v, 0); sum += b + streakBonus(m, d, b); }
  for (let s = A.weekStart(P.since); s <= today; s = addDays(s, 7)) { const e = addDays(s, 6); sum += A.weeklyFor(s).filter(q => A.isDone(q, A.aggregate(m, s, e < today ? e : today))).length * 30; }
  for (let s = A.monthStart(P.since); s <= today; s = addDays(A.monthEnd(s), 1)) { const e = A.monthEnd(s); sum += A.monthlyFor(s).filter(q => A.isDone(q, A.aggregate(m, s, e < today ? e : today))).length * 100; }
  return sum;
}
const titleCoins = () => Object.keys(P.tt || {}).reduce((a, id) => a + (TITLES[id]?.pay || 0), 0); // theo mức thưởng hiện hành: đổi mức thì danh hiệu đã đạt cũng được tính lại
// danh hiệu không còn bán: bản đã mua trước đây không tính vào xu đã tiêu (xu được trả lại), muốn có phải đạt điều kiện
const rawSpent = () => P.own.filter(id => !isTitle(id)).reduce((n, id) => n + (P.paid?.[id] ?? (K?.byId[id] ? priceOf(K.byId[id]) : 0)), 0); // giá đã trả lúc mua (có thể được giảm)
const teaSpent = () => Object.values(P.tea?.own || {}).reduce((a, v) => a + (+v || 0), 0); // đồ trang trí quán TEALAB
const spent = () => Math.max(0, rawSpent() - (P.forgive || 0)) + teaSpent() + aqSpent() + hmSpent(); // forgive: xóa khoản nợ do đợt thu hồi xu thử nghiệm; aqSpent: cá, thức ăn, trang trí ở AQUA
export const stampOf = cc => (P.rk || {})[cc] || 0; // hạng dấu đã đạt của một nước (0..4)

// ---------- đồ trang trí quán TEALAB: mua bằng xu chung, lưu và đồng bộ cùng Passport ----------
const teaOf = () => (P.tea ||= { own: {}, on: {}, found: {}, t: 0 });
export const tea = {
  balance: () => balance(),
  get own() { return teaOf().own; }, get on() { return teaOf().on; }, get found() { return teaOf().found; },
  buy(id, price) { const d = teaOf(); if (d.own[id] != null || balance() < price) return false; d.own[id] = price; save(); return true; },
  place(on) { const d = teaOf(); d.on = on; d.t = Date.now(); save(); },
  get hidden() { return !!teaOf().hidden; },
  hide(v) { const d = teaOf(); d.hidden = !!v; d.t = Date.now(); save(); },
  find(id, coins) { const d = teaOf(); if (d.found[id]) return false; d.found[id] = 1; P.extra = (P.extra || 0) + coins; save(); return true; },
};
function mergeTea(a, b) { // đã mua và bí mật: lấy hợp; cách bày: bản sửa sau thắng
  if (!a) return b; if (!b) return a;
  const newer = (b.t || 0) > (a.t || 0) ? b : a;
  return { own: { ...b.own, ...a.own }, found: { ...b.found, ...a.found }, on: { ...(newer.on || {}) }, hidden: !!newer.hidden, t: newer.t || 0 };
}
// thưởng chuỗi ngày (mỗi ngày liên tiếp +10%, tối đa +50%) đã bỏ từ ngày STREAK_OFF vì làm lạm phát xu; ngày trước đó vẫn tính như cũ để không ai bị mất xu đã nhận
const STREAK_OFF = '2026-12-14';
const studied = d => !!d && (d.sec || 0) >= 60;
const restCache = new WeakMap(); // ngày đã dùng vé nghỉ (freeze.js), tính một lần cho mỗi bảng số liệu
const restDays = m => { let s = restCache.get(m); if (!s) restCache.set(m, s = freeze.calc(m, (prefs.goalMin || 15) * 60, vnDate()).frozen); return s; };
const kept = (m, d) => studied(m.get(d)) || freeze.reached(m.get(d), (prefs.goalMin || 15) * 60); // ngày chỉ làm bài tập cũng được tính
function streakDays(m, date) { let n = 0; for (let d = addDays(date, -1); n < 5; d = addDays(d, -1)) { if (kept(m, d)) n++; else if (!restDays(m).has(d)) break; } return n; }
const streakPct = (m, date) => 10 * streakDays(m, date);
const streakBonus = (m, date, base) => (date < STREAK_OFF && kept(m, date) ? Math.floor(base * streakPct(m, date) / 100) : 0);
// giảm giá: thẻ cuối còn lại của một mục nhỏ được giảm một nửa
function curPrice(it) {
  const base = priceOf(it), sub = K ? K.items.filter(i => i.cc === it.cc && i.sub === it.sub) : [];
  if (it.shop) return it.price; // đồ cửa hàng: không giảm nửa giá
  return sub.length > 1 && sub.filter(i => !own(i.id)).length === 1 && !own(it.id) ? Math.round(base / 2) : base;
}
// Số xu đang giữ (hw) không bao giờ giảm. Nếu nó đang cao hơn số tính lại được (đổi mục tiêu, đổi cách tính, dữ liệu máy khác…)
// thì xu mới kiếm vẫn phải cộng thêm vào, không chờ số tính lại đuổi kịp. P.td ghi phần đã cộng để không cộng hai lần.
// Phần theo ngày hôm nay (v), thử thách tuần (wv), và các nguồn cộng dồn không gắn với hôm nay (s): rương, đố vui, tem,
// dấu hạng, SCM, TEALAB, nhiệm vụ tuần / tháng, dấu tháng.
function sideCoins(m, today) {
  const k = { extra: P.extra || 0, rank: rankCoins(), scm: scmCoins(), tea: tlCoins(), sky: skyCoins(), aq: aqCoins(), home: hmCoins(), seal: rewards.monthCoins(m, (prefs.goalMin || 15) * 60, today), wq: 0, mq: 0 };
  for (let s = A.weekStart(P.since); s <= today; s = addDays(s, 7)) { const e = addDays(s, 6); k.wq += A.weeklyFor(s).filter(q => A.isDone(q, A.aggregate(m, s, e < today ? e : today))).length * 30; }
  for (let s = A.monthStart(P.since); s <= today; s = addDays(A.monthEnd(s), 1)) { const e = A.monthEnd(s); k.mq += A.monthlyFor(s).filter(q => A.isDone(q, A.aggregate(m, s, e < today ? e : today))).length * 100; }
  return k;
}
// gộp hai bảng nguồn xu: mỗi nguồn lấy số lớn hơn
const maxKeys = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = Math.max(o[k] || 0, v); return o; };
let lazyT = 0;
function saveSoon() { // ghi máy ngay, đẩy đồng bộ thưa (đang học số xu đổi liên tục, đẩy mỗi lần sẽ tốn lượt ghi của gói miễn phí)
  try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* bỏ qua */ }
  dirty = true;
  if (!lazyT) lazyT = setTimeout(() => { lazyT = 0; if (dirty) pushP(); }, 15000);
}
function settle() {
  const e = earned();
  if (!P.since) return e;
  const m = tracker.byDate(), today = vnDate(), ws = rewards.weekStart(today);
  const day = todayParts().reduce((n, [, v]) => n + v, 0);
  const week = today >= rewards.WEEK_FROM ? rewards.week(m, ws, (prefs.goalMin || 15) * 60).reduce((n, q) => n + (q.ok ? q.coins : 0), 0) : 0;
  const side = sideCoins(m, today), old = P.td || { d: '', v: 0, w: '', wv: 0 };
  const dv = old.d === today ? old.v : 0, wv = old.w === ws ? old.wv : 0, sv = typeof old.s === 'object' && old.s ? old.s : side;
  const gain = Object.entries(side).reduce((n, [k, v]) => n + Math.max(0, v - (sv[k] || 0)), 0);
  const stuck = P.hw > e || spent() > e; // số tính lại đang thấp hơn mức đang giữ (hoặc thấp hơn số đã tiêu)
  let hw = Math.max(P.hw, e);
  const skyGain = typeof old.s === 'object' && old.s ? Math.max(0, side.sky - (sv.sky || 0)) : 0;
  if (stuck) hw = Math.max(hw, spent()) + Math.max(0, day - dv) + Math.max(0, week - wv) + gain;
  hw = Math.max(hw, P.hw + skyGain); // bán vật thể lạ: xu phải cộng thêm ngay cả khi đang giữ mức cao hơn số tính lại
  const td = { d: today, v: Math.max(day, dv), w: ws, wv: Math.max(week, wv), s: maxKeys(sv, side) };
  if (hw !== P.hw || JSON.stringify(td) !== JSON.stringify(P.td)) { P.hw = hw; P.td = td; saveSoon(); }
  return hw;
}
function balance() {
  const e = settle();
  // một lần: nếu sau đợt thu hồi 3000 🪙 thử mà số xu đã tiêu vượt số xu kiếm được thì xóa phần nợ đó (giữ nguyên các thẻ đã mua), để xu mới nhận hiện ra ngay
  if (!P.fv && K && !missing()) { P.fv = 1; P.forgive = Math.max(0, rawSpent() - (e - (P.extra || 0))); save(); }
  return Math.max(0, e - spent());
} // xu kiếm được không bao giờ giảm lại (đổi mục tiêu ngày không làm mất xu)
// tổng xu kiếm được trong một ngày (để in lên vé cuối ngày)
export function dayCoins(date) {
  const m = tracker.byDate(), d = m.get(date) || A.blankDay(date), base = dayParts(date, d).reduce((n, [, v]) => n + v, 0);
  return base + streakBonus(m, date, base) + habitCoins(date) + bonus.coinsOn(date);
}
function todayParts() {
  const m = tracker.byDate(), d = m.get(vnDate()) || A.blankDay(vnDate()), parts = dayParts(vnDate(), d), base = parts.reduce((n, [, v]) => n + v, 0);
  const streak = streakBonus(m, vnDate(), base);
  return [...parts, ...(streak ? [['Thưởng chuỗi ngày', streak]] : []), ['Thói quen', habitCoins(vnDate())], ['Nhiệm vụ thêm', bonus.coinsOn(vnDate())]];
}

// ---------- thói quen hằng ngày (daily habit): tự thêm, tự đặt xu thưởng, tick mỗi ngày ----------
const HKEY = 'habits:v1';
function hload() {
  try { const o = JSON.parse(localStorage.getItem(HKEY) || 'null'); if (o) return { list: o.list || [], days: o.days || {}, t: o.t || 0 }; } catch { /* bỏ qua */ }
  return { list: [], days: {}, t: 0 };
}
let HB = hload(), habPushT = 0;
const habList = () => HB.list.filter(x => !x.del);
const habDone = (date, id) => (HB.days[date] || []).includes(id);
function habitCoins(date) { return (HB.days[date] || []).reduce((n, id) => n + (+(HB.list.find(x => x.id === id)?.coins) || 0), 0); } // thói quen đã xóa vẫn giữ xu đã nhận
function hsave() {
  HB.t = Date.now(); try { localStorage.setItem(HKEY, JSON.stringify(HB)); } catch { /* bỏ qua */ }
  hdirty = true; clearTimeout(habPushT); habPushT = setTimeout(hpush, 2000);
}
function hpush() { hdirty = false; store.put('prefs', 'habits', { list: HB.list, t: HB.t, ...Object.fromEntries(Object.entries(HB.days).map(([d, a]) => ['d_' + d, a])) }); }
function hpull() { // gộp với máy khác: danh sách thói quen theo từng mục mới nhất, lịch tick lấy bản mới hơn
  const r = store.get('prefs', 'habits'); if (!r || !(r.t > HB.t)) return false;
  const byId = new Map(HB.list.map(x => [x.id, x]));
  for (const x of r.list || []) { const y = byId.get(x.id); if (!y || (x.t || 0) > (y.t || 0)) byId.set(x.id, x); }
  const days = {}; for (const k of Object.keys(r)) if (k.startsWith('d_') && Array.isArray(r[k]) && r[k].length) days[k.slice(2)] = r[k];
  HB = { list: [...byId.values()], days, t: r.t }; try { localStorage.setItem(HKEY, JSON.stringify(HB)); } catch { /* bỏ qua */ }
  return true;
}
function habRedraw() { if (active && K) draw(); bus.emit('habits'); } // vẽ lại Passport (nếu đang mở) và mục Nhiệm vụ
function habToggle(id) {
  const d = vnDate(), a = new Set(HB.days[d] || []); if (a.has(id)) a.delete(id); else { a.add(id); sfx.play('reward'); }
  if (a.size) HB.days[d] = [...a]; else delete HB.days[d]; hsave(); habRedraw();
}
function habSave() {
  const name = (S.hn || '').trim(), coins = Math.max(0, Math.min(9999, Math.round(+S.hc || 0)));
  if (!name) { toast(t('Hãy nhập tên thói quen.', 'Enter a habit name.')); return; }
  if (S.he) { const x = HB.list.find(y => y.id === S.he); if (x) Object.assign(x, { name, coins, t: Date.now() }); }
  else HB.list.push({ id: 'h' + Date.now().toString(36), name, coins, t: Date.now() });
  S.he = ''; S.hn = ''; S.hc = '10'; hsave(); habRedraw();
}
async function habDel(id) { const x = HB.list.find(y => y.id === id); if (!x || !await ask(t(`Xóa thói quen "${x.name}"? Xu đã nhận vẫn được giữ.`, `Delete the habit "${x.name}"? Coins already earned are kept.`))) return; x.del = true; x.t = Date.now(); hsave(); habRedraw(); }

// ---------- cơ chế vui: rương ngày, đố vui văn hóa, thử thách tuần, tem bộ đồ ----------
const QZ_MAX = 3; // đố vui tối đa 3 lượt/ngày
const goalDone = () => { const d = tracker.byDate().get(vnDate()); return !!d && (d.sec || 0) >= (prefs.goalMin || 15) * 60; };
const chestReady = () => goalDone() && P.chestD !== vnDate();
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
function giveFree(list) { const c = list[Math.floor(Math.random() * list.length)]; if (!c) return null; P.own.push(c.id); (P.paid ||= {})[c.id] = 0; return c; }
// rương mỗi ngày sau khi đạt mục tiêu: mở bằng máy capsule. Thẻ rất hiếm (5%), còn lại là xu.
const CARD_RATE = 0.05;
async function openChest() {
  if (!chestReady()) return;
  bus.emit('lamefx', 'chest'); P.chestD = vnDate();
  const free = K.items.filter(i => !own(i.id) && !i.shop && isOpen(i.cc)), c = Math.random() < CARD_RATE && free.length ? giveFree(free) : null;
  let prize;
  if (c) {
    const art = sprite(c, true); art.style.width = art.width + 'px'; art.style.height = art.height + 'px';
    prize = { tier: 'hard', tag: t('Hiếm', 'Rare'), color: '#e0a8ff', art, name: name(c), value: t('Thẻ mới', 'New card') };
  } else {
    const r = Math.random(), n = r < 0.63 ? 10 + Math.floor(Math.random() * 21) : r < 0.9 ? 30 + Math.floor(Math.random() * 21) : 50 + Math.floor(Math.random() * 21);
    P.extra = (P.extra || 0) + n;
    prize = { tier: n >= 50 ? 'hard' : n >= 30 ? 'mid' : 'easy', tag: t('Rương ngày', 'Daily chest'), icon: '🪙', name: t('Rương tặng xu', 'Coins from the chest'), value: `+${n} 🪙` };
  }
  const got = ap.chest(); if (got) prize.value += ` · +${got} AP`;
  save(); // chốt phần thưởng trước khi diễn: đóng giữa chừng cũng không bốc lại được
  await gacha.play(prize, 0);
  draw();
}
function checkStamps() { // mặc đủ ≥3 món của cùng một nước thì được tem + 30 🪙 (một lần mỗi nước)
  if (!K) return; const cnt = {};
  for (const id of Object.values(P.eq || {})) { const c = K.byId[id]?.cc; if (c) cnt[c] = (cnt[c] || 0) + 1; }
  for (const [c, n] of Object.entries(cnt)) if (n >= 3 && CC[c] && !(P.stamps || []).includes(c)) { (P.stamps ||= []).push(c); P.extra = (P.extra || 0) + 30; toast(t(`🛂 Tem mới: ${CC[c][0]}! +30 🪙`, `🛂 New stamp: ${CC[c][1]}! +30 🪙`), 4000); }
}
function buildQuiz() {
  const pool = K.items.filter(i => own(i.id) && i.note && !i.shop && !i.flag); if (pool.length < 3) return null;
  return shuffle(pool).slice(0, 3).map(it => {
    const word = it.vi.split(' (')[0], q = word.length > 2 ? it.note.split(word).join('…') : it.note;
    const others = shuffle(K.items.filter(i => i.id !== it.id && i.vi !== it.vi && !i.shop && !i.flag)).slice(0, 3);
    return { q, ans: it.id, opts: shuffle([it, ...others]).map(i => i.id) };
  });
}
const quizToday = () => (P.qz?.d === vnDate() ? P.qz.n : 0);
function startQuiz() {
  if (quizToday() >= QZ_MAX) { toast(t('Hôm nay đã hết lượt đố vui, mai chơi tiếp nhé.', 'No quiz rounds left today.')); return; }
  const qs = buildQuiz(); if (!qs) { toast(t('Cần mua ít nhất 3 thẻ để chơi đố vui.', 'Buy at least 3 cards to play the quiz.')); return; }
  S.quiz = { qs, i: 0, right: 0, pick: null }; draw();
}
function quizAnswer(k) { const z = S.quiz; if (!z || z.pick !== null) return; z.pick = k; const good = z.qs[z.i].opts[k] === z.qs[z.i].ans; if (good) z.right++; bus.emit('lamefx', good ? 'ok' : 'bad'); combo.hit(good); sfx.answer(good); draw(); }
function quizNext() {
  const z = S.quiz; if (!z || z.pick === null) return; z.pick = null; z.i++;
  if (z.i >= z.qs.length) { z.done = true; z.coins = z.right * 5 + (z.right === z.qs.length ? 10 : 0); P.qz = { d: vnDate(), n: quizToday() + 1 }; if (z.coins) { P.extra = (P.extra || 0) + z.coins; sfx.play('reward'); } save(); }
  draw();
}
function quizHtml() {
  const z = S.quiz;
  if (z.done) return `<div class="pp-quiz"><b>${t('Kết quả', 'Result')}: ${z.right}/${z.qs.length}</b><div>${z.coins ? `+${z.coins} 🪙` : t('Lần sau sẽ tốt hơn!', 'Better luck next time!')}</div><button class="btn primary" data-fun="qclose">${t('Xong', 'Done')}</button></div>`;
  const q = z.qs[z.i];
  return `<div class="pp-quiz"><small class="dim">❓ ${t('Đố vui văn hóa', 'Culture quiz')} · ${z.i + 1}/${z.qs.length}</small><p class="gt">${esc(q.q)}</p><div class="pp-qopts">${q.opts.map((id, k) => { const st = z.pick === null ? '' : id === q.ans ? ' ok' : k === z.pick ? ' bad' : ''; return `<button class="pp-qo${st}" data-fun="qa" data-k="${k}" ${z.pick !== null ? 'disabled' : ''}>${esc(name(K.byId[id]))}</button>`; }).join('')}</div>
    <div class="row">${z.pick !== null ? `<button class="btn primary" data-fun="qnext">${z.i + 1 >= z.qs.length ? t('Xem kết quả', 'See result') : t('Tiếp →', 'Next →')}</button>` : ''}<button class="btn" data-fun="qclose">${t('Thoát', 'Quit')}</button></div></div>`;
}
function funHtml() {
  const left = QZ_MAX - quizToday();
  const chest = chestReady() ? `<button class="btn primary" data-fun="chest">${t('Mở rương', 'Open')}</button>` : `<small class="dim">${P.chestD === vnDate() ? t('Đã mở hôm nay ✓', 'Opened today ✓') : t('Đạt mục tiêu ngày để mở', 'Reach today’s goal to open')}</small>`;
  return `<div class="pp-today"><b class="pp-tdh">${t('Hôm nay', 'Today')}</b>
    <div class="pp-td" title="${t('Xu ngẫu nhiên, đôi khi tặng thẻ', 'Random coins, sometimes a card')}"><b>🎁 ${t('Rương', 'Chest')}</b>${chest}</div>
    <div class="pp-td" title="${t('3 câu về thẻ bạn đã mua, +5 🪙 mỗi câu đúng (+10 nếu đúng cả 3)', '3 questions on cards you own, +5 per correct (+10 for 3/3)')}"><b>❓ ${t('Đố vui', 'Quiz')}</b>${left > 0 ? `<button class="btn" data-fun="quiz">${t('Chơi', 'Play')} (${left})</button>` : `<small class="dim">${t('Hết lượt hôm nay', 'Done for today')}</small>`}</div></div>`;
}
// tem hộ chiếu (mặc đủ 3 món cùng một nước): nằm ở thẻ Hộ chiếu
function outfitStampsHtml() {
  const st = (P.stamps || []).filter(c => CC[c]);
  return `<div class="pp-fc pp-temfc"><b>🛂 ${t('Tem hộ chiếu', 'Passport stamps')}</b><span class="dim">${t('Cho Lame mặc đủ 3 món của cùng một nước để được tem (+30 🪙)', 'Dress Lame in 3 items from one country to earn its stamp (+30 🪙)')}</span>${st.length ? `<span class="pp-stamps">${st.map(c => `<canvas class="ppFlag" data-cc="${c}" width="64" height="48" title="${esc(CC[c][uiLang === 'vi' ? 0 : 1])}"></canvas>`).join('')}</span>` : `<small class="dim">${t('Chưa có tem', 'No stamps yet')}</small>`}</div>`;
}
const TABS_PP = [['explore', '🌍', 'Khám phá', 'Explore'], ['pass', '🛂', 'Hộ chiếu', 'Passport'], ['coll', '💎', 'Bộ sưu tập', 'Collection'], ['shop', '🛍', 'Cửa hàng', 'Shop']];
const skyNew = () => { try { return JSON.parse(localStorage.getItem('sky:new') || '[]').length > 0; } catch { return false; } };
function tabsHtml() {
  const cur = S.lv === 'shop' ? 'shop' : S.wv;
  return `<div class="pp-wtabs">${TABS_PP.map(([k, ic, vi, en]) => `<button class="pp-wt${cur === k ? ' on' : ''}" data-wv="${k}">${ic} ${t(vi, en)}${k === 'coll' && skyNew() ? '<i class="pp-red"></i>' : ''}</button>`).join('')}</div>`;
}

// ---------- vẽ ----------
const gray = g => g.map(row => row.map(c => { if (!c) return null; const n = parseInt(c.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, y = Math.round(0.3 * r + 0.59 * gg + 0.11 * b), v = Math.max(28, Math.round(y * 0.62)); return '#' + [v, v, v].map(x => x.toString(16).padStart(2, '0')).join(''); }));
const cache = new Map();
function flagSprite(cc, colored) { // thẻ quốc kỳ: dùng đúng hình cờ ở ô chọn nước, đặt giữa khung vuông như các thẻ khác
  const f = document.createElement('canvas'); f.width = 64; f.height = 48; drawFlag(f, cc);
  const cv = document.createElement('canvas'); cv.width = cv.height = 80; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  if (cc === 'ch') { c.fillStyle = '#2b1d3a'; c.fillRect(8, 8, 64, 64); c.drawImage(f, 8, 0, 48, 48, 10, 10, 60, 60); } // cờ Thụy Sĩ hình vuông
  else { c.fillStyle = '#2b1d3a'; c.fillRect(2, 11, 76, 58); c.drawImage(f, 4, 13, 72, 54); }
  if (!colored) { const d = c.getImageData(0, 0, 80, 80), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const v = Math.max(28, Math.round((0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) * 0.62)); p[i] = p[i + 1] = p[i + 2] = v; } c.putImageData(d, 0, 0); }
  return cv;
}
function pomoSprite(i) { // nền Pomodoro: chính cảnh ở chặng 5, vẽ ngầm rồi chép vào
  const cv = document.createElement('canvas'); cv.width = 120; cv.height = 75; cv.classList.add('pp-pomo');
  import('./pomo.js').then(m => m.thumb(i)).then(c => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 120, 75); }).catch(() => {});
  return cv;
}
function sprite(it, colored) { // canvas mới mỗi lần; lưới được nhớ lại
  if (it.sty) return SS ? SS.art(it.id, K.byId, { locked: !colored, anim: false }) : document.createElement('canvas');
  if (it.rare) return RS ? RS.art(it.id, 80, { locked: !colored, anim: false }) : document.createElement('canvas'); // hàng Hiếm không có hình pixel
  if (it.pomo != null) return pomoSprite(it.pomo);
  if (it.flag) return flagSprite(it.cc, colored);
  let g = cache.get(it.id); if (!g) { g = K.render(it); cache.set(it.id, g); }
  const cv = document.createElement('canvas'); K.paint(cv, colored ? g : gray(g), g.length > 20 ? 4 : 5); return cv;
}
const GROUP = {
  1: ['Nơi chốn và thiên nhiên', 'Places and nature', '🏯'], 2: ['Con người và đời sống', 'People and daily life', '👘'], 3: ['Ẩm thực', 'Food and drink', '🍣'],
  4: ['Văn hóa và nghệ thuật', 'Culture and arts', '🎎'], 5: ['Con vật, linh vật, tín ngưỡng, lịch sử', 'Animals, mascots, beliefs, history', '⛩'],
};
const gName = g => t(GROUP[g][0], GROUP[g][1]);
const own = id => (isTitle(id) ? !!P.tt?.[id] : P.own.includes(id)), name = it => t(it.vi, it.en);
const subsOf = g => [...new Set(mine().filter(i => i.gr === g).map(i => i.sub))];
const stat = list => ({ n: list.filter(i => own(i.id)).length, t: list.length });
const lastVideo = () => store.list('items').filter(i => i.type !== 'note' && (+i.position || 0) > 0).sort((a, b) => (b.u || 0) - (a.u || 0))[0] || null;

// biểu tượng châu: hình bóng lãnh thổ riêng của từng châu, vẽ kiểu pixel (lưới 32×24, phóng gấp đôi), mỗi châu một màu
const SHAPES = {
  as: { c: '#ffb703', p: [[[3, 9], [6, 5], [11, 3], [17, 2], [24, 3], [29, 6], [30, 10], [27, 13], [26, 17], [23, 21], [20, 17], [17, 20], [15, 15], [11, 14], [8, 12], [4, 12]]] },
  af: { c: '#fb8500', p: [[[9, 3], [15, 2], [21, 4], [24, 8], [22, 12], [21, 17], [18, 22], [14, 21], [12, 16], [8, 13], [5, 9], [6, 5]]] },
  eu: { c: '#4a9be8', p: [[[3, 13], [5, 8], [9, 5], [10, 2], [14, 4], [19, 3], [24, 5], [28, 4], [29, 9], [24, 11], [20, 10], [18, 14], [21, 18], [17, 19], [14, 15], [10, 19], [7, 17], [7, 13]]] },
  am: { c: '#4fbf6a', p: [[[4, 3], [10, 1], [16, 2], [18, 5], [15, 8], [14, 10], [16, 12], [20, 13], [21, 16], [18, 20], [15, 23], [13, 19], [13, 14], [10, 11], [7, 9], [5, 6]]] },
  oc: { c: '#a06bdc', p: [[[4, 10], [9, 7], [15, 7], [19, 5], [22, 9], [21, 15], [16, 18], [10, 17], [6, 15]], [[25, 16], [27, 15], [26, 20], [24, 21]], [[22, 2], [28, 3], [26, 6]]] },
  an: { c: '#e8f2ff', p: [[[3, 16], [8, 13], [13, 14], [16, 11], [21, 13], [26, 13], [29, 17], [26, 21], [16, 22], [6, 21]]] },
};
function drawCont(cv, k) {
  const sh = SHAPES[k]; const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 48); if (!sh) return;
  const tmp = document.createElement('canvas'); tmp.width = 32; tmp.height = 24; const g = tmp.getContext('2d');
  g.fillStyle = '#000'; for (const poly of sh.p) { g.beginPath(); poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
  const d = g.getImageData(0, 0, 32, 24).data, on = (x, y) => x >= 0 && y >= 0 && x < 32 && y < 24 && d[(y * 32 + x) * 4 + 3] > 110;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) {
    if (on(x, y)) { c.fillStyle = on(x, y - 1) ? sh.c : '#ffffff55'; c.fillStyle = sh.c; c.fillRect(x * 2, y * 2, 2, 2); if (!on(x, y + 1) || !on(x + 1, y)) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x * 2, y * 2 + (on(x, y + 1) ? 0 : 1), 2, on(x, y + 1) ? 2 : 1); } }
    else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { c.fillStyle = '#2b1d3a'; c.fillRect(x * 2, y * 2, 2, 2); }
  }
}
// khối thói quen hằng ngày: hiện ở mục Nhiệm vụ (quests.js gọi hàm này)
export function habitHtml() {
  hpull();
  const hl = habList(), hDone = hl.filter(x => habDone(vnDate(), x.id)).length, hToday = habitCoins(vnDate());
  return `<details class="qgroup pp-hab" data-qg="habit" ${S.habOpen ? 'open' : ''}><summary><span class="qg-t"><b>✅ ${t('Thói quen hằng ngày', 'Daily habits')}</b><span class="qg-n">${hDone}/${hl.length} ${t('đã xong', 'done')}</span><span class="rew">🪙 ${hToday}</span></span><span class="prog"><i style="width:${hl.length ? Math.round(100 * hDone / hl.length) : 0}%"></i></span></summary>
    <div class="pp-hbody">${hl.length ? `<canvas class="hab-sky" role="img" aria-label="${t('Chòm sao', 'Constellation')} ${hDone}/${hl.length}"></canvas>` : ''}<div class="pp-hlist">${hl.map(x => `<div class="pp-hr${habDone(vnDate(), x.id) ? ' done' : ''}"><button class="pp-hc" data-hc="${x.id}" aria-label="${t('Đánh dấu hoàn thành', 'Mark done')}">${habDone(vnDate(), x.id) ? '☑' : '☐'}</button><span class="gt grow">${esc(x.name)}</span><b>+${+x.coins || 0} 🪙</b><button class="pp-hi" data-he="${x.id}" aria-label="${t('Sửa', 'Edit')}">✏️</button><button class="pp-hi" data-hd="${x.id}" aria-label="${t('Xóa', 'Delete')}">✕</button></div>`).join('') || `<div class="dim">${t('Chưa có thói quen nào. Thêm thói quen của bạn bên dưới, mỗi lần tick xong sẽ nhận xu bạn đặt.', 'No habits yet. Add your own below; each time you tick one you earn the coins you set.')}</div>`}
      <div class="pp-hf"><input id="habName" class="gt" maxlength="60" placeholder="${t('Tên thói quen (vd: Uống đủ nước)', 'Habit name (e.g. Drink water)')}" value="${esc(S.hn)}"><input id="habCoins" type="number" min="0" max="9999" inputmode="numeric" value="${esc(S.hc)}" aria-label="${t('Xu thưởng', 'Coin reward')}"><span class="dim">🪙</span>
        <button class="btn primary" data-hab="save">${S.he ? t('Lưu', 'Save') : t('Thêm', 'Add')}</button>${S.he ? `<button class="btn" data-hab="cancel">${t('Hủy', 'Cancel')}</button>` : ''}</div></div></div></details>`;
}
// sau khi trang Nhiệm vụ vẽ xong: cho khung sao biết hôm nay được bao nhiêu việc (kể cả khi đang thu gọn)
export function habitSky() {
  const hl = habList(), d = vnDate();
  habsky.mount(document.querySelector('canvas.hab-sky'), hl.filter(x => habDone(d, x.id)).length, hl.length);
}

function drawFlag(cv, cc) { // cờ pixel nhỏ cho ô chọn nước
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 48);
  if (cc === 'jp') { c.fillStyle = '#e8452c'; c.beginPath(); c.arc(32, 24, 14, 0, 7); c.fill(); return; }
  if (cc === 'my') { // cờ Malaysia: sọc đỏ trắng, ô xanh có trăng lưỡi liềm và sao vàng
    for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff' : '#cc0001'; const y = Math.round(i * 48 / 14); c.fillRect(0, y, 64, Math.round((i + 1) * 48 / 14) - y); } // 14 sọc
    c.fillStyle = '#010066'; c.fillRect(0, 0, 32, 27);
    c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(12, 14, 8, 0, 7); c.fill();
    c.fillStyle = '#010066'; c.beginPath(); c.arc(15, 14, 7, 0, 7); c.fill();
    c.fillStyle = '#ffcc00'; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14 - Math.PI / 2, r = i % 2 ? 3.4 : 6.5; c.lineTo(21 + Math.cos(a) * r, 14 + Math.sin(a) * r); } c.closePath(); c.fill(); // sao 14 cánh
    return;
  }
  if (cc === 'au') { // cờ Úc: nền xanh, góc Union Jack, sao Liên bang và chòm Nam Thập Tự
    c.fillStyle = '#012169'; c.fillRect(0, 0, 64, 48);
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(32, 24); c.moveTo(32, 0); c.lineTo(0, 24); c.stroke();
    c.strokeStyle = '#c8102e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(32, 24); c.moveTo(32, 0); c.lineTo(0, 24); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(13, 0, 6, 24); c.fillRect(0, 9, 32, 6); c.fillStyle = '#c8102e'; c.fillRect(14.5, 0, 3, 24); c.fillRect(0, 10.5, 32, 3);
    const star = (x, y, r) => { c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 - Math.PI / 2, rr = i % 2 ? r * 0.55 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); };
    c.fillStyle = '#fff'; star(16, 36, 6); star(48, 8, 3); star(56, 20, 3); star(48, 34, 3); star(40, 20, 3); star(51, 24, 1.8);
    return;
  }
  if (cc === 'ly') { // cờ Libya: đỏ, đen (rộng gấp đôi), xanh lá; trăng lưỡi liềm và sao trắng ở giữa
    c.fillStyle = '#e70013'; c.fillRect(0, 0, 64, 12); c.fillStyle = '#000'; c.fillRect(0, 12, 64, 24); c.fillStyle = '#239e46'; c.fillRect(0, 36, 64, 12);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(30, 24, 8, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(33, 24, 7, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 2 : 5; c.lineTo(38 + Math.cos(a) * r, 24 + Math.sin(a) * r); } c.closePath(); c.fill();
    return;
  }
  if (cc === 'ch') { // cờ Thụy Sĩ: nền đỏ, chữ thập trắng
    c.fillStyle = '#d52b1e'; c.fillRect(0, 0, 64, 48); c.fillStyle = '#fff'; c.fillRect(27, 10, 10, 28); c.fillRect(18, 19, 28, 10);
    return;
  }
  if (cc === 'in') { // cờ Ấn Độ: cam, trắng, xanh lá và bánh xe Ashoka Chakra
    c.fillStyle = '#ff9933'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#fff'; c.fillRect(0, 16, 64, 16); c.fillStyle = '#138808'; c.fillRect(0, 32, 64, 16);
    c.strokeStyle = '#000080'; c.lineWidth = 2; c.beginPath(); c.arc(32, 24, 6, 0, 7); c.stroke();
    c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.moveTo(32, 24); c.lineTo(32 + Math.cos(a) * 6, 24 + Math.sin(a) * 6); } c.stroke();
    return;
  }
  if (cc === 'nz') { // cờ New Zealand: nền xanh, góc Union Jack, bốn ngôi sao đỏ
    c.fillStyle = '#00247d'; c.fillRect(0, 0, 64, 48);
    c.fillStyle = '#fff'; c.fillRect(0, 0, 30, 22); c.fillStyle = '#012169'; c.fillRect(1, 1, 28, 20);
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(30, 22); c.moveTo(30, 0); c.lineTo(0, 22); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(12, 0, 6, 22); c.fillRect(0, 8, 30, 6);
    c.fillStyle = '#cc142b'; c.fillRect(13, 0, 4, 22); c.fillRect(0, 9, 30, 4);
    for (const [x, y] of [[46, 10], [40, 22], [52, 24], [46, 36]]) { c.fillStyle = '#fff'; c.fillRect(x - 3, y - 3, 6, 6); c.fillStyle = '#cc142b'; c.fillRect(x - 2, y - 2, 4, 4); }
    return;
  }
  if (cc === 'us') { // cờ Mỹ: 13 sọc đỏ trắng, ô xanh với các ngôi sao
    c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 48);
    for (let i = 0; i < 7; i++) { c.fillStyle = '#b22234'; c.fillRect(0, i * 7, 64, 3.6); }
    c.fillStyle = '#3c3b6e'; c.fillRect(0, 0, 28, 25);
    c.fillStyle = '#fff'; for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) c.fillRect(3 + x * 5, 3 + y * 5, 2, 2);
    return;
  }
  if (cc === 'eg') { // cờ Ai Cập: đỏ, trắng, đen và đại bàng vàng ở giữa
    c.fillStyle = '#ce1126'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#fff'; c.fillRect(0, 16, 64, 16); c.fillStyle = '#000'; c.fillRect(0, 32, 64, 16);
    c.fillStyle = '#c09300'; c.fillRect(29, 18, 6, 11); c.fillRect(24, 20, 5, 4); c.fillRect(35, 20, 5, 4); c.fillRect(26, 25, 12, 3); c.fillRect(30, 15, 4, 4); return;
  }
  if (cc === 'br') { // cờ Brasil: nền lục, hình thoi vàng, vòng tròn xanh có dải trắng
    c.fillStyle = '#009c3b'; c.fillRect(0, 0, 64, 48); c.fillStyle = '#ffdf00'; c.beginPath(); c.moveTo(32, 5); c.lineTo(59, 24); c.lineTo(32, 43); c.lineTo(5, 24); c.closePath(); c.fill();
    c.fillStyle = '#002776'; c.beginPath(); c.arc(32, 24, 11, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(32, 50, 28, Math.PI * 1.17, Math.PI * 1.83); c.stroke(); return;
  }
  if (cc === 'ca') { // cờ Canada: đỏ - trắng - đỏ (1:2:1), lá phong đỏ 11 đỉnh
    c.fillStyle = '#d80621'; c.fillRect(0, 0, 16, 48); c.fillRect(48, 0, 16, 48);
    c.beginPath(); for (const [x, y] of [[32, 7], [35, 13], [39, 11], [37, 22], [42, 17], [43, 20], [47, 19], [45, 26], [47, 28], [39, 34], [40, 37], [33, 36], [33, 42], [31, 42], [31, 36], [24, 37], [25, 34], [17, 28], [19, 26], [17, 19], [21, 20], [22, 17], [27, 22], [25, 11], [29, 13]]) c.lineTo(x, y); c.closePath(); c.fill(); return;
  }
  if (cc === 'lr') { // cờ Liberia: 11 sọc đỏ trắng, ô xanh có một sao trắng
    for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#fff' : '#bf0a30'; c.fillRect(0, Math.round(i * 48 / 11), 64, Math.round((i + 1) * 48 / 11) - Math.round(i * 48 / 11)); }
    const h = Math.round(5 * 48 / 11); c.fillStyle = '#002868'; c.fillRect(0, 0, h, h);
    c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3.2 : 8.5; c.lineTo(h / 2 + Math.cos(a) * r, h / 2 + 0.5 + Math.sin(a) * r); } c.closePath(); c.fill(); return;
  }
  if (cc === 'ao') { // cờ Angola: đỏ trên, đen dưới; nửa bánh răng, dao rừng và sao vàng
    c.fillStyle = '#cc092f'; c.fillRect(0, 0, 64, 24); c.fillStyle = '#000'; c.fillRect(0, 24, 64, 24);
    c.strokeStyle = c.fillStyle = '#ffcb00'; c.lineWidth = 3.5; c.beginPath(); c.arc(32, 24, 12, -Math.PI * 0.35, Math.PI * 0.75); c.stroke();
    for (const a of [-0.25, 0.05, 0.35, 0.65]) c.fillRect(32 + Math.cos(Math.PI * a) * 14 - 1.5, 24 + Math.sin(Math.PI * a) * 14 - 1.5, 3, 3);
    c.lineWidth = 3; c.beginPath(); c.moveTo(21, 15); c.lineTo(41, 35); c.stroke();
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 2.2 : 5.5; c.lineTo(32 + Math.cos(a) * r, 21 + Math.sin(a) * r); } c.closePath(); c.fill(); return;
  }
  if (cc === 'mg') { c.fillStyle = '#fff'; c.fillRect(0, 0, 21, 48); c.fillStyle = '#fc3d32'; c.fillRect(21, 0, 43, 24); c.fillStyle = '#007e3a'; c.fillRect(21, 24, 43, 24); return; } // cờ Madagascar: dải trắng dọc, đỏ trên, xanh lá dưới
  if (cc === 'pt') { // cờ Bồ Đào Nha: xanh lá (2/5), đỏ (3/5), quả cầu thiên văn vàng và khiên
    c.fillStyle = '#046a38'; c.fillRect(0, 0, 26, 48); c.fillStyle = '#da291c'; c.fillRect(26, 0, 38, 48);
    c.strokeStyle = '#ffd100'; c.lineWidth = 3; c.beginPath(); c.arc(26, 24, 12, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(14, 24); c.lineTo(38, 24); c.moveTo(17, 17); c.lineTo(35, 31); c.stroke();
    c.fillStyle = '#da291c'; c.fillRect(20, 16, 12, 15); c.fillStyle = '#fff'; c.fillRect(22, 18, 8, 11);
    c.fillStyle = '#002776'; for (const [x, y] of [[25, 19], [23, 22], [25, 22], [27, 22], [25, 25]]) c.fillRect(x, y, 2, 2);
    return;
  }
  if (cc === 'ru') { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#0039a6'; c.fillRect(0, 16, 64, 16); c.fillStyle = '#d52b1e'; c.fillRect(0, 32, 64, 16); return; } // cờ Nga: trắng, xanh, đỏ
  if (cc === 'sa') { c.fillStyle = '#165d31'; c.fillRect(0, 0, 64, 48); c.fillStyle = '#fff'; for (const [x, w] of [[14, 8], [24, 5], [31, 9], [42, 7]]) c.fillRect(x, 15, w, 3); for (const x of [16, 22, 27, 34, 38, 46]) c.fillRect(x, 19, 3, 3); c.fillRect(14, 31, 34, 2); c.fillRect(44, 29, 2, 6); c.fillRect(48, 31, 3, 2); return; } // cờ Ả Rập Xê Út (chữ và kiếm cách điệu)
  if (cc === 'it') { c.fillStyle = '#009246'; c.fillRect(0, 0, 21, 48); c.fillStyle = '#fff'; c.fillRect(21, 0, 22, 48); c.fillStyle = '#ce2b37'; c.fillRect(43, 0, 21, 48); return; } // cờ Ý: xanh, trắng, đỏ
  if (cc === 'nl') { c.fillStyle = '#ae1c28'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#fff'; c.fillRect(0, 16, 64, 16); c.fillStyle = '#21468b'; c.fillRect(0, 32, 64, 16); return; } // cờ Hà Lan: đỏ, trắng, xanh dương
  if (cc === 'gh') { // cờ Ghana: đỏ, vàng, xanh lá và ngôi sao đen ở giữa
    c.fillStyle = '#ce1126'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#fcd116'; c.fillRect(0, 16, 64, 16); c.fillStyle = '#006b3f'; c.fillRect(0, 32, 64, 16);
    c.fillStyle = '#000'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 5 : 12; c.lineTo(32 + Math.cos(a) * r, 25 + Math.sin(a) * r); } c.closePath(); c.fill(); return;
  }
  if (cc === 'ar') { // cờ Argentina: ba dải xanh trời, trắng, xanh trời và Mặt trời Tháng Năm ở giữa
    c.fillStyle = '#74acdf'; c.fillRect(0, 0, 64, 16); c.fillRect(0, 32, 64, 16); c.fillStyle = '#fff'; c.fillRect(0, 16, 64, 16);
    c.fillStyle = '#f6b40e'; c.strokeStyle = '#f6b40e'; c.lineWidth = 1.2; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; c.beginPath(); c.moveTo(32 + Math.cos(a) * 6, 24 + Math.sin(a) * 6); c.lineTo(32 + Math.cos(a) * 9.5, 24 + Math.sin(a) * 9.5); c.stroke(); }
    c.beginPath(); c.arc(32, 24, 5.2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#85340a'; c.fillRect(30, 23, 1.2, 1.2); c.fillRect(33.2, 23, 1.2, 1.2); c.fillRect(30.6, 26, 3, 0.9); return;
  }
  if (cc === 'fr') { c.fillStyle = '#0055a4'; c.fillRect(0, 0, 22, 48); c.fillStyle = '#fff'; c.fillRect(22, 0, 21, 48); c.fillStyle = '#ef4135'; c.fillRect(43, 0, 21, 48); return; }
  if (cc === 'vn') {
    c.fillStyle = '#da251d'; c.fillRect(0, 0, 64, 48); c.fillStyle = '#ffff00'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 6 : 15; c.lineTo(32 + Math.cos(a) * r, 25 + Math.sin(a) * r); }
    c.closePath(); c.fill(); return;
  }
  if (cc === 'cn') {
    c.fillStyle = '#de2910'; c.fillRect(0, 0, 64, 48); c.fillStyle = '#ffde00';
    const star = (x, y, r, rot) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.4 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); };
    star(12, 12, 8, 0); star(23, 5, 2.6, 0.5); star(27, 11, 2.6, 0.2); star(27, 18, 2.6, 0); star(23, 24, 2.6, 0.3);
    return;
  }
  c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(32, 24, 11, Math.PI, 0); c.fill();
  c.fillStyle = '#0047a0'; c.beginPath(); c.arc(32, 24, 11, 0, Math.PI); c.fill();
  c.fillStyle = '#0047a0'; c.beginPath(); c.arc(26.5, 24, 5.5, 0, 7); c.fill();
  c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(37.5, 24, 5.5, 0, 7); c.fill();
  c.fillStyle = '#111';
  const tri = (x, y, broken) => { for (let i = 0; i < 3; i++) { const yy = y + i * 4; if (broken[i]) { c.fillRect(x, yy, 4, 2); c.fillRect(x + 6, yy, 4, 2); } else c.fillRect(x, yy, 10, 2); } };
  tri(4, 4, [0, 0, 0]); tri(50, 32, [1, 1, 1]); tri(50, 4, [1, 0, 1]); tri(4, 32, [0, 1, 0]);
}

// vẽ lại do dữ liệu đổi ngầm (mỗi 15 giây học, đồng bộ): đang gõ tên thói quen… thì đợi
const drawLive = () => { if (active && K) draw(); };
function draw() {
  if (!K || !root) return;
  applyDeco();
  const bal = balance(), today = todayParts(), todayTot = today.reduce((n, p) => n + p[1], 0), fresh = bal - (P.last || 0);
  const all = stat(mine()), openHow = $('#ppHowBox', root) && !$('#ppHowBox', root).hidden;
  const h = [];
  ap.keep();
  h.push(`<div class="pp-top"><div class="pp-coins">🪙 <b>${bal}</b></div><div class="pp-coins pp-ap" title="AVION Points">${ap.icon()} <b>${ap.balance()}</b> AP</div>${titleChip()}${fresh > 0 && P.last ? `<span class="pp-new">+${fresh} 🪙</span>` : ''}
    <span class="grow"></span><button class="btn" id="ppHow">❓ ${t('Cách kiếm xu', 'How to earn coins')}</button></div>`);
  const apDay = tracker.byDate().get(vnDate()), apToday = ap.dayAp(apDay);
  const apHow = `<div class="pp-aphow">${ap.icon()} <b>${t(`AVION Points hôm nay: ${apToday}/${ap.CAP}`, `AVION Points today: ${apToday}/${ap.CAP}`)}</b>${ap.parts(apDay).map(p => `<div class="ppr"><span>${esc(t(...p.label))}</span><b>${p.got}/${p.max}</b></div>`).join('')}<div class="dim">${t('Làm đủ ba loại việc trong ngày thêm 3 AP. Rương ngày và một số lá thư có thêm AP (ngoài mức 35). AP dùng để mở nước: nước đầu miễn phí, rồi 60, 100, 150, từ nước thứ năm là 200.', 'Doing three kinds of work in a day adds 3 AP. The daily chest and some letters give extra AP (outside the 35 limit). AP opens countries: the first is free, then 60, 100, 150, and 200 from the fifth.')}</div></div>`;
  h.push(`<div class="pp-how" id="ppHowBox" ${openHow ? '' : 'hidden'}>${apHow}<b>${t(`Hôm nay đã kiếm được ${todayTot} 🪙`, `Earned today: ${todayTot} 🪙`)}</b>${today.map(([k, n]) => `<div class="ppr"><span>${esc(t(k, EARN[k] || k))}</span><b>+${n}</b></div>`).join('')}
    <div class="dim">${t('Đạt danh hiệu (Cửa hàng trang trí › Danh hiệu) được thưởng thêm xu, mỗi danh hiệu một lần.', 'Earning a title (Decor shop › Titles) gives a one-time coin reward.')}</div>
    <div class="dim">${t('Xu tính từ việc học thật: phút học, thẻ ôn, câu trả lời đúng, nhiệm vụ ngày (+8 mỗi nhiệm vụ, +20 khi xong hết), đạt mục tiêu ngày (+15), nhiệm vụ tuần (+30), nhiệm vụ tháng (+100), nhiệm vụ thêm ở mục Nhiệm vụ (mỗi thẻ ghi rõ số xu) và thói quen do bạn tự đặt. Không có mức tối đa. Thẻ cuối còn lại của một mục nhỏ được giảm nửa giá. Đọc bài ở Thế giới: +15 🪙 mỗi bài đọc xong lần đầu, +10 🪙 khi làm bài đạt từ 80% lần đầu, và thời gian đọc được tính như thời gian học. Thêm xu từ rương mỗi ngày, đố vui văn hóa, tem hộ chiếu và dấu hạng của từng nước (Đồng 25% +15, Bạc 50% +30, Vàng 75% +50, Kim cương 100% +100). Bán bản thừa trong Sổ bầu trời (Bộ sưu tập) cũng được xu.', 'Coins come from real study: study minutes, card reviews, correct answers, daily quests (+8 each, +20 when all are done), reaching the daily goal (+15), weekly quests (+30), monthly quests (+100), the bonus quests in Quests (each card shows its coins) and your own habits. There is no cap. The last remaining card of a sub-section is half price. Reading in World: +15 🪙 per article finished for the first time, +10 when you score 80%+ for the first time, and reading time counts as study time. More coins come from the daily chest, culture quiz, passport stamps and the rank stamps of each country (Bronze 25% +15, Silver 50% +30, Gold 75% +50, Diamond 100% +100). Selling duplicates in the Sky log (Collection) also pays coins.')}</div></div>`);
  const ctryBtn = c => { const a = { n: cown(c), t: ctot(c) }; return `<button class="pp-ctry ${isOpen(c) ? 'k' + tierOf(c) : 'lock'}${full(c) ? ' gf' : ''}" data-cc="${c}">${full(c) ? corners(c) : ''}<canvas class="ppFlag" data-cc="${c}" width="64" height="48"></canvas><span><b>${CC[c][uiLang === 'vi' ? 0 : 1]}</b><span class="dim">${isOpen(c) ? '' : '🔒 '}${a.n}/${a.t}${a.n === a.t ? ' ⭐' : ''}</span></span></button>`; };
  const contStat = k => { let n = 0, tt = 0; for (const c of Object.keys(CC)) if (CC_CONT[c] === k) { n += cown(c); tt += ctot(c); } return { n, t: tt }; };
  const regStat = rg => { let n = 0, tt = 0; for (const e of rg.c) { const code = e.split('|')[2]; if (code) { n += cown(code); tt += ctot(code); } } return { n, t: tt }; };
  const nameOf = e => { const [vi, en] = e.split('|'); return uiLang === 'vi' ? vi : en; };
  const countStat = ct => { const a = contStat(ct.k); return a.t ? `${a.n}/${a.t}${a.n === a.t ? ' ⭐' : ''}` : '—'; };
  const regHave = rg => rg.c.filter(e => e.split('|')[2]).length;
  const offBtn = e => `<div class="pp-ctry off"><span class="ppNoFlag"></span><span><b>${esc(nameOf(e))}</b><span class="dim">${t('Sắp có', 'Coming soon')}</span></span></div>`;
  const lv = S.lv === 'shop' ? 'shop' : S.lv === 'ctry' && CC[S.cc] ? 'ctry' : 'world';
  const flags = () => { $$('.ppFlag', root).forEach(cv => drawFlag(cv, cv.dataset.cc)); $$('.ppCont', root).forEach(cv => drawCont(cv, cv.dataset.k)); };
  if (lv !== 'ctry') {
    h.push(funHtml(), tabsHtml());
    if (S.quiz) { h.push(quizHtml()); root.innerHTML = h.join(''); return; }
    if (lv === 'shop') { shopDraw(h); return; }
    if (S.wv === 'pass') { h.push(passHtml(), outfitStampsHtml()); root.innerHTML = h.join(''); flags(); return; }
    if (S.wv === 'coll') { h.push(`<div id="ppSky"></div><div id="ppRare"></div>`); root.innerHTML = h.join(''); fillColl(); return; }
    // Khám phá: nút châu (phóng bản đồ tới và lọc), bản đồ và danh sách nước; màn rộng thì hai cột
    const chosen = WORLD.find(x => x.k === S.cont) || null;
    h.push(mapSummary(), `<div class="pp-conts"><button class="pp-cont1${chosen ? '' : ' on'}" data-ct="">🌍 <b>${t('Tất cả', 'All')}</b></button>${WORLD.map(ct => `<button class="pp-cont1${ct === chosen ? ' on' : ''}" data-ct="${ct.k}"><canvas class="ppCont" data-k="${ct.k}" width="64" height="48"></canvas><b>${t(ct.vi, ct.en)}</b><small>${countStat(ct)}</small></button>`).join('')}</div>`);
    const list = (chosen ? [chosen] : WORLD).map(ct => {
      const regs = ct.regions.filter(rg => chosen || regHave(rg));
      if (!regs.length) return chosen ? `<div class="pp-empty dim">${t(ct.note ? ct.note[0] : '', ct.note ? ct.note[1] : '')}</div>` : '';
      return `${chosen ? '' : `<h4 class="pp-ch">${t(ct.vi, ct.en)} <small class="dim">${countStat(ct)}</small></h4>`}${regs.map(rg => { const a = regStat(rg); return `<div class="pp-rh"><b>${t(rg.vi, rg.en)}</b><small class="dim">${regHave(rg)}/${rg.c.length} ${t('nước có thẻ', 'countries with cards')}${a.t ? ` · ${a.n}/${a.t}` : ''}</small></div><div class="pp-cl">${rg.c.filter(e => chosen || e.split('|')[2]).map(e => { const code = e.split('|')[2]; return code ? ctryBtn(code) : offBtn(e); }).join('')}</div>`; }).join('')}`;
    }).join('');
    h.push(`<div class="pp-explore"><div class="pp-mapcol"><div id="ppMapSlot"></div><div class="pp-mapinfo dim" id="ppMapInfo" aria-live="polite"></div>${mapLegend()}</div><div class="pp-listcol">${list}</div></div>`);
    root.innerHTML = h.join(''); flags(); placeMap();
    return;
  }
  const ct = WORLD.find(x => x.k === CC_CONT[S.cc]);
  h.push(`<div class="pp-crumb"><button data-nav="world">${S.wv === 'pass' ? '🛂 ' + t('Hộ chiếu', 'Passport') : S.wv === 'coll' ? '💎 ' + t('Bộ sưu tập', 'Collection') : '🌍 ' + t('Khám phá', 'Explore')}</button><span class="dim">›</span>${S.wv === 'explore' ? `<button data-nav="cont">${t(ct.vi, ct.en)}</button><span class="dim">›</span>` : ''}<b>${esc(CC[S.cc][uiLang === 'vi' ? 0 : 1])}</b></div>`);
  h.push(rankBar(S.cc));
  if (!isOpen(S.cc)) h.push(lockHtml(S.cc));
  h.push(`<div class="pp-tabs">${Object.keys(GROUP).map(g => { const s = stat(mine().filter(i => i.gr === +g)); return `<button class="pp-tab${+g === S.group ? ' on' : ''}" data-g="${g}"><span class="ic">${GROUP[g][2]}</span><span class="tn">${esc(gName(+g))}</span><small>${s.n}/${s.t}</small></button>`; }).join('')}</div>`);
  // câu chuyện của mục không đòi thẻ quốc kỳ (người đã mở câu chuyện từ trước không bị khóa lại)
  const items = mine().filter(i => i.gr === S.group), gs = stat(items), need = stat(items.filter(i => !i.flag)), gDone = need.n === need.t;
  h.push(`<div class="pp-grp"><b>${esc(gName(S.group))}</b><small>${gs.n}/${gs.t}</small><span class="grow"></span>
    <button class="btn${gDone ? ' primary' : ''}" data-story="${kk(S.cc, 'g' + S.group)}" ${gDone ? '' : 'disabled'}>${gDone ? '📜 ' + t('Câu chuyện của mục này', 'Story of this section') : '🔒 ' + t(`Mua đủ ${need.t} thẻ để mở câu chuyện`, `Buy all ${need.t} cards to unlock the story`)}</button></div>`);
  for (const sub of subsOf(S.group)) {
    const list = items.filter(i => i.sub === sub), s = stat(list), done = s.n === s.t, shown = list;
    h.push(`<div class="pp-sub"><b>${esc(subName(sub))}</b><small>${s.n}/${s.t}</small><span class="grow"></span>${list.every(i => i.flag) ? '' : `<button class="btn${done ? ' primary' : ''}" data-story="${esc(kk(S.cc, 's:' + sub))}" ${done ? '' : 'disabled'}>${done ? '📜 ' + t('Câu chuyện', 'Story') : `🔒 ${s.n}/${s.t}`}</button>`}</div>`);
    h.push(`<div class="pp-grid">${shown.map(i => `<button class="pp-card${own(i.id) ? ' own' : ''}" data-id="${i.id}"><span class="cv"></span><span class="nm gt">${esc(name(i))}</span><span class="pr">${own(i.id) ? '✓' : '🪙 ' + curPrice(i)}</span></button>`).join('') || `<div class="dim">${t('Không có thẻ nào.', 'No cards.')}</div>`}</div>`);
  }
  root.innerHTML = h.join('');
  $$('.ppFlag', root).forEach(cv => drawFlag(cv, cv.dataset.cc));
  $$('.pp-card', root).forEach(b => { const it = K.byId[b.dataset.id]; $('.cv', b).replaceWith(Object.assign(sprite(it, own(it.id)), { className: 'cv' })); });
  { const cc = S.cc; import('./pass-rare.js').then(m => { if (active && S.lv === 'ctry' && S.cc === cc) m.mount(root, cc, { vi: uiLang === 'vi', open: isOpen(cc), onBought: () => { store.flushPush(); sfx.play('unlock'); burst(decoOf('fx')?.val); draw(); } }); }); } // thẻ hiếm 80 AP
  if (fresh > 0 && P.last) sfx.play('reward');
  if (!P.last || fresh > 0) { P.last = bal; save(); }
}

// ---------- danh hiệu: đạt điều kiện thì được trao, kèm xu thưởng ----------
function titleStats() {
  const m = tracker.byDate(), cards = P.own.filter(id => ccOf(id) !== 'sh');
  const rk = Object.values(P.rk || {});
  const s = {
    ...studyStats(m, (prefs.goalMin || 15) * 60), coins: earned() - titleCoins(),
    cards: cards.length, ccs: new Set(cards.map(ccOf)).size, deco: P.own.filter(id => ccOf(id) === 'sh' && !isTitle(id)).length,
    bronze: rk.filter(v => v >= 1).length, silver: rk.filter(v => v >= 2).length, stories: new Set(P.seen).size,
    food: null, places: null, history: null, // cần nạp đủ thẻ các nước mới đếm được theo mục
  };
  if (K && !missing()) {
    const list = cards.map(id => K.byId[id]).filter(Boolean);
    Object.assign(s, { food: list.filter(i => i.gr === 3).length, places: list.filter(i => i.gr === 1 && !i.flag).length, history: list.filter(i => i.sub === 'Lịch sử').length });
  }
  return s;
}
function checkTitles() {
  if (!P.since) return false;
  const s = titleStats(), got = [];
  for (const [id, d] of Object.entries(TITLES)) {
    if (P.tt?.[id] || s[d.key] == null || s[d.key] < d.goal) continue;
    if (P.hw > earned()) P.hw += d.pay; // đang giữ mức xu cao hơn số tính được: cộng thêm để phần thưởng không bị nuốt
    (P.tt ||= {})[id] = d.pay; got.push(d);
  }
  if (!got.length) return false;
  save(); sfx.play('reward');
  const sum = got.reduce((n, d) => n + d.pay, 0), one = got.length === 1;
  toast(t(one ? `🏷️ Đạt danh hiệu “${got[0].vi}”! +${sum} 🪙` : `🏷️ Đạt ${got.length} danh hiệu! +${sum} 🪙`, one ? `🏷️ Title earned: ${got[0].en}! +${sum} 🪙` : `🏷️ ${got.length} titles earned! +${sum} 🪙`), 4500);
  burst(decoOf('fx')?.val || 'confetti');
  if (active && K) draw();
  return true;
}
const titleNow = (id, s) => { const d = TITLES[id], v = s[d.key]; return v == null ? '…' : `${Math.min(v, d.goal)}/${d.goal}`; };

// ---------- cửa hàng trang trí ----------
let RS = null; // phần cửa hàng Hiếm / Huyền thoại (rare/shop.js), nạp khi mở cửa hàng
let rsMemo = null, rsAt = 0;
const rareState = () => { // đo điều kiện; nhớ trong 2 giây để vẽ cả lưới không phải đo lại từng ô
  if (rsMemo && performance.now() - rsAt < 2000 && rsMemo.n === P.own.length) return rsMemo.st;
  const { st, grew } = RS.state({ items: K.items, own, countries: new Set(P.own.map(ccOf).filter(c => c !== 'sh')).size, P });
  if (grew) save();
  rsMemo = { st, n: P.own.length }; rsAt = performance.now();
  return st;
};
let SS = null; // phần cửa hàng đồ hồ sơ và đồ mới của Lame (style/shop.js)
const loadRare = () => Promise.all([import('./rare/shop.js'), import('./style/shop.js')]).then(async ([m, st]) => { await m.ready(); RS = m; SS = st; });
const subOf = id => K.byId[id]?.sub;
const nameOf = id => (K.byId[id] ? name(K.byId[id]) : id);
const SHOP_SUBS = [...STYLE_SUBS, 'Phương tiện', 'Hành động', 'Giao diện app', 'Nền Pomodoro','Mũ và tóc', 'Mặt', 'Eo và đuôi', 'Giày dép', 'Trang phục vui', 'Cầm tay', 'Thú cưng', 'Nền Passport', 'Khung thẻ', 'Danh hiệu', 'Hiệu ứng mua'];
const SHOP_EN = { 'Phương tiện': 'Rides', 'Hành động': 'Tap actions', 'Giao diện app': 'App themes', 'Nền Pomodoro': 'Pomodoro scenes','Mũ và tóc': 'Hats and hair', 'Mặt': 'Face', 'Eo và đuôi': 'Waist and tails', 'Giày dép': 'Footwear', 'Trang phục vui': 'Fun outfits', 'Cầm tay': 'Held items', 'Thú cưng': 'Pets', 'Nền Passport': 'Passport themes', 'Khung thẻ': 'Card frames', 'Danh hiệu': 'Titles', 'Hiệu ứng mua': 'Purchase effects', ...Object.fromEntries(Object.values(STYLE_CATS).map(c => [c.sub, c.en])) };
const SHOP_ICON = { 'Phương tiện': '🛹', 'Hành động': '🎬', 'Giao diện app': '🖥️', 'Nền Pomodoro': '🍅','Mũ và tóc': '🎩', 'Mặt': '🕶️', 'Eo và đuôi': '🎀', 'Giày dép': '👟', 'Trang phục vui': '🦸', 'Cầm tay': '🎈', 'Thú cưng': '🐾', 'Nền Passport': '🎨', 'Khung thẻ': '🖼️', 'Danh hiệu': '🏷️', 'Hiệu ứng mua': '🎆', ...Object.fromEntries(Object.values(STYLE_CATS).map(c => [c.sub, c.icon])) };
const FXE = { confetti: ['🎉', '🎊', '✨'], stars: ['⭐', '🌟', '✨'], hearts: ['💖', '💗', '💕'], coins: ['🪙', '💰'], fireworks: ['🎆', '🎇', '✨'], petals: ['🌸', '💮', '🌺'], snow: ['❄️', '⛄', '✨'], bubbles: ['🫧', '💧', '✨'], rocket: ['🚀', '🌟', '💫'], leaves: ['🍁', '🍂', '🌿'], music: ['🎵', '🎶', '🎼'], food: ['🍜', '🍣', '🍰'], balloons: ['🎈', '🎈', '🎊'], lightning: ['⚡', '⚡', '✨'], flowers: ['🌻', '🌼', '🌷'], ocean: ['🐠', '🐟', '🐬'], lanterns: ['🏮', '🏮', '✨'], rainbow: ['🌈', '☀️', '✨'] };
const decoOf = kind => { const id = P.deco?.[kind]; return id && K?.byId[id] && own(id) ? K.byId[id] : null; };
const isUsed = it => (it.deco ? P.deco?.[it.deco] === it.id : Object.values(P.eq || {}).includes(it.id));
function applyDeco() { if (!root) return; for (const [k, kind] of [['th', 'theme'], ['fr', 'frame']]) { const v = decoOf(kind)?.val; if (v) root.dataset[k] = v; else delete root.dataset[k]; } // bỏ hẳn thuộc tính khi không dùng (thuộc tính rỗng vẫn khớp [data-th])
  if (/^r/.test(root.dataset.th || '') || /^r/.test(root.dataset.fr || '') || root.querySelector(':scope > .rr-bg')) import('./rare/deco.js').then(m => m.apply(root)); }
function titleChip() { const it = decoOf('title'), d = it && TITLES[it.id]; if (it && isRare(it.id)) return `<span class="pp-title rr-ttl" data-k="${RARE_ITEM[it.id].key}">✦ ${esc(name(it))}</span>`; return d ? `<span class="pp-title">🏷️ ${esc(t(d.vi, d.en))}</span>` : ''; }
function burst(kind) { // hiệu ứng khi mua: emoji bay lên từ dưới màn hình
  if (/^rfx/.test(kind || '')) { import('./rare/deco.js').then(m => m.burst(kind)); return; } // hiệu ứng Hiếm / Huyền thoại: vẽ toàn màn hình
  const set = FXE[kind]; if (!set) return;
  /* tạo một lần bằng fragment, chờ khung hình kế để không tranh việc với lúc vẽ lại màn; mỗi chữ tự gỡ khi chạy xong */
  const fr = document.createDocumentFragment();
  for (let i = 0; i < 18; i++) { const e = document.createElement('span'); e.className = 'ppfx'; e.textContent = set[i % set.length]; e.style.left = (8 + Math.random() * 84) + 'vw'; e.style.animationDelay = (Math.random() * 0.3) + 's'; e.style.fontSize = (18 + Math.random() * 20) + 'px'; e.addEventListener('animationend', () => e.remove(), { once: true }); fr.append(e); }
  requestAnimationFrame(() => document.body.append(fr));
  setTimeout(() => document.querySelectorAll('.ppfx').forEach(e => e.remove()), 3500); /* phòng khi trình duyệt không báo animationend */
}
function openShop() { S.lv = 'shop'; S.quiz = null; rsMemo = null; ensure('sh').then(() => loadRare().catch(() => {})).then(() => { draw(); window.scrollTo(0, 0); }); }
function shopDraw(h) {
  if (!SHOP_SUBS.includes(S.shopSub)) S.shopSub = SHOP_SUBS[0];
  const all = K.items.filter(i => i.shop), items = all.filter(i => i.sub === S.shopSub);
  h.push(`<div class="pp-shopbar">${SHOP_SUBS.map(s => { const l = all.filter(i => i.sub === s); return `<button class="pp-sc${s === S.shopSub ? ' on' : ''}" data-ssub="${esc(s)}">${SHOP_ICON[s]} ${esc(t(s, SHOP_EN[s]))}<small>${l.filter(i => own(i.id)).length}/${l.length}</small></button>`; }).join('')}</div>`);
  const titles = S.shopSub === 'Danh hiệu', ts = titles ? titleStats() : null;
  if (titles) h.push(`<div class="dim pp-shopnote">${t('Danh hiệu thường không bán: đạt điều kiện là được trao ngay, kèm xu thưởng. Danh hiệu Hiếm / Huyền thoại ở cuối trang: đạt điều kiện rồi mới mua được bằng xu.', 'Regular titles are not for sale: meet the condition to earn one, with a coin reward. Rare and Legendary titles at the bottom can be bought once you meet their conditions.')}</div>`);
  else h.push(`<div class="dim pp-shopnote">${t('Đồ cửa hàng chỉ để trang trí và ghép lên Lame, không có câu chuyện. Mua xong bấm vào món để mặc hoặc dùng.', 'Shop items are for decoration and dressing Lame. After buying, tap an item to wear or use it.')}</div>`);
  const common = items.filter(i => !i.rare && !i.sty);
  if (common.length) h.push(`<div class="pp-grid">${common.map(i => `<button class="pp-card${own(i.id) ? ' own' : ''}${isUsed(i) ? ' used' : ''}" data-id="${i.id}"><span class="cv"></span><span class="nm gt">${esc(name(i))}</span><span class="pr${titles && !own(i.id) ? ' tt' : ''}">${own(i.id) ? (isUsed(i) ? '★ ' + t('Đang dùng', 'In use') : '✓') : titles && TITLES[i.id] ? `${titleNow(i.id, ts)}<br>+${TITLES[i.id].pay} 🪙` : '🪙 ' + curPrice(i)}</span></button>`).join('')}</div>`);
  if (RS && items.some(i => i.rare)) {
    const st = rareState();
    if (S.shopSub === 'Hành động') h.push(`<div class="dim pp-shopnote">${t('Mua xong, chạm vào Lame ở góc màn hình: mỗi lần một hành động khác nhau trong số đã có.', 'Once bought, tap Lame in the corner: each tap plays a different action you own.')}</div>`);
    for (const tier of ['h', 't']) { const l = items.filter(i => i.rare === tier); if (l.length) h.push(RS.section(tier, l.map(i => RS.card(i, st, { own: own(i.id), used: isUsed(i), price: curPrice(i), name: name(i), esc })).join(''), l.filter(i => own(i.id)).length, l.length)); }
  }
  if (SS && items.some(i => i.sty)) {
    const st = rareState(); h.push(`<div class="dim pp-shopnote">${esc(SS.catNote(S.shopSub))}</div>`);
    for (const tier of ['c', 'h', 't']) { const l = items.filter(i => i.sty === tier); if (l.length) h.push(SS.section(tier, l.map(i => SS.card(i, st, subOf, { own: own(i.id), used: isUsed(i), price: curPrice(i), name: name(i), esc })).join(''), l.filter(i => own(i.id)).length, l.length)); }
  }
  root.innerHTML = h.join('');
  $$('.pp-card:not(.rr)', root).forEach(b => { const it = K.byId[b.dataset.id]; $('.cv', b).replaceWith(Object.assign(sprite(it, true), { className: 'cv' })); }); // trong cửa hàng hiện đủ màu để xem trước
  if (RS) RS.mount(root);
  if (SS) SS.mount(root, K.byId);
}
async function toggleUse(id) {
  const it = K.byId[id]; if (!it || !own(id) || it.sub === 'Hành động') return;
  if (it.deco) { P.deco = { ...(P.deco || {}), [it.deco]: P.deco?.[it.deco] === id ? '' : id }; P.decoT = Date.now(); save(); clearTimeout(pushT); pushP(); store.flushPush(); applyDeco(); if (id === 'sh-sk-r8' && P.deco.skin === id) sfx.fx('skin_chime'); else sfx.play('unlock'); if (it.deco === 'skin') bus.emit('skin'); }
  else {
    const lame = await import('./pass-lame.js'), slot = lame.slotOf(it); if (!slot) return;
    const eq = getEq(); if (eq[slot] === id) delete eq[slot]; else eq[slot] = id; setEq(eq); sfx.play('unlock');
    toast(eq[slot] === id ? t(`Lame đã mặc: ${name(it)}`, `Lame is now wearing: ${name(it)}`) : t(`Lame đã cởi: ${name(it)}`, `Lame took off: ${name(it)}`), 2000);
  }
  const dlg = $('#passDlg'); if (dlg.open) dlg.close();
  draw();
}
// ---------- hộp thoại ----------
function openCard(id) {
  const it = K.byId[id], o = own(id), bal = balance(), dlg = $('#passDlg'), price = curPrice(it);
  $('#pdTitle').textContent = name(it); $('#pdSub').textContent = it.shop ? `${t('Cửa hàng trang trí', 'Decor shop')} · ${t(it.sub, SHOP_EN[it.sub] || it.sub)}` : `${gName(it.gr)} · ${subName(it.sub)}`;
  const holder = $('#pdArt'); holder.innerHTML = '';
  $('#pdCond')?.remove();
  if (it.sty && SS) holder.append(SS.art(id, K.byId, { big: true, locked: !o && !SS.eligible(id, rareState(), subOf) }));
  else if (it.rare && RS) holder.append(RS.art(id, 236, { locked: !o && !RS.eligible(id, rareState()) }));
  else { const cv = sprite(it, o || !!it.shop); cv.style.width = cv.width * 2 + 'px'; cv.style.height = cv.height * 2 + 'px'; holder.append(cv); }
  $('#pdNote').className = 'gt' + (o || it.shop ? '' : ' lock') + (it.flag ? ' flag' : ''); $('#pdNote').textContent = o || it.shop ? it.note : it.flag ? t('🔒 Mua thẻ này để đọc giải thích và ý nghĩa lá cờ.', '🔒 Buy this card to read what the flag means.') : t('🔒 Mua thẻ này để đọc nguồn gốc của nó.', '🔒 Buy this card to read its origin.');
  $('#pdEn').textContent = o && uiLang !== 'vi' ? 'English text: coming soon' : '';
  $('#pdTag').textContent = it.deco ? { theme: t('🎨 Nền Passport', '🎨 Passport theme'), frame: t('🖼️ Khung thẻ', '🖼️ Card frame'), title: t('🏷️ Danh hiệu', '🏷️ Title'), fx: t('✨ Hiệu ứng mua', '✨ Purchase effect'), skin: t('🖥️ Giao diện cả app', '🖥️ Whole-app theme'), av: t('🙂 Ảnh đại diện', '🙂 Avatar'), pfr: t('🪟 Khung hồ sơ', '🪟 Profile frame'), pbg: t('🌄 Nền hồ sơ', '🌄 Profile background'), aura: t('✨ Hiệu ứng Lame', '✨ Lame aura'), say: t('💬 Khung thoại', '💬 Speech bubble') }[it.deco] : it.use ? { wear: t('👕 Mặc được', '👕 Wearable'), hold: t('✋ Cầm được', '✋ Holdable'), pet: t('🐾 Đi cùng', '🐾 Companion') }[it.use] : '';
  const b = $('#pdBuy'), canUse = !!it.shop && o, used = isUsed(it); b.hidden = o && !canUse; b.disabled = !o && bal < price; const off = price < priceOf(it) ? t(' · giảm nửa giá (thẻ cuối của mục)', ' · half price (last card of the group)') : ''; b.textContent = canUse ? (it.deco ? (used ? t('Bỏ dùng', 'Remove') : t('Dùng ngay', 'Use now')) : (used ? t('Cởi ra', 'Take off') : t('Mặc cho Lame', 'Wear on Lame'))) : t(`Mua · 🪙 ${price}${off}`, `Buy · 🪙 ${price}${off}`);
  $('#pdBal').textContent = o ? (it.shop ? t('✓ Bạn đã có món này', '✓ You own this item') : t('✓ Bạn đã có thẻ này', '✓ You own this card')) : t(`Bạn có 🪙 ${bal}${bal < price ? ` · còn thiếu ${price - bal} 🪙` : ''}`, `You have 🪙 ${bal}${bal < price ? ` · ${price - bal} 🪙 more needed` : ''}`);
  b.onclick = () => (canUse ? toggleUse(id) : buy(id));
  if (it.pomo != null) {
    $('#pdTag').textContent = t('🍅 Nền Pomodoro', '🍅 Pomodoro scene');
    if (o) { b.textContent = t('🍅 Dùng ở Pomodoro', '🍅 Use in Pomodoro'); b.onclick = () => { dlg.close(); import('./pomo.js').then(m => m.useTheme(id)); }; }
  }
  if (it.sty && SS) {
    const st = rareState(), ok = SS.eligible(id, st, subOf);
    $('#pdTag').textContent = `✦ ${SS.tierName(id)}`; $('#pdNote').textContent = SS.note(id);
    if (!it.deco && o) b.hidden = true;
    if (!o) {
      b.disabled = !ok || bal < price;
      if (!ok) b.textContent = t(`🔒 Chưa đủ điều kiện · 🪙 ${price}`, `🔒 Conditions not met · 🪙 ${price}`);
      const box = document.createElement('div'); box.id = 'pdCond'; box.innerHTML = SS.condHtml(id, st, subOf, nameOf, esc); $('#pdNote').after(box);
    }
  }
  const td = TITLES[id];
  if (td) { // danh hiệu: hiện điều kiện và tiến độ thay cho giá bán
    b.hidden = !o; b.disabled = false;
    $('#pdNote').textContent = `${it.note} ${t('Điều kiện', 'Condition')}: ${td.need[uiLang === 'vi' ? 0 : 1]}.`;
    $('#pdBal').textContent = o ? t(`✓ Đã đạt, đã thưởng ${td.pay} 🪙`, `✓ Earned, ${td.pay} 🪙 rewarded`) : t(`Tiến độ ${titleNow(id, titleStats())} · thưởng 🪙 ${td.pay}`, `Progress ${titleNow(id, titleStats())} · reward 🪙 ${td.pay}`);
  }
  if (!o && !it.shop && !isOpen(ccOf(id))) { b.disabled = true; $("#pdBal").textContent = t("Mở nước này bằng AP rồi mới mua được thẻ.", "Open this country with AP before buying its cards."); }
  if (it.rare && RS) {
    const st = rareState(), ok = RS.eligible(id, st);
    $('#pdTag').textContent = `✦ ${RS.tierName(id)}`;
    if (it.sub === 'Hành động' && o) b.hidden = true;
    if (!o) {
      b.disabled = !ok || bal < price;
      if (!ok) b.textContent = t(`🔒 Chưa đủ điều kiện · 🪙 ${price}`, `🔒 Conditions not met · 🪙 ${price}`);
      const box = document.createElement('div'); box.id = 'pdCond'; box.innerHTML = RS.condHtml(id, st, esc); $('#pdNote').after(box);
    }
  }
  dlg.showModal();
}
function buy(id) {
  const it = K.byId[id]; const price = curPrice(it); if (isTitle(id) || own(id) || balance() < price || !isOpen(ccOf(id))) return;
  if (isRare(id) && !(RS && RS.eligible(id, rareState()))) return; // hàng Hiếm: phải đủ điều kiện mới mua được
  if (isStyle(id) && !(SS && SS.eligible(id, rareState(), subOf))) return;
  if (price !== priceOf(it)) (P.paid ||= {})[id] = price; P.own.push(id); save(); clearTimeout(pushT); pushP(); store.flushPush(); $('#passDlg').close(); toast(t(`Đã mua: ${name(it)} ✓`, `Bought: ${name(it)} ✓`), 2200);
  if (it.deco && !P.deco?.[it.deco]) { P.deco = { ...(P.deco || {}), [it.deco]: id }; P.decoT = Date.now(); save(); clearTimeout(pushT); pushP(); store.flushPush(); if (it.deco === 'skin') bus.emit('skin'); } // món trang trí mới mua dùng luôn nếu ô đó đang trống
  burst(decoOf('fx')?.val); bus.emit('lamefx', 'buy'); checkRanks(); checkTitles();
  const sub = it.shop || it.flag ? [] : K.items.filter(i => i.cc === it.cc && i.sub === it.sub), grp = it.shop || it.flag ? [] : K.items.filter(i => i.cc === it.cc && i.gr === it.gr && !i.flag);
  const done = it.shop || it.flag ? [] : [sub.every(i => own(i.id)) && kk(it.cc, 's:' + it.sub), grp.every(i => own(i.id)) && kk(it.cc, 'g' + it.gr)].filter(Boolean).filter(k => !P.seen.includes(k));
  draw();
  // câu chuyện mới mở khóa: đợi người xem đóng thẻ (hoặc đọc xong) rồi mới bật
  const key = done[done.length - 1];
  if (done.length) { P.seen.push(...done); save(); }
  const story = () => { if (key) setTimeout(() => { sfx.play('reward'); toast(t('📜 Mở khóa câu chuyện mới!', '📜 New story unlocked!'), 2600); openStory(key); }, 250); };
  const shown = flipCard(root.querySelector(`.pp-card[data-id="${id}"]`), {
    read: () => { openCard(id); $('#passDlg').addEventListener('close', story, { once: true }); },
    close: story,
  });
  if (!shown) { sfx.play('unlock'); story(); } // không dựng được ảnh thì vẫn có tiếng báo mua
}
function openStory(key0) {
  const m = key0.match(/^(?:([a-z]{2}):)?(.*)$/), cc = m[1] || 'jp', key = m[2], g = key.startsWith('g'), data = g ? ST[cc].BIG[+key.slice(1)] : ST[cc].SUB[key.slice(2)]; if (!data) return;
  $('#psTitle').textContent = data.title; $('#psKind').textContent = g ? t(`Câu chuyện của mục: ${gName(+key.slice(1))}`, `Story of section: ${gName(+key.slice(1))}`) : t(`Câu chuyện: ${key.slice(2)}`, `Story: ${subName(key.slice(2))}`);
  $('#psBody').innerHTML = data.text.map(p => `<p class="gt">${esc(p)}</p>`).join('') + (uiLang !== 'vi' ? '<div class="dim">English text: coming soon</div>' : '');
  $('#passStory').showModal();
}

// ---------- Học tiếp (nằm ở mục Ôn tập) ----------
function renderContinue() {
  const box = $('#rvCont'); if (!box) return;
  const v = lastVideo();
  box.hidden = false;
  box.innerHTML = v ? `<div class="grow"><div class="dim">${t('Học tiếp', 'Continue')}</div><b class="gt">${esc(v.title || v.name || '')}</b></div><button class="btn primary" id="rvContGo">▶ ${t('Học tiếp', 'Continue')}</button>`
    : `<div class="grow"><b>${t('Chưa có video đang học', 'No video in progress')}</b><div class="dim">${t('Mở một video trong Thư viện để bắt đầu học.', 'Open a video in the Library to start studying.')}</div></div><button class="btn primary" id="rvContLib">📚 ${t('Thư viện', 'Library')}</button>`;
}

// ---------- dấu hạng theo nước + bản đồ thế giới ----------
// Mỗi nước có 4 dấu theo tỉ lệ thẻ đã mua: Đồng 25%, Bạc 50%, Vàng 75%, Kim cương 100% (đủ thẻ). Thưởng xu một lần cho mỗi dấu, tính từ hạng đã đạt nên mọi máy đều ra cùng số xu.
const RANKS = [{ pct: 25, k: 'bronze', ic: '🥉', coins: 15, vi: 'Đồng', en: 'Bronze' }, { pct: 50, k: 'silver', ic: '🥈', coins: 30, vi: 'Bạc', en: 'Silver' }, { pct: 75, k: 'gold', ic: '🥇', coins: 50, vi: 'Vàng', en: 'Gold' }, { pct: 100, k: 'diamond', ic: '💎', coins: 100, vi: 'Kim cương', en: 'Diamond' }];
const pctOf = c => { const tt = ctot(c); return tt ? Math.floor(100 * cown(c) / tt) : 0; };
const tierNow = c => { const p = pctOf(c); return ctot(c) ? RANKS.filter(r => p >= r.pct).length : 0; };
const tierOf = c => Math.max((P.rk || {})[c] || 0, tierNow(c)); // hạng không bao giờ tụt, kể cả khi nước thêm thẻ mới
const tlCoins = () => { try { return Math.max(0, Math.floor(+localStorage.getItem('tealab:coins') || 0)); } catch { return 0; } }; // xu từ game TEALAB (sao cột mốc + lợi nhuận, có trần mỗi ngày)
const scmCoins = () => { try { const o = JSON.parse(localStorage.getItem('scm:v1') || 'null'); return Object.entries((o && o.best) || {}).reduce((n, [c, v]) => n + (({ 1: [0, 200, 500, 1000], 2: [0, 400, 1000, 2000], 3: [0, 800, 2000, 4000] }[+String(c).charAt(1)] || [0])[v] || 0), 0); } catch { return 0; } }; // xu thưởng từ sao của mục SCM
const skyCoins = () => { try { return skyCoinsOf(JSON.parse(localStorage.getItem('sky:v1') || '{}')); } catch { return 0; } }; // xu bán vật thể lạ: tính từ sổ nên hai máy bán cùng một bản chỉ được một lần
const rankCoins = () => Object.values(P.rk || {}).reduce((n, k) => n + RANKS.slice(0, k).reduce((m, r) => m + r.coins, 0), 0);
const rname = r => t(r.vi, r.en);
function checkRanks() {
  if (!K) return; const got = [];
  for (const c of Object.keys(CC)) { const tn = tierNow(c), have = (P.rk || {})[c] || 0; if (tn > have) { (P.rk ||= {})[c] = tn; got.push([c, tn, RANKS.slice(have, tn).reduce((n, r) => n + r.coins, 0)]); } }
  if (!got.length) return;
  save(); sfx.play('reward');
  const [c, tn] = got[got.length - 1], r = RANKS[tn - 1], total = got.reduce((n, g) => n + g[2], 0), cn = CC[c][uiLang === 'vi' ? 0 : 1];
  toast(got.length === 1 ? t(`${r.ic} Dấu ${rname(r)}: ${cn}! +${total} 🪙`, `${r.ic} ${rname(r)} stamp: ${cn}! +${total} 🪙`) : t(`🛂 ${got.length} dấu hạng mới! +${total} 🪙`, `🛂 ${got.length} new rank stamps! +${total} 🪙`), 4500);
  bus.emit('lamefx', { k: 'rank', arg: r.k });
}
// đủ mọi thẻ của một nước: khung vàng với họa tiết riêng
const full = c => ctot(c) > 0 && cown(c) >= ctot(c);
const stampHtml = (c, sm) => { const k = tierOf(c); if (!k) return ''; const r = RANKS[k - 1]; return `<span class="pp-stamp t${k}${sm ? ' sm' : ''}" title="${esc(rname(r))}">${r.ic}</span>`; };
function rankBar(c) {
  const k = tierOf(c), nx = RANKS[k], pct = pctOf(c), tt = ctot(c), need = nx ? Math.max(1, Math.ceil(nx.pct * tt / 100) - cown(c)) : 0;
  return `<div class="pp-rank${full(c) ? ' gf' : ''}">${full(c) ? corners(c) : ''}${k ? stampHtml(c) : '<span class="pp-stamp t0">🛂</span>'}<div class="grow"><b>${k ? t(`Dấu ${rname(RANKS[k - 1])}`, `${rname(RANKS[k - 1])} stamp`) : t('Chưa có dấu hạng', 'No rank stamp yet')}</b> <small class="dim">${pct}%</small>
    <small class="dim">${nx ? t(`Còn ${need} thẻ nữa tới dấu ${rname(nx)} (+${nx.coins} 🪙)`, `${need} more cards for the ${rname(nx)} stamp (+${nx.coins} 🪙)`) : t('Đã đủ thẻ: dấu cao nhất 💎', 'Complete: the top stamp 💎')}</small><i class="pp-rb"><b style="width:${pct}%"></b></i></div></div>`;
}
const mapTiers = () => Object.keys(CC).map(tierOf);
function mapSummary() { const tr = mapTiers(), lit = tr.filter(k => k === 4).length; return `<div class="pp-mapsum"><b>🗺️ ${t(`${lit}/${tr.length} nước đã sáng`, `${lit}/${tr.length} countries lit`)}</b><small class="dim">${t('Đủ thẻ thì cả nước sáng lên 💎. Chạm vào nước đang tô màu tươi để vào; kéo để di chuyển, lăn chuột hoặc dùng hai ngón để thu phóng, phóng to sẽ thấy mã nước 3 chữ cái.', 'Collect every card to light a whole country up 💎. Tap a brightly coloured country to open it; drag to pan, scroll or pinch to zoom, and zoom in to see 3-letter country codes.')}</small></div>`; }
function mapLegend() { return `<div class="pp-legend"><span><i class="lg t0"></i>${t('Chưa có dấu', 'No stamp')}</span>${RANKS.map((r, i) => `<span><i class="lg t${i + 1}"></i>${r.ic} ${rname(r)} ${r.pct}%</span>`).join('')}</div>`; }
let mapEl = null, mapApi = null, mapCont = null;
const mapTierTable = {};
const BOUNDS = { as: [26, -11, 150, 58], af: [-20, -36, 52, 38], eu: [-25, 35, 45, 71], am: [-168, -56, -32, 74], oc: [110, -48, 180, 2] };
const byIso = iso => Object.keys(CC).find(c => CC2ISO[c] === iso);
// bản đồ tạo một lần rồi chuyển vào khung mới sau mỗi lần vẽ lại, nên giữ được mức phóng đang xem
function placeMap() {
  const slot = $('#ppMapSlot', root); if (!slot) return;
  for (const c of Object.keys(CC)) { const iso = CC2ISO[c]; if (iso) mapTierTable[iso] = tierOf(c); }
  if (mapEl) { slot.replaceWith(mapEl); mapApi?.redraw(); zoomCont(); return; }
  mapEl = document.createElement('div'); mapEl.className = 'pp-map'; mapEl.id = 'ppMapBox';
  mapEl.innerHTML = `<div class="dim pp-maploading">${t('Đang vẽ bản đồ…', 'Drawing the map…')}</div>`;
  slot.replaceWith(mapEl);
  import('./pass-map.js').then(fillMap);
}
function zoomCont() {
  if (!mapApi || mapCont === S.cont) return;
  mapCont = S.cont; const b = BOUNDS[S.cont];
  if (b) mapApi.view(...b); else mapApi.view();
}
async function fillMap(M) {
  const show = (c, hover) => {
    const info = $('#ppMapInfo', root); if (!info) return; if (!c) { if (!hover) info.textContent = ''; return; }
    const cc = byIso(c.iso), k = cc ? tierOf(cc) : 0, nm = cc ? CC[cc][uiLang === 'vi' ? 0 : 1] : c.name;
    info.textContent = `${nm}${c.iso ? ' · ' + c.iso : ''} — ${cc ? `${cown(cc)}/${ctot(cc)} ${t('thẻ', 'cards')} · ${pctOf(cc)}%${k ? ' · ' + RANKS[k - 1].ic + ' ' + rname(RANKS[k - 1]) : ''}` : t('sắp có', 'coming soon')}`;
  };
  try { mapApi = await M.createMap(mapEl, { tiers: mapTierTable, colors: { land: '#565c92', border: 'rgba(18,14,46,.65)', glow: '#ff3ec8', hot: '#12102e', tier: ['#43d65a', '#ff6a1f', '#ffffff', '#ffd000', '#ff3ec8'] }, onInfo: show, onPick: iso => openCountry(byIso(iso)) }); mapCont = ''; zoomCont(); }
  catch { mapEl.innerHTML = `<div class="dim pp-maploading">${t('Không tải được dữ liệu bản đồ. Hãy kiểm tra mạng rồi thử lại.', 'Could not load the map data. Check your connection and try again.')}</div>`; mapEl = null; }
}
// Bộ sưu tập: Sổ bầu trời và thẻ hiếm của các nước
let rareOpen = false; // khung Thẻ hiếm thu gọn được như Sổ bầu trời
function fillColl() {
  import('./sky-book.js').then(m => { const el = $('#ppSky', root); if (el) m.mount(el); });
  import('./pass-rare.js').then(m => {
    const el = $('#ppRare', root); if (!el) return;
    const all = Object.keys(CC).filter(c => m.RARE[c]), shown = all.filter(c => m.owned(c) || isOpen(c)).sort((a, b) => m.owned(b) - m.owned(a));
    const nOwn = all.filter(c => m.owned(c)).length;
    el.innerHTML = `<button type="button" class="sky-entry pp-rhead" aria-expanded="${rareOpen}"><span class="sky-eico">💎</span><span class="grow"><b>${t('Thẻ hiếm', 'Rare cards')}</b><small class="dim">${t('Mỗi nước một thẻ hiếm, mua bằng 80 AP.', 'One rare card per country, 80 AP each.')}</small></span><b class="sky-num">${nOwn}/${all.length}</b><span class="sky-arrow">${rareOpen ? '▴' : '▾'}</span></button>
      <div class="pp-rbody"${rareOpen ? '' : ' hidden'}><div class="pp-rarelist"></div><div class="dim">${all.length > shown.length ? t(`Còn ${all.length - shown.length} thẻ ở các nước chưa mở.`, `${all.length - shown.length} more in countries you haven't opened.`) : ''}</div></div>`;
    $('.pp-rhead', el).onclick = e => { rareOpen = !rareOpen; e.currentTarget.setAttribute('aria-expanded', rareOpen); $('.sky-arrow', e.currentTarget).textContent = rareOpen ? '▴' : '▾'; $('.pp-rbody', el).hidden = !rareOpen; };
    for (const c of shown) {
      const card = m.card(c, { vi: uiLang === 'vi', open: isOpen(c), onBought: () => { store.flushPush(); sfx.play('unlock'); burst(decoOf('fx')?.val); draw(); } });
      const go = document.createElement('button'); go.type = 'button'; go.className = 'pp-rarecc'; go.dataset.cc = c; go.textContent = `${CC[c][uiLang === 'vi' ? 0 : 1]} ›`;
      card.querySelector('.tx').prepend(go);
      $('.pp-rarelist', el).append(card);
    }
  });
}
function openCountry(cc) { if (!CC[cc]) return; S.cc = cc; S.group = 1; S.lv = 'ctry'; S.quiz = null; go(); window.scrollTo(0, 0); }
function passHtml() {
  const ccs = Object.keys(CC), have = ccs.reduce((n, c) => n + tierOf(c), 0);
  const started = ccs.filter(c => cown(c) > 0);
  return `<div class="pp-mapsum"><b>🛂 ${t('Hộ chiếu của bạn', 'Your passport')}: ${have}/${ccs.length * 4} ${t('dấu', 'stamps')}</b><small class="dim">${t(`Đã nhận ${rankCoins()} 🪙 từ dấu hạng. Mỗi nước có 4 dấu: Đồng 25%, Bạc 50%, Vàng 75%, Kim cương 100%.`, `${rankCoins()} 🪙 earned from rank stamps. Each country has 4 stamps: Bronze 25%, Silver 50%, Gold 75%, Diamond 100%.`)}</small></div>
    ${started.length ? '' : `<div class="pp-empty dim">${t('Chưa có nước nào. Mua thẻ đầu tiên ở thẻ Khám phá, nước đó sẽ hiện ở đây.', 'No country yet. Buy your first card in Explore and the country appears here.')}</div>`}
    <div class="pp-pg">${started.map(c => { const k = tierOf(c); return `<button class="pp-pc t${k}${full(c) ? ' gf' : ''}" data-cc="${c}">${full(c) ? corners(c) + `<em class="gf-name">${esc(motifName(c))}</em>` : ''}<canvas class="ppFlag" data-cc="${c}" width="64" height="48"></canvas><b>${esc(CC[c][uiLang === 'vi' ? 0 : 1])}</b><span class="pp-lad">${RANKS.map((r, i) => `<i class="${k > i ? 'on t' + (i + 1) : ''}">${r.ic}</i>`).join('')}</span><small class="dim">${cown(c)}/${ctot(c)} · ${pctOf(c)}%</small></button>`; }).join('')}</div>`;
}
// ---------- khởi tạo ----------
const LOADED = new Set(), LOADING = new Map();
let kitP = null, KT = null; // KT: kho thẻ dùng chung; K chỉ gán sau khi đã nạp xong lần đầu
const ccOf = id => { const p = id.split('-')[0]; return p === 'sh' ? 'sh' : p !== 'jp' && CC[p] ? p : 'jp'; }; // mã nước của một thẻ (thẻ Nhật không có tiền tố)
const ctot = c => (LOADED.has(c) ? KT.items.filter(i => i.cc === c).length : COUNT[c] || 0);
const cown = c => P.own.filter(id => ccOf(id) === c).length;
// mở được mua thẻ: đã mở bằng AP, hoặc đã có thẻ của nước đó từ trước (cửa hàng trang trí luôn mở)
const isOpen = c => c === 'sh' || ap.isOpened(c) || P.own.some(id => ccOf(id) === c);
async function unlock(c) {
  const price = ap.nextPrice(), nm = CC[c][uiLang === 'vi' ? 0 : 1];
  if (isOpen(c) || ap.balance() < price) return;
  if (price && !await ask(t(`Mở nước ${nm} với ${price} AP?`, `Open ${nm} for ${price} AP?`))) return;
  if (!ap.open(c)) return;
  store.flushPush(); sfx.play('unlock'); toast(t(`✈ Đã mở nước ${nm}`, `✈ ${nm} is open`), 2600); draw();
}
const lockHtml = c => {
  const price = ap.nextPrice(), bal = ap.balance();
  return `<div class="pp-lock">${ap.icon(22)}<span><b>${t('Nước này chưa mở', 'This country is locked')}</b><small class="dim">${t('Xem được thẻ, mở nước rồi mới mua được.', 'You can look at the cards; open the country to buy them.')} ${bal < price ? t(`Còn thiếu ${price - bal} AP.`, `${price - bal} AP to go.`) : ''}</small></span><button class="btn primary" data-unlock="${c}" ${bal < price ? 'disabled' : ''}>${price ? t(`Mở · ${price} AP`, `Open · ${price} AP`) : t('Mở miễn phí', 'Open for free')}</button></div>`;
};
const missing = () => P.own.some(id => !LOADED.has(ccOf(id)));
function loadCC(cc) { // chỉ nạp thẻ + câu chuyện của nước cần xem (mỗi nước ~6 file), không nạp tất cả nước
  if (LOADED.has(cc)) return Promise.resolve();
  if (!LOADING.has(cc)) LOADING.set(cc, (async () => {
    if (cc === 'sh') await Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(i => import(`./pass-sh${i}.js`))); // cửa hàng trang trí: không có câu chuyện
    else {
      await Promise.all([1, 2, 3, 4, 5].map(i => import(`./pass-${cc}${i}.js`)));
      if (cc !== 'jp' && cc !== 'kr') await import(`./pass-${cc}6.js`); // chỉnh lại / bỏ nền thẻ, phải nạp sau khi 1–5 đã đăng ký
      ST[cc] = await import(cc === 'jp' ? './pass-story.js' : `./pass-story-${cc}.js`);
    }
    if (cc !== 'sh') { // thẻ quốc kỳ đứng đầu nước, giá 5 🪙
      const F = (await import('./pass-flags.js')).FLAGS[cc];
      if (F && !KT.items.some(i => i.id === cc + '-flag')) { const at = KT.items.findIndex(i => i.cc === cc); KT.items.splice(at < 0 ? KT.items.length : at, 0, { gr: 1, sub: 'Quốc kỳ', id: cc + '-flag', vi: F.vi, en: F.en, note: F.note, fn: d => d, cc, price: 5, flag: true }); }
    }
    for (const i of KT.items) if (i.cc === cc) KT.byId[i.id] = i;
    LOADED.add(cc);
  })().finally(() => LOADING.delete(cc)));
  return LOADING.get(cc);
}
async function ensure(cc) { // nạp kho + các nước đã có thẻ mua (để tính xu, Lame) + nước đang xem
  if (!kitP) kitP = import('./pass-kit.js').then(kit => { ST = {}; KT = { items: kit.ITEMS, byId: {}, render: kit.render, paint: kit.paint }; });
  await kitP;
  await Promise.all([...new Set([...P.own.map(ccOf), ...(cc ? [cc] : [])])].map(c => loadCC(c).catch(() => {})));
  if (!K) K = KT;
}
const go = () => ensure(S.cc).then(draw); // đổi nước: nạp nước đó rồi vẽ
async function open() {
  root = $('#passRoot'); if (!root) return;
  if (!P.since) { P.since = vnDate(); save(); }
  await ensure(S.cc); pull(); checkRanks(); checkTitles(); if (active) draw();
}
export function init() {
  if (!P.since) { P.since = vnDate(); save(); } // bắt đầu tính xu ngay từ lần mở app đầu tiên, không đợi mở tab Passport
  // báo xu ngay khi học / làm nhiệm vụ / làm bài, không cần vào tab Passport mới thấy (Passport đang mở thì tự hiện "xu mới")
  let lastE = null, pend = 0, lastT = 0;
  bus.on('store', c => {
    if (c !== 'days' && c !== '*') return;
    const e = earned();
    if (lastE === null) { lastE = e; return; }
    const dlt = e - lastE; lastE = e;
    settle();
    if (dlt <= 0 || dlt > 1500 || active || document.hidden) return; // dlt lớn = vừa đồng bộ từ máy khác, không báo
    pend += dlt; const now = Date.now();
    if (dlt >= 5 || now - lastT > 20000) { toast(t(`+${pend} 🪙`, `+${pend} 🪙`), 2200); if (dlt >= 5) { sfx.play('reward'); bus.emit('lamefx', 'coin'); } pend = 0; lastT = now; }
  });
  // xét danh hiệu theo việc học: sau khi dữ liệu đổi một lúc (không làm chậm thao tác đang bấm) và một lần sau khi mở app
  let ttT = 0;
  const ttSoon = ms => { clearTimeout(ttT); ttT = setTimeout(() => { if (!document.hidden) checkTitles(); }, ms); };
  bus.on('store', c => { if (c === 'days' || c === '*') ttSoon(2500); });
  ttSoon(5000);
  bus.on('pomocoins', n => { n = Math.max(0, Math.min(1000, Math.round(+n || 0))); if (!n) return; P.extra = (P.extra || 0) + n; save(); sfx.play('reward'); if (active && K) draw(); }); // xong một phiên Pomodoro
  bus.on('newscoins', n => { n = Math.max(0, Math.min(50, Math.round(+n || 0))); if (!n) return; P.extra = (P.extra || 0) + n; save(); if (active && K) draw(); }); // đúng hết một tờ Bản tin (trần 100 xu/ngày, tính ở mail.js)
  bus.on('jlcoins', n => { n = Math.max(0, Math.min(60, Math.round(+n || 0))); if (!n) return; P.extra = (P.extra || 0) + n; save(); if (active && K) draw(); }); // xu từ game JETLAG (trần 60 xu/ngày)
  bus.on('worldpass', () => { P.extra = (P.extra || 0) + 10; save(); toast(t('📖 Bài đọc đạt từ 80% lần đầu: +10 🪙', '📖 First 80%+ on an article: +10 🪙'), 3000); if (active && K) draw(); });
  bus.on('show', v => { active = v === 'passport'; if (active) open(); if (v === 'review') renderContinue(); });
  bus.on('store', c => { if ((c === 'items' || c === '*') && document.body.dataset.view === 'review') renderContinue(); });
  $('#rvCont')?.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'rvContGo') { const v = lastVideo(); if (v) import('./player.js').then(m => m.openItem(v.id)); }
    else if (b.id === 'rvContLib') bus.emit('nav', 'library');
  });
  bus.on('aqchange', () => { if (P.since) settle(); }); // mua bán ở AQUA: tính lại xu ngay
  bus.on('skychange', () => { if (!P.since) return; settle(); if (active && K) draw(); }); // bán vật thể lạ: cộng xu ngay
  bus.on('skyopen', k => { S.lv = 'world'; S.wv = 'coll'; S.quiz = null; bus.emit('nav', 'passport'); import('./sky-book.js').then(m => { m.show(k); if (active && K) draw(); }); }); // chạm vào báo “bắt được”
  bus.on('flush', () => { clearTimeout(pushT); clearTimeout(habPushT); if (dirty) pushP(); if (hdirty) hpush(); store.flushPush(); }); // trước khi sao lưu: đẩy nốt dữ liệu còn chờ vào kho
  bus.on('passRemote', r => { pull(r); catchUp(r); }); // bản trên mạng vừa về: gộp rồi đẩy lại phần máy này đang có thêm
  bus.on('store', c => { if ((c === 'days' || c === '*') && !document.hidden) ap.keep(); });
  bus.on('store', c => { if (c === 'prefs' || c === '*') { pull(); catchUp(); } if (c === 'days' || c === '*') whenNotTyping(drawLive); });
  // đóng app hay chuyển sang app khác: đẩy ngay phần xu còn đang chờ (trước đây đóng sớm là máy kia không nhận được)
  const flushNow = () => { clearTimeout(pushT); clearTimeout(lazyT); lazyT = 0; if (dirty) pushP(); store.flushPush(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushNow(); });
  addEventListener('pagehide', flushNow);
  setTimeout(() => { pull(); catchUp(); }, 4000);
  document.addEventListener('click', e => {
    if (!active || !root || !root.contains(e.target)) return;
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'ppHow') { $('#ppHowBox').hidden = !$('#ppHowBox').hidden; return; }
    if (b.dataset.fun) { const f = b.dataset.fun; if (f === 'chest') openChest(); else if (f === 'quiz') startQuiz(); else if (f === 'qa') quizAnswer(+b.dataset.k); else if (f === 'qnext') quizNext(); else if (f === 'qclose') { S.quiz = null; draw(); } return; }
    if (b.dataset.ssub) { S.shopSub = b.dataset.ssub; draw(); return; }
    if (b.dataset.sky) { import('./sky-book.js').then(m => m.tap(b)); return; }
    if (b.dataset.wv) { S.quiz = null; if (b.dataset.wv === 'shop') { openShop(); return; } S.wv = b.dataset.wv; S.lv = 'world'; draw(); return; }
    if (b.dataset.ct !== undefined) { S.cont = b.dataset.ct; draw(); return; } // chọn châu: lọc danh sách và phóng bản đồ tới đó
    if (b.dataset.unlock) { unlock(b.dataset.unlock); return; }
    if (b.dataset.cc) { openCountry(b.dataset.cc); return; }
    if (b.dataset.nav) { if (b.dataset.nav === 'cont') { S.wv = 'explore'; S.cont = CC_CONT[S.cc]; } S.lv = 'world'; draw(); window.scrollTo(0, 0); return; }
    if (b.dataset.g) { S.group = +b.dataset.g; draw(); return; }
    if (b.dataset.story) { openStory(b.dataset.story); return; }
    if (b.classList.contains('pp-card')) openCard(b.dataset.id);
  });
  document.addEventListener('click', e => { // thói quen hằng ngày: hiện ở mục Nhiệm vụ nên bắt sự kiện trên cả trang
    const b = e.target.closest('.pp-hab button'); if (!b) return;

    if (b.dataset.hab === 'save') { habSave(); return; }
    if (b.dataset.hab === 'cancel') { S.he = ''; S.hn = ''; S.hc = '10'; habRedraw(); return; }
    if (b.dataset.hc) { habToggle(b.dataset.hc); return; }
    if (b.dataset.he) { const x = HB.list.find(y => y.id === b.dataset.he); if (x) { S.he = x.id; S.hn = x.name; S.hc = String(x.coins ?? 0); habRedraw(); setTimeout(() => $('#habName')?.focus(), 0); } return; }
    if (b.dataset.hd) habDel(b.dataset.hd);
  });
  document.addEventListener('toggle', e => { if (e.target.matches?.('.pp-hab')) S.habOpen = e.target.open; }, true); // nhớ đang mở hay đóng khi trang vẽ lại
  document.addEventListener('input', e => { if (e.target.id === 'habName') S.hn = e.target.value; else if (e.target.id === 'habCoins') S.hc = e.target.value; }); // giữ chữ đang gõ khi trang vẽ lại
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'habName' || e.target.id === 'habCoins')) { e.preventDefault(); habSave(); } });
  $('#pdClose')?.addEventListener('click', () => $('#passDlg').close());
  $('#psClose')?.addEventListener('click', () => $('#passStory').close());
  for (const id of ['passDlg', 'passStory']) $('#' + id)?.addEventListener('click', e => { if (e.target.id === id) e.target.close(); });
}

// ---------- cho nút Back chung: Passport đi theo lớp Thế giới → Châu → Khu vực → Nước, không có nút “←” riêng ----------
export function navState() {
  if (!K) return '';
  return JSON.stringify({ lv: S.lv, cont: S.cont, cc: S.cc, wv: S.wv, group: S.group });
}
export function navRestore(json) {
  try { Object.assign(S, JSON.parse(json)); } catch { return; }
  draw(); window.scrollTo(0, 0);
}

// ---------- dùng chung với nhân vật Lame ----------
export async function items(cc) { await ensure(cc); return K; }
export const ownedIds = () => P.own.slice();
export const decoId = kind => { const id = P.deco?.[kind]; return id && P.own.includes(id) ? id : ''; }; // món đang dùng ở một ô trang trí
export function shopAt(sub) { // mở thẳng một ngăn của cửa hàng trang trí (vd từ Pomodoro)
  S.shopSub = sub; S.lv = 'shop'; S.quiz = null; bus.emit('nav', 'passport');
  ensure('sh').then(() => loadRare().catch(() => {})).then(() => { if (active) { draw(); window.scrollTo(0, 0); } }); // ngăn mới, món Hiếm cần nạp phần này mới hiện
}
export const skinOwned = () => P.own.filter(id => id.startsWith('sh-sk-')); // giao diện app đã mua
export const skinCur = () => P.deco?.skin || '';
export function skinSet(id) { P.deco = { ...(P.deco || {}), skin: id }; P.decoT = Date.now(); save(); clearTimeout(pushT); pushP(); store.flushPush(); bus.emit('skin'); } /* đẩy lên mạng ngay, không đợi 2 giây: đổi giao diện rồi tắt app liền thì máy kia vẫn nhận */
export const getEq = () => ({ ...(P.eq || {}) });
export function setEq(eq) { P.eq = { ...eq }; P.eqT = Date.now(); checkStamps(); save(); bus.emit('lame'); }

// AQUA bấm một điều kiện: mở thẳng đúng thẻ / đúng món cửa hàng và tô sáng; mở thẳng một nước (dấu hạng)
const flash = id => setTimeout(() => { const el = root?.querySelector(`[data-id="${id}"]`); if (el) { el.classList.add('aq-hl'); el.scrollIntoView({ block: 'center' }); setTimeout(() => el.classList.remove('aq-hl'), 3200); } }, 120);
export function showItem(id) {
  const cc = ccOf(id); S.quiz = null; rsMemo = null; S.wv = 'explore';
  bus.emit('nav', 'passport');
  ensure(cc).then(() => cc === 'sh' ? loadRare().catch(() => {}) : 0).then(() => {
    const it = K?.byId[id];
    if (cc === 'sh') { if (it?.sub) S.shopSub = it.sub; S.lv = 'shop'; } else { S.cc = cc; S.group = it?.gr || 1; S.lv = 'ctry'; }
    if (active) { draw(); window.scrollTo(0, 0); flash(id); }
  });
}
export function showCountry(cc) {
  if (!CC[cc]) return;
  S.quiz = null; S.wv = 'pass'; S.cc = cc; S.group = 1; S.lv = 'ctry';
  bus.emit('nav', 'passport');
  ensure(cc).then(() => { if (active) { draw(); window.scrollTo(0, 0); } });
}
