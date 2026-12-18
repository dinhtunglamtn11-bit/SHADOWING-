// AQUA: luật chơi, không đụng tới giao diện nên kiểm tra tự động được.
// Mọi hàm nhận trạng thái S và “môi trường” E = { day: 'YYYY-MM-DD', now: ms, hour: 0..23, rand: () => 0..1,
//   coins: () => số xu đang có, owns: id => có thẻ / đồ, stamp: cc => hạng dấu (0..4) }.
import { SPECIES, BY_ID, TIERS, weights, colorName, RANK_NAME } from './species.js';
import { CONDS, TANK_CONDS, TRAIL_CONDS, LOOK_SUB, LOOK_PCT } from './cond.js';
import { DECOR, DECOR_ID, FX, SIZE, LEVEL_PTS } from './decor.js';
import * as C from './catalog.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
export const addDay = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const weekKey = d => addDay(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));
const pick = (E, list) => list[Math.floor(E.rand() * list.length)];
export function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return h / 4294967296; };
}
let seq = 0;
export const newId = E => E.now.toString(36) + (seq++ % 1296).toString(36) + Math.floor(E.rand() * 1296).toString(36);

// ---------- trạng thái ----------
export const newTank = day => ({ cap: 0, lv: 1, qp: 0, bg: 0, sub: 0, frame: 0, bgs: [0], subs: [0], frames: [0], decor: [], clean: day, fed: { d: '', n: 0 }, workers: [], drops: [], trails: [] });
export function newState(day) {
  return { v: 1, t: 0, day, shell: 0, spent: {}, income: {}, tanks: { fresh: newTank(day) }, cur: 'fresh', fish: {}, eggs: [], decor: {}, aids: {}, tickets: 0, common: 0, genes: 0, trails: {},
    book: {}, guests: {}, visit: null, visitDay: '', bonds: {}, seek: {}, orders: [], swaps: { d: '', n: 0 }, sold: { d: '', n: 0 }, daily: null, weekly: null, quick: null, medals: {},
    stats: { wins: 0, delivered: 0, streak: 0, quests: 0 }, leagues: {}, cups: 0, log: [], bait: null, opt: { trails: true }, news: [] };
}
export const note = (S, E, text) => { S.log.unshift({ d: E.day, text }); if (S.log.length > 60) S.log.length = 60; };

export const fishList = (S, where) => Object.entries(S.fish).filter(([, f]) => !where || f.tank === where).map(([id, f]) => ({ id, ...f }));
export const inTank = f => !!f && f.tank !== 'pond' && f.tank !== 'album';
export const fishName = f => f.name || BY_ID[f.sp].name;
export const maxTankLv = S => Math.max(...Object.values(S.tanks).map(t => t.lv));
export const slots = S => C.decorSlots;

// ---------- trang trí ----------
export function fxPoints(S, tankId) {
  const t = S.tanks[tankId], pts = {}, xin = {};
  for (const p of t?.decor || []) { const d = DECOR_ID[p.id]; if (!d?.fx) continue; pts[d.fx] = (pts[d.fx] || 0) + SIZE[d.size].pts; if (d.size === 'X') xin[d.fx] = 1; }
  return { pts, xin };
}
export function fxLevel(S, tankId, fx) {
  const { pts, xin } = fxPoints(S, tankId), p = pts[fx] || 0;
  return p >= LEVEL_PTS[2] && xin[fx] ? 3 : p >= LEVEL_PTS[1] ? 2 : p >= LEVEL_PTS[0] ? 1 : 0;
}
export const fxValue = (S, tankId, fx) => { const l = fxLevel(S, tankId, fx); return l ? FX[fx][1][l - 1] : 0; };
export const effectCount = (S, tankId) => (S.tanks[tankId]?.decor || []).filter(p => DECOR_ID[p.id]?.fx).length;
export const PRETTY_MAX = 6;

// ---------- cá ----------
export function makeFish(E, sp, tank, extra = {}) {
  return { sp, tank, xp: 0, lv: 1, sta: 100, staDay: E.day, hearts: 1, gene: [3, 3, 3, 3], nature: pick(E, C.NATURE_KEYS), name: '', named: 0, days: 0, fedDay: '', since: E.day, hl: 0,
    heartDay: '', lastTank: tank === 'pond' || tank === 'album' ? '' : tank, tricks: [], buffs: [null, null, null], color: 0, trail: '', born: false, guest: false, rest: '', born_at: E.now, ...extra };
}
export const maxLv = f => C.MAX_LV[BY_ID[f.sp].rank];
export const atMax = f => f.lv >= maxLv(f);
export const stage = f => { const r = f.lv / maxLv(f); return r <= 1 / 3 ? 0 : r <= 2 / 3 ? 1 : 2; }; // con, nhỡ, lớn
export const STAGE_NAME = ['con', 'nhỡ', 'lớn'];
export const xpNeed = f => f.lv * 10;

// chỉ số ở cấp hiện tại, đã cộng buff (chưa tính thưởng lúc đua)
export function baseStats(f) {
  const s = BY_ID[f.sp], cap = TIERS[s.tier].cap, w = weights(s), m = maxLv(f);
  const out = w.map((wi, i) => {
    const top = cap * clamp(.8 + .05 * (f.gene[i] - 1) - (1 - wi) * .5, .8, 1);
    return top * (.4 + .6 * (f.lv - 1) / (m - 1));
  });
  for (const b of f.buffs || []) if (b?.k === 'stat') { out[b.ui] += b.up; out[b.di] -= b.down; }
  return out.map(v => Math.max(1, Math.round(v)));
}
export const hasBuff = (f, id) => (f.buffs || []).some(b => b?.k === 'special' && b.id === id);
export const hasTrick = (f, id) => (f.tricks || []).includes(id);
export function statsOf(S, id) {
  const f = S.fish[id], s = BY_ID[f.sp], out = baseStats(f);
  if (!inTank(f)) return out;
  const mates = fishList(S, f.tank);
  const add = n => { for (let i = 0; i < 4; i++) out[i] += n; };
  if (mates.some(m => m.id !== id && hasBuff(m, 'aura'))) add(3);
  if (hasBuff(f, 'aura')) add(-3);
  if (s.env.includes(C.TANK[f.tank].env) && 'di'.includes(C.TANK[f.tank].env)) add(2);
  if (s.school && mates.filter(m => m.sp === f.sp).length >= 4) add(2);
  if (hasBuff(f, 'pack')) add(mates.filter(m => m.sp === f.sp).length >= 4 ? 8 : -4);
  return out.map(v => Math.max(1, Math.round(v)));
}

// hệ số hồi thể lực mỗi ngày
export function staRate(S, id) {
  const f = S.fish[id], s = BY_ID[f.sp];
  let k = 1 + fxValue(S, f.tank, 'sta') / 100;
  const workers = jobsIn(S, f.tank);
  if (workers.nurse) k += .2;
  if (workers.lamp && s.night) k += .3;
  if (f.nature === 'glutton') k += .1;
  if (f.hearts >= 7) k += .1;
  if (hasTrick(f, 'sleep')) k += .15;
  const brave = fxValue(S, f.tank, 'brave') / 100 + (workers.guard ? .5 : 0);
  if (s.tiny && fishList(S, f.tank).some(m => BY_ID[m.sp].pred || hasBuff(m, 'hunter'))) k *= 1 - .4 * (1 - Math.min(1, brave));
  return k;
}
export function refreshSta(S, id, E) {
  const f = S.fish[id];
  if (!f || f.staDay === E.day) return;
  const n = clamp(dayDiff(f.staDay, E.day), 0, 30);
  if (inTank(f) && n > 0) {
    f.sta = Math.min(100, Math.round(f.sta + 50 * n * staRate(S, id)));
    if (jobsIn(S, f.tank).doctor && f.sta < 30) f.sta = 30;
  }
  f.staDay = E.day;
}

export function gainXp(S, E, id, n) {
  const f = S.fish[id];
  if (!f || !inTank(f)) return 0;
  const jobs = jobsIn(S, f.tank);
  let k = 1 + fxValue(S, f.tank, 'xp') / 100;
  if (f.tank === 'ice') k += .3;
  if (legOf(S, f.tank) === 'lifecoral') k += .4;
  if (jobs.helper) k += .1;
  if (f.boost === E.day) k *= 2;
  if (fishList(S, f.tank).some(m => m.sp === f.sp && m.id !== id && hasTrick(m, 'lead'))) k += .15;
  f.xp += Math.round(n * k);
  let up = 0;
  while (!atMax(f) && f.xp >= xpNeed(f)) { f.xp -= xpNeed(f); f.lv++; up++; }
  if (atMax(f)) f.xp = 0;
  return up;
}
export function addHeart(S, E, id) { // tối đa 1 tim mỗi ngày
  const f = S.fish[id];
  if (!f || !inTank(f) || f.heartDay === E.day || f.hearts >= 10) return false;
  f.heartDay = E.day; f.hearts++;
  return true;
}
export function loseHeart(S, E, id, why) {
  const f = S.fish[id];
  if (!f) return false;
  f.hearts--;
  if (f.hearts > 0) return false;
  note(S, E, `💔 Mất ${fishName(f)} (${why}).`);
  S.news.push({ k: 'lost', sp: f.sp, name: fishName(f) });
  removeFish(S, id);
  return true;
}
export function removeFish(S, id) {
  const f = S.fish[id];
  if (!f) return;
  delete S.fish[id];
  for (const t of Object.values(S.tanks)) { t.workers = t.workers.filter(x => x !== id); t.trails = t.trails.filter(x => x !== id); }
  if (f.guest && !Object.values(S.fish).some(x => x.sp === f.sp)) delete S.guests[f.sp]; // mất rồi thì được ghé lại
}

// ---------- nghề ----------
export function jobsIn(S, tankId) {
  const out = {};
  for (const id of S.tanks[tankId]?.workers || []) { const f = S.fish[id]; if (f && f.tank === tankId) { const j = C.jobOf(BY_ID[f.sp]); if (j) out[j] = id; } }
  return out;
}
export const canWork = (S, id) => { const f = S.fish[id]; return !!f && inTank(f) && atMax(f) && !!C.jobOf(BY_ID[f.sp]) && maxTankLv(S) >= C.NEED.job; };
export function toggleWork(S, E, id) {
  const f = S.fish[id];
  if (!f) return 'Không tìm thấy cá';
  const t = S.tanks[f.tank];
  if (t?.workers.includes(id)) { t.workers = t.workers.filter(x => x !== id); return ''; }
  if (!canWork(S, id)) return 'Chỉ cá Thường, Lạ đạt cấp tối đa (và bể cấp 8 trở lên) mới đi làm';
  if (t.workers.length >= C.WORKERS[t.cap]) return `Bể này chỉ nhận ${C.WORKERS[t.cap]} con đi làm`;
  t.workers.push(id);
  if (t.workers.length >= C.WORKERS[t.cap]) bump(S, E, 'team');
  return '';
}

// ---------- mua cá, điều kiện ----------
export const balance = E => E.coins();
export function spend(S, E, coins, what) {
  if (coins <= 0) return true;
  if (E.coins() < coins) return false;
  S.spent[newId(E) + (what ? ':' + what : '')] = coins;
  return true;
}
export function payShell(S, n) { if (S.shell < n) return false; S.shell -= n; return true; }
const GO_SUB = { any: 'Mũ và tóc', say: 'Khung thoại', av: 'Avatar', fr: 'Khung hồ sơ', bg: 'Nền hồ sơ', idle: 'Hoạt ảnh Lame', frbg: 'Khung hồ sơ' };
export function checkCond(S, E, c, tankId) {
  const where = () => C.TANK[tankId].name;
  if (c.t === 'card') return { ...c, ok: E.owns(c.id), text: `Có thẻ Passport “${c.name}”`, go: 'passport' };
  if (c.t === 'stamp') return { ...c, ok: E.stamp(c.cc) >= c.tier, text: `Dấu hạng ${c.tier >= 2 ? 'Bạc' : 'Đồng'} của ${c.name}`, go: 'passport' };
  if (c.t === 'lame') return { ...c, ok: E.owns(c.id), text: `Có đồ “${c.name}” ở Cửa hàng của Lame`, go: 'lame' };
  if (c.t === 'fish') return { ...c, ok: fishList(S, tankId).some(f => f.sp === c.id), text: `${c.name} đang ở trong bể ${where()}`, go: 'fish' };
  if (c.t === 'decor') return { ...c, ok: (S.tanks[tankId]?.decor || []).some(p => p.id === c.id), text: `Bể ${where()} đang đặt “${c.name}”`, go: 'decor' };
  if (c.t === 'tier') return { ...c, id: 'sub:' + (GO_SUB[c.g] || GO_SUB.any), ok: (E.hi?.(c.g) || 0) >= c.n, text: `Có ${c.n} ${c.name} bậc Hiếm trở lên`, go: 'lame' };
  if (c.t === 'prof') return { ...c, id: 'sub:' + GO_SUB.fr, ok: !!E.prof?.(), text: 'Có 1 khung hoặc nền hồ sơ', go: 'lame' };
  if (c.t === 'lv') return { ...c, ok: (S.tanks[tankId]?.lv || 0) >= c.v, text: `Bể ${where()} đạt cấp ${c.v}`, go: null };
  return { ...c, ok: false, text: '?', go: null };
}
export const missing = (S, E, list, tankId) => (list || []).map(c => checkCond(S, E, c, tankId)).filter(c => !c.ok);
const need = miss => 'Còn thiếu: ' + miss.map(c => c.text).join('; ');
// mẫu nền / đáy / khung bể: cần % đồ thường của ngăn cửa hàng tương ứng
export function lookNeed(E, kind, i) {
  const [own, total] = E.com?.(LOOK_SUB[kind]) || [0, 0], want = Math.ceil(total * LOOK_PCT[i] / 100);
  return { own, want, sub: LOOK_SUB[kind], ok: own >= want };
}
// món Huyền thoại đang đặt trong một bể (nếu có)
export const legOf = (S, tid) => S.tanks[tid]?.decor.find(p => DECOR_ID[p.id]?.leg)?.id || '';
export function conditions(S, E, sp, tankId) {
  const s = BY_ID[sp];
  const list = [{ t: 'coin', ok: E.coins() >= s.price, text: `${s.price} xu`, go: null }];
  for (const c of CONDS[sp] || []) list.push(checkCond(S, E, c, tankId));
  return list;
}
export function tankRoom(S, tankId, sp) {
  const t = S.tanks[tankId];
  if (!t) return 'Chưa mua bể này';
  const fs = fishList(S, tankId);
  if (fs.length >= C.CAPS[t.cap]) return 'Bể đã đầy';
  const r = BY_ID[sp].rank;
  if (r === 'E' && fs.filter(f => BY_ID[f.sp].rank === 'E').length >= C.EPIC_MAX[t.cap]) return `Bể này chỉ thả được ${C.EPIC_MAX[t.cap]} cá Sử thi`;
  if (r === 'L' && fs.filter(f => BY_ID[f.sp].rank === 'L').length >= C.LEGEND_MAX[t.cap]) return `Bể này chỉ thả được ${C.LEGEND_MAX[t.cap]} cá Huyền thoại`;
  return '';
}
const bookAdd = (S, E, sp) => { if (!S.book[sp]) { S.book[sp] = E.day; bookReward(S, E); } };
export function bookReward(S, E) { // cứ đủ 10 loài trong Sổ cá (hoặc Sổ ghé thăm) mở một nền bể
  const want = Math.floor(Object.keys(S.book).length / 10) + Math.floor(Object.keys(S.guests).length / 10);
  while ((S.freeBg || 0) < want) {
    const cand = Object.entries(S.tanks).map(([id, t]) => [id, t, [1, 2, 3].find(i => !t.bgs.includes(i))]).find(x => x[2]);
    if (!cand) break;
    cand[1].bgs.push(cand[2]); S.freeBg = (S.freeBg || 0) + 1;
    note(S, E, `🖼 Sổ cá tặng nền “${C.TANK[cand[0]].bg[cand[2]]}” cho bể ${C.TANK[cand[0]].name}.`);
    S.news.push({ k: 'bg', name: C.TANK[cand[0]].bg[cand[2]] });
  }
}
export function buyFish(S, E, sp, tankId) {
  const s = BY_ID[sp];
  if (!s?.price) return { err: 'Loài này không bán, chỉ ghé thăm' };
  const miss = conditions(S, E, sp, tankId).filter(c => !c.ok);
  if (miss.length) return { err: 'Còn thiếu: ' + miss.map(c => c.text).join('; ') };
  const room = tankRoom(S, tankId, sp), where = room ? 'pond' : tankId;
  if (!spend(S, E, s.price, sp)) return { err: 'Chưa đủ xu' };
  const id = newId(E);
  S.fish[id] = makeFish(E, sp, where);
  bookAdd(S, E, sp);
  note(S, E, `🐟 Mua ${s.name}${where === 'pond' ? ' (vào ao dự trữ)' : ''}.`);
  return { id, where };
}

// ---------- chuyển chỗ, bộ sưu tầm, đặt tên ----------
export const moveFee = (f, tankId) => (f.lastTank && f.lastTank !== tankId ? C.MOVE_FEE[BY_ID[f.sp].rank] : 0);
export function moveTo(S, E, id, tankId) {
  const f = S.fish[id];
  if (!f || f.tank === tankId) return 'Cá đã ở đó';
  if (tankId === 'pond') return 'Cá đã vào bể thì không quay lại ao';
  const room = tankRoom(S, tankId, f.sp);
  if (room) return room;
  const fee = moveFee(f, tankId);
  if (!payShell(S, fee)) return `Cần ${fee} vỏ sò để chuyển bể`;
  const s = BY_ID[f.sp];
  for (const t of Object.values(S.tanks)) { t.workers = t.workers.filter(x => x !== id); t.trails = t.trails.filter(x => x !== id); }
  const wasStored = !inTank(f);
  f.tank = tankId; f.lastTank = tankId; f.staDay = E.day;
  if (wasStored) { f.since = E.day; f.fedDay = ''; f.hl = 0; }
  if (s.env.includes(C.TANK[tankId].env)) bump(S, E, 'home');
  return '';
}
export const canAlbum = f => !!f && inTank(f) && (f.days >= C.DAYS_NEED[BY_ID[f.sp].rank] || 'EL'.includes(BY_ID[f.sp].rank));
export function toAlbum(S, id) {
  const f = S.fish[id];
  if (!canAlbum(f)) return 'Chưa đủ ngày nuôi';
  for (const t of Object.values(S.tanks)) { t.workers = t.workers.filter(x => x !== id); t.trails = t.trails.filter(x => x !== id); }
  f.tank = 'album';
  return '';
}
export function rename(S, E, id, name) {
  const f = S.fish[id];
  name = [...String(name || '').trim()].slice(0, 16).join('');
  if (!f || !name || name === f.name) return 'Tên chưa đổi';
  const price = C.NAME_PRICE(f.named);
  if (!payShell(S, price)) return `Đổi tên lần này cần ${price} vỏ sò`;
  if (f.born && !f.named && inTank(f)) bump(S, E, 'name_baby');
  f.name = name; f.named++;
  return '';
}

// ---------- cho ăn, rêu ----------
export function foodCost(S, tankId, foodId) {
  const f = C.FOODS.find(x => x.id === foodId);
  let cost = f.cost;
  if (!cost) return 0;
  let off = fxValue(S, tankId, 'food') / 100;
  if (jobsIn(S, tankId).chef) off += .15;
  if (tankId === 'ice') cost *= 1.25;
  return Math.max(1, Math.round(cost * (1 - Math.min(.5, off))));
}
export const flakeLeft = (S, E, tankId) => (tankId === 'fresh' ? 2 : 1) - (S.tanks[tankId].fed.d === E.day ? S.tanks[tankId].fed.n : 0);
export function feed(S, E, tankId, foodId, opt = {}) {
  const t = S.tanks[tankId], food = C.FOODS.find(x => x.id === foodId), list = fishList(S, tankId);
  if (!t || !food) return { err: 'Không cho ăn được' };
  if (!list.length) return { err: 'Bể chưa có cá' };
  if (foodId === 'flake' && flakeLeft(S, E, tankId) <= 0) return { err: 'Hôm nay đã cho ăn vảy đủ lượt' };
  if (foodId === 'bait' && maxTankLv(S) < C.NEED.food_bait) return { err: 'Mồi đặc biệt mở ở bể cấp 15' };
  const cost = foodCost(S, tankId, foodId);
  if (!spend(S, E, cost, 'food')) return { err: 'Chưa đủ xu' };
  if (foodId === 'flake') t.fed = { d: E.day, n: (t.fed.d === E.day ? t.fed.n : 0) + 1 };
  if (foodId === 'bait') S.bait = { d: E.day, rank: opt.rank || 'E', env: opt.env || '' };
  let ups = [], hearts = [];
  for (const { id } of list) {
    refreshSta(S, id, E);
    const f = S.fish[id], first = f.fedDay !== E.day;
    f.sta = Math.min(100, f.sta + Math.round(food.sta * (hasBuff(f, 'tireless') ? .5 : 1)));
    if (foodId === 'worm') f.boost = E.day;
    if (first) { const before = f.days, goal = C.DAYS_NEED[BY_ID[f.sp].rank]; f.fedDay = E.day; f.days++; if (legOf(S, tankId) === 'oceanhourglass' && (f.half = (f.half || 0) + 1) % 2 === 0) f.days++; if (before < goal && f.days >= goal) f.ripe = E.day; f.hl = 0; if (gainXp(S, E, id, 10)) ups.push(id); if (addHeart(S, E, id)) hearts.push(id); bump(S, E, 'feedFish', 1, tankId); }
  }
  bump(S, E, 'feedTank_any', 1, tankId);
  if (t.fedOnce !== E.day) { t.fedOnce = E.day; bump(S, E, 'feedTank', 1, tankId); }
  const hungry = Object.values(S.fish).some(f => inTank(f) && f.fedDay !== E.day);
  if (!hungry) bump(S, E, 'nohunger', 1, tankId);
  return { ups, hearts, cost };
}

// rêu: 0 sạch … 4 kín kính
export function mossDays(S, E, tankId) {
  const t = S.tanks[tankId];
  let rate = 1 - fxValue(S, tankId, 'moss') / 100;
  if (jobsIn(S, tankId).clean) rate *= .5;
  if (fishList(S, tankId).some(f => hasTrick(f, 'wipe'))) rate *= .6;
  return dayDiff(t.clean, E.day) * rate;
}
export const mossLevel = (S, E, tankId) => clamp(Math.floor(mossDays(S, E, tankId)), 0, 4);
export function cleanMoss(S, E, tankId) {
  const had = mossLevel(S, E, tankId) > 0;
  S.tanks[tankId].clean = E.day; S.tanks[tankId].mossHit = 0;
  if (had) bump(S, E, 'moss', 1, tankId);
  return had;
}

// ---------- chơi với cá ----------
export function play(S, E, id, kind) {
  const got = addHeart(S, E, id);
  if (kind) bump(S, E, kind);
  return got;
}

// ---------- qua ngày ----------
export function dailyTick(S, E) {
  const first = S.day !== E.day;
  // đói và rêu (chỉ cá đang ở bể)
  for (const id of Object.keys(S.fish)) {
    const f = S.fish[id];
    if (!f || !inTank(f)) continue;
    refreshSta(S, id, E);
    const ref = f.fedDay || f.since, idle = dayDiff(ref, E.day);
    let want = Math.floor(idle / 3);
    while (S.fish[id] && f.hl < want) {
      f.hl++;
      const t = S.tanks[f.tank];
      if (jobsIn(S, f.tank).watch && (!t.watchUsed || dayDiff(t.watchUsed, E.day) >= 7)) { t.watchUsed = E.day; note(S, E, `🛡 Lính gác đêm giữ tim cho ${fishName(f)}.`); continue; }
      if (t.watchUsed === E.day) continue;
      loseHeart(S, E, id, 'bị đói');
    }
  }
  for (const tid of Object.keys(S.tanks)) {
    const d = mossDays(S, E, tid), hit = d >= 7 ? Math.floor((d - 7) / 3) + 1 : 0, t = S.tanks[tid];
    while ((t.mossHit || 0) < hit) { t.mossHit = (t.mossHit || 0) + 1; for (const f of fishList(S, tid)) loseHeart(S, E, f.id, 'bể rêu kín'); }
  }
  hatch(S, E);
  if (first) { dayGoods(S, E); S.day = E.day; }
  ensureQuests(S, E);
  ensureOrders(S, E);
  checkMedals(S, E);
  return first;
}

function dayGoods(S, E) { // đồ rơi mỗi ngày trong từng bể
  for (const [tid, t] of Object.entries(S.tanks)) {
    const list = fishList(S, tid);
    const coin = fxValue(S, tid, 'coin');
    if (coin && !S.income[E.day + ':' + tid]) { S.income[E.day + ':' + tid] = coin; note(S, E, `🪙 Bể ${C.TANK[tid].name} rơi ${coin} xu.`); }
    if (legOf(S, tid) === 'godclam') { const n = 50 + Math.floor(E.rand() * 101); S.shell += n; note(S, E, `🦪 Trai thần ở bể ${C.TANK[tid].name} nhả ${n} vỏ sò.`); }
    if (!list.length) continue;
    const jobs = jobsIn(S, tid), drop = (k, n, id) => { if (t.drops.length < 8) t.drops.push({ k, n, id, x: .1 + E.rand() * .8 }); };
    if (tid === 'deep') { drop('shell', 8 + Math.floor(E.rand() * 13)); if (E.rand() < .1) drop('gene', 1); }
    if (jobs.dancer) drop('shell', 6 + Math.floor(E.rand() * 8));
    if (jobs.picker) drop('pick', 10 + Math.floor(E.rand() * 15));
    if (jobs.digger && E.rand() < .4) drop('aid', 1, pick(E, C.AIDS.filter(a => a.price <= 70)).id);
    for (const f of list) {
      if (hasTrick(f, 'spin') && E.rand() < .25) drop('shell', 5);
      if (hasTrick(f, 'bubble') && E.rand() < .15) drop('shell', 12);
      if (hasBuff(f, 'hunter') && E.rand() < .5) drop('food', 20);
      if (f.nature === 'curious' && E.rand() < .08) drop('shell', 4);
    }
    if (E.rand() < .03) drop('gene', 1);
    if (E.rand() < .02) { const free = DECOR.filter(d => d.shell && !S.decor[d.id]); if (free.length) drop('decor', 1, pick(E, free).id); }
    if (E.rand() < .04 && !S.eggs.some(e => e.tank === tid)) {
      const sp = pick(E, SPECIES.filter(x => (x.rank === 'C' || (x.rank === 'U' && E.rand() < .15)) && x.env.includes(C.TANK[tid].env)));
      if (sp) { S.eggs.push({ id: newId(E), tank: tid, sp: sp.id, due: addDay(E.day, 2), kids: [rollKid(E, sp.id)], strange: true }); note(S, E, `🥚 Một quả trứng lạ xuất hiện ở bể ${C.TANK[tid].name}.`); }
    }
  }
}
export function collect(S, E, tankId, i) {
  const t = S.tanks[tankId], d = t.drops[i];
  if (!d) return null;
  t.drops.splice(i, 1);
  if (d.k === 'shell' || d.k === 'pick') { S.shell += d.n; if (d.k === 'pick') bump(S, E, 'pick'); }
  else if (d.k === 'food') for (const f of fishList(S, tankId)) { refreshSta(S, f.id, E); S.fish[f.id].sta = Math.min(100, S.fish[f.id].sta + d.n); } // ăn vặt: không tính là bữa trong ngày
  else if (d.k === 'gene') S.genes += 1;
  else if (d.k === 'aid') S.aids[d.id] = (S.aids[d.id] || 0) + 1;
  else if (d.k === 'decor') S.decor[d.id] ||= { tank: '' };
  return d;
}
export function dig(S, E, id) { // trò Tìm kho báu: mỗi con mỗi ngày 1 lần
  const f = S.fish[id];
  if (!f || !hasTrick(f, 'treasure') || f.dug === E.day) return null;
  f.dug = E.day;
  const r = E.rand();
  if (r < .1) { S.genes++; return { k: 'gene' }; }
  if (r < .15) { const free = DECOR.filter(d => d.shell && !S.decor[d.id]); if (free.length) { const d = pick(E, free); S.decor[d.id] = { tank: '' }; return { k: 'decor', name: d.name }; } }
  const n = 15 + Math.floor(E.rand() * 40); S.shell += n;
  return { k: 'shell', n };
}

// ---------- sinh sản ----------
const rollGene = (E, lo, hi) => { const a = clamp(lo - 1, 1, 5), b = clamp(hi + 1, 1, 5); return a + Math.floor(E.rand() * (b - a + 1)); };
function rollKid(E, sp, a, b, opt = {}) {
  const gene = [0, 1, 2, 3].map(i => (a ? rollGene(E, Math.min(a.gene[i], b.gene[i]), Math.max(a.gene[i], b.gene[i])) : 1 + Math.floor(E.rand() * 5)));
  const kid = { sp, gene, color: E.rand() < (opt.mut ?? .05) ? 1 : 0, buffs: [null, null, null] };
  for (const lock of opt.locks || []) {
    const p = lock.from === 'b' ? b : a;
    if (lock.k === 'gene') kid.gene[lock.i] = p.gene[lock.i];
    else if (lock.k === 'color') kid.color = p.color;
    else if (lock.k === 'buff') kid.buffs[lock.i] = p.buffs[lock.i];
  }
  if (opt.sure) kid.color = 1;
  return kid;
}
export const maxLocks = S => (S.medals.breeder ? 2 : 1);
export function breed(S, E, aId, bId, opt = {}) {
  const a = S.fish[aId], b = S.fish[bId];
  if (!a || !b || aId === bId || a.sp !== b.sp) return { err: 'Cần hai con khác nhau cùng loài' };
  if (!inTank(a) || a.tank !== b.tank) return { err: 'Hai con phải ở cùng một bể' };
  if (maxTankLv(S) < C.NEED.breed) return { err: 'Sinh sản mở ở bể cấp 7' };
  const tid = a.tank, t = S.tanks[tid];
  if (t.laid === E.day) return { err: 'Bể này hôm nay đã có một ổ' };
  if (opt.sure && S.genes < 1) return { err: 'Chưa có gen hiếm' };
  const jobs = jobsIn(S, tid);
  const mutV = fxValue(S, tid, 'mut'), mut = mutV ? mutV / 100 : .05;
  const n = E.rand() < (jobs.match ? .6 : .3) ? 2 : 1;
  const kids = [];
  for (let i = 0; i < n; i++) {
    const kid = rollKid(E, a.sp, a, b, { mut, sure: opt.sure, locks: (opt.locks || []).slice(0, maxLocks(S)) });
    if ((hasBuff(a, 'gene') || hasBuff(b, 'gene')) && E.rand() < .3 && !kid.buffs.some(Boolean)) kid.buffs[0] = rollBuff(E);
    kid.guest = a.guest || b.guest;
    kids.push(kid);
  }
  if (opt.sure) S.genes--;
  let days = 2;
  if (tid === 'mangrove') days = 1;
  if (jobs.nanny && days > 1) days = 1;
  t.laid = E.day;
  for (const p of [a, b]) if (hasBuff(p, 'gene')) p.rest = addDay(E.day, 1);
  S.eggs.push({ id: newId(E), tank: tid, sp: a.sp, due: addDay(E.day, days), kids });
  note(S, E, `🥚 ${fishName(a)} và ${fishName(b)} đẻ một ổ trứng.`);
  return { n, days };
}
export function hatch(S, E) {
  const born = [];
  for (const egg of [...S.eggs]) {
    if (egg.due > E.day) continue;
    S.eggs.splice(S.eggs.indexOf(egg), 1);
    for (const kid of egg.kids) {
      const where = S.tanks[egg.tank] && !tankRoom(S, egg.tank, kid.sp) ? egg.tank : 'pond';
      const id = newId(E);
      S.fish[id] = makeFish(E, kid.sp, where, { gene: kid.gene, color: kid.color, buffs: kid.buffs, born: true, guest: !!kid.guest });
      bookAdd(S, E, kid.sp);
      if (kid.color) S.mutated = true;
      if (kid.gene.some(g => g >= 4)) bump(S, E, 'star4', 1, egg.tank);
      born.push(id);
      S.news.push({ k: 'born', id });
    }
    bump(S, E, 'hatch', 1, egg.tank);
    note(S, E, `🐣 Trứng ${BY_ID[egg.sp].name} đã nở ${egg.kids.length} con.`);
  }
  return born;
}

// ---------- chợ cá ----------
export function dayFactor(day, rank) { return .85 + seeded('mk:' + day + rank)() * .3; }
export function marketScore(S, f) {
  const s = BY_ID[f.sp], rows = [
    ['Số ngày nuôi', Math.round(30 * Math.min(1, f.days / C.DAYS_NEED[s.rank])), 30], ['Cấp', Math.round(25 * f.lv / maxLv(f)), 25],
    ['Tố chất', Math.round(20 * (f.gene.reduce((a, b) => a + b, 0) - 4) / 16), 20], ['Tim', f.hearts, 10],
    ['Trò đã học', Math.round(5 * f.tricks.length / 3), 5], ['Buff', Math.round(5 * f.buffs.filter(Boolean).length / 3), 5], ['Màu đột biến', f.color ? 5 : 0, 5],
  ];
  return { rows, total: rows.reduce((n, r) => n + r[1], 0) };
}
export function marketPrice(S, f, day) {
  const s = BY_ID[f.sp], band = C.PRICE_BAND[s.rank];
  if (!band) return 0;
  const raw = band[0] + (band[1] - band[0]) * marketScore(S, f).total / 100;
  let p = clamp(Math.round(raw * dayFactor(day, s.rank)), band[0], band[1]);
  if (f.born) p = Math.round(p / 2);
  return p;
}
export function sellable(f) { return !!f && !f.guest && !'EL'.includes(BY_ID[f.sp].rank) && f.tank !== 'album'; }
export function sell(S, E, id) {
  const f = S.fish[id];
  if (!sellable(f)) return { err: 'Con này không bán được' };
  if (maxTankLv(S) < C.NEED.market) return { err: 'Chợ cá mở ở bể cấp 6' };
  if (S.sold.d !== E.day) S.sold = { d: E.day, n: 0 };
  if (S.sold.n >= 5) return { err: 'Hôm nay đã bán đủ 5 con' };
  const price = marketPrice(S, f, E.day), high = dayFactor(E.day, BY_ID[f.sp].rank) >= 1.08;
  S.sold.n++; S.shell += price;
  note(S, E, `💰 Bán ${fishName(f)} được ${price} vỏ sò.`);
  removeFish(S, id);
  bump(S, E, 'sell'); if (high) bump(S, E, 'sell_high');
  return { price };
}

// ---------- khách đặt ----------
const GUESTS = ['Cô Mây', 'Chú Bảy', 'Bé Na', 'Anh Phi công', 'Chị Tiếp viên', 'Ông Lái đò', 'Bà Năm', 'Cậu Tí', 'Nhà khoa học', 'Đầu bếp Lý', 'Cô giáo Hạ', 'Lame hàng xóm'];
export function newOrder(S, E) {
  const trusted = !!S.medals.trusted, r = E.rand();
  const rank = r < (trusted ? .12 : .04) && S.stats.delivered >= 5 ? 'R' : r < .4 ? 'U' : 'C';
  const own = fishList(S).filter(f => BY_ID[f.sp].rank === rank);
  const kinds = ['none', 'color', 'size', 'stat'];
  if (maxTankLv(S) >= C.NEED.trick) kinds.push('trick');
  const k = pick(E, kinds), o = { id: newId(E), who: pick(E, GUESTS), rank, k };
  if (k === 'color') o.v = colorName(pick(E, SPECIES.filter(s => s.rank === rank)));
  if (k === 'size') o.v = 1 + Math.floor(E.rand() * 2);
  if (k === 'stat') { o.i = Math.floor(E.rand() * 4); o.v = Math.round(C.RANK_CAP[rank] * ((trusted ? .5 : .35) + E.rand() * .15)); }
  if (k === 'trick') o.v = own.flatMap(f => f.tricks)[0] || pick(E, C.TRICKS.filter(t => t.hearts <= 5)).id;
  let pay = C.ORDER_PAY[rank];
  if (k === 'trick') pay *= 1.35; else if (k === 'stat') pay *= 1.15; else if (k !== 'none') pay *= 1.08;
  if (trusted) pay *= 1.2;
  o.pay = Math.round(pay);
  return o;
}
export const orderSlots = S => 5 + (Object.keys(S.tanks).some(t => jobsIn(S, t).post) ? 1 : 0);
export function ensureOrders(S, E) {
  if (maxTankLv(S) < C.NEED.order) return;
  S.orders = S.orders.filter((o, i) => i < orderSlots(S) || !o.wait); // đơn thêm bị bỏ qua mà không còn người đưa thư thì không quay lại
  while (S.orders.length < orderSlots(S)) S.orders.push(newOrder(S, E));
  S.orders.forEach((o, i) => { if (o.wait && o.wait <= E.now) S.orders[i] = newOrder(S, E); });
}
export function orderText(o) {
  const base = `một con cá hạng ${RANK_NAME[o.rank]}`;
  if (o.k === 'color') return `${base} màu ${o.v}`;
  if (o.k === 'size') return `${base} cỡ ${STAGE_NAME[o.v]} trở lên`;
  if (o.k === 'stat') return `${base} có ${['Tốc độ', 'Sức bền', 'Bứt phá', 'Khéo léo'][o.i]} từ ${o.v}`;
  if (o.k === 'trick') return `${base} biết trò “${C.TRICK[o.v].name}”`;
  return base + ' bất kỳ';
}
export function fitsOrder(S, o, id) {
  const f = S.fish[id];
  if (!sellable(f) || BY_ID[f.sp].rank !== o.rank) return false;
  if (o.k === 'color') return colorName(BY_ID[f.sp]) === o.v;
  if (o.k === 'size') return stage(f) >= o.v;
  if (o.k === 'stat') return baseStats(f)[o.i] >= o.v;
  if (o.k === 'trick') return f.tricks.includes(o.v);
  return true;
}
export function orderPay(S, o, id) {
  const f = S.fish[id];
  let k = 1;
  if (f) {
    const tid = inTank(f) ? f.tank : f.lastTank;
    if (inTank(f)) { k += fxValue(S, f.tank, 'order') / 100 + fxValue(S, f.tank, 'shell') / 100; if (jobsIn(S, f.tank).model) k += .1; }
    if (tid === 'reef' && f.tank === 'reef') k += .25;
    if (hasBuff(f, 'lucky')) k += .15;
    if (hasTrick(f, 'jump')) k += .2;
    if (f.tricks.length) k += .05 * f.tricks.length;
    if (inTank(f) && legOf(S, f.tank) === 'dragonpalace') k *= 1.5;
  }
  return Math.round(o.pay * k);
}
export function deliver(S, E, oid, id) {
  const i = S.orders.findIndex(o => o.id === oid), o = S.orders[i];
  if (!o || o.wait || !fitsOrder(S, o, id)) return { err: 'Con này chưa đúng yêu cầu' };
  const pay = orderPay(S, o, id), f = S.fish[id];
  S.shell += pay; S.stats.delivered++;
  note(S, E, `📦 Giao ${fishName(f)} cho ${o.who}, nhận ${pay} vỏ sò.`);
  if (f.tricks.length) bump(S, E, 'order_trick');
  removeFish(S, id);
  if (S.orders.length > orderSlots(S)) S.orders.splice(i, 1); else S.orders[i] = newOrder(S, E); // thôi nghề Đưa thư: đơn thêm làm xong thì hết
  bump(S, E, 'order');
  checkMedals(S, E);
  return { pay };
}
export function rejectOrder(S, E, oid) { const o = S.orders.find(x => x.id === oid); if (o) o.wait = E.now + 30 * 60000; }
export function swapOrder(S, E, oid) {
  const i = S.orders.findIndex(o => o.id === oid);
  if (i < 0) return 'Không có đơn';
  if (S.swaps.d !== E.day) S.swaps = { d: E.day, n: 0 };
  if (S.swaps.n >= 5) return 'Hôm nay đã đổi đủ 5 đơn';
  if (!payShell(S, 30)) return 'Cần 30 vỏ sò';
  S.swaps.n++; S.orders[i] = newOrder(S, E);
  return '';
}
export function haggle(S, E, oid) {
  const o = S.orders.find(x => x.id === oid);
  if (!o || o.wait || o.haggled) return { err: 'Đơn này đã trả giá rồi' };
  o.haggled = true;
  if (E.rand() < .55) { o.pay = Math.round(o.pay * 1.2); bump(S, E, 'haggle'); return { ok: true }; }
  o.wait = E.now + 30 * 60000;
  return { ok: false };
}

// ---------- buff ----------
export function rollBuff(E) {
  if (E.rand() < .1) return { k: 'special', id: pick(E, C.SPECIAL_BUFFS).id };
  let r = E.rand() * 100, lv = C.STAT_BUFF[0];
  for (const x of C.STAT_BUFF) { if (r < x.w) { lv = x; break; } r -= x.w; }
  const ui = Math.floor(E.rand() * 4), di = (ui + 1 + Math.floor(E.rand() * 3)) % 4;
  return { k: 'stat', ui, di, up: lv.up, down: lv.down };
}
export const buffText = b => (!b ? '(trống)' : b.k === 'special' ? `★ ${C.BUFF[b.id].name}` : `+${b.up} ${['Tốc độ', 'Sức bền', 'Bứt phá', 'Khéo léo'][b.ui]}, −${b.down} ${['Tốc độ', 'Sức bền', 'Bứt phá', 'Khéo léo'][b.di]}`);
export function rollPrice(f, lock) { return C.ROLL_PRICE[BY_ID[f.sp].rank] + (lock >= 0 ? C.LOCK_BUFF : 0); }
export function roll(S, E, id, lock = -1, pay = 'shell') {
  const f = S.fish[id];
  if (!f || !atMax(f)) return { err: 'Cá phải đạt cấp tối đa' };
  if (pay === 'ticket') { if (S.tickets < 1) return { err: 'Chưa có vé quay' }; if (lock >= 0 && !payShell(S, C.LOCK_BUFF)) return { err: 'Cần 100 vỏ sò để khóa ô' }; S.tickets--; }
  else if (pay === 'common') { if (BY_ID[f.sp].rank !== 'C' || S.common < 1) return { err: 'Vé Ao làng chỉ dùng cho cá Thường' }; if (lock >= 0 && !payShell(S, C.LOCK_BUFF)) return { err: 'Cần 100 vỏ sò để khóa ô' }; S.common--; }
  else if (!payShell(S, rollPrice(f, lock))) return { err: 'Chưa đủ vỏ sò' };
  const next = [0, 1, 2].map(i => (i === lock ? f.buffs[i] : rollBuff(E)));
  bump(S, E, 'roll');
  return { next };
}
export function keepRoll(S, id, next) { if (S.fish[id]) S.fish[id].buffs = next; }

// ---------- trò, luyện ----------
export function canTeach(S, id, trick) {
  const f = S.fish[id], t = C.TRICK[trick];
  if (!f || !inTank(f)) return 'Cá phải đang ở trong bể';
  if (maxTankLv(S) < C.NEED.trick) return 'Học trò mở ở bể cấp 4';
  if (f.tricks.includes(trick)) return 'Cá đã biết trò này';
  if (f.hearts < t.hearts) return `Cần ${t.hearts} tim`;
  if (f.tricks.length >= 3) return 'Mỗi con tối đa 3 trò: quên bớt một trò trước';
  if (S.shell < C.trickFee(t)) return `Cần ${C.trickFee(t)} vỏ sò`;
  return '';
}
export function teach(S, E, id, trick, success) {
  const err = canTeach(S, id, trick);
  if (err) return err;
  S.shell -= C.trickFee(C.TRICK[trick]);
  if (success) { S.fish[id].tricks.push(trick); bump(S, E, 'teach'); note(S, E, `🎓 ${fishName(S.fish[id])} học được trò “${C.TRICK[trick].name}”.`); }
  return '';
}
export const forget = (S, id, trick) => { const f = S.fish[id]; if (f) f.tricks = f.tricks.filter(x => x !== trick); };
export function train(S, E, id, score) { // score 0..3
  const f = S.fish[id];
  if (!f || !inTank(f)) return { err: 'Cá phải đang ở trong bể' };
  refreshSta(S, id, E);
  if (f.sta < 10) return { err: 'Cá mệt quá, cho ăn hoặc để mai' };
  f.sta -= 10;
  const k = 1 + fxValue(S, f.tank, 'train') / 100 + (jobsIn(S, f.tank).coach ? .15 : 0);
  const xp = Math.round(20 * k * (.4 + .2 * score));
  const up = gainXp(S, E, id, xp);
  return { xp, up };
}

// ---------- bể ----------
export function buyTank(S, E, tid) {
  const t = C.TANK[tid];
  if (!t || S.tanks[tid]) return 'Đã có bể này';
  const miss = missing(S, E, TANK_CONDS[tid], S.cur);
  if (miss.length) return need(miss);
  if (!spend(S, E, t.price, 'tank')) return 'Chưa đủ xu';
  S.tanks[tid] = newTank(E.day);
  note(S, E, `🫙 Mở bể ${t.name}.`);
  return '';
}
export function upgradeTank(S, tid) {
  const t = S.tanks[tid];
  if (!t || t.cap >= C.CAPS.length - 1) return 'Bể đã rộng nhất';
  const price = C.CAP_PRICE[t.cap + 1];
  if (!payShell(S, price)) return `Cần ${price} vỏ sò`;
  t.cap++;
  return '';
}
export function setLook(S, tid, kind, i, E) { // kind: bg | sub | frame
  const t = S.tanks[tid], price = { bg: C.BG_PRICE, sub: C.SUB_PRICE, frame: C.FRAME_PRICE }[kind][i], own = t[kind + 's'];
  if (!own.includes(i)) { if (E) { const n = lookNeed(E, kind, i); if (!n.ok) return `Cần ${n.want} món thường ngăn ${n.sub} (đang có ${n.own})`; } if (!payShell(S, price)) return `Cần ${price} vỏ sò`; own.push(i); }
  t[kind] = i;
  return '';
}
export function buyDecor(S, E, did) {
  const d = DECOR_ID[did];
  if (!d || S.decor[did]) return 'Đã có món này';
  const miss = missing(S, E, d.conds, S.cur);
  if (miss.length) return need(miss);
  if (d.shell) { if (!payShell(S, d.price)) return `Cần ${d.price} vỏ sò`; }
  else if (!spend(S, E, d.price, did)) return 'Chưa đủ xu';
  S.decor[did] = { tank: '' };
  return '';
}
export function placeDecor(S, E, did, tid, x) {
  const d = DECOR_ID[did], t = S.tanks[tid];
  if (!d || !S.decor[did] || !t) return 'Chưa có món này';
  const moved = S.decor[did].tank && S.decor[did].tank !== tid;
  const already = t.decor.find(p => p.id === did);
  if (already) { already.x = x ?? already.x; bump(S, E, 'decoMove', 1, tid); return ''; }
  if (d.leg && legOf(S, tid)) return 'Mỗi bể chỉ đặt 1 món Huyền thoại';
  if (d.fx && effectCount(S, tid) >= C.decorSlots(t.lv)) return `Bể cấp ${t.lv} chỉ có ${C.decorSlots(t.lv)} ô tác dụng`;
  if (d.pretty && t.decor.filter(p => DECOR_ID[p.id].pretty).length >= PRETTY_MAX) return `Mỗi bể bày tối đa ${PRETTY_MAX} món để đẹp`;
  if (moved) removeDecor(S, did);
  t.decor.push({ id: did, x: x ?? .1 + E.rand() * .8, flip: 0 });
  S.decor[did].tank = tid;
  return '';
}
export function removeDecor(S, did) {
  const tid = S.decor[did]?.tank;
  if (tid && S.tanks[tid]) S.tanks[tid].decor = S.tanks[tid].decor.filter(p => p.id !== did);
  if (S.decor[did]) S.decor[did].tank = '';
}
export function buyAid(S, id) { if (!payShell(S, C.AID[id].price)) return 'Chưa đủ vỏ sò'; S.aids[id] = (S.aids[id] || 0) + 1; return ''; }
export function buyTrail(S, id, E) {
  const t = C.TRAIL[id];
  if (S.trails[id]) return 'Đã có';
  if (E) { const miss = missing(S, E, TRAIL_CONDS[id], S.cur); if (miss.length) return need(miss); }
  if (id === 'galaxy' && !Object.values(S.fish).some(f => BY_ID[f.sp].rank === 'L' && f.guest)) return 'Cần đã thu nạp một cá Huyền thoại';
  if (!payShell(S, t.price)) return `Cần ${t.price} vỏ sò`;
  S.trails[id] = true;
  return '';
}
export function setTrail(S, fishId, trail) {
  const f = S.fish[fishId];
  if (!f || !inTank(f)) return 'Cá phải đang ở trong bể';
  const t = S.tanks[f.tank];
  if (!trail) { f.trail = ''; t.trails = t.trails.filter(x => x !== fishId); return ''; }
  if (!t.trails.includes(fishId) && t.trails.length >= C.trailSlots(t.lv)) return `Bể cấp ${t.lv} chỉ hiện hiệu ứng cho ${C.trailSlots(t.lv)} con`;
  for (const o of Object.values(S.fish)) if (o !== f && o.trail === trail) o.trail = ''; // mỗi hiệu ứng gắn một con
  for (const tk of Object.values(S.tanks)) tk.trails = tk.trails.filter(x => x === fishId || S.fish[x]?.trail);
  f.trail = trail;
  if (!t.trails.includes(fishId)) t.trails.push(fishId);
  return '';
}

// ---------- cá ghé thăm ----------
export function visitChance(S, tid) {
  const bone = legOf(S, tid) === 'whalebones';
  return { epic: Math.max(fxValue(S, tid, 'epic') || 4, bone ? 8 : 0) / 100, legend: Math.max(fxValue(S, tid, 'legend') || .8, bone ? 1.5 : 0) / 100 };
}

// ---------- sở thích của khách: bể, món trang trí, giờ (chỉ quyết con nào đến) ----------
// loài thêm sau xếp cuối, để sở thích của khách cũ không đổi
const GUEST_SPECIES = SPECIES.filter(s => s.rank === 'E' || s.rank === 'L').sort((a, b) => !!a.added - !!b.added), FX_KEYS = Object.keys(FX);
export const favFx = sp => FX_KEYS[(GUEST_SPECIES.findIndex(s => s.id === sp) * 5) % FX_KEYS.length];
export function guestLikes(sp) {
  const s = BY_ID[sp], tanks = C.TANKS.filter(t => s.env.includes(t.env)).map(t => t.name);
  const things = DECOR.filter(d => d.fx === favFx(sp)).slice(0, 2).map(d => d.name);
  return `${tanks.length ? `bể ${tanks.join(', ')} · ` : ''}đồ ${things.join(' hoặc ')}${s.night ? ' · buổi tối' : ''}`;
}

// ---------- mùa lễ ----------
export const SEASONS = { tet: '🧧 Đang mùa Tết', midautumn: '🏮 Đang mùa Trung thu', halloween: '🎃 Đang mùa Halloween', noel: '🎄 Đang mùa Giáng sinh' };
export function seasonOf(day) {
  const [, m, d] = day.split('-').map(Number);
  let lm = 0, ld = 0;
  try { for (const p of new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(day + 'T12:00:00Z'))) { if (p.type === 'month') lm = parseInt(p.value, 10); if (p.type === 'day') ld = +p.value; } } catch { /* máy không có âm lịch */ }
  if ((lm === 12 && ld >= 23) || (lm === 1 && ld <= 15)) return 'tet';
  if (lm === 8 && ld <= 16) return 'midautumn';
  if (m === 10 && d >= 24) return 'halloween';
  if (m === 12 && d >= 15) return 'noel';
  return '';
}
function visitorPool(S, E, rank, tid) {
  // mồi rải hôm qua còn tác dụng: khách được quay ngay lúc mở bể, trước khi kịp cho ăn
  const env = C.TANK[tid].env, night = E.hour >= 18 || E.hour < 6, bait = S.bait && dayDiff(S.bait.d, E.day) <= 1 ? S.bait : null;
  const out = [];
  for (const s of SPECIES) {
    if (s.rank !== rank || S.guests[s.id] || S.bonds[s.id]) continue;
    let w = s.env.includes(env) ? 3 : 1;
    if (night && s.night) w += 2;
    if (bait?.env && s.env.includes(bait.env)) w += 4;
    if (S.tanks[tid].decor.some(p => DECOR_ID[p.id]?.fx === favFx(s.id))) w += 3;
    for (let i = 0; i < w; i++) out.push(s);
  }
  return out;
}
export function rollVisit(S, E, tid) { // cả ngày chỉ quay một lần, lúc mở bể đầu tiên
  if (S.visitDay === E.day) return null;
  S.visitDay = E.day;
  const p = visitChance(S, tid), r = E.rand();
  const rank = r < p.legend ? 'L' : r < p.legend + p.epic ? 'E' : '';
  if (!rank) return null;
  let sp = null, partner = false;
  if (S.seek[rank] && E.rand() < .6) { sp = BY_ID[S.seek[rank]]; partner = true; }
  else { const pool = visitorPool(S, E, rank, tid); if (pool.length) sp = pick(E, pool); }
  if (!sp) return null;
  const secs = (rank === 'E' ? 60 : 30) * (tid === 'ocean' ? 2 : 1);
  S.visit = { sp: sp.id, tank: tid, secs, partner, d: E.day, until: E.now + secs * 1000, shot: false };
  return S.visit;
}
export const BOND = {
  E: [['feedTank', 4, 'Cho bể ăn 4 lần'], ['pet', 6, 'Vuốt ve cá 6 lần'], ['win', 4, 'Thắng 4 trận'], ['moss', 2, 'Lau rêu 2 lần'], ['decoPlay', 8, 'Chơi với trang trí 8 lần']],
  L: [['feedTank', 7, 'Cho bể ăn 7 lần'], ['win', 8, 'Thắng 8 trận'], ['pet', 12, 'Vuốt ve cá 12 lần'], ['quick', 6, 'Xong 6 nhiệm vụ nhanh'], ['daily', 6, 'Xong 6 nhiệm vụ ngày']],
};
export function photoGuest(S, E) {
  const v = S.visit;
  if (!v || v.shot || E.now > v.until) return null;
  v.shot = true; S.tickets++;
  if (v.partner) {
    delete S.seek[BY_ID[v.sp].rank];
    joinGuest(S, E, v.sp, v.tank);
    return { joined: true };
  }
  const rank = BY_ID[v.sp].rank, rnd = seeded('bond:' + v.sp + E.day), pool = [...BOND[rank]], steps = [];
  for (let i = 0; i < (rank === 'L' ? 3 : 1); i++) steps.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  S.bonds[v.sp] = { tank: v.tank, i: 0, n: 0, steps };
  note(S, E, `📸 Chụp được ${BY_ID[v.sp].name} ghé thăm.`);
  return { bond: true };
}
function joinGuest(S, E, sp, tid) {
  const where = S.tanks[tid] && !tankRoom(S, tid, sp) ? tid : 'pond';
  const id = newId(E);
  S.fish[id] = makeFish(E, sp, where, { guest: true });
  S.guests[sp] = E.day; delete S.bonds[sp];
  bookAdd(S, E, sp);
  bookReward(S, E);
  note(S, E, `🤝 ${BY_ID[sp].name} ở lại với bạn.`);
  S.news.push({ k: 'join', id });
  checkMedals(S, E);
  return id;
}

// ---------- nhiệm vụ ----------
// việc có làm được không (với những gì đang có): chỉ giao việc làm được, khỏi kẹt
// n = số đếm cần, days = còn bao nhiêu ngày để làm (việc ngày: 1, việc tuần: 7)
export function canDo(S, ev, E, n = 1, days = 1) {
  const fs = Object.entries(S.fish).filter(([, f]) => inTank(f)), lv = maxTankLv(S), has = fs.length > 0, tanks = Object.entries(S.tanks);
  const decor = tanks.reduce((n, [, t]) => n + t.decor.length, 0), some = test => fs.some(([id, f]) => test(f, id));
  const racing = lv >= 3 && has, pair = () => some((a, i) => some((b, j) => i !== j && a.sp === b.sp && a.tank === b.tank));
  const sellable_ = fs.filter(([, f]) => sellable(f)).length;
  const fedTanks = tanks.filter(([tid]) => fishList(S, tid).length).length;
  switch (ev) {
    case 'feedTank': return fedTanks * days >= n; // mỗi bể tính một lần mỗi ngày
    case 'feedFish': return fs.length * days >= n;
    case 'quick': return lv >= 2;
    case 'feedTank_any': case 'hand': case 'nohunger': case 'pet': case 'ball': case 'toy': case 'circle':
    case 'follow': case 'torch': case 'flip': case 'card': case 'clap': case 'whistle': return has;
    case 'mirror': return some(f => f.sp === 'betta');
    case 'decoMove': case 'decoPlay': return decor > 0;
    case 'moss': return tanks.some(([tid]) => fishList(S, tid).length && mossLevel(S, E, tid) > 0);
    case 'home': return Object.values(S.fish).some(f => f.tank !== 'album' && tanks.some(([tid]) => tid !== f.tank && BY_ID[f.sp].env.includes(C.TANK[tid].env)) && !BY_ID[f.sp].env.includes(C.TANK[f.tank]?.env));
    case 'race': case 'win': case 'win_late': case 'win_low': case 'streak': return racing;
    case 'win_weeds': return racing && !!S.medals[C.TRACK.weeds?.medal];
    case 'aid': return racing && Object.values(S.aids).some(n => n > 0);
    case 'win_relay': return fs.length >= 3 && C.LEAGUES.some(l => l.relay && lv >= l.lv && (!l.medal || S.medals[l.medal]));
    case 'win_boss': return racing && Object.values(S.leagues).some(l => l.wins === 9);
    case 'teach': return lv >= C.NEED.trick && some(f => f.hearts >= 3);
    case 'call': return some(f => f.tricks.includes('knock'));
    case 'show': return some(f => f.tricks.length > 0);
    case 'order': case 'haggle': return lv >= C.NEED.order && has;
    case 'order_trick': return lv >= C.NEED.order && some(f => f.tricks.length > 0);
    case 'sell': return lv >= C.NEED.market && sellable_ >= 3;
    case 'sell_high': return lv >= C.NEED.market && sellable_ >= 1;
    case 'hatch': case 'name_baby': case 'star4': return S.eggs.length > 0 || (lv >= C.NEED.breed && pair());
    case 'team': return some((f, id) => canWork(S, id));
    case 'pick': return tanks.some(([tid]) => jobsIn(S, tid).picker);
    case 'roll': return some(f => atMax(f));
    default: return true; // gõ kính, bong bóng, khuấy nước, chụp ảnh, việc đếm chung
  }
}
export const dailyTier = lv => [...C.DAILY_TIERS].reverse().find(t => lv >= t[0]);
export function ensureQuests(S, E) {
  const lv = maxTankLv(S);
  if (!S.daily || S.daily.d !== E.day) {
    const [, given, choose, pay] = dailyTier(lv);
    S.daily = { d: E.day, list: [], given, want: choose, choose, pay, chest: false };
  }
  // giao việc làm được; mua thêm cá, đồ trong ngày thì có thêm việc (việc đã giao giữ nguyên)
  const D = S.daily, rnd = seeded('q:' + E.day), bag = [...C.QUESTS], count = {};
  for (const q of D.list) { const g = questDef(q.id)?.group; count[g] = (count[g] || 0) + 1; }
  while (bag.length) {
    const q = bag.splice(Math.floor(rnd() * bag.length), 1)[0];
    if (D.list.length >= (D.given ||= dailyTier(lv)[1])) break;
    if (lv < C.QUEST_GROUPS[q.group][0] || (count[q.group] || 0) >= 2 || D.list.some(x => x.id === q.id) || !canDo(S, q.ev, E, q.id === 'feed2' || q.ev === 'feedFish' ? q.n : 1)) continue;
    count[q.group] = (count[q.group] || 0) + 1;
    D.list.push({ id: q.id, p: 0, got: false });
  }
  D.choose = Math.max(1, Math.min(D.want ||= D.choose, D.list.length));
  const wk = weekKey(E.day);
  if (!S.weekly || S.weekly.w !== wk) S.weekly = { w: wk, list: [] };
  const wr = seeded('w:' + wk), wbag = [...C.WEEKLY];
  while (wbag.length && S.weekly.list.length < 3) {
    const q = wbag.splice(Math.floor(wr() * wbag.length), 1)[0];
    if (!S.weekly.list.some(x => x.id === q.id) && canDo(S, q.ev, E, q.ev === 'feedTank' ? q.n : 1, 7)) S.weekly.list.push({ id: q.id, p: 0, got: false });
  }
  if (lv >= 2 && (!S.quick || (!S.quick.p && !canDo(S, questDef(S.quick.id)?.ev, E)))) S.quick = { id: nextQuick(S, E), p: 0, at: S.quick?.at };
}
function nextQuick(S, E) {
  const can = C.QUICK.filter(q => q.id !== S.quick?.id && canDo(S, q.ev, E));
  return can[Math.floor(E.rand() * can.length)].id; // gõ kính, bong bóng, khuấy nước lúc nào cũng làm được
}
const questDef = id => C.QUESTS.find(q => q.id === id) || C.WEEKLY.find(q => q.id === id) || C.QUICK.find(q => q.id === id);
export { questDef };
export function tankQuest(S, tid) { // một nhiệm vụ ngày / tuần xong được tính cho bể đang mở
  const t = S.tanks[tid];
  if (!t || t.lv >= 20) return false;
  t.qp++;
  if (t.qp < t.lv * 2) return false;
  t.qp = 0; t.lv++;
  S.news.push({ k: 'tanklv', tank: tid, lv: t.lv });
  return true;
}
// một sự kiện vừa xảy ra: cộng tiến độ nhiệm vụ và kết thân
// việc nhanh: xong một việc thì nghỉ 3 phút mới có việc mới, khỏi chạm liên tục cày vỏ sò
export const QUICK_REST = 3 * 60000;
export const quickResting = (S, E) => (S.quick?.at || 0) > E.now;
export function bump(S, E, ev, n = 1, tid) {
  const tank = tid || S.cur;
  for (const q of S.daily?.list || []) if (questDef(q.id)?.ev === ev) q.p = Math.min(questDef(q.id).n, q.p + n);
  for (const q of S.weekly?.list || []) if (questDef(q.id)?.ev === ev) q.p = Math.min(questDef(q.id).n, q.p + n);
  if (S.quick && !quickResting(S, E) && questDef(S.quick.id)?.ev === ev) {
    S.quick.p += n;
    if (S.quick.p >= questDef(S.quick.id).n) {
      S.shell += 10; S.news.push({ k: 'quick', text: questDef(S.quick.id).text });
      S.quick = { id: nextQuick(S, E), p: 0, at: E.now + QUICK_REST };
      bump(S, E, 'quick', 1, tank);
    }
  }
  for (const [sp, b] of Object.entries(S.bonds)) {
    const step = b.steps[b.i];
    if (step && step[0] === ev) {
      b.n += n;
      if (b.n >= step[1]) { b.i++; b.n = 0; if (b.i >= b.steps.length) joinGuest(S, E, sp, b.tank); else S.news.push({ k: 'bond', sp }); }
    }
  }
}
export const claimedDaily = S => (S.daily?.list || []).filter(q => q.got).length;
// số phần thưởng đang chờ nhận (việc ngày chỉ tính đến đủ số được chọn)
// bể nên sang để làm việc này (giữ bể đang xem nếu làm được ngay tại đó)
export function tankFor(S, E, ev) {
  const list = tid => fishList(S, tid);
  const fits = {
    feedTank: t => list(t).some(f => f.fedDay !== E.day), moss: t => list(t).length > 0 && mossLevel(S, E, t) > 0,
    mirror: t => list(t).some(f => f.sp === 'betta'), call: t => list(t).some(f => f.tricks.includes('knock')),
  };
  fits.feedFish = fits.nohunger = fits.feedTank;
  if (['hand', 'ball', 'torch', 'follow', 'toy', 'circle', 'pet', 'flip', 'card', 'clap', 'whistle', 'feedTank_any'].includes(ev)) fits[ev] = t => list(t).length > 0;
  const ok = fits[ev];
  return !ok || ok(S.cur) ? S.cur : Object.keys(S.tanks).find(ok) || S.cur;
}
export function claimable(S) {
  const done = set => (set?.list || []).filter(q => !q.got && q.p >= questDef(q.id).n).length;
  return done(S.weekly) + (S.daily ? done(S.daily) : 0);
}
export function claimAll(S, E) {
  let pay = 0, chest = 0;
  for (const kind of ['daily', 'weekly']) (S[kind]?.list || []).forEach((_, i) => { const r = claim(S, E, kind, i); if (!r.err) { pay += r.pay; chest += r.chest; } });
  return pay ? { pay, chest } : { err: 'Chưa có việc nào xong' };
}

export function claim(S, E, kind, i) {
  const set = kind === 'weekly' ? S.weekly : S.daily, q = set?.list[i];
  if (!q || q.got || q.p < questDef(q.id).n) return { err: 'Chưa xong' };
  const counts = kind === 'weekly' || claimedDaily(S) < S.daily.choose; // làm hết mọi việc đều được nhận; chỉ ${choose} việc đầu mỗi ngày tính lên cấp bể
  q.got = true;
  const pay = kind === 'weekly' ? 200 : S.daily.pay;
  S.shell += pay; S.stats.quests++;
  if (counts) tankQuest(S, S.cur);
  bump(S, E, kind === 'weekly' ? 'weekly' : 'daily');
  let chest = 0;
  if (kind === 'daily' && !S.daily.chest && claimedDaily(S) >= S.daily.choose) { S.daily.chest = true; chest = S.daily.pay * 2; S.shell += chest; S.tickets += S.daily.choose >= 5 ? 1 : 0; }
  checkMedals(S, E);
  return { pay, chest };
}

// ---------- huy chương ----------
export function checkMedals(S, E) {
  const got = [];
  const give = id => { if (!S.medals[id]) { S.medals[id] = E.day; got.push(id); if (id === 'speed') S.tickets++; S.news.push({ k: 'medal', id }); note(S, E, `🏅 Huy chương “${C.MEDALS.find(m => m.id === id).name}”.`); } };
  if ((S.leagues.pond?.total || 0) >= 10) give('pondace');
  if (Object.values(S.fish).some(f => baseStats(f)[0] >= 70)) give('speed');
  if (S.mutated) give('breeder');
  if (S.stats.delivered >= 20) give('trusted');
  if (Object.values(S.fish).some(f => f.guest && !f.born && BY_ID[f.sp].rank === 'E')) give('friend');
  return got;
}
