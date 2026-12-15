// AQUA: bộ vẽ pixel dùng chung cho cá và trang trí. Vẽ theo “hình vị từ” (điểm có nằm trong hình không),
// rồi tự viền đậm và đổ khối sáng / tối theo đường chéo, giống nét đã duyệt ở aqua-mau/.
export const OUT = '#241f33';

export const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
export const poly = pts => (x, y) => {
  let in_ = false;
  for (let k = 0, j = pts.length - 1; k < pts.length; j = k++) {
    const [a, b] = pts[k], [c, d] = pts[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) in_ = !in_;
  }
  return in_;
};
export const rect = (x0, y0, w, h) => (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h;
export const and = (p, q) => (x, y) => p(x, y) && q(x, y);
export const not = (p, q) => (x, y) => p(x, y) && !q(x, y);
// chuỗi chấm tròn nhỏ dần: râu, xúc tu, đuôi dài
export const tube = (pts, r, taper = .6) => (x, y) => pts.some((p, i) => (x - p[0]) ** 2 + (y - p[1]) ** 2 < (r * (1 - i / pts.length * taper)) ** 2);
export const curve = (x, y, n, dx, dy, phase = 0, amp = 0) => Array.from({ length: n }, (_, i) => [x + i * dx + (amp && dx === 0 ? Math.sin(phase + i / 3) * amp * i / n : 0), y + i * dy + (dx !== 0 ? Math.sin(phase + i / 3) * amp * i / n : 0)]);
export const line = (x0, y0, x1, y1, r) => (x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return (x - x0 - dx * t) ** 2 + (y - y0 - dy * t) ** 2 <= r * r;
};

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// W×H là cỡ thiết kế, k là hệ số phóng (hạng cao hơn thì nhiều điểm ảnh hơn, nét mịn hơn)
// fit < 1: thu hình vào giữa khung (cho loài có vây, râu dài hơn khung)
export function painter(W, H, k = 1, fit = 1) {
  const w = Math.round(W * k), h = Math.round(H * k), g = new Array(w * h).fill(null);
  const F = (test, color) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = W / 2 + ((x + .5) / k - W / 2) / fit, py = H / 2 + ((y + .5) / k - H / 2) / fit;
      if (test(px, py)) g[y * w + x] = typeof color === 'function' ? color(px, py, g[y * w + x]) : color;
    }
  };
  // tia vây: các đường quạt từ một gốc
  const rays = (shape, ox, oy, color, n, far = 7) => F(and(shape, (x, y) => Math.abs(Math.sin(Math.atan2(y - oy, x - ox) * n)) < .22 && Math.hypot(x - ox, y - oy) > far), color);
  const canvas = ({ outline = true, shade = .24 } = {}) => {
    const out = g.slice();
    if (outline) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (g[i]) continue;
      if ((x > 0 && g[i - 1]) || (x < w - 1 && g[i + 1]) || (y > 0 && g[i - w]) || (y < h - 1 && g[i + w]) ||
        (x > 0 && y > 0 && g[i - w - 1]) || (x < w - 1 && y > 0 && g[i - w + 1]) || (x > 0 && y < h - 1 && g[i + w - 1]) || (x < w - 1 && y < h - 1 && g[i + w + 1])) out[i] = OUT;
    }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h), d = img.data, step = Math.max(2, Math.round(2.6 * k)), cache = new Map();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = out[y * w + x];
      if (!v) continue;
      let c = cache.get(v); if (!c) cache.set(v, c = hex(v));
      let r = c[0], gg = c[1], b = c[2];
      if (shade && v !== OUT && v !== '#ffffff') {
        const u = x >= step && y >= step && out[(y - step) * w + x - step] === v, dn = x + step < w && y + step < h && out[(y + step) * w + x + step] === v;
        if (u !== dn) { if (dn) { r += (255 - r) * shade; gg += (255 - gg) * shade; b += (255 - b) * shade; } else { r *= .8; gg *= .8; b *= .8; } }
      }
      const j = (y * w + x) * 4; d[j] = r; d[j + 1] = gg; d[j + 2] = b; d[j + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
  return { F, rays, canvas, w, h, grid: g };
}
