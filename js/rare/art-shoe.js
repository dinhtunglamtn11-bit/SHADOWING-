// Giày: 6 Hiếm + 3 Huyền thoại. Bàn chân Lame: y 23…24, chân trái x 3…7, chân phải x 9…13 (mũi hướng ra ngoài).
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, flower, wave, flame, star5, TAU, INK, rnd } from './kit.js';

// vẽ một đôi: f(c) vẽ chiếc bên trái quanh tâm (0,0) = giữa bàn chân, mũi giày hướng sang trái; chiếc phải lật lại
function pair(c, f) { for (const s of [1, -1]) at(c, s > 0 ? 5 : 11, 23.2, 0, () => { c.scale(s, 1); f(c, s); }); }
const SHOE_D = 'M-2.7 0.7 Q-3 -0.6 -1.6 -0.9 L-0.4 -1.3 Q0.6 -1.9 1.6 -1.3 L1.9 0.5 Q1.9 1.2 1.2 1.2 L-2 1.2 Q-2.7 1.2 -2.7 0.7 Z';

export const SHOE = {
  // Giày lá
  shoe1: { front(c, k) {
    pair(c, () => { sv(c, SHOE_D, grad(c, -2, -1, 2, 1.2, '#a8e070', '#4f9a3a')); sv(c, 'M-2.4 0.3 Q-0.6 -0.4 1.6 -0.2', null, '#2f6a2a', 0.18); for (const x of [-1.5, -0.6, 0.3]) line(c, [x, -0.05, x + 0.5, -0.6], '#2f6a2a', 0.13);
      leaf(c, 0.8, -1.3, 2, -1.1 + wave(k.t, 2) * 0.12, '#8ad65a'); leaf(c, 0.4, -1.3, 1.5, -2.2 + wave(k.t, 2, 1) * 0.12, '#6fbf4a'); dot(c, 0.6, -1.3, 0.35, '#ffd84d'); });
  } },
  // Ủng tuyết
  shoe2: { front(c, k) {
    pair(c, () => { sv(c, 'M-2.9 0.6 Q-3.1 -0.9 -1.5 -1.2 L-1.3 -3 L1.8 -3 L2.1 0.6 Q2.1 1.3 1.3 1.3 L-2.1 1.3 Q-2.9 1.3 -2.9 0.6 Z', grad(c, -3, -3, 2, 1.3, '#9ad4ff', '#4a86d8'));
      sv(c, 'M-2.9 0.7 L2.1 0.7 L2 1.3 L-2.4 1.4 Z', '#2b4a7a', null); line(c, [-0.8, -1.9, 0.6, -0.9], '#e8f6ff', 0.2); line(c, [0.6, -1.9, -0.8, -0.9], '#e8f6ff', 0.2);
      for (const [x, y, r] of [[-1.3, -3.1, 0.75], [-0.2, -3.3, 0.85], [0.9, -3.2, 0.8], [1.8, -3, 0.65]]) dot(c, x, y, r, '#fbfdff'); sv(c, 'M-2 -2.7 Q0.2 -2.2 2.2 -2.6', null, rgba('#9ab4d8', 0.7), 0.2); });
    if (k.fx) loop(k.t, 7, 3, (u, i, a, b) => { const x = 1 + a * 14 + Math.sin(u * 6 + i) * 0.7, y = 17 + u * 7; spark(c, x, y, 0.3 + b * 0.35, '#eaf6ff', fade(u)); });
  } },
  // Guốc anh đào
  shoe3: { front(c, k) {
    pair(c, () => { sv(c, 'M-2.8 0.3 Q-0.4 -0.3 2 0.3 L1.9 1.1 Q-0.4 0.7 -2.7 1.1 Z', grad(c, 0, 0, 0, 1.2, '#e8b878', '#a86a34')); for (const x of [-1.9, 0.6]) sv(c, `M${x} 0.9 L${x + 0.9} 0.9 L${x + 0.8} 2 L${x + 0.1} 2 Z`, '#8a5228', INK, 0.2);
      sv(c, 'M-1.8 0.2 Q-0.9 -1.4 0.1 -0.2 Q0.8 -1.3 1.5 0.2', null, '#e0245a', 0.4); flower(c, -0.6, -0.9, 1.05, '#ffb7d0', '#ffe27a', 5, wave(k.t, 1.4) * 0.3, rgba('#a8305a', 0.7)); });
    if (k.fx) loop(k.t, 4, 3.4, (u, i, a, b) => at(c, 2 + a * 12 + Math.sin(u * 5 + i) * 1.4, 18 + u * 7, u * 6 + i, () => ell(c, 0, 0, 0.5, 0.3, rgba('#ffc4da', fade(u)), null)));
  } },
  // Giày LED
  shoe4: { front(c, k) {
    const hue = (k.t * 90) % 360;
    pair(c, (cx, s) => { const col = `hsl(${(hue + (s > 0 ? 0 : 140)) % 360} 100% 62%)`;
      c.shadowColor = col; c.shadowBlur = 14; line(c, [-2.5, 1.25, 1.7, 1.25], col, 0.75); c.shadowBlur = 0;
      sv(c, SHOE_D, grad(c, -2, -1, 2, 1, '#ffffff', '#c9d3ea')); sv(c, 'M-2.4 0.2 Q-0.4 -0.8 1.8 0', null, col, 0.35); line(c, [-2.6, 0.95, 1.8, 0.95], col, 0.32);
      for (const x of [-1, -0.2, 0.6]) dot(c, x, -0.85, 0.2, '#2b2b4a'); dot(c, 1.2, -0.1, 0.3, col); });
  } },
  // Giày cánh
  shoe5: { front(c, k) {
    const f = Math.sin(k.t * 6) * 0.25;
    pair(c, () => { sv(c, SHOE_D, grad(c, -2, -1.4, 2, 1.2, '#ffe68a', '#e0a020')); sv(c, 'M-2.5 0.5 Q0 0 1.9 0.4', null, '#fff6cf', 0.28);
      at(c, 1.1, -0.6, -0.35 + f, () => { for (let j = 0; j < 3; j++) sv(c, `M0 ${j * 0.45} Q${1.6 - j * 0.2} ${-2 + j * 0.8} ${3.6 - j * 0.7} ${-1.5 + j * 0.8} Q${2.2 - j * 0.3} ${-0.3 + j * 0.6} 0 ${0.5 + j * 0.45} Z`, j ? '#e8f4ff' : '#ffffff', INK, 0.2); }); });
  } },
  // Giày lửa xanh
  shoe6: { back(c, k) { for (const x of [6.6, 9.4]) { glow(c, x, 22.6, 2.8, '#3aa8ff', 0.55); flame(c, x, 24, 4.4, 2.2, k.t + x, ['rgba(40,110,255,.8)', '#5ad8ff', '#eafdff']); } },
    front(c, k) {
      pair(c, () => { sv(c, SHOE_D, grad(c, -2, -1.4, 2, 1.2, '#3a4a9a', '#171c48')); sv(c, 'M-2.4 0.7 Q-1.6 -0.6 -0.8 0.4 Q0 -1.2 0.9 0.2 Q1.3 -0.6 1.8 0.5', null, '#5ad8ff', 0.3); line(c, [-2.6, 1.1, 1.8, 1.1], '#aef0ff', 0.25); });
      for (const x of [3, 13]) flame(c, x, 24.4, 2, 1.1, k.t * 1.3 + x, ['rgba(40,110,255,.75)', '#6ae0ff', '#fff']);
    } },

  // HUYỀN THOẠI: Hài mây — mây nở dưới chân
  shoe7: { back(c, k) { if (k.fx) loop(k.t, 4, 2.8, (u, i) => { const s = i % 2 ? 1 : -1; alpha(c, fade(u), () => puff(c, 8 + s * (3 + u * 9), 24.6 - Math.sin(u * 3) * 1.2, 0.7 + u * 1.5)); }); },
    front(c, k) {
      for (const [x, s] of [[4.8, 0], [11.2, 2]]) puff(c, x, 24.6 + wave(k.t, 2.2, s) * 0.2, 1.45);
      pair(c, () => { sv(c, 'M-3 -0.4 Q-3.6 -1.8 -2.4 -1.6 Q-2.2 -0.8 -1.4 -0.8 Q0.4 -1.8 1.6 -1.2 L1.9 0.6 Q0 1.5 -2 0.9 Q-2.8 0.6 -3 -0.4 Z', grad(c, -3, -1.6, 2, 1.2, '#ffffff', '#d6ecff', '#a9c8f4'), '#5a78b0', 0.3);
        sv(c, 'M-1.8 0 q0.7 -0.9 1.3 0 q0.6 -0.7 1.2 0.1 q0.5 -0.4 0.9 0', null, '#6a9ae0', 0.25); sv(c, 'M-2.4 0.8 Q0 1.3 1.7 0.7', null, '#ffd23f', 0.3); dot(c, -2.7, -1.5, 0.4, '#ffd23f'); });
    } },
  // HUYỀN THOẠI: Ủng ngân hà — dấu chân sao
  shoe8: { back(c, k) {
    if (k.fx) loop(k.t, 5, 3.5, (u, i) => { const x = 8 + (i % 2 ? 1 : -1) * 1.5 + u * 15, y = 24.6 + (i % 2) * 0.9; alpha(c, fade(u), () => { glow(c, x, y, 1.7 - u, '#a678ff', 0.7); star5(c, x, y, 0.95 * (1 - u * 0.4), i % 2 ? '#fff0a0' : '#bff0ff', null, 0, u * 3); }); });
    glow(c, 8, 23.5, 7, '#7a4ad8', 0.45);
  }, front(c, k) {
    pair(c, (cx, s) => { const d = 'M-2.9 0.5 Q-3 -0.9 -1.5 -1.1 L-1.5 -3.8 Q0.2 -4.4 1.8 -3.8 L2.1 0.6 Q2.1 1.3 1.3 1.3 L-2.1 1.3 Q-2.9 1.3 -2.9 0.5 Z';
      sv(c, d, grad(c, -2, -4, 2, 1.3, '#4a2a9a', '#20104e', '#0c0828'), INK, 0.32); c.save(); c.clip(new Path2D(d));
      glow(c, 0.6, -2, 2.2, '#ff6ad8', 0.55); glow(c, -1.6, 0.4, 2, '#4ad8ff', 0.55);
      for (let i = 0; i < 9; i++) spark(c, -2.6 + rnd(i + s) * 4.6, -3.8 + rnd(i + 7) * 4.8, 0.18 + rnd(i + 3) * 0.3, '#fff', 0.35 + 0.65 * Math.abs(wave(k.t, 2.4, i)));
      c.restore(); sv(c, 'M-1.5 -3.8 Q0.2 -3.2 1.8 -3.8', null, '#c9a8ff', 0.35); line(c, [-2.7, 1.2, 1.8, 1.2], '#c9a8ff', 0.28); });
  } },
  // HUYỀN THOẠI: Giày thời gian — vòng đồng hồ quay dưới chân
  shoe9: { back(c, k) {
    glow(c, 8, 24.3, 11, '#ffd45a', 0.3);
    at(c, 8, 24.4, 0, () => {
      c.scale(1, 0.3);
      ell(c, 0, 0, 10.5, 10.5, 'rgba(255,224,130,.16)', '#e8b23a', 0.75); ell(c, 0, 0, 8.6, 8.6, null, '#fff0b8', 0.35);
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, [Math.cos(a) * 8.6, Math.sin(a) * 8.6, Math.cos(a) * (i % 3 ? 9.8 : 10.4), Math.sin(a) * (i % 3 ? 9.8 : 10.4)], '#fff6d0', i % 3 ? 0.35 : 0.7); }
      at(c, 0, 0, k.t * 1.7, () => line(c, [0, 0, 8, 0], '#fff', 0.6)); at(c, 0, 0, k.t * 0.3 - 1.2, () => line(c, [0, 0, 5.4, 0], '#ffd23f', 0.85)); dot(c, 0, 0, 0.9, '#fff');
    });
    if (k.fx) loop(k.t, 6, 3, (u, i, a, b) => { const an = i * TAU / 6 + k.t * 0.5; alpha(c, fade(u), () => spark(c, 8 + Math.cos(an) * 10, 24.4 + Math.sin(an) * 3 - u * 5, 0.4 + b * 0.5, '#ffedb0')); });
  }, front(c, k) {
    pair(c, () => { sv(c, SHOE_D, grad(c, -2, -1.4, 2, 1.2, '#f8e0a0', '#c08a2a', '#7a5014')); sv(c, 'M-2.5 0.4 Q-0.5 -0.1 1.8 0.3', null, '#fff3c8', 0.22);
      at(c, 0.7, -0.7, k.t * 2.6, () => { for (let i = 0; i < 8; i++) at(c, 0, 0, i * TAU / 8, () => poly(c, [0.9, -0.22, 1.4, -0.16, 1.4, 0.16, 0.9, 0.22], '#ffd23f', INK, 0.12)); ell(c, 0, 0, 1, 1, '#ffd23f', INK, 0.18); ell(c, 0, 0, 0.45, 0.45, '#5a3a14', null); }); });
  } },
};
function puff(c, x, y, r) {
  for (const [dx, dy, rr] of [[-1.1, 0.15, 0.75], [0, -0.3, 1], [1.15, 0.1, 0.8], [0.3, 0.35, 0.8], [-0.4, 0.3, 0.75]]) dot(c, x + dx * r, y + dy * r, rr * r, '#f4f9ff');
  dot(c, x - 0.3 * r, y - 0.55 * r, 0.45 * r, '#ffffff');
}
