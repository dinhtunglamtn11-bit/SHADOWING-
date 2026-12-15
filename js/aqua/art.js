// AQUA: nét vẽ 150 loài (mục 24 của thiết kế, theo mẫu aqua-mau/). Khung thiết kế 64×44, cá nhìn sang phải.
// Hạng càng cao càng nhiều điểm ảnh, vây dài hơn, có vảy viền, râu, ngọc, sừng.
import { painter, ell, poly, rect, and, not, line, tube, curve, mix, OUT } from './paint.js';
import { BY_ID } from './species.js';

export const DW = 64, DH = 44;
export const SCALE = { C: 1, U: 1.15, R: 1.3, E: 1.55, L: 1.85 };
export const FRAMES = 8;
const WH = '#ffffff';

// ---------- màu đột biến ----------
function rotate(hexc, deg) {
  let [r, g, b] = [1, 3, 5].map(i => parseInt(hexc.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = ((h * 60 + deg) % 360 + 360) % 360;
  if (s < .15) return mix(hexc, l > .5 ? '#ffd84d' : '#8a5cf0', .55); // cá trắng / đen đột biến thành ánh vàng / tím
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [a, e, f] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [a, e, f].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}
export const colorsOf = (sp, color) => (color ? BY_ID[sp].colors.map(c => rotate(c, 150)) : BY_ID[sp].colors);

// ---------- mắt và miệng (8 kiểu mặt) ----------
function drawFace(F, [ex, ey, er], mouth, face, col, o) {
  const eyeBase = (pr, dx, dy) => {
    F(ell(ex, ey, er + .9, er + .9), OUT); F(ell(ex, ey, er, er), WH);
    F(ell(ex + dx, ey + dy, er * pr, er * pr), '#2a2350'); F(ell(ex + dx, ey + dy + er * .3, er * pr * .6, er * pr * .4), '#6a5aa8');
    F(ell(ex + dx - er * .22, ey + dy - er * .3, Math.max(.7, er * .27), Math.max(.7, er * .27)), WH);
    F(ell(ex + dx + er * .35, ey + dy + er * .3, .6, .6), WH);
  };
  const lid = (cut) => { F(and(ell(ex, ey, er + .2, er + .2), (x, y) => y < ey + cut), col); F(line(ex - er, ey + cut, ex + er, ey + cut, .6), OUT); };
  if (o.blink) F(and(ell(ex, ey + 1, er, er * .8), not((x, y) => y < ey + 1, ell(ex, ey + 2.6, er, er * .8))), OUT);
  else if (face === 3) { F(ell(ex, ey, er + .9, er + .9), col); F(and(not(ell(ex, ey + 1, er + .2, er + .2), ell(ex, ey + 1, er - 1.3, er - 1.3)), (x, y) => y < ey + 1), OUT); }
  else {
    eyeBase(face === 4 ? .34 : face === 5 ? .55 : .72, face === 4 ? 0 : er * .15, face === 1 ? er * .25 : 0);
    if (face === 1) lid(0);
    if (face === 2) F(line(ex - er - 1, ey - er - .6, ex + er, ey - er * .3, .8), OUT);
    if (face === 5) lid(-er * .35);
    if (face === 6) F(ell(ex - 1, ey - er - 1.2, er * .9, 1.1), WH);
    if (face === 7) { F(line(ex - er, ey - er * .7, ex - er - 2.2, ey - er - 1.6, .55), OUT); F(line(ex - er * .2, ey - er, ex - er * .5, ey - er - 2.6, .55), OUT); }
  }
  F(ell(ex - er * .5, ey + er + 2.4, er * .55, er * .35), '#ff6f7a'); // má hồng
  if (!mouth) return;
  const [mx, my] = mouth;
  if (o.open) { F(ell(mx - 1, my, 2.4, 2.6), '#8a2f2a'); F(ell(mx - 1, my + 1, 1.4, 1), '#ff8a9a'); }
  else if (face === 3 || face === 7) F(and(ell(mx - 1.5, my - .5, 2.6, 2.4), (x, y) => y > my), '#8a2f2a');
  else if (face === 4) F(ell(mx - 1, my + .5, 1.4, 1.8), OUT);
  else if (face === 2) F(line(mx - 3.5, my + 1.5, mx, my - .2, .6), OUT);
  else F(line(mx - 3, my + .3, mx - .2, my - .3, .6), OUT);
}

// ---------- hoa văn trên thân ----------
function pattern(F, body, name, [c1, c2, c3], g) {
  const { cx, cy, rx, ry } = g, on = (t, col) => F(and(body, t), col), u = x => (x - cx) / rx, v = y => (y - cy) / ry;
  const dots = (list, r, col) => list.forEach(([a, b]) => on(ell(cx + a * rx, cy + b * ry, r, r), col));
  const bars = (list, w, col) => list.forEach(a => on((x, y) => Math.abs(x - cx - a * rx + v(y) * 1.2) < w, col));
  switch (name) {
    case 'scale': on((x, y) => { if (u(x) > .45) return false; const r = Math.floor(y / 4), a = ((x + (r & 1) * 3) % 6) - 3, b = (y % 4) - .5; return Math.abs(Math.hypot(a, b) - 2.9) < .45 && a < .6; }, mix(c1, '#000000', .22)); break;
    case 'spots': dots([[-.55, -.3], [-.2, -.55], [-.3, .2], [.1, -.25], [-.7, .15], [.05, .45], [.3, -.55]], Math.max(1.3, ry * .13), mix(c3, '#000000', .15)); break;
    case 'neon': on((x, y) => Math.abs(v(y) + .12) < .2 && u(x) < .7, '#5af8ff'); on((x, y) => v(y) > .12 && u(x) < .1, c3); break;
    case 'redhead': on(x => u(x) > .35, c3); on((x, y) => u(x) < -.55 && Math.abs(Math.sin(y * 1.1)) > .6, '#2a2638'); break;
    case 'hstripe': [-.45, 0, .45].forEach(a => on((x, y) => Math.abs(v(y) - a) < .11 && u(x) < .5, c3)); break;
    case 'tailspot': dots([[-.82, 0]], ry * .32, c3); break;
    case 'rim': on((x, y) => v(y) > .5, c3); on((x, y) => u(x) < -.55, c2); break;
    case 'shoulder': dots([[.12, .05]], ry * .24, c3); break;
    case 'vbars': bars([-.62, -.2, .24], Math.max(1.1, rx * .08), mix(c3, '#000000', .1)); break;
    case 'wedge': on((x, y) => u(x) < .1 && u(x) > -1 && Math.abs(v(y)) < -u(x) * .1 + .45 * (u(x) + 1), '#2a2638'); break;
    case 'patch': dots([[-.45, -.55], [.55, -.65]], ry * .55, c3); dots([[-.05, .3]], ry * .3, c3); break;
    case 'halves': on(x => u(x) < -.15, c3); on((x, y) => u(x) >= -.15 && v(y) < -.3, mix(c1, '#2a3a8a', .35)); break;
    case 'rednosep': on(x => u(x) > .62, c3); break;
    case 'redtailp': on(x => u(x) < -.6, c3); break;
    case 'pearls': on((x, y) => u(x) < .45 && ((x + (Math.floor(y / 3) & 1) * 2) % 4) < 1.4 && (y % 3) < 1.4, mix(c2, WH, .6)); break;
    case 'spark': [[-.6, -.2], [-.15, .35], [.05, -.45], [-.4, .55]].forEach(([a, b]) => { on(rect(cx + a * rx - 2, cy + b * ry - .5, 4, 1), c3); on(rect(cx + a * rx - .5, cy + b * ry - 2, 1, 4), c3); }); break;
    case 'panda': dots([[-.8, 0]], ry * .5, c3); on((x, y) => u(x) > .25 && u(x) < .62 && v(y) < .1, c3); on((x, y) => v(y) < -.65 && u(x) < .1 && u(x) > -.35, c3); break;
    case 'bands': [-.55, .02, .52].forEach(a => { bars([a], rx * .12 + .8, OUT); bars([a], rx * .09, c3); }); break;
    case 'tang': on((x, y) => u(x) < .35 && v(y) < .05 && ell(cx - rx * .15, cy - ry * .05, rx * .6, ry * .5)(x, y), '#14204a'); on(x => u(x) < -.72, c3); break;
    case 'eyeband': bars([.5], rx * .11, '#2a2638'); bars([-.2, -.6], rx * .06, '#ff9a2a'); break;
    case 'wave': on((x, y) => u(x) < .5 && Math.abs(Math.sin((y + Math.sin(x / 3) * 3) * .9)) < .34, c3); break;
    case 'rings': [[-.55, -.2], [-.1, .35], [.05, -.4], [-.45, .45]].forEach(([a, b]) => on(not(ell(cx + a * rx, cy + b * ry, 3, 3), ell(cx + a * rx, cy + b * ry, 1.4, 1.4)), c3)); break;
    case 'orcap': on((x, y) => v(y) > .25 - u(x) * .2 && u(x) > -.55, c2); on(ell(cx + rx * .34, cy - ry * .28, rx * .14, ry * .2), c2); on(ell(cx - rx * .15, cy - ry * .6, rx * .2, ry * .14), '#8a92b0'); break;
    case 'whalep': on((x, y) => v(y) < .25 && ((x + (Math.floor(y / 4) & 1) * 3) % 6) < 1.6 && (y % 4) < 1.6, c2); break;
    case 'halfw': on((x, y) => v(y) > .05 + Math.sin(x / 2.5) * .08, c2); break;
    case 'picasso': on((x, y) => v(y) < -.35 && u(x) < .3, '#8a7a50'); [-.5, -.3, -.1].forEach(a => on(line(cx + a * rx, cy + ry * .9, cx + (a + .25) * rx, cy + ry * .1, 1), c3)); on(line(cx + rx * .35, cy - ry, cx + rx * .95, cy + ry * .15, 1.4), '#ffb02e'); on(line(cx + rx * .22, cy - ry, cx + rx * .8, cy + ry * .3, 1), c3); break;
    case 'emperor': [-.66, -.4, -.14, .12].forEach(a => on((x, y) => Math.abs(x - cx - a * rx - Math.sin(v(y) * 2) * 2) < 1.1, c3)); bars([.52], rx * .1, '#14142a'); bars([.34], 1, '#6ae8ff'); break;
    default: break;
  }
}

// ---------- vây, đuôi ----------
function finPoly(F, rays, pts, col, ray, ox, oy, n = 14) { const p = poly(pts); F(p, col); rays(p, ox, oy, ray, n, 4); }
function tailOf(F, rays, type, x, y, h, len, s, col, ray) {
  const w = d => s * d;
  const T = {
    fan: [[x + 3, y - 2], [x - len * .5, y - h * .75 + w(1.5)], [x - len, y - h * .95 + w(3)], [x - len * .85, y - h * .2 + w(2.4)], [x - len * .62, y + w(1.6)], [x - len * .9, y + h * .3 + w(3)], [x - len, y + h + w(3.6)], [x - len * .45, y + h * .72 + w(2)], [x + 3, y + 3]],
    fork: [[x + 2, y - 2], [x - len, y - h * .75 + w(2.4)], [x - len * .55, y + w(1.4)], [x - len, y + h * .75 + w(2.4)], [x + 2, y + 2]],
    round: [[x + 2, y - 2.5], [x - len * .7, y - h * .6 + w(1.6)], [x - len, y - h * .15 + w(2.6)], [x - len * .9, y + h * .4 + w(2.6)], [x - len * .55, y + h * .62 + w(1.6)], [x + 2, y + 2.5]],
    crescent: [[x + 2, y - 1.6], [x - len * .55, y - h * .5], [x - len, y - h + w(2)], [x - len * .62, y - h * .1 + w(1)], [x - len * .62, y + h * .1 + w(1)], [x - len, y + h + w(2)], [x - len * .55, y + h * .5], [x + 2, y + 1.6]],
    veil: [[x + 4, y - 3], [x - len * .45, y - h * .9 + w(2)], [x - len, y - h * .7 + w(5)], [x - len * .9, y + w(3)], [x - len * 1.05, y + h * 1.15 + w(6)], [x - len * .55, y + h * .9 + w(4)], [x - len * .2, y + h * .5 + w(2)], [x + 4, y + 4]],
    sword: [[x + 2, y - 2], [x - len * .55, y - h * .45 + w(1.5)], [x - len * .6, y + h * .1 + w(1.5)], [x - len * 1.25, y + h * .62 + w(4)], [x - len * .45, y + h * .55 + w(1.5)], [x + 2, y + 2]],
    point: [[x + 2, y - 2], [x - len, y + w(3)], [x + 2, y + 2]],
    flat: [[x + 2, y - 1.5], [x - len * .7, y - h * .7 + w(2)], [x - len, y - h * .3 + w(2)], [x - len * .7, y + w(1)], [x - len, y + h * .3 + w(2)], [x - len * .7, y + h * .7 + w(2)], [x + 2, y + 1.5]],
  };
  finPoly(F, rays, T[type] || T.fan, col, ray, x + 6, y, 13);
}

// thân cá chung: mọi loài “dáng cá” chỉ khác tham số
const FISH = {
  tetra: { rx: 15, ry: 7, tail: 'fork', tl: 11, dor: .45, ana: .4 }, needlet: { rx: 16, ry: 5, tail: 'fork', tl: 9, dor: .35, ana: .3 },
  barb: { rx: 15, ry: 10, tail: 'fork', tl: 11, dor: .6, ana: .45 }, skirt: { rx: 12, ry: 11, tail: 'fork', tl: 11, dor: .6, ana: 1.15 },
  livebear: { rx: 14, ry: 8.5, tail: 'round', tl: 11, dor: .55, ana: .35 }, sword: { rx: 15, ry: 7.5, tail: 'sword', tl: 12, dor: .5, ana: .3 },
  guppy: { rx: 12, ry: 6.5, tail: 'veil', tl: 18, dor: .75, ana: .25 }, gold: { rx: 15, ry: 12, tail: 'veil', tl: 20, dor: .8, ana: .5 },
  oranda: { rx: 15, ry: 12.5, tail: 'veil', tl: 20, dor: .8, ana: .5, cap: true }, pearl: { rx: 14, ry: 14, tail: 'fan', tl: 15, dor: .55, ana: .4 },
  carp: { rx: 19, ry: 10, tail: 'fork', tl: 12, dor: .55, ana: .35, barbel: 1 }, koi: { rx: 20, ry: 9.5, tail: 'round', tl: 13, dor: .5, ana: .35, barbel: 1 },
  betta: { rx: 13, ry: 7.5, tail: 'veil', tl: 22, dor: 1.3, ana: 1.5 }, cichlid: { rx: 16, ry: 10.5, tail: 'round', tl: 11, dor: .6, ana: .45 },
  gourami: { rx: 15, ry: 11, tail: 'round', tl: 10, dor: .5, ana: .9, feeler: 1 }, rainbow: { rx: 17, ry: 9.5, tail: 'fork', tl: 11, dor: .6, ana: .6 },
  catfish: { rx: 18, ry: 7.5, tail: 'round', tl: 11, dor: .35, ana: .3, barbel: 3, flat: true }, cory: { rx: 13, ry: 9, tail: 'fork', tl: 10, dor: .75, ana: .3, barbel: 2, flat: true },
  pleco: { rx: 17, ry: 8, tail: 'crescent', tl: 11, dor: .9, ana: .25, flat: true, sucker: true }, goby: { rx: 15, ry: 6.5, tail: 'round', tl: 9, dor: .6, ana: .35, flat: true, bulge: true },
  damsel: { rx: 14, ry: 11, tail: 'fork', tl: 10, dor: .55, ana: .45 }, clown: { rx: 16, ry: 10, tail: 'round', tl: 10, dor: .5, ana: .4, finedge: true },
  surgeon: { rx: 17, ry: 12, tail: 'crescent', tl: 11, dor: .45, ana: .45 }, butterfly: { rx: 13, ry: 14, tail: 'round', tl: 8, dor: .45, ana: .45, beak: 7 },
  parrot: { rx: 18, ry: 10.5, tail: 'crescent', tl: 10, dor: .4, ana: .3, beak: 2 }, squirrel: { rx: 16, ry: 9, tail: 'fork', tl: 12, dor: .85, ana: .4, bigeye: true },
  discus: { rx: 15, ry: 16, tail: 'round', tl: 9, dor: .28, ana: .28 }, horn: { rx: 17, ry: 12, tail: 'round', tl: 12, dor: .5, ana: .45, hump: true },
  flying: { rx: 17, ry: 6, tail: 'fork', tl: 11, dor: .3, ana: .3, wing: true }, snapper: { rx: 17, ry: 10, tail: 'fork', tl: 11, dor: .6, ana: .35 },
  grouper: { rx: 19, ry: 11, tail: 'round', tl: 10, dor: .55, ana: .35, biglip: true }, tuna: { rx: 19, ry: 8, tail: 'crescent', tl: 11, dor: .4, ana: .3 },
  needlef: { rx: 18, ry: 3.8, tail: 'fork', tl: 8, dor: .5, ana: .45, beak: 11 }, trigger: { rx: 17, ry: 12, tail: 'crescent', tl: 9, dor: .7, ana: .6, beak: 3 },
  wrasse: { rx: 18, ry: 8, tail: 'round', tl: 10, dor: .45, ana: .35 }, stone: { rx: 16, ry: 11, tail: 'round', tl: 9, dor: 1, ana: .5, spiky: true, warts: true, flat: true },
  lion: { rx: 14, ry: 9, tail: 'round', tl: 12, dor: 1.4, ana: .6, quills: true }, skipper: { rx: 16, ry: 6.5, tail: 'round', tl: 11, dor: .9, ana: .2, bulge: true, legs: true, flat: true },
  bichir: { rx: 20, ry: 6, tail: 'point', tl: 11, dor: .25, ana: .3, finlets: true, flat: true }, piranha: { rx: 15, ry: 12, tail: 'fork', tl: 11, dor: .55, ana: .6, teeth: true, redbelly: true },
  arowana: { rx: 21, ry: 8, tail: 'round', tl: 13, dor: .55, ana: .7, barbel: 4, longfin: true, upmouth: true }, arapaima: { rx: 22, ry: 9, tail: 'round', tl: 10, dor: .35, ana: .4, redtail: true },
  gar: { rx: 19, ry: 6, tail: 'round', tl: 10, dor: .35, ana: .3, beak: 10, teeth: true }, lungfish: { rx: 20, ry: 7.5, tail: 'point', tl: 14, dor: .3, ana: .3, feelers: true },
  coelacanth: { rx: 17, ry: 10.5, tail: 'round', tl: 12, dor: .7, ana: .6, lobes: true }, angel: { rx: 11, ry: 12, tail: 'fan', tl: 12, dor: 1.6, ana: 1.6, feeler: 1 },
};
function fish(P, shape, cols, pat, s, o) {
  const { F, rays } = P, [c1, c2, c3] = cols, d = FISH[shape] || FISH.tetra, rank = o.rank;
  const long = rank === 'E' || rank === 'L' ? 1.18 : rank === 'R' ? 1.1 : rank === 'U' ? 1.05 : 1;
  const rx = d.rx * (o.young ? .9 : 1), ry = d.ry, cx = 38, cy = 23, tx = cx - rx + 1;
  const fin = c3, ray = mix(c3, '#000000', .22);
  tailOf(F, rays, d.tail, tx, cy, Math.max(7, ry * (d.tail === 'veil' ? 1.15 : .95)), Math.min(tx - 1, d.tl * long), s, d.redtail ? '#d8383a' : fin, ray);
  if (d.finlets) for (let i = 0; i < 5; i++) F(poly([[cx - 12 + i * 5, cy - ry + 1], [cx - 14 + i * 5, cy - ry - 3 + s], [cx - 9 + i * 5, cy - ry + 1]]), fin);
  if (d.dor) { const h = d.dor * 9 * long; finPoly(F, rays, [[cx - rx * .55, cy - ry + 3], [cx - rx * .45 - h * .25, cy - ry - h + s * 1.5], [cx - rx * .05, cy - ry - h * .75 + s], [cx + rx * .4, cy - ry + 2]], fin, ray, cx + 2, cy, 17); }
  if (d.ana) { const h = d.ana * 8 * long; finPoly(F, rays, [[cx - rx * .55, cy + ry - 3], [cx - rx * .55 - h * .3, cy + ry + h + s * 1.5], [cx - rx * .05, cy + ry + h * .6 - s], [cx + rx * .2, cy + ry - 2]], fin, ray, cx, cy - 2, 17); }
  if (d.quills) for (let i = 0; i < 6; i++) { const x = cx - rx * .7 + i * rx * .28; F(line(x + 3, cy - ry + 3, x - 4 + s, cy - ry - 9 - (i % 2) * 2, .9), i % 2 ? c2 : c1); }
  if (d.feeler) F(tube(curve(cx + rx * .15, cy + ry - 3, 14, -.9, 1.15, o.t, 2), 1.1, .3), c3);
  if (d.lobes) [[cx - 7, cy + ry + 2], [cx + 6, cy + ry + 1], [cx - 10, cy - ry - 1]].forEach(([x, y]) => F(ell(x, y + s, 3.4, 2.6), fin));
  // thân: dạng quả trứng, mõm hơi thuôn
  let body = (x, y) => { const u = (x - cx) / rx, v = (y - cy) / (ry * (u < 0 ? 1 - u * u * .42 : 1 - u * u * .08)); return u * u + v * v <= 1; };
  if (d.flat) { const b0 = body; body = (x, y) => b0(x, y) && y < cy + ry * .78; }
  if (d.hump) { const b0 = body, h = ell(cx + rx * .5, cy - ry * .78, rx * .34, ry * .42); body = (x, y) => b0(x, y) || h(x, y); }
  F(body, c1);
  F(and(body, (x, y) => (y - cy) / ry > .42 + Math.sin(x / 5) * .06), mix(c1, c2, .6));
  F(and(body, ell(cx + rx * .15, cy + ry * .95, rx * .75, ry * .42)), c2);
  F(and(body, ell(cx - rx * .1, cy - ry * .9, rx * .8, ry * .36)), mix(c1, '#000000', .16));
  pattern(F, body, pat, cols, { cx, cy, rx, ry });
  if (d.redbelly) F(and(body, (x, y) => (y - cy) / ry > .35), c2);
  if (d.cap) [[.55, -.85, 5], [.3, -.98, 4], [.78, -.55, 3.6]].forEach(([a, b, r]) => F(ell(cx + a * rx, cy + b * ry, r, r), '#ff5a3a'));
  if (d.warts) [[-.5, -.4], [-.15, -.7], [.2, -.5], [-.35, .2], [.05, .1]].forEach(([a, b]) => F(ell(cx + a * rx, cy + b * ry, 1.8, 1.8), mix(c1, '#000000', .3)));
  // nắp mang
  F(and(body, and(not(ell(cx + rx * .95, cy, rx * .62, ry * .9), ell(cx + rx * .95, cy, rx * .56, ry * .82)), x => x < cx + rx * .5)), mix(c1, '#000000', .25));
  // mõm
  const nose = cx + rx;
  if (d.beak) { F(poly([[nose - 4, cy - 2.2], [nose + d.beak, cy - .2], [nose - 4, cy + 2.6]]), mix(c1, c2, .4)); F(line(nose - 2, cy + .4, nose + d.beak - 1, cy, .5), OUT); }
  if (d.biglip) F(ell(nose - .5, cy + 3, 2.6, 2), mix(c2, '#e86a6a', .5));
  if (d.sucker) F(ell(nose - 3, cy + ry * .55, 3.2, 2.4), c2);
  if (d.barbel) for (let i = 0; i < Math.min(3, d.barbel); i++) F(tube(curve(nose - 2 - i, cy + 3 + i * .6, 8, .7 - i * .5, .8, o.t + i, 1.6), .9, .3), mix(c3, '#000000', .2));
  if (d.barbel === 4) { F(tube(curve(nose - 1, cy - 4, 9, .7, -.9, o.t, 1.6), 1, .3), c3); }
  if (d.legs) { F(line(cx + 2, cy + ry - 3, cx - 1, cy + ry + 4 + s, 1.5), c1); F(line(cx - 9, cy + ry - 3, cx - 12, cy + ry + 3 - s, 1.5), c1); }
  if (d.teeth && !o.open) for (let i = 0; i < 3; i++) F(poly([[nose - 6 + i * 2.4, cy + 3], [nose - 5 + i * 2.4, cy + 6], [nose - 4 + i * 2.4, cy + 3]]), WH);
  // vây ngực
  if (d.wing) finPoly(F, rays, [[cx + 3, cy], [cx - 14, cy - 17 + s * 3], [cx - 4, cy - 14 + s * 2], [cx + 9, cy - 3]], mix(c3, WH, .3), c1, cx + 6, cy, 22);
  const pec = [[cx + rx * .16, cy + 1], [cx - rx * .34, cy + 4 + s * 2], [cx - rx * .28, cy + 9 + s * 2], [cx + rx * .04, cy + 7], [cx + rx * .3, cy + 3]];
  if (d.longfin) { pec[1] = [cx - rx * .55, cy + 9 + s * 2]; pec[2] = [cx - rx * .45, cy + 15 + s * 2]; }
  const pp = poly(pec);
  F((x, y) => pp(x, y - .8) || pp(x, y + .8) || pp(x - .8, y), mix(c3, '#000000', .3));
  F(pp, mix(c3, WH, .28)); rays(pp, cx + rx * .35, cy + 2, fin, 14, 2);
  if (d.finedge) F(and(body, (x, y) => (y - cy) / ry < -.82), OUT);
  const er = d.bigeye || o.bigEye ? 6 : Math.max(2.6, Math.min(5, ry * .42));
  const ex = cx + rx * (d.beak > 6 ? .48 : .55), ey = cy - ry * (d.upmouth ? .28 : .16);
  return { eye: [ex, d.bulge ? cy - ry * .75 : ey, er], mouth: d.beak > 4 || d.sucker ? null : [nose, cy + (d.upmouth ? -1 : ry * .26)], col: c1, top: [cx + rx * .35, cy - ry], mid: [cx, cy, rx, ry] };
}

// ---------- loài có dáng riêng ----------
const SPECIAL = {
  shrimp(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, seg = [[20, 29], [25, 25], [31, 22], [38, 21], [45, 22]];
    F(poly([[20, 29], [8, 24 + s], [10, 36 + s], [18, 34]]), mix(c3, c1, .4));
    seg.forEach(([x, y], i) => F(ell(x, y, 5 + i * .8, 4.6 + i * .8), i % 2 ? c1 : mix(c1, c2, .3)));
    if (pat === 'vbars') [26, 38].forEach(x => F(rect(x, 14, 4, 18), c3));
    for (let i = 0; i < 5; i++) F(line(28 + i * 4, 27, 26 + i * 4 + s * (i % 2 ? 1.5 : -1.5), 36, .8), c3);
    F(tube(curve(50, 17, 18, .1, -.9, o.t, 4), .8, .2), c3); F(tube(curve(51, 19, 20, .7, -.55, o.t + 2, 3), .8, .2), c3);
    F(line(50, 25, 60, 30 + s, 1), c3); F(ell(61, 30 + s, 2.4, 1.8), c1);
    return { eye: [50, 19, 3], mouth: null, col: c1, mid: [34, 24, 18, 9] };
  },
  mantis(P, cols, pat, s, o) {
    const r = SPECIAL.shrimp(P, cols, pat, s, o), { F } = P;
    F(line(46, 27, 56, 33 - s * 2, 2.4), cols[2]); F(ell(57, 33 - s * 2, 3.6, 3), cols[1]);
    [[26, 20], [34, 18], [42, 19]].forEach(([x, y]) => F(ell(x, y, 2, 1.6), cols[2]));
    F(ell(50, 13, 3.6, 4.6), '#c07aff');
    return { ...r, eye: [51, 17, 3.4] };
  },
  crab(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    for (let i = 0; i < 3; i++) { const k = (i % 2 ? s : -s) * 1.5; F(line(22 - i, 29 + i * 2, 10 + i * 3, 36 + i + k, 1.3), c3); F(line(42 + i, 29 + i * 2, 54 - i * 3, 36 + i - k, 1.3), c3); }
    const claw = (x, y, dir) => { F(line(x - dir * 4, y + 9, x, y + 2, 2), c3); F(ell(x, y, 6, 5), c1); F(poly([[x, y], [x + dir * 8, y - 3 - (o.open ? 3 : s)], [x + dir * 8, y + 2 + (o.open ? 2 : s)]]), null); };
    claw(13, 19, -1); claw(51, 19, 1);
    const b = ell(32, 28, 14, 9); F(b, c1); F(and(b, (x, y) => y > 31), c2); F(and(b, ell(32, 21, 9, 3.5)), mix(c1, WH, .2));
    F(line(27, 20, 27, 14, 1), c1); F(line(37, 20, 37, 14, 1), c1);
    return { eye: [37, 13, 3], eye2: [27, 13, 3], mouth: [34, 31], col: c1, mid: [32, 28, 14, 9] };
  },
  hermit(P, cols, pat, s, o) {
    const r = SPECIAL.crab(P, cols, pat, s, o), { F } = P, c3 = cols[2];
    const sh = ell(24, 21, 14, 13); F(sh, c3); F(and(sh, (x, y) => Math.abs(Math.sin(Math.hypot(x - 20, y - 20) / 1.7)) < .35), mix(c3, '#000000', .3)); F(poly([[14, 12], [8, 4], [22, 9]]), mix(c3, WH, .2));
    return r;
  },
  spider(P, [c1, c2, c3], pat, s) {
    const { F } = P;
    for (let i = 0; i < 4; i++) { const k = (i % 2 ? s : -s); [[-1, 26], [1, 38]].forEach(([d, x]) => { F(line(x, 22 + i * 2, x + d * (10 + i), 9 + i * 7 + k, 1.3), c1); F(line(x + d * (10 + i), 9 + i * 7 + k, x + d * (17 + i), 27 + i * 5 - k, 1), c3); }); }
    const b = ell(32, 25, 10, 8); F(b, c1); [[28, 22], [36, 22], [32, 29], [32, 18]].forEach(([x, y]) => F(ell(x, y, 1.6, 1.6), c2));
    return { eye: [35, 23, 2.8], eye2: [28, 23, 2.8], mouth: [33, 29], col: c1, mid: [32, 25, 10, 8] };
  },
  horseshoe(P, [c1, c2, c3], pat, s) {
    const { F } = P;
    F(line(22, 30, 3, 34 + s * 3, 1.4), c3);
    F(poly([[18, 22], [30, 20], [30, 34], [17, 33]]), mix(c1, c3, .5));
    for (let i = 0; i < 4; i++) F(line(30 + i * 5, 32, 28 + i * 5 + s * (i % 2 ? 1 : -1), 38, 1.2), c3);
    const d = and(ell(40, 30, 17, 16), (x, y) => y < 33); F(d, c1); F(and(d, ell(40, 22, 10, 5)), mix(c1, WH, .18)); F(line(28, 32, 34, 20, .8), c3); F(line(46, 17, 55, 29, .8), c3);
    return { eye: [48, 24, 2.8], mouth: null, col: c1, mid: [40, 26, 17, 10] };
  },
  snail(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(poly([[10, 37], [20, 31], [50, 30], [57, 33], [56, 37]]), c2);
    F(line(50, 31, 52, 22 + s, 1.6), c2); F(line(55, 32, 59, 24 - s, 1.6), c2);
    const sh = ell(29, 22, 16, 15); F(sh, c1);
    F(and(sh, (x, y) => { const a = Math.atan2(y - 24, x - 31), r = Math.hypot(x - 31, y - 24); return Math.abs(((r + a * 1.7) % 5.5 + 5.5) % 5.5 - 2.5) < 1; }), c3);
    if (pat === 'vbars') F(and(sh, x => (x % 7) < 2.4), OUT);
    return { eye: [53, 22 + s, 2.6], mouth: [57, 35], col: c2, mid: [30, 25, 18, 13] };
  },
  nautilus(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P;
    for (let i = 0; i < 7; i++) F(tube(curve(43, 22 + i * 2.2, 13, 1.1, (i - 3) * .16, o.t + i, 2.4), 1.3, .5), i % 2 ? c2 : mix(c2, c3, .35));
    const sh = ell(27, 21, 18, 17); F(sh, c1);
    F(and(sh, (x, y) => Math.abs(Math.sin(Math.atan2(y - 28, x - 34) * 6)) < .34 && Math.hypot(x - 34, y - 28) > 8), c3);
    F(and(sh, ell(36, 27, 8, 8)), c2);
    return { eye: [42, 26, 3.6], mouth: null, col: c2, mid: [28, 22, 18, 16] };
  },
  frog(P, [c1, c2, c3], pat, s) {
    const { F } = P, k = s * 2.5;
    F(line(24, 28, 12, 22 + k, 3), c1); F(line(12, 22 + k, 16, 36, 2.2), c1); F(poly([[16, 36], [8, 39], [20, 40]]), c3);
    F(line(40, 30, 44, 37 - s, 2), c1); F(poly([[44, 36], [40, 40], [50, 40]]), c3);
    const b = ell(34, 27, 15, 10); F(b, c1); F(and(b, (x, y) => y > 30), c2);
    [[28, 23], [36, 21], [24, 27]].forEach(([x, y]) => F(and(b, ell(x, y, 2.2, 1.8)), c3));
    F(ell(45, 17, 5.5, 5), c1);
    return { eye: [46, 17, 4], mouth: [50, 27], col: c1, mid: [34, 27, 15, 10] };
  },
  tadpole(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(poly([[30, 20], [18, 14 + s * 4], [3, 22 + s * 6], [16, 30 + s * 3], [30, 28]]), mix(c1, c2, .35));
    F(tube(curve(30, 24, 20, -1.2, 0, o.t, 5), 3, .7), c1);
    const b = ell(41, 24, 13, 11); F(b, c1); F(and(b, (x, y) => y > 28), c2);
    return { eye: [46, 21, 4.4], mouth: [54, 27], col: c1, mid: [41, 24, 13, 11] };
  },
  puffer(P, [c1, c2, c3], pat, s, o) {
    const { F, rays } = P, big = o.puff ? 1.28 : 1, r = 13 * big;
    tailOf(F, rays, 'round', 34 - r, 23, 7, 10, s, mix(c1, c3, .4), c3);
    if (o.puff) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; F(line(34 + Math.cos(a) * (r - 2), 23 + Math.sin(a) * (r - 2), 34 + Math.cos(a) * (r + 3.5), 23 + Math.sin(a) * (r + 3.5), 1), c3); }
    const b = ell(35, 23, r + 1, r); F(b, c1); F(and(b, (x, y) => y > 26), c2);
    pattern(F, and(b, (x, y) => y <= 27), pat, [c1, c2, c3], { cx: 35, cy: 23, rx: r, ry: r });
    F(poly([[32, 24], [25, 27 + s * 3], [33, 30]]), mix(c1, WH, .35)); F(poly([[30, 11], [33, 6 + s], [38, 11]]), mix(c1, c3, .5));
    return { eye: [42, 18, 4.4], mouth: [35 + r + 1, 26], col: c1, mid: [35, 23, r, r] };
  },
  boxfish(P, [c1, c2, c3], pat, s, o) {
    const { F, rays } = P;
    tailOf(F, rays, 'round', 20, 25, 7, 11, s, mix(c1, c3, .2), c3);
    const b = poly([[18, 16], [24, 11], [46, 11], [52, 18], [52, 32], [46, 36], [24, 36], [18, 30]]);
    F(b, c1); F(and(b, (x, y) => y > 30), c2);
    F(and(b, (x, y) => ((x + (Math.floor(y / 7) & 1) * 3.5) % 7) < 2.6 && (y % 7) < 2.6), c3);
    F(poly([[30, 24], [24, 27 + s * 3], [32, 30]]), mix(c1, WH, .3)); F(poly([[28, 11], [30, 6 + s], [37, 11]]), c1);
    return { eye: [44, 19, 4.4], mouth: [53, 29], col: c1, mid: [35, 23, 17, 12] };
  },
  seahorse(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, sway = s * .8;
    F(poly([[26, 18], [17, 17 + s * 3], [17, 27 - s * 3], [27, 27]]), mix(c2, c3, .3));
    const tail = [[31, 27], [30, 30], [29, 33], [30, 36], [33, 38], [36, 38], [38, 36], [37, 33], [34, 33], [34, 35]].map(([x, y]) => [x + sway * (y - 27) / 12, y]);
    F(tube(tail, 3.6, .65), c1);
    const b = ell(33, 22, 7.5, 9); F(b, c1); F(and(b, x => x > 35), c2);
    F(line(34, 17, 35, 11, 4), c1); F(ell(37, 10, 6, 5.4), c1); F(line(40, 11, 51 , 13, 1.9), c1);
    [[32, 4], [36, 3], [28, 8]].forEach(([x, y]) => F(line(36, 9, x, y, 1), c3));
    for (let y = 16; y < 31; y += 3) F(and(b, rect(28, y, 14, 1)), c3);
    return { eye: [39, 9, 3], mouth: null, col: c1, mid: [33, 22, 9, 16] };
  },
  seadragon(P, [c1, c2, c3], pat, s, o) {
    const r = SPECIAL.seahorse(P, [c1, c2, c1], pat, s, o), { F } = P;
    [[27, 15, -9, -6], [28, 26, -12, 3], [30, 33, -10, 6], [40, 20, 9, 4], [38, 30, 8, 6], [34, 4, -6, -2], [46, 12, 4, 7]].forEach(([x, y, dx, dy], i) => {
      F(line(x, y, x + dx * .6, y + dy * .6 + s * (i % 2 ? 1 : -1), .8), c1);
      F(ell(x + dx * .85, y + dy * .85 + s * (i % 2 ? 1.4 : -1.4), 3.6, 2.2), i % 2 ? c3 : c1);
    });
    return r;
  },
  eel(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, Y = x => 24 + Math.sin(x / 7.5 - o.t) * 5 * (1 - (x - 4) / 62);
    const thick = x => 2 + 4.6 * Math.min(1, (x - 3) / 30);
    const b = (x, y) => x > 3 && x < 56 && Math.abs(y - Y(x)) < thick(x);
    F((x, y) => x > 2 && x < 40 && Math.abs(y - Y(x)) < thick(x) + 2.6, mix(c1, c3, .5));
    F(b, c1); F((x, y) => b(x, y) && y > Y(x) + 2, c2);
    if (pat === 'spots') F((x, y) => b(x, y) && ((x + (Math.floor(y / 4) & 1) * 3) % 6) < 2 && (y % 4) < 1.6, c3);
    if (pat === 'spark') [12, 22, 32, 42].forEach(x => { F(line(x, Y(x) - 4, x + 2, Y(x + 2), .7), c3); F(line(x + 2, Y(x + 2), x, Y(x) + 4, .7), c3); });
    const hx = 53, hy = Y(53);
    F(ell(hx, hy - .5, 8, 6.6), c1); F(and(ell(hx, hy, 8, 6.6), (x, y) => y > hy + 2), c2);
    return { eye: [55, hy - 2, 3], mouth: [61, hy + 2], col: c1, mid: [30, 24, 26, 7] };
  },
  ribbon(P, cols, pat, s, o) {
    const r = SPECIAL.eel(P, cols, pat, s, o), { F } = P, [hx, hy] = [r.eye[0] - 2, r.eye[1] + 2];
    F(poly([[hx - 4, hy - 4], [hx + 3, hy - 12 + s], [hx + 3, hy - 4]]), cols[1]);
    F((x, y) => x > 6 && x < 46 && Math.abs(y - (24 + Math.sin(x / 7.5 - o.t) * 5 * (1 - (x - 4) / 62)) + 4.5) < 1, cols[1]);
    F(line(60, hy - 1, 63, hy - 4, 1), cols[1]);
    return r;
  },
  ray(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, w = s * 3;
    F(line(18, 26, 2, 24 + s * 4, 1.1), c3); F(line(12, 25, 9, 21 + s * 3, .8), c3);
    const b = poly([[56, 25], [44, 17], [32, 7 + w], [30, 19], [14, 26], [30, 31], [32, 40 - w], [46, 33]]);
    F(b, c1); F(and(b, ell(38, 25, 13, 8)), mix(c1, c2, .3)); F(and(b, (x, y) => y > 29 && x > 30), c2);
    pattern(F, b, pat, [c1, c2, c3], { cx: 36, cy: 24, rx: 20, ry: 14 });
    return { eye: [46, 21, 3.4], mouth: [54, 28], col: c1, mid: [36, 24, 20, 14] };
  },
  manta(P, [c1, c2, c3], pat, s) {
    const { F } = P, w = s * 6;
    F(line(20, 25, 2, 27 + s * 2, .9), c1);
    F(poly([[44, 22], [30, 2 + w], [20, 0 + w * 1.4], [26, 14], [18, 25], [28, 28], [46, 30]]), mix(c1, '#000000', .12));
    const b = poly([[58, 24], [46, 18], [30, 20], [18, 26], [30, 33], [46, 33], [58, 30]]);
    F(b, c1); F(and(b, (x, y) => y > 27), c2);
    F(poly([[44, 28], [28, 42 - w], [20, 44 - w * 1.2], [27, 32], [34, 28]]), c1);
    F(line(56, 24, 63, 20 + s, 2), c1); F(line(56, 30, 63, 34 - s, 2), c1);
    F(and(b, ell(40, 22, 10, 3)), mix(c1, WH, .25));
    return { eye: [53, 23, 3], mouth: [59, 29], col: c1, mid: [38, 26, 20, 9] };
  },
  shark(P, cols, pat, s, o, extra = {}) {
    const [c1, c2, c3] = cols, { F } = P, w = s * 3;
    F(poly([[18, 22], [4, 8 + w], [11, 9 + w], [19, 19], [20, 26], [8, 35 + w], [6, 30 + w], [16, 24]]), c1);
    F(poly([[30, 16], [34, 4], [38, 5], [42, 16]]), mix(c1, c3, .5));
    const b = (x, y) => { const u = (x - 36) / 24, h = 10.5 * (u < 0 ? 1 - u * u * .72 : 1 - u * u * .45); return Math.abs(u) <= 1 && Math.abs(y - 23) < h; };
    F(b, c1); F(and(b, (x, y) => y > 25 + Math.sin(x / 4) * .5), c2);
    pattern(F, b, pat, cols, { cx: 36, cy: 23, rx: 24, ry: 10.5 });
    F(poly([[36, 29], [30, 40 + s], [44, 32]]), c1);
    for (let i = 0; i < 3; i++) F(line(43 - i * 2.6, 20, 42 - i * 2.6, 27, .55), mix(c1, '#000000', .3));
    if (!extra.noTeeth) for (let i = 0; i < 4; i++) F(poly([[47 + i * 2.6, 27], [48.3 + i * 2.6, 30], [49.6 + i * 2.6, 27]]), WH);
    return { eye: [50, 20, 3], mouth: [58, 27], col: c1, mid: [36, 23, 24, 10] };
  },
  hammer(P, cols, pat, s, o) {
    const r = SPECIAL.shark(P, cols, pat, s, o, { noTeeth: true }), { F } = P;
    F(poly([[50, 17], [60, 8], [64, 10], [59, 22], [64, 34], [60, 36], [50, 28]]), cols[0]);
    return { ...r, eye: [60, 12, 2.8], eye2: [60, 32, 2.6], mouth: [56, 28] };
  },
  goblin(P, cols, pat, s, o) {
    const r = SPECIAL.shark(P, cols, pat, s, o), { F } = P;
    F(poly([[52, 17], [64, 13], [57, 22]]), cols[0]);
    return { ...r, eye: [49, 21, 2.6] };
  },
  whaleshark(P, cols, pat, s, o) {
    const r = SPECIAL.shark(P, cols, pat, s, o, { noTeeth: true }), { F } = P;
    F(rect(52, 17, 10, 12), cols[0]); F(line(50, 27, 62, 26, 1.4), mix(cols[0], '#000000', .4));
    return { ...r, eye: [54, 21, 2.4], mouth: null };
  },
  megamouth(P, cols, pat, s, o) {
    const r = SPECIAL.shark(P, cols, pat, s, o, { noTeeth: true }), { F } = P;
    F(ell(51, 23, 11, 10), cols[0]); F(poly([[46, 26], [63, 21], [61, 31], [50, 33]]), cols[2]); F(line(46, 26, 63, 21, .8), OUT);
    for (let i = 0; i < 6; i++) F(ell(49 + i * 2.6, 26.5 - i * .9, .8, .8), WH);
    return { ...r, eye: [49, 18, 3.2], mouth: null };
  },
  whale(P, cols, pat, s, o, k = {}) {
    const [c1, c2, c3] = cols, { F } = P, w = s * 3.5;
    F(poly([[18, 26], [3, 15 + w], [8, 26 + w * .7], [3, 36 + w], [18, 29]]), c1);
    const b = poly(k.pts || [[14, 26], [22, 17], [34, 12], [48, 12], [58, 17], [61, 26], [56, 34], [42, 38], [26, 35]]);
    F(b, c1); F(and(b, (x, y) => y > 28 + Math.sin(x / 3) * .6), c2);
    for (let i = 0; i < 4; i++) F(and(b, line(38 + i * 3, 31 + i * 1.6, 60, 29 + i * 1.6, .45)), mix(c2, '#000000', .2));
    pattern(F, b, pat, cols, { cx: 38, cy: 25, rx: 23, ry: 13 });
    F(poly([[40, 30], [30, 41 + s * 1.5], [38, 41], [47, 32]]), mix(c1, c3, .4));
    return { eye: [50, 23, 3], mouth: [61, 29], col: c1, mid: [38, 25, 23, 13] };
  },
  humpback(P, cols, pat, s, o) {
    const r = SPECIAL.whale(P, cols, pat, s, o), { F } = P;
    F(line(40, 32, 24, 43 - s, 2.6), cols[2]);
    for (let i = 0; i < 4; i++) F(ell(52 + i * 2.4, 14 + i * 1.6, 1.1, 1.1), cols[1]);
    return r;
  },
  sperm(P, cols, pat, s, o) { return SPECIAL.whale(P, cols, pat, s, o, { pts: [[12, 27], [24, 17], [36, 11], [60, 11], [63, 18], [62, 30], [50, 33], [40, 37], [26, 34]] }); },
  beluga(P, cols, pat, s, o) {
    const r = SPECIAL.whale(P, cols, pat, s, o, { pts: [[14, 27], [24, 20], [36, 16], [42, 10], [52, 9], [58, 17], [62, 24], [56, 33], [42, 36], [26, 34]] });
    return { ...r, eye: [50, 22, 3.2] };
  },
  dolphin(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P, w = s * 3;
    F(poly([[17, 24], [5, 14 + w], [11, 24 + w * .6], [4, 33 + w], [18, 27]]), c3);
    F(poly([[28, 17], [30, 6], [36, 8], [42, 17]]), c3);
    const b = poly([[14, 25], [24, 17], [36, 14], [48, 16], [54, 21], [63, 23], [62, 26], [54, 27], [46, 32], [32, 33], [20, 29]]);
    F(b, c1); F(and(b, (x, y) => y > 26), c2);
    pattern(F, b, pat, cols, { cx: 36, cy: 24, rx: 22, ry: 10 });
    F(poly([[36, 29], [28, 40 + s], [44, 31]]), c3);
    return { eye: [50, 22, 3], mouth: [62, 26], col: c1, mid: [36, 24, 22, 10] };
  },
  orca(P, cols, pat, s, o) { const r = SPECIAL.dolphin(P, cols, pat, s, o), { F } = P; F(poly([[29, 17], [30, 1], [36, 4], [40, 17]]), cols[0]); return { ...r, eye: [52, 23, 2.4] }; },
  narwhal(P, cols, pat, s, o) {
    const r = SPECIAL.whale(P, cols, pat, s, o, { pts: [[14, 27], [22, 19], [34, 15], [46, 15], [54, 20], [56, 28], [50, 35], [34, 37], [22, 33]] }), { F } = P;
    F(poly([[52, 17], [63, 2], [55, 20]]), cols[2]); F(line(55, 16, 57, 15, .6), OUT); F(line(58, 11, 60, 10, .6), OUT);
    return { ...r, eye: [47, 23, 3.2], mouth: [55, 30] };
  },
  seal(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, w = s * 2.4;
    F(poly([[16, 29], [3, 22 + w], [9, 30], [3, 40 - w], [18, 34]]), mix(c1, c3, .5));
    const b = poly([[14, 31], [22, 23], [36, 18], [46, 20], [50, 30], [40, 37], [24, 36]]);
    F(b, c1); F(ell(47, 18, 11, 10), c1); F(and(b, (x, y) => y > 31), c2); F(ell(52, 22, 6.5, 4.5), c2);
    pattern(F, b, pat, [c1, c2, c3], { cx: 32, cy: 28, rx: 18, ry: 9 });
    F(poly([[36, 31], [30 + w, 42], [42 + w, 40], [44, 33]]), c3);
    F(ell(57, 20, 1.8, 1.4), OUT);
    [[57, 23, 63, 21], [57, 24, 63, 26]].forEach(([a, b2, c, d]) => F(line(a, b2, c, d, .5), '#6a6a80'));
    return { eye: [48, 15, 3.4], mouth: [57, 26], col: c1, mid: [34, 28, 19, 10] };
  },
  sealion(P, cols, pat, s, o) { const r = SPECIAL.seal(P, cols, pat, s, o), { F } = P; F(ell(41, 10, 2.6, 2), cols[2]); F(line(36, 21, 44, 26, 2), mix(cols[0], cols[1], .4)); return r; },
  walrus(P, cols, pat, s, o) {
    const r = SPECIAL.seal(P, cols, pat, s, o), { F } = P;
    F(ell(51, 24, 9, 6), cols[1]); F(poly([[48, 27], [49, 40], [53, 28]]), WH); F(poly([[56, 27], [57, 38], [60, 27]]), WH);
    for (let i = 0; i < 6; i++) F(ell(46 + i * 2.4, 23 + (i % 2) * 2, .5, .5), '#6e4028');
    return { ...r, eye: [48, 14, 3], mouth: null };
  },
  manatee(P, [c1, c2, c3], pat, s) {
    const { F } = P;
    F(ell(11, 27 + s * 3, 9, 7), mix(c1, c3, .3));
    const b = ell(31, 26, 20, 11); F(b, c1); F(and(b, (x, y) => y > 30), c2); F(ell(48, 23, 10, 10), c1); F(ell(55, 28, 7, 5.5), c2);
    F(poly([[36, 32], [30 + s * 2, 42], [38 + s * 2, 41], [44, 34]]), c3); F(ell(58, 26, 1, 1), OUT); F(line(51, 31, 60, 30, .6), c3);
    return { eye: [49, 19, 2.8], mouth: null, col: c1, mid: [34, 26, 22, 11] };
  },
  penguin(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(poly([[20, 26], [8, 24 + s * 2], [10, 31 + s * 2], [22, 31]]), c3); F(poly([[20, 30], [10, 34 - s], [14, 38 - s], [24, 33]]), c3);
    const b = poly([[18, 27], [24, 19], [36, 15], [50, 16], [56, 22], [52, 31], [40, 36], [26, 34]]);
    F(b, c1); F(and(b, ell(38, 34, 20, 11)), c2); F(ell(48, 20, 9, 8), c1); F(ell(49, 23, 6, 4), c2);
    F(poly([[55, 19], [63, 22], [55, 24]]), c3);
    F(poly([[34, 26], [20, 38 + s * 4], [28, 37 + s * 4], [42, 28]]), c1);
    F(and(b, ell(42, 24, 4, 2)), '#ffd84d');
    return { eye: [50, 18, 3.2], mouth: null, col: c1, mid: [36, 26, 20, 11] };
  },
  otter(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(tube(curve(20, 29, 16, -1.1, 0, o.t, 4), 4, .65), c3);
    const b = ell(32, 28, 16, 8); F(b, c1); F(and(b, (x, y) => y > 30), c2);
    F(ell(47, 20, 10, 9), c1); F(ell(50, 24, 7, 5), c2); F(ell(41, 12, 3, 3), c3); F(ell(52, 11, 3, 3), c3); F(ell(56, 21, 2, 1.6), OUT);
    F(line(36, 33, 42 + s * 2, 39, 2.2), c3); F(line(22, 33, 18 - s * 2, 38, 2.2), c3);
    [[55, 24, 63, 22], [55, 25, 63, 27]].forEach(([a, b2, c, d]) => F(line(a, b2, c, d, .5), '#f0e0c8'));
    return { eye: [49, 17, 3], mouth: [56, 27], col: c1, mid: [34, 27, 18, 9] };
  },
  turtle(P, [c1, c2, c3], pat, s) {
    const { F } = P, w = s * 5;
    F(poly([[22, 30], [8, 33 - w * .5], [14, 38 - w * .4], [28, 33]]), c2);
    F(poly([[38, 29], [30, 43 - w], [38, 43 - w], [46, 33]]), mix(c1, c2, .6));
    F(ell(52, 24, 9, 7.5), mix(c2, c1, .35)); F(poly([[14, 29], [6, 29], [14, 32]]), c2);
    const sh = and(ell(30, 30, 19, 18), (x, y) => y < 31); F(sh, c1);
    F(and(sh, (x, y) => { const r = Math.floor(y / 7), a = ((x + (r & 1) * 5) % 10) - 5, b = (y % 7) - 3.5; return Math.abs(a) > 3.8 || Math.abs(b) > 2.6; }), c3);
    F(rect(11, 30, 39, 3), c2);
    if (pat === 'vbars') [20, 28, 36].forEach(x => F(and(sh, line(x - 4, 31, x + 2, 12, .8)), c2));
    return { eye: [54, 22, 2.8], mouth: [60, 27], col: mix(c2, c1, .35), mid: [30, 24, 20, 11] };
  },
  octopus(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P;
    for (let i = 0; i < 6; i++) F(tube(curve(21 + i * 4.4, 25, 14, (i - 2.5) * .55, 1.05, o.t + i * 1.3, 4), 3, .7), i % 2 ? mix(c1, c3, .25) : c1);
    const b = ell(32, 18, 14, 13); F(b, c1); F(and(b, ell(28, 11, 6, 4)), mix(c1, WH, .25));
    if (pat === 'rings') [[24, 14], [38, 11], [31, 24], [21, 22], [44, 30], [16, 34]].forEach(([x, y]) => F(not(ell(x, y, 3, 3), ell(x, y, 1.4, 1.4)), c3));
    return { eye: [38, 20, 4], eye2: [26, 20, 3.6], mouth: [34, 27], col: c1, mid: [32, 19, 14, 13] };
  },
  dumbo(P, cols, pat, s, o) {
    const { F } = P, [c1, c2, c3] = cols;
    F(ell(14, 12 + s * 3, 8, 6), c2); F(ell(50, 12 + s * 3, 8, 6), c2);
    for (let i = 0; i < 5; i++) F(tube(curve(22 + i * 5, 28, 8, (i - 2) * .5, 1.2, o.t + i, 2), 3, .5), c1);
    F(poly([[16, 28], [20, 36], [32, 32], [44, 36], [48, 28]]), mix(c1, c2, .5));
    const b = ell(32, 19, 17, 14); F(b, c1); F(and(b, ell(28, 11, 8, 4)), mix(c1, WH, .3));
    return { eye: [39, 22, 4.2], eye2: [25, 22, 4.2], mouth: [33, 29], col: c1, mid: [32, 19, 17, 14] };
  },
  squid(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P;
    for (let i = 0; i < 6; i++) F(tube(curve(40, 18 + i * 2.6, 17, 1.35, (i - 2.5) * .2, o.t + i, 3), 1.7, .5), i % 2 ? c1 : mix(c1, c3, .3));
    F(poly([[6, 23], [17, 10 + s * 2], [24, 21], [17, 36 - s * 2]]), mix(c1, c2, .3));
    const b = poly([[5, 23], [18, 16], [34, 15], [42, 18], [42, 29], [34, 32], [18, 30]]);
    F(b, c1); F(and(b, (x, y) => y > 26), c2);
    pattern(F, b, pat, cols, { cx: 25, cy: 23, rx: 18, ry: 8 });
    F(ell(42, 23, 7, 7.5), c1);
    return { eye: [42, 21, 4], mouth: null, col: c1, mid: [26, 23, 22, 9] };
  },
  cuttle(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P;
    F((x, y) => ((x - 27) / 20) ** 2 + ((y - 23) / (14 + Math.sin(x / 3 - o.t) * 1.6)) ** 2 <= 1, mix(c2, c3, .25));
    for (let i = 0; i < 5; i++) F(tube(curve(46, 21 + i * 2.4, 11, 1.4, (i - 2) * .22, o.t + i, 2.4), 2, .6), i % 2 ? c1 : c2);
    const b = ell(29, 23, 18, 10.5); F(b, c1); F(and(b, (x, y) => y > 27), c2);
    pattern(F, b, pat, cols, { cx: 29, cy: 23, rx: 18, ry: 10.5 });
    return { eye: [44, 20, 4], mouth: null, col: c1, mid: [30, 23, 20, 11] };
  },
  jelly(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P, sq = s * 1.8;
    for (let i = 0; i < 7; i++) F(tube(curve(19 + i * 4.4, 23, 17, 0, 1.2, o.t + i * 1.7, 4), 1, .2), i % 2 ? c3 : c2);
    for (let i = 0; i < 3; i++) F(tube(curve(27 + i * 5, 23, 11, 0, 1.3, o.t + i * 2, 3), 2.2, .5), c3);
    const b = and(ell(32, 22, 17 + sq, 16 - sq), (x, y) => y < 25 + Math.sin(x * .9) * 1.2);
    F(b, c1); F(and(b, ell(26, 12, 7, 4)), WH); F(and(b, (x, y) => y > 21), c2);
    for (let i = 0; i < 4; i++) F(and(b, ell(23 + i * 6, 14 + (i % 3 === 1 || i % 3 === 2 ? -1.5 : 1.5), 2.6, 3)), c3);
    return { eye: [39, 20, 3], eye2: [27, 20, 3], mouth: [35, 25], col: c1, mid: [32, 20, 17, 14] };
  },
  boxjelly(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P;
    for (let i = 0; i < 4; i++) F(tube(curve(20 + i * 8, 26, 16, 0, 1.15, o.t + i, 4), 1, .2), c3);
    const b = poly([[18, 27], [19, 11 - s], [25, 6], [39, 6], [45, 11 - s], [46, 27], [32, 24]]);
    F(b, c1); F(and(b, rect(22, 9, 4, 12)), WH); F(and(b, (x, y) => y > 22), c2);
    return { eye: [39, 16, 2.6], eye2: [28, 16, 2.6], mouth: [35, 21], col: c1, mid: [32, 17, 14, 11] };
  },
  galaxy(P, cols, pat, s, o) {
    const r = SPECIAL.jelly(P, cols, pat, s, o), { F } = P;
    [[20, 17], [32, 9], [42, 18], [30, 19], [38, 12], [14, 38], [50, 35]].forEach(([x, y], i) => { const k = (i + Math.round(o.t)) % 3 ? 2 : 3; F(rect(x - k, y - .5, k * 2, 1), WH); F(rect(x - .5, y - k, 1, k * 2), WH); });
    F(not(ell(32, 21, 24, 5), or2(ell(32, 20, 21, 3.6), (x, y) => y < 22)), cols[2]);
    return r;
  },
  star(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 20, a = -Math.PI / 2 + i * Math.PI / 5 + s * .06; pts.push([32 + Math.cos(a) * r, 24 + Math.sin(a) * r * .95]); }
    const b = poly(pts); F(b, c1); F(and(b, ell(32, 24, 7, 7)), c2);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4 + s * .06; [6, 10, 14].forEach(d => F(ell(32 + Math.cos(a) * d, 24 + Math.sin(a) * d, 1, 1), c3)); }
    return { eye: [36, 21, 3.4], eye2: [28, 21, 3.4], mouth: [34, 28], col: c2, mid: [32, 24, 18, 17] };
  },
  basket(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; const pts = Array.from({ length: 14 }, (_, k) => { const r = 6 + k * 1.3, t = a + Math.sin(k / 3 + o.t + i) * .34; return [32 + Math.cos(t) * r, 23 + Math.sin(t) * r * .9]; }); F(tube(pts, 2, .6), i % 2 ? c1 : mix(c1, c3, .4)); }
    F(ell(32, 23, 10, 9), c1); F(ell(32, 23, 6, 5), c2);
    return { eye: [35, 22, 3], eye2: [28, 22, 3], mouth: [33, 27], col: c2, mid: [32, 23, 18, 16] };
  },
  urchin(P, [c1, c2, c3], pat, s) {
    const { F } = P;
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + s * .05; const r = 18 + (i % 2) * 2; F(line(32, 26, 32 + Math.cos(a) * r, 26 + Math.sin(a) * r * .9, .9), i % 2 ? c3 : c2); }
    F(ell(32, 27, 12, 11), c1); F(ell(27, 21, 4, 2.6), mix(c1, WH, .25));
    return { eye: [37, 25, 3.6], eye2: [27, 25, 3.6], mouth: [34, 32], col: c1, mid: [32, 26, 18, 16] };
  },
  slug(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    const b = poly([[6, 37], [16, 28], [30, 24 + s], [46, 26], [56, 30], [58, 37]]); F(b, c1); F(and(b, (x, y) => y > 34), c3);
    for (let i = 0; i < 5; i++) F(tube([[18 + i * 5, 27], [17 + i * 5 + s, 23], [16 + i * 5 + s * 1.6, 19]], 2.4, .4), c3);
    F(line(50, 28, 52, 17 + s, 2), c3); F(line(56, 30, 61, 20 - s, 2), c3);
    pattern(F, b, pat, [c1, c2, c3], { cx: 30, cy: 33, rx: 24, ry: 7 });
    return { eye: [50, 31, 3], mouth: [58, 35], col: c1, mid: [32, 31, 26, 8] };
  },
  cucumber(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, b = ell(30, 30 + s * .5, 22 - s, 9 + s * .6);
    F(b, c1); F(and(b, (x, y) => y > 33), c2);
    for (let i = 0; i < 7; i++) F(ell(13 + i * 6, 23 + (i % 2) * 3, 1.6, 2), c3);
    for (let i = 0; i < 6; i++) F(tube(curve(50, 30, 8, 1.1, (i - 2.5) * .5, o.t + i, 2), 1.4, .3), c3);
    return { eye: [44, 27, 3], mouth: [50, 33], col: c1, mid: [30, 30, 23, 9] };
  },
  lobster(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(poly([[14, 27], [3, 20 + s], [6, 34 + s], [15, 32]]), c3);
    [[16, 28], [21, 27], [26, 26], [32, 25]].forEach(([x, y], i) => F(ell(x, y, 5, 5 + i * .6), i % 2 ? c1 : mix(c1, c3, .3)));
    F(ell(39, 25, 11, 8), c1);
    for (let i = 0; i < 4; i++) F(line(24 + i * 6, 30, 22 + i * 6 + s * (i % 2 ? 1.5 : -1.5), 39, 1), c3);
    F(line(44, 29, 52, 34, 2), c1); F(ell(55, 34 - s, 7, 5), c1); F(poly([[55, 34], [63, 30 - s * 2], [63, 34]]), null);
    F(line(44, 21, 51, 14, 1.8), c1); F(ell(54, 12 + s, 6, 4.4), c1); F(poly([[54, 12], [62, 8 + s], [62, 13]]), null);
    F(tube(curve(46, 18, 17, -.7, -1, o.t, 3), .8, .2), c3);
    return { eye: [46, 22, 3], mouth: null, col: c1, mid: [30, 26, 22, 9] };
  },
  axolotl(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(poly([[24, 24], [10, 18 + s * 3], [3, 26 + s * 4], [12, 33 + s * 3], [24, 31]]), mix(c1, c3, .2));
    [[24, 32, 22], [38, 32, 40]].forEach(([x, y, x2], i) => F(line(x, y, x2 + s * (i ? -2 : 2), 39, 2), c1));
    const b = ell(31, 27, 14, 7); F(b, c1); F(and(b, (x, y) => y > 30), c2);
    [[-9, -9], [-12, -2], [-9, 6]].forEach(([dx, dy], i) => F(tube([[45, 22], [45 + dx * .5, 22 + dy * .5 + s * .5], [45 + dx, 22 + dy + s]], 2.4, .3), c3));
    const h = ell(50, 24, 12, 10); F(h, c1); F(and(h, (x, y) => y > 28), c2);
    [[9, -9], [12, -3]].forEach(([dx, dy]) => F(tube([[55, 18], [55 + dx * .4, 18 + dy * .4], [55 + dx * .7, 18 + dy * .7 + s]], 2, .3), c3));
    return { eye: [54, 22, 3], eye2: [44, 22, 2.6], mouth: [60, 28], col: c1, mid: [32, 26, 22, 9] };
  },
  angler(P, [c1, c2, c3], pat, s, o) {
    const { F, rays } = P;
    tailOf(F, rays, 'round', 17, 26, 8, 11, s, mix(c1, c2, .4), c3);
    const b = ell(32, 26, 17, 13); F(b, c1); F(and(b, (x, y) => y > 32), c2);
    F(poly([[30, 25], [50, 24], [46, 37], [34, 36]]), '#2a0f22');
    for (let i = 0; i < 4; i++) { F(poly([[33 + i * 4, 25], [35 + i * 4, 30], [37 + i * 4, 25]]), WH); F(poly([[34 + i * 3.6, 36], [36 + i * 3.6, 31], [37.6 + i * 3.6, 36]]), WH); }
    F(tube([[38, 14], [41, 9], [46, 6], [52, 6], [56, 9 + s]], 1.2, .1), c1);
    F(ell(57, 11 + s, 4, 4), c3); F(ell(56, 10 + s, 1.6, 1.6), WH);
    F(poly([[22, 16], [20, 9 + s], [30, 14]]), mix(c1, c2, .5));
    return { eye: [40, 19, 3.6], mouth: null, col: c1, mid: [32, 26, 17, 13] };
  },
  sunfish(P, [c1, c2, c3], pat, s) {
    const { F } = P;
    F(poly([[26, 11], [28, 0 + s * 2], [36, 1 + s * 2], [38, 10]]), c3); F(poly([[26, 35], [28, 44 - s * 2], [36, 43 - s * 2], [38, 36]]), c3);
    const b = ell(36, 23, 18, 15); F(b, c1); F(rect(16, 11, 6, 24), c3); F(and(b, (x, y) => y > 30), c2);
    pattern(F, b, pat, [c1, c2, c3], { cx: 36, cy: 23, rx: 18, ry: 15 });
    F(ell(32, 26 + s, 3.4, 4.4), c3);
    return { eye: [46, 19, 3.6], mouth: [55, 27], col: c1, mid: [36, 23, 18, 15] };
  },
  flat(P, [c1, c2, c3], pat, s, o) {
    const { F, rays } = P;
    tailOf(F, rays, 'round', 15, 29, 7, 10, s, mix(c1, c3, .4), c3);
    F((x, y) => ((x - 34) / 24) ** 2 + ((y - 29) / (12 + Math.sin(x / 2.5 - o.t) * .9)) ** 2 <= 1, mix(c1, c3, .4));
    const b = ell(34, 29, 21, 9); F(b, c1);
    pattern(F, b, pat, [c1, c2, c3], { cx: 34, cy: 29, rx: 21, ry: 9 });
    F(ell(46, 19, 3.6, 3.6), c1); F(ell(53, 22, 3.6, 3.6), c1);
    return { eye: [46, 19, 2.8], eye2: [53, 22, 2.6], mouth: [56, 31], col: c1, mid: [34, 29, 22, 10] };
  },
  oarfish(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, Y = x => 25 + Math.sin(x / 8 - o.t) * 4 * (1 - x / 70);
    F((x, y) => x > 3 && x < 56 && y > Y(x) - 10 && y < Y(x) - 3 && Math.abs(Math.sin(x * .9)) > .35, c3);
    const b = (x, y) => x > 2 && x < 57 && Math.abs(y - Y(x)) < 2 + 3.6 * Math.min(1, (x - 2) / 30);
    F(b, c1); F((x, y) => b(x, y) && y > Y(x) + 1.5, c2);
    F((x, y) => b(x, y) && ((x % 7) < 1.8) && y < Y(x) + 2, mix(c1, '#4a5a80', .4));
    F(ell(54, Y(54), 7, 7), c1);
    for (let i = 0; i < 5; i++) { const pts = curve(52 - i * 2, Y(52) - 6, 10, -.7 - i * .1, -1.1 + i * .12, o.t + i, 2); F(tube(pts, .8, .1), c3); F(ell(pts[9][0], pts[9][1], 1.5, 1.5), c3); }
    F(tube(curve(50, Y(50) + 5, 11, -.8, 1.1, o.t, 2), .8, .1), c3);
    return { eye: [56, Y(54) - 1, 3], mouth: [61, Y(54) + 3], col: c1, mid: [30, 25, 28, 6] };
  },
  // ----- Huyền thoại -----
  dragon(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F, rays } = P, Y = x => 25 + Math.sin(o.t + x / 7) * 5 * (1 - x / 75);
    finPoly(F, rays, [[14, Y(14)], [2, Y(14) - 12 + s * 3], [8, Y(14)], [2, Y(14) + 12 + s * 3], [15, Y(14) + 3]], c3, mix(c3, WH, .5), 18, Y(14));
    F((x, y) => x > 14 && x < 48 && y < Y(x) - 3 && y > Y(x) - 9 - (Math.floor(x / 5) % 2) * 2 && ((x % 5) > (Y(x) - 3 - y) * .6), c3);
    const b = (x, y) => x > 10 && x < 50 && Math.abs(y - Y(x)) < 2.6 + 4.4 * Math.min(1, (x - 10) / 24);
    F(b, c1); F((x, y) => b(x, y) && y > Y(x) + 2.4, c2);
    F((x, y) => b(x, y) && y < Y(x) + 1.5 && Math.abs(Math.hypot((x % 5) - 2.5, ((y - Y(x) + 20) % 4) - 1) - 2.2) < .5, mix(c1, '#000000', .25));
    [[22, 1], [34, 1]].forEach(([x]) => { F(line(x, Y(x) + 5, x - 4 + s * 2, Y(x) + 12, 1.6), c1); F(line(x - 4 + s * 2, Y(x) + 12, x - 1 + s * 2, Y(x) + 14, .8), c2); });
    const hy = Y(50) - 3;
    F(tube(curve(48, hy - 6, 14, -1, -.75, o.t, 2), 1.8, .6), c2); F(tube(curve(52, hy - 7, 10, -.5, -1.05, o.t, 1), 1.4, .6), c2);
    F(ell(52, hy, 9, 8), c1); F(poly([[55, hy - 3], [64, hy + 1], [63, hy + 5], [53, hy + 7]]), c1);
    F(poly([[55, hy + 4], [63, hy + 4], [56, hy + 7]]), '#8a1f4a'); F(poly([[58, hy + 4], [59.5, hy + 7], [61, hy + 4]]), WH);
    F(tube(curve(62, hy - 1, 22, -.7, -.55, o.t + 1, 6), .9, .2), c2); F(tube(curve(60, hy + 4, 22, -.55, .8, o.t + 2, 5), .9, .2), c2);
    F(ell(45, hy - 1 + s, 4, 6), c3); F(ell(49, hy - 7, 2.2, 2.2), '#ffd84d');
    return { eye: [55, hy - 2, 3.4], mouth: null, col: c1, mid: [32, 25, 24, 8] };
  },
  koidragon(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F, rays } = P, Y = x => 24 + Math.sin(o.t + x / 9) * 3 * (1 - x / 80);
    finPoly(F, rays, [[18, Y(18)], [9, Y(18) - 14 + s * 2], [1, Y(18) - 17 + s * 4], [6, Y(18) - 3], [1, Y(18) + 4 + s * 3], [7, Y(18) + 8], [2, Y(18) + 19 + s * 3], [11, Y(18) + 14 + s * 2], [19, Y(18) + 3]], '#ff9d2e', '#ffe680', 22, Y(18));
    finPoly(F, rays, [[20, Y(20) - 7], [15, 5 + s * 2], [24, 9], [26, 2 + s * 1.5], [32, 8], [38, 3 + s], [40, 10], [47, 10], [46, Y(46) - 6]], c3, '#ffd23f', 34, 34);
    finPoly(F, rays, [[22, Y(22) + 7], [17, 40 + s * 2], [27, 36], [29, 42 + s], [36, 33], [40, Y(40) + 5]], c3, '#ffd23f', 33, 16);
    const b = (x, y) => { if (x < 15 || x > 56) return false; const u = (x - 15) / 41, h = 2 + 8.5 * Math.sin(Math.min(1, u * 1.12) * Math.PI * .62); return Math.abs(y - Y(x)) < h * (x > 51 ? 1 - (x - 51) / 9 : 1); };
    F(b, c1); F((x, y) => b(x, y) && y > Y(x) + 3, c2); F((x, y) => b(x, y) && y < Y(x) - 4, mix(c1, '#e8871a', .6));
    F((x, y) => { if (!b(x, y) || x > 46) return false; const yy = y - Y(x) + 40, r = Math.floor(yy / 4), a = ((x + (r & 1) * 2.5) % 5) - 2.5, v = (((yy % 4) + 4) % 4) - 2, d = Math.hypot(a + .5, v); return d > 1.6 && d < 2.6 && a < 1; }, '#d9640f');
    [24, 30, 37].forEach(x => { F(ell(x, Y(x) - 1, 1.5, 1.5), '#3fe0c5'); F(ell(x - .4, Y(x) - 1.4, .5, .5), WH); });
    const h = Y(50);
    F(tube(curve(49, h - 7, 12, -.55, -.5, 0, 0), 1.7, .55), '#fff6d0'); F(tube(curve(44, h - 11, 6, .05, -.7, 0, 0), 1.2, .5), '#fff6d0');
    F(tube(curve(56, h - 2, 26, -.35, -.62, o.t, 5), 1, .3), '#ffe27a'); F(tube(curve(55, h + 4, 26, -.5, .5, o.t + 2, 4), 1, .3), '#ffe27a');
    F(poly([[46, h - 8], [56, h - 6], [56, h - 5], [47, h - 5.5]]), '#c8261f'); F(poly([[51, h + 3], [59, h + 1], [57, h + 4], [52, h + 5]]), '#8a1f2a'); F(poly([[54, h + 2.6], [55, h + 4.6], [55.8, h + 2.2]]), WH);
    F(ell(53, h - 9, 1.6, 1.6), '#7af0ff');
    finPoly(F, rays, [[40, Y(40) + 3], [32, 34 + s * 2], [25, 41 + s * 3], [36, 38], [46, Y(46) + 4]], '#ff7a3a', '#ffe680', 45, Y(45));
    return { eye: [51, h - 2.4, 3.4], mouth: null, col: c1, mid: [34, 24, 21, 10] };
  },
  cloudwhale(P, cols, pat, s, o) {
    const [c1, c2, c3] = cols, { F } = P, r = SPECIAL.whale(P, cols, pat, s, o);
    [[24, 12, 7], [32, 9, 8], [41, 10, 6.5], [18, 17, 5]].forEach(([x, y, k], i) => F(ell(x, y + s * (i % 2 ? .8 : -.8), k, k * .72), i % 2 ? c2 : mix(c2, c3, .25)));
    [[10, 40], [28, 42], [50, 41]].forEach(([x, y], i) => F(ell(x + s * 2, y, 7 - i, 2.6), c2));
    F(poly([[48, 9], [50, 3], [52, 7], [55, 2], [57, 8], [60, 5], [59, 13]]), '#ffd84d');
    return r;
  },
  mermaid(P, [c1, c2, c3], pat, s, o) {
    const { F, rays } = P, w = s * 3;
    finPoly(F, rays, [[13, 30], [2, 20 + w], [8, 31 + w * .6], [2, 43 + w], [15, 34]], mix(c1, c3, .35), WH, 18, 31);
    const tail = and(poly([[11, 30], [20, 25], [31, 22], [42, 22], [40, 31], [28, 34], [16, 34]]), () => true);
    F(tail, c1); F(and(tail, (x, y) => Math.abs(Math.hypot((x % 5) - 2.5, (y % 4) - 2) - 2) < .5), mix(c1, WH, .45));
    F(poly([[38, 8], [30, 11 + s], [22, 20 + w * .6], [32, 17], [30, 27 + w * .4], [40, 22]]), c3);
    F(ell(43, 25, 6, 6.5), c2); F(rect(39, 25, 9, 3), '#ff6a9a'); F(line(47, 24, 56 + s, 29, 1.4), c2);
    F(ell(46, 13, 9, 8.5), c3); F(ell(48, 15, 7, 6.5), c2); F(poly([[40, 8], [50, 5], [55, 11], [48, 10], [42, 14]]), c3);
    F(poly([[43, 6], [45, 1], [47, 5], [50, 0], [52, 5], [55, 3], [54, 9]]), '#ffd84d'); F(ell(50, 5, 1.2, 1.2), '#6ae8ff');
    return { eye: [50, 14, 2.6], mouth: [56, 18], col: c2, mid: [32, 26, 20, 10] };
  },
  lake(P, [c1, c2, c3], pat, s, o) {
    const { F } = P;
    F(tube(curve(20, 32, 18, -1.05, 0, o.t, 6), 4.6, .75), c1);
    const b = ell(27, 31, 16, 9); F(b, c1); F(and(b, (x, y) => y > 34), c2);
    for (let i = 0; i < 4; i++) F(poly([[15 + i * 7, 25], [18 + i * 7, 17 + s + (i % 2) * 2], [22 + i * 7, 25]]), c3);
    F(poly([[18, 36], [12, 43 - s], [22, 42], [26, 37]]), c3); F(poly([[34, 36], [32, 43 + s], [42, 42], [42, 36]]), c3);
    F(tube(curve(38, 30, 14, .8, -1.45, o.t, 1.6), 5.4, .3), c1);
    F(ell(52, 11, 9, 7.5), c1); F(ell(57, 14, 6, 4.5), c2); F(line(48, 5, 45, 1, 1.6), c3); F(line(55, 4, 55, 0, 1.6), c3);
    pattern(F, b, pat, [c1, c2, c3], { cx: 27, cy: 31, rx: 16, ry: 9 });
    return { eye: [53, 9, 3.2], mouth: [62, 15], col: c1, mid: [30, 28, 22, 12] };
  },
  turtlegod(P, [c1, c2, c3], pat, s, o) {
    const r = SPECIAL.turtle(P, [c1, c2, mix(c1, '#000000', .35)], '', s), { F } = P;
    F(poly([[20, 14], [24, 4], [28, 12]]), '#6ae8ff'); F(poly([[27, 12], [32, 1], [37, 12]]), '#8affd8'); F(poly([[36, 13], [41, 5], [43, 16]]), '#6ae8ff');
    [[20, 24], [30, 20], [40, 24]].forEach(([x, y]) => { F(ell(x, y, 2.4, 2.4), c3); F(ell(x - .6, y - .6, .8, .8), WH); });
    F(rect(11, 30, 39, 1), c3);
    F(tube(curve(55, 29, 12, -.3, 1, o.t, 2), 1.4, .4), WH); F(tube(curve(58, 28, 9, -.1, 1, o.t + 1, 2), 1.2, .4), WH);
    F(line(48, 17, 56, 16, .9), WH);
    return r;
  },
  serpent(P, [c1, c2, c3], pat, s, o) {
    const { F } = P, Y = x => 27 + Math.sin(x / 5.2 - o.t) * 9 * (x > 42 ? Math.max(0, (50 - x) / 8) : 1);
    F((x, y) => x > 4 && x < 44 && y < Y(x) - 2 && y > Y(x) - 8 && ((x % 5) > (Y(x) - 2 - y) * .7), c3);
    const b = (x, y) => x > 2 && x < 50 && Math.abs(y - Y(x)) < 1.5 + 3.6 * Math.min(1, x / 28);
    F(b, c1); F((x, y) => b(x, y) && y > Y(x) + 1.4, c2);
    F((x, y) => b(x, y) && (x % 4) < 1 && y < Y(x) + 1, mix(c1, '#000000', .25));
    F(line(46, Y(46), 50, 14, 4.6), c1); F(ell(53, 13, 9, 8), c1); F(poly([[55, 11], [64, 13], [62, 19], [53, 20]]), c1);
    F(poly([[55, 16], [63, 16], [56, 20]]), '#8a1f4a'); F(poly([[59, 16], [60.4, 19], [62, 16]]), WH);
    F(poly([[46, 7], [40, 1], [50, 6]]), c3); F(poly([[52, 6], [52, 0], [57, 7]]), c3); F(poly([[46, 14], [38, 12 + s], [46, 19]]), c3);
    F(tube(curve(62, 18, 14, -.3, .9, o.t, 3), .8, .2), c3);
    return { eye: [55, 11, 3.2], mouth: null, col: c1, mid: [30, 27, 26, 10] };
  },
};
const or2 = (p, q) => (x, y) => p(x, y) || q(x, y);

// ---------- vẽ một khung hình ----------
// vẽ thử thu nhỏ một lần để biết hình rộng tới đâu, loài nào tràn khung thì thu vừa đủ (nhớ theo loài)
const fits = new Map();
function fitOf(sp) {
  let f = fits.get(sp);
  if (f) return f;
  const Z = .6, s = BY_ID[sp], k = SCALE[s.rank], P = painter(DW, DH, k, Z);
  drawFish(P, s, { t: 0, rank: s.rank, young: false, bigEye: s.bigEye }, colorsOf(sp, 0), 0);
  let mx = 0, my = 0;
  P.grid.forEach((v, i) => { if (v) { mx = Math.max(mx, Math.abs((i % P.w + .5) / k - DW / 2)); my = Math.max(my, Math.abs((Math.floor(i / P.w) + .5) / k - DH / 2)); } });
  f = Math.min(1, (DW / 2 - 1.5) / (mx / Z || 1), (DH / 2 - 1.5) / (my / Z || 1));
  fits.set(sp, f);
  return f;
}
function drawFish(P, s, opt, cols, wave) {
  const info = SPECIAL[s.shape] ? SPECIAL[s.shape](P, cols, s.pat, wave, opt) : fish(P, s.shape, cols, s.pat, wave, opt);
  const { F } = P, [cx, cy, rx, ry] = info.mid;
  // hạng Hiếm trở lên: vảy viền kim; Sử thi, Huyền thoại: đường sáng và ngọc
  if (s.rank === 'R' || s.rank === 'E') { const inner = ell(cx, cy, rx * .8, ry * .8); F((x, y) => ((x * 7 + y * 13) % 29) < .9 && inner(x, y), (x, y, was) => (was ? mix(was, '#ffe98a', .75) : was)); }
  if (s.rank === 'E') F((x, y) => Math.abs(y - (cy - ry * .45)) < .5 && Math.abs(x - cx) < rx * .55, (x, y, was) => (was ? mix(was, WH, .55) : was));
  drawFace(F, info.eye, info.mouth, s.face, info.col, opt);
  if (info.eye2) drawFace(F, info.eye2, null, s.face, info.col, opt);
}
const cache = new Map();
const keyOf = (sp, o) => `${sp}|${o.color ? 1 : 0}|${((o.phase || 0) % FRAMES + FRAMES) % FRAMES}|${o.blink ? 1 : 0}|${o.open ? 1 : 0}|${o.puff ? 1 : 0}|${(o.stage ?? 2) === 0 ? 'y' : 'a'}`;
export const spriteReady = (sp, o = {}) => cache.get(keyOf(sp, o));
export function fishSprite(sp, o = {}) {
  const phase = ((o.phase || 0) % FRAMES + FRAMES) % FRAMES, stage = o.stage ?? 2;
  const key = keyOf(sp, o);
  let cv = cache.get(key);
  if (cv) return cv;
  const s = BY_ID[sp], k = SCALE[s.rank], P = painter(DW, DH, k, fitOf(sp)), t = phase / FRAMES * Math.PI * 2, wave = Math.sin(t);
  const opt = { ...o, t, rank: s.rank, young: stage === 0, bigEye: s.bigEye };
  const cols = colorsOf(sp, o.color);
  drawFish(P, s, opt, cols, wave);
  cv = P.canvas({ shade: s.rank === 'C' ? .2 : s.rank === 'L' ? .3 : .26 });
  if (cache.size > 2500) cache.clear();
  cache.set(key, cv);
  return cv;
}
// hình nhỏ cho danh sách: một khung, vừa khít ô
export function fishThumb(sp, color = 0, silhouette = false) {
  const src = fishSprite(sp, { color }), cv = document.createElement('canvas');
  cv.width = src.width; cv.height = src.height;
  const c = cv.getContext('2d');
  c.drawImage(src, 0, 0);
  if (silhouette) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(28,30,60,.55)'; c.fillRect(0, 0, cv.width, cv.height); }
  return cv;
}
