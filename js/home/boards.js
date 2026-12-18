// HOME: các bảng giao diện (theo 11 bản vẽ đã duyệt). Chỉ dựng HTML và vẽ hình; bấm nút xử lý ở home.js.
import { esc, vnDate } from '../util.js';
import * as store from '../store.js';
import { getEq } from '../passport.js';
import { slotOf } from '../pass-lame.js';
import * as art from './art.js';
import * as D from './data.js';
import * as R from './rules.js';
import { tricksOf, nextTrick } from './pet-tricks.js';
import * as X from './extras.js';
import * as st from './state.js';
import { layout } from './layout.js';
import * as lame from './lame-img.js';
import * as cook from './play-cook.js';

export const BREED_NAME = { muop: 'Mèo mướp', tamthe: 'Mèo tam thể', xiem: 'Mèo Xiêm', xam: 'Mèo xám Anh', vang: 'Chó cỏ', shiba: 'Shiba', corgi: 'Corgi', husky: 'Husky' };
export const SLOT_NAME = { outfit: 'Trang phục', head: 'Đầu', face: 'Mặt', waist: 'Ngang hông', feet: 'Chân', hold: 'Cầm tay', pet: 'Đi cùng', ride: 'Cưỡi' };
export const CATS = { bed: art.BEDROOM, living: art.LIVING, kitchen: art.KITCHEN_DECO, garden: art.GARDEN_DECO, show: art.SHOWCASE };
export const ROOM_NAME = { living: 'Phòng khách', bed: 'Phòng ngủ', kitchen: 'Bếp', garden: 'Vườn', show: 'Trưng bày' };
export const PET_HOME = ['Phòng ngủ', 'Phòng khách', 'Bếp', 'Vườn'];
const TIER = ['Thường', 'Hiếm', 'Huyền thoại'];
const SHOP = ['Đồ khô', 'Gia vị', 'Thịt cá', 'Hạt giống', 'Đồ nhà'];
const SPICE = ['Muối', 'Dầu ăn', 'Nước mắm', 'Nước tương', 'Mật ong', 'Đường'];
const MEAT = ['Thịt heo', 'Thịt gà', 'Thịt bò', 'Cá', 'Tôm'];
export const catOf = n => (SPICE.includes(n) ? 'Gia vị' : MEAT.includes(n) ? 'Thịt cá' : n === 'Phân bón' || n === 'Thức ăn thú' ? 'Đồ nhà' : 'Đồ khô');

// trạng thái riêng của giao diện (không lưu)
export const ui = { shop: 'Đồ khô', cart: {}, sell: 'Rau quả', sale: {}, kitchen: 'Tất cả', room: 'living', tier: -1, book: 'Sổ cây', slot: '', wear: null, news: false, open: '', pets: [] };

// ---------- mảnh ghép ----------
export const b = (label, a, arg = '', off = false, cls = '') => `<button type="button" class="btn ${cls}" data-a="${a}" data-v="${esc(arg)}" ${off ? 'disabled' : ''}>${label}</button>`;
export const row = (html, cls = '') => `<div class="hm-row ${cls}">${html}</div>`;
export const note = s => `<div class="hm-note">${s}</div>`;
const chips = (list, on, a) => row(list.map(([v, label]) => b(label, a, v, false, String(v) === String(on) ? 'primary' : '')).join(''), 'hm-chips');
const line = (icon, title, sub, side = '', cls = '') => `<div class="hm-line ${cls}">${icon}<div class="hm-grow"><b>${title}</b><span>${sub}</span></div>${side ? `<div class="hm-side">${side}</div>` : ''}</div>`;

const thumbs = [];
export const resetThumbs = () => { thumbs.length = 0; };
export const thumb = (fn, cls = '') => { thumbs.push(fn); return `<canvas class="hm-thumb ${cls}" width="72" height="64" data-t="${thumbs.length - 1}"></canvas>`; };
export function paintThumbs(el) {
  el.querySelectorAll('canvas[data-t]').forEach(c => {
    const x = c.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = 160; tmp.height = 140;
    art.use(tmp.getContext('2d'), 80, 100);
    try { thumbs[+c.dataset.t](); } catch (e) { console.warn(e); }
    x.imageSmoothingEnabled = false;
    if (!c.classList.contains('fit')) x.drawImage(tmp, 8, 0, 144, 128, 0, 0, 72, 64);
    else {
      // cắt sát phần có hình rồi phóng cho đầy khung, nhìn ra được là món gì
      const d = tmp.getContext('2d').getImageData(0, 0, 160, 140).data;
      let l = 160, t = 140, r = -1, bot = -1;
      for (let j = 0; j < 140; j++) for (let i = 0; i < 160; i++) if (d[(j * 160 + i) * 4 + 3] > 40) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); bot = Math.max(bot, j); }
      if (r >= 0) { const w = r - l + 1, h = bot - t + 1, k = Math.min(70 / w, 62 / h, 2); x.drawImage(tmp, l, t, w, h, Math.round((72 - w * k) / 2), Math.round((64 - h * k) / 2), Math.round(w * k), Math.round(h * k)); }
    }
    c.removeAttribute('data-t');
  });
}
const ingDraw = n => art.INGR.find(x => x[0] === n)?.[2] || (() => {});
const dishDraw = n => art.DISHES.find(x => x[1] === n)?.[2] || (() => {});
const cropDraw = (id, form = 3) => () => art.crop3(id, form, 0, 0, 1.5);
const fruitDraw = id => () => art.tree3(id, 3, 0, 0, .55);
export const goodDraw = g => (g.dish ? dishDraw(g.id) : D.CROP[g.id] ? cropDraw(g.id, +g.key.split(':')[2]) : fruitDraw(g.id));
const ingredientDraw = i => (D.CROP[i] ? cropDraw(i) : D.TREE[i] ? fruitDraw(i) : ingDraw(i));
const stepper = (a, key, n) => `<span class="hm-step">${b('−', a, key + '|-1', n <= 0)}<b>${n}</b>${b('+', a, key + '|1')}</span>`;
const stars = n => '★'.repeat(n);

// ---------- 1. siêu thị: mua ----------
const priceOf = (name, day) => (name.startsWith('seed:') ? R.seedPrice(D.CROP[name.slice(5)], day) : D.PRICE[name]);
export const cartTotal = day => Object.entries(ui.cart).reduce((n, [k, q]) => n + priceOf(k, day) * q, 0);
export const cartCount = () => Object.values(ui.cart).reduce((a, q) => a + q, 0);
function wanted(S) { // nguyên liệu mà đơn đang chờ cần tới
  const out = new Set();
  for (const o of S.orders) if (o.dish) for (const i of D.RECIPES[o.item] || []) out.add(i);
  return out;
}
export function shop() {
  const S = st.S, e = st.env(), want = wanted(S);
  let h = chips(SHOP.map(c => [c, c]), ui.shop, 'shopcat');
  if (ui.shop === 'Hạt giống') {
    if (R.seedSale(e.day)) h += note('Thứ Ba: hạt giống giảm 20%.');
    h += D.CROPS.map(c => line(thumb(cropDraw(c.id)), (want.has(c.id) ? '❗ ' : '') + c.name, `${R.seedPrice(c, e.day)} xu · ◆${D.dropsFor(c)} giọt · ${c.min} phút · đang có ${S.inv['seed:' + c.id] || 0}`, stepper('cart', 'seed:' + c.id, ui.cart['seed:' + c.id] || 0))).join('');
  } else {
    const list = [...D.MARKET.map(x => x[0]), 'Phân bón', 'Thức ăn thú'].filter(n => catOf(n) === ui.shop);
    h += list.map(n => line(thumb(ingDraw(n)), (want.has(n) ? '❗ ' : '') + n, `${D.PRICE[n]} xu · đang có ${S.inv[n] || 0}`, stepper('cart', n, ui.cart[n] || 0))).join('');
    if (ui.shop === 'Đồ nhà') {
      h += [...art.TOOLSET.map(([n, , draw]) => [n === 'Thớt và dao' ? 'Thớt' : n, n, draw]), [X.CAN, X.CAN, () => { art.cyl(0, 0, 0, 13, 20, '#5ab8ff'); art.cyl(0, 0, 20, 8, 3, '#3a88d8'); art.Bx(18, 0, 14, 16, 4, 3, '#3a88d8'); art.Bx(-16, 0, 8, 4, 8, 14, '#3a88d8'); }]]
        .map(([key, label, draw]) => line(thumb(draw), label, S.tools[key] ? 'đã có' : `${D.TOOL_PRICE[key]} xu${key === X.CAN ? ' · cây khát nhiều đỡ 1 giọt' : ''}`, S.tools[key] ? '' : b('Mua', 'tool', key))).join('');
    }
  }
  if (want.size) h += note('❗ là món mà đơn hàng đang cần.');
  const n = cartCount();
  return h + row(b(n ? `Mua ${n} món · ${cartTotal(e.day)} xu` : 'Chọn số lượng rồi mua', 'checkout', '', !n, 'primary hm-wide'), 'hm-foot');
}

// ---------- 2. quầy thu mua: bán ----------
export const sellKind = g => (g.dish ? 'Món ăn' : 'Rau quả');
export function saleTotal() {
  const e = st.env(), list = R.goods(st.S);
  let n = 0, got = 0;
  for (const g of list) { const q = Math.min(ui.sale[g.key] || 0, g.qty); n += q; got += Math.round(g.price * q * (R.fair(e.day) ? 1.2 : 1)); }
  return { n, got };
}
export function sellBoard() {
  const S = st.S, e = st.env();
  let h = chips([['Rau quả', 'Rau quả'], ['Món ăn', 'Món ăn'], ['Khác', 'Khác']], ui.sell, 'sellcat');
  if (R.fair(e.day)) h += note('Chợ phiên: giá bán +20%.');
  if (ui.sell === 'Khác') {
    const raw = [...D.MARKET.map(x => x[0]), 'Phân bón', 'Thức ăn thú'].filter(n => S.inv[n]);
    const seeds = D.CROPS.filter(c => S.inv['seed:' + c.id]);
    h += raw.map(n => line(thumb(ingDraw(n)), n, `trong kho ${S.inv[n]} · để nấu, không bán`)).join('')
      + seeds.map(c => line(thumb(cropDraw(c.id, 1)), 'Hạt ' + c.name, `trong kho ${S.inv['seed:' + c.id]} · để gieo`)).join('')
      || note('Chưa có nguyên liệu hay hạt giống.');
    return h;
  }
  const list = R.goods(S).filter(g => sellKind(g) === ui.sell);
  h += list.map(g => line(thumb(goodDraw(g)), `${esc(g.name)} ${stars(g.star)}`, `có ${g.qty} · ${g.price} xu một món`, stepper('sale', g.key, Math.min(ui.sale[g.key] || 0, g.qty)))).join('') || note('Chưa có gì để bán ở mục này.');
  const { n, got } = saleTotal();
  h += note('Bán nhiều lần giá vẫn giữ nguyên.');
  return h + row(b('Chọn hết', 'saleall', '', !list.length) + b(n ? `Bán ${n} món · +${got} xu` : 'Chọn số lượng rồi bán', 'dosell', '', !n, 'primary hm-wide'), 'hm-foot');
}

// ---------- 3. bếp: công thức ----------
const stockOf = (S, i) => (D.CROP[i] || D.TREE[i]
  ? Object.entries(S.inv).filter(([k]) => k.startsWith((D.CROP[i] ? 'crop:' : 'fruit:') + i + ':')).reduce((n, [, q]) => n + q, 0)
  : S.inv[i] || 0);
export function needOf(name) {
  const need = {};
  for (const i of D.RECIPES[name]) need[i] = (need[i] || 0) + 1;
  return need;
}
export function kitchen() {
  const S = st.S;
  let h = chips([['Tất cả', 'Tất cả'], ...cook.TOOL_NAMES.map(t => [t, (S.tools[t] ? '' : '🔒 ') + t])], ui.kitchen, 'kcat');
  const list = art.DISHES.filter(d => ui.kitchen === 'Tất cả' || d[0] === ui.kitchen);
  const rank = ([t, name]) => (!R.cookCheck(S, name, t) ? 0 : X.SECRET[name] && R.hearts(S, X.SECRET[name]) < X.SECRET_HEARTS ? 3 : S.tools[t] ? 1 : 2);
  for (const [tool, name, draw] of [...list].sort((a, z) => rank(a) - rank(z))) {
    const who = X.SECRET[name], secret = who && R.hearts(S, who) < X.SECRET_HEARTS;
    if (secret) { h += line('<div class="hm-q">?</div>', `Công thức riêng của ${who}`, `Thân tới ${X.SECRET_HEARTS} tim mới được chỉ (đang ${R.hearts(S, who)})`, '', 'locked'); continue; }
    const need = Object.entries(needOf(name)), lack = need.filter(([i, n]) => stockOf(S, i) < n);
    const order = S.orders.find(o => o.item === name);
    const noTool = !S.tools[tool], noStove = !noTool && D.NEEDS_STOVE.includes(tool) && !S.tools['Bếp'];
    const side = noTool ? b(`Mua ${tool} ${D.TOOL_PRICE[tool]} xu`, 'tool', tool)
      : noStove ? b(`Mua Bếp ${D.TOOL_PRICE['Bếp']} xu`, 'tool', 'Bếp')
        : lack.length ? (lack.every(([i]) => D.PRICE[i]) ? b('Đi mua', 'fill', name, false, 'hm-warn') : b('Ra vườn', 'togarden', ''))
          : b('Nấu', 'cook', tool + ':' + name, false, 'primary') + ((S.cooked[name] || 0) >= 5 ? b('Làm nhanh', 'quick', tool + ':' + name) : '');
    h += line(thumb(draw), name + (who ? ' ♥' : ''), `${tool} · bán ${D.dishPrice(name)} xu${S.cooked[name] ? ` · đã đạt ${S.cooked[name]} lần` : ''}${order ? ` · ${order.who} đang hỏi` : ''}`, side, noTool || noStove ? 'locked' : '');
    h += `<div class="hm-need">${need.map(([i, n]) => `<span class="${stockOf(S, i) >= n ? 'ok' : 'miss'}">${thumb(ingredientDraw(i), 'sm')}<em>${esc(D.itemName(i))} ${stockOf(S, i)}/${n}</em></span>`).join('')}</div>`;
  }
  return h + note('Nấu tay đạt trên 90% được ★★★. Rau nhiều sao được cộng phần trăm.');
}

// ---------- 4. đơn hàng ----------
const clockText = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function orders() {
  const S = st.S;
  const card = (o, i) => {
    const has = R.orderStock(S, o);
    const tool = o.dish && art.DISHES.find(d => d[1] === o.item)?.[0];
    const side = o.offer ? b('Nhận', 'accept', String(i), false, 'primary') + b('Từ chối', 'refuse', String(i))
      : (has ? b('Giao', 'deliver', String(i), false, 'primary') : o.dish ? b('Nấu', 'tocook', tool, false, 'hm-warn') : b('Ra vườn', 'togarden')) + b('Bỏ', 'refuse', String(i));
    const draw = o.dish ? dishDraw(o.item) : D.CROP[o.item] ? cropDraw(o.item) : fruitDraw(o.item);
    return line(thumb(draw), `${o.who} · ${esc(D.itemName(o.item))}${o.star3 ? ' ★★★ (nấu tay)' : ''}`, `⏱ ${clockText(o.left)} · trả ${o.pay} xu${!o.offer && has ? ' · đủ hàng' : ''}`, side);
  };
  const mine = S.orders.map((o, i) => [o, i]).filter(([o]) => !o.offer), offers = S.orders.map((o, i) => [o, i]).filter(([o]) => o.offer);
  return note('Đồng hồ chỉ chạy khi mở app, đang học thì dừng.')
    + (mine.map(([o, i]) => card(o, i)).join('') || note('Chưa nhận đơn nào.'))
    + (offers.length ? `<h4 class="hm-h">Đơn mới</h4>` + offers.map(([o, i]) => card(o, i)).join('') : '')
    + (S.orders.length ? '' : note('Có rau hoặc món trong kho thì hàng xóm sẽ hỏi mua.'));
}

// ---------- 6. gieo hạt ----------
export function sow(i, fert) {
  const S = st.S, e = st.env();
  let h = note(`Gieo vào ô ${i + 1}. Bạn đang có ◆${R.drops(S, e)} giọt.${R.rainy(e.day) ? ' Trời mưa nên không tốn giọt.' : ''}`);
  const list = [...D.CROPS].sort((a, z) => (S.inv['seed:' + z.id] ? 1 : 0) - (S.inv['seed:' + a.id] ? 1 : 0));
  h += list.map(c => {
    const n = S.inv['seed:' + c.id] || 0, w = R.waterCost(S, c, e.day);
    return line(thumb(cropDraw(c.id)), c.name, `${R.seedPrice(c, e.day)} xu · ◆${w} · ${c.min} phút · bán ${c.sell.join('/')} · hạt ${n}`,
      n ? b('Gieo', 'sow', i + ':' + c.id, false, 'primary') : b('Mua hạt', 'seed', c.id));
  }).join('');
  return h + line(thumb(ingDraw('Phân bón')), 'Bón phân khi gieo', `đang có ${S.inv['Phân bón'] || 0} · tỷ lệ ${R.starOdds(S, fert).map((p, k) => `${k + 1}★ ${p}%`).join(' · ')}`, b(fert ? 'Đang bật' : 'Đang tắt', 'fert', '', false, fert ? 'primary' : ''));
}

// ---------- 8. nội thất ----------
// món đang bật nhưng không có chỗ để vẽ
function storedIn(key) {
  const list = (CATS[key] || []).map(([name, price]) => st.S.furn[key + ':' + name] && { id: key + ':' + name, name, price, f: st.S.furn[key + ':' + name] }).filter(Boolean);
  return layout(key, list).stored;
}
export const isStored = id => storedIn(id.slice(0, id.indexOf(':'))).has(id);
export function furniture() {
  const S = st.S, e = st.env(), key = ui.room;
  let h = chips(Object.entries(ROOM_NAME), key, 'froom')
    + chips([[-1, 'Mọi mức'], ...TIER.map((t, i) => [i, `${t}${key === 'living' ? ' +' + D.COZY[i] : ''}`])], ui.tier, 'ftier');
  const stored = storedIn(key);
  h += CATS[key].filter(x => ui.tier < 0 || x[2] === ui.tier).map(([name, price, tier, draw]) => {
    const own = S.furn[key + ':' + name], rule = D.unlockOf(name, price, tier), why = own ? '' : R.locked(e, rule);
    const kept = own && !own.off && stored.has(key + ':' + name);
    const sub = own ? (own.off ? 'Đang cất trong kho' : kept ? 'Trong kho: chỗ này đã có món khác' : 'Đang đặt trong phòng') : `${price} xu · ${TIER[tier]}${why ? `<br>🔒 ${esc(why)}` : rule ? '<br>✓ đủ điều kiện' : ''}`;
    return line(thumb(draw, 'fit'), esc(name), sub, own ? b(own.off || kept ? 'Bày ra' : 'Cất', 'toggle', key + ':' + name) : b('Mua', 'furn', key + ':' + name, !!why, 'primary'), why ? 'locked' : '');
  }).join('');
  return h + note('Mỗi phòng có số chỗ đặt cố định. Giường, tủ, bàn, sofa, thảm mới sẽ thay đúng chỗ món cũ; món vào kho vẫn tính điểm. Bấm “Sắp xếp” để kéo đồ.');
}

// ---------- 9. thú cưng ----------
export function pets(areaOf) {
  const S = st.S, today = vnDate(), E = st.env();
  ui.pets = [];
  let h = note(`${S.pets.length}/${S.petSlots} chỗ đang dùng · thức ăn ${S.inv['Thức ăn thú'] || 0}`) + '<div class="hm-pets">';
  h += S.pets.map((p, i) => {
    const hungry = R.petHungry(p, today), stage = R.petStage(p), canEat = R.mealSlot(E.hour) && !R.ateThisMeal(E, p), next = nextTrick(p.breed, stage);
    return `<div class="hm-card"><canvas class="hm-pet" width="150" height="100" data-p="${i}"></canvas><b>${BREED_NAME[p.breed]}</b><small>${hungry ? 'đói' : 'vui'} · lớn mức ${R.petStage(p)} · đang ở ${PET_HOME[areaOf(i)]}</small>${row(b('Cho ăn', 'pet', 'eat:' + i, false, canEat ? 'primary' : '') + b('Vuốt', 'pet', 'pet:' + i) + b('Tắm', 'pet', 'bath:' + i) + b('Chơi', 'pet', 'play:' + i))}${stage >= 2 ? row(tricksOf(p.breed, stage).map(([k, n]) => b('✨ ' + n, 'pet', `trick-${k}:${i}`)).join('')) : ''}${next ? `<small>🔒 Lớn mức ${next[0]} học: ${next[1]}</small>` : ''}</div>`;
  }).join('');
  for (let i = S.pets.length; i < S.petSlots; i++) h += `<div class="hm-card hm-slot">Chỗ trống<br>${b('Đón bé về', 'shoppet', '', false, 'primary')}</div>`;
  for (let i = S.petSlots; i < 4; i++) h += `<div class="hm-card hm-slot">🔒<br>Mở chỗ nuôi<br><b>${D.SLOT_PRICE[i]} xu</b>${i === S.petSlots ? b('Mở', 'slot') : ''}</div>`;
  return h + '</div>' + line('', 'Nhận thêm bé mới', 'Thường 500 xu · Hiếm 1.500 xu', b('Xem', 'shoppet', '', false, 'primary')) + note('Giờ ăn: sáng 5:00–11:00, tối 17:00–23:00, mỗi bữa một lần. Đói thì chỉ buồn, không bỏ đi. Thú đi qua lại giữa nhà và vườn.');
}
export function initPets(el) {
  ui.pets = [...el.querySelectorAll('canvas[data-p]')].map(c => {
    const p = st.S.pets[+c.dataset.p];
    return { c, a: art.makePet(p.breed, { x0: -22, x1: 22, y0: -22, y1: 22 }, 0, 0, 1.2, R.petStage(p)) };
  });
  stepPets(0);
}
export function stepPets(dt) {
  for (const { c, a } of ui.pets) {
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    art.use(x, 75, 62);
    art.face([art.P(-32, -32), art.P(32, -32), art.P(32, 32), art.P(-32, 32)], '#6aa85a');
    if (dt) art.petStep(a, dt);
    // ảnh trong bảng luôn quay mặt ra người xem, đứng giữa ô cỏ
    art.petDraw({ ...a, x: 0, y: 0, yaw: .95 });
  }
}
export function petShop() {
  const S = st.S, e = st.env();
  const slot = S.petSlots < 4 ? row(`<span>Chỗ nuôi: ${S.pets.length}/${S.petSlots}</span>${b(`Mở thêm chỗ · ${D.SLOT_PRICE[S.petSlots]} xu`, 'slot')}`) : note(`Chỗ nuôi: ${S.pets.length}/4`);
  return slot + Object.entries(D.BREED_INFO).map(([id, info]) => {
    const locked = info.rare && e.days < D.RARE_BREED_DAYS;
    return line(thumb(() => art.pet3(id, 0, 0, 1.2, false, 3)), BREED_NAME[id] + (info.rare ? ' (hiếm)' : ''), `${locked ? `🔒 cần ${D.RARE_BREED_DAYS} ngày đạt mục tiêu (đang ${e.days})` : info.price + ' xu'}<br>${info.trait}`, b('Đón về', 'adopt', id, locked, 'primary'), locked ? 'locked' : '');
  }).join('');
}

// ---------- 10. hộp thư: bản tin ----------
export const newsPref = () => ({ lang: ['zh', 'en'], kind: 'both', n: 2, ...(store.get('prefs', 'home-news') || {}) });
export function news() {
  const p = newsPref(), S = st.S, day = st.env().day;
  const all = store.list('posts').filter(x => !x.deleted && x.body && p.lang.includes(x.lang || 'zh') && (p.kind === 'both' || (x.kind || 'flash') === p.kind));
  // bài đã đọc hôm nay vẫn đứng đó; chưa đọc lên trước; hết thì quay lại bài đọc lâu nhất
  const rank = x => (S.read[x.id] === day ? 0 : S.read[x.id] ? 2 : 1);
  const picked = [...all].sort((a, z) => rank(a) - rank(z) || String(S.read[a.id] || '').localeCompare(String(S.read[z.id] || '')) || (z.created || 0) - (a.created || 0)).slice(0, p.n);
  let h = chips([['zh', '中文'], ['ja', '日本語'], ['ko', '한국어'], ['en', 'English']].map(([v, l]) => [v, (p.lang.includes(v) ? '✓ ' : '') + l]), '', 'nlang')
    + chips([['flash', 'Flash'], ['keyword', 'Keyword'], ['both', 'Cả hai']], p.kind, 'nkind');
  if (ui.news) h += note('Số bài mỗi ngày') + chips([1, 2, 3, 5].map(n => [n, n + ' bài']), p.n, 'nnum');
  h += picked.map(x => {
    const open = ui.open === x.id, title = x.title || x.name || x.field || x.body.slice(0, 40);
    return line('', `${esc(x.emoji || '')} ${esc(title)}`, `${x.kind === 'keyword' ? '🔑 Keyword' : '⚡ Flash'} · ${S.read[x.id] ? 'Đã đọc' : 'Chưa đọc'}`, b('🔊', 'speak', x.id) + b(open ? 'Gấp' : 'Đọc', 'readpost', x.id, false, 'primary'))
      + (open ? `<div class="hm-post">${esc(x.body).replace(/\n/g, '<br>')}</div>` : '');
  }).join('') || note('Chưa có bài nào hợp lựa chọn. Thêm bài ở mục Thế giới.');
  if (all.length && all.every(x => S.read[x.id])) h += note('Bạn đã đọc hết bài mới. Thêm bài ở mục Thế giới để có tin mới.');
  h += note('Bài lấy từ bạn đã nhập trong Thế giới. Không tự đọc to.');
  return h + row(b('📬 Thư nhà', 'mail', 'letters', false, 'primary') + b('🗞 Báo', 'mail', 'news') + b(ui.news ? '✓ Xong cài đặt' : '⚙ Cài đặt bản tin', 'nset'), 'hm-foot');
}

// ---------- 11. sổ cây, sổ món ----------
export function book() {
  const S = st.S;
  const dishes = art.DISHES, trees = D.TREES;
  const tabs = [['Sổ cây', `Sổ cây ${D.CROPS.filter(c => S.book[c.id]).length}/${D.CROPS.length}`], ['Công thức', `Công thức ${dishes.filter(d => S.book[d[1]]).length}/${dishes.length}`], ['Cây ăn quả', `Cây ăn quả ${trees.filter(t => S.book[t.id]).length}/${trees.length}`]];
  const list = ui.book === 'Sổ cây' ? D.CROPS.map(c => [c.name, S.book[c.id], cropDraw(c.id)])
    : ui.book === 'Công thức' ? dishes.map(([, n, draw]) => [n, S.book[n], draw])
      : trees.map(t => [t.name, S.book[t.id], fruitDraw(t.id)]);
  return chips(tabs, ui.book, 'bcat')
    + `<div class="hm-tiles">${list.map(([name, star, draw]) => `<div class="hm-tile ${star ? '' : 'dim'}">${thumb(draw)}<span>${star ? esc(name) : '???'}</span><small>${star ? stars(star) : ''}</small></div>`).join('')}</div>`
    + note('Làm được lần đầu thì ô sáng lên và ghi số sao cao nhất từng đạt.');
}

// ---------- 7. tủ đồ ----------
export function wardrobe(items, mine) {
  const worn = getEq(), eq = ui.wear || (ui.wear = getEq());
  const slots = Object.entries(SLOT_NAME).filter(([slot]) => mine.some(it => slotOf(it) === slot));
  if (!slots.some(([slot]) => slot === ui.slot)) ui.slot = '';
  if (!mine.length) return note('Tủ còn trống. Mua đồ ở cửa hàng trang trí trong Passport.') + row(b('🛍 Tới cửa hàng trang trí', 'towear', '', false, 'primary'));
  const list = mine.filter(it => !ui.slot || slotOf(it) === ui.slot);
  const changed = JSON.stringify(worn) !== JSON.stringify(eq);
  const wearing = Object.values(eq).map(id => items[id]?.vi).filter(Boolean);
  return note(`${changed ? 'Đang thử' : 'Đang mặc'}: ${esc(wearing.join(', ') || 'đồ thường')}`)
    + chips([['', 'Tất cả'], ...slots], ui.slot, 'wfilter')
    + `<div class="hm-wardrobe"><canvas class="hm-me" width="140" height="190"></canvas><div class="hm-tiles">${list.map(it => `<button type="button" class="hm-tile ${eq[slotOf(it)] === it.id ? 'on' : ''}" data-a="try" data-v="${slotOf(it)}:${esc(it.id)}"><canvas class="hm-item" width="72" height="80" data-i="${esc(it.id)}" data-s="${slotOf(it)}"></canvas><span>${esc(it.vi)}</span></button>`).join('')}</div></div>`
    + row(b('🛍 Mua thêm', 'towear') + b(changed ? 'Mặc bộ này' : 'Đang mặc bộ này', 'dress', '', !changed, 'primary'), 'hm-foot');
}
export function paintWardrobe(el, items, again) {
  const me = el.querySelector('.hm-me');
  if (me) lame.fit(me, ui.wear, items, again);
  el.querySelectorAll('canvas.hm-item').forEach(c => lame.fit(c, { [c.dataset.s]: c.dataset.i }, items, again));
}
