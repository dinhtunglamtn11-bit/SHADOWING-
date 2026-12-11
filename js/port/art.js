// Hình chương 1 của Cảng AVION, vẽ bằng mã (pixel chi tiết, nhìn thẳng, viền tối, ngày / đêm).
// Mỗi hình có căn cứ trong truyện: thiet-ke-game/doi-chieu-chuong-1.md. Thêm hình mới thì ghi vào đó trước.

export const W = 480, H = 220;
export const CURTAINS = [['#bd4a59', '#963648', '#d56c75'], ['#4a74bd', '#36568f', '#759bd5'], ['#4f8a5c', '#3b6b47', '#74ab7f']];
export const OUT = '#241f33';

export function pen(c) {
  const R = (x, y, w, h, col) => { const k = c.fine || 1, r = v => Math.round(v * k) / k; c.fillStyle = col; c.fillRect(r(x), r(y), r(w), r(h)); }; // c.fine = 2: vẽ ở khung gấp đôi, chuyển động bước nửa ô
  const P = (pts, col) => {
    const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y < y1; y++) {
      const m = y + .5, xs = [];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= m && b[1] > m) || (b[1] <= m && a[1] > m)) xs.push(a[0] + (m - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) R(xs[i], y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1, col);
    }
  };
  const E = (cx, cy, rx, ry, col) => { for (let dy = -ry; dy <= ry; dy++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((ry + .4) * (ry + .4))))); R(cx - h, cy + dy, h * 2 + 1, 1, col); } };
  const L = (x0, y0, x1, y1, col, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, col); };
  const D = (x, y, w, h, col) => { for (let j = y; j < y + h; j++) for (let i = x + ((x + j) & 1); i < x + w; i += 2) R(i, j, 1, 1, col); };
  return { R, P, E, L, D };
}
export function layer(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (fn) fn(c.getContext('2d', { willReadFrequently: true })); return c; }

// vẽ một vật rồi tự viền 1 ô quanh nó
export function sprite(ctx, x, y, w, h, draw, line = OUT) {
  const s = layer(w + 2, h + 2), c = s.getContext('2d', { willReadFrequently: true });
  c.translate(1, 1); draw(pen(c), c);
  if (line) {
    const W2 = w + 2, H2 = h + 2, d = c.getImageData(0, 0, W2, H2).data, mark = [];
    const solid = (i, j) => i >= 0 && j >= 0 && i < W2 && j < H2 && d[(j * W2 + i) * 4 + 3] > 200;
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) if (!solid(i, j) && (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1))) mark.push([i, j]);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = line; mark.forEach(p => c.fillRect(p[0], p[1], 1, 1));
  }
  ctx.drawImage(s, x - 1, y - 1);
}

const FONT = { A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'], I: ['111', '010', '010', '010', '010', '010', '111'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'], 0: ['111', '101', '101', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '010', '010', '111'], 7: ['111', '001', '001', '010', '010', '010', '010'] };
function text(p, s, x, y, col) { for (const ch of s) { const g = FONT[ch]; if (!g) { x += 4; continue; } g.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') p.R(x + i, y + j, 1, 1, col); })); x += g[0].length + 1; } }

// khung chạm của từng công trình nhỏ [x0, y0, x1, y1] (trong cảnh 480×220); nhỏ đặt trước lớn
export const BOX = {
  'rw-crate': [120, 180, 156, 197], 'rw-hole': [226, 186, 262, 202], 'rw-sock': [44, 118, 70, 172], 'rw-sign': [36, 170, 58, 190], 'rw-line': [280, 189, 360, 199], 'rw-grass': [64, 180, 112, 204],
  'st-board': [208, 92, 238, 124], 'st-curtain': [80, 90, 130, 136], 'st-door': [154, 94, 194, 164], 'st-bench': [196, 134, 236, 172], 'st-booth': [240, 86, 282, 164], 'st-roof': [54, 20, 298, 74],
  'wh-lamp': [398, 98, 424, 112], 'wh-lost': [396, 138, 424, 164], 'wh-cart': [420, 148, 446, 174], 'wh-shelf': [394, 112, 430, 134], 'wh-window': [390, 108, 434, 138], 'wh-door': [348, 114, 384, 164],
  'lp-box': [2, 188, 18, 214], 'lp-end': [458, 160, 478, 214], 'lp-bulb': [230, 160, 258, 180], 'lp-wire': [300, 164, 380, 178], 'lp-left': [8, 160, 200, 180], 'lp-right': [20, 200, 440, 219],
};
// vùng chạm chung của cả công trình lớn (chạm chỗ không trúng công trình nhỏ nào)
export const ZONE = { st: [50, 20, 300, 172], wh: [338, 80, 448, 174], lp: [0, 206, 480, 220], rw: [0, 178, 480, 206] };
export const LAMP_ROWS = [{ part: 'lp-left', y: 180, h: 15, x: 16 }, { part: 'lp-right', y: 217, h: 18, x: 27 }];
export const lampAt = (row, i) => LAMP_ROWS[row].x + i * 22.6 | 0;
// bóng đèn thứ n (0…39) nằm ở đâu: sáng lần lượt từng cặp từ đầu đường
export const bulbPos = n => { const row = n % 2, i = n >> 1; return [lampAt(row, i) + 1, LAMP_ROWS[row].y - LAMP_ROWS[row].h]; };

function sky(ctx, night) {
  const p = pen(ctx), { R, E, D } = p;
  const cols = ['#8699ac', '#96a9b9', '#a8bac5', '#bcccd0', '#d2ddd9'];
  cols.forEach((c, i) => { R(0, i * 32, W, 32, c); if (i) D(0, i * 32 - 4, W, 4, c); });
  for (let x = 0; x < W; x++) { const h = 14 + Math.round(7 * Math.sin(x / 41) + 4 * Math.sin(x / 13)); R(x, 142 - h, 1, h + 18, '#93a39a'); }
  for (let x = 4; x < W; x += 11) { const h = 4 + (x * 7) % 6; E(x, 154 - h, 5, h, '#748b7c'); }
  if (night) E(250, 20, 9, 9, '#f6edc8');
}

function ground(ctx, built) {
  const p = pen(ctx), { R, P, L, D } = p;
  R(0, 156, W, 64, '#7d9362'); R(0, 156, W, 3, '#93a874'); R(0, 206, W, 14, '#6d8256');
  let s = 11; const rnd = n => (s = (s * 48271) % 2147483647) % n;
  for (let i = 0; i < 300; i++) R(rnd(W - 2), 160 + rnd(56), 1, 2, rnd(2) ? '#93a874' : '#5e7249');
  // đường băng
  R(0, 182, W, 22, '#97906f'); D(0, 180, W, 3, '#97906f'); D(0, 203, W, 3, '#97906f');
  for (let i = 0; i < 160; i++) R(rnd(W - 2), 183 + rnd(19), 2, 1, rnd(2) ? '#857e60' : '#a8a180');
  if (built['rw-line']) for (let x = 24; x < 450; x += 34) { R(x, 193, 18, 2, '#eef0e4'); }
  // ổ gà
  [[244, 194, 11], [372, 188, 7], [86, 198, 8]].forEach(([x, y, r]) => {
    const q = pen(ctx);
    if (built['rw-hole']) { q.E(x, y, r, 3, '#8d8466'); q.D(x - r, y - 2, r * 2, 4, '#a8a180'); } else { q.E(x, y, r, 4, '#4e4736'); q.E(x + 1, y + 1, r - 3, 2, '#362f25'); q.R(x - r, y - 4, 4, 1, '#c0b894'); }
  });
  // lối đi từ cửa nhà ga ra đường băng
  P([[162, 164], [188, 164], [200, 182], [150, 182]], '#a89c86'); for (let i = 0; i < 24; i++) R(154 + rnd(40), 168 + rnd(13), 2, 1, rnd(2) ? '#948872' : '#beb29a');
  if (!built['rw-grass']) { // cỏ ngang gối mọc kín đường băng
    for (let i = 0; i < 210; i++) { const x = rnd(W - 4) + 2, y = 188 + rnd(18), h = 6 + rnd(6); L(x, y, x - 2, y - h + 2, '#5f7a44'); L(x, y, x, y - h, '#8ea866'); L(x, y, x + 3, y - h + 3, '#5f7a44'); }
  } else { for (let x = 3; x < W; x += 7) { R(x, 179, 3, 2, '#9ab57a'); R(x + 3, 205, 3, 2, '#9ab57a'); } }
  if (!built['rw-crate']) [[126, 182, 15, 12], [141, 187, 12, 9], [400, 186, 14, 11], [44, 196, 12, 9]].forEach(([x, y, w, h]) =>
    sprite(ctx, x, y, w, h, q => { q.R(0, 0, w, h, '#8a6246'); q.R(0, 0, w, 2, '#a57a58'); q.L(1, 2, w - 3, h - 2, '#6d4a34'); q.R(0, h - 2, w, 2, '#6d4a34'); }));
}

function stop(ctx) { // trạm xe cuối: bảng tuyến chỉ có điểm đầu, ô điểm cuối bỏ trống; góc dính sợi lông xanh
  sprite(ctx, 8, 114, 34, 56, q => {
    q.R(15, 24, 3, 32, '#5a6078'); q.R(0, 0, 34, 28, '#c9ced6'); q.R(2, 2, 30, 7, '#3f4a63');
    for (let x = 5; x < 28; x += 3) q.R(x, 4, 2, 3, '#e9edf2');
    q.E(7, 17, 2, 2, '#3f4a63'); q.L(9, 17, 24, 17, '#3f4a63'); q.R(24, 14, 7, 7, '#f4f6f8'); // ô điểm cuối trống
    q.R(4, 23, 12, 1, '#8d97a8');
    q.L(30, 1, 33, 8, '#2f8fb0'); q.R(31, 3, 3, 2, '#4cb8c8');
  });
}

// đồ trang trí đã nhận (TT1-01…08), vẽ lên tường nhà ga
function trinkets(ctx, has, rem = 0) {
  const [r1, r2] = CURTAINS[rem] || CURTAINS[0], p = pen(ctx);
  if (has.has("banner")) sprite(ctx, 100, 62, 60, 13, q => { q.R(0, 0, 60, 13, "#f4efdc"); q.R(0, 0, 60, 2, "#b3262e"); q.R(0, 11, 60, 2, "#b3262e"); text(q, "AVOIN", 19, 4, "#b3262e"); [4, 10, 48, 54].forEach(x => q.R(x, 5, 3, 3, "#e9c46a")); });
  if (has.has("curtain")) { sprite(ctx, 80, 85, 50, 8, q => { q.R(0, 0, 50, 3, r2); for (let x = 0; x < 50; x += 10) q.P([[x, 3], [x + 10, 3], [x + 5, 8]], r1); }); }
  if (has.has("light")) sprite(ctx, 58, 76, 10, 16, q => { q.R(4, 0, 2, 4, "#52402f"); q.R(2, 4, 6, 2, "#8f503d"); q.R(1, 6, 8, 7, "#e8603c"); q.R(3, 7, 3, 4, "#ffd25e"); q.R(2, 13, 6, 2, "#8f503d"); });
  if (has.has("map")) sprite(ctx, 69, 90, 11, 14, q => { q.R(0, 0, 11, 14, "#e8dcb4"); q.L(1, 4, 9, 7, "#a89a78"); q.L(4, 1, 6, 12, "#a89a78"); q.R(7, 9, 3, 3, "#c2674a"); });
  if (has.has("letter")) sprite(ctx, 135, 94, 14, 11, q => { q.R(0, 0, 14, 11, "#7f5438"); q.R(2, 2, 10, 7, "#f4efdc"); [3, 5, 7].forEach(y => q.R(3, y, y === 7 ? 4 : 8, 1, "#8d97a8")); });
  if (has.has("paint")) sprite(ctx, 134, 110, 16, 15, q => { q.R(0, 0, 16, 15, "#623c2a"); q.R(2, 2, 12, 11, "#fbf9ee"); q.R(5, 6, 1, 6, "#5f8f4a"); q.R(10, 5, 1, 7, "#4a5068"); q.E(5, 5, 2, 2, "#e8606e"); q.E(10, 4, 2, 2, "#ffd25e"); });
  if (has.has("stub")) { sprite(ctx, 137, 129, 11, 7, q => { q.R(0, 0, 11, 7, "#e9c98a"); q.R(3, 0, 1, 7, "#b08a54"); q.R(5, 2, 4, 1, "#52402f"); q.R(5, 4, 4, 1, "#52402f"); }); p.R(142, 128, 2, 2, "#b3262e"); }
  if (has.has("feather")) sprite(ctx, 184, 84, 8, 12, q => { q.L(1, 11, 6, 1, "#2f6fb0"); q.P([[2, 8], [7, 0], [7, 5]], "#4cb87a"); });
}

function tower(ctx) { // tháp canh không có đèn
  sprite(ctx, 446, 60, 30, 96, q => {
    q.R(9, 22, 12, 74, '#8d97a8'); q.R(17, 22, 4, 74, '#77819a');
    for (let y = 30; y < 92; y += 12) q.L(9, y, 20, y + 10, '#69728a');
    q.R(2, 6, 26, 17, '#a9b3c2'); q.R(4, 9, 22, 8, '#3c4660'); for (let x = 9; x < 25; x += 6) q.R(x, 9, 1, 8, '#a9b3c2');
    q.R(0, 22, 30, 3, '#69728a'); q.P([[3, 6], [15, 0], [27, 6]], '#6d5a66');
  }, '#4a5068');
}

function station(ctx, b, rem = 0) {
  const [r1, r2, r3] = CURTAINS[rem] || CURTAINS[0];
  // thân nhà
  sprite(ctx, 68, 70, 214, 94, q => {
    q.R(0, 0, 214, 94, '#cfb38c'); q.R(0, 0, 214, 6, '#a98d68');
    for (let x = 9; x < 214; x += 14) q.R(x, 6, 1, 78, '#bd9f78');
    q.R(0, 6, 5, 78, '#977050'); q.R(209, 6, 5, 78, '#7d5a40');
    q.R(0, 84, 214, 10, '#938478'); for (let x = 0; x < 214; x += 18) { q.R(x, 84, 1, 5, '#766a63'); q.R(x + 9, 89, 1, 5, '#766a63'); }
    q.R(0, 89, 214, 1, '#766a63'); q.R(0, 84, 214, 1, '#b4a799');
    // một ô gạch Daisy quét sạch bóng
    q.R(6, 85, 22, 4, '#e8ddc9'); q.R(8, 85, 7, 1, '#fff'); q.R(18, 87, 6, 1, '#fff');
  });
  // mái tôn
  sprite(ctx, 54, 26, 244, 50, q => {
    const roof = [[0, 48], [30, 4], [214, 4], [244, 48]];
    if (b['st-roof']) {
      q.P(roof, '#b6604c');
      for (let x = 4; x < 244; x += 8) { const tx = 122 + (x - 122) * .76; q.L(x, 47, Math.round(tx), 5, '#9d4a3e', 2); q.L(x + 3, 47, Math.round(tx) + 3, 5, '#d07a60'); }
      q.R(0, 48, 244, 2, '#743534'); q.R(30, 0, 184, 5, '#84392f'); for (let x = 34; x < 212; x += 10) q.R(x, 1, 4, 2, '#aa5543');
    } else {
      q.P([[0, 48], [30, 4], [66, 4], [52, 24], [80, 48]], '#86695e'); q.P([[168, 48], [190, 14], [214, 4], [244, 48]], '#86695e');
      for (let x = 14; x < 64; x += 9) q.L(x, 46, x + 16, 12, '#705349');
      q.R(30, 4, 184, 3, '#665040'); [[66, 92], [104, 110], [140, 132], [178, 170]].forEach(([a, c]) => q.L(a, 6, c, 47, '#765941', 3));
      q.R(0, 46, 244, 3, '#665040'); q.P([[96, 40], [118, 30], [126, 44], [104, 48]], '#8a6a5c');
    }
  });
  if (b['st-roof']) {
    sprite(ctx, 134, 40, 72, 22, q => { q.R(0, 0, 72, 22, '#2f5049'); q.R(2, 2, 68, 18, '#3c655b'); q.R(2, 18, 68, 2, '#2a463f'); text(q, 'AVION', 21, 8, '#243a35'); text(q, 'AVION', 20, 7, '#fbf3d9'); [3, 67].forEach(x => { q.R(x, 3, 2, 2, '#e9c46a'); q.R(x, 17, 2, 2, '#e9c46a'); }); });
    pen(ctx).R(54, 76, 244, 3, 'rgba(60,35,30,.35)');
  }
  // cửa sổ trái
  sprite(ctx, 80, 90, 50, 46, q => {
    q.R(2, 0, 46, 38, '#7f5438'); q.R(5, 3, 40, 32, '#9fc4d0'); q.P([[8, 35], [26, 3], [33, 3], [15, 35]], '#c4dde3'); q.R(24, 3, 2, 32, '#7f5438'); q.R(5, 18, 40, 2, '#7f5438');
    if (b['st-curtain']) {
      q.P([[5, 3], [20, 3], [16, 16], [9, 24], [11, 35], [5, 35]], r1); q.P([[45, 3], [30, 3], [34, 16], [41, 24], [39, 35], [45, 35]], r1);
      q.L(8, 4, 7, 20, r2); q.L(13, 4, 10, 18, r3); q.L(42, 4, 43, 20, r2); q.L(37, 4, 40, 18, r3);
      q.R(8, 23, 4, 2, '#f3c860'); q.R(38, 23, 4, 2, '#f3c860'); q.R(1, 0, 48, 4, '#623c2a');
    } else { q.L(10, 6, 22, 20, '#eef6f8'); q.L(22, 20, 17, 33, '#eef6f8'); q.L(20, 18, 34, 28, '#eef6f8'); }
    q.R(0, 36, 50, 4, '#a97650'); q.R(8, 40, 34, 4, '#8f503d');
  });
  // cửa ra vào
  sprite(ctx, 154, 94, 40, 70, q => {
    q.R(0, 0, 40, 70, '#623c2a');
    if (b['st-door']) {
      q.R(3, 3, 34, 67, '#9c633f'); q.R(3, 3, 2, 67, '#b87d52'); q.R(8, 8, 24, 22, '#9fc4d0'); q.P([[10, 28], [22, 10], [27, 10], [15, 28]], '#c4dde3'); q.R(19, 8, 2, 22, '#7d5033');
      q.R(8, 36, 24, 12, '#875335'); q.R(8, 52, 24, 14, '#875335'); q.R(10, 38, 20, 1, '#ac7448'); q.R(10, 54, 20, 1, '#ac7448'); q.R(31, 42, 4, 4, '#f3c860'); q.R(32, 43, 1, 1, '#fff2b8');
    } else { q.R(3, 3, 34, 67, '#2b2336'); q.P([[3, 3], [17, 10], [15, 64], [3, 70]], '#7d5033'); q.L(9, 12, 8, 58, '#623c2a'); }
  });
  pen(ctx).R(150, 164, 48, 3, '#b4a799');
  // đồng hồ lớn đứng im lúc 4:17
  sprite(ctx, 195, 74, 16, 16, q => {
    q.E(8, 8, 8, 8, '#7f5438'); q.E(8, 8, 6, 6, '#f4efdc');
    [[8, 3], [13, 8], [8, 13], [3, 8]].forEach(([x, y]) => q.R(x, y, 1, 1, OUT));
    q.L(8, 8, 11, 10, OUT); q.L(8, 8, 13, 10, OUT); q.R(8, 8, 1, 1, '#b3262e'); // kim giờ ~4, kim phút ~17
  });
  // chữ phấn ai đó viết lên tường
  const p = pen(ctx); [[196, 96, 9], [197, 100, 7], [196, 104, 10], [198, 108, 6]].forEach(([x, y, w]) => { for (let i = 0; i < w; i += 3) p.R(x + i, y, 2, 1, '#efe8d8'); });
  // bó hoa dưới chân đồng hồ
  sprite(ctx, 196, 154, 11, 11, q => { q.P([[3, 5], [8, 5], [6, 11], [4, 11]], '#d9d3c4'); q.L(3, 5, 2, 2, '#5f8f4a'); q.L(6, 5, 7, 1, '#5f8f4a'); q.R(1, 1, 3, 3, '#e8d36a'); q.R(5, 0, 3, 3, '#f4efdc'); q.R(8, 2, 3, 3, '#c4568a'); });
  // bàn trực, cốc còn vệt trà khô
  sprite(ctx, 133, 140, 18, 24, q => { q.R(0, 6, 18, 4, '#9c633f'); q.R(0, 6, 18, 1, '#b87d52'); q.R(2, 10, 2, 14, '#623c2a'); q.R(14, 10, 2, 14, '#623c2a'); q.R(6, 0, 7, 6, '#e8e4d8'); q.R(13, 1, 2, 3, '#e8e4d8'); q.R(7, 3, 5, 2, '#a9794c'); });
  // bảng giờ bay viết phấn (không ghi số)
  if (b['st-board']) sprite(ctx, 209, 93, 28, 30, q => { q.R(0, 0, 28, 30, '#7f5438'); q.R(2, 2, 24, 26, '#2f4a45'); q.R(5, 5, 15, 1, '#dfe8dc'); [10, 15, 20].forEach((y, i) => { q.R(4, y, [12, 9, 14][i], 1, '#cfd8cc'); q.R(20, y, 4, 1, '#cfd8cc'); }); q.R(4, 24, 8, 1, '#98ab9c'); });
  // quầy vé: kính nứt dán băng keo hình trái tim
  sprite(ctx, 240, 86, 42, 78, q => {
    if (b['st-booth']) {
      q.R(1, 0, 40, 10, '#2f5049'); for (let x = 8; x < 34; x += 5) q.R(x, 4, 3, 3, '#fbf3d9');
      q.R(3, 13, 36, 32, '#7f5438'); q.R(6, 16, 30, 27, '#9fc4d0'); for (let x = 11; x < 34; x += 7) q.R(x, 30, 1, 13, '#e9c46a'); q.R(6, 30, 30, 1, '#e9c46a');
      q.L(8, 17, 17, 24, '#eef6f8'); q.L(14, 22, 13, 28, '#eef6f8');
      q.R(10, 18, 3, 2, '#e8636f'); q.R(14, 18, 3, 2, '#e8636f'); q.R(11, 20, 5, 2, '#e8636f'); q.R(12, 22, 3, 1, '#e8636f'); q.R(13, 23, 1, 1, '#e8636f');
      q.R(0, 45, 42, 6, '#b87d52'); q.R(0, 45, 42, 2, '#d19a68'); q.R(2, 51, 38, 27, '#9c633f'); q.R(8, 56, 26, 16, '#875335'); q.R(10, 58, 22, 1, '#ac7448');
      q.R(6, 40, 8, 5, '#fbf3d9'); q.R(7, 41, 6, 1, '#b3262e'); q.R(28, 41, 8, 4, '#f4efdc');
    } else { q.R(3, 20, 36, 58, '#806656'); q.R(6, 23, 30, 22, '#2b2336'); q.L(4, 18, 36, 52, '#987052', 5); q.L(34, 20, 6, 54, '#7d5a40', 5); q.R(2, 50, 38, 4, '#623c2a'); q.L(20, 54, 16, 76, '#52402f'); }
  });
  // băng ghế đánh số (ghế số 7)
  if (b['st-bench']) sprite(ctx, 197, 136, 40, 36, q => {
    [0, 6].forEach(y => { q.R(1, y, 38, 4, '#b87d52'); q.R(1, y + 3, 38, 1, '#875335'); }); q.R(4, 10, 3, 10, '#3d4256'); q.R(33, 10, 3, 10, '#3d4256');
    q.R(0, 19, 40, 6, '#9c633f'); q.R(0, 19, 40, 2, '#d19a68'); q.R(3, 25, 4, 11, '#3d4256'); q.R(33, 25, 4, 11, '#3d4256'); q.R(7, 31, 26, 2, '#555c72');
    q.R(15, -0, 9, 9, '#f4efdc'); text(q, '7', 18, 1, OUT);
  });
  if (!b['st-roof']) { // mưa dột: xô hứng nước
    sprite(ctx, 112, 152, 12, 11, q => { q.P([[0, 1], [12, 1], [10, 11], [2, 11]], '#8d97a8'); q.R(0, 0, 12, 2, '#b8c0cc'); q.R(2, 2, 8, 1, '#7fa9bd'); });
  }
}

function warehouse(ctx, b, shut) {
  const lamp = b['wh-lamp'];
  sprite(ctx, 340, 94, 104, 70, q => {
    q.R(0, 6, 104, 64, '#8f6a4c'); for (let x = 7; x < 104; x += 11) q.R(x, 6, 1, 64, '#7a583e'); q.R(0, 62, 104, 8, '#857970');
  });
  sprite(ctx, 336, 76, 112, 22, q => { q.P([[0, 22], [18, 2], [94, 2], [112, 22]], '#6f6670'); for (let x = 8; x < 108; x += 9) q.L(x, 21, 56 + (x - 56) * .72 | 0, 3, '#5d5562'); q.R(18, 0, 76, 3, '#544c58'); });
  // trong cửa sổ: bóng tối hoặc ánh đèn, kệ, đèn trần
  const p = pen(ctx);
  p.R(391, 106, 42, 32, lamp ? '#7a6038' : '#2b2336');
  if (b['wh-shelf']) { p.R(394, 121, 36, 2, '#b87d52'); p.R(394, 133, 36, 2, '#b87d52');
    [[396, 114, 8, 7, '#a9794c'], [406, 116, 7, 5, '#6d8f7e'], [416, 113, 10, 8, '#8f5560'], [397, 126, 10, 7, '#6d7fa0'], [412, 127, 9, 6, '#c9a45c']].forEach(([x, y, w, h, c]) => { p.R(x, y, w, h, c); p.R(x, y, w, 1, 'rgba(255,255,255,.4)'); }); }
  p.R(411, 106, 1, 4, OUT); p.R(407, 110, 9, 2, '#3d4256'); if (lamp) { p.R(409, 112, 5, 3, '#ffd25e'); p.R(410, 112, 2, 2, '#fff2b8'); }
  if (b['wh-window']) sprite(ctx, 389, 104, 46, 36, q => { q.R(0, 0, 46, 3, '#623c2a'); q.R(0, 33, 46, 3, '#623c2a'); q.R(0, 0, 3, 36, '#623c2a'); q.R(43, 0, 3, 36, '#623c2a'); q.R(22, 0, 2, 36, '#623c2a'); q.L(6, 26, 16, 6, 'rgba(220,240,250,.55)'); q.L(28, 28, 36, 10, 'rgba(220,240,250,.55)'); }, null);
  else { p.R(389, 104, 46, 2, '#52402f'); p.P([[391, 106], [400, 106], [394, 117]], '#cfe0e6'); p.P([[433, 138], [421, 138], [430, 126]], '#cfe0e6'); p.R(389, 138, 46, 2, '#52402f'); }
  // cửa kho
  if (b['wh-door'] && shut) sprite(ctx, 350, 116, 32, 48, q => { q.R(0, 0, 32, 48, '#623c2a'); q.R(2, 2, 28, 46, '#b8875a'); for (let x = 7; x < 30; x += 7) q.R(x, 2, 1, 46, '#9c6f47'); q.R(15, 2, 2, 46, '#623c2a'); [10, 38].forEach(y => { q.R(2, y, 7, 3, '#8d97a8'); q.R(23, y, 7, 3, '#8d97a8'); }); q.R(12, 24, 2, 5, '#f3c860'); q.R(18, 24, 2, 5, '#f3c860'); });
  else if (b['wh-door']) sprite(ctx, 350, 116, 32, 48, q => { q.R(0, 0, 32, 48, lamp ? '#4a3a2c' : '#241f2c'); q.R(2, 40, 28, 8, '#3a3040'); q.P([[0, 0], [7, 4], [7, 46], [0, 48]], '#a47350'); q.P([[32, 0], [25, 4], [25, 46], [32, 48]], '#8c5f40'); q.R(5, 24, 2, 3, '#f3c860'); });
  else sprite(ctx, 350, 116, 32, 48, q => { q.R(0, 0, 32, 48, '#7d5a40'); q.R(15, 0, 2, 48, '#52402f'); for (let x = 4; x < 32; x += 6) q.R(x, 0, 1, 48, '#6d4c34'); q.L(0, 6, 28, 40, '#b08560', 4); q.L(28, 6, 0, 40, '#9c7452', 4); [[2, 8], [27, 8], [2, 40], [27, 40]].forEach(([x, y]) => q.R(x, y, 2, 2, '#c9ced6')); });
  if (b['wh-lost']) sprite(ctx, 397, 141, 26, 23, q => { q.R(0, 0, 26, 23, '#9c633f'); q.R(0, 0, 26, 2, '#d19a68'); for (let y = 3; y < 20; y += 10) for (let x = 2; x < 22; x += 8) { q.R(x, y, 6, 8, '#875335'); q.R(x + 2, y + 3, 2, 1, '#f3c860'); } });
  if (b['wh-cart']) sprite(ctx, 422, 148, 24, 25, q => { q.L(1, 2, 4, 20, '#c9a45c', 2); q.R(2, 19, 22, 3, '#c9a45c'); q.E(6, 23, 2, 2, '#3d4256'); q.E(20, 23, 2, 2, '#3d4256'); q.R(7, 11, 15, 8, '#8f5560'); q.R(12, 9, 5, 2, '#52402f'); q.R(9, 4, 11, 7, '#6d7fa0'); q.R(13, 2, 3, 2, '#52402f'); });
}

function runwayThings(ctx, b) {
  if (b['rw-sock']) sprite(ctx, 48, 120, 4, 52, q => { q.R(1, 0, 2, 52, '#8d97a8'); });
  if (b['rw-sign']) sprite(ctx, 38, 172, 16, 16, q => { q.R(0, 0, 16, 11, '#2f5049'); text(q, '01', 4, 2, '#fbf3d9'); q.R(7, 11, 2, 5, '#5a6078'); });
}

function lamps(ctx, b) {
  const p = pen(ctx);
  LAMP_ROWS.forEach((row, r) => {
    const straight = !!b[row.part];
    for (let i = 0; i < 20; i++) {
      const x = lampAt(r, i), lean = straight ? 0 : ((i * 7 + r * 3) % 5 - 2) * 2 || 3, top = row.y - row.h + (straight ? 0 : 2);
      p.L(x + 1, row.y, x + 1 + lean, top, OUT, 3); p.L(x + 2, row.y, x + 2 + lean, top, '#6a7188');
      if (b['lp-bulb']) { p.R(x + lean - 1, top - 4, 7, 6, OUT); p.R(x + lean, top - 3, 5, 4, '#cfd5de'); p.R(x + lean + 1, top - 3, 2, 2, '#f4f6f8'); }
      else { p.R(x + lean - 1, top - 5, 7, 7, OUT); p.R(x + lean, top - 4, 5, 5, '#c9bd9c'); p.R(x + lean, top - 1, 5, 1, '#8a6246'); } // bọc vải, buộc gọn gàng
    }
    if (b['lp-wire']) for (let i = 0; i < 19; i++) { const x = lampAt(r, i) + 2, x2 = lampAt(r, i + 1) + 2, y = row.y - row.h + 5; p.L(x, y, (x + x2) >> 1, y + 3, '#3d4256'); p.L((x + x2) >> 1, y + 3, x2, y, '#3d4256'); }
  });
  if (b['lp-box']) sprite(ctx, 3, 192, 12, 22, q => { q.R(0, 0, 12, 18, '#6d8f7e'); q.R(0, 0, 12, 2, '#8fb09e'); q.R(5, 5, 3, 6, '#2f4a45'); q.R(3, 18, 2, 4, '#3d4256'); q.R(8, 18, 2, 4, '#3d4256'); q.R(2, 13, 2, 2, '#ffc857'); });
  if (b['lp-end']) sprite(ctx, 460, 162, 16, 50, q => { q.R(6, 14, 4, 34, '#3d4256'); q.R(7, 14, 1, 34, '#6a7188'); q.R(3, 46, 10, 4, '#2e3244'); q.R(1, 0, 14, 3, '#2e3244'); q.R(3, 3, 10, 10, b['lp-bulb'] ? '#e8e2c8' : '#c9bd9c'); q.R(7, 3, 2, 10, '#3d4256'); q.R(2, 13, 12, 2, '#2e3244'); });
}

// lớp đứng yên. lit = số đèn đang sáng (chuỗi ngày), chỉ tính khi đã lắp bóng.
export function paintStatic(ctx, built, { night = false, lit = 0, rem = 0, decor = new Set(), shut = false } = {}) {
  ctx.clearRect(0, 0, W, H);
  sky(ctx, night);
  tower(ctx);
  ground(ctx, built);
  station(ctx, built, rem);
  trinkets(ctx, decor, rem);
  warehouse(ctx, built, shut);
  runwayThings(ctx, built);
  stop(ctx);
  lamps(ctx, built);
  if (night) { // phủ màu xanh đêm rồi cho cửa sổ và đèn tỏa sáng
    const p = pen(ctx);
    ctx.globalCompositeOperation = 'multiply'; p.R(0, 0, W, H, '#555e9c'); ctx.globalCompositeOperation = 'source-over';
    [[18, 16, 1], [60, 24, 1], [110, 10, 2], [320, 18, 1], [372, 40, 2], [420, 12, 1], [300, 52, 1], [30, 56, 1], [388, 22, 1]].forEach(([x, y, r]) => p.R(x, y, r, r, '#fff3c4'));
    p.E(250, 20, 9, 9, '#f6edc8'); p.E(254, 17, 8, 8, '#454d80');
    if (decor.has('light')) { glow(ctx, 63, 86, 16, 16, .55); p.R(61, 83, 3, 4, '#ffd25e'); }
    if (built['st-curtain']) { glow(ctx, 105, 108, 32, 26); p.R(93, 93, 12, 14, '#e9b95a'); p.R(106, 93, 12, 14, '#e9b95a'); }
    if (built['st-booth']) { glow(ctx, 261, 114, 28, 26); p.R(247, 103, 28, 12, '#e9b95a'); }
    if (built['wh-lamp']) { glow(ctx, 412, 118, 30, 26); p.R(409, 112, 5, 3, '#ffd25e'); }
  }
  const n = built['lp-bulb'] ? Math.min(40, lit) : 0;
  for (let i = 0; i < n; i++) { const [x, y] = bulbPos(i), p = pen(ctx); p.R(x - 1, y - 3, 5, 4, '#ffd25e'); p.R(x, y - 3, 2, 2, '#fff2b8'); glow(ctx, x + 1, y - 1, night ? 10 : 5, night ? 8 : 4); }
  if (built['lp-end'] && built['lp-bulb'] && n) { const p = pen(ctx); p.R(463, 165, 10, 10, '#ffd25e'); p.R(465, 167, 3, 6, '#fff2b8'); p.R(467, 165, 2, 10, '#3d4256'); glow(ctx, 468, 170, night ? 26 : 12, night ? 22 : 10); }
}
export function glow(ctx, x, y, rx, ry, a = .2) {
  ctx.globalCompositeOperation = 'lighter';
  const p = pen(ctx); [1, .7, .42].forEach(k => p.E(x, y, Math.round(rx * k), Math.round(ry * k), `rgba(120,80,20,${a})`));
  ctx.globalCompositeOperation = 'source-over';
}

export function tint(c) { // nhân vật ban đêm cũng ngả xanh, giữ nguyên chỗ trong suốt
  const x = c.getContext('2d'), m = layer(c.width, c.height, k => k.drawImage(c, 0, 0));
  x.globalCompositeOperation = 'multiply'; x.fillStyle = '#7a80bd'; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-over';
}
const shadow = (ctx, x, y, r) => pen(ctx).E(x, y, r, 3, 'rgba(30,40,20,.35)');

function lame(ctx) { // mũ phi công rộng quá cỡ, vợt bắt bướm
  shadow(ctx, 21, 52, 15);
  sprite(ctx, 1, 1, 56, 52, q => {
    q.L(30, 36, 45, 13, '#8a5a3c', 2); q.E(47, 9, 7, 8, '#d8d2c4'); q.E(47, 9, 5, 6, '#a9b8c4'); for (let i = 43; i < 52; i += 3) q.L(i, 4, i, 14, '#d8d2c4'); q.R(43, 9, 9, 1, '#d8d2c4');
    q.R(13, 41, 6, 8, '#4b4f6b'); q.R(23, 41, 6, 8, '#4b4f6b'); q.R(11, 48, 8, 3, '#6a4330'); q.R(23, 48, 8, 3, '#6a4330');
    q.P([[12, 28], [30, 28], [33, 42], [9, 42]], '#e8924a'); q.P([[24, 28], [30, 28], [33, 42], [27, 42]], '#c8723a'); q.R(20, 29, 2, 13, '#f6c48a'); q.R(11, 38, 7, 1, '#c8723a');
    q.P([[11, 29], [15, 31], [11, 39], [7, 37]], '#e8924a'); q.R(6, 36, 4, 4, '#f6cfa6'); q.L(29, 30, 33, 35, '#e8924a', 4); q.R(32, 34, 4, 4, '#f6cfa6');
    q.R(15, 27, 12, 3, '#f3ead8');
    q.E(21, 20, 10, 8, '#f6cfa6'); q.R(10, 16, 3, 9, '#6a4330'); q.R(29, 16, 3, 9, '#6a4330');
    q.R(16, 19, 2, 4, OUT); q.R(24, 19, 2, 4, OUT); q.R(16, 19, 1, 1, '#fff'); q.R(24, 19, 1, 1, '#fff'); q.R(13, 23, 3, 1, '#ee9c8c'); q.R(26, 23, 3, 1, '#ee9c8c'); q.R(19, 25, 4, 1, '#8c4a3a');
    q.P([[8, 14], [11, 5], [18, 1], [26, 1], [32, 5], [34, 14]], '#8a5a3c'); q.P([[24, 1], [32, 5], [34, 14], [27, 14]], '#704631'); q.R(13, 4, 6, 1, '#a9714c');
    q.R(4, 13, 34, 4, '#5f3d2b'); q.R(5, 13, 32, 1, '#8a5a3c');
    q.R(12, 9, 7, 4, '#a9d6e2'); q.R(21, 9, 7, 4, '#a9d6e2'); q.R(19, 10, 2, 1, '#3d2a20'); q.R(13, 9, 2, 2, '#eaf7fa'); q.R(22, 9, 2, 2, '#eaf7fa');
    q.E(30, 7, 2, 2, '#1f1b2c');
  });
}
function daisy(ctx) { // tạp dề có túi, khăn buộc tóc, chổi
  shadow(ctx, 23, 58, 16);
  sprite(ctx, 1, 1, 44, 58, q => {
    q.L(7, 8, 3, 46, '#8a5a3c', 2); q.P([[0, 57], [2, 45], [10, 45], [13, 57]], '#d8b45c'); for (let i = 2; i < 12; i += 3) q.L(i + 1, 48, i, 56, '#b8923c'); q.R(2, 45, 9, 2, '#b3262e');
    q.R(18, 50, 5, 6, '#4a3d58'); q.R(28, 50, 5, 6, '#4a3d58'); q.R(16, 55, 8, 3, '#3a2f46'); q.R(28, 55, 8, 3, '#3a2f46');
    q.P([[18, 24], [33, 24], [39, 52], [12, 52]], '#9b86bd'); q.P([[29, 24], [33, 24], [39, 52], [31, 52]], '#7e6aa0');
    q.P([[19, 34], [32, 34], [34, 50], [17, 50]], '#f3ead8'); q.R(21, 26, 2, 9, '#f3ead8'); q.R(29, 26, 2, 9, '#f3ead8'); q.R(21, 39, 10, 6, '#ded1b6'); q.R(21, 39, 10, 1, '#c3b498'); q.R(24, 37, 5, 3, '#fff'); q.R(19, 34, 13, 1, '#c3b498');
    q.L(17, 26, 8, 35, '#9b86bd', 4); q.R(6, 34, 5, 4, '#e9bb92'); q.L(32, 26, 35, 36, '#9b86bd', 4); q.R(35, 39, 4, 4, '#e9bb92');
    q.E(25, 15, 9, 9, '#e9bb92'); q.R(21, 15, 2, 3, OUT); q.R(28, 15, 2, 3, OUT); q.R(21, 15, 1, 1, '#fff'); q.R(28, 15, 1, 1, '#fff'); q.R(20, 12, 4, 1, '#6a4330'); q.R(27, 12, 4, 1, '#6a4330'); q.R(18, 19, 3, 1, '#e3897c'); q.R(30, 19, 3, 1, '#e3897c'); q.R(23, 21, 5, 1, '#8c4a3a');
    q.R(15, 12, 2, 9, '#6a4330'); q.R(34, 12, 2, 9, '#6a4330');
    q.P([[15, 13], [17, 6], [24, 3], [31, 5], [35, 10], [35, 13], [25, 8]], '#c4568a'); q.R(20, 5, 7, 1, '#e07aa8'); q.E(36, 7, 3, 3, '#c4568a'); q.R(38, 10, 3, 4, '#a84474');
  });
}
function pip(ctx) { // vẹt xanh mào dựng
  sprite(ctx, 1, 1, 24, 28, q => {
    q.P([[4, 16], [0, 26], [5, 25], [10, 19]], '#2f6fb0'); q.L(3, 22, 6, 18, '#6fa8de');
    q.E(11, 17, 6, 7, '#3fa36b'); q.E(9, 18, 3, 5, '#2f6fb0'); q.R(8, 20, 3, 1, '#6fa8de'); q.R(12, 19, 3, 3, '#e8d36a');
    q.E(13, 8, 5, 5, '#4cb87a'); q.P([[11, 4], [10, 0], [13, 3], [15, 0], [16, 4]], '#2f6fb0');
    q.R(14, 5, 4, 4, '#fbf3d9'); q.R(15, 6, 2, 2, OUT); q.P([[18, 6], [23, 9], [21, 12], [18, 10]], '#f0a63a'); q.R(18, 10, 3, 1, '#c9812a');
    q.R(9, 24, 2, 3, '#f0a63a'); q.R(14, 24, 2, 3, '#f0a63a');
  });
}
function stork(ctx) { // con cò
  sprite(ctx, 1, 1, 22, 26, q => {
    q.E(9, 11, 7, 4, '#f2f4f6'); q.P([[1, 9], [6, 9], [2, 15]], '#3d4256'); q.L(13, 9, 16, 3, '#f2f4f6', 2); q.E(17, 3, 2, 2, '#f2f4f6'); q.R(18, 2, 1, 1, OUT); q.L(19, 3, 21, 5, '#f0a63a');
    q.L(8, 15, 8, 25, '#e8737a'); q.L(11, 15, 13, 19, '#e8737a'); q.L(13, 19, 11, 21, '#e8737a');
  }, '#4a5068');
}
export function sprites(night) {
  const s = { lame: layer(60, 56, lame), daisy: layer(48, 62, daisy), pip: layer(28, 32, pip), stork: layer(26, 30, stork) };
  if (night) Object.values(s).forEach(tint);
  return s;
}
