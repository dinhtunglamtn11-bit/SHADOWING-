// Hình của hai mức dấu cao: mức 4 “ngọc lục bảo” (SVG), mức 5 “vé máy bay galaxy” (pixel động, vẽ bằng canvas).
import { onScreen } from './util.js';
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- mức 4: ngọc lục bảo ----------
const pt = (r, i) => `${(50 + r * Math.cos(i * 0.7854)).toFixed(1)},${(50 + r * Math.sin(i * 0.7854)).toFixed(1)}`;
const spark = (x, y, r, d) => `<path class="gtw" style="animation-delay:${d}s" fill="#fff" d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z"/>`;
export function emerald(date) {
  const ink = '#056245', d = `${date.slice(8)}·${date.slice(5, 7)}`;
  let facets = '';
  for (let i = 0; i < 8; i++) facets += `<polygon points="${pt(52, i)} ${pt(52, i + 1)} ${pt(44, i + 1)} ${pt(44, i)}" fill="${i % 2 ? '#0f8f63' : '#17b57e'}"/>`;
  return `<svg viewBox="-2 -2 104 104" aria-hidden="true">${facets}
      <polygon points="${Array.from({ length: 8 }, (_, i) => pt(44, i)).join(' ')}" fill="#e6fff4" stroke="#064d36" stroke-width="2"/>
      <text x="50" y="29" text-anchor="middle" font-size="11" fill="${ink}">★ ★ ★ ★</text>
      <path d="M15 37H85M15 63H85" stroke="${ink}" stroke-width="1.8"/>
      <text x="50" y="56" text-anchor="middle" font-size="16" font-weight="900" textLength="62" lengthAdjust="spacingAndGlyphs" fill="${ink}">ARRIVED</text>
      <text x="50" y="77" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}">${d}</text>
      ${spark(18, 16, 6, 0)}${spark(84, 82, 5, 0.9)}</svg>`;
}

// ---------- mức 5: vé máy bay galaxy ----------
const W = 84, H = 50, CY = (H - 1) / 2;
const F = {
  A: '01110 10001 10001 11111 10001 10001 10001', R: '11110 10001 10001 11110 10100 10010 10001', I: '111 010 010 010 010 010 111',
  V: '10001 10001 10001 10001 10001 01010 00100', E: '11111 10000 10000 11110 10000 10000 11111', D: '11110 10001 10001 10001 10001 10001 11110',
  0: '111 101 101 101 111', 1: '010 110 010 010 111', 2: '111 001 111 100 111', 3: '111 001 111 001 111', 4: '101 101 111 001 001',
  5: '111 100 111 001 111', 6: '111 100 111 101 111', 7: '111 001 010 010 010', 8: '111 101 111 101 111', 9: '111 101 111 001 111',
  '.': '0 0 1 0 0', '*': '00100 00100 11111 01110 01010',
};
function glyphs(s, y, gap) {
  const rows = [...s].map(c => F[c].split(' '));
  let x = Math.round((W - rows.reduce((n, r) => n + r[0].length, 0) - gap * (s.length - 1)) / 2);
  const out = [];
  for (const r of rows) { r.forEach((line, j) => [...line].forEach((b, i) => { if (b === '1') out.push([x + i, y + j]); })); x += r[0].length + gap; }
  return out;
}
const inside = (x, y) => {
  if (x < 2 || x > W - 3 || y < 1 || y > H - 2) return false;
  if (Math.hypot(x - 2, y - CY) < 6.5 || Math.hypot(x - (W - 3), y - CY) < 6.5) return false; // khuyết hai bên như cuống vé
  return !((x < 4 || x > W - 5) && (y < 3 || y > H - 4));
};
const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && inside(x, y);
const near = d => (x, y) => !at(x - d, y) || !at(x + d, y) || !at(x, y - d) || !at(x, y + d);
const edge1 = near(1), edge2 = near(3), edge3 = near(4);
const PAL = ['#0c0824', '#171040', '#26155c', '#3d1d7a', '#5b2a9e', '#8a35b8', '#c24aa8', '#ff7fb0'];
const EDGE = ['#ff8fd8', '#c9a2ff', '#7fd0ff', '#8ffff0', '#fff27a', '#ffb36b'];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const COMET = ['#ffffff', '#ffffff', '#cfeaff', '#9fd0ff', '#7fb0ff', '#6a8fe8', '#5a70c8', '#4a54a8', '#3a3c88'];
const STARS = Array.from({ length: 44 }, (_, i) => ({ x: (i * 29 + 5) % W, y: (i * 37 + 13) % H, p: (i * 1.7) % 6.28, big: i % 9 === 0 }));
const noise = (x, y) => Math.sin(x * 0.13 + y * 0.07) + Math.sin(y * 0.17 - x * 0.05 + 2) + Math.sin((x + y) * 0.09 + 4) + Math.sin(Math.hypot(x - 26, y - 34) * 0.19);

function draw(g, date, t) {
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  g.clearRect(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!at(x, y)) continue;
    if (edge1(x, y)) px(x, y, '#0c0824');
    else if (edge2(x, y)) px(x, y, EDGE[Math.floor((x + y) / 5 + t * 5) % 6]);
    else if (edge3(x, y)) px(x, y, '#0c0824');
    else px(x, y, PAL[Math.max(0, Math.min(7, Math.floor((noise(x + t * 5, y + t * 2.2) + 3) / 6 * 7 + (BAY[(y % 4) * 4 + x % 4] / 16 - 0.5) * 0.9)))]);
  }
  for (const s of STARS) {
    const b = Math.sin(t * 3 + s.p);
    if (!at(s.x, s.y) || edge3(s.x, s.y) || b < -0.3) continue;
    px(s.x, s.y, '#fff');
    if (s.big && b > 0.5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(s.x + i, s.y + j, '#fff7b0');
  }
  const u = (t * 0.45) % 1.6; // sao băng
  if (u < 1) {
    const hx = Math.round(86 - u * 96), hy = Math.round(4 + u * 40);
    COMET.forEach((c, i) => { const x = hx + i, y = hy - Math.round(i * 0.55); if (at(x, y) && !edge3(x, y)) px(x, y, c); });
  }
  for (const y of [17, 32]) for (let x = 11; x < W - 11; x += 2) px(x, y, '#c9a2ff');
  const text = [glyphs('*****', 8, 3), glyphs('ARRIVED', 21, 2), glyphs(`${date.slice(8)}.${date.slice(5, 7)}`, 36, 2)];
  for (const pts of text) for (const [x, y] of pts) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) px(x + i, y + j, '#12082e');
  ['#fff27a', '#ffffff', '#a8f0ff'].forEach((c, n) => text[n].forEach(([x, y]) => px(x, y, c)));
  const sweep = Math.floor((t * 38) % 190) - 30; // vệt sáng quét qua chữ
  for (const [x, y] of text[1]) { const w = x + y - 34 - sweep; if (w >= 0 && w < 4) px(x, y, '#ffd9f2'); }
}

export const ticket = date => `<canvas class="gx" width="${W}" height="${H}" data-gx="${date}" aria-hidden="true"></canvas>`;

// cho các vé trong khung “root” chuyển động (still: chỉ vẽ một hình); tự dừng khi vé bị gỡ khỏi trang
export function paint(root, still = false) {
  root?.querySelectorAll('canvas[data-gx]').forEach(cv => {
    if (cv.dataset.on) return;
    cv.dataset.on = '1';
    const g = cv.getContext('2d'), date = cv.dataset.gx;
    const frame = () => draw(g, date, still || off() ? 3 : performance.now() / 1000);
    frame();
    if (still || off()) return;
    const id = setInterval(() => { if (!cv.isConnected) clearInterval(id); else if (!document.hidden && onScreen(cv)) frame(); }, 80);
  });
}
