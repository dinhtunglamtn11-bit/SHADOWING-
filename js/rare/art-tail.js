// Eo và đuôi: 6 Hiếm + 3 Huyền thoại. Eo Lame ở y=19.5 (x 3…13), lưng ở giữa (8 , 17).
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, alpha, loop, fade, leaf, wave, flame, star5, ribbon, bez, TAU, INK, rnd } from './kit.js';

export const TAIL = {
  // Túi cuộn giấy
  tail1: { front(c, k) {
    sv(c, 'M4 15 Q10 17.6 13.6 20.2', null, '#7a4a24', 0.75); sv(c, 'M4 15 Q10 17.6 13.6 20.2', null, '#c58a4a', 0.35);
    for (const [x, h, col] of [[12.3, 3.2, '#fff3cf'], [13.9, 4, '#f7e2ac'], [15.4, 2.8, '#fffaea']]) { sv(c, `M${x - 0.7} 20 L${x - 0.5} ${20 - h} Q${x} ${19.5 - h} ${x + 0.7} ${20 - h} L${x + 0.6} 20 Z`, col, INK, 0.22); ell(c, x + 0.1, 20 - h, 0.55, 0.28, '#e6c686', INK, 0.16); line(c, [x - 0.55, 20.6 - h, x + 0.55, 20.6 - h], '#d0465a', 0.3); }
    sv(c, 'M10.8 19.2 Q14 18.6 17.2 19.2 L17 23 Q14 24.2 11 23 Z', grad(c, 11, 19, 17, 24, '#c98a4a', '#8a5426'));
    sv(c, 'M10.8 19.2 Q14 18.6 17.2 19.2 L16.6 21 Q14 21.8 11.4 21 Z', '#e0a864', INK, 0.25); dot(c, 14, 21.3, 0.42, '#ffd84d');
  } },
  // Đuôi cáo
  tail2: { back(c, k) {
    const s = wave(k.t, 2) * 1.1;
    const p = bez(10, 20.5, 17, 24, 22 + s, 19, 19 + s * 1.5, 12);
    ribbon(c, p, u => 1.6 + Math.sin(Math.min(1, u * 1.08) * Math.PI) * 5, grad(c, 10, 22, 22, 12, '#d9581a', '#ff9433', '#ffb45a'), INK, 0.35, 30);
    ribbon(c, u => p(0.7 + u * 0.3), u => Math.max(0.1, 1.6 + Math.sin(Math.min(1, (0.7 + u * 0.3) * 1.08) * Math.PI) * 5 - 0.3), '#fff6ea', null, 0, 16);
    sv(c, `M${13} 21.4 q3 0.6 5 -1.6`, null, rgba('#fff0d8', 0.55), 0.3);
  } },
  // Cánh chuồn
  tail3: { back(c, k) {
    const f = Math.sin(k.t * 13) * 0.09;
    for (const s of [-1, 1]) for (const [ang, len, w] of [[-0.42, 12, 3.3], [0.2, 10, 2.7]]) at(c, 8 + s * 2, 16.6, 0, () => {
      c.scale(s, 1); c.rotate(ang + f * (ang < 0 ? 1 : -1));
      const d = `M0 0 C${len * 0.3} ${-w} ${len * 0.9} ${-w * 0.8} ${len} -0.2 C${len * 0.92} ${w * 0.62} ${len * 0.4} ${w * 0.55} 0 0 Z`;
      dv(c, d, grad(c, 0, -w, len, w, 'rgba(210,250,255,.75)', 'rgba(140,220,255,.45)', 'rgba(220,180,255,.6)'), '#6a90b8', 0.22);
      line(c, [0.4, 0, len * 0.93, -0.3], 'rgba(70,110,160,.65)', 0.14);
      for (let i = 2; i < 7; i++) line(c, [len * i / 8, -0.05, len * (i + 1) / 8, (i % 2 ? -1 : 1) * w * 0.45], 'rgba(70,110,160,.4)', 0.09);
      dot(c, len * 0.85, -w * 0.25, 0.3, '#5a70b0');
    });
  } },
  // Đai phi công
  tail4: { back(c, k) {
    for (const x of [3.4, 12.6]) { sv(c, `M${x - 1.5} 14.6 Q${x} 13.8 ${x + 1.5} 14.6 L${x + 1.3} 20 Q${x} 20.8 ${x - 1.3} 20 Z`, grad(c, x - 1.5, 0, x + 1.5, 0, '#8a96bb', '#e8eefc', '#8a96bb')); }
    if (k.fx) for (const x of [1.6, 14.4]) alpha(c, 0.55 + 0.25 * wave(k.t, 7, x), () => flame(c, x, 20.4, 2.2, 1.3, k.t + x, ['rgba(120,170,255,.7)', '#aee4ff', '#fff'], 1));
  }, front(c) {
    for (const s of [-1, 1]) sv(c, `M${8 + s * 3.6} 15 Q${8 + s * 2.2} 17 ${8 + s * 1.2} 19.6`, null, '#4a3424', 0.8);
    sv(c, 'M3.6 16.6 Q8 17.6 12.4 16.6', null, '#4a3424', 0.65);
    sv(c, 'M2.8 19 Q8 20 13.2 19 L13.2 20.5 Q8 21.5 2.8 20.5 Z', grad(c, 0, 19, 0, 21, '#8a6236', '#4a3018'));
    ell(c, 8, 20.1, 1.15, 1.05, grad(c, 7, 19, 9, 21, '#fff0b0', '#c9961e'), INK, 0.22); star5(c, 8, 20.1, 0.7, '#7a4a10');
    for (const x of [4.4, 11.6]) ell(c, x, 20.2, 0.4, 0.4, '#d8deef', INK, 0.16);
  } },
  // Đuôi rồng
  tail5: { back(c, k) {
    const s = wave(k.t, 1.8) * 0.9, p = bez(10, 20, 18, 24.5, 24, 21 + s, 20 + s, 13 + s * 0.6);
    for (let i = 1; i < 8; i++) { const u = i / 8.5, [x, y] = p(u), [x2, y2] = p(u + 0.02), a = Math.atan2(y2 - y, x2 - x); at(c, x, y, a, () => poly(c, [-0.7, -1.2 + u * 0.6, 0.4, -2.9 + u * 1.9, 0.9, -1.1 + u * 0.6], '#ffd84d', INK, 0.2)); }
    ribbon(c, p, u => 3.6 * (1 - u) + 0.5, grad(c, 10, 20, 22, 14, '#1f8a55', '#4fcf78', '#8ae89a'), INK, 0.35, 30);
    ribbon(c, u => { const [x, y] = p(u); return [x, y + 0.55 * (1 - u)]; }, u => 1.3 * (1 - u) + 0.1, 'rgba(255,236,170,.75)', null, 0, 20);
    const [ex, ey] = p(1), [px, py] = p(0.95); at(c, ex, ey, Math.atan2(ey - py, ex - px), () => sv(c, 'M-0.3 0 Q0.6 -1.6 2.4 -0.2 Q0.8 0 2.2 1.2 Q0.4 1.4 -0.3 0 Z', '#ff8a3a', INK, 0.22));
  } },
  // Cánh bướm pha lê
  tail6: { back(c, k) {
    const open = 0.82 + 0.18 * Math.sin(k.t * 2.6);
    for (const s of [-1, 1]) at(c, 8 + s * 1.5, 17, 0, () => {
      c.scale(s * open, 1);
      const up = 'M0 0 C2 -6 7.5 -11 12.5 -9.2 C14 -6 11 -1.4 6 0.4 C3 1 1 0.6 0 0 Z', low = 'M0.2 0.8 C4 0.4 9.6 2 9.4 5.4 C8.6 8.4 4.6 8 2.6 5.6 C1 3.8 0.2 2 0.2 0.8 Z';
      for (const [d, cols] of [[up, ['rgba(255,255,255,.95)', 'rgba(150,230,255,.82)', 'rgba(140,140,255,.75)', 'rgba(230,170,255,.85)']], [low, ['rgba(230,190,255,.9)', 'rgba(150,220,255,.75)', 'rgba(255,190,235,.8)']]]) {
        sv(c, d, grad(c, 0, -9, 12, 6, ...cols), '#6a5ac0', 0.28);
      }
      sv(c, 'M0.5 -0.2 L5 -5.8 L12 -8.8 M5 -5.8 L11 -4 L6 0 M5 -5.8 L3 -1.6 L6 0 M0.8 1.2 L5 3.6 L8.8 4.8 M5 3.6 L3.4 6', null, 'rgba(255,255,255,.8)', 0.14);
      sv(c, 'M5 -5.8 L11 -4 L12 -8.8 Z', 'rgba(255,255,255,.28)', null);
    });
    if (k.fx) loop(k.t, 6, 3, (u, i, a, b) => spark(c, 8 + (i % 2 ? 1 : -1) * (4 + a * 8), 9 + b * 12 + u * 3, 0.3 + b * 0.55, '#fff', Math.sin(u * Math.PI)));
  } },

  // HUYỀN THOẠI: Đuôi sao chổi — vệt bụi sáng
  tail7: { back(c, k) {
    const s = wave(k.t, 1.5) * 1.2, p = bez(10, 19.5, 17, 22, 21, 16 + s, 26, 7 + s * 1.6);
    for (const [w, cols, al] of [[6.5, ['rgba(120,90,255,.55)', 'rgba(90,160,255,0)'], 1], [4, ['rgba(90,224,255,.85)', 'rgba(150,110,255,0)'], 1], [1.8, ['rgba(255,255,255,.95)', 'rgba(130,240,255,0)'], 1]])
      alpha(c, al, () => ribbon(c, p, u => 0.3 + w * Math.sin(Math.min(1, u * 0.86 + 0.05) * Math.PI * 0.95) * (1 - u * 0.4), grad(c, 10, 20, 26, 7, ...cols), null, 0, 30));
    glow(c, 11, 19.6, 3.4, '#aef4ff', 0.75); star5(c, 11, 19.6, 1.2, '#ffffff', '#5ad0ff', 0.2, k.t * 1.3);
    if (k.fx) loop(k.t, 22, 1.9, (u, i, a, b) => { const [x, y] = p(u); const xx = x + (a - 0.5) * 3 * u * 2, yy = y + (b - 0.5) * 3 + u * u * 3.2; if (i % 4) dot(c, xx, yy, (0.14 + b * 0.24) * (1 - u * 0.6), rgba(i % 3 ? '#bff6ff' : '#ffe9a0', fade(u))); else spark(c, xx, yy, 0.6 + b * 0.5, '#fff', fade(u)); });
  } },
  // HUYỀN THOẠI: Cánh phượng — lông lửa rơi
  tail8: { back(c, k) {
    const flap = Math.sin(k.t * 2.4) * 0.14;
    glow(c, 8, 15, 14, '#ff6a1a', 0.3);
    for (const s of [-1, 1]) at(c, 8 + s * 1.8, 16.5, 0, () => {
      c.scale(s, 1); c.rotate(-0.1 + flap);
      for (let i = 0; i < 8; i++) {
        const a = -1.0 + i * 0.27, L = 13.6 - Math.abs(i - 1.6) * 1.25, w = 2.5 - i * 0.13;
        at(c, 0.6 + i * 0.12, i * 0.28, a + Math.sin(k.t * 3.2 - i * 0.6) * 0.035, () => feather(c, L, w, k.t + i * 0.2));
      }
      for (let i = 0; i < 5; i++) at(c, 0.5, i * 0.45, -0.8 + i * 0.34, () => sv(c, 'M0 0 Q2.6 -1.5 5.6 -0.1 Q2.8 1.2 0 0.4 Z', grad(c, 0, 0, 5.6, 0, '#8a0f22', '#d8262e', '#ff8a2a'), INK, 0.18));
    });
    if (k.fx) loop(k.t, 9, 3.6, (u, i, a, b) => { const x = 8 + (i % 2 ? 1 : -1) * (5 + a * 9) + Math.sin(u * 7 + b * 6) * 1.3, y = 11 + b * 6 + u * 13; alpha(c, fade(u), () => { glow(c, x, y, 1.6, '#ff8a2a', 0.6); at(c, x, y, Math.sin(u * 9 + i) * 0.9 + 1.2, () => sv(c, 'M-1.1 0 Q0 -0.8 1.2 0 Q0 0.5 -1.1 0 Z', b > 0.5 ? '#ffd84d' : '#ff6a1a', null)); }); });
  } },
  // HUYỀN THOẠI: Chín đuôi ánh trăng — trăng gợn sóng
  tail9: { back(c, k) {
    ell(c, 8, 13, 10.6, 10.6, rad(c, 6, 11, 11, 'rgba(255,255,240,.96)', 'rgba(200,215,255,.55)', 'rgba(150,170,255,0)'), null);
    if (k.fx) loop(k.t, 3, 3.6, u => ell(c, 8, 13, 6 + u * 10, 6 + u * 10, null, rgba('#cfe0ff', fade(u) * 0.75), 0.35 * (1 - u) + 0.08));
    for (const [cx, cy, r] of [[4, 8, 1.2], [11.5, 6.5, 0.8], [13, 10, 0.6]]) dot(c, cx, cy, r, 'rgba(160,175,230,.35)');
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const a = -Math.PI * 1.08 + i * Math.PI * 1.16 / 8, sw = wave(k.t, 1.7, i * 0.8), R = 13.2 + (i % 2) * 1.6;
      const x3 = 8 + Math.cos(a + sw * 0.07) * R, y3 = 18 + Math.sin(a + sw * 0.07) * R * 0.95;
      const p = bez(8, 20, 8 + Math.cos(a - 0.45) * R * 0.5, 19 + Math.sin(a - 0.45) * R * 0.45, 8 + Math.cos(a - 0.12 + sw * 0.1) * R * 0.85, 18.5 + Math.sin(a - 0.12) * R * 0.85, x3, y3);
      ribbon(c, p, u => 0.7 + Math.sin(u * Math.PI * 0.95) * 3.5 * (1 - u * 0.2), grad(c, 8, 20, x3, y3, '#8d96d8', '#e8ecff', '#ffffff'), '#5a5ea8', 0.3, 24);
      ribbon(c, u => p(0.74 + u * 0.26), u => 1.6 * (1 - u) + 0.12, grad(c, p(0.74)[0], p(0.74)[1], x3, y3, 'rgba(190,230,255,0)', '#8fd8ff'), null, 0, 10);
      glow(c, x3, y3, 1.7, '#bfe4ff', 0.55 + 0.35 * wave(k.t, 2.4, i));
    }
    if (k.fx) loop(k.t, 8, 3.2, (u, i, a, b) => spark(c, 8 + (a - 0.5) * 26, 22 - u * 18, 0.35 + b * 0.5, '#eef4ff', fade(u)));
  } },
};
function feather(c, L, w, t) {
  const d = `M0 0 C${L * 0.3} ${-w * 0.75} ${L * 0.72} ${-w * 0.7} ${L} ${-w * 0.08} C${L * 0.82} ${w * 0.12} ${L * 0.93} ${w * 0.34} ${L * 0.78} ${w * 0.42} C${L * 0.45} ${w * 0.58} ${L * 0.18} ${w * 0.35} 0 0 Z`;
  dv(c, d, grad(c, 0, 0, L, 0, '#a8101e', '#f0431c', '#ff9d22', '#fff0a0'), INK, 0.2);
  sv(c, 'M0 0', null, null);
  line(c, [0.4, 0, L * 0.82, -w * 0.08], 'rgba(255,240,190,.8)', 0.14);
  if ((Math.floor(t * 2) % 3) === 0) spark(c, L * 0.97, -w * 0.1, 0.55, '#fffbe0', 0.9);
}
