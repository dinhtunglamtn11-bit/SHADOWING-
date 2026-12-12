// Phương tiện dưới chân Lame: 13 Hiếm + 7 Huyền thoại. Bàn chân Lame chạm y=24 (x 3…13); phương tiện nằm trong y 23…30.
// bob: biên độ nhấp nhô (ô) của món bay; cả Lame lên xuống cùng.
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, flower, wave, flame, star5, ribbon, bez, glyph, TAU, INK, rnd } from './kit.js';

const wheel = (c, x, y, r, spin, tire = '#2b2b3a', hub = '#dfe6ff') => {
  ell(c, x, y, r, r, tire); ell(c, x, y, r * 0.55, r * 0.55, hub, INK, 0.14);
  for (let i = 0; i < 3; i++) { const a = spin + i * TAU / 3; line(c, [x, y, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5], '#6a7090', 0.18); }
};
const shade = (c, w, y = 28, a = 0.2) => ell(c, 8, y, w, 0.7, `rgba(0,0,0,${a})`, null);
const speed = (c, k, x = -3, y = 26) => { if (k.fx) loop(k.t, 4, 1, (u, i) => line(c, [x - u * 5, y - 2 + i * 1.1, x - u * 5 - 2.4, y - 2 + i * 1.1], rgba('#bfe4ff', fade(u) * 0.8), 0.28)); };

export const RIDE = {
  // Ván trượt gỗ
  ride1: { front(c, k) {
    shade(c, 9.5, 27.4); speed(c, k, -3, 25);
    sv(c, 'M-2.4 23 Q-0.6 24.3 2 24.3 L14 24.3 Q16.6 24.3 18.4 23 Q17.6 25.6 14.4 25.6 L1.6 25.6 Q-1.6 25.6 -2.4 23 Z', grad(c, 0, 23, 0, 25.6, '#e8b878', '#a8642a'));
    line(c, [0.4, 24.95, 15.6, 24.95], '#e8452c', 0.45); line(c, [2.4, 24.95, 5, 24.95], '#ffd84d', 0.45);
    for (const x of [2.4, 13.6]) { line(c, [x - 1, 25.9, x + 1, 25.9], '#9aa4c4', 0.45); wheel(c, x, 26.5, 0.95, k.t * 9, '#ff7a4a', '#fff3d0'); }
  } },
  // Vali bánh xe
  ride2: { front(c, k) {
    shade(c, 9, 30);
    line(c, [15.4, 23, 16.6, 15.6, 18.4, 15.6], '#8a96bb', 0.6);
    sv(c, 'M0.6 24.2 Q0.6 23.6 1.4 23.6 L14.8 23.6 Q15.6 23.6 15.6 24.2 L15.4 28 Q15.4 28.8 14.4 28.8 L1.8 28.8 Q0.8 28.8 0.8 28 Z', grad(c, 0, 23.6, 0, 28.8, '#ff7a8a', '#c4324a'));
    for (const x of [4, 12]) sv(c, `M${x - 0.6} 23.7 L${x + 0.6} 23.7 L${x + 0.6} 28.7 L${x - 0.6} 28.7 Z`, '#8a1a30', null);
    at(c, 8.2, 26.3, -0.16, () => { sv(c, 'M-1.9 -1.1 L1.9 -1.1 L1.9 1.1 L-1.9 1.1 Z', '#fff6dc', INK, 0.18); star5(c, -0.9, 0, 0.7, '#ffb43a'); line(c, [0.1, -0.35, 1.4, -0.35], '#5a6490', 0.2); line(c, [0.1, 0.35, 1.2, 0.35], '#5a6490', 0.2); });
    dot(c, 2.2, 25, 0.55, '#5be0c0'); dot(c, 14, 27.4, 0.5, '#ffd84d');
    for (const x of [2.6, 13.8]) wheel(c, x, 29.3, 0.75, k.t * 6);
  } },
  // Xe đẩy hành lý
  ride3: { back(c) { line(c, [16.6, 26.4, 18.6, 15.8, 15.6, 15.8], '#c9a227', 0.55); line(c, [-2.2, 26.4, -2.8, 19.4], '#c9a227', 0.55); sv(c, 'M-4 20 L0.2 20 L0.4 24 L-3.8 24 Z', '#a86a3a'); line(c, [-2.6, 20, -2.6, 18.8, -1.2, 18.8, -1.2, 20], '#5a3418', 0.35); sv(c, 'M-3.6 24 L0.4 24 L0.4 26.2 L-3.6 26.2 Z', '#4a7be0'); },
    front(c, k) {
      shade(c, 11, 29.6); speed(c, k, -5, 27);
      sv(c, 'M-4.4 24.2 L18.4 24.2 Q19.2 24.2 19 25 L18.6 26.2 Q18.4 26.8 17.6 26.8 L-3.6 26.8 Q-4.4 26.8 -4.6 26 Z', grad(c, 0, 24, 0, 27, '#ffe27a', '#d89a1a'));
      for (let i = 0; i < 8; i++) line(c, [-3 + i * 3, 24.6, -3.8 + i * 3, 26.4], 'rgba(120,80,10,.45)', 0.3);
      for (const x of [-1.6, 15.4]) wheel(c, x, 28.1, 1.35, k.t * 6);
    } },
  // Máy bay giấy
  ride4: { bob: 0.9, front(c, k) {
    speed(c, k, -5, 25);
    at(c, 8, 25.6, wave(k.t, 1.4) * 0.04, () => {
      poly(c, [-10.6, 0.6, 13, -2, 5.4, 2.6, 0.4, 1], '#ffffff', INK, 0.32);
      poly(c, [-10.6, 0.6, 9.4, -0.6, 2.4, 3.8], '#dfe8fb', INK, 0.28);
      poly(c, [0.4, 1, 2.4, 3.8, 5.4, 2.6], '#b8c8ea', INK, 0.22);
      line(c, [-10.6, 0.6, 13, -2], '#8a9ac8', 0.2); line(c, [-6, 0.3, 8, -0.4], 'rgba(90,110,170,.35)', 0.14);
      poly(c, [6, -1.6, 9.4, -2.9, 9.2, -1.5], '#5ab8ff', INK, 0.2);
    });
  } },
  // Giày patin
  ride5: { front(c, k) {
    shade(c, 8, 27.6); speed(c, k, 0, 26);
    for (const [x, s] of [[4.8, 1], [11.2, -1]]) at(c, x, 23.4, 0, () => {
      c.scale(s, 1);
      sv(c, 'M-2.9 0.8 Q-3 -0.7 -1.5 -1 L-1.4 -2.6 L1.7 -2.6 L2 1 L-2.4 1.3 Q-2.9 1.3 -2.9 0.8 Z', grad(c, -3, -3, 2, 1, '#ff9ec4', '#d8407a'));
      line(c, [-0.9, -1.9, 0.9, -1.4], '#fff', 0.22); line(c, [-0.9, -1.1, 0.9, -0.6], '#fff', 0.22); sv(c, 'M-2.7 1.3 L2 1.3 L1.8 2 L-2.4 2 Z', '#dfe6ff', INK, 0.2);
      for (let i = 0; i < 3; i++) wheel(c, -1.9 + i * 1.65, 2.8, 0.75, s * k.t * 10, '#ffd84d', '#fff');
    });
    if (k.fx) loop(k.t, 5, 1.4, (u, i, a) => spark(c, -1 - u * 4, 26 - a * 2, 0.5, '#ffe27a', fade(u)));
  } },
  // Xe tự cân bằng
  ride6: { bob: 0.18, front(c, k) {
    shade(c, 10, 29.6);
    for (const x of [0.6, 15.4]) { ell(c, x, 26.6, 2.7, 2.7, '#24243a'); ell(c, x, 26.6, 1.8, 1.8, grad(c, x - 2, 25, x + 2, 28, '#eef2ff', '#8a96bb'), INK, 0.18); c.beginPath(); c.arc(x, 26.6, 2.25, k.t * 7, k.t * 7 + 2); c.strokeStyle = '#5be0ff'; c.lineWidth = 0.35; c.stroke(); sv(c, `M${x - 2.9} 25.4 Q${x} 22 ${x + 2.9} 25.4`, null, '#e8eefc', 0.8); }
    sv(c, 'M1.6 24 L14.4 24 Q15 25.2 14 26 L2 26 Q1 25.2 1.6 24 Z', grad(c, 0, 24, 0, 26, '#3a4a7a', '#1c2448'));
    line(c, [4, 25.2, 12, 25.2], '#5be0ff', 0.35); glow(c, 8, 26.6, 5, '#5be0ff', 0.3);
  } },
  // Đám mây bông
  ride7: { bob: 0.8, front(c, k) {
    const puffs = [[-1.6, 26.4, 2.4], [2, 25.6, 3], [6, 25.2, 2.8], [10, 25.4, 3.1], [14, 25.8, 2.8], [17.4, 26.6, 2.1], [8, 27.2, 3], [3.4, 27.4, 2.6], [12.4, 27.4, 2.6]];
    for (const [x, y, r] of puffs) ell(c, x, y + wave(k.t, 1.8, x) * 0.18, r, r * 0.82, null, '#8aa8d8', 0.55);
    for (const [x, y, r] of puffs) ell(c, x, y + wave(k.t, 1.8, x) * 0.18, r, r * 0.82, '#f6fbff', null);
    for (const [x, y, r] of puffs.slice(0, 5)) ell(c, x - r * 0.25, y - r * 0.3 + wave(k.t, 1.8, x) * 0.18, r * 0.5, r * 0.36, '#ffffff', null);
    for (const x of [1, 8, 15]) ell(c, x, 28.4, 3.2, 0.8, 'rgba(150,190,240,.45)', null);
    for (const x of [3.4, 12.6]) { ell(c, x, 26.4, 0.45, 0.6, '#2b3a6a', null); ell(c, x + (x < 8 ? -1.3 : 1.3), 27.1, 0.75, 0.4, 'rgba(255,130,160,.6)', null); } sv(c, 'M7.2 27.2 q0.8 0.8 1.6 0', null, '#2b3a6a', 0.3);
  } },
  // Ô bay (cái ô lật ngửa)
  ride8: { bob: 1, back(c, k) { line(c, [13, 26, 17.6, 18, 18.8, 17.6, 19.4, 18.8], '#6a4324', 0.6); }, front(c, k) {
    at(c, 8, 25.4, wave(k.t, 1.3) * 0.07, () => {
      sv(c, 'M-12 -1.6 Q-10 3.4 0 4 Q10 3.4 12 -1.6 Q9 0.2 6 -1 Q3 0.6 0 -0.8 Q-3 0.6 -6 -1 Q-9 0.2 -12 -1.6 Z', grad(c, -12, 0, 12, 4, '#ff9ec4', '#e8457a', '#ff9ec4'));
      for (const x of [-6, 0, 6]) sv(c, `M${x} -1 Q${x * 0.6} 2.6 0 4`, null, '#a8285a', 0.28); sv(c, 'M-9 0.8 Q-6 2.8 -2 3.2', null, 'rgba(255,255,255,.6)', 0.4);
      line(c, [0, 4, 0, 5], '#6a4324', 0.55);
    });
    speed(c, k, -5, 25);
  } },
  // Xe đạp giỏ sách
  ride9: { back(c, k) { for (const x of [-1.4, 17.4]) { ell(c, x, 26.4, 3.3, 3.3, null, '#2b2b3a', 0.75); ell(c, x, 26.4, 2.7, 2.7, null, '#dfe6ff', 0.2); for (let i = 0; i < 6; i++) { const a = k.t * 4 + i * TAU / 6; line(c, [x, 26.4, x + Math.cos(a) * 2.7, 26.4 + Math.sin(a) * 2.7], 'rgba(150,160,200,.8)', 0.14); } dot(c, x, 26.4, 0.45, '#8a96bb'); } },
    front(c, k) {
      shade(c, 12, 29.9);
      line(c, [-1.4, 26.4, 3, 23.6, 13, 23.6, 17.4, 26.4], '#2a9a8a', 0.65); line(c, [3, 23.6, 7.4, 26.8, 13, 23.6], '#2a9a8a', 0.65); line(c, [-1.4, 26.4, 7.4, 26.8], '#2a9a8a', 0.65);
      line(c, [13, 23.8, 14.8, 17.4, 16.6, 17.4], '#2b2b3a', 0.55);
      at(c, 7.4, 26.8, k.t * 4, () => { line(c, [-1.4, 0, 1.4, 0], '#2b2b3a', 0.35); for (const x of [-1.4, 1.4]) ell(c, x, 0, 0.5, 0.3, '#ffd84d', INK, 0.14); }); ell(c, 7.4, 26.8, 0.8, 0.8, '#ffd84d', INK, 0.2);
      at(c, 17.6, 21.2, 0.08, () => { for (const [x, h, col] of [[-1.4, 3.4, '#e8452c'], [-0.2, 4, '#4a7be0'], [1, 3, '#ffd84d']]) sv(c, `M${x} -0.4 L${x} ${-h} L${x + 1} ${-h} L${x + 1} -0.4 Z`, col, INK, 0.18); sv(c, 'M-2.2 -1 L2.8 -1 L2.2 1.8 L-1.6 1.8 Z', '#c98a4a', INK, 0.28); for (let i = 0; i < 4; i++) line(c, [-1.4 + i, -0.8, -1.1 + i, 1.6], 'rgba(100,60,20,.55)', 0.14); });
    } },
  // Thuyền giấy
  ride10: { bob: 0.5, back(c) { poly(c, [3, 25, 8, 15.6, 13, 25], '#e8eefc', INK, 0.3); }, front(c, k) {
    at(c, 8, 26, wave(k.t, 1.6) * 0.05, () => {
      poly(c, [-12, -2, 12, -2, 7, 3.4, -7, 3.4], '#ffffff', INK, 0.32); poly(c, [-12, -2, -2, -2, -7, 3.4], '#dfe8fb', INK, 0.22); poly(c, [-2, -2, 2, -2, 0, 3.4], '#c9d6f0', INK, 0.18);
      line(c, [-8.4, 1.6, 8.4, 1.6], '#5ab8ff', 0.3);
    });
    for (let j = 0; j < 2; j++) { let d = `M-6 ${29.2 + j * 1.1}`; for (let x = -6; x < 22; x += 3.5) d += ` q0.9 ${-1.1 - wave(k.t, 3, x + j) * 0.4} 1.75 0 q0.9 1 1.75 0`; dv(c, d, null, j ? 'rgba(90,184,255,.6)' : 'rgba(150,220,255,.95)', 0.4); }
  } },
  // Ván phản lực
  ride11: { bob: 0.7, back(c, k) { for (const x of [1.4, 14.6]) { glow(c, x, 28, 3.4, '#5ab8ff', 0.6); flame(c, x, 26, 5.4, 2.2, k.t + x, ['rgba(80,140,255,.85)', '#aee4ff', '#fff'], 1); } speed(c, k, -5, 25); },
    front(c, k) {
      sv(c, 'M-4 24 Q8 23 18.6 23.4 Q21 24.6 18.6 25.6 Q8 26.8 -3 25.8 Q-4.8 25 -4 24 Z', grad(c, 0, 23, 0, 26.6, '#eef4ff', '#8ab0e8', '#3a5aa8'));
      line(c, [-2, 24.9, 18, 24.5], '#ff5a6a', 0.55); for (const x of [1.4, 14.6]) sv(c, `M${x - 1.5} 25.8 L${x + 1.5} 25.8 L${x + 1.1} 26.8 L${x - 1.1} 26.8 Z`, '#4a5478', INK, 0.22); poly(c, [-2.4, 24.2, -4.8, 21.4, -0.4, 24], '#ff5a6a', INK, 0.22);
      dot(c, 16.8, 24.3, 0.5, Math.sin(k.t * 6) > 0 ? '#7aff9a' : '#2a6a4a');
    } },
  // Xe buýt sân bay
  ride12: { bob: 0.14, front(c, k) {
    shade(c, 14, 31.2); speed(c, k, -6, 27);
    sv(c, 'M-6 23.8 Q-6 23 -5 23 L19.4 23 Q22 23 22.6 26 L22.6 28.8 Q22.6 29.4 21.8 29.4 L-5.4 29.4 Q-6.2 29.4 -6 28.6 Z', grad(c, 0, 23, 0, 29.4, '#ffd84d', '#f0a81a'));
    for (let i = 0; i < 5; i++) { const x = -4.6 + i * 4.4; sv(c, `M${x} 24 L${x + 3.4} 24 L${x + 3.4} 26.4 L${x} 26.4 Z`, grad(c, x, 24, x + 3, 26.4, '#d8f2ff', '#5ab0e8'), INK, 0.22); line(c, [x + 0.5, 25.8, x + 1.8, 24.4], 'rgba(255,255,255,.8)', 0.22); }
    sv(c, 'M18 24 L20.6 24 Q21.8 24.6 22 26.4 L18 26.4 Z', '#8fd3ff', INK, 0.22); line(c, [-5.8, 27.4, 22.4, 27.4], '#e8452c', 0.6);
    glyph(c, '✈ AVION', 8, 28.4, 1.5, '#5a3a08'); dot(c, 22, 28.2, 0.55, '#fff6c0'); glow(c, 22.6, 28.2, 2, '#fff6a0', 0.6);
    for (const x of [-1.6, 17]) wheel(c, x, 29.6, 1.5, k.t * 7);
  } },
  // Hạc giấy
  ride13: { bob: 1, back(c, k) { const f = Math.sin(k.t * 2.6) * 0.22; at(c, 8, 25, 0, () => { at(c, 1, 0, -f, () => poly(c, [-2, 0, 7, -12, 5, 0.6], '#ffd0e2', INK, 0.28)); }); },
    front(c, k) {
      const f = Math.sin(k.t * 2.6) * 0.22; speed(c, k, -7, 26);
      at(c, 8, 25.4, 0, () => {
        poly(c, [-5, 0, -12.6, -7.4, -8.6, -5.2, -1.4, -0.4], '#ffffff', INK, 0.3); poly(c, [-12.6, -7.4, -14.6, -6, -11.6, -6], '#ff8fb8', INK, 0.22);
        poly(c, [5, 0, 15, -6, 8.4, 0.6], '#ffe6f0', INK, 0.3);
        poly(c, [-7, -0.4, 9, -0.4, 1, 4.6], '#ffffff', INK, 0.32); poly(c, [-7, -0.4, 1, 4.6, -1, -0.4], '#ffd0e2', INK, 0.2);
        at(c, -1, 0.4, f * 1.6, () => { poly(c, [-3, 0, -9.6, 6.4, 5, 0.4], '#ffe6f0', INK, 0.3); line(c, [-3, 0, -9.6, 6.4], '#ff8fb8', 0.25); });
      });
      if (k.fx) loop(k.t, 4, 2.4, (u, i, a) => spark(c, -4 - u * 6, 26 + a * 3, 0.5, '#ffd0e8', fade(u)));
    } },

  // HUYỀN THOẠI: Thảm bay — cát vàng cuộn
  ride14: { bob: 1.1, back(c, k) { if (k.fx) loop(k.t, 40, 2.4, (u, i, a, b) => { if (i % 2) sand(c, k, u, i, a, b); }); }, front(c, k) {
    glow(c, 8, 27, 14, '#ffc84a', 0.28);
    const y = x => 24.6 + Math.sin(x * 0.42 - k.t * 3.2) * 0.75 * (0.4 + Math.abs(x - 8) / 14);
    let top = `M-6.4 ${y(-6.4)}`, bot = ''; for (let x = -5; x <= 22.4; x += 1.4) top += ` L${x} ${y(x)}`; for (let x = 22.4; x >= -6.4; x -= 1.4) bot += ` L${x} ${y(x) + 3}`;
    const d = top + bot + ' Z'; dv(c, d, grad(c, -6, 24, 22, 28, '#8a1f5a', '#c4324a', '#8a1f5a'), INK, 0.32);
    const stripe = (dy, col, w) => { let s = `M-6.2 ${y(-6.2) + dy}`; for (let x = -5; x <= 22.2; x += 1.4) s += ` L${x} ${y(x) + dy}`; dv(c, s, null, col, w); };
    stripe(0.55, '#ffd84d', 0.42); stripe(2.45, '#ffd84d', 0.42); stripe(1.5, '#3ac8b8', 0.3);
    for (let x = -3.4; x < 20; x += 4.4) { const yy = y(x) + 1.5; poly(c, [x, yy - 0.9, x + 0.9, yy, x, yy + 0.9, x - 0.9, yy], '#ffe9a0', '#8a5a10', 0.14); }
    for (const [x, s] of [[-6.4, -1], [22.4, 1]]) for (let j = 0; j < 4; j++) { line(c, [x, y(x) + 0.3 + j * 0.8, x + s * 1.5, y(x) + 0.6 + j * 0.8 + wave(k.t, 5, j) * 0.3], '#ffd84d', 0.24); }
    if (k.fx) loop(k.t, 40, 2.4, (u, i, a, b) => { if (!(i % 2)) sand(c, k, u, i, a, b); });
  } },
  // HUYỀN THOẠI: Chổi phù thủy — vệt sao tím
  ride15: { bob: 1.1, back(c, k) {
    const p = u => [-4 - u * 17, 25.4 + Math.sin(u * 7 - k.t * 4) * u * 2.4];
    ribbon(c, p, u => 3.8 * (1 - u) + 0.2, grad(c, -4, 25, -21, 25, 'rgba(170,110,255,.8)', 'rgba(90,60,220,0)'), null, 0, 30);
    if (k.fx) loop(k.t, 14, 1.8, (u, i, a, b) => { const [x, y] = p(u); star5(c, x + (a - 0.5) * 2, y + (b - 0.5) * 4 * (0.3 + u), (0.3 + b * 0.6) * (1 - u * 0.5), rgba(i % 3 ? '#d8b8ff' : '#fff0a0', fade(u)), null, 0, k.t * 2 + i); });
    else for (let i = 0; i < 4; i++) star5(c, -7 - i * 3, 24 + (i % 2) * 2.6, 0.8 - i * 0.1, '#d8b8ff');
  }, front(c, k) {
    line(c, [-1, 25.2, 21, 23.6], INK, 1.25); line(c, [-1, 25.2, 21, 23.6], '#a8642a', 0.75); line(c, [1, 24.9, 19, 23.6], '#d99a5a', 0.2);
    sv(c, 'M0 24 Q-4 22 -8.4 23 Q-6.6 24.2 -9.6 25.4 Q-6.6 25.8 -8.8 28 Q-4 28.6 0 26.4 Z', grad(c, 0, 24, -9, 26, '#e8b83a', '#c9861a', '#8a5410'), INK, 0.3);
    for (let i = 0; i < 6; i++) line(c, [-0.4, 24.5 + i * 0.32, -7.6 - (i % 2), 23.2 + i * 0.95 + wave(k.t, 6, i) * 0.25], 'rgba(120,70,10,.55)', 0.16);
    line(c, [-0.3, 23.9, 0.3, 26.5], '#7a3fc0', 0.8); line(c, [0.9, 23.9, 1.5, 26.4], '#ffd84d', 0.35);
    glow(c, 21.2, 23.6, 3, '#c48aff', 0.8); star5(c, 21.2, 23.6, 1.15, '#f0e0ff', '#6a3ac0', 0.18, k.t * 2);
  } },
  // HUYỀN THOẠI: Khí cầu tí hon — đèn trời
  ride16: { bob: 0.9, back(c, k) {
    if (k.fx) loop(k.t, 7, 7, (u, i, a) => skyLantern(c, k, -10 + a * 38, 30 - u * 34, 0.7 + rnd(i + 9) * 0.6, fade(u)));
    else [[-7, 12], [22, 8], [20, 20]].forEach(([x, y]) => skyLantern(c, k, x, y, 1, 1));
    for (const [x, ph] of [[-6.4, 0], [22.4, 2]]) at(c, x, 18 + wave(k.t, 1.4, ph) * 0.5, wave(k.t, 1.1, ph) * 0.06, () => {
      sv(c, 'M0 -6.4 C3.6 -6.4 4.6 -3 3.4 -0.6 Q2.2 1.4 0.8 2.6 L-0.8 2.6 Q-2.2 1.4 -3.4 -0.6 C-4.6 -3 -3.6 -6.4 0 -6.4 Z', grad(c, -4, -6, 4, 2, '#ff9a5a', '#e8457a', '#7a3fc0'), INK, 0.3);
      sv(c, 'M0 -6.4 Q-2 -2 -0.6 2.6 M0 -6.4 Q2 -2 0.6 2.6', null, '#ffd84d', 0.35); line(c, [-0.8, 2.6, x < 8 ? 4.6 : -4.6, 7.4], '#6a4324', 0.2);
    });
  }, front(c, k) {
    sv(c, 'M-1.4 23.8 L17.4 23.8 L15.8 28.4 Q15.6 29 14.8 29 L1.2 29 Q0.4 29 0.2 28.4 Z', grad(c, 0, 23.8, 0, 29, '#d99a5a', '#8a5426'));
    for (let i = 0; i < 9; i++) line(c, [0.2 + i * 2, 24.6, 1 + i * 1.8, 28.4], 'rgba(90,50,10,.5)', 0.18); for (const y of [25.6, 27.2]) line(c, [-0.2, y, 16.4, y], 'rgba(90,50,10,.45)', 0.18);
    sv(c, 'M-1.8 23.2 L17.8 23.2 L17.6 24.4 L-1.6 24.4 Z', '#e8b878', INK, 0.28);
    for (const x of [1.6, 14.4]) { line(c, [x, 24.4, x, 25.2], INK, 0.16); glow(c, x, 26.2, 2.4, '#ffb43a', 0.6 + 0.2 * wave(k.t, 6, x)); ell(c, x, 26.2, 0.85, 1.05, rad(c, x, 26.2, 1.1, '#fff3b0', '#ff7a2a'), INK, 0.18); }
  } },
  // HUYỀN THOẠI: Phi cơ AVION — vệt mây, đèn tín hiệu
  ride17: { bob: 0.9, back(c, k) {
    if (k.fx) loop(k.t, 16, 2.2, (u, i) => { const x = -9 - u * 16, y = 26.4 + (i % 2) * 2 + Math.sin(u * 9 + i) * 0.4; alpha(c, fade(u) * 0.9, () => ell(c, x, y, 0.7 + u * 2, 0.6 + u * 1.4, '#f4f9ff', null)); });
    else for (let i = 0; i < 5; i++) ell(c, -10 - i * 2.8, 27, 1 + i * 0.4, 0.8 + i * 0.25, 'rgba(244,249,255,.7)', null);
    poly(c, [4, 25.6, 14, 25.2, 19, 21, 16.4, 20.8], '#c9d6f0', INK, 0.3);
  }, front(c, k) {
    sv(c, 'M-8 24.2 Q-2 23.4 12 23.6 Q21 23.8 23.4 26 Q21 28.4 12 28.6 Q-1 28.6 -8 26.6 Z', grad(c, 0, 23.4, 0, 28.6, '#ffffff', '#dfe8fb', '#8aa0d0'), INK, 0.32);
    sv(c, 'M-6 24.2 L-10 18.8 L-6.6 18.8 L-1.6 23.9 Z', grad(c, -10, 18, -2, 24, '#ff5a6a', '#c4243a'), INK, 0.3); star5(c, -6.6, 20.8, 0.9, '#ffd84d');
    poly(c, [-8, 25.8, -11.4, 27.4, -7.6, 26.8], '#8aa0d0', INK, 0.22);
    line(c, [-7.4, 26.9, 22, 26.6], '#2a6ad8', 0.55); line(c, [-7, 27.5, 20, 27.3], '#ffd84d', 0.28);
    for (let i = 0; i < 6; i++) ell(c, 0 + i * 2.6, 25.3, 0.75, 0.75, grad(c, i * 2.6, 24.6, 1 + i * 2.6, 26, '#e8f8ff', '#3a8ac8'), INK, 0.18);
    sv(c, 'M18 24.3 Q21 24.6 22.4 25.8 L18.4 25.8 Z', '#3a8ac8', INK, 0.2);
    poly(c, [3, 26.6, 12, 26.6, 4.6, 31.8, 1.4, 31.6], grad(c, 3, 26, 3, 32, '#eef4ff', '#a8bce4'), INK, 0.3);
    for (const x of [6.4]) { ell(c, x, 29.4, 2.2, 1.15, '#6a7aa8'); at(c, x + 2.1, 29.4, 0, () => { c.scale(0.3, 1); at(c, 0, 0, k.t * 18, () => { line(c, [-1.6, 0, 1.6, 0], '#2b2b3a', 0.5); line(c, [0, -1.6, 0, 1.6], '#2b2b3a', 0.5); }); }); }
    const on = Math.floor(k.t * 2.4) % 2;
    for (const [x, y, col, v] of [[1.6, 31.5, '#ff3a4a', on], [17.6, 21, '#4aff8a', 1 - on], [-10, 18.8, '#ffffff', Math.floor(k.t * 5) % 7 === 0]]) { if (v) glow(c, x, y, 2.6, col, 0.9); dot(c, x, y, 0.45, v ? col : '#6a7090'); }
    glyph(c, 'AVION', 14.6, 27.7, 1.2, '#2a4a9a');
  } },
  // HUYỀN THOẠI: Đĩa bay — chùm sáng hút chữ
  ride18: { bob: 1, back(c, k) {
    const g = grad(c, 0, 27.4, 0, 38, 'rgba(150,255,220,.75)', 'rgba(150,255,220,0)');
    poly(c, [3.4, 27.4, 12.6, 27.4, 18.6, 37.4, -2.6, 37.4], g, null);
    for (let i = 0; i < 3; i++) { const u = (k.t * 0.7 + i / 3) % 1; ell(c, 8, 37 - u * 9, 10 - u * 6, 1.3 - u * 0.7, null, rgba('#d8fff0', fade(u)), 0.25); }
    loop(k.t, 6, 2.6, (u, i, a) => glyph(c, ['字', '한', 'あ', '語', 'B', '书'][i], 8 + (a - 0.5) * 13 * (1 - u), 36.5 - u * 9, 2.4 * (1 - u * 0.6), rgba(i % 2 ? '#fff3a0' : '#ffffff', fade(u)), rgba('#1a5a4a', fade(u)), 0.35));
  }, front(c, k) {
    ell(c, 8, 26, 14, 2.9, grad(c, 0, 23, 0, 29, '#eef4ff', '#8a9ac8', '#3a4470'), INK, 0.32);
    ell(c, 8, 24.8, 8.2, 1.7, grad(c, 0, 23, 0, 26.5, '#c9a8ff', '#6a4ab8'), INK, 0.22);
    ell(c, 8, 27.6, 5, 1, '#5be0c0', INK, 0.2); glow(c, 8, 27.8, 5.4, '#8affd8', 0.6);
    for (let i = 0; i < 9; i++) { const x = -3.6 + i * 2.9, on = (Math.floor(k.t * 6) + i) % 3 === 0, col = ['#ffd84d', '#ff5ad0', '#5be0ff'][i % 3], y = 26.6 + Math.sin(i / 8 * Math.PI) * 1; if (on) glow(c, x, y, 1.6, col, 0.9); dot(c, x, y, 0.45, on ? col : '#4a5070'); }
  } },
  // HUYỀN THOẠI: Rồng nhỏ — lượn, phun tia sáng
  ride19: { bob: 1.2, back(c, k) {
    const p = u => [17 - u * 30, 27 + Math.sin(u * 7.4 - k.t * 3) * (0.5 + u * 2.6)];
    for (let i = 1; i < 10; i++) { const u = i / 10, [x, y] = p(u), w = 4.2 * (1 - u) + 0.7; poly(c, [x + 0.9, y - w * 0.4, x - 0.2, y - w * 0.5 - 1.7 * (1 - u * 0.6), x - 1, y - w * 0.4], '#ffd84d', INK, 0.2); }
    ribbon(c, p, u => 4.6 * (1 - u) + 0.5, grad(c, 17, 27, -13, 27, '#e8452c', '#ff9a2a', '#ffd84d'), INK, 0.35, 40);
    ribbon(c, u => { const [x, y] = p(u); return [x, y + (1 - u) * 1.1]; }, u => 1.7 * (1 - u) + 0.1, 'rgba(255,240,180,.85)', null, 0, 30);
    const [tx, ty] = p(1); sv(c, 'M0 0', null, null); at(c, tx, ty, Math.sin(k.t * 3) * 0.4, () => sv(c, 'M0 0 Q-2.6 -2.4 -4 -0.4 Q-2 -0.4 -3.6 1.8 Q-1.2 1.6 0 0 Z', '#ff7a2a', INK, 0.25));
    for (const u of [0.22, 0.55]) { const [x, y] = p(u); line(c, [x, y + 1.2, x + 0.8, y + 3, x + 1.8, y + 3.2], INK, 0.95); line(c, [x, y + 1.2, x + 0.8, y + 3, x + 1.8, y + 3.2], '#e8702a', 0.55); }
  }, front(c, k) {
    const hy = 26 + Math.sin(-k.t * 3) * 0.5;
    at(c, 19.4, hy, wave(k.t, 1.8) * 0.07, () => {
      sv(c, 'M-1.6 -2.2 Q-2.6 -5.4 -4.6 -5.6 M0.4 -2.6 Q0.4 -5.6 -1 -6.8 M-2.2 -4.4 L-3.6 -4', null, '#ffe27a', 0.6);
      sv(c, 'M-3 -1 Q-2.4 -3.2 0.8 -2.8 Q3 -2.4 3.4 -0.9 Q5.6 -1 5.8 0.6 Q5 2 2.8 1.7 Q1 3.2 -1.6 2.4 Q-3.6 1 -3 -1 Z', '#f0562c', INK, 0.32);
      sv(c, 'M0 2.4 Q2.6 2.8 5 1.4 Q4 3.4 1.6 3.4 Z', '#ffd86a', INK, 0.22);
      ell(c, 0.6, -1, 0.85, 0.85, '#fff', INK, 0.2); dot(c, 0.9, -0.95, 0.46, '#1b1030'); dot(c, 1.05, -1.15, 0.15, '#fff'); dot(c, 4.8, -0.2, 0.22, INK);
      sv(c, 'M3.8 1 q1.8 0.2 2.8 1.6 M4.2 0.4 q2 -0.4 3.4 0.4', null, '#ffe27a', 0.28);
    });
    // tia sáng phun từng đợt
    const u = (k.t % 2.8) / 2.8; if (u < 0.55) { const a = Math.sin(u / 0.55 * Math.PI), x = 25.6, y = hy + 0.7;
      alpha(c, a, () => { poly(c, [x, y - 0.3, x + 10, y - 2.6 * a, x + 10, y + 2.6 * a, x, y + 0.3], grad(c, x, 0, x + 10, 0, 'rgba(255,250,210,.95)', 'rgba(255,170,60,.5)', 'rgba(255,100,200,0)'), null); line(c, [x, y, x + 9 * a, y], '#ffffff', 0.55); glow(c, x, y, 2.6, '#fff0a0', 1); });
      loop(k.t, 8, 0.8, (v, i, r) => spark(c, x + v * 10, y + (r - 0.5) * 5 * v, 0.35 + r * 0.45, '#fff3b0', a * fade(v))); }
  } },
  // HUYỀN THOẠI: Sách phép — chữ đang học bay ra
  ride20: { bob: 1, back(c, k) {
    glow(c, 8, 23, 14, '#ffe27a', 0.3);
    const words = ['愛', '夢', '한', '글', 'あ', '友', '学', '空'];
    loop(k.t, 8, 4, (u, i, a) => { const s = i % 2 ? 1 : -1, x = 8 + s * (6 + u * 7 + Math.sin(u * 5 + i) * 1.6), y = 24 - u * 22; alpha(c, fade(u), () => { glow(c, x, y, 2.2, '#ffd86a', 0.55); at(c, x, y, Math.sin(u * 6 + i) * 0.3, () => glyph(c, words[i], 0, 0, 1.8 + a * 1.2, '#fff6c8', '#6a3a10', 0.35)); }); });
  }, front(c, k) {
    sv(c, 'M-8 24.4 Q0 22.8 8 25.2 Q16 22.8 24 24.4 L24 29.4 Q16 27.8 8 30.2 Q0 27.8 -8 29.4 Z', grad(c, -8, 24, 24, 30, '#8a2a9a', '#5a1a6a', '#8a2a9a'), INK, 0.32);
    for (const s of [-1, 1]) { at(c, 8, 0, 0, () => { c.scale(s, 1); sv(c, 'M0 24.6 Q7 22 15 23.6 L15 28 Q7 26.6 0 29 Z', grad(c, 0, 24, 15, 28, '#fff9e6', '#f4e2b4'), INK, 0.22); for (let i = 0; i < 4; i++) sv(c, `M2 ${25 + i * 0.95} Q7 ${23.4 + i * 0.95} 13 ${24.4 + i * 0.95}`, null, 'rgba(120,80,30,.45)', 0.16); }); }
    line(c, [8, 24.6, 8, 29], '#a8783a', 0.3);
    const f = (k.t % 1.8) / 1.8, x = 8 + Math.cos(f * Math.PI) * 14; dv(c, `M8 24.8 Q${(8 + x) / 2} ${22 - Math.sin(f * Math.PI) * 3} ${x} ${23.6 - Math.sin(f * Math.PI) * 2} L${x} ${27.4 - Math.sin(f * Math.PI) * 2} Q${(8 + x) / 2} ${26 - Math.sin(f * Math.PI) * 3} 8 28.8 Z`, 'rgba(255,250,232,.92)', INK, 0.18);
    for (const x of [-7.4, 23.4]) star5(c, x, 29, 0.8, '#ffd84d', INK, 0.14);
    dv(c, `M15 28.6 q0.6 2.4 ${-0.4 + wave(k.t, 2) * 0.5} 4.2`, null, '#e8452c', 0.6);
    if (k.fx) loop(k.t, 9, 2.6, (u, i, a, b) => spark(c, -5 + a * 26, 24 - u * 9, 0.3 + b * 0.5, '#fff3b0', fade(u)));
  } },
};
function sand(c, k, u, i, a, b) {
  const x = 22 - u * 34, y = 29 + Math.sin(u * 9 + i * 1.7) * (0.6 + u * 2) + (b - 0.5) * 2;
  dot(c, x, y, (0.16 + a * 0.3) * (1 - u * 0.5), rgba(i % 3 ? '#ffd86a' : '#fff0b0', fade(u)));
  if (!(i % 9)) sv(c, 'M0 0', null, null), dv(c, `M${x} ${y} q1.6 -1.8 2.6 -0.2 q0.4 1.2 -0.8 1`, null, rgba('#ffd86a', fade(u) * 0.8), 0.22);
}
function skyLantern(c, k, x, y, s, a) {
  alpha(c, a, () => { glow(c, x, y, 3 * s, '#ffb43a', 0.65); at(c, x, y, wave(k.t, 1.2, x) * 0.12, () => { sv(c, `M${-1 * s} ${-1.4 * s} Q0 ${-2 * s} ${1 * s} ${-1.4 * s} L${0.75 * s} ${1.1 * s} L${-0.75 * s} ${1.1 * s} Z`, rad(c, 0, 0.6 * s, 2 * s, '#fff3b0', '#ff9a3a', '#e8452c'), '#7a2a10', 0.16); dot(c, 0, 1.2 * s, 0.3 * s, '#fff6c0'); }); });
}
