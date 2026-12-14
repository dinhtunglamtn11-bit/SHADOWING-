// Hộp đồ chơi (20 món).
const K = '#2b1d3a', WH = '#ffffff', NO = { sh: false }, FLAT = { sh: false, rim: false };
const face = (p, x, y, d = 8) => p.eye(x, y).eye(x + d, y).ln(x + d / 2 - 1, y + 3, x + d / 2 + 1, y + 3, K).blush(x - 4, y + 3).blush(x + d + 2, y + 3);
const wheel = (p, x, y, r) => { p.el(x, y, r, r, '#4a3a6a'); p.el(x, y, r * 0.45, r * 0.45, '#d8d0f0'); const a = p.f * 6.283; return p.dots(WH, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75); };

export const TOY = {
  toy1(p) { // con quay
    const o = (p.f * 24) % 8;
    p.rc(30, 3, 5, 9, '#ffd84d'); p.po([10, 20, 22, 11, 42, 11, 54, 20, 40, 36, 32, 46, 24, 36], '#ff5a72'); p.po([10, 20, 54, 20, 49, 27, 15, 27], '#4fb8ff', NO);
    for (let x = 12 + o; x < 52; x += 8) p.rc(x, 22, 3, 4, '#fff1a8', FLAT);
    face(p, 28, 16); p.rc(31, 44, 3, 4, '#8a8fa8'); p.ln(5, 30, 9 + p.s * 2, 31, '#cfd8ff').ln(59, 27, 55 - p.s * 2, 28, '#cfd8ff').ln(8, 38, 13 + p.s * 2, 39, '#cfd8ff');
  },
  toy2(p) { // cánh diều
    const s = p.s * 2;
    p.po([38, 2, 56, 18 + s, 36, 36, 22, 16 - s], '#ff6b6b'); p.po([38, 2, 56, 18 + s, 38, 18], '#ffd84d', NO); p.po([38, 18, 36, 36, 22, 16 - s], '#4fb8ff', NO);
    p.ln(38, 3, 36, 35, '#7a4a2a').ln(23, 16 - s, 55, 18 + s, '#7a4a2a'); face(p, 34, 14);
    p.bz([36, 36, 24, 40 + s * 2, 18, 34 - s * 2, 4, 42 + s], '#d8d0f0', 1.4, 1);
    for (const [x, y, c] of [[27, 38 + s, '#ff8fc4'], [16, 37 - s, '#8fe08a'], [7, 41 + s, '#ffd84d']]) p.po([x - 3, y - 2, x, y, x - 3, y + 2], c).po([x + 3, y - 2, x, y, x + 3, y + 2], c);
  },
  toy3(p) { // vịt cao su
    p.po([10, 26, 4, 18 - p.s, 16, 22], '#ffcc22'); p.el(28, 31, 21, 12, '#ffd83a'); p.el(43, 17, 12, 11, '#ffd83a');
    p.po([52, 17, 63, 19, 62, 23, 52, 24], '#ff8a2e'); p.ln(53, 21, 61, 21, '#c8601a'); p.bz([18, 27, 22, 36, 32, 37, 38, 29], '#f0b81a', 3, 2);
    p.eye(45, 15).blush(45, 21); p.el(14, 43, 7, 2, '#8fd8ff').el(36, 45, 10, 2, '#8fd8ff'); p.bubble(56, 36, 3).bubble(8, 10, 2.4, 0.5);
  },
  toy4(p) { // khối rubik
    const cols = ['#ff5a72', '#ffa23a', '#ffd84d', '#6fd86a', '#4fb8ff', '#fdfaff'], turn = Math.floor(p.f * 4);
    p.po([14, 14, 26, 4, 56, 4, 44, 14], '#d8d0f0'); p.po([44, 14, 56, 4, 56, 34, 44, 44], '#8a7ab8'); p.rc(14, 14, 31, 31, '#4a3a6a');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.rc(16 + i * 10, 16 + j * 10, 8, 8, cols[(i * 2 + j + (j === 1 ? turn : 0)) % 6]);
    for (let i = 0; i < 3; i++) { p.po([18 + i * 10, 12, 24 + i * 10, 7, 31 + i * 10, 7, 25 + i * 10, 12], cols[(i + 3) % 6], FLAT); p.po([46, 16 + i * 10, 54, 9 + i * 10, 54, 15 + i * 10, 46, 22 + i * 10], cols[(i + 1) % 6], FLAT); }
    p.spark(6, 8).spark(60, 44, '#fff6c8', 0.5);
  },
  toy5(p) { // xúc xắc
    const b = p.s * 1.5;
    p.po([14, 12 + b, 26, 4 + b, 54, 6 + b, 44, 14 + b], '#fdfaff'); p.po([44, 14 + b, 54, 6 + b, 54, 33 + b, 44, 44 + b], '#c8c0e8'); p.rc(13, 13 + b, 32, 32, '#f4f0ff');
    p.el(29, 9 + b, 4, 2, '#e8455a', FLAT); p.el(49, 16 + b, 1.8, 2.4, '#3f4fb0', FLAT).el(49, 29 + b, 1.8, 2.4, '#3f4fb0', FLAT);
    for (const [x, y] of [[20, 20], [38, 20], [20, 38], [38, 38]]) p.el(x, y + b, 2.6, 2.6, '#3f4fb0', FLAT);
    face(p, 25, 28 + b); p.ln(4, 20, 9, 22, '#cfd8ff').ln(3, 30, 9, 30, '#cfd8ff').spark(59, 42);
  },
  toy6(p) { // bóng nhiều màu
    const a = p.f * 1.047;
    ['#ff5a72', '#fdfaff', '#4fb8ff', '#ffd84d', '#6fd86a', '#fdfaff'].forEach((c, i) => { const t = a + i * 1.047; p.po([32, 24, 32 + Math.cos(t) * 24, 24 + Math.sin(t) * 24, 32 + Math.cos(t + 0.52) * 24, 24 + Math.sin(t + 0.52) * 24, 32 + Math.cos(t + 1.05) * 24, 24 + Math.sin(t + 1.05) * 24].map((v, j) => (j % 2 ? Math.max(3, Math.min(45, v)) : 32 + Math.max(-21, Math.min(21, v - 32)))), c, FLAT); });
    p.el(32, 24, 7, 7, '#fdfaff'); face(p, 29, 23, 6); p.el(22, 12, 4, 2.6, WH, { rot: -0.7, sh: false, rim: false }).spark(58, 8);
  },
  toy7(p) { // ngựa gỗ
    const r = p.s * 2;
    p.bz([8, 38 - r, 18, 47, 44, 47, 58, 38 + r], '#d8463c', 4, 4);
    p.ln(20, 30, 17, 43, '#b07636', 4).ln(40, 30, 44, 43, '#b07636', 4); p.el(29, 27, 16, 8, '#e0a25a'); p.po([38, 24, 42, 9, 50, 7, 49, 26], '#e0a25a');
    p.el(51, 12, 10, 7, '#e0a25a', { rot: 0.35 }); p.po([44, 7, 43, 0, 49, 5], '#e0a25a'); p.bz([45, 5, 39, 9, 40, 16, 36, 23], '#8a4f2a', 5, 3); p.bz([14, 24, 6, 22, 4, 28, 6 + r, 34], '#8a4f2a', 5, 2);
    p.rc(23, 20, 13, 6, '#4fb8ff'); p.eye(52, 11).blush(53, 16).dots(K, 60, 15).spark(10, 8);
  },
  toy8(p) { // robot dây cót
    const a = p.f * 6.283;
    p.ln(16, 27, 8, 27, '#c8a040', 3); p.el(6, 27, 3, 2 + Math.abs(Math.cos(a)) * 6, '#ffd84d');
    p.rc(22, 40, 7, 7 + p.s, '#6a7ab8'); p.rc(37, 40, 7, 7 - p.s, '#6a7ab8');
    p.rc(17, 22, 32, 20, '#8fb0e8'); p.rc(24, 27, 18, 11, '#fdfaff'); p.el(29, 32, 2, 2, '#e8455a', FLAT).el(36, 32, 2, 2, '#6fd86a', FLAT);
    p.rc(21, 4, 26, 17, '#b8d0ff'); p.rc(25, 8, 19, 9, '#2f3a6a'); p.el(30, 12, 2, 2, '#7ff0ff', FLAT).el(39, 12, 2, 2, '#7ff0ff', FLAT).ln(32, 15, 37, 15, '#7ff0ff');
    p.ln(34, 3, 34, 0, '#8a8fa8').el(34, 1, 2, 1.6, p.s > 0 ? '#ff5a72' : '#ffd84d'); p.ln(48, 27, 56, 32 + p.s * 3, '#6a7ab8', 3).el(57, 33 + p.s * 3, 3, 3, '#b8d0ff');
  },
  toy9(p) { // con yo-yo
    const y = 29 + p.s * 4, a = p.f * 6.283;
    p.bz([40, 0, 30, 8, 36, 14, 32, y - 12], '#fdfaff', 1.2, 1.2); p.el(40, 2, 3, 2, '#ffd9b0');
    p.el(32, y, 16, 15, '#6fd86a'); p.el(32, y, 11, 10, '#ffd84d'); for (let i = 0; i < 3; i++) p.el(32 + Math.cos(a + i * 2.09) * 13.5, y + Math.sin(a + i * 2.09) * 12.5, 1.8, 1.8, WH, FLAT);
    face(p, 28, y - 2); p.spark(55, 14).spark(8, 34, '#d8ffb0', 0.5);
  },
  toy10(p) { // chong chóng
    const a = p.f * 1.5708;
    p.ln(32, 24, 29, 47, '#b07636', 2.4);
    ['#ff5a72', '#ffd84d', '#4fb8ff', '#6fd86a'].forEach((c, i) => { const t = a + i * 1.5708; p.po([32, 22, 32 + Math.cos(t) * 23, 22 + Math.sin(t) * 21, 32 + Math.cos(t + 0.95) * 17, 22 + Math.sin(t + 0.95) * 16], c); });
    p.el(32, 22, 6, 6, '#fdfaff'); face(p, 30, 21, 5); p.spark(58, 40).spark(7, 7, '#fff6c8', 0.5);
  },
  toy11(p) { // tàu đồ chơi
    p.rc(4, 23, 17, 14, '#4fb8ff'); p.rc(7, 26, 5, 5, '#fff1a8'); p.rc(20, 30, 6, 3, '#4a3a6a', FLAT);
    p.rc(25, 14, 15, 23, '#e8455a'); p.rc(22, 10, 21, 5, '#ffd84d'); p.rc(28, 18, 9, 9, '#fff6e0'); p.el(48, 28, 12, 9, '#6fd86a'); p.rc(48, 12, 6, 10, '#4a3a6a'); p.rc(46, 9, 10, 4, '#ffd84d');
    p.po([58, 30, 63, 38, 57, 38], '#8a8fa8'); face(p, 48, 27, 7);
    wheel(p, 10, 40, 5); wheel(p, 24, 41, 4); wheel(p, 36, 40, 6); wheel(p, 52, 40, 5);
    p.cloud(43 - p.f * 8, 4, 3).dust(20, 6, '#f4f0ff');
  },
  toy12(p) { // búp bê lồng nhau
    const t = p.s * 1.2;
    p.el(32 + t * 0.3, 31, 17, 15, '#e8455a'); p.el(32 + t, 16, 13, 13, '#e8455a'); p.el(32 + t, 17, 9, 9, '#ffe0c4'); p.bz([24 + t, 15, 27 + t, 7, 37 + t, 7, 40 + t, 15], '#8a4f2a', 4, 4);
    face(p, 28 + t, 16, 7); p.el(32, 34, 10, 9, '#fff1d8'); petalFlower(p, 32, 34); p.ln(18, 26, 46, 26, '#ffd84d', 2).ln(20, 43, 44, 43, '#ffd84d', 2).spark(55, 8).spark(8, 40, '#fff6c8', 0.5);
  },
  toy13(p) { // xe hơi con
    p.po([14, 24, 22, 10, 40, 10, 50, 24], '#ff8a3a'); p.po([22, 23, 26, 14, 32, 14, 32, 23], '#cfeaff'); p.po([35, 23, 35, 14, 39, 14, 45, 23], '#cfeaff');
    p.po([4, 26, 10, 22, 54, 22, 61, 28, 60, 37, 4, 37], '#ff6a3a'); p.el(57, 29, 3, 3, '#fff1a8'); p.rc(4, 28, 3, 4, '#ff3a4a', FLAT);
    face(p, 27, 28); wheel(p, 17, 38, 7); wheel(p, 47, 38, 7); p.ln(0, 30, 3, 30 + p.s, '#cfd8ff').ln(0, 35, 3, 35 - p.s, '#cfd8ff').spark(56, 8);
  },
  toy14(p) { // con lật đật
    const t = p.s * 4;
    p.el(32, 34, 17, 13, '#4fb8ff'); p.el(32 + t * 0.5, 22, 11, 11, '#4fb8ff', { rim: false }); p.el(32 + t, 13, 12, 11, '#ff6fae'); p.el(32 + t, 15, 8, 7.4, '#ffe0c4');
    face(p, 29 + t, 14, 6); p.el(32 + t * 0.3, 35, 8, 7, '#fff1a8'); p.dots('#e8455a', 32 + t * 0.3, 32, 32 + t * 0.3, 36, 32 + t * 0.3, 40); p.el(32 + t, 2, 3, 2.4, '#ffd84d');
    p.ln(9, 36, 13 - p.s * 2, 40, '#cfd8ff').ln(55, 36, 51 - p.s * 2, 40, '#cfd8ff');
  },
  toy15(p) { // máy chơi game
    p.rc(6, 12, 52, 28, '#8a6ae0'); p.el(7, 26, 5, 14, '#8a6ae0'); p.el(57, 26, 5, 14, '#8a6ae0'); p.rc(19, 15, 26, 21, '#22305a');
    const x = 23 + Math.round(p.f * 16); p.rc(x, 29, 4, 4, '#7ff08a', FLAT).rc(21, 34, 22, 1, '#7ff08a', FLAT).rc(36, 30, 2, 4, '#ff7f9e', FLAT).dots('#ffd84d', 27, 20, 28, 20, 33, 18, 39, 21);
    p.rc(9, 22, 3, 9, K, FLAT).rc(6, 25, 9, 3, K, FLAT); p.el(51, 22, 2.4, 2.4, '#ff5a72').el(56, 28, 2.4, 2.4, '#ffd84d').el(49, 31, 2.4, 2.4, '#6fd86a');
    p.spark(10, 5).spark(56, 44, '#d8c8ff', 0.5);
  },
  toy16(p) { // hộp nhạc
    p.po([9, 27, 14, 7, 50, 7, 55, 27], '#c8608a'); p.po([13, 25, 17, 11, 47, 11, 51, 25], '#fff0d8', NO);
    p.rc(9, 27, 47, 18, '#a84a78'); p.rc(9, 27, 47, 4, '#ffd84d'); p.el(32, 37, 4, 4, '#ffd84d');
    const w = Math.abs(p.c) * 5 + 1; p.po([32 - w, 22, 32 + w, 22, 32, 16], '#ffb8d8'); p.el(32, 13, 3.4, 3.4, '#ffe0c4'); p.rc(31, 22, 2, 5, '#ffe0c4', FLAT); p.dots(K, 31, 13, 34, 13);
    for (const [x, y, ph] of [[5, 14, 0], [56, 10, 0.4], [60, 22, 0.7]]) { const yy = y - ((p.f + ph) % 1) * 5; p.el(x, yy + 4, 2.2, 1.8, '#7ff0ff').ln(x + 2, yy + 4, x + 2, yy - 2, '#7ff0ff').ln(x + 2, yy - 2, x + 4, yy, '#7ff0ff'); }
  },
  toy17(p) { // quân mã
    const b = p.s;
    p.rc(14, 40, 36, 6, '#d8a85a'); p.rc(19, 35, 26, 6, '#f0c878');
    p.po([22, 36, 24, 26 + b, 32, 21 + b, 22, 22 + b, 20, 17 + b, 32, 7 + b, 34, 1 + b, 39, 6 + b, 46, 11 + b, 47, 22 + b, 42, 36], '#fff0c8');
    p.bz([36, 5 + b, 48, 10 + b, 50, 24 + b, 44, 34], '#d8a85a', 4, 3); p.eye(33, 13 + b).blush(27, 18 + b).dots(K, 22, 19 + b).spark(55, 8, '#ffe98a').spark(8, 30, '#ffe98a', 0.5);
  },
  toy18(p) { // trống lắc
    const t = p.s;
    p.rc(30, 33, 5, 14, '#b07636'); p.el(32, 20, 17, 16, '#ff5a5a'); p.el(32, 20, 13, 12, '#fff0d0'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; p.dots('#ffd84d', 32 + Math.cos(a) * 15, 20 + Math.sin(a) * 14); }
    p.bz([15, 20, 8, 20 + t * 8, 6, 24, 5, 26 + t * 10], '#d8d0f0', 1.2, 1.2); p.el(5, 27 + t * 10, 3.4, 3.4, '#4fb8ff'); p.bz([49, 20, 56, 20 - t * 8, 58, 16, 59, 14 - t * 10], '#d8d0f0', 1.2, 1.2); p.el(59, 13 - t * 10, 3.4, 3.4, '#4fb8ff');
    face(p, 28, 19); p.po([30, 4, 32, 0, 35, 4], '#ffd84d');
  },
  toy19(p) { // lâu đài xếp hình
    p.rc(7, 22, 13, 24, '#4fb8ff'); p.rc(44, 22, 13, 24, '#6fd86a'); p.rc(20, 27, 24, 19, '#ffd84d'); p.rc(24, 13, 16, 14, '#ff8a3a');
    p.po([5, 22, 13, 8, 22, 22], '#e8455a'); p.po([42, 22, 50, 8, 59, 22], '#a77bff'); p.po([22, 13, 32, 1, 42, 13], '#e8455a');
    p.el(32, 45, 5, 8, '#6a3a5a'); p.rc(11, 27, 5, 6, '#fff6c8').rc(48, 27, 5, 6, '#fff6c8'); face(p, 29, 19, 6);
    p.ln(13, 8, 13, 3, '#8a8fa8').po([13, 3, 20 + p.s, 5, 13, 7], '#ffd84d'); p.ln(50, 8, 50, 3, '#8a8fa8').po([50, 3, 57 + p.s, 5, 50, 7], '#7ff0ff');
    p.spark(3, 10).spark(61, 34, '#fff6c8', 0.35).spark(56, 3, '#ffd0ee', 0.7);
  },
  toy20(p) { // đu quay tí hon
    const a = p.f * 1.047, cols = ['#ff5a72', '#ffd84d', '#4fb8ff', '#6fd86a', '#a77bff', '#ff8a3a'];
    p.po([20, 47, 31, 22, 33, 22, 44, 47, 39, 47, 32, 30, 25, 47], '#8a8fa8');
    for (let i = 0; i < 48; i++) { const t = i / 48 * 6.283; p.dots('#fdfaff', 32 + Math.cos(t) * 19, 22 + Math.sin(t) * 18); }
    for (let i = 0; i < 6; i++) { const t = a + i * 1.047, x = 32 + Math.cos(t) * 19, y = 22 + Math.sin(t) * 18; p.ln(32, 22, x, y, '#d8d0f0'); p.el(x, y + 1, 4.4, 3.6, cols[i]); p.dots('#fff6c8', x - 1, y, x + 1, y); }
    p.el(32, 22, 6.4, 6.4, '#ffd84d'); face(p, 30, 21, 5); p.spark(4, 6, '#ffe98a').spark(60, 8, '#ffd0ee', 0.3).spark(58, 40, '#cfe8ff', 0.6).spark(6, 40, '#d8ffb0', 0.85);
  },
};
function petalFlower(p, x, y) { for (const [dx, dy] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) p.el(x + dx, y + dy, 2.4, 2.4, '#ff6fae'); p.el(x, y, 2.2, 2.2, '#ffd84d'); }
