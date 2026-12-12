// Đồ trên mặt: 6 Hiếm + 3 Huyền thoại. Mắt Lame ở (5.5 , 10.5) và (10.5 , 10.5); mặt x 4…12, y 9…13.
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, at, loop, fade, leaf, wave, flame, star5, TAU, INK } from './kit.js';

const EY = 10.6;
export const FACE = {
  // Kính tri thức
  face1: { front(c, k) {
    for (const x of [5.4, 10.6]) { ell(c, x, EY, 2, 1.75, 'rgba(190,230,255,.18)', '#6a4324', 0.55); ell(c, x, EY, 2.25, 2, null, INK, 0.16); line(c, [x - 1, EY - 0.4, x - 0.2, EY - 1.1], 'rgba(255,255,255,.9)', 0.3); }
    sv(c, 'M7.4 10.3 Q8 9.7 8.6 10.3', null, '#6a4324', 0.45);
    line(c, [3.4, 10.4, 2.4, 9.6], '#6a4324', 0.4); line(c, [12.6, 10.4, 13.6, 9.6], '#6a4324', 0.4);
    sv(c, `M12.4 11.6 q1.6 1.8 0.6 4`, null, '#c9a227', 0.16); dot(c, 13, 15.6, 0.3, '#ffd84d');
    const s = (k.t % 3.4) / 3.4; if (s < 0.18) spark(c, 4.2 + s * 14, 9.6, 1 * Math.sin(s / 0.18 * Math.PI), '#fff');
  } },
  // Kính thám tử (kính một mắt + kính lúp cầm lơ lửng)
  face2: { front(c, k) {
    ell(c, 10.6, EY, 2.15, 2.15, 'rgba(255,240,200,.2)', '#c9a227', 0.55); ell(c, 10.6, EY, 2.45, 2.45, null, INK, 0.18);
    line(c, [9.6, 9.6, 10.4, 9], 'rgba(255,255,255,.95)', 0.3);
    sv(c, 'M12.4 12 Q14.4 14 12.8 16.6', null, '#c9a227', 0.18);
    at(c, 1.2 + wave(k.t, 1.1) * 0.35, 15 + wave(k.t, 1.7) * 0.4, -0.5 + wave(k.t, 1.3) * 0.1, () => {
      sv(c, 'M0.9 1.4 L2.8 3.8 L2.1 4.4 L0.2 2 Z', grad(c, 0, 1, 3, 4, '#a86a3a', '#5a3418'), INK, 0.25);
      ell(c, -0.3, 0, 1.9, 1.9, 'rgba(170,225,255,.4)', '#c9a227', 0.6); ell(c, -0.3, 0, 2.2, 2.2, null, INK, 0.2); sv(c, 'M-1.4 -0.6 Q-0.9 -1.4 0 -1.4', null, '#fff', 0.3);
    });
  } },
  // Khăn ninja
  face3: { back(c, k) {
    for (let j = 0; j < 2; j++) { const f = wave(k.t, 5, j * 1.4), y = 12.4 + j * 0.9; dv(c, `M12.5 ${y} q2.2 ${-0.8 + f * 0.7} 4 ${0.2 + f * 0.4} q1.4 ${0.8 - f * 0.5} 2.8 ${-0.2 + f} l-0.3 1.2 q-1.6 ${0.7 - f * 0.6} -3 ${-0.1} q-1.8 ${-0.8 - f * 0.4} -3.8 0.2 Z`, j ? '#3a3a55' : '#2b2b42', INK, 0.25); }
  }, front(c) {
    sv(c, 'M3 11.6 Q8 10.9 13 11.6 Q13.4 14.4 11.4 14.8 Q8 16 4.6 14.8 Q2.6 14.4 3 11.6 Z', grad(c, 0, 11, 0, 15, '#4a4a6e', '#26263c'));
    sv(c, 'M4 12.8 Q8 13.6 12 12.8', null, rgba('#9aa4c4', 0.6), 0.2); sv(c, 'M4.8 14.1 Q8 14.8 11.2 14.1', null, rgba('#9aa4c4', 0.45), 0.2);
    sv(c, 'M2.4 8 Q8 7 13.6 8 L13.5 9.2 Q8 8.3 2.5 9.2 Z', '#c4324a', INK, 0.25); ell(c, 8, 8.2, 1.1, 0.7, grad(c, 7, 7.6, 9, 9, '#eef2ff', '#8a96bb'), INK, 0.2);
  } },
  // Kính phi công
  face4: { front(c, k) {
    sv(c, 'M2 9.4 Q8 8.6 14 9.4 L14 10.6 Q8 9.9 2 10.6 Z', '#6a4324', INK, 0.22);
    for (const x of [5.3, 10.7]) {
      ell(c, x, EY, 2.35, 1.9, grad(c, x - 2, 9, x + 2, 12.5, '#d9a84e', '#8a5a20'), INK, 0.3);
      ell(c, x, EY, 1.75, 1.35, grad(c, x - 1.6, 9.4, x + 1.6, 12, 'rgba(255,190,90,.85)', 'rgba(255,120,60,.6)', 'rgba(90,60,160,.75)'), '#4a2a10', 0.22);
      const s = ((k.t * 0.45 + x * 0.03) % 1) * 4 - 2; c.save(); c.beginPath(); c.ellipse(x, EY, 1.6, 1.2, 0, 0, TAU); c.clip(); line(c, [x + s - 0.6, 12.4, x + s + 0.8, 8.8], 'rgba(255,255,255,.55)', 0.55); c.restore();
      for (const a of [0.6, 2.5, 3.8, 5.7]) dot(c, x + Math.cos(a) * 2.05, EY + Math.sin(a) * 1.62, 0.17, '#fff1c4');
    }
    sv(c, 'M7.5 10.2 Q8 9.6 8.5 10.2', null, '#d9a84e', 0.5);
  } },
  // Mặt nạ dạ hội
  face5: { front(c, k) {
    const m = 'M2.4 8.6 Q4.6 8 8 9.4 Q11.4 8 13.6 8.6 Q14.4 11.6 11.6 12.4 Q9.4 12.8 8 11.4 Q6.6 12.8 4.4 12.4 Q1.6 11.6 2.4 8.6 Z';
    sv(c, m, grad(c, 2, 8, 14, 13, '#7a1f6a', '#b8327a', '#4a1a6a'));
    for (const x of [5.4, 10.6]) { ell(c, x, EY, 1.15, 0.72, '#ffd5b5', '#ffd84d', 0.24); dot(c, x, EY, 0.5, '#1b1030'); dot(c, x + 0.15, EY - 0.18, 0.15, '#fff'); }
    sv(c, 'M2.8 8.9 Q4.8 8.6 7.4 9.8 M13.2 8.9 Q11.2 8.6 8.6 9.8 M4.2 12 Q6 12.2 7.2 11', null, '#ffd84d', 0.2);
    for (const [s, x] of [[-1, 2.6], [1, 13.4]]) for (let j = 0; j < 3; j++) at(c, x, 8.8, (s < 0 ? Math.PI : 0) - s * (0.5 + j * 0.42) + wave(k.t, 1.4, j) * 0.05, () => sv(c, 'M0 0 Q1.6 -0.9 3.8 -0.2 Q2.2 0.8 0 0.3 Z', ['#ff7ab8', '#c9a8ff', '#ffd84d'][j], INK, 0.18));
    ell(c, 8, 9.6, 0.55, 0.75, grad(c, 7.4, 8.8, 8.6, 10.4, '#fff', '#5be0ff', '#2a4ab0'), '#ffd84d', 0.2);
    if (k.fx) loop(k.t, 3, 2.4, (u, i, a, b) => spark(c, 3 + a * 10, 8.5 + b * 3, 0.8 * Math.sin(u * Math.PI), '#fff'));
  } },
  // Kính hologram
  face6: { front(c, k) {
    const v = 'M2 9.2 Q8 8.4 14 9.2 L13.4 11.9 Q11 12.6 9 11.7 Q8 11.3 7 11.7 Q5 12.6 2.6 11.9 Z';
    glow(c, 8, 10.6, 8, '#5be0ff', 0.3 + 0.1 * wave(k.t, 3));
    sv(c, v, grad(c, 2 + wave(k.t, 0.9) * 3, 8, 14, 13, 'rgba(90,224,255,.6)', 'rgba(180,120,255,.5)', 'rgba(90,255,200,.55)'), '#dff8ff', 0.3);
    c.save(); c.clip(new Path2D(v));
    for (let i = 0; i < 6; i++) { const y = 8.4 + ((k.t * 1.6 + i * 0.75) % 4.4); line(c, [2, y, 14, y], 'rgba(255,255,255,.3)', 0.1); }
    ell(c, 10.6, 10.5, 1.2, 1.2, null, 'rgba(255,255,255,.9)', 0.15); line(c, [10.6, 10.5, 10.6 + Math.cos(k.t * 2) * 1.2, 10.5 + Math.sin(k.t * 2) * 1.2], '#fff', 0.15);
    for (let i = 0; i < 3; i++) line(c, [3.2, 9.7 + i * 0.6, 4.4 + ((Math.floor(k.t * 4) + i * 3) % 4) * 0.5, 9.7 + i * 0.6], '#eafcff', 0.2);
    c.restore();
    dot(c, 1.9, 9.6, 0.55, '#e8f4ff'); dot(c, 14.1, 9.6, 0.55, '#e8f4ff'); dot(c, 14.1, 9.6, 0.25, '#ff5ad0');
  } },

  // HUYỀN THOẠI: Mặt nạ cáo linh — lửa xanh lơ lửng
  face7: { back(c, k) { foxFire(c, k, false); }, front(c, k) {
    for (const s of [-1, 1]) at(c, 8 + s * 4.6, 7.4, s * 0.28, () => { sv(c, 'M-1.7 1.2 Q-0.8 -2.6 0.6 -4 Q1.8 -1.8 1.8 1 Z', '#fbfbff'); sv(c, 'M-0.8 0.6 Q-0.2 -1.6 0.5 -2.4 Q1.1 -1 1 0.6 Z', '#e8452c', null); });
    const m = 'M2.4 7.8 Q8 5.8 13.6 7.8 Q14 11 11.4 12 Q9.6 12.6 8 14.6 Q6.4 12.6 4.6 12 Q2 11 2.4 7.8 Z';
    sv(c, m, grad(c, 2, 6, 14, 14, '#ffffff', '#eef0fb', '#c9cdea'));
    sv(c, 'M4 9.7 Q5.6 9.6 7 11 Q5.2 11.6 4 9.7 Z', '#1b1030', '#e8452c', 0.3); sv(c, 'M12 9.7 Q10.4 9.6 9 11 Q10.8 11.6 12 9.7 Z', '#1b1030', '#e8452c', 0.3);
    for (const x of [5.3, 10.7]) { glow(c, x, 10.4, 1.3, '#4ac8ff', 0.6 + 0.3 * wave(k.t, 2.2)); dot(c, x, 10.45, 0.28, '#bff4ff'); }
    sv(c, 'M8 6.6 Q9.2 7.8 8 9.4 Q6.8 7.8 8 6.6 Z', '#e8452c', null); dot(c, 8, 7.9, 0.34, '#ffd84d');
    sv(c, 'M2.8 10.6 L4.6 11 M2.9 11.5 L4.4 11.5 M13.2 10.6 L11.4 11 M13.1 11.5 L11.6 11.5', null, '#e8452c', 0.25);
    dot(c, 8, 12.9, 0.34, '#2b1d3a');
    foxFire(c, k, true);
  } },
  // HUYỀN THOẠI: Mắt tinh vân — mắt phát sáng, bụi sao tỏa ra
  face8: { front(c, k) {
    const pulse = 0.75 + 0.25 * wave(k.t, 2.1);
    for (const x of [5.5, 10.5]) {
      glow(c, x, EY, 3.6 * pulse, '#8a5cff', 0.6); glow(c, x, EY, 1.9, '#5be0ff', 0.75);
      ell(c, x, EY, 1.05, 1.05, rad(c, x, EY, 1.05, '#ffffff', '#7ae0ff', '#7a4ad8', '#2a0f6a'), INK, 0.16);
      for (let j = 0; j < 2; j++) { const a = k.t * 2.4 + j * Math.PI + x; sv(c, `M${x} ${EY}`, null, null); ell(c, x + Math.cos(a) * 0.55, EY + Math.sin(a) * 0.55, 0.16, 0.16, '#fff', null); }
      spark(c, x + 0.3, EY - 0.3, 0.55, '#fff');
    }
    if (k.fx) loop(k.t, 14, 2.6, (u, i, a, b) => { const s = i % 2 ? 1 : -1, x = 8 + s * (2.8 + u * (5 + a * 4)), y = EY - Math.sin(u * 3 + b * 4) * (1.4 + a * 2) - u * 2; glow(c, x, y, 0.8 + b * 0.6, b > 0.5 ? '#c08cff' : '#6ae8ff', fade(u) * 0.7); spark(c, x, y, 0.3 + b * 0.45, '#fff', fade(u)); });
    for (const s of [-1, 1]) sv(c, `M${8 + s * 3.4} 9.6 q${s * 2.4} -1.6 ${s * 4.6} -0.6`, null, rgba('#b78cff', 0.35 + 0.3 * pulse), 0.3);
  } },
  // HUYỀN THOẠI: Mặt nạ phượng — tàn lửa bay
  face9: { back(c, k) { if (k.fx) loop(k.t, 16, 2.6, (u, i, a, b) => { if (i % 2) ember(c, u, a, b); }); }, front(c, k) {
    const f = wave(k.t, 2) * 0.07;
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) at(c, 8 + s * 4.4, 9.4, (s < 0 ? Math.PI : 0) - s * (0.25 + j * 0.45 + f), () => {
      const L = 6.4 - j * 0.9; sv(c, `M0 -0.5 Q${L * 0.5} -1.9 ${L} -0.6 Q${L * 0.6} -0.2 ${L * 0.82} 0.5 Q${L * 0.4} 0.9 0 0.6 Z`, grad(c, 0, 0, L, 0, '#c4142a', '#ff7a1a', '#ffe27a'), INK, 0.2); line(c, [0.4, 0, L * 0.7, -0.4], 'rgba(255,255,255,.55)', 0.14);
    });
    sv(c, 'M2.8 9 Q5 7.6 8 9 Q11 7.6 13.2 9 Q13.6 11.6 11 12.3 Q9.2 12.4 8 11.2 Q6.8 12.4 5 12.3 Q2.4 11.6 2.8 9 Z', grad(c, 3, 8, 13, 12, '#ffd84d', '#ff6a1a', '#c4142a'));
    for (const x of [5.4, 10.6]) { ell(c, x, EY, 1.1, 0.7, '#2b0a12', '#fff2a8', 0.22); dot(c, x + 0.1, EY, 0.34, '#ffb347'); glow(c, x, EY, 1.2, '#ff9a2e', 0.5); }
    sv(c, 'M7.3 11 L8 13.4 L8.7 11 Q8 10.4 7.3 11 Z', grad(c, 8, 10.5, 8, 13.4, '#fff2a8', '#e09a1a'), INK, 0.2);
    for (const [dx, h, ang] of [[0, 4.6, 0], [-1.3, 3.6, -0.4], [1.3, 3.6, 0.4]]) at(c, 8 + dx, 8.4, ang + wave(k.t, 2.6, dx) * 0.08, () => { sv(c, `M-0.45 0 Q-0.9 ${-h * 0.55} 0 ${-h} Q0.9 ${-h * 0.55} 0.45 0 Z`, grad(c, 0, 0, 0, -h, '#e8452c', '#ff9f43', '#fff2a8'), INK, 0.18); dot(c, 0, -h * 0.72, 0.3, '#5be0ff'); });
    if (k.fx) loop(k.t, 16, 2.6, (u, i, a, b) => { if (!(i % 2)) ember(c, u, a, b); });
  } },
};

function foxFire(c, k, front) {
  for (let i = 0; i < 3; i++) {
    const a = k.t * 0.9 + i * TAU / 3, z = Math.sin(a); if ((z > 0) !== front) continue;
    const x = 8 + Math.cos(a) * 9.6, y = 11 + z * 2.4 + wave(k.t, 2.2, i * 2) * 0.7, s = 0.85 + z * 0.18;
    glow(c, x, y - 1, 3 * s, '#3aa8ff', 0.6);
    flame(c, x, y, 3.4 * s, 2 * s, k.t + i, ['rgba(60,120,255,.85)', '#6ad8ff', '#f0fdff']);
    if (k.fx) for (let j = 1; j < 5; j++) { const b = a - j * 0.14; dot(c, 8 + Math.cos(b) * 9.6, 11 + Math.sin(b) * 2.4 - 0.4, 0.3 * (1 - j / 5), rgba('#8ae0ff', 0.7 - j * 0.13)); }
  }
}
function ember(c, u, a, b) {
  const x = 8 + (a - 0.5) * 17 + Math.sin(u * 6 + b * 6) * 0.9, y = 13 - u * (9 + b * 5), r = 0.16 + b * 0.22;
  glow(c, x, y, r * 4, '#ff7a1a', fade(u) * 0.7); dot(c, x, y, r, rgba(b > 0.6 ? '#fff2a8' : '#ffb347', fade(u)));
}
