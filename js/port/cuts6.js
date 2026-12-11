// Cắt cảnh chương 6 (cat-canh.md dòng 6.x; bốn đoạn mức A theo do-hoa/06).
import { W, H, glow } from './art.js';
import { body, bare, iconBig } from './people.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
const stars = (p, t, bg = '#0f1428') => { p.R(0, 0, W, H, bg); for (let i = 0; i < 60; i++) if ((Math.floor(t * 3) + i) % 11) p.R((i * 97) % W, (i * 53) % 130, i % 7 ? 1 : 2, i % 7 ? 1 : 2, '#e8ecff'); };
const plane = (p, x, y, k = 1) => { p.P([[x, y], [x + 30 * k, y - 10 * k], [x + 100 * k, y - 10 * k], [x + 124 * k, y], [x + 100 * k, y + 12 * k], [x + 30 * k, y + 12 * k]], '#e8ecee'); p.P([[x, y], [x, y - 28 * k], [x + 24 * k, y - 10 * k]], '#b3262e'); p.P([[x + 52 * k, y], [x + 86 * k, y], [x + 64 * k, y + 32 * k], [x + 44 * k, y + 32 * k]], '#b3262e'); };
const clock = (p, x, y, r, h, m) => {
  p.E(x, y, r, r, '#c9a45c'); p.E(x, y, r - 5, r - 5, '#f4efdc');
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.R(x + Math.sin(a) * (r - 12) - 1, y - Math.cos(a) * (r - 12) - 1, 3, 3, OUT); }
  const hand = (turn, len, w) => p.L(x, y, x + Math.sin(turn * Math.PI * 2) * len, y - Math.cos(turn * Math.PI * 2) * len, OUT, w);
  hand((h + m / 60) / 12, r * .45, 5); hand(m / 60, r * .7, 3);
};
const lamp = (p, c, x, y, lit) => { p.R(x - 8, y - 22, 16, 4, '#8d97a8'); p.E(x, y - 8, 10, 13, '#c9d6da'); if (lit) { glow(c, x, y - 8, 40, 36, .22); p.P([[x, y - 18], [x + 6, y - 6], [x, y], [x - 6, y - 6]], '#ffb347'); } p.R(x - 10, y + 3, 20, 8, '#b3262e'); };
const faces = (c, list, x, y, w, gap, shown) => list.forEach((who, i) => { if (i < shown) c.drawImage(bare(who), x + i * gap, y, w, Math.round(w * 1.15)); });

export const CUTS6 = {
  '6.1': {
    name: 'Túi thư vơi dần', secs: 3, loop: true, sfx: [[.2, 'sweep'], [1.2, 'sweep'], [2.2, 'sweep']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#d9cba4'); p.R(0, 170, W, 50, '#a89a78');
      const k = clamp(t / 3), w = 80 - k * 46;
      p.E(90, 150, w / 2 + 6, 30 - k * 14, '#9b86bd'); p.L(70, 130, 110, 130, '#6a5a8a', 4);
      ['henry', 'lily', 'walter', 'rosie'].forEach((who, i) => { const x = 180 + i * 72; c.drawImage(body(who), x, 100, 48, 70); const u = clamp((t - i * .4) / 1.2); if (u > 0) { const ex = 90 + (x + 14 - 90) * u, ey = 140 - Math.sin(u * Math.PI) * 90; p.R(ex, ey, 22, 15, '#fbf9ee'); p.P([[ex, ey], [ex + 22, ey], [ex + 11, ey + 8]], '#ded1b6'); } });
    },
  },
  '6.2': {
    name: 'Nhịp thứ mười', secs: 3, loop: true, sfx: [[.1, 'tick'], [2.2, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#2a2438'); for (let i = 0; i < 5; i++) p.R(30, 80 + i * 14, 420, 1, '#6a6488');
      for (let i = 0; i < 10; i++) { const on = i < 9 ? t > i * .18 : t > 2.2, x = 52 + i * 42, y = 80 + ((i * 3) % 5) * 14; if (on) { if (i === 9) glow(c, x, y, 28, 28, .25); p.E(x, y, 8, 6, i === 9 ? '#ffd25e' : '#e8ecee'); p.R(x + 6, y - 28, 2, 28, i === 9 ? '#ffd25e' : '#e8ecee'); } else p.E(x, y, 4, 3, '#565e8c'); }
    },
  },
  '6.3': {
    name: 'Đèn từ cảng xa', secs: 8, sfx: [[.4, 'soft'], [1.8, 'soft'], [3.2, 'soft'], [4.6, 'soft'], [6, 'chime']],
    draw(p, c, t) {
      stars(p, t); p.R(0, 130, W, 90, '#25406a'); for (let i = 0; i < 24; i++) p.R(((i * 71) + t * 14) % W, 140 + (i * 29) % 76, 16, 2, '#3a5a8a');
      for (let b = 0; b < 3; b++) {
        const x = -150 + clamp((t - b * 1.2) / 4.5) * (170 + (2 - b) * 150), y = 150 + b * 18;
        p.P([[x, y], [x + 130, y], [x + 108, y + 22], [x + 18, y + 22]], '#7d5a40');
        ['noah', 'tom', 'clara'].forEach((who, i) => { const px = x + 14 + i * 36; c.drawImage(body(who), px, y - 40, 30, 44); glow(c, px + 28, y - 18, 14, 14, .3); p.R(px + 25, y - 22, 6, 8, ['#ffd25e', '#7fe0a8', '#ff9a8a'][(i + b) % 3]); });
      }
    },
  },
  '6.4': {
    name: 'Lời gọi', secs: 25, sfx: [[.4, 'tick'], [1.4, 'tick'], [2.4, 'tick'], [3.6, 'thud'], [5.4, 'static'], [11.2, 'static'], [18.4, 'chime'], [20, 'chime'], [21.6, 'chime']],
    draw(p, c, t) {
      if (t < 5) { // a: đồng hồ 4:16 → 4:17
        p.R(0, 0, W, H, '#14101c'); clock(p, 240, 108, 88, 4, t < 3.6 ? 16 : 17);
      } else if (t < 11) { // b: tay Lame cầm micro
        p.R(0, 0, W, H, '#2a2438'); glow(c, 240, 100, 180, 120, .12); c.drawImage(bare('lame'), 150, 40, 130, 150);
        p.R(292, 96, 16, 60, '#5d6580'); p.E(300, 90, 18, 22, '#8d97a8'); for (let y = 74; y < 108; y += 7) p.R(286, y, 28, 2, '#5d6580');
        const k = clamp((t - 8) / 1.5); if (k > 0) p.P([[W - k * 220, 128], [W - k * 220 + 36, 116], [W - k * 220 + 220, 150], [W - k * 220 + 220, 176]], '#e2ae85');
      } else if (t < 18) { // c: Lame nói, sóng đài nở ra khỏi cảng
        stars(p, t);
        for (let i = 0; i < 4; i++) { const r = ((t - 11) * 52 + i * 70) % 280; c.globalAlpha = 1 - r / 280; c.strokeStyle = '#7fe0a8'; c.lineWidth = 3; c.beginPath(); c.arc(240, 170, r + 10, Math.PI, 0); c.stroke(); c.globalAlpha = 1; }
        p.R(160, 176, 160, 44, '#3d4256'); p.R(196, 190, 18, 14, '#ffd25e'); p.R(262, 190, 18, 14, '#ffd25e'); c.drawImage(bare('lame'), 205, 92, 70, 82);
      } else { // d: lần lượt từng người đáp
        p.R(0, 0, W, H, '#14101c');
        const n = Math.floor((t - 18) / .55) + 1;
        faces(c, ['lily', 'henry', 'nora', 'black', 'walter', 'mia'], 24, 26, 66, 74, n);
        faces(c, ['rosie', 'hugo', 'tom', 'stella', 'cole', 'daisy'], 24, 122, 66, 74, n - 6);
      }
    },
  },
  '6.5': {
    name: 'Chuyến 417 hạ cánh', secs: 25, sfx: [[.4, 'engine'], [2.4, 'static'], [6.4, 'engine'], [8.4, 'engine'], [13.6, 'soft'], [15, 'soft'], [19.6, 'chime'], [22, 'fanfare']],
    draw(p, c, t) {
      if (t < 6) { // a: chấm sáng rời vòng, Bella cất cánh, hai nháy trắng đổi nhau
        stars(p, t); p.R(0, 180, W, 40, '#242b3c'); plane(p, 60 + t * 34, 178 - t * 14, .7);
        const x = 380 - t * 10, y = 44 + t * 4; c.strokeStyle = '#3a5a6a'; c.beginPath(); c.arc(380, 44, 30, 0, 7); c.stroke();
        if (t % 1 < .25 || (t % 1 > .35 && t % 1 < .5)) { p.E(x, y, 5, 5, '#fff'); glow(c, x, y, 28, 28, .3); }
        if (t % 1 > .6 && t % 1 < .75) p.E(150 + t * 34, 160 - t * 14, 4, 4, '#fff');
      } else if (t < 13) { // b: hai đèn hạ xuống, sương kéo đi
        const k = clamp((t - 6) / 6); stars(p, t, k > .6 ? '#3a3a68' : '#0f1428'); p.R(0, 176, W, 44, '#242b3c'); for (let x = 20; x < W; x += 40) p.R(x, 200, 10, 3, '#ffd25e');
        [0, 1].forEach(i => { const x = 90 + k * 220 + i * 56, y = 40 + k * 130; p.E(x, y, 5, 5, '#fff'); glow(c, x, y, 26, 26, .35); }); plane(p, 70 + k * 220, 36 + k * 130, .8);
        c.globalAlpha = .75; for (let i = 0; i < 9; i++) p.E(i * 60 + k * 620, 168 + (i % 3) * 12, 52, 18, '#dfe6e8'); c.globalAlpha = 1;
      } else if (t < 19) { // c: bốn bến bên kia
        stars(p, t); p.R(0, 120, W, 100, '#25406a');
        [60, 180, 300, 420].forEach((x, i) => { p.R(x - 30, 108, 60, 14, '#4a3a38'); p.R(x - 2, 80, 4, 28, '#7d5a40'); const on = t - 13 > .6 + i * 1.2; p.R(x - 6, 70, 12, 11, on ? '#ffd25e' : '#3d4256'); if (on) { glow(c, x, 76, 34, 28, .3); p.R(x - 3, 126, 6, 40, 'rgba(255,210,94,.35)'); } });
      } else { // d: Elias xuống thang, nhận áo, nhìn người chơi
        p.R(0, 0, W, H, '#ffe2b0'); p.R(0, 160, W, 60, '#8e9a86'); p.P([[40, 160], [110, 70], [140, 70], [80, 160]], '#8d97a8'); for (let i = 0; i < 6; i++) p.R(52 + i * 12, 148 - i * 15, 24, 4, '#5d6580');
        const k = clamp((t - 19) / 2.5); c.drawImage(body('elias'), 96 + k * 130, 30 + k * 40, 76, 110);
        if (t > 22) { c.drawImage(iconBig('jacket'), 300, 90, 56, 56); c.drawImage(bare('elias'), 372, 40, 84, 98); }
      }
    },
  },
  '6.6': {
    name: 'Chiếc chổi', secs: 10, sfx: [[.8, 'sweep'], [2.4, 'sweep'], [4, 'sweep'], [5.6, 'sweep'], [7.2, 'sweep'], [8.8, 'sweep']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#cfd8c8'); p.R(0, 130, W, 90, '#9aa48c');
      c.globalAlpha = 1 - clamp(t / 4) * .75; ['henry', 'lily', 'walter', 'rosie', 'tom'].forEach((who, i) => c.drawImage(body(who), 18 + i * 42, 66 - (t * 6 + i * 3) % 6, 34, 50)); c.globalAlpha = 1;
      p.R(240, 168, 80, 36, '#c9b88a'); p.R(242, 170, 76, 32, '#e8dcb4');
      const s = Math.sin(t * 4) * 12; c.drawImage(bare('daisy'), 222, 76, 56, 66); p.R(232, 136, 36, 40, '#6a8fc4'); p.L(262, 140, 288 + s, 186, '#7d5a40', 4); p.P([[280 + s, 182], [298 + s, 182], [304 + s, 198], [276 + s, 198]], '#d9a845');
      p.R(392, 54, 64, 150, '#5d4a68'); p.R(398, 60, 52, 144, '#ffe2b0'); c.drawImage(body('grant'), 410, 112, 34, 50);
    },
  },
  '6.7': {
    name: 'Đèn gác lên tháp', secs: 20, sfx: [[.5, 'tick'], [2, 'tick'], [3.5, 'tick'], [5, 'tick'], [6.4, 'soft'], [13.4, 'chime'], [14.4, 'chime'], [15.4, 'chime'], [16.4, 'chime'], [17.4, 'chime'], [18.4, 'fanfare']],
    draw(p, c, t) {
      if (t < 6) { // a: que diêm qua bốn tay
        p.R(0, 0, W, H, '#1a1630');
        ['elias', 'arthur', 'lame'].forEach((who, i) => c.drawImage(bare(who), 40 + i * 110, 50, 80, 94));
        p.R(386, 70, 60, 60, '#e2ae85'); c.fillStyle = '#e8ecff'; c.textAlign = 'center'; c.font = 'bold 13px system-ui'; c.fillText('Bạn', 416, 158);
        const x = 80 + clamp(t / 5.4) * 336; p.R(x, 160, 4, 22, '#c9965f'); p.E(x + 2, 156, 4, 6, '#ffb347'); glow(c, x + 2, 156, 24, 24, .3);
      } else if (t < 13) { // b: đèn lên đỉnh tháp
        stars(p, t); p.P([[200, 40], [280, 40], [310, 220], [170, 220]], '#a89a8a'); p.R(188, 34, 104, 8, '#7a6a5a'); const k = clamp((t - 6.4) / 6);
        p.R(338, 36, 4, 180 - k * 150, '#c9b88a'); p.E(340, 36, 8, 8, '#8d97a8'); lamp(p, c, 340, 200 - k * 152, true);
      } else { // c: nhìn từ tháp, sáu công trình sáng theo thứ tự đã xây
        stars(p, t, '#0d1028'); p.R(0, 130, W, 90, '#1d2140');
        ['Nhà ga', 'Tháp', 'Phố', 'Học viện', 'Bảo tàng', 'Đại sảnh'].forEach((name, i) => {
          const x = 14 + i * 78, on = t > 13.4 + i;
          p.R(x, 130, 62, 46, '#2e3452'); p.P([[x - 3, 131], [x + 31, 108], [x + 65, 131]], '#252a44'); [10, 38].forEach(dx => p.R(x + dx, 144, 14, 14, on ? '#ffd25e' : '#3d4256'));
          if (on) { glow(c, x + 31, 152, 44, 34, .22); c.fillStyle = '#ffe2a0'; c.textAlign = 'center'; c.font = '11px system-ui'; c.fillText(name, x + 31, 192); }
        });
        lamp(p, c, 240, 46, true);
      }
    },
  },
  '6.8': {
    name: 'Điểm cuối: Cảng AVION', secs: 20, sfx: [[.3, 'engine'], [2.6, 'engine'], [7.5, 'chime'], [13.6, 'fanfare']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#bfe0ee'); p.E(400, 44, 26, 26, '#ffe2a0'); glow(c, 400, 44, 110, 90, .2); p.R(0, 150, W, 70, '#8e9a86'); p.R(0, 180, W, 40, '#6a7080');
      if (t < 6) { // a: xe buýt chạy tới
        const x = -170 + clamp(t / 5) * 300;
        p.R(x, 110, 160, 66, '#d3503e'); p.R(x + 4, 104, 152, 10, '#b3262e'); for (let i = 0; i < 4; i++) p.R(x + 10 + i * 36, 120, 28, 22, '#e8f4f8'); p.E(x + 34, 178, 13, 13, OUT); p.E(x + 126, 178, 13, 13, OUT);
      } else if (t < 13) { // b: bảng tuyến đủ hai đầu
        p.R(90, 50, 300, 120, '#17171d'); p.R(96, 56, 288, 108, '#24242c');
        c.textAlign = 'center'; c.fillStyle = '#f4efdc'; c.font = 'bold 17px system-ui'; c.fillText('TUYẾN SỐ 1', 240, 82); p.R(130, 106, 220, 3, '#ffc857'); p.E(130, 107, 8, 8, '#ffc857'); p.E(350, 107, 8, 8, t > 7.5 ? '#ffc857' : '#565e8c');
        c.font = '13px system-ui'; c.fillText('Thành phố', 144, 140); if (t > 7.5) { c.fillStyle = '#ffd25e'; c.font = 'bold 15px system-ui'; c.fillText('Cảng AVION', 336, 140); }
      } else { // c: lia khắp cảng, chữ "Hết"
        const pan = clamp((t - 13) / 5) * 300;
        for (let i = 0; i < 9; i++) { const x = i * 100 - pan; p.R(x, 110, 70, 60, ['#8a6a56', '#7a6a8a', '#a89a8a', '#6a7280'][i % 4]); p.P([[x - 4, 111], [x + 35, 88], [x + 74, 111]], '#5d4a68'); [12, 44].forEach(dx => p.R(x + dx, 126, 14, 14, '#ffd25e')); }
        if (t > 16) { c.globalAlpha = clamp((t - 16) / 2); c.fillStyle = '#241f33'; c.textAlign = 'center'; c.font = 'bold 44px system-ui'; c.fillText('Hết', 240, 66); c.globalAlpha = 1; }
      }
    },
  },
};
