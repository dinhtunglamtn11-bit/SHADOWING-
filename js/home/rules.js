// HOME: luật chơi thuần (không đụng giao diện, không ghi dữ liệu). E = môi trường:
// { day, rand(), coins(), days, streak, words, todaySec, studySec }
import * as D from './data.js';
import * as X from './extras.js';

export const VERSION = 1;
export const newState = day => ({
  v: VERSION, t: 0, since: day, spent: {}, income: {}, drops: { used: 0, bonus: 3, from: null },
  plotCount: D.PLOT_START, plots: {}, trees: {}, inv: {}, tools: {}, cooked: {}, book: {}, furn: {},
  pets: [], petSlots: 1, friends: {}, gifts: [], orders: [], orderIn: 120, ready: 0, talk: {}, daily: {},
  fest: {}, keeps: {}, cups: {}, read: {}, film: 0, party: '', snaps: [],
});
export function repair(s, day) {
  for (const [k, v] of Object.entries(newState(day))) if (s[k] === undefined) s[k] = v;
  return s;
}

const add = (o, k, n) => { o[k] = (o[k] || 0) + n; if (!o[k]) delete o[k]; };
export const have = (S, k) => S.inv[k] || 0;
export const give = (S, k, n = 1) => add(S.inv, k, n);
export const earn = (S, key, n) => { if (n > 0) add(S.income, key, Math.round(n)); };
export function pay(S, E, key, n) {
  if (E.coins() < n) return false;
  add(S.spent, key, n);
  return true;
}
const poor = n => `Cần ${n} xu.`;

// ---------- ngày ----------
export const dayNo = day => Math.floor(Date.parse(day + 'T00:00:00Z') / 864e5);
export const weekDay = day => new Date(day + 'T00:00:00Z').getUTCDay(); // 0 = Chủ nhật
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const rainy = day => weekDay(day) === 4 || hash('mua' + day) % 100 < 12;
export const fair = day => weekDay(day) === 0 || weekDay(day) === 6; // chợ phiên: bán +20%
export const seedSale = day => weekDay(day) === 2; // thứ Ba: hạt giảm 20%
export const seedPrice = (c, day) => (seedSale(day) ? Math.round(c.seed * .8) : c.seed);

// chuyện hôm nay, bất ngờ hiếm
export function today(S, E) {
  if (S.daily.day !== E.day) {
    S.daily = { day: E.day, event: hash('chuyen' + E.day) % D.EVENTS.length, done: false, chest: hash('hiem' + E.day + S.since) % 100 < 4, fed: 0, tip: false, perks: false };
  }
  return S.daily;
}
export function doEvent(S, E) {
  const d = today(S, E); if (d.done) return null;
  d.done = true; const n = D.EVENTS[d.event][3]; earn(S, 'event', n); return `+${n} xu`;
}
export function openChest(S, E) {
  const d = today(S, E); if (!d.chest) return null;
  d.chest = false;
  if (E.rand() < .5) { const n = 100 + Math.floor(E.rand() * 201); earn(S, 'chest', n); return `Rương lạ: +${n} xu!`; }
  const c = D.CROPS.filter(x => x.tier === 2)[Math.floor(E.rand() * 3)]; give(S, 'seed:' + c.id); return `Rương lạ: 1 hạt ${c.name}!`;
}

// ---------- giọt nước ----------
export function drops(S, E) {
  if (S.drops.from == null) S.drops.from = E.studySec;
  return Math.max(0, S.drops.bonus + Math.floor(Math.max(0, E.studySec - S.drops.from) / D.SEC_PER_DROP) - S.drops.used);
}

// ---------- vườn ----------
export function decoBuff(S) {
  return Math.min(25, Object.entries(S.furn).reduce((n, [id, f]) => n + (id.startsWith('garden:') && !f.off ? +(/\+(\d+)%/.exec(id)?.[1] || 0) : 0), 0));
}
export function starOdds(S, fert) {
    const p3 = Math.min(60, 10 + (fert ? 25 : 0) + decoBuff(S)), p1 = Math.max(10, 60 - (p3 - 10));
  return [p1, 100 - p1 - p3, p3];
}
export const rollStar = (odds, r) => (r * 100 < odds[0] ? 1 : r * 100 < odds[0] + odds[1] ? 2 : 3);
export function plant(S, E, i, cropId, fert) {
  const c = D.CROP[cropId];
  if (i >= S.plotCount || S.plots[i]) return 'Ô này chưa trồng được.';
  if (!have(S, 'seed:' + cropId)) return 'Chưa có hạt.';
  const cost = waterCost(S, c, E.day);
  if (drops(S, E) < cost) return `Cần ${cost} giọt nước. Học thêm ${cost * 2} phút là đủ.`;
  if (fert && !have(S, 'Phân bón')) return 'Hết phân bón.';
  give(S, 'seed:' + cropId, -1); if (fert) give(S, 'Phân bón', -1);
  S.drops.used += cost;
  S.plots[i] = { c: cropId, left: c.min * 60, fert: !!fert, bugs: false };
  return '';
}
// có bình tưới thì cây khát từ 2 giọt trở lên đỡ tốn 1 giọt
export const waterCost = (S, c, day) => (rainy(day) ? 0 : Math.max(1, D.dropsFor(c) - (S.tools[X.CAN] ? 1 : 0)));
export function formOf(p) { // 0 = mầm, 1..3 = hình thái
  const need = D.CROP[p.c].min * 60, done = need - p.left;
  return p.left <= 0 ? 3 : done >= need * 2 / 3 ? 2 : done >= need / 3 ? 1 : 0;
}
export function harvest(S, E, i) {
  const p = S.plots[i]; if (!p) return null;
  const form = formOf(p); if (!form) return null;
  const star = rollStar(starOdds(S, p.fert), E.rand());
  give(S, `crop:${p.c}:${form}:${star}`);
  S.book[p.c] = Math.max(S.book[p.c] || 0, star);
  delete S.plots[i];
  if (S.pets.some(x => x.breed === 'shiba') && E.rand() < .08) earn(S, 'dig', 10 + Math.floor(E.rand() * 30));
  return { id: p.c, form, star };
}
export const clearBugs = (S, i) => { const p = S.plots[i]; if (p?.bugs) { p.bugs = false; p.left = Math.max(0, p.left - 120); } };
export function buyPlot(S, E) {
  if (S.plotCount >= D.PLOT_MAX) return 'Vườn đã đủ 24 ô.';
  const price = D.plotPrice(S.plotCount);
  if (!pay(S, E, 'plot', price)) return poor(price);
  S.plotCount++; return '';
}
export function buyTree(S, E, id) {
  const t = D.TREE[id];
  if (S.trees[id]) return 'Đã có cây này.';
  if (!pay(S, E, 'tree', t.cost)) return poor(t.cost);
  S.trees[id] = { left: t.hours * 3600 }; return '';
}
export function pickTree(S, E, id) {
  const t = S.trees[id]; if (!t || t.left > 0) return null;
  const got = [];
  for (let k = 0; k < D.FRUIT_PER; k++) { const star = rollStar(starOdds(S, false), E.rand()); give(S, `fruit:${id}:${star}`); got.push(star); }
  S.book[id] = Math.max(S.book[id] || 0, ...got);
  t.left = D.TREE[id].hours * 3600; return got;
}

// ---------- thời gian đang dùng app (giây) ----------
export const bugChance = (S, grow) => grow / (S.pets.some(p => p.breed === 'vang') ? 4800 : 2400); // chó cỏ đuổi sâu: còn một nửa
export function advance(S, E, grow, order) {
  for (const p of Object.values(S.plots)) if (p.left > 0) {
    p.left = Math.max(0, p.left - grow);
    if (p.left > 0 && !p.bugs && E.rand() < bugChance(S, grow)) p.bugs = true;
  }
  for (const t of Object.values(S.trees)) t.left = Math.max(0, t.left - grow);
  for (const o of S.orders) o.left -= order;
  S.orders = S.orders.filter(o => o.left > 0);
  S.orderIn -= order;
  if (S.orderIn <= 0) { makeOrder(S, E); S.orderIn = 600; }
}

// ---------- kho và giá bán ----------
export function goods(S) { // mọi thứ bán được: { key, name, star, price, qty }
  return Object.entries(S.inv).map(([key, qty]) => {
    const [kind, a, b, c] = key.split(':');
    if (kind === 'crop') return { key, qty, id: a, name: D.CROP[a].name, star: +c, price: Math.round(D.CROP[a].sell[b - 1] * D.STAR_MULT[c]) };
    if (kind === 'fruit') return { key, qty, id: a, name: D.TREE[a].name, star: +b, price: Math.round(D.TREE[a].sell * D.STAR_MULT[b]) };
    if (kind === 'dish') return { key, qty, id: a, name: a, star: +b, price: Math.round(D.dishPrice(a) * D.STAR_MULT[b]), dish: true };
    return null;
  }).filter(Boolean);
}
export function sell(S, E, key, n = 1) {
  const g = goods(S).find(x => x.key === key); if (!g) return 0;
  n = Math.min(n, g.qty);
  const got = Math.round(g.price * n * (fair(E.day) ? 1.2 : 1));
  give(S, key, -n); earn(S, 'sell', got); return got;
}
export function buy(S, E, id, n = 1) { // đồ siêu thị, phân bón, thức ăn thú
  const price = D.PRICE[id] * n;
  if (!pay(S, E, 'shop', price)) return poor(price);
  give(S, id, n); return '';
}
export function buySeed(S, E, id, n = 1) {
  const price = seedPrice(D.CROP[id], E.day) * n;
  if (!pay(S, E, 'seed', price)) return poor(price);
  give(S, 'seed:' + id, n); return '';
}

// ---------- bếp ----------
export function buyTool(S, E, name) {
  if (S.tools[name]) return 'Đã có.';
  if (!pay(S, E, 'tool', D.TOOL_PRICE[name])) return poor(D.TOOL_PRICE[name]);
  S.tools[name] = 1; return '';
}
// các khóa kho dùng cho một nguyên liệu (sao thấp dùng trước)
const stock = (S, ing) => (D.CROP[ing] || D.TREE[ing]
  ? Object.keys(S.inv).filter(k => k.startsWith((D.CROP[ing] ? 'crop:' : 'fruit:') + ing + ':')).sort((a, b) => a.split(':').pop() - b.split(':').pop())
  : S.inv[ing] ? [ing] : []);
export function cookCheck(S, dish, tool) {
  const who = X.SECRET[dish];
  if (who && hearts(S, who) < X.SECRET_HEARTS) return `Thân với ${who} tới ${X.SECRET_HEARTS} tim mới được chỉ.`;
  if (!S.tools[tool]) return `Chưa có ${tool}.`;
  if (D.NEEDS_STOVE.includes(tool) && !S.tools['Bếp']) return 'Cần mua Bếp trước.';
  const need = {}; for (const i of D.RECIPES[dish]) need[i] = (need[i] || 0) + 1;
  const lack = Object.entries(need).filter(([i, n]) => stock(S, i).reduce((s, k) => s + S.inv[k], 0) < n).map(([i]) => D.itemName(i));
  return lack.length ? 'Thiếu: ' + lack.join(', ') : '';
}
export function takeIngredients(S, dish, tool) { // trả về sao trung bình của rau quả đã dùng (0 nếu không dùng)
  if (cookCheck(S, dish, tool)) return null;
  const stars = [];
  for (const i of D.RECIPES[dish]) { const k = stock(S, i)[0]; give(S, k, -1); if (D.CROP[i] || D.TREE[i]) stars.push(+k.split(':').pop()); }
  return stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 0;
}
export const vegBonus = avg => (avg >= 2.5 ? .06 : avg >= 1.5 ? .03 : 0);
// acc 0..1; trả về số sao (0 = hỏng)
export function finishCook(S, dish, acc, vegAvg) {
  if (acc < .3) return 0;
  const total = Math.min(1, acc + vegBonus(vegAvg)), star = total > .9 ? 3 : total >= .6 ? 2 : 1;
  give(S, `dish:${dish}:${star}`);
  if (total > .6) add(S.cooked, dish, 1);
  S.book[dish] = Math.max(S.book[dish] || 0, star);
  return star;
}
export function quickCook(S, E, dish, tool) {
  if ((S.cooked[dish] || 0) < 5) return 'Làm tay đạt trên 60% đủ 5 lần mới làm nhanh được.';
  const err = cookCheck(S, dish, tool); if (err) return err;
  takeIngredients(S, dish, tool);
  give(S, `dish:${dish}:${E.rand() < .8 ? 1 : 2}`); return '';
}

// ---------- đơn hàng ----------
export const cozy = S => Object.entries(S.furn).reduce((n, [id, f]) => n + (id.startsWith('living:') && !f.off ? D.COZY[f.tier || 0] : 0), 0);
export function makeOrder(S, E) {
  if (S.orders.length >= 4) return null;
  // chỉ đặt thứ đang có, hoặc làm kịp trong 15 phút
  const list = goods(S).map(g => ({ id: g.id, price: Math.round(D.STAR_MULT[1] * (g.price / D.STAR_MULT[g.star])), dish: !!g.dish }));
  for (const p of Object.values(S.plots)) if (p.left < 800) list.push({ id: p.c, price: D.CROP[p.c].sell[2], dish: false });
  for (const [d, n] of Object.entries(S.cooked)) if (n) list.push({ id: d, price: D.dishPrice(d), dish: true });
  if (!list.length) return null;
  const who = D.FOLK[Math.floor(E.rand() * D.FOLK.length)];
  const liked = list.filter(x => who.likes.some(k => x.id === k || x.id.includes(k)));
  const pool = liked.length ? liked : list, it = pool[Math.floor(E.rand() * pool.length)];
  const star3 = it.dish && (S.cooked[it.id] || 0) >= 2 && E.rand() < .25;
  const k = star3 ? 2.6 : 1.5 + E.rand() * .5;
  const o = { who: who.n, item: it.id, dish: it.dish, star3, qty: 1, pay: Math.round(it.price * k * (cozy(S) >= 30 ? 1.1 : 1)), left: 900, offer: true };
  S.orders.push(o); return o;
}
export const orderStock = (S, o) => goods(S).filter(g => g.id === o.item && (!o.star3 || g.star === 3)).sort((a, b) => a.star - b.star)[0];
export function deliver(S, i) {
  const o = S.orders[i]; if (!o) return 'Đơn đã hết hạn.';
  const g = orderStock(S, o); if (!g) return o.star3 ? 'Đơn này đòi món 3★ nấu tay.' : 'Chưa có món này trong kho.';
  give(S, g.key, -1); earn(S, 'order', o.pay); S.orders.splice(i, 1);
  S.friends[o.who] = (S.friends[o.who] || 0) + 1;
  return '';
}

// đơn mới đến là lời hỏi: nhận thì mới có 15 phút để giao
export function acceptOrder(S, i) { const o = S.orders[i]; if (!o) return 'Đơn đã hết hạn.'; o.offer = false; o.left = 900; return ''; }
export function dropOrder(S, i) { if (!S.orders[i]) return 'Đơn đã hết hạn.'; S.orders.splice(i, 1); return ''; }

// ---------- quà tặng và hẹn mặc đồ ----------
export const gifted = (S, day, who) => S.gave?.day === day && S.gave.who.includes(who);
export function giftTo(S, E, who, key) {
  const g = goods(S).find(x => x.key === key), f = D.FOLK.find(x => x.n === who);
  if (!g || !f) return { err: 'Trong kho không còn món này.' };
  if (gifted(S, E.day, who)) return { err: `Hôm nay đã tặng ${who} rồi.` };
  const liked = f.likes.some(k => g.id === k || g.id.includes(k));
  give(S, key, -1);
  S.gave = { day: E.day, who: [...(S.gave?.day === E.day ? S.gave.who : []), who] };
  S.friends[who] = (S.friends[who] || 0) + (liked ? 2 : 1);
  return { liked };
}
export const dressOf = day => (X.DRESS_DAYS.includes(weekDay(day)) ? X.DRESS[Math.floor(dayNo(day) / 3) % X.DRESS.length] : null);
export function joinDress(S, E, eq) {
  const d = dressOf(E.day);
  if (!d) return 'Hôm nay không có buổi hẹn.';
  if (S.dressed === E.day) return 'Hôm nay đã đi rồi.';
  if (!Object.values(eq || {}).includes(d.item)) return 'Lame chưa mặc đúng món.';
  S.dressed = E.day; earn(S, 'dress', X.DRESS_PRIZE); S.friends[d.who] = (S.friends[d.who] || 0) + 1;
  return '';
}

// ---------- hàng xóm ----------
export const hearts = (S, n) => Math.min(5, Math.floor((S.friends[n] || 0) / 2));
export const talkIndex = (day, slot, total) => { // slot 0: tiếng Anh, 1: tiếng Việt, khác người
  const half = total / 2, d = ((day % half) + half) % half, p = (d % 8 + slot) % 8, r = Math.floor(d / 8);
  return slot * half + p * 4 + r;
};
export function talkDone(S, E, slot, who, right) {
  const key = E.day + ':' + slot;
  if (S.talk[key]) return '';
  S.talk = Object.fromEntries(Object.entries(S.talk).filter(([k]) => k.startsWith(E.day)));
  S.talk[key] = 1;
  if (right < 3) return 'Lần sau trò chuyện tiếp nhé.';
  const before = hearts(S, who);
  S.friends[who] = (S.friends[who] || 0) + 1; earn(S, 'talk', 20);
  const lv = hearts(S, who), gift = lv > before && D.FRIEND_GIFTS[lv];
  if (gift && !S.gifts.includes(who + lv)) { S.gifts.push(who + lv); give(S, gift[0] + ':' + gift[1], gift[2]); return `${who} vui lắm: +20 xu và tặng ${gift[2]} hạt ${D.CROP[gift[1]].name}!`; }
  return `${who} vui lắm: +20 xu.`;
}

// ---------- nội thất ----------
export function locked(E, rule) {
  if (!rule) return '';
  const lack = [];
  if (rule.d && E.days < rule.d) lack.push(`${rule.d} ngày đạt mục tiêu (đang ${E.days})`);
  if (rule.s && E.streak < rule.s) lack.push(`chuỗi ${rule.s} ngày (đang ${E.streak})`);
  if (rule.w && E.words < rule.w) lack.push(`${rule.w} từ thuộc (đang ${E.words})`);
  return lack.join(' · ');
}
export function buyFurn(S, E, id, price, tier, rule) {
  if (S.furn[id]) return 'Đã có.';
  const why = locked(E, rule); if (why) return 'Cần ' + why + '.';
  if (!pay(S, E, 'furn', price)) return poor(price);
  S.furn[id] = { tier }; return '';
}
export function party(S, E) { // tiệc tại nhà: ấm cúng 60, mỗi tuần một lần, đãi 3 món
  const week = String(Math.floor((dayNo(E.day) + 3) / 7));
  if (cozy(S) < 60) return { err: 'Cần 60 điểm ấm cúng.' };
  if (S.party === week) return { err: 'Tuần này đã mở tiệc rồi.' };
  const dishes = goods(S).filter(g => g.dish).flatMap(g => Array(g.qty).fill(g)).slice(0, 3);
  if (dishes.length < 3) return { err: 'Cần 3 món ăn trong kho để đãi khách.' };
  let got = 0;
  for (const d of dishes) { give(S, d.key, -1); got += d.price * 2; }
  earn(S, 'party', got); S.party = week;
  for (const f of D.FOLK) S.friends[f.n] = (S.friends[f.n] || 0) + 1;
  return { got };
}
export const visitorOf = day => ((dayNo(day) % D.FOLK.length) + D.FOLK.length) % D.FOLK.length; // khách ghé hôm nay
export const partyGuests = day => [0, 3, 5].map(k => (visitorOf(day) + k) % D.FOLK.length);
export function visitorTip(S, E) {
  const d = today(S, E); if (d.tip || cozy(S) < 10) return 0;
  d.tip = true;
  const n = 10 + Math.floor(E.rand() * 21) + (S.pets.some(p => p.breed === 'corgi') ? 10 : 0);
  earn(S, 'visit', n); return n;
}

// ---------- thú nuôi ----------
const isDog = b => ['vang', 'shiba', 'corgi', 'husky'].includes(b);
export function buyPet(S, E, breed) {
  const info = D.BREED_INFO[breed];
  if (info.rare && E.days < D.RARE_BREED_DAYS) return `Giống hiếm cần ${D.RARE_BREED_DAYS} ngày đạt mục tiêu (đang ${E.days}).`;
  if (S.pets.length >= S.petSlots) return 'Hết chỗ nuôi. Mở thêm chỗ trước.';
  if (S.pets.filter(p => isDog(p.breed) === isDog(breed)).length >= 2) return `Chỉ nuôi tối đa 2 ${isDog(breed) ? 'chó' : 'mèo'}.`;
  if (!pay(S, E, 'pet', info.price)) return poor(info.price);
  S.pets.push({ breed, days: 0, fed: '', meals: 0, played: '' }); return '';
}
export function buySlot(S, E) {
  if (S.petSlots >= 4) return 'Đã đủ 4 chỗ.';
  const price = D.SLOT_PRICE[S.petSlots];
  if (!pay(S, E, 'slot', price)) return poor(price);
  S.petSlots++; return '';
}
export const petStage = p => D.STAGE_DAYS.filter(d => p.days >= d).length;
export const petHungry = (p, day) => dayNo(day) - (p.fed ? dayNo(p.fed) : 0) >= (p.breed === 'xam' ? 2 : 1);
// giờ Việt Nam: bữa sáng 5–11h ('s'), bữa tối 17–23h ('t'), ngoài ra không có bữa
export const mealSlot = h => h >= 5 && h < 11 ? 's' : h >= 17 && h < 23 ? 't' : '';
export const ateThisMeal = (E, p) => !!mealSlot(E.hour) && p.fed === E.day && (p.slots || '').includes(mealSlot(E.hour));
export function canFeed(S, E, p) {
  if (!have(S, 'Thức ăn thú')) return 'Hết thức ăn thú, mua ở siêu thị.';
  if (!mealSlot(E.hour)) return E.hour < 5 ? 'Chưa tới giờ ăn. Bữa sáng từ 5:00.' : E.hour < 17 ? 'Chưa tới giờ ăn. Bữa tối từ 17:00.' : 'Hết giờ ăn. Bữa sáng mai từ 5:00.';
  if (ateThisMeal(E, p)) return mealSlot(E.hour) === 's' ? 'Ăn sáng rồi. Bữa tối từ 17:00.' : 'Ăn tối rồi. Bữa sáng mai từ 5:00.';
  return '';
}
export function fed(S, E, p) {
  if (canFeed(S, E, p)) return;
  give(S, 'Thức ăn thú', -1);
  if (p.fed !== E.day) { p.fed = E.day; p.meals = 0; p.slots = ''; p.days++; }
  p.meals++;
  p.slots = (p.slots || '') + mealSlot(E.hour);
}
export function petPerks(S, E) { // mỗi ngày một lần: mèo, husky tha quà về
  const d = today(S, E); if (d.perks) return [];
  d.perks = true;
  const out = [];
  for (const p of S.pets) {
    if (petHungry(p, E.day)) continue;
    if (p.breed === 'muop') { const n = 5 + Math.floor(E.rand() * 11); earn(S, 'pet', n); out.push(`Mèo mướp tha về ${n} xu.`); }
    if (p.breed === 'tamthe') { const c = D.CROPS[Math.floor(E.rand() * 6)]; give(S, 'seed:' + c.id); out.push(`Mèo tam thể tha về 1 hạt ${c.name}.`); }
    if (p.breed === 'husky' && E.rand() < .2) { const c = D.CROPS[6 + Math.floor(E.rand() * 6)]; give(S, 'seed:' + c.id); out.push(`Husky tha về 1 hạt ${c.name}!`); }
  }
  return out;
}

// ---------- lễ hội: 2 tuần một lần, kéo 3 ngày (thứ Sáu đến Chủ nhật) ----------
export function festival(day) {
  const n = dayNo(day) - dayNo('2026-01-05'), fortnight = Math.floor(n / 14), d = ((n % 14) + 14) % 14;
  if (d < 4 || d > 6) return { on: false, inDays: d < 4 ? 4 - d : 18 - d, id: ((fortnight + (d > 6 ? 1 : 0)) % 11 + 11) % 11 };
  return { on: true, key: 'f' + fortnight, id: ((fortnight % 11) + 11) % 11, hard: Math.floor(fortnight / 26), left: 6 - d };
}
export function festPlays(S, E) { // còn mấy lượt hôm nay
  const f = festival(E.day); if (!f.on) return 0;
  const rec = S.fest[f.key], used = rec?.day === E.day ? rec.used : 0;
  return Math.max(0, 2 + Math.min(2, Math.floor(E.todaySec / 900)) - used);
}
export function usePlay(S, E) {
  const f = festival(E.day); if (!festPlays(S, E)) return false;
  const rec = (S.fest[f.key] ||= { day: E.day, used: 0, best: 0 });
  if (rec.day !== E.day) { rec.day = E.day; rec.used = 0; }
  rec.used++; return true;
}
export function festResult(S, E, rank) {
  const f = festival(E.day), rec = f.on && S.fest[f.key]; if (!rec || rank <= rec.best) return '';
  let got = 0;
  for (let r = rec.best + 1; r <= rank; r++) got += D.FEST_PRIZE[r];
  earn(S, 'fest', got); const before = rec.best; rec.best = rank;
  if (rank >= 2 && before < 2) { S.keeps[f.id] = Math.max(S.keeps[f.id] || 0, 1); }
  if (rank >= 3) S.keeps[f.id] = 2;
  return `+${got} xu` + (rank === 3 ? ' và quà phát sáng!' : rank === 2 && before < 2 ? ' và quà kỷ niệm!' : '');
}

// ---------- cúp ----------
export const cupLevel = (cup, value) => cup.marks.filter(m => value >= m).length;
export function cupsUpdate(S, values) { // cúp đã đạt thì giữ luôn
  for (const c of D.CUPS) S.cups[c.id] = Math.max(S.cups[c.id] || 0, cupLevel(c, values[c.id] || 0));
  return D.CUPS.every(c => S.cups[c.id] === 3);
}
// ảnh chụp nhà: chỉ nhớ đồ đã bày và bộ Lame mặc, lúc xem thì vẽ lại
export const SNAP_GAP = 30, SNAP_MAX = 12;
export function snap(S, day, eq, force = false) {
  const last = S.snaps[S.snaps.length - 1];
  if (!force && last && dayNo(day) - dayNo(last.d) < SNAP_GAP) return false;
  const furn = Object.fromEntries(Object.entries(S.furn).filter(([id, f]) => !f.off && /^(bed|living|kitchen):/.test(id)).map(([id, f]) => [id, structuredClone(f)]));
  if (last?.d === day) S.snaps.pop(); // một ngày một tấm
  S.snaps.push({ d: day, eq: { ...eq }, furn });
  if (S.snaps.length > SNAP_MAX) S.snaps.splice(1, S.snaps.length - SNAP_MAX); // giữ tấm đầu tiên
  return true;
}
export function filmPrize(S) { if (S.film) return 0; S.film = 1; earn(S, 'film', D.FILM_PRIZE); return D.FILM_PRIZE; }
