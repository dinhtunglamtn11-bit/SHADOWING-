// Hình chương 5 (Kho báu): gỗ tủ, be giấy cũ, đỏ con dấu (do-hoa/05). Cảnh riêng 480×220.
import { W, H, OUT, pen, sprite, glow } from './art.js';

// khung chạm công trình nhỏ [x0, y0, x1, y1]; nhỏ đặt trước lớn
export const BOX = {
  'bt-name': [40, 68, 98, 82], 'bt-book': [92, 144, 118, 172], 'bt-lamps': [24, 84, 116, 98], 'bt-case': [30, 112, 82, 146], 'bt-floor': [18, 168, 122, 180], 'bt-paint': [18, 86, 122, 168],
  'hq-gate': [236, 140, 250, 174], 'hq-scale': [190, 148, 212, 172], 'hq-desk': [150, 144, 188, 172], 'hq-files': [214, 112, 234, 172], 'hq-shelf': [132, 98, 180, 142], 'hq-crates': [182, 100, 214, 146],
  'bd-globe': [330, 130, 350, 158], 'bd-lamp': [318, 100, 332, 128], 'bd-rolls': [352, 112, 372, 164], 'bd-table': [260, 126, 312, 158], 'bd-map': [262, 164, 346, 182], 'bd-floor': [254, 182, 372, 194],
  'tl-gramo': [452, 138, 476, 172], 'tl-pedestal': [416, 128, 434, 170], 'tl-tea': [436, 150, 452, 172], 'tl-chairs': [384, 150, 414, 174], 'tl-lights': [378, 66, 478, 90], 'tl-carpet': [384, 178, 478, 196],
};
export const ZONE = { bt: [14, 66, 124, 182], hq: [128, 90, 250, 178], bd: [252, 90, 374, 196], tl: [376, 62, 480, 198] };

function sky(p, night) {
  const cols = night ? ['#1d1a2e', '#2a2438', '#3a3040', '#4d3e44', '#66524c'] : ['#a8b8c4', '#bcc6cc', '#d0d2cc', '#e4dccc', '#eee2c8'];
  cols.forEach((c, i) => { p.R(0, i * 32, W, 32, c); if (i) p.D(0, i * 32 - 4, W, 4, c); });
  if (night) [[30, 18], [96, 38], [170, 12], [244, 30], [316, 16], [372, 40], [448, 12], [470, 50]].forEach(([x, y], i) => p.R(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#fff2c8'));
  for (let x = 0; x < W; x++) { const h = 15 + Math.round(6 * Math.sin(x / 47) + 3 * Math.sin(x / 17)); p.R(x, 150 - h, 1, h + 12, night ? '#2b2432' : '#a8988a'); }
}
function ground(p) {
  p.R(0, 160, W, 60, '#8a6f58'); p.R(0, 160, W, 3, '#a48a70');
  for (let y = 169; y < 220; y += 10) for (let x = (y % 4) * 6; x < W; x += 30) p.R(x, y, 20, 1, '#76604c');
}

function museum(ctx, b) {
  const p = pen(ctx), wall = b['bt-paint'] ? '#efe2c4' : '#9a8a74';
  sprite(ctx, 18, 86, 104, 84, q => { q.R(0, 0, 104, 84, wall); q.P([[0, 1], [52, -10], [104, 1]], '#7d4a34'); q.R(0, 0, 104, 4, '#8a5a3c'); if (!b['bt-paint']) { q.L(14, 10, 30, 40, '#7a6c5a'); q.L(70, 20, 90, 60, '#7a6c5a'); } else q.R(0, 78, 104, 6, '#c9b48a'); });
  p.P([[12, 88], [70, 68], [128, 88]], '#7d4a34');
  if (b['bt-floor']) { p.R(18, 170, 104, 10, '#b98a5a'); for (let x = 18; x < 122; x += 13) p.R(x, 170, 1, 10, '#96704a'); p.R(18, 170, 104, 2, '#d4a874'); }
  if (b['bt-case']) sprite(ctx, 30, 114, 52, 34, q => { q.R(0, 0, 52, 24, '#7d5a40'); q.R(2, 2, 48, 20, '#bcdde4'); q.R(26, 2, 1, 20, '#7d5a40'); q.E(12, 15, 5, 5, '#d9a845'); q.R(32, 10, 14, 10, '#f4ecd4'); q.R(41, 11, 3, 3, '#b3262e'); q.R(4, 24, 4, 10, '#623c2a'); q.R(44, 24, 4, 10, '#623c2a'); });
  if (b['bt-lamps']) [30, 60, 90].forEach(x => { sprite(ctx, x, 88, 14, 9, q => { q.R(6, 0, 2, 4, '#3d4256'); q.P([[1, 8], [4, 3], [10, 3], [13, 8]], '#e8c24a'); }); glow(ctx, x + 7, 104, 12, 14, .16); });
  if (b['bt-book']) sprite(ctx, 93, 146, 24, 26, q => { q.R(0, 8, 24, 5, '#9c633f'); q.R(2, 13, 20, 13, '#7d4a34'); q.P([[3, 4], [11, 6], [11, 9], [3, 7]], '#fbf3d9'); q.P([[12, 6], [20, 4], [20, 7], [12, 9]], '#f4efdc'); q.L(17, 5, 22, 0, '#3d4256'); });
  if (b['bt-name']) sprite(ctx, 41, 68, 56, 13, q => { q.R(0, 0, 56, 13, '#d9a845'); q.R(2, 2, 52, 9, '#f4efdc'); });
}

function customs(ctx, b) {
  const p = pen(ctx);
  sprite(ctx, 128, 94, 112, 76, q => { q.R(0, 0, 112, 76, '#6a7280'); q.P([[0, 1], [56, -4], [112, 1]], '#4a5260'); for (let x = 8; x < 108; x += 12) q.R(x, 2, 1, 74, '#5a6270'); q.R(4, 8, 104, 68, '#3d3a42'); });
  if (b['hq-shelf']) sprite(ctx, 132, 100, 48, 42, q => { q.R(0, 0, 2, 42, '#b87d52'); q.R(46, 0, 2, 42, '#b87d52'); [12, 26, 40].forEach((y, j) => { q.R(0, y, 48, 2, '#b87d52'); [4, 18, 32].forEach((x, i) => q.R(x, y - 9, 11, 9, ['#c9a878', '#a97650', '#d9c498'][(i + j) % 3])); }); });
  if (b['hq-crates']) sprite(ctx, 182, 102, 32, 44, q => { [[0, 22, 20], [12, 24, 20], [6, 4, 18]].forEach(([x, y, s]) => { q.R(x, y, s, s, '#a97650'); q.R(x, y, s, 2, '#c9965f'); q.L(x, y, x + s - 1, y + s - 1, '#7d5a40'); }); });
  else sprite(ctx, 186, 150, 24, 18, q => { q.P([[0, 18], [3, 4], [18, 8], [24, 18]], '#8a7a66'); });
  if (b['hq-files']) sprite(ctx, 215, 114, 19, 58, q => { q.R(0, 0, 19, 58, '#7a8c7a'); for (let y = 3; y < 55; y += 14) { q.R(2, y, 15, 11, '#90a290'); q.R(7, y + 4, 5, 2, OUT); } });
  if (b['hq-desk']) sprite(ctx, 150, 146, 38, 26, q => { q.R(0, 10, 38, 5, '#8a5a3c'); q.R(3, 15, 4, 11, '#623c2a'); q.R(31, 15, 4, 11, '#623c2a'); [[5, 6], [13, 8], [21, 10]].forEach(([x, h]) => { q.R(x, 10 - h, 5, h, '#b3262e'); q.R(x - 1, 8, 7, 2, '#3d2a20'); }); q.R(28, 7, 9, 3, '#f4efdc'); });
  if (b['hq-scale']) sprite(ctx, 190, 150, 22, 22, q => { q.R(9, 4, 4, 14, '#8d97a8'); q.R(2, 18, 18, 4, '#5d6580'); q.R(1, 4, 20, 2, '#c9ced6'); q.E(4, 8, 4, 2, '#d9a845'); q.E(18, 8, 4, 2, '#d9a845'); });
  if (b['hq-gate']) sprite(ctx, 237, 142, 13, 32, q => { q.R(5, 0, 3, 32, '#8d97a8'); for (let y = 2; y < 16; y += 4) q.R(0, y, 13, 2, y % 8 === 2 ? '#d3503e' : '#f4efdc'); q.R(2, 29, 9, 3, '#3d4256'); });
}

function mapRoom(ctx, b) {
  const p = pen(ctx);
  sprite(ctx, 256, 94, 118, 76, q => { q.R(0, 0, 118, 76, '#8c7a96'); q.P([[0, 1], [59, -6], [118, 1]], '#5d4a68'); q.R(5, 8, 108, 68, '#4a3a44'); q.R(46, 12, 28, 18, '#c9d6e4'); q.R(59, 12, 2, 18, '#5d4a68'); });
  if (b['bd-floor']) { p.R(254, 182, 118, 12, '#a97a58'); for (let x = 254; x < 372; x += 15) p.R(x, 182, 1, 12, '#8a6246'); p.R(254, 182, 118, 2, '#c4966e'); }
  if (b['bd-map']) sprite(ctx, 264, 164, 82, 18, q => { q.P([[6, 1], [76, 1], [82, 17], [0, 17]], '#e8dcb4'); q.L(10, 12, 40, 5, '#4a74bd'); q.L(40, 5, 70, 11, '#4a74bd'); q.R(22, 9, 8, 4, '#8fb07a'); q.R(54, 6, 10, 6, '#8fb07a'); q.R(66, 9, 5, 3, '#b3262e'); });
  if (b['bd-table']) sprite(ctx, 262, 128, 48, 30, q => { q.P([[2, 12], [8, 2], [46, 6], [40, 16]], '#fbf9ee'); q.L(10, 8, 38, 11, '#4a74bd'); q.R(0, 15, 46, 4, '#b87d52'); q.R(3, 19, 3, 11, '#623c2a'); q.R(38, 19, 3, 11, '#623c2a'); q.L(30, 2, 40, 12, '#e8c24a', 2); });
  if (b['bd-lamp']) { sprite(ctx, 319, 102, 12, 26, q => { q.P([[2, 8], [4, 0], [8, 0], [11, 8]], '#4f8a6a'); q.R(5, 8, 2, 16, '#8d97a8'); q.R(2, 23, 8, 3, '#3d4256'); }); glow(ctx, 325, 114, 14, 12, .2); }
  if (b['bd-globe']) sprite(ctx, 330, 132, 20, 26, q => { q.E(10, 10, 9, 9, '#6fc3df'); q.E(7, 8, 3, 4, '#8fb07a'); q.E(13, 13, 3, 2, '#8fb07a'); q.R(9, 19, 2, 4, '#7d5a40'); q.R(4, 22, 12, 3, '#7d5a40'); });
  if (b['bd-rolls']) sprite(ctx, 353, 114, 18, 50, q => { q.R(0, 0, 2, 50, '#7d5a40'); q.R(16, 0, 2, 50, '#7d5a40'); for (let y = 4; y < 48; y += 9) { q.R(2, y, 14, 6, y % 2 ? '#e8dcb4' : '#d9c498'); q.E(3, y + 3, 2, 3, '#a89a78'); } });
}

function exhibit(ctx, b, night) {
  const p = pen(ctx);
  if (b['tl-carpet']) { p.P([[392, 178], [470, 178], [478, 196], [384, 196]], '#8f2f45'); p.R(388, 187, 86, 2, '#d9a845'); }
  else p.R(396, 186, 70, 2, '#76604c');
  if (b['tl-lights']) for (let x = 378; x <= 478; x += 6) { const y = 70 + Math.round(10 * Math.sin((x - 378) / 100 * Math.PI)); p.R(x, y, 6, 1, '#4a3a38'); if (x % 18 < 6) { p.R(x + 1, y + 1, 3, 4, '#ffd25e'); glow(ctx, x + 2, y + 3, 7, 6, night ? .24 : .1); } }
  if (b['tl-pedestal']) sprite(ctx, 417, 130, 18, 42, q => { q.R(2, 18, 14, 22, '#e8e4d8'); q.R(0, 16, 18, 4, '#c9c4b4'); q.R(0, 38, 18, 4, '#c9c4b4'); q.R(6, 2, 6, 2, '#8d97a8'); q.E(9, 9, 5, 6, '#c9d6da'); q.R(8, 8, 2, 4, '#ffb347'); q.R(5, 14, 8, 3, '#b3262e'); });
  if (b['tl-chairs']) [384, 400].forEach(x => sprite(ctx, x, 152, 14, 22, q => { q.R(1, 0, 3, 22, '#7d5a40'); q.R(1, 11, 13, 4, '#b4554a'); q.R(11, 15, 3, 7, '#7d5a40'); q.R(1, 2, 8, 3, '#b87d52'); }));
  if (b['tl-tea']) sprite(ctx, 437, 152, 16, 20, q => { q.R(0, 8, 16, 3, '#b87d52'); q.R(7, 11, 3, 9, '#623c2a'); q.R(3, 3, 7, 5, '#fbf3d9'); q.L(10, 4, 13, 2, '#fbf3d9'); q.R(11, 6, 4, 2, '#fbf3d9'); });
  if (b['tl-gramo']) sprite(ctx, 453, 140, 24, 32, q => { q.R(3, 22, 18, 10, '#7d4a34'); q.E(12, 21, 8, 2, '#17171d'); q.P([[11, 16], [1, 2], [18, 0], [15, 16]], '#d9a845'); q.E(10, 3, 8, 3, '#b88a30'); });
}

// đồ trang trí chương 5 (TT5-01…08)
function trinkets(ctx, has, name) {
  const p = pen(ctx);
  if (has.has('museum')) { sprite(ctx, 20, 98, 14, 14, q => { q.R(0, 0, 14, 14, '#d9a845'); q.E(7, 7, 4, 4, '#8f2f45'); }); if (name) { ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#4a2a20'; ctx.fillText(name, 69, 77, 50); } }
  if (has.has('spoons')) sprite(ctx, 88, 112, 24, 22, q => { q.R(0, 0, 24, 22, '#7d5a40'); q.R(2, 2, 20, 18, '#bcdde4'); [5, 11, 17].forEach(x => { q.E(x + 1, 7, 2, 3, '#8d97a8'); q.R(x, 9, 2, 9, '#8d97a8'); }); });
  if (has.has('stamps')) sprite(ctx, 142, 126, 20, 14, q => { [[0, 0, '#c4568a'], [10, 0, '#6fc3df'], [5, 7, '#e8d36a']].forEach(([x, y, c]) => { q.R(x, y, 9, 7, '#fbf9ee'); q.R(x + 2, y + 2, 5, 3, c); }); });
  if (has.has('note')) sprite(ctx, 112, 118, 9, 12, q => { q.R(0, 0, 9, 12, '#fbf9ee'); [3, 6, 9].forEach(y => q.R(1, y, 7, 1, '#8d97a8')); });
  if (has.has('phin')) sprite(ctx, 246, 174, 12, 14, q => { q.R(1, 0, 10, 2, '#8d97a8'); q.R(2, 2, 8, 6, '#c9ced6'); q.R(0, 8, 12, 1, '#8d97a8'); q.R(3, 9, 6, 5, '#6a4330'); });
  if (has.has('returned')) sprite(ctx, 200, 178, 18, 12, q => { q.R(0, 0, 18, 12, '#f4ecd4'); q.P([[0, 0], [18, 0], [9, 7]], '#ded1b6'); q.R(11, 6, 5, 4, '#b3262e'); });
  if (has.has('signpost')) sprite(ctx, 374, 130, 16, 40, q => { q.R(7, 4, 2, 36, '#7d5a40'); q.P([[0, 4], [12, 4], [16, 8], [12, 12], [0, 12]], '#e8d36a'); q.P([[16, 16], [4, 16], [0, 20], [4, 24], [16, 24]], '#6fc3df'); });
  if (has.has('horn')) sprite(ctx, 240, 66, 18, 28, q => { q.R(2, 6, 2, 22, '#5d6580'); q.P([[3, 6], [17, 0], [17, 14], [3, 10]], '#c9ced6'); });
}

// lớp đứng yên của chương 5. name = tên bảo tàng người chơi đặt
export function paintStatic5(ctx, built, { night = false, decor = new Set(), name = '' } = {}) {
  ctx.clearRect(0, 0, W, H);
  const p = pen(ctx);
  sky(p, night); ground(p);
  museum(ctx, built); customs(ctx, built); mapRoom(ctx, built); exhibit(ctx, built, night); trinkets(ctx, decor, name);
}
