// Hình chương 4 (Phi hành đoàn): xanh thép, trắng sương, đèn hiệu đỏ và xanh (do-hoa/04). Cảnh riêng 480×220.
import { W, H, OUT, pen, sprite, glow } from './art.js';

// khung chạm công trình nhỏ [x0, y0, x1, y1]; nhỏ đặt trước lớn
export const BOX = {
  'hv-sign': [38, 78, 96, 92], 'hv-cockpit': [86, 140, 116, 172], 'hv-model': [62, 126, 84, 142], 'hv-board': [22, 104, 62, 130], 'hv-shelf': [92, 104, 114, 136], 'hv-desk': [20, 144, 72, 172],
  'nc-tools': [132, 148, 162, 170], 'nc-rack': [246, 116, 270, 170], 'nc-ladder': [166, 124, 184, 170], 'nc-paint': [186, 128, 244, 168], 'nc-door': [124, 96, 150, 146], 'nc-roof': [122, 62, 278, 96],
  'cd-switch': [316, 152, 330, 170], 'cd-hood': [292, 40, 324, 52], 'cd-lamps': [296, 52, 320, 86], 'cd-stair': [286, 100, 300, 166], 'cd-post': [300, 86, 316, 160], 'cd-base': [292, 160, 324, 176],
  'cb-prop': [452, 124, 468, 168], 'cb-seat': [404, 124, 422, 140], 'cb-stair': [378, 144, 398, 172], 'cb-fuel': [336, 142, 358, 172], 'cb-tire': [408, 166, 450, 182], 'cb-lights': [334, 188, 478, 202],
};
export const ZONE = { hv: [14, 66, 120, 178], nc: [122, 60, 282, 178], cd: [284, 38, 332, 178], cb: [334, 100, 480, 204] };

function sky(p, night) {
  const cols = night ? ['#141b30', '#1d2842', '#2a3856', '#3d4d68', '#55657a'] : ['#7f9cbc', '#9ab2c8', '#b4c6d2', '#ccd8dc', '#dfe6e6'];
  cols.forEach((c, i) => { p.R(0, i * 32, W, 32, c); if (i) p.D(0, i * 32 - 4, W, 4, c); });
  if (night) [[22, 14], [78, 30], [142, 12], [214, 36], [262, 14], [350, 22], [394, 48], [440, 16], [468, 54]].forEach(([x, y], i) => p.R(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#e8ecff'));
  for (let x = 0; x < W; x++) { const h = 16 + Math.round(5 * Math.sin(x / 33) + 4 * Math.sin(x / 71)); p.R(x, 150 - h, 1, h + 12, night ? '#1f2a40' : '#7d93a6'); }
}
function ground(p) {
  p.R(0, 160, W, 60, '#5c6a70'); p.R(0, 160, W, 3, '#7a8a90');
  for (let y = 170; y < 186; y += 8) for (let x = (y % 4) * 5; x < 330; x += 26) p.R(x, y, 12, 1, '#4c5a60');
  p.R(0, 186, W, 22, '#464c58'); for (let x = 8; x < W; x += 34) p.R(x, 196, 18, 2, '#e0e4e8'); // đường băng
}

function academy(ctx, b) {
  const p = pen(ctx);
  sprite(ctx, 16, 94, 102, 80, q => { q.R(0, 0, 102, 78, '#8396a4'); for (let x = 6; x < 100; x += 10) q.R(x, 0, 1, 78, '#6f828f'); q.R(4, 8, 94, 70, '#3a4452'); q.P([[0, 0], [51, -12], [102, 0]], '#4a5a6a'); });
  p.P([[12, 96], [67, 76], [122, 96]], '#52646f');
  if (b['hv-board']) sprite(ctx, 22, 104, 40, 26, q => { q.R(0, 0, 40, 26, '#9c7a4a'); q.R(2, 2, 36, 22, '#2f5a48'); q.L(6, 18, 18, 8, '#e8ecee'); q.L(18, 8, 32, 14, '#e8ecee'); q.E(33, 14, 2, 2, '#ffd25e'); });
  if (b['hv-shelf']) sprite(ctx, 93, 106, 21, 32, q => { q.R(0, 0, 21, 32, '#7d5a40'); [3, 13, 23].forEach(y => { q.R(2, y, 17, 7, '#3d2c24'); ['#c4604a', '#6fc3df', '#e8d36a', '#78aa5c', '#e8ecee'].forEach((c, i) => q.R(3 + i * 3, y + 1, 2, 6, c)); }); });
  if (b['hv-desk']) sprite(ctx, 22, 148, 50, 24, q => { [0, 27].forEach(x => { q.R(x, 6, 22, 4, '#b87d52'); q.R(x + 2, 10, 3, 14, '#623c2a'); q.R(x + 17, 10, 3, 14, '#623c2a'); q.R(x + 7, 2, 9, 4, '#f4efdc'); q.R(x + 6, 17, 10, 3, '#8a5a3c'); }); });
  if (b['hv-model']) sprite(ctx, 62, 126, 24, 18, q => { q.R(11, 11, 2, 5, '#7d5a40'); q.R(7, 15, 10, 2, '#7d5a40'); q.E(12, 8, 10, 3, '#d3503e'); q.R(9, 2, 6, 14 - 8, '#f4efdc'); q.R(1, 4, 3, 5, '#d3503e'); q.R(22, 4, 1, 9, '#3d4256'); });
  if (b['hv-cockpit']) sprite(ctx, 86, 142, 30, 30, q => { q.P([[2, 28], [0, 12], [8, 2], [22, 2], [30, 12], [28, 28]], '#c9ced6'); q.P([[4, 12], [10, 5], [20, 5], [26, 12]], '#8fb8d0'); q.R(7, 16, 16, 7, '#3d4256'); q.E(11, 19, 2, 2, '#7fe0a8'); q.E(19, 19, 2, 2, '#ffd25e'); q.L(15, 23, 15, 29, OUT, 2); });
  if (b['hv-sign']) sprite(ctx, 40, 78, 56, 14, q => { q.R(0, 0, 56, 13, '#e8ecee'); q.R(0, 0, 56, 3, '#4a6a8a'); [8, 16, 24, 32, 40].forEach(x => q.R(x, 6, 6, 4, '#2f4a6a')); q.P([[2, 8], [6, 5], [6, 11]], '#b3262e'); });
}

// máy bay dùng chung cho nhà chứa và đầu đường băng
function plane(ctx, x, y, painted) {
  sprite(ctx, x, y, 60, 36, q => {
    const body = painted ? '#e8ecee' : '#9a9486', trim = painted ? '#b3262e' : '#7d766a';
    q.P([[2, 18], [10, 12], [46, 12], [58, 18], [46, 24], [10, 24]], body); q.P([[2, 18], [2, 4], [12, 12]], trim);
    q.P([[22, 18], [38, 18], [30, 32], [20, 32]], trim); q.P([[40, 12], [36, 8], [48, 8], [50, 13]], '#8fb8d0');
    q.R(12, 17, 32, 2, trim); q.E(26, 33, 3, 3, '#24242c'); q.E(46, 28, 3, 3, '#24242c'); q.L(40, 24, 46, 28, '#5d6580', 2);
  });
}
function hangar(ctx, b) {
  const p = pen(ctx);
  p.R(126, 92, 150, 78, '#2c3442'); for (let x = 138; x < 270; x += 22) p.R(x, 92, 2, 78, '#3a4454');
  p.R(122, 92, 5, 80, '#7a8a96'); p.R(275, 92, 5, 80, '#7a8a96');
  if (b['nc-roof']) sprite(ctx, 122, 62, 156, 32, q => { q.P([[0, 31], [30, 6], [78, 0], [126, 6], [156, 31]], '#6d8294'); for (let x = 20; x < 140; x += 16) q.L(x, 10, x, 30, '#8398a8'); q.R(0, 29, 156, 3, '#4a5c6c'); });
  else { p.L(124, 92, 170, 70, '#5d6a74', 3); p.L(214, 66, 278, 92, '#5d6a74', 3); p.L(170, 70, 190, 84, '#5d6a74', 3); }
  if (b['nc-paint']) plane(ctx, 186, 130, true);
  else sprite(ctx, 186, 134, 60, 32, q => { q.P([[2, 30], [10, 12], [30, 6], [50, 14], [58, 30]], '#8a8272'); q.L(14, 16, 30, 28, '#6e675a'); q.L(36, 10, 46, 28, '#6e675a'); });
  if (b['nc-door']) sprite(ctx, 126, 96, 22, 76, q => { q.R(0, 0, 22, 76, '#9aacb8'); for (let y = 4; y < 74; y += 8) q.R(2, y, 18, 2, '#7a8c9a'); q.R(16, 36, 3, 8, '#3d4256'); });
  if (b['nc-tools']) sprite(ctx, 134, 150, 28, 20, q => { q.R(0, 6, 28, 4, '#b87d52'); q.R(2, 10, 3, 10, '#623c2a'); q.R(23, 10, 3, 10, '#623c2a'); q.R(5, 1, 8, 5, '#c4604a'); q.L(17, 5, 23, 0, '#c9ced6', 2); });
  if (b['nc-rack']) sprite(ctx, 248, 118, 22, 52, q => { q.R(0, 0, 2, 52, '#8d97a8'); q.R(20, 0, 2, 52, '#8d97a8'); [10, 28, 46].forEach(y => q.R(0, y, 22, 3, '#8d97a8')); q.E(7, 5, 4, 4, '#3d4256'); q.R(12, 3, 7, 7, '#a97650'); q.R(4, 20, 8, 8, '#6a7a52'); q.E(15, 39, 5, 5, '#c9ced6'); });
  if (b['nc-ladder']) sprite(ctx, 166, 126, 18, 44, q => { q.L(2, 44, 7, 0, '#c9a45c', 2); q.L(16, 44, 11, 0, '#c9a45c', 2); for (let y = 6; y < 42; y += 8) q.R(5, y, 9, 2, '#9c7a40'); q.R(4, 0, 11, 3, '#d3503e'); });
}

function lamppost(ctx, b, night) {
  const p = pen(ctx);
  if (b['cd-base']) sprite(ctx, 294, 160, 30, 16, q => { q.P([[0, 15], [6, 2], [22, 2], [28, 15]], '#8a929a'); q.R(5, 0, 18, 3, '#b0b8c0'); }); else p.R(296, 170, 26, 5, '#3d4648');
  if (b['cd-post']) sprite(ctx, 303, 84, 12, 78, q => { q.R(2, 0, 7, 78, '#5d6580'); q.R(2, 0, 2, 78, '#7d869c'); [18, 38, 58].forEach(y => q.R(0, y, 11, 2, '#3d4256')); });
  if (b['cd-stair']) sprite(ctx, 287, 102, 14, 66, q => { q.R(2, 0, 2, 66, '#c9ced6'); q.R(10, 0, 2, 66, '#c9ced6'); for (let y = 4; y < 64; y += 8) q.R(2, y, 10, 2, '#9aa4bd'); });
  if (b['cd-lamps']) sprite(ctx, 300, 54, 18, 32, q => { ['#f4f6ff', '#5fd08a', '#e0524a'].forEach((c, i) => { q.R(3, i * 11, 12, 10, '#2b3040'); q.E(9, i * 11 + 5, 4, 4, c); }); });
  if (b['cd-hood']) sprite(ctx, 295, 42, 28, 12, q => { q.P([[0, 11], [14, 0], [28, 11]], '#8f3f35'); q.R(0, 10, 28, 2, '#6d2d27'); });
  if (b['cd-switch']) sprite(ctx, 318, 154, 11, 17, q => { q.R(4, 9, 3, 8, '#5d6580'); q.R(0, 0, 11, 11, '#c9ced6'); q.L(5, 6, 9, 2, '#b3262e', 2); });
  if (b['cd-lamps']) [['#fff', 59], ['#7fe0a8', 70], ['#ff8a7a', 81]].forEach(([, y]) => glow(ctx, 309, y, 12, 8, night ? .22 : .07));
}

function flight(ctx, b, night) {
  const p = pen(ctx);
  plane(ctx, 398, 134, true);
  if (b['cb-fuel']) sprite(ctx, 337, 144, 22, 28, q => { q.R(2, 8, 15, 20, '#b3262e'); q.R(2, 8, 4, 20, '#d3503e'); q.R(5, 3, 9, 5, '#8d97a8'); q.R(6, 16, 7, 6, '#ffd25e'); q.L(15, 6, 21, 18, '#24242c', 2); });
  if (b['cb-tire']) [412, 440].forEach(x => sprite(ctx, x, 167, 14, 14, q => { q.E(7, 7, 6, 6, '#17171d'); q.E(7, 7, 3, 3, '#c9ced6'); }));
  if (b['cb-prop']) sprite(ctx, 454, 128, 12, 40, q => { q.P([[3, 0], [8, 0], [7, 19], [5, 19]], '#c9a45c'); q.P([[5, 21], [7, 21], [9, 39], [4, 39]], '#c9a45c'); q.E(6, 20, 3, 3, '#5d6580'); });
  if (b['cb-seat']) sprite(ctx, 405, 126, 16, 15, q => { q.R(2, 0, 5, 13, '#8f3f35'); q.R(2, 9, 13, 5, '#b4554a'); q.R(13, 13, 2, 2, '#3d4256'); });
  if (b['cb-stair']) sprite(ctx, 378, 146, 22, 28, q => { for (let i = 0; i < 4; i++) q.R(i * 5, 21 - i * 6, 8, 3, '#c9ced6'); q.L(2, 26, 20, 5, '#8d97a8', 2); q.R(0, 24, 4, 4, '#24242c'); });
  if (b['cb-lights']) for (let x = 338; x < 478; x += 14) { p.R(x, 190, 3, 5, '#8d97a8'); p.R(x, 188, 3, 3, '#ffd25e'); glow(ctx, x + 1, 189, 6, 5, night ? .28 : .1); }
}

// đồ trang trí chương 4 (TT4-01…08)
const UNI = ['#3f6a9a', '#8f2f45', '#4f7a4a'];
function trinkets(ctx, has, uni) {
  const p = pen(ctx);
  if (has.has('uniform')) sprite(ctx, 74, 108, 14, 18, q => { const c = UNI[uni] || UNI[0]; q.R(6, 0, 2, 3, '#8d97a8'); q.P([[1, 5], [7, 3], [13, 5], [11, 17], [3, 17]], c); q.R(6, 6, 2, 9, '#ffd25e'); });
  if (has.has('bolts')) sprite(ctx, 232, 172, 16, 13, q => { q.R(5, 4, 6, 7, '#8d97a8'); q.E(8, 3, 3, 3, '#c9ced6'); q.E(3, 11, 2, 2, '#c9ced6'); q.E(13, 11, 2, 2, '#c9ced6'); });
  if (has.has('speaker')) sprite(ctx, 270, 98, 16, 13, q => { q.P([[2, 4], [13, 0], [13, 12], [2, 8]], '#e8d36a'); q.R(0, 4, 3, 5, '#7d5a40'); });
  if (has.has('clouds')) sprite(ctx, 20, 80, 18, 14, q => { q.R(0, 0, 18, 14, '#7d5a40'); q.R(2, 2, 14, 10, '#8fb8d0'); q.E(7, 8, 4, 2, '#fff'); q.E(11, 6, 3, 2, '#fff'); });
  if (has.has('tray')) sprite(ctx, 106, 176, 20, 9, q => { q.R(0, 4, 20, 4, '#c9ced6'); q.E(6, 3, 4, 2, '#e8c98a'); q.R(12, 1, 5, 3, '#c4604a'); });
  if (has.has('pipevase')) sprite(ctx, 120, 152, 11, 20, q => { q.R(3, 9, 5, 11, '#8a6a56'); q.R(1, 18, 9, 2, '#6d5242'); [[1, 2, '#e8d36a'], [4, 0, '#f4efdc'], [7, 3, '#c4568a']].forEach(([x, y, c]) => { q.L(5, 9, x + 1, y + 2, '#5f8f4a'); q.R(x, y, 3, 3, c); }); });
  if (has.has('handle')) sprite(ctx, 218, 112, 16, 16, q => { q.E(8, 8, 7, 7, '#c4604a'); q.E(8, 8, 4, 4, '#e8dcc4'); q.L(8, 8, 15, 2, '#3d4256', 2); q.R(5, 7, 6, 2, OUT); });
  if (has.has('crewpic')) sprite(ctx, 188, 100, 24, 18, q => { q.R(0, 0, 24, 18, '#8a5a3c'); q.R(2, 2, 20, 14, '#fbf9ee'); [5, 10, 15, 19].forEach((x, i) => { q.E(x, 8, 2, 2, ['#e8924a', '#6f6a66', '#c4476e', '#3d6bb0'][i]); q.R(x - 1, 10, 3, 4, '#5d6580'); }); });
}

// lớp đứng yên của chương 4. uni = màu đồng phục đã chọn
export function paintStatic4(ctx, built, { night = false, decor = new Set(), uni = 0 } = {}) {
  ctx.clearRect(0, 0, W, H);
  const p = pen(ctx);
  sky(p, night); ground(p);
  academy(ctx, built); hangar(ctx, built); lamppost(ctx, built, night); flight(ctx, built, night); trinkets(ctx, decor, uni);
}
