// Cắt cảnh chương 1 (thiet-ke-game/cat-canh.md dòng 1.x; chia khung mức A ở do-hoa/01).
// Mỗi cảnh: secs = độ dài; loop = hình nhỏ lặp được; sfx = [giây, tên tiếng]; draw(pen, ctx, t giây, đồ dùng chung).
import { W, H, pen, layer, paintStatic, glow, sprites } from './art.js';
import { body, iconBig } from './people.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
let shared = null;
const kit = () => shared ||= { bare: layer(W, H, c => paintStatic(c, {}, {})), ch: sprites(false) };
const fog = (p, t, y, a, c) => { c.globalAlpha = a; for (let i = 0; i < 7; i++) { const x = ((i * 113 + t * (10 + i * 3)) % (W + 160)) - 110 | 0; p.D(x, y + (i * 23) % 60, 120, 8, '#eef4f2'); p.D(x + 25, y - 4 + (i * 23) % 60, 70, 4, '#eef4f2'); } c.globalAlpha = 1; };
const road = p => { p.R(0, 0, W, H, '#a8bac5'); p.R(0, 130, W, 90, '#7f8a7a'); p.R(0, 158, W, 34, '#5c5f68'); for (let x = 10; x < W; x += 46) p.R(x, 174, 22, 3, '#d9d3c4'); };
function bus(p, x, y, door, s = 1) {
  const R = (a, b, w, h, col) => p.R(x + a * s, y + b * s, Math.max(1, w * s), Math.max(1, h * s), col);
  R(-1, -1, 122, 56, OUT); R(0, 0, 120, 54, '#c9a24a'); R(0, 34, 120, 8, '#a5822f');
  for (let i = 8; i < 84; i += 25) R(i, 8, 20, 20, '#9fc4d0');
  R(94, 8, 22, 44, door ? '#2b2336' : '#8a6a24'); if (!door) R(99, 12, 12, 18, '#9fc4d0');
  [[24, 54], [94, 54]].forEach(([a, b]) => p.E(x + a * s, y + b * s, 9 * s, 9 * s, OUT));
}
function person(p, x, y) { p.R(x - 5, y, 11, 14, '#4a74bd'); p.E(x, y - 6, 6, 6, '#f6cfa6'); p.R(x - 6, y - 13, 12, 5, '#4a3020'); p.R(x - 4, y + 14, 3, 7, OUT); p.R(x + 2, y + 14, 3, 7, OUT); }

export const CUTS = {
  '1.1': {
    name: 'Chuyến xe cuối', secs: 15, sfx: [[0, 'engine'], [4, 'engine'], [8, 'engine']],
    draw(p, c, t) {
      if (t < 4) { // a: xe đỗ, cửa mở, người xuống
        road(p); bus(p, 170, 108, t > .8);
        if (t > 1.6) { const k = clamp((t - 1.6) / 2); person(p, 275 + k * 60, 150 + k * 14); }
        p.R(380, 108, 3, 52, OUT); p.R(366, 96, 32, 20, '#2f5049'); p.R(369, 100, 26, 3, '#fbf3d9');
      } else if (t < 8) { // b: cận bảng tuyến: có điểm đầu, ô điểm cuối trống; xe lùi, quay đầu
        const x = -((t - 4) * 14) | 0; p.R(0, 0, W, H, '#a5822f'); p.R(x + 40, 20, 460, 180, '#9fc4d0');
        p.R(129, 54, 222, 98, OUT); p.R(132, 57, 216, 92, '#f4efdc');
        p.E(160, 102, 8, 8, '#3d6bb0'); for (let i = 176; i < 296; i += 12) p.R(i, 101, 7, 3, OUT);
        [70, 80, 90].forEach((y, i) => p.R(146, y + (i > 1 ? 40 : 0), [64, 48, 54][i], 4, OUT));
        p.R(296, 86, 36, 32, OUT); p.R(299, 89, 30, 26, '#f4efdc');
      } else if (t < 12) { // c: xe khuất trong sương
        const k = (t - 8) / 4; road(p); bus(p, 200 + k * 210, 112 + k * 10, false, 1 - k * .65); fog(p, t, 96, clamp(k * 1.4), c);
        person(p, 130, 168);
      } else { // d: lia sang đường băng cỏ, nhà ga dột, tháp tối
        const k = clamp((t - 12) / 2.2), z = 1.5 - k * .5;
        c.drawImage(kit().bare, 0, 0, W / z, H / z, 0, 0, W, H); fog(p, t, 130, .5, c);
      }
    },
    caption: t => (t >= 13 ? 'Cảng AVION' : ''),
  },
  '1.2': {
    name: 'Ô gạch của Daisy', secs: 3, loop: true, sfx: [[0, 'sweep'], [1.5, 'sweep']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#6f6862'); for (let y = 0; y < H; y += 44) for (let x = (y / 44 & 1) * 30; x < W; x += 60) { p.R(x, y, 58, 42, '#857c72'); p.D(x + 4, y + 4, 50, 34, '#6f6862'); }
      p.R(180, 132, 120, 44, '#e8ddc9'); p.R(188, 137, 40, 3, '#fff'); p.R(250, 160, 30, 3, '#fff');
      const a = t * Math.PI * 2 / 3, sx = 240 + Math.cos(a) * 44, sy = 154 + Math.sin(a) * 14;
      c.save(); c.translate(150, 40); c.scale(2, 2); c.drawImage(kit().ch.daisy, 0, 0); c.restore();
      p.L(214, 96, sx, sy - 12, '#8a5a3c', 4); p.P([[sx - 18, sy + 6], [sx - 7, sy - 14], [sx + 7, sy - 14], [sx + 18, sy + 6]], '#d8b45c'); p.R(sx - 8, sy - 13, 16, 3, '#b3262e');
    },
  },
  '1.3': {
    name: 'Người đứng đợi trong sương', secs: 6, sfx: [[1.8, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#cfb38c'); for (let x = 0; x < W; x += 28) p.R(x, 0, 2, H, '#bd9f78');
      p.R(250, 24, 190, 140, '#7f5438'); p.R(258, 32, 174, 124, '#b9c9cf'); p.R(343, 32, 4, 124, '#7f5438');
      const g = clamp((t - 1.5) / 1.5) * clamp((5.6 - t) / 1.5);
      c.globalAlpha = g * .75; p.R(386, 56, 5, 100, '#4a5068'); glow(c, 388, 54, 16, 30, .8); p.E(364, 92, 7, 8, '#4a5068'); p.P([[355, 102], [374, 102], [378, 156], [350, 156]], '#4a5068'); p.L(372, 106, 380, 80 + Math.sin(t * 3) * 5, '#4a5068', 4); c.globalAlpha = 1;
      fog(p, t, 40, .35, c);
      c.drawImage(iconBig('drawing'), 70, 44 + (t < 1 ? (1 - t) * 60 : 0), 136, 136);
      p.R(66, 150, 16, 12, '#f9d3ac'); p.R(194, 150, 16, 12, '#f9d3ac'); p.R(52, 160, 44, 60, '#f0c040'); p.R(182, 160, 44, 60, '#f0c040');
    },
  },
  '1.4': {
    name: 'Góc bản đồ còn trống', secs: 3, loop: true, sfx: [[.4, 'soft'], [1.2, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#6a4a36'); [40, 180, 320].forEach(x => { p.R(x, 0, 120, H, '#8a6246'); p.R(x + 4, 0, 4, H, '#a97650'); });
      p.P([[60, 16], [424, 10], [418, 208], [66, 202]], '#e8dcb4');
      for (let y = 40; y < 200; y += 32) p.L(70, y, 300, y + 8, '#a89a78', 2); for (let x = 100; x < 300; x += 40) p.L(x, 20, x + 6, 198, '#a89a78', 2);
      for (let x = 104; x < 280; x += 40) for (let y = 48; y < 170; y += 64) { p.R(x, y, 28, 18, '#c2674a'); p.R(x + 3, y + 3, 8, 6, '#8a6246'); }
      p.R(312, 112, 98, 86, '#fbf9ee');
      const a = Math.min(t % 3, 2.2) * 2.8, x = 360 + Math.cos(a) * 34, y = 154 + Math.sin(a) * 26;
      p.L(x, y, x + 34, y - 44, '#f0c040', 6); p.L(x, y, x + 5, y - 7, '#4a3428', 3); p.R(x + 33, y - 48, 7, 7, '#e3897c');
    },
  },
  '1.5': {
    name: 'Cửa kho kẹt', secs: 6, sfx: [[1, 'creak'], [1.6, 'thud']],
    draw(p, c, t) {
      const k = clamp((t - 1) / .8);
      p.R(0, 0, W, H, '#17141f'); p.R(120, 10, 240, 200, '#2b2336');
      if (k > 0) {
        c.globalAlpha = .28 * k; p.P([[210, 12], [270, 12], [340, 208], [140, 208]], '#ffe7a8'); c.globalAlpha = 1;
        p.R(160, 168, 160, 8, '#7f5438'); p.R(170, 176, 6, 34, '#623c2a'); p.R(304, 176, 6, 34, '#623c2a');
        c.drawImage(iconBig('envelope'), 192, 120, 96, 96); c.drawImage(iconBig('lamp'), 207, 88, 68, 68);
        for (let i = 0; i < 26; i++) p.R(170 + (i * 37 + Math.sin(t + i) * 12) % 140, 20 + (i * 53 + t * (4 + i % 4)) % 150, 2, 2, 'rgba(255,240,200,.8)');
      }
      const w = 120 * (1 - k * .85);
      [[120, 1], [360, -1]].forEach(([x, s]) => { const x0 = (s > 0 ? x : x - w) + (t < 1 ? Math.round(Math.sin(t * 50) * 2) * s : 0); p.R(x0, 10, w, 200, '#b8875a'); for (let i = 12; i < w; i += 24) p.R(x0 + i, 10, 2, 200, '#9c6f47'); p.R(x0, 30, w, 10, '#8d97a8'); p.R(x0, 170, w, 10, '#8d97a8'); if (w > 40) p.R(x0 + (s > 0 ? w - 12 : 6), 104, 6, 14, '#f3c860'); });
    },
  },
  '1.6': {
    name: 'Cốc trà và cuống vé', secs: 3, loop: true, sfx: [[.2, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#cfb38c'); p.R(0, 130, W, 90, '#9c633f'); p.R(0, 130, W, 6, '#d19a68');
      p.R(150, 106, 64, 46, '#e8e4d8'); p.R(214, 116, 14, 24, '#e8e4d8'); p.R(156, 110, 52, 8, '#a9794c'); p.R(140, 152, 84, 6, '#d9d3c4');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 40; j += 4) { c.globalAlpha = 1 - j / 44; p.R(164 + i * 18 + Math.sin(j / 8 + t * 4 + i) * 5, 100 - j - (t * 20 % 4), 3, 3, '#fff'); } c.globalAlpha = 1;
      const x = 270 + clamp(((t % 3) - .6) / 1.4) * 60;
      c.drawImage(iconBig('stub'), x, 108, 64, 64);
      p.R(x + 56, 134, 60, 14, '#f6cfa6'); p.R(x + 100, 130, 90, 24, '#c4476e');
    },
  },
  '1.7': {
    name: 'Ngọn đèn đầu tiên', secs: 10, sfx: [[1.2, 'creak'], [3.4, 'chime'], [4, 'fanfare']],
    draw(p, c, t) {
      if (t < 3) { // a: kéo cắt băng đỏ
        p.R(0, 0, W, H, '#8699ac'); p.R(0, 150, W, 70, '#7f8a7a');
        const cut = t > 1.5, drop = cut ? (t - 1.5) * 60 : 0;
        p.P([[0, 96], [236, 96 + drop], [236, 120 + drop], [0, 120]], '#b3262e'); p.P([[244, 96 + drop], [W, 96], [W, 120], [244, 120 + drop]], '#b3262e');
        const o = cut ? 3 : 22 * (1 - clamp(t / 1.5)) + 6;
        p.L(240, 130, 240 - o, 60, '#c9ced6', 6); p.L(240, 130, 240 + o, 60, '#aeb4c0', 6); p.E(226, 150, 12, 12, '#3d4256'); p.E(254, 150, 12, 12, '#3d4256'); p.E(226, 150, 5, 5, '#8699ac'); p.E(254, 150, 5, 5, '#8699ac'); p.R(206, 158, 68, 30, '#f6cfa6');
      } else if (t < 7) { // b: một đèn đầu đường băng bật, quầng nở
        const k = clamp((t - 3.4) / 1.4);
        p.R(0, 0, W, H, '#1f2a44'); for (let i = 0; i < 24; i++) p.R((i * 97) % W, (i * 31) % 110, 1, 1, '#cfd4f0'); p.R(0, 170, W, 50, '#2c3a35');
        for (let x = 40; x < W; x += 66) { p.R(x, 150, 3, 28, '#4a5068'); p.R(x - 2, 144, 7, 7, '#565e7c'); }
        p.R(236, 100, 8, 82, '#565e7c'); p.R(228, 80, 24, 24, OUT); p.R(231, 83, 18, 18, k ? '#ffd25e' : '#565e7c');
        if (k) { glow(c, 240, 92, 24 + k * 90, 20 + k * 70, .5 * k); p.R(235, 87, 10, 10, '#fff2b8'); }
      } else { // c: rìa đám đông, hai người đứng im
        const x = -clamp((t - 7) / 2.4) * 120;
        p.R(0, 0, W, H, '#1f2a44'); p.R(0, 176, W, 44, '#2c3a35'); glow(c, x + 40, 90, 150, 110, .45);
        ['walter', 'henry', 'arthur', 'ruby'].forEach((w, i) => { c.drawImage(body(w), x + 20 + i * 52, 108 - Math.abs(Math.sin(t * 9 + i)) * 4, 64, 94); });
        c.save(); c.globalAlpha = .95; c.drawImage(body('mia'), x + 380, 100, 64, 96); c.drawImage(kit().ch.lame, x + 450, 96, 108, 100); c.restore();
      }
    },
  },
};
