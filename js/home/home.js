// HOME: nhà của Lame. Màn phủ toàn màn hình, 7 khu chuyển bằng mũi tên; việc làm nằm ở bảng dưới.
import { esc, toast, vnDate, vnHour } from '../util.js';
import * as store from '../store.js';
import { ask } from '../ask.js';
import { say as speak } from '../tts.js';
import { items, getEq, setEq, ownedIds, shopAt, showItem } from '../passport.js';
import { slotOf } from '../pass-lame.js';
import { newest as aquaState } from '../aqua/ledger.js';
import { ALL as PORT_ALL, doneCount } from '../port/core.js';
import * as art from './art.js';
import * as D from './data.js';
import * as R from './rules.js';
import * as X from './extras.js';
import * as juice from './juice.js';
import { snd, ambient } from './sound.js';
import * as st from './state.js';
import * as view from './views.js';
import { layout, clampPos, short } from './layout.js';
import * as lame from './lame-img.js';
import * as bd from './boards.js';
import * as farm from './play-farm.js';
import * as cook from './play-cook.js';
import * as pet from './play-pet.js';
import * as tricks from './pet-tricks.js';
import * as fest from './play-fest.js';
import { TEXT } from './talk-data.js';
import * as learn from './learn.js';
import * as world from './style-world.js';
import * as mine from './my-talk.js';
import { bankWords, cardWords } from '../vpool.js';

const { b, row, note, thumb, paintThumbs, ui, BREED_NAME, CATS } = bd;
const V = view.V;
const AREAS = [['bed', '🛏 Phòng ngủ'], ['living', '🛋 Phòng khách'], ['kitchen', '🍳 Phòng bếp'], ['garden', '🌱 Khu vườn'], ['street', '🏘 Trước cổng'], ['market', '🛒 Siêu thị'], ['show', '🏆 Trưng bày']];
const PET_ORDER = [1, 0, 3, 2], PET_STAY = 180000; // cứ 3 phút thú đổi sang khu khác
export const CAGE = { 0: { x0: 55, x1: 150, y0: 140, y1: 156 }, 1: { x0: 50, x1: 138, y0: 34, y1: 56 }, 2: { x0: 86, x1: 132, y0: 56, y1: 82 }, 3: { x0: 135, x1: 345, y0: 278, y1: 298 } }; // vùng thú đi: chừa các ô đặt đồ
const COLORS = ['#ff8a3a', '#ffd04a', '#ff6aa0', '#f4f4ff', '#8ad07a', '#a07ae0', '#5cc0c4', '#e85a5a'];

let root = null, cv, sayEl, panelEl, area = 0, timer = 0, sec = 0, game = null, sub = '', fert = false, arrange = false, film = null, dead = false, party = false;
// biểu tượng pixel của 7 khu (cùng thứ tự AREAS), mỗi mảng là [màu, hình]
const AREA_ICONS = [
  [['#8a5a38', 'M1 3h2v9H1zM13 7h2v5h-2z'], ['#5b8fd9', 'M3 7h10v3H3z'], ['#fff', 'M3 5h3v2H3z']],
  [['#c2456b', 'M3 4h10v4H3z'], ['#e2607f', 'M1 7h3v4h8V7h3v6H1z'], ['#5a3a2a', 'M2 13h2v1H2zM12 13h2v1h-2z']],
  [['#4a5568', 'M2 7h12v6H3v-1H2zM1 7h1v2H1zM14 7h1v2h-1z'], ['#8d99ae', 'M3 5h10v2H3zM7 3h2v2H7z'], ['#e8eef7', 'M4 9h2v2H4z']],
  [['#3f8f3a', 'M7 6h2v6H7z'], ['#6cc04a', 'M2 4h4v1h1v3H4V7H3V6H2zM14 2h-4v1H9v3h3V5h1V4h1z'], ['#8a5a38', 'M3 12h10v2H3z']],
  [['#e2485a', 'M7 2h2v1h2v1h2v2h1v1H2V6h1V4h2V3h2z'], ['#ffe2b0', 'M3 7h10v7H3z'], ['#8a5a38', 'M7 10h3v4H7z'], ['#7cc4ff', 'M4 9h2v2H4z']],
  [['#4a5568', 'M1 2h3v2h11v2h-1v4H5v1h9v1H4V4H1z'], ['#7cc4ff', 'M5 6h8v3H5z'], ['#241f33', 'M5 13h2v2H5zM11 13h2v2h-2z']],
  [['#b7791f', 'M2 3h2v1h8V3h2v3h-2v2h-2v1H6V8H4V6H2z'], ['#ffd23e', 'M4 2h8v5h-2v1H6V7H4zM7 9h2v3H7z'], ['#8a5a38', 'M5 12h6v2H5z']],
];
const areaIcon = i => `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true">${AREA_ICONS[i].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</svg>`;
const pans = { 3: [230, 62], 4: [-60, 0] };
let pan = {}, drag = null, petCache = new Map(), itemMap = {};

const say = s => { sayEl.textContent = s; };
const E = () => st.env();
const commit = msg => { st.save(); refresh(); if (msg) say(msg); };
const act = (err, ok) => { if (err) { say(err); toast(err); snd('no'); return false; } commit(ok); return true; };
const has = () => root && !dead;

// ---------- dựng màn ----------
export async function open() {
  if (root) return;
  dead = false;
  if (!document.querySelector('link[data-home]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = './home.css'; l.dataset.home = '1'; document.head.appendChild(l); await new Promise(r => { l.onload = l.onerror = r; }); }
  root = document.createElement('div'); root.id = 'home';
  root.innerHTML = `<div class="hm-top"><b class="hm-title">HOME</b><span class="hm-coin"></span><span class="hm-drop"></span><button class="btn hm-orders" data-a="orders" aria-label="Đơn hàng">📋</button><button class="btn" data-a="close" aria-label="Đóng">✕</button></div>
    <div class="hm-left"><div class="hm-nav"><nav class="hm-go" aria-label="Chuyển khu">${AREAS.map(([, n], i) => `<button class="btn" data-a="area" data-v="${i}" title="${n.slice(n.indexOf(' ') + 1)}" aria-label="${n.slice(n.indexOf(' ') + 1)}">${areaIcon(i)}</button>`).join('')}</nav></div>
    <div class="hm-stage"><canvas class="hm-cv" width="440" height="372"></canvas></div>
    <div class="hm-say" role="status">Đang mở cửa…</div></div><div class="hm-panel"></div>`;
  document.body.appendChild(root); document.body.classList.add('hm-open');
  cv = root.querySelector('.hm-cv'); sayEl = root.querySelector('.hm-say'); panelEl = root.querySelector('.hm-panel');
  root.addEventListener('click', onClick);
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
  juice.mount(root.querySelector('.hm-stage')); head = null; walk = null; V.lpos = null; snd('door');
  const mine = root;
  await st.load();
  itemMap = (await items('jp')).byId; // đồ của sự kiện đòi bộ đồ là thẻ Nhật, chưa mua gì cũng phải nạp
  if (root !== mine) return;
  party = false; pan = {}; petCache = new Map(); area = 0; sub = ''; arrange = false;
  Object.assign(ui, { cart: {}, sale: {}, wear: null, open: '', news: false, pets: [] });
  st.watch(refresh);
  const news = [];
  const tip = R.visitorTip(st.S, E()); if (tip) news.push(`${D.FOLK[R.visitorOf(E().day)].n} ghé chơi, để lại ${tip} xu. Khách đang ở phòng khách.`);
  news.push(...R.petPerks(st.S, E()));
  const shot = R.snap(st.S, E().day, getEq());
  if (tip || news.length || shot) st.save();
  const ev = freshEvent(); if (ev) news.push(`✨ Hôm nay là ${world.EVENTS[ev][0]}: ra vườn chạm vào dấu ! để nhận quà.`);
  goArea(0, news.join(' ') || 'Chào mừng về nhà. Bấm biểu tượng phòng để đi quanh.');
  timer = setInterval(tickFrame, 90);
}
export function close() {
  if (!root) return;
  dead = true;
  stopGame(); clearInterval(timer); film = null; juice.unmount();
  st.watch(() => {}); st.flush();
  root.remove(); root = null; document.body.classList.remove('hm-open');
}
export function back() {
  if (!root) return;
  if (game) return closeModal();
  if (film) return endFilm(false);
  if (root.querySelector('.hm-modal')) return closeModal();
  if (sub) return go('');
  close();
}

addEventListener('home-back', back);
addEventListener('keydown', ev => { if (root && ev.key === 'Escape' && !document.querySelector('dialog[open]')) back(); });

// ---------- dữ liệu để vẽ ----------
const lameNow = () => lame.frame(getEq(), itemMap, performance.now() / 1000, refresh);
const furnOf = (key, furn = st.S.furn) => Object.entries(furn).filter(([id]) => id.startsWith(key + ':')).map(([id, f]) => ({ id, f, name: id.slice(key.length + 1) }));
// đồ được vẽ trong phòng: furn là món đứng riêng, swap là món thay đồ có sẵn
function placedItems(key, furn = st.S.furn) {
  const list = furnOf(key, furn).map(x => {
    const item = (CATS[key] || []).find(c => c[0] === x.name);
    return item && { ...x, price: item[1], draw: item[3] };
  }).filter(Boolean);
  const { shown } = layout(key, list);
  return { furn: shown.filter(x => !x.group), swap: Object.fromEntries(shown.filter(x => x.group).map(x => [x.group, x])) };
}
// thú đi qua lại giữa nhà và vườn; trời mưa hoặc tối thì ở trong nhà
function petArea(i) {
  const n = PET_ORDER[(i + Math.floor(Date.now() / PET_STAY)) % 4], h = vnHour();
  return n === 3 && (R.rainy(vnDate()) || h < 5 || h >= 19) ? 1 : n;
}
function petsOf(n) {
  return st.S.pets.map((p, i) => {
    if (petArea(i) !== n) return null;
    const key = i + p.breed + R.petStage(p) + n;
    let a = petCache.get(key);
    if (!a) { const c = CAGE[n]; a = art.makePet(p.breed, c, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, .75 + R.petStage(p) * .08, R.petStage(p)); petCache.set(key, a); }
    a.index = i; a.hungry = R.petHungry(p, vnDate());
    return a;
  }).filter(Boolean);
}
function cupValues() {
  const port = store.get('prefs', 'port') || {};
  let jet = 0, tea_ = 0;
  try { jet = JSON.parse(localStorage.getItem('jetlag:v1') || '{}').runs || 0; } catch { /* bỏ qua */ }
  try { const o = JSON.parse(localStorage.getItem('tealab:v1') || 'null'); tea_ = Math.max(o?.st?.day || 0, o?.profile?.bestDay || 0); } catch { /* bỏ qua */ }
  return {
    port: PORT_ALL.reduce((n, x) => n + doneCount(port, x), 0), jet, tea: tea_,
    aqua: new Set(Object.values(aquaState()?.fish || {}).map(f => f.sp)).size,
  };
}
const medalList = e => [[e.days >= 7, '#d8904a'], [e.days >= 30, '#d8d8e8'], [e.days >= 100, '#ffd04a'], [e.streak >= 7, '#d8904a'], [e.streak >= 30, '#d8d8e8'], [e.words >= 100, '#d8904a'], [e.words >= 500, '#d8d8e8'], [e.words >= 2000, '#ffd04a']].filter(x => x[0]).map(x => x[1]);

// vẽ lại một tấm ảnh cũ lên canvas riêng (mượn V rồi trả lại)
const PHOTO_ROOMS = [['bed', 'Phòng ngủ'], ['living', 'Phòng khách'], ['kitchen', 'Bếp']], shots = new Map();
function photo(s, room) {
  const key = s.d + room + JSON.stringify([s.furn, s.eq]);
  let c = shots.get(key);
  if (c) return c;
  c = Object.assign(document.createElement('canvas'), { width: 440, height: 372 });
  const keep = { ...V }, n = PHOTO_ROOMS.findIndex(r => r[0] === room);
  Object.assign(V, { area: n, lpos: null, time: 'trua', rain: false, t: 0, hop: 0, splash: 0, tools: st.S.tools, ...placedItems(room, s.furn), pets: [], lame: lame.frame(s.eq, itemMap, 0, () => { shots.delete(key); refresh(); }) });
  view.draw(c.getContext('2d'), 220, 148);
  Object.assign(V, keep);
  shots.set(key, c);
  return c;
}
const dmy = d => d.split('-').reverse().join('/');
function openPhoto(i) {
  const s = st.S.snaps[i]; if (!s) return;
  const m = modal(`📷 Ảnh ngày ${dmy(s.d)}`, PHOTO_ROOMS.map(([, name]) => `<p>${name}</p><canvas class="hm-photo" width="440" height="372"></canvas>`).join(''));
  m.querySelectorAll('canvas.hm-photo').forEach((c, n) => c.getContext('2d').drawImage(photo(s, PHOTO_ROOMS[n][0]), 0, 0));
}
function syncView() {
  const S = st.S, e = E();
  if (area === 6) V.shots = S.snaps.slice(-3).map(s => photo(s, 'living'));
  V.area = area;
  const h = vnHour(); V.time = h < 5 || h >= 19 ? 'toi' : h < 11 ? 'sang' : h < 15 ? 'trua' : 'chieu';
  V.rain = R.rainy(e.day);
  V.tools = S.tools;
  V.plots = Array.from({ length: D.PLOT_MAX }, (_, i) => { const p = S.plots[i]; return { i, open: i < S.plotCount, price: D.plotPrice(i), crop: p?.c, form: p ? R.formOf(p) : 0, bugs: p?.bugs }; });
  V.trees = D.TREES.map((t, i) => ({ i, owned: !!S.trees[t.id], ready: S.trees[t.id]?.left === 0, name: t.name, cost: t.cost, color: t.color }));
  V.deco = new Set(furnOf('garden').filter(x => !x.f.off).map(x => short(x.name)));
  Object.assign(V, placedItems(AREAS[area][0]));
  V.pets = petsOf(area);
  V.fish = Object.values(aquaState()?.fish || {}).slice(0, 8).map((f, i) => [COLORS[[...String(f.sp)].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length], i * 13, 50 + (i % 4) * 9, .5 + (i % 3) * .4]);
  V.orders = S.orders.map(o => o.who);
  V.visitors = party ? R.partyGuests(E().day) : R.cozy(S) >= 10 ? [R.visitorOf(E().day)] : [];
  V.hearts = Object.fromEntries(D.FOLK.map(f => [f.n, R.hearts(S, f.n)]));
  V.cups = D.CUPS.map(c => S.cups[c.id] || 0);
  V.medals = medalList(e);
  V.keeps = Object.entries(S.keeps).map(([, v]) => (v === 2 ? '#ffd83a' : '#c98a52'));
  V.statue = !!S.furn['show:Tượng Lame'] && !S.furn['show:Tượng Lame'].off;
}
function paint() {
  const o = pans[area] ? (pan[area] ||= [...pans[area]]) : [220, 148];
  const c = cv.getContext('2d');
  view.draw(c, o[0], o[1]);
  // phong cảnh, thời tiết và sự kiện mở bằng khung / nền hồ sơ đã mua
  const t = performance.now() / 1000, ids = ownedIds(), day = E().day;
  c.save(); world.scenery(c, area, o[0], o[1], t, ids); world.weather(c, area, t, day, ids);
  if (area === 3 && freshEvent()) world.event(c, t, freshEvent());
  c.restore();
}
// sự kiện hôm nay chưa nhận quà (mỗi ngày một lần)
function freshEvent() { const k = world.eventOn(E().day, ownedIds()); return k && st.S.styleEv !== E().day ? k : ''; }
function refresh() {
  if (!has() || !st.S) return;
  R.cupsUpdate(st.S, cupValues());
  V.lame = lameNow();
  syncView(); paint(); header(); panel();
}
// xu, giọt, tim, cúp đổi thì báo bằng chữ nổi, hạt và tiếng: mọi thao tác đi qua đây
let head = null, walk = null;
const lamePos = (z = 34) => screen(...(V.lpos || view.AT[area]), z);
function cheer(now) {
  const was = head; head = now;
  if (!was) return;
  const dc = now.coin - was.coin, dd = now.drop - was.drop;
  if (dc) { juice.float(root.querySelector('.hm-coin'), (dc > 0 ? '+' : '−') + Math.abs(dc), dc > 0); snd(dc > 0 ? 'coin' : 'spend', 300); if (dc > 0) juice.burst('coin', ...lamePos(46), Math.min(14, 4 + Math.round(dc / 60))); }
  if (dd) { juice.float(root.querySelector('.hm-drop'), (dd > 0 ? '+' : '−') + Math.abs(dd), dd > 0); if (dd > 0) snd('drop', 300); }
  if (now.hearts > was.hearts) { snd('heart'); juice.burst('heart', ...lamePos(46), 10); }
  if (now.cups > was.cups) { snd('cup'); juice.burst('confetti', 0, 0, 60); juice.text('Cúp mới!', 220, 120); }
}
function header() {
  const e = E();
  cheer({ coin: e.coins(), drop: R.drops(st.S, e), hearts: D.FOLK.reduce((n, f) => n + R.hearts(st.S, f.n), 0), cups: Object.values(st.S.cups).reduce((a, b) => a + b, 0) });
  root.querySelector('.hm-coin').textContent = '● ' + e.coins() + ' xu';
  root.querySelector('.hm-drop').textContent = '◆ ' + R.drops(st.S, e) + ' giọt';
  root.querySelector('.hm-orders').textContent = '📋 ' + st.S.orders.length;
  root.querySelectorAll('.hm-go .btn').forEach((b, i) => { b.classList.toggle('on', i === area); b.setAttribute('aria-current', i === area); });
}
const HINTS = ['Chạm Lame, đèn ngủ hoặc thú cưng.', 'Chạm bể cá, lò sưởi hoặc thú cưng.', 'Chạm “Nấu ăn” để vào bếp.', 'Chạm ô đất để gieo hoặc thu. Giữ và kéo để xem hết vườn.', 'Kéo ngang để đi dọc phố. Chạm hàng xóm để gọi sang cổng.', 'Chạm một quầy để mua, hoặc quầy thu mua để bán.', 'Chạm cúp, bảng hoặc tủ kính để xem.'];
function goArea(n, msg) {
  const dir = n > area ? 'r' : n < area ? 'l' : '';
  if (dir) { snd('move'); juice.clear(); walk = null; V.lpos = null; cv.classList.remove('hm-in-r', 'hm-in-l'); void cv.offsetWidth; cv.classList.add('hm-in-' + dir); }
  area = (n + AREAS.length) % AREAS.length; sub = ''; arrange = false; V.hop = 0; V.guest = null; V.come = 0; drag = null;
  ui.cart = {}; ui.sale = {};
  cv.style.touchAction = pans[area] ? 'none' : 'manipulation';
  say(msg || HINTS[area]);
  refresh();
}
// đổi bảng dưới
function go(to) {
  if (to === 'shop:food') { ui.shop = 'Đồ khô'; to = 'shop'; }
  if (to === 'shop:seed') { ui.shop = 'Hạt giống'; to = 'shop'; }
  if (to === 'shop:tool') { ui.shop = 'Đồ nhà'; to = 'shop'; }
  if (to === 'shop:pet') to = 'petshop';
  if (to === 'furn') ui.room = CATS[AREAS[area][0]] ? AREAS[area][0] : 'living';
  if (to !== 'shop') ui.cart = {};
  if (to !== 'sell') ui.sale = {};
  if (to.startsWith('cook')) { ui.kitchen = to.split(':')[1] || ui.kitchen; to = 'cook'; }
  if (to && to !== sub) { snd('page', 120); panelEl.classList.remove('hm-slide'); void panelEl.offsetWidth; panelEl.classList.add('hm-slide'); }
  sub = to; refresh();
  if (to) root.querySelector('.hm-panel').scrollIntoView({ block: 'nearest' });
}
function tickFrame() {
  if (!has() || !st.S || game || document.hidden) return;
  if (ui.pets.length && sub === 'pets') bd.stepPets(.09);
  if (root.querySelector('.hm-modal')) return;
  V.t++;
  if (V.hop > 0) V.hop--;
  if (V.splash > 0) V.splash--;
  if (area === 4 && V.guest != null && V.come < 1) { V.come = Math.min(1, V.come + .06); if (!drag) pan[4] = [Math.round(pan[4][0] + (-60 - pan[4][0]) * .25), 0]; }
  // thỉnh thoảng một bé không đói tự diễn một trò đã biết
  if (V.pets.length && !V.pets.some(a => a.show) && Math.random() < .006) {
    const a = V.pets[Math.floor(Math.random() * V.pets.length)], p = st.S.pets[a.index], known = p && !a.hungry ? tricks.tricksOf(p.breed, R.petStage(p)) : [];
    if (known.length) a.show = { key: known[Math.floor(Math.random() * known.length)][0], f: 0 };
  }
  for (const a of V.pets) { if (!a.show) art.petStep(a, .09); else if (++a.show.f > tricks.TRICK_FRAMES) { a.show = null; a.pose = 'stand'; a.timer = 1; } }
  if (lame.hasRareEq(getEq())) V.lame = lameNow(); // đồ hiếm có chuyển động
  if (film) return filmFrame();
  if (walk) stepWalk();
  const air = { night: V.time === 'toi', rain: V.rain, fire: V.fire };
  juice.air(area, air);
  if (sec % 90 === 45 && Math.random() < .6) ambient(area, air);
  if (++sec % 100 === 0) { st.tick(); refresh(); } else paint();
}

// ---------- bảng dưới ----------
function eventRow() {
  const S = st.S, d = R.today(S, E()), ev = D.EVENTS[d.event], key = AREAS[area][0];
  let out = '';
  if (!d.done && ev[0] === key) out += row(`<span>❗ ${ev[1]}</span>${b(ev[2], 'event', '', false, 'primary')}`);
  if (d.chest && key === 'bed') out += row(`<span>✨ Có một chiếc rương lạ!</span>${b('Mở rương', 'chest', '', false, 'primary')}`);
  const dress = R.dressOf(E().day);
  if (dress && itemMap[dress.item] && S.dressed !== E().day && (key === 'bed' || key === 'street')) {
    const worn = Object.values(getEq()).includes(dress.item), own = ownedIds().includes(dress.item), name = esc(itemMap[dress.item].vi);
    out += row(`<span>👘 ${dress.who} ${dress.text} <small>(thưởng ${X.DRESS_PRIZE} xu)</small></span>${worn ? b('Đi dự', 'dgo', '', false, 'primary') : own ? b(`Mặc ${name}`, 'dwear', dress.item, false, 'primary') : b(`Xem ${name}`, 'dshop', dress.item, false, 'hm-warn')}`);
  }
  const f = R.festival(E().day);
  if (f.on) out += row(`<span>🎪 ${D.FESTS[f.id]} · còn ${R.festPlays(S, E())} lượt hôm nay</span>${b('Vào hội', 'fest', '', false, 'primary')}`);
  else if (f.inDays <= 2) out += note(`🎪 ${D.FESTS[f.id]} mở sau ${f.inDays} ngày.`);
  return out;
}
const furnBtns = () => row(b('🪑 Nội thất', 'sub', 'furn') + b(arrange ? '✓ Xong sắp xếp' : '✥ Sắp xếp', 'arrange'));
function petBtn() {
  const S = st.S;
  if (!S.pets.length) return row(b('🐾 Thú cưng', 'sub', 'pets'));
  const hungry = S.pets.filter(p => R.petHungry(p, vnDate())).length;
  return row(b(`🐾 Thú cưng${hungry ? ` · ${hungry} bé đói` : ''}`, 'sub', 'pets'));
}
function areaPanel() {
  const S = st.S, e = E();
  if (area === 0) return furnBtns() + row(b('👕 Tủ đồ', 'wardrobe') + b('📖 Sổ cây & món', 'book') + b('❓ Cách chơi', 'help')) + petBtn();
  if (area === 1) {
    const c = R.cozy(S);
    return note(`Điểm ấm cúng: <b>${c}</b>${c < 10 ? ' · đủ 10 thì hàng xóm ghé chơi' : c < 30 ? ' · đủ 30 thì đơn hàng trả cao hơn' : c < 60 ? ' · đủ 60 thì mở được tiệc' : ''}`) + furnBtns() + row(b('🎉 Mở tiệc', 'party', '', c < 60)) + petBtn();
  }
  if (area === 2) return row(b('🍳 Nấu ăn', 'sub', 'cook', false, 'primary') + b('🎒 Kho', 'sub', 'sell') + b('🔧 Dụng cụ', 'sub', 'shop:tool')) + furnBtns() + petBtn();
  if (area === 3) return row(b('🌱 Cửa hàng hạt', 'sub', 'shop:seed') + b('🎒 Kho', 'sub', 'sell') + b(`${fert ? '✓ ' : ''}Bón phân (${S.inv['Phân bón'] || 0})`, 'fert')) + note(`Tỷ lệ sao khi thu: ${R.starOdds(S, fert).map((p, i) => `${i + 1}★ ${p}%`).join(' · ')}`) + furnBtns() + petBtn();
  if (area === 4) return streetPanel();
  if (area === 5) return row(b('🛒 Mua hàng', 'sub', 'shop:food', false, 'primary') + b('🌱 Hạt giống', 'sub', 'shop:seed') + b('💰 Thu mua', 'sub', 'sell') + b('🔧 Dụng cụ', 'sub', 'shop:tool') + b('🐾 Tiệm thú', 'sub', 'shop:pet')) + (R.fair(e.day) ? note('Hôm nay chợ phiên: bán được thêm 20%.') : '') + (R.seedSale(e.day) ? note('Thứ Ba: hạt giống giảm 20%.') : '');
  return showPanel();
}
const TITLE = { shop: '🛒 Siêu thị · Mua', sell: '💰 Quầy thu mua · Bán', cook: '🍳 Bếp · Công thức', orders: '📋 Đơn hàng', furn: '🛋 Cửa hàng nội thất', pets: '🐾 Thú cưng', petshop: '🐾 Tiệm thú', plot: '🌱 Ô đất', folk: '💬 Hàng xóm', gift: '🎁 Tặng quà' };
let panelHtml = '';
function panel() {
  const pets = ui.pets;
  bd.resetThumbs(); ui.pets = [];
  const [kind, arg] = sub.split(':');
  let h = '';
  if (!sub) h = eventRow() + areaPanel();
  else {
    if (kind === 'furn') h = bd.furniture();
    else if (kind === 'plot') h = plotPanel(+arg);
    else if (kind === 'shop') h = bd.shop();
    else if (kind === 'sell') h = bd.sellBoard();
    else if (kind === 'cook') h = bd.kitchen();
    else if (kind === 'orders') h = bd.orders();
    else if (kind === 'pets') h = bd.pets(petArea);
    else if (kind === 'petshop') h = bd.petShop();
    else if (kind === 'folk') h = folkPanel(+arg);
    else if (kind === 'gift') h = giftPanel(+arg);
    h = row(b('‹ Quay lại', 'sub', '') + `<b class="hm-btitle">${TITLE[kind] || ''}</b>`, 'hm-bhead') + h;
  }
  // nội dung y như cũ thì để yên: dựng lại (mỗi 9 giây) làm giật thú, mất chỗ cuộn và nuốt cú chạm
  if (h === panelHtml && panelEl.firstChild) { ui.pets = pets; return; }
  panelEl.innerHTML = panelHtml = h;
  paintThumbs(panelEl);
  if (kind === 'pets') bd.initPets(panelEl);
}
function plotPanel(i) {
  const S = st.S, p = S.plots[i];
  if (!p) return bd.sow(i, fert);
  const c = D.CROP[p.c], form = R.formOf(p);
  return note(`${c.name}: ${form ? 'hình thái ' + form + '/3' : 'mới nảy mầm'}${p.left > 0 ? ` · còn ${Math.ceil(p.left / 60)} phút dùng app là lớn hẳn` : ' · đã lớn hẳn'}${p.fert ? ' · đã bón phân' : ''}${form ? ` · giá 1★ ${c.sell[form - 1]} xu` : ''}`)
    + row((p.bugs ? b('🐛 Bắt sâu', 'care', String(i), false, 'primary') : '') + (form ? b(form === 3 ? '✂ Thu hoạch' : '✂ Thu non', 'reap', String(i), false, form === 3 ? 'primary' : '') : ''));
}

// ---------- phố, hàng xóm, hội thoại ----------
let TALKS = null;
function talks() {
  if (TALKS) return TALKS;
  TALKS = [];
  let cur = null, buf = [];
  for (const ln of TEXT.split('\n')) {
    const s = ln.trim();
    if (!s) continue;
    if (s[0] === '@') { const [who, topic] = s.slice(1).split('|'); cur = { who: who.trim(), topic: (topic || '').trim(), turns: [] }; TALKS.push(cur); buf = []; }
    else if (cur) { buf.push(s); if (buf.length === 7) { const pair = x => x.replace(/^[+-]/, '').split('~'); cur.turns.push({ ask: pair(buf[0]), opts: [[buf[1], buf[2], 1], [buf[3], buf[4], 0], [buf[5], buf[6], 0]].map(([o, r, ok]) => ({ t: pair(o), r: pair(r), ok })) }); buf = []; } }
  }
  return TALKS;
}
const NAMES = () => D.FOLK.map(f => f.n);
const myBlocks = () => store.get('prefs', 'home-talks')?.blocks || [];
const myTalks = () => mine.read(myBlocks(), NAMES());
// cuộc bạn tự nhập được ưu tiên; nói hết rồi thì quay về cuộc viết sẵn
const todayTalk = slot => mine.pick(myTalks(), slot, st.S.mine, E().day, st.S.talk[E().day + ':' + slot]) || talks()[R.talkIndex(R.dayNo(E().day), slot, talks().length)];
const slotOfFolk = name => [0, 1].find(s => todayTalk(s).who === name);
const heartText = n => '♥'.repeat(n) + '♡'.repeat(5 - n);
function streetPanel() {
  const S = st.S, day = E().day;
  let h = row(b('✉ Hộp thư', 'news', '', false, 'primary') + b('📋 Đơn hàng', 'sub', 'orders'));
  h += [0, 1].map(slot => { const t = todayTalk(slot), done = S.talk[day + ':' + slot]; return row(`<span>💬 <b>${t.who}</b> muốn nói ${t.id ? esc(t.lang) + ' (bạn soạn)' : slot ? 'tiếng Việt' : 'tiếng Anh'}: ${esc(t.topic)}</span>${b(done ? 'Đã trò chuyện' : 'Trò chuyện', 'talk', String(slot), !!done)}`); }).join('');
  h += row(`<span>✍ Hội thoại của tôi: ${myTalks().length} cuộc</span>${b('Soạn thêm', 'mytalk')}`);
  h += note('Chạm tên để gọi hàng xóm sang cổng.') + `<div class="hm-folk">${D.FOLK.map((f, i) => b(`${f.n} <small>${heartText(R.hearts(S, f.n))}</small>`, 'call', String(i))).join('')}</div>`;
  return h;
}
function folkPanel(i) {
  const S = st.S, f = D.FOLK[i], n = R.hearts(S, f.n), slot = slotOfFolk(f.n), day = E().day;
  const order = S.orders.findIndex(o => o.who === f.n);
  let h = row(`<span><b>${f.n}</b> đang ở cổng</span><b class="hm-hearts">${heartText(n)} ${n}/5</b>`);
  if (order >= 0) h += row(`<span>📋 Đang hỏi mua ${esc(D.itemName(S.orders[order].item))}</span>${b('Xem đơn', 'sub', 'orders')}`);
  h += row((slot != null ? b(S.talk[day + ':' + slot] ? 'Đã trò chuyện' : 'Trò chuyện', 'talk', String(slot), !!S.talk[day + ':' + slot], 'primary') : '') + b('🎁 Tặng quà', 'sub', 'gift:' + i, R.gifted(S, day, f.n)) + b('Tạm biệt', 'bye'));
  h += X.STORY_HEARTS.map((need, k) => (n >= need ? row(`<span>📖 ${X.STORIES[f.n][k][0]}</span>${b('Nghe kể', 'story', i + ':' + k)}`) : note(`🔒 Chuyện thứ ${k + 1}: cần ${need} tim.`))).join('');
  const secret = Object.keys(X.SECRET).find(k => X.SECRET[k] === f.n);
  h += note(n >= X.SECRET_HEARTS ? `🍲 Đã chỉ cho bạn công thức “${secret}”. Vào bếp để nấu.` : `🔒 Công thức riêng: cần ${X.SECRET_HEARTS} tim.`);
  return h;
}
function giftPanel(i) {
  const S = st.S, f = D.FOLK[i], list = R.goods(S);
  return note(`Tặng ${f.n} một món. Đúng món họ thích thì thân nhanh gấp đôi. Mỗi ngày tặng một lần.`)
    + (list.map(g => `<div class="hm-line">${thumb(bd.goodDraw(g))}<div class="hm-grow"><b>${esc(g.name)} ${'★'.repeat(g.star)}</b><span>có ${g.qty}</span></div><div class="hm-side">${b('Tặng', 'gift', i + '|' + g.key, R.gifted(S, E().day, f.n), 'primary')}</div></div>`).join('') || note('Trong kho chưa có rau quả hay món ăn nào.'));
}
function neighborScene(c, who) {
  const f = D.FOLK.find(x => x.n === who), x = c.getContext('2d');
  art.use(x, 150, 78);
  art.face([art.P(-60, -30), art.P(60, -30), art.P(60, 30), art.P(-60, 30)], '#d8c098');
  art.person(24, -6, 2.1, { shirt: f.c, hair: f.h });
  const img = lameNow(), u = (img.u || 1) * 1.7, [a, bb] = art.P(-24, 6, 0);
  x.imageSmoothingEnabled = !!img.u;
  x.drawImage(img, a - (img.ax ?? img.width / 2) * u, bb - (img.ay ?? img.height) * u, img.width * u, img.height * u);
}
function openTalk(slot) {
  const t = todayTalk(slot), lang = slot && !t.id ? 1 : 0; // tiếng Anh hiện vế trước, tiếng Việt hiện vế sau; cuộc tự soạn: câu trước, nghĩa sau
  const hearts = R.hearts(st.S, t.who);
  const m = modal(`💬 ${t.who} · ${t.topic}`, `<div class="hm-hearts">${heartText(hearts)} ${hearts}/5</div><canvas class="hm-scene" width="300" height="120"></canvas><div class="hm-chat"></div><div class="hm-opts"></div>${row(b('🔊 Nghe', 'hear', String(slot)) + b('🎁 Tặng quà', 'togift', t.who) + b('Tạm biệt', 'x'), 'hm-foot')}`);
  neighborScene(m.querySelector('.hm-scene'), t.who);
  m.dataset.voice = t.id ? mine.voiceOf(t.lang) : slot ? 'vi-VN' : 'en-US';
  const chat = m.querySelector('.hm-chat'), opts = m.querySelector('.hm-opts');
  let turn = 0, right = 0;
  const bubble = (pair, mine) => { const d = document.createElement('button'); d.type = 'button'; d.className = 'hm-msg' + (mine ? ' me' : ''); d.innerHTML = `${esc(pair[lang] || pair[0])}<small hidden>${esc(pair[1 - lang] || '')}</small>`; d.onclick = () => { const s = d.querySelector('small'); s.hidden = !s.hidden; }; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; };
  const next = () => {
    const q = t.turns[turn];
    bubble(q.ask, false);
    m.dataset.line = q.ask[lang] || q.ask[0];
    opts.replaceChildren(...[...q.opts].sort(() => Math.random() - .5).map(o => { const x = document.createElement('button'); x.type = 'button'; x.className = 'btn hm-wide'; x.textContent = o.t[lang] || o.t[0]; x.onclick = () => { bubble(o.t, true); bubble(o.r, false); m.dataset.line = o.r[lang] || o.r[0]; right += o.ok; turn++; if (turn < t.turns.length) return next(); const msg = R.talkDone(st.S, E(), slot, t.who, right); if (t.id) st.S.mine = { ...st.S.mine, [t.id]: E().day }; st.save(); opts.innerHTML = `<div class="hm-note">${esc(msg || 'Xong.')}</div>`; header(); }; return x; }));
    chat.scrollTop = chat.scrollHeight;
  };
  next();
  opts.insertAdjacentHTML('afterend', note('Chạm một câu để xem nghĩa. Bấm 🔊 mới đọc to.'));
}
// ---------- hội thoại tự soạn ----------
function openMyTalk(report = '', draft = '') {
  const list = myTalks(), day = E().day;
  const rows = list.map(t => { const d = st.S.mine?.[t.id]; return row(`<span><b>${esc(t.who)}</b> · ${esc(t.topic)}<small> ${esc(t.lang)} · ${t.turns.length} lượt · ${d ? (d === day ? 'đã nói hôm nay' : 'đã nói') : 'chờ đến lượt'}</small></span>${b('Xóa', 'mtdel', t.id)}`); }).join('');
  const m = modal('✍ Hội thoại của tôi', note(`1. Chép prompt, đưa cho một trợ lý viết, điền chỗ trong ngoặc. 2. Dán kết quả vào ô dưới rồi bấm Thêm. Cuộc bạn soạn được hỏi trước ở Trước cổng (tiếng Việt vào lượt tiếng Việt, tiếng khác vào lượt còn lại).`)
    + row(b('📋 Chép prompt', 'mtcopy')) + `<textarea class="hm-paste" rows="7" placeholder="Dán khối === HỘI THOẠI … === HẾT vào đây"></textarea>` + row(b('＋ Thêm', 'mtadd', '', false, 'primary'))
    + (report ? `<div class="hm-note hm-report">${report}</div>` : '') + (rows || note('Chưa có cuộc nào bạn tự soạn.')));
  m.querySelector('.hm-paste').value = draft;
}
function copyPrompt() {
  const text = mine.PROMPT(NAMES());
  const manual = () => { const a = root?.querySelector('.hm-paste'); if (a) { a.value = text; a.select(); toast('Không chép tự động được. Prompt đã đặt trong ô, hãy tự chép.'); } };
  if (!navigator.clipboard) return manual();
  navigator.clipboard.writeText(text).then(() => toast('Đã chép prompt.'), manual);
}
function addMyTalk() {
  const text = root.querySelector('.hm-paste')?.value || '', { good, bad } = mine.parse(text, NAMES());
  if (!good.length && !bad.length) return openMyTalk('Chưa thấy dòng “=== HỘI THOẠI” nào.', text);
  const have = new Set(myTalks().map(t => t.id)), add = [], dup = [];
  for (const g of good) { if (have.has(g.talk.id)) dup.push(g.title); else { have.add(g.talk.id); add.push(g.block); } }
  if (add.length) { store.put('prefs', 'home-talks', { blocks: [...myBlocks(), ...add] }); snd('gift'); }
  const out = [`Đã thêm ${add.length} cuộc.`, ...dup.map(t => `Đã có sẵn, không thêm lần nữa: ${esc(t)}`), ...bad.map(x => `Chưa thêm “${esc(x.title)}”: ${esc(x.why)}.`)];
  openMyTalk(out.join('<br>'), bad.length ? text : ''); // còn cuộc lỗi thì giữ nguyên chữ đã dán để sửa
  refresh();
}
async function delMyTalk(id) {
  const t = myTalks().find(x => x.id === id);
  if (!t || !(await ask(`Xóa cuộc “${t.who} · ${t.topic}” bạn đã soạn?`)) || !has()) return;
  store.put('prefs', 'home-talks', { blocks: myBlocks().filter(bl => mine.read([bl], NAMES())[0]?.id !== id) });
  openMyTalk(); refresh();
}
function openStory(i, k) {
  const f = D.FOLK[i], [title, text] = X.STORIES[f.n][k];
  const m = modal(`📖 ${f.n} · ${title}`, `<canvas class="hm-scene" width="300" height="120"></canvas><div class="hm-post">${esc(text)}</div>`);
  neighborScene(m.querySelector('.hm-scene'), f.n);
}

// ---------- hộp thư ----------
function openNews() {
  const m = modal('📮 Hộp thư · Bản tin', bd.news());
  m.dataset.kind = 'news';
}
async function openMail(tab) {
  const mail = await import('../mail.js');
  if (!has()) return;
  const m = modal(tab === 'news' ? '🗞 Báo đã nhận' : '📬 Thư nhà', `<div class="hm-mail"></div>${row(b('‹ Bản tin', 'news'), 'hm-foot')}`);
  mail.panel(m.querySelector('.hm-mail'), tab === 'news' ? 'ml-news' : 'ml-letters');
}

// ---------- phòng trưng bày ----------
function showPanel() {
  const S = st.S, e = E(), v = cupValues();
  let h = D.CUPS.map(c => { const lv = S.cups[c.id] || 0; return row(`<span>🏆 <b>${c.name}</b>: ${['chưa đạt', 'Đồng', 'Bạc', 'Vàng'][lv]} · ${v[c.id]} ${c.unit}${lv < 3 ? ` · mốc sau ${c.marks[lv]}` : ''}</span>`); }).join('');
  const gold = D.CUPS.every(c => S.cups[c.id] === 3);
  h += row(b(S.film ? '🎬 Xem lại phim' : `🎬 Phim 1 phút ${gold ? '' : '· cần đủ 4 cúp Vàng'}`, 'film', '', !gold, gold ? 'primary' : ''));
  h += note(`Kỷ lục: chuỗi hiện tại ${e.streak} ngày · ${e.days} ngày đạt mục tiêu · ${Math.round(e.studySec / 3600)} giờ học · ${e.words} từ thuộc. Huy chương: ${V.medals.length}/8.`);
  h += note(`Ảnh chụp nhà (tự chụp mỗi ${R.SNAP_GAP} ngày, giữ ${R.SNAP_MAX} tấm):`);
  h += S.snaps.map((s, i) => row(`<span>📷 ${dmy(s.d)} · ${Object.keys(s.furn).length} món đồ</span>` + b('Xem', 'photo', i))).reverse().join('');
  h += row(b('📷 Chụp ngay', 'snap'));
  const keeps = Object.entries(S.keeps);
  h += keeps.length ? `<div class="hm-grid">` + keeps.map(([id, lv]) => `<div class="hm-card t${lv === 2 ? 2 : 0}">${thumb(art.GIFTS[+id][2])}<b>${art.GIFTS[+id][1]}</b><small>${D.FESTS[+id]}${lv === 2 ? ' · phát sáng' : ''}</small></div>`).join('') + '</div>' : note('Tủ kính còn trống. Đạt mốc Bạc ở lễ hội để nhận quà kỷ niệm.');
  return h + furnBtns();
}
const CAPTIONS = ['Ngày đầu về nhà, phòng còn thơm mùi gỗ mới.', 'Đàn cá lượn trong bể, lò sưởi lách tách.', 'Bếp đỏ lửa. Món đầu tiên hơi cháy, món sau thì không.', 'Vườn xanh lên nhờ từng phút bạn học.', 'Hàng xóm giờ đã là bạn.', 'Siêu thị cuối phố quen mặt Lame.', 'Bốn chiếc cúp vàng. Cảm ơn bạn đã ở lại đến đây.'];
function startFilm() { walk = null; V.lpos = null; juice.clear(); film = { at: 0, back: area }; root.classList.add('hm-film'); }
function filmFrame() {
  film.at++;
  const each = 95, n = Math.min(6, Math.floor(film.at / each)); // 7 cảnh, khoảng 1 phút
  if (V.area !== n || film.at === 1) { area = n; syncView(); }
  if (pans[n]) pan[n] = [pans[n][0] - (n === 4 ? (film.at % each) * 5 : (film.at % each) / 2), pans[n][1]];
  if (film.at % 24 === 0) V.hop = 24;
  paint(); say(CAPTIONS[n]);
  if (film.at >= each * 7) endFilm(true);
}
function endFilm(done) {
  const back_ = film.back; film = null; root.classList.remove('hm-film'); pan = {};
  const got = done ? R.filmPrize(st.S) : 0;
  if (got) st.save();
  goArea(back_, got ? `Hết phim. Quà kết phim: +${got} xu!` : 'Đã đóng phim.');
}

// ---------- cửa sổ ----------
// mở lại cùng tiêu đề (bấm chọn trong bảng) thì giữ chỗ đang cuộn
function modal(title, html) {
  stopGame();
  const old = root.querySelector('.hm-modal'), keep = old?.dataset.title === title ? old.querySelector('.hm-box').scrollTop : 0;
  old?.remove();
  if (!old) snd('page', 120);
  const m = document.createElement('div'); m.className = 'hm-modal'; m.dataset.title = title;
  m.innerHTML = `<div class="hm-box"><div class="hm-head"><b>${esc(title)}</b><button type="button" class="btn" data-a="x" aria-label="Đóng">✕</button></div>${html}</div>`;
  root.appendChild(m);
  paintThumbs(m);
  m.querySelector('.hm-box').scrollTop = keep;
  return m;
}
function stopGame() { game?.stop(); game = null; }
function closeModal() {
  stopGame();
  const m = root?.querySelector('.hm-modal');
  if (m) { m.remove(); ui.wear = null; ui.open = ''; refresh(); }
}
function openWardrobe() {
  const mine = ownedIds().map(id => itemMap[id]).filter(it => it && slotOf(it));
  const m = modal('👕 Tủ đồ của Lame', bd.wardrobe(itemMap, mine));
  const again = () => { if (m.isConnected) bd.paintWardrobe(m, itemMap, again); };
  again();
}
const openBook = () => modal('📖 Sổ cây · Sổ công thức', bd.book());
function openHelp() {
  modal('Cách chơi HOME', ['Học để có xu và giọt nước (2 phút học = 1 giọt). Mua hạt, gieo, tưới; cây chỉ lớn khi bạn đang dùng app và không bao giờ chết.', 'Thu hoạch, mua nguyên liệu, nấu ăn rồi bán cho siêu thị hoặc giao đơn cho hàng xóm (trả cao hơn). Đơn mới phải bấm Nhận thì mới tính giờ giao.', 'Mỗi ngày có 2 cuộc trò chuyện ở trước cổng: một tiếng Anh, một tiếng Việt. Đúng cả ba câu thì thân hơn. Tặng quà cũng thân hơn.', 'Thân 2 tim và 4 tim được nghe chuyện; 3 tim được chỉ công thức riêng. Thứ Tư và thứ Bảy có hàng xóm rủ Lame mặc đúng món.', 'Mua nội thất, nuôi thú, dự lễ hội hai tuần một lần, gom đủ 4 cúp Vàng để xem phim.'].map(note).join(''));
}

// ---------- cửa sổ trò chơi ----------
function gameModal(title, w, h) {
  const m = modal(title, `<canvas class="hm-game" width="${w}" height="${h}"></canvas><div class="hm-gsay"></div><div class="hm-gbtn"></div>`);
  return { m, cv: m.querySelector('.hm-game'), say: m.querySelector('.hm-gsay'), extra: m.querySelector('.hm-gbtn') };
}
const gameDone = msg => { stopGame(); root.querySelector('.hm-modal')?.remove(); commit(msg); cv.scrollIntoView({ block: 'nearest' }); };
function touchSound(el, name, gap) {
  let held = false;
  el.addEventListener('pointerdown', () => { held = true; snd(name, gap); });
  el.addEventListener('pointermove', () => { if (held) snd(name, gap * 2.2); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, () => { held = false; });
}
const TOOL_SND = ['chop', 'plop', 'sizzle', 'swish', 'steam', 'switch', 'clink', 'blend'];
const stars = n => '★'.repeat(n);

const farmCrop = c => ({ key: c.id, style: c.style, color: c.color });
function playFarm(mode, i, cropId) {
  const c = D.CROP[cropId], p = st.S.plots[i];
  const g = gameModal(mode === 'sow' ? 'Gieo ' + c.name : mode === 'care' ? 'Bắt sâu, nhổ cỏ' : 'Thu hoạch ' + c.name, 360, 380);
  touchSound(g.cv, mode === 'sow' ? 'soil' : mode === 'care' ? 'snip' : 'pop', 160);
  const spot = () => screen(...view.PLOTXY(i).map(v => v + 18), 12);
  game = farm.mount({
    cv: g.cv, say: g.say, mode, crop: { ...farmCrop(c), stage: p ? Math.max(1, R.formOf(p)) : 3 },
    onDone: () => {
      sub = '';
      if (mode === 'sow') { const err = R.plant(st.S, E(), i, cropId, fert); gameDone(err || `Đã gieo ${c.name}. Cây lớn khi bạn dùng app.`); if (!err) { snd('plant'); juice.burst('dirt', ...spot(), 16); juice.burst('drop', ...spot(), 10); } return; }
      if (mode === 'care') { R.clearBugs(st.S, i); gameDone('Sạch sâu, cây lớn thêm một chút.'); snd('plant'); juice.burst('spark', ...spot(), 14); return; }
      const got = R.harvest(st.S, E(), i); gameDone(got ? `Thu được ${c.name} ${stars(got.star)}. Vào kho rồi.` : 'Cây chưa thu được.');
      if (got) { snd('harvest'); juice.burst('leaf', ...spot(), 18); juice.burst('spark', ...spot(), 4 * got.star); juice.text(stars(got.star), spot()[0], spot()[1] - 24); }
    },
  });
}
function playCook(tool, dish) {
  const n = cook.TOOL_NAMES.indexOf(tool), g = gameModal(dish, 360, 380);
  const parts = D.RECIPES[dish].slice(0, 3).map(i => [D.itemName(i), D.CROP[i]?.color || D.TREE[i]?.color || '#e8c89a']);
  touchSound(g.cv, TOOL_SND[n] || 'tick', n === 2 || n === 7 ? 320 : 170);
  game = cook.mount({
    cv: g.cv, say: g.say, tool: n, dish, parts,
    onDone: acc => {
      const veg = R.takeIngredients(st.S, dish, tool);
      if (veg == null) return gameDone('Không đủ nguyên liệu nữa.');
      const star = R.finishCook(st.S, dish, acc, veg);
      gameDone(star ? `${dish} ${stars(star)}! (độ khéo ${Math.round(acc * 100)}%)` : `Hỏng món ${dish}, mất nguyên liệu.`);
      snd(star ? 'dish' : 'burnt');
      if (star) { juice.burst('spark', ...lamePos(46), 6 * star); juice.burst('steam', ...lamePos(52), 8); juice.text(stars(star), 220, 90); } else juice.burst('steam', ...lamePos(30), 18);
    },
  });
}
function playPet(mode, index) {
  const p = st.S.pets[index], began = E(); // giờ lúc bắt đầu quyết định bữa ăn
  if (mode === 'eat') { const err = R.canFeed(st.S, began, p); if (err) return act(err); }
  const g = gameModal(BREED_NAME[p.breed], 360, 380);
  if (mode.startsWith('trick-')) {
    const trick = mode.slice(6);
    snd(['muop', 'tamthe', 'xiem', 'xam'].includes(p.breed) ? 'meow' : 'woof', 400);
    game = tricks.mount({ cv: g.cv, say: g.say, id: p.breed, stage: R.petStage(p), trick, onDone: () => { g.extra.innerHTML = '<button type="button" class="primary">Xong</button> <button type="button">Diễn lại</button>'; const [ok, again] = g.extra.querySelectorAll('button'); ok.onclick = closeModal; again.onclick = () => { closeModal(); playPet(mode, index); }; } });
    return;
  }
  touchSound(g.cv, { eat: 'munch', pet: 'purr', bath: 'bubble', play: 'boing' }[mode], mode === 'pet' ? 420 : 260);
  game = pet.mount({
    cv: g.cv, say: g.say, id: p.breed, stage: R.petStage(p), act: mode,
    onDone: () => { const q = st.S.pets[index]; if (mode === 'eat' && q) R.fed(st.S, began, q); gameDone(`${BREED_NAME[p.breed]} vui lắm.`); petJoy(index, p.breed); },
  });
}
function petJoy(index, breed) {
  snd(['muop', 'tamthe', 'xiem'].includes(breed) ? 'meow' : 'woof', 400);
  const a = V.pets.find(x => x.index === index);
  juice.burst('heart', ...(a ? screen(a.x, a.y, 30) : [220, 150]), 7);
}
function playFest() {
  const f = R.festival(E().day);
  if (!f.on) return say('Hôm nay không có lễ hội.');
  if (!R.festPlays(st.S, E())) return act('Hết lượt hôm nay. Học thêm 15 phút được thêm 1 lượt.');
  R.usePlay(st.S, E()); st.save();
  const g = gameModal(D.FESTS[f.id], 360, 440);
  const again = () => { const n = R.festPlays(st.S, E()); const x = document.createElement('button'); x.className = 'btn primary'; x.textContent = `Chơi lại (còn ${n})`; x.disabled = !n; x.onclick = () => { closeModal(); playFest(); }; g.m.querySelector('.hm-box').appendChild(x); };
  const bank = Object.fromEntries(learn.LANGS.map(l => [l, [...bankWords(l), ...cardWords(l)]])), lang = learn.mainLang(bank);
  game = fest.mount({
    learn: { lang, lines: lang ? learn.letterLines(bank[lang]) : [] },
    cv: g.cv, say: g.say, extra: g.extra, which: f.id,
    // mỗi năm qua đi mốc khó lên một bậc: mốc đạt được tính giảm một nấc
    onEnd: rank => { const r = Math.max(0, rank - (f.hard ? (rank < 3 ? 1 : 0) : 0)); const msg = R.festResult(st.S, E(), r); st.save(); if (msg) g.say.textContent += ' ' + msg; snd(r ? 'cup' : 'no'); again(); },
  });
}

// ---------- bấm nút ----------
const CLICK_SND = { toggle: 'place', arrange: 'place', cart: 'tick', sale: 'tick', saleall: 'tick', try: 'cloth', dress: 'cloth', dwear: 'cloth', accept: 'bell', refuse: 'page', call: 'knock', bye: 'door', story: 'page', readpost: 'page', shopcat: 'tick', kcat: 'tick', bcat: 'tick', froom: 'tick', ftier: 'tick', wfilter: 'tick', nlang: 'tick', nkind: 'tick', nnum: 'tick', fert: 'soil', photo: 'camera' };
async function onClick(ev) {
  const btn = ev.target.closest('[data-a]'); if (!btn || btn.disabled) return;
  const a = btn.dataset.a, v = btn.dataset.v || '', S = st.S;
  if (a === 'close') return close();
  if (!S) return;
  if (a === 'x') return closeModal();
  if (film) return endFilm(false);
  if (CLICK_SND[a]) snd(CLICK_SND[a], 90);

  if (a === 'area') return +v === area ? go('') : goArea(+v);
  if (a === 'sub') return go(v);
  if (a === 'orders') return go(sub === 'orders' ? '' : 'orders');
  if (a === 'arrange') { arrange = !arrange; say(arrange ? 'Kéo món đồ tới chỗ mới. Đồ có sẵn của nhà đứng yên.' : 'Đã lưu chỗ đặt.'); return refresh(); }
  if (a === 'event') return commit(R.doEvent(S, E()));
  if (a === 'chest') return commit(R.openChest(S, E()));
  if (a === 'fest') return playFest();
  if (a === 'fert') { fert = !fert; return refresh(); }
  // tủ đồ và hẹn mặc đồ
  if (a === 'wardrobe') { ui.wear = null; return openWardrobe(); }
  if (a === 'wfilter') { ui.slot = v; return openWardrobe(); }
  if (a === 'try') { const [slot, id] = v.split(':'); if (ui.wear[slot] === id) delete ui.wear[slot]; else ui.wear[slot] = id; return openWardrobe(); }
  if (a === 'dress') { setEq(ui.wear); V.lame = lameNow(); return openWardrobe(); }
  if (a === 'towear') { close(); return shopAt('Mũ và tóc'); }
  if (a === 'dshop') { close(); return showItem(v); }
  if (a === 'dwear') { const eq = getEq(); eq[slotOf(itemMap[v])] = v; setEq(eq); return commit(`Lame đã mặc ${itemMap[v].vi}.`); }
  if (a === 'dgo') return act(R.joinDress(S, E(), getEq()), `Buổi hẹn vui lắm: +${X.DRESS_PRIZE} xu và thân hơn.`);
  if (a === 'help') return openHelp();
  if (a === 'book') return openBook();
  if (a === 'bcat') { ui.book = v; return openBook(); }
  // nội thất
  if (a === 'froom') { ui.room = v; return refresh(); }
  if (a === 'ftier') { ui.tier = +v; return refresh(); }
  if (a === 'furn') {
    const [key, name] = [v.slice(0, v.indexOf(':')), v.slice(v.indexOf(':') + 1)], it = CATS[key].find(c => c[0] === name);
    if (!(await ask(`Mua ${name} giá ${it[1]} xu?`, { danger: false }))) return;
    const err = R.buyFurn(st.S, E(), v, it[1], it[2], D.unlockOf(name, it[1], it[2]));
    if (!err) st.S.furn[v].on = Date.now();
    return act(err, `Đã mua ${name}. Bấm “Sắp xếp” để đổi chỗ.`);
  }
  if (a === 'toggle') { const f = S.furn[v]; if (f.off || bd.isStored(v)) { f.off = false; f.on = Date.now(); } else f.off = true; return commit(); }
  // vườn
  if (a === 'sow') {
    const [i, id] = v.split(':'), c = D.CROP[id], need = R.waterCost(S, c, E().day);
    if (R.drops(S, E()) < need) return act(`Cần ${need} giọt nước. Học thêm ${need * 2} phút là đủ.`);
    if (fert && !S.inv['Phân bón']) return act('Hết phân bón.');
    return playFarm('sow', +i, id);
  }
  if (a === 'care') return playFarm('care', +v, S.plots[+v].c);
  if (a === 'reap') { const p = S.plots[+v]; if (R.formOf(p) < 3 && !(await ask('Cây chưa lớn hẳn. Thu non bây giờ?', { danger: false }))) return; const q = has() && st.S.plots[+v]; return q ? playFarm('harvest', +v, q.c) : undefined; }
  if (a === 'togarden') return goArea(3);
  // siêu thị
  if (a === 'shopcat') { ui.shop = v; return refresh(); }
  if (a === 'cart') { const [k, d] = v.split('|'); ui.cart[k] = Math.max(0, Math.min(99, (ui.cart[k] || 0) + +d)); if (!ui.cart[k]) delete ui.cart[k]; return refresh(); }
  if (a === 'checkout') {
    const day = E().day, total = bd.cartTotal(day), n = bd.cartCount();
    if (E().coins() < total) return act(`Cần ${total} xu.`);
    for (const [k, q] of Object.entries(ui.cart)) { const err = k.startsWith('seed:') ? R.buySeed(st.S, E(), k.slice(5), q) : R.buy(st.S, E(), k, q); if (err) return act(err); }
    ui.cart = {};
    return commit(`Đã mua ${n} món, hết ${total} xu.`);
  }
  if (a === 'sellcat') { ui.sell = v; return refresh(); }
  if (a === 'sale') { const [k, d] = v.split('|'); const g = R.goods(S).find(x => x.key === k); ui.sale[k] = Math.max(0, Math.min(g?.qty || 0, (ui.sale[k] || 0) + +d)); return refresh(); }
  if (a === 'saleall') { for (const g of R.goods(S)) if (bd.sellKind(g) === ui.sell) ui.sale[g.key] = g.qty; return refresh(); }
  if (a === 'dosell') {
    let got = 0;
    for (const [k, q] of Object.entries(ui.sale)) if (q) got += R.sell(S, E(), k, q);
    ui.sale = {};
    return commit(`Bán được ${got} xu.`);
  }
  if (a === 'seed') return act(R.buySeed(S, E(), v), `Đã mua 1 hạt ${D.CROP[v].name}.`);
  if (a === 'tool') { if (!(await ask(`Mua ${v} giá ${D.TOOL_PRICE[v]} xu?`, { danger: false }))) return; return act(R.buyTool(st.S, E(), v), `Đã mua ${v}.`); }
  // bếp
  if (a === 'kcat') { ui.kitchen = v; return refresh(); }
  if (a === 'cook') { const [t, name] = v.split(':'); return playCook(t, name); }
  if (a === 'quick') { const [t, name] = v.split(':'); return act(R.quickCook(S, E(), name, t), `Làm nhanh xong: ${name}.`); }
  if (a === 'tocook') { ui.kitchen = v; return go('cook'); }
  if (a === 'fill') { // bỏ sẵn nguyên liệu còn thiếu vào giỏ
    const cart = {};
    for (const [i, n] of Object.entries(bd.needOf(v))) if (D.PRICE[i] && (S.inv[i] || 0) < n) cart[i] = n - (S.inv[i] || 0);
    go('shop:food'); ui.cart = cart; ui.shop = bd.catOf(Object.keys(cart)[0]); say(`Đã bỏ sẵn nguyên liệu cho ${v} vào giỏ.`); return refresh();
  }
  // đơn hàng
  if (a === 'accept') return act(R.acceptOrder(S, +v), 'Đã nhận đơn, có 15 phút để giao.');
  if (a === 'refuse') return act(R.dropOrder(S, +v), 'Đã bỏ đơn.');
  if (a === 'deliver') return act(R.deliver(S, +v), 'Đã giao hàng.');
  // thú
  if (a === 'shoppet') return go('petshop');
  if (a === 'slot') { if (!(await ask(`Mở thêm chỗ nuôi giá ${D.SLOT_PRICE[S.petSlots]} xu?`, { danger: false }))) return; return act(R.buySlot(st.S, E()), 'Đã mở thêm chỗ.'); }
  if (a === 'adopt') { if (!(await ask(`Đón ${BREED_NAME[v]} về giá ${D.BREED_INFO[v].price} xu?`, { danger: false }))) return; return act(R.buyPet(st.S, E(), v), `${BREED_NAME[v]} đã về nhà!`); }
  if (a === 'pet') { const [mode, i] = v.split(':'); return playPet(mode, +i); }
  if (a === 'party') { const r = R.party(S, E()); if (!r.err) { party = true; V.hop = 24; } return act(r.err, `Tiệc vui quá! Khách gửi lại ${r.got} xu.`); }
  // hộp thư
  if (a === 'news') return openNews();
  if (a === 'mail') return openMail(v);
  if (a === 'nset') { ui.news = !ui.news; return openNews(); }
  if (a === 'readpost') { ui.open = ui.open === v ? '' : v; if (ui.open) { S.read[v] = E().day; st.save(); } return openNews(); }
  if (a === 'word') { const k = v.indexOf(':'); return speak(v.slice(k + 1), v.slice(0, k)); }
  if (a === 'nlang' || a === 'nkind' || a === 'nnum') {
    const p = bd.newsPref();
    if (a === 'nlang') p.lang = p.lang.includes(v) ? (p.lang.length > 1 ? p.lang.filter(x => x !== v) : p.lang) : [...p.lang, v];
    else if (a === 'nkind') p.kind = v; else p.n = +v;
    store.put('prefs', 'home-news', p); return openNews();
  }
  if (a === 'speak') { const x = store.get('posts', v); if (x) speak(x.body, { en: 'en-US', ja: 'ja-JP', ko: 'ko-KR' }[x.lang] || 'zh-CN'); return; }
  // hàng xóm
  if (a === 'talk') return openTalk(+v);
  if (a === 'hear') { const d = root.querySelector('.hm-modal')?.dataset; if (d?.line) speak(d.line, d.voice); return; }
  if (a === 'mytalk') return openMyTalk();
  if (a === 'mtadd') return addMyTalk();
  if (a === 'mtcopy') return copyPrompt();
  if (a === 'mtdel') return delMyTalk(v);
  if (a === 'togift') { const i = D.FOLK.findIndex(f => f.n === v); closeModal(); if (area !== 4) goArea(4); V.guest = i; V.come = 0; return go('gift:' + i); }
  if (a === 'call') return call(+v);
  if (a === 'bye') { V.guest = null; say(HINTS[4]); return go(''); }
  if (a === 'story') { const [i, k] = v.split(':'); return openStory(+i, +k); }
  if (a === 'gift') {
    const [i, key] = v.split('|'), f = D.FOLK[+i], r = R.giftTo(S, E(), f.n, key);
    if (r.err) return act(r.err);
    snd('gift'); juice.burst('heart', ...lamePos(46), r.liked ? 12 : 5); go('folk:' + i); return commit(r.liked ? `${f.n} thích mê! Thân hơn nhiều.` : `${f.n} cảm ơn. Thân hơn một chút.`);
  }
  if (a === 'film') return startFilm();
  if (a === 'photo') return openPhoto(+v);
  if (a === 'snap') { R.snap(S, E().day, getEq(), true); snd('camera'); juice.flash(); cv.scrollIntoView({ block: 'nearest' }); return commit('Đã chụp một tấm cho hôm nay.'); }
}
function call(i) {
  V.guest = i; V.come = 0;
  const f = D.FOLK[i], slot = slotOfFolk(f.n);
  V.orders = st.S.orders.map(x => x.who);
  go('folk:' + i);
  say(`${f.n} đang bước sang cổng.${slot != null ? ` Hôm nay muốn nói ${slot ? 'tiếng Việt' : 'tiếng Anh'}.` : ''}`);
  cv.scrollIntoView({ block: 'nearest' });
}

// ---------- chạm trên tranh ----------
const at = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; };
const origin = () => (pans[area] ? pan[area] : [220, 148]);
const screen = (x, y, z = 0) => { const [ox, oy] = origin(); return [ox + x - y, oy + (x + y) / 2 - z]; };
const near = (x, y, p, w, h) => Math.abs(x - p[0]) < w && Math.abs(y - p[1]) < h;
function down(ev) {
  if (!st.S || film) return;
  const [x, y] = at(ev);
  drag = { x, y, moved: false, origin: [...origin()] };
  if (arrange) {
    const hit = [...V.furn].reverse().find(f => near(x, y, screen(f.p[0], f.p[1], 16), 24, 26));
    if (hit) drag.item = hit, drag.p = [...hit.p];
  }
  try { cv.setPointerCapture(ev.pointerId); } catch { /* bỏ qua */ }
}
function move(ev) {
  if (!drag) return;
  const [x, y] = at(ev), dx = x - drag.x, dy = y - drag.y;
  if (Math.hypot(dx, dy) > 4) drag.moved = true;
  if (!drag.moved) return;
  if (drag.item) {
    drag.item.p = clampPos(AREAS[area][0], [drag.p[0] + dy + dx / 2, drag.p[1] + dy - dx / 2]).map(Math.round);
  } else if (pans[area]) {
    const [x0, x1, y0, y1] = area === 3 ? [0, 380, -40, 150] : [-900, 60, 0, 0];
    pan[area] = [Math.round(Math.max(x0, Math.min(x1, drag.origin[0] + dx))), Math.round(Math.max(y0, Math.min(y1, drag.origin[1] + dy)))];
  }
  paintSoon();
}
// kéo tay: sự kiện tới dồn dập hơn nhịp màn hình, vẽ mỗi khung hình một lần là đủ
let queued = 0;
const paintSoon = () => { queued ||= requestAnimationFrame(() => { queued = 0; if (has()) paint(); }); };
function up(ev) {
  if (!drag) return;
  const d = drag; drag = null;
  if (d.item) {
    const f = st.S.furn[d.item.id];
    // chốt chỗ mọi món đang thấy, để kéo một món thì món khác không tự nhảy chỗ
    if (d.moved && f) { for (const x of V.furn) if (st.S.furn[x.id]) st.S.furn[x.id].p = x.p; f.p = d.item.p; st.save(); }
    return;
  }
  if (!d.moved && !arrange) tap(...at(ev));
  paint();
}
// chạm đồ: hiện từ ba thứ tiếng, bấm loa mới đọc
function wordTap(x, y) {
  const w = (D.WORDS[area] || []).find(([wx, wy, wz, hw, hh]) => near(x, y, screen(wx, wy, wz), hw, hh));
  if (!w) return false;
  const [, , , , , vi, en, zh, py] = w;
  sayEl.innerHTML = `<b>${vi}</b> · ${en} <button type="button" class="btn" data-a="word" data-v="en-US:${en}" aria-label="Nghe tiếng Anh">🔊</button> · ${zh} (${py}) <button type="button" class="btn" data-a="word" data-v="zh-CN:${zh}" aria-label="Nghe tiếng Trung">🔊</button>`;
  return true;
}
// chạm sàn trong nhà: Lame đi tới đó. Trả về false nếu chạm lên tường hay ra ngoài
function walkTo(x, y) {
  const [ox, oy] = origin(), u = x - ox, v = y - oy, wx = v + u / 2, wy = v - u / 2;
  if (wx < 40 || wy < 40 || wx > 188 || wy > 188) return false;
  walk = [Math.round(wx), Math.round(wy)]; V.lpos ||= [...view.AT[area]];
  juice.ring(x, y);
  return true;
}
function stepWalk() {
  const dx = walk[0] - V.lpos[0], dy = walk[1] - V.lpos[1], d = Math.hypot(dx, dy);
  if (d < 8) { V.lpos = walk; walk = null; return; }
  V.lpos = [V.lpos[0] + dx / d * 8, V.lpos[1] + dy / d * 8];
  snd('step', 260);
}
function tap(x, y) {
  const S = st.S;
  if (area === 3 && freshEvent()) {
    const k = freshEvent(), [ex, ey] = world.eventAt(performance.now() / 1000);
    if (near(x, y, [ex, ey], 34, 40)) { const n = world.prizeOf(k, E().day); S.styleEv = E().day; R.earn(S, 'style', n); juice.burst('confetti', 0, 0, 40); snd('cup'); return commit(`✨ ${world.EVENTS[k][0]}: ${world.EVENTS[k][1]}. +${n} xu!`); }
  }
  const petHit = V.pets.find(a => near(x, y, screen(a.x, a.y, 12), 24, 22));
  if (petHit) { const p = S.pets[petHit.index]; if (petHit.hungry) snd('no', 300); else petJoy(petHit.index, p.breed); return say(`${BREED_NAME[p.breed]}: ${petHit.hungry ? 'đang buồn vì đói.' : D.BREED_INFO[p.breed].trait}`); }
  if (area !== 4 && near(x, y, screen(...(V.lpos || view.AT[area]), 24), 16, 32)) { V.hop = 24; snd('hi', 250); juice.burst('note', ...lamePos(52), 3); return say(['Lame: “Về nhà rồi, thay bộ đồ khác nhé?”', 'Lame: “Sofa êm quá, ngồi học một lát không?”', 'Lame: “Hôm nay nấu gì đây? Đừng bảo lại là trứng rán.”', 'Lame: “Tưới xong luống này là tôi nghỉ. Nói lần thứ năm rồi.”', '', 'Lame: “Chỉ mua đúng thứ cần thôi. Chắc vậy.”', 'Lame: “Nhìn lại mới thấy mình cũng ghê đấy chứ.”'][area]); }
  if (area === 0) { if (near(x, y, screen(52, 16, 42), 18, 24)) { V.lampOn = !(V.lampOn ?? (V.time === 'toi' || V.time === 'chieu')); say('Đèn: ' + (V.lampOn ? 'bật.' : 'tắt.')); snd('switch'); if (V.lampOn) juice.burst('spark', ...screen(52, 16, 52), 5); } else if (!wordTap(x, y)) walkTo(x, y); return; }
  if (area === 1) {
    const g = V.visitors.findIndex((_, k) => near(x, y, screen(...view.VISIT_AT[k], 30), 20, 36));
    if (g >= 0) { const f = D.FOLK[V.visitors[g]]; snd('hi', 250); juice.burst('heart', ...screen(...view.VISIT_AT[g], 66), 4); return say(`${f.n}: “${VISIT_SAY[(V.visitors[g] + g) % VISIT_SAY.length]}”`); }
    if (near(x, y, screen(115, 12, 62), 36, 34)) { V.splash = 40; snd('splash', 300); juice.burst('drop', ...screen(115, 12, 66), 14); say(V.fish.length ? 'Đàn cá AQUA của bạn giật mình bơi vòng quanh.' : 'Bể còn trống. Nuôi cá ở mục AQUA, cá sẽ hiện ở đây.'); }
    else if (near(x, y, screen(40, 18, 20), 24, 24)) { V.fire = !V.fire; say(V.fire ? 'Nhóm lửa.' : 'Dập lửa.'); snd(V.fire ? 'fire' : 'steam'); juice.burst(V.fire ? 'spark' : 'steam', ...screen(40, 18, 26), 8); }
    else if (!wordTap(x, y)) walkTo(x, y);
    return;
  }
  if (area === 2) { if (S.tools['Tủ lạnh'] && near(x, y, screen(179, 36, 48), 18, 46)) { V.door = !V.door; snd(V.door ? 'clink' : 'place'); return; } if (wordTap(x, y) || walkTo(x, y)) return; return go('cook'); }
  if (area === 3) return tapGarden(x, y);
  if (area === 4) return tapStreet(x, y);
  if (area === 5) {
    const hit = view.AISLES.find(([p, w, h]) => near(x, y, screen(...p), w, h));
    if (near(x, y, screen(143, 169, 34), 34, 32)) return go('sell');
    if (hit) return go({ 'Hạt giống': 'shop:seed', 'Đồ nhà': 'shop:tool' }[hit[3]] || 'shop:food');
    return say('Chạm một quầy để mua, hoặc quầy thu mua để bán.');
  }
  const cupsHit = near(x, y, screen(24, 120, 40), 60, 60);
  if (cupsHit) { snd('clink'); juice.burst('spark', ...screen(24, 120, 44), 8); } else if (walkTo(x, y)) return;
  say(cupsHit ? 'Bục cúp: mỗi trò lớn một chiếc, Đồng, Bạc rồi Vàng.' : 'Xem chi tiết ở bảng bên dưới.');
}
const VISIT_SAY = ['Nhà bạn ấm cúng quá, ngồi mãi không muốn về.', 'Bể cá đẹp thật, con nào cũng khỏe.', 'Cho tôi xin chén trà nóng nhé.', 'Sofa này êm ghê, mua ở đâu thế?', 'Lần sau mở tiệc nhớ gọi tôi đấy.'];
function tapGarden(x, y) {
  const S = st.S, [ox, oy] = origin();
  const tree = D.TREES.findIndex((t, i) => near(x, y, screen(...view.TREEXY(i), 40), 20, 30));
  if (tree >= 0) return tapTree(D.TREES[tree]);
  if (near(x, y, screen(136, 58, 28), 14, 18)) { snd('bell'); return openNews(); }
  if (near(x, y, screen(70, 60, 40), 45, 40)) return goArea(0, 'Vào nhà.');
  const u = x - ox, v = y - oy, wx = v + u / 2, wy = v - u / 2;
  for (let i = 0; i < D.PLOT_MAX; i++) {
    const [px, py] = view.PLOTXY(i);
    if (wx < px || wx > px + 36 || wy < py || wy > py + 36) continue;
    if (i >= S.plotCount) { const price = D.plotPrice(S.plotCount); return void ask(`Mở thêm một ô đất giá ${price} xu?`, { danger: false }).then(ok => { if (ok && st.S) act(R.buyPlot(st.S, E()), 'Đã mở thêm một ô.'); }); }
    return go('plot:' + i);
  }
}
function tapTree(t) {
  const S = st.S, own = S.trees[t.id];
  if (!own) return void ask(`Trồng cây ${t.name.toLowerCase()} giá ${t.cost} xu? Mỗi đợt ${D.FRUIT_PER} quả.`, { danger: false }).then(ok => { if (ok && st.S) act(R.buyTree(st.S, E(), t.id), `Đã trồng cây ${t.name.toLowerCase()}.`); });
  if (own.left > 0) return say(`Cây ${t.name.toLowerCase()}: còn ${Math.ceil(own.left / 60)} phút dùng app nữa có quả.`);
  const got = R.pickTree(S, E(), t.id); commit(`Hái được ${got.length} quả ${t.name.toLowerCase()}: ${got.map(s => s + '★').join(', ')}.`);
}
function tapStreet(x, y) {
  const [ox] = origin(), p = -ox;
  if (near(x, y, view.Q(260 - p, 210, 26), 18, 20)) return openNews();
  const i = D.FOLK.findIndex((f, k) => { const s = view.folkSpot(k, p, V.guest, V.come ?? 0); return near(x, y, [s.x, s.y - 24], 14, 30); });
  if (i >= 0) return call(i);
  const house = D.FOLK.findIndex((f, k) => near(x, y, view.Q(view.FOLKX(k) + 40 - p, 36, 30), 44, 42));
  if (house >= 0) return call(house);
  if (near(x, y, view.Q(197 - p, 34, 30), 60, 50)) return goArea(5);
  V.guest = null; say('Chạm một người hàng xóm hoặc nhà của họ để gọi sang cổng.');
}
