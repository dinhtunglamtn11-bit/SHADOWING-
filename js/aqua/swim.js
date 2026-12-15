// AQUA: 30 kiểu bơi. Mỗi con là một “tác nhân” có vị trí, vận tốc và kiểu bơi hiện tại.
// Kiểu bơi chỉ đặt vận tốc mong muốn (dx, dy) và độ nghiêng; phần chuyển động chung làm mượt, nên đổi kiểu không giật.
import { BY_ID } from './species.js';

const R = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pickOne = l => l[Math.random() * l.length | 0];
const TAU = Math.PI * 2;

// đi về một điểm: trả về true khi đã tới
function toward(a, x, y, v) {
  const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 30);
  a.dx = dx / d * v * k; a.dy = dy / d * v * k;
  return d < 14;
}
const point = (a, w, yMin = 0, yMax = 1) => ({ x: R(a.hw, w.W - a.hw), y: w.top + a.hh + R(yMin, yMax) * Math.max(1, w.bottom - w.top - 2 * a.hh) });
const floor = (a, w) => w.bottom - a.hh * .55;
const near = (a, w, test) => w.fish.filter(o => o !== a && test(o)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
const spot = (a, w) => (w.decor.length ? pickOne(w.decor) : null);
const side = a => (a.dx > 0 ? 1 : a.dx < 0 ? -1 : a.face);

// s = sổ nhớ riêng của lượt bơi này
export const BEHAVIOURS = {
  wave: { name: 'Lượn sóng', run(a, s, w) { s.dir ||= a.face; a.dx = s.dir * a.v; a.dy = Math.sin(w.t * 2.4 + a.seed) * a.v * .7; if (a.x > w.W - a.hw - 4) s.dir = -1; if (a.x < a.hw + 4) s.dir = 1; } },
  circle: { name: 'Vòng tròn', run(a, s, w, dt) { s.k ??= R(0, TAU); s.r ??= R(24, 52); s.k += dt * a.v / s.r * (s.cw ??= pickOne([-1, 1])); a.dx = Math.cos(s.k) * a.v; a.dy = Math.sin(s.k) * a.v; } },
  eight: { name: 'Số 8', run(a, s, w, dt) { s.k = (s.k || 0) + dt * 1.3; a.dx = Math.cos(s.k) * a.v * 1.2; a.dy = Math.cos(s.k * 2) * a.v * .8; } },
  zigzag: { name: 'Zic-zac', run(a, s, w) { s.dir ||= a.face; a.dx = s.dir * a.v; a.dy = (Math.floor(w.t * 1.6 + a.seed) % 2 ? 1 : -1) * a.v * .8; if (a.x > w.W - a.hw - 4) s.dir = -1; if (a.x < a.hw + 4) s.dir = 1; } },
  dash: { name: 'Lao nhanh', run(a, s, w) { s.p ||= point(a, w); if (toward(a, s.p.x, s.p.y, a.v * 3.2)) s.p = null; } },
  hover: { name: 'Đứng quạt vây', run(a, s, w) { a.dx = 0; a.dy = Math.sin(w.t * 2 + a.seed) * 3; a.wag = .5; } },
  dive: { name: 'Lặn sâu', run(a, s, w) { s.x ??= point(a, w).x; if (toward(a, s.x, floor(a, w) - 6, a.v * 1.3)) a.bt = Math.min(a.bt, .6); } },
  rise: { name: 'Ngoi lên', run(a, s, w) { s.x ??= point(a, w).x; if (toward(a, s.x, w.top + a.hh + 4, a.v * 1.2)) a.bt = Math.min(a.bt, .8); } },
  crawl: { name: 'Bò đáy', run(a, s, w) { s.dir ||= pickOne([-1, 1]); a.dx = s.dir * a.v * .45; a.dy = (floor(a, w) - a.y) * 1.5; if (a.x > w.W - a.hw - 4) s.dir = -1; if (a.x < a.hw + 4) s.dir = 1; } },
  glass: { name: 'Men theo kính', run(a, s, w) { s.x ??= a.x < w.W / 2 ? a.hw + 2 : w.W - a.hw - 2; s.y ||= point(a, w).y; if (toward(a, s.x, s.y, a.v)) s.y = point(a, w).y; } },
  spiral: { name: 'Xoắn ốc', run(a, s, w, dt) { s.k = (s.k || 0) + dt * 3.2; const r = 1 - (a.bt / a.dur) * .8; a.dx = Math.cos(s.k) * a.v * r * 1.4; a.dy = Math.sin(s.k) * a.v * r - 6; } },
  drift: { name: 'Trôi lững lờ', run(a, s, w) { s.d ||= { x: R(-.3, .3), y: R(-.2, .2) }; a.dx = s.d.x * a.v; a.dy = s.d.y * a.v + Math.sin(w.t + a.seed) * 4; a.wag = .3; } },
  ambush: { name: 'Rình rồi phóng', run(a, s, w) { if (a.bt > a.dur * .35) { a.dx = 0; a.dy = 0; a.wag = .2; } else { s.p ||= point(a, w); toward(a, s.p.x, s.p.y, a.v * 4); } } },
  chase: { name: 'Đuổi bạn', run(a, s, w) { s.o ||= near(a, w, () => true); if (!s.o) return void (a.bt = 0); toward(a, s.o.x, s.o.y, a.v * 1.9); if (Math.hypot(s.o.x - a.x, s.o.y - a.y) < a.hw && !s.hit) { s.hit = 1; a.bt = .3; } } },
  school: { name: 'Theo đàn', run(a, s, w) {
    const mates = w.fish.filter(o => o !== a && o.sp === a.sp);
    if (!mates.length) return void (a.bt = 0);
    const lead = mates.reduce((m, o) => (o.seed < m.seed ? o : m), mates[0]);
    if (a.seed < lead.seed) { s.p ||= point(a, w); if (toward(a, s.p.x, s.p.y, a.v)) s.p = null; } else { toward(a, lead.x - lead.face * (14 + (a.seed % 3) * 12), lead.y + ((a.seed * 7) % 36) - 18, a.v * 1.25); }
  } },
  hide: { name: 'Nấp rong', run(a, s, w) { s.d ||= spot(a, w) || { x: a.x < w.W / 2 ? a.hw : w.W - a.hw, y: floor(a, w) }; if (toward(a, s.d.x, Math.min(floor(a, w), s.d.y), a.v)) { a.dx = 0; a.dy = 0; a.alpha = .65; a.wag = .3; } } },
  roll: { name: 'Lộn vòng', run(a) { a.dx = a.face * a.v * .8; a.dy = -Math.cos((1 - a.bt / a.dur) * TAU) * a.v; a.spin = (1 - a.bt / a.dur) * TAU; }, dur: [1.1, 1.3] },
  reverse: { name: 'Giật lùi', run(a, s, w) { s.f ??= a.face; a.keepFace = s.f; a.dx = -s.f * a.v * (Math.sin(w.t * 6) > 0 ? 1 : .2); a.dy = 0; }, dur: [1.5, 3] },
  sidewalk: { name: 'Đi ngang đáy', run(a, s, w) { s.f ??= a.face; a.keepFace = s.f; a.dx = Math.sin(w.t * .9 + a.seed) * a.v * .8; a.dy = (floor(a, w) - a.y) * 2; a.tilt = Math.sin(w.t * 9) * .06; } },
  upside: { name: 'Bơi ngửa', run(a) { a.dx = a.face * a.v * .6; a.dy = 0; a.flipY = true; }, dur: [2, 4] },
  vertical: { name: 'Bơi thẳng đứng', run(a, s, w) { a.dx = Math.sin(w.t + a.seed) * 6; s.u ||= pickOne([-1, 1]); a.dy = s.u * a.v * .5; a.tilt = -Math.PI / 2 * .9; if (a.y < w.top + a.hh * 2) s.u = 1; if (a.y > floor(a, w) - a.hh) s.u = -1; }, dur: [2, 4] },
  gulp: { name: 'Đớp bọt trên mặt', run(a, s, w) { if (!s.up) { s.x ??= a.x + R(-30, 30); if (toward(a, clamp(s.x, a.hw, w.W - a.hw), w.top + a.hh, a.v * 2.2)) { s.up = 1; w.emit('gulp', a); a.bt = Math.min(a.bt, 1); } } else { a.dx = 0; a.dy = 8; a.open = Math.sin(w.t * 12) > 0; } } },
  dig: { name: 'Chúi đầu bới cát', run(a, s, w) { s.x ??= a.x; if (toward(a, s.x, floor(a, w), a.v)) { a.dx = 0; a.dy = 0; a.tilt = .7; a.open = Math.sin(w.t * 9) > 0; if (Math.random() < .08) w.emit('sand', a); } } },
  rub: { name: 'Dụi vào đá', run(a, s, w) { s.d ||= spot(a, w) || { x: a.x, y: floor(a, w) }; if (toward(a, s.d.x + Math.sin(w.t * 7) * 10, Math.min(floor(a, w), s.d.y), a.v)) a.tilt = Math.sin(w.t * 8) * .25; } },
  through: { name: 'Chui qua hang', run(a, s, w) { const d = (s.d ||= spot(a, w)); if (!d) return void (a.bt = 0); s.from ||= a.x < d.x ? -1 : 1; if (!s.in) { if (toward(a, d.x + s.from * (d.w / 2 + a.hw * .5), d.y, a.v)) s.in = 1; } else { a.behind = true; if (toward(a, d.x - s.from * (d.w / 2 + a.hw), d.y, a.v * 1.3)) a.bt = 0; } }, dur: [5, 7] },
  orbit: { name: 'Lượn quanh trang trí', run(a, s, w, dt) { const d = (s.d ||= spot(a, w)); if (!d) return void (a.bt = 0); s.k = (s.k ?? Math.atan2(a.y - d.y, a.x - d.x)) + dt * .9; a.behind = Math.sin(s.k) < 0; toward(a, d.x + Math.cos(s.k) * (d.w * .8 + a.hw * .4), d.y + Math.sin(s.k) * d.h * .35, a.v * 1.3); }, dur: [6, 10] },
  pair: { name: 'Bơi cặp song song', run(a, s, w) { s.o ||= near(a, w, o => o.sp === a.sp) || near(a, w, () => true); if (!s.o) return void (a.bt = 0); toward(a, s.o.x, s.o.y + (a.y < s.o.y ? -1 : 1) * a.hh * 1.6, a.v * 1.2); if (Math.abs(a.x - s.o.x) < 30) a.keepFace = s.o.face; } },
  line: { name: 'Xếp hàng nối đuôi', run(a, s, w) { s.o ||= near(a, w, o => o.b !== 'line' || o.s?.o !== a); if (!s.o) return void (a.bt = 0); toward(a, s.o.x - s.o.face * (s.o.hw + a.hw * .7), s.o.y, a.v * 1.3); } },
  hop: { name: 'Nhảy giật từng nhịp', run(a, s, w) { const k = (w.t * 1.4 + a.seed) % 1; if (k < .25) { if (!s.go) { s.go = 1; s.p = { x: R(-1, 1), y: R(-1, .8) }; } a.dx = s.p.x * a.v * 2.4; a.dy = s.p.y * a.v * 1.6; } else { s.go = 0; a.dx = 0; a.dy = 6; } } },
  sleep: { name: 'Ngủ nghiêng', run(a, s, w) { s.y ??= BY_ID[a.sp].bottom ? floor(a, w) : clamp(a.y + 30, w.top + a.hh, floor(a, w)); a.dx = 0; a.dy = (s.y - a.y) * .6 + Math.sin(w.t * 1.2 + a.seed) * 2; a.tilt = .22 * a.face; a.asleep = true; a.wag = .15; }, dur: [8, 16] },
};
export const BEHAVIOUR_KEYS = Object.keys(BEHAVIOURS);

const SHAPE = {
  jelly: ['drift', 'hop', 'spiral', 'rise', 'dive'], boxjelly: ['drift', 'hop', 'spiral', 'rise'], galaxy: ['drift', 'hop', 'spiral', 'eight'],
  snail: ['crawl', 'glass', 'sidewalk'], crab: ['sidewalk', 'crawl', 'dig', 'reverse'], hermit: ['sidewalk', 'crawl', 'dig', 'hide'], spider: ['sidewalk', 'crawl'], shrimp: ['crawl', 'reverse', 'hop', 'dig', 'glass'],
  mantis: ['crawl', 'ambush', 'reverse', 'dig'], lobster: ['crawl', 'reverse', 'hide', 'dig'], horseshoe: ['crawl', 'dig'], star: ['crawl', 'glass'], basket: ['crawl', 'drift'], urchin: ['crawl'], cucumber: ['crawl'], slug: ['crawl', 'glass', 'wave'],
  seahorse: ['vertical', 'hover', 'hide', 'rise', 'dive'], seadragon: ['hover', 'drift', 'hide'], octopus: ['crawl', 'hop', 'hide', 'spiral', 'orbit'], dumbo: ['hover', 'hop', 'drift', 'spiral'], squid: ['hop', 'reverse', 'dash', 'wave'],
};
const BASE = { wave: 5, circle: 2, eight: 1, zigzag: 2, dash: 1, hover: 3, dive: 2, rise: 2, glass: 1.5, spiral: .6, drift: 3, ambush: .6, chase: 1.2, hide: 1.2, roll: .4, reverse: .4, upside: .2, vertical: .2, gulp: 1, dig: .5, rub: .8, through: .9, orbit: 1.2, pair: 1.4, line: .7, hop: .6 };
const NATURE = { hyper: { dash: 4, chase: 4, roll: 4, zigzag: 3 }, lazy: { drift: 4, hover: 3, sleep: 3, dash: .2 }, shy: { hide: 5, chase: .2 }, curious: { glass: 4, orbit: 3, through: 3 }, clingy: { glass: 3, rise: 2, pair: 3 }, glutton: { dig: 4, gulp: 4 } };

export function chooseBehaviour(a, w) {
  const s = BY_ID[a.sp];
  if (w.night && !s.night && Math.random() < .4) return 'sleep';
  let table;
  if (SHAPE[s.shape]) table = Object.fromEntries(SHAPE[s.shape].map(k => [k, 2]));
  else if (s.bottom) table = { crawl: 5, dig: 2, hover: 1, sidewalk: .5, rub: 1, hide: 1, dive: 1 };
  else table = { ...BASE };
  if (s.school && w.fish.filter(o => o.sp === a.sp).length >= 4) table.school = 14; // đàn từ 4 con cùng loài
  if (s.night && !w.night) table.sleep = 1.2;
  for (const [k, m] of Object.entries(NATURE[a.nature] || {})) if (table[k]) table[k] *= m;
  if (!w.decor.length) { delete table.through; delete table.orbit; }
  delete table[a.b];
  const list = Object.entries(table);
  let r = Math.random() * list.reduce((n, [, v]) => n + v, 0);
  for (const [k, v] of list) if ((r -= v) <= 0) return k;
  return 'wave';
}

export function setBehaviour(a, name, dur) {
  const d = BEHAVIOURS[name].dur || [3, 7];
  a.b = name; a.s = {}; a.dur = a.bt = dur ?? R(d[0], d[1]);
}
export function makeAgent(o) {
  const a = { x: 0, y: 0, vx: 0, vy: 0, dx: 0, dy: 0, face: Math.random() < .5 ? -1 : 1, turn: 1, seed: Math.random() * 100, emote: '', emoteT: 0, cmd: null, ...o };
  a.turn = a.face;
  setBehaviour(a, 'hover', R(.2, 1.5));
  return a;
}

// một nhịp chuyển động. a.cmd (người chơi gọi: tới chỗ nào đó, bỏ chạy, đứng yên…) đè lên kiểu bơi.
// cá thật bơi theo nhịp: quẫy đuôi tăng tốc rồi lướt đi, không chạy đều một tốc độ
function glide(a, w) {
  if (SHAPE[BY_ID[a.sp].shape] || BY_ID[a.sp].bottom) return; // sứa, cua, ốc… có nhịp riêng
  const p = w.t * 2.6 + a.seed;
  a.dx *= 1 + Math.sin(p) * .28; a.dy *= 1 + Math.sin(p) * .14;
  a.wag *= 1 + Math.cos(p) * .45;
}
// hai con đang bơi tự do chồng lên nhau thì một con lách lên, con kia lách xuống
const TOGETHER = ['school', 'pair', 'line', 'chase', 'sleep', 'hide', 'through', 'orbit'];
function apart(a, w) {
  if (TOGETHER.includes(a.b)) return;
  for (const o of w.fish) {
    if (o === a || Math.abs(o.x - a.x) > (a.hw + o.hw) * .55 || Math.abs(o.y - a.y) > (a.hh + o.hh) * .6) continue;
    a.dy += (a.y > o.y || (a.y === o.y && a.seed > o.seed) ? 1 : -1) * a.v * .55;
  }
}

// ai đi bằng gì: con bò chỉ ở trên cát (ốc, sao biển, sên còn leo được lên kính); cá đáy chỉ ở lớp nước thấp
const CRAWL = ['snail', 'crab', 'hermit', 'spider', 'lobster', 'horseshoe', 'star', 'basket', 'urchin', 'cucumber', 'slug', 'mantis'];
const CLIMB = ['snail', 'star', 'slug'], SLOW = ['snail', 'star', 'basket', 'urchin', 'cucumber', 'slug', 'horseshoe'];
const DRIFT = ['jelly', 'boxjelly', 'galaxy', 'seahorse', 'seadragon'];
export const crawls = sp => CRAWL.includes(BY_ID[sp].shape);
// con biết hưởng ứng đồ chơi, tiếng vỗ tay, xoáy nước…
export const playful = sp => !BY_ID[sp].bottom && !crawls(sp) && !DRIFT.includes(BY_ID[sp].shape);
const floorOf = (a, w) => w.bottom - a.hh * .55;
export const lowest = (a, w) => w.bottom - (w.bottom - w.top) * .3; // trần của cá đáy
function ground(a, w, dt, fromY) {
  const shape = BY_ID[a.sp].shape, left = a.x <= a.hw * .5 + 8, right = a.x >= w.W - a.hw * .5 - 8;
  a.spin = 0; a.flipY = false;
  if (CLIMB.includes(shape) && !a.cmd && a.b === 'glass' && (left || right)) { // bám kính: bụng áp vào kính, đầu quay theo hướng leo
    a.x = left ? a.hw * .5 : w.W - a.hw * .5; a.vx = 0;
    const up = a.vy < 0 ? 1 : -1;
    a.tilt = left ? Math.PI / 2 : -Math.PI / 2; a.face = a.turn = left ? -up : up;
    a.y = Math.min(floorOf(a, w), a.y);
    return;
  }
  const floor = floorOf(a, w);
  a.y = a.y < floor ? Math.min(floor, fromY + 45 * dt) : floor; // lỡ ở trên cao thì chìm xuống
  a.vy = 0; a.tilt = Math.max(-.12, Math.min(.12, a.tilt));
}

export function swim(a, w, dt) {
  a.tilt = 0; a.spin = 0; a.flipY = false; a.keepFace = 0; a.behind = false; a.alpha = 1; a.asleep = false; a.open = false; a.wag = 1;
  const c = a.cmd;
  if (c) {
    c.t -= dt;
    const x = typeof c.x === 'function' ? c.x() : c.x, y = typeof c.y === 'function' ? c.y() : c.y;
    if (c.type === 'go') { const there = toward(a, clamp(x, a.hw * .5, w.W - a.hw * .5), clamp(y, w.top + a.hh * .5, w.bottom - a.hh * .4), a.v * (c.speed || 2.2)); if (there) { c.arrive?.(a); c.arrive = null; if (!c.stay) c.t = Math.min(c.t, c.linger ?? 0); if (c.face) a.keepFace = c.face; } }
    else if (c.type === 'flee') { const dx = a.x - x, dy = a.y - y, d = Math.hypot(dx, dy) || 1; a.dx = dx / d * a.v * 3.4; a.dy = dy / d * a.v * 2; }
    else if (c.type === 'still') { a.dx = 0; a.dy = Math.sin(w.t * 3 + a.seed) * 2; if (c.tilt) a.tilt = c.tilt; if (c.flipY) a.flipY = true; if (c.puff) a.puff = true; a.wag = .4; if (c.face) a.keepFace = c.face; }
    else if (c.type === 'spin') { a.dx = a.face * 10; a.dy = -Math.cos((1 - c.t / c.dur) * TAU) * a.v * 1.4; a.spin = (1 - Math.max(0, c.t) / c.dur) * TAU * (c.turns || 1); }
    if (c.t <= 0) { a.cmd = null; a.puff = false; c.done?.(a); }
  } else {
    a.bt -= dt;
    if (a.bt <= 0) setBehaviour(a, chooseBehaviour(a, w));
    BEHAVIOURS[a.b].run(a, a.s, w, dt);
    glide(a, w); apart(a, w);
  }
  const k = Math.min(1, dt * (c ? 4 : 2.2));
  a.vx += (a.dx - a.vx) * k; a.vy += (a.dy - a.vy) * k;
  if (a.showT > 0) a.showT -= dt;
  const show = a.showT > 0, crawl = !show && crawls(a.sp), fromY = a.y;
  if (crawl) { const top = a.v * (SLOW.includes(BY_ID[a.sp].shape) ? .45 : 1.2); a.vx = clamp(a.vx, -top, top); a.vy = clamp(a.vy, -top, top); }
  a.x += a.vx * dt; a.y += a.vy * dt;
  a.x = clamp(a.x, a.hw * .5, w.W - a.hw * .5);
  a.y = clamp(a.y, w.top + a.hh * .5, w.bottom - a.hh * .4);
  const want = a.keepFace || (Math.abs(a.vx) > 4 ? side(a) : a.face);
  a.face = want;
  a.turn += clamp(a.face - a.turn, -dt * 7, dt * 7);
  if (crawl) ground(a, w, dt, fromY);
  else if (!show && BY_ID[a.sp].bottom && a.y < lowest(a, w)) { a.y = Math.min(lowest(a, w), fromY + 45 * dt); a.vy = Math.max(0, a.vy); }
  a.speed = Math.hypot(a.vx, a.vy);
  a.frame = (a.frame || 0) + dt * (4 + a.speed * .22) * a.wag;
  if (a.emoteT > 0) { a.emoteT -= dt; if (a.emoteT <= 0) a.emote = ''; }
}
export const emote = (a, sym, secs = 1.6) => { a.emote = sym; a.emoteT = secs; };
