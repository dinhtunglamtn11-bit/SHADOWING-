// Hình chương 6 (Cảng quốc tế): đêm sâu nhiều ánh đèn, rồi nắng sáng (do-hoa/06). Cảnh riêng 480×220.
import { W, H, OUT, pen, sprite, glow } from './art.js';

// khung chạm công trình nhỏ [x0, y0, x1, y1]; nhỏ đặt trước lớn
export const BOX = {
  'dp-log': [92, 148, 112, 172], 'dp-door': [64, 136, 86, 172], 'dp-desk': [30, 148, 62, 172], 'dp-case': [96, 112, 118, 146], 'dp-speakers': [24, 102, 62, 124], 'dp-mast': [68, 30, 92, 110],
  'qt-flags': [140, 94, 244, 112], 'qt-sign': [136, 130, 160, 160], 'qt-gate': [214, 128, 246, 166], 'qt-lights': [134, 192, 248, 200], 'qt-paint': [162, 182, 224, 190], 'qt-ext': [130, 166, 250, 200],
  'ds-lamp': [304, 110, 322, 124], 'ds-fountain': [348, 148, 374, 178], 'ds-board': [280, 118, 346, 140], 'ds-table': [270, 154, 340, 178], 'ds-glass': [264, 124, 280, 166], 'ds-arch': [256, 82, 368, 120],
  'dg-box': [450, 150, 468, 172], 'dg-pulley': [454, 60, 472, 142], 'dg-lamp': [416, 22, 436, 46], 'dg-glass': [408, 46, 444, 58], 'dg-rail': [400, 62, 452, 76], 'dg-stand': [408, 80, 444, 170],
};
export const ZONE = { dp: [14, 30, 124, 182], qt: [128, 94, 252, 202], ds: [254, 82, 376, 182], dg: [394, 20, 478, 174] };

function sky(p, night) {
  const cols = night ? ['#0d1028', '#151a38', '#1f2448', '#2e2c52', '#43355a'] : ['#8fc4ea', '#acd4ee', '#cfe4ee', '#f4e6c8', '#ffd9a0'];
  cols.forEach((c, i) => { p.R(0, i * 32, W, 32, c); if (i) p.D(0, i * 32 - 4, W, 4, c); });
  if (night) for (let i = 0; i < 40; i++) p.R((i * 97) % W, (i * 41) % 110, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#fff2c8');
  for (let x = 0; x < W; x++) { const h = 15 + Math.round(6 * Math.sin(x / 47) + 3 * Math.sin(x / 17)); p.R(x, 150 - h, 1, h + 12, night ? '#1d2140' : '#9ab4a4'); }
}
function ground(p, night) {
  p.R(0, 160, W, 60, night ? '#3a4256' : '#8e9a86'); p.R(0, 160, W, 3, night ? '#4e576e' : '#a8b49c');
  for (let y = 169; y < 220; y += 10) for (let x = (y % 4) * 6; x < W; x += 30) p.R(x, y, 20, 1, night ? '#323a4c' : '#7c8874');
}

function station(ctx, b, night) {
  const p = pen(ctx);
  sprite(ctx, 22, 118, 100, 52, q => { q.R(0, 0, 100, 52, '#7a6a8a'); q.P([[0, 1], [50, -9], [100, 1]], '#4f4268'); q.R(10, 12, 18, 12, night ? '#ffd25e' : '#cfe4ee'); q.R(78, 12, 12, 12, night ? '#ffd25e' : '#cfe4ee'); });
  if (b['dp-mast']) sprite(ctx, 68, 32, 24, 78, q => { q.L(12, 0, 3, 78, '#8d97a8'); q.L(12, 0, 21, 78, '#8d97a8'); for (let y = 14; y < 76; y += 12) q.R(12 - Math.round(y / 9), y, Math.round(y / 4.5) + 1, 2, '#c9ced6'); q.E(12, 3, 3, 3, '#ff5a4a'); });
  else sprite(ctx, 74, 92, 12, 18, q => { q.L(6, 0, 6, 18, '#8d97a8', 2); });
  if (b['dp-speakers']) [26, 44].forEach(x => sprite(ctx, x, 104, 16, 16, q => { q.R(0, 0, 16, 16, '#3d4256'); q.E(8, 8, 5, 5, '#c9ced6'); q.E(8, 8, 2, 2, OUT); }));
  if (b['dp-case']) sprite(ctx, 97, 114, 20, 30, q => { q.R(0, 0, 20, 30, '#5d6580'); [4, 12, 20].forEach(y => { q.R(3, y, 14, 5, '#2f3448'); q.R(5, y + 2, 2, 2, '#7fe0a8'); q.R(10, y + 2, 2, 2, '#ffc857'); }); });
  if (b['dp-desk']) sprite(ctx, 30, 150, 32, 20, q => { q.R(0, 8, 32, 4, '#a97650'); q.R(3, 12, 3, 8, '#623c2a'); q.R(26, 12, 3, 8, '#623c2a'); q.R(13, 0, 6, 6, '#8d97a8'); q.R(15, 6, 2, 3, '#3d4256'); });
  if (b['dp-door']) sprite(ctx, 65, 138, 20, 32, q => { q.R(0, 0, 20, 32, '#4a3a5a'); q.R(2, 2, 16, 30, '#8a6a9a'); q.E(10, 11, 5, 5, '#cfe4ee'); q.R(14, 19, 2, 3, '#ffd25e'); });
  if (b['dp-log']) sprite(ctx, 93, 150, 18, 22, q => { q.R(2, 10, 14, 12, '#623c2a'); q.P([[0, 4], [9, 6], [9, 12], [0, 10]], '#fbf3d9'); q.P([[9, 6], [18, 4], [18, 10], [9, 12]], '#f4efdc'); });
}

function runway(ctx, b, night) {
  const p = pen(ctx);
  p.P([[150, 166], [228, 166], [250, 200], [130, 200]], night ? '#242b3c' : '#6a7080');
  if (b['qt-ext']) p.P([[136, 166], [150, 166], [130, 200], [118, 200]], night ? '#2c344a' : '#7a8090'), p.P([[228, 166], [242, 166], [262, 200], [250, 200]], night ? '#2c344a' : '#7a8090');
  if (b['qt-paint']) for (let y = 168; y < 198; y += 10) p.R(188, y, 4, 6, '#f4efdc');
  if (b['qt-lights']) for (let i = 0; i < 7; i++) { const x = 136 + i * 18; p.R(x, 195, 4, 4, '#ffd25e'); if (night) glow(ctx, x + 2, 196, 7, 6, .25); }
  if (b['qt-sign']) sprite(ctx, 137, 132, 22, 30, q => { q.R(10, 10, 2, 20, '#8d97a8'); q.R(0, 0, 22, 12, '#2f6a58'); q.R(3, 3, 14, 2, '#fff'); q.R(3, 7, 10, 2, '#fff'); });
  if (b['qt-gate']) sprite(ctx, 215, 130, 30, 34, q => { q.R(0, 0, 30, 5, '#b3262e'); q.R(2, 5, 3, 29, '#8d97a8'); q.R(25, 5, 3, 29, '#8d97a8'); q.R(8, 9, 14, 8, '#f4efdc'); });
  if (b['qt-flags']) { p.R(140, 96, 104, 1, '#c9ced6'); ['#b3262e', '#4a74bd', '#e8c24a', '#4f8a6a', '#c4568a', '#6fc3df', '#e87a3a'].forEach((c, i) => p.P([[144 + i * 14, 97], [154 + i * 14, 97], [149 + i * 14, 108]], c)); }
}

function hall(ctx, b, night) {
  const p = pen(ctx);
  p.R(258, 166, 108, 6, '#7a7488');
  if (b['ds-arch']) sprite(ctx, 258, 84, 108, 84, q => { q.R(0, 24, 8, 60, '#d9cba4'); q.R(100, 24, 8, 60, '#d9cba4'); for (let a = 0; a <= 20; a++) { const t = Math.PI * a / 20; q.R(Math.round(52 - Math.cos(t) * 50), Math.round(30 - Math.sin(t) * 28), 6, 6, a % 2 ? '#c9b88a' : '#d9cba4'); } q.R(0, 30, 108, 4, '#c9b88a'); });
  if (b['ds-glass']) sprite(ctx, 266, 126, 12, 40, q => { q.R(0, 0, 12, 40, '#8d97a8'); q.R(2, 2, 8, 36, night ? '#ffe2a0' : '#bfe0ee'); q.R(5, 2, 1, 36, '#8d97a8'); });
  if (b['ds-board']) sprite(ctx, 282, 120, 62, 18, q => { q.R(0, 0, 62, 18, '#17171d'); [3, 8, 13].forEach(y => { q.R(3, y, 20, 2, '#ffc857'); q.R(28, y, 14, 2, '#7fe0a8'); q.R(46, y, 12, 2, '#fff'); }); });
  if (b['ds-lamp']) { sprite(ctx, 304, 108, 18, 12, q => { q.R(8, 0, 2, 4, '#8d97a8'); q.R(2, 4, 14, 2, '#d9a845'); [2, 8, 14].forEach(x => q.R(x, 6, 2, 4, '#fff2b8')); }); glow(ctx, 313, 122, 22, 16, night ? .22 : .1); }
  if (b['ds-table']) sprite(ctx, 270, 156, 70, 22, q => { q.R(0, 6, 70, 6, '#f4ecd4'); q.R(4, 12, 4, 10, '#8a5a3c'); q.R(62, 12, 4, 10, '#8a5a3c'); [6, 20, 48, 60].forEach((x, i) => { q.E(x + 3, 4, 4, 2, ['#e87a3a', '#8fb07a', '#c4568a', '#d9a845'][i]); }); q.R(32, 0, 10, 6, '#5d6580'); q.R(35, -1, 4, 2, '#3d4256'); });
  if (b['ds-fountain']) sprite(ctx, 348, 150, 26, 28, q => { q.R(1, 20, 24, 7, '#c9c4b4'); q.R(3, 18, 20, 3, '#6fc3df'); q.R(11, 8, 4, 12, '#c9c4b4'); q.E(13, 8, 6, 2, '#e8e4d8'); q.L(13, 7, 6, 15, '#bfe0ee'); q.L(13, 7, 20, 15, '#bfe0ee'); q.L(13, 1, 13, 7, '#bfe0ee'); });
}

function tower(ctx, b, night) {
  const p = pen(ctx);
  sprite(ctx, 408, 70, 36, 102, q => { q.P([[6, 0], [30, 0], [36, 102], [0, 102]], '#a89a8a'); for (let y = 14; y < 96; y += 22) q.R(15, y, 6, 9, night ? '#ffd25e' : '#4a5a7a'); q.R(2, 0, 32, 5, '#7a6a5a'); });
  if (b['dg-rail']) sprite(ctx, 401, 62, 50, 13, q => { q.R(0, 0, 50, 2, '#c9ced6'); for (let x = 0; x < 50; x += 7) q.R(x, 0, 2, 12, '#8d97a8'); q.R(0, 11, 50, 2, '#8d97a8'); });
  if (b['dg-stand']) sprite(ctx, 416, 46, 20, 24, q => { q.L(2, 24, 10, 2, '#5d6580', 2); q.L(18, 24, 10, 2, '#5d6580', 2); q.R(2, 0, 16, 3, '#8d97a8'); });
  if (b['dg-lamp']) { glow(ctx, 426, 36, night ? 60 : 24, night ? 40 : 18, night ? .2 : .12); sprite(ctx, 418, 24, 16, 22, q => { q.R(5, 0, 6, 2, '#8d97a8'); q.R(3, 3, 10, 3, '#b3262e'); q.E(8, 11, 5, 6, '#c9d6da'); q.P([[8, 7], [11, 12], [8, 15], [5, 12]], '#ffb347'); q.R(3, 17, 10, 4, '#b3262e'); }); }
  if (b['dg-glass']) sprite(ctx, 409, 22, 34, 36, q => { q.P([[2, 6], [17, -2], [32, 6]], '#7a6a5a'); q.R(2, 6, 2, 30, '#bfe0ee'); q.R(30, 6, 2, 30, '#bfe0ee'); });
  if (b['dg-pulley']) sprite(ctx, 454, 62, 18, 80, q => { q.R(0, 0, 16, 3, '#7d5a40'); q.E(14, 6, 4, 4, '#8d97a8'); q.R(14, 8, 1, 66, '#c9b88a'); q.R(10, 72, 9, 7, '#8a5a3c'); });
  if (b['dg-box']) sprite(ctx, 451, 154, 18, 18, q => { q.R(0, 6, 18, 12, '#9a96a8'); q.R(0, 4, 18, 4, '#b8b4c4'); q.R(5, 11, 8, 4, '#b3262e'); });
}

// đồ trang trí chương 6 (TT6-01…08)
function trinkets(ctx, has, flags) {
  const p = pen(ctx);
  if (has.has('radioplate')) sprite(ctx, 34, 128, 28, 9, q => { q.R(0, 0, 28, 9, '#d9a845'); q.R(3, 3, 22, 3, '#f4efdc'); });
  if (has.has('avstamp')) sprite(ctx, 246, 112, 18, 20, q => { q.R(0, 0, 18, 20, '#fbf9ee'); q.R(2, 2, 14, 16, '#4a74bd'); q.P([[4, 11], [14, 6], [11, 13], [8, 11]], '#fff'); });
  if (has.has('speaker')) sprite(ctx, 112, 156, 14, 14, q => { q.P([[2, 5], [12, 0], [12, 12], [2, 8]], '#c9ced6'); q.R(3, 8, 3, 6, '#5d6580'); });
  if (has.has('flags')) { const n = Math.min(14, Math.max(1, flags)); p.R(130, 82, 126, 1, '#c9ced6'); for (let i = 0; i < n; i++) p.R(132 + i * 9, 83, 6, 7, ['#b3262e', '#4a74bd', '#e8c24a', '#4f8a6a', '#c4568a'][i % 5]); }
  if (has.has('menu')) sprite(ctx, 342, 150, 12, 20, q => { q.R(0, 0, 12, 14, '#3d2a20'); [3, 6, 9].forEach(y => q.R(2, y, 8, 1, '#f4efdc')); q.R(5, 14, 2, 6, '#7d5a40'); });
  if (has.has('trellis')) sprite(ctx, 372, 120, 20, 46, q => { [3, 10, 17].forEach(x => q.R(x, 0, 1, 46, '#7d5a40')); [8, 20, 32].forEach(y => q.R(0, y, 20, 1, '#7d5a40')); [[3, 6], [12, 15], [6, 28], [15, 34]].forEach(([x, y], i) => q.E(x, y, 3, 3, i % 2 ? '#e8c24a' : '#c4568a')); });
  if (has.has('lampstand')) sprite(ctx, 392, 140, 12, 32, q => { q.R(5, 6, 2, 24, '#8d97a8'); q.R(2, 29, 8, 3, '#5d6580'); q.R(3, 0, 6, 7, '#ffd25e'); });
  if (has.has('banner')) sprite(ctx, 262, 60, 100, 18, q => { q.R(0, 0, 100, 16, '#f4efdc'); q.R(0, 0, 4, 18, '#b3262e'); q.R(96, 0, 4, 18, '#b3262e'); for (let i = 0; i < 12; i++) q.L(8 + i * 7, 11 + (i % 3), 13 + i * 7, 7 + (i % 2), '#2f4a7a'); });
}

// lớp đứng yên của chương 6. flags = số nước đã mở trong Passport
export function paintStatic6(ctx, built, { night = false, decor = new Set(), flags = 0 } = {}) {
  ctx.clearRect(0, 0, W, H);
  const p = pen(ctx);
  sky(p, night); ground(p, night);
  station(ctx, built, night); runway(ctx, built, night); hall(ctx, built, night); tower(ctx, built, night); trinkets(ctx, decor, flags);
}
