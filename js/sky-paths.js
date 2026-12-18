// Kiểu bay và lộ trình của vật thể lạ. Chỉ là phép tính (không DOM).
// 20 kiểu cũ (mỗi món một kiểu chính) + 10 kiểu mới (kiểu phụ), ghép với lộ trình trong sky-routes.js.
// Kiểu lượn (rail) tính theo chiều trái → phải: x = đi tới, y = độ cao; rồi đặt lên đường bay (ngang, dọc, chéo, cong, sát rìa…).
// Kiểu tự đi đường riêng (toss, rebound, plunge, hover) tính thẳng trên màn hình.
import { BY_ID } from './sky-data.js';
import { rnd, clamp, lerp, track, routeFor, exitRay } from './sky-routes.js';

export const STYLES = {
  wave: ['Lượn sóng', 'Wave', 'sea10 sea12 space11 ride3 ride4 ride6 ride9 critter7 critter9 toy3 music1'],
  hop: ['Nhảy vọt', 'Hop', 'sea2 myth3 myth8 myth10 ride2 stray9 stray12 critter1 critter3 critter15 sport4 music3'],
  pulse: ['Bơi giật nhịp', 'Pulse', 'sea1 sea3 sea6'],
  glide: ['Lướt vòng cung', 'Glide', 'sea4 sea8 sea11 space10 space12 ride11 stray11 critter16 critter19 weather19 sport9 music7 gem10 gadget7'],
  flap: ['Vỗ cánh bổ nhào', 'Swoop', 'myth2 myth4 myth6 myth9 ride10 stray8 critter11 critter13 critter17 sport3'],
  serpent: ['Uốn khúc', 'Serpentine', 'myth1 myth7 myth12 ride12 weather14 garden10 gem9'],
  loop: ['Lộn vòng', 'Loop', 'myth11 space4 space7 ride1 weather12 critter6 toy2 gem7 gadget10'],
  zigzag: ['Giật zíc zắc', 'Zigzag', 'myth5 space1 ride5 weather4 garden3 music2 gadget3'],
  drift: ['Trôi theo gió', 'Drift', 'sea5 sea9 space3 space9 ride7 ride8 stray1 stray4 stray6 garden6 garden11 weather13 music10 gem5 gadget9'],
  tumble: ['Lộn nhào không trọng lực', 'Tumble', 'sea7 space2 space5 space6 space8 stray2 stray3 stray5 stray7 stray10 toy5 food1 toy4 gem2 gem3 gadget5'],
  spiral: ['Xoắn ốc', 'Spiral', 'toy1 toy10 weather9 garden12 food11 weather3 sport7 music8 gem1'],
  eight: ['Lượn hình số 8', 'Figure eight', 'garden15 garden2 weather20 garden19 toy16 toy20 music4'],
  bounce: ['Nảy tưng tưng', 'Bounce', 'toy6 food12 toy12 food2 critter5 toy7 sport1 sport2'],
  swing: ['Đu đưa', 'Swing', 'toy14 weather18 toy9 food13 garden18 critter4 critter10 sport8 music6 gem4'],
  meteor: ['Lao xuống như sao băng', 'Meteor dive', 'weather7 food5 weather2 garden7 food6 weather17'],
  rise: ['Bay vút lên', 'Lift off', 'weather5 food19 garden13 toy19 weather10 food20 critter20 sport10 gadget1'],
  peek: ['Dừng lại ngó nghiêng', 'Stop and peek', 'critter2 toy15 food7 food14 critter14 critter18 weather16 food18 music9 gem8 gadget2'],
  flutter: ['Chập chờn', 'Flutter', 'garden1 garden5 garden14 garden8 weather15 garden4 critter12 music5 gadget8'],
  stairs: ['Leo bậc thang', 'Stair climb', 'toy8 garden9 toy11 toy17 food3 food8 garden17 critter8 food10 sport5 gadget6'],
  boomerang: ['Quay đầu vòng lại', 'Boomerang', 'toy13 toy18 food4 food9 food15 food16 food17 weather1 weather6 weather8 weather11 garden16 garden20 sport6 gem6 gadget4'],
  // 10 kiểu mới: món nào có tên trong danh sách thì dùng làm kiểu phụ (thứ tư = 'phụ')
  orbit: ['Vòng quanh tâm', 'Orbit', 'space1 space2 space4 space6 space8 space10 space11 space12 weather5 weather6 weather7 weather9 weather17 weather18 toy1 toy9 toy10 toy20 food1 garden5 myth1 myth11 myth12 sea9 sea11 critter18 gem6 gem1 gadget10 music8 sport6', 1],
  pendulum: ['Con lắc lớn', 'Big pendulum', 'stray10 stray1 stray7 stray8 stray12 toy14 toy7 toy16 toy18 ride3 ride7 ride8 weather13 weather18 sea1 sea9 critter4 critter10 garden18 food11 food20 gem4 gadget5 music6', 1],
  toss: ['Ném parabol', 'Thrown arc', 'food3 food5 food6 food7 food8 food9 food12 food14 food16 food17 food18 toy4 toy5 toy6 toy13 toy17 stray2 stray3 stray4 stray5 stray6 stray9 critter1 critter5 critter8 space5 space7 sea2 sea5 sport1 sport2 sport6 sport3 gem1 music4', 1],
  rebound: ['Nảy tường', 'Wall bounce', 'toy4 toy5 toy6 toy12 toy13 toy14 toy15 space5 space7 critter1 critter3 critter5 critter6 critter8 weather2 weather4 sea2 sea5 garden2 garden4 ride5 stray11 food12 sport1 sport2 sport6 sport4 sport5 music3', 1],
  longs: ['Chữ S dài', 'Long S-curve', 'sea4 sea10 sea11 sea12 myth1 myth7 myth8 myth12 ride4 ride6 ride11 ride12 space4 garden1 garden3 garden10 garden14 garden19 weather8 weather9 weather14 weather20 toy2 toy10 critter13 critter17 music5 music10 gem9 sport5', 1],
  dash: ['Tăng tốc rồi phanh gấp', 'Dash and brake', 'space1 space7 space12 ride1 ride2 ride5 ride10 ride12 toy8 toy11 toy13 toy15 myth2 myth3 myth4 critter3 critter6 critter11 critter12 critter19 sea3 sea12 weather4 weather12 stray8 sport5 sport9 gadget8 music2', 1],
  flock: ['Bay theo đàn', 'Flock', 'sea1 sea2 sea3 sea6 myth2 myth5 garden1 garden2 garden3 garden5 garden6 garden7 garden8 garden19 weather1 weather2 weather3 weather7 weather11 weather13 critter7 critter11 critter13 critter17 stray1 stray4 toy2 toy3 toy10 gem4 music4 gadget8', 1],
  dodge: ['Né ngón tay', 'Dodge', 'critter2 critter4 critter7 critter8 critter10 critter11 critter12 critter14 myth2 myth5 myth6 myth8 garden1 garden2 garden5 garden15 sea5 sea6 space5 space6 space9 stray2 toy9 toy14 weather15 weather16 weather20 gem1 gem9 gadget3 sport3', 1],
  plunge: ['Thả rơi rồi vọt lên', 'Drop and zoom', 'space3 space7 space8 ride7 stray1 stray10 stray11 weather2 weather4 weather12 food5 food7 food9 toy5 toy9 toy14 garden7 garden11 garden12 critter1 critter6 critter8 sea2 sea5 myth4 myth9 sport1 sport7 gem1 gadget5 music3', 1],
  hover: ['Lượn quanh một điểm rồi vút đi', 'Circle and dart', 'garden1 garden2 garden3 garden4 garden5 garden14 garden15 myth2 myth4 myth9 myth11 critter11 critter12 critter13 critter17 space1 space2 space10 space12 sea1 sea3 sea4 ride1 ride7 ride10 toy2 toy10 weather6 weather13 weather17 gadget8 gadget7 music4 gem10', 1],
};
const OLD_NAMES = Object.keys(STYLES).filter(s => !STYLES[s][3]), NEW_NAMES = Object.keys(STYLES).filter(s => STYLES[s][3]);
export const OLD = new Set(OLD_NAMES);
const OF = {};
for (const s of OLD_NAMES) for (const id of STYLES[s][2].split(' ')) OF[id] = s;
export const styleOf = k => (BY_ID[k] && OF[k]) || 'wave';

// kiểu phụ (2–3 kiểu/món): kiểu mới có tên món, thiếu thì bù từ kiểu cũ gần với kiểu chính
const NEAR = {
  wave: 'serpent eight', hop: 'bounce glide', pulse: 'wave drift', glide: 'wave drift', flap: 'glide wave', serpent: 'wave eight', loop: 'spiral tumble', zigzag: 'serpent flutter',
  drift: 'wave flutter', tumble: 'drift spiral', spiral: 'eight drift', eight: 'wave spiral', bounce: 'hop swing', swing: 'eight wave', meteor: 'glide flap', rise: 'drift flutter',
  peek: 'drift flutter', flutter: 'drift wave', stairs: 'wave zigzag', boomerang: 'wave glide',
};
const ALT = {};
for (const id of Object.keys(OF)) {
  const l = NEW_NAMES.filter(s => STYLES[s][2].split(' ').includes(id)).slice(0, 3);
  for (const s of NEAR[OF[id]].split(' ')) if (l.length < 2) l.push(s);
  ALT[id] = l;
}
export const altsOf = k => ALT[k] || [];

const { PI, sin, cos, atan, atan2, abs, min, max, floor, hypot, exp, pow } = Math;
const ZIG = [0, -70, 40, -50, 60, -30, 0];
// u: 0 → 1. p = { top, H, x(q): đổi phần đường đã đi thành toạ độ }. Trả [x, y, góc quay]
const PATHS = {
  wave: (u, p) => [p.x(u), p.top + sin(u * PI * 3) * 28, cos(u * PI * 3) * 6],
  hop: (u, p) => { const a = (u * 4) % 1; return [p.x(u), p.top + 45 - sin(a * PI) * 95, u < 1 ? -cos(a * PI) * 14 : 0]; },
  pulse: (u, p) => {
    const i = floor(u * 6), a = u * 6 - i; // mỗi nhịp: đạp một cái vọt lên rồi từ từ chìm xuống
    return [p.x((i + a - sin(2 * PI * a) * 0.13) / 6), p.top + (a < 0.3 ? 30 - 200 * a : -30 + (a - 0.3) * 60 / 0.7), 0];
  },
  glide: (u, p) => [p.x(u), p.top - 60 + sin(u * PI) * 130, cos(u * PI) * 10],
  flap: (u, p) => { const z = (u - 0.5) / 0.14, d = exp(-z * z); return [p.x(u), p.top - 25 + d * 140 + sin(u * PI * 14) * 8, -z * d * 32]; },
  serpent: (u, p) => [p.x(u), p.top + sin(u * PI * 6) * 55, cos(u * PI * 6) * 18],
  // Lộn vòng: sà xuống lấy đà, vẽ một vòng tròn đều, rồi vút lên. Đi theo độ dài đường nên tốc độ đều, mũi luôn hướng theo đường bay.
  loop: (u, p) => {
    const R = min(110, p.H * 0.17, p.W * 0.2), y0 = min(p.H - p.h - 10, max(p.top + 40, 2 * R + 30));
    const start = p.x(0), span = p.x(1) - start, L1 = span * 0.45, L2 = span - L1, C = 2 * PI * R;
    const d = u * (span + C), deg = 180 / PI;
    if (d < L1) { const s = d / L1; return [start + d, y0 - 70 * (1 - s) ** 2, atan(140 * (1 - s) / L1) * deg]; }
    if (d < L1 + C) { const a = (d - L1) / R; return [start + L1 + sin(a) * R, y0 - (1 - cos(a)) * R, -a * deg]; }
    const s = (d - L1 - C) / L2;
    return [start + L1 + s * L2, y0 - 110 * s * s, -360 - atan(220 * s / L2) * deg];
  },
  zigzag: (u, p) => {
    const i = min(5, floor(u * 6)), a = min(1, (u * 6 - i) / 0.5), m = a * a * (3 - 2 * a); // lao tới rồi khựng lại
    return [p.x((i + m) / 6), p.top + ZIG[i] + (ZIG[i + 1] - ZIG[i]) * m, (ZIG[i + 1] > ZIG[i] ? 1 : -1) * sin(a * PI) * 12];
  },
  drift: (u, p) => [p.x(u) + sin(u * PI * 6) * 22, p.top - 50 + u * 100 + sin(u * PI * 4) * 16, sin(u * PI * 4 + 0.5) * 15],
  tumble: (u, p) => [p.x(u), p.top + sin(u * PI * 2) * 45, u * 540],
  spiral: (u, p) => [p.x(u) + sin(u * PI * 10) * 38, p.top + 25 - cos(u * PI * 10) * 38, 0],
  eight: (u, p) => [p.x(u) + sin(u * PI * 4) * 70, p.top + 20 + sin(u * PI * 8) * 42, cos(u * PI * 8) * 9],
  bounce: (u, p) => { const base = min(p.H - p.h - 10, p.top + 150), a = abs(sin(u * PI * 5)); return [p.x(u), base - a * (170 - u * 60), (a - 0.5) * 8]; },
  swing: (u, p) => { const a = sin(u * PI * 6); return [p.x(u) + a * 45, p.top - 10 + a * a * 65, -a * 28]; },
  meteor: (u, p) => [p.x(u), 8 + u * u * (p.top + 200), 8 + u * 20],
  rise: (u, p) => [p.x(u) + sin(u * PI * 6) * 14, p.top + 170 - u * (p.top + 150), -12 + sin(u * PI * 6) * 6],
  peek: (u, p) => { // bay vào giữa, dừng ngó trái ngó phải, rồi đi tiếp
    const ease = a => a * a * (3 - 2 * a), stop = u > 0.34 && u < 0.66;
    const q = u <= 0.34 ? ease(u / 0.34) / 2 : stop ? 0.5 : 0.5 + ease((u - 0.66) / 0.34) / 2;
    return [p.x(q), p.top + sin(u * PI * 8) * 9, stop ? sin((u - 0.34) / 0.32 * PI * 4) * 14 : 0];
  },
  flutter: (u, p) => [p.x(u) + sin(u * PI * 9) * 20, p.top + 10 + sin(u * PI * 14) * 22 + sin(u * PI * 5) * 34, sin(u * PI * 18) * 11],
  stairs: (u, p) => { const i = min(5, floor(u * 6)), a = min(1, (u * 6 - i) * 1.8), m = a * a * (3 - 2 * a); return [p.x((i + m) / 6), p.top + 100 - (i + m) * 26 - sin(a * PI) * 26, sin(a * PI) * -10]; },
  boomerang: (u, p) => [p.x(u + sin(u * PI * 2) * 0.22), p.top + 20 + sin(u * PI * 2) * 70, sin(u * PI * 4) * 22],
  // ---- kiểu mới (lượn dọc đường) ----
  // Con lắc lớn: dây treo trên cao, vật đu qua đu lại một lần rưỡi trong khi điểm treo trôi đi
  pendulum: (u, p) => {
    const L = p.W + 2 * p.w, th = 0.95 * sin(u * PI * 3), A = min(0.15 * L, 240), Lr = A / sin(0.95);
    return [p.x(u) + Lr * sin(th), p.top + Lr * (cos(th) - 1) + 50, -th * 40];
  },
  // Chữ S dài: một đường cong S lớn
  longs: (u, p) => { const A = 200, L = p.W + 2 * p.w; return [p.x(u), p.top + A * sin(u * PI * 2), atan(A * PI * 2 * cos(u * PI * 2) / L) * 90 / PI]; },
  flock: (u, p) => [p.x(u), p.top + sin(u * PI * 4) * 34, cos(u * PI * 4) * 7],
  dodge: (u, p) => [p.x(u), p.top + sin(u * PI * 2.6) * 40, cos(u * PI * 2.6) * 6],
  // Tăng tốc rồi phanh gấp: bò chậm, lao lên tốc độ cao, phanh khựng lại ngả người về sau, đứng thở, rồi chạy tiếp
  dash: (u, p) => {
    let q, r;
    if (u < 0.18) { q = 0.06 * u / 0.18; r = 0; }
    else if (u < 0.52) { const t = (u - 0.18) / 0.34; q = 0.06 + 0.5 * pow(t, 2); r = 6 * t; }
    else if (u < 0.6) { const t = (u - 0.52) / 0.08; q = 0.56 + 0.04 * (1 - (1 - t) ** 3); r = 6 - 20 * t; }
    else if (u < 0.8) { const t = (u - 0.6) / 0.2; q = 0.6 + 0.006 * t; r = -14 * (1 - t) ** 2; }
    else { const t = (u - 0.8) / 0.2; q = 0.606 + 0.394 * pow(t, 2.2); r = 0; }
    return [p.x(q), p.top + (u > 0.55 && u < 0.8 ? sin(u * 70) * 3 : 0), r];
  },
};
// Đi theo độ dài đường nên tốc độ đều
const FACT = {
  // Vòng quanh tâm: bay vào giữa, quay quanh một quỹ đạo elip rồi bay ra
  orbit: p => {
    const L = p.W + 2 * p.w, sc = L / 2 - p.w / 2, rx = min(150, L * 0.13), ry = 105, nt = L > 1300 ? 1 : 2, pts = [];
    for (let i = 0; i <= 40; i++) pts.push([sc * i / 40, ry]);
    for (let i = 1; i <= 100 * nt; i++) { const f = i / (100 * nt) * 2 * PI * nt; pts.push([sc + rx * sin(f), ry * cos(f)]); }
    for (let i = 1; i <= 40; i++) pts.push([lerp(sc, L, i / 40), ry]);
    const tr = track(pts, 500);
    return u => { const [x, y, tx, ty] = tr.at(u * tr.len); return [x - p.w, p.top + y, 32 * sin(atan2(ty, tx))]; };
  },
};
// kiểu có trọng lực / hướng riêng, khi đi lộ trình không ngang
const ALT_RAIL = {
  meteor: p => u => [p.x(pow(u, 1.7)), p.top, 8 + u * 12],
  rise: p => u => [p.x(pow(u, 1.5)) + sin(u * PI * 6) * 0, p.top + sin(u * PI * 6) * 14, sin(u * PI * 6) * 6],
};

// góc nghiêng của mũi theo hướng bay (độ); tối đa ~42°, mượt, quay ngược hướng thì về 0
const headRot = (tx, ty, rtl) => 42 * sin(rtl ? -atan2(ty, -tx) : atan2(ty, tx));
const N = 240, WOB = new Set(["drift", "spiral", "eight", "swing", "flutter"]); // kiểu có nét lượn dọc đường
const rotFrom = (P, i, rtl) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)]; return headRot(b[0] - a[0], b[1] - a[1], rtl); };

function rail(style, base, want, env, rv) {
  const { W, H, w, h } = env, aw = W - w, ah = H - h;
  const old = OLD.has(style) && base === 'H', rt = routeFor(base, want, old ? { ...env, ext: 0 } : env, rv), L = rt.len;
  const p = { top: old ? env.top : 200, H: old ? H : 1000, W: L - 2 * w, h, w, x: q => -w + L * q };
  const fn = base !== 'H' && ALT_RAIL[style] ? ALT_RAIL[style](p) : FACT[style] ? FACT[style](p) : u => PATHS[style](u, p);
  const raw = Array.from({ length: N + 1 }, (_, i) => fn(rt.tw ? rt.tw(i / N) : i / N));
  const T = p.top;
  let mid = 0, hr = 0, k = 1;
  if (!old) {
    const ds = raw.map(r => r[1] - T), lo = min(...ds), hi = max(...ds);
    mid = (lo + hi) / 2; hr = (hi - lo) / 2; k = hr > rt.lh ? rt.lh / hr : 1;
  }
  const dOf = r => (old ? r[1] - T : (r[1] - T - mid) * k);
  let tr = rt.track;
  if (rt.make) {
    const room = hr * k + 8;
    if (rt.kind === 'H') tr = rt.make(old ? min(env.top, ah) : clamp(env.top, room, max(room, ah - room)));
    else {
      const lo = room, hi = aw - room, edge = rv('xs') < 0.5;
      tr = rt.make(hi <= lo ? aw / 2 : env.reading ? (edge ? lo + rv('xj') * 14 : hi - rv('xj') * 14) : lo + rv('x') * (hi - lo));
    }
  }
  const rtl = rt.rtl;
  const pts = raw.map((r, i) => {
    let s0 = clamp(r[0] + w, 0, L);
    if (!old && WOB.has(style)) { const sl = L * (rt.tw ? rt.tw(i / N) : i / N), off = s0 - sl; if (abs(off) < 120) { const [lx, ly] = tr.at(clamp(sl, 0, L)); s0 = clamp(sl + off * clamp(1 - Math.hypot(max(-lx, lx - aw, 0), max(-ly, ly - ah, 0)) / (0.7 * min(w, h)), 0, 1), 0, L); } } // nét lượn dọc đường cũng tắt dần ngoài mép
    const s = rt.warp ? rt.warp(s0) : s0;
    const [bx, by, tx, ty] = tr.at(s), out = Math.hypot(max(-bx, bx - aw, 0), max(-by, by - ah, 0)), d = dOf(r) * (old ? 1 : clamp(1 - out / (0.7 * min(w, h)), 0, 1)); // ngoài mép thì không lệch ngang, để vào và ra đúng từ ngoài
    const nx = rtl ? ty : -ty, ny = rtl ? -tx : tx;
    // còn thấy trên màn hình thì vật nằm trọn trong màn hình; không bao giờ ra xa mép hơn chính đường nền
    return [clamp(bx + nx * d, min(0, bx), max(aw, bx)), clamp(by + ny * d, min(0, by), max(ah, by)), headRot(tx, ty, rtl) + (rtl ? -r[2] : r[2])];
  });
  return { pts, rtl };
}

// ---- kiểu tự đi đường riêng ----
const SCRIPT = {
  // Ném parabol: văng lên theo một vòng cung (từ góc dưới sang bên kia, hoặc phun từ đáy lên rồi rơi xuống)
  toss(env, rv) {
    const { W, H, w, h } = env, aw = W - w, ah = H - h, M = 28, fountain = rv('var') < 0.35 || (env.reading && rv('var') < 0.7);
    const P = [];
    if (fountain) {
      const lo = env.reading ? 0.02 : 0.1, x0 = (env.reading ? (rv('xs') < 0.5 ? lo : 0.98 - 0.0) : lo + 0.8 * rv('x0')) * aw;
      const x1 = clamp(x0 + (rv('dx') - 0.5) * 0.5 * aw, 0, aw), ya = ah * (0.08 + 0.3 * rv('ya')), y0 = H + M;
      for (let i = 0; i <= N; i++) { const u = i / N; P.push([lerp(x0, x1, u), y0 - 4 * (y0 - ya) * u * (1 - u), 0]); }
      return fin(P, x1 < x0 || (x1 === x0 && rv('face') < 0.5), env);
    }
    const rtl = rv('side') < 0.5, ya = ah * (0.05 + 0.22 * rv('ya')), y0 = ah * (0.55 + 0.4 * rv('y0')), y1 = ah * (0.5 + 0.4 * rv('y1'));
    const lift = (y0 + y1) / 2 - ya;
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = rtl ? W + M - u * (W + w + 2 * M) : -w - M + u * (W + w + 2 * M);
      P.push([x, clamp(y0 + (y1 - y0) * u - 4 * lift * u * (1 - u), 0, ah), 0]);
    }
    return fin(P, rtl, env);
  },
  // Nảy tường: bay chéo, chạm mép trên / dưới (hoặc hai bên) rồi bật lại vài lần
  rebound(env, rv) {
    const { W, H, w, h } = env, aw = W - w, ah = H - h, vert = rv('ax') < 0.35, nb = [2.5, 3.25, 4][floor(rv('nb') * 3) % 3], y0 = 0.15 + 0.7 * rv('y0'), dir = rv('dr') < 0.5 ? 1 : -1;
    const tri = z => 1 - abs((((z % 2) + 2) % 2) - 1), rev = rv('side') < 0.5, P = [], M = 28, Lx = W + 2 * w + 2 * M, Ly = H + 2 * h + 2 * M;
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = tri(y0 + dir * nb * u);
      P.push(vert ? [aw * a, rev ? H + M - Ly * u : -h - M + Ly * u, 0] : [rev ? W + M - Lx * u : -w - M + Lx * u, ah * a, 0]);
    }
    return fin(P, vert ? rv('face') < 0.5 : rev, env);
  },
  // Thả rơi rồi vọt lên: rơi từ trên xuống, chạm đáy khựng lại, rồi phóng vút lên
  plunge(env, rv) {
    const { W, H, w, h } = env, aw = W - w, ah = H - h, P = [], M = 28;
    const lo = env.reading ? 0.0 : 0.1, x1 = env.reading ? (rv('xs') < 0.5 ? 0.01 : 0.99) * aw : (lo + 0.8 * rv('x1')) * aw;
    const x2 = clamp(x1 + (rv('dx') - 0.5) * 0.4 * aw, 0, aw), yL = ah * (0.6 + 0.3 * rv('yl'));
    for (let i = 0; i <= N; i++) {
      const u = i / N, sm = u * u * (3 - 2 * u);
      let y, r = 0;
      if (u < 0.46) y = -h - M + (yL + h + M) * (u / 0.46) ** 2;
      else if (u < 0.6) { const t = (u - 0.46) / 0.14; y = yL - sin(t * PI) * 9; r = sin(t * PI * 3) * 12 * (1 - t); }
      else y = yL - (yL + h + M) * ((u - 0.6) / 0.4) ** 2.2;
      P.push([lerp(x1, x2, sm), y, r]);
    }
    return fin(P, x2 < x1 || (x2 === x1 && rv('face') < 0.5), env, true);
  },
  // Lượn quanh một điểm rồi vút đi: bay vào, quay 1–2 vòng nhỏ quanh một điểm, rồi phóng ra theo hướng mới
  hover(env, rv) {
    const { W, H, w, h } = env, aw = W - w, ah = H - h, rd = env.reading;
    const r = max(36, rd ? 44 : min(84, aw * 0.17, ah * 0.17));
    const cx = clamp(rd ? (rv('s') < 0.5 ? r + 10 : aw - r - 10) : aw * (0.25 + 0.5 * rv('cx')), r + 6, max(r + 6, aw - r - 6));
    const cy = clamp(ah * (0.2 + 0.5 * rv('cy')), r + 6, max(r + 6, ah - r - 6));
    const e = floor(rv('e') * 4) % 4, ang = (rv('an') - 0.5) * 0.7;
    const d0 = [[1, 0], [-1, 0], [0, 1], [0, -1]][e], d = [d0[0] * cos(ang) - d0[1] * sin(ang), d0[0] * sin(ang) + d0[1] * cos(ang)];
    const turn = rv('t') < 0.5 ? 1 : -1, nt = [1.25, 1.75, 1.0][floor(rv('n') * 3) % 3], C = [cx, cy];
    const T = [C[0] + turn * r * d[1], C[1] - turn * r * d[0]], phi0 = atan2(T[1] - C[1], T[0] - C[0]);
    // lùi theo hướng bay cho đến khi hẳn ngoài màn hình
    const S = exitRay(T, [-d[0], -d[1]], env), pts = [];
    for (let i = 0; i <= 40; i++) pts.push([lerp(S[0], T[0], i / 40), lerp(S[1], T[1], i / 40)]);
    const nc = floor(110 * nt);
    for (let i = 1; i <= nc; i++) { const f = phi0 + turn * 2 * PI * nt * i / nc; pts.push([C[0] + r * cos(f), C[1] + r * sin(f)]); }
    const Q = pts.at(-1), fe = phi0 + turn * 2 * PI * nt, d2 = [-turn * sin(fe), turn * cos(fe)], X = exitRay(Q, d2, env);
    for (let i = 1; i <= 40; i++) pts.push([lerp(Q[0], X[0], i / 40), lerp(Q[1], X[1], i / 40)]);
    const tr = track(pts, 500), L = tr.len, la = tr.near(T) / L, lc = tr.near(Q) / L;
    // thời gian: 30% bay vào, 45% lượn, 25% vút đi (càng lúc càng nhanh)
    const warp = u => (u < 0.3 ? la * u / 0.3 : u < 0.75 ? lerp(la, lc, (u - 0.3) / 0.45) : lerp(lc, 1, ((u - 0.75) / 0.25) ** 1.7));
    const P = Array.from({ length: N + 1 }, (_, i) => { const [x, y] = tr.at(warp(i / N) * L); return [x, y, 0]; });
    return fin(P, d[0] < 0 || (abs(d[0]) < 0.05 && rv('face') < 0.5), env);
  },
};
// dựng kết quả cho kiểu tự đi: mũi theo hướng bay (tính từ chính các điểm), không ra ngoài chiều rộng / cao màn hình khi còn thấy
function fin(P, rtl, env, keepTilt) {
  const { W, H, w, h } = env, aw = W - w, ah = H - h;
  const pts = P.map((q, i) => [q[0], q[1], rotFrom(P, i, rtl) * (keepTilt ? 0.6 : 1) + (rtl ? -q[2] : q[2])]);
  return { pts, rtl };
}

// kiểu hợp với lộ trình nào (H ngang, V dọc [d xuống, u lên], D chéo, C cong, A cung, M vào giữa dừng ngó, R sát rìa, G vòng cả màn hình – chỉ món huyền thoại, F tự đi)
const FLOW = ['H', 'V', 'D', 'C', 'A', 'M', 'R', 'G'];
const KINDS = {
  wave: FLOW, hop: ['H', 'D'], pulse: ['H', 'V', 'D', 'C', 'A', 'R'], glide: FLOW, flap: ['H', 'V', 'D', 'C', 'A', 'R', 'G'], serpent: FLOW,
  loop: ['H', 'V', 'D', 'A'], zigzag: FLOW, drift: FLOW, tumble: FLOW, spiral: ['H', 'V', 'D', 'C', 'A', 'R', 'G'], eight: ['H', 'V', 'D', 'A', 'R', 'G'],
  bounce: ['H', 'Dd'], swing: FLOW, meteor: ['H', 'Dd', 'Vd'], rise: ['H', 'Vu', 'Du'], peek: ['H', 'V', 'D', 'C', 'M'], flutter: FLOW,
  stairs: ['H', 'V', 'D', 'A', 'C'], boomerang: ['H', 'V', 'D', 'A', 'C', 'G'],
  orbit: ['H', 'V', 'D', 'A'], pendulum: ['H'], longs: ['H', 'V', 'D', 'A'], dash: ['H', 'V', 'D', 'A', 'R'], flock: ['H', 'V', 'D', 'C', 'A', 'R', 'G'], dodge: ['H', 'V', 'D', 'A'],
  toss: ['F'], rebound: ['F'], plunge: ['F'], hover: ['F'],
};
export const KINDS_OF = s => KINDS[s];
export const KINDS_LIST = KINDS;
const KW = { H: 3, V: 1.3, D: 1.2, C: 1.5, A: 1.1, M: 0.7, R: 0.8, F: 1, G: 0 };
// đang đọc toàn màn hình: ưu tiên sát mép, chữ ít bị che
const KW_READ = { H: 0.7, V: 3, D: 0.25, C: 3, A: 0.5, M: 0.15, R: 3, F: 1, G: 0 };
const READ_STYLE = { rebound: 0.15, toss: 0.35, hover: 0.5, orbit: 0.3, pendulum: 0.6, loop: 0.5 };
const kindWeight = (kind, style, tier, reading) => {
  const c = kind[0];
  let w = (reading ? KW_READ : KW)[c];
  if (c === 'G') w = tier === 2 ? (reading ? 6 : 7) : 0;
  else if (tier && 'CAMR'.includes(c)) w *= 1.6;
  if (c === 'M' && style === 'peek') w *= 5;
  return w;
};
const pickW = (list, ws, r) => { const sum = ws.reduce((a, b) => a + b, 0); if (!(sum > 0)) return list[0]; let a = 0; r *= sum; for (let i = 0; i < list.length; i++) { a += ws[i]; if (r < a) return list[i]; } return list.at(-1); };

// món + lần xuất hiện → kiểu bay và lộ trình (cố định theo mã lần xuất hiện)
export function choose(hit, env) {
  const rv = tag => rnd(hit.id, tag), tier = BY_ID[hit.k]?.tier || 0;
  const styles = [styleOf(hit.k), ...altsOf(hit.k)];
  const sw = styles.map((s, i) => (i ? 0.5 / (styles.length - 1) : 0.5) * (env.reading ? READ_STYLE[s] ?? 1 : 1));
  const style = pickW(styles, sw, rv('style'));
  const ks = KINDS[style], kind = pickW(ks, ks.map(k => kindWeight(k, style, tier, env.reading)), rv('kind'));
  return { style, kind: kind[0], want: kind[1] };
}
export function flight(style, base, want, env, rv) {
  return SCRIPT[style] ? SCRIPT[style](env, rv) : rail(style, base, want, env, rv);
}
const toFrames = pts => pts.map(([x, y, r]) => ({ transform: `translate(${Math.round(x)}px, ${Math.round(y)}px) rotate(${Math.round(r * 10) / 10 || 0}deg)` }));
const lengthOf = pts => { let n = 0; for (let i = 1; i < pts.length; i++) n += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n; };
export const SPEED = 0.24; // điểm ảnh mỗi mili giây (đường dài thì bay lâu hơn, nhưng không quá 13 giây; món hiếm lâu hơn)
export function durationOf(len, tier, style) {
  const b = len / SPEED * (style === 'dodge' ? 1.15 : 1);
  return Math.round(tier === 2 ? clamp(b * 1.4, 11000, 18000) : tier === 1 ? clamp(b * 1.15, 9000, 15000) : clamp(b, 8000, 13000));
}

// kế hoạch bay cho một lần xuất hiện. env: { W, H, w, h, reading }
export function plan(hit, env) {
  const rv = tag => rnd(hit.id, tag), tier = BY_ID[hit.k]?.tier || 0, ah = Math.max(0, env.H - env.h);
  const top = Math.min(ah, env.reading ? (rv('rt') < 0.5 ? 8 + rv('ry') * 30 : Math.max(0, ah - 150 + rv('ry') * 60)) : 70 + rv('y') * Math.max(0, env.H * 0.55 - 70));
  const e = { ...env, top, tier, ext: 60 }, c = choose(hit, e), f = flight(c.style, c.kind, c.want, e, rv), len = lengthOf(f.pts);
  return { style: c.style, kind: c.kind, rtl: f.rtl, pts: f.pts, frames: toFrames(f.pts), len, duration: durationOf(len, tier, c.style) };
}

// các khung hình cho element.animate của một kiểu (xem thử, phép thử): lộ trình ngang (hoặc kind) từ ngoài mép này sang ngoài mép kia
export function frames(style, { W, H, w, h, top, rtl, kind, reading }, n) {
  const env = { W, H, w, h, top: top ?? 70, reading, tier: 0 }, rv = tag => (tag === 'side' ? (rtl ? 0.9 : 0.1) : rnd('xem', tag));
  const f = flight(style, kind || (SCRIPT[style] ? 'F' : 'H'), undefined, env, rv);
  return toFrames(f.pts);
}
