// Cắt cảnh chương 5 (cat-canh.md dòng 5.x; mức A “Chỗ trắng trên bản đồ” theo do-hoa/05).
import { W, H, glow } from './art.js';
import { body, bare, iconBig } from './people.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
const stars = (p, t, n = 70) => { p.R(0, 0, W, H, '#0f1428'); for (let i = 0; i < n; i++) if ((Math.floor(t * 3) + i) % 11) p.R((i * 97) % W, (i * 53) % 200, i % 7 ? 1 : 2, i % 7 ? 1 : 2, '#e8ecff'); };
const plane = (p, x, y, k = 1) => { p.P([[x, y], [x + 30 * k, y - 10 * k], [x + 100 * k, y - 10 * k], [x + 124 * k, y], [x + 100 * k, y + 12 * k], [x + 30 * k, y + 12 * k]], '#e8ecee'); p.P([[x, y], [x, y - 28 * k], [x + 24 * k, y - 10 * k]], '#b3262e'); p.P([[x + 52 * k, y], [x + 86 * k, y], [x + 64 * k, y + 32 * k], [x + 44 * k, y + 32 * k]], '#b3262e'); };
const envelope = (p, x, y, red) => { p.R(x, y, 38, 24, '#f4ecd4'); p.P([[x, y], [x + 38, y], [x + 19, y + 13]], '#ded1b6'); if (red) { p.R(x + 22, y + 13, 13, 8, '#b3262e'); p.R(x + 24, y + 16, 9, 2, '#e8636f'); } };

export const CUTS5 = {
  '5.1': {
    name: 'Cái thìa thứ tư', secs: 3, loop: true, sfx: [[.1, 'tick'], [.8, 'tick'], [1.5, 'tick'], [2.3, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#a8c0c8'); p.R(0, 140, W, 80, '#8a6a4a'); for (let i = 0; i < 20; i++) p.R((i * 83) % W, 150 + (i * 31) % 60, 6, 3, '#765a3e');
      const shake = t < 2 ? Math.sin(t * 40) * 3 : 0;
      p.L(110, 40, 180 + shake, 132, '#7d5a40', 6); p.E(180 + shake, 138, 40, 10, '#5d6580'); p.E(180 + shake, 136, 32, 7, '#8d97a8');
      if (t < 2) for (let i = 1; i <= 3; i++) { const r = ((t * 60 + i * 14) % 44) + 10; c.globalAlpha = 1 - r / 56; p.R(180 - r - 30, 136, 5, 2, OUT); p.R(180 + r + 30, 136, 5, 2, OUT); c.globalAlpha = 1; }
      const k = clamp((t - 1.8) / .8); if (k > 0) { const y = 170 - Math.sin(k * Math.PI * .75) * 90; p.E(320, y, 10, 15, '#c9ced6'); p.R(317, y + 12, 6, 40, '#c9ced6'); p.E(317, y - 3, 3, 6, '#fff'); }
    },
  },
  '5.2': {
    name: 'Con dấu dừng lại', secs: 3, loop: true, sfx: [[2.4, 'thud']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#4a4a56'); p.R(0, 160, W, 60, '#8a5a3c'); p.R(170, 156, 140, 20, '#f4ecd4');
      const down = t > 2.4, y = down ? 112 : 60 + Math.sin(t * 24) * (t > 1.4 ? 2 : 0);
      p.R(222, y - 36, 36, 20, '#623c2a'); p.R(232, y - 18, 16, 36, '#623c2a'); p.R(206, y + 16, 68, 20, '#b3262e'); p.R(206, y + 32, 68, 8, '#8c1c24');
      if (down) { c.fillStyle = '#b3262e'; c.textAlign = 'center'; c.font = 'bold 13px system-ui'; c.fillText('TẠM GIỮ', 240, 171); }
    },
  },
  '5.3': {
    name: 'Mười lá thư', secs: 7, sfx: [[.2, 'sweep'], [.8, 'soft'], [1.4, 'soft'], [5, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#8a6f58'); for (let y = 20; y < H; y += 30) p.R(0, y, W, 2, '#76604c');
      for (let i = 0; i < 10; i++) { const k = clamp((t - i * .18) / 1.2), x = 40 + (i % 5) * 84 + (i > 4 ? 30 : 0), y = 70 + Math.floor(i / 5) * 66 + (i * 7) % 13; envelope(p, 220 + (x - 220) * k, -30 + (y + 30) * k, t > 2.4 + i * .22); }
      if (t > 4.6) { const k = clamp((t - 4.6) / 1.4); p.P([[W - k * 90, 150], [W - k * 90 + 34, 138], [W - k * 90 + 44, 168], [W - k * 90 + 8, 178]], '#e8e4d8'); p.R(W - k * 90 + 36, 146, 70, 18, '#9b86bd'); }
    },
  },
  '5.4': {
    name: 'Tấm ảnh ghế số 7', secs: 8, sfx: [[.4, 'soft'], [1, 'soft'], [1.6, 'soft'], [2.2, 'soft'], [2.8, 'soft'], [3.4, 'soft'], [4, 'soft'], [4.6, 'soft'], [5.2, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#4f2f28');
      const flip = clamp((t - 1.4) / 1), w = Math.abs(Math.cos(flip * Math.PI)) * 230 + 4;
      if (t < 5) {
        p.R(240 - w / 2, 36, w, 160, flip < .5 ? '#e8dcc4' : '#d9cba4');
        if (flip === 0 || flip === 1) {
          if (!flip) { p.R(140, 150, 200, 10, '#7d5a40'); c.drawImage(body('henry'), 180, 48, 90, 132); c.drawImage(body('jack'), 252, 92, 52, 64); c.globalAlpha = .45; p.R(125, 36, 230, 160, '#a98a5a'); c.globalAlpha = 1; } else { c.fillStyle = '#5a4330'; c.textAlign = 'center'; c.font = '14px system-ui'; ['Chụp trước chuyến bay', 'hai mươi hai năm.', 'Thằng bé tròn năm tuổi.'].forEach((s, i) => c.fillText(s, 240, 90 + i * 28)); }
        }
      } else { // chồng lên cảnh hai ông cháu đang ngồi đúng thế ấy
        p.R(0, 150, W, 70, '#3a2a30'); p.R(140, 160, 200, 12, '#9c633f'); c.drawImage(body('henry'), 180, 52, 90, 132); c.drawImage(body('jack'), 254, 96, 56, 68);
        const k = 1 - clamp((t - 5) / 2); c.globalAlpha = k * .6; p.R(125, 36, 230, 160, '#d9cba4'); c.globalAlpha = 1;
      }
    },
  },
  '5.5': {
    name: 'Góc bản đồ cuối cùng', secs: 3, loop: true, sfx: [[.2, 'sweep'], [1.4, 'sweep']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#7a5a46'); p.R(60, 20, 360, 180, '#e8dcb4'); p.L(60, 70, 190, 110, '#4a74bd', 3); p.L(190, 110, 250, 200, '#4a74bd', 3); p.R(100, 140, 40, 26, '#8fb07a'); p.R(268, 20, 2, 110, '#c9b88a'); p.R(268, 130, 152, 2, '#c9b88a');
      const k = clamp(t / 2.4);
      const seg = [[310, 100, 310, 60], [310, 86, 336, 86], [336, 86, 336, 100], [372, 100, 372, 66], [362, 66, 382, 66], [362, 66, 366, 50], [366, 50, 378, 50], [378, 50, 382, 66], [362, 100, 382, 100]];
      let tip = [310, 100];
      seg.forEach(([a, b, d, e], i) => { const u = clamp(k * seg.length - i); if (!u) return; tip = [a + (d - a) * u, b + (e - b) * u]; p.L(a, b, tip[0], tip[1], OUT, 3); });
      p.L(tip[0], tip[1], tip[0] + 30, tip[1] - 34, '#e8c24a', 6);
    },
  },
  '5.6': {
    name: 'Đèn bão cháy lại', secs: 6, sfx: [[.4, 'tick'], [1, 'chime'], [3, 'static']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#17141f');
      const lit = t > 1, green = t < 2, col = green ? '#5fd08a' : '#ffc857';
      if (lit) { glow(c, 240, 110, 210, 120, green ? .1 : .14); ['grace', 'arthur', 'lily', 'henry'].forEach((w, i) => { c.globalAlpha = clamp((t - 1.6 - i * .4)); c.drawImage(bare(w), [30, 110, 316, 396][i], 104, 56, 66); c.globalAlpha = 1; }); }
      p.R(222, 40, 36, 8, '#8d97a8'); p.E(240, 104, 36, 44, '#2f3a48'); p.E(240, 104, 32, 40, lit ? '#4a4a42' : '#3a4250'); p.R(216, 142, 48, 18, '#b3262e'); p.R(236, 120, 8, 22, '#8d97a8');
      if (lit) { const f = Math.sin(t * 17) * 3; p.P([[240, 76 + f], [253, 108], [240, 120], [227, 108]], col); p.P([[240, 94], [246, 110], [240, 118], [234, 110]], '#fff2b8'); glow(c, 240, 104, 40, 40, .25); }
    },
  },
  '5.7': {
    name: 'Chỗ trắng trên bản đồ', secs: 25, lockUntil: 'g12', sfx: [[.3, 'engine'], [2.4, 'engine'], [4.4, 'engine'], [12, 'thud'], [18.5, 'static'], [21, 'static']],
    draw(p, c, t) {
      if (t < 5) { // a: xuyên mây ra trời sao
        stars(p, t); const k = clamp(t / 5);
        for (let i = 0; i < 12; i++) { c.globalAlpha = .9 * (1 - k); p.E((i * 83) % W, 40 + (i * 47) % 160 + k * 220, 80, 22, '#dfe6e8'); } c.globalAlpha = 1;
        p.R(0, 150 + k * 70, W, 80, '#dfe6e8'); plane(p, 90 + k * 150, 190 - k * 110, 1 - k * .2);
      } else if (t < 11) { // b: đèn đuôi ngay trên đầu cảng
        stars(p, t); p.R(0, 170, W, 50, '#dfe6e8'); for (let i = 0; i < 10; i++) p.E(i * 52, 170 + (i % 3) * 4, 40, 10, '#eef4f2');
        const x = 120 + (t - 5) * 34; plane(p, x, 56, .6); if (t % 1 < .6) { p.E(x - 3, 40, 5, 5, '#ff5a4a'); glow(c, x - 3, 40, 40, 30, .2); }
      } else if (t < 18) { // c: nhìn xuống: sông, bến bên kia rõ, rồi chỗ cảng trắng trơn
        p.R(0, 0, W, H, '#3d4c40'); for (let i = 0; i < 70; i++) p.R((i * 67) % W, (i * 41) % H, 8, 6, i % 2 ? '#4a5c48' : '#35443a');
        p.P([[0, 130], [160, 96], [320, 128], [480, 90], [480, 130], [320, 170], [160, 138], [0, 172]], '#4a74a0');
        p.R(334, 56, 66, 30, '#8a6a56'); p.R(346, 86, 6, 22, '#9c633f'); [344, 362, 380].forEach(x => p.R(x, 62, 8, 7, '#ffd25e'));
        const k = clamp((t - 12) / 2.4);
        if (k > 0) { c.globalAlpha = k; p.E(150, 54, 120, 54, '#fff'); c.globalAlpha = 1; }
        else { p.R(80, 30, 120, 30, '#8a6a56'); [96, 130, 164].forEach(x => p.R(x, 38, 10, 8, '#ffd25e')); }
      } else { // d: phòng đài, mặt từng người
        p.R(0, 0, W, H, '#14101c');
        ['hazel', 'henry', 'nora', 'lily', 'walter'].forEach((w, i) => { c.globalAlpha = clamp((t - 18 - i * .5)); c.drawImage(bare(w, 'sad'), 24 + i * 90, 50, 74, 86); c.globalAlpha = 1; });
        c.drawImage(iconBig('handradio'), 206, 146, 68, 68);
        for (let i = 0; i < 40; i++) { const x = 80 + i * 8, h = 2 + Math.abs(Math.sin(i * 1.7 + t * 9)) * (t > 20 ? 14 : 3); p.R(x, 26 - h / 2, 3, h, '#7fe0a8'); }
      }
    },
    caption: t => (t > 20 ? 'Elias: “Dưới đó... còn ai không?”' : ''),
  },
};
