// Bốn ngăn mới của Sổ bầu trời (40 món): Sân thể thao, Nhạc cụ, Kho báu, Đồ công nghệ.
const K = '#2b1d3a', WH = '#ffffff', NO = { sh: false }, FLAT = { sh: false, rim: false };
const TAU = Math.PI * 2;
const face = (p, x, y, d = 8) => p.eye(x, y).eye(x + d, y).ln(x + d / 2 - 1, y + 3, x + d / 2 + 1, y + 3, K).blush(x - 4, y + 3).blush(x + d + 2, y + 3);
const ring = (p, cx, cy, r0, r1, col) => p.fill((x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1; }, [cx - r1, cy - r1, cx + r1, cy + r1], col);
const rot = (cx, cy, x, y, a) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];

export const SPORT = {
  sport1(p) { // bóng đá
    p.el(32, 24, 18, 18, '#fdfaff');
    p.po([32, 15, 40, 21, 37, 30, 27, 30, 24, 21], '#5a5a7a', NO);
    for (const [x, y] of [[12, 14], [52, 14], [32, 3], [14, 38], [50, 38]]) p.el(x, y, 3, 3, '#5a5a7a', NO);
    p.ln(32, 15, 32, 6, '#5a5a7a').ln(40, 21, 49, 16, '#5a5a7a').ln(24, 21, 15, 16, '#5a5a7a'); face(p, 27, 24, 8);
    p.ln(2, 18 + p.s * 2, 8, 18 + p.s * 2, '#cfd8ff').ln(1, 28, 7, 28 - p.s * 2, '#cfd8ff').spark(56, 6);
  },
  sport2(p) { // bóng rổ
    p.el(32, 24, 18, 18, '#ff8a3c'); p.ln(14, 24, 50, 24, '#7a3a12', 1.3).ln(32, 6, 32, 42, '#7a3a12', 1.3);
    p.bz([18, 10, 26, 18, 26, 30, 18, 38], '#7a3a12', 1.6, 1.6, NO).bz([46, 10, 38, 18, 38, 30, 46, 38], '#7a3a12', 1.6, 1.6, NO); face(p, 20, 17, 8);
    p.ln(2, 30, 8 + p.s * 2, 30, '#cfd8ff').spark(55, 7);
  },
  sport3(p) { // quả cầu lông
    const s = p.s * 1.5;
    p.po([24, 20, 40, 20, 50 + s, 44, 14 - s, 44], '#fdfaff'); for (const x of [22, 28, 34, 40]) p.ln(x + 1, 22, x + (x - 31) * 0.8 + s * 0.3, 43, '#cfd0ea');
    p.el(32, 16, 10, 8, '#ff7a5a'); p.rc(20, 20, 24, 3, '#ffd84d', NO); face(p, 28, 14, 8); p.spark(8, 8).spark(56, 30, '#cfe8ff', 0.5);
  },
  sport4(p) { // găng đấm bốc
    const a = p.s;
    p.rc(6, 25 + a, 10, 16, '#fdfaff'); p.rc(6, 29 + a, 10, 3, '#4fb8ff', NO);
    p.el(30, 26 + a, 17, 14, '#ff4a5a'); p.el(46, 16 + a, 8, 7, '#ff4a5a'); p.el(42, 36 + a, 9, 4, '#d92b44', NO); face(p, 24, 21 + a, 8);
    p.ln(54, 30, 60, 30, '#cfd8ff').ln(55, 36, 61, 37, '#cfd8ff').spark(52, 6);
  },
  sport5(p) { // ván trượt
    p.po([4, 24, 60, 24, 56, 34, 8, 34], '#ffb45a'); p.rc(4, 22, 6, 4, '#ffb45a'); p.rc(54, 22, 6, 4, '#ffb45a'); p.rc(10, 36, 8, 3, '#8a8fa8'); p.rc(46, 36, 8, 3, '#8a8fa8');
    for (const x of [16, 48]) { p.el(x, 42, 4, 4, '#4a3a6a'); p.dots(WH, x + Math.cos(p.f * TAU) * 2, 42 + Math.sin(p.f * TAU) * 2); }
    p.ln(20, 28, 44, 28, '#ff5a72', 2); p.eye(26, 27).eye(36, 27).ln(30, 31, 32, 31, K); p.ln(2, 14, 9, 14 + p.s * 2, '#cfd8ff').spark(54, 10);
  },
  sport6(p) { // bóng tennis
    p.el(32, 24, 17, 17, '#d8f24a'); p.bz([18, 12, 28, 20, 28, 28, 18, 38], '#fdfaff', 2, 2, NO).bz([46, 10, 36, 20, 36, 28, 46, 38], '#fdfaff', 2, 2, NO); face(p, 28, 22, 8);
    p.dots('#fdfaff', 4, 8, 58, 12, 6, 40).spark(56, 38);
  },
  sport7(p) { // cúp vàng
    p.bz([18, 12, 6, 12, 8, 26, 22, 26], '#ffd84d', 3, 3, NO).bz([46, 12, 58, 12, 56, 26, 42, 26], '#ffd84d', 3, 3, NO);
    p.po([16, 6, 48, 6, 44, 26, 38, 33, 26, 33, 20, 26], '#ffd84d'); p.rc(28, 33, 8, 8, '#e8a800'); p.rc(20, 41, 24, 5, '#7a4a2a'); p.rc(22, 41, 20, 2, '#a8683a', FLAT);
    face(p, 24, 15, 10); p.spark(10, 6).spark(54, 36, '#fff6c8', 0.4).spark(56, 6, '#fff6c8', 0.7);
  },
  sport8(p) { // huy chương vàng
    p.po([20, 2, 29, 2, 35, 22, 27, 22], '#ff5a72'); p.po([35, 2, 44, 2, 37, 22, 29, 22], '#4fb8ff');
    p.el(32, 31, 14, 14, '#ffd84d'); p.el(32, 31, 10, 10, '#ffe98a', NO); face(p, 28, 29, 8); p.spark(10, 24).spark(54, 28, '#fff6c8', 0.5);
  },
  sport9(p) { // giày chạy có cánh
    p.wing(20, 24, p.s, '#fdfaff', 15);
    p.po([10, 32, 12, 16, 24, 14, 32, 24, 52, 28, 54, 38, 10, 38], '#4fb8ff'); p.rc(8, 37, 48, 6, '#fdfaff');
    p.ln(22, 18, 30, 26, WH).ln(20, 22, 28, 30, WH).ln(18, 26, 24, 33, WH); face(p, 32, 30, 8);
    p.ln(2, 34, 8, 34 + p.s * 2, '#cfd8ff').spark(54, 10);
  },
  sport10(p) { // ngọn đuốc Thế vận hội
    const s = p.s * 2;
    p.po([29, 28, 35, 28, 33, 46, 31, 46], '#c8864e'); p.po([22, 18, 42, 18, 38, 29, 26, 29], '#ffd84d'); p.rc(22, 17, 20, 3, '#ffe98a', NO);
    p.po([32 + s, 1, 41, 11, 41, 17, 23, 17, 23, 11], '#ff7a3c', NO); p.po([32 + s * 0.6, 7, 37, 13, 37, 17, 27, 17, 27, 13], '#ffd84d', NO); p.po([32, 12, 35, 16, 29, 16], '#fff7e0', FLAT);
    face(p, 28, 22, 6); p.spark(10, 10).spark(54, 8, '#fff6c8', 0.4).spark(52, 36, '#ffe98a', 0.7);
  },
};

export const MUSIC = {
  music1(p) { // đàn guitar
    p.ln(40, 20, 58, 4, '#7a4a2a', 4); p.po([54, 0, 62, 6, 60, 10, 52, 4], '#3a2a5a');
    p.el(22, 33, 14, 11, '#e8a05a'); p.el(34, 24, 9, 8, '#e8a05a'); p.el(30, 33, 4, 4, K, FLAT); p.ln(36, 30, 54, 8, '#fdfaff', 1);
    face(p, 12, 29, 8); p.rc(30, 40, 8, 2, '#7a4a2a', FLAT); p.dots('#ffd84d', 6, 14 + p.s * 2, 10, 8 - p.s * 2).spark(56, 36);
  },
  music2(p) { // kèn trumpet
    p.ln(10, 30, 38, 30, '#ffd84d', 5); p.bz([10, 30, 4, 30, 4, 18, 14, 18], '#ffd84d', 4, 4, NO); p.ln(14, 18, 38, 18, '#ffd84d', 4);
    p.po([38, 14, 58, 6, 58, 42, 38, 34], '#ffd84d'); p.rc(2, 28, 6, 5, '#e8a800');
    for (const x of [20, 26, 32]) { p.rc(x, 11, 3, 9, '#e8a800'); p.el(x + 1, 10, 3, 2, '#fdfaff', NO); }
    face(p, 44, 20, 6); p.dots('#ffe98a', 60, 12 + p.s * 2, 61, 38 - p.s * 2).spark(8, 8);
  },
  music3(p) { // trống
    const a = p.s * 2;
    p.po([14, 17, 50, 17, 50, 38, 14, 38], '#ff4a5a'); p.el(32, 38, 18, 6, '#ff4a5a'); p.el(32, 17, 18, 6, '#fdfaff');
    for (let x = 17; x < 50; x += 8) { p.ln(x, 19, x + 4, 36, '#fdfaff', 1); p.ln(x + 4, 36, x + 8, 19, '#fdfaff', 1); }
    p.ln(10, 4 + a, 28, 14, '#e8c890', 2); p.ln(54, 4 - a, 36, 14, '#e8c890', 2); face(p, 27, 25, 8);
  },
  music4(p) { // nốt nhạc đôi
    const a = p.s * 1.5;
    p.el(14, 38 + a, 8, 6, '#4fb8ff', { rot: -0.3 }); p.el(42, 34 - a, 8, 6, '#4fb8ff', { rot: -0.3 }); p.rc(20, 8, 4, 31 + a, '#4fb8ff', NO); p.rc(48, 4, 4, 31 - a, '#4fb8ff', NO);
    p.po([20, 8, 52, 2, 52, 10, 20, 16], '#4fb8ff'); face(p, 10, 36 + a, 6); p.spark(58, 24).spark(4, 12, '#cfe8ff', 0.5);
  },
  music5(p) { // đàn violin
    p.rc(30, 2, 4, 16, '#5a3a22'); p.el(32, 3, 3, 3, '#5a3a22'); p.el(32, 20, 9, 8, '#c8643a'); p.el(32, 34, 12, 11, '#c8643a'); p.el(32, 27, 5, 3, '#b0502a', NO);
    p.ln(28, 30, 28, 38, K).ln(36, 30, 36, 38, K); p.rc(28, 42, 8, 2, '#5a3a22'); p.ln(6, 44, 58, 12 + p.s * 2, '#e8d0a0', 1.4); face(p, 28, 22, 6);
    p.spark(8, 10);
  },
  music6(p) { // tai nghe
    p.bz([10, 34, 10, 2, 54, 2, 54, 34], '#4a3a6a', 5, 5, NO); p.el(10, 36, 7, 10, '#ff6b8a'); p.el(54, 36, 7, 10, '#ff6b8a'); p.el(10, 36, 3, 6, '#ffb8d0', NO); p.el(54, 36, 3, 6, '#ffb8d0', NO);
    face(p, 28, 24, 8); const y = 12 + p.s * 2; p.dots('#4fb8ff', 22, y, 22, y - 1, 42, 14 - p.s * 2, 42, 13 - p.s * 2).spark(32, 6);
  },
  music7(p) { // kèn saxophone
    p.bz([40, 4, 40, 30, 36, 42, 22, 40], '#ffd84d', 8, 11); p.el(20, 38, 8, 7, '#ffd84d'); p.el(20, 38, 5, 4, '#e8a800', NO); p.ln(40, 4, 54, 2, '#e8a800', 3);
    for (const y of [14, 22, 30]) p.el(40, y, 2, 2, '#fdfaff', FLAT); face(p, 33, 12, 4); p.dots('#ffe98a', 56, 12 + p.s * 2, 58, 22 - p.s * 2).spark(8, 12);
  },
  music8(p) { // đĩa than
    p.el(32, 24, 20, 20, '#2b2b44'); for (const r of [11, 14, 17]) for (let i = 0; i < 28; i++) p.dots('#4a4a6a', 32 + Math.cos(i / 28 * TAU) * r, 24 + Math.sin(i / 28 * TAU) * r);
    p.el(32, 24, 7, 7, '#ff6b8a'); const a = p.f * TAU; p.dots(WH, 32 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, 32 + Math.cos(a) * 16, 24 + Math.sin(a) * 16);
    p.eye(29, 23, false).eye(35, 23, false); p.set(32, 26, K); p.ln(52, 6, 40, 20, '#cfd8ff', 2); p.spark(6, 8);
  },
  music9(p) { // micro vàng
    p.po([27, 22, 37, 22, 35, 44, 29, 44], '#ffd84d'); p.el(32, 14, 10, 10, '#c8c8d8'); for (let i = 0; i < 4; i++) p.ln(24 + i * 4, 8, 22 + i * 5, 20, '#8a8fa8', 1);
    p.rc(26, 22, 12, 3, '#e8a800'); face(p, 28, 30, 5); const a = p.s; p.ln(46, 8, 52, 6 - a, '#cfe8ff').ln(48, 14, 56, 14, '#cfe8ff').ln(46, 20, 52, 22 + a, '#cfe8ff').spark(10, 10);
  },
  music10(p) { // đàn hạc
    p.ln(50, 6, 50, 44, '#ffd84d', 4); p.bz([50, 6, 30, -2, 12, 12, 14, 28], '#ffd84d', 4, 4, NO); p.bz([14, 28, 16, 40, 32, 48, 50, 44], '#ffd84d', 4, 4, NO);
    for (let i = 0; i < 6; i++) { const x = 20 + i * 5.2, y0 = 12 + Math.abs(i - 1.5) * 1.8; p.ln(x, y0 + 3, x + 2, 41 - i * 1.5, '#fdfaff', 1); }
    face(p, 28, 20, 8); const a = p.s * 2; p.dots('#ffe98a', 8, 16 + a, 6, 30 - a, 58, 20 + a).spark(56, 4).spark(6, 44, '#cfe8ff', 0.5);
  },
};

export const GEM = {
  gem1(p) { // đồng xu vàng (quay)
    const c = Math.abs(Math.cos(p.f * TAU)), rx = 4 + 14 * c;
    p.el(32, 24, rx, 17, '#ffd84d'); p.el(32, 24, Math.max(2, rx - 4), 13, '#ffe98a', NO);
    if (c > 0.45) { p.po([32, 14, 34, 21, 40, 21, 35, 25, 37, 32, 32, 28, 27, 32, 29, 25, 24, 21, 30, 21], '#e8a800', FLAT); face(p, 28, 22, 8); } else p.rc(31, 12, 3, 24, '#e8a800', FLAT);
    p.spark(8, 8).spark(56, 38, '#fff6c8', 0.5);
  },
  gem2(p) { // ngọc lục bảo
    p.po([22, 8, 42, 8, 52, 18, 52, 30, 42, 40, 22, 40, 12, 30, 12, 18], '#3ad08a'); p.po([24, 14, 40, 14, 46, 20, 46, 28, 40, 34, 24, 34, 18, 28, 18, 20], '#6ae8a8', NO);
    p.ln(22, 8, 24, 14, '#bff5d8').ln(42, 8, 40, 14, '#2a9a64').ln(52, 18, 46, 20, '#2a9a64'); face(p, 28, 22, 8); p.spark(8, 8).spark(56, 40, '#d8ffec', 0.4).spark(54, 6, '#d8ffec', 0.7);
  },
  gem3(p) { // chiếc nhẫn
    ring(p, 32, 32, 9, 14, '#ffd84d'); p.po([32, 4, 41, 10, 32, 22, 23, 10], '#7fe0ff'); p.po([32, 4, 41, 10, 32, 10], '#d8f6ff', NO); p.po([23, 10, 32, 10, 32, 22], '#4fb8ff', NO);
    p.eye(29, 12, false).eye(35, 12, false); p.spark(10, 12).spark(54, 8, '#fff6c8', 0.4).spark(52, 40, '#fff6c8', 0.7);
  },
  gem4(p) { // chuỗi ngọc trai
    for (let i = 0; i <= 10; i++) { const x = 8 + i * 4.8, y = 8 + ((x - 32) / 24) ** 2 * 26 + Math.sin(i * 0.8 + p.f * TAU) * 0.6; p.el(x, y, 4.2, 4.2, '#fdfaff'); }
    p.el(32, 38, 6, 6, '#ffd8ea'); p.el(32, 38, 3, 3, '#ffffff', NO); face(p, 28, 36, 4 + 1); p.spark(6, 34).spark(58, 34, '#ffd8ea', 0.5);
  },
  gem5(p) { // bản đồ kho báu
    p.po([8, 8, 54, 6, 56, 40, 10, 42], '#f0d8a0'); p.po([8, 8, 14, 12, 10, 42], '#d8b878', NO); p.bz([14, 34, 22, 20, 30, 34, 44, 20], '#c0903a', 1.6, 1.6, NO);
    p.ln(40, 16, 50, 28, '#e03030', 3).ln(50, 16, 40, 28, '#e03030', 3); p.dots('#7a4a2a', 17, 31, 22, 25, 28, 30, 36, 26); p.el(46, 36, 4, 3, '#7ac0ff', NO); face(p, 18, 15, 6); p.spark(58, 6);
  },
  gem6(p) { // la bàn
    p.el(32, 24, 18, 18, '#ffd84d'); p.el(32, 24, 14, 14, '#fdfaff', NO); const a = p.s * 0.35;
    const n = rot(32, 24, 0, -11, a), s = rot(32, 24, 0, 11, a), l = rot(32, 24, -3.5, 0, a), r = rot(32, 24, 3.5, 0, a);
    p.po([...n, ...r, ...l], '#ff4a5a', FLAT); p.po([...s, ...r, ...l], '#4fb8ff', FLAT); p.dots(K, 32, 11, 32, 37, 19, 24, 45, 24); p.el(32, 24, 1.6, 1.6, K, FLAT); p.rc(30, 3, 4, 4, '#e8a800'); p.spark(56, 6);
  },
  gem7(p) { // kim cương
    p.po([18, 10, 46, 10, 56, 22, 32, 44, 8, 22], '#7fe0ff'); p.po([18, 10, 46, 10, 40, 22, 24, 22], '#d8f6ff', NO); p.po([8, 22, 24, 22, 32, 44], '#4fb8ff', NO); p.po([56, 22, 40, 22, 32, 44], '#5ac8f0', NO);
    p.ln(18, 10, 24, 22, '#ffffff').ln(46, 10, 40, 22, '#ffffff').ln(24, 22, 32, 44, '#2a8ac8').ln(40, 22, 32, 44, '#2a8ac8'); face(p, 28, 15, 8);
    p.spark(6, 8).spark(58, 8, '#d8f6ff', 0.4).spark(56, 40, '#d8f6ff', 0.7);
  },
  gem8(p) { // vương miện
    p.po([10, 38, 8, 12, 21, 24, 32, 6, 43, 24, 56, 12, 54, 38], '#ffd84d'); p.rc(9, 34, 46, 8, '#ffb020');
    p.el(8, 11, 3, 3, '#ff4a5a', NO); p.el(32, 5, 3.4, 3.4, '#4fb8ff', NO); p.el(56, 11, 3, 3, '#ff4a5a', NO);
    for (const x of [16, 32, 48]) p.el(x, 38, 3, 3, x === 32 ? '#3ad08a' : '#ff6b8a', NO); face(p, 27, 24, 8); p.spark(4, 36).spark(60, 36, '#fff6c8', 0.5);
  },
  gem9(p) { // đèn thần
    const s = p.s * 2;
    p.bz([46, 24, 54, 16, 60, 24, 52, 32], '#e8a800', 3, 3, NO); p.bz([14, 28, 8, 24, 6, 20, 4, 18], '#ffd84d', 4, 2);
    p.el(30, 33, 17, 8, '#ffd84d'); p.po([16, 38, 44, 38, 40, 44, 20, 44], '#e8a800'); p.el(30, 25, 6, 4, '#ffd84d'); p.el(30, 21, 2.4, 2.4, '#ff4a5a', NO); face(p, 22, 31, 8);
    p.bz([4, 16, 2 + s, 10, 10 - s, 6, 8 + s, 0], '#cfe8ff', 3, 1.5, FLAT); p.spark(52, 6).spark(58, 40, '#fff6c8', 0.5);
  },
  gem10(p) { // quả cầu pha lê
    p.po([16, 45, 48, 45, 42, 36, 22, 36], '#7a5a9a'); p.rc(18, 43, 28, 3, '#5a3a7a', NO); p.el(32, 21, 17, 17, '#cfa8ff');
    p.el(26, 14, 5, 3, '#f0e0ff', { rot: -0.6, sh: false, rim: false }); const a = p.f * TAU; p.dots('#ffe98a', 32 + Math.cos(a) * 9, 22 + Math.sin(a) * 6, 32 + Math.cos(a + 2.1) * 9, 22 + Math.sin(a + 2.1) * 6, 32 + Math.cos(a + 4.2) * 9, 22 + Math.sin(a + 4.2) * 6);
    face(p, 28, 20, 8); p.spark(6, 10).spark(58, 12, '#e8d8ff', 0.4).spark(54, 40, '#e8d8ff', 0.7);
  },
};

export const GADGET = {
  gadget1(p) { // bóng đèn
    const g = 0.7 + 0.3 * p.s;
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.42, r0 = 17, r1 = 17 + 4 * g; p.ln(32 + Math.cos(a) * r0, 17 + Math.sin(a) * r0, 32 + Math.cos(a) * r1, 17 + Math.sin(a) * r1, '#fff3a0'); }
    p.el(32, 18, 13, 14, '#fff3a0'); p.po([25, 26, 39, 26, 37, 32, 27, 32], '#fff3a0'); p.rc(26, 32, 12, 4, '#8a8fa8'); p.rc(27, 36, 10, 4, '#6a6f88'); p.rc(29, 40, 6, 4, '#4a4f68');
    p.ln(28, 24, 30, 20, '#ff9a3c').ln(30, 20, 34, 24, '#ff9a3c').ln(34, 24, 36, 20, '#ff9a3c'); face(p, 28, 14, 8); p.spark(6, 36);
  },
  gadget2(p) { // máy ảnh
    p.rc(8, 16, 48, 28, '#4a4a6a'); p.rc(14, 11, 12, 6, '#4a4a6a'); p.rc(8, 20, 48, 6, '#6a6a8a', NO); p.rc(42, 11, 8, 4, '#ffd84d');
    p.el(32, 31, 12, 12, '#8a8fa8'); p.el(32, 31, 8, 8, '#4fb8ff'); p.el(29, 28, 2.4, 2.4, '#d8f6ff', FLAT); p.dots('#ff4a5a', 12, 22).dots('#fdfaff', 46, 22);
    p.eye(14, 36, false).eye(50, 36, false); const f = p.f < 0.15 ? 1 : 0; if (f) p.spark(52, 6, '#fffbd0'); p.spark(6, 8, '#cfe8ff', 0.5);
  },
  gadget3(p) { // điện thoại
    p.rc(20, 3, 24, 42, '#2b2b44'); p.rc(23, 7, 18, 31, '#7fe0ff', NO); p.rc(23, 7, 18, 7, '#b8f0ff', NO); p.el(32, 41, 2, 2, '#6a6a8a', NO); p.rc(29, 4, 6, 1, '#6a6a8a', FLAT);
    face(p, 27, 22, 6); p.ln(26, 32, 38, 32, '#ffffff'); const a = p.s; p.ln(48, 16, 54, 14 - a, '#cfe8ff').ln(48, 22, 56, 22, '#cfe8ff').ln(48, 28, 54, 30 + a, '#cfe8ff').spark(8, 10);
  },
  gadget4(p) { // kính lúp
    p.ln(44, 34, 58, 46, '#7a4a2a', 6); ring(p, 26, 20, 12, 17, '#ffd84d'); p.el(26, 20, 12, 12, '#dff4ff', NO); p.el(21, 14, 4, 2.4, '#ffffff', { rot: -0.7, sh: false, rim: false });
    face(p, 22, 19, 8); p.spark(52, 8).spark(6, 40, '#cfe8ff', 0.5);
  },
  gadget5(p) { // đồng hồ cát
    const t = p.f; p.rc(12, 3, 40, 5, '#a8683a'); p.rc(12, 40, 40, 5, '#a8683a');
    p.po([16, 8, 48, 8, 36, 24, 48, 40, 16, 40, 28, 24], '#cfe8ff'); p.po([20, 9, 44, 9, 34, 17, 30, 17], '#ffd84d', NO); p.po([21, 39, 43, 39, 32, 29], '#ffd84d', NO);
    p.ln(32, 22, 32, 30, '#ffd84d'); p.dots('#ffe98a', 32, 24 + (t * 8) % 5, 32, 27 + (t * 8) % 4); face(p, 28, 12, 8); p.spark(6, 24).spark(58, 24, '#cfe8ff', 0.5);
  },
  gadget6(p) { // tấm pin mặt trời
    p.ln(32, 34, 32, 46, '#8a8fa8', 3); p.ln(20, 46, 44, 46, '#8a8fa8', 2); p.po([8, 34, 52, 34, 58, 14, 14, 14], '#2a4a9a');
    for (let i = 1; i < 4; i++) p.ln(8 + i * 11 + 0, 34, 14 + i * 11, 14, '#6a8ae0'); for (let j = 1; j < 3; j++) p.ln(10 + j * 2 - 2, 14 + j * 7, 56 - j * 2, 14 + j * 7, '#6a8ae0');
    face(p, 24, 21, 10); p.el(56, 5, 4 + p.s * 0.5, 4 + p.s * 0.5, '#ffd84d', NO); p.spark(4, 8);
  },
  gadget7(p) { // kính thiên văn
    p.po([6, 34, 12, 26, 48, 8, 52, 17, 16, 40], '#c8c8e0'); p.po([40, 11, 50, 7, 54, 16, 44, 20], '#ff6b8a'); p.po([24, 21, 31, 17, 35, 25, 28, 29], '#4fb8ff', NO);
    p.el(50, 12, 2, 4, '#7fe0ff', { rot: 0.5, sh: false }); p.ln(26, 34, 18, 46, '#7a4a2a', 2).ln(26, 34, 34, 46, '#7a4a2a', 2).ln(26, 34, 26, 46, '#7a4a2a', 2);
    p.eye(12, 31, false).eye(18, 28, false); p.spark(54, 36).spark(6, 8, '#fff6c8', 0.5).spark(58, 28, '#cfe8ff', 0.2);
  },
  gadget8(p) { // máy bay không người lái
    p.ln(14, 18, 32, 26, '#6a6f88', 3).ln(50, 18, 32, 26, '#6a6f88', 3); const w = 6 + 5 * Math.abs(p.s);
    p.el(14, 14, w + 3, 2, '#cfe8ff', FLAT).el(50, 14, 11 - w + 6, 2, '#cfe8ff', FLAT); p.rc(12, 14, 4, 5, '#4a4a6a', FLAT).rc(48, 14, 4, 5, '#4a4a6a', FLAT);
    p.el(32, 26, 12, 7, '#4a4a6a'); p.el(32, 24, 9, 3, '#6a6a8a', NO); p.el(32, 35, 4, 4, '#4fb8ff'); p.eye(28, 26, false).eye(36, 26, false);
    p.ln(22, 32, 20, 40, '#8a8fa8').ln(42, 32, 44, 40, '#8a8fa8'); p.dots('#ff4a5a', 32, 22).spark(56, 40);
  },
  gadget9(p) { // sách phép thuật
    p.po([6, 14, 30, 10, 30, 42, 6, 40], '#7a4acf'); p.po([34, 10, 58, 14, 58, 40, 34, 42], '#7a4acf'); p.po([9, 16, 29, 13, 29, 39, 9, 37], '#fdfaff', NO); p.po([35, 13, 55, 16, 55, 37, 35, 39], '#fdfaff', NO);
    p.rc(30, 10, 4, 33, '#5a2aaf'); for (let i = 0; i < 4; i++) { p.ln(12, 20 + i * 5, 26, 19 + i * 5, '#b8a0e8'); p.ln(38, 19 + i * 5, 52, 20 + i * 5, '#b8a0e8'); }
    const y = 4 + p.s * 2; p.po([32, y - 4, 34, y, 38, y, 35, y + 3, 36, y + 7, 32, y + 5, 28, y + 7, 29, y + 3, 26, y, 30, y], '#ffd84d', FLAT); p.dots('#ffe98a', 22, 6 - p.s, 44, 8 + p.s); face(p, 12, 24, 4 + 1);
  },
  gadget10(p) { // cỗ máy thời gian
    ring(p, 32, 26, 17, 21, '#6a6f88'); p.el(32, 26, 17, 17, '#8ab4ff'); p.el(32, 26, 12, 12, '#fdfaff', NO);
    const a = p.f * TAU; p.ln(32, 26, 32 + Math.cos(a - 1.57) * 9, 26 + Math.sin(a - 1.57) * 9, K, 1.4).ln(32, 26, 32 + Math.cos(a * 12 - 1.57) * 6, 26 + Math.sin(a * 12 - 1.57) * 6, '#ff4a5a');
    p.dots(K, 32, 16, 32, 36, 22, 26, 42, 26); p.po([8, 20, 14, 26, 8, 32], '#ff7a3c'); p.po([56, 20, 50, 26, 56, 32], '#ff7a3c'); p.rc(18, 44, 6, 3, '#4a4a6a').rc(40, 44, 6, 3, '#4a4a6a');
    p.spark(8, 6).spark(56, 6, '#cfe8ff', 0.4).spark(6, 42, '#cfe8ff', 0.7);
  },
};
