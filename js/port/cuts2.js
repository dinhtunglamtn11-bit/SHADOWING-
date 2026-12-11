// Cắt cảnh chương 2 (cat-canh.md dòng 2.x; mức A “Bốn giờ mười bảy” theo do-hoa/02).
import { W, H, glow, sprites } from './art.js';
import { body, bare, iconBig } from './people.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
const sky = (p, t) => {
  p.R(0, 0, W, H, '#141a38'); p.R(0, 110, W, 110, '#1f2a50');
  for (let i = 0; i < 46; i++) { const x = (i * 97) % W, y = (i * 41) % 170; if ((Math.floor(t * 3) + i) % 9) p.R(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#fff7d6'); }
};
function dial(p, cx, cy, r, min) { // mặt đồng hồ; min = số phút kể từ 12 giờ
  p.E(cx, cy, r + 6, r + 6, OUT); p.E(cx, cy, r + 3, r + 3, '#c9a45c'); p.E(cx, cy, r, r, '#f4efdc');
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.R(cx + Math.sin(a) * (r - 6) - 1, cy - Math.cos(a) * (r - 6) - 1, 3, 3, OUT); }
  const hand = (turn, len, w) => p.L(cx, cy, cx + Math.sin(turn * Math.PI * 2) * len, cy - Math.cos(turn * Math.PI * 2) * len, OUT, w);
  hand(min / 720, r * .5, 5); hand(min / 60, r * .78, 3); p.E(cx, cy, 4, 4, '#b3262e');
}
const wave = (p, x, y, r, col) => { for (let a = -50; a <= 50; a += 4) { const k = a * Math.PI / 180; p.R(x + Math.cos(k) * r, y + Math.sin(k) * r, 2, 2, col); p.R(x - Math.cos(k) * r, y + Math.sin(k) * r, 2, 2, col); } };
function scope(p, t, close) { // màn radar: vạch quét, chấm đi vòng
  p.R(0, 0, W, H, '#0b1a14'); p.E(240, 110, 100, 100, '#123826'); [70, 40].forEach(r => { for (let a = 0; a < 360; a += 3) p.R(240 + Math.cos(a / 57.3) * r, 110 + Math.sin(a / 57.3) * r, 1, 1, '#2f7a52'); });
  const s = t * 2.4; p.L(240, 110, 240 + Math.cos(s) * 100, 110 + Math.sin(s) * 100, '#7fe0a8', 2);
  const a = t * 1.1, r = 70 - close * 38; p.E(240 + Math.cos(a) * r, 110 + Math.sin(a) * r, 5, 5, '#eaffea');
}

export const CUTS2 = {
  '2.1': {
    name: 'Pip trên nóc đài', secs: 3, loop: true, sfx: [[.2, 'static']],
    draw(p, c, t) {
      sky(p, t); p.R(0, 150, W, 70, '#2c3350'); p.P([[90, 150], [130, 110], [350, 110], [390, 150]], '#5d5a70'); p.R(120, 150, 240, 70, '#8a7a8c');
      p.R(200, 168, 80, 36, '#7a6038'); if (Math.floor(t * 5) % 3) { p.R(290, 118, 8, 8, '#ff6b5e'); glow(c, 294, 122, 22, 18, .4); }
      const tilt = t % 3 > 1.5 ? 4 : 0;
      const bird = sprites(false).pip; c.drawImage(bird, 212 + tilt, 24, bird.width * 3, bird.height * 3);
    },
  },
  '2.2': {
    name: 'Đồng hồ chạy lại', secs: 7, sfx: [[0, 'tick'], [1, 'tick'], [2, 'tick'], [3, 'tick'], [4, 'tick'], [5, 'chime']],
    draw(p, c, t) {
      if (t < 2.5) { p.R(0, 0, W, H, '#6a4a36'); dial(p, 240, 110, 86, 257 + (t < .6 ? 0 : Math.floor(t))); }
      else if (t < 4.8) { // từng người ngẩng lên
        p.R(0, 0, W, H, '#cfb38c'); ['walter', 'lame', 'mia', 'daisy'].forEach((w, i) => { if (t > 2.6 + i * .4) c.drawImage(bare(w), 28 + i * 112, 54, 100, 116); });
      } else { // tờ giấy rơi khỏi hộp quả lắc
        p.R(0, 0, W, H, '#6a4a36'); p.R(170, 0, 140, 150, '#3a2a22'); const sw = Math.sin(t * 6) * 28; p.L(240, 0, 240 + sw, 100, '#c9a45c', 4); p.E(240 + sw, 108, 18, 18, '#e9c46a');
        const y = clamp((t - 4.8) / 1.6) * 150; p.R(222 + Math.sin(t * 7) * 10, 40 + y, 36, 26, '#f4ecd4'); p.R(228 + Math.sin(t * 7) * 10, 48 + y, 24, 2, '#a89a78'); p.R(0, 200, W, 20, '#4a3428');
      }
    },
  },
  '2.3': {
    name: 'Hòm thư rêu cập bến', secs: 6, sfx: [[.2, 'sweep'], [2.6, 'creak'], [3, 'thud']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#8ea0b8'); p.R(0, 120, W, 100, '#2b456b'); for (let i = 0; i < 24; i++) p.R((i * 61 + t * 30) % W, 130 + (i * 17) % 80, 26, 1, '#6f8fbf');
      const x = -150 + clamp(t / 2.4) * 300;
      p.P([[x, 150], [x + 220, 150], [x + 190, 184], [x + 30, 184]], '#8a5a3c'); p.R(x + 14, 150, 192, 6, '#c9a45c');
      p.R(x + 74, 92, 76, 60, OUT); p.R(x + 77, 95, 70, 54, '#5f6b6e'); p.R(x + 90, 110, 44, 6, OUT); p.D(x + 78, 128, 68, 20, '#6f9a4a');
      const open = clamp((t - 2.6) / .4);
      p.R(x + 74, 92 - open * 34, 76, 10, '#7d898c');
      if (t > 3.2) { const k = clamp((t - 3.2) / 2.4); p.R(x + 100 + k * 90, 80 - k * 70 + Math.sin(t * 6) * 6, 34, 22, '#f4ecd4'); p.P([[x + 100 + k * 90, 80 - k * 70 + Math.sin(t * 6) * 6], [x + 134 + k * 90, 80 - k * 70 + Math.sin(t * 6) * 6], [x + 117 + k * 90, 92 - k * 70 + Math.sin(t * 6) * 6]], '#ded1b6'); }
      p.D(0, 190, W, 24, '#eef4f2');
    },
  },
  '2.4': {
    name: 'Hai cốc cà phê', secs: 3, loop: true, sfx: [[.2, 'soft']],
    draw(p, c, t) {
      sky(p, t); p.P([[0, 130], [W, 100], [W, 150], [0, 190]], '#9aa4bd'); p.P([[0, 130], [W, 100], [W, 108], [0, 140]], '#c9ced6');
      [150, 280].forEach((x, i) => { const y = 120 - x / 16; p.R(x, y - 30, 34, 38, '#e8e4d8'); p.R(x + 34, y - 20, 8, 18, '#e8e4d8'); p.R(x + 4, y - 26, 26, 5, '#6a4330'); for (let j = 0; j < 30; j += 4) { c.globalAlpha = (1 - j / 34) * (.9 - i * .15); p.R(x + 14 + Math.sin(j / 7 + t * 4 + i) * 5, y - 36 - j, 3, 3, '#fff'); } c.globalAlpha = 1; });
    },
  },
  '2.5': {
    name: 'Đồ thị tuôn dài', secs: 3, loop: true, sfx: [[.3, 'soft'], [1.2, 'soft'], [2.1, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#2f3a4a'); p.R(0, 150, W, 70, '#3f5348');
      p.R(40, 50, 80, 70, OUT); p.R(43, 53, 74, 64, '#d9d3c4'); p.E(80, 82, 24, 24, '#f4efdc'); p.L(80, 82, 80 + Math.sin(t * 9) * 18, 66, '#b3262e', 2); p.R(60, 120, 6, 40, '#5d6580'); p.R(94, 120, 6, 40, '#5d6580');
      p.R(120, 70, 360, 60, '#f4ecd4');
      for (let x = 120; x < 478; x += 3) { const v = x - 120 + t * 60, y = 100 + Math.sin(v / 9) * 12 + Math.sin(v / 23) * 14; p.R(x, y, 2, 2, '#b3262e'); }
      p.E(440, 150 + Math.sin(t * 3) * 3, 26, 26, '#ded1b6'); p.E(440, 150 + Math.sin(t * 3) * 3, 8, 8, '#a89a78'); p.R(426, 100, 28, 50, '#f4ecd4');
    },
  },
  '2.6': {
    name: 'Chấm sáng đi vòng', secs: 3, loop: true, sfx: [[.3, 'soft']],
    draw(p, c, t) {
      sky(p, t); p.R(0, 180, W, 40, '#2c3350');
      const a = t * Math.PI * 2 / 3 - Math.PI / 2, x = 240 + Math.cos(a) * 130, y = 90 + Math.sin(a) * 60, blink = t > 2.1 || Math.floor(t * 3) % 2 === 0;
      for (let i = 1; i < 14; i++) { const b = a - i * .12; c.globalAlpha = .5 - i * .033; p.R(240 + Math.cos(b) * 130, 90 + Math.sin(b) * 60, 2, 2, '#ffe7a8'); }
      c.globalAlpha = 1; if (blink) { p.E(x, y, 4, 4, '#fff2b8'); glow(c, x, y, 16, 16, .35); }
    },
  },
  '2.7': {
    name: 'Tấm chăn trống', secs: 3, loop: true, sfx: [[.4, 'sweep']],
    draw(p, c, t) {
      sky(p, t); p.R(0, 150, W, 70, '#5d6580'); p.R(0, 150, W, 6, '#7d87a3');
      const f = Math.sin(t * Math.PI * 2 / 3) * 12;
      p.P([[60, 170], [200, 170], [214, 206], [46, 206]], '#8f5560'); p.E(90, 164, 14, 12, '#f9d3ac'); p.P([[76, 170], [190, 174], [196, 200], [72, 202]], '#4a74bd');
      p.P([[270, 170], [410, 170 - Math.max(0, f)], [424, 206 - Math.max(0, f)], [256, 206]], '#c9a45c'); p.R(284, 180, 80, 3, '#a5822f'); p.R(280, 192, 90, 3, '#a5822f');
    },
  },
  '2.8': {
    name: 'Bốn giờ mười bảy', secs: 18, sfx: [[0, 'tick'], [1, 'tick'], [2, 'tick'], [3, 'tick'], [4.5, 'static'], [6, 'static'], [9, 'static'], [10.5, 'chime'], [17, 'thud']],
    draw(p, c, t) {
      if (t < 4) { p.R(0, 0, W, H, '#17141f'); dial(p, 240, 110, 88, t < 1.5 ? 256 : t < 3 ? 257 : 258); } // a: 4:16, tới 4:17 không dừng
      else if (t < 8) { // b: cả phòng nín thở, lia qua các mặt
        p.R(0, 0, W, H, '#2b2336'); const x = -((t - 4) * 70);
        ['nora', 'walter', 'henry', 'hazel', 'cole', 'mia'].forEach((w, i) => c.drawImage(bare(w), x + 20 + i * 118, 56, 100, 116));
      } else if (t < 13) { // c: tay Nora vặn hết cỡ, sóng đài nở
        p.R(0, 0, W, H, '#3a3040'); const k = clamp((t - 9) / 1.6), a = -2.4 + k * 4.8;
        p.E(240, 120, 52, 52, OUT); p.E(240, 120, 46, 46, '#c9ced6'); p.L(240, 120, 240 + Math.sin(a) * 40, 120 - Math.cos(a) * 40, '#b3262e', 5);
        p.R(214, 156, 18, 64, '#f2c6a0'); p.R(248, 156, 18, 64, '#f2c6a0'); p.R(208, 196, 66, 24, '#4a8f87');
        if (t > 10.4) for (let i = 0; i < 4; i++) wave(p, 240, 120, 66 + ((t * 60 + i * 40) % 160), '#ffd25e');
        c.drawImage(body('nora'), 24, 90, 64, 94);
      } else { // d: chấm lệch khỏi vòng, gần lại, quay về
        const k = t - 13, close = k < 2.5 ? clamp(k / 1.5) : clamp((4 - k) / 1.5);
        scope(p, t, close); if (k > 4) c.drawImage(iconBig('tape'), 380, 150, 68, 68);
      }
    },
    caption: t => (t >= 3 && t < 4 ? '4:17' : ''),
  },
};
