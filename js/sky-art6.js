// Trời và sao (20 món).
const K = '#2b1d3a', WH = '#ffffff', NO = { sh: false }, FLAT = { sh: false, rim: false };
const face = (p, x, y, d = 8) => p.eye(x, y).eye(x + d, y).ln(x + d / 2 - 1, y + 3, x + d / 2 + 1, y + 3, K).blush(x - 4, y + 3).blush(x + d + 2, y + 3);
const star = (cx, cy, r, r2 = r * 0.46, turn = 0, n = 5) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = -1.571 + turn + i * Math.PI / n, q = i % 2 ? r2 : r; pts.push(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } return pts; };

export const WEATHER = {
  weather1(p) { // mây cười
    p.cloud(32, 23 + p.s, 12); face(p, 27, 26 + p.s, 10); p.spark(9, 8).spark(56, 40, '#cfe8ff', 0.5);
  },
  weather2(p) { // giọt mưa
    const w = p.s;
    p.po([32, 2, 40, 17, 46, 28, 18, 28, 24, 17], '#5ab8ff'); p.el(32, 30, 15 + w, 14 - w, '#5ab8ff', { rim: false });
    p.el(25, 22, 2.6, 5, '#cfeeff', { rot: 0.4, sh: false, rim: false }); face(p, 28, 29); p.bubble(53, 14, 2.4).bubble(9, 32, 2, 0.5);
  },
  weather3(p) { // bông tuyết
    const t = p.f * 1.047;
    for (let i = 0; i < 6; i++) { const a = t + i * 1.047, c = Math.cos(a), s = Math.sin(a); p.ln(32, 24, 32 + c * 22, 24 + s * 21, '#bfe8ff', 3); for (const d of [13, 18]) for (const k of [-0.8, 0.8]) p.ln(32 + c * d, 24 + s * d, 32 + c * d + Math.cos(a + k) * 6, 24 + s * d + Math.sin(a + k) * 6, '#e8f8ff', 2); }
    p.el(32, 24, 10, 10, '#e8f8ff'); face(p, 29, 23, 6); p.dust(8, 8, WH).dust(57, 38, WH, 0.5);
  },
  weather4(p) { // tia chớp
    const j = p.s;
    p.po([30 + j, 1, 50 + j, 1, 39, 18, 52, 18, 20 - j, 47, 29, 27, 14, 27], '#ffd42a'); p.po([33 + j, 4, 45 + j, 4, 36, 18, 33, 17], '#fff3a0', FLAT);
    face(p, 29, 21); p.spark(9, 10, '#fff1a8').spark(55, 34, '#fff1a8', 0.4).spark(12, 40, '#cfe8ff', 0.7);
  },
  weather5(p) { // mặt trời con
    const t = p.f * 0.785;
    for (let i = 0; i < 8; i++) { const a = t + i * 0.785, r = i % 2 ? 22 : 24; p.po([32 + Math.cos(a - 0.22) * 14, 24 + Math.sin(a - 0.22) * 14, 32 + Math.cos(a) * r, 24 + Math.sin(a) * r, 32 + Math.cos(a + 0.22) * 14, 24 + Math.sin(a + 0.22) * 14], '#ffa23a'); }
    p.el(32, 24, 14, 14, '#ffd42a'); p.el(27, 18, 3, 2, '#fff3a0', FLAT); face(p, 28, 23);
  },
  weather6(p) { // trăng khuyết
    const b = p.s;
    p.el(29, 24 + b, 20, 20, '#ffe070'); p.el(40, 18 + b, 16, 16, '#2b1d3a', FLAT);
    p.el(16, 24 + b, 2.6, 2.6, '#e8c050').el(26, 39 + b, 2, 2, '#e8c050'); p.ln(17, 17 + b, 21, 17 + b, K).eye(26, 31 + b).blush(17, 33 + b).ln(29, 36 + b, 32, 35 + b, K);
    p.po([36, 6, 55, 16, 49, 3], '#6f8ae0'); p.el(55, 16 + b, 3, 3, '#fdfaff'); p.spark(52, 30).spark(58, 40, '#fff6c8', 0.4).spark(8, 7, '#cfe8ff', 0.7);
  },
  weather7(p) { // ngôi sao
    const w = p.s * 0.1;
    p.po(star(32, 26, 23, 12, w), '#ffd84d'); p.el(32, 27, 10, 9, '#ffd84d', { rim: false }); p.el(29, 14, 1.6, 3, '#fff7c0', FLAT); face(p, 28, 25); p.spark(7, 9).spark(56, 8, '#fff6c8', 0.35).spark(55, 42, '#fff6c8', 0.7);
  },
  weather8(p) { // cầu vồng
    const cy = 36 + p.s;
    ['#ff5a72', '#ffa23a', '#ffd84d', '#6fd86a', '#4fb8ff', '#a77bff'].forEach((c, i) => { const r = 27 - i * 3; p.fill((x, y) => { const d = Math.hypot(x - 32, (y - cy) * 1.1); return y <= cy && d <= r && d > r - 3; }, [32 - r, cy - r, 32 + r, cy], c, FLAT); });
    p.cloud(11, cy + 3, 6).cloud(52, cy + 3, 6); face(p, 7, cy + 3, 6); face(p, 49, cy + 3, 6); p.spark(32, 27).spark(6, 10, '#fff6c8', 0.5).spark(58, 12, '#fff6c8', 0.8);
  },
  weather9(p) { // lốc xoáy con
    for (let i = 0; i < 7; i++) { const w = 23 - i * 3, x = 32 + Math.sin(p.f * 6.283 + i * 0.9) * (2 + i * 0.7); p.el(x, 6 + i * 6, w, 3.6, i % 2 ? '#c8c0e8' : '#e8e4ff'); p.ln(x - w * 0.6, 6 + i * 6, x + w * 0.2, 7 + i * 6, '#9a90c8'); }
    face(p, 28 + Math.sin(p.f * 6.283 + 1.8) * 3, 15); p.dots('#8fe08a', 6, 30 + p.s * 4, 7, 30 + p.s * 4).dots('#ffa23a', 56, 28 - p.s * 4, 57, 28 - p.s * 4);
  },
  weather10(p) { // người tuyết
    const b = p.s;
    p.ln(22, 30, 8, 22 + b * 2, '#8a4f2a', 2).ln(42, 30, 56, 22 - b * 2, '#8a4f2a', 2);
    p.el(32, 36, 15, 11, '#f4f8ff'); p.el(32, 19, 12, 11, '#f4f8ff'); p.rc(23, 26, 19, 4, '#e8455a'); p.rc(37, 29, 4, 9, '#e8455a');
    p.rc(25, 2, 15, 8, '#4a3a8a'); p.rc(21, 9, 23, 3, '#4a3a8a'); face(p, 27, 17); p.po([32, 19, 42 + b, 21, 32, 22], '#ff8a2e'); p.dots(K, 32, 34, 32, 38, 32, 42).dust(9, 8, WH).dust(55, 40, WH, 0.5);
  },
  weather11(p) { // mây mưa
    p.cloud(32, 17, 12, '#a8b0e0'); face(p, 27, 20, 10);
    for (let i = 0; i < 6; i++) { const x = 14 + i * 7, y = 32 + ((p.f + i * 0.37) % 1) * 12; p.ln(x, y, x - 2, y + 4, '#5ab8ff', 1.6); }
  },
  weather12(p) { // sao băng
    for (const [dy, c, w] of [[-7, '#ff8fc4', 4], [0, '#ffd84d', 7], [7, '#7ff0ff', 4]]) p.bz([40, 24 + dy, 28, 24 + dy, 16, 24 + dy * 1.5 + p.s * 3, 1, 24 + dy * 1.8 - p.s * 3], c, w, 1);
    p.po(star(45, 24, 17, 9, p.f * 1.257), '#ffe458'); p.el(45, 25, 8, 7, '#ffe458', { rim: false }); face(p, 42, 23, 6); p.spark(9, 7).spark(20, 42, '#fff6c8', 0.5);
  },
  weather13(p) { // đèn trời
    const s = p.s * 1.2;
    p.po([18 + s, 7, 26, 2, 38, 2, 46 + s, 7, 48 + s * 0.5, 22, 42, 37, 22, 37, 16 + s * 0.5, 22], '#ff9a4a'); p.el(32, 25, 10, 11, '#ffd070', NO); p.ln(24, 4, 22, 36, '#d8602e').ln(40, 4, 42, 36, '#d8602e');
    p.rc(22, 37, 21, 3, '#8a4f2a'); p.el(32, 42 + p.c * 0.6, 4, 4, '#ffd84d').el(32, 43, 2, 2.4, '#fff7e0', FLAT); face(p, 28, 20); p.spark(7, 14, '#ffe98a').spark(57, 30, '#ffe98a', 0.4).dust(8, 40, '#ffd84d').dust(55, 9, '#ffd84d', 0.6);
  },
  weather14(p) { // dải cực quang
    ['#5affb0', '#4fd8ff', '#7f8cff', '#c87bff'].forEach((c, i) => p.bz([3, 12 + i * 7 + p.s * 3, 20, 2 + i * 8 - p.s * 4, 40, 28 + i * 5 + p.s * 4, 61, 8 + i * 7 - p.s * 3], c, 8, 7));
    for (let x = 8; x < 58; x += 7) p.ln(x, 16 + Math.sin(x * 0.3 + p.f * 6.283) * 7, x, 30 + Math.sin(x * 0.3 + p.f * 6.283) * 7, '#d8fff0');
    face(p, 27, 24); p.spark(8, 5).spark(55, 44, '#d8fff0', 0.33).spark(34, 3, '#e8d8ff', 0.66);
  },
  weather15(p) { // mây hình thỏ
    const s = p.s * 1.5;
    p.el(36 - s, 10, 4.4, 11, '#fbf4ff', { rot: -0.35 }); p.el(50 + s, 10, 4.4, 11, '#fbf4ff', { rot: 0.35 }); p.el(36 - s, 10, 1.8, 7, '#ffb8d8', { rot: -0.35, sh: false }); p.el(50 + s, 10, 1.8, 7, '#ffb8d8', { rot: 0.35, sh: false });
    p.cloud(24, 33, 10, '#fbf4ff'); p.el(43, 26, 13, 12, '#fbf4ff'); p.el(9, 31 + s, 5, 5, '#fbf4ff'); face(p, 39, 25); p.spark(8, 10, '#ffe0f0').spark(58, 42, '#cfe8ff', 0.5).spark(14, 45, '#fff6c8', 0.75);
  },
  weather16(p) { // thỏ ngọc
    const b = p.s * 1.5;
    p.el(30, 33, 21, 13, '#ffe070'); p.el(46, 29, 14, 13, '#2b1d3a', FLAT); p.el(14, 34, 2.4, 2.4, '#e8c050').el(24, 41, 2, 2, '#e8c050');
    p.el(34, 27 + b, 10, 10, '#fdfaff'); p.el(42, 17 + b, 9, 9, '#fdfaff'); p.el(36, 6 + b, 3, 9, '#fdfaff', { rot: -0.45 }); p.el(45, 6 + b, 3, 9, '#fdfaff', { rot: 0.15 }); p.el(36, 6 + b, 1.2, 6, '#ffb8d8', { rot: -0.45, sh: false }); p.el(45, 6 + b, 1.2, 6, '#ffb8d8', { rot: 0.15, sh: false });
    p.el(24, 26 + b, 3.4, 3.4, '#fdfaff'); face(p, 40, 16 + b, 6); p.spark(8, 10, '#ffe98a').spark(57, 34, '#fff6c8', 0.4).spark(56, 6, '#cfe8ff', 0.7);
  },
  weather17(p) { // nhật thực
    const t = p.f * 0.524;
    for (let i = 0; i < 12; i++) { const a = t + i * 0.524, r = 20 + (i % 2) * 4 + p.s; p.ln(32 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, 32 + Math.cos(a) * r, 24 + Math.sin(a) * r, i % 2 ? '#ffd84d' : '#ff8a3a', 2); }
    p.el(32, 24, 17, 17, '#ffd84d'); p.el(32, 24, 14.5, 14.5, '#3a2a6a'); p.el(27, 18, 4, 3, '#5a4a9a', FLAT); p.dots(WH, 28, 22, 29, 22, 36, 22, 37, 22).ln(31, 27, 34, 27, '#c8b8ff').blush(23, 26).blush(40, 26); p.spark(43, 13, '#fff7c0');
  },
  weather18(p) { // đèn ông sao
    const w = p.s * 0.07;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; p.el(32 + Math.cos(a) * 19, 21 + Math.sin(a) * 19, 1.4, 1.4, i % 2 ? '#ffd84d' : '#6fd86a', FLAT); }
    p.po(star(32, 21, 20, 9, w), '#ff4a5a'); p.po(star(32, 21, 13, 6, w), '#ffd84d', NO); p.el(32, 22, 6, 6, '#ff8a3a'); face(p, 29, 20, 6);
    p.ln(32, 39, 33 + p.s * 2, 47, '#b07636', 2); p.bz([15, 34, 10, 38, 12 + p.s * 3, 42, 8, 47], '#ff8fc4', 2, 1); p.bz([49, 34, 54, 38, 52 - p.s * 3, 42, 56, 47], '#4fb8ff', 2, 1); p.spark(7, 7, '#ffe98a').spark(58, 8, '#ffe98a', 0.5);
  },
  weather19(p) { // chòm sao gấu
    p.el(29, 28, 19, 12, '#3f4a9a'); p.el(47, 19, 10, 9, '#3f4a9a'); p.el(41, 11, 3.6, 3.6, '#3f4a9a'); p.el(52, 11, 3.6, 3.6, '#3f4a9a'); p.el(56, 23, 6, 4, '#5a66b8');
    for (const [x, d] of [[15, 1], [25, -1], [36, 1], [43, -1]]) p.rc(x + p.s * d * 1.5, 36, 6, 9, '#3f4a9a');
    const pts = [[12, 27], [21, 20], [33, 22], [40, 29], [27, 35], [21, 20], [33, 22], [45, 15], [52, 20]];
    for (let i = 1; i < pts.length; i++) p.ln(...pts[i - 1], ...pts[i], '#9fb4ff');
    pts.forEach(([x, y], i) => p.spark(x, y, i % 2 ? '#ffe98a' : '#cfe8ff', i * 0.13)); p.eye(49, 19).dots(K, 60, 22, 61, 22).blush(47, 24).spark(6, 8).spark(30, 6, '#fff6c8', 0.5).spark(58, 40, '#fff6c8', 0.8);
  },
  weather20(p) { // thần gió
    const s = p.s * 3;
    p.bz([30, 20, 16, 10 + s, 10, 26 - s, 2, 16 + s], '#8fe6d8', 7, 2); p.bz([30, 28, 18, 38 - s, 10, 26 + s, 2, 36 - s], '#bff2ea', 7, 2); p.bz([30, 24, 20, 24 + s, 14, 20, 6, 28 - s], '#fdfaff', 4, 1.4);
    p.el(40, 23, 15, 15, '#bff2ea'); p.bz([30, 13, 34, 3, 46, 2 + s, 52, 8], '#fdfaff', 6, 2); p.bz([28, 20, 24, 8, 34, 6, 38, 2 - s * 0.3], '#8fe6d8', 4, 1.6);
    p.ln(36, 18, 40, 19, K).ln(47, 19, 51, 18, K); face(p, 39, 22); p.el(53, 30, 3, 2.6, '#5aa8a0');
    for (let i = 0; i < 3; i++) p.bz([55, 29 + i * 4, 58, 28 + i * 5, 60, 31 + i * 4 + s * 0.4, 63, 29 + i * 6], '#e8fffa', 1.4, 1);
    p.spark(10, 7, '#d8fff0').spark(20, 43, '#fff6c8', 0.35).spark(56, 6, '#cfe8ff', 0.7);
  },
};
