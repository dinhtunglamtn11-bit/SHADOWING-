// Mũ: 6 Hiếm + 3 Huyền thoại (mỗi món Huyền thoại một hiệu ứng riêng). Đầu Lame: x 2…14, đỉnh y=4, lông mày ~y9.
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, flower, wave, star5, TAU, INK, rnd } from './kit.js';

export const HAT = {
  // Mũ rơm hoa cúc
  hat1: { front(c, k) {
    sv(c, 'M-0.6 7.6 Q8 4.9 16.6 7.6 Q17 8.9 14.6 8.8 Q8 7.3 1.4 8.8 Q-1 8.9 -0.6 7.6 Z', grad(c, 0, 5, 0, 9, '#ffe7a3', '#d9a84e'));
    sv(c, 'M3.2 7 C3 2.6 5.2 1.6 8 1.6 C10.8 1.6 13 2.6 12.8 7 Q8 5.9 3.2 7 Z', grad(c, 0, 1.6, 0, 7, '#fff0bb', '#e2b45c'));
    for (let i = 0; i < 5; i++) line(c, [4.2 + i * 1.9, 3.2 + Math.abs(i - 2) * 0.35, 3.8 + i * 2.1, 6], rgba('#a9762a', 0.45), 0.16);
    sv(c, 'M3.2 5.6 Q8 4.3 12.8 5.6 L12.8 6.9 Q8 5.7 3.2 6.9 Z', '#5fb878', INK, 0.25);
    for (const [x, y, r] of [[4.6, 5.9, 1.25], [6.5, 5.3, 0.85], [11.8, 6, 0.95]]) flower(c, x, y, r, '#ffffff', '#ffc933', 9, wave(k.t, 1.3, x) * 0.08, '#c9b98a');
    leaf(c, 12, 5.7, 2, -0.5 + wave(k.t, 1.6) * 0.07, '#7ccf6a');
  } },
  // Mũ len tai mèo
  hat2: { front(c, k) {
    const tw = Math.max(0, Math.sin(k.t * 1.7)) ** 24 * 0.22;
    for (const s of [-1, 1]) at(c, 8 + s * 4.3, 4.6, s * (0.12 + tw), () => {
      sv(c, 'M-2 1.4 Q-1.3 -2.4 0.3 -2.9 Q1.6 -1.4 2 1.4 Z', '#ff9ec4');
      sv(c, 'M-0.9 0.8 Q-0.5 -1.2 0.3 -1.7 Q0.9 -0.7 1 0.8 Z', '#ffd9e8', null);
    });
    sv(c, 'M1.5 8.2 C1.4 3.7 4.4 2.7 8 2.7 C11.6 2.7 14.6 3.7 14.5 8.2 Z', grad(c, 0, 2.7, 0, 8, '#ffb3d1', '#f57fb0'));
    sv(c, 'M1.2 7.2 Q8 6 14.8 7.2 Q15.3 8.9 14.6 9 Q8 7.9 1.4 9 Q0.7 8.9 1.2 7.2 Z', '#fbe9f2');
    for (let i = 0; i < 9; i++) line(c, [2.4 + i * 1.4, 7 - (i % 8 ? 0.2 : 0), 2.4 + i * 1.4, 8.4 - (i % 8 ? 0.2 : 0)], rgba('#c9789c', 0.6), 0.18);
    line(c, [6.6, 4.6, 7, 5.1], '#8a3a5a', 0.22); line(c, [9, 5.1, 9.4, 4.6], '#8a3a5a', 0.22); dot(c, 8, 5.5, 0.34, '#c4506a');
  } },
  // Nón lá sơn thủy
  hat3: { front(c, k) {
    const cone = 'M-1 8 Q2.5 5.2 8 0.6 Q13.5 5.2 17 8 Q8 10.2 -1 8 Z';
    sv(c, cone, grad(c, -1, 0, 17, 9, '#fff3cd', '#f1d28a', '#d8aa58'), INK, 0.35);
    c.save(); c.clip(new Path2D(cone));
    for (let i = 1; i < 6; i++) sv(c, `M-1 ${2 + i * 1.3} Q8 ${3.6 + i * 1.3} 17 ${2 + i * 1.3}`, null, rgba('#a97b30', 0.35), 0.13);
    sv(c, 'M-1 9 L2.6 6.2 L4.6 7.4 L7.4 4.6 L9.6 7 L11.4 6 L17 9.4 Z', rgba('#3f8f7a', 0.62), null);
    sv(c, 'M-1 9.4 Q3 7.4 6 8.3 T12 8.2 T17 8.6 L17 11 L-1 11 Z', rgba('#4a86c8', 0.6), null);
    dot(c, 11.2, 4.6, 0.8, rgba('#e8603a', 0.85));
    for (let i = 0; i < 2; i++) { const x = 3 + ((k.t * 0.5 + i * 4) % 9); sv(c, `M${x} ${6.4 - i * 0.7} q0.35 -0.35 0.6 0 q0.25 -0.35 0.6 0`, null, '#2f4a5a', 0.14); }
    c.restore(); sv(c, cone, null, INK, 0.35);
    line(c, [3, 8.8, 4.4, 12.6], '#d0607e', 0.28);
  } },
  // Mũ họa sĩ
  hat4: { front(c, k) {
    sv(c, 'M1.8 7.4 C0.4 4.4 4 2.2 8.6 2.6 C13.4 2.9 16.4 4.8 14.6 6.8 C12.8 8.4 4.6 8.8 1.8 7.4 Z', grad(c, 2, 2, 14, 8, '#8f5fd6', '#55348f'));
    sv(c, 'M2.4 7.2 Q8 5.9 13.6 6.8 L13.5 8 Q8 7.2 2.6 8.4 Z', '#3b2468', INK, 0.25);
    sv(c, 'M8.6 2.7 q0.2 -1.5 1.3 -1.6', null, INK, 0.45);
    sv(c, 'M4 4.6 Q6.5 3.4 9 3.6', null, rgba('#ffffff', 0.45), 0.35);
    [['#ff6b6b', 5, 5.6], ['#ffd84d', 7.2, 5], ['#5be0ff', 11.4, 5.4]].forEach(([col, x, y], i) => ell(c, x, y, 0.55 + wave(k.t, 2, i) * 0.04, 0.42, col, null, 0, i));
    at(c, 14.4, 6, -0.85, () => { sv(c, 'M0 0 L3.6 -0.18 L3.6 0.18 Z', '#c9a36a', INK, 0.18); sv(c, 'M3.4 -0.35 Q4.6 -0.5 5 0 Q4.6 0.5 3.4 0.35 Z', '#5be0ff', INK, 0.18); });
  } },
  // Vòng hoa đom đóm
  hat5: { back(c, k) { if (k.fx) loop(k.t, 4, 4, (u, i, a, b) => { if (b > 0.5) firefly(c, k, i, u, a, b); }); }, front(c, k) {
    sv(c, 'M1.6 7.6 Q8 4.4 14.4 7.6', null, '#3f7a3a', 0.6);
    for (let i = 0; i < 11; i++) { const u = i / 10, x = 1.6 + 12.8 * u, y = 7.6 - 6.4 * u * (1 - u); leaf(c, x, y, 1.7, (i % 2 ? -1 : 1) * 0.9 - 1.57 + (u - 0.5), i % 3 ? '#6fbf5a' : '#4f9a4a', INK, 0.14); }
    [[3, 6.5, 1, '#ffb7d0'], [5.6, 5.4, 1.15, '#fff0a0'], [8.2, 5.1, 1.3, '#ffffff'], [10.8, 5.5, 1.1, '#c9a8ff'], [13.1, 6.6, 0.95, '#ff9ecb']].forEach(([x, y, r, col], i) => flower(c, x, y + wave(k.t, 1.5, i) * 0.08, r, col, '#ff9f43', 5, i, rgba(INK, 0.6)));
    if (k.fx) loop(k.t, 4, 4, (u, i, a, b) => { if (b <= 0.5) firefly(c, k, i, u, a, b); }); else { glow(c, 2, 4, 1.4, '#eaff6a', 0.8); dot(c, 2, 4, 0.25, '#fbffd0'); }
  } },
  // Mũ phi hành
  hat6: { back(c) { ell(c, 8, 9, 8.6, 8.2, '#c9d3ea', INK, 0.4); ell(c, -0.3, 9.4, 1.1, 2.2, '#8a96bb'); ell(c, 16.3, 9.4, 1.1, 2.2, '#8a96bb'); },
    front(c, k) {
      ell(c, 8, 9.1, 7.2, 6.6, rad(c, 5.5, 6, 10, 'rgba(255,255,255,.04)', 'rgba(143,211,255,.1)', 'rgba(143,211,255,.34)'), '#f4f7ff', 0.75);
      ell(c, 8, 9.1, 7.6, 7, null, INK, 0.2);
      sv(c, 'M2.8 6.8 Q4 4 6.8 3.3', null, 'rgba(255,255,255,.85)', 0.55);
      dot(c, 3, 8.6, 0.3, '#fff');
      sv(c, 'M3.6 15 Q8 16.8 12.4 15 L12 16.6 Q8 18 4 16.6 Z', grad(c, 0, 15, 0, 17.5, '#eef2ff', '#98a3c6'));
      dot(c, 8, 16.5, 0.4, Math.sin(k.t * 3) > 0 ? '#5affa0' : '#2a7a55');
      line(c, [13.6, 3.4, 15.2, 1.2], '#8a96bb', 0.35); dot(c, 15.3, 1.1, 0.55, '#ff5a6a'); glow(c, 15.3, 1.1, 1.5, '#ff5a6a', 0.5 + 0.4 * wave(k.t, 4));
    } },

  // HUYỀN THOẠI: Vương miện tinh tú — chòm sao xoay quanh đầu
  hat7: { back(c, k) { glow(c, 8, 4.5, 7.5, '#ffe58a', 0.35); orbit(c, k, false); }, front(c, k) {
    sv(c, 'M3.4 6.6 L2.6 1.8 Q4.2 3.6 5.4 3.9 Q6 2 8 -0.4 Q10 2 10.6 3.9 Q11.8 3.6 13.4 1.8 L12.6 6.6 Q8 5.2 3.4 6.6 Z', grad(c, 2, 0, 13, 7, '#fff6c0', '#ffd23f', '#e59a1c', '#ffe27a'));
    sv(c, 'M3.4 6.6 Q8 5.2 12.6 6.6 L12.4 7.7 Q8 6.5 3.6 7.7 Z', '#b9721a', INK, 0.25);
    for (const [x, y, r, col] of [[8, 4, 1, '#7ad8ff'], [5, 5.3, 0.6, '#ff7ab8'], [11, 5.3, 0.6, '#ff7ab8']]) { ell(c, x, y, r * 0.8, r, grad(c, x - r, y - r, x + r, y + r, '#ffffff', col, '#3a3aa0'), '#8a5a10', 0.18); }
    for (const [x, y] of [[2.6, 1.6], [8, -0.6], [13.4, 1.6]]) { glow(c, x, y, 1.3, '#fff3a0', 0.7); star5(c, x, y, 0.75, '#fffbe0', '#c98a10', 0.14, k.t * 0.8); }
    if (k.fx) spark(c, 6, 2.6, 1.1 * Math.max(0, wave(k.t, 2.6)), '#fff');
    orbit(c, k, true);
  } },
  // HUYỀN THOẠI: Sừng rồng ngọc — khói ngọc bay lên
  hat8: { back(c, k) { if (k.fx) loop(k.t, 9, 3.2, (u, i, a) => smoke(c, i % 2 ? 1 : -1, u, a)); }, front(c, k) {
    for (const s of [-1, 1]) at(c, 8 + s * 4, 6, 0, () => {
      c.scale(s, 1);
      sv(c, 'M-1 0.8 C-0.2 -2.4 1.6 -2.6 3 -5.6 C3.6 -4.2 3.4 -3 2.8 -2.2 C3.8 -2.4 4.6 -3 5.2 -3.8 C5.2 -1.6 3.8 -0.6 2.4 -0.4 C2 0.4 1.6 0.8 1.4 1.3 Z', grad(c, -1, 1, 4, -5, '#1f8f6a', '#4fe0a8', '#e8fff2'));
      sv(c, 'M0 0.2 C0.8 -1.6 2 -2.4 2.8 -4.2', null, rgba('#ffffff', 0.7), 0.25);
      line(c, [-0.3, -0.6, 0.9, -0.1], rgba('#0f5a44', 0.8), 0.2); line(c, [0.3, -1.6, 1.5, -1.1], rgba('#0f5a44', 0.8), 0.2);
      glow(c, 3, -5.4, 1.5, '#7affc8', 0.45 + 0.35 * wave(k.t, 2.4));
    });
    ell(c, 8, 6.2, 0.75, 1, grad(c, 7, 5, 9, 7, '#eafff4', '#35d095', '#127a55'), INK, 0.22); glow(c, 8, 6.2, 2, '#7affc8', 0.35 + 0.25 * wave(k.t, 2.4));
  } },
  // HUYỀN THOẠI: Hào quang mặt trời — tia nắng tỏa
  hat9: { back(c, k) {
    const cx = 8, cy = 6.5, r = k.t * 0.22;
    glow(c, cx, cy, 13, '#ffb42e', 0.45 + 0.1 * wave(k.t, 1.8));
    for (let i = 0; i < 16; i++) {
      const a = r + i * TAU / 16, len = (i % 2 ? 9.2 : 11.6) + wave(k.t, 2.6, i * 1.9) * 0.9, w = i % 2 ? 0.07 : 0.11;
      c.beginPath(); c.moveTo(cx + Math.cos(a - w) * 6.6, cy + Math.sin(a - w) * 6.6);
      c.quadraticCurveTo(cx + Math.cos(a) * len * 0.9, cy + Math.sin(a) * len * 0.9, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      c.quadraticCurveTo(cx + Math.cos(a) * len * 0.9, cy + Math.sin(a) * len * 0.9, cx + Math.cos(a + w) * 6.6, cy + Math.sin(a + w) * 6.6);
      c.fillStyle = rgba(i % 2 ? '#ffd45a' : '#fff0ae', 0.88); c.fill();
    }
    ell(c, cx, cy, 6.8, 6.8, null, '#ffe27a', 0.55); ell(c, cx, cy, 7.5, 7.5, null, rgba('#ffb42e', 0.6), 0.2);
    if (k.fx) loop(k.t, 8, 2.8, (u, i, a, b) => spark(c, cx + Math.cos(a * TAU) * (7 + u * 5), cy + Math.sin(a * TAU) * (7 + u * 5) - u * 2, 0.5 + b * 0.5, '#fff6c8', fade(u)));
  }, front(c, k) {
    sv(c, 'M4 6.6 Q8 4.6 12 6.6', null, '#ffd23f', 0.55); star5(c, 8, 5.4, 1.1, '#fff2a8', '#b9721a', 0.2, 0);
    if (k.fx) spark(c, 8, 5.4, 2.2 * Math.max(0, wave(k.t, 1.8)), '#fff');
  } },
};

function firefly(c, k, i, u, a, b) {
  const an = u * TAU + i, x = 8 + Math.cos(an) * (7.5 + a * 2), y = 6 + Math.sin(an * 2 + b * 6) * 2.6, on = 0.45 + 0.55 * Math.max(0, Math.sin(k.t * 3 + i * 2));
  glow(c, x, y, 1.5, '#eaff6a', on * 0.85); dot(c, x, y, 0.24, rgba('#fbffd0', on));
}
function orbit(c, k, front) {
  for (let i = 0; i < 7; i++) {
    const a = k.t * 1.1 + i * TAU / 7, z = Math.sin(a); if ((z > 0) !== front) continue;
    const x = 8 + Math.cos(a) * 9.4, y = 5.4 + z * 2.5, s = 0.72 + z * 0.26;
    if (k.fx) for (let j = 1; j < 6; j++) { const b = a - j * 0.09; dot(c, 8 + Math.cos(b) * 9.4, 5.4 + Math.sin(b) * 2.5, s * 0.28 * (1 - j / 6), rgba('#fff3b0', 0.7 - j * 0.11)); }
    glow(c, x, y, s * 1.7, i % 2 ? '#8fd3ff' : '#ffe066', 0.55); star5(c, x, y, s, i % 2 ? '#e6f6ff' : '#fff6b8', null, 0, a * 2);
  }
}
function smoke(c, s, u, a) {
  const x = 8 + s * (7 + Math.sin(u * 5 + a * 6) * 1.4 + u * 1.2), y = 1.5 - u * 8;
  glow(c, x, y, 0.9 + u * 2.2, '#6affc0', fade(u) * 0.5);
  dv(c, `M${x} ${y + 1.2} q${s * 1.2} -0.8 0 -1.6 q${-s * 0.8} -0.5 ${-s * 0.2} -1`, null, rgba('#d8fff0', fade(u) * 0.7), 0.22);
}
