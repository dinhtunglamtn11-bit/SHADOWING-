// Nét gấp đôi: vẽ lại hình trên lưới mịn gấp 2 (đường cong mượt hơn), thêm khối sáng tối và khuôn mặt chi tiết.
// Chân dung 96×112, đồ vật xem to 64×64 (đồ họa 00-dung-chung.md mục 1).
import { OUT } from './art.js';

// bút nhận tọa độ cũ, vẽ lên lưới gấp đôi
export function fine(p) {
  const R = (x, y, w, h, col) => p.R(x * 2, y * 2, w * 2, h * 2, col);
  const P = (pts, col) => p.P(pts.map(([x, y]) => [x * 2, y * 2]), col);
  const E = (cx, cy, rx, ry, col) => {
    const X = cx * 2 + 1, Y = cy * 2 + 1, a = rx * 2 + 1, b = ry * 2 + 1;
    for (let j = -b; j < b; j++) {
      const h = Math.round(a * Math.sqrt(Math.max(0, 1 - ((j + .5) / (b + .3)) ** 2)));
      if (h) p.R(X - h, Y + j, h * 2, 1, col);
    }
  };
  const L = (x0, y0, x1, y1, col, t = 1) => p.L(x0 * 2, y0 * 2, x1 * 2, y1 * 2, col, t * 2);
  const D = (x, y, w, h, col) => p.D(x * 2, y * 2, w * 2, h * 2, col);
  return { R, P, E, L, D };
}

// khối sáng tối: mép trên trái của mỗi mảng màu sáng lên, mép dưới phải sẫm lại (chi tiết mảnh thì giữ nguyên)
export function relief(c) {
  const { width: w, height: h } = c.canvas, img = c.getImageData(0, 0, w, h), d = img.data, src = d.slice();
  const key = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return -1; const i = (y * w + x) * 4; return src[i + 3] < 200 ? -1 : src[i] * 65536 + src[i + 1] * 256 + src[i + 2]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = key(x, y); if (v < 0 || v === 0x241f33 || v === 0xffffff) continue;
    const up = key(x - 3, y - 3) === v, down = key(x + 3, y + 3) === v;
    if (up === down) continue;
    const i = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) d[i + k] = down ? src[i + k] + (255 - src[i + k]) * .2 : src[i + k] * .82;
  }
  c.putImageData(img, 0, 0);
}

// khuôn mặt vẽ thẳng trên lưới mịn; x, y là tọa độ cũ của khuôn mặt
export function faceFine(p, x, y, mood0, brow) {
  const X = x * 2, Y = y * 2, lip = '#8c4a3a', tear = '#8fd3ff';
  const mood = mood0 === 'cry' ? 'sad' : mood0 === 'panic' || mood0 === 'firm' ? 'normal' : mood0;
  [X - 14, X + 10].forEach((e, i) => {
    if (mood === 'happy') { p.R(e + 1, Y + 2, 4, 1, OUT); p.R(e, Y + 3, 2, 2, OUT); p.R(e + 4, Y + 3, 2, 2, OUT); }
    else {
      p.R(e + 1, Y, 4, 8, OUT); p.R(e, Y + 1, 6, 6, OUT);
      p.R(e + 1, Y + 5, 4, 2, '#6a4a62'); p.R(e + 1, Y + 1, 2, 3, '#fff'); p.R(e + 4, Y + 5, 1, 1, '#fff');
      p.L(e - 1, Y + 1, e, Y - 1, OUT);
    }
    const tilt = mood === 'sad' ? (i ? -3 : 3) : 0, by = Y - 5;
    p.L(e - 1, by + tilt / 2 + (tilt ? 0 : 1), e + 3, by - 1, brow, 2); p.L(e + 3, by - 1, e + 7, by - tilt / 2 + (tilt ? 0 : 1), brow, 2);
  });
  [[X - 20, Y + 11], [X + 13, Y + 11]].forEach(([a, b]) => { p.D(a, b, 8, 4, '#ee9c8c'); p.R(a + 2, b + 1, 4, 2, '#ee9c8c'); });
  p.R(X + 1, Y + 8, 2, 4, '#d99a7c'); p.R(X - 1, Y + 11, 4, 1, '#d99a7c'); // mũi
  if (mood0 === 'cry') [X - 11, X + 13].forEach(e => { p.R(e, Y + 9, 3, 13, tear); p.E(e + 1, Y + 24, 3, 3, tear); p.R(e, Y + 22, 1, 1, '#fff'); });
  if (mood0 === 'firm') { p.L(X - 16, Y - 10, X - 6, Y - 5, brow, 3); p.L(X + 18, Y - 10, X + 8, Y - 5, brow, 3); p.R(X - 6, Y + 18, 14, 3, lip); return; }
  if (mood0 === 'panic') { p.E(X + 1, Y + 20, 5, 7, lip); p.E(X + 1, Y + 23, 3, 2, '#d9707a'); [[22, -12], [-26, -4]].forEach(([a, b]) => { p.R(X + a, Y + b, 3, 8, tear); p.R(X + a - 1, Y + b + 5, 5, 4, tear); }); return; }
  if (mood === 'happy') { p.R(X - 6, Y + 16, 14, 3, lip); p.R(X - 4, Y + 19, 10, 3, lip); p.R(X - 5, Y + 16, 12, 2, '#fff'); p.R(X - 2, Y + 20, 6, 2, '#d9707a'); }
  else if (mood === 'sad') { p.R(X - 3, Y + 18, 8, 2, lip); p.R(X - 5, Y + 20, 2, 2, lip); p.R(X + 5, Y + 20, 2, 2, lip); }
  else { p.R(X - 4, Y + 18, 10, 2, lip); p.R(X - 5, Y + 17, 1, 1, lip); p.R(X + 6, Y + 17, 1, 1, lip); p.R(X - 2, Y + 20, 6, 1, '#d99a7c'); }
}
