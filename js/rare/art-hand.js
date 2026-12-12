// Cầm tay: 6 Hiếm + 3 Huyền thoại. Đồ cầm nằm bên phải Lame (lưới đã chừa 10 ô: x 14…25), tay ở (13.2 , 18.8).
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, flower, wave, star5, glyph, TAU, INK, rnd } from './kit.js';

const HX = 13.4, HY = 18.8;
const grip = c => ell(c, HX, HY, 0.9, 0.9, '#ffd5b5', INK, 0.3);
export const HAND = {
  // Quạt giấy
  hand1: { front(c, k) {
    at(c, HX, HY, 0.55 + wave(k.t, 3.4) * 0.22, () => {
      const R = 8.4, a0 = -2.55, a1 = -0.6;
      c.beginPath(); c.arc(0, 0, R, a0, a1); c.arc(0, 0, 3, a1, a0, true); c.closePath();
      c.fillStyle = rad(c, 0, 0, R, '#ffe6ef', '#fff8fb', '#ffd0e0'); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.3; c.stroke();
      c.save(); c.clip(); sv(c, 'M-6 -3.4 Q-3 -7.4 0 -5.4 T6 -6.4', null, '#7a4a2a', 0.35); for (const [x, y] of [[-4, -5], [-2, -6.8], [0.6, -5.8], [2.8, -6.4], [4.4, -4.4]]) flower(c, x, y, 0.95, '#ff7aa8', '#ffe27a'); c.restore();
      for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; line(c, [0, 0, Math.cos(a) * R, Math.sin(a) * R], 'rgba(138,82,40,.75)', 0.18); }
      dot(c, 0, 0, 0.45, '#8a5228');
    }); grip(c);
  } },
  // Máy ghi âm cổ
  hand2: { front(c, k) {
    at(c, HX + 4.6, HY - 0.2, wave(k.t, 1.5) * 0.04, () => {
      line(c, [-3.4, -3, -2.6, -4.6, 2.6, -4.6, 3.4, -3], '#5a3418', 0.55);
      sv(c, 'M-4.8 -3.2 Q-5 -3.8 -4.2 -3.8 L4.2 -3.8 Q5 -3.8 4.8 -3.2 L4.6 3 Q4.6 3.6 3.8 3.6 L-3.8 3.6 Q-4.6 3.6 -4.6 3 Z', grad(c, 0, -4, 0, 4, '#c98a4a', '#7a4a22'));
      sv(c, 'M-4 -3 L4 -3 L3.9 0.4 L-3.9 0.4 Z', '#f0e2c0', INK, 0.2);
      for (const x of [-2.1, 2.1]) { ell(c, x, -1.3, 1.45, 1.45, '#3a2a1a', '#c9a227', 0.25); at(c, x, -1.3, k.t * 3, () => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; ell(c, Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0.3, 0.3, '#f0e2c0', null); } dot(c, 0, 0, 0.28, '#ffd84d'); }); }
      line(c, [-0.8, -0.1, 0.8, -0.1], '#3a2a1a', 0.2);
      for (let i = 0; i < 6; i++) line(c, [-3.4 + i * 0.7, 1.2, -3.4 + i * 0.7, 2.8], '#4a2a10', 0.28);
      ell(c, 2.3, 2, 0.75, 0.75, '#ffd84d', INK, 0.2); line(c, [2.3, 2, 2.3 + Math.cos(k.t * 2) * 0.55, 2 + Math.sin(k.t * 2) * 0.55], INK, 0.16);
    }); grip(c);
    if (k.fx) loop(k.t, 3, 2.6, (u, i, a) => note(c, 18 + a * 5 + Math.sin(u * 6) * 0.8, 14 - u * 7, i % 2, '#ffd84d', fade(u)));
  } },
  // Micro vàng
  hand3: { front(c, k) {
    at(c, HX + 0.6, HY, 0.3 + wave(k.t, 2) * 0.08, () => {
      sv(c, 'M-0.55 0.6 L-0.9 -4.4 L0.9 -4.4 L0.55 0.6 Z', grad(c, -1, 0, 1, 0, '#8a5a10', '#ffe27a', '#c9961e'));
      sv(c, 'M0 0.6 q-0.4 2 0.8 3.6', null, INK, 0.3);
      ell(c, 0, -6.2, 2.3, 2.5, rad(c, -0.8, -7, 3.2, '#fffbe0', '#ffd23f', '#a86a10'), INK, 0.3);
      c.save(); c.beginPath(); c.ellipse(0, -6.2, 2.1, 2.3, 0, 0, TAU); c.clip(); for (let i = -3; i <= 3; i++) { line(c, [i * 0.8 - 2, -9, i * 0.8 + 2, -3.4], 'rgba(120,70,10,.55)', 0.12); line(c, [i * 0.8 + 2, -9, i * 0.8 - 2, -3.4], 'rgba(120,70,10,.55)', 0.12); } c.restore();
      sv(c, 'M-1.5 -4.3 L1.5 -4.3 L1.3 -3.6 L-1.3 -3.6 Z', '#c4324a', INK, 0.2); spark(c, -0.9, -7.2, 0.9 + 0.4 * wave(k.t, 3), '#fff');
    }); grip(c);
    if (k.fx) loop(k.t, 3, 1.8, u => { c.beginPath(); c.arc(16.4, 12.6, 3 + u * 3.4, -0.9, 0.5); c.strokeStyle = rgba('#ffe27a', fade(u)); c.lineWidth = 0.35; c.stroke(); });
  } },
  // Đèn lồng chữ
  hand4: { front(c, k) {
    line(c, [HX - 0.6, HY + 1.2, HX + 4.6, 11.6], '#6a4324', 0.55);
    at(c, HX + 4.6, 11.6, wave(k.t, 1.9) * 0.18, () => {
      line(c, [0, 0, 0, 1.4], INK, 0.2); glow(c, 0, 5, 6.5, '#ffb43a', 0.5 + 0.12 * wave(k.t, 7));
      sv(c, 'M-1.3 1.4 L1.3 1.4 L1.3 2.2 L-1.3 2.2 Z', '#3a2a1a');
      sv(c, 'M-1.4 2.2 C-4 3.4 -4 7 -1.4 8.2 L1.4 8.2 C4 7 4 3.4 1.4 2.2 Z', rad(c, 0, 5, 4, '#fff3b0', '#ff8a3a', '#d8321e'), INK, 0.3);
      for (const x of [-2, 2]) sv(c, `M${x * 0.45} 2.3 Q${x * 1.55} 5.2 ${x * 0.45} 8.1`, null, 'rgba(120,20,10,.55)', 0.16);
      glyph(c, ['字', '한', 'あ', '文'][Math.floor(k.t / 2) % 4], 0, 5.3, 3.4, '#5a1408');
      sv(c, 'M-1.3 8.2 L1.3 8.2 L1.1 8.9 L-1.1 8.9 Z', '#3a2a1a'); for (const x of [-0.5, 0, 0.5]) sv(c, `M${x} 8.9 q${wave(k.t, 3, x) * 0.4} 1.2 ${x * 0.4} 2.2`, null, '#ffd84d', 0.22);
    }); grip(c);
  } },
  // La bàn sao
  hand5: { front(c, k) {
    const x = HX + 4, y = HY - 2.4 + wave(k.t, 2.2) * 0.35;
    glow(c, x, y, 6.4, '#8ab4ff', 0.35);
    line(c, [x, y - 4.2, x - 2.6, y - 1, HX, HY], '#c9a227', 0.2);
    ell(c, x, y - 4.3, 0.8, 0.8, null, '#c9a227', 0.4);
    ell(c, x, y, 3.8, 3.8, grad(c, x - 4, y - 4, x + 4, y + 4, '#fff0b0', '#c9961e', '#7a5010'), INK, 0.3);
    ell(c, x, y, 3, 3, rad(c, x, y - 1, 3.6, '#2a3a8a', '#0c1038'), INK, 0.18);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; dot(c, x + Math.cos(a) * 2.45, y + Math.sin(a) * 2.45, 0.14, '#fff3b0'); }
    for (let i = 0; i < 6; i++) spark(c, x - 2 + rnd(i) * 4, y - 2 + rnd(i + 8) * 4, 0.3, '#fff', Math.abs(wave(k.t, 2, i * 2)));
    at(c, x, y, wave(k.t, 0.8) * 1.6, () => { poly(c, [0, -2.5, 0.55, 0, -0.55, 0], '#ff5a6a', INK, 0.12); poly(c, [0, 2.5, 0.55, 0, -0.55, 0], '#e8f0ff', INK, 0.12); dot(c, 0, 0, 0.4, '#ffd84d'); });
    grip(c);
  } },
  // Sáo trúc
  hand6: { front(c, k) {
    at(c, HX + 1.4, HY - 1.6, -0.62, () => {
      sv(c, 'M-4 -0.75 L8 -0.75 Q8.7 0 8 0.75 L-4 0.75 Q-4.5 0 -4 -0.75 Z', grad(c, 0, -0.8, 0, 0.8, '#e8f0a0', '#9ab84a', '#5a7a24'));
      for (const x of [-2.2, 6.4]) line(c, [x, -0.75, x, 0.75], '#4a5a1a', 0.3);
      for (let i = 0; i < 6; i++) ell(c, 0.2 + i * 0.95, -0.1, 0.24, 0.3, '#2b2b1a', null);
      line(c, [7.6, 0.6, 7.8, 2.4], '#c4324a', 0.25); dot(c, 7.8, 2.6, 0.4, '#c4324a'); for (const dx of [-0.3, 0, 0.3]) line(c, [7.8, 2.8, 7.8 + dx, 4.4], '#e8506a', 0.16);
    }); grip(c);
    if (k.fx) loop(k.t, 4, 3, (u, i, a) => note(c, 19 + u * 3 + Math.sin(u * 7 + i) * 1.2, 13 - u * 9, i % 2, ['#8ae08a', '#ffe27a', '#8fd3ff'][i % 3], fade(u)));
  } },

  // HUYỀN THOẠI: Trượng cực quang — dải cực quang
  hand7: { back(c, k) {
    for (let j = 0; j < 3; j++) {
      const col = ['#4affc0', '#5ab8ff', '#c48aff'][j];
      c.beginPath(); const N = 26;
      for (let i = 0; i <= N; i++) { const u = i / N, x = 18.6 - u * 26, y = 6.5 + j * 1.7 + Math.sin(u * 6.5 - k.t * 2.2 + j * 1.3) * (1 + u * 2.4) - Math.sin(u * 3) * 2; c[i ? 'lineTo' : 'moveTo'](x, y); }
      for (let i = N; i >= 0; i--) { const u = i / N, x = 18.6 - u * 26, y = 6.5 + j * 1.7 + Math.sin(u * 6.5 - k.t * 2.2 + j * 1.3) * (1 + u * 2.4) - Math.sin(u * 3) * 2 + 3.6 * Math.sin(u * Math.PI) + 0.4; c.lineTo(x, y); }
      c.closePath(); c.fillStyle = grad(c, 18.6, 0, -7, 0, rgba(col, 0.7), rgba(col, 0.42), rgba(col, 0)); c.fill();
    }
  }, front(c, k) {
    line(c, [12.4, 24.2, 18.4, 7.4], INK, 1); line(c, [12.4, 24.2, 18.4, 7.4], '#c9d8ff', 0.55);
    for (const u of [0.25, 0.8]) { const x = 12.4 + 6 * u, y = 24.2 - 16.8 * u; line(c, [x - 0.8, y - 0.3, x + 0.8, y + 0.3], '#ffd84d', 0.45); }
    sv(c, 'M16.6 8 Q15.6 4.6 17.6 3 M20.2 9 Q22.8 6.6 21.4 4.2', null, '#ffd84d', 0.7);
    glow(c, 19.2, 5.4, 6, '#6affd8', 0.6 + 0.2 * wave(k.t, 2.5));
    poly(c, [19.4, 2, 21.2, 5, 18.8, 8.6, 17.2, 5.4], grad(c, 17, 2, 21, 9, '#f0fff8', '#5ae8c8', '#5a6ae8', '#c48aff'), '#e8fff8', 0.25);
    line(c, [19.4, 2, 19.1, 5.2, 18.8, 8.6], 'rgba(255,255,255,.7)', 0.14);
    if (k.fx) loop(k.t, 9, 2.4, (u, i, a, b) => spark(c, 19 + Math.cos(a * TAU) * u * 5, 5.4 + Math.sin(a * TAU) * u * 5, 0.3 + b * 0.55, ['#bfffe8', '#bfe0ff', '#e8ccff'][i % 3], fade(u)));
    grip(c);
  } },
  // HUYỀN THOẠI: Cầu thiên văn — hành tinh quay
  hand8: { front(c, k) {
    const x = 19, y = 13 + wave(k.t, 1.8) * 0.5;
    sv(c, `M13.6 19 Q17 20 19 ${y + 5.4}`, null, '#c9a227', 0.5);
    sv(c, `M${x - 2} ${y + 6} L${x + 2} ${y + 6} L${x + 1} ${y + 5} L${x - 1} ${y + 5} Z`, '#c9961e');
    glow(c, x, y, 9, '#ffc84a', 0.25);
    const rings = [[4.8, 0.32, -0.35, '#e8b23a'], [6.2, 0.42, 0.5, '#c9a8ff'], [7.4, 0.24, 0.05, '#7ad0ff']];
    const planet = (i, front) => { const [r, sq, tilt] = rings[i], a = k.t * (1.6 - i * 0.4) + i * 2.1; if ((Math.sin(a) > 0) !== front) return;
      const px = Math.cos(a) * r, py = Math.sin(a) * r * sq, X = x + px * Math.cos(tilt) - py * Math.sin(tilt), Y = y + px * Math.sin(tilt) + py * Math.cos(tilt), s = [0.75, 1.05, 0.65][i];
      glow(c, X, Y, s * 2, ['#ff8a6a', '#ffd86a', '#6ae0ff'][i], 0.6); ell(c, X, Y, s, s, rad(c, X - s * 0.4, Y - s * 0.4, s * 1.6, '#fff', ['#ff7a5a', '#ffc23a', '#4ab8ff'][i], '#2a1a5a'), INK, 0.14); if (i === 1) ell(c, X, Y, s * 1.7, s * 0.45, null, '#ffe9a8', 0.18, -0.4); };
    const half = (i, front) => { const [r, sq, tilt, col] = rings[i]; c.beginPath(); c.ellipse(x, y, r, r * sq, tilt, front ? 0 : Math.PI, front ? Math.PI : TAU); c.strokeStyle = col; c.lineWidth = front ? 0.34 : 0.22; c.stroke(); };
    for (let i = 0; i < 3; i++) { half(i, false); planet(i, false); }
    glow(c, x, y, 3.6, '#ffe27a', 0.9); ell(c, x, y, 2, 2, rad(c, x - 0.6, y - 0.6, 2.8, '#fffef0', '#ffd23f', '#e8761a'), null);
    for (let i = 0; i < 3; i++) { half(i, true); planet(i, true); }
    if (k.fx) spark(c, x, y, 3 * Math.max(0, wave(k.t, 1.4)), '#fff');
    grip(c);
  } },
  // HUYỀN THOẠI: Bút thần — viết chữ giữa không trung
  hand9: { front(c, k) {
    // nét bút bay: đầu bút đi theo đường cong, để lại vệt mực vàng, viết xong hiện thành chữ
    const P = 3.2, u = (k.t % P) / P, ch = ['永', '한', '愛', 'あ', '学'][Math.floor(k.t / P) % 5];
    const path = s => [19.4 + Math.sin(s * 9.5) * 3.4 * (1 - s * 0.3), 4 + s * 7 + Math.cos(s * 13) * 1.4];
    const w = Math.min(1, u / 0.55), [tx, ty] = u < 0.55 ? path(w) : [path(1)[0] - (u - 0.55) * 4, path(1)[1] + wave(k.t, 3) * 0.3];
    if (u < 0.62) alpha(c, u < 0.5 ? 1 : (0.62 - u) / 0.12, () => { for (let i = 1; i <= 34; i++) { const a = path(w * (i - 1) / 34), b = path(w * i / 34); line(c, [a[0], a[1], b[0], b[1]], '#3a2a10', 0.5 + (i / 34) * 0.55); line(c, [a[0], a[1], b[0], b[1]], '#ffd84d', 0.2 + (i / 34) * 0.4); } });
    if (u > 0.52) alpha(c, Math.min(1, (u - 0.52) * 8, (1 - u) * 4), () => { const s = 6.4 + Math.min(1, (u - 0.52) * 3) * 1.2; glow(c, 19.6, 6.6, 6, '#ffd84d', 0.6); glyph(c, ch, 19.6, 6.8, s, '#ffe27a', '#4a2a08', 0.7); });
    at(c, tx, ty, 0.62, () => {
      sv(c, 'M0 0 Q-0.9 1 -0.7 2.4 L0.7 2.4 Q0.9 1 0 0 Z', grad(c, 0, 0, 0, 2.4, '#1b1030', '#6a4a2a'), INK, 0.22);
      sv(c, 'M-0.85 2.4 L0.85 2.4 L0.75 3.4 L-0.75 3.4 Z', '#ffd84d', INK, 0.2);
      sv(c, 'M-0.6 3.4 L0.6 3.4 L0.45 8.6 L-0.45 8.6 Z', grad(c, -0.6, 0, 0.6, 0, '#8a0f22', '#e8452c', '#8a0f22'), INK, 0.22);
      dot(c, 0, 8.9, 0.6, '#5be0c0'); line(c, [0, 9.3, 0.6 + wave(k.t, 4) * 0.4, 11], '#e8452c', 0.22);
    });
    glow(c, tx, ty, 1.8, '#ffe9a0', 0.8);
    if (k.fx) loop(k.t, 7, 1.6, (v, i, a, b) => spark(c, tx + (a - 0.5) * 4 * v, ty + v * 4 + (b - 0.5), 0.25 + b * 0.4, '#ffe9a0', fade(v)));
    grip(c);
  } },
};
function note(c, x, y, two, col, a) {
  alpha(c, a, () => { ell(c, x, y, 0.55, 0.42, col, INK, 0.16, -0.4); line(c, [x + 0.48, y - 0.1, x + 0.48, y - 2], col, 0.24);
    if (two) { ell(c, x + 1.5, y - 0.35, 0.55, 0.42, col, INK, 0.16, -0.4); line(c, [x + 1.98, y - 0.45, x + 1.98, y - 2.35], col, 0.24); line(c, [x + 0.48, y - 2, x + 1.98, y - 2.35], col, 0.5); }
    else sv(c, 'M0 0', null, null), dv(c, `M${x + 0.48} ${y - 2} q1.1 0.3 0.8 1.3`, null, col, 0.24); });
}
