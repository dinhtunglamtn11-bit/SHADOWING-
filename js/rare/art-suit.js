// Trang phục: 6 Hiếm + 3 Huyền thoại, vẽ phủ lên thân Lame (vai y=15, eo y=19.5, chân y 20…23, bàn tay (3 , 18.6) và (13 , 18.6)).
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, flower, wave, flame, star5, ribbon, TAU, INK, rnd } from './kit.js';

const COAT = 'M5.7 14.5 Q8 15.7 10.3 14.5 Q13.4 14.7 14.3 18.1 L12.6 18.8 L11.9 17 L12.3 20.3 Q8 21.4 3.7 20.3 L4.1 17 L3.4 18.8 L1.7 18.1 Q2.6 14.7 5.7 14.5 Z';
const LONG = 'M5.7 14.5 Q8 15.7 10.3 14.5 Q13.6 14.7 14.8 18.6 L12.8 19.4 L12 17.4 L13.2 22.9 Q8 24 2.8 22.9 L4 17.4 L3.2 19.4 L1.2 18.6 Q2.4 14.7 5.7 14.5 Z';
const PANTS = 'M3.9 19.8 L12.1 19.8 L12.2 23.2 L8.8 23.2 L8 21.4 L7.2 23.2 L3.8 23.2 Z';
const hands = c => { for (const x of [2.9, 13.1]) ell(c, x, 18.9, 0.8, 0.85, '#ffd5b5', INK, 0.3); };
const clipTo = (c, d, fn) => { c.save(); c.clip(new Path2D(d)); fn(); c.restore(); };

export const SUIT = {
  // Đồ tiếp viên
  suit1: { front(c, k) {
    sv(c, 'M4 19.6 L12 19.6 L12.6 22.4 Q8 23.2 3.4 22.4 Z', grad(c, 0, 19.6, 0, 22.8, '#c0283e', '#8a1428'));
    sv(c, COAT, grad(c, 2, 14, 14, 21, '#e0364e', '#b81c34'));
    sv(c, 'M6 14.6 L8 17.4 L10 14.6 Q8 15.6 6 14.6 Z', '#ffffff', INK, 0.22);
    sv(c, 'M6.6 15.2 L9.4 15.2 L8.7 16.2 L9.6 18.2 L8 17.4 L6.4 18.2 L7.3 16.2 Z', '#ffd84d', INK, 0.2);
    sv(c, 'M3.9 19.4 Q8 20.4 12.1 19.4', null, '#ffd84d', 0.45);
    for (const y of [18.2, 19.1]) dot(c, 8, y, 0.3, '#ffd84d');
    sv(c, 'M9.6 17.4 l0.9 -0.35 0.5 0.5 0.9 -0.15 -0.8 0.55 -1 0.1 z', '#ffd84d', INK, 0.1);
    hands(c);
  } },
  // Áo thợ máy
  suit2: { front(c, k) {
    sv(c, PANTS, grad(c, 0, 19.8, 0, 23.2, '#3f6fbf', '#2a4a8a'));
    sv(c, COAT, grad(c, 2, 14, 14, 21, '#e8ecf6', '#b8c2de'));
    sv(c, 'M5 16.8 L11 16.8 L11.4 20.6 Q8 21.4 4.6 20.6 Z', grad(c, 0, 16.8, 0, 21, '#4a80d8', '#2f549a'));
    for (const x of [5.4, 10.6]) { line(c, [x, 16.9, x + (x < 8 ? 0.4 : -0.4), 14.9], '#2f549a', 0.6); ell(c, x, 16.9, 0.38, 0.38, '#ffd84d', INK, 0.14); }
    sv(c, 'M6.6 18 L9.4 18 L9.2 19.8 L6.8 19.8 Z', null, '#cfe0ff', 0.2);
    at(c, 7.7, 18.5, 0.5 + wave(k.t, 2) * 0.12, () => { line(c, [0, 1, 0, -1.4], '#c9d3ea', 0.45); sv(c, 'M-0.55 -1.3 Q-0.6 -2.3 0 -2.3 L-0.1 -1.7 L0.3 -1.6 L0.4 -2.2 Q0.8 -1.6 0.4 -1.2 Z', '#c9d3ea', INK, 0.14); });
    dot(c, 12.4, 16.4, 0.5, '#e8452c'); hands(c);
  } },
  // Kimono trăng
  suit3: { front(c, k) {
    sv(c, LONG, grad(c, 0, 14, 0, 24, '#1b2260', '#3a3f9a', '#6a5ab8'));
    clipTo(c, LONG, () => {
      glow(c, 4.6, 21.4, 3.4, '#fff3b0', 0.55); ell(c, 4.6, 21.4, 1.5, 1.5, '#fff3c0', null); ell(c, 5.2, 21, 1.3, 1.3, '#333a92', null);
      for (const [x, y] of [[11.4, 18], [9.6, 22.2], [13, 16.6], [3, 16.8], [7, 23]]) spark(c, x, y, 0.45 + 0.2 * wave(k.t, 2.2, x), '#fff7d0');
      sv(c, 'M2 23.4 q2 -1.4 4 -0.2 q2 -1.6 4 -0.2 q2 -1.4 4 0', null, '#cfd8ff', 0.3);
    });
    sv(c, 'M5.6 14.6 L9 19.4 M10.4 14.6 L7.6 17.4', null, '#f4f0ff', 0.7);
    sv(c, 'M3.8 19 Q8 19.9 12.2 19 L12.3 20.8 Q8 21.7 3.7 20.8 Z', grad(c, 0, 19, 0, 21.4, '#ffe27a', '#d8a02a')); line(c, [3.9, 20, 12.1, 20], '#c43a5a', 0.3);
    hands(c);
  } },
  // Hanbok ngọc
  suit4: { front(c, k) {
    const sk = 'M4.6 17.6 L11.4 17.6 Q13.6 20.6 14.4 23.2 Q8 24.4 1.6 23.2 Q2.4 20.6 4.6 17.6 Z';
    sv(c, sk, grad(c, 0, 17, 0, 24, '#7ee0c0', '#2aa88a', '#1a7a68'));
    for (const x of [5.4, 7.2, 9, 10.8]) sv(c, `M${x} 18 Q${x + (x - 8) * 0.35} 21 ${x + (x - 8) * 0.55} 23.4`, null, rgba('#eafff8', 0.45), 0.2);
    sv(c, 'M5.7 14.5 Q8 15.7 10.3 14.5 Q13.2 14.8 14.4 18.2 L12.4 18.8 L11.4 17.2 L11.2 18 Q8 18.9 4.8 18 L4.6 17.2 L3.6 18.8 L1.6 18.2 Q2.8 14.8 5.7 14.5 Z', grad(c, 2, 14, 14, 19, '#fff8ea', '#ffe1ec'));
    sv(c, 'M5.8 14.7 L8.6 17.6 L10.2 14.7', null, '#2aa88a', 0.55);
    const f = wave(k.t, 2.4) * 0.35;
    dv(c, `M8.4 17.6 q${0.6 + f} 2 ${0.2 + f} 4.2 l1.1 0.1 q0.3 -2.4 -0.5 -4.3 z`, '#e8457a', INK, 0.2); dv(c, `M8.4 17.6 q${1.6 + f} 1 ${2 + f} 2.8 l0.7 -0.6 q-0.6 -2 -2 -2.4 z`, '#f0689a', INK, 0.2);
    ell(c, 8.5, 17.5, 0.55, 0.45, '#e8457a', INK, 0.18);
    flower(c, 3.8, 22, 0.9, '#fff', '#ffd84d'); flower(c, 12, 21.4, 0.7, '#fff', '#ffd84d'); hands(c);
  } },
  // Áo cơ trưởng
  suit5: { front(c, k) {
    sv(c, PANTS, '#141a36');
    sv(c, COAT, grad(c, 2, 14, 14, 21, '#2c376e', '#161d42'));
    sv(c, 'M6 14.6 L8 17 L10 14.6 Q8 15.6 6 14.6 Z', '#ffffff', INK, 0.22); sv(c, 'M7.5 15.4 L8.5 15.4 L8.7 18.6 L8 19.4 L7.3 18.6 Z', '#0c1028', null);
    for (const x of [6.6, 9.4]) for (const y of [17.6, 18.8, 19.9]) dot(c, x, y, 0.3, '#ffd84d');
    for (const [x, s] of [[3.3, 1], [12.7, -1]]) { at(c, x, 15.6, s * -0.45, () => { sv(c, 'M-1.4 -0.6 L1.4 -0.6 L1.4 0.8 L-1.4 0.8 Z', '#ffd84d', INK, 0.2); for (let i = 0; i < 4; i++) line(c, [-1 + i * 0.66, -0.5, -1 + i * 0.66, 0.7], '#7a5a10', 0.16); }); }
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) line(c, [8 + s * 4.6, 17.4 + j * 0.55, 8 + s * 5.9, 17 + j * 0.55], '#ffd84d', 0.25);
    ell(c, 5.2, 17, 0.55, 0.45, '#ffe27a', INK, 0.14); sv(c, 'M3.4 16.6 L5 17 L3.6 17.4 M7 16.6 L5.4 17 L6.8 17.4', null, '#ffe27a', 0.2);
    const s = (k.t % 3) / 3; if (s < 0.2) spark(c, 4 + s * 30, 15.6, Math.sin(s * 5 * Math.PI) * 1.1, '#fff');
    hands(c);
  } },
  // Giáp giấy
  suit6: { front(c, k) {
    sv(c, COAT, '#f3ead4');
    const fold = (pts, col) => poly(c, pts, col, '#8a7450', 0.2);
    fold([5.8, 14.8, 8, 19.6, 3.9, 18.2], '#fff9ea'); fold([10.2, 14.8, 8, 19.6, 12.1, 18.2], '#e8dbb8'); fold([5.8, 14.8, 10.2, 14.8, 8, 19.6], '#fffdf4');
    for (let i = 0; i < 4; i++) { const x = 3.7 + i * 2.15; fold([x, 19.8, x + 2.15, 19.8, x + 1.9, 22.3, x + 1.07, 22.9, x + 0.25, 22.3], i % 2 ? '#f0e4c4' : '#fff6de'); line(c, [x + 1.07, 19.8, x + 1.07, 22.9], '#b8a070', 0.12); }
    for (const s of [-1, 1]) at(c, 8 + s * 5, 15.6, s * 0.35, () => { fold([-2 * s, -0.6, 2.4 * s, -1.8, 1.6 * s, 1.6, -1.2 * s, 1], '#fffaf0'); fold([-2 * s, -0.6, 2.4 * s, -1.8, 0.4 * s, 0.4], '#e8dbb8'); });
    line(c, [3.8, 19.8, 12.2, 19.8], '#c4324a', 0.6); at(c, 8, 17, wave(k.t, 1.6) * 0.1, () => { poly(c, [0, -1.2, 1.1, 0, 0, 1.2, -1.1, 0], '#e8452c', INK, 0.2); glow(c, 0, 0, 1.6, '#ff8a6a', 0.3 + 0.2 * wave(k.t, 2)); });
    hands(c);
  } },

  // HUYỀN THOẠI: Áo choàng tinh vân — áo chảy màu
  suit7: { back(c, k) {
    const s = wave(k.t, 1.8) * 0.8, d = `M4.4 14.6 Q0 17 ${-2 + s} 24.6 Q${2 + s * 0.6} 23.4 ${4 + s * 0.4} 25 Q${8 - s * 0.5} 23.6 ${12 - s * 0.4} 25 Q${14 - s * 0.6} 23.4 ${18 - s} 24.6 Q16 17 11.6 14.6 Z`;
    glow(c, 8, 20, 13, '#7a4ad8', 0.3); flowFill(c, k, d, 0);
  }, front(c, k) {
    flowFill(c, k, 'M5.6 14.4 Q8 15.8 10.4 14.4 Q13.6 14.6 14.6 18.6 L12.6 19.4 L12 17.4 L13 23 Q8 24.2 3 23 L4 17.4 L3.4 19.4 L1.4 18.6 Q2.4 14.6 5.6 14.4 Z', 1);
    sv(c, 'M5.8 14.6 Q7.4 18 7.2 23.6 M10.2 14.6 Q8.6 18 8.8 23.6', null, '#e8dcff', 0.35);
    sv(c, 'M5 14.2 Q8 16.6 11 14.2', null, '#ffd84d', 0.6); ell(c, 8, 15.7, 0.8, 0.8, rad(c, 7.7, 15.4, 1, '#fff', '#5be0ff', '#3a2a9a'), '#ffd84d', 0.25); glow(c, 8, 15.7, 2, '#8ae8ff', 0.4 + 0.3 * wave(k.t, 2.4));
    hands(c);
    if (k.fx) loop(k.t, 10, 3, (u, i, a, b) => spark(c, -1 + a * 18, 24 - u * 9 - b * 2, 0.25 + b * 0.5, b > 0.5 ? '#ffd6ff' : '#c8f4ff', Math.sin(u * Math.PI)));
  } },
  // HUYỀN THOẠI: Long bào mây — rồng chạy trên áo
  suit8: { front(c, k) {
    sv(c, LONG, grad(c, 0, 14, 0, 24, '#ffd45a', '#e8a21a', '#c27a0a'), '#6a3a08', 0.35);
    clipTo(c, LONG, () => {
      for (const [x, y, r] of [[3, 22.4, 1.2], [12.6, 21.8, 1.1], [8.6, 23.2, 1.3], [2.6, 17.6, 0.8], [13.2, 16.8, 0.8]]) { sv(c, 'M0 0', null, null); ell(c, x, y, r * 1.3, r * 0.7, '#fff3d0', null); ell(c, x + r, y - 0.3, r * 0.7, r * 0.5, '#fff3d0', null); }
      // rồng đỏ bơi vòng quanh áo
      const path = u => { const a = u * TAU; return [8 + Math.sin(a) * 4.6, 19 + Math.sin(a * 2) * 2.6 + Math.cos(a) * 0.6]; };
      const head = (k.t * 0.2) % 1;
      ribbon(c, u => path(head - (1 - u) * 0.62 + 1), u => 0.25 + u * 1.25, grad(c, 3, 16, 13, 23, '#c4142a', '#ff4a2a'), '#5a0410', 0.2, 34);
      for (let i = 1; i < 8; i++) { const [x, y] = path(head - i * 0.075 + 1); dot(c, x, y, 0.22, '#ffd84d'); }
      const [hx, hy] = path(head), [px, py] = path(head - 0.02 + 1); at(c, hx, hy, Math.atan2(hy - py, hx - px), () => {
        sv(c, 'M-0.6 -0.9 Q1.2 -1.1 2 -0.2 Q1.2 0 1.8 0.6 Q0.6 1.2 -0.6 0.9 Z', '#e8262e', '#5a0410', 0.2); dot(c, 0.6, -0.35, 0.3, '#fff'); dot(c, 0.7, -0.35, 0.14, '#000');
        sv(c, 'M-0.2 -0.9 Q-0.8 -2.2 -2 -2.2 M0.6 -0.9 Q0.4 -1.8 -0.6 -2.4 M1.8 0 Q3 0.4 2.8 1.4', null, '#ffe27a', 0.24); });
      const [ox, oy] = path(head + 0.1); glow(c, ox, oy, 1.6, '#8fe8ff', 0.9); dot(c, ox, oy, 0.45, '#eaffff');
    });
    sv(c, LONG, null, '#6a3a08', 0.35);
    sv(c, 'M5.4 14.5 Q8 17.4 10.6 14.5', null, '#8a1428', 0.9); sv(c, 'M5.4 14.5 Q8 17.4 10.6 14.5', null, '#ffe27a', 0.25);
    sv(c, 'M3 22.8 Q8 23.8 13 22.8', null, '#2a6ab0', 0.8); sv(c, 'M3.4 22.6 q1.1 -0.8 2.2 0.2 q1.2 -0.8 2.4 0.1 q1.2 -0.8 2.4 0 q1.1 -0.9 2.2 -0.3', null, '#eaf6ff', 0.24);
    hands(c);
  } },
  // HUYỀN THOẠI: Giáp phượng — bùng lửa
  suit9: { back(c, k) {
    const burst = Math.max(0, Math.sin(k.t * 1.3)) ** 6;
    glow(c, 8, 19, 11 + burst * 6, '#ff6a1a', 0.4 + burst * 0.4);
    for (let i = 0; i < 9; i++) { const x = 1 + i * 1.75, h = (6 + rnd(i + 2) * 4) * (1 + burst * 0.7) * (1 - Math.abs(i - 4) * 0.07); alpha(c, 0.9, () => flame(c, x, 23.6, h, 2.8, k.t + i * 0.7, ['rgba(220,40,20,.75)', 'rgba(255,140,30,.9)', 'rgba(255,240,150,.95)'])); }
    if (k.fx) loop(k.t, 14, 2.2, (u, i, a, b) => dot(c, -1 + a * 18 + Math.sin(u * 8 + i) * 0.6, 22 - u * 15, 0.16 + b * 0.22, rgba(b > 0.5 ? '#ffe27a' : '#ff8a2a', fade(u))));
  }, front(c, k) {
    sv(c, PANTS, '#7a1420'); sv(c, COAT, grad(c, 2, 14, 14, 21, '#c4142a', '#8a0a1a'));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r % 2); i++) { const x = 5 + i * 2 + (r % 2), y = 15.8 + r * 1.3; sv(c, 'M0 0', null, null); dv(c, `M${x - 1} ${y} Q${x} ${y + 1.9} ${x + 1} ${y} Z`, grad(c, x, y, x, y + 1.4, '#ffe27a', '#e8701a'), '#6a1408', 0.16); }
    for (const s of [-1, 1]) at(c, 8 + s * 4.8, 15.4, 0, () => { c.scale(s, 1); for (let j = 0; j < 3; j++) sv(c, `M-1.6 ${j * 0.55} Q1.4 ${-2.6 + j * 0.9} ${4 - j * 0.6} ${-2.4 + j * 1} Q2.4 ${-0.4 + j * 0.7} -1.2 ${0.9 + j * 0.55} Z`, ['#ffe27a', '#ff9a22', '#e8381c'][j], '#6a1408', 0.22); });
    sv(c, 'M3.8 19.5 Q8 20.6 12.2 19.5', null, '#ffd84d', 0.75);
    for (let i = 0; i < 4; i++) sv(c, `M${4.6 + i * 2.3} 20.2 q-0.6 1.8 0 3 q0.8 -1.2 0.6 -3 Z`, grad(c, 0, 20, 0, 23, '#ffd84d', '#d8261e'), '#6a1408', 0.16);
    ell(c, 8, 17.4, 0.95, 1.05, rad(c, 7.7, 17, 1.2, '#fff', '#ffd23f', '#e8381c'), '#6a1408', 0.22); glow(c, 8, 17.4, 2.6, '#ffc83a', 0.45 + 0.35 * wave(k.t, 3));
    hands(c);
  } },
};
function flowFill(c, k, d, layer) {
  sv(c, d, '#1a0f46', '#c9a8ff', 0.3);
  clipTo(c, d, () => {
    const cols = ['#ff5ad0', '#5be0ff', '#8a6aff', '#4affc0', '#ff9ad8', '#5a8aff'];
    for (let i = 0; i < 6; i++) { const x = 8 + Math.sin(k.t * (0.5 + i * 0.09) + i * 2.1 + layer) * 8, y = 19.5 + Math.cos(k.t * (0.4 + i * 0.11) + i) * 5; glow(c, x, y, 4.6, cols[i], layer ? 0.75 : 0.6); }
    for (let i = 0; i < 18; i++) spark(c, -1 + rnd(i + layer * 30) * 18, 14 + rnd(i + 5) * 11, 0.14 + rnd(i + 9) * 0.3, '#fff', 0.3 + 0.7 * Math.abs(wave(k.t, 2, i)));
  });
  sv(c, d, null, '#c9a8ff', 0.3);
}
