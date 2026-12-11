// Hình chương 2 (Bầu trời đêm): xanh đêm, vàng đèn đài, trắng sao. Đối chiếu: thiet-ke-game/doi-chieu-chuong-2.md.
// Cảnh riêng 480×220, không đụng hình chương 1.
import { W, H, OUT, pen, sprite, glow } from './art.js';

// khung chạm công trình nhỏ [x0, y0, x1, y1]; nhỏ đặt trước lớn
export const BOX = {
  'ck-flower': [60, 158, 128, 176], 'ck-bell': [84, 38, 104, 58], 'ck-hands': [86, 78, 102, 94], 'ck-pend': [84, 118, 104, 152], 'ck-gear': [70, 100, 82, 150], 'ck-face': [70, 60, 118, 108],
  'tw-lamp': [176, 4, 196, 20], 'tw-scope': [210, 44, 228, 62], 'tw-desk': [170, 46, 202, 62], 'tw-cab': [154, 20, 218, 66], 'tw-stair': [194, 70, 220, 170], 'tw-base': [160, 70, 194, 170],
  'rd-chair': [334, 150, 352, 176], 'rd-screen': [312, 136, 334, 162], 'rd-wire': [316, 162, 360, 180], 'rd-dish': [260, 64, 316, 104], 'rd-post': [280, 104, 296, 150], 'rd-base': [266, 150, 310, 176],
  'rn-spk': [358, 100, 378, 176], 'rn-air': [412, 94, 440, 108], 'rn-mic': [412, 126, 426, 146], 'rn-desk': [394, 142, 456, 164], 'rn-ant': [450, 10, 478, 100], 'rn-wire': [380, 70, 450, 100],
};
export const ZONE = { ck: [58, 38, 130, 176], tw: [150, 4, 232, 176], rd: [256, 60, 356, 180], rn: [356, 10, 480, 178] };
export const DISH = [288, 88]; // tâm đĩa radar (vẽ quay ở lớp động)
export const CLOCK = [94, 86]; // tâm mặt đồng hồ

function sky(p, night) {
  const cols = night ? ['#141a38', '#1b2347', '#242d57', '#2f3a66', '#3d4a76'] : ['#3c4f86', '#4c619a', '#6076ab', '#7f93bd', '#a4b4cf'];
  cols.forEach((c, i) => { p.R(0, i * 32, W, 32, c); if (i) p.D(0, i * 32 - 4, W, 4, c); });
  [[18, 16], [52, 40], [118, 12], [138, 44], [240, 24], [262, 52], [330, 14], [352, 46], [402, 30], [438, 62], [30, 74], [466, 8], [226, 8], [300, 34]].forEach(([x, y], i) => p.R(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, night ? '#fff7d6' : '#e8ecff'));
  p.E(34, 24, 9, 9, '#f6edc8'); p.E(38, 21, 8, 8, cols[0]);
  for (let x = 0; x < W; x++) { const h = 12 + Math.round(6 * Math.sin(x / 37) + 4 * Math.sin(x / 11)); p.R(x, 146 - h, 1, h + 14, night ? '#222b48' : '#47587a'); }
}
function ground(p) {
  p.R(0, 156, W, 64, '#3f5348'); p.R(0, 156, W, 3, '#536a58'); p.R(0, 182, W, 22, '#5a5a66'); p.D(0, 180, W, 3, '#5a5a66'); p.D(0, 203, W, 3, '#5a5a66');
  for (let x = 24; x < 450; x += 34) p.R(x, 193, 18, 2, '#cfd3e0');
  // con kênh ở mép trái
  p.P([[0, 158], [46, 158], [34, 182], [0, 182]], '#2b456b'); [[6, 164], [20, 172], [8, 177]].forEach(([x, y]) => p.R(x, y, 12, 1, '#6f8fbf'));
  p.R(46, 158, 3, 8, '#6a4a36'); p.R(34, 176, 3, 8, '#6a4a36');
}

function clock(ctx, b) {
  sprite(ctx, 66, 54, 56, 116, q => { // trụ đồng hồ
    q.R(4, 8, 48, 108, '#8a6246'); q.R(4, 8, 5, 108, '#a97650'); q.R(45, 8, 7, 108, '#704631'); q.R(0, 4, 56, 6, '#623c2a'); q.R(0, 108, 56, 8, '#623c2a');
    q.R(14, 62, 28, 40, '#3a2a22');
  });
  const p = pen(ctx), [cx, cy] = CLOCK;
  p.E(cx, cy, 23, 23, OUT); p.E(cx, cy, 21, 21, '#c9a45c'); p.E(cx, cy, 18, 18, b['ck-face'] ? '#f4efdc' : '#b7a574');
  [[0, -15], [15, 0], [0, 15], [-15, 0]].forEach(([x, y]) => p.R(cx + x - 1, cy + y - 1, 2, 2, OUT));
  if (!b['ck-face']) { p.L(cx - 10, cy - 12, cx + 2, cy - 2, '#7d6f50'); p.L(cx + 2, cy - 2, cx - 2, cy + 12, '#7d6f50'); p.D(cx - 14, cy + 2, 28, 10, '#8a7a4e'); }
  else p.L(cx - 12, cy - 6, cx - 6, cy - 13, '#fff', 2);
  if (!b['ck-hands']) { p.L(cx, cy, cx + 7, cy + 5, OUT, 2); p.L(cx, cy, cx + 14, cy + 4, OUT); } // đứng ở 4:17
  p.E(cx, cy, 2, 2, '#b3262e');
  if (b['ck-gear']) [[76, 124, 6], [76, 138, 5]].forEach(([x, y, r]) => { p.E(x, y, r, r, '#e9c46a'); p.E(x, y, 2, 2, '#3a2a22'); [[0, -r - 1], [r + 1, 0], [0, r + 1], [-r - 1, 0]].forEach(([a, c]) => p.R(x + a - 1, y + c - 1, 2, 2, '#e9c46a')); });
  else p.R(70, 142, 10, 3, '#6b6f86');
  if (b['ck-bell']) sprite(ctx, 85, 42, 18, 14, q => { q.R(7, 0, 4, 3, '#8d97a8'); q.P([[5, 3], [13, 3], [17, 12], [1, 12]], '#e9c46a'); q.R(0, 11, 18, 2, '#c98a2e'); q.R(8, 13, 2, 1, '#6a4330'); });
  if (b['ck-flower']) sprite(ctx, 62, 164, 64, 11, q => { q.R(0, 4, 64, 7, '#8f503d'); for (let x = 3; x < 62; x += 7) { q.R(x + 1, 2, 1, 3, '#5f8f4a'); q.E(x + 1, 2, 2, 2, ['#e8d36a', '#f4efdc', '#c4568a'][x % 3]); } });
  // bó hoa khô và bó mới dưới chân đồng hồ
  sprite(ctx, 108, 150, 11, 11, q => { q.P([[3, 5], [8, 5], [6, 11], [4, 11]], '#d9d3c4'); q.R(1, 1, 3, 3, '#e8d36a'); q.R(5, 0, 3, 3, '#f4efdc'); q.R(8, 2, 3, 3, '#c4568a'); });
  sprite(ctx, 70, 153, 11, 9, q => { q.P([[3, 3], [8, 3], [6, 9], [4, 9]], '#a89a78'); q.R(1, 0, 3, 3, '#8a6a4a'); q.R(6, 1, 3, 3, '#7d5a40'); });
}

function tower(ctx, b) {
  const p = pen(ctx);
  if (b['tw-base']) sprite(ctx, 168, 66, 38, 102, q => { q.R(5, 0, 28, 102, '#9aa4bd'); q.R(24, 0, 9, 102, '#7d87a3'); for (let y = 8; y < 96; y += 18) q.L(6, y, 30, y + 14, '#69728a', 2); q.R(0, 96, 38, 6, '#5d6580'); });
  else sprite(ctx, 164, 120, 46, 48, q => { q.P([[8, 10], [18, 4], [24, 14], [34, 6], [38, 48], [8, 48]], '#7d87a3'); q.L(12, 20, 32, 40, '#5d6580', 2); q.R(0, 42, 46, 6, '#5d6580'); q.R(36, 38, 8, 5, '#9aa4bd'); });
  if (b['tw-stair']) for (let y = 72; y < 166; y += 9) { p.R(206, y, 12, 3, '#c9ced6'); p.R(206, y + 3, 12, 1, OUT); }
  if (b['tw-stair']) { p.L(206, 70, 206, 168, '#5d6580', 2); p.L(218, 70, 218, 168, '#5d6580', 2); }
  if (b['tw-cab']) {
    sprite(ctx, 154, 24, 66, 44, q => { q.P([[2, 8], [10, 0], [56, 0], [64, 8]], '#6d5a66'); q.R(6, 8, 54, 28, '#a9b3c2'); q.R(10, 12, 46, 18, '#2c3a5e'); for (let x = 20; x < 56; x += 12) q.R(x, 12, 1, 18, '#a9b3c2'); q.R(0, 36, 66, 5, '#5d6580'); for (let x = 2; x < 64; x += 8) q.R(x, 31, 1, 5, '#c9ced6'); q.R(0, 30, 66, 1, '#c9ced6'); });
    if (b['tw-desk']) { p.R(168, 48, 36, 6, '#9c633f'); p.R(172, 43, 7, 5, '#7fe0a8'); p.R(182, 45, 5, 3, '#ffc857'); p.R(192, 42, 9, 6, '#4a5068'); }
  } else if (b['tw-base']) for (const x of [168, 186, 204]) { p.L(x, 66, x, 30, '#a97650', 2); p.L(x, 34, x + 16, 52, '#a97650'); }
  if (b['tw-scope']) sprite(ctx, 212, 46, 14, 14, q => { q.L(1, 8, 12, 2, '#3d4256', 4); q.R(11, 0, 3, 4, '#c9a45c'); q.L(5, 9, 3, 14, '#5d6580'); q.L(7, 9, 10, 14, '#5d6580'); });
  if (b['tw-lamp']) { p.R(186, 12, 2, 12, '#5d6580'); sprite(ctx, 181, 6, 12, 8, q => { q.R(0, 0, 12, 8, '#ffd25e'); q.R(2, 2, 4, 3, '#fff2b8'); }); }
}

function radar(ctx, b) {
  const p = pen(ctx);
  if (b['rd-base']) sprite(ctx, 268, 150, 40, 24, q => { q.R(4, 0, 32, 18, '#6d8f7e'); q.R(4, 0, 32, 3, '#8fb09e'); q.R(0, 18, 40, 6, '#4a5068'); [10, 18, 26].forEach(x => q.R(x, 8, 4, 4, '#2f4a45')); });
  else sprite(ctx, 262, 158, 48, 18, q => { q.E(20, 9, 18, 7, '#8a6246'); q.E(20, 8, 13, 4, '#6d4a34'); q.L(30, 8, 46, 16, '#7d5a40', 2); }); // đĩa gỉ nằm đất
  if (b['rd-post']) { p.R(283, 98, 10, 52, OUT); p.R(285, 98, 6, 52, '#9aa4bd'); p.L(285, 110, 290, 124, '#5d6580'); p.L(290, 124, 285, 138, '#5d6580'); }
  if (b['rd-wire']) { p.L(300, 170, 322, 176, '#3d4256', 2); p.L(322, 176, 356, 164, '#3d4256', 2); }
  if (b['rd-screen']) sprite(ctx, 313, 138, 20, 22, q => { q.R(0, 0, 20, 18, '#4a5068'); q.E(10, 9, 7, 7, '#123826'); q.E(10, 9, 4, 4, '#1c5236'); q.R(10, 9, 6, 1, '#7fe0a8'); q.R(8, 18, 4, 4, '#3d4256'); });
  if (b['rd-chair']) sprite(ctx, 337, 154, 13, 20, q => { q.R(0, 0, 3, 14, '#9c633f'); q.R(0, 10, 13, 3, '#b87d52'); q.R(1, 13, 2, 7, '#623c2a'); q.R(10, 13, 2, 7, '#623c2a'); });
}

function radio(ctx, b) {
  const p = pen(ctx), wired = b['rn-wire'];
  sprite(ctx, 382, 96, 82, 74, q => { // phòng đài
    q.P([[0, 14], [10, 0], [72, 0], [82, 14]], '#5d5a70'); q.R(4, 14, 74, 60, '#8a7a8c'); q.R(4, 14, 74, 4, '#6d5f70');
    q.R(12, 24, 58, 40, wired ? '#7a6038' : '#2b2336'); q.R(4, 68, 74, 6, '#5d5a70');
  });
  if (b['rn-desk']) { p.R(396, 150, 56, 5, '#b87d52'); p.R(398, 155, 3, 9, '#623c2a'); p.R(447, 155, 3, 9, '#623c2a'); p.R(430, 138, 18, 12, '#4a5068'); p.E(435, 144, 2, 2, '#e9c46a'); p.E(443, 144, 2, 2, '#e9c46a'); }
  else p.D(398, 148, 50, 12, '#8d97a8'); // bụi
  if (b['rn-mic']) sprite(ctx, 414, 128, 9, 21, q => { q.E(4, 4, 4, 4, '#c9ced6'); q.R(2, 3, 5, 1, '#6b6f86'); q.R(4, 9, 2, 9, '#8d97a8'); q.R(0, 18, 9, 3, '#3d4256'); });
  if (!wired) { p.L(396, 120, 404, 146, '#3d4256'); p.L(446, 120, 440, 134, '#3d4256'); p.L(404, 146, 412, 152, '#3d4256'); }
  sprite(ctx, 412, 98, 28, 9, q => { q.R(0, 0, 28, 9, '#3d4256'); q.R(2, 2, 24, 5, b['rn-air'] ? '#ff6b5e' : '#6a4448'); [5, 9, 13, 17, 21].forEach(x => q.R(x, 3, 2, 3, b['rn-air'] ? '#fff2b8' : '#8d97a8')); });
  if (b['rn-ant']) { p.L(464, 100, 464, 14, OUT, 3); p.L(465, 100, 465, 14, '#c9ced6'); for (let y = 24; y < 90; y += 14) p.L(456, y, 474, y, '#c9ced6'); p.R(462, 8, 6, 6, '#e8636f'); }
  else p.L(458, 100, 470, 84, '#8d97a8', 2);
  if (wired) { p.L(464, 40, 440, 96, '#3d4256'); p.L(464, 40, 400, 96, '#3d4256'); }
  if (b['rn-spk']) { p.R(366, 118, 4, 58, OUT); sprite(ctx, 360, 102, 16, 16, q => { q.P([[0, 0], [12, 5], [12, 11], [0, 16]], '#c9ced6'); q.R(12, 5, 4, 6, '#8d97a8'); q.R(2, 3, 2, 10, '#6b6f86'); }); }
}

// đồ trang trí chương 2 (TT2-01…08)
function trinkets(ctx, has) {
  const p = pen(ctx);
  if (has.has('bell')) sprite(ctx, 128, 96, 10, 12, q => { q.R(4, 0, 2, 3, '#8d97a8'); q.P([[3, 3], [7, 3], [9, 10], [1, 10]], '#e9c46a'); q.R(4, 10, 2, 2, '#6a4330'); });
  if (has.has('ferry')) sprite(ctx, 4, 162, 30, 12, q => { q.P([[0, 3], [30, 3], [24, 12], [6, 12]], '#8a5a3c'); q.R(3, 3, 24, 2, '#c9a45c'); q.L(20, 0, 28, 10, '#d9d3c4'); });
  if (has.has('cup')) sprite(ctx, 140, 164, 9, 8, q => { q.R(0, 0, 7, 8, '#e8e4d8'); q.R(7, 2, 2, 4, '#e8e4d8'); q.R(1, 1, 5, 2, '#6a4330'); });
  if (has.has('news')) sprite(ctx, 386, 128, 10, 13, q => { q.R(0, 0, 10, 13, '#f4efdc'); [2, 5, 8, 10].forEach(y => q.R(1, y, 8, 1, '#8d97a8')); });
  if (has.has('starmap')) sprite(ctx, 172, 80, 22, 18, q => { q.R(0, 0, 22, 18, '#1b2347'); [[4, 4], [9, 9], [15, 5], [17, 12], [6, 13]].forEach(([x, y]) => q.R(x, y, 2, 2, '#fff7d6')); q.L(5, 5, 10, 10, '#6f8fbf'); q.L(10, 10, 16, 6, '#6f8fbf'); });
  if (has.has('meter')) sprite(ctx, 238, 160, 12, 18, q => { q.R(0, 0, 12, 10, '#d9d3c4'); q.E(6, 5, 3, 3, '#f4efdc'); q.L(6, 5, 8, 3, '#b3262e'); q.L(6, 10, 2, 18, '#5d6580'); q.L(6, 10, 10, 18, '#5d6580'); });
  if (has.has('oldplane')) sprite(ctx, 232, 126, 30, 22, q => { q.E(15, 11, 12, 4, '#9aa4bd'); q.P([[10, 10], [20, 10], [28, 2], [4, 2]], '#7d87a3'); q.P([[24, 10], [30, 4], [29, 12]], '#7d87a3'); q.P([[2, 12], [15, 8], [28, 16], [4, 18]], '#8f6a4c'); q.E(8, 19, 2, 2, '#3d4256'); q.E(22, 19, 2, 2, '#3d4256'); });
  if (has.has('onair')) { p.R(466, 112, 8, 8, OUT); p.R(467, 113, 6, 6, '#ff6b5e'); p.R(468, 114, 2, 2, '#fff2b8'); }
}

// lớp đứng yên của chương 2. shift = số ca trực đêm đã xong (cờ treo trên tháp, tối đa 6)
export function paintStatic2(ctx, built, { night = false, decor = new Set(), shift = 0 } = {}) {
  ctx.clearRect(0, 0, W, H);
  const p = pen(ctx);
  sky(p, night); ground(p);
  clock(ctx, built); tower(ctx, built); radar(ctx, built); radio(ctx, built);
  for (let i = 0; i < Math.min(6, shift); i++) { const x = 154 + i * 11; p.P([[x, 65], [x + 8, 65], [x + 4, 74]], ['#e8636f', '#ffd25e', '#6fc3df'][i % 3]); }
  trinkets(ctx, decor);
  if (built['tw-lamp']) glow(ctx, 187, 10, 20, 14, .4);
  if (built['tw-cab']) { glow(ctx, 187, 46, 36, 22, .16); }
  if (built['rn-wire']) glow(ctx, 423, 138, 40, 28, .2);
  if (built['rn-air']) glow(ctx, 426, 102, 18, 10, .35);
  if (built['ck-face']) glow(ctx, CLOCK[0], CLOCK[1], 30, 30, night ? .16 : .06);
}
