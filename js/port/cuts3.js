// Cắt cảnh chương 3 (cat-canh.md dòng 3.x; mức A “Hội chợ lên đèn” theo do-hoa/03).
import { W, H, glow, sprites } from './art.js';
import { body, bare, iconBig } from './people.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
const dusk = (p, t) => {
  p.R(0, 0, W, H, '#33223a'); p.R(0, 100, W, 120, '#4f323e');
  for (let i = 0; i < 30; i++) if ((Math.floor(t * 3) + i) % 8) p.R((i * 97) % W, (i * 37) % 100, 1, 1, '#fff2c8');
};
const steam = (p, c, x, y, t, a = .9) => { for (let j = 0; j < 30; j += 4) { c.globalAlpha = (1 - j / 34) * a; p.R(x + Math.sin(j / 7 + t * 4) * 5, y - j, 3, 3, '#fff'); } c.globalAlpha = 1; };
const cup = (p, c, x, y, t) => { p.R(x, y, 34, 30, '#e8e4d8'); p.R(x + 34, y + 8, 8, 14, '#e8e4d8'); p.R(x + 4, y + 4, 26, 5, '#6a4330'); steam(p, c, x + 14, y - 4, t); };
const note = (p, x, y, col) => { p.E(x, y, 4, 3, col); p.R(x + 3, y - 16, 2, 17, col); p.R(x + 4, y - 16, 6, 3, col); };
const envelope = (p, x, y) => { p.R(x, y, 38, 24, '#f4ecd4'); p.P([[x, y], [x + 38, y], [x + 19, y + 13]], '#ded1b6'); p.R(x + 29, y + 3, 6, 6, '#b3262e'); };
const face = (c, who, x, y, w = 100, h = 116) => c.drawImage(bare(who), x, y, w, h);

export const CUTS3 = {
  '3.1': {
    name: 'Đò chở người về', secs: 8, sfx: [[.2, 'sweep'], [2.4, 'sweep'], [4.6, 'sweep'], [6.8, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#c9b9a6'); p.R(0, 120, W, 100, '#5a6f86'); for (let i = 0; i < 24; i++) p.R((i * 61 + t * 24) % W, 130 + (i * 17) % 80, 26, 1, '#9fb4c4');
      const trip = Math.min(2, Math.floor(t / 2.7)), k = clamp((t - trip * 2.7) / 2.4), x = -200 + k * 340;
      p.P([[x, 150], [x + 200, 150], [x + 174, 182], [x + 26, 182]], '#8a5a3c'); p.R(x + 12, 150, 176, 5, '#c9a45c');
      c.drawImage(body('noah'), x + 8, 76, 64, 94);
      p.R(x + 76, 126, 34, 24, '#a97650'); p.R(x + 86, 120, 14, 6, '#6a4330');
      if (trip >= 1) { p.R(x + 116, 134, 30, 16, '#6b6f86'); p.R(x + 112, 130, 38, 5, '#8d97a8'); }
      if (trip >= 2) { p.E(x + 166, 136, 13, 13, '#b87d52'); p.E(x + 166, 136, 4, 4, '#3a2a22'); p.L(x + 168, 128, x + 186, 96, '#623c2a', 4); }
      p.D(0, 188, W, 22, '#eef4f2');
    },
  },
  '3.2': {
    name: 'Hai cốc bàn cửa sổ', secs: 3, loop: true, sfx: [[.2, 'soft'], [.8, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#7d4a3a'); p.R(110, 14, 260, 110, OUT); p.R(116, 20, 248, 98, '#f0c795'); p.R(237, 20, 6, 98, OUT);
      p.R(60, 152, 360, 16, '#b87d52'); p.R(80, 168, 16, 52, '#623c2a'); p.R(384, 168, 16, 52, '#623c2a');
      cup(p, c, 150, 122, t); cup(p, c, 290, 122, t + 1);
      p.R(414, 92, 8, 128, '#5f3d2b'); p.R(378, 160, 44, 8, '#8a5a3c');
    },
  },
  '3.3': {
    name: 'Dây đàn thiếu', secs: 3, loop: true, sfx: [[.1, 'soft'], [.4, 'soft'], [.7, 'soft'], [1, 'soft'], [1.3, 'soft'], [1.6, 'soft'], [1.9, 'soft'], [2.2, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#8a5a3c'); p.E(240, 110, 150, 96, '#c98a52'); p.E(240, 110, 46, 46, '#3a2a22'); p.R(0, 92, 60, 40, '#5f3d2b'); p.R(420, 96, 30, 32, '#5f3d2b');
      for (let i = 0; i < 6; i++) {
        const y = 80 + i * 12;
        if (i === 4) { p.L(40, y, 74, y + 22, '#c9ced6'); continue; } // dây đứt thõng xuống
        const on = Math.floor(t * 3.4) % 6 === i;
        for (let x = 40; x < 436; x += 2) p.R(x, y + (on ? Math.sin(x / 9 + t * 40) * 3 * Math.sin((x - 40) / 396 * Math.PI) : 0), 2, 1, '#f4efdc');
      }
    },
  },
  '3.4': {
    name: 'Hoa trong mũ sắt', secs: 3, loop: true, sfx: [[.3, 'pip'], [2, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#e4cfae'); p.R(0, 170, W, 50, '#7a5a46');
      const s = Math.sin(t * 2.1) * 6;
      [[170, 60, '#e8d36a'], [240, 44, '#f4efdc'], [306, 66, '#c4568a'], [210, 84, '#fbf3d9'], [274, 90, '#e8d36a']].forEach(([x, y, col], i) => { p.L(240, 150, x + s * (i % 2 ? 1 : .6), y, '#5f8f4a', 3); p.E(x + s * (i % 2 ? 1 : .6), y, 17, 15, col); p.E(x + s * (i % 2 ? 1 : .6), y, 5, 5, '#6a4330'); });
      p.E(240, 158, 82, 34, '#7d8a98'); p.R(150, 142, 180, 12, '#9aa4bd'); p.E(214, 164, 16, 7, '#9aa4bd');
      const fy = 80 + (t / 3) * 100; p.E(320 + Math.sin(t * 5) * 10, fy, 6, 3, '#c4568a');
    },
  },
  '3.5': {
    name: 'Túi thư bung', secs: 3, loop: true, sfx: [[.2, 'sweep'], [1.4, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#cfb38c'); p.R(0, 180, W, 40, '#7a5a46');
      c.drawImage(body('mia'), 46, 80 + (t < .6 ? t * 12 : 8), 80, 117);
      p.R(130, 160, 48, 26, '#a97650'); p.R(142, 152, 22, 8, '#6a4330');
      for (let i = 0; i < 5; i++) { const k = clamp((t - .3 - i * .12) / 2); envelope(p, 110 + k * (50 + i * 62), 100 - Math.sin(k * Math.PI) * (80 - i * 8) + k * 64); }
    },
  },
  '3.6': {
    name: 'Pip gọi “Lil”', secs: 7, sfx: [[0, 'pip'], [3.4, 'thud']],
    draw(p, c, t) {
      dusk(p, t); p.P([[20, 90], [60, 52], [190, 52], [230, 90]], '#8f3f35'); p.R(40, 90, 170, 130, '#a4654a');
      c.drawImage(body('lily'), 320, 78, 96, 142);
      const k = clamp(t / 3), x = 150 + k * 190, y = 20 + k * 90 - Math.sin(k * Math.PI) * 30, bird = sprites(false).pip;
      c.drawImage(bird, x + (t > 3.4 && t % 2 > 1 ? 3 : 0), y, bird.width * 1.6, bird.height * 1.6);
    },
    caption: t => (t > 3.4 ? '“Lil.”' : ''),
  },
  '3.7': {
    name: 'Hai nửa tấm vé', secs: 5, sfx: [[2.2, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#4f2f28'); const k = clamp(t / 2.2), gap = (1 - k) * 90;
      p.P([[110 - gap, 70], [236 - gap, 70], [246 - gap, 92], [230 - gap, 112], [244 - gap, 134], [236 - gap, 154], [110 - gap, 154]], '#e8c98a');
      p.P([[236 + gap, 70], [370 + gap, 70], [370 + gap, 154], [236 + gap, 154], [244 + gap, 134], [230 + gap, 112], [246 + gap, 92]], '#ddbb7a');
      if (t > 2.4) { c.fillStyle = OUT; c.textAlign = 'center'; c.font = 'bold 30px system-ui'; c.fillText('417', 184, 122); c.font = 'bold 16px system-ui'; c.fillText('ghế 3', 308, 118); glow(c, 240, 112, 150, 70, .08); }
    },
  },
  '3.8': {
    name: 'Hội chợ lên đèn', secs: 15, sfx: [[.3, 'soft'], [1, 'soft'], [1.7, 'soft'], [2.4, 'chime'], [4.4, 'soft'], [5, 'soft'], [5.6, 'soft'], [7.4, 'chime'], [8.4, 'sweep'], [11.5, 'thud']],
    draw(p, c, t) {
      if (t < 4) { // a: đèn dây sáng lần lượt từ quán tới ga
        dusk(p, t); p.R(14, 130, 90, 90, '#6d4034'); p.P([[8, 132], [58, 104], [110, 132]], '#5a2d28'); p.R(380, 120, 90, 100, '#5d5a70'); p.P([[374, 122], [425, 96], [476, 122]], '#46435a');
        const n = Math.floor(t * 8);
        for (let i = 0; i < 24; i++) { const x = 100 + i * 12.5, y = 70 + Math.sin(i / 23 * Math.PI) * 28, on = i <= n; p.R(x, y, 12, 1, '#2b2336'); p.R(x + 4, y + 2, 5, 7, on ? '#ffd25e' : '#6a5a50'); if (on) glow(c, x + 6, y + 5, 11, 11, .18); }
      } else if (t < 8) { // b: Leo đàn, Lily ngân; Leo giật mình
        dusk(p, t); c.drawImage(body('leo'), 90, 60 - (t > 7.4 ? 8 : 0), 108, 152); c.drawImage(body('lily'), 270, 66, 100, 147);
        for (let i = 0; i < 5; i++) { const k = ((t - 4) * .5 + i / 5) % 1; note(p, 200 + k * 60 + Math.sin(k * 9 + i) * 14, 150 - k * 120, ['#ffd25e', '#fff2b8', '#e8636f'][i % 3]); }
      } else if (t < 11.5) { // c: trên tháp nhìn xuống, sương loãng
        const k = clamp((t - 8) / 3);
        p.R(0, 0, W, H, '#2f3a5a'); p.P([[180, 220], [300, 220], [252, 70], [228, 70]], '#5a5a66');
        for (let y = 90; y < 220; y += 22) p.R(239, y, 2, 10, '#cfd3e0'); for (let y = 80; y < 220; y += 18) { const w = (y - 60) * .38; p.R(240 - w - 4, y, 3, 3, '#ffd25e'); p.R(240 + w + 2, y, 3, 3, '#ffd25e'); }
        for (let i = 0; i < 9; i++) { c.globalAlpha = .8 * (1 - k); p.E((i * 83 + t * 12) % W, 60 + (i * 29) % 90, 60, 12, '#eef4f2'); } c.globalAlpha = 1;
        if (k > .6) glow(c, 240, 66, 30, 18, .35);
      } else { // d: xe đen ngoài vòng đèn, đèn trong xe sáng mãi
        p.R(0, 0, W, H, '#17141f'); glow(c, 40, 60, 120, 90, .1);
        p.P([[150, 130], [190, 92], [310, 92], [350, 130]], '#1c1c24'); p.R(110, 128, 270, 44, '#26262e'); p.R(196, 100, 50, 28, '#ffd98a'); p.R(256, 100, 50, 28, '#ffd98a'); glow(c, 250, 114, 80, 30, .22);
        face(c, 'black', 200, 100, 30, 34); p.E(160, 176, 18, 18, '#101014'); p.E(330, 176, 18, 18, '#101014'); p.R(116, 140, 12, 8, '#565660');
        c.drawImage(iconBig('sealed'), 396, 150, 68, 68);
      }
    },
  },
};
