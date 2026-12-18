// AQUA: hình vẽ 40 món trang trí đợt 2. Món nào có trong GRID2 vẽ trên khung 48×48, còn lại 32×32.
// Mỗi hàm (F, f): F(hình, màu) tô hình, f là số khung chuyển động 0..3. Đáy hình chạm đáy khung.
import { ell, poly, rect, and, not, line, tube, curve } from './paint.js';

const ST = '#8d95a8', ST2 = '#6a7286', ST3 = '#b6bed0', WD = '#9a6434', WD2 = '#6e431f', WD3 = '#c08a52';
const GD = '#ffc93c', GD2 = '#c9921c', GD3 = '#ffeb8a', GR = '#3fae5a', GR2 = '#2a7a40', GR3 = '#7ad870';
const RD = '#e0443a', RD2 = '#a82a2a', PK = '#ff86b0', PK2 = '#ffc0d8', VI = '#9a6ae8', CY = '#6fd8e8', CY2 = '#d8f8ff';
const WH = '#ffffff', CR = '#f4e8c8', CR2 = '#d4c094', BL = '#3a6ae0', BL2 = '#24408a', DK = '#20222e', SD = '#d8bc80';

const tri = (x1, y1, x2, y2, x3, y3) => poly([[x1, y1], [x2, y2], [x3, y3]]);
const ring = (cx, cy, rx, ry, t) => not(ell(cx, cy, rx, ry), ell(cx, cy, rx - t, ry - t));
const above = (shape, y0) => and(shape, (x, y) => y < y0);
const spark = (F, x, y, r, c = WH) => { F(rect(x - r, y - .5, r * 2, 1), c); F(rect(x - .5, y - r, 1, r * 2), c); };
const bubble = (F, x, y, r = 1.6) => F(ring(x, y, r, r, r * .55), CY2);
const weed = (F, x, y, n, f, c = GR) => F(tube(curve(x, y, n, 0, -1.3, f * 1.6, 2.4), 1.4, .5), c);
const sand = (F, W, rx) => F(ell(W / 2, W - .5, rx, W / 16), SD);

export const GRID2 = Object.fromEntries([
  'glowreef', 'crystalarch', 'octopusden', 'ferriswheel', 'stonehead', 'submarine', 'sunkballoon', 'locomotive', 'dinobones',
  'dragonpalace', 'lifecoral', 'oceanhourglass', 'godclam', 'oldlighthouse', 'whalebones',
].map(id => [id, 48]));

export const ART2 = {
  // ---------- thường ----------
  hermitshell: (F, f) => {
    F(tri(14, 27, 30, 30, 22, 14), '#e8a878');
    F(ell(14, 21, 11, 11), '#f0b888');
    F(ring(14, 21, 8, 8, 1.4), '#b86a48');
    F(ring(15, 22, 4, 4, 1.3), '#b86a48');
    F(line(22, 15, 29, 29, .7), '#b86a48');
    F(ell(21, 27, 5, 4), '#5a2a28');
    F(rect(3, 30, 27, 2), SD);
    F(ell(9, 16, 2, 1.5), CR);
    bubble(F, 24, 11 - f * 2.5);
  },
  oldcoin: (F, f) => {
    F(ell(16, 20, 12, 12), '#8a9a5a');
    F(ell(16, 20, 9.5, 9.5), '#b8a050');
    F(rect(12, 16, 8, 8), '#5a5028');
    F(rect(14, 18, 4, 4), null);
    [[15, 11], [15, 27], [7, 19], [23, 19]].forEach(([x, y]) => F(rect(x, y, 3, 2), '#6a5a28'));
    F(ell(16, 29, 15, 4), SD);
    F(ell(7, 29, 2, 1), CR2); F(ell(24, 30, 2, 1), CR2);
    spark(F, [9, 13, 21, 24][f], [15, 10, 11, 16][f], 2.5, GD3);
  },
  drystar: (F, f) => {
    const pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, t = -Math.PI / 2 + i * Math.PI / 5; pts.push([16 + Math.cos(t) * r * (i === 2 && f % 2 ? .9 : 1), 18 + Math.sin(t) * r]); }
    F(poly(pts), '#e8823a');
    F(rect(9, 29, 4, 3), '#c8682a'); F(rect(20, 29, 4, 3), '#c8682a');
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * Math.PI * 2 / 5; [4, 8].forEach(r => F(ell(16 + Math.cos(t) * r, 18 + Math.sin(t) * r, 1.1, 1.1), '#ffd090')); }
    F(ell(16, 18, 2, 2), '#a84a1a');
    bubble(F, 26, 12 - f * 2.5);
  },
  rustkey: (F, f) => {
    F(ring(9, 18, 8, 8, 3.5), '#a8642e');
    F(ell(9, 9.5, 2.5, 2.5), '#8a4a22');
    F(line(15, 21, 28, 27, 2), '#b8723a');
    F(line(23, 25, 21, 30, 1.5), '#a8642e');
    F(line(28, 27, 26, 31, 1.5), '#a8642e');
    F(ell(6, 15, 1.4, 1.4), '#5a9a7a'); F(ell(18, 22, 1.4, 1), '#5a9a7a'); F(ell(11, 24, 1.2, 1.2), '#e8a060');
    F(ell(12, 31, 10, 2), SD); F(ell(25, 31, 7, 1.5), SD);
    spark(F, 5 + f * 6, [13, 19, 22, 25][f], 2, GD3);
  },
  bottlemsg: (F, f) => {
    const s = f % 2;
    F(line(10, 24, 21, 15 - s, 7), '#9ae0d0');
    F(line(21, 15 - s, 26, 11 - s, 3), '#9ae0d0');
    F(line(26, 11 - s, 28, 9 - s, 2.6), WD);
    F(line(10, 23, 18, 17, 3.5), CR);
    F(line(12, 20, 16, 25, .9), RD);
    F(line(8, 21, 17, 13, .7), WH);
    F(ell(16, 30, 14, 2.5), SD);
    bubble(F, 8, 12 - f * 2.5);
  },
  redshroom: (F, f) => {
    F(poly([[12, 32], [13, 17], [19, 17], [20, 32]]), CR);
    F(ell(16, 30, 6, 2), CR2);
    F(above(ell(16, 18, 14, 13), 19), RD);
    F(rect(4, 17, 24, 2), RD2);
    [[9, 12, 2.4], [18, 8, 2.8], [24, 14, 2], [15, 15, 1.6]].forEach(([x, y, r]) => F(ell(x, y, r, r * .8), WH));
    F(poly([[23, 31], [24, 25], [26, 25], [27, 31]]), CR);
    F(above(ell(25, 26, 5, 4), 26), RD);
    weed(F, 6, 31, 7 + f % 2, f);
    F(ell([4, 28, 29, 5][f], [7, 5, 9, 4][f], 1, 1), GD3);
  },
  teapotsunk: (F, f) => {
    F(ring(6.5, 20, 6, 7, 2.2), '#3a7a9a');
    F(line(23, 23, 30, 13, 2), '#4a94b4');
    F(ell(16, 22, 11, 9), '#4a94b4');
    F(rect(10, 29, 12, 3), '#2a5a7a');
    F(ell(16, 14, 8, 2.5), '#8ac8e0');
    F(ell(16, 11, 2.5, 2.5), GD);
    F(rect(6, 21, 20, 2), CR);
    F(ell(16, 25.5, 2, 2), CR);
    bubble(F, 29 - f % 2 * 2, 10 - f * 2.5);
  },
  paperlantern: (F, f) => {
    const s = [0, 1, 0, -1][f];
    F(rect(12 + s, 3, 8, 4), DK);
    F(ell(16 + s / 2, 17, 12, 12), '#ff6a3a');
    F(ell(16 + s / 2, 17, 7, 12), '#ff8a44');
    F(ell(16 + s / 2, 17, 3, 8), f % 2 ? GD3 : GD);
    [10, 15, 20, 25].forEach(y => F(and(ell(16 + s / 2, 17, 12, 12), rect(0, y, 32, 1)), RD2));
    F(rect(11, 28, 10, 4), DK);
    F(line(16 + s, 3, 16 + s * 2, 0, .6), WD2);
  },
  oldboot: (F, f) => {
    F(poly([[7, 7], [18, 7], [18, 20], [28, 23], [29, 29], [6, 29]]), '#8a5a36');
    F(ell(25, 26, 5, 4), '#9a6a44');
    F(rect(5, 28, 25, 4), '#4a3020');
    F(ell(12.5, 7, 5.5, 2), '#3a2418');
    [13, 17, 21].forEach(y => F(line(13, y, 19, y + 2, .6), CR));
    F(line(8, 22, 12, 24, .7), '#5a3a22');
    weed(F, 11, 7, 6, f, GR);
    bubble(F, 24, 18 - f * 3.5);
  },
  rubberduck: (F, f) => {
    const b = f % 2;
    F(tri(3, 17 + b, 12, 20, 8, 26), '#ffd21f');
    F(ell(15, 25, 12, 7), '#ffd21f');
    F(ell(20, 13 + b, 8, 8), '#ffdc3a');
    F(poly([[26, 13 + b], [32, 15 + b], [30, 18 + b], [25, 18 + b]]), '#ff8a1a');
    F(ell(22, 11 + b, 1.6, f === 3 ? .7 : 1.8), DK);
    F(ell(13, 24, 6, 3.5), '#f0b010');
    F(ell(17, 9 + b, 2, 1.4), WH);
    F(rect(8, 30, 15, 2), '#f0b010');
  },
  watercactus: (F, f) => {
    const s = f % 2;
    F(line(16, 29, 16, 8, 4.5), GR);
    F(line(13, 22, 6, 22, 2.5), GR); F(line(6, 22, 6, 13 - s, 2.8), GR);
    F(line(19, 18, 26, 18, 2.5), GR); F(line(26, 18, 26, 10 + s, 2.8), GR);
    F(line(16, 27, 16, 7, .6), GR2); F(line(6, 20, 6, 13, .5), GR2); F(line(26, 16, 26, 11, .5), GR2);
    [[13, 11], [19, 14], [13, 17], [19, 24], [4, 16], [28, 14]].forEach(([x, y]) => F(rect(x, y, 1, 1), CR));
    F(ell(16, 4, 2.5 + s, 2.5), PK); F(ell(16, 4, 1, 1), GD);
    F(ell(16, 30, 11, 2.5), SD);
  },
  wooddrum: (F, f) => {
    const hit = f % 2;
    F(line(8, 22, 5, 31, 1.5), WD2); F(line(24, 22, 27, 31, 1.5), WD2); F(line(7, 28, 25, 28, .8), WD2);
    F(ell(16, 17, 13, 9), '#c0442a');
    F(rect(5, 9, 22, 2), WD2); F(rect(5, 23, 22, 2), WD2);
    F(ell(16, 17, 7.5, 7.5), CR);
    F(ring(16, 17, 7.5, 7.5, 1.2), WD);
    F(ell(16, 17, 2.5 + hit, 2.5 + hit), RD);
    [7, 11, 16, 21, 25].forEach(x => { F(ell(x, 10.5, .8, .8), GD); F(ell(x, 23.5, .8, .8), GD); });
    F(line(30, 4 + hit * 5, 24, 11 + hit * 3, .8), WD); F(ell(24, 11 + hit * 3, 1.8, 1.8), CR2);
  },
  stonexylo: (F, f) => {
    F(line(3, 9, 29, 13, 1.2), WD2);
    F(line(3, 9, 3, 31, 1.5), WD); F(line(29, 13, 29, 31, 1.5), WD);
    for (let i = 0; i < 5; i++) {
      const x = 6 + i * 4.5, on = i % 4 === f, h = 16 - i * 2;
      F(line(x + 1.5, 10 + i * .7, x + 1.5, 14 + i, .5), CR2);
      F(poly([[x, 14 + i], [x + 3.5, 14 + i], [x + 3.5, 13 + i + h], [x + 1.7, 15 + i + h], [x, 13 + i + h]]), on ? '#a8e8d8' : i % 2 ? ST : ST3);
    }
    F(ell(3, 31, 3, 1.5), ST2); F(ell(29, 31, 3, 1.5), ST2);
    spark(F, 7.5 + f * 4.5, 6, 2, GD3);
  },
  oldshield: (F, f) => {
    const out = poly([[4, 5], [16, 2], [28, 5], [26, 20], [16, 31], [6, 20]]);
    F(out, ST);
    F(poly([[7, 7], [16, 5], [25, 7], [23, 19], [16, 27], [9, 19]]), BL2);
    F(rect(14, 6, 4, 21), GD); F(rect(8, 12, 16, 4), GD);
    F(ell(16, 14, 3, 3), RD);
    [[6, 7], [26, 7], [8, 19], [24, 19]].forEach(([x, y]) => F(ell(x, y, 1, 1), CR));
    F(line(21, 18, 24, 22, .6), ST2);
    F(ell(16, 31, 9, 1.5), SD);
    F(and(out, line(f * 9 - 2, 2, f * 9 + 6, 26, .9)), CY2);
  },
  sunkglass: (F, f) => {
    F(rect(6, 2, 20, 4), WD); F(rect(6, 28, 20, 4), WD);
    F(rect(7, 6, 2, 22), WD2); F(rect(23, 6, 2, 22), WD2);
    F(poly([[10, 6], [22, 6], [17, 16], [17, 18], [22, 28], [10, 28], [15, 18], [15, 16]]), CY2);
    F(tri(11.5 + f * .7, 9 + f, 20.5 - f * .7, 9 + f, 16, 16), GD);
    F(tri(11, 28, 21, 28, 16, 23 - f), GD);
    F(rect(15.5, 16 + f % 2, 1, 9), GD2);
    F(ell(9, 29, 2.5, 1.4), GR); F(ell(24, 3, 2, 1.4), GR);
  },
  mossglobe: (F, f) => {
    F(rect(9, 29, 14, 3), WD); F(rect(14, 24, 4, 6), WD2);
    F(and(ring(16, 14, 14, 14, 1.8), (x, y) => x + y > 26), GD2);
    const g = ell(16, 14, 11, 11);
    F(g, '#4a94d8');
    const o = f * 5.5;
    [[0, 9, 5, 4], [8, 18, 4, 3], [14, 8, 3, 3]].forEach(([x, y, rx, ry]) => [-22, 0, 22].forEach(d => F(and(g, ell(x + o + d, y, rx, ry)), '#c8b060')));
    F(and(g, (x, y) => y < 8 + Math.sin(x * 1.3) * 2), GR);
    F(ell(8, 17, 2, 3), GR2); F(ell(22, 22, 3, 2), GR2);
    F(ell(11, 9, 1.5, 1.5), CY2);
  },
  minitorii: (F, f) => {
    F(rect(7, 11, 3.5, 19), RD); F(rect(21.5, 11, 3.5, 19), RD);
    F(poly([[1, 6], [8, 8], [24, 8], [31, 6], [29, 12], [3, 12]]), DK);
    F(rect(4, 10, 24, 3), RD); F(rect(5, 16, 22, 2.5), RD);
    F(rect(14, 12, 4, 4), GD);
    F(rect(5.5, 28, 6.5, 4), ST2); F(rect(20, 28, 6.5, 4), ST2);
    const s = [0, 1, 0, -1][f];
    F(line(16, 18, 16 + s, 21, .5), CR2); F(ell(16 + s, 23, 3, 3), f % 2 ? GD3 : '#ff9a3a');
  },
  watermill: (F, f) => {
    F(rect(16, 14, 14, 18), CR);
    F(tri(12, 15, 32, 15, 22, 3), '#b8603a');
    F(rect(22, 23, 5, 9), WD2); F(rect(21, 16, 4, 4), f % 2 ? GD3 : GD);
    const a = f * Math.PI / 16;
    for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4; F(line(10, 21, 10 + Math.cos(t) * 10, 21 + Math.sin(t) * 10, .8), WD2); F(ell(10 + Math.cos(t) * 9.5, 21 + Math.sin(t) * 9.5, 1.8, 1.8), WD3); }
    F(ring(10, 21, 8.5, 8.5, 1.5), WD);
    F(ell(10, 21, 2, 2), DK);
    F(rect(1, 30, 30, 2), '#4aa8d8');
    [3, 11, 19].forEach(x => F(rect(x + f * 1.5, 30, 3, 1), CY2));
  },
  fallenlog: (F, f) => {
    F(line(15, 13, 19, 7, 2), WD2);
    F(rect(7, 15, 22, 17), WD);
    F(ell(28, 23, 4, 8), WD);
    [18, 23, 28].forEach((y, i) => F(line(11 + i * 3, y, 24 + i, y, .6), WD2));
    F(ell(7, 23, 6, 8.5), WD3);
    F(ell(7, 23.5, 4, 6), '#3a2418');
    F(above(ell(21, 15, 7, 3), 17), GR); F(ell(27, 17, 3, 2), GR3);
    F(rect(23, 10, 2, 5), CR); F(above(ell(24, 11, 3.5, 3), 11.5), RD);
    F(ell(6 + (f % 2), 22, 1, f === 3 ? .5 : 1.1), GD3); F(ell(9 + (f % 2), 22, 1, f === 3 ? .5 : 1.1), GD3);
    bubble(F, 4, 12 - f * 2.5);
  },
  brokencolumn: (F, f) => {
    F(rect(5, 28, 20, 4), CR2); F(rect(7, 25, 16, 3), CR);
    F(poly([[9, 25], [9, 6], [12, 9], [14, 4], [18, 11], [21, 8], [21, 25]]), CR);
    [11.5, 15, 18.5].forEach(x => F(line(x, 12, x, 24, .7), CR2));
    F(ell(27, 28, 5, 4), CR); F(ell(27, 28, 2.5, 2), CR2);
    F(line(9, 22, 21, 14, .8), GR2);
    [[10, 21], [14, 18.5], [18, 16]].forEach(([x, y], i) => F(ell(x, y + ((f + i) % 2), 1.8, 1.4), GR));
    weed(F, 3, 31, 9, f);
  },
  sunkbike: (F, f) => {
    [7, 25].forEach(cx => {
      F(ring(cx, 24, 7.5, 7.5, 1.8), DK);
      for (let i = 0; i < 4; i++) { const t = f * Math.PI / 16 + i * Math.PI / 4; F(line(cx - Math.cos(t) * 6, 24 - Math.sin(t) * 6, cx + Math.cos(t) * 6, 24 + Math.sin(t) * 6, .35), ST); }
    });
    [[7, 24, 13, 15], [13, 15, 23, 15], [23, 15, 15, 24], [15, 24, 7, 24], [13, 15, 15, 24], [25, 24, 22, 10]].forEach(l => F(line(...l, 1.1), RD));
    F(rect(10, 12, 6, 2.5), WD2);
    F(line(22, 10, 27, 9, 1), DK);
    F(ell(15, 24, 2, 2), ST3);
    bubble(F, 18, 9 - f * 2);
    weed(F, 30, 31, 9, f);
  },
  phonebooth: (F, f) => {
    F(rect(8, 7, 16, 23), RD);
    F(above(ell(16, 8, 9, 6), 8), RD);
    F(rect(6, 29, 20, 3), RD2);
    F(rect(10, 8, 12, 3), CR); F(rect(12, 9, 8, 1), DK);
    F(rect(10, 13, 12, 14), f === 2 ? GD3 : '#8ad0e0');
    F(rect(15.5, 13, 1, 14), RD2); [17, 22].forEach(y => F(rect(10, y, 12, 1), RD2));
    F(rect(20, 19, 1.5, 4), GD);
    F(line(11, 15, 13, 13.5, .5), WH);
    weed(F, 4, 31, 10, f); weed(F, 28, 31, 7, f + 2);
    bubble(F, 27, 17 - f * 3.5);
  },

  // ---------- hiếm 32×32 ----------
  musicbox: (F, f) => {
    F(poly([[4, 20], [6, 6], [26, 6], [28, 20]]), '#8a3a5a');
    F(poly([[7, 18], [8, 9], [24, 9], [25, 18]]), PK2);
    F(rect(3, 21, 26, 11), WD); F(rect(3, 21, 26, 2), GD); F(rect(3, 30, 26, 2), GD2);
    F(ell(16, 26.5, 2.5, 2.5), GD);
    const w = [4.5, 2.5, 4.5, 2.5][f];
    F(tri(16 - w, 18, 16 + w, 18, 16, 11), WH);
    F(ell(16, 10, 2, 2), '#ffd5b5'); F(ell(16, 8.5, 2, 1.2), WD2);
    F(line(16, 12, 16 + (f < 2 ? 4 : -4), 9, .7), '#ffd5b5');
    F(rect(15.5, 18, 1, 3), PK);
    [[4, 7], [27, 4]].forEach(([x, y], i) => { const yy = y - ((f + i * 2) % 4); F(ell(x, yy + 3, 1.6, 1.2), VI); F(rect(x + .5, yy - 1, 1, 4), VI); F(rect(x + .5, yy - 1, 3, 1), VI); });
  },
  oldmirror: (F, f) => {
    F(rect(14.5, 25, 3, 4), GD2);
    F(poly([[7, 32], [10, 28], [22, 28], [25, 32]]), GD2);
    F(ell(16, 14.5, 11, 13), GD);
    const glass = ell(16, 14.5, 8, 10);
    F(glass, '#9ad8f0');
    F(and(glass, line(f * 6 - 2, 26, f * 6 + 12, 4, 1.3)), WH);
    F(and(glass, line(f * 6 + 3, 26, f * 6 + 17, 4, .5)), CY2);
    F(ell(16, 2, 2.5, 2), RD);
    [[5, 14], [27, 14], [8, 5], [24, 5], [8, 24], [24, 24]].forEach(([x, y]) => F(ell(x, y, 1.6, 1.6), GD2));
  },
  buddha: (F, f) => {
    F(ring(16, 9, 8.5 + (f % 2), 8.5 + (f % 2), 1.3), f % 2 ? GD3 : GD);
    F(ell(16, 19, 6.5, 6), ST);
    F(ell(16, 23, 11, 3.5), ST);
    F(ell(16, 10, 5, 5.5), ST3);
    F(ell(16, 4.5, 2.5, 2), ST2);
    F(ell(10.8, 11, 1, 2.5), ST3); F(ell(21.2, 11, 1, 2.5), ST3);
    F(rect(13, 10, 2, .8), DK); F(rect(17, 10, 2, .8), DK); F(rect(15, 13, 2, .8), ST2);
    F(line(12, 17, 19, 22, .6), ST2); F(ell(16, 22.5, 2.5, 1.5), ST3);
    [[5, 25], [27, 25]].forEach(([x, y]) => F(tri(x - 4, y, x + 4, y + 3, x + (x < 16 ? 2 : -2), y + 6), '#e85a8a'));
    [8, 12, 16, 20, 24].forEach(x => F(tri(x - 3.5, 26, x + 3.5, 26, x, 32), PK));
    [10, 16, 22].forEach(x => F(tri(x - 3, 30, x + 3, 30, x, 24.5), PK2));
    F(rect(6, 30, 20, 2), '#e85a8a');
  },

  // ---------- hiếm 48×48 ----------
  glowreef: (F, f) => {
    F(ell(24, 46, 22, 6), ST2); F(ell(12, 43, 9, 6), ST); F(ell(35, 44, 11, 6), ST);
    const s = Math.sin(f * Math.PI / 2);
    const br = (x0, y0, x1, y1, r, c) => F(line(x0, y0, x1, y1, r), c);
    br(24, 42, 24 + s, 12, 2.6, '#ff5ac8'); br(24, 30, 15 + s, 17, 1.8, '#ff5ac8'); br(24, 27, 34 + s, 14, 1.8, '#ff5ac8'); br(15 + s, 17, 14 + s, 9, 1.4, '#ff8ad8'); br(34 + s, 14, 38 + s, 7, 1.4, '#ff8ad8');
    const fan = and(ell(10 + s, 31, 9, 11), (x, y) => y < 41);
    F(fan, '#8a5aff'); F(and(fan, (x, y) => Math.abs(Math.sin(Math.atan2(y - 44, x - 10) * 12)) < .25), '#c8a8ff');
    const brain = above(ell(36, 42, 10, 10), 46);
    F(brain, '#ffa02e'); F(and(brain, (x, y) => Math.abs(Math.sin(x / 2 + Math.sin(y / 2) * 2)) < .3), '#c8601a');
    for (let i = 0; i < 7; i++) F(tube(curve(17 + i * 2.3, 43, 9, (i - 3) * .35, -1.1, f * 1.6 + i, 1.8), 1.4, .3), i % 2 ? '#3affd0' : '#2ac8b0');
    F(ell(24, 44, 9, 3), '#1a7a80');
    [[24 + s, 11], [14 + s, 8], [38 + s, 6], [6 + s, 24], [30, 22], [41, 34]].forEach(([x, y], i) => { const on = (i + f) % 3 === 0; F(ell(x, y, on ? 2.2 : 1.3, on ? 2.2 : 1.3), on ? WH : '#aaffee'); });
    spark(F, [8, 42, 29, 19][f], [13, 20, 5, 4][f], 2.5, GD3);
  },
  crystalarch: (F, f) => {
    F(ell(24, 46, 22, 3), ST2);
    const shard = (x, y, tx, ty, w, c, c2) => { const a = Math.atan2(ty - y, tx - x) + Math.PI / 2, dx = Math.cos(a) * w, dy = Math.sin(a) * w, mx = x + (tx - x) * .75, my = y + (ty - y) * .75; F(poly([[x - dx, y - dy], [mx - dx, my - dy], [tx, ty], [mx + dx, my + dy], [x + dx, y + dy]]), c); F(line(x, y, mx, my, .7), c2); };
    shard(9, 46, 6, 20, 5, '#7ac8ff', CY2); shard(39, 46, 42, 20, 5, '#b890ff', '#e8d8ff');
    shard(8, 27, 15, 7, 4.5, '#8ae0f0', WH); shard(40, 27, 33, 7, 4.5, '#d0a0ff', WH);
    shard(13, 13, 27, 4, 4, '#a8f0e8', WH); shard(35, 13, 22, 4, 4, '#e8b8ff', WH);
    shard(24, 9, 24, 1, 3.5, PK2, WH);
    shard(10, 46, 17, 33, 3, '#5aa0f0', CY2); shard(38, 46, 31, 34, 3, VI, '#e8d8ff');
    shard(5, 46, 1, 36, 2.5, '#a8f0e8', WH); shard(43, 46, 47, 37, 2.5, PK, PK2);
    [[6, 30], [24, 5], [42, 30], [14, 10], [34, 10]].forEach(([x, y], i) => (i + f) % 4 < 2 && spark(F, x, y, (i + f) % 4 ? 2 : 3.5));
    F(ell(24, 18 + [0, 1, 2, 1][f], 2.5, 3.5), f % 2 ? GD3 : WH);
  },
  octopusden: (F, f) => {
    F(above(ell(24, 46, 23, 34), 48), '#6a5a70');
    F(ell(10, 24, 8, 8), '#7a6a80'); F(ell(36, 21, 9, 8), '#7a6a80'); F(ell(23, 15, 9, 6), '#8a7a90');
    F(ell(8, 40, 5, 4), '#5a4a60'); F(ell(41, 38, 4, 5), '#5a4a60');
    F(above(ell(24, 46, 14, 21), 48), '#1c1428');
    const s = f % 2;
    F(ell(24, 33 - s, 9, 8), '#e8603a');
    F(ell(21, 28 - s, 2.5, 1.8), '#ffa078');
    [20, 28].forEach(x => { F(ell(x, 34 - s, 2.6, f === 3 ? .8 : 2.8), WH); F(ell(x + (f === 1 ? .8 : 0), 34.5 - s, 1.3, f === 3 ? .6 : 1.6), DK); });
    F(ell(24, 38 - s, 1.8, 1.2), '#8a2a1a');
    const w = Math.sin(f * Math.PI / 2) * 2;
    [[[18, 39], [13, 45], [7, 45], [4, 39 + w]], [[30, 39], [35, 45], [41, 45], [44, 38 - w]], [[21, 40], [19, 46], [13, 47]], [[27, 40], [29, 46], [35, 47]]].forEach(p => {
      for (let i = 1; i < p.length; i++) { F(line(...p[i - 1], ...p[i], 3 - i * .6), '#e8603a'); F(ell(p[i][0], p[i][1], .8, .8), '#ffc0a0'); }
    });
    weed(F, 6, 24, 11, f); weed(F, 40, 17, 9, f + 2, GR3);
    bubble(F, 33, 14 - f * 3, 2.2);
  },
  ferriswheel: (F, f) => {
    const a = f * Math.PI / 16;
    F(line(24, 22, 12, 45, 1.8), ST2); F(line(24, 22, 36, 45, 1.8), ST2);
    F(ring(24, 22, 18, 18, 1.6), ST3); F(ring(24, 22, 11, 11, 1), ST);
    for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4; F(line(24, 22, 24 + Math.cos(t) * 18, 22 + Math.sin(t) * 18, .6), ST); }
    [RD, GD, GR, CY, PK, VI, BL, '#ff9a2a'].forEach((c, i) => {
      const t = a + i * Math.PI / 4, x = 24 + Math.cos(t) * 18, y = 22 + Math.sin(t) * 18;
      F(rect(x - 3, y, 6, 5), c); F(above(ell(x, y + .5, 3.5, 2.5), y + .5), c); F(rect(x - 1.5, y + 1, 3, 2), CY2);
    });
    for (let i = 0; i < 16; i++) { const t = a + (i + .5) * Math.PI / 8; F(ell(24 + Math.cos(t) * 17.2, 22 + Math.sin(t) * 17.2, .9, .9), (i + f) % 2 ? GD3 : RD); }
    F(ell(24, 22, 3.5, 3.5), GD); F(ell(24, 22, 1.5, 1.5), RD);
    F(rect(6, 45, 36, 3), RD2); [9, 17, 25, 33].forEach((x, i) => F(rect(x, 46, 4, 1), (i + f) % 2 ? GD3 : WH));
  },
  stonehead: (F, f) => {
    F(poly([[10, 46], [9, 14], [13, 4], [24, 1], [35, 4], [39, 14], [38, 46]]), ST);
    F(rect(6, 19, 4, 13), ST); F(rect(38, 19, 4, 13), ST); F(rect(7, 22, 2, 7), ST2); F(rect(39, 22, 2, 7), ST2);
    F(rect(11, 14, 26, 4), ST3);
    F(rect(13, 18, 9, 5), ST2); F(rect(26, 18, 9, 5), ST2);
    const eye = [ '#3a4050', '#3a8a90', '#8affe8', '#3a8a90'][f];
    F(ell(17.5, 21, 3, 1.6), eye); F(ell(30.5, 21, 3, 1.6), eye);
    F(poly([[22, 17], [26, 17], [29, 32], [19, 32]]), ST3);
    F(ell(21, 31, 1.2, .8), ST2); F(ell(27, 31, 1.2, .8), ST2);
    F(rect(16, 35, 16, 2.5), ST2); F(rect(17, 38, 14, 2), ST3);
    F(line(29, 3, 26, 9, .6), ST2); F(line(26, 9, 29, 13, .6), ST2); F(line(13, 34, 11, 41, .6), ST2);
    F(ell(15, 6, 5, 3), GR); F(ell(12, 10, 3, 3), GR2); F(ell(35, 40, 4, 3), GR2);
    F(ell(10, 45, 9, 4), ST2); F(ell(38, 45, 8, 4), ST2); F(rect(10, 44, 28, 4), ST2);
    weed(F, 4, 45, 14, f); weed(F, 43, 46, 18, f + 2); weed(F, 39, 46, 10, f + 1, GR3);
    bubble(F, 41, 16 - f * 3, 2);
  },
  submarine: (F, f) => {
    F(ell(24, 46, 22, 3), SD);
    F(rect(12, 39, 3, 8), ST2); F(rect(32, 39, 3, 8), ST2);
    F(rect(20, 15, 12, 12), '#f0b020'); F(ell(26, 15, 6, 2.5), '#ffc93c');
    F(rect(24, 6, 2.5, 10), ST); F(rect(24, 5, 7, 3), ST); F(ell(31, 6.5, 1.2, 1.8), f % 2 ? CY2 : CY);
    F(tri(2, 22, 11, 31, 3, 40), '#e8862a');
    F(ell(26, 32, 20, 11), '#ffc93c');
    F(and(ell(26, 32, 20, 11), rect(0, 37, 48, 3)), '#e8862a');
    [17, 27, 37].forEach((x, i) => { F(ell(x, 30, 4.2, 4.2), ST2); F(ell(x, 30, 2.8, 2.8), (i + f) % 4 === 0 ? GD3 : '#6ac8f0'); F(ell(x - 1, 29, .9, .9), WH); });
    F(ell(45, 32, 2, 3), f % 2 ? WH : GD3);
    const h = [6, 3.5, 1.2, 3.5][f];
    F(ell(3.5, 31 - h / 2, 1.6, h / 2 + .8), ST3); F(ell(3.5, 31 + h / 2, 1.6, h / 2 + .8), ST3); F(ell(4.5, 31, 1.5, 1.5), ST2);
    bubble(F, 5, 17 - f * 3.5, 2.2); bubble(F, 10, 12 - f * 2, 1.5);
  },
  sunkballoon: (F, f) => {
    const s = [0, 1, 0, -1][f];
    const env = ell(24 + s, 17, 18, 16);
    F(tri(10 + s, 24, 38 + s, 24, 24 + s, 37), RD);
    F(env, RD);
    F(and(env, ell(24 + s, 17, 12, 17)), CR);
    F(and(env, ell(24 + s, 17, 5, 17)), BL);
    F(and(env, rect(0, 16, 48, 3)), GD);
    F(rect(18 + s, 33, 12, 2), WD2);
    F(line(19 + s, 34, 18, 40, .6), WD2); F(line(29 + s, 34, 30, 40, .6), WD2); F(line(24 + s, 34, 24, 39, .5), WD2);
    F(rect(17, 39, 14, 8), WD3); F(rect(16, 38, 16, 2), WD);
    [20, 24, 28].forEach(x => F(rect(x, 40, 1, 7), WD)); F(rect(17, 43, 14, 1), WD);
    F(ell(14, 43, 2.2, 3), CR2); F(ell(34, 43, 2.2, 3), CR2); F(line(17, 40, 14, 41, .5), WD2); F(line(31, 40, 34, 41, .5), WD2);
    F(ell(24, 47, 17, 2), SD);
    weed(F, 6, 46, 14, f); weed(F, 42, 46, 11, f + 2);
    bubble(F, 43, 27 - f * 4, 2);
  },
  locomotive: (F, f) => {
    F(rect(1, 45, 46, 1.5), ST); [3, 11, 19, 27, 35, 43].forEach(x => F(rect(x, 46, 3, 2), WD2));
    F(rect(3, 14, 15, 24), '#3a6a5a'); F(rect(1, 11, 19, 4), RD2);
    F(rect(6, 18, 9, 9), f % 2 ? GD3 : GD); F(rect(10, 18, 1, 9), '#3a6a5a');
    F(rect(16, 21, 24, 15), '#3a3e52'); F(ell(39, 28.5, 4, 7.5), '#4a5068'); F(ell(40, 28.5, 2, 4), ST2);
    [22, 29, 35].forEach(x => F(rect(x, 21, 1.5, 15), GD2));
    F(poly([[32, 21], [31, 12], [29, 9], [39, 9], [37, 12], [36, 21]]), DK); F(rect(29, 9, 10, 2), RD);
    F(above(ell(24, 21, 4, 5), 21), GD);
    F(ell(43, 25, 2.2, 2.2), f % 2 ? WH : GD3);
    F(rect(3, 35, 40, 4), RD);
    F(tri(39, 36, 47, 45, 37, 45), ST);
    const wheel = (x, y, r) => { F(ell(x, y, r, r), DK); F(ring(x, y, r - 1, r - 1, 1.2), RD); for (let i = 0; i < 3; i++) { const t = f * Math.PI / 12 + i * Math.PI / 3; F(line(x - Math.cos(t) * (r - 1.5), y - Math.sin(t) * (r - 1.5), x + Math.cos(t) * (r - 1.5), y + Math.sin(t) * (r - 1.5), .5), ST3); } F(ell(x, y, 1.3, 1.3), GD); };
    wheel(10, 39, 6.5); wheel(23, 39, 6.5); wheel(35, 41, 4.5);
    const c = Math.cos(f * Math.PI / 2) * 2.5, d = Math.sin(f * Math.PI / 2) * 2.5;
    F(line(10 + c, 39 + d, 23 + c, 39 + d, 1), ST3);
    [[35, 6, 2.6], [31, 4, 3], [25, 3.5, 3.5]].forEach(([x, y, r], i) => { const k = (f + i) % 4; F(ell(x - k * 1.5, y - k * .4 + 1, r - k * .3, r - k * .3), i % 2 ? '#dfe4f0' : WH); });
  },
  dinobones: (F, f) => {
    const bn = '#f0e4c0', bn2 = '#c8b890';
    F(ell(24, 47, 23, 3), SD);
    F(tube(curve(19, 27, 16, -1.15, .95), 2.4, .65), bn);
    F(line(18, 26, 31, 23, 2.2), bn); F(line(31, 23, 35, 13, 2), bn);
    [20, 23, 26, 29].forEach((x, i) => { F(and(ring(x - 2, 30 - i * .5, 5, 8, 1.6), (px, py) => px > x - 2 && py > 26 - i), i % 2 ? bn2 : bn); F(tri(x - 1, 24 - i * .5, x + 1.5, 23 - i * .7, x - .5, 19 - i * .5), bn2); });
    F(ell(19, 29, 4, 3.5), bn2);
    F(line(19, 30, 15, 38, 2), bn); F(line(15, 38, 19, 45, 1.6), bn); F(line(19, 45.5, 23, 45.5, 1.4), bn);
    F(line(21, 31, 24, 39, 1.8), bn2); F(line(24, 39, 27, 45, 1.5), bn2); F(line(27, 45.5, 31, 45.5, 1.3), bn2);
    F(line(30, 27, 34, 31, 1.2), bn); F(line(34, 31, 38, 29 + f % 2, 1), bn);
    F(ell(36, 10, 6, 5.5), bn); F(rect(36, 6, 10, 7), bn); F(ell(45, 9.5, 2.5, 3.5), bn);
    const j = [0, 1.5, 3, 1.5][f];
    F(poly([[34, 14], [45, 14 + j], [44, 17 + j], [36, 18]]), bn2);
    [38, 40, 42, 44].forEach(x => F(tri(x - 1, 13, x + 1, 13, x, 15.5), WH));
    F(ell(37, 9, 2.4, 2.4), DK); F(ell(37, 9, .9, .9), f % 2 ? '#8affd8' : DK); F(ell(44, 8, 1, 1), DK);
    weed(F, 5, 46, 10, f); weed(F, 43, 46, 15, f + 2);
  },

  // ---------- huyền thoại 48×48 ----------
  dragonpalace: (F, f) => {
    F(ell(24, 47, 23, 3), '#3a8ab8');
    F(rect(3, 43, 42, 4), ST3); F(rect(6, 40, 36, 3), CR);
    [7, 37].forEach(x => { F(rect(x - 3, 27, 10, 14), RD2); F(rect(x, 31, 4, 6), (f + x) % 2 ? GD3 : GD); F(poly([[x - 6, 29], [x - 1, 24], [x + 5, 24], [x + 10, 29], [x + 5, 27.5], [x - 1, 27.5]]), GD); F(ell(x + 2, 23, 1.8, 1.8), RD); });
    F(rect(11, 26, 26, 15), RD);
    [12, 16, 30, 34].forEach(x => F(rect(x, 26, 2, 14), GD2));
    F(rect(17, 29, 14, 11), '#4a1420');
    const o = [0, 0, 3.5, 6][f];
    if (o) { F(ell(24, 35, o + .5, 6), GD3); F(ell(24, 35, o * .5, 3), WH); }
    F(rect(17, 29, 7 - o, 11), '#c8302a'); F(rect(24 + o, 29, 7 - o, 11), '#c8302a');
    for (let y = 31; y < 39; y += 3) [18.5, 21, 26, 28.5].forEach(x => (x < 24 ? x < 23.5 - o : x > 24 + o) && F(ell(x, y, .8, .8), GD));
    const roof = (y, w, h) => { F(poly([[24 - w - 4, y - 3], [24 - w + 1, y], [24 + w - 1, y], [24 + w + 4, y - 3], [24 + w - 2, y + 2.5], [24 - w + 2, y + 2.5]]), GD2); F(poly([[24 - w + 1, y], [24 - w * .55, y - h], [24 + w * .55, y - h], [24 + w - 1, y]]), GD); for (let x = 24 - w * .5; x <= 24 + w * .5; x += 3) F(line(x, y - h + 1, x + (x - 24) * .3, y - .5, .5), GD2); F(rect(24 - w * .55, y - h - .5, w * 1.1, 1.5), GD3); };
    roof(24, 17, 6);
    F(rect(15, 14, 18, 5), RD); [18, 23, 28].forEach((x, i) => F(rect(x, 15, 2, 3), (i + f) % 2 ? GD3 : '#6ac8f0'));
    roof(13, 11, 6);
    F(rect(20, 19.5, 8, 4), BL2); F(rect(22, 21, 4, 1), GD3);
    F(ell(24, 5, 1.5, 2), GD2);
    F(ell(24, 3, 2.5 + (f % 2) * .6, 2.5 + (f % 2) * .6), f % 2 ? WH : CY);
    [[15, 8, -1], [33, 8, 1]].forEach(([x, y, d]) => { F(line(x, y, x + d * 3, y - 3, 1), GD3); F(line(x + d * 3, y - 3, x + d * (2 + f % 2), y - 6, .7), GD3); });
    [3, 45].forEach((x, i) => { const s = Math.sin(f * Math.PI / 2 + i * 2); F(line(x, 17, x + s, 20, .5), CR2); F(ell(x + s, 22, 2.6, 2.8), (f + i) % 2 ? '#ff7a3a' : RD); F(rect(x + s - 1.5, 19, 3, 1), GD); });
    [[8, 10], [40, 5], [13, 2], [36, 16], [5, 34]].forEach(([x, y], i) => (i + f) % 3 === 0 && spark(F, x, y, 2.5, i % 2 ? GD3 : WH));
    bubble(F, 45, 39 - f * 2.5);
  },
  lifecoral: (F, f) => {
    F(ell(24, 46, 18, 4), ST2); F(ell(24, 43, 10, 4), ST);
    const s = [0, .8, 0, -.8][f];
    F(poly([[18, 45], [21, 34], [21 + s, 23], [27 + s, 23], [27, 34], [31, 45]]), '#c8486a');
    F(line(22, 43, 24 + s, 24, .8), '#ff7a8a');
    const br = [[24, 30, 11, 22, 2.4], [24, 28, 38, 20, 2.4], [24, 25, 17, 11, 2], [24, 24, 32, 9, 2], [24, 24, 24, 6, 2], [11, 22, 5, 15, 1.5], [11, 22, 12, 13, 1.4], [38, 20, 43, 12, 1.5], [38, 20, 36, 12, 1.3]];
    br.forEach(([a, b, c, d, r]) => F(line(a + s * .5, b, c + s, d, r), '#e05a7a'));
    const tips = [[5, 14], [12, 11], [17, 9], [24, 5], [32, 7], [37, 10], [43, 11], [9, 22], [40, 21], [20, 17], [29, 16]];
    const cols = [PK, '#ffd23f', '#8affd8', '#c8a0ff', '#ff9a5a'];
    tips.forEach(([x, y], i) => {
      const open = [1, .75, .45, .75][(f + i) % 4], c = cols[i % 5], r = 1.4 + open * 2;
      for (let k = 0; k < 5; k++) { const t = k * Math.PI * 2 / 5 + i; F(ell(x + s + Math.cos(t) * r * .75, y + Math.sin(t) * r * .75, r * .55, r * .55), c); }
      F(ell(x + s, y, 1.1, 1.1), open === 1 ? WH : GD3);
    });
    for (let i = 0; i < 6; i++) { const x = [3, 45, 16, 34, 7, 41][i], k = (f + i) % 4; spark(F, x + (k % 2), 36 - k * 4 - i * 4 % 9, 1.5 + (k === 1 ? 1 : 0), i % 2 ? GD3 : CY2); }
    weed(F, 10, 45, 10, f, '#3affd0'); weed(F, 38, 45, 12, f + 2, '#3affd0');
    F(ell(14, 45, 4, 3), '#ff9a5a'); F(ell(35, 45, 4, 3), VI);
  },
  oceanhourglass: (F, f) => {
    const s = [0, 1, 0, -1][f];
    F(rect(6, 43, 36, 4), GD2); F(rect(9, 40, 30, 3), GD); F(rect(9, 4, 30, 3), GD); F(rect(6, 1, 36, 3), GD2);
    [8, 37].forEach(x => { F(rect(x, 6, 3, 35), GD); [10, 23, 36].forEach(y => F(ell(x + 1.5, y, 2.5, 2.5), GD2)); });
    const glass = poly([[13, 7], [35, 7], [34, 15], [26, 22], [26, 25], [34, 32], [35, 40], [13, 40], [14, 32], [22, 25], [22, 22], [14, 15]]);
    F(glass, '#bfeaff');
    F(and(glass, (x, y) => y > 10 + f * 1.8 + Math.sin(x / 3 + f * 1.6) && y < 23), '#3ad8e8');
    F(and(glass, (x, y) => y > 12 + f * 1.8 + Math.sin(x / 3 + f * 1.6) && y < 23), '#22a8d8');
    F(rect(23, 22, 2, 14), '#8affee');
    [0, 1, 2].forEach(i => F(ell(24 + (i % 2 ? 1 : -1), 25 + ((f * 3 + i * 4) % 12), 1, 1), WH));
    F(and(glass, tri(10, 41, 38, 41, 24, 34 - f * 1.5)), '#3ad8e8');
    F(and(glass, tri(16, 41, 32, 41, 24, 37 - f)), '#8affee');
    F(line(16, 10, 17, 14, .8), WH); F(line(16, 37, 17, 33, .8), WH);
    F(ell(24, 3, 4, 3), BL); F(ell(23, 2, 1.2, 1), f % 2 ? WH : CY2);
    F(ell(24, 44, 3, 2.5), f % 2 ? CY2 : CY);
    [[3, 12], [45, 20], [4, 31], [44, 36], [31, 11], [17, 29]].forEach(([x, y], i) => (i + f) % 3 < 2 && spark(F, x, y + s, (i + f) % 3 ? 1.5 : 3, i % 2 ? GD3 : CY2));
    F(ell(8, 47, 6, 2), SD); F(ell(40, 47, 6, 2), SD);
  },
  godclam: (F, f) => {
    const o = [0, 5, 11, 5][f];
    const hy = 32 - o;
    const lid = and(ell(24, hy + 3, 21, 8 + o * 1.25), (x, y) => y < hy + 3);
    F(lid, '#c890e8');
    for (let i = -3; i <= 3; i++) F(and(lid, line(24, hy + 12, 24 + i * 9, hy - 24, 1)), '#9a5ac0');
    for (let i = -3; i <= 3; i++) F(ell(24 + i * 6, hy + 2.5, 3.2, 2), '#e8c0ff');
    if (o) {
      F(and(ell(24, 33, 21, 14), rect(0, hy + 3, 48, 33 - hy)), '#5a2a6a');
      F(ell(24, 34, 17, 5), '#ff9ac8');
      F(ell(24, 30, 7 + o * .3, 7 + o * .3), f === 2 ? GD3 : PK2);
      F(ell(24, 30, 6.5, 6.5), '#f4f0ff'); F(ell(22, 28, 2.2, 2.2), WH); F(ell(26, 33, 2, 1.2), '#d8c8ff');
    }
    const base = and(ell(24, 33, 22, 15), (x, y) => y >= 35);
    F(base, '#b070d8');
    for (let i = -3; i <= 3; i++) F(and(base, line(24, 52, 24 + i * 9, 32, 1)), '#8a4ab0');
    for (let i = -3; i <= 3; i++) F(ell(24 + i * 6, 35, 3.2, 2.2), '#e8c0ff');
    F(ell(24, 47, 14, 2.5), '#7a3aa0');
    if (!o) { F(rect(4, 34.2, 40, 1.5), f % 2 ? GD : GD3); F(ell(24, 35, 3, 1.5), WH); }
    if (f === 2) for (let i = 0; i < 7; i++) { const t = Math.PI + i * Math.PI / 6; F(line(24 + Math.cos(t) * 10, 29 + Math.sin(t) * 9, 24 + Math.cos(t) * 16, 29 + Math.sin(t) * 13, .6), GD3); }
    [[5, 10], [43, 14], [10, 3], [38, 4], [3, 41], [45, 40]].forEach(([x, y], i) => (i + f) % 3 === 0 && spark(F, x, y, 3, i % 2 ? GD3 : WH));
  },
  oldlighthouse: (F, f) => {
    const beam = [[[0, 3], [0, 14]], [[2, 0], [11, 0]], [[48, 3], [48, 14]], [[37, 0], [46, 0]]][f];
    F(tri(24, 11, ...beam[0], ...beam[1]), '#fff6b0');
    F(ell(24, 45, 22, 6), ST2); F(ell(10, 43, 8, 6), ST); F(ell(37, 44, 10, 5), ST); F(ell(25, 41, 12, 4), ST3);
    const body = poly([[16, 41], [19, 17], [29, 17], [32, 41]]);
    F(body, CR);
    [22, 32].forEach(y => F(and(body, rect(0, y, 48, 5)), '#b8503a'));
    for (let y = 20; y < 41; y += 4) F(and(body, rect(0, y, 48, .8)), CR2);
    F(and(body, (x, y) => x > 27 + (y - 17) * .09), CR2);
    F(and(body, and(rect(0, 22, 48, 5), (x) => x > 27)), '#8a3a2a'); F(and(body, and(rect(0, 32, 48, 5), (x) => x > 27)), '#8a3a2a');
    F(ell(24, 37, 2.5, 3), WD2); F(rect(21.5, 37, 5, 4), WD2); F(ell(24, 29, 1.6, 2), f % 2 ? GD3 : DK);
    F(rect(15, 15, 18, 2.5), ST2); [16, 20, 27, 31].forEach(x => F(rect(x, 12, 1, 3), DK));
    F(rect(19, 8, 10, 7), f % 2 ? GD3 : GD); F(ell(24, 11.5, 2.5 + (f % 2), 2.5 + (f % 2)), WH); F(rect(23.5, 8, 1, 7), ST2);
    F(tri(16, 9, 32, 9, 24, 1), '#3a7a6a'); F(ell(24, 1.5, 1.5, 1.5), GD);
    F(ell(8, 39, 4, 2), GR); F(ell(14, 45, 5, 2.5), GR2); F(ell(37, 40, 5, 2), GR); F(ell(29, 42, 3, 1.5), GR3); F(ell(18, 34, 2, 3), GR2); F(ell(29, 19, 2, 1.5), GR);
    weed(F, 4, 46, 12, f); weed(F, 43, 46, 10, f + 2);
    spark(F, [8, 14, 40, 34][f], [24, 6, 24, 30][f], 2, GD3);
  },
  whalebones: (F, f) => {
    const bn = '#eee8d0', bn2 = '#bfc4b4', glow = ['#2a8a98', '#3ab8c0', '#6ae8e0', '#3ab8c0'][f];
    F(ell(24, 47, 23, 3), SD);
    F(and(ring(23, 33, 21 + f % 2 * .6, 24 + f % 2 * .6, 1), (x, y) => y < 42 && (Math.floor(x / 3) + Math.floor(y / 3) + f) % 3 === 0), glow);
    const spine = [[5, 28], [13, 18], [23, 15], [33, 19], [42, 33], [45, 43]];
    [[11, 21, 15], [17, 17, 26], [23, 16, 29], [29, 18, 25], [35, 23, 18]].forEach(([x, y, h], i) => {
      F(and(ring(x + 5, y + h / 2 + 2, 8, h / 2 + 3, 2.2), (px, py) => px < x + 5 && py > y), i % 2 ? bn2 : bn);
    });
    for (let i = 1; i < spine.length; i++) F(line(...spine[i - 1], ...spine[i], 1.8), bn2);
    spine.forEach((p, i) => { if (!i) return; const q = spine[i - 1]; for (let k = 0; k < 3; k++) { const x = q[0] + (p[0] - q[0]) * k / 3, y = q[1] + (p[1] - q[1]) * k / 3; F(ell(x, y, 2.2, 2.2), bn); F(tri(x - 1, y - 1, x + 1.5, y - 1, x + .5, y - 5), bn); } });
    F(tri(45, 43, 47, 36, 41, 42), bn); F(tri(45, 43, 47, 47, 40, 46), bn2);
    F(poly([[1, 36], [3, 26], [10, 23], [15, 29], [14, 36], [8, 35]]), bn);
    F(poly([[1, 36], [8, 38], [17, 42], [16, 45], [7, 45], [2, 41]]), bn2);
    F(line(3, 35, 13, 36, .6), ST2);
    F(ell(10, 29, 2.8, 2.8), DK); F(ell(10, 29, 1 + f % 2 * .5, 1 + f % 2 * .5), glow);
    F(line(19, 36, 24, 43, 1.4), bn); F(line(24, 43, 29, 46, 1.1), bn); F(line(24, 43, 25, 47, .9), bn2);
    [[5, 14], [18, 7], [31, 8], [44, 20], [33, 39], [13, 40]].forEach(([x, y], i) => { const k = (f + i) % 4; F(ell(x + (k % 2), y - k * 1.5, k === 1 ? 1.6 : 1, k === 1 ? 1.6 : 1), k === 1 ? CY2 : '#6ae8e0'); });
    weed(F, 37, 46, 11, f); weed(F, 33, 46, 7, f + 2, GR3);
  },
};
