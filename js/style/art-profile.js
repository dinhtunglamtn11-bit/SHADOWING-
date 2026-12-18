// Hình của avatar, khung và nền hồ sơ. Avatar vẽ trên ô 100 × 100; khung và nền vẽ theo kích thước thẻ W × H (điểm ảnh CSS).
// t: giây; hit: vừa được chạm (chỉ món Huyền thoại phản ứng rõ). Lame và đồ cửa hàng là đúng hình pixel đang có trong app.
import { ell, sv, dv, dot, poly, line, glow, spark, star5, at, alpha, loop, fade, rnd, grad, rad, rgba, leaf, flower, flame, glyph, ribbon, bez, TAU, INK } from '../rare/kit.js';
import { lameGrid } from '../pass-lame.js';
import { render } from '../pass-kit.js';

const sprites = new Map();
function stamp(key, make) { // lưới màu → canvas 1 ô = 1 điểm, nhớ lại
  let im = sprites.get(key);
  if (!im) { const g = make(); im = document.createElement('canvas'); im.width = g[0].length; im.height = g.length; const k = im.getContext('2d'); g.forEach((row, y) => row.forEach((col, x) => { if (col) { k.fillStyle = col; k.fillRect(x, y, 1, 1); } })); sprites.set(key, im); }
  return im;
}
const put = (c, im, x, y, w, h = w * im.height / im.width) => { c.imageSmoothingEnabled = false; c.drawImage(im, x, y, w, h); };
// đầu và vai Lame mặc các món trong eq
function lame(c, items, eq, x = 10, y = 14, s = 5) {
  const im = stamp('l' + JSON.stringify(eq), () => lameGrid(eq, items).slice(0, 20));
  put(c, im, x, y, im.width * s);
}
const thing = (c, items, id, x, y, size) => { if (items?.[id]) put(c, stamp(id, () => render(items[id])), x, y, size, size); };

// ---------- viền ảnh đại diện ----------
const SHAPE = {
  circle: 'M50 3a47 47 0 1 1 -0.1 0Z',
  cloud: 'M24 84C4 86 -2 60 12 52C2 34 20 18 34 24C40 2 72 2 74 24C94 18 104 46 88 54C102 68 90 90 72 82C62 100 36 100 24 84Z',
  stamp: 'M8 8Q16 14 24 8Q32 14 40 8Q50 14 60 8Q68 14 76 8Q84 14 92 8Q86 16 92 24Q86 32 92 40Q86 50 92 60Q86 68 92 76Q86 84 92 92Q84 86 76 92Q68 86 60 92Q50 86 40 92Q32 86 24 92Q16 86 8 92Q14 84 8 76Q14 68 8 60Q14 50 8 40Q14 32 8 24Q14 16 8 8Z',
  shield: 'M50 3L93 17V50C93 76 74 90 50 98C26 90 7 76 7 50V17Z',
  hex: 'M50 2L92 26V74L50 98L8 74V26Z',
  round: 'M22 4H78Q96 4 96 22V78Q96 96 78 96H22Q4 96 4 78V22Q4 4 22 4Z',
};
function inShape(c, shape, bg, edge, fn, lw = 5) {
  const p = new Path2D(SHAPE[shape]);
  c.save(); c.clip(p); c.fillStyle = Array.isArray(bg) ? grad(c, 0, 0, 0, 100, ...bg) : bg; c.fillRect(0, 0, 100, 100); fn(); c.restore();
  c.strokeStyle = INK; c.lineWidth = lw + 3; c.lineJoin = 'round'; c.stroke(p); c.strokeStyle = edge; c.lineWidth = lw; c.stroke(p);
}
// Thường: [viền, màu nền, màu viền, đội gì (mã) | vật (mã)]
const COMMON = {
  smile: ['circle', ['#fff0b8', '#ffc978'], '#fff', { face: 'sh-blush' }], cat: ['circle', ['#ffd9e8', '#ff9ec4'], '#fff', { head: 'sh-catears' }], bunny: ['round', ['#e8e0ff', '#b9a7ff'], '#fff', { head: 'sh-bunny' }], chef: ['cloud', ['#fff3c9', '#ffc46b'], '#fff', { head: 'sh-chef' }],
  pirate: ['shield', ['#8fd3ff', '#2f6f9f'], '#ffd84d', { head: 'sh-pirate' }], detective: ['hex', ['#d9c7a0', '#8a7148'], '#fff3c9', { head: 'sh-n-detective' }], dog: ['circle', ['#d8f5c0', '#8ac85a'], '#fff', 'sh-dog'], orange: ['cloud', ['#e2f4ff', '#9fd0ff'], '#fff', 'sh-cat'],
  panda: ['round', ['#cfeecb', '#6fb56a'], '#fff', 'sh-panda'], owl: ['hex', ['#3b3a6a', '#1c1b3a'], '#c9a8ff', 'sh-owl'], milktea: ['stamp', ['#ffe4c4', '#d9a066'], '#fff', 'sh-bubbletea'], plane: ['stamp', ['#bfe6ff', '#5aa9e6'], '#fff', 'sh-plane'],
};
const cloudPuff = (c, x, y, k = 1) => [[0, 0, 9], [9, 2, 7], [-9, 3, 6]].forEach(([dx, dy, r]) => dot(c, x + dx * k, y + dy * k, r * k, '#ffffffd0'));
const stars = (c, t, n = 16) => loop(t, n, 4, (u, i, a, b) => dot(c, a * 100, b * 100, 0.8 + rnd(i) * 1.2, rgba('#ffffff', 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)))));

const AV = {
  pilot: (c, t, hit, I) => inShape(c, 'shield', ['#4aa8ff', '#cfeaff'], '#ffd84d', () => {
    loop(t, 4, 6, (u, i, a) => cloudPuff(c, 130 - u * 160, 18 + a * 40)); lame(c, I, { outfit: 'sh-n-pilot' }, 14, 16, 4.5);
    at(c, 76, 24, -0.35 + Math.sin(t * 2) * 0.1, () => { sv(c, 'M-14 0Q-6 -5 12 -2Q18 0 12 2Q-6 5 -14 0Z', '#fff', INK, 1.2); sv(c, 'M-2 0L-9 -11L-4 -11L7 0L-4 11L-9 11Z', '#e8402a', INK, 1.2); });
  }),
  astro: (c, t, hit, I) => inShape(c, 'hex', ['#0d1440', '#3b2a6a'], '#9fd8ff', () => {
    stars(c, t); ell(c, 80, 22, 10, 10, '#ffb86b', INK, 1.2); ell(c, 80, 22, 17, 4, null, '#ffe0a8', 2, -0.4);
    lame(c, I, { head: 'sh-helmet', outfit: 'sh-astro' }, 14, 17 + Math.sin(t * 1.5) * 3, 4.5);
  }),
  mage: (c, t, hit, I) => inShape(c, 'round', ['#2a1458', '#6a3aa8'], '#ffd84d', () => {
    glow(c, 72, 56, 30, '#7affc0', 0.6); lame(c, I, { head: 'sh-wizard' }, 12, 20, 4.5);
    line(c, [70, 92, 82, 52], '#8a5a30', 4); star5(c, 83, 48, 7, '#ffe36b', INK, 0.8, t);
    loop(t, 8, 1.8, (u, i, a) => spark(c, 83 + Math.cos(i * 2) * u * 26, 48 + Math.sin(i * 2) * u * 26, 3, '#fff2b0', fade(u)));
  }),
  samurai: (c, t, hit, I) => inShape(c, 'shield', ['#ff8a5a', '#8a1d20'], '#ffd84d', () => {
    ell(c, 50, 38, 34, 34, '#ffd36b', null); lame(c, I, { outfit: 'sh-n-samue' }, 14, 16, 4.5);
    line(c, [78, 92, 92, 18], '#dff6ff', 3.5); line(c, [80, 82, 74, 80], '#2b1d3a', 4);
    loop(t, 8, 4, (u, i, a) => at(c, a * 120 - u * 30, u * 108 - 6, t * 3 + i, () => ell(c, 0, 0, 3.4, 2, '#ffb7d0', null)));
  }),
  ninja: (c, t, hit, I) => inShape(c, 'circle', ['#101a3a', '#2f4a6a'], '#8fd3ff', () => {
    ell(c, 74, 24, 13, 13, '#fff6c8', null); glow(c, 74, 24, 26, '#fff2b0', 0.6); lame(c, I, { outfit: 'sh-ninjasuit', face: 'sh-ninjamask' }, 14, 16, 4.5);
    at(c, 20, 26, t * 5, () => star5(c, 0, 0, 9, '#c0c8d8', INK, 0.8));
  }),
  fox: (c, t, hit, I) => inShape(c, 'round', ['#ffe0ea', '#d86a8a'], '#fff', () => {
    [0, 1, 2].forEach(i => flame(c, 18 + i * 32, 80 - (i % 2) * 34, 14, 9, t + i, ['#ff6ad5', '#ffb3ec', '#fff']));
    lame(c, I, { face: 'sh-n-foxmask' }, 8, 16, 4.5); thing(c, I, 'sh-fox', 62, 60 + Math.sin(t * 3) * 2, 34);
  }),
  brush: (c, t, hit, I) => inShape(c, 'stamp', ['#fbf4e2', '#e8d9b4'], '#c0392b', () => {
    ['永', '学', '美'].forEach((g, i) => alpha(c, 0.25 + 0.2 * Math.sin(t + i * 2), () => glyph(c, g, 18 + i * 32, 18 + (i % 2) * 8, 16, INK)));
    lame(c, I, { outfit: 'sh-n-aodai' }, 12, 20, 4.5); line(c, [76, 40, 86, 80], '#8a5a30', 4); sv(c, 'M74 40Q70 30 72 24Q80 30 78 40Z', INK);
  }),
  royal: (c, t, hit, I) => inShape(c, 'round', ['#7a2a8a', '#ff9ec4'], '#ffd84d', () => {
    lame(c, I, { head: 'sh-tiara', outfit: 'sh-prince' }, 14, 16, 4.5);
    loop(t, 10, 2.4, (u, i, a, b) => spark(c, a * 100, b * 70, 2 + rnd(i) * 3, '#fff2b0', fade(u)));
  }),
  phoenix: (c, t, hit) => inShape(c, 'circle', rad(c, 50, 50, 70, '#7a1d3a', '#2a0a2a'), '#ffc22e', () => {
    const flap = Math.sin(t * (hit ? 9 : 2.6)) * 0.22;
    glow(c, 50, 48, 46, '#ffd36b', 0.55);
    [[18, 88], [50, 99], [84, 86]].forEach(([ex, ey], i) => { const x = ex + Math.sin(t * 2 + i) * 4, p = bez(50, 58, 50, 74, (50 + x) / 2 + (i - 1) * 4, ey - 4, x, ey - 6); ribbon(c, p, u => 2 + 5 * Math.sin(u * Math.PI), ['#ff5a2e', '#ffb02e', '#ff5a2e'][i], '#7a1d10', 0.7); const [a, b] = p(1); ell(c, a, b, 5, 7, '#ffd84d', '#7a1d10', 0.8, (i - 1) * -0.5); dot(c, a, b + 1, 2.2, '#2f7de1'); });
    for (const d of [-1, 1]) at(c, 50 + d * 5, 46, d * flap, () => {
      [[-1.28, 44], [-0.98, 47], [-0.68, 45], [-0.38, 40], [-0.08, 32], [0.24, 24]].forEach(([a, len], i) => leaf(c, 0, 0, len, d > 0 ? a : Math.PI - a, i % 2 ? '#ff8a2e' : '#e8402a', '#7a1d10', 0.8));
      [[-1.1, 26], [-0.72, 27], [-0.34, 23], [0.05, 17]].forEach(([a, len]) => leaf(c, 0, 0, len, d > 0 ? a : Math.PI - a, '#ffd84d', '#7a1d10', 0.6));
    });
    sv(c, 'M50 66C40 62 40 48 47 42C50 38 46 32 47 28C50 20 62 22 60 31C58 37 54 38 55 43C62 50 60 62 50 66Z', grad(c, 40, 24, 60, 66, '#ffd84d', '#e8402a'), '#7a1d10', 1);
    [[46, 8], [54, 6], [62, 10]].forEach(([x, y]) => { line(c, [52, 24, x, y + Math.sin(t * 3 + x) * 1.5], '#ffd84d', 1.4); dot(c, x, y + Math.sin(t * 3 + x) * 1.5, 2.2, '#ff5a2e'); });
    poly(c, [59, 27, 69, 30, 59, 33], '#fff2b0', '#7a1d10', 0.8); ell(c, 54, 28, 2, 2.4, INK, null); dot(c, 54.6, 27.2, 0.7, '#fff');
    loop(t, hit ? 26 : 9, 2.2, (u, i, a, b) => spark(c, 8 + a * 84, 92 - u * 86, 2 + b * 3, '#fff2b0', fade(u)));
  }, 6),
  dragon: (c, t, hit) => inShape(c, 'circle', ['#0e4a34', '#1b8a6a'], '#ffd84d', () => {
    const p = u => [50 + Math.cos(u * 5 + 1.6) * 30 * (0.4 + u * 0.7), 58 + Math.sin(u * 5 + 1.6) * 30 * (0.4 + u * 0.6) + Math.sin(t * 3 + u * 6) * 2];
    ribbon(c, p, u => 17 * (1 - u * 0.8), '#3ec98a', '#0e4a34', 1.4, 40);
    for (let i = 3; i < 14; i++) { const [x, y] = p(i / 15); dot(c, x, y, 2.4 * (1 - i / 22), '#ffe36b'); }
    at(c, 46, 42 + Math.sin(t * 2) * 2, -0.15, () => {
      [-1, 1].forEach(d => { line(c, [d * 8, -13, d * 17, -26, d * 25, -26], '#ffd84d', 3.5); line(c, [d * 14, 6, d * 27, 8 + Math.sin(t * 5) * 3, d * 33, 3], '#fff2b0', 1.6); });
      ell(c, 0, 0, 19, 16, '#4fe0a0', '#0e4a34', 1.6); ell(c, 0, 10, 13, 8, '#bff2d8', '#0e4a34', 1.2);
      [-1, 1].forEach(d => { ell(c, d * 8, -4, 5.5, 6, '#fff', INK, 1); ell(c, d * 8, -3, 3, 3.6, INK, null); dot(c, d * 9, -5, 1.2, '#fff'); dot(c, d * 4, 9, 1.3, INK); });
    });
    loop(t, hit ? 8 : 4, hit ? 1 : 2.6, (u, i) => alpha(c, fade(u), () => glyph(c, ['学', '말', 'こ', '词', 'A', '글', 'ね', '语'][i], 56 + u * 40, 58 - u * 44 + Math.sin(u * 6 + i) * 7, 9 + u * 6, '#fff2b0', '#0e4a34', 1.6)));
  }, 6),
  whale: (c, t, hit) => inShape(c, 'circle', ['#2a6fd8', '#bfe6ff'], '#fff', () => {
    loop(t, 4, 9, (u, i, a, b) => cloudPuff(c, 130 - u * 165, 20 + b * 70, 0.7 + a * 0.5));
    at(c, 48, 52 + Math.sin(t * (hit ? 6 : 1.4)) * 4, Math.sin(t * 1.4) * 0.06, () => {
      sv(c, 'M-34 2C-34 -20 4 -24 20 -8C26 -2 30 -6 36 -16C38 -10 44 -10 46 -16C46 -4 40 2 32 4C22 24 -34 24 -34 2Z', '#3f6fc0', '#16305a', 1.6);
      sv(c, 'M-33 6C-20 20 12 22 26 10C10 14 -14 12 -33 6Z', '#dff0ff', null);
      sv(c, 'M-6 8Q2 22 12 20Q4 14 6 7Z', '#2f5aa8', '#16305a', 1.2); ell(c, -22, -2, 2.6, 3, INK, null); dot(c, -21.4, -3, 0.9, '#fff');
      loop(t, hit ? 14 : 6, 1.4, (u, i, a) => dot(c, -16 + (a - 0.5) * 22 * u, -20 - u * 20 + u * u * 16, 2.4 * (1 - u), rgba('#ffffff', fade(u))));
    });
    loop(t, 10, 3, (u, i, a, b) => spark(c, a * 100, b * 100, 2.4, '#fff', fade(u)));
  }, 6),
  nebula: (c, t, hit, I) => inShape(c, 'round', ['#0a0a2a', '#1d1248'], '#c9a8ff', () => {
    [['#ff6ad5', 30, 34], ['#57c8ff', 70, 62], ['#8a6bff', 58, 24]].forEach(([col, x, y], i) => glow(c, x + Math.sin(t * 0.5 + i * 2) * 9, y + Math.cos(t * 0.4 + i) * 9, 42, col, 0.65));
    stars(c, t, 24); c.save(); c.shadowColor = '#bfe8ff'; c.shadowBlur = 9; lame(c, I, {}, 10, 16 + Math.sin(t * 1.6) * 2, 5); c.restore();
    for (let i = 0; i < (hit ? 3 : 1); i++) { const a = t * (hit ? 4 : 1.1) + i * TAU / 3, x = 50 + Math.cos(a) * 42, y = 58 + Math.sin(a) * 15; line(c, [x, y, 50 + Math.cos(a - 0.5) * 42, 58 + Math.sin(a - 0.5) * 15], '#ffe36baa', 1.6); star5(c, x, y, 5, '#ffe36b', INK, 0.8, a); }
  }, 6),
};
export function avatar(c, key, t, hit, items) {
  const d = COMMON[key];
  if (!d) return AV[key]?.(c, t, hit, items);
  const [shape, bg, edge, what] = d;
  inShape(c, shape, bg, edge, () => (typeof what === 'string' ? thing(c, items, what, 17, 17 + Math.sin(t * 2) * 1.5, 66) : lame(c, items, what, 10, 14, 5)));
}

// ---------- khung ----------
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function band(c, W, H, color, lw, inset = 8, r = 16) { rr(c, inset, inset, W - 2 * inset, H - 2 * inset, r); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
export const edgePt = (u, W, H, m) => { const w = W - 2 * m, h = H - 2 * m, p = 2 * (w + h); let d = ((u % 1) + 1) % 1 * p; if (d < w) return [m + d, m, 0]; d -= w; if (d < h) return [m + w, m + d, Math.PI / 2]; d -= h; if (d < w) return [m + w - d, m + h, Math.PI]; return [m, m + h - (d - w), -Math.PI / 2]; };
const around = (W, H, gap, m, fn) => { const n = Math.max(4, Math.round(2 * (W + H - 4 * m) / gap)); for (let i = 0; i < n; i++) { const [x, y, a] = edgePt(i / n, W, H, m); fn(x, y, a, i, n); } };
const corners = (W, H, m, fn) => [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(([x, y], i) => fn(x, y, i));
const base = (c, W, H, col, lw = 11) => { band(c, W, H, INK, lw + 3); band(c, W, H, col, lw); };

export const FRAME = {
  bamboo(c, W, H) {
    const stalk = (x, y, len, rot) => at(c, x, y, rot, () => { for (let d = 0; d < len; d += 34) { const l = Math.min(34, len - d); rr(c, d, -6, l - 1, 12, 4); c.fillStyle = grad(c, 0, -6, 0, 6, '#b8e86a', '#5f9a2a'); c.fill(); c.strokeStyle = '#2f5a1a'; c.lineWidth = 1.4; c.stroke(); line(c, [d + l - 2, -7.5, d + l - 2, 7.5], '#2f5a1a', 3); } });
    stalk(2, 8, W - 4, 0); stalk(2, H - 8, W - 4, 0); stalk(8, 2, H - 4, Math.PI / 2); stalk(W - 8, 2, H - 4, Math.PI / 2);
    corners(W, H, 13, (x, y, i) => [-0.5, 0.2, 0.9].forEach(a => leaf(c, x, y, 17, a + [0.2, 2.2, -0.9, 3.6][i], '#7fc43a', '#2f5a1a', 0.9)));
  },
  wood(c, W, H) { base(c, W, H, '#9a6a3a'); band(c, W, H, '#c89058', 4); around(W, H, 46, 8, (x, y, a) => at(c, x, y, a, () => { line(c, [-12, -1.5, 8, -1.5], '#6a4220', 1.2); line(c, [-4, 3, 14, 3], '#6a4220', 1); })); corners(W, H, 9, (x, y) => { dot(c, x, y, 5, '#5a3618'); dot(c, x - 1.5, y - 1.5, 1.8, '#e8c090'); }); },
  flower(c, W, H, t) { base(c, W, H, '#6fae52', 7); around(W, H, 26, 8, (x, y, a, i) => { leaf(c, x, y, 11, a + (i % 2 ? 0.9 : -0.9), '#8ac85a', '#2f5a1a', 0.7); flower(c, x, y, i % 3 ? 5.5 : 8, ['#ff8fb8', '#ffd84d', '#fff', '#c9a8ff'][i % 4], '#ff9f43', 5, i + t * 0.3, INK); }); },
  shell(c, W, H) { base(c, W, H, '#7fd0d8'); around(W, H, 34, 8, (x, y, a, i) => at(c, x, y, a, () => { if (i % 3 === 2) star5(c, 0, 0, 7, '#ff9f6a', INK, 0.8); else { sv(c, 'M0 6L-9 -2Q-8 -9 0 -8Q8 -9 9 -2Z', i % 2 ? '#ffe4d0' : '#ffc0c8', INK, 1); [-4, 0, 4].forEach(dx => line(c, [0, 5, dx, -6], '#c97a7a', 0.8)); } })); },
  ticket(c, W, H) {
    band(c, W, H, INK, 14, 8, 10); band(c, W, H, '#fdf6e3', 11, 8, 10); c.setLineDash([9, 7]); band(c, W, H, '#e8402a', 3, 8, 10); c.setLineDash([]);
    [[8, H / 2], [W - 8, H / 2]].forEach(([x, y]) => ell(c, x, y, 8, 8, '#f6efe2', INK, 1.5));
    for (let i = 0; i < 16; i++) line(c, [W - 80 + i * 3.4, H - 13, W - 80 + i * 3.4, H - 3], INK, rnd(i) > 0.5 ? 2 : 0.8);
    at(c, 26, 9, 0, () => { sv(c, 'M-13 0Q-5 -5 11 -2Q17 0 11 2Q-5 5 -13 0Z', '#4aa8ff', INK, 1.2); sv(c, 'M-2 0L-8 -9L-4 -9L5 0L-4 9L-8 9Z', '#4aa8ff', INK, 1.2); });
  },
  candy(c, W, H) { base(c, W, H, '#fff', 12); c.setLineDash([11, 11]); band(c, W, H, '#ff5a7a', 12); c.setLineDash([]); corners(W, H, 10, (x, y, i) => { dot(c, x, y, 9, ['#ffd84d', '#7affc0', '#8fd3ff', '#c9a8ff'][i]); ell(c, x, y, 9, 9, null, INK, 1.2); dv(c, `M${x - 5} ${y}Q${x} ${y - 6} ${x + 4} ${y}Q${x} ${y + 4} ${x - 2} ${y}`, null, '#fff', 2); }); },
  autumn(c, W, H, t) { base(c, W, H, '#8a5a30', 7); around(W, H, 22, 8, (x, y, a, i) => leaf(c, x, y, 13, a + (i % 2 ? 0.8 : -0.8) + Math.sin(t + i) * 0.12, ['#e8602a', '#ffb02e', '#c0392b'][i % 3], '#6a2a10', 0.8)); },
  star(c, W, H, t) { base(c, W, H, '#2a2a6a'); around(W, H, 30, 8, (x, y, a, i) => star5(c, x, y, i % 2 ? 4 : 6.5, '#ffe36b', INK, 0.7, i)); const [x, y] = edgePt(t * 0.12, W, H, 8); glow(c, x, y, 13, '#fff2b0', 0.9); spark(c, x, y, 7); },
  wave(c, W, H, t) {
    band(c, W, H, INK, 14, 8, 18); band(c, W, H, '#1b86c9', 11, 8, 18);
    for (let i = 0; i < 34; i++) { const [x, y, a] = edgePt(i / 34 + t * 0.025, W, H, 9); at(c, x, y, a, () => sv(c, 'M-9 3Q-4 -9 5 -6Q9 -3 4 -1Q7 0 8 3Z', '#aee6ff', '#0b4f80', 0.9)); }
    loop(t, 9, 3.4, (u, i, a) => ell(c, 10 + a * (W - 20), H - 6 - u * 26, 2 + a * 2.5, 2 + a * 2.5, rgba('#ffffff', 0.25), rgba('#ffffff', fade(u)), 1));
    at(c, W - 20, H - 18, Math.sin(t * 2) * 0.25, () => { ell(c, 0, 0, 12, 12, null, INK, 9); ell(c, 0, 0, 12, 12, null, '#fff', 7); c.setLineDash([9.4, 9.4]); ell(c, 0, 0, 12, 12, null, '#ff5a4a', 7); c.setLineDash([]); });
  },
  lantern(c, W, H, t) { base(c, W, H, '#8a1d20', 8); band(c, W, H, '#ffd84d', 2, 8); for (let i = 0; i < Math.round(W / 56); i++) { const x = 30 + i * ((W - 60) / Math.max(1, Math.round(W / 56) - 1)), s = Math.sin(t * 2 + i) * 0.16; at(c, x, 6, s, () => { line(c, [0, 0, 0, 5], '#ffd84d', 1.4); glow(c, 0, 13, 13, '#ffb02e', 0.7); ell(c, 0, 13, 8, 9, i % 2 ? '#ff5a2e' : '#e8402a', INK, 1.1); line(c, [-5, 5, 5, 5], '#ffd84d', 2.5); line(c, [-5, 21, 5, 21], '#ffd84d', 2.5); line(c, [0, 22, 0, 27], '#ffd84d', 1.6); }); } corners(W, H, 9, (x, y) => star5(c, x, y, 7, '#ffd84d', INK, 0.8)); },
  ice(c, W, H, t) { base(c, W, H, '#9fe0ff'); band(c, W, H, '#e8fbff', 3, 5); for (let x = 18; x < W - 14; x += 17) poly(c, [x - 5, 12, x + 5, 12, x + rnd(x) * 2, 18 + rnd(x + 1) * 12], '#dff6ff', '#3f8fc0', 0.9); corners(W, H, 10, (x, y, i) => { for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + t * 0.4 + i; line(c, [x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9], '#fff', 2); } }); loop(t, 14, 3, (u, i, a, b) => spark(c, a * W, b < 0.5 ? b * 24 : H - (b - 0.5) * 24, 3, '#fff', fade(u))); },
  neon(c, W, H, t) {
    band(c, W, H, '#14102a', 15, 8, 16); const on = Math.sin(t * 13) > -0.96;
    c.save(); c.shadowBlur = on ? 12 : 2; c.shadowColor = '#ff4fd8'; band(c, W, H, on ? '#ff7ae2' : '#6a2a5a', 3, 4, 18); c.shadowColor = '#4ff0ff'; band(c, W, H, '#8df6ff', 3, 12, 11); c.restore();
    for (let i = 0; i < 3; i++) { const [x, y] = edgePt(t * 0.16 + i / 3, W, H, 8); glow(c, x, y, 11, '#fff27a', 0.9); dot(c, x, y, 2.6, '#fff'); }
  },
  jade(c, W, H, t) { base(c, W, H, '#2fae7a'); band(c, W, H, '#bff2d8', 2.5, 5); band(c, W, H, '#ffd84d', 1.5, 13, 10); around(W, H, 40, 8, (x, y, a, i) => at(c, x, y, a, () => sv(c, 'M-10 0Q-6 -5 -2 0Q2 5 6 0Q9 -3 11 0', null, '#e8fff4', 1.4))); corners(W, H, 10, (x, y) => { poly(c, [x, y - 10, x + 9, y, x, y + 10, x - 9, y], '#5fe0a8', INK, 1.2); spark(c, x - 2, y - 3, 3 + Math.sin(t * 3 + x) * 1.5); }); },
  dragon(c, W, H, t, hit) {
    band(c, W, H, INK, 14, 8, 14); band(c, W, H, '#8a1d20', 11, 8, 14); band(c, W, H, '#ffd84d', 1.6, 3, 18); band(c, W, H, '#ffd84d', 1.6, 13, 10);
    const head = t * (hit ? 0.34 : 0.07), pt = u => { const [x, y, a] = edgePt(head - u * 0.42, W, H, 9), k = Math.sin(u * 26 - t * 5) * 3 * u; return [x - Math.sin(a) * k, y + Math.cos(a) * k]; };
    ribbon(c, pt, u => 13 * (1 - u * 0.85), '#3ec98a', '#0e4a34', 1.2, 70);
    for (let i = 2; i < 18; i++) { const [x, y] = pt(i / 19), [x2, y2] = pt((i + 0.35) / 19); at(c, x, y, Math.atan2(y - y2, x - x2), () => { const k = 1 - i / 26; poly(c, [-3 * k, -4 * k, 4 * k, -11 * k, 4 * k, -4 * k], '#ff5a4a', '#7a1d10', 0.7); ell(c, 0, 1.5 * k, 3 * k, 2 * k, '#ffe36b', null); }); }
    const [x, y, a] = edgePt(head, W, H, 13);
    at(c, x, y, a, () => {
      c.scale(1.12, 1.12); sv(c, 'M-8 -9L-18 -7L-12 -3L-20 1L-12 3L-18 9L-8 9Z', '#ff5a4a', '#7a1d10', 1);
      [-1, 1].forEach(d => { line(c, [-2, d * 6, -13, d * 13, -19, d * 11], '#ffd84d', 2.6); line(c, [10, d * 3, 17, d * 8 + Math.sin(t * 6) * 2, 24, d * 5], '#fff2b0', 1.2); });
      sv(c, 'M-9 -8Q2 -12 8 -6Q17 -5 16 0Q17 5 8 6Q2 12 -9 8Q-13 0 -9 -8Z', '#4fe0a0', '#0e4a34', 1.4);
      [-1, 1].forEach(d => { ell(c, 1, d * 4.5, 3, 3, '#fff', INK, 0.9); dot(c, 2, d * 4.5, 1.4, INK); });
    });
    if (hit) loop(t, 20, 1.4, (u, i, a2, b) => spark(c, a2 * W, b * H, 3 + rnd(i) * 3, '#ffe36b', fade(u)));
  },
  phoenix(c, W, H, t, hit) {
    base(c, W, H, '#e8602a'); band(c, W, H, '#ffd84d', 3, 5);
    around(W, H, 20, 8, (x, y, a, i) => flame(c, x, y, 9 + (hit ? 6 : 0), 8, t + i, ['#ff5a2e', '#ffb02e', '#fff2b0'], -1));
    corners(W, H, 12, (x, y, i) => { const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1; [0.1, 0.5, 0.9, 1.35].forEach((an, k) => leaf(c, x, y, 26 - k * 3, Math.atan2(Math.sin(an + Math.sin(t * 2) * 0.1) * sy, Math.cos(an) * sx), k % 2 ? '#ffd84d' : '#ff5a2e', '#7a1d10', 0.8)); });
    loop(t, hit ? 30 : 10, 2, (u, i, a, b) => spark(c, a * W, H - 8 - u * (H - 16) * b, 2 + b * 2.5, '#ffd36b', fade(u)));
  },
  galaxy(c, W, H, t, hit) {
    band(c, W, H, INK, 15); band(c, W, H, grad(c, 0, 0, W, H, '#1a1048', '#6a2a8a', '#14306a'), 12);
    loop(t, 40, 9, (u, i, a) => { const [x, y] = edgePt(u * (hit ? 4 : 1) + a, W, H, 4 + rnd(i + 3) * 9); spark(c, x, y, 1.2 + rnd(i) * 2.6, ['#fff', '#8fd3ff', '#ff9ee8'][i % 3], 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))); });
    for (let k = 0; k < (hit ? 3 : 1); k++) { const u = t * 0.13 + k / 3; for (let i = 0; i < 9; i++) { const [x, y] = edgePt(u - i * 0.012, W, H, 8); dot(c, x, y, 4 - i * 0.4, rgba('#fff2b0', 1 - i / 9)); } }
    corners(W, H, 12, (x, y, i) => at(c, x, y, t * 0.6 + i, () => { ell(c, 0, 0, 10, 4, null, '#c9a8ff', 1.6); dot(c, 0, 0, 3.4, '#fff'); }));
  },
};

// ---------- nền ----------
const sky = (c, W, H, ...cols) => { c.fillStyle = grad(c, 0, 0, 0, H, ...cols); c.fillRect(0, 0, W, H); };
function hill(c, W, H, y, amp, col, ph) { let d = `M0 ${H}L0 ${y}`; for (let x = 0; x <= W + 30; x += 30) d += `L${x} ${y + Math.sin(x / 55 + ph) * amp}`; dv(c, d + `L${W} ${H}Z`, col, null); }
const petals = (c, W, H, t, col, n = 18) => loop(t, n, 6, (u, i, a) => at(c, a * (W + 60) - u * 80, u * (H + 14) - 8 + Math.sin(t * 2 + i) * 4, t * 2 + i, () => ell(c, 0, 0, 4, 2.3, col, null)));
const night = (c, W, H, t, n = 40, hh = 0.7) => { for (let i = 0; i < n; i++) dot(c, rnd(i) * W, rnd(i + 50) * H * hh, 0.6 + rnd(i + 9), rgba('#ffffff', 0.4 + 0.5 * Math.abs(Math.sin(t + i)))); };
const skyline = (c, W, H, t, a, b) => { for (let i = 0; i < 18; i++) { const h = 22 + rnd(i + 2) * 46, x = i * W / 18; c.fillStyle = i % 2 ? a : b; c.fillRect(x, H - h, W / 18 + 1, h); for (let j = 0; j < 8; j++) if (rnd(i * 13 + j + Math.floor(t / 1.5 + j) % 3) > 0.6) { c.fillStyle = '#ffe08a'; c.fillRect(x + 4 + (j % 2) * 8, H - h + 5 + Math.floor(j / 2) * 9, 4, 4); } } };
const lantern = (c, x, y, r) => { glow(c, x, y, r * 2.4, '#ffb02e', 0.55); sv2(c, x, y, r); };
const sv2 = (c, x, y, r) => { dv(c, `M${x - r * 0.7} ${y - r}Q${x} ${y - r * 1.5} ${x + r * 0.7} ${y - r}L${x + r * 0.9} ${y + r * 0.8}L${x - r * 0.9} ${y + r * 0.8}Z`, '#ff7a2e', '#8a2a10', 0.8); dot(c, x, y + r * 0.4, r * 0.35, '#fff2b0'); };

export const BACK = {
  meadow(c, W, H, t) { sky(c, W, H, '#7cc8ff', '#eaf8ff'); ell(c, W - 36, 24, 14, 14, '#fff3a0', null); glow(c, W - 36, 24, 34, '#fff2b0', 0.7); loop(t, 3, 30, (u, i, a, b) => cloudPuff(c, u * (W + 60) - 30, 16 + b * 30, 0.9)); hill(c, W, H, H - 34, 8, '#9ad86a', 1); hill(c, W, H, H - 18, 6, '#6fbf4a', 4); for (let i = 0; i < 24; i++) flower(c, rnd(i) * W, H - 4 - rnd(i + 8) * 16, 3.4, ['#fff', '#ffd84d', '#ff8fb8'][i % 3], '#ff9f43', 5, i); },
  rain(c, W, H, t) { sky(c, W, H, '#0e1730', '#33486e'); for (let i = 0; i < 14; i++) { const h = 24 + rnd(i) * 40, x = i * W / 14; c.fillStyle = '#0a1022'; c.fillRect(x, H - h, W / 14 - 2, h); for (let j = 0; j < 4; j++) if (rnd(i * 9 + j) > 0.55) { c.fillStyle = '#ffd98a'; c.fillRect(x + 5 + (j % 2) * 9, H - h + 6 + Math.floor(j / 2) * 10, 4, 5); } } loop(t, 70, 0.9, (u, i, a, b) => { const x = a * (W + 40) - u * 26, y = u * (H + 20) - 10 - b * 8; line(c, [x, y, x - 3, y + 10], '#9fd0ffaa', 1.2); }); },
  snow(c, W, H, t) { sky(c, W, H, '#6a8ac0', '#dfeeff'); hill(c, W, H, H - 30, 10, '#c8dcf4', 2); hill(c, W, H, H - 16, 6, '#fff', 0); for (let i = 0; i < 9; i++) { const x = 20 + rnd(i) * (W - 40), y = H - 10 - rnd(i + 4) * 12; [[14, 0], [10, -8]].forEach(([w, dy]) => poly(c, [x - w / 2 - 2, y + dy, x, y + dy - 14, x + w / 2 + 2, y + dy], '#2f6a5a', null)); } loop(t, 55, 5, (u, i, a, b) => dot(c, a * W + Math.sin(t + i) * 8, u * H, 1 + b * 2, '#fff')); },
  sakura(c, W, H, t) { sky(c, W, H, '#8fc8f5', '#ffe3ee'); hill(c, W, H, H - 30, 8, '#c9a0d8', 1); hill(c, W, H, H - 16, 6, '#8fc46a', 3); dv(c, `M${W} 14Q${W - 60} 26 ${W - 120} 8M${W - 60} 22Q${W - 80} 38 ${W - 96} 40`, null, '#5a3420', 4); for (let i = 0; i < 16; i++) flower(c, W - 10 - rnd(i) * 118, 4 + rnd(i + 30) * 38, 7 + rnd(i + 7) * 4, '#ffb7d0', '#ff5a8a', 5, i); petals(c, W, H, t, '#ff9ec0'); },
  maple(c, W, H, t) { sky(c, W, H, '#ffb86b', '#ffe8c0'); hill(c, W, H, H - 30, 9, '#c0602a', 2); hill(c, W, H, H - 15, 6, '#8a3a1a', 5); dv(c, `M0 12Q50 24 100 8M40 18Q56 34 76 36`, null, '#5a3420', 4); for (let i = 0; i < 18; i++) leaf(c, rnd(i) * 100, 4 + rnd(i + 30) * 34, 13, i * 1.7, ['#e8402a', '#ff7a2e', '#c0392b'][i % 3], '#6a2a10', 0.6); loop(t, 14, 5, (u, i, a) => leaf(c, a * (W + 40) - u * 60, u * H, 9, t * 2 + i, ['#e8402a', '#ffb02e'][i % 2], null)); },
  sunset(c, W, H, t) { sky(c, W, H, '#3a2a7a', '#e8607a', '#ffb45a'); ell(c, W * 0.66, H - 28, 26, 26, '#ffe08a', null); glow(c, W * 0.66, H - 28, 62, '#ffd36b', 0.6); c.fillStyle = grad(c, 0, H - 28, 0, H, '#8a3a6a', '#2a1a4a'); c.fillRect(0, H - 28, W, 28); for (let i = 0; i < 16; i++) line(c, [W * 0.66 - 26 + rnd(i) * 30 + Math.sin(t + i) * 4, H - 25 + i * 1.6, W * 0.66 + rnd(i + 3) * 26, H - 25 + i * 1.6], '#ffd36baa', 1.2); [0, 1, 2].forEach(i => { const x = ((t * 8 + i * 30) % (W + 40)) - 20, y = 22 + i * 7 + Math.sin(t * 3 + i) * 2; line(c, [x - 6, y - 3, x, y, x + 6, y - 3], INK, 1.6); }); },
  stars(c, W, H, t) { sky(c, W, H, '#05071e', '#26215a'); night(c, W, H, t, 90, 1); loop(t, 6, 3, (u, i, a, b) => spark(c, a * W, b * H, 5, '#fff2b0', fade(u))); const u = (t / 5) % 1; if (u < 0.3) line(c, [W * 0.2 + u * W, 8 + u * 90, W * 0.2 + u * W - 34, 8 + u * 90 - 20], rgba('#fff', 1 - u * 3), 2); hill(c, W, H, H - 14, 7, '#0a0a22', 2); },
  lavender(c, W, H, t) { sky(c, W, H, '#b9c8ff', '#ffe8f0'); hill(c, W, H, H - 40, 8, '#b9a0d8', 1); c.fillStyle = '#5a8a4a'; c.fillRect(0, H - 24, W, 24); for (let i = 0; i < 90; i++) { const x = rnd(i) * W, y = H - 2 - rnd(i + 20) * 20, s = Math.sin(t * 1.6 + x / 30) * 2; line(c, [x, y, x + s, y - 13], '#3f6a34', 1); for (let k = 0; k < 4; k++) dot(c, x + s * (1 - k / 5), y - 13 + k * 2.6, 2, k % 2 ? '#8a5ad8' : '#a87ae8'); } loop(t, 3, 8, (u, i, a, b) => alpha(c, 0.5, () => cloudPuff(c, u * (W + 60) - 30, H - 34 + b * 8, 1.3))); },
  ocean(c, W, H, t) { sky(c, W, H, '#5ad0e8', '#0a3a7a'); for (let i = 0; i < 6; i++) alpha(c, 0.18, () => poly(c, [i * W / 5 - 20, 0, i * W / 5 + 6, 0, i * W / 5 - 30 + Math.sin(t + i) * 14, H], '#fff', null)); hill(c, W, H, H - 12, 5, '#e8d090', 2); for (let i = 0; i < 9; i++) { const x = rnd(i) * W; dv(c, `M${x} ${H - 6}Q${x + Math.sin(t * 2 + i) * 8} ${H - 22} ${x + Math.sin(t * 2 + i + 1) * 5} ${H - 36 - rnd(i) * 12}`, null, i % 2 ? '#2fae6a' : '#ff6a8a', 3.4); } loop(t, 6, 11, (u, i, a, b) => at(c, u * (W + 60) - 30, 20 + b * 60, 0, () => { ell(c, 0, 0, 8, 5, ['#ffb02e', '#ff6a8a', '#8fd3ff'][i % 3], INK, 0.8); poly(c, [-7, 0, -13, -5, -13, 5], ['#ffb02e', '#ff6a8a', '#8fd3ff'][i % 3], INK, 0.8); dot(c, 4, -1, 1.2, INK); })); loop(t, 16, 4, (u, i, a) => ell(c, a * W, H - u * H, 2, 2, null, rgba('#fff', fade(u)), 1)); },
  city(c, W, H, t) { sky(c, W, H, '#1a0f3a', '#6a2f6a', '#e8785a'); loop(t, 3, 2.4, (u, i, a, b) => { const x = 40 + rnd(i + Math.floor(t / 2.4 + i / 3) * 7) * (W - 80), y = 18 + b * 26, col = ['#ffd84d', '#6ff0ff', '#ff7ad0'][i]; for (let k = 0; k < 14; k++) { const an = k * TAU / 14, d = u * 30; alpha(c, fade(u), () => line(c, [x + Math.cos(an) * d * 0.6, y + Math.sin(an) * d * 0.6, x + Math.cos(an) * d, y + Math.sin(an) * d], col, 2)); } }); skyline(c, W, H, t, '#1a1236', '#241848'); },
  lava(c, W, H, t) { sky(c, W, H, '#1a0606', '#6a1a0a'); poly(c, [W * 0.55, H - 14, W * 0.72, H * 0.3, W * 0.8, H * 0.3, W * 0.98, H - 14], '#2a1210', '#100604', 1); glow(c, W * 0.76, H * 0.3, 34, '#ff7a2e', 0.9); loop(t, 20, 2.6, (u, i, a, b) => dot(c, W * 0.76 + (a - 0.5) * 70 * u, H * 0.3 - u * 44 + u * u * 30 * b, 2.6 * (1 - u), '#ffb02e')); c.fillStyle = grad(c, 0, H - 16, 0, H, '#ffb02e', '#c0200a'); c.fillRect(0, H - 16, W, 16); for (let i = 0; i < 18; i++) ell(c, (rnd(i) * W + t * 6) % W, H - 12 + rnd(i + 2) * 10, 3 + Math.sin(t * 3 + i) * 1.6, 2, '#ffe36b', null); hill(c, W * 0.4, H, H - 26, 6, '#1a0a08', 1); },
  festival(c, W, H, t) { sky(c, W, H, '#140f38', '#5a2a5a'); night(c, W, H, t, 30); skyline(c, W, H, t, '#1a0f2a', '#24123a'); loop(t, 14, 12, (u, i, a, b) => lantern(c, a * W + Math.sin(t + i) * 6, H + 14 - u * (H + 30), 4 + b * 4)); },
  aurora(c, W, H, t) { sky(c, W, H, '#040a20', '#12304a'); night(c, W, H, t); [['#4dffb0', 26, 0], ['#59c8ff', 40, 2], ['#b07aff', 20, 4]].forEach(([col, y, ph]) => { for (let x = 0; x <= W; x += 5) { const yy = y + Math.sin(x / 46 + t * 0.6 + ph) * 13, h = 34 + Math.sin(x / 23 - t + ph) * 14; c.fillStyle = grad(c, 0, yy - h / 2, 0, yy + h / 2, rgba(col, 0), rgba(col, 0.42), rgba(col, 0)); c.fillRect(x, yy - h / 2, 5, h); } }); hill(c, W, H, H - 22, 10, '#0a1a2a', 2); for (let i = 0; i < 16; i++) { const x = rnd(i + 3) * W, y = H - 6 - rnd(i) * 10; poly(c, [x - 7, y, x, y - 22, x + 7, y], '#06101c', null); } },
  islands(c, W, H, t, hit) { sky(c, W, H, '#3a5ac8', '#ffb8a8'); night(c, W, H, t, 16, 0.4); [[0.18, 0.62, 1], [0.55, 0.42, 0.7], [0.83, 0.68, 0.9]].forEach(([x, y, k], i) => at(c, x * W, y * H + Math.sin(t * 0.9 + i * 2) * 5, 0, () => { c.scale(k, k); poly(c, [-34, 0, 34, 0, 12, 18, 2, 30, -10, 16], '#8a5a40', INK, 1); ell(c, 0, 0, 36, 8, '#6fbf4a', INK, 1); line(c, [-8, -4, -8, -16], '#5a3420', 3); dot(c, -8, -20, 9, '#4a9a4a'); poly(c, [6, -4, 6, -14, 13, -20, 20, -14, 20, -4], '#ffe4c4', INK, 1); line(c, [30, 2, 30, 20], rgba('#bfe6ff', 0.9), 3); })); loop(t, hit ? 14 : 4, hit ? 5 : 14, (u, i, a, b) => { const x = a * W + Math.sin(t + i) * 6, y = H + 16 - u * (H + 34); ell(c, x, y, 7, 8, ['#ff5a4a', '#ffd84d', '#7affc0', '#c9a8ff'][i % 4], INK, 0.8); c.fillStyle = '#8a5a30'; c.fillRect(x - 3, y + 11, 6, 5); line(c, [x - 4, y + 7, x - 3, y + 11], INK, 0.6); line(c, [x + 4, y + 7, x + 3, y + 11], INK, 0.6); }); },
  wish(c, W, H, t, hit) { const h = new Date().getHours(), dark = h >= 18 || h < 6; sky(c, W, H * 0.62, ...(dark ? ['#070a2c', '#2a2a6a'] : ['#5a6ad8', '#ffb8a8'])); ell(c, W - 56, 24, 13, 13, dark ? '#fff6c8' : '#fff0a0', null); glow(c, W - 56, 24, 34, '#fff2b0', 0.6); for (let i = 0; i < 36; i++) spark(c, rnd(i) * W, rnd(i + 20) * H * 0.55, 1 + rnd(i + 5) * 2.5, '#fff', 0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i))); c.fillStyle = grad(c, 0, H * 0.62, 0, H, '#1a3a7a', '#06122e'); c.fillRect(0, H * 0.62, W, H * 0.38); for (let i = 0; i < 36; i++) { const x = (rnd(i + 70) * W + t * (6 + i % 4)) % W, y = H * 0.66 + rnd(i + 90) * H * 0.32; glow(c, x, y, 5 + Math.sin(t * 3 + i) * 2, '#5affe8', 0.75); dot(c, x, y, 1.1, '#eaffff'); } loop(t, hit ? 9 : 1, hit ? 1.3 : 4.5, (u, i, a) => { const x = a * W * 0.8 + u * 90, y = 2 + rnd(i + 2) * 20 + u * 45; line(c, [x, y, x - 30, y - 15], rgba('#fff2b0', fade(u)), 2); star5(c, x, y, 4, rgba('#fff2b0', fade(u))); }); },
  dock(c, W, H, t, hit) { sky(c, W, H, '#0a0624', '#4a2a6a', '#c86a5a'); night(c, W, H, t, 50); ell(c, 46, 26, 16, 16, '#ff9f6a', INK, 1); ell(c, 46, 26, 28, 6, null, '#ffd8a8', 2.4, -0.35); hill(c, W, H, H - 16, 5, '#7a3a4a', 2); for (const x of [W * 0.72, W * 0.86]) { line(c, [x, H - 12, x, H - 46], '#8a93a8', 4); dot(c, x, H - 48, 3, Math.sin(t * 5 + x) > 0 ? '#ff5a4a' : '#7affc0'); } const u = (t / (hit ? 4 : 11)) % 1, x = -40 + u * (W + 80), y = H * 0.42 + Math.sin(u * Math.PI) * -18; at(c, x, y, -0.08, () => { loop(t, 8, 0.6, (v) => dot(c, -22 - v * 26, 2, 5 * (1 - v), rgba('#8fd3ff', 1 - v))); sv(c, 'M-22 0Q-10 -13 14 -9Q28 -4 28 2Q14 10 -22 6Z', '#dfe6f8', INK, 1.4); sv(c, 'M-10 4L-18 16L2 7Z', '#ff5a4a', INK, 1); [-4, 6, 16].forEach(dx => dot(c, dx, -1, 3, '#57c8ff')); }); },
};
