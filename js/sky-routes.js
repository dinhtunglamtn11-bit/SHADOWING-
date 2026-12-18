// Lộ trình của vật thể lạ: vào từ đâu, ra đâu. Chỉ là phép tính hình học (không DOM).
// Mỗi lộ trình là một đường (dãy điểm rải đều theo độ dài) đi từ ngoài mép màn hình này sang ngoài mép khác.
// Toạ độ là góc trên trái của vật (nên vật nằm trọn trong màn hình khi 0 ≤ x ≤ W−w và 0 ≤ y ≤ H−h).
//   H ngang · V dọc · D chéo góc · C cong (vào mép này, ra mép kề) · A vòng cung (vào mép này, ra mép đối diện)
//   M vào giữa, dừng ngó, quay ra mép khác · R chạy sát rìa · G vòng quanh màn hình rồi vọt qua giữa (món huyền thoại)
import { hash } from './sky-data.js';

const { hypot, min, max, floor, abs } = Math;
export const rnd = (seed, tag) => hash(tag + '|' + seed) / 4294967296;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;

// đổi dãy điểm thô thành đường rải đều theo độ dài; at(s) trả [x, y, tx, ty] (tx, ty: hướng đi, đã chuẩn hoá)
export function track(raw, n = 320) {
  const P = [raw[0]], cum = [0];
  for (let i = 1; i < raw.length; i++) {
    const d = hypot(raw[i][0] - P.at(-1)[0], raw[i][1] - P.at(-1)[1]);
    if (d > 0.01) { P.push(raw[i]); cum.push(cum.at(-1) + d); }
  }
  const len = cum.at(-1) || 1, Q = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = len * i / n;
    while (j < P.length - 2 && cum[j + 1] < s) j++;
    const t = clamp((s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), 0, 1);
    Q.push([lerp(P[j][0], P[j + 1][0], t), lerp(P[j][1], P[j + 1][1], t)]);
  }
  return {
    len, Q,
    at(s) {
      const f = clamp(s / len, 0, 1) * n, i = min(n - 1, floor(f)), t = f - i, a = Q[i], b = Q[i + 1];
      const p = Q[max(0, i - 2)], q = Q[min(n, i + 3)];
      let tx = q[0] - p[0], ty = q[1] - p[1];
      const m = hypot(tx, ty) || 1; tx /= m; ty /= m;
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), tx, ty];
    },
    // vị trí (độ dài đường) của điểm gần P nhất
    near(P0) {
      let best = 0, bd = 1e12;
      for (let i = 0; i <= n; i++) { const d = hypot(Q[i][0] - P0[0], Q[i][1] - P0[1]); if (d < bd) { bd = d; best = i; } }
      return len * best / n;
    },
  };
}
const bez = (S, C, E, m = 100) => Array.from({ length: m + 1 }, (_, i) => {
  const t = i / m, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
  return [a * S[0] + b * C[0] + c * E[0], a * S[1] + b * C[1] + c * E[1]];
});
// bo tròn các góc của đường gấp khúc bằng cung bậc hai
function rounded(pts, r) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const A = pts[i - 1], V = pts[i], B = pts[i + 1];
    const l1 = hypot(V[0] - A[0], V[1] - A[1]), l2 = hypot(B[0] - V[0], B[1] - V[1]), rr = min(r, l1 / 2, l2 / 2);
    const P1 = [V[0] - (V[0] - A[0]) / l1 * rr, V[1] - (V[1] - A[1]) / l1 * rr], P2 = [V[0] + (B[0] - V[0]) / l2 * rr, V[1] + (B[1] - V[1]) / l2 * rr];
    out.push(...bez(P1, V, P2, 14));
  }
  out.push(pts.at(-1));
  return out;
}
// đi từ P theo hướng d đến khi vật nằm hẳn ngoài màn hình
export function exitRay(P, d, { W, H, w, h }) {
  let x = P[0], y = P[1];
  for (let i = 0; i < 400 && !(x <= -w - 28 || x >= W + 28 || y <= -h - 28 || y >= H + 28); i++) { x += d[0] * 12; y += d[1] * 12; }
  return [x, y];
}
const unit = v => { const m = hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };

export const CAP = 3300; // độ dài đường sát rìa tối đa (điểm ảnh), để màn hình lớn không bị quá nhanh
// 4 góc của đường sát rìa, thụt vào m điểm ảnh
const ring = (aw, ah, m) => [[m, m], [aw - m, m], [aw - m, ah - m], [m, ah - m]];
function sideLen(cs, c0, dir, s) { let n = 0; for (let i = 0; i < s; i++) n += hypot(cs[(c0 + dir * (i + 1) + 8) % 4][0] - cs[(c0 + dir * i + 8) % 4][0], cs[(c0 + dir * (i + 1) + 8) % 4][1] - cs[(c0 + dir * i + 8) % 4][1]); return n; }

// base: H V D C A M R G; want: 'd' xuống / 'u' lên (cho V, D). Trả { kind, len, rtl, lh, make?, track?, warp?, tw? }
//   lh: nửa bề rộng chỗ trống hai bên đường (cho kiểu bay lượn qua lại)
//   make(y|x): dựng đường ngang/dọc khi đã biết độ cao/cột
//   warp(s): đổi vị trí theo đường (cho chỗ dừng ngó); tw(u): đổi nhịp thời gian (cho đoạn vọt cuối)
export function routeFor(base, want, env, rv) {
  const { W, H, w, h } = env, aw = W - w, ah = H - h, rd = !!env.reading, tier = env.tier || 0, X = env.ext || 0; // X: đoạn thừa ngoài mép, để kiểu lượn qua lại ngoằn ngoèo xong ngoài màn hình
  if (base === 'H') {
    const dir = rv('side') < 0.5 ? 1 : -1;
    return { kind: 'H', len: W + 2 * w + 2 * X, rtl: dir < 0, lh: min(ah / 2 - 8, 190), make: y => track(dir > 0 ? [[-w - X, y], [W + w + X, y]] : [[W + X, y], [-2 * w - X, y]]) };
  }
  if (base === 'V') {
    const dir = want === 'd' ? 1 : want === 'u' ? -1 : rv('side') < 0.5 ? 1 : -1;
    return { kind: 'V', vert: true, len: H + 2 * h + 2 * X, rtl: rv('face') < 0.5, lh: min(aw / 2 - 8, 190), make: x => track(dir > 0 ? [[x, -h - X], [x, H + h + X]] : [[x, H + X], [x, -2 * h - X]]) };
  }
  if (base === 'D') {
    const all = [[[-w - X, -h - X], [W + X, H + X]], [[W + X, -h - X], [-w - X, H + X]], [[-w - X, H + X], [W + X, -h - X]], [[W + X, H + X], [-w - X, -h - X]]];
    const ok = all.filter(([a, b]) => want === 'd' ? b[1] > a[1] : want === 'u' ? b[1] < a[1] : true);
    const [a, b] = ok[floor(rv('diag') * ok.length) % ok.length];
    return { kind: 'D', len: hypot(b[0] - a[0], b[1] - a[1]), rtl: b[0] < a[0], lh: 110, track: track([a, b]) };
  }
  const edgePt = (e, f) => e === 'L' ? [-w - X, f * ah] : e === 'R' ? [W + X, f * ah] : e === 'T' ? [f * aw, -h - X] : [f * aw, H + X];
  if (base === 'C') {
    const a = 'LRTB'[floor(rv('a') * 4) % 4], horiz = a === 'L' || a === 'R';
    const b = (horiz ? 'TB' : 'LR')[rv('b') < 0.5 ? 0 : 1];
    // sát rìa (đang đọc): cắt qua góc giữa hai mép; bình thường: ở chỗ nào cũng được
    const nearZero = (zero, r) => (zero ? 0.15 + 0.3 * r : 0.55 + 0.3 * r);
    const fs = rd ? nearZero(horiz ? b === 'T' : b === 'L', rv('fs')) : 0.12 + 0.76 * rv('fs');
    const fe = rd ? nearZero(horiz ? a === 'L' : a === 'T', rv('fe')) : 0.12 + 0.76 * rv('fe');
    const S = edgePt(a, fs), E = edgePt(b, fe), Cp = horiz ? [E[0], S[1]] : [S[0], E[1]];
    const tr = track(bez(S, Cp, E, 120)); return { kind: 'C', len: tr.len, rtl: E[0] < S[0], lh: rd ? 50 : 110, track: tr };
  }
  if (base === 'A') {
    const horiz = rv('ax') < 0.65, rev = rv('rev') < 0.5;
    let S, E, Cp;
    const lo = rd ? 0.04 : 0.15, span = rd ? 0.14 : 0.7;
    const f1 = lo + span * rv('f1'), f2 = lo + span * rv('f2'), bulge = rd ? (rv('bu') < 0.5 ? 0.04 + 0.1 * rv('b2') : 0.86 - 0.1 * rv('b2')) : (rv('bu') < 0.5 ? 0.08 + 0.2 * rv('b2') : 0.72 + 0.2 * rv('b2'));
    if (horiz) { S = [-w - X, f1 * ah]; E = [W + X, f2 * ah]; Cp = [(S[0] + E[0]) / 2, 2 * bulge * ah - (S[1] + E[1]) / 2]; if (rev) [S, E] = [E, S]; }
    else { S = [f1 * aw, -h - X]; E = [f2 * aw, H + X]; Cp = [2 * bulge * aw - (S[0] + E[0]) / 2, (S[1] + E[1]) / 2]; if (rev) [S, E] = [E, S]; }
    const ax = horiz ? 1 : 0, hi = horiz ? ah : aw; // nén độ cong đến khi cả đường nằm trong màn hình theo chiều ngang của cung
    for (let i = 0; i < 16; i++) {
      const t0 = S[ax] - Cp[ax], den = S[ax] - 2 * Cp[ax] + E[ax], tt = den ? clamp(t0 / den, 0, 1) : 0;
      const ext = (1 - tt) * (1 - tt) * S[ax] + 2 * tt * (1 - tt) * Cp[ax] + tt * tt * E[ax];
      if (ext >= 0 && ext <= hi) break;
      const m = (S[ax] + E[ax]) / 2; Cp[ax] = m + (Cp[ax] - m) * 0.85;
    }
    const tr = track(bez(S, Cp, E, 120)); return { kind: 'A', len: tr.len, rtl: E[0] < S[0] || (E[0] === S[0] && rv('face') < 0.5), lh: rd ? 50 : 110, track: tr };
  }
  if (base === 'M') {
    const a = 'LRTB'[floor(rv('a') * 4) % 4], opp = { L: 'R', R: 'L', T: 'B', B: 'T' }[a];
    const others = 'LRTB'.split('').filter(e => e !== a), b = rv('opp') < 0.45 ? opp : others[floor(rv('b') * 3) % 3];
    const S = edgePt(a, 0.15 + 0.7 * rv('fs')), E = edgePt(b, 0.15 + 0.7 * rv('fe')), Pc = [aw * (0.3 + 0.4 * rv('cx')), ah * (0.3 + 0.4 * rv('cy'))];
    const tr = track(rounded([S, Pc, E], 90)), sm = tr.near(Pc), L = tr.len;
    // thời gian tuyến tính của kiểu bay → dừng giữa chừng ở Pc
    return { kind: 'M', len: L, rtl: E[0] < S[0], lh: 100, track: tr, warp: s => (s <= L / 2 ? s * 2 * sm / L : sm + (s - L / 2) * 2 * (L - sm) / L) };
  }
  if (base === 'R' || base === 'G') {
    const dir = rv('cw') < 0.5 ? 1 : -1, c0 = floor(rv('c0') * 4) % 4, grand = base === 'G';
    const E0 = max(w, h) + 30, sMax = grand ? 3 : 4;
    let m = grand ? 30 : 30, cs = ring(aw, ah, m);
    const cx = (i) => cs[((c0 + dir * i) % 4 + 4) % 4];
    let s = 2;
    if (grand) {
      while (m < min(aw, ah) * 0.3 && sideLen(cs, c0, dir, 3) + hypot(W, H) * 0.6 > CAP) { m += 20; cs = ring(aw, ah, m); }
      s = 3;
    } else {
      const fits = [2, 3, 4].filter(k => k <= sMax && sideLen(cs, c0, dir, k) <= CAP);
      if (!fits.length) fits.push(2);
      s = rd || tier ? fits.at(-1) : fits[floor(rv('sides') * fits.length) % fits.length];
    }
    const side = [Math.min(aw, ah)];
    const d0 = unit([cx(1)[0] - cx(0)[0], cx(1)[1] - cx(0)[1]]), c00 = cx(0);
    const Wstart = [c00[0] - d0[0] * (E0 + m), c00[1] - d0[1] * (E0 + m)];
    const poly = [Wstart];
    for (let i = 1; i < s; i++) poly.push(cx(i));
    if (grand) {
      const c3 = cx(3), Pc = [aw / 2, ah / 2], dd = unit([Pc[0] - c3[0], Pc[1] - c3[1]]);
      poly.push(c3, exitRay(c3, dd, env));
    } else {
      const last = unit([cx(s)[0] - cx(s - 1)[0], cx(s)[1] - cx(s - 1)[1]]);
      poly.push(exitRay(cx(s), last, env));
    }
    const tr = track(rounded(poly, min(80, 0.3 * min(aw, ah) / 1.2, side[0] * 0.3)), 480), L = tr.len;
    const o = { kind: base, len: L, rtl: tr.at(L)[0] < tr.at(0)[0] || (abs(tr.at(L)[0] - tr.at(0)[0]) < 1 && rv('face') < 0.5), lh: grand ? 30 : 26, track: tr };
    if (grand) { // vòng quanh chậm đều, rồi vọt vào giữa càng lúc càng nhanh
      const fr = clamp(tr.near(cx(3)) / L, 0.5, 0.95), tr0 = 0.72;
      o.tw = u => (u <= tr0 ? fr * u / tr0 : fr + (1 - fr) * ((u - tr0) / (1 - tr0)) ** 1.6);
    }
    return o;
  }
  throw new Error('lộ trình lạ: ' + base);
}
