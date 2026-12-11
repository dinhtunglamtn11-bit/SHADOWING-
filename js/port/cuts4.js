// Cắt cảnh chương 4 (cat-canh.md dòng 4.x; mức A “Cất cánh”, “Đốm đỏ trong sương” theo do-hoa/04).
import { W, H, glow, sprites } from './art.js';
import { body, bare } from './people.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
const night = (p, t) => { p.R(0, 0, W, H, '#141b30'); p.R(0, 120, W, 100, '#1f2a40'); for (let i = 0; i < 34; i++) if ((Math.floor(t * 3) + i) % 9) p.R((i * 97) % W, (i * 37) % 110, 1, 1, '#e8ecff'); };
const wings = (p, x, y, side) => { // nửa cánh huy hiệu; side: -1 trái, 1 phải
  p.P([[x, y], [x + side * 92, y - 18], [x + side * 76, y + 6], [x + side * 88, y + 10], [x + side * 60, y + 20], [x, y + 26]], '#d9a845');
  p.L(x + side * 10, y + 8, x + side * 76, y - 8, '#f3d583', 2);
};
const flat = (p, x, y, k = 1) => { // máy bay nhìn ngang
  p.P([[x, y], [x + 30 * k, y - 10 * k], [x + 100 * k, y - 10 * k], [x + 124 * k, y], [x + 100 * k, y + 12 * k], [x + 30 * k, y + 12 * k]], '#e8ecee');
  p.P([[x, y], [x, y - 28 * k], [x + 24 * k, y - 10 * k]], '#b3262e');
  p.P([[x + 52 * k, y], [x + 86 * k, y], [x + 64 * k, y + 32 * k], [x + 44 * k, y + 32 * k]], '#b3262e');
};

export const CUTS4 = {
  '4.1': {
    name: 'Đường bay trên giấy', secs: 3, loop: true, sfx: [[.2, 'sweep'], [1.8, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#8a5a3c'); p.R(50, 24, 380, 172, '#efe6c8');
      for (let x = 90; x < 420; x += 56) p.R(x, 24, 1, 172, '#d3c59e'); for (let y = 66; y < 196; y += 44) p.R(50, y, 380, 1, '#d3c59e');
      const pts = [[90, 160], [150, 116], [226, 136], [296, 76], [386, 62]], k = clamp(t / 2.4) * (pts.length - 1);
      let tip = pts[0];
      for (let i = 0; i < pts.length - 1; i++) { const u = clamp(k - i); if (!u) break; const [a, b] = pts[i], [d, e] = pts[i + 1]; tip = [a + (d - a) * u, b + (e - b) * u]; p.L(a, b, tip[0], tip[1], '#b3262e', 3); }
      pts.forEach(([x, y]) => p.E(x, y, 5, 5, '#3d4256'));
      p.L(tip[0], tip[1], tip[0] + 34, tip[1] - 40, '#e8c24a', 6); p.R(380 + (t > 2.4 ? Math.sin(t * 30) * 8 : 0), 160, 34, 20, '#e3897c');
    },
  },
  '4.2': {
    name: 'Hai nửa cánh huy hiệu', secs: 6, sfx: [[2.6, 'thud']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#5f3d2b'); for (let y = 30; y < H; y += 34) p.R(0, y, W, 2, '#4a2e20');
      const k = clamp(t / 2.6), gap = 12 + (1 - k) * 110;
      wings(p, 240 - gap / 2, 100, -1); wings(p, 240 + gap / 2, 105, 1); // vết gãy không khớp hẳn
      if (k >= 1) glow(c, 240, 112, 60, 44, .08);
    },
  },
  '4.3': {
    name: 'Cuộn băng cuối của Cole', secs: 8, sfx: [[.2, 'static'], [1.4, 'static'], [2.6, 'static'], [6.4, 'soft']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#2c3442'); p.R(0, 170, W, 50, '#464c58');
      p.R(40, 60, 190, 100, '#6a4a36'); const a = -Math.min(t, 4) * 5; // quay ngược rồi đứng
      [88, 182].forEach(x => { p.E(x, 106, 30, 30, '#2b2336'); p.E(x, 106, 8, 8, '#c9ced6'); for (let i = 0; i < 3; i++) p.L(x, 106, x + Math.cos(a + i * 2.1) * 28, 106 + Math.sin(a + i * 2.1) * 28, '#8d97a8', 3); });
      const sit = clamp((t - 3.4) / 1.4);
      c.drawImage(body('cole'), 292, 40 + sit * 54, 96, 135);
      if (t > 6) { p.R(398, 164, 22, 20, '#e8e4d8'); p.R(420, 169, 6, 9, '#e8e4d8'); for (let j = 0; j < 22; j += 4) { c.globalAlpha = 1 - j / 24; p.R(408 + Math.sin(j / 5 + t * 4) * 4, 160 - j, 2, 2, '#fff'); } c.globalAlpha = 1; }
    },
    caption: t => (t > 4.4 ? '' : 'Rè…'),
  },
  '4.4': {
    name: 'Mất điện', secs: 8, sfx: [[.8, 'thud'], [1.4, 'engine'], [3.6, 'creak'], [4.4, 'creak'], [5.2, 'creak'], [6.4, 'chime']],
    draw(p, c, t) {
      const lit = t < .8 || t > 6.2;
      p.R(0, 0, W, H, lit ? '#2f3a52' : '#0c0f1a'); p.R(0, 170, W, 50, lit ? '#464c58' : '#14161f');
      for (let x = 60; x < 460; x += 70) { p.R(x, 40, 26, 20, lit ? '#ffd25e' : '#2b3040'); if (lit) glow(c, x + 13, 50, 30, 22, .12); }
      if (t > 1.2 && t < 5) { p.R(380, 142, 74, 28, '#1c1c24'); p.R(396, 128, 42, 16, '#26262e'); p.R(376, 152, 8, 8, '#fff2b8'); glow(c, 330, 156, 110, 28, .2); [394, 440].forEach(x => p.E(x, 172, 9, 9, '#101014')); }
      if (t > 3.2) {
        const a = t * 6; p.E(130, 150, 24, 24, '#8d97a8'); p.E(130, 150, 18, 18, lit ? '#464c58' : '#14161f'); p.L(130, 150, 130 + Math.cos(a) * 24, 150 + Math.sin(a) * 24, '#c4604a', 4);
        ['max', 'henry', 'jack', 'rosie', 'walter'].slice(0, Math.min(5, 1 + Math.floor((t - 3.2) * 2))).forEach((w, i) => { const img = body(w); c.drawImage(img, 160 + i * 42, 188 - img.height * 1.5, img.width * 1.5, img.height * 1.5); });
      }
    },
  },
  '4.5': {
    name: 'Đèn nháy hai cái', secs: 5, loop: true, sfx: [[.3, 'tick'], [1, 'tick'], [2.3, 'tick'], [3.6, 'tick']],
    draw(p, c, t) {
      night(p, t); p.R(232, 70, 16, 150, '#5d6580'); p.R(214, 48, 52, 28, '#2b3040'); p.P([[206, 50], [240, 30], [274, 50]], '#8f3f35');
      const on = (a, b) => t >= a && t < b, col = on(.3, .7) || on(1, 1.4) ? '#f4f6ff' : on(2.3, 3) ? '#5fd08a' : on(3.6, 4.3) ? '#e0524a' : '';
      p.E(240, 62, 11, 11, col || '#4a5068'); if (col) { glow(c, 240, 62, 130, 80, .14); glow(c, 240, 62, 50, 34, .2); }
    },
    caption: t => (t >= 3.6 && t < 4.3 ? 'Đỏ' : t >= 2.3 && t < 3 ? 'Xanh' : (t >= .3 && t < 1.4 ? 'Trắng, trắng' : '')),
  },
  '4.6': {
    name: 'Gói suất thứ năm', secs: 5, loop: true, sfx: [[.4, 'soft'], [1.2, 'soft'], [2, 'soft'], [2.8, 'soft'], [4, 'chime']],
    draw(p, c, t) {
      p.R(0, 0, W, H, '#7d5a44'); p.R(20, 140, 440, 14, '#b87d52'); p.R(0, 154, W, 66, '#5f3d2b');
      const n = Math.min(5, 1 + Math.floor(t / .8));
      for (let i = 0; i < n; i++) { const x = 40 + i * 84; p.R(x, 96, 62, 44, i < 4 ? '#d9b98a' : '#efe6d0'); p.R(x + 28, 96, 6, 44, '#b3262e'); p.R(x, 114, 62, 5, '#b3262e'); p.E(x + 31, 94, 9, 5, '#b3262e'); if (i < 4) { p.R(x + 6, 122, 20, 12, '#f4efdc'); c.fillStyle = OUT; c.font = 'bold 10px system-ui'; c.textAlign = 'center'; c.fillText('417', x + 16, 131); } }
      c.drawImage(bare('hugo'), 20, 6, 70, 80);
    },
  },
  '4.7': {
    name: 'Cất cánh', secs: 15, sfx: [[.4, 'chime'], [2, 'chime'], [4.2, 'engine'], [6, 'engine'], [8.2, 'engine'], [9.6, 'fanfare'], [11.8, 'static']],
    draw(p, c, t) {
      if (t < 4) { // a: 40 đèn sáng nối đuôi
        night(p, t); p.P([[130, 220], [350, 220], [258, 70], [222, 70]], '#464c58');
        const n = Math.floor(t * 11);
        for (let i = 0; i < 40; i++) { const k = Math.floor(i / 2) / 19, y = 214 - k * 138, w = 104 - k * 86, x = 240 + (i % 2 ? w : -w); const on = i <= n; p.R(x - 2, y, 5, 4, on ? '#ffd25e' : '#4a5068'); if (on) glow(c, x, y + 2, 10, 7, .14); }
      } else if (t < 8) { // b: buồng lái, cánh quạt quay
        p.R(0, 0, W, H, '#2b3040'); p.P([[30, 20], [450, 20], [420, 130], [60, 130]], '#1f2a40'); p.R(236, 20, 8, 110, '#3d4256');
        p.E(240, 70, 62, 6 + Math.abs(Math.sin(t * 24)) * 4, '#c9ced6');
        ['cole', 'bella', 'lame'].forEach((w, i) => c.drawImage(bare(w), 60 + i * 130, 104, 96, 112));
        const bird = sprites(false).pip; c.drawImage(bird, 424, 140, bird.width * 1.6, bird.height * 1.6);
      } else if (t < 12) { // c: rời đất, cảng nhỏ dần
        const k = clamp((t - 8) / 4), s = 1 - k * .6;
        night(p, t);
        for (let i = 0; i < 12; i++) { const x = 240 + (i - 5.5) * 30 * s, y = 196 - k * 6; p.R(x, y, 5 * s + 1, 4 * s + 1, '#ffd25e'); }
        p.R(240 - 90 * s, 184, 40 * s, 14 * s, '#52646f'); p.R(240 + 40 * s, 176, 14 * s, 28 * s, '#5d6580');
        flat(p, 60 + k * 250, 168 - k * 130, 1 - k * .35);
      } else { // d: Stella trên nóc tháp giơ bộ đàm
        night(p, t); p.R(150, 150, 180, 70, '#3d4c66'); p.R(136, 142, 208, 10, '#52646f');
        c.drawImage(body('stella'), 168, 100, 150, 60); p.R(296, 82, 14, 26, '#24242c'); p.R(300, 70, 3, 12, '#8d97a8');
        for (let i = 0; i < 3; i++) { const r = 8 + ((t * 26 + i * 16) % 46); c.globalAlpha = 1 - r / 56; for (let a = -.8; a <= .8; a += .16) p.R(302 + Math.cos(a) * r, 72 + Math.sin(a) * r, 2, 2, '#ffd25e'); c.globalAlpha = 1; }
        flat(p, 380 + (t - 12) * 14, 36 - (t - 12) * 6, .3);
      }
    },
  },
  '4.8': {
    name: 'Đốm đỏ trong sương', secs: 20, sfx: [[.2, 'engine'], [2.2, 'engine'], [4.4, 'engine'], [6.6, 'tick'], [7.8, 'tick'], [15.4, 'thud']],
    draw(p, c, t) {
      const fog = () => { p.R(0, 0, W, H, '#dfe6e8'); for (let i = 0; i < 12; i++) { c.globalAlpha = .55; p.E(((i * 97 + t * 14) % (W + 120)) - 60, 20 + (i * 53) % 190, 70, 14, i % 2 ? '#eef4f2' : '#cdd8dc'); } c.globalAlpha = 1; };
      if (t < 5) { // a: đốm đỏ đi cung chậm
        fog(); const k = clamp(t / 4.6), x = 70 + k * 130, y = 120 - Math.sin(k * Math.PI) * 54;
        glow(c, x, y, 40, 30, .16); p.E(x, y, 6, 6, '#e0524a');
      } else if (t < 10) { // b: tay Cole nháy trắng hai cái
        p.R(0, 0, W, H, '#2b3040'); p.R(150, 60, 180, 130, '#52606f'); p.R(214, 110, 52, 50, '#2b3040');
        const down = (t > 6.4 && t < 6.9) || (t > 7.6 && t < 8.1);
        p.L(240, 135, 240, down ? 164 : 106, '#c9ced6', 7); p.E(240, down ? 164 : 106, 9, 9, '#f4f6ff'); p.P([[330, 220], [266, down ? 168 : 112], [292, down ? 156 : 100], [390, 220]], '#6f6a66');
        if (down) { c.globalAlpha = .55; p.R(0, 0, W, H, '#fff'); c.globalAlpha = 1; }
      } else if (t < 15) { // c: mặt Lame, miệng mở, không tiếng
        p.R(0, 0, W, H, '#cdd8dc'); const img = bare('lame', 'sad'); c.drawImage(img, 140, 6, 200, 232);
        const open = clamp((t - 11) / 1.4); p.E(236, 142, 12, 3 + open * 11, '#5a2d28');
      } else { // d: kim xăng chạm vạch giữa, tay Bella đặt lên vai Cole
        p.R(0, 0, W, H, '#2b3040'); p.E(140, 130, 74, 74, '#c9a45c'); p.E(140, 130, 66, 66, '#f4efdc');
        for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); p.L(140 + Math.cos(a) * 52, 130 + Math.sin(a) * 52, 140 + Math.cos(a) * 62, 130 + Math.sin(a) * 62, OUT, i === 4 ? 4 : 1); }
        const a = Math.PI * (1.85 - .35 * clamp((t - 15) / 2.6)); p.L(140, 130, 140 + Math.cos(a) * 50, 130 + Math.sin(a) * 50, '#b3262e', 3);
        c.drawImage(bare('cole'), 260, 70, 120, 140);
        const k = clamp((t - 17) / 1.6); p.R(430 - k * 84, 164, 60, 14, '#f6cfa6'); p.R(450 - k * 84, 162, 60, 18, '#3f5a8a');
      }
    },
    caption: t => (t > 8.6 && t < 10 ? 'Trắng. Trắng.' : ''),
  },
};
