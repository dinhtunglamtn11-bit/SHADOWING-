// HOME: bộ vẽ isometric và kho hình (sinh từ home-mau/do-vat.html đã duyệt)
let g, OX = 50, OY = 66;
const P = (x, y, z = 0) => [OX + x - y, OY + (x + y) / 2 - z];
const INK = '#2a1c2e';
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const shaded = new Map(); // màu đậm nhạt được hỏi lại hàng nghìn lần mỗi khung nên nhớ sẵn
const shade = (c, k) => {
  const key = c + k; let v = shaded.get(key);
  if (v === undefined) { v = '#' + hex(c).map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))).toString(16).padStart(2, '0')).join(''); if (shaded.size > 4000) shaded.clear(); shaded.set(key, v); }
  return v;
};
function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
// tô đa giác theo từng hàng điểm ảnh, không làm mờ viền
function poly(pts, c) {
  g.fillStyle = c;
  const ys = pts.map(p => p[1]);
  g.beginPath(); // gom mọi dải của hình vào một lần tô: tô từng dải một thì một khung tốn hàng chục nghìn lệnh, máy giật
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const m = y + .5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= m && by > m) || (by <= m && ay > m)) xs.push(ax + (m - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) g.rect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
  }
  g.fill();
}
function line(a, b, c) {
  let [x, y] = a.map(Math.round); const [X, Y] = b.map(Math.round);
  const dx = Math.abs(X - x), dy = -Math.abs(Y - y), sx = x < X ? 1 : -1, sy = y < Y ? 1 : -1; let e = dx + dy;
  g.fillStyle = c; g.beginPath();
  for (;;) { g.rect(x, y, 1, 1); if (x === X && y === Y) break; const f = 2 * e; if (f >= dy) { e += dy; x += sx; } if (f <= dx) { e += dx; y += sy; } }
  g.fill();
}
const loop = (pts, c) => pts.forEach((p, i) => line(p, pts[(i + 1) % pts.length], c));
function face(pts, c, edge = shade(c, -.5)) { poly(pts, c); loop(pts, edge); }
function box(x, y, z, w, d, h, c) {
  face([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, -.08));
  face([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], shade(c, -.25));
  face([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, .14));
  line(P(x, y + d, z + h), P(x + w, y + d, z + h), shade(c, .35)); line(P(x + w, y, z + h), P(x + w, y + d, z + h), shade(c, .25));
}
// hình phẳng dán trên tường: L = tường trái (x=0), R = tường phải (y=0)
const onL = (y0, y1, z0, z1) => [P(0, y1, z0), P(0, y0, z0), P(0, y0, z1), P(0, y1, z1)];
const onR = (x0, x1, z0, z1) => [P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)];
const floorRect = (x, y, w, d, c, z = 0) => face([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], c);
function oval(x, y, z, r, c) { const pts = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return P(x + Math.cos(a) * r, y + Math.sin(a) * r, z); }); poly(pts, c); }

// ---------- khối isometric dùng chung: trụ, cầu, lá, cây trồng, thú ----------
function ell(sx, sy, rx, ry, c) { g.fillStyle = c; g.beginPath(); for (let i = -ry; i < ry; i++) { const w = Math.round(rx * Math.sqrt(1 - ((i + .5) / ry) ** 2)); g.rect(Math.round(sx) - w, Math.round(sy) + i, w * 2, 1); } g.fill(); }
// khối trụ đứng: r là bán kính trên mặt đất, mặt tròn thành elip 2:1
function cyl(x, y, z, r, h, c, top) {
  const [a, b] = P(x, y, z), rx = Math.max(1, Math.round(r * 1.41)), ry = Math.max(1, Math.round(r * .71)), H = Math.round(h);
  ell(a, b, rx + 1, ry + 1, shade(c, -.55));
  px(a - rx - 1, b - H, rx * 2 + 2, H, shade(c, -.55));
  px(a - rx, b - H, rx, H, shade(c, -.05)); px(a, b - H, rx, H, shade(c, -.28)); ell(a, b, rx, ry, shade(c, -.28));
  px(a - rx, b - H, rx, 1, shade(c, -.05));
  ell(a, b - H, rx + 1, ry + 1, shade(c, -.55)); ell(a, b - H, rx, ry, top || shade(c, .16));
}
function ball(x, y, z, r, c) {
  const [a, b] = P(x, y, z), R = Math.max(1, Math.round(r));
  ell(a, b, R + 1, R + 1, shade(c, -.55)); ell(a, b, R, R, shade(c, -.2)); ell(a - R * .15, b - R * .18, R * .78, R * .74, c);
  if (R > 2) ell(a - R * .35, b - R * .4, Math.max(1, R * .25), Math.max(1, R * .22), shade(c, .45));
}
// lá: hình thoi nằm nghiêng từ gốc ra hướng (dx, dy)
function leaf(x, y, z, dx, dy, c, lift = 3, fat = .5) {
  const pts = [P(x, y, z), P(x + dx / 2 - dy * fat / 2, y + dy / 2 + dx * fat / 2, z + lift), P(x + dx, y + dy, z + lift * .5), P(x + dx / 2 + dy * fat / 2, y + dy / 2 - dx * fat / 2, z + lift)];
  poly(pts, c); loop(pts, shade(c, -.45)); line(P(x, y, z), P(x + dx * .8, y + dy * .8, z + lift * .6), shade(c, .35));
}
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1], [.75, .75], [-.75, -.75], [.75, -.75], [-.75, .75]];
const rosette = (x, y, z, r, c, lift, n = 6, fat = .65) => [3, 5, 2, 6, 7, 0, 1, 4].slice(0, n).forEach((i, k) => leaf(x, y, z, DIRS[i][0] * r, DIRS[i][1] * r, k % 2 ? shade(c, .14) : c, lift, fat));
function star(x, y, z, s, c) { const [a, b] = P(x, y, z); px(a - 1, b - s, 2, s * 2, c); px(a - s, b - 1, s * 2, 2, c); px(a - 1, b - 1, 2, 2, '#ffffff'); }
function crop3(k, s, x, y, K = 1) {
  const u = v => v * K, G = '#4aa452', L = '#7ac85a', D = '#2f8a48';
  const at = (dx, dy) => [x + u(dx), y + u(dy)];
  const B = (dx, dy, z, r, c) => ball(...at(dx, dy), u(z), u(r), c);
  const C = (dx, dy, z, r, h, c, top) => cyl(...at(dx, dy), u(z), u(r), u(h), c, top);
  const Ro = (dx, dy, z, r, c, lift, n, fat) => rosette(...at(dx, dy), u(z), u(r), c, u(lift), n, fat);
  const Lf = (dx, dy, z, ex, ey, c, lift, fat) => leaf(...at(dx, dy), u(z), u(ex), u(ey), c, u(lift), fat);
  const bush = (h, r) => { C(0, 0, 0, .8, h * .6, D); [[-r * .6, 0, h * .55], [0, -r * .6, h * .6], [r * .5, 0, h * .6], [0, r * .5, h * .55], [0, 0, h]].forEach(([a, b, z], i) => B(a, b, z, r * (i === 4 ? 1 : .85), i % 2 ? G : D)); };
  if (!s) { C(0, 0, 0, .5, 3, D); Ro(0, 0, 3, 4, L, 1.5, 2); return; }
  const q = [0, .55, .8, 1][s];
  if (k === 'cai') { Ro(0, 0, 1, 9 * q, G, 5 * q, 8, .7); Ro(0, 0, 3 * q, 5 * q, L, 5 * q, 4); if (s === 3) { C(0, 0, 3, .7, 9, L); [[0, 0, 14], [-2, 1, 12], [2, -1, 12]].forEach(p => B(...p, 1.8, '#ffe04a')); } }
  else if (k === 'xalach') { Ro(0, 0, 1, 10 * q, '#8ed05a', 3 * q, 8, .95); Ro(0, 0, 2, 7 * q, '#aee070', 5 * q, 6, .95); if (s === 3) { B(0, 0, 7, 4.5, '#c8ee88'); Ro(0, 0, 6, 5, '#aee070', 5, 3, .9); } else B(0, 0, 3, 2 * s, '#c8ee88'); }
  else if (k === 'hanh') { if (s === 3) { B(0, 0, 4, 5, '#f4e8f4'); B(0, 0, 8, 2.5, '#d8b0e0'); } [[-2, 0, -3], [2, 0, 3], [0, -2, 0], [0, 2, 1], [1, 1, -1]].slice(0, s + 2).forEach(([a, b, lean]) => { for (let i = 0; i < 2; i++) line(P(x + u(a) + i, y + u(b), u(s === 3 ? 8 : 1)), P(x + u(a + lean) + i, y + u(b), u((s === 3 ? 8 : 1) + 13 * q)), i ? D : L); }); }
  else if (k === 'carot') { if (s > 1) { C(0, 0, 0, s === 3 ? 4 : 2.5, s === 3 ? 7 : 3, '#ff8a2a'); line(P(x - u(3), y + u(1), u(3)), P(x + u(1), y + u(3), u(3)), '#d8641a'); } const z = s === 3 ? 7 : s === 2 ? 3 : 0; [[-1, -1, -4], [1, -1, 0], [0, 1, 4], [1, 0, 2], [-1, 1, -1]].slice(0, s + 2).forEach(([a, b, lean]) => { C(a, b, z, .4, 8 * q, D); Lf(a, b, z + 8 * q, lean, a || 1, L, 4 * q, .7); }); }
  else if (k === 'khoai') { bush(9 * q, 4 * q); const n = s + 1; [[7, 3], [3, 8], [9, -3], [-2, 9]].slice(0, n).forEach(([a, b], i) => { B(a, b, 1 + s * .5, 1.5 + s * .9 - (i % 2) * .5, '#d8a866'); }); if (s === 3) B(0, 0, 13, 1.5, '#ffffff'); }
  else if (k === 'cachua' || k === 'ot' || k === 'dualeo') {
    C(4, -4, 0, .7, 18 * q, '#a87a4a');
    bush(13 * q, 5 * q);
    const c = { cachua: ['#8ac84a', '#ff8a9a', '#e8303a'], ot: ['#4a9a3a', '#ff9a2a', '#e8202a'], dualeo: ['#9ad86a', '#4aa83a', '#b8c83a'] }[k][s - 1];
    [[5, 2, 7], [-1, 6, 8], [6, -3, 12], [1, 4, 13]].slice(0, s + 1).forEach(([a, b, z]) => {
      if (k === 'cachua') B(a, b, z * q, 1.5 + s * .6, c);
      else if (k === 'ot') { C(a, b, z * q - 4, 1, 2 + s, c); B(a, b, z * q - 4, 1, c); C(a, b, z * q - 2 + s, .5, 2, D); }
      else { C(a, b, z * q - 6, .8 + s * .35, 3 + s * 2, c); B(a, b, z * q - 3 + s * 2, .8 + s * .35, c); }
    });
  }
  else if (k === 'lua') { const c = s === 3 ? '#e8c04a' : s === 2 ? '#9ac85a' : G; [[-5, -3], [0, -5], [5, -2], [-3, 2], [3, 3], [0, 0], [-6, 4], [5, 6]].forEach(([a, b], i) => { const h = 16 * q + (i % 3), lean = (i % 2 ? 2 : -2); line(P(x + u(a), y + u(b), 0), P(x + u(a + lean), y + u(b), u(h)), c); if (s > 1) { B(a + lean, b, h + 1, 1.2, s === 3 ? '#ffd860' : '#b8d870'); B(a + lean, b, h + 4, 1, s === 3 ? '#ffe890' : '#c8e890'); } }); }
  else if (k === 'ngo') { C(0, 0, 0, 1.4, 24 * q, G); [[10, 2], [-9, 3], [2, -10], [3, 10]].forEach(([a, b], i) => Lf(0, 0, (5 + i * 4) * q, a * q, b * q, i % 2 ? L : G, 4, .4)); if (s > 1) { C(3, 2, 9 * q, 2.6, s === 3 ? 10 : 6, s === 3 ? '#ffd83a' : '#e0ea90'); B(3, 2, 9 * q + (s === 3 ? 10 : 6), 2, '#ffe880'); Lf(2, 2, 9 * q, 7, 4, L, 8, .5); } if (s === 3) [[-2, 0], [0, -2], [2, 0]].forEach(([a, b]) => B(a, b, 25, 1.2, '#e8c878')); }
  else if (k === 'dau') { Ro(0, 0, 1, 10 * q, D, 3, 8, .8); Ro(0, 0, 3, 6 * q, G, 4, 4, .8); const c = ['#d8ee9a', '#ff9ab0', '#e82a4a'][s - 1]; [[7, 2], [1, 8], [8, -5], [-4, 7]].slice(0, s + 1).forEach(([a, b]) => { B(a, b, 3, 1.4 + s * .7, c); Lf(a, b, 5 + s * .6, 3, 1, L, 1, .9); }); if (s === 1) B(0, 0, 8, 1.5, '#ffffff'); }
  else if (k === 'bingo') { [[-10, 3], [3, -10], [-6, -8]].forEach(([a, b]) => Lf(0, 0, 2, a, b, G, 4, .9)); if (s === 1) { C(3, 3, 0, .6, 6, D); Ro(3, 3, 7, 6, '#ffc02a', 3, 5, .7); B(3, 3, 9, 2, '#ff9a1a'); } else { const c = s === 2 ? '#8ab84a' : '#ff8a2a', r = s === 2 ? 4.5 : 7; [[-r * .6, r * .3], [r * .6, -r * .3], [0, 0]].forEach(([a, b], i) => B(a + 2, b + 2, r, r * (i === 2 ? 1 : .82), c)); C(2, 2, r * 2 - 1, 1.2, 3, '#5a7a3a'); } }
  else if (k === 'nghetay') { [[-7, 2], [5, -5], [-3, -7], [6, 4], [0, 8]].forEach(([a, b]) => Lf(0, 0, 0, a * q, b * q, G, 9 * q, .22)); if (s > 1) [[0, 0], [5, 3], [-3, 5]].slice(0, s).forEach(([a, b]) => { C(a, b, 0, .5, 8, L); Ro(a, b, 9, 4.5, '#a870d8', 4, 6, .8); if (s === 3) [[-1.5, 0], [0, -1.5], [1.5, 1]].forEach(([e, f]) => line(P(x + u(a), y + u(b), u(10)), P(x + u(a + e), y + u(b + f), u(16)), '#e8202a')); else B(a, b, 11, 1.2, '#ffd83a'); }); }
  else if (k === 'dua') { [[-10, 2], [2, -10], [-7, -7]].forEach(([a, b]) => Lf(0, 0, 2, a * q, b * q, G, 4, .85)); const c = ['#a8d86a', '#d8e07a', '#ffd03a'][s - 1], r = [3.5, 5.5, 7.5][s - 1]; B(2, 2, r, r, c); if (s > 1) { const [a, b] = P(...at(2, 2), u(r)); for (const d of [-.5, 0, .5]) { px(a + d * u(r) - 0, b - u(r) * .75, 1, u(r) * 1.5, shade(c, .5)); px(a - u(r) * .75, b + d * u(r), u(r) * 1.5, 1, shade(c, .5)); } } C(2, 2, r * 2 - 1, .8, 3, D); }
  else if (k === 'sam') { if (s > 1) { const r = s === 3 ? 3.4 : 2.2; [[-4, 2], [3, 4]].forEach(([a, b]) => { line(P(x + u(a * .3), y + u(b * .3), u(3)), P(x + u(a * 1.7), y + u(b * 1.7), 0), '#e8c890'); line(P(x + u(a * .3) + 1, y + u(b * .3), u(3)), P(x + u(a * 1.7) + 1, y + u(b * 1.7), 0), '#d8b070'); }); C(0, 0, 0, r, s === 3 ? 9 : 5, '#f0d8a8'); } const z = s === 3 ? 9 : s === 2 ? 5 : 0; C(0, 0, z, .6, 9 * q, D); Ro(0, 0, z + 8 * q, 9 * q, G, 2, 5, .55); if (s === 3) [[0, 0, 22], [-2, 1, 20], [2, 0, 20], [0, 2, 21]].forEach(p => B(p[0], p[1], p[2], 1.6, '#e82a3a')); else if (s === 2) B(0, 0, z + 10, 1.5, '#e8606a'); }
}
// cây ăn quả: tán ghép từ nhiều khối cầu
function tree3(x, y, fruit, K = 1) {
  const u = v => v * K;
  cyl(x, y, 0, u(3.5), u(20), '#8a5a3a');
  [[-9, 3, 24, 10], [3, -9, 26, 10], [-2, -2, 36, 11], [9, 1, 26, 10], [0, 9, 25, 10], [2, 2, 30, 11]].forEach(([a, b, z, r], i) => ball(x + u(a), y + u(b), u(z), u(r), i % 2 ? '#4a9a50' : '#3f8a48'));
  [[-6, 14, 27], [13, 8, 29], [6, 15, 20], [-11, 9, 20], [14, -3, 22], [5, 7, 40]].forEach(([a, b, z]) => ball(x + u(a), y + u(b), u(z), u(2.6), fruit));
}
// thú nuôi: khối 3D nhỏ có tính độ sâu nên quay được mọi hướng; bước chân tính theo quãng đường đã đi
const BREEDS = {
  muop: ['Mèo mướp', 'meo', '#c99a5a', '#8a6030', '#f4e8d0'], tamthe: ['Mèo tam thể', 'meo', '#f8f4ee', '#e8903a', '#3a3040'],
  xiem: ['Mèo Xiêm (hiếm)', 'meo', '#f0e0c4', '#5a4036', '#f8f0e0'], xam: ['Mèo xám Anh (hiếm)', 'meo', '#9aa4b8', '#7a849a', '#d8dce8'],
  vang: ['Chó cỏ vàng', 'cho', '#e8a85a', '#b8783a', '#fff0d8'], shiba: ['Chó Shiba', 'cho', '#e8823a', '#c8621a', '#fff4e4'],
  corgi: ['Chó Corgi (hiếm)', 'cho', '#e8a040', '#c87a20', '#ffffff'], husky: ['Chó Husky (hiếm)', 'cho', '#7a8298', '#4a5268', '#ffffff'],
};
const PW = 160, PH = 140, AX = 80, AY = 104;
const petCv = document.createElement('canvas'); petCv.width = PW; petCv.height = PH;
const petG = petCv.getContext('2d');
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
function petRender(parts) {
  const img = petG.createImageData(PW, PH), D = img.data, Z = new Float32Array(PW * PH).fill(-1e9), ID = new Int16Array(PW * PH);
  const tri = (a, b, c, col, id) => {
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(PW - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(PH - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const p = ((b[1] - c[1]) * (x + .5 - c[0]) + (c[0] - b[0]) * (y + .5 - c[1])) / den;
      const q = ((c[1] - a[1]) * (x + .5 - c[0]) + (a[0] - c[0]) * (y + .5 - c[1])) / den, r = 1 - p - q;
      if (p < -.001 || q < -.001 || r < -.001) continue;
      const z = p * a[2] + q * b[2] + r * c[2], i = y * PW + x;
      if (z <= Z[i]) continue;
      Z[i] = z; ID[i] = id; D.set(col, i * 4); D[i * 4 + 3] = 255;
    }
  };
  parts.forEach((part, n) => {
    const v = part.v, base = rgb(part.c), mid = [0, 1, 2].map(k => v.reduce((s, p) => s + p[k], 0) / 8);
    for (const f of FACES) {
      const [a, b, c] = [v[f[0]], v[f[1]], v[f[3]]];
      const e = [0, 1, 2].map(k => b[k] - a[k]), h = [0, 1, 2].map(k => c[k] - a[k]);
      let N = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]];
      if (N[0] * (a[0] - mid[0]) + N[1] * (a[1] - mid[1]) + N[2] * (a[2] - mid[2]) < 0) N = N.map(k => -k);
      const len = Math.hypot(...N);
      if (len < 1e-6 || (N[0] + N[1] + N[2]) / len < .02) continue; // mặt quay đi phía khác
      const top = N[2] / len > .7, side = Math.max(0, N[0]) / (Math.abs(N[0]) + Math.abs(N[1]) + 1e-6);
      const k = top ? .13 : -(.05 + .24 * side), col = base.map(u => Math.round(k > 0 ? u + (255 - u) * k : u * (1 + k)));
      const s = f.map(i => [AX + v[i][0] - v[i][1], AY + (v[i][0] + v[i][1]) / 2 - v[i][2], v[i][0] + v[i][1] + v[i][2]]);
      tri(s[0], s[1], s[2], col, n + 1); tri(s[0], s[2], s[3], col, n + 1);
    }
  });
  // viền ngoài tối, và nét chia giữa phần trước với phần sau
  const O = new Uint8ClampedArray(D);
  for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) {
    const i = y * PW + x, near = [i - 1, i + 1, i - PW, i + PW];
    if (!ID[i]) { const j = near.find(j => ID[j]); if (j != null) { for (let k = 0; k < 3; k++) D[i * 4 + k] = O[j * 4 + k] * .4; D[i * 4 + 3] = 255; } }
    else if (near.some(j => ID[j] && ID[j] !== ID[i] && Z[j] - Z[i] > 4)) for (let k = 0; k < 3; k++) D[i * 4 + k] = O[i * 4 + k] * .68;
  }
  petG.putImageData(img, 0, 0);
}
// các phần của con vật, toạ độ riêng: u = về phía trước, v = ngang thân, z = cao
function petParts(id, o) {
  const [, kind, c, dark, light] = BREEDS[id], dog = kind === 'cho', corgi = id === 'corgi';
  const { pose = 'stand', ph = 0, t = 0, blink = false, bark = false, stage = 3, air = 0 } = o;
  const out = [], walking = pose === 'walk' || pose === 'trot', sit = pose === 'sit', lie = pose === 'lie';
  // khối 8 đỉnh: đáy có thể lệch về trước (du) để làm chân xiên
  const P8 = (u0, u1, v0, v1, z0, z1, col, du = 0, pz) => {
    const q = (u, v, z) => [u, v, z + (pz ? pz(u) : 0) + air];
    out.push({ c: col, v: [q(u0 + du, v0, z0), q(u1 + du, v0, z0), q(u1 + du, v1, z0), q(u0 + du, v1, z0), q(u0, v0, z1), q(u1, v0, z1), q(u1, v1, z1), q(u0, v1, z1)] });
  };
  const L = corgi ? 4 : 7, H = 9;
  const bob = walking ? Math.abs(Math.sin(ph * Math.PI * 2)) * (pose === 'trot' ? 1.3 : .5) : lie ? Math.sin(t * 2) * .25 : Math.sin(t * 2.6) * .2;
  const low = lie ? 0 : L + bob;
  // nhịp chân: đi bộ lần lượt sau trái, trước trái, sau phải, trước phải; chạy nước kiệu thì hai chân chéo cùng nhấc
  const S = L * (pose === 'trot' ? 2.6 : 1.7), duty = pose === 'trot' ? .5 : .7;
  const OFF = pose === 'trot' ? [0, .5, .5, 0] : [0, .75, .5, .25];
  const LEGS = [[-7, -3.6], [6, -3.6], [-7, 3.6], [6, 3.6]]; // sau trái, trước trái, sau phải, trước phải
  LEGS.forEach(([u, v], i) => {
    const hind = u < 0, sock = hind ? dark : c;
    if (lie) { if (hind) { P8(u - 1, u + 6, v * 1.45 - 2, v * 1.45 + 2, 0, 4, dark); P8(u + 4, u + 8, v * 1.45 - 1.6, v * 1.45 + 1.6, 0, 2, light); } else { P8(u, u + 8, v - 1.8, v + 1.8, 0, 3, c); P8(u + 8, u + 11, v - 1.8, v + 1.8, 0, 2.6, light); } return; }
    if (sit && hind) { P8(u - 1, u + 7, v * 1.35 - 2.2, v * 1.35 + 2.2, 0, 6, c); P8(u + 6, u + 10, v * 1.35 - 1.7, v * 1.35 + 1.7, 0, 2, light); return; }
    let du = 0, lift = 0;
    if (walking) { const p = (ph + OFF[i]) % 1; if (p < duty) du = S * duty * (.5 - p / duty); else { const q = (p - duty) / (1 - duty); du = S * duty * (-.5 + q); lift = Math.sin(Math.PI * q) * (corgi ? 1.8 : 3); } }
    P8(u - 1.7, u + 1.7, v - 1.7, v + 1.7, lift + 1.8, L + 1.5 + bob, sock, du);
    P8(u - 1.8 + du, u + 2.6 + du, v - 1.9, v + 1.9, lift, lift + 2, light);
  });
  // thân; khi ngồi thì mông hạ xuống
  const tilt = sit ? u => -Math.max(0, 9 - u) / 19 * (L - .5) : null;
  P8(-10, 9, -5.6, 5.6, low, low + H, c, 0, tilt);
  if (dog) P8(5, 9.6, -5, 5, low - .4, low + 5, light, 0, tilt);
  if (id === 'muop') [-7, -2.5, 2].forEach(u => { P8(u, u + 2.2, -5.9, 5.9, low + H - .5, low + H + .5, dark, 0, tilt); P8(u, u + 2.2, -5.9, -5.5, low + 4, low + H, dark, 0, tilt); P8(u, u + 2.2, 5.5, 5.9, low + 4, low + H, dark, 0, tilt); });
  if (id === 'tamthe') { P8(-9, -2, -5.9, 1, low + 4, low + H + .5, dark, 0, tilt); P8(1, 6, 0, 5.9, low + 3, low + H + .5, light, 0, tilt); }
  // đuôi: chó vẫy ngang, mèo dựng và đung đưa chậm; khi ngồi hay nằm thì đặt xuống đất
  const wag = dog ? Math.sin(t * (bark || walking ? 13 : 6)) * (lie ? .3 : 1.1) : Math.sin(t * 1.8) * .8;
  const nT = corgi ? 2 : dog ? 4 : 6;
  for (let i = 0; i < nT; i++) {
    const col = id === 'shiba' && i > 1 ? light : dog ? c : i > 3 ? dark : c;
    let u, v, z;
    if (sit || lie) { u = -11 - i * 1.4; v = i * 1.5 + wag * i * .2; z = .2; }
    else if (dog) { u = -10.5 - i * 1.7; v = wag * i; z = low + H - 3 + i * 2.1; }
    else { u = -11 - Math.sin(i * .55) * 3; v = wag * i * .6; z = low + H - 3 + i * 2.5; }
    P8(u - 1.6, u + 1.6, v - 1.6, v + 1.6, z, z + 3.2, col);
  }
  // đầu
  const baby = stage === 1 ? 1.2 : 1, w = 11 * baby, sniff = pose === 'sniff';
  const hu = sniff ? 9 : lie ? 8 : 5.5, hz = sniff ? 3 + Math.sin(t * 9) * .7 : lie ? (blink ? 1.5 : 4) : low + (sit ? 7 : 5.5) + (bark ? 1 : 0);
  const E = hu + 9, top = hz + w * .9;
  if (!lie && !sniff) P8(hu - 1, hu + 3, -3.5, 3.5, low + H - 3, hz + 2, c); // cổ
  if (stage >= 3) P8(hu + .2, hu + 6.5, -w / 2 - .4, w / 2 + .4, hz - 1.3, hz + .8, ['#e8485a', '#e8485a', '#ffd04a'][stage - 3]);
  P8(hu, E, -w / 2, w / 2, hz, top, c);
  if (id === 'xiem') P8(E, E + .5, -4, 4, hz, hz + w * .5, dark);
  if (dog) P8(E, E + .5, -w / 2 + .6, w / 2 - .6, hz, hz + w * .4, light);
  if (id === 'tamthe') { P8(E, E + .5, -3.5, 3.5, hz, hz + w * .45, '#ffffff'); P8(hu + 1, E + .3, .5, w / 2 + .3, top - 4, top + .3, dark); }
  if (id === 'husky') for (const s of [-1, 1]) P8(E, E + .5, s * 3 - 1.6, s * 3 + 1.6, hz + w * .68, hz + w * .8, light);
  if (dog) {
    P8(E, E + 4, -2.8, 2.8, hz + (bark ? 1.4 : 0), hz + 4.4 + (bark ? 1 : 0), light);
    P8(E + 3.4, E + 4.8, -1.5, 1.5, hz + 3 + (bark ? 1 : 0), hz + 5.2 + (bark ? 1 : 0), '#241f33');
    if (bark) { P8(E, E + 3.4, -2.4, 2.4, hz - 2.6, hz - .8, light); P8(E + 1, E + 3, -1.5, 1.5, hz - 1, hz + .4, '#ff6a86'); }
  } else {
    P8(E, E + 1.2, -3, 3, hz + .6, hz + 3.6, light);
    P8(E + .8, E + 1.8, -1, 1, hz + 2.6, hz + 4, '#ff8aa0');
  }
  const eh = blink ? .8 : 2.8;
  for (const s of [-1, 1]) {
    P8(E, E + 1, s * 3.1 - 1.1, s * 3.1 + 1.1, hz + w * .5, hz + w * .5 + eh, '#241f33');
    if (id === 'vang') { P8(hu + 1, hu + 5, s * (w / 2 + 1) - 1.1, s * (w / 2 + 1) + 1.1, top - 6, top + .5, dark); continue; }
    const v = s * (w / 2 - 1.9);
    P8(hu + 2, hu + 5, v - 1.8, v + 1.8, top, top + 2.6, dark);
    P8(hu + 2.6, hu + 4.4, v - .9, v + .9, top + 2.6, top + (dog ? 5.4 : 4.6), dark);
    P8(hu + 5, hu + 5.4, v - .9, v + .9, top, top + 2, '#ff9aae');
  }
  if (stage === 5) { P8(hu + 2, hu + 7, -3, 3, top, top + 2, '#ffd04a'); for (const v of [-2.2, 0, 2.2]) P8(hu + 3.6, hu + 5.2, v - .8, v + .8, top + 2, top + (v ? 4 : 5), '#ffe890'); }
  return out;
}
// vẽ tại điểm (x, y) trên sàn, quay theo yaw (0 = trục x, PI/2 = trục y)
function petBlit(id, x, y, K, yaw, o) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  const parts = petParts(id, o);
  for (const p of parts) p.v = p.v.map(([u, v, z]) => [K * (u * cs - v * sn), K * (u * sn + v * cs), K * z]);
  petRender(parts);
  const [a, b] = P(x, y, 0);
  g.drawImage(petCv, Math.round(a) - AX, Math.round(b) - AY);
}
function pet3(id, x, y, K = 1, sleep = false, stage = 3, o = {}) {
  petBlit(id, x, y, K, o.yaw ?? .45, { stage, ...o, pose: sleep ? 'lie' : o.pose || 'stand', blink: sleep || o.blink });
}
// ---------- hành vi: chỉ tiến theo hướng mặt đang nhìn, quay xong mới đi ----------
const makePet = (id, area, x, y, K = 1, stage = 3) => ({ id, area, x, y, tx: x, ty: y, K, stage, yaw: .5, pose: 'stand', timer: 1, dist: 0, t: 0 });
function petStep(a, dt) {
  a.t += dt; a.timer -= dt;
  const corgi = a.id === 'corgi', L = corgi ? 4 : 7;
  if (a.pose === 'walk' || a.pose === 'trot') {
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
    if (d < 2.5) {
      const r = Math.random();
      [a.pose, a.timer] = r < .25 ? ['stand', 1.2] : r < .5 ? ['sniff', 2] : r < .78 ? ['sit', 3.5] : ['lie', 5];
      return;
    }
    let diff = Math.atan2(dy, dx) - a.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const turn = Math.max(-3.2 * dt, Math.min(3.2 * dt, diff)); a.yaw += turn;
    const go = Math.abs(diff) > 1 ? 0 : Math.cos(diff), step = Math.min(d, (a.pose === 'trot' ? 30 : 13) * a.K * go * dt);
    a.x += Math.cos(a.yaw) * step; a.y += Math.sin(a.yaw) * step;
    a.dist += step + Math.abs(turn) * 5 * a.K; // quay tại chỗ cũng phải bước
  } else if (a.timer <= 0) {
    if (a.pose === 'sit' || a.pose === 'lie') { a.pose = 'stand'; a.timer = .7; return; } // đứng dậy rồi mới đi
    const A = a.area;
    a.tx = A.x0 + Math.random() * (A.x1 - A.x0); a.ty = A.y0 + Math.random() * (A.y1 - A.y0);
    a.pose = Math.random() < .25 ? 'trot' : 'walk';
  }
}
const petPhase = a => a.dist / ((a.id === 'corgi' ? 4 : 7) * (a.pose === 'trot' ? 2.6 : 1.7) * a.K);
function petDraw(a, extra = {}) {
  petBlit(a.id, a.x, a.y, a.K, a.yaw, { pose: a.pose, ph: petPhase(a) % 1, t: a.t, stage: a.stage, blink: a.pose === 'lie' && a.timer < 3.5 || a.t % 3.7 < .12, ...extra });
}
// ---------- khối đặt theo tâm ----------
const Bx = (x, y, z, w, d, h, c) => box(x - w / 2, y - d / 2, z, w, d, h, c);
const fy = (y, x0, x1, z0, z1, c) => face([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], c);
const fx = (x, y0, y1, z0, z1, c) => face([P(x, y1, z0), P(x, y0, z0), P(x, y0, z1), P(x, y1, z1)], c);
const flat = (z, w, d, c, x = 0, y = 0) => face([P(x - w / 2, y - d / 2, z), P(x + w / 2, y - d / 2, z), P(x + w / 2, y + d / 2, z), P(x - w / 2, y + d / 2, z)], c);
const legs = (w, d, h, c, z = 0, t = 3) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Bx(a * (w / 2 - t / 2), b * (d / 2 - t / 2), z, t, t, h, c); };
const sparkle = (pts, c = '#fff6a0') => pts.forEach(([x, y, z, s = 3]) => star(x, y, z, s, c));
// ---------- hình dùng lại ----------
function table(w, d, h, c, top = c) { legs(w, d, h, shade(c, -.2)); Bx(0, 0, h, w + 3, d + 3, 3, top); }
function chair(c, seat = c, back = true) { legs(18, 18, 14, c); if (back) Bx(-8, 0, 14, 3, 19, 26, c); Bx(1, 0, 14, 17, 19, 3, seat); }
function sofa(len, c, cush = shade(c, .18)) { Bx(-11, 0, 0, 8, len, 27, shade(c, -.1)); Bx(3, 0, 0, 22, len, 11, c); for (const s of [-1, 1]) Bx(1, s * (len / 2 + 2), 0, 28, 6, 17, c); for (const s of [-.5, .5]) Bx(4, s * (len / 2), 11, 18, len / 2 - 3, 4, cush); }
function cabinet(w, d, h, c, doors = 2, knob = '#ffe0a0') { Bx(0, 0, 0, w, d, h, c); for (let i = 0; i < doors; i++) { const x0 = -w / 2 + 2 + i * (w - 2) / doors; fy(d / 2, x0, x0 + (w - 2) / doors - 2, 3, h - 4, shade(c, -.12)); px(...P(x0 + (w - 2) / doors - 6, d / 2, h / 2 + 2), 3, 3, knob); } Bx(0, 0, h, w + 3, d + 3, 2, shade(c, .12)); }
function shelves(w, d, h, c, rows = 3) { Bx(0, 0, 0, w, d, h, c); for (let r = 0; r < rows; r++) { const z = 3 + r * (h - 4) / rows; fy(d / 2, -w / 2 + 3, w / 2 - 3, z, z + (h - 4) / rows - 3, shade(c, -.45)); ['#ff6a72', '#ffd04a', '#5cc0c4', '#8ad07a', '#a07ae0'].forEach((b, i) => fy(d / 2 + .5, -w / 2 + 5 + i * (w - 12) / 5, -w / 2 + 8 + i * (w - 12) / 5, z, z + 5 + (i + r) % 3 * 2, b)); } }
function pot(x, y, r, h, c) { cyl(x, y, 0, r, h, c, '#5a3a2a'); }
function lampFloor(h, shadeC, pole = '#8a6a3a') { cyl(0, 0, 0, 8, 3, pole); cyl(0, 0, 3, 1, h, pole); cyl(0, 0, h, 11, 14, shadeC, shade(shadeC, .4)); }
function frame(w, h, c, paint, stand = 8) { Bx(0, -2, 0, 3, 8, stand + 4, '#7a5036'); Bx(0, 0, stand, w, 4, h, c); fy(2, -w / 2 + 3, w / 2 - 3, stand + 3, stand + h - 3, '#fff4dc'); paint(2.5, stand + 3, h - 6, w - 6); }
function rug(w, d, a, b, round) { if (round) { for (const [r, c] of [[1, a], [.78, b], [.55, a], [.3, b]]) { const [x, y] = P(0, 0, 0); ell(x, y, w * .7 * r, w * .35 * r, c); } } else { flat(0, w, d, a); flat(1, w - 7, d - 7, b); flat(2, w - 16, d - 14, a); for (let i = -w / 2 + 2; i < w / 2; i += 5) { line(P(i, d / 2, 0), P(i, d / 2 + 4, 0), b); line(P(i, -d / 2, 0), P(i, -d / 2 - 4, 0), b); } } }
function bed(frameC, sheet, cover, w = 40, d = 32) { legs(w, d, 6, shade(frameC, -.2), 0, 4); Bx(-w / 2 + 2, 0, 0, 5, d, 26, frameC); Bx(1, 0, 6, w - 2, d, 6, frameC); Bx(1, 0, 12, w - 5, d - 3, 6, sheet); Bx(-w / 2 + 11, 0, 18, 9, d - 10, 4, '#ffffff'); Bx(7, 0, 18, w - 18, d - 2, 3, cover); Bx(w / 2 - 1, 0, 0, 4, d, 16, frameC); }
function plant(kind) {
  if (kind === 'cactus') { pot(0, 0, 9, 10, '#d98a5a'); cyl(0, 0, 10, 5, 22, '#4aa860'); ball(0, 0, 32, 7, '#4aa860'); cyl(-8, 2, 16, 2.5, 8, '#5ab870'); cyl(8, -2, 20, 2.5, 8, '#5ab870'); ball(0, 0, 40, 2.5, '#ff7a9a'); }
  else if (kind === 'vine') { pot(0, 0, 9, 12, '#e8e0f0'); rosette(0, 0, 14, 13, '#4aa860', 6, 8, .8); rosette(0, 0, 20, 8, '#6ac47c', 6, 5, .8); [[9, 9], [-4, 12], [13, -2]].forEach(([a, b]) => { line(P(a * .6, b * .6, 14), P(a, b, 2), '#3f8a48'); ball(a, b, 2, 2.5, '#5ab870'); }); }
  else { pot(0, 0, 10, 14, '#c8704a'); cyl(0, 0, 14, 2.5, 26, '#8a6a3a'); rosette(0, 0, 38, 20, '#3f9a58', 8, 8, .28); rosette(0, 0, 44, 12, '#5ab870', 8, 5, .28); }
}
function teddy(c) { ball(0, 0, 10, 10, c); ball(-6, 7, 3, 4, c); ball(7, -6, 3, 4, c); ball(1, 1, 24, 9, c); ball(-6, -1, 32, 3.5, c); ball(0, -7, 32, 3.5, c); const [a, b] = P(1, 1, 22); ell(a, b + 2, 4, 3, '#ffe0b8'); px(a - 1, b, 3, 2, INK); px(a - 5, b - 4, 2, 2, INK); px(a + 3, b - 4, 2, 2, INK); }
function star5(x, y, z, r, c) { const [a, b] = P(x, y, z); poly(Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? r * .45 : r; return [a + Math.cos(q) * R, b + Math.sin(q) * R]; }), c); }
// ---------- nội thất: [tên, giá, mức 0/1/2, hình] ----------
const scene2 = sky => (y, z, h, w) => { fy(y, -w / 2, w / 2, z, z + h, sky); face([P(-w / 2, y, z), P(w / 2, y, z), P(-w / 8, y, z + h * .65)], '#5aa66a'); px(...P(w / 4, y, z + h - 3), 3, 3, '#ffe070'); };
const catFace = (y, z, h) => { fy(y, -7, 7, z + 2, z + h - 6, '#f4a640'); for (const s of [-7, 3]) face([P(s, y, z + h - 6), P(s + 4, y, z + h - 6), P(s + 1, y, z + h - 1)], '#f4a640'); px(...P(-4, y, z + 9), 2, 2, INK); px(...P(3, y, z + 9), 2, 2, INK); };
const family = (y, z, h) => { [[-6, '#e8747a', 8], [1, '#4a78b0', 10], [6, '#ffd04a', 6]].forEach(([x, c, hh]) => { fy(y, x - 2, x + 2, z + 1, z + hh, c); px(...P(x - 1, y, z + hh + 3), 4, 3, '#ffd0a8'); }); };
const LIVING = [
  ['Ghế mềm', 165, 0, () => { legs(24, 24, 6, '#7a5036'); Bx(-9, 0, 6, 8, 24, 26, '#5a8ad0'); Bx(2, 0, 6, 20, 24, 10, '#6a9ae0'); for (const s of [-1, 1]) Bx(1, s * 13, 6, 22, 5, 16, '#5a8ad0'); }],
  ['Ghế đôn', 88, 0, () => { cyl(0, 0, 0, 3, 6, '#7a5036'); cyl(0, 0, 6, 12, 10, '#e8745a', '#f09070'); px(...P(0, 0, 16), 3, 2, '#ffd04a'); }],
  ['Ghế lười', 143, 0, () => { ball(0, 0, 10, 17, '#a07ae0'); ball(-3, -3, 22, 11, '#b090f0'); }],
  ['Sofa nhỏ', 275, 0, () => sofa(30, '#e8747a')],
  ['Bàn trà', 165, 0, () => { table(34, 24, 14, '#a8713f'); cyl(-6, 0, 17, 3, 6, '#fff4dc'); Bx(8, 2, 17, 12, 9, 2, '#5cc0c4'); }],
  ['Bàn góc', 99, 0, () => { cyl(0, 0, 0, 8, 2, '#7a5036'); cyl(0, 0, 2, 2, 22, '#7a5036'); cyl(0, 0, 24, 13, 3, '#c99a5a'); ball(0, 0, 31, 4, '#ff7a9a'); }],
  ['Thảm tròn', 110, 0, () => rug(40, 40, '#e8845a', '#f4e0b0', true)],
  ['Thảm dài', 132, 0, () => rug(52, 24, '#4a78b0', '#f4e0b0')],
  ['Đèn cây', 88, 0, () => lampFloor(36, '#ffd880')],
  ['Đèn bàn', 77, 0, () => { table(20, 20, 14, '#a8713f'); cyl(0, 0, 17, 5, 3, '#4a8a8a'); cyl(0, 0, 20, 1.5, 9, '#e9dcc4'); cyl(0, 0, 29, 9, 11, '#ffb0a0', '#ffd0c0'); }],
  ['Tranh phong cảnh', 66, 0, () => frame(34, 28, '#c99a5a', scene2('#9ad0e8'))],
  ['Tranh mèo', 66, 0, () => frame(28, 30, '#c99a5a', catFace)],
  ['Ảnh gia đình', 55, 0, () => frame(26, 22, '#f4d0a0', family)],
  ['Đồng hồ treo', 99, 0, () => { Bx(0, 0, 0, 14, 8, 3, '#7a5036'); Bx(0, 0, 3, 4, 4, 14, '#7a5036'); Bx(0, 0, 17, 24, 6, 24, '#a8713f'); fy(3, -9, 9, 20, 38, '#fff4dc'); line(P(0, 3.5, 29), P(0, 3.5, 36), INK); line(P(0, 3.5, 29), P(5, 3.5, 27), '#e2485a'); }],
  ['Rèm vải', 99, 0, () => { Bx(0, 0, 44, 44, 4, 3, '#7a5036'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) Bx(s * (19 - i * 4.5), (i % 2) * 1.5, 2, 4.5, 4, 42, i % 2 ? '#d85a74' : '#e8748c'); }],
  ['Kệ sách', 132, 0, () => shelves(28, 14, 42, '#8a5a38')],
  ['Kệ treo', 88, 0, () => { Bx(0, 0, 20, 36, 12, 3, '#a8713f'); [-11, -4].forEach((x, i) => Bx(x, 0, 23, 5, 8, 12 + i * 3, ['#5cc0c4', '#ffd04a'][i])); pot(8, 0, 1, 1, '#d98a5a'); cyl(9, 0, 23, 5, 7, '#d98a5a'); ball(9, 0, 34, 5, '#5ab870'); }],
  ['Xương rồng', 44, 0, () => plant('cactus')],
  ['Trầu bà', 66, 0, () => plant('vine')],
  ['Cau cảnh', 154, 0, () => plant('palm')],
  ['Gối tựa', 44, 0, () => { Bx(0, 0, 0, 24, 9, 22, '#ffd07a'); fy(4.5, -7, 7, 5, 17, '#e8745a'); fy(5, -3, 3, 8, 14, '#fff4dc'); }],
  ['Chăn vắt ghế', 77, 0, () => { chair('#8a5a38', '#c99a5a'); Bx(-8, 0, 28, 5, 14, 13, '#5cc0c4'); fy(7.5, -10, -6, 20, 28, '#5cc0c4'); for (let y = -5; y < 6; y += 4) line(P(-5.4, y, 29), P(-5.4, y, 40), '#fff4dc'); }],
  ['Bình hoa', 55, 0, () => { cyl(0, 0, 0, 7, 16, '#5a8ad0'); [[-4, 2, 28, '#ff7a9a'], [4, -2, 31, '#ffd04a'], [1, 5, 25, '#ffffff']].forEach(([x, y, z, c]) => { line(P(0, 0, 16), P(x, y, z), '#3f9a58'); ball(x, y, z, 4.5, c); ball(x, y, z + 1, 1.5, '#ffe070'); }); }],
  ['Nến thơm', 33, 0, () => { cyl(0, 0, 0, 12, 2, '#c99a5a'); [[-4, 0, 16], [5, -3, 11], [2, 6, 8]].forEach(([x, y, h]) => { cyl(x, y, 2, 3.5, h, '#fff0d8'); ball(x, y, h + 5, 2, '#ff9a3a'); px(...P(x, y, h + 7), 2, 3, '#ffe070'); }); }],
  ['Giỏ mây', 55, 0, () => { cyl(0, 0, 0, 13, 16, '#c99a5a', '#8a6030'); for (let z = 4; z < 16; z += 4) { const [a, b] = P(0, 0, z); for (let i = -17; i < 17; i += 5) px(a + i, b + 4, 3, 1, '#8a6030'); } ball(-3, 0, 18, 5, '#e8747a'); ball(5, 1, 18, 5, '#5cc0c4'); }],
  ['Dây đèn nháy', 121, 0, () => { for (const x of [-22, 22]) Bx(x, 0, 0, 3, 3, 34, '#7a5036'); for (let i = 0; i <= 10; i++) { const x = -22 + i * 4.4, z = 34 - Math.sin(i / 10 * Math.PI) * 12; if (i < 10) line(P(x, 0, z), P(x + 4.4, 0, 34 - Math.sin((i + 1) / 10 * Math.PI) * 12), INK); ball(x, 0, z - 3, 2, ['#ff7a9a', '#ffd86a', '#7ae0ff', '#8aff9a'][i % 4]); } }],
  ['Sofa dài', 880, 1, () => sofa(46, '#4a8a78', '#6aaa94')],
  ['Ghế bập bênh', 660, 1, () => { for (const y of [-9, 9]) { line(P(-15, y, 6), P(-6, y, 0), '#7a5036'); line(P(-6, y, 0), P(6, y, 0), '#7a5036'); line(P(6, y, 0), P(16, y, 7), '#7a5036'); for (const x of [-7, 7]) Bx(x, y, 0, 3, 3, 16, '#a8713f'); } Bx(-9, 0, 16, 3, 20, 28, '#a8713f'); Bx(0, 0, 16, 18, 20, 3, '#e8b070'); for (const y of [-10, 10]) Bx(0, y, 24, 18, 3, 3, '#a8713f'); }],
  ['TV', 1320, 1, () => { cabinet(40, 14, 14, '#8a5a38'); Bx(0, 0, 16, 8, 4, 4, '#3a3448'); Bx(0, 0, 20, 36, 5, 24, '#2a2438'); fy(2.5, -16, 16, 22, 42, '#5ac8f0'); face([P(-16, 3, 22), P(2, 3, 22), P(-8, 3, 34)], '#5ab870'); px(...P(9, 3, 37), 4, 4, '#ffe070'); }],
  ['Máy hát đĩa', 990, 1, () => { cabinet(28, 24, 16, '#a8713f'); cyl(-2, 0, 18, 10, 2, '#2a2438'); cyl(-2, 0, 20, 3, 1, '#e2485a'); line(P(11, -8, 24), P(3, -1, 21), '#d8d8e8'); poly([P(10, -10, 22), P(4, -18, 44), P(20, -8, 46)], '#ffd04a'); ball(12, -13, 45, 5, '#e8a830'); }],
  ['Đàn piano', 1650, 1, () => { Bx(-4, 0, 0, 16, 40, 36, '#2a2438'); Bx(8, 0, 14, 10, 40, 4, '#3a3448'); flat(19, 7, 36, '#f8f8ff', 9); for (let y = -15; y < 16; y += 5) flat(20, 4, 2, '#1c1828', 7.5, y); for (const y of [-18, 18]) Bx(11, y, 0, 3, 3, 14, '#2a2438'); fx(4, -10, 10, 22, 33, '#fff4dc'); }],
  ['Lò sưởi', 1650, 1, () => { Bx(0, 0, 0, 44, 16, 30, '#b8685a'); for (let z = 7; z < 30; z += 7) line(P(-22, 8, z), P(22, 8, z), '#8a4a40'); fy(8, -12, 12, 0, 22, '#241418'); [-7, -2, 3, 8].forEach((x, i) => { fy(8.5, x - 3, x + 2, 2, 8 + (i % 2) * 6, '#ff9a3a'); fy(9, x - 2, x, 2, 5 + (i % 2) * 4, '#ffe070'); }); Bx(0, 1, 30, 50, 20, 4, '#f4e8d2'); cyl(-14, 0, 34, 3, 8, '#5cc0c4'); Bx(10, 0, 34, 10, 5, 9, '#c99a5a'); }],
  ['Tủ rượu trà', 880, 1, () => { cabinet(32, 16, 20, '#7a4a32'); Bx(0, -2, 22, 30, 10, 26, '#8a5a38'); fy(3, -13, 13, 24, 46, '#bfe8f4'); line(P(-13, 3.5, 34), P(13, 3.5, 34), '#8a5a38'); [-9, -1, 7].forEach((x, i) => { fy(4, x, x + 4, 24, 31, ['#e2647a', '#5ab870', '#ffd04a'][i]); fy(4, x, x + 4, 35, 40, '#ffffff'); }); }],
  ['Thảm lông', 770, 1, () => { rug(46, 46, '#f4f0fa', '#e8e0f4', true); for (let i = 0; i < 70; i++) { const q = i * 2.4, r = Math.sqrt(i / 70) * 21; const [a, b] = P(Math.cos(q) * r, Math.sin(q) * r, 0); px(a, b - 2, 1, 3, '#ffffff'); px(a + 2, b, 1, 2, '#d8d0ec'); } }],
  ['Cửa sổ lớn', 1100, 1, () => { Bx(0, 0, 0, 46, 8, 5, '#e9d4b0'); Bx(0, 0, 5, 42, 4, 40, '#f4e8d2'); fy(2, -18, 18, 8, 42, '#8ad0f8'); fy(2.5, -18, 18, 8, 18, '#86bc62'); line(P(0, 3, 8), P(0, 3, 42), '#f4e8d2'); line(P(-18, 3, 26), P(18, 3, 26), '#f4e8d2'); px(...P(9, 3, 37), 5, 5, '#fff6a0'); }],
  ['Chuông gió pha lê', 660, 1, () => { for (const x of [-16, 16]) Bx(x, 0, 0, 3, 3, 46, '#7a5036'); Bx(0, 0, 46, 36, 3, 3, '#7a5036'); [-12, -6, 0, 6, 12].forEach((x, i) => { const z = 30 - [0, 6, 10, 6, 0][i]; line(P(x, 0, 46), P(x, 0, z), '#d8d8e8'); ball(x, 0, z, 2.5, '#a8e8f8'); ball(x, 0, z - 8, 1.8, '#ffd8f0'); }); sparkle([[10, 4, 14, 2]], '#ffffff'); }],
  ['Đèn chùm sao', 3300, 2, () => { line(P(0, 0, 58), P(0, 0, 40), INK); [[-18, 0, 26], [0, -18, 30], [18, 0, 26], [0, 18, 22]].forEach(([x, y, z]) => { line(P(0, 0, 38), P(x, y, z + 7), '#c99a5a'); star5(x, y, z, 8, '#ffe070'); }); star5(0, 0, 34, 13, '#fff0a0'); sparkle([[14, -14, 44], [-14, 12, 12]]); }],
  ['Bể cá âm tường', 5500, 2, () => { cabinet(48, 14, 14, '#5a3a2a'); Bx(0, 0, 16, 48, 12, 3, '#4a2e22'); Bx(0, 0, 19, 46, 10, 26, '#2a86b8'); fy(5, -21, 21, 19, 23, '#e8cd92'); [[-12, 32, '#ff8a3a'], [6, 38, '#ffd04a'], [12, 27, '#ff6aa0']].forEach(([x, z, c]) => { fy(5.5, x, x + 8, z, z + 4, c); face([P(x, 6, z + 2), P(x - 4, 6, z - 1), P(x - 4, 6, z + 5)], c); }); for (const x of [-18, 18]) for (let i = 0; i < 12; i += 3) px(...P(x + (i % 2), 5.5, 24 + i), 3, 3, '#4ab870'); Bx(0, 0, 45, 48, 12, 4, '#4a2e22'); sparkle([[-22, 8, 52], [22, 8, 40, 2]]); }],
  ['Cây thần kỳ', 4400, 2, () => { cyl(0, 0, 0, 13, 9, '#e8c04a', '#5a3a2a'); cyl(0, 0, 9, 3, 18, '#8a6ab8'); [[-9, 2, 30, 9, '#7ae0d0'], [8, -3, 33, 10, '#a0b0ff'], [0, 6, 31, 9, '#e09af0'], [0, 0, 43, 11, '#8ae8e0']].forEach(([x, y, z, r, c]) => ball(x, y, z, r, c)); sparkle([[-14, 8, 44], [14, 6, 30, 2], [2, 2, 58], [8, 14, 14, 2]]); }],
  ['Cửa sổ ngắm thiên hà', 5500, 2, () => { Bx(0, 0, 0, 46, 8, 5, '#ffd04a'); Bx(0, 0, 5, 42, 4, 40, '#c99a2a'); fy(2, -18, 18, 8, 42, '#1a1648'); for (let i = 0; i < 26; i++) px(...P(-17 + (i * 13) % 34, 2.5, 9 + (i * 7) % 32), i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#fff6c8'); const [a, b] = P(-4, 3, 24); ell(a, b, 8, 8, '#c870d8'); ell(a, b, 14, 3, '#ffd0f0'); ell(a, b - 3, 7, 5, '#c870d8'); sparkle([[14, 4, 36]]); }],
];
const BEDROOM = [
  ['Giường', 220, 0, () => bed('#8a5638', '#f2eef8', '#4a78b0')],
  ['Gối ôm', 66, 0, () => { for (let x = -16; x <= 16; x += 2) ball(x, 0, 9, 8, '#8ad0b0'); ball(19, 0, 9, 4, '#5aa888'); line(P(-8, 8, 9), P(-8, 0, 17), '#5aa888'); line(P(6, 8, 9), P(6, 0, 17), '#5aa888'); }],
  ['Chăn hoa', 99, 0, () => { for (let z = 0; z < 4; z++) Bx(0, 0, z * 5, 34, 26, 5, z % 2 ? '#ffd0e0' : '#ff9ab0'); [[-9, -5], [6, 4], [8, -7], [-6, 7]].forEach(([x, y]) => star(x, y, 20, 3, '#ffd04a')); }],
  ['Đèn ngủ', 88, 0, () => { cyl(0, 0, 0, 8, 3, '#4a8a8a'); cyl(0, 0, 3, 3, 10, '#e9dcc4'); cyl(0, 0, 13, 13, 17, '#ffd880', '#ffe8b0'); sparkle([[14, 8, 26, 2]]); }],
  ['Tủ đầu giường', 110, 0, () => { legs(24, 20, 4, '#7a5036'); Bx(0, 0, 4, 26, 22, 24, '#a8713f'); for (const z of [8, 18]) { fy(11, -10, 10, z, z + 8, '#b98350'); px(...P(-2, 11, z + 5), 5, 2, '#ffe0a0'); } Bx(0, 0, 28, 29, 24, 3, '#c99a5a'); }],
  ['Gương', 165, 0, () => { Bx(0, 0, 0, 22, 12, 4, '#8a5638'); Bx(0, 0, 4, 22, 4, 44, '#c99a5a'); fy(2, -8, 8, 8, 44, '#bfe8f4'); face([P(-6, 2.5, 14), P(-2, 2.5, 14), P(6, 2.5, 38), P(2, 2.5, 38)], '#eefaff'); }],
  ['Bàn trang điểm', 220, 0, () => { table(34, 18, 20, '#f4e8d2'); Bx(0, -7, 23, 22, 3, 24, '#c99a5a'); fy(-5.5, -8, 8, 26, 44, '#bfe8f4'); [[-11, 2, '#ff7a9a'], [-6, 5, '#a07ae0'], [10, 3, '#5cc0c4']].forEach(([x, y, c]) => { cyl(x, y, 23, 2.5, 7, c); cyl(x, y, 30, 1, 3, '#ffe0a0'); }); }],
  ['Thảm chân giường', 88, 0, () => rug(42, 24, '#e8748c', '#fff0d8')],
  ['Móc treo đồ', 77, 0, () => { cyl(0, 0, 0, 11, 3, '#5a3a2a'); cyl(0, 0, 3, 2, 46, '#7a5036'); for (const [x, y] of [[9, 0], [0, 9], [-9, 0]]) line(P(0, 0, 44), P(x, y, 49), '#7a5036'); Bx(0, 9, 26, 12, 6, 21, '#3a3050'); cyl(10, 0, 48, 7, 2, '#7a3ac0'); cyl(10, 0, 50, 4, 7, '#8a48d0'); }],
  ['Gấu bông', 66, 0, () => teddy('#c98a52')],
  ['Tủ lớn', 990, 1, () => { cabinet(34, 20, 46, '#8a5a38'); Bx(-6, 0, 50, 14, 14, 8, '#5cc0c4'); }],
  ['Giường tầng', 1100, 1, () => { for (const [x, y] of [[-20, -13], [20, -13], [-20, 13]]) Bx(x, y, 0, 3, 3, 46, '#c99a5a'); Bx(0, 0, 6, 38, 26, 4, '#a8713f'); Bx(0, 0, 10, 36, 24, 4, '#ff9ab0'); Bx(-12, 0, 14, 8, 18, 3, '#ffffff'); Bx(0, 0, 30, 38, 26, 4, '#a8713f'); Bx(0, 0, 34, 36, 24, 4, '#5cc0c4'); Bx(-12, 0, 38, 8, 18, 3, '#ffffff'); for (let z = 8; z < 34; z += 7) line(P(8, 14, z), P(16, 14, z), '#7a5036'); for (const x of [8, 16]) line(P(x, 14, 0), P(x, 14, 34), '#7a5036'); Bx(20, 13, 0, 3, 3, 46, '#c99a5a'); }],
  ['Giường màn voan', 1320, 1, () => { bed('#c99a5a', '#ffffff', '#f4a0c0'); for (const [x, y] of [[-20, -16], [20, -16], [-20, 16], [20, 16]]) Bx(x, y, 0, 2, 2, 48, '#e8d0b0'); flat(48, 42, 34, '#ffe8f4'); g.globalAlpha = .5; for (const x of [-18, 18]) fy(16.5, x - 4, x + 4, 14, 47, '#ffd8ec'); fx(21, -14, -6, 14, 47, '#ffd8ec'); g.globalAlpha = 1; }],
  ['Đèn chiếu sao', 770, 1, () => { cyl(0, 0, 0, 12, 8, '#3a3050'); ball(0, 0, 15, 9, '#5a6ad0'); [[-16, 0, 30], [0, -14, 40], [14, 0, 34], [4, 8, 46], [-6, -6, 52]].forEach(([x, y, z], i) => star5(x, y, z, 3 + i % 3, '#ffe890')); }],
  ['Giường mây', 4400, 2, () => { [[-16, -8], [-4, -13], [12, -10], [-18, 7], [18, 2], [-6, 13], [10, 12], [0, 0]].forEach(([x, y]) => ball(x, y, 9, 11, '#eef2ff')); Bx(0, 0, 17, 28, 20, 4, '#a8c8ff'); Bx(-10, 0, 21, 8, 15, 4, '#ffffff'); star5(16, -6, 44, 7, '#ffe070'); sparkle([[-20, 8, 36], [10, 16, 30, 2]]); }],
  ['Cửa trời đêm', 4950, 2, () => { Bx(0, 0, 0, 34, 10, 4, '#7a6ab0'); Bx(0, 0, 4, 30, 5, 36, '#c99a2a'); cyl(0, 0, 40, 1, 1, '#c99a2a'); const [a, b] = P(0, 2.5, 40); ell(a, b, 15, 12, '#c99a2a'); fy(2.5, -12, 12, 4, 40, '#1c1a50'); ell(a, b, 11, 9, '#1c1a50'); ell(a - 3, b - 1, 5, 5, '#ffe9a0'); ell(a - 1, b - 3, 4, 4, '#1c1a50'); [[6, 30], [-6, 20], [3, 14], [8, 40]].forEach(([x, z]) => px(...P(x, 3, z), 2, 2, '#fff6c8')); sparkle([[18, 6, 46], [-18, 8, 20, 2]]); }],
];
const SHOWCASE = [
  ['Khung ảnh', 66, 0, () => frame(26, 30, '#e8c04a', scene2('#ffb08a'))],
  ['Kệ gỗ', 110, 0, () => shelves(36, 12, 30, '#a8713f', 2)],
  ['Bục', 165, 0, () => { Bx(0, 0, 0, 24, 24, 24, '#e8e0f0'); Bx(0, 0, 24, 28, 28, 4, '#c99a5a'); }],
  ['Bảng ghim', 88, 0, () => { for (const x of [-16, 16]) Bx(x, 0, 0, 3, 8, 12, '#7a5036'); Bx(0, 0, 12, 40, 4, 30, '#a8713f'); fy(2, -17, 17, 15, 39, '#d8a866'); [[-14, 26, '#ffffff'], [-3, 18, '#ffd04a'], [6, 28, '#9ad8f0'], [-6, 30, '#ff9ab0']].forEach(([x, z, c]) => { fy(2.5, x, x + 9, z, z + 8, c); px(...P(x + 4, 3, z + 8), 2, 2, '#e2485a'); }); }],
  ['Giá huy chương', 132, 0, () => { for (const x of [-18, 18]) Bx(x, 0, 0, 4, 10, 40, '#7a5036'); Bx(0, 0, 36, 36, 4, 3, '#c99a5a'); [['#ffd04a', -10], ['#d8d8e8', 0], ['#d8904a', 10]].forEach(([c, x]) => { fy(1, x - 2, x + 2, 24, 37, '#e2485a'); const [a, b] = P(x, 2, 20); ell(a, b, 6, 6, INK); ell(a, b, 5, 5, c); }); }],
  ['Thảm đỏ', 99, 0, () => rug(50, 22, '#c8324a', '#ffd04a')],
  ['Đèn rọi', 110, 0, () => { cyl(0, 0, 0, 9, 3, '#3a3448'); cyl(0, 0, 3, 1.5, 28, '#3a3448'); cyl(3, 3, 30, 6, 9, '#d8d8e8', '#fff6c8'); g.globalAlpha = .3; poly([P(3, 3, 34), P(26, 6, 6), P(6, 26, 6)], '#ffe890'); g.globalAlpha = 1; }],
  ['Tủ kính', 880, 1, () => { cabinet(34, 22, 14, '#8a5a38'); ball(-7, 0, 22, 5, '#ff7a9a'); cyl(7, 0, 16, 4, 12, '#ffd04a'); g.globalAlpha = .3; Bx(0, 0, 16, 34, 22, 24, '#bfe8ff'); g.globalAlpha = 1; Bx(0, 0, 40, 36, 24, 3, '#c99a5a'); }],
  ['Bản đồ phát sáng', 990, 1, () => { for (const x of [-18, 18]) Bx(x, 0, 0, 3, 8, 12, '#7a5036'); Bx(0, 0, 12, 46, 4, 32, '#c99a5a'); fy(2, -20, 20, 15, 41, '#1c2a5a'); [[-17, 28, 11, 9], [-12, 18, 6, 9], [-2, 25, 9, 12], [8, 30, 11, 8], [12, 18, 7, 6]].forEach(([x, z, w, h]) => fy(2.5, x, x + w, z, z + h, '#4ac888')); [[-10, 34], [2, 30], [14, 34], [15, 21]].forEach(([x, z]) => px(...P(x, 3, z), 3, 3, '#ffe070')); }],
  ['Giá cúp vàng', 1100, 1, () => { cabinet(30, 16, 12, '#7a4a32'); [[-9, 8], [2, 14], [11, 6]].forEach(([x, h]) => { cyl(x, 0, 14, 3, 2, '#c8901a'); cyl(x, 0, 16, 1, h / 2, '#e8b030'); cyl(x, 0, 16 + h / 2, 4, h / 2 + 4, '#ffd04a', '#c8901a'); }); sparkle([[4, 4, 44, 2]]); }],
  ['Bục xoay ánh sáng', 3300, 2, () => { cyl(0, 0, 0, 22, 6, '#c99a5a'); cyl(0, 0, 6, 18, 6, '#ffd04a'); cyl(0, 0, 12, 13, 5, '#fff0a0'); for (let i = 0; i < 8; i++) { const q = i * .785; ball(Math.cos(q) * 20, Math.sin(q) * 20, 7, 2, '#ffffff'); } g.globalAlpha = .25; poly([P(-12, 6, 18), P(6, -12, 18), P(10, -14, 56), P(-14, 10, 56)], '#fff6c8'); g.globalAlpha = 1; star5(0, 0, 38, 10, '#ffe070'); sparkle([[14, 8, 46], [-14, -4, 34, 2]]); }],
  ['Tượng Lame', 4950, 2, () => { Bx(0, 0, 0, 28, 28, 8, '#e8e0f0'); Bx(-2, -4, 8, 8, 7, 7, '#b8862a'); Bx(-2, 4, 8, 8, 7, 7, '#b8862a'); Bx(-2, 0, 15, 12, 18, 16, '#e8b040'); Bx(-2, -11, 17, 6, 4, 13, '#e8b040'); Bx(-2, 11, 17, 6, 4, 13, '#e8b040'); Bx(-1, 0, 31, 14, 16, 13, '#ffd86a'); px(...P(6.5, -4, 38), 2, 3, INK); px(...P(6.5, 3, 37), 2, 3, INK); cyl(-1, 0, 44, 11, 2, '#c99a2a'); cyl(-1, 0, 46, 6, 7, '#e8b040'); cyl(-1, 0, 53, 3, 5, '#ffd86a'); sparkle([[14, 10, 50], [-16, 8, 26, 2]]); }],
];
const KITCHEN_DECO = [
  ['Bàn ăn', 220, 0, () => { table(36, 28, 18, '#a8713f'); flat(22, 14, 30, '#fff4dc'); cyl(-9, 0, 22, 6, 1, '#ffffff'); cyl(9, 0, 22, 6, 1, '#ffffff'); }],
  ['Ghế ăn', 88, 0, () => chair('#7a4a32', '#e8745a')],
  ['Kệ gia vị', 99, 0, () => { Bx(0, -3, 0, 40, 4, 34, '#7a4a32'); for (const z of [6, 22]) { Bx(0, 2, z, 40, 8, 2, '#a8713f'); [-14, -5, 4, 13].forEach((x, i) => { cyl(x, 2, z + 2, 2.8, 8, ['#e2485a', '#ffd04a', '#8ad07a', '#f4eee0'][(i + z) % 4]); cyl(x, 2, z + 10, 2, 2, '#5a3a2a'); }); } }],
  ['Giỏ trái cây', 55, 0, () => { cyl(0, 0, 0, 14, 9, '#c99a5a', '#8a6030'); [[-7, 0, '#e2485a'], [0, -6, '#ff9a3a'], [7, 2, '#ffd04a'], [0, 6, '#8ad07a'], [0, 0, '#e2485a']].forEach(([x, y, c], i) => ball(x, y, i === 4 ? 18 : 13, 5.5, c)); }],
  ['Đồng hồ bếp', 77, 0, () => { Bx(0, 0, 0, 12, 10, 3, '#8a8a9a'); cyl(0, 0, 3, 2, 14, '#d8d8e8'); const [a, b] = P(0, 0, 28); ell(a, b, 15, 15, INK); ell(a, b, 14, 14, '#e2647a'); ell(a, b, 10, 10, '#fff4dc'); px(a - 1, b - 8, 2, 9, INK); px(a, b - 1, 6, 2, INK); }],
  ['Khăn trải bàn', 44, 0, () => { table(32, 24, 16, '#8a5a38'); flat(20, 36, 28, '#f4f0fa'); fy(14, -18, 18, 10, 20, '#f4f0fa'); fx(18, -14, 14, 10, 20, '#e0d8ec'); for (let x = -14; x < 18; x += 8) { line(P(x, -14, 20), P(x, 14, 20), '#e2647a'); line(P(x, 14.5, 10), P(x, 14.5, 20), '#e2647a'); } }],
  ['Chậu rau thơm', 66, 0, () => { Bx(0, 0, 0, 38, 14, 11, '#d98a5a'); Bx(0, 0, 11, 34, 10, 1, '#5a3a2a'); [-12, 0, 12].forEach((x, i) => { rosette(x, 0, 14 + i % 2 * 3, 7, ['#3f9a58', '#6ac47c', '#4aa860'][i], 4, 7, .7); cyl(x, 0, 12, .7, 4, '#3f9a58'); }); }],
  ['Quầy bar', 880, 1, () => { Bx(0, 0, 0, 40, 16, 28, '#4a88b8'); Bx(0, 1, 28, 46, 22, 4, '#f4e8d2'); for (let x = -16; x < 18; x += 8) line(P(x, 8, 3), P(x, 8, 25), '#3a70a0'); cyl(-10, 0, 32, 3, 9, '#bfe8f4'); cyl(10, 0, 32, 3, 7, '#ff9ab0'); cyl(0, 17, 0, 2, 16, '#d8d8e8'); cyl(0, 17, 16, 7, 4, '#e2647a'); }],
  ['Tủ bếp gỗ', 1100, 1, () => { cabinet(44, 18, 22, '#a8713f', 3); Bx(0, -5, 34, 44, 8, 18, '#a8713f'); for (const x of [-20, -6, 8]) fy(-1, x, x + 12, 36, 50, '#bfe8f4'); }],
  ['Lò sưởi gạch bếp', 4400, 2, () => { Bx(0, 0, 0, 38, 30, 26, '#b8705a'); for (let z = 6; z < 26; z += 6) line(P(-19, 15, z), P(19, 15, z), '#8a4a40'); fy(15, -10, 10, 3, 18, '#241418'); fy(15.5, -7, -1, 4, 13, '#ff9a3a'); fy(15.5, 1, 6, 4, 10, '#ffe070'); Bx(0, 0, 26, 42, 34, 4, '#d89070'); Bx(-9, -8, 30, 12, 12, 24, '#a86050'); cyl(7, 4, 30, 9, 9, '#3a3448'); cyl(7, 4, 39, 9, 2, '#5a5468'); sparkle([[14, 14, 46], [-9, -6, 62, 2]]); }],
];
const GARDEN_DECO = [
  ['Hàng rào trắng (+1%)', 132, 0, () => { for (let x = -20; x <= 20; x += 8) { Bx(x, 0, 0, 4, 4, 22, '#f4f0e8'); ball(x, 0, 23, 2, '#f4f0e8'); } for (const z of [6, 15]) Bx(0, 2, z, 44, 2, 3, '#d8d0c0'); }],
  ['Đèn lồng vườn (+1%)', 165, 0, () => { Bx(0, 0, 0, 4, 4, 34, '#4a3a4a'); Bx(0, 0, 34, 12, 12, 13, '#ffd86a'); Bx(0, 0, 47, 16, 16, 4, '#c24a66'); Bx(0, 0, 51, 8, 8, 3, '#c24a66'); }],
  ['Bù nhìn (+2%)', 330, 0, () => { Bx(0, 0, 0, 4, 4, 22, '#7a5036'); Bx(0, 0, 20, 4, 34, 3, '#7a5036'); Bx(0, 0, 14, 10, 14, 17, '#c24a66'); Bx(0, 0, 31, 11, 12, 12, '#f0d090'); px(...P(5.5, -3, 39), 2, 2, INK); px(...P(5.5, 3, 39), 2, 2, INK); cyl(0, 0, 43, 11, 2, '#c99a3a'); cyl(0, 0, 45, 6, 7, '#d8aa4a'); }],
  ['Giếng (+3%)', 990, 1, () => { cyl(0, 0, 0, 16, 15, '#b8b8c8', '#8a8a9a'); cyl(0, 0, 15, 11, 1, '#3a78a8'); for (const [x, y] of [[-14, 0], [14, 0]]) Bx(x, y, 15, 3, 3, 26, '#7a5036'); Bx(0, 0, 41, 38, 24, 5, '#c85a5a'); Bx(0, 0, 46, 28, 14, 5, '#b84a52'); }],
  ['Tổ ong (+3%)', 1155, 1, () => { Bx(0, 0, 0, 4, 4, 10, '#7a5036'); [[12, 10], [15, 18], [13, 26], [8, 34]].forEach(([r, z], i) => cyl(0, 0, z, r, 8, i % 2 ? '#e8b040' : '#ffc850')); fy(10, -3, 3, 16, 22, INK); [[18, 4, 34], [-16, 8, 24], [4, 18, 40]].forEach(([x, y, z]) => { const [a, b] = P(x, y, z); px(a, b, 4, 3, '#ffd83a'); px(a + 1, b, 1, 3, INK); px(a + 1, b - 2, 3, 2, '#ffffff'); }); }],
  ['Vòi phun (+4%)', 1485, 1, () => { cyl(0, 0, 0, 20, 7, '#c8c8d8', '#4aa0d0'); cyl(0, 0, 7, 3, 16, '#b8b8c8'); cyl(0, 0, 23, 9, 3, '#c8c8d8', '#7ac8f0'); for (let i = 0; i < 20; i++) { const q = i * .9, v = (i % 7) / 7; px(...P(Math.cos(q) * 16 * v, Math.sin(q) * 16 * v, 28 + 30 * v - 46 * v * v), 2, 3, '#d8f4ff'); } }],
  ['Cối xay gió (+4%)', 1980, 1, () => { Bx(0, 0, 0, 22, 22, 34, '#e8dcc8'); fy(11, -5, 5, 0, 14, '#8a4a38'); Bx(0, 0, 34, 18, 18, 8, '#c85a5a'); const [a, b] = P(0, 12, 34); for (let i = 0; i < 4; i++) { const q = .5 + i * Math.PI / 2, c = Math.cos(q), s = Math.sin(q); poly([[a, b], [a + c * 24 - s * 7, b + s * 24 + c * 7], [a + c * 24, b + s * 24]], '#f4f0fa'); line([a, b], [a + c * 24, b + s * 24], '#7a5036'); } px(a - 2, b - 2, 5, 5, INK); }],
  ['Nhà kính mini (+5%)', 2970, 1, () => { Bx(0, 0, 0, 36, 30, 6, '#8a9a9a'); crop3('cachua', 3, -6, 4, .8); g.globalAlpha = .45; Bx(0, 0, 6, 32, 26, 22, '#a8e0e0'); g.globalAlpha = .7; Bx(0, 0, 28, 20, 26, 9, '#d0f4f4'); g.globalAlpha = 1; for (const x of [-16, 0, 16]) line(P(x, 13, 6), P(x, 13, 28), '#ffffff'); }],
  ['Tượng Thần Nông (+6%)', 4950, 2, () => { Bx(0, 0, 0, 24, 24, 8, '#9a9aa8'); cyl(0, 0, 8, 9, 20, '#5a9a68'); ball(0, 0, 36, 8, '#f0d8a8'); cyl(0, 0, 41, 14, 3, '#e8c04a'); ball(0, 0, 45, 5, '#e8c04a'); ball(5, 3, 31, 4, '#f4f0fa'); Bx(11, -8, 8, 3, 3, 34, '#8a5a3a'); [[11, -8, 45], [9, -6, 41], [13, -10, 41]].forEach(([x, y, z]) => ball(x, y, z, 2.5, '#ffd83a')); sparkle([[-14, 8, 40], [14, 10, 20, 2]]); }],
  ['Đài phun cá chép (+8%)', 5775, 2, () => { cyl(0, 0, 0, 22, 9, '#e8c04a', '#4aa0d0'); cyl(0, 0, 9, 4, 8, '#c8c8d8'); ball(0, 0, 23, 8, '#ff8a3a'); ball(1, 1, 32, 6, '#ff8a3a'); ball(2, 2, 39, 4, '#fff4f0'); face([P(-2, -2, 22), P(-12, -8, 34), P(-10, 0, 18)], '#ffb070'); px(...P(5, 5, 40), 2, 2, INK); for (let i = 0; i < 16; i++) { const q = i * .8, v = (i % 6) / 6; px(...P(2 + Math.cos(q) * 18 * v, 2 + Math.sin(q) * 18 * v, 44 + 14 * v - 40 * v * v), 2, 3, '#d8f4ff'); } sparkle([[16, -10, 44], [-16, 12, 22, 2]]); }],
  ['Xích đu', 770, 1, () => { for (const y of [-20, 20]) Bx(0, y, 0, 4, 4, 42, '#8a5a3a'); Bx(0, 0, 42, 6, 46, 4, '#8a5a3a'); for (const y of [-9, 9]) line(P(0, y, 42), P(5, y, 15), INK); Bx(5, 0, 12, 12, 24, 3, '#e8745a'); Bx(0, 0, 15, 3, 24, 10, '#c9603f'); }],
  ['Ghế đá', 220, 0, () => { for (const y of [-16, 16]) Bx(0, y, 0, 16, 5, 11, '#8a8a9a'); Bx(0, 0, 11, 20, 42, 4, '#b8b8c8'); Bx(-9, 0, 15, 4, 42, 15, '#a8a8b8'); }],
  ['Lối sỏi', 132, 0, () => { flat(0, 44, 26, '#d8c098'); [[-16, -6], [-6, 4], [5, -5], [15, 5], [-13, 7], [3, 8], [13, -8], [-2, -8]].forEach(([x, y], i) => cyl(x, y, 0, 3.6, 2, i % 2 ? '#b8b8c8' : '#d0c8c0')); }],
  ['Chuồng chim', 275, 0, () => { Bx(0, 0, 0, 4, 4, 26, '#7a5036'); Bx(0, 0, 26, 18, 18, 16, '#f4d0a0'); const [a, b] = P(0, 9, 34); ell(a, b, 4, 4, INK); Bx(0, 0, 42, 24, 24, 4, '#5a8ad0'); Bx(0, 0, 46, 14, 14, 4, '#4a78b0'); ball(2, 4, 54, 4, '#ffd83a'); px(...P(6, 4, 55), 3, 2, '#ff8a2a'); }],
];
// ---------- dụng cụ bếp ----------
const TOOLSET = [
  ['Bếp', 300, () => { Bx(0, 0, 0, 40, 26, 16, '#d8d8e4'); for (const x of [-10, 10]) { cyl(x, -2, 16, 8, 2, '#2a2438'); for (let i = 0; i < 8; i++) px(...P(x + Math.cos(i * .785) * 7, -2 + Math.sin(i * .785) * 7, 20), 2, 2, i % 2 ? '#5ab8ff' : '#ff9a3a'); } for (const x of [-12, -4, 4, 12]) px(...P(x, 13, 9), 4, 4, INK); }],
  ['Thớt và dao', 150, () => { Bx(0, 0, 0, 40, 26, 4, '#c99a5a'); cyl(-9, -2, 4, 5, 5, '#e2485a', '#ff8a8a'); Bx(1, 6, 4, 14, 4, 4, '#ff9a3a'); Bx(8, -3, 4, 6, 16, 1.5, '#e8e8f4'); Bx(8, 8, 4, 4, 9, 3, '#4a2e22'); }],
  ['Nồi', 150, () => { cyl(0, 0, 0, 16, 20, '#e2647a'); cyl(0, 0, 20, 17, 3, '#f0889a'); cyl(0, 0, 23, 3, 4, '#3a3448'); Bx(-18, 0, 14, 5, 9, 3, '#3a3448'); Bx(18, 0, 14, 5, 9, 3, '#3a3448'); }],
  ['Chảo', 180, () => { cyl(-4, 0, 0, 16, 7, '#4a4458', '#2a2438'); Bx(18, 0, 3, 22, 5, 3, '#2a2438'); const [a, b] = P(-4, 0, 8); ell(a, b, 10, 5, '#fff4dc'); ell(a, b - 1, 4, 3, '#ffc030'); }],
  ['Nồi cơm', 300, () => { cyl(0, 0, 0, 16, 20, '#f4f0fa'); cyl(0, 0, 20, 15, 6, '#d8d0ea'); cyl(0, 0, 26, 5, 3, '#8a8a9a'); fy(16, -5, 5, 6, 13, '#3a3448'); px(...P(0, 16.5, 10), 2, 2, '#ff6a6a'); }],
  ['Nồi hấp', 400, () => { cyl(0, 0, 0, 17, 10, '#d9a866'); cyl(0, 0, 10, 17, 10, '#e8b874'); cyl(0, 0, 20, 15, 5, '#c99a5a'); cyl(0, 0, 25, 3, 4, '#7a4a32'); for (let i = 0; i < 3; i++) px(...P(-6 + i * 6, -6, 36 + i % 2 * 4), 3, 5, '#ffffff'); }],
  ['Tủ lạnh', 450, () => { Bx(0, 0, 0, 26, 22, 56, '#e8f0fa'); line(P(-13, 11, 36), P(13, 11, 36), '#8aa0c0'); line(P(13, 11, 36), P(13, -11, 36), '#8aa0c0'); fy(11.5, -9, -7, 16, 32, '#8aa0c0'); fy(11.5, -9, -7, 40, 50, '#8aa0c0'); fy(11.5, 1, 8, 42, 49, '#ffd04a'); }],
  ['Máy xay', 600, () => { cyl(0, 0, 0, 12, 12, '#4a4458'); cyl(0, 0, 12, 8, 22, '#bfe8f4', '#e0f6ff'); cyl(0, 0, 13, 7, 11, '#ff7a9a'); cyl(0, 0, 34, 9, 4, '#e2647a'); px(...P(0, 12, 6), 3, 3, '#ffd04a'); }],
  ['Lò nướng', 1350, () => { Bx(0, 0, 0, 40, 24, 30, '#d8d8e4'); fy(12, -16, 10, 5, 22, '#c8602a'); fy(12.5, -11, 5, 8, 13, '#ffc060'); line(P(-16, 13, 24), P(10, 13, 24), '#8a8a9a'); for (const z of [10, 18]) px(...P(15, 12, z), 4, 4, INK); }],
];
// ---------- nguyên liệu và đồ siêu thị ----------
const bottle = (c, cap, label = '#fff4dc') => () => { cyl(0, 0, 0, 9, 28, c); cyl(0, 0, 28, 4, 8, c); cyl(0, 0, 36, 4.5, 4, cap); fy(9, -5, 5, 8, 20, label); };
const bag = (c, mark) => () => { Bx(0, 0, 0, 24, 16, 28, c); Bx(0, 0, 28, 20, 10, 5, shade(c, -.1)); fy(8, -8, 8, 7, 21, '#fff4dc'); const [a, b] = P(0, 8.5, 14); ell(a, b, 4, 4, mark); };
const carton = (c, mark) => () => { Bx(0, 0, 0, 18, 18, 28, c); Bx(0, 0, 28, 18, 8, 5, shade(c, .1)); Bx(0, 0, 33, 18, 3, 3, mark); fy(9, -6, 6, 6, 20, mark); };
const tub = (c, lid) => () => { cyl(0, 0, 0, 14, 18, c); cyl(0, 0, 18, 15, 5, lid); fy(14, -7, 7, 5, 13, '#fff4dc'); };
const tray = items => () => { Bx(0, 0, 0, 40, 30, 5, '#d8e4f0'); items(); };
const fish = (c, x = 0, y = 0, z = 9) => { for (let i = -8; i <= 8; i += 2) ball(x + i, y, z, 6 - Math.abs(i) * .4, c); face([P(x - 9, y, z), P(x - 17, y, z + 7), P(x - 17, y, z - 6)], shade(c, -.15)); px(...P(x + 8, y + 3, z + 3), 2, 2, INK); };
const shrimp = (x, y) => { [[0, 0], [4, -1], [7, -4], [8, -8], [6, -11]].forEach(([a, b], i) => ball(x + a, y + b, 8, 4.5 - i * .5, i % 2 ? '#ff9a7a' : '#ffb090')); line(P(x, y, 12), P(x - 10, y + 2, 17), '#e86a4a'); px(...P(x, y + 4, 11), 2, 2, INK); };
const egg = (x, y, c = '#fff0dc') => { ball(x, y, 9, 7, c); ball(x, y, 13, 5, c); };
const INGR = [
  ['Gạo', 8, bag('#f4f0e8', '#e8c04a')], ['Trứng', 10, () => { cyl(0, 0, 0, 17, 6, '#c99a5a', '#8a6030'); egg(-8, 2); egg(5, -6, '#f8d8b0'); egg(5, 8); }],
  ['Sữa', 12, carton('#f8f8ff', '#4a88c8')], ['Đậu phụ', 10, tray(() => { Bx(-8, 0, 5, 16, 18, 12, '#fff4d8'); Bx(10, 2, 5, 14, 16, 12, '#fff8e4'); })],
  ['Mì sợi', 10, () => { cyl(0, 0, 0, 16, 5, '#5a8ad0'); for (let i = 0; i < 9; i++) Bx(0, -12 + i * 3, 5 + i % 2 * 2, 28, 2, 5, i % 2 ? '#ffd870' : '#f4c850'); Bx(0, 0, 9, 7, 27, 6, '#e2485a'); }],
  ['Bột mì', 10, bag('#f4e8d0', '#c98a52')], ['Đường', 6, bag('#ffd0e0', '#ffffff')], ['Muối', 4, () => { cyl(0, 0, 0, 10, 20, '#f4f4ff'); cyl(0, 0, 20, 10, 8, '#8a9ab8'); for (const [x, y] of [[-3, 0], [3, 2], [0, -4]]) px(...P(x, y, 28), 2, 2, INK); fy(10, -5, 5, 6, 14, '#4a88c8'); }],
  ['Dầu ăn', 8, bottle('#ffd84a', '#e2485a')], ['Nước mắm', 8, bottle('#a8582a', '#3a3448')], ['Nước tương', 8, bottle('#4a2a2a', '#e2485a', '#ffd04a')],
  ['Bơ', 15, () => { cyl(0, 0, 0, 20, 2, '#ffffff'); Bx(-4, 0, 2, 22, 16, 11, '#ffe070'); Bx(13, 4, 2, 6, 14, 10, '#ffe888'); }],
  ['Phô mai', 20, () => { const a = P(-18, -10, 0), b = P(18, -10, 0), c = P(0, 16, 0), up = p => [p[0], p[1] - 16]; face([a, c, up(c), up(a)], '#f4c030'); face([c, b, up(b), up(c)], '#e0a818'); face([up(a), up(b), up(c)], '#ffe060'); [[-8, 0, 8], [5, 5, 6], [2, -4, 16]].forEach(([x, y, z]) => { const [u, v] = P(x, y, z); ell(u, v, 3, 2, '#c89010'); }); }],
  ['Mật ong', 20, tub('#f0a828', '#8a5a38')], ['Sô-cô-la', 20, () => { Bx(0, 0, 0, 36, 24, 6, '#6a3a28'); for (const x of [-12, 0, 12]) for (const y of [-6, 6]) Bx(x, y, 6, 9, 9, 3, '#8a5038'); Bx(12, 0, 0, 14, 26, 8, '#e2485a'); }],
  ['Rong biển', 15, () => { for (let z = 0; z < 6; z++) Bx(z % 2, -z % 3, z * 3, 30, 24, 2, z % 2 ? '#2a5a3a' : '#3a7048'); Bx(0, 0, 0, 8, 27, 19, '#fff4dc'); }],
  ['Đá viên', 4, () => { cyl(0, 0, 0, 17, 4, '#8ab8d8'); g.globalAlpha = .85; [[-8, -3, 4], [7, -5, 4], [2, 8, 4], [0, 0, 13]].forEach(([x, y, z]) => Bx(x, y, z, 11, 11, 10, '#c8f0ff')); g.globalAlpha = 1; }],
  ['Thịt heo', 25, tray(() => { for (const [x, c] of [[-10, '#ff9aa0'], [8, '#f8888e']]) { Bx(x, 0, 5, 15, 22, 6, c); Bx(x, -9, 11, 15, 4, 1, '#fff0ec'); line(P(x - 5, -2, 11), P(x + 5, 4, 11), '#fff0ec'); } })],
  ['Thịt gà', 25, tray(() => { for (const x of [-9, 9]) { ball(x, -3, 12, 8, '#f8c890'); ball(x, 3, 10, 5, '#f4b878'); cyl(x, 10, 7, 2, 5, '#fff4e4'); ball(x, 11, 13, 2.5, '#ffffff'); } })],
  ['Thịt bò', 40, tray(() => { Bx(-2, 0, 5, 30, 22, 7, '#c8404a'); for (const [a, b, c, d] of [[-14, -8, 4, 2], [-8, 6, 10, 2], [0, -6, 8, 6]]) line(P(a, b, 12), P(c, d, 12), '#fff0e4'); Bx(-2, -11, 5, 30, 3, 8, '#fff4e8'); })],
  ['Cá', 30, tray(() => fish('#8ab0c8'))], ['Tôm', 35, tray(() => { shrimp(-9, 8); shrimp(6, 12); })],
  ['Phân bón', 8, bag('#8a6a3a', '#4aa860')],
  ['Gói hạt giống', 15, () => { Bx(0, 0, 0, 24, 5, 34, '#f4e8d0'); fy(2.5, -12, 12, 26, 34, '#4aa860'); crop3('carot', 3, 0, 4, .9); }],
  ['Cây giống', 600, () => { pot(0, 0, 11, 12, '#c8704a'); cyl(0, 0, 12, 2, 18, '#8a5a3a'); ball(0, 0, 36, 10, '#4a9a50'); ball(-5, 3, 30, 6, '#3f8a48'); ball(4, 6, 38, 2.5, '#ff9a2a'); }],
  ['Thức ăn thú', 10, () => { cyl(0, 0, 0, 16, 9, '#5a8ad0', '#3a60a0'); [[-7, 0], [0, -6], [7, 1], [0, 6], [0, 0], [-4, -4], [5, -4]].forEach(([x, y], i) => ball(x, y, 11 + (i > 3) * 2, 3.5, i % 2 ? '#b87838' : '#c98a48')); }],
  ['Bình tưới', 110, () => { cyl(0, 0, 0, 13, 20, '#5cc0c4'); cyl(0, 0, 20, 8, 2, '#3e9a94'); line(P(9, -9, 8), P(22, -20, 24), '#3e9a94'); line(P(9, -8, 8), P(22, -19, 24), '#3e9a94'); ball(22, -20, 25, 3, '#3e9a94'); for (const z of [22, 28, 30, 28, 22].entries()) px(...P(-8 + z[0] * 4, 6 - z[0] * 3, z[1]), 3, 3, '#3e9a94'); }],
];
// ---------- 40 món ăn ----------
// miếng thức ăn: xen viên tròn, khối vuông và lát dẹt cho các món khác nhau
const BITS = (list, z, r = 9) => list.forEach((c, i) => { const q = i * 2.4, k = i ? r * (.55 + (i % 3) * .28) : 0, x = Math.cos(q) * k, y = Math.sin(q) * k; if (i % 3 === 1) box(x - 3.5, y - 3.5, z - 2, 7, 7, 5, c); else if (i % 3 === 2) leaf(x - 5, y + 2, z, 11, -5, c, 2, .7); else ball(x, y, z + (i % 2), 4.6, c); });
const steamUp = z => [-6, 2, 8].forEach((x, i) => { for (let k = 0; k < 8; k += 2) px(...P(x + Math.sin(k + i) * 2, -x / 2, z + k + i * 2), 2, 2, '#ffffff'); });
const bowl = (c, soup, bits, hot = true) => () => { cyl(0, 0, 0, 10, 4, shade(c, -.15)); cyl(0, 0, 4, 18, 11, c, soup); BITS(bits, 16); if (hot) steamUp(24); };
const plate = (bits, base, extra) => () => { cyl(0, 0, 0, 21, 3, '#f4f4fa', '#ffffff'); if (base) { const [a, b] = P(0, 0, 4); ell(a, b, 21, 10, base); } BITS(bits, 7, 11); if (extra) extra(); };
const glass = (liquid, topping) => () => { cyl(0, 0, 0, 10, 3, '#d8f0f8'); cyl(0, 0, 3, 11, 26, liquid, shade(liquid, .25)); g.globalAlpha = .35; cyl(0, 0, 26, 12, 8, '#e8faff'); g.globalAlpha = 1; line(P(4, -4, 30), P(9, -9, 46), '#e2485a'); line(P(5, -4, 30), P(10, -9, 46), '#ff8a9a'); ball(-7, 7, 33, 5, topping); };
const rice = (bits, col = '#ffffff') => () => { cyl(0, 0, 0, 10, 4, '#3a60a0'); cyl(0, 0, 4, 17, 9, '#5a8ad0', col); ball(0, 0, 15, 11, col); BITS(bits, 24, 6); steamUp(30); };
const pizza = () => { cyl(0, 0, 0, 22, 4, '#e8b060', '#ffd860'); const [a, b] = P(0, 0, 5); ell(a, b, 27, 13, '#f8c840'); [[-10, -4], [8, -9], [4, 8], [-6, 10], [12, 4], [0, -2]].forEach(([x, y]) => { const [u, v] = P(x, y, 5); ell(u, v, 4, 2, '#d8383a'); }); for (let i = 0; i < 6; i++) line(P(0, 0, 6), P(Math.cos(i * 1.05) * 20, Math.sin(i * 1.05) * 20, 6), '#c89030'); };
const pie = (top, lattice) => () => { cyl(0, 0, 0, 19, 9, '#d89850', top); for (let i = -12; i <= 12; i += 8) { line(P(i, -13, 10), P(i, 13, 10), lattice); line(P(-13, i, 10), P(13, i, 10), lattice); } steamUp(14); };
const DISHES = [
  ['Thớt', 'Salad xà lách', plate(['#8ed05a', '#e2485a', '#aee070', '#8ed05a', '#e2485a', '#ffd04a', '#aee070'])],
  ['Thớt', 'Gỏi dưa leo tôm', plate(['#9ad86a', '#ff9a7a', '#9ad86a', '#ffb090', '#6ab84a', '#ff9a7a', '#fff4dc'])],
  ['Thớt', 'Nộm dưa cà rốt', plate(['#ff9a3a', '#9ad86a', '#ffb050', '#6ab84a', '#ff8a2a', '#c8a060', '#9ad86a'])],
  ['Thớt', 'Đĩa trái cây', plate(['#ff9a2a', '#e8404a', '#ffc83a', '#ff9ab0', '#d8f04a', '#c8305a', '#ffc83a'])],
  ['Nồi cơm', 'Cơm trắng', rice(['#ffffff', '#f8f8ff', '#ffffff'])],
  ['Nồi cơm', 'Xôi ngô', rice(['#ffd83a', '#ffe870', '#ffd83a', '#c89040'], '#fff4c0')],
  ['Nồi cơm', 'Cơm gà nghệ tây', rice(['#d8884a', '#c87838', '#6ab84a', '#e82a2a'], '#ffc840')],
  ['Nồi', 'Canh cải thịt', bowl('#f4f0e8', '#d8e890', ['#4aa860', '#d88878', '#7ac85a', '#d88878'])],
  ['Nồi', 'Canh bí tôm', bowl('#5a8ad0', '#f8e0a0', ['#ff9a3a', '#ffb090', '#ff9a3a', '#ff9a7a'])],
  ['Nồi', 'Canh cà chua trứng', bowl('#f4f0e8', '#f8a050', ['#e2485a', '#ffd84a', '#e2485a', '#ffe070', '#4aa860'])],
  ['Nồi', 'Súp khoai', bowl('#e2647a', '#f8d878', ['#f0c870', '#ff9a3a', '#f0c870', '#ffffff'])],
  ['Nồi', 'Phở gà', bowl('#f4f0e8', '#f0d890', ['#fff4dc', '#e8b878', '#4aa860', '#fff4dc', '#e2485a', '#e8b878'])],
  ['Nồi', 'Cháo gà', bowl('#c99a5a', '#fff8e8', ['#e8b878', '#4aa860', '#e8b878'])],
  ['Nồi', 'Chè bí ngô', bowl('#a07ae0', '#ffa830', ['#ffc050', '#fff4dc', '#ff8a2a'], false)],
  ['Nồi', 'Gà hầm sâm', bowl('#4a2e22', '#d89848', ['#f8c890', '#f0d8a8', '#e82a3a', '#f8c890', '#4aa860'])],
  ['Chảo', 'Trứng rán hành', plate([], '#ffd84a', () => [[-8, 0], [6, 4], [2, -8], [10, -4], [-3, 9]].forEach(([x, y]) => px(...P(x, y, 6), 4, 2, '#4aa860')))],
  ['Chảo', 'Cải xào bò', plate(['#4aa860', '#a8503a', '#5ab870', '#8a4030', '#4aa860', '#a8503a', '#7ac85a'])],
  ['Chảo', 'Cà chua xào trứng', plate(['#ffd84a', '#e2485a', '#ffe070', '#e2485a', '#ffd84a', '#ff6a5a', '#4aa860'])],
  ['Chảo', 'Khoai chiên', () => { Bx(0, 0, 0, 20, 14, 18, '#e2485a'); fy(7, -5, 5, 5, 12, '#ffd04a'); [-7, -3, 1, 5, -5, 3, 7].forEach((x, i) => Bx(x, i % 3 * 3 - 3, 16, 3, 3, 10 + i % 3 * 4, '#ffd050')); }],
  ['Chảo', 'Cá chiên nước mắm', plate([], '#c87828', () => fish('#e0a040'))],
  ['Chảo', 'Đậu phụ sốt cà', plate([], '#e85a3a', () => [[-9, 0], [5, -7], [5, 8]].forEach(([x, y]) => { Bx(x, y, 4, 10, 10, 7, '#ffd890'); ball(x, y, 13, 3, '#e2485a'); }))],
  ['Chảo', 'Mì xào', plate(['#4aa860', '#d88878', '#4aa860'], '#f0b840', () => { for (let i = -14; i <= 14; i += 5) { line(P(i, -12, 5), P(-i, 12, 5), '#ffe070'); } BITS(['#4aa860', '#d88878', '#4aa860', '#d88878'], 8); })],
  ['Chảo', 'Cơm rang', rice(['#ffd84a', '#ff9a3a', '#4aa860', '#ffd84a', '#ff9a3a'], '#ffe8a0')],
  ['Chảo', 'Tôm rim ớt', plate([], '#d85028', () => { shrimp(-10, 6); shrimp(4, 11); ball(8, -10, 8, 3, '#e8202a'); })],
  ['Chảo', 'Hoa bí xào', plate(['#ffc02a', '#6ab84a', '#ffd04a', '#ffc02a', '#6ab84a', '#fff4dc', '#ffb01a'])],
  ['Nồi hấp', 'Ngô hấp', () => { cyl(0, 0, 0, 20, 5, '#d9a866', '#a87838'); for (const y of [-7, 7]) { for (let x = -12; x <= 12; x += 3) ball(x, y, 10, 5.5 - Math.abs(x) * .12, x % 2 ? '#ffd83a' : '#ffe870'); face([P(-13, y, 9), P(-24, y + 5, 14), P(-22, y - 5, 8)], '#8ab84a'); } steamUp(20); }],
  ['Nồi hấp', 'Cá hấp hành', plate([], '#e8e0b0', () => { fish('#a8c0d0'); [[-6, 3], [2, 2], [8, -3]].forEach(([x, y]) => line(P(x - 4, y, 16), P(x + 4, y + 3, 16), '#4aa860')); steamUp(20); })],
  ['Nồi hấp', 'Bí hấp mật ong', plate([], '#ffd860', () => { [[-9, 2], [2, -8], [6, 7]].forEach(([x, y]) => { Bx(x, y, 4, 11, 11, 8, '#ff9a2a'); Bx(x, y, 12, 11, 11, 2, '#8ab84a'); }); steamUp(20); })],
  ['Nồi hấp', 'Bánh bao', () => { cyl(0, 0, 0, 21, 8, '#d9a866', '#a87838'); [[-9, -4], [8, -6], [0, 9]].forEach(([x, y]) => { ball(x, y, 14, 8, '#fff4e4'); ball(x, y, 21, 2.5, '#f0e0c8'); }); steamUp(28); }],
  ['Lò nướng', 'Bánh mì', () => { for (let x = -16; x <= 16; x += 2) ball(x, 0, 9, 9 - Math.abs(x) * .22, '#e8a850'); for (const x of [-9, 0, 9]) line(P(x - 3, 2, 18), P(x + 3, -3, 18), '#fff0c8'); }],
  ['Lò nướng', 'Pizza', pizza], ['Lò nướng', 'Bánh táo', pie('#e8a850', '#c8782a')],
  ['Lò nướng', 'Gà nướng mật ong', plate([], '#8ac860', () => { ball(0, 0, 12, 12, '#c8782a'); ball(5, -5, 16, 8, '#d88a38'); for (const [x, y] of [[-10, 8], [8, 11]]) { cyl(x, y, 8, 3, 6, '#c8782a'); ball(x + 1, y + 2, 16, 3, '#fff4e4'); } steamUp(26); })],
  ['Lò nướng', 'Bánh bí ngô', pie('#ff9a2a', '#fff0c8')],
  ['Tủ lạnh', 'Sữa chua dâu', () => { cyl(0, 0, 0, 13, 20, '#d8f0f8', '#fff4f8'); fy(13, -6, 6, 3, 9, '#ff9ab0'); cyl(0, 0, 20, 12, 3, '#fff8fc'); [[-4, 0], [5, -3], [2, 6]].forEach(([x, y]) => ball(x, y, 26, 4.5, '#e82a4a')); }],
  ['Tủ lạnh', 'Chè xoài', glass('#ffc83a', '#fff4dc')],
  ['Tủ lạnh', 'Thạch vải', () => { cyl(0, 0, 0, 20, 3, '#ffffff'); g.globalAlpha = .8; cyl(0, 0, 3, 14, 13, '#ff9ab8', '#ffc0d0'); g.globalAlpha = 1; ball(0, 0, 19, 6, '#fff4f4'); ball(1, 1, 24, 2.5, '#c8305a'); }],
  ['Máy xay', 'Sinh tố dâu', glass('#ff6a8a', '#e82a4a')], ['Máy xay', 'Nước cam mật ong', glass('#ffa02a', '#ffd84a')], ['Máy xay', 'Sinh tố dưa vàng', glass('#ffe06a', '#8ac84a')],
];
const FRUITS = [['Chanh', 600, '#d8f04a', 18], ['Cam', 750, '#ff9a2a', 25], ['Táo', 750, '#e8404a', 25], ['Xoài', 900, '#ffc83a', 35], ['Đào', 1000, '#ff9ab0', 40], ['Vải', 1200, '#c8305a', 45]];
const PLANTS = [['cai', 0, 'Cải xanh', ['mầm cải', 'cải non', 'cải ngồng'], 15], ['xalach', 0, 'Xà lách', ['mầm', 'non', 'cuộn'], 18], ['hanh', 0, 'Hành', ['mầm hành', 'hành lá', 'củ hành'], 12], ['carot', 0, 'Cà rốt', ['rau mầm', 'bao tử', 'củ to'], 23], ['khoai', 0, 'Khoai tây', ['khoai bi', 'khoai vừa', 'khoai to'], 30], ['cachua', 0, 'Cà chua', ['xanh', 'hồng', 'chín'], 38],
  ['dualeo', 1, 'Dưa leo', ['bao tử', 'non', 'già'], 42], ['ot', 1, 'Ớt', ['xanh', 'cam', 'đỏ'], 45], ['lua', 1, 'Lúa mì', ['cỏ lúa mì', 'lúa xanh', 'lúa chín'], 45], ['ngo', 1, 'Ngô', ['bao tử', 'nếp', 'già'], 60], ['dau', 1, 'Dâu tây', ['xanh', 'hồng', 'chín'], 75], ['bingo', 1, 'Bí ngô', ['hoa bí', 'bí non', 'bí chín'], 120],
  ['nghetay', 2, 'Nghệ tây', ['lá non', 'hoa', 'nhụy saffron'], 270], ['dua', 2, 'Dưa vàng', ['non', 'ương', 'chín'], 300], ['sam', 2, 'Nhân sâm', ['lá sâm', 'sâm non', 'sâm củ'], 375]];
const GIFTS = [
  ['Mưa Kẹo', 'Cây kẹo mút', () => { cyl(0, 0, 0, 12, 5, '#c98a52'); cyl(0, 0, 5, 2, 24, '#fff4dc'); const [a, b] = P(0, 0, 40); [['#ff5a8a', 15], ['#ffffff', 11], ['#ff5a8a', 7], ['#ffffff', 3]].forEach(([c, r]) => ell(a, b, r, r, c)); }],
  ['Khổng Lồ', 'Bí ngô làm ghế', () => { [[-11, 6], [11, -6], [0, 0]].forEach(([x, y]) => ball(x, y, 13, 14, '#ff8a2a')); cyl(0, 0, 25, 13, 4, '#e2647a'); cyl(-6, -6, 29, 2, 7, '#5a7a3a'); }],
  ['Chợ Ma', 'Đèn ma ngủ gật', () => { cyl(0, 0, 0, 11, 4, '#4a3a68'); ball(0, 0, 20, 14, '#e8f0ff'); ball(0, 0, 30, 10, '#f4f8ff'); const [a, b] = P(0, 0, 26); px(a - 7, b, 5, 2, INK); px(a + 3, b, 5, 2, INK); ell(a, b + 7, 2, 2, INK); sparkle([[14, 4, 42, 2]], '#c8f0ff'); }],
  ['Mèo Làm Chủ', 'Ngai mèo', () => { legs(28, 28, 8, '#c99a2a'); Bx(-12, 0, 8, 5, 28, 34, '#c99a2a'); fx(-9, -10, 10, 16, 36, '#c8324a'); Bx(2, 0, 8, 24, 28, 7, '#c8324a'); for (const y of [-13, 13]) { Bx(1, y, 8, 24, 4, 14, '#c99a2a'); ball(13, y, 25, 3.5, '#ffd04a'); } pet3('muop', 2, 1, .65, true, 2); }],
  ['Nhà Bay', 'Cửa sổ mây', () => { Bx(0, 0, 8, 32, 4, 30, '#f4e8d2'); fy(2, -13, 13, 11, 35, '#7ac8ff'); line(P(0, 3, 11), P(0, 3, 35), '#f4e8d2'); [[-18, 4, 8], [-9, 8, 6], [13, 4, 40], [18, 2, 36], [4, 9, 5]].forEach(([x, y, z]) => ball(x, y, z, 7, '#ffffff')); }],
  ['Rau Bỏ Trốn', 'Cà rốt biết chạy', () => { for (let z = 10; z <= 30; z += 3) ball(0, 0, z, 3 + (z - 10) * .35, '#ff8a2a'); rosette(0, 0, 34, 10, '#4aa860', 9, 6, .4); px(...P(5, 5, 28), 3, 4, INK); px(...P(8, 0, 28), 3, 4, INK); line(P(-2, 2, 10), P(-9, 8, 0), INK); line(P(2, -2, 10), P(9, -4, 3), INK); }],
  ['Rồng Con', 'Trứng rồng phát sáng', () => { cyl(0, 0, 0, 16, 6, '#8a6030', '#c99a5a'); ball(0, 0, 18, 14, '#5ac8a0'); ball(0, 0, 27, 10, '#6ad8b0'); [[-6, 8, 20], [8, 4, 26], [4, 10, 12]].forEach(([x, y, z]) => ball(x, y, z, 2.5, '#ffd04a')); sparkle([[16, -6, 40], [-16, 8, 30, 2]]); }],
  ['Nồi Chảo', 'Chảo vàng', () => { cyl(-4, 0, 0, 16, 7, '#ffd04a', '#c8901a'); Bx(18, 0, 3, 22, 5, 3, '#c8901a'); sparkle([[-12, 4, 18], [6, -8, 20, 2]]); }],
  ['Sao Rơi', 'Đèn cây sao', () => { cyl(0, 0, 0, 10, 5, '#3a3050'); cyl(0, 0, 5, 2, 24, '#8a6ab8'); star5(-12, 2, 26, 8, '#ffe070'); star5(10, -4, 32, 7, '#ffe070'); star5(0, 0, 44, 11, '#fff0a0'); sparkle([[14, 8, 16, 2]]); }],
  ['Thư Tương Lai', 'Hộp thời gian', () => { cabinet(30, 22, 16, '#4a6a9a', 1); Bx(0, -10, 19, 30, 4, 18, '#5a7aaa'); Bx(2, 2, 19, 18, 12, 2, '#fff4dc'); px(...P(2, 2, 22), 5, 4, '#e2485a'); sparkle([[-14, 8, 34], [14, 6, 28, 2]], '#c8f0ff'); }],
  ['Hóa Trang', 'Mũ bánh bao', () => { cyl(0, 0, 0, 19, 7, '#f4e0c0'); ball(0, 0, 18, 15, '#fff4e4'); ball(0, 0, 31, 4, '#f0e0c8'); for (const a of [-8, 0, 8]) line(P(a, -a, 28), P(0, 0, 34), '#d8c0a0'); px(...P(9, 9, 18), 4, 4, INK); px(...P(12, 2, 18), 4, 4, INK); }],
];
function person(x, y, yaw, o = {}) {
  const { shirt = '#5a4a78', pants = '#3a3050', hair = '#7a4a32', skin = '#ffd0a8', hat, step = 0, K = 1, z = 0 } = o;
  const out = [], P8 = (u0, u1, v0, v1, z0, z1, c) => out.push({ c, v: [[u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0], [u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]] });
  for (const s of [-1, 1]) { const d = step * s * 3; P8(-2 + d, 2.5 + d, s * 3.2 - 2, s * 3.2 + 2, 0, 9, pants); P8(-4, 3, s * 8 - 1.6, s * 8 + 1.6, 10, 20, shirt); P8(-3, 2, s * 8 - 1.5, s * 8 + 1.5, 7.5, 10, skin); }
  P8(-4.5, 4.5, -6.5, 6.5, 9, 22, shirt);
  P8(-6, 6, -7, 7, 22, 34, skin);
  P8(-6.6, 5, -7.6, 7.6, 31, 36, hair); P8(-6.6, -3, -7.6, 7.6, 24, 34, hair);
  for (const s of [-1, 1]) P8(6, 6.6, s * 3 - 1, s * 3 + 1, 26, 29, '#241f33');
  P8(6, 6.4, -1.5, 1.5, 23.4, 24.4, '#c8486a');
  if (hat) { P8(-9, 9, -9.5, 9.5, 35, 37, hat); P8(-5, 5, -5.5, 5.5, 37, 43, hat); P8(-2.5, 2.5, -3, 3, 43, 48, hat); P8(5, 5.6, -2, 2, 37, 40, '#ffd04a'); }
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  for (const p of out) p.v = p.v.map(([u, v, w]) => [K * (u * cs - v * sn), K * (u * sn + v * cs), K * w]);
  petRender(out);
  const [a, b] = P(x, y, z);
  g.drawImage(petCv, Math.round(a) - AX, Math.round(b) - AY);
}
const lame = (x, y, yaw = .78, o = {}) => person(x, y, yaw, { hat: '#8a48d0', shirt: '#3a3050', ...o });

// module khác đổi khung vẽ qua use(), đổi gốc toạ độ qua org()
export function use(ctx, x, y) { g = ctx; if (x != null) { OX = x; OY = y; } }
export function org(x, y) { OX = x; OY = y; }
export { g, OX, OY, P, INK, hex, shade, px, poly, line, loop, face, box, onL, onR, floorRect, oval, ell, cyl, ball, leaf, DIRS, rosette, star, crop3, tree3, BREEDS, PW, petCv, petG, rgb, FACES, petRender, petParts, petBlit, pet3, makePet, petStep, petPhase, petDraw, Bx, fy, fx, flat, legs, sparkle, table, chair, sofa, cabinet, shelves, pot, lampFloor, frame, rug, bed, plant, teddy, star5, scene2, catFace, family, LIVING, BEDROOM, SHOWCASE, KITCHEN_DECO, GARDEN_DECO, TOOLSET, bottle, bag, carton, tub, tray, fish, shrimp, egg, INGR, BITS, steamUp, bowl, plate, glass, rice, pizza, pie, DISHES, FRUITS, PLANTS, GIFTS, person, lame, PH, AX, AY };
