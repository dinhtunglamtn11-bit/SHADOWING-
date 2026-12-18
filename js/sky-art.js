// Hình pixel của “Vật thể lạ trên trời”: lưới 64×48, đổ khối ba sắc độ, viền tối, 8 khung cử động.
// Mọi món đều quay mặt sang phải (bay từ phải sang trái thì lật gương). Vẽ bằng phép tính trên lưới nên luôn sắc cạnh.
import { SEA, MYTH } from './sky-art1.js';
import { SPACE, RIDE, STRAY } from './sky-art2.js';
import { FOOD } from './sky-art3.js';
import { GARDEN } from './sky-art4.js';
import { TOY } from './sky-art5.js';
import { WEATHER } from './sky-art6.js';
import { CRITTER } from './sky-art7.js';
import { SPORT, MUSIC, GEM, GADGET } from './sky-art8.js';

export const W = 64, H = 48, FRAMES = 8;
export const INK = '#2b1d3a';
const TAU = Math.PI * 2;
const mixCache = new Map();
export function mix(a, b, t) {
  const k = a + b + t;
  let v = mixCache.get(k);
  if (!v) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    v = '#' + [16, 8, 0].map(s => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t).toString(16).padStart(2, '0')).join('');
    mixCache.set(k, v);
  }
  return v;
}
export const light = c => mix(c, '#ffffff', 0.38);
export const dark = c => mix(c, '#3a1f6a', 0.34); // bóng ngả tím cho đỡ xỉn

export class Pix {
  constructor(f = 0) {
    this.f = f; this.g = new Array(W * H).fill(null); this.over = [];
    this.s = Math.sin(f * TAU); this.c = Math.cos(f * TAU); // nhịp cử động chung
  }
  set(x, y, col) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) this.g[y * W + x] = col; return this; }
  get(x, y) { return x >= 0 && x < W && y >= 0 && y < H ? this.g[y * W + x] : null; }
  // tô một hình cho bởi hàm in(x, y); box = [x0, y0, x1, y1]; sh: đổ khối; rim: viền mảnh tách khỏi hình nằm dưới
  fill(inside, box, col, { sh = true, rim = true } = {}) {
    const x0 = Math.max(0, Math.floor(box[0])), y0 = Math.max(0, Math.floor(box[1])), x1 = Math.min(W - 1, Math.ceil(box[2])), y1 = Math.min(H - 1, Math.ceil(box[3]));
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, rx = Math.max(1, (box[2] - box[0]) / 2), ry = Math.max(1, (box[3] - box[1]) / 2);
    const lt = light(col), dk = dark(col), mine = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x + 0.0, y + 0.0)) mine.push([x, y]);
    const own = new Set(mine.map(([x, y]) => y * W + x)), edge = [];
    if (rim) for (const [x, y] of mine) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy;
      if (!own.has(Y * W + X) && this.get(X, Y)) { edge.push([x, y]); break; }
    }
    for (const [x, y] of mine) {
      let c = col;
      if (sh) { const d = (x - cx) / rx * 0.45 + (y - cy) / ry * 0.9; if (d < -0.52) c = lt; else if (d > 0.42) c = dk; }
      this.set(x, y, c);
    }
    for (const [x, y] of edge) this.set(x, y, mix(col, INK, 0.55));
    return this;
  }
  el(cx, cy, rx, ry, col, o = {}) {
    const r = o.rot || 0, cs = Math.cos(r), sn = Math.sin(r), m = Math.max(rx, ry);
    const inside = (x, y) => { const dx = x - cx, dy = y - cy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs; return (u / (rx + 0.25)) ** 2 + (v / (ry + 0.25)) ** 2 <= 1; };
    return this.fill(inside, r ? [cx - m, cy - m, cx + m, cy + m] : [cx - rx, cy - ry, cx + rx, cy + ry], col, o);
  }
  po(pts, col, o = {}) {
    const xs = pts.filter((_, i) => !(i % 2)), ys = pts.filter((_, i) => i % 2), n = xs.length;
    const inside = (x, y) => {
      let c = false;
      for (let i = 0, j = n - 1; i < n; j = i++) if ((ys[i] > y) !== (ys[j] > y) && x < (xs[j] - xs[i]) * (y - ys[i]) / (ys[j] - ys[i]) + xs[i]) c = !c;
      return c;
    };
    return this.fill(inside, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], col, o);
  }
  rc(x, y, w, h, col, o = {}) { return this.fill((a, b) => a >= x && a <= x + w - 1 && b >= y && b <= y + h - 1, [x, y, x + w - 1, y + h - 1], col, o); }
  // nét thuôn dọc đường cong bậc ba, dày từ w0 đến w1
  bz(p, col, w0, w1 = w0, o = {}) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = p, pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
      pts.push([a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3, (w0 + (w1 - w0) * u) / 2]);
    }
    const inside = (x, y) => pts.some(([px, py, r]) => (x - px) ** 2 + (y - py) ** 2 <= (r + 0.15) ** 2);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), m = Math.max(w0, w1) / 2;
    return this.fill(inside, [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], col, o);
  }
  ln(x0, y0, x1, y1, col, w = 1) {
    if (w <= 1.2) { // nét mảnh: Bresenham cho liền mạch
      let x = Math.round(x0), y = Math.round(y0); const X = Math.round(x1), Y = Math.round(y1);
      const dx = Math.abs(X - x), dy = -Math.abs(Y - y), sx = x < X ? 1 : -1, sy = y < Y ? 1 : -1; let e = dx + dy;
      for (;;) { this.set(x, y, col); if (x === X && y === Y) return this; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } }
    }
    return this.bz([x0, y0, x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3, x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3, x1, y1], col, w, w, { sh: false, rim: false });
  }
  dots(col, ...xy) { for (let i = 0; i < xy.length; i += 2) this.set(xy[i], xy[i + 1], col); return this; }
  eye(x, y, big = true) {
    if (this.f > 0.86) return this.ln(x - 1, y, x + 1, y, INK); // chớp mắt
    if (big) { this.rc(x - 1, y - 1, 3, 3, INK, { sh: false, rim: false }); this.set(x, y - 1, '#ffffff'); } else this.dots(INK, x, y, x, y - 1);
    return this;
  }
  blush(x, y) { return this.dots('#ff8fae', x, y, x + 1, y); }
  // cánh lông vũ: gốc (x, y), mở về sau lưng, a: -1 (hạ) … 1 (giơ cao)
  wing(x, y, a, col, len = 18) {
    const tipY = y - a * len * 0.72, tipX = x - len * 0.82;
    for (let i = 0; i < 4; i++) {
      const u = i / 3.4, ex = tipX + u * len * 0.55, ey = tipY + u * len * 0.34;
      this.bz([x, y, x - len * 0.25, y - a * len * 0.55 + u * 4, ex + 4, ey - 1, ex, ey], i % 2 ? col : light(col), 5.5 - u * 1.5, 1.6);
    }
    return this.el(x - 2, y - a * 1.5, 4, 3, col);
  }
  // cánh dơi / cánh rồng
  bat(x, y, a, col, len = 18) {
    const ty = y - a * len * 0.75;
    this.po([x, y, x - len * 0.45, ty - 3, x - len, ty, x - len * 0.72, ty + 5, x - len * 0.6, y + 1 - a * 3, x - len * 0.35, y - a * 2 + 2, x - 4, y + 3], col);
    this.ln(x, y, x - len * 0.45, ty - 2, dark(col)); this.ln(x - len * 0.45, ty - 2, x - len * 0.72, ty + 4, dark(col)); this.ln(x - len * 0.45, ty - 2, x - len * 0.55, y - a * 3, dark(col));
    return this;
  }
  cloud(x, y, r, col = '#f4f0ff') {
    for (const [dx, dy, k] of [[-r * 1.1, 0.5, 0.62], [-r * 0.35, -r * 0.3, 0.9], [r * 0.55, -r * 0.1, 0.75], [r * 1.2, 0.7, 0.5]]) this.el(x + dx, y + dy, r * k, r * k * 0.85, col, { rim: false });
    return this.el(x, y + r * 0.3, r * 1.6, r * 0.55, col, { rim: false });
  }
  flame(x, y, len, dir = -1) { // lửa phụt ngang (dir: hướng ngọn lửa)
    const l = len * (1 + 0.18 * Math.sin(this.f * TAU * 2));
    this.po([x, y - 3, x + dir * l, y + this.s, x, y + 3], '#ff7a3c', { sh: false, rim: false });
    this.po([x, y - 2, x + dir * l * 0.62, y, x, y + 2], '#ffd84d', { sh: false, rim: false });
    return this.po([x, y - 1, x + dir * l * 0.3, y, x, y + 1], '#fff7e0', { sh: false, rim: false });
  }
  balloon(x, y, r, col) { this.el(x, y, r, r * 1.15, col); this.dots('#ffffff', x - r * 0.4, y - r * 0.55, x - r * 0.4, y - r * 0.55 + 1); return this.dots(dark(col), x, y + r * 1.15 + 1, x, y + r * 1.15 + 2); }
  // lấp lánh: vẽ sau viền nên không bị viền tối bọc quanh
  spark(x, y, col = '#fff6c8', ph = 0) { this.over.push(() => { const u = (this.f + ph) % 1, r = u < 0.5 ? 2 : 1; if (u > 0.82) return; this.set(x, y, '#ffffff'); for (let i = 1; i <= r; i++) this.dots(col, x + i, y, x - i, y, x, y + i, x, y - i); }); return this; }
  dust(x, y, col, ph = 0) { this.over.push(() => { if ((this.f + ph) % 1 < 0.7) this.set(x, y, col); }); return this; }
  bubble(x, y, r, ph = 0) { this.over.push(() => { const yy = y - ((this.f + ph) % 1) * 5; for (let a = 0; a < 12; a++) this.set(x + Math.cos(a / 12 * TAU) * r, yy + Math.sin(a / 12 * TAU) * r, '#bfe8ff'); this.set(x - 1, yy - 1, '#ffffff'); }); return this; }
  outline() {
    const o = this.g.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!this.g[y * W + x]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.get(x + dx, y + dy)) { o[y * W + x] = INK; break; }
    this.g = o; return this;
  }
}

export const ART = { ...SEA, ...MYTH, ...SPACE, ...RIDE, ...STRAY, ...FOOD, ...GARDEN, ...TOY, ...WEATHER, ...CRITTER, ...SPORT, ...MUSIC, ...GEM, ...GADGET };

const memo = new Map();
export function grid(k, frame = 0) {
  const key = k + ':' + frame;
  let g = memo.get(key);
  if (!g) {
    const p = new Pix(frame / FRAMES);
    ART[k](p); p.outline(); p.over.forEach(fn => fn());
    g = p.g; memo.set(key, g);
  }
  return g;
}
// vẽ vào canvas (đặt cỡ 64×48, phóng bằng CSS image-rendering: pixelated); shadow: chỉ bóng đen (món đã lỡ)
export function paint(cv, k, frame = 0, { shadow = false, flip = false } = {}) {
  if (cv.width !== W) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.clearRect(0, 0, W, H);
  const g = grid(k, frame);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const col = g[y * W + x]; if (!col) continue;
    c.fillStyle = shadow ? '#1a1130' : col; c.fillRect(flip ? W - 1 - x : x, y, 1, 1);
  }
  return cv;
}
