// Đồ nghề vẽ nét mượt cho vật phẩm Hiếm / Huyền thoại. Đơn vị là MỘT Ô lưới của Lame (16 × 26): canvas đã được phóng sẵn,
// nên đường cong vẽ ở đúng độ phân giải màn hình, không bị vỡ thành ô vuông.
// Mốc trên người Lame: đỉnh tóc y=4, đầu x 2…14, mắt (5.5 , 10.5) và (10.5 , 10.5), miệng (8 , 12.5), vai y=15, tay (3.5 , 18.5) và (12.5 , 18.5),
// eo y=19.5, bàn chân y 23…24 (trái x 3…7, phải x 9…13).
export const INK = '#2b1d3a';
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
export const back = t => (t = clamp(t), 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2); // nảy quá rồi về
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // ngẫu nhiên cố định theo số thứ tự
export const wave = (t, sp = 1, ph = 0) => Math.sin(t * sp + ph);

const P = new Map();
const path = d => { let p = P.get(d); if (!p) P.set(d, p = new Path2D(d)); return p; };
function paintPath(c, p, fill, line, lw) {
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
// đường cong theo cú pháp SVG (chuỗi cố định, được nhớ lại)
export function sv(c, d, fill, line = INK, lw = 0.35) { paintPath(c, path(d), fill, line, lw); }
// đường cong có tọa độ đổi liên tục (không nhớ)
export function dv(c, d, fill, line = INK, lw = 0.35) { paintPath(c, new Path2D(d), fill, line, lw); }
export function poly(c, pts, fill, line = INK, lw = 0.35) {
  c.beginPath(); for (let i = 0; i < pts.length; i += 2) c[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
export function line(c, pts, color, lw = 0.3, cap = 'round') {
  c.beginPath(); for (let i = 0; i < pts.length; i += 2) c[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]);
  c.strokeStyle = color; c.lineWidth = lw; c.lineCap = cap; c.lineJoin = 'round'; c.stroke();
}
export function ell(c, x, y, rx, ry, fill, stroke = INK, lw = 0.35, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
export const dot = (c, x, y, r, fill) => ell(c, x, y, r, r, fill, null);
export function grad(c, x0, y0, x1, y1, ...cols) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((col, i) => g.addColorStop(cols.length === 1 ? 0 : i / (cols.length - 1), col));
  return g;
}
export function rad(c, x, y, r, ...cols) {
  const g = c.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r));
  cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
  return g;
}
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${clamp(a)})`; };
// quầng sáng mềm
export function glow(c, x, y, r, hex, a = 0.7) { c.fillStyle = rad(c, x, y, r, rgba(hex, a), rgba(hex, a * 0.35), rgba(hex, 0)); c.beginPath(); c.arc(x, y, Math.max(0.01, r), 0, TAU); c.fill(); }
// tia lấp lánh bốn cánh (cạnh lõm)
export function spark(c, x, y, r, fill = '#fff', a = 1) {
  if (r <= 0.02 || a <= 0.02) return;
  c.globalAlpha *= clamp(a);
  c.beginPath(); c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = fill; c.fill(); c.globalAlpha /= clamp(a);
}
export function star5(c, x, y, r, fill, stroke = null, lw = 0.2, rot = 0) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  poly(c, pts, fill, stroke, lw);
}
export function at(c, x, y, rot, fn, sx = 1, sy = sx) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(); c.restore(); }
export function alpha(c, a, fn) { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); }
// n hạt chạy lặp: f(pha 0…1, số thứ tự, hai số ngẫu nhiên cố định)
export function loop(t, n, period, f) {
  for (let i = 0; i < n; i++) { const u = (t / period + i / n) % 1; f(u, i, rnd(i + 1), rnd(i + 41)); }
}
export const fade = u => Math.min(1, u * 5, (1 - u) * 2.2); // hiện nhanh, tắt dần
export function leaf(c, x, y, len, ang, fill, stroke = INK, lw = 0.22) {
  at(c, x, y, ang, () => {
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -len * 0.42, len, 0); c.quadraticCurveTo(len * 0.45, len * 0.42, 0, 0);
    c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); line(c, [len * 0.1, 0, len * 0.85, 0], stroke, lw * 0.6); }
  });
}
export function flower(c, x, y, r, petal, core = '#ffd84d', n = 5, rot = 0, stroke = null) {
  for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; ell(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.38, petal, stroke, 0.14, a); }
  dot(c, x, y, r * 0.32, core);
}
export function flame(c, x, y, h, w, t, cols = ['#2f6bff', '#62d0ff', '#e8fbff'], dir = -1) {
  const lick = i => Math.sin(t * 11 + i * 2.3) * w * 0.25;
  [[1, 1], [0.66, 0.7], [0.36, 0.4]].forEach(([kh, kw], i) => {
    const hh = h * kh * (1 + Math.sin(t * 9 + i) * 0.1), ww = w * kw;
    c.beginPath(); c.moveTo(x - ww / 2, y);
    c.bezierCurveTo(x - ww * 0.75, y + dir * hh * 0.45, x + lick(i) - ww * 0.1, y + dir * hh * 0.55, x + lick(i), y + dir * hh);
    c.bezierCurveTo(x + ww * 0.15 + lick(i), y + dir * hh * 0.55, x + ww * 0.75, y + dir * hh * 0.45, x + ww / 2, y);
    c.quadraticCurveTo(x, y - dir * ww * 0.35, x - ww / 2, y); c.fillStyle = cols[i]; c.fill();
  });
}
// đoạn thân thuôn dần dọc một đường cong (đuôi, rồng…): pts = hàm u(0…1) → [x, y]; wid = hàm u → bề rộng
export function ribbon(c, pts, wid, fill, stroke = INK, lw = 0.3, n = 22) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, [x, y] = pts(u), [ax, ay] = pts(Math.max(0, u - 0.02)), [bx, by] = pts(Math.min(1, u + 0.02));
    let dx = bx - ax, dy = by - ay; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = wid(u) / 2; L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i <= n; i++) c.lineTo(L[i][0], L[i][1]);
  for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
export const bez = (x0, y0, x1, y1, x2, y2, x3, y3) => u => {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
  return [a * x0 + b * x1 + d * x2 + e * x3, a * y0 + b * y1 + d * y2 + e * y3];
};
export function glyph(c, ch, x, y, size, fill, stroke = null, lw = 0.25) {
  c.font = `700 ${size}px "Noto Sans SC", "Noto Sans JP", "Malgun Gothic", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.strokeText(ch, x, y); }
  c.fillStyle = fill; c.fillText(ch, x, y);
}
