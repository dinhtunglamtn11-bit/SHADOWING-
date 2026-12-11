// Hình đề của 36 màn câu đố (CD1-1…CD6-6) và 10 ký hiệu mật ngữ vẽ riêng. Hình chỉ bày đề, không gợi đáp án.
import { pen } from './art.js';

export const PROP_H = 110;
const W = 320, OUT = '#241f33', INK = '#8d84a0';

// 10 ký hiệu trên lưới 12×12: đoạn thẳng [x0,y0,x1,y1] và vòng tròn [cx,cy,r,đặc]
const SYM = {
  '⊕': [[[6, 1, 6, 11], [1, 6, 11, 6]], [[6, 6, 5]]],
  '◭': [[[6, 1, 11, 11], [11, 11, 1, 11], [1, 11, 6, 1], [6, 1, 6, 11], [8, 5, 8, 11], [9, 8, 9, 11]], []],
  '◍': [[[4, 2, 4, 10], [6, 1, 6, 11], [8, 2, 8, 10]], [[6, 6, 5]]],
  '⌖': [[[6, 0, 6, 12], [0, 6, 12, 6]], [[6, 6, 3]]],
  '⋈': [[[1, 2, 11, 10], [11, 10, 11, 2], [11, 2, 1, 10], [1, 10, 1, 2]], []],
  '☌': [[[8, 4, 11, 1]], [[5, 7, 4]]],
  '⬡': [[[6, 1, 11, 3], [11, 3, 11, 9], [11, 9, 6, 11], [6, 11, 1, 9], [1, 9, 1, 3], [1, 3, 6, 1]], []],
  '✦': [[[6, 0, 8, 4], [8, 4, 12, 6], [12, 6, 8, 8], [8, 8, 6, 12], [6, 12, 4, 8], [4, 8, 0, 6], [0, 6, 4, 4], [4, 4, 6, 0], [6, 3, 6, 9], [3, 6, 9, 6]], []],
  '⊞': [[[1, 1, 11, 1], [11, 1, 11, 11], [11, 11, 1, 11], [1, 11, 1, 1], [6, 1, 6, 11], [1, 6, 11, 6]], []],
  '⍝': [[[2, 11, 2, 6], [2, 6, 4, 3], [4, 3, 8, 3], [8, 3, 10, 6], [10, 6, 10, 11], [4, 11, 8, 11]], [[6, 8, 1, 1]]],
};
export const SYMBOLS = Object.keys(SYM);
export function symSvg(ch) {
  const [ls, cs] = SYM[ch];
  return `<svg class="port-sym" viewBox="-1 -1 14 14" role="img" aria-label="${ch}">${ls.map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join('')}${cs.map(([x, y, r, f]) => `<circle cx="${x}" cy="${y}" r="${r}"${f ? ' class="fill"' : ''}/>`).join('')}</svg>`;
}
export const withSyms = html => html.replace(new RegExp(`[${SYMBOLS.join('')}]`, 'g'), symSvg);

function kit(g, t) {
  const p = pen(g), { R, P, E, L } = p;
  const k = {
    ...p, g, t,
    wood() { R(0, 0, W, PROP_H, '#7f5438'); for (let y = 14; y < PROP_H; y += 18) R(0, y, W, 1, '#6a4430'); },
    night() { R(0, 0, W, PROP_H, '#1b2747'); for (let i = 0; i < 30; i++) R((i * 83) % W, (i * 31) % 60, 1, 1, '#e8ecff'); },
    paper(x, y, w, h, c = '#f4efdc') { R(x - 1, y - 1, w + 2, h + 2, '#a89a78'); R(x, y, w, h, c); },
    lines(x, y, w, n, gap = 8) { for (let i = 0; i < n; i++) R(x, y + i * gap, w - (i * 13) % 24, 2, INK); },
    torn(x, y, w, h, s = 1) { const pts = [[x, y]]; for (let i = 1; i <= 8; i++) pts.push([x + w * i / 8, y + ((i * 5 + s * 3) % 7) - 3]); pts.push([x + w, y + h]); for (let i = 7; i >= 0; i--) pts.push([x + w * i / 8, y + h + ((i * 3 + s * 7) % 6) - 3]); P(pts, '#f4efdc'); },
    text(s, x, y, size = 10, c = OUT) { g.fillStyle = c; g.font = `bold ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); },
    sym(ch, x, y, s = 1, c = OUT) { const [ls, cs] = SYM[ch]; ls.forEach(([a, b, d, e]) => L(x + a * s, y + b * s, x + d * s, y + e * s, c, 2)); cs.forEach(([cx, cy, r, f]) => { if (f) E(x + cx * s, y + cy * s, r * s, r * s, c); else for (let a = 0; a < 6.283; a += .12) R(x + (cx + Math.cos(a) * r) * s, y + (cy + Math.sin(a) * r) * s, 2, 2, c); }); },
    env(x, y, label, w = 50) { R(x - 1, y - 1, w + 2, 34, '#a89a78'); R(x, y, w, 32, '#fbf3d9'); L(x, y, x + w / 2, y + 14, '#a89a78'); L(x + w - 1, y, x + w / 2, y + 14, '#a89a78'); R(x + w - 13, y + 18, 10, 11, '#b3262e'); if (label) k.text(label, x + w / 2 - 6, y + 24, 9); },
    reel(x, y, r, spin = 1) { E(x, y, r, r, '#8d97a8'); E(x, y, r - 4, r - 4, '#5a4636'); E(x, y, r / 3, r / 3, '#c9ced6'); for (const o of [0, 2.09, 4.19]) { const a = t * spin + o; E(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, 3, 3, '#c9ced6'); } },
    person(x, y, c) { R(x - 8, y + 6, 17, 20, c); E(x, y, 8, 8, '#f6cfa6'); R(x - 8, y - 9, 17, 5, '#4a3020'); },
    chair(x, y, n) { R(x, y, 24, 6, '#8f3f35'); R(x, y - 20, 5, 22, '#8f3f35'); R(x + 2, y + 6, 4, 16, '#4a3428'); R(x + 18, y + 6, 4, 16, '#4a3428'); if (n != null) k.text(String(n), x + 12, y + 30, 11, '#fbf3d9'); },
    clock(x, y, r) { E(x, y, r + 3, r + 3, '#c9a45c'); E(x, y, r, r, '#f4efdc'); for (let i = 0; i < 12; i++) R(x + Math.sin(i / 12 * 6.283) * (r - 3), y - Math.cos(i / 12 * 6.283) * (r - 3), 2, 2, OUT); L(x, y, x, y - r * .75, OUT, 2); L(x, y, x + r * .5, y + 2, OUT, 3); },
    lamp(x, y, on) { R(x - 8, y, 17, 5, '#5d6580'); R(x - 6, y + 5, 13, 18, on ? '#ffd25e' : '#8a93a8'); R(x - 9, y + 23, 19, 6, '#5d6580'); L(x - 5, y, x, y - 8, '#5d6580'); L(x + 5, y, x, y - 8, '#5d6580'); },
    plane(x, y, c = '#e8ecee') { P([[x, y], [x + 14, y - 7], [x + 52, y - 7], [x + 66, y], [x + 52, y + 8], [x + 14, y + 8]], c); P([[x, y], [x, y - 18], [x + 16, y - 7]], '#b3262e'); P([[x + 28, y + 2], [x + 46, y + 2], [x + 32, y + 18]], '#b3262e'); },
    card(x, y, w, h, i) { k.paper(x, y, w, h); R(x + 5, y + 5, w - 10, 12, ['#8fb8d0', '#b9d3a0', '#eeb482', '#c9a8d8'][i % 4]); k.lines(x + 5, y + 24, w - 10, 3, 7); },
  };
  return k;
}

export const PROP = {
  p1: k => { k.wood(); k.torn(70, 8, 180, 94, 1); k.lines(86, 22, 148, 9, 9); },
  p2: k => { k.R(0, 0, W, PROP_H, '#c9b89a'); for (let j = 0; j < 5; j++) for (let i = 0; i < 20 - j % 2 * 3; i++) k.R(44 + i * 11 + (i % 3), 18 + j * 18 + (i % 2), 8, 3, '#fbf9ee'); k.R(276, 88, 16, 5, '#fbf9ee'); },
  p3: k => { k.wood(); k.paper(84, 20, 152, 70, '#d9c08a'); k.text('VD PIL', 160, 56, 22); k.L(84, 40, 236, 74, '#8f3f35', 2); k.L(236, 40, 84, 74, '#8f3f35', 2); },
  p4: k => { k.wood(); k.paper(60, 22, 200, 66); k.text('27 · 15 · 28', 160, 55, 22); k.R(60, 28, 200, 1, INK); k.R(60, 82, 200, 1, INK); for (let y = 30; y < 82; y += 7) k.R(256, y, 4, 3, '#7f5438'); },
  p5: k => { k.wood(); k.paper(48, 6, 224, 98); for (let i = 0; i < 6; i++) { k.R(66 + i * 34, 22, 3, 22, '#5f6684'); k.R(63 + i * 34, 18, 9, 7, '#f2c23a'); } for (let i = 0; i < 12; i++) k.text('·', 66 + i * 17, 76 + (i % 2) * 14, 20, INK); },
  p6: k => { k.wood(); [18, 122, 226].forEach((x, i) => { k.paper(x, 12 + i % 2 * 4, 76, 82); k.text(String(i + 3), x + 38, 26 + i % 2 * 4, 12); k.lines(x + 10, 42 + i % 2 * 4, 56, 5, 9); }); },
  q2: k => { k.wood(); k.paper(50, 8, 108, 94); k.paper(162, 8, 108, 94); k.R(158, 8, 4, 94, '#623c2a'); k.lines(60, 20, 88, 8, 10); k.text('..  ....  -.-', 216, 54, 14); k.L(262, 100, 292, 70, '#f0c040', 3); },
  q3: k => { k.wood(); [[26, 14, 2], [122, 8, 5], [222, 16, 1], [38, 62, 4], [134, 58, 6], [226, 64, 3]].forEach(([x, y, s]) => { k.torn(x, y, 70, 34, s); k.lines(x + 8, y + 10, 54, 3, 8); }); },
  q5: k => { k.R(0, 0, W, PROP_H, '#3a2c22'); for (let x = 0; x < W; x += 46) k.R(x, 0, 3, PROP_H, '#2a1f18'); k.paper(90, 16, 140, 78); [96, 214].forEach(x => { k.R(x, 12, 12, 10, '#e9c98a'); k.R(x, 88, 12, 10, '#e9c98a'); }); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) k.sym(SYMBOLS[(i * 3 + j) % 10], 104 + i * 20, 26 + j * 22); },
  q6: k => { k.wood(); k.R(28, 46, 84, 52, '#8a6246'); for (let i = 38; i < 72; i += 6) k.R(i, 54, 3, 34, '#4a3428'); k.E(92, 62, 9, 9, '#c9ced6'); k.E(92, 86, 5, 5, '#c9ced6'); k.clock(162, 60, 30); k.P([[222, 52], [292, 28], [292, 92], [222, 70]], '#8d97a8'); k.R(212, 52, 12, 18, '#5d6580'); },
  h1: k => { k.wood(); k.paper(40, 6, 240, 98); for (let j = 0; j < 2; j++) { for (let i = 0; i < 5; i++) k.R(56, 22 + j * 44 + i * 6, 208, 1, OUT); for (let i = 0; i < 6; i++) { const y = 24 + j * 44 + ((i * 7 + j * 3) % 5) * 5; k.E(84 + i * 32, y, 4, 3, OUT); k.R(87 + i * 32, y - 16, 2, 16, OUT); } } },
  h3: k => { k.wood(); [10, 72, 134, 196, 258].forEach((x, i) => { k.env(x, 26 + i % 2 * 26, String(i + 1)); }); },
  h5: k => { k.wood(); k.R(30, 54, 260, 20, '#9c633f'); k.R(30, 54, 260, 4, '#d19a68'); [52, 118, 184, 250].forEach(x => k.chair(x, 40)); [64, 130, 196, 262].forEach((x, i) => k.person(x - 24 + i * 8, 88, ['#4a74bd', '#8f3f35', '#4f8a6a', '#7d5a9c'][i])); },
  h6: k => { k.R(0, 0, W, PROP_H, '#5a3a28'); k.R(40, 10, 240, 46, '#9c633f'); [52, 112, 172, 232].forEach((x, i) => { k.R(x, 66, 30, 14, '#8f3f35'); k.text(String(i + 1), x + 15, 96, 13, '#fbf3d9'); }); k.R(146, 24, 30, 18, '#fbf3d9'); },
  k1: k => { k.wood(); k.reel(88, 48, 36, 0); k.reel(232, 48, 36, 0); [['Bravo November', 88], ['Mike Foxtrot Tango…', 232]].forEach(([s, x]) => { k.paper(x - 62, 90, 124, 16); k.text(s, x, 98, 9); }); },
  k2: k => { k.wood(); k.R(36, 14, 248, 86, '#5d6580'); k.reel(102, 52, 28, -2); k.reel(218, 52, 28, -2); k.L(102, 80, 218, 80, '#3d2a1c', 3); k.P([[138, 92], [152, 86], [152, 98]], '#fbf3d9'); k.P([[182, 92], [168, 86], [168, 98]], '#fbf3d9'); },
  k3: k => { k.wood(); [[20, 22], [128, 14], [232, 30], [66, 66], [180, 70]].forEach(([x, y], i) => { k.P([[x, y], [x + 70, y + (i % 2 ? 6 : -2)], [x + 66, y + 24], [x + 4, y + 22]], '#6a4a36'); for (let j = x + 8; j < x + 62; j += 10) k.R(j, y + 8, 5, 5, '#c9a45c'); k.text('ABCDE'[i], x + 36, y + 18, 9, '#fbf3d9'); }); },
  k4: k => { k.R(0, 0, W, PROP_H, '#d9e6ec'); const at = { 'Cảng': [34, 62], 'Vũng Sâu': [96, 26], 'Đồi gió': [118, 92], 'Sông': [124, 56], 'Đảo': [188, 28], 'Hải đăng': [214, 70], 'Vòng sáng': [282, 48] }; [['Cảng', 'Vũng Sâu'], ['Vũng Sâu', 'Hải đăng'], ['Cảng', 'Đồi gió'], ['Đồi gió', 'Hải đăng'], ['Đồi gió', 'Vòng sáng'], ['Cảng', 'Sông'], ['Sông', 'Đảo'], ['Sông', 'Hải đăng'], ['Cảng', 'Đảo'], ['Đảo', 'Hải đăng'], ['Hải đăng', 'Vòng sáng']].forEach(([a, b]) => k.L(...at[a], ...at[b], '#b3262e', 1)); Object.entries(at).forEach(([n, [x, y]]) => { k.E(x, y, 6, 6, OUT); k.E(x, y, 3, 3, '#ffd25e'); k.text(n, x, y + 13, 9); }); k.L(312, 14, 266, 14, '#4c7a8c', 2); k.P([[260, 14], [270, 9], [270, 19]], '#4c7a8c'); k.text('gió đông', 288, 25, 9); },
  k5: k => { k.wood(); for (let i = 0; i < 7; i++) k.card(10 + i * 44, 8 + (i % 3) * 5, 36, 52, i); k.R(14, 88, 292, 3, '#fbf3d9'); for (let i = 0; i < 7; i++) k.R(28 + i * 44, 82, 3, 15, '#fbf3d9'); },
  k6: k => { k.wood(); k.paper(20, 8, 280, 94); [114, 206].forEach(x => k.R(x, 8, 2, 94, INK)); k.L(36, 76, 70, 46, '#b3262e', 2); k.L(70, 46, 100, 56, '#b3262e', 2); k.lamp(160, 40, true); k.clock(252, 52, 22); },
  e1: k => { k.wood(); k.P([[40, 10], [280, 10], [280, 100], [40, 100]], '#f4efdc'); [[40, 10, 160, 100], [280, 10, 160, 100], [160, 10, 160, 100], [40, 56, 160, 10], [280, 56, 160, 10]].forEach(([a, b, c, d]) => k.L(a, b, c, d, '#c9bd98')); [[70, 66], [190, 40], [232, 74]].forEach(([x, y]) => k.lines(x, y, 40, 3, 7)); },
  e2: k => { k.wood(); k.paper(18, 10, 88, 90, '#e8dcb4'); k.text('Sổ cước', 62, 22, 11); k.lines(28, 36, 68, 7, 9); for (let i = 0; i < 10; i++) k.env(120 + (i % 5) * 38, 18 + (i / 5 | 0) * 46, String(i + 1), 32); },
  e3: k => { k.wood(); k.paper(40, 8, 100, 94, '#d9c3a0'); k.person(76, 40, '#4a4452'); k.E(104, 62, 6, 6, '#f6cfa6'); k.R(98, 68, 13, 12, '#fbf9ee'); k.R(52, 80, 76, 6, '#6a7f8f'); k.paper(180, 8, 100, 94); k.lines(192, 30, 76, 6, 11); k.text('↻', 160, 55, 22, '#fbf3d9'); },
  e4: k => { k.wood(); k.paper(76, 4, 168, 102, '#c9a8a0'); for (let x = 80; x < 244; x += 6) k.R(x, 4, 1, 102, 'rgba(0,0,0,.08)'); ['☌', '⊞', '⊕', '⬡', '◍', '⌖', '✦', '⌖', '⍝'].forEach((s, i) => k.sym(s, 100 + (i % 3) * 48, 14 + (i / 3 | 0) * 30, 1.6)); },
  e5: k => { k.R(0, 0, W, PROP_H, '#e8dcb4'); for (let i = 0; i < 6; i++) { const x = 30 + i * 52, y = 24 + (i % 2) * 50; if (i) k.L(x - 52, 24 + ((i - 1) % 2) * 50, x, y, '#a89a78', 1); k.E(x, y, 12, 12, '#c2674a'); k.text(String(i + 1), x, y, 11, '#fbf3d9'); } },
  e6: k => { k.night(); k.R(0, 80, W, 30, '#1d3550'); k.lamp(48, 40, true); k.R(98, 62, 52, 22, '#5a3a42'); k.P([[92, 62], [124, 40], [156, 62]], '#b3624a'); k.P([[174, 86], [196, 66], [226, 68], [240, 86]], '#2f5a44'); k.plane(244, 36); },
  m1: k => { k.night(); for (let i = 0; i < 5; i++) { const x = ((i * 90 + k.t * 5) % (W + 80)) - 60; k.E(x, 70 + (i % 2) * 16, 44, 14, 'rgba(223,230,234,.5)'); } const seq = []; ['.--.', '.-', '-..'].forEach(w => { [...w].forEach(c => seq.push([1, c === '-' ? 3 : 1], [0, 1])); seq.push([0, 3]); }); seq.push([0, 6]); let u = (k.t * 4) % seq.reduce((s, x) => s + x[1], 0), on = 0; for (const [v, d] of seq) { if (u < d) { on = v; break; } u -= d; } k.E(160, 40, on ? 11 : 4, on ? 11 : 4, on ? '#ffd25e' : '#565e7c'); if (on) k.E(160, 40, 5, 5, '#fff7d6'); },
  m2: k => PROP.h1(k),
  m3: k => { k.wood(); k.paper(10, 34, 300, 42); for (let i = 0; i < 9; i++) k.sym(SYMBOLS[(i * 7 + 2) % 10], 22 + i * 32, 48); for (let x = 16; x < 306; x += 10) { k.R(x, 38, 4, 3, INK); k.R(x, 69, 4, 3, INK); } },
  m4: k => { k.wood(); for (let i = 0; i < 5; i++) { const x = 34 + i * 63; k.paper(x - 24, 6, 48, 52); k.person(x, 24, ['#4a74bd', '#8f3f35', '#4f8a6a', '#7d5a9c', '#c9843f'][i]); k.E(x, 90, 20, 7, '#5a3a28'); } },
  m5: k => { k.wood(); for (let i = 0; i < 6; i++) k.card(10 + i * 51, 24 + (i % 2) * 8, 44, 62, i + 1); },
  m6: k => { k.wood(); [[30, 18], [130, 10], [228, 22], [58, 66], [164, 60], [244, 72]].forEach(([x, y], i) => { k.paper(x, y, 60, 28); k.R(x + 10, y + 12, 40 - i * 3 % 12, 3, INK); k.E(x - 1, y + 14, 5, 5, '#7f5438'); }); },
};
export function paintProp(cv, id, t = 0) { if (!cv || !PROP[id]) return false; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; PROP[id](kit(g, t)); return true; }
