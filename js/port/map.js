// Bản đồ cảng 720×960 nhìn từ trên xuống (MAP-01…MAP-06): đất, kênh, cồn, bến đò, đường xe buýt,
// bờ bên kia, 24 công trình ba trạng thái, nhân vật, sương theo chương, đèn đêm. Kéo và phóng được.
export const MW = 720, MH = 960;

// chỗ đứng của từng công trình: [chương, x, y, rộng, cao]
export const PLOT = {
  rw: [1, 40, 792, 400, 44], st: [1, 252, 596, 196, 96], wh: [1, 70, 620, 112, 78], lp: [1, 40, 756, 640, 20],
  ck: [2, 324, 536, 56, 48], tw: [2, 508, 604, 56, 92], rd: [2, 598, 614, 76, 76], rn: [2, 600, 500, 92, 76],
  cf: [3, 56, 512, 104, 72], ph: [3, 52, 390, 172, 100], gd: [3, 238, 464, 150, 48], hc: [3, 248, 356, 186, 80],
  hv: [4, 460, 372, 106, 76], nc: [4, 588, 358, 108, 96], cd: [4, 452, 480, 56, 56], cb: [4, 176, 706, 150, 46],
  bt: [5, 56, 256, 128, 88], hq: [5, 208, 252, 128, 78], bd: [5, 362, 254, 110, 78], tl: [5, 494, 252, 128, 88],
  dp: [6, 638, 232, 62, 112], qt: [6, 464, 792, 220, 44], ds: [6, 392, 696, 176, 56], dg: [6, 510, 546, 52, 46],
};
const ORDER = Object.keys(PLOT);

// công trình nằm dưới điểm (x, y)
export function hit(x, y) {
  const id = [...ORDER].reverse().find(k => { const [, a, b, w, h] = PLOT[k]; return x >= a && x <= a + w && y >= b && y <= b + h; });
  return id ? { ch: PLOT[id][0], id } : null;
}
// tâm khu của một chương
export function center(ch) {
  const own = ORDER.filter(k => PLOT[k][0] === ch && k !== 'lp').map(k => PLOT[k]);
  return [own.reduce((s, p) => s + p[1] + p[3] / 2, 0) / own.length, own.reduce((s, p) => s + p[2] + p[4] / 2, 0) / own.length];
}
export const FOG = (top, ended) => ended ? 0 : [1, .6, .4, .2, .2, .2][top - 1];
// chỗ trống giữa các nhà để nhân vật đứng, không đè lên công trình hay tên
export const STAND = [[196, 606], [222, 638], [196, 654], [456, 604], [480, 630], [456, 654], [250, 536], [284, 540], [396, 540], [20, 706], [52, 708], [84, 706], [116, 708], [462, 710], [494, 708], [526, 710], [558, 708], [590, 710], [622, 708], [654, 710], [40, 838], [80, 840], [120, 838], [560, 840], [600, 838], [640, 840], [680, 838]];

// states[id] = { st: 0 đổ nát | 1 đang xây | 2 xong, lv }; people = [{ cv, x, y, met }]
export function draw(cv, { top, night, lit, fog = 0, states = {}, names = {}, labels = [], people = [] }) {
  cv.width = MW; cv.height = MH;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const E = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const P = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill(); };
  const L = (x0, y0, x1, y1, c, w = 2) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const ring = (x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  const box = (x, y, w, h, c) => { R(x - 2, y - 2, w + 4, h + 4, '#241f33'); R(x, y, w, h, c); };
  const roof = (x, y, w, h, c, c2) => { box(x, y, w, h, c); R(x, y + h / 2, w, h / 2, c2); R(x, y + h / 2 - 1, w, 3, '#241f33'); for (let i = x + 12; i < x + w; i += 14) R(i, y, 1, h, 'rgba(0,0,0,.14)'); };
  const tree = (x, y) => { E(x + 3, y + 4, 10, 8, 'rgba(0,0,0,.2)'); E(x, y, 9, 9, '#4f7a4a'); E(x - 3, y - 3, 4, 4, '#6a9a5a'); };

  // ---- nước và đất ----
  R(0, 0, MW, MH, '#4c7a8c');
  for (let i = 0; i < 150; i++) R((i * 137) % MW, 90 + (i * 41) % 130, 12, 2, '#6e9aaa');
  R(0, 0, MW, 92, '#6a8f63'); R(0, 88, MW, 6, '#c9b88a'); // bờ bên kia
  R(0, 214, MW, MH - 214, '#8a9a72'); R(0, 214, MW, 8, '#c9b88a');
  for (let i = 0; i < 520; i++) R((i * 97) % MW, 230 + (i * 53) % 640, 3, 2, i % 2 ? '#7d8c66' : '#96a67e');
  E(380, 152, 46, 22, '#c9b88a'); E(380, 150, 40, 18, '#6a8f63'); tree(366, 146); tree(396, 150); // cồn
  R(150, 196, 22, 40, '#8a6246'); for (let y = 200; y < 236; y += 8) R(150, y, 22, 2, '#623c2a'); // bến đò
  P([[188, 178], [248, 178], [238, 190], [198, 190]], '#6a4a36'); R(188, 178, 60, 3, '#a9794c'); // con đò
  const road = pts => { for (let i = 1; i < pts.length; i++) L(...pts[i - 1], ...pts[i], '#b6a88a', 14); };
  road([[161, 232], [161, 350], [230, 350], [230, 520], [348, 520], [348, 880]]);
  road([[40, 350], [680, 350]]); road([[40, 594], [690, 594]]); road([[40, 700], [690, 700]]);
  R(0, 884, MW, 44, '#5c5f68'); for (let x = 10; x < MW; x += 46) R(x, 905, 22, 3, '#d9d3c4'); // đường xe buýt
  box(300, 891, 58, 24, '#c9a24a'); for (let i = 0; i < 3; i++) R(306 + i * 15, 895, 11, 16, '#9fc4d0');
  for (const [x, y] of [[24, 250], [30, 470], [22, 600], [214, 560], [450, 590], [700, 460], [694, 720], [40, 736], [240, 730], [600, 730], [668, 856], [24, 860], [200, 380], [444, 350]]) tree(x, y);

  // ---- bờ bên kia: bốn bến, sáng sau đêm gọi ----
  for (let i = 0; i < 4; i++) {
    const x = MW * (i + .5) / 4;
    R(x - 8, 84, 16, 22, '#8a6246'); box(x - 24, 38, 48, 28, '#7d6a7a'); box(x - 4, 68, 8, 10, lit ? '#ffd25e' : '#3a4256');
  }

  // ---- công trình ----
  const DRAW = {
    rw: (x, y, w, h) => { box(x, y, w, h, '#5c5f68'); for (let i = x + 12; i < x + w - 20; i += 40) R(i, y + h / 2 - 2, 22, 4, '#e8e4d8'); for (let j = y + 6; j < y + h - 4; j += 9) R(x + 4, j, 8, 4, '#e8e4d8'); },
    qt: (x, y, w, h) => { DRAW.rw(x, y, w, h); ['#b3262e', '#4a74bd', '#4f8a6a', '#f2c23a', '#7d5a9c'].forEach((c, i) => { R(x + 22 + i * 44, y - 18, 2, 16, '#241f33'); R(x + 24 + i * 44, y - 18, 12, 8, c); }); },
    lp: (x, y, w) => { for (let i = 0; i < 20; i++) box(x + i * (w / 20) + 8, y + 6, 8, 8, '#ffd25e'); },
    st: (x, y, w, h) => { roof(x, y, w, h, '#c2674a', '#a54f38'); box(x + w / 2 - 22, y + h - 16, 44, 20, '#d9c9a0'); [20, 56, 128, 164].forEach(a => box(x + a, y + 14, 14, 12, '#9fc4d0')); },
    wh: (x, y, w, h) => { roof(x, y, w, h, '#8d97a8', '#707a8c'); box(x + w - 30, y + h - 8, 24, 12, '#8a6246'); [8, 24].forEach(a => box(x + a, y + h + 4, 12, 10, '#b8875a')); },
    ck: (x, y, w, h) => { const a = x + w / 2, b = y + h / 2; E(a, b, w / 2 + 4, h / 2 + 4, '#d9d3c4'); E(a, b, 17, 17, '#c9a45c'); E(a, b, 13, 13, '#f4efdc'); L(a, b, a + 6, b + 4, '#241f33'); L(a, b, a + 2, b - 10, '#241f33'); },
    tw: (x, y, w, h) => { P([[x + w, y + h - 20], [x + w + 30, y + h], [x + 20, y + h]], 'rgba(0,0,0,.2)'); E(x + w / 2, y + h - 24, 23, 23, '#241f33'); E(x + w / 2, y + h - 24, 20, 20, '#8d97a8'); box(x + w / 2 - 14, y + 18, 28, 46, '#565e7c'); E(x + w / 2, y + 24, 22, 22, '#241f33'); E(x + w / 2, y + 24, 19, 19, '#9fc4d0'); E(x + w / 2, y + 24, 6, 6, '#b3262e'); },
    rd: (x, y, w, h) => { box(x + 12, y + h - 22, w - 24, 20, '#707a8c'); E(x + w / 2, y + 30, 32, 32, '#241f33'); E(x + w / 2, y + 30, 29, 29, '#c9ced6'); E(x + w / 2, y + 30, 20, 20, '#aab4c0'); L(x + w / 2, y + 30, x + w / 2 + 22, y + 10, '#565e7c', 4); },
    rn: (x, y, w, h) => { roof(x, y + 14, w - 24, h - 14, '#7d5a9c', '#64467e'); L(x + w - 10, y + h, x + w - 10, y, '#241f33', 4); for (let j = 8; j < 50; j += 12) L(x + w - 20, y + j, x + w, y + j, '#8d97a8'); [9, 17].forEach(r => ring(x + w - 10, y + 2, r, 'rgba(255,210,94,.8)')); },
    cf: (x, y, w, h) => { roof(x, y, w, h - 22, '#a9794c', '#8a6246'); for (let i = 0; i < 8; i++) R(x + i * (w / 8), y + h - 22, w / 8, 10, i % 2 ? '#fbf9ee' : '#b3262e'); [18, 60].forEach(a => { E(x + a, y + h, 9, 9, '#d19a68'); E(x + a, y + h, 4, 4, '#e8e4d8'); }); },
    ph: (x, y) => { [[0, 0, 66, 44, '#b3624a'], [82, 4, 88, 40, '#6d8294'], [6, 58, 56, 40, '#4f8a6a'], [76, 56, 44, 42, '#c9955c'], [128, 58, 42, 40, '#8f3f35']].forEach(([a, b, c, d, col]) => roof(x + a, y + b, c, d, col, col)); },
    gd: (x, y, w) => { R(x, y + 12, w, 24, '#c9bd9a'); [10, 62, 114].forEach(a => box(x + a, y + 18, 28, 10, '#4f6f8f')); [48, 100].forEach(a => { E(x + a, y + 8, 7, 7, '#241f33'); E(x + a, y + 8, 5, 5, '#ffd25e'); }); },
    hc: (x, y, w, h) => { R(x, y, w, h, '#b6a88a'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (let s = 0; s < 4; s++) R(x + 10 + i * 62 + s * 10, y + 8 + j * 42, 10, 26, s % 2 ? '#fbf9ee' : ['#b3262e', '#4a74bd', '#4f8a6a'][i]); for (let i = 0; i < 12; i++) E(x + i * 16 + 6, y + h / 2, 3, 3, ['#ffd25e', '#e8636f', '#6fc3df'][i % 3]); },
    hv: (x, y, w, h) => { roof(x, y, w, h, '#4a74bd', '#3a5f9c'); box(x + 10, y + h - 20, 36, 14, '#2f5049'); },
    nc: (x, y, w, h) => { box(x, y, w, h, '#707a8c'); for (let i = 6; i < w; i += 18) R(x + i, y, 8, h - 28, '#8d97a8'); box(x + 14, y + h - 28, w - 28, 24, '#3a4256'); P([[x + 28, y + h - 16], [x + 80, y + h - 20], [x + 80, y + h - 12]], '#e8ecee'); R(x + 48, y + h - 28, 9, 24, '#e8ecee'); },
    cd: (x, y, w, h) => { const a = x + w / 2, b = y + h / 2; E(a, b, 22, 22, '#c9bd9a'); box(a - 5, b - 5, 10, 10, '#707a8c'); [['#fbf9ee', -14, 0], ['#4f8a6a', 14, 0], ['#b3262e', 0, -14]].forEach(([c, i, j]) => E(a + i, b + j, 6, 6, c)); },
    cb: (x, y, w, h) => { const m = y + h / 2; box(x + 20, m - 9, 100, 18, '#e8ecee'); P([[x + 60, m - 9], [x + 84, m - 9], [x + 62, m - 24], [x + 48, m - 24]], '#b3262e'); P([[x + 60, m + 9], [x + 84, m + 9], [x + 62, m + 24], [x + 48, m + 24]], '#b3262e'); P([[x + 20, m - 9], [x + 36, m - 9], [x + 16, m - 22], [x + 8, m - 22]], '#b3262e'); E(x + 126, m, 10, 6, '#8d97a8'); R(x + 128, m - 14, 3, 28, '#241f33'); },
    bt: (x, y, w, h) => { roof(x, y, w, h, '#c9a45c', '#a9873f'); box(x + 30, y + h - 14, 68, 20, '#e8e4d8'); for (let i = 0; i < 4; i++) E(x + 38 + i * 18, y + h + 2, 4, 4, '#8d97a8'); },
    hq: (x, y, w, h) => { roof(x, y, w, h, '#8a6246', '#704c36'); [10, 30, 50].forEach((a, i) => box(x + a, y + h + 4, 16, 12, i % 2 ? '#c9955c' : '#b8875a')); box(x + w - 28, y + 10, 16, 16, '#b3262e'); },
    bd: (x, y, w, h) => { box(x, y, w, h, '#e8dcb4'); for (let i = 14; i < w - 8; i += 26) L(x + i, y, x + i + 8, y + h, '#a89a78', 1); for (let j = 14; j < h - 6; j += 20) L(x, y + j, x + w, y + j + 6, '#a89a78', 1); [[22, 18], [70, 44], [48, 60]].forEach(([a, b]) => E(x + a, y + b, 5, 5, '#b3262e')); },
    tl: (x, y, w, h) => { roof(x, y, w, h, '#6a4a6a', '#563a56'); for (let i = 0; i < 8; i++) E(x + 8 + i * 16, y + h + 8, 4, 4, ['#ffd25e', '#e8636f', '#6fc3df'][i % 3]); box(x + w / 2 - 8, y + h / 2 - 8, 16, 16, '#ffd25e'); },
    dp: (x, y, w, h) => { box(x + 6, y + h - 40, w - 12, 36, '#7d5a9c'); L(x + w / 2, y + h - 40, x + w / 2, y + 6, '#241f33', 5); for (let j = 18; j < 70; j += 13) L(x + w / 2 - 16, y + j, x + w / 2 + 16, y + j, '#8d97a8', 3); [12, 22, 30].forEach(r => ring(x + w / 2, y + 8, r, 'rgba(255,210,94,.8)')); },
    ds: (x, y, w, h) => { roof(x, y, w, h, '#a54f5a', '#8a3d48'); for (let i = 22; i < w - 12; i += 36) { E(x + i + 5, y + h / 4, 9, 9, '#9fc4d0'); E(x + i + 5, y + h * .75, 9, 9, '#9fc4d0'); } },
    dg: (x, y, w) => { g.globalAlpha = .35; E(x + w / 2, y + 22, 34, 34, '#ffd25e'); g.globalAlpha = 1; box(x + w / 2 - 10, y + 12, 20, 22, '#ffd25e'); box(x + w / 2 - 14, y + 6, 28, 7, '#5d6580'); box(x + w / 2 - 14, y + 34, 28, 7, '#5d6580'); },
  };
  const flat = id => id === 'rw' || id === 'qt' || id === 'lp';
  for (const id of ORDER) {
    const [ch, x, y, w, h] = PLOT[id], s = states[id] || { st: 0, lv: 1 };
    if (ch > top) { // chưa mở: chỉ có cọc đánh dấu
      [[x, y + 12], [x + w - 11, y + 12], [x, y + h], [x + w - 11, y + h]].forEach(([a, b]) => { R(a, b - 12, 3, 14, '#6a4a36'); R(a + 3, b - 12, 8, 6, '#b3262e'); });
      continue;
    }
    if (s.st === 0) { // đổ nát: nền nứt, gạch vụn, cỏ
      if (id === 'lp') { for (let i = 0; i < 20; i++) L(x + i * (w / 20) + 8, y + 14, x + i * (w / 20) + (i % 2 ? 16 : 2), y + 4, '#565e7c', 3); continue; }
      R(x, y, w, h, flat(id) ? '#767a6a' : '#9a8f7c'); g.setLineDash([9, 6]); g.strokeStyle = '#5a5048'; g.lineWidth = 3; g.strokeRect(x, y, w, h); g.setLineDash([]);
      for (let i = 0; i < w * h / 260; i++) R(x + (i * 37) % (w - 7), y + (i * 23) % (h - 5), 7, 4, ['#6a6058', '#b3a690', '#6a8f4a'][i % 3]);
      continue;
    }
    if (s.st === 1) { // đang xây: nửa đã làm, nửa còn giàn giáo
      g.save(); g.beginPath(); g.rect(x - 40, y - 40, w / 2 + 40, h + 80); g.clip(); DRAW[id](x, y, w, h); g.restore();
      R(x + w / 2, y, w / 2, h, 'rgba(185,164,130,.7)'); for (let a = x + w / 2; a <= x + w; a += 14) L(a, y - 4, a, y + h + 4, '#8a6246', 2); for (let b = y; b <= y + h; b += 16) L(x + w / 2, b, x + w, b, '#c9955c', 3);
      continue;
    }
    if (!flat(id)) R(x + 7, y + 8, w, h, 'rgba(0,0,0,.18)');
    DRAW[id](x, y, w, h);
    for (let k = 1; k < s.lv; k++) { R(x + 6 + (k - 1) * 16, y - 18, 2, 18, '#241f33'); R(x + 8 + (k - 1) * 16, y - 18, 11, 8, k === 1 ? '#f2c23a' : '#e8636f'); }
  }

  // ---- nhân vật (chưa gặp thì chỉ là bóng) ----
  for (const p of people) {
    E(p.x + p.cv.width / 2, p.y + p.cv.height - 1, 10, 4, 'rgba(0,0,0,.25)');
    if (p.met) { g.drawImage(p.cv, p.x, p.y); continue; }
    const s = document.createElement('canvas'); s.width = p.cv.width; s.height = p.cv.height;
    const c = s.getContext('2d'); c.drawImage(p.cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(36,31,51,.6)'; c.fillRect(0, 0, s.width, s.height);
    g.drawImage(s, p.x, p.y);
  }

  // ---- sương (5 mức), đêm, đèn ----
  if (fog > 0) for (let i = 0; i < 90; i++) { g.globalAlpha = fog * .32; E((i * 151) % (MW + 60) - 30, 230 + (i * 89) % 660, 54 + i % 30, 20, '#eef4f2'); g.globalAlpha = 1; }
  if (night) {
    g.fillStyle = 'rgba(14,20,48,.55)'; g.fillRect(0, 0, MW, MH);
    const lamp = (x, y, r) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,214,110,.75)'); q.addColorStop(1, 'rgba(255,214,110,0)'); E(x, y, r, r, q); };
    for (const id of ORDER) {
      const [ch, x, y, w, h] = PLOT[id]; if (ch > top || states[id]?.st !== 2) continue;
      if (id === 'lp') for (let i = 0; i < 20; i++) lamp(x + i * (w / 20) + 12, y + 10, 18); else if (!flat(id)) lamp(x + w / 2, y + h - 6, 34);
    }
    if (lit) for (let i = 0; i < 4; i++) lamp(MW * (i + .5) / 4, 73, 40);
  }

  // ---- nhãn ----
  const pill = (text, x, y, size, bg = 'rgba(21,24,38,.82)') => {
    if (!text) return;
    g.font = `bold ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(text).width + 10, cx = Math.max(w / 2 + 2, Math.min(MW - w / 2 - 2, x));
    R(cx - w / 2, y - size / 2 - 3, w, size + 6, bg); g.fillStyle = '#fff'; g.fillText(text, cx, y + 1);
  };
  for (const id of ORDER) { const [ch, x, y, w, h] = PLOT[id]; if (ch <= top) pill(names[id], x + (id === 'lp' ? 60 : w / 2), y + (id === 'lp' ? -4 : h + 4), 13); }
  labels.forEach((text, i) => { const [x, y] = center(i + 1); pill(text, x, y, 16, i + 1 > top ? 'rgba(86,94,140,.95)' : 'rgba(179,38,46,.95)'); });
}

// khung kéo / phóng. onTap(x, y) nhận tọa độ trên bản đồ.
export function viewer(box, cv, onTap) {
  let s = 1, x = 0, y = 0, base = null, moved = 0;
  const pts = new Map();
  const fit = () => Math.min(box.clientWidth / MW, box.clientHeight / MH) || .5;
  const apply = () => {
    s = Math.max(fit(), Math.min(3, s));
    const w = MW * s, h = MH * s, W = box.clientWidth, H = box.clientHeight;
    x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x));
    y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, y));
    cv.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  };
  const zoomAt = (k, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
    const n = Math.max(fit(), Math.min(3, s * k)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; apply();
  };
  const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const mid = () => { const [a, b] = [...pts.values()]; return b ? { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) } : null; };
  box.onpointerdown = e => { box.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, at(e)); if (pts.size === 1) moved = 0; base = mid(); };
  box.onpointermove = e => {
    const old = pts.get(e.pointerId); if (!old) return;
    const p = at(e); pts.set(e.pointerId, p);
    if (pts.size === 1) { x += p[0] - old[0]; y += p[1] - old[1]; moved += Math.hypot(p[0] - old[0], p[1] - old[1]); apply(); return; }
    const m = mid(); moved = 99;
    if (m && base?.d) { x += m.cx - base.cx; y += m.cy - base.cy; zoomAt(m.d / base.d, m.cx, m.cy); }
    base = m;
  };
  box.onpointerup = box.onpointercancel = e => {
    const had = pts.delete(e.pointerId); base = mid();
    if (had && e.type === 'pointerup' && !pts.size && moved < 8) { const [px, py] = at(e); onTap((px - x) / s, (py - y) / s); }
  };
  box.onwheel = e => { e.preventDefault(); const [cx, cy] = at(e); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, cx, cy); };
  // mở ra: nhìn vào khu của chương đang xem
  return {
    focus(ch) { s = Math.max(fit(), Math.min(1.2, box.clientWidth / 440)); const [a, b] = center(ch); x = box.clientWidth / 2 - a * s; y = box.clientHeight / 2 - b * s; apply(); },
    zoom: k => zoomAt(k),
    all() { s = fit(); apply(); },
    get state() { return { s, x, y }; },
  };
}
