// 11 hành động Huyền thoại khi chạm Lame. u = tiến độ 0…1, t = số giây đã chạy.
// pose(u) biến đổi thân Lame (dời / xoay / co giãn quanh hai bàn chân, alpha); back / front vẽ đạo cụ và hiệu ứng nét mượt.
import { sv, dv, ell, dot, line, poly, grad, rad, rgba, glow, spark, star5, at, alpha, loop, fade, flower, wave, ribbon, bez, glyph, seg, ease, back as pop, lerp, rnd, clamp, TAU, INK } from './kit.js';

const inOut = (u, a = 0.12, b = 0.86) => ease(seg(u, 0, a)) * (1 - ease(seg(u, b, 1))); // hiện dần lúc đầu, tắt dần lúc cuối
const HAND = '#ffd9b8';
const hand = (c, x, y, r = 1) => ell(c, x, y, r, r, HAND, INK, 0.28);
const arm = (c, x0, y0, x1, y1, col = '#e8452c') => { line(c, [x0, y0, x1, y1], INK, 1.75); line(c, [x0, y0, x1, y1], col, 1.15); hand(c, x1, y1, 0.9); };
const note = (c, x, y, s, col, a) => alpha(c, a, () => { line(c, [x + 0.55 * s, y, x + 0.55 * s, y - 2.4 * s], col, 0.3 * s); dv(c, `M${x + 0.55 * s} ${y - 2.4 * s} q${1.3 * s} ${0.2 * s} ${1.1 * s} ${1.5 * s} q${-0.2 * s} ${-0.7 * s} ${-1.1 * s} ${-0.7 * s} Z`, col, col, 0.15); ell(c, x, y, 0.72 * s, 0.55 * s, col, INK, 0.14, -0.35); });
const heart = (c, x, y, r, fill, a = 1) => alpha(c, a, () => dv(c, `M${x} ${y + r} C${x - r * 2} ${y - r * 0.2} ${x - r * 0.8} ${y - r * 1.6} ${x} ${y - r * 0.5} C${x + r * 0.8} ${y - r * 1.6} ${x + r * 2} ${y - r * 0.2} ${x} ${y + r} Z`, fill, INK, 0.2));
const page = (c, x, y, rot, s, flap, a) => alpha(c, a, () => at(c, x, y, rot, () => { c.scale(s * flap, s); sv(c, 'M-1.6 -2 Q0 -2.6 1.6 -2 L1.6 2 Q0 1.4 -1.6 2 Z', '#fff8e4', INK, 0.22); for (let i = 0; i < 4; i++) line(c, [-1, -1.1 + i * 0.8, 1, -1.1 + i * 0.8], '#9a8ac0', 0.16); }));
const balloon = (c, x, y, s, t) => at(c, x, y, wave(t, 1.6) * 0.09, () => {
  c.scale(s, s); glow(c, 0, -5, 8, '#ffd86a', 0.4);
  const d = 'M0 -10 C5 -10 6.4 -6 4.8 -3 Q3.2 -0.4 1.2 0.8 L-1.2 0.8 Q-3.2 -0.4 -4.8 -3 C-6.4 -6 -5 -10 0 -10 Z';
  sv(c, d, grad(c, -5, -10, 5, 0, '#ff6a8a', '#ffb43a', '#ffe66a'), INK, 0.35);
  sv(c, 'M0 -10 Q-3 -5 -1 0.8 M0 -10 Q3 -5 1 0.8', null, '#7a3fc0', 0.5); ell(c, -2.6, -7, 0.9, 1.7, 'rgba(255,255,255,.55)', null, 0, 0.5);
  line(c, [-1, 0.8, -1.2, 2.8], INK, 0.2); line(c, [1, 0.8, 1.2, 2.8], INK, 0.2); sv(c, 'M-1.8 2.6 L1.8 2.6 L1.4 4.6 L-1.4 4.6 Z', '#a8642a', INK, 0.28);
});
const cap = (c, x, y, rot) => at(c, x, y, rot, () => { // mũ phi công: đỉnh ở trên gốc (0,0) = chân tóc
  sv(c, 'M-6 0 Q-6.4 -4.6 0 -4.8 Q6.4 -4.6 6 0 Z', grad(c, 0, -5, 0, 0, '#3a5aa8', '#1c2a62'), INK, 0.35);
  sv(c, 'M-6 0 L6 0 L5.8 1.3 L-5.8 1.3 Z', '#14204a', INK, 0.25); line(c, [-5.6, -0.2, 5.6, -0.2], '#ffd84d', 0.45);
  sv(c, 'M-4.6 1.3 Q0 3.2 4.6 1.3 Z', '#0c1432', INK, 0.25);
  sv(c, 'M-4.4 -2.4 Q-2.4 -3.2 -1 -2.2 L-1 -1.4 Q-2.6 -1.6 -4.4 -2.4 Z M4.4 -2.4 Q2.4 -3.2 1 -2.2 L1 -1.4 Q2.6 -1.6 4.4 -2.4 Z', '#ffe27a', INK, 0.14);
  ell(c, 0, -2.2, 1.15, 1.15, '#ffd84d', INK, 0.22); glyph(c, '✈', 0, -2.15, 1.5, '#1c2a62');
});
const letters = ['한', 'あ', '中', '글', 'ア', '学', '말', 'の', '语', '꿈', 'ゆ', '爱'];

export const ACTIONS = {
  // 1. Lame ngồi đọc, trang sách lật và bay quanh
  read: {
    ms: 2200,
    pose(u) { const k = inOut(u, 0.16, 0.84); return { y: k * 1.4, sy: 1 - k * 0.1, sx: 1 + k * 0.06 }; },
    back(c, { u, t }) { const k = inOut(u); glow(c, 8, 17, 13, '#ffe6a0', 0.45 * k); for (let i = 0; i < 6; i += 2) flying(c, i, u, t); },
    front(c, { u, t }) {
      for (let i = 1; i < 6; i += 2) flying(c, i, u, t);
      const k = pop(seg(u, 0, 0.18)) * (1 - ease(seg(u, 0.86, 1))); if (k <= 0) return;
      at(c, 8, 19, wave(t, 3) * 0.02, () => {
        c.scale(k, k);
        sv(c, 'M-7.6 -2.4 Q-3.6 -3.6 0 -1.6 Q3.6 -3.6 7.6 -2.4 L7.6 3.6 Q3.6 2.4 0 4.4 Q-3.6 2.4 -7.6 3.6 Z', '#3a6ad8', INK, 0.4);
        sv(c, 'M-6.6 -2.6 Q-3.2 -3.4 0 -1.6 L0 3.4 Q-3.2 1.6 -6.6 2.6 Z M6.6 -2.6 Q3.2 -3.4 0 -1.6 L0 3.4 Q3.2 1.6 6.6 2.6 Z', '#fff8e4', INK, 0.22);
        for (let i = 0; i < 4; i++) for (const s of [-1, 1]) sv(c, `M${s * 5.6} ${-1.6 + i * 0.95} Q${s * 3} ${-2.3 + i * 0.95} ${s * 0.8} ${-0.9 + i * 0.95}`, null, '#9a8ac0', 0.18);
        const f = (t * 1.5) % 1, x = Math.cos(f * Math.PI) * 6.6, h = Math.sin(f * Math.PI) * 2.4; dv(c, `M0 -1.6 Q${x * 0.5} ${-3.4 - h} ${x} ${-2.4 - h} L${x} ${2.6 - h} Q${x * 0.5} ${1.4 - h} 0 3.4 Z`, '#fffdf2', INK, 0.2);
        hand(c, -6.8, 1.4); hand(c, 6.8, 1.4);
      });
    },
  },
  // 2. Vẩy mũ rút ra khí cầu
  magic: {
    ms: 2300,
    pose(u) { const shake = u < 0.34 ? Math.sin(u * 70) * 0.05 * ease(seg(u, 0, 0.3)) : 0; const j = Math.sin(seg(u, 0.36, 0.56) * Math.PI); return { rot: shake, y: -j * 1.6, sy: 1 + j * 0.05 }; },
    back(c, { u, t }) {
      const rise = ease(seg(u, 0.34, 0.95)); if (rise > 0) { alpha(c, 1 - ease(seg(u, 0.88, 1)), () => balloon(c, 17 + wave(t, 2) * 0.6, 17 - rise * 17, pop(seg(u, 0.34, 0.56)), t)); }
      if (u > 0.34 && u < 0.8) { const v = seg(u, 0.34, 0.8); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 2 + ease(v) * 11; star5(c, 17 + Math.cos(a) * r, 15 + Math.sin(a) * r * 0.8, 0.9 * (1 - v), ['#ffd84d', '#ff6a8a', '#5be0ff'][i % 3], null, 0, a + v * 4); } }
    },
    front(c, { u, t }) {
      const k = pop(seg(u, 0, 0.16)) * (1 - ease(seg(u, 0.86, 1))); if (k <= 0) return;
      const shake = u < 0.34 ? Math.sin(u * 60) * 0.35 : 0;
      at(c, 17.2, 17.6, shake - 0.15, () => {
        c.scale(k, k);
        sv(c, 'M-3 0 L-2.4 4.6 Q0 5.6 2.4 4.6 L3 0 Z', grad(c, -3, 0, 3, 5, '#3a2a5a', '#1b1030'), INK, 0.35); line(c, [-2.7, 1.6, 2.7, 1.6], '#e8457a', 1);
        ell(c, 0, 0, 4.4, 1.15, '#2a1c48', INK, 0.35); ell(c, 0, -0.05, 2.9, 0.62, '#0a0618', null);
      });
      hand(c, 17.6, 21.6, 1); arm(c, 12.4, 17.6, 15.4, 14 + Math.sin(u * 40) * (u < 0.34 ? 1.2 : 0), '#5a3fa0');
      at(c, 15.4, 14 + Math.sin(u * 40) * (u < 0.34 ? 1.2 : 0), -0.6 + shake, () => { line(c, [0, 0, 3.4, -2.8], INK, 0.9); line(c, [0, 0, 3.4, -2.8], '#2b2b3a', 0.55); line(c, [2.7, -2.2, 3.4, -2.8], '#fff', 0.55); glow(c, 3.4, -2.8, 2.4, '#fff3a0', 0.9); star5(c, 3.4, -2.8, 0.9, '#fff3a0', null, 0, t * 6); });
      loop(t, 8, 1.1, (v, i, a) => spark(c, 17 + (a - 0.5) * 7, 17 - v * 6, 0.55, '#fff3b0', fade(v) * k * (u > 0.2 ? 1 : 0)));
    },
  },
  // 3. Đội mũ phi công, giậm chân và chào nghiêm
  salute: {
    ms: 2200,
    pose(u) {
      const s = seg(u, 0.24, 0.5), stomp = Math.sin(s * Math.PI * 2), hit = Math.max(0, -stomp);
      const snap = u > 0.52 && u < 0.62 ? Math.sin(seg(u, 0.52, 0.62) * Math.PI) : 0;
      return { y: -Math.max(0, stomp) * 1.5, sy: 1 - hit * 0.07 + snap * 0.04, sx: 1 + hit * 0.05 };
    },
    back(c, { u }) {
      const k = inOut(u, 0.2, 0.88); at(c, 8, 13, u * 0.5, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; alpha(c, k * 0.5, () => poly(c, [0, 0, Math.cos(a - 0.09) * 17, Math.sin(a - 0.09) * 17, Math.cos(a + 0.09) * 17, Math.sin(a + 0.09) * 17], '#ffe27a', null)); } });
    },
    front(c, { u, t }) {
      const drop = seg(u, 0, 0.24), y = lerp(-6, 6.2, ease(drop)) - Math.sin(seg(u, 0.24, 0.34) * Math.PI) * 0.7;
      alpha(c, Math.min(1, drop * 3) * (1 - ease(seg(u, 0.9, 1))), () => cap(c, 8, y, (1 - ease(drop)) * -0.7));
      if (u > 0.3 && u < 0.56) { const v = seg(u, 0.3, 0.56); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ell(c, 8 + s * (4 + v * 6 + i), 24 - i * 0.6 * v, 1.2 * (1 - v), 0.8 * (1 - v), 'rgba(220,210,190,.75)', null); }
      const up = pop(seg(u, 0.5, 0.64)) * (1 - ease(seg(u, 0.88, 0.98)));
      if (up > 0.02) arm(c, 12.6, 17, lerp(13.4, 13.2, up), lerp(19, 8.4, up), '#2a3f82');
      if (u > 0.6 && u < 0.9) { const v = seg(u, 0.6, 0.9); spark(c, 14.6, 7.4, 2.6 * Math.sin(v * Math.PI), '#ffffff'); glow(c, 14.6, 7.4, 3, '#fff3a0', 0.6 * (1 - v)); }
    },
  },
  // 4. Gảy đàn, nốt bay lên
  guitar: {
    ms: 2200,
    pose(u, t) { const k = inOut(u); return { rot: Math.sin(t * 6) * 0.07 * k, y: -Math.abs(Math.sin(t * 6)) * 0.45 * k }; },
    back(c, { u, t }) {
      const k = inOut(u); glow(c, 8, 18, 14, '#c48aff', 0.35 * k);
      loop(t, 7, 1.8, (v, i, a, b) => { const s = i % 2 ? 1 : -1; note(c, 8 + s * (7 + v * 6 + Math.sin(v * 8 + i) * 1.2), 18 - v * 17, 0.9 + a * 0.5, ['#ffd84d', '#ff6aa8', '#5be0ff', '#8aff8a'][i % 4], fade(v) * k); });
    },
    front(c, { u, t }) {
      const k = pop(seg(u, 0, 0.16)) * (1 - ease(seg(u, 0.88, 1))); if (k <= 0) return;
      at(c, 8, 19.4, -0.34 + wave(t, 6) * 0.02, () => {
        c.scale(k, k);
        sv(c, 'M1 -1 L12.6 -1 L12.6 0.5 L1 0.5 Z', '#6a4324', INK, 0.28); sv(c, 'M12.4 -1.9 L15.4 -1.6 L15.2 1 L12.4 1.2 Z', '#3a2412', INK, 0.28);
        for (let i = 0; i < 3; i++) { dot(c, 13.2 + i * 0.8, -2.1, 0.3, '#dfe6ff'); dot(c, 13.2 + i * 0.8, 1.35, 0.3, '#dfe6ff'); }
        sv(c, 'M2.6 -2 C1.4 -4 -0.6 -2.6 -1.6 -2.9 C-3.4 -4.8 -7 -3.6 -7 0 C-7 3.8 -3.2 5 -1.4 3 C-0.4 2.6 1.4 3.8 2.6 1.8 C3.6 0.2 3.6 -0.6 2.6 -2 Z', rad(c, -2, 0, 6, '#ffd27a', '#e8862a', '#8a3a10'), INK, 0.4);
        ell(c, -0.8, -0.2, 1.45, 1.45, '#2a1408', '#ffe9b0', 0.35); sv(c, 'M-5.4 -1.4 L-4.4 -1.4 L-4.4 1.4 L-5.4 1.4 Z', '#3a2412', null);
        for (let i = 0; i < 4; i++) { const y = -0.75 + i * 0.36, vib = Math.sin(t * 46 + i * 2) * 0.12 * (u > 0.14 && u < 0.86 ? 1 : 0); dv(c, `M-4.9 ${y} Q-0.8 ${y + vib * 3} 12.6 ${y * 0.6 - 0.25}`, null, 'rgba(255,255,255,.85)', 0.1); }
      });
      if (u > 0.1 && u < 0.92) { const sw = Math.sin(t * 12) * 1.5; arm(c, 3.6, 16.4, 6.6 + sw * 0.3, 19.6 + sw, '#e8452c'); hand(c, 15.2, 16.6, 0.9); }
    },
  },
  // 5. Pha trà, khói uốn thành chữ
  tea: {
    ms: 2400,
    pose(u) { const k = inOut(u); return { rot: -0.04 * k * Math.sin(seg(u, 0.15, 0.45) * Math.PI), y: Math.sin(seg(u, 0.74, 0.86) * Math.PI) * 0.5 }; },
    back(c, { u }) { glow(c, 16, 19, 9, '#ffd8a0', 0.4 * inOut(u)); },
    front(c, { u, t }) {
      const k = pop(seg(u, 0, 0.14)) * (1 - ease(seg(u, 0.9, 1))); if (k <= 0) return;
      const pour = Math.sin(seg(u, 0.1, 0.5) * Math.PI);
      sv(c, 'M10 22.6 L24 22.6 L23.6 23.8 L10.4 23.8 Z', '#8a4a22', INK, 0.28);
      // chén
      at(c, 14.6, 22.6, 0, () => { c.scale(k, k); sv(c, 'M-2.4 -3 L2.4 -3 Q2.2 0 0 0 Q-2.2 0 -2.4 -3 Z', '#eaf4ff', INK, 0.3); sv(c, 'M2.2 -2.6 q1.6 0 1 1.3 q-0.4 0.6 -1.4 0.5', null, INK, 0.35); ell(c, 0, -3, 2.4, 0.6, seg(u, 0.15, 0.45) > 0.3 ? '#c98a2a' : '#b8c8e0', INK, 0.22); line(c, [-1.8, -1.7, 1.8, -1.7], '#3a6ad8', 0.3); });
      // ấm
      at(c, 21, 17.6 - pour * 1.6, -pour * 0.62, () => { c.scale(k, k); sv(c, 'M-2.6 -1 Q-3 2.8 0 3 Q3 2.8 2.6 -1 Q0 -2.6 -2.6 -1 Z', '#3a9a7a', INK, 0.35); sv(c, 'M-2.4 0 Q-4 -0.2 -5 -2 L-4.2 -2.3 Q-3.4 -1 -2.2 -1.1 Z', '#3a9a7a', INK, 0.28); sv(c, 'M2.6 -0.4 q2 0 1.5 1.6 q-0.3 0.8 -1.6 0.8', null, INK, 0.5); ell(c, 0, -2, 0.6, 0.5, '#ffd84d', INK, 0.2); ell(c, -1, 0.2, 0.5, 1.1, 'rgba(255,255,255,.45)', null, 0, 0.4); });
      if (pour > 0.45) dv(c, `M16.6 ${15.4 - pour * 0.6} Q14.6 16.4 14.6 19.6`, null, '#d99a2a', 0.45);
      // khói thành chữ
      const st = seg(u, 0.34, 0.92);
      if (st > 0) {
        for (let j = 0; j < 3; j++) { let d = `M${13.6 + j} 19`; for (let y = 1; y <= 6; y++) d += ` L${13.6 + j + Math.sin(y * 1.1 + t * 3 + j * 2) * (0.4 + y * 0.14)} ${19 - y * Math.min(1, st * 2) * 1.5}`; alpha(c, fade(st) * 0.7, () => dv(c, d, null, 'rgba(255,255,255,.85)', 0.4)); }
        ['茶', '차', 'お'].forEach((ch, i) => { const v = seg(st, i * 0.18, i * 0.18 + 0.6); if (v <= 0) return; alpha(c, fade(v), () => { const x = 12 + i * 5 + Math.sin(v * 5 + i) * 0.9, y = 13 - v * 11 - i; glow(c, x, y, 3, '#ffffff', 0.55); glyph(c, ch, x, y, 2 + v * 2.2, '#ffffff', 'rgba(90,110,170,.85)', 0.35); }); });
      }
      hand(c, 23.2, 18.2 - pour * 1.6, 0.9);
    },
  },
  // 6. Gật gù ngủ rồi giật bắn dậy
  doze: {
    ms: 2400,
    pose(u) {
      if (u < 0.66) { const k = ease(seg(u, 0, 0.6)), nod = Math.max(0, Math.sin(seg(u, 0, 0.66) * Math.PI * 4)); return { rot: 0.19 * k * (0.45 + nod * 0.55), y: k * 0.5, sy: 1 - k * 0.04 - nod * 0.03 }; }
      const v = seg(u, 0.66, 0.9), j = Math.sin(v * Math.PI); return { y: -j * 4.2, sy: 1 + j * 0.1 - Math.sin(seg(u, 0.9, 1) * Math.PI) * 0.08, sx: 1 - j * 0.07, rot: Math.sin(v * 26) * 0.05 * (1 - v) };
    },
    back(c, { u }) { alpha(c, inOut(u, 0.2, 0.66), () => { glow(c, 8, 10, 14, '#4a5ad8', 0.55); dv(c, 'M20 0 a4 4 0 1 0 3.6 6.4 a3.2 3.2 0 0 1 -3.6 -6.4 Z', '#ffe9a0', INK, 0.22); for (const [x, y] of [[-5, 2], [-2, -3], [17, -3], [23, 11]]) spark(c, x, y, 0.9, '#fff'); }); },
    front(c, { u, t }) {
      if (u < 0.68) {
        for (let i = 0; i < 3; i++) { const v = seg(u, 0.08 + i * 0.13, 0.5 + i * 0.13); if (v > 0 && v < 1) alpha(c, fade(v), () => glyph(c, 'Z', 14 + v * 5 + Math.sin(v * 6) * 0.8, 8 - v * 9, 1.8 + v * 2.2, '#dfe8ff', '#2a3a8a', 0.4)); }
        const b = 0.5 + Math.sin(t * 4) * 0.5; alpha(c, seg(u, 0.12, 0.25), () => { ell(c, 11 + b * 0.8, 12.6 + b * 0.3, 0.8 + b, 0.8 + b, 'rgba(170,220,255,.5)', 'rgba(255,255,255,.9)', 0.18); dot(c, 10.8 + b * 0.5, 12.2, 0.25 + b * 0.15, '#fff'); });
      } else {
        const v = seg(u, 0.66, 0.96); alpha(c, 1 - ease(seg(v, 0.7, 1)), () => { glyph(c, '!', 16.6, 4 - pop(seg(v, 0, 0.35)) * 2.4, 4.6, '#ffd84d', INK, 0.6); for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, r0 = 8 + v * 4; line(c, [8 + Math.cos(a) * r0, 9 + Math.sin(a) * r0, 8 + Math.cos(a) * (r0 + 2), 9 + Math.sin(a) * (r0 + 2)], '#ffe27a', 0.55); } for (const s of [-1, 1]) dv(c, `M${8 + s * 7} 8 q${s * 1.6} 0.6 ${s * 1.6} 2.4 a0.9 0.9 0 1 1 ${-s * 1.6} -0.6 Z`, '#8fd8ff', INK, 0.2); });
      }
    },
  },
  // 7. Nhảy mừng, tung mũ và pháo giấy
  party: {
    ms: 2200,
    pose(u) {
      const crouch = Math.sin(seg(u, 0, 0.18) * Math.PI), v = seg(u, 0.18, 0.62), j = Math.sin(v * Math.PI), land = Math.sin(seg(u, 0.62, 0.74) * Math.PI), v2 = Math.sin(seg(u, 0.74, 0.94) * Math.PI);
      return { y: -j * 5.4 - v2 * 2, sy: 1 - crouch * 0.12 + j * 0.06 - land * 0.1, sx: 1 + crouch * 0.09 - j * 0.04 + land * 0.08, rot: Math.sin(v * TAU) * 0.08 };
    },
    back(c, { u }) { const k = inOut(u); glow(c, 8, 12, 15, '#ffb43a', 0.3 * k); confetti(c, u, 0); },
    front(c, { u }) {
      confetti(c, u, 1);
      const v = seg(u, 0.22, 0.86); if (v > 0 && v < 1) { const h = Math.sin(v * Math.PI); at(c, 8 + v * 3 - 1.5, 3 - h * 10, v * TAU * 2, () => { sv(c, 'M-3 1.6 L0 -3.6 L3 1.6 Q0 2.8 -3 1.6 Z', grad(c, -3, -3, 3, 2, '#ff5a9a', '#7a3fc0'), INK, 0.3); line(c, [-1.6, -0.8, 1.9, -0.4], '#ffd84d', 0.5); line(c, [-2.4, 0.7, 2.6, 1], '#5be0ff', 0.5); dot(c, 0, -3.8, 0.8, '#ffd84d'); }); }
      if (u > 0.18 && u < 0.7) { const s = seg(u, 0.18, 0.7); for (const [x, sx] of [[-3, -1], [19, 1]]) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + sx * (i - 2) * 0.28, r = ease(s) * 9; alpha(c, 1 - s, () => line(c, [x + Math.cos(a) * r, 18 + Math.sin(a) * r, x + Math.cos(a) * (r + 2), 18 + Math.sin(a) * (r + 2)], ['#ffd84d', '#ff6a8a', '#5be0ff', '#8aff8a', '#c48aff'][i], 0.55)); } }
    },
  },
  // 8. Vẫy tay, tim bay theo
  wave: {
    ms: 2000,
    pose(u, t) { const k = inOut(u); return { rot: Math.sin(t * 7) * 0.05 * k - 0.03 * k, y: -Math.abs(Math.sin(t * 7)) * 0.5 * k }; },
    back(c, { u, t }) { const k = inOut(u); glow(c, 8, 14, 14, '#ff9ec4', 0.35 * k); loop(t, 5, 1.7, (v, i, a) => heart(c, -3 + a * 6 - v * 3, 20 - v * 18, 0.8 + a * 0.6, '#ff8fb8', fade(v) * k)); },
    front(c, { u, t }) {
      const k = pop(seg(u, 0, 0.18)) * (1 - ease(seg(u, 0.86, 1))); if (k <= 0.02) return;
      const a = -Math.PI / 2 + 0.55 + Math.sin(t * 10) * 0.42, x = 12.4 + Math.cos(a) * 7 * k, y = 16.6 + Math.sin(a) * 7 * k;
      arm(c, 12.4, 16.6, x, y);
      for (let i = 0; i < 3; i++) dv(c, `M${x + 2 + i * 0.9} ${y - 1.6 - i * 0.3} q${1} ${1.6 + i * 0.4} 0 ${3.2 + i * 0.7}`, null, rgba('#ffffff', (0.9 - i * 0.25) * k), 0.3);
      loop(t, 6, 1.5, (v, i, ra) => heart(c, 17 + ra * 4 + Math.sin(v * 7 + i) * 0.8, 14 - v * 14, 0.9 + ra * 0.8, i % 2 ? '#ff5a8a' : '#ff8fb8', fade(v) * k));
      glyph(c, '안녕!', -1, 4.6 - wave(t, 4) * 0.3, 2.8 * k, '#ffffff', INK, 0.55);
    },
  },
  // 9. Cực quang
  aurora: {
    ms: 2500,
    pose(u) { const k = inOut(u, 0.2, 0.82); return { y: -k * 1.2 }; },
    back(c, { u, t }) {
      const k = inOut(u, 0.22, 0.8); if (k <= 0) return;
      alpha(c, k, () => {
        c.fillStyle = rad(c, 8, 10, 22, 'rgba(14,16,58,.75)', 'rgba(14,16,58,.45)', 'rgba(14,16,58,0)'); c.fillRect(-15, -13, 46, 46);
        [['#4affb0', 2, 0], ['#5ac8ff', 6, 2.1], ['#c47aff', -2, 4.2]].forEach(([col, base, ph]) => {
          for (let x = -10; x <= 26; x += 0.9) { const y = base + Math.sin(x * 0.22 + t * 1.6 + ph) * 3 + Math.sin(x * 0.57 - t * 1.1 + ph) * 1.2, h = 7 + Math.sin(x * 0.9 + t * 3 + ph) * 2.6, edge = 1 - Math.abs(x - 8) / 19; c.fillStyle = grad(c, 0, y - h, 0, y + 3, rgba(col, 0), rgba(col, 0.55 * edge), rgba(col, 0)); c.fillRect(x, y - h, 1.15, h + 3); }
        });
        for (let i = 0; i < 16; i++) spark(c, -9 + rnd(i) * 34, -8 + rnd(i + 7) * 22, 0.3 + rnd(i + 3) * 0.6, '#ffffff', 0.5 + 0.5 * wave(t, 4, i));
      });
    },
    front(c, { u, t }) { const k = inOut(u, 0.22, 0.8); glow(c, 8, 24.5, 9, '#6affc8', 0.45 * k); const s = seg(u, 0.4, 0.62); if (s > 0 && s < 1) line(c, [22 - s * 24, -6 + s * 10, 26 - s * 24, -7.7 + s * 10], rgba('#ffffff', fade(s)), 0.35); loop(t, 10, 2, (v, i, a) => spark(c, -2 + a * 20, 24 - v * 16, 0.55, i % 2 ? '#8affd8' : '#d8b8ff', fade(v) * k)); },
  },
  // 10. Mưa chữ Hàn Nhật Trung, Lame hứng lấy
  rain: {
    ms: 2500,
    pose(u, t) { const k = inOut(u); return { x: Math.sin(u * TAU * 1.5) * 2.2 * k, rot: Math.cos(u * TAU * 1.5) * 0.07 * k, y: -Math.abs(Math.sin(t * 5)) * 0.4 * k }; },
    back(c, { u, t }) { const k = inOut(u); glow(c, 8, 6, 16, '#5a6ad8', 0.3 * k); for (let i = 0; i < 14; i++) if (i % 2) drop(c, i, u, t); },
    front(c, { u, t }) {
      for (let i = 0; i < 14; i += 2) drop(c, i, u, t);
      const k = pop(seg(u, 0, 0.16)) * (1 - ease(seg(u, 0.88, 1))), x = 8 + Math.sin(u * TAU * 1.5) * 2.2 * inOut(u);
      if (k > 0.02) { const full = Math.floor(seg(u, 0.25, 0.85) * 5);
        for (let i = 0; i < full; i++) glyph(c, letters[i * 2], x - 3.2 + i * 1.6, 15.2 - (i % 2) * 0.9, 2.3, '#fff3a0', INK, 0.45);
        at(c, x, 17.6, 0, () => { c.scale(k, k); sv(c, 'M-6 -1.4 L6 -1.4 Q5.4 3.6 0 4 Q-5.4 3.6 -6 -1.4 Z', grad(c, 0, -1.4, 0, 4, '#e8b878', '#a8642a'), INK, 0.35); ell(c, 0, -1.4, 6, 0.9, null, '#8a5426', 0.55); for (let i = -2; i <= 2; i++) line(c, [i * 2.1, -0.6, i * 1.6, 3], 'rgba(90,50,10,.45)', 0.18); hand(c, -5.6, 1.2); hand(c, 5.6, 1.2); });
      }
    },
  },
  // 11. Tan thành hạt sáng rồi hiện lại
  warp: {
    ms: 2200,
    pose(u) {
      if (u < 0.42) { const v = ease(seg(u, 0.1, 0.42)); return { sx: 1 - v * 0.75, sy: 1 + v * 0.3, alpha: 1 - v, y: -v * 1.5 }; }
      if (u < 0.56) return { alpha: 0 };
      const v = seg(u, 0.56, 0.86), e = pop(v); return { sx: 0.25 + e * 0.75, sy: 1.3 - e * 0.3, alpha: ease(seg(u, 0.56, 0.74)), y: -(1 - ease(v)) * 1.5 };
    },
    back(c, { u, t }) {
      const k = inOut(u, 0.14, 0.86);
      for (let i = 0; i < 3; i++) { const v = (t * 0.9 + i / 3) % 1; ell(c, 8, 24.4 - v * 22, 8.5 - v * 2, 1.7 - v * 0.5, null, rgba('#7ae8ff', fade(v) * k), 0.45); }
      ell(c, 8, 24.4, 9 * k, 2 * k, rad(c, 8, 24.4, 9, 'rgba(180,250,255,.9)', 'rgba(90,120,255,.35)', 'rgba(90,120,255,0)'), null);
    },
    front(c, { u, t }) {
      const k = inOut(u, 0.14, 0.86);
      alpha(c, k * 0.7, () => { c.fillStyle = grad(c, 0, -4, 0, 25, 'rgba(120,200,255,0)', 'rgba(150,235,255,.35)', 'rgba(200,250,255,.6)'); const w = 2 + 7 * Math.sin(Math.PI * seg(u, 0.1, 0.9)); c.fillRect(8 - w / 2, -4, w, 28.4); });
      // hạt: bung ra khi tan, gom lại khi hiện
      const out = u < 0.5 ? ease(seg(u, 0.12, 0.48)) : 1 - ease(seg(u, 0.52, 0.84)), vis = seg(u, 0.1, 0.18) * (1 - seg(u, 0.82, 0.9));
      for (let i = 0; i < 60; i++) { const hx = 3 + rnd(i) * 10, hy = 5 + rnd(i + 9) * 19, a = rnd(i + 5) * TAU + t * 2, r = out * (4 + rnd(i + 2) * 9), x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r * 0.6 - out * 5; alpha(c, vis, () => { if (i % 5) dot(c, x, y, 0.22 + rnd(i + 3) * 0.35, ['#ffffff', '#8aeaff', '#c4a0ff', '#ffe27a'][i % 4]); else spark(c, x, y, 1.1, '#fff'); }); }
      const fl = seg(u, 0.54, 0.72); if (fl > 0 && fl < 1) { glow(c, 8, 14, 6 + fl * 12, '#d8f8ff', 1 - fl); spark(c, 8, 14, 11 * Math.sin(fl * Math.PI), '#ffffff', 0.9); }
    },
  },
};
function flying(c, i, u, t) {
  const v = seg(u, 0.1 + i * 0.07, 0.55 + i * 0.07); if (v <= 0 || v >= 1) return;
  const s = i % 2 ? 1 : -1, a = v * 3.4 + i, x = 8 + s * (5 + v * 7 + Math.sin(a) * 2), y = 18 - v * 16 - Math.cos(a) * 1.6;
  page(c, x, y, Math.sin(a * 1.6) * 0.6, 1.25, 0.35 + Math.abs(Math.cos(t * 8 + i)) * 0.65, fade(v));
}
function confetti(c, u, front) {
  const v = seg(u, 0.2, 1); if (v <= 0) return;
  for (let i = front; i < 46; i += 2) {
    const a = -Math.PI / 2 + (rnd(i) - 0.5) * 2.6, sp = 12 + rnd(i + 8) * 14, x = 8 + Math.cos(a) * sp * v, y = 12 + Math.sin(a) * sp * v + 22 * v * v;
    alpha(c, 1 - ease(seg(v, 0.7, 1)), () => at(c, x, y, v * 12 + i, () => { c.scale(1, Math.abs(Math.cos(v * 20 + i)) * 0.85 + 0.15); c.fillStyle = ['#ffd84d', '#ff6a8a', '#5be0ff', '#8aff8a', '#c48aff'][i % 5]; c.fillRect(-0.55, -0.35, 1.1, 0.7); }));
  }
}
function drop(c, i, u, t) {
  const v = seg(u, rnd(i) * 0.45, rnd(i) * 0.45 + 0.45); if (v <= 0 || v >= 1) return;
  const x = -4 + ((i * 7) % 14) * 1.75 + Math.sin(v * 5 + i) * 0.5, y = -8 + v * v * 14 + v * 12, col = ['#8fe8ff', '#ffd84d', '#ff9ec4', '#b8ffb0'][i % 4];
  alpha(c, fade(v), () => { line(c, [x, y - 4.2, x, y - 1.8], rgba(col, 0.55), 0.35); glow(c, x, y, 2.4, col, 0.45); glyph(c, letters[i % letters.length], x, y, 2.3 + rnd(i + 2), col, INK, 0.45); });
}
