// Vườn trên mây (20 món).
const K = '#2b1d3a', WH = '#ffffff', NO = { sh: false }, FLAT = { sh: false, rim: false };
const face = (p, x, y, d = 7) => p.eye(x, y).eye(x + d, y).ln(x + d / 2 - 1, y + 3, x + d / 2 + 1, y + 3, K).blush(x - 4, y + 3).blush(x + d + 2, y + 3);
// bướm nhìn nghiêng: hai cánh vỗ theo nhịp
function butterfly(p, up, low, dot) {
  const a = 0.55 + 0.45 * Math.abs(p.c);
  p.po([33, 24, 26, 24 - 21 * a, 12, 24 - 20 * a, 9, 24 - 9 * a, 18, 24], up); p.po([33, 26, 20, 27, 13, 27 + 11 * a, 19, 27 + 17 * a, 29, 27 + 12 * a], low);
  p.el(19, 24 - 12 * a, 4, 4 * a + 0.5, dot).el(21, 27 + 9 * a, 3, 3 * a + 0.5, dot);
  p.po([35, 23, 36, 24 - 17 * a, 47, 24 - 18 * a, 45, 24 - 6 * a], up);
  p.el(34, 27, 12, 3.6, '#5a3a6a'); p.el(46, 23, 6.4, 6, '#7a5288'); p.ln(48, 18, 53, 10 + p.s, K).ln(45, 18, 46, 9 - p.s, K).el(53, 10 + p.s, 1.4, 1.4, dot, FLAT).el(46, 9 - p.s, 1.4, 1.4, dot, FLAT);
  p.eye(48, 23).blush(46, 26);
}
const petal = (p, cx, cy, n, r, len, wid, col, turn = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + turn; p.el(cx + Math.cos(a) * r, cy + Math.sin(a) * r, len, wid, col, { rot: a }); } return p; };

export const GARDEN = {
  garden1(p) { butterfly(p, '#ff9a2e', '#ffc14d', '#fff1a8'); p.spark(58, 36).spark(6, 8, '#fff6c8', 0.5); },
  garden2(p) { // ong mật
    const a = p.s;
    p.el(27, 12 - a * 2, 6, 9 + a, '#d8f2ff', { rot: -0.5 }); p.el(38, 12 + a * 2, 6, 9 - a, '#bfe8ff', { rot: 0.4 });
    p.po([16, 27, 8, 29, 16, 31], '#4a3a4a'); p.el(30, 29, 16, 12, '#ffcc33'); for (const x of [21, 29]) p.rc(x, 19, 4, 21, '#4a2f2a', FLAT);
    p.el(45, 25, 10, 10, '#ffd95a'); p.ln(47, 16, 51, 9, K).ln(42, 16, 41, 8, K).dots(K, 51, 8, 41, 7); face(p, 43, 24, 6); p.spark(8, 14);
  },
  garden3(p) { // chuồn chuồn
    const a = p.s * 4;
    p.el(27, 14 - a, 14, 4.4, '#d8f2ff', { rot: 0.45 }); p.el(30, 34 + a, 13, 4, '#d8f2ff', { rot: -0.45 }); p.el(40, 13 + a, 13, 4.4, '#bfe8ff', { rot: 1.1 });
    p.bz([38, 25, 28, 27, 18, 24 - p.s, 5, 27], '#3fbfa0', 6, 2.4); for (const x of [13, 20, 27]) p.ln(x, 23, x, 28, '#1f7f70');
    p.el(39, 25, 7, 6, '#4fd8b8'); p.el(49, 23, 8, 8, '#3fbfa0'); p.el(52, 20, 4.4, 4.4, '#ff8a70'); p.eye(53, 20).eye(46, 22).ln(49, 28, 52, 28, K).spark(8, 8);
  },
  garden4(p) { // bọ rùa
    const a = Math.abs(p.s) * 6;
    p.el(20, 16 - a * 0.5, 13, 6, '#d8f2ff', { rot: 0.6 });
    p.el(29, 27, 18, 15, '#f0413c'); p.ln(29, 13, 29, 41, '#7a1f28', 2); for (const [x, y] of [[20, 21], [19, 33], [37, 19], [36, 35], [24, 28]]) p.el(x, y, 3, 2.8, K, FLAT);
    p.el(47, 26, 10, 10, '#4a3a5a'); p.el(46, 24, 3.4, 3.6, WH, NO).el(54, 24, 3, 3.4, WH, NO).eye(47, 25).eye(54, 25).blush(45, 30).blush(53, 30);
    p.ln(48, 16, 52, 8 + p.s, K).ln(52, 17, 59, 11 - p.s, K).el(52, 8 + p.s, 1.6, 1.6, '#f0413c', FLAT).el(59, 11 - p.s, 1.6, 1.6, '#f0413c', FLAT);
  },
  garden5(p) { // đom đóm
    const g = 9 + Math.abs(p.s) * 3;
    p.el(17, 30, g + 3, g, '#8a8f3a', FLAT); p.el(17, 30, g, g - 2, '#e8f26a', FLAT); p.el(17, 30, 6, 5, '#fffbd0', FLAT);
    p.el(30, 14 - p.s * 2, 6, 10, '#d8f2ff', { rot: -0.6 }); p.el(32, 28, 12, 8, '#5a4a7a'); p.el(46, 24, 10, 10, '#7a62a0');
    face(p, 44, 23, 6); p.ln(47, 15, 51, 8, K).ln(43, 15, 42, 7, K).dots('#e8f26a', 51, 7, 42, 6).spark(7, 10, '#f4ff9a').spark(56, 40, '#f4ff9a', 0.4).dust(6, 40, '#f4ff9a', 0.6);
  },
  garden6(p) { // bồ công anh
    p.bz([32, 24, 34, 32, 30, 38, 33 + p.s * 3, 47], '#8fbf5a', 2, 2);
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + p.s * 0.06, x = 32 + Math.cos(a) * 17, y = 21 + Math.sin(a) * 16; p.ln(32, 21, x, y, '#d8d0f0'); p.el(x, y, 2.4, 2.4, '#fdfaff'); }
    p.el(32, 21, 8, 8, '#fff6d8'); face(p, 29, 20, 6); p.dust(56, 8, '#fdfaff').dust(60, 28, '#fdfaff', 0.4).dust(7, 36, '#fdfaff', 0.7);
  },
  garden7(p) { // lá phong
    const w = p.s * 2;
    p.po([32, 1, 37, 12, 46, 8, 44 + w, 19, 60, 19, 50, 27, 54 + w, 33, 40, 32, 36, 40, 32, 36, 28, 40, 24, 32, 10 - w, 33, 14, 27, 4, 19, 20 - w, 19, 18, 8, 27, 12], '#f0682e');
    p.bz([32, 34, 32, 40, 34, 43, 38 + w, 47], '#a83a1e', 2.4, 1.6); p.ln(32, 6, 32, 18, '#ffb060').ln(32, 28, 12, 22, '#ffb060').ln(32, 28, 52, 22, '#ffb060');
    face(p, 28, 23); p.spark(56, 42, '#ffd9a8');
  },
  garden8(p) { // hoa anh đào
    petal(p, 32, 24, 5, 11, 10, 8, '#ffb8d8', p.s * 0.12);
    p.el(32, 24, 9, 9, '#ffd8ea'); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.6; p.dots('#e86aa0', 32 + Math.cos(a) * 14, 24 + Math.sin(a) * 14, 32 + Math.cos(a) * 17, 24 + Math.sin(a) * 17); }
    face(p, 29, 23, 6); p.el(54, 9 + p.s * 2, 3, 2, '#ffb8d8', { rot: 0.7 }).el(9, 39 - p.s * 2, 3, 2, '#ffb8d8', { rot: -0.6 }).spark(10, 9, '#ffe0f0');
  },
  garden9(p) { // ốc sên bay
    const a = p.s;
    p.wing(30, 20, a, '#cfe8ff', 17);
    p.bz([8, 40, 20, 40, 34, 40, 50, 39], '#ffd29a', 3, 11); p.el(50, 32, 7, 10, '#ffd29a');
    p.el(29, 29, 14, 13, '#b86fd8'); p.el(30, 30, 9, 8, '#d89aee').el(31, 31, 4.6, 4, '#b86fd8');
    p.ln(49, 23, 47, 14 + a, '#d8a066', 2).ln(54, 24, 58, 16 - a, '#d8a066', 2); p.el(47, 12 + a, 3, 3, WH, NO).el(58, 14 - a, 3, 3, WH, NO).eye(48, 12 + a).eye(59, 14 - a).blush(52, 34).ln(52, 37, 54, 37, K);
  },
  garden10(p) { // sâu róm
    for (let i = 0; i < 5; i++) { const x = 10 + i * 9, y = 30 + Math.sin(p.f * 6.283 + i * 1.3) * 4; p.el(x, y, 7.4, 7.4, i % 2 ? '#8fd65a' : '#6fc44a'); p.ln(x, y - 7, x, y - 10, '#3f8a3a').el(x - 2, y + 8, 1.6, 1.6, '#3f8a3a', FLAT).dots('#fff1a8', x - 2, y - 2, x - 1, y - 3); }
    const hy = 24 + Math.sin(p.f * 6.283 + 6.5) * 3;
    p.el(52, hy, 10, 10, '#a8e870'); p.ln(49, hy - 9, 47, hy - 16, K).ln(56, hy - 9, 59, hy - 16, K).el(47, hy - 16, 2, 2, '#ff7f9e').el(59, hy - 16, 2, 2, '#ff7f9e'); face(p, 50, hy - 1, 6);
  },
  garden11(p) { // nấm nhảy dù
    const s = p.s * 1.5;
    p.po([8, 20, 14, 8, 26, 3, 38, 3, 50, 8, 56, 20, 46, 17 - s, 38, 21, 32, 17 - s, 26, 21, 18, 17 - s], '#ff5a5a'); p.el(20, 11, 3, 2.6, WH, NO).el(33, 8, 4, 3, WH, NO).el(46, 12, 3, 2.6, WH, NO);
    p.ln(10, 20, 27, 33, '#d8d0f0').ln(54, 20, 37, 33, '#d8d0f0').ln(32, 18, 32, 28, '#d8d0f0');
    p.el(32, 36, 10, 10, '#fff0d0'); face(p, 29, 35, 6); p.el(27, 46, 2.6, 1.6, '#d8a066').el(37, 46, 2.6, 1.6, '#d8a066').spark(6, 34).spark(58, 38, '#fff6c8', 0.5);
  },
  garden12(p) { // quả thông
    p.el(32, 27, 13, 18, '#8a5232');
    for (let row = 0; row < 5; row++) for (let i = 0; i < 3 + (row % 2); i++) { const x = 32 + (i - (2 + (row % 2)) / 2) * 8, y = 14 + row * 6.6; p.po([x - 4, y, x + 4, y, x, y + 6], '#b8743e'); p.dots('#e0a466', x, y + 1); }
    p.el(32, 9, 6, 3, '#6a3a24'); p.ln(32, 7, 34 + p.s, 2, '#6a3a24', 2); p.po([34, 4, 46, 2 + p.s, 41, 9], '#4fae5a'); p.el(32, 27, 9, 6, '#c8864e'); face(p, 29, 26, 6); p.spark(54, 18);
  },
  garden13(p) { // hoa hướng dương
    petal(p, 32, 24, 14, 15, 7, 3.6, '#ffcc22', p.f * 0.449);
    p.el(32, 24, 12, 12, '#8a4f2a'); p.dots('#b8743e', 26, 17, 32, 15, 38, 17, 24, 30, 40, 30, 32, 33); face(p, 28, 22, 8); p.spark(57, 7).spark(7, 42, '#ffe98a', 0.5);
  },
  garden14(p) { // bướm trăng
    butterfly(p, '#b8f0d8', '#8fdcc0', '#fff6c8');
    p.bz([16, 34, 10, 38, 8, 42, 4 - p.s * 2, 46], '#8fdcc0', 3, 1.4); p.spark(57, 34, '#d8fff0').spark(5, 12, '#fff6c8', 0.33).spark(56, 6, '#d8fff0', 0.66);
  },
  garden15(p) { // chim ruồi
    const a = p.s;
    p.wing(30, 22, -a, '#2f9f8a', 20);
    p.po([20, 28, 4, 34 - a * 2, 9, 40 + a * 2, 24, 33], '#3f6fd0'); p.el(31, 27, 13, 9, '#3fc49a', { rot: -0.25 }); p.el(34, 31, 9, 4.4, '#eafff4', { rim: false });
    p.el(43, 19, 9, 9, '#3fc49a'); p.el(43, 25, 5, 3, '#ff5a7a'); p.ln(50, 19, 63, 22, K, 1.6); p.eye(46, 17); p.wing(32, 24, a, '#5ad8c0', 19); p.dust(59, 30, '#ffd0ee').spark(10, 10, '#d8fff0');
  },
  garden16(p) { // hoa sen
    p.el(32, 40, 25, 5, '#3f9a68');
    p.po([8, 20 + p.s, 22, 26, 30, 39, 14, 36], '#ff8fc4'); p.po([56, 20 + p.s, 42, 26, 34, 39, 50, 36], '#ff8fc4');
    p.po([17, 9, 30, 20, 32, 39, 19, 32], '#ffaad4'); p.po([47, 9, 34, 20, 32, 39, 45, 32], '#ffaad4');
    p.po([32, 3 - p.s, 42, 18, 40, 33, 32, 40, 24, 33, 22, 18], '#ffd0ea'); p.el(32, 30, 9, 7, '#fff0a8'); face(p, 29, 28, 6); p.spark(8, 8, '#ffe0f0').spark(56, 9, '#fff6c8', 0.4).spark(32, 1, '#fff6c8', 0.7);
  },
  garden17(p) { // bọ cánh vàng
    for (const x of [18, 28, 38]) p.ln(x, 36, x - 4 + p.s * 2, 45, '#8a5a1a', 2);
    p.el(28, 26, 19, 14, '#f0b820'); p.bz([10, 24, 22, 14, 34, 14, 45, 24], '#fff1a0', 2.4, 2); p.ln(12, 29, 44, 29, '#a8741a'); p.el(27, 22, 4, 3, '#fff7c0', NO);
    p.el(49, 27, 10, 9, '#c8901a'); face(p, 47, 26, 6); p.bz([52, 19, 56, 8, 62, 8, 61, 2 + p.s], '#a8741a', 3, 2);
    p.spark(8, 8, '#ffe98a').spark(30, 6, '#fff6c8', 0.3).spark(57, 40, '#ffe98a', 0.6);
  },
  garden18(p) { // tổ ong bay
    p.wing(20, 20, p.s, '#d8f2ff', 17);
    p.ln(32, 1, 32, 8, '#8a5232', 2); p.el(32, 12, 10, 6, '#f0b03a').el(32, 20, 15, 7, '#ffc44d').el(32, 29, 17, 7, '#f0b03a').el(32, 37, 13, 6, '#ffc44d').el(32, 43, 7, 4, '#f0b03a');
    p.el(32, 33, 5, 5, '#6a3a24'); face(p, 28, 21, 8);
    for (const [x, y, ph] of [[54, 16, 0], [8, 36, 1.6], [55, 38, 3.1]]) { const dx = Math.cos(p.f * 6.283 + ph) * 3, dy = Math.sin(p.f * 6.283 + ph) * 3; p.el(x + dx, y + dy, 4, 3, '#ffcc33').dots(K, x + dx, y + dy - 2, x + dx, y + dy, x + dx, y + dy + 2).dots(WH, x + dx - 1, y + dy - 4); }
  },
  garden19(p) { // bướm cầu vồng
    const a = 0.6 + 0.4 * Math.abs(p.c);
    ['#ff5a72', '#ffa23a', '#ffd84d', '#6fd86a', '#4fb8ff', '#a77bff'].forEach((c, i) => { const k = 1 - i * 0.13; p.po([33, 25, 33 - 9 * k, 25 - 24 * a * k, 33 - 27 * k, 25 - 22 * a * k, 33 - 30 * k, 25 - 8 * a * k], c); p.po([33, 26, 33 - 25 * k, 26 + 6 * a * k, 33 - 19 * k, 26 + 21 * a * k, 33 - 5 * k, 26 + 16 * a * k], c); });
    p.el(36, 27, 13, 3.6, '#5a3a6a'); p.el(48, 23, 7, 6.4, '#7a5288'); p.ln(50, 18, 56, 9 + p.s, K).ln(46, 18, 46, 8 - p.s, K).el(56, 9 + p.s, 1.8, 1.8, '#ffd84d', FLAT).el(46, 8 - p.s, 1.8, 1.8, '#ff8fc4', FLAT); p.eye(50, 23).blush(48, 26);
    p.spark(56, 38, '#fff6c8').spark(4, 24, '#ffd0ff', 0.25).spark(45, 3, '#cfe8ff', 0.5).spark(52, 45, '#d8ffb0', 0.75);
  },
  garden20(p) { // cây thần tí hon
    p.po([20, 36, 44, 36, 38, 46, 30, 47, 24, 43], '#8a6a5a'); p.el(32, 36, 15, 4, '#6fcf5a');
    p.po([28, 36, 29, 24, 23, 18, 27, 17, 31, 22, 34, 14, 37, 15, 35, 25, 42, 20, 44, 23, 36, 29, 37, 36], '#a8683a');
    for (const [x, y, r, c] of [[17, 17, 9, '#3fae6a'], [47, 18, 9, '#3fae6a'], [24, 9, 9, '#5fcf7a'], [41, 9, 9, '#5fcf7a'], [32, 14, 11, '#7fe08a']]) p.el(x, y + p.s * 0.5, r, r - 2, c);
    for (const [x, y, c] of [[16, 16, '#ffd84d'], [25, 7, '#ff8fc4'], [42, 9, '#8fe6ff'], [48, 20, '#ffd84d']]) p.el(x, y + p.s * 0.5, 2.2, 2.2, c);
    face(p, 29, 14 + p.s * 0.5, 6); p.spark(6, 30, '#d8ffb0').spark(58, 34, '#fff6c8', 0.3).spark(8, 6, '#fff6c8', 0.6).spark(57, 5, '#d8ffb0', 0.85);
  },
};
