// Hình chương 3 (Phố sân bay): nâu cà phê, đỏ gạch, vàng dây đèn (do-hoa/03). Cảnh riêng 480×220, không đụng hình hai chương trước.
import { W, H, OUT, pen, sprite, glow } from './art.js';

// khung chạm công trình nhỏ [x0, y0, x1, y1]; nhỏ đặt trước lớn
export const BOX = {
  'cf-sign': [56, 72, 112, 86], 'cf-table': [34, 118, 76, 148], 'cf-machine': [108, 118, 126, 134], 'cf-bar': [84, 134, 134, 150], 'cf-porch': [22, 156, 146, 174], 'cf-roof': [20, 56, 148, 90],
  'ph-well': [266, 136, 292, 170], 'ph-music': [238, 140, 264, 170], 'ph-flower': [198, 140, 236, 170], 'ph-kitchen': [156, 116, 198, 168], 'ph-bakery': [260, 92, 296, 134], 'ph-inn': [200, 58, 258, 136],
  'gd-mail': [352, 134, 366, 170], 'gd-shelf': [366, 140, 380, 170], 'gd-lamp': [300, 86, 316, 170], 'gd-bench': [316, 150, 350, 170], 'gd-tree': [318, 80, 362, 146], 'gd-walk': [150, 174, 380, 188],
  'hc-flags': [384, 60, 478, 76], 'hc-lights': [140, 36, 478, 58], 'hc-gate': [382, 78, 478, 112], 'hc-food': [382, 118, 420, 170], 'hc-game': [422, 118, 458, 170], 'hc-stage': [404, 172, 478, 196],
};
export const ZONE = { cf: [18, 56, 150, 178], ph: [152, 58, 298, 176], gd: [298, 80, 380, 190], hc: [380, 56, 480, 198] };
export const WINDOWS = [[204, 78], [222, 78], [240, 78], [204, 96], [222, 96], [240, 96], [204, 114], [240, 114], [266, 106], [284, 106], [162, 128], [182, 128]]; // mỗi từ mới thêm vào là một ô đèn

function sky(p, night) {
  const cols = night ? ['#241a30', '#33223a', '#472d40', '#62383f', '#7d4a40'] : ['#8fa9c4', '#a9bccb', '#c9c9c2', '#e4cfae', '#f0c795'];
  cols.forEach((c, i) => { p.R(0, i * 32, W, 32, c); if (i) p.D(0, i * 32 - 4, W, 4, c); });
  if (night) [[18, 16], [70, 34], [150, 10], [206, 40], [300, 18], [352, 40], [430, 12], [462, 36], [258, 8]].forEach(([x, y], i) => p.R(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#fff2c8'));
  else p.E(40, 26, 11, 11, '#ffe3a0');
  for (let x = 0; x < W; x++) { const h = 14 + Math.round(6 * Math.sin(x / 41) + 3 * Math.sin(x / 13)); p.R(x, 150 - h, 1, h + 12, night ? '#3a2834' : '#9a7a68'); }
}
function ground(p, walk) {
  p.R(0, 160, W, 60, '#7a5a46'); p.R(0, 160, W, 3, '#96725a');
  for (let y = 168; y < 220; y += 9) for (let x = (y % 2 ? 0 : 9); x < W; x += 18) p.R(x, y, 14, 1, '#684a39');
  if (walk) { p.R(150, 174, 230, 14, '#b9a48a'); for (let x = 150; x < 380; x += 16) p.R(x, 174, 1, 14, '#96846e'); p.R(150, 174, 230, 2, '#cfbca2'); }
}

function cafe(ctx, b, name) {
  const p = pen(ctx);
  sprite(ctx, 26, 88, 116, 78, q => { // thân quán
    q.R(0, 0, 116, 76, '#a4654a'); q.R(0, 0, 6, 76, '#b87a5c'); for (let y = 8; y < 72; y += 9) q.R(0, y, 116, 1, '#8c523c');
    q.R(8, 20, 48, 40, '#3a2a30'); q.R(62, 22, 48, 54, '#52362e');
  });
  if (b['cf-roof']) sprite(ctx, 20, 60, 128, 30, q => { q.P([[0, 28], [18, 0], [110, 0], [128, 28]], '#8f3f35'); for (let x = 14; x < 116; x += 12) q.L(x, 2, x - 7, 26, '#a8554a'); q.R(0, 26, 128, 3, '#6d2d27'); });
  else { p.L(26, 88, 62, 68, '#6a4a36', 3); p.L(62, 68, 92, 90, '#6a4a36', 3); p.L(92, 90, 140, 78, '#6a4a36', 3); p.P([[100, 88], [118, 74], [140, 88]], '#8f3f35'); }
  if (b['cf-sign']) { sprite(ctx, 58, 72, 52, 13, q => { q.R(0, 0, 52, 13, '#e8c98a'); q.R(0, 0, 52, 2, '#c9a45c'); if (!name) [6, 14, 22, 30, 38].forEach(x => q.R(x, 5, 6, 3, '#6a4330')); }); if (name) { ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#4a2a20'; ctx.fillText(name, 84, 81, 48); } }
  if (b['cf-table']) sprite(ctx, 36, 122, 38, 28, q => { q.R(7, 12, 24, 3, '#b87d52'); q.R(17, 15, 3, 12, '#623c2a'); [2, 28].forEach((x, i) => { q.R(x + (i ? 5 : 0), 4, 2, 22, '#7d5a40'); q.R(x, 16, 7, 2, '#7d5a40'); }); [11, 22].forEach(x => { q.R(x, 7, 5, 5, '#fbf3d9'); q.R(x + 1, 8, 3, 1, '#6a4330'); }); });
  if (b['cf-bar']) { p.R(86, 138, 46, 4, '#d9a86c'); p.R(88, 142, 42, 12, '#7d4a34'); [96, 110, 124].forEach(x => p.R(x, 142, 1, 12, '#5f3526')); }
  if (b['cf-machine']) sprite(ctx, 109, 122, 16, 15, q => { q.R(0, 0, 16, 11, '#c9ced6'); q.R(2, 2, 12, 3, '#8d97a8'); q.E(4, 7, 2, 2, '#b3262e'); q.R(9, 11, 5, 4, '#fbf3d9'); q.R(0, 11, 3, 4, '#6b6f86'); });
  if (b['cf-porch']) { p.R(20, 164, 130, 6, '#9c633f'); p.R(20, 164, 130, 2, '#b87d52'); for (let x = 24; x < 146; x += 18) p.R(x, 170, 3, 5, '#623c2a'); [[30, 150], [128, 150]].forEach(([x, y]) => sprite(ctx, x, y, 12, 14, q => { q.R(0, 0, 3, 14, '#7d5a40'); q.R(0, 7, 12, 3, '#b87d52'); q.R(9, 10, 2, 4, '#7d5a40'); })); }
}

function house(ctx, x, y, w, h, wall, roof) { sprite(ctx, x, y, w, h, q => { q.R(2, 10, w - 4, h - 10, wall); q.P([[0, 11], [w / 2, 0], [w, 11]], roof); q.R(2, 10, 4, h - 10, 'rgba(255,255,255,.12)'); }); }
function street(ctx, b) {
  const p = pen(ctx);
  const rubble = (x, y) => sprite(ctx, x, y, 34, 14, q => { q.P([[0, 14], [8, 4], [14, 9], [22, 1], [34, 14]], '#8a6a56'); q.R(6, 10, 9, 4, '#a98570'); });
  if (b['ph-inn']) { house(ctx, 198, 60, 60, 108, '#c98f6a', '#7a3d34'); p.R(220, 142, 16, 26, '#5f3d2b'); WINDOWS.slice(0, 8).forEach(([x, y]) => p.R(x, y, 9, 10, '#3a2a30')); } else rubble(212, 154);
  if (b['ph-bakery']) { house(ctx, 258, 92, 40, 44, '#e0c08a', '#9a5a3a'); WINDOWS.slice(8, 10).forEach(([x, y]) => p.R(x, y, 9, 10, '#3a2a30')); sprite(ctx, 268, 122, 18, 8, q => { q.E(9, 4, 8, 3, '#d9a05a'); [5, 9, 13].forEach(x => q.R(x, 2, 1, 4, '#a9743a')); }); }
  if (b['ph-kitchen']) { house(ctx, 154, 106, 46, 62, '#b4705a', '#6d3a30'); WINDOWS.slice(10).forEach(([x, y]) => p.R(x, y, 9, 10, '#3a2a30')); p.R(188, 96, 7, 16, '#5d5258'); sprite(ctx, 164, 146, 28, 20, q => { q.R(0, 12, 28, 8, '#4a3a38'); q.R(7, 3, 14, 10, '#6b6f86'); q.R(5, 3, 18, 2, '#8d97a8'); q.R(11, 14, 6, 4, '#ff8f3a'); }); } else rubble(158, 154);
  if (b['ph-flower']) { sprite(ctx, 198, 144, 38, 26, q => { q.R(0, 14, 38, 3, '#9c633f'); q.R(2, 17, 3, 9, '#623c2a'); q.R(33, 17, 3, 9, '#623c2a'); [5, 17, 29].forEach((x, i) => { q.E(x + 2, 11, 6, 3, '#7d8a98'); ['#e8d36a', '#f4efdc', '#c4568a'].forEach((c, j) => q.E(x - 2 + j * 4, 4 + (i + j) % 3 * 2, 2, 2, c)); }); }); }
  if (b['ph-music']) sprite(ctx, 240, 142, 24, 28, q => { q.R(3, 18, 18, 4, '#b87d52'); q.R(5, 22, 3, 6, '#623c2a'); q.R(16, 22, 3, 6, '#623c2a'); q.E(9, 13, 5, 5, '#c98a2e'); q.L(11, 11, 21, 1, '#623c2a', 2); });
  if (b['ph-well']) sprite(ctx, 266, 138, 26, 32, q => { q.R(3, 20, 20, 12, '#9a8a84'); for (let x = 5; x < 22; x += 6) q.R(x, 24, 1, 8, '#776a66'); q.R(1, 18, 24, 3, '#b5a59e'); q.R(5, 4, 2, 15, '#7d5a40'); q.R(19, 4, 2, 15, '#7d5a40'); q.P([[1, 6], [13, 0], [25, 6]], '#8f3f35'); });
}

function walkway(ctx, b) {
  const p = pen(ctx);
  if (b['gd-tree']) sprite(ctx, 318, 80, 46, 90, q => { q.R(20, 48, 7, 42, '#6a4a36'); q.E(23, 28, 20, 22, '#5f7a3e'); q.E(14, 34, 12, 11, '#6d8c48'); q.E(31, 22, 12, 12, '#7d9c54'); });
  if (b['gd-lamp']) { p.R(307, 96, 3, 74, OUT); sprite(ctx, 301, 86, 15, 13, q => { q.P([[2, 3], [13, 3], [11, 13], [4, 13]], '#ffd25e'); q.R(0, 0, 15, 3, '#3d4256'); q.R(5, 5, 3, 5, '#fff2b8'); }); }
  else sprite(ctx, 296, 162, 34, 8, q => { q.R(0, 2, 28, 4, '#5d5258'); q.R(28, 0, 6, 8, '#8d97a8'); });
  if (b['gd-bench']) sprite(ctx, 318, 152, 32, 18, q => { q.R(0, 0, 32, 3, '#b0a8a0'); q.R(0, 5, 32, 3, '#b0a8a0'); q.R(0, 10, 32, 4, '#cfc8be'); q.R(3, 0, 3, 18, '#8a827a'); q.R(26, 0, 3, 18, '#8a827a'); });
  else sprite(ctx, 320, 162, 30, 9, q => { q.P([[0, 9], [6, 2], [16, 5], [24, 0], [30, 9]], '#8a827a'); });
  if (b['gd-mail']) sprite(ctx, 353, 138, 12, 32, q => { q.R(4, 14, 4, 18, '#3d4256'); q.R(0, 0, 12, 16, '#b3262e'); q.R(2, 5, 8, 2, OUT); q.R(0, 0, 12, 3, '#d3503e'); });
  if (b['gd-shelf']) sprite(ctx, 367, 142, 13, 28, q => { q.R(0, 0, 13, 28, '#8a6246'); [3, 12, 21].forEach(y => { q.R(1, y, 11, 6, '#52362e'); ['#e8636f', '#6fc3df', '#e8d36a', '#78aa5c'].forEach((c, i) => q.R(2 + i * 2.5, y + 1, 2, 5, c)); }); });
}

function fair(ctx, b) {
  const p = pen(ctx);
  if (b['hc-gate']) sprite(ctx, 382, 80, 96, 90, q => { q.R(0, 10, 6, 80, '#8a5a3c'); q.R(90, 10, 6, 80, '#8a5a3c'); q.R(0, 2, 96, 16, '#b4463a'); q.R(0, 2, 96, 3, '#d3604e'); for (let x = 10; x < 86; x += 11) q.R(x, 7, 6, 6, '#ffd25e'); });
  if (b['hc-flags']) { p.L(384, 64, 478, 68, '#5f4a44'); for (let i = 0; i < 9; i++) { const x = 386 + i * 10; p.P([[x, 65], [x + 8, 65], [x + 4, 75]], ['#e8636f', '#ffd25e', '#6fc3df'][i % 3]); } }
  const stall = (x, c, goods) => sprite(ctx, x, 120, 34, 50, q => { q.P([[0, 12], [5, 0], [29, 0], [34, 12]], c); for (let i = 3; i < 32; i += 8) q.R(i, 4, 4, 8, '#f4efdc'); q.R(2, 12, 2, 38, '#7d5a40'); q.R(30, 12, 2, 38, '#7d5a40'); q.R(1, 32, 32, 5, '#b87d52'); q.R(3, 37, 28, 13, '#8a5a3c'); goods(q); });
  if (b['hc-food']) stall(383, '#c4604a', q => { [7, 16, 25].forEach(x => { q.E(x, 29, 3, 3, '#e8c98a'); q.R(x - 1, 22, 1, 3, '#efe8d8'); }); });
  if (b['hc-game']) stall(421, '#4a74bd', q => { [8, 17, 26].forEach((x, i) => q.E(x, 25, 3, 3, ['#e8636f', '#ffd25e', '#78aa5c'][i])); });
  if (b['hc-stage']) sprite(ctx, 406, 174, 70, 22, q => { q.R(0, 6, 70, 8, '#b87d52'); q.R(0, 14, 70, 8, '#7d4a34'); for (let x = 6; x < 66; x += 12) q.R(x, 14, 2, 8, '#5f3526'); q.R(10, 0, 2, 6, '#8d97a8'); q.E(11, 0, 2, 2, '#c9ced6'); });
  if (b['hc-lights']) { for (let x = 142; x <= 478; x += 6) { const y = 40 + Math.round(9 * Math.sin((x - 142) / 336 * Math.PI * 3) ** 2); p.R(x, y, 6, 1, '#4a3a38'); if (x % 24 < 6) { p.R(x + 1, y + 1, 3, 4, '#ffd25e'); p.R(x + 2, y + 2, 1, 1, '#fff2b8'); } } }
}

// đồ trang trí chương 3 (TT3-01…08); biển hiệu vẽ cùng quán
function trinkets(ctx, has, built) {
  const p = pen(ctx);
  if (has.has('sign')) sprite(ctx, 130, 96, 14, 12, q => { q.R(0, 0, 14, 12, '#e8c98a'); q.E(7, 6, 3, 3, '#8a4a2a'); });
  if (has.has('pots')) sprite(ctx, 156, 126, 22, 12, q => { q.R(0, 0, 22, 1, '#3d4256'); q.R(3, 1, 1, 3, '#3d4256'); q.E(4, 8, 4, 3, '#c9ced6'); q.R(15, 1, 1, 3, '#3d4256'); q.R(11, 5, 9, 6, '#9aa4bd'); });
  if (has.has('trolley')) sprite(ctx, 128, 180, 22, 16, q => { q.R(0, 10, 20, 2, '#8d97a8'); q.R(18, 0, 2, 11, '#8d97a8'); q.R(2, 3, 14, 7, '#a97650'); q.E(4, 14, 2, 2, '#3d4256'); q.E(16, 14, 2, 2, '#3d4256'); });
  if (has.has('vase')) sprite(ctx, 74, 126, 9, 15, q => { q.R(2, 8, 5, 7, '#6fc3df'); [[1, 1, '#e8d36a'], [4, 0, '#c4568a'], [6, 3, '#f4efdc']].forEach(([x, y, c]) => { q.L(4, 8, x + 1, y + 2, '#5f8f4a'); q.R(x, y, 3, 3, c); }); });
  if (has.has('lantern')) [[144, 100], [296, 98]].forEach(([x, y]) => sprite(ctx, x, y, 8, 12, q => { q.R(3, 0, 1, 2, '#4a3a38'); q.E(3, 6, 3, 4, '#e8636f'); q.R(2, 10, 4, 2, '#c9a45c'); }));
  if (has.has('clip')) sprite(ctx, 62, 100, 11, 13, q => { q.R(0, 0, 11, 13, '#e8e4d8'); q.R(1, 2, 9, 3, OUT); [7, 10].forEach(y => q.R(1, y, 8, 1, '#8d97a8')); });
  if (has.has('planes')) for (let i = 0; i < 4; i++) { const x = 160 + i * 22, y = 62 + (i % 2) * 8; p.L(x + 4, 44, x + 4, y, '#8d97a8'); p.P([[x, y], [x + 11, y + 2], [x, y + 6], [x + 3, y + 3]], '#f4efdc'); }
  if (has.has('bulbs')) for (let x = 24; x < 148; x += 11) { const y = built['cf-roof'] ? 90 : 96; p.R(x, y, 3, 3, ['#ffd25e', '#6fc3df', '#e8636f'][(x / 11 | 0) % 3]); }
}

// lớp đứng yên của chương 3. car = đã thấy xe đen; words = số ô cửa sáng đèn; name = tên trên biển hiệu
export function paintStatic3(ctx, built, { night = false, decor = new Set(), car = false, words = 0, name = '' } = {}) {
  ctx.clearRect(0, 0, W, H);
  const p = pen(ctx);
  sky(p, night); ground(p, built['gd-walk']);
  cafe(ctx, built, name); street(ctx, built);
  const lit = WINDOWS.filter(([x, y]) => (y < 130 && x > 198 && x < 258 ? built['ph-inn'] : x > 258 ? built['ph-bakery'] : built['ph-kitchen'])).slice(0, words);
  lit.forEach(([x, y]) => { p.R(x, y, 9, 10, '#ffd25e'); p.R(x + 4, y, 1, 10, '#c98a2e'); });
  walkway(ctx, built); fair(ctx, built); trinkets(ctx, decor, built);
  if (car) sprite(ctx, 4, 190, 62, 24, q => { q.P([[8, 10], [18, 0], [42, 0], [52, 10]], '#1c1c24'); q.R(0, 9, 62, 10, '#26262e'); q.R(18, 3, 11, 7, '#8fa9c4'); q.R(32, 3, 11, 7, '#8fa9c4'); q.R(2, 11, 4, 3, '#ffd25e'); q.R(10, 9, 40, 1, '#565660'); q.E(14, 19, 4, 4, '#101014'); q.E(48, 19, 4, 4, '#101014'); });
  lit.forEach(([x, y]) => glow(ctx, x + 4, y + 5, 9, 9, .14));
  if (built['gd-lamp']) glow(ctx, 308, 93, 22, 18, night ? .3 : .1);
  if (built['cf-machine']) glow(ctx, 70, 120, 44, 30, night ? .16 : .06);
  if (built['hc-lights']) for (let x = 144; x < 478; x += 24) glow(ctx, x + 2, 43 + Math.round(9 * Math.sin((x - 142) / 336 * Math.PI * 3) ** 2), 7, 6, night ? .24 : .1);
}
