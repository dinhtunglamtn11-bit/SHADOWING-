// Thú cưng: 6 Hiếm + 3 Huyền thoại, đứng / bay bên trái Lame (lưới đã chừa 10 ô: x -10…0), mặt đất y=24.
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, flower, wave, flame, star5, ribbon, bez, glyph, TAU, INK, rnd } from './kit.js';

const blinkY = (k, ph = 0) => ((k.t + ph) % 3.7 < 0.14 ? 0.15 : 1); // chớp mắt
function eyes(c, k, x1, x2, y, r = 0.55, ph = 0) {
  const s = blinkY(k, ph);
  for (const x of [x1, x2]) { ell(c, x, y, r, r * s, '#1b1030', null); if (s === 1) dot(c, x + r * 0.3, y - r * 0.35, r * 0.34, '#fff'); }
}
const blush = (c, x1, x2, y) => { for (const x of [x1, x2]) ell(c, x, y, 0.6, 0.35, 'rgba(255,120,150,.55)', null); };
const shadow = (c, x, w = 3.4) => ell(c, x, 24.2, w, 0.55, 'rgba(0,0,0,.22)', null);

export const PET = {
  // Mèo thư viện
  pet1: { front(c, k) {
    shadow(c, -5, 4.2);
    sv(c, 'M-9 21.6 L-1 21.6 L-1 23.9 L-9 23.9 Z', '#c4455f'); sv(c, 'M-9 22.2 L-1.4 22.2 L-1.4 23.3 L-9 23.3 Z', '#fff6dc', INK, 0.18);
    const tw = wave(k.t, 2.2) * 0.9; sv(c, 'M0 0', null, null);
    dv(c, `M-2.6 20.6 q3 -0.2 2.4 ${-2.6 + tw * 0.5} q-0.3 -1 ${0.6 + tw * 0.4} -1.4`, null, INK, 1.7); dv(c, `M-2.6 20.6 q3 -0.2 2.4 ${-2.6 + tw * 0.5} q-0.3 -1 ${0.6 + tw * 0.4} -1.4`, null, '#f2a65a', 1.1);
    sv(c, 'M-7.6 21.6 Q-8.4 17.6 -5.4 17.2 Q-2 17.2 -2.2 21.6 Z', '#f2a65a'); ell(c, -5.2, 20.4, 1.4, 1.5, '#fff0dc', null);
    sv(c, 'M-8.6 14.4 L-8.8 11.4 L-6.6 13 Q-5.4 12.6 -4.2 13 L-2 11.4 L-2.2 14.4 Q-1.4 17.8 -5.4 18 Q-9.4 17.8 -8.6 14.4 Z', '#f2a65a');
    sv(c, 'M-6.2 12.9 L-5.9 14 M-5.4 12.8 L-5.4 14.1 M-4.6 12.9 L-4.9 14', null, '#c46a2a', 0.3);
    eyes(c, k, -7, -3.8, 15.2); blush(c, -7.8, -3, 16.4); sv(c, 'M-5.8 16.3 q0.4 0.5 0.4 0 q0 0.5 0.4 0', null, INK, 0.18);
    for (const x of [-7, -3.8]) { ell(c, x, 15.2, 1.1, 1.05, null, '#3a5a9a', 0.24); } line(c, [-5.9, 15.1, -4.9, 15.1], '#3a5a9a', 0.24);
    for (const x of [-6.4, -4.4]) ell(c, x, 21.5, 0.75, 0.5, '#fff0dc', INK, 0.22);
  } },
  // Cáo tuyết
  pet2: { front(c, k) {
    shadow(c, -5);
    const s = wave(k.t, 2) * 0.8, p = bez(-4, 22, 1, 24, 2.4 + s, 19.5, 0 + s, 16.6);
    ribbon(c, p, u => 1.2 + Math.sin(u * Math.PI * 0.92) * 3.2, grad(c, -4, 22, 1, 16, '#dfeaff', '#ffffff'), INK, 0.3);
    sv(c, 'M-7.4 24 Q-8.4 19.4 -5.2 18.8 Q-2 19 -2.6 24 Z', '#f6faff'); sv(c, 'M-6.4 24 L-6.2 21.6 M-4 24 L-4.2 21.6', null, '#b8c8e8', 0.25);
    sv(c, 'M-9 15.4 L-9 11.6 L-6.6 13.8 L-4 13.8 L-1.6 11.6 L-1.6 15.4 Q-2.4 18.6 -5.3 19.4 Q-8.2 18.6 -9 15.4 Z', '#ffffff');
    sv(c, 'M-8.5 12.8 L-7.4 13.9 L-8.5 14.4 Z M-2.1 12.8 L-3.2 13.9 L-2.1 14.4 Z', '#a8c8ff', null);
    eyes(c, k, -7, -3.6, 16, 0.5, 1); blush(c, -7.9, -2.7, 17); dot(c, -5.3, 17.6, 0.42, '#2b1d3a');
    if (k.fx) loop(k.t, 4, 3.4, (u, i, a) => spark(c, -10 + a * 12, 10 + u * 13, 0.45, '#dff4ff', fade(u)));
  } },
  // Gấu trúc nhỏ
  pet3: { front(c, k) {
    shadow(c, -5, 3.8); const sway = wave(k.t, 2.4) * 0.07;
    at(c, -5, 24, sway, () => {
      ell(c, 0, -3, 2.9, 3, '#ffffff'); ell(c, -2.4, -2.6, 0.95, 1.7, '#2b2b3a', INK, 0.2, 0.3); ell(c, 2.4, -2.6, 0.95, 1.7, '#2b2b3a', INK, 0.2, -0.3);
      for (const x of [-1.6, 1.6]) ell(c, x, -0.6, 1.2, 0.85, '#2b2b3a');
      for (const x of [-3, 3]) ell(c, x, -10.4, 1.35, 1.35, '#2b2b3a');
      ell(c, 0, -7.8, 3.8, 3.3, '#ffffff');
      ell(c, -1.6, -7.8, 1.15, 1.4, '#2b2b3a', null, 0, 0.45); ell(c, 1.6, -7.8, 1.15, 1.4, '#2b2b3a', null, 0, -0.45);
      const s = blinkY(k, 2); for (const x of [-1.5, 1.5]) { ell(c, x, -7.9, 0.48, 0.48 * s, '#fff', null); if (s === 1) dot(c, x + 0.08, -7.85, 0.28, '#000'); }
      ell(c, 0, -6.4, 0.5, 0.34, '#2b2b3a', null); blush(c, -2.5, 2.5, -6.2);
      const n = wave(k.t, 5) * 0.12; at(c, 1.6, -3.4, -0.5 + n, () => { line(c, [0, 1.6, 0, -3.4], '#3a7a2a', 0.8); line(c, [0, 1.6, 0, -3.4], '#7ac85a', 0.45); line(c, [-0.4, -1, 0.4, -1], '#3a7a2a', 0.22); leaf(c, 0, -3.2, 2, -0.6, '#8ad65a'); leaf(c, 0, -2.4, 1.6, -2.6, '#6fbf4a'); });
    });
  } },
  // Cú đeo kính
  pet4: { front(c, k) {
    const y = wave(k.t, 2.1) * 0.6, flap = Math.sin(k.t * 7) * 0.32; shadow(c, -5, 2.6);
    at(c, -5, 16 + y, 0, () => {
      for (const s of [-1, 1]) at(c, s * 2.8, -0.4, s * (0.35 + flap), () => sv(c, s < 0 ? 'M0 -1 Q-3.4 -1.4 -4 1.4 Q-2.8 0.8 -2.4 2 Q-1.4 1 -1 2.2 Q0 1.6 0.4 0.6 Z' : 'M0 -1 Q3.4 -1.4 4 1.4 Q2.8 0.8 2.4 2 Q1.4 1 1 2.2 Q0 1.6 -0.4 0.6 Z', '#8a5a2a'));
      sv(c, 'M-3 -2 L-3.4 -5 L-1.6 -3.6 Q0 -4.2 1.6 -3.6 L3.4 -5 L3 -2 Q4 3.6 0 4 Q-4 3.6 -3 -2 Z', grad(c, 0, -4, 0, 4, '#b8803e', '#8a5a2a'));
      ell(c, 0, 1.6, 2, 2, '#f7e2b0', null); for (let i = 0; i < 5; i++) sv(c, `M${-1.4 + (i % 3) * 1.1} ${0.8 + Math.floor(i / 3) * 1.1} q0.4 0.5 0.8 0`, null, '#c99a58', 0.2);
      for (const x of [-1.45, 1.45]) { ell(c, x, -1.4, 1.45, 1.45, '#fff6dc', '#c9a227', 0.35); const s = blinkY(k, 0.7); ell(c, x, -1.4, 0.65, 0.65 * s, '#1b1030', null); if (s === 1) dot(c, x + 0.22, -1.65, 0.22, '#fff'); }
      line(c, [-0.1, -1.5, 0.1, -1.5], '#c9a227', 0.35); poly(c, [-0.45, -0.3, 0.45, -0.3, 0, 0.7], '#ffb43a', INK, 0.18);
      for (const x of [-1, 1]) sv(c, `M${x - 0.6} 3.9 l0.2 0.9 M${x} 4 l0 1 M${x + 0.6} 3.9 l-0.2 0.9`, null, '#ffb43a', 0.3);
    });
  } },
  // Rái cá bơi không
  pet5: { front(c, k) {
    const y = wave(k.t, 1.7) * 0.8, r = wave(k.t, 1.1) * 0.12; shadow(c, -5, 3);
    if (k.fx) loop(k.t, 6, 3, (u, i, a, b) => ell(c, -10 + a * 10, 22 - u * 12, 0.3 + b * 0.55, 0.3 + b * 0.55, 'rgba(150,225,255,.25)', rgba('#dff6ff', fade(u)), 0.16));
    at(c, -5, 16.5 + y, r, () => {
      sv(c, 'M2.6 0.6 Q5.4 1 6 -1.6 Q4.6 -0.4 3 -1 Z', '#7a4a22');
      sv(c, 'M-3 -1.4 Q1 -2.6 3.6 -0.4 Q4 1.8 1.4 2.4 Q-2 2.8 -3.4 1.2 Z', '#8a5a30'); ell(c, 0.4, 0.3, 2.3, 1.35, '#e8c69a', null);
      ell(c, -3.4, -1, 2.3, 2.1, '#8a5a30'); ell(c, -3.6, -0.4, 1.6, 1.2, '#e8c69a', null);
      for (const x of [-5, -2]) ell(c, x, -2.8, 0.6, 0.6, '#8a5a30');
      eyes(c, k, -4.4, -2.7, -1.5, 0.36, 3); ell(c, -3.6, -0.5, 0.45, 0.32, '#2b1d3a', null); sv(c, 'M-5.4 -0.4 l-1.3 -0.2 M-5.4 0.2 l-1.2 0.4 M-1.9 -0.2 l1.2 -0.3 M-1.9 0.4 l1.2 0.3', null, '#5a3a1a', 0.12);
      ell(c, 0, -0.2 + wave(k.t, 4) * 0.2, 0.95, 0.9, '#8fd8ff', INK, 0.2); for (const x of [-0.9, 0.9]) ell(c, x, -0.3, 0.55, 0.7, '#8a5a30', INK, 0.2);
      for (const x of [-0.6, 1.8]) ell(c, x, 2.3, 0.7, 0.45, '#7a4a22', INK, 0.2);
    });
  } },
  // Hươu sao
  pet6: { front(c, k) {
    shadow(c, -5, 4); const nod = wave(k.t, 1.5) * 0.06;
    for (const x of [-7.2, -5.8, -3.4, -2]) { line(c, [x, 20.6, x, 23.8], INK, 1); line(c, [x, 20.6, x, 23.6], '#c98a4a', 0.55); ell(c, x, 23.9, 0.45, 0.3, '#4a2a12', null); }
    ell(c, -4.6, 19.6, 3.6, 2.2, '#d9954e'); ell(c, -4.4, 20.8, 2.4, 0.9, '#fbe6c4', null); for (const [x, y, r] of [[-5.8, 18.6, 0.36], [-4.2, 18.2, 0.42], [-2.8, 18.9, 0.34], [-3.8, 19.6, 0.28], [-2, 19.8, 0.26]]) dot(c, x, y, r, '#fff6e0');
    ell(c, -1, 18.6, 0.6, 0.9, '#fbe6c4', INK, 0.2, 0.5);
    sv(c, 'M-7.6 20 Q-8.6 17 -8 15 L-5.8 15 Q-5.6 17.6 -4.8 18.6 Z', '#d9954e');
    at(c, -7.2, 15, nod, () => {
      for (const s of [-1, 1]) { sv(c, `M${s * 1} -2.4 Q${s * 1.6} -4.6 ${s * 2.8} -5.6 M${s * 1.55} -4 Q${s * 0.8} -4.8 ${s * 0.9} -5.8 M${s * 2.1} -4.9 Q${s * 3.2} -4.6 ${s * 3.6} -5`, null, '#8a5a2a', 0.55); ell(c, s * 2.6, -1.6, 1.2, 0.55, '#d9954e', INK, 0.22, s * 0.5); ell(c, s * 2.5, -1.6, 0.6, 0.24, '#ffc4a0', null, 0, s * 0.5); }
      ell(c, 0, 0, 2.3, 2.5, '#e0a05a'); ell(c, 0, 1.2, 1.3, 1.1, '#fbe6c4', null); eyes(c, k, -1, 1, -0.3, 0.45, 1.6); ell(c, 0, 1.1, 0.5, 0.34, '#3a2010', null); blush(c, -1.5, 1.5, 0.8);
      flower(c, 1.2, -2.4, 0.7, '#ff9ecb');
    });
  } },

  // HUYỀN THOẠI: Rồng con sách vở — phun chữ
  pet7: { front(c, k) {
    const y = wave(k.t, 2) * 0.7, flap = Math.sin(k.t * 6) * 0.3; shadow(c, -5.5, 3);
    at(c, -5.5, 17 + y, 0, () => {
      for (const s of [-1, 1]) at(c, s * 1.2, -1.2, s * (-0.25 + flap), () => { c.scale(s, 1); sv(c, 'M0 0 Q2 -5 6.4 -4.6 Q5.4 -3.2 5.6 -1.8 Q4.4 -2 3.8 -0.6 Q2.8 -1.2 2 0.2 Q1 0 0 1 Z', '#fff3d0', INK, 0.28); sv(c, 'M0.3 0.2 Q2.6 -3.4 6 -4.4 M0.5 0.4 L3.8 -0.8 M0.4 0.1 L5.4 -2', null, '#b8904a', 0.2); for (let i = 0; i < 3; i++) line(c, [2 + i * 0.8, -3.2 + i * 0.6, 3 + i * 0.8, -3.6 + i * 0.6], '#8a7450', 0.14); });
      const tail = bez(1, 3, 5, 6, 7.4, 2 + wave(k.t, 2.4), 5.6, -0.4); ribbon(c, tail, u => 1.9 * (1 - u) + 0.3, '#3ab878', INK, 0.28); sv(c, 'M5.6 -0.4 L4.6 -1.8 L6.8 -1.6 Z', '#ffd84d', INK, 0.2);
      ell(c, 0, 1.6, 2.7, 2.8, grad(c, 0, -1, 0, 4, '#5ad898', '#2a9a62')); ell(c, -0.5, 2.2, 1.6, 1.9, '#ffeeb0', null); for (let i = 0; i < 3; i++) line(c, [-1.6, 1.4 + i * 0.8, 0.6, 1.4 + i * 0.8], 'rgba(190,140,40,.55)', 0.14);
      for (const x of [-1.6, 1.3]) ell(c, x, 4.2, 0.95, 0.65, '#2a9a62');
      sv(c, 'M-2.4 -4.6 L-2.6 -7.2 L-0.8 -5.4 Z M1.2 -5.2 L2.8 -7.2 L2.8 -4.4 Z', '#ffd84d', INK, 0.22);
      ell(c, -0.4, -2.6, 3.2, 2.8, '#4fcf8a'); ell(c, -2.2, -1.6, 2, 1.4, '#7ee0a8', INK, 0.22); dot(c, -3.2, -2, 0.2, INK); dot(c, -2.2, -2.2, 0.2, INK);
      eyes(c, k, -1.4, 1.2, -3.6, 0.6, 0.4); blush(c, -0.2, 2, -2.4);
      sv(c, 'M-3.4 -1 Q-2.4 -0.2 -1.2 -0.8', null, INK, 0.22);
    });
    loop(k.t, 6, 2.2, (u, i, a, b) => { const ch = ['字', '가', 'あ', '书', 'A', '漢'][i]; alpha(c, fade(u), () => { glow(c, -9 - u * 6, 16 + y - u * 6 + (a - 0.5) * 6 * u, 1.6, '#ffd86a', 0.6); glyph(c, ch, -9 - u * 6, 16 + y - u * 6 + (a - 0.5) * 6 * u, 1.3 + u * 2, i % 2 ? '#fff3b0' : '#8fe8ff', '#3a2a6a', 0.35); }); });
    if (k.fx) glow(c, -9, 15.8 + y, 1.5, '#ffb43a', 0.6 + 0.4 * wave(k.t, 8));
  } },
  // HUYỀN THOẠI: Phượng con — tái sinh từ tro
  pet8: { front(c, k) {
    const P = 7, p = (k.t % P) / P; // 0…0.72 bay, rồi bùng lửa thành tro, mọc lại
    const burn = p > 0.72 && p < 0.86 ? (p - 0.72) / 0.14 : 0, born = p >= 0.86 ? (p - 0.86) / 0.14 : -1;
    const size = burn ? 1 - burn : born >= 0 ? born : 1, y = wave(k.t, 2.3) * 0.6;
    shadow(c, -5, 3);
    if (burn || born >= 0) { for (let i = 0; i < 9; i++) ell(c, -7.4 + i * 0.6, 23.6 - (i % 3) * 0.35, 0.8, 0.45, ['#8a8a9a', '#6a6a7a', '#a8a8b8'][i % 3], null); glow(c, -5, 22.6, 3.4, '#ff7a1a', burn ? 1 - burn * 0.5 : 1 - born); }
    if (burn) { for (let i = 0; i < 5; i++) flame(c, -8 + i * 1.5, 20 + burn * 2, 8 * Math.sin(Math.PI * burn) + 1, 2.6, k.t + i, ['rgba(220,40,20,.8)', '#ff9a22', '#fff0a0']); loop(k.t, 12, 1, (u, i, a) => dot(c, -5 + (a - 0.5) * 8, 17 - u * 8, 0.3, rgba('#ffd84d', fade(u) * (1 - burn)))); }
    if (size > 0.03) at(c, -5, born >= 0 ? 22 - born * 5.4 : 16.6 + y + burn * 5, 0, () => {
      c.scale(size, size); const flap = Math.sin(k.t * 7) * 0.35;
      for (let i = -1; i <= 1; i++) { const q = bez(1, 2, 3.5 + i, 5, 4 + i * 1.6, 8 + wave(k.t, 3, i), 6.5 + i * 2, 6.5 + wave(k.t, 3, i) * 1.4); ribbon(c, q, u => Math.sin(u * Math.PI * 0.85 + 0.2) * 1.3, grad(c, 1, 2, 7, 7, '#ff5a1a', '#ffd84d'), '#8a2a08', 0.16); }
      for (const s of [-1, 1]) at(c, s * 1.6, 0, s * (-0.15 + flap), () => { c.scale(s, 1); for (let j = 0; j < 3; j++) sv(c, `M0 ${j * 0.5} Q${2 - j * 0.2} ${-3 + j} ${5.4 - j} ${-2.6 + j * 1.1} Q${3 - j * 0.4} ${-0.4 + j * 0.7} 0 ${1.4 + j * 0.4} Z`, ['#ffd84d', '#ff8a1a', '#e8381c'][j], '#8a2a08', 0.2); });
      glow(c, 0, 0, 6, '#ff8a2a', 0.45);
      ell(c, 0, 1.2, 2.1, 2.4, grad(c, 0, -1, 0, 4, '#ff9a2a', '#e8381c'), '#8a2a08', 0.28); ell(c, -0.2, 2, 1.1, 1.4, '#ffd86a', null);
      ell(c, -0.3, -2, 2.1, 2, '#ffb030', '#8a2a08', 0.28);
      for (let i = -1; i <= 1; i++) sv(c, `M${i * 0.7} -3.7 q${i * 0.6 - 0.2} -1.6 ${i * 1.2} -2.2 q0.1 1.2 ${-i * 0.5 + 0.4} 2.2 Z`, i ? '#e8381c' : '#ffd84d', '#8a2a08', 0.18);
      eyes(c, k, -1.3, 0.6, -2.3, 0.48, 1.2); poly(c, [-2.1, -1.8, -3.4, -1.4, -2, -0.9], '#ffd84d', '#8a2a08', 0.2); blush(c, -1.8, 1.2, -1.2);
    });
  } },
  // HUYỀN THOẠI: Cá voi trời — bơi vòng, thả bong bóng
  pet9: { back(c, k) { whale(c, k, false); }, front(c, k) { whale(c, k, true); } },
};
function whale(c, k, front) {
  const a = k.t * 0.55, z = Math.sin(a);
  if (k.fx || !front) loop(k.t, 9, 4.2, (u, i, rx) => { const b = a - u * 2.4; if ((Math.sin(b) > 0) !== front) return; const x = 8 + Math.cos(b) * 13 + (rx - 0.5), y = 11 + Math.sin(b) * 3.4 - u * 6, r = 0.25 + (1 - u) * 0.35 + rx * 0.3; ell(c, x, y, r, r, 'rgba(160,230,255,.22)', rgba('#e6faff', fade(u)), 0.15); dot(c, x - r * 0.35, y - r * 0.35, r * 0.22, rgba('#ffffff', fade(u))); });
  if ((z > 0) !== front) return;
  const x = 8 + Math.cos(a) * 13, y = 11 + z * 3.4 + wave(k.t, 1.3) * 0.5, dir = -Math.sin(a) > 0 ? -1 : 1, s = 0.9 + z * 0.18, sw = wave(k.t, 3) * 0.22;
  at(c, x, y, wave(k.t, 0.9) * 0.08, () => {
    c.scale(dir * s, s); // mặt quay về phía đang bơi (mặc định đầu bên trái)
    glow(c, 0, 0, 6.5, '#6ac8ff', 0.35);
    at(c, 3.4, 0.2, sw, () => sv(c, 'M0 -0.7 Q2 -0.8 3 -1.6 Q3.4 -3.4 5.2 -3.4 Q4.8 -1.8 3.8 -1.2 Q5.2 -0.6 5.6 0.8 Q3.8 0.8 3 -0.4 Q1.8 0.6 0 0.9 Z', '#3a6ac8', INK, 0.28));
    const d = 'M-5.4 0 Q-5.2 -3 -1.2 -2.9 Q2.6 -2.6 4.2 -0.4 Q2.6 2.6 -1.4 2.8 Q-5 2.4 -5.4 0 Z';
    sv(c, d, grad(c, 0, -3, 0, 3, '#6ab0ff', '#3a68c8', '#2a4a9a'), INK, 0.3);
    c.save(); c.clip(new Path2D(d)); ell(c, -1.8, 2.6, 4.2, 1.8, '#e8f6ff', null); for (let i = 0; i < 4; i++) sv(c, `M-5.4 ${1 + i * 0.4} Q-2 ${1.6 + i * 0.4} 2 ${1 + i * 0.4}`, null, 'rgba(90,140,200,.5)', 0.13);
    for (let i = 0; i < 7; i++) spark(c, -3 + rnd(i) * 6.4, -2.6 + rnd(i + 3) * 2.2, 0.24 + rnd(i + 5) * 0.2, '#fff', 0.4 + 0.6 * Math.abs(wave(k.t, 2, i))); c.restore();
    ell(c, -3.3, -0.3, 0.5, 0.5 * blinkY(k), '#0c1838', null); dot(c, -3.15, -0.48, 0.17, '#fff'); blush(c, -4.2, -4.2, 0.6); sv(c, 'M-5.2 0.6 Q-4 1.4 -2.6 1', null, '#1a2a5a', 0.2);
    at(c, -0.6, 1.4, 0.25 + sw, () => sv(c, 'M0 0 Q0.4 2.4 2.8 2.8 Q2.4 1 1.6 -0.2 Z', '#3a68c8', INK, 0.25));
    const sp = (k.t % 3) / 3; if (sp < 0.5) for (const dx of [-1, 0, 1]) sv(c, `M-2 -3 q${dx * 0.7} ${-2.4 * sp * 2} ${dx * 1.6} ${-1.4 * sp * 2}`, null, rgba('#e6faff', 1 - sp * 2), 0.3);
    star5(c, 0.8, -3.1, 0.75, '#ffe66a', INK, 0.16, k.t);
  });
}
