import { g, OX, OY, use, org, P, INK, shade, px, poly, line, face, box, onL, onR, floorRect, oval, crop3, tree3, rgb, petDraw, chair, star5, fish } from './art.js';
import { drawTrick, TRICK_FRAMES } from './pet-tricks.js';
import { FOLK } from './data.js';
// HOME: các khu nhìn isometric (sinh từ home-mau/phong-ngu.html đã duyệt, thêm phần theo dữ liệu thật).
// V là "ảnh chụp" dữ liệu để vẽ; home.js cập nhật V rồi gọi draw().

// ---------- trạng thái vẽ ----------
const H = 126, S = 200; // cao tường và cạnh phòng
export const V = {
  area: 0, time: 'sang', rain: false, t: 0, hop: 0, splash: 0, woof: 0, lampOn: null, fire: true, door: false, spin: 0,
  lpos: null, visitors: [], plots: [], trees: [], tools: {}, deco: new Set(), furn: [], swap: {}, pets: [], lame: null, fish: [], orders: [], hearts: {}, cups: [0, 0, 0, 0], medals: [], keeps: [], statue: false, drag: null,
};
export const AT = [[152, 118], [138, 138], [150, 80], [78, 168], [215, 175], [70, 178], [112, 160]]; // Lame đứng đâu trong mỗi khu
let time = 'sang', t = 0, lampOn = null, hop = 0, burn = true, fire = true, door = false, splash = 0, spin = 0, rain = false, scene = 0;
function sync() { ({ time, t, lampOn, hop, fire, door, splash, spin, rain } = V); scene = V.area; }

// Lame vẽ bằng hình thật, mặc đúng bộ đang mặc trong Passport
function lameScreen(cx, foot, k = 1.7) {
  const c = V.lame; if (!c) return;
  // c.ax, c.ay: điểm giữa hai chân trong hình; c.u: cỡ một điểm ảnh (hình đồ hiếm vẽ mịn hơn nên u < 1)
  const u = c.u || 1, s = k * u, ax = c.ax ?? c.width / 2, ay = c.ay ?? c.height;
  g.imageSmoothingEnabled = !!c.u;
  g.drawImage(c, Math.round(cx - ax * s), Math.round(foot - ay * s + 4 * k), Math.round(c.width * s), Math.round(c.height * s));
  g.imageSmoothingEnabled = false;
}
function lame() {
  const [wx, wy] = V.lpos || AT[scene], [x, y] = P(wx, wy, 0), j = hop > 0 ? Math.round(Math.sin((24 - hop) / 24 * Math.PI) * 18) : (t >> 4) % 2;
  oval(wx, wy, 0, 11, 'rgba(0,0,0,.2)');
  lameScreen(x, y - j + 3);
}

// đồ đã mua: vẽ tại chỗ người dùng đặt
let big = null;
export function placed(f) {
  const [x, y] = f.p, k = f.k || 1, keepX = OX, keepY = OY, ctx = g;
  if (k === 1) { org(keepX + x - y, keepY + (x + y) / 2); f.draw(); org(keepX, keepY); return; }
  // món phóng to (thay đồ có sẵn): vẽ ra tấm riêng rồi phóng, không bị hở đường ghép
  big ||= Object.assign(document.createElement('canvas'), { width: 200, height: 200 });
  const bx = big.getContext('2d'); bx.clearRect(0, 0, 200, 200);
  use(bx, 100, 140); f.draw(); use(ctx, keepX, keepY);
  const [a, b] = P(x, y, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(big, Math.round(a - 100 * k), Math.round(b - 140 * k), Math.round(200 * k), Math.round(200 * k));
}
// đồ có sẵn: bị món mới cùng loại thay thì vẽ món mới đúng chỗ đó
const slot = (group, fn) => { const f = V.swap?.[group]; if (f) placed(f); else fn(); };
const depth = f => f.p[0] + f.p[1];
// đồ tự đặt, khách, Lame và thú xếp theo độ gần xa để không ai đứng đè lên đồ phía trước
function actors(withPets = true) {
  V.furn.filter(f => f.floor).forEach(placed);
  const [lx, ly] = V.lpos || AT[scene];
  const list = [...V.furn.filter(f => !f.floor).map(f => [depth(f), () => placed(f)]), [lx + ly, lame]];
  // đang làm trò thì vẽ sau cùng để đồ không che mất
  if (withPets) V.pets.forEach(p => list.push([p.show ? 1e6 : p.x + p.y, () => petsIn([p])]));
  if (scene === 1) V.visitors.forEach((i, k) => list.push([VISIT_AT[k][0] + VISIT_AT[k][1], () => visitor(i, k)]));
  list.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}
const petsIn = list => list.forEach(p => { oval(p.x, p.y, 0, 11, 'rgba(0,0,0,.18)'); if (p.show) drawTrick(p, p.show.key, p.show.f / TRICK_FRAMES, p.show.f); else petDraw(p, p.extra || {}); if (p.hungry) { const [a, b] = P(p.x, p.y, 34); g.fillStyle = '#fff'; g.font = 'bold 11px monospace'; g.fillText('…', a - 4, b); } });
const TIMES = {
  sang: { name: 'Sáng', sky: ['#9fd8ff', '#d8f0ff'], tint: null, lamp: 0 },
  trua: { name: 'Trưa', sky: ['#5fb8ff', '#a8dcff'], tint: ['#fff3c0', .06], lamp: 0 },
  chieu: { name: 'Chiều', sky: ['#ff9a6a', '#ffd08a'], tint: ['#ff8a3a', .14], lamp: .5 },
  toi: { name: 'Tối', sky: ['#1d2450', '#34407a'], tint: ['#14103a', .42], lamp: 1 },
};
function room(wall = '#5a4880') {
  px(0, 0, 440, 372, '#171222');
  // tường
  face([P(0, S, 0), P(0, 0, 0), P(0, 0, H), P(0, S, H)], shade(wall, -.18));
  face([P(0, 0, 0), P(S, 0, 0), P(S, 0, H), P(0, 0, H)], wall);
  for (let i = 12; i < S; i += 16) { line(P(0, i, 14), P(0, i, H - 2), shade(wall, -.25)); line(P(i, 0, 14), P(i, 0, H - 2), shade(wall, -.07)); }
  for (let i = 8; i < S; i += 16) for (let z = 28; z < H - 8; z += 22) { const a = P(0, i, z), b = P(i, 0, z); px(a[0], a[1], 1, 2, shade(wall, .12)); px(b[0], b[1], 1, 2, shade(wall, .2)); }
  face(onL(0, S, 0, 12), '#e9dcc4'); face(onR(0, S, 0, 12), '#f4e8d2');
  box(-6, -6, H, S + 6, 6, 6, shade(wall, .12)); box(-6, 0, H, 6, S, 6, shade(wall, .12));
  // sàn gỗ
  floorRect(0, 0, S, S, '#b07a4e');
  for (let y = 0; y < S; y += 16) { line(P(0, y), P(S, y), '#8d5d3a'); for (let x = (y / 16 % 3) * 22 + 10; x < S; x += 66) line(P(x, y), P(x, Math.min(S, y + 16)), '#8d5d3a'); }
  for (let i = 0; i < 260; i++) { const x = (i * 47) % S, y = (i * 83) % S, a = P(x, y); px(a[0], a[1], 2, 1, i % 2 ? '#bd885a' : '#a06c43'); }
  box(S, 0, -12, 5, S + 5, 12, '#6e4630'); box(0, S, -12, S, 5, 12, '#6e4630');
}
function windowAndWall() {
  const sky = TIMES[time].sky;
  face(onL(52, 128, 46, 108), '#f4e8d2');
  face(onL(56, 124, 50, 104), sky[0]);
  poly(onL(58, 122, 52, 72), sky[1]);
  if (time === 'toi') {
    for (let i = 0; i < 16; i++) { const a = P(0, 60 + (i * 29) % 60, 74 + (i * 17) % 28); if ((i + (t >> 3)) % 5) px(a[0], a[1], 1, 1, '#fff6c8'); }
    const m = P(0, 76, 92); px(m[0], m[1], 7, 7, '#ffe9a0'); px(m[0] + 3, m[1] - 1, 6, 6, sky[0]);
  } else { const m = P(0, 82, 92); px(m[0], m[1], 9, 9, time === 'chieu' ? '#ffe070' : '#fff6a8'); for (let i = 0; i < 2; i++) { const c = P(0, 70 + i * 34, 80 - i * 8); px(c[0] - (t >> 4) % 6, c[1], 14, 4, '#ffffff'); px(c[0] + 3 - (t >> 4) % 6, c[1] - 3, 7, 3, '#ffffff'); } }
  [[58, 72], [74, 62], [90, 68], [106, 58]].forEach(([y, z], i) => { poly(onL(y, y + 15, 52, z), '#3c4a68'); for (let k = 0; k < 4; k++) { const a = P(0, y + 3 + (k % 2) * 6, 55 + (k >> 1) * 5); if (time === 'toi' && (i + k) % 3) px(a[0], a[1], 2, 2, '#ffd86a'); } });
  line(P(0, 90, 50), P(0, 90, 104), '#f4e8d2'); line(P(0, 56, 78), P(0, 124, 78), '#f4e8d2');
  face(onL(48, 132, 42, 48), '#e9d4b0');
  for (const [a, b] of [[44, 60], [120, 136]]) { face(onL(a, b, 34, 112), '#e2647a'); for (let y = a + 4; y < b; y += 5) line(P(0, y, 36), P(0, y, 110), '#c24a66'); face(onL(a, b, 66, 71), '#ffd07a'); }
  box(0, 40, 112, 4, 100, 5, '#4a2e2a');
  // tranh, đồng hồ, kệ
  face(onR(60, 94, 78, 108), '#f4e8d2'); poly(onR(63, 91, 81, 105), '#2c3a6a'); oval(77, 0, 93, 0, '#000'); const pl = P(75, 0, 94); px(pl[0] - 4, pl[1] - 4, 9, 9, '#ff9a4a'); px(pl[0] - 8, pl[1] - 1, 17, 2, '#ffd8a0');
  const k = P(122, 0, 102); g.fillStyle = INK; g.beginPath(); for (let i = -10; i <= 10; i++) { const w = Math.round(Math.sqrt(100 - i * i)); g.rect(k[0] - w, k[1] + i, w * 2, 1); } g.fill(); g.fillStyle = '#fff4dc'; g.beginPath(); for (let i = -8; i <= 8; i++) { const w = Math.round(Math.sqrt(64 - i * i)); g.rect(k[0] - w, k[1] + i, w * 2, 1); } g.fill(); line(k, [k[0], k[1] - 6], INK); line(k, [k[0] + 5, k[1] + 1], '#e2485a');
  box(146, 0, 100, 48, 8, 4, '#8a5a3a');
  ['#ff6a72', '#ffd04a', '#5cc0c4', '#8ad07a', '#f4eee0', '#a07ae0', '#ff9a5a'].forEach((c, i) => box(149 + i * 5, 1, 104, 4, 6, 11 + (i * 3) % 5, c));
  box(186, 1, 104, 7, 6, 6, '#c8704a'); for (let i = 0; i < 6; i++) { const a = P(192, 8, 108 - i * 7); px(a[0] - 2 + (i % 2) * 3, a[1], 4, 4, i % 2 ? '#5ab06a' : '#7ad084'); }
  // dây đèn
  const bulbs = ['#ff7a9a', '#ffd86a', '#7ae0ff', '#8aff9a'];
  for (const wall of [0, 1]) for (let i = 0; i < 13; i++) {
    const s = i * 16 + 4, z = H - 8 - Math.abs(Math.sin(i * 1.05)) * 6, a = wall ? P(s, 0, z) : P(0, s, z), n = wall ? P(s + 16, 0, H - 8 - Math.abs(Math.sin((i + 1) * 1.05)) * 6) : P(0, s + 16, H - 8 - Math.abs(Math.sin((i + 1) * 1.05)) * 6);
    if (i < 12) line(a, n, '#241c38');
    const on = (i + (t >> 3)) % 4; px(a[0] - 1, a[1] + 1, 3, 3, on ? bulbs[i % 4] : shade(bulbs[i % 4], -.4));
  }
}
function coatRack() {
  box(8, 16, 0, 14, 14, 3, '#5a3a2a'); box(13, 21, 3, 4, 4, 64, '#7a5036');
  box(9, 21, 58, 4, 4, 4, '#7a5036'); box(13, 27, 58, 4, 4, 4, '#7a5036');
  box(8, 27, 34, 12, 8, 26, '#3a3050'); box(10, 16, 62, 12, 12, 5, '#7a3ac0'); box(13, 19, 67, 6, 6, 9, '#7a3ac0'); px(...P(19, 25, 74), 2, 2, '#ffd86a');
}
function nightstand() {
  box(36, 4, 0, 30, 26, 30, '#a8713f');
  for (const z of [6, 18]) { face([P(40, 30, z), P(62, 30, z), P(62, 30, z + 9), P(40, 30, z + 9)], '#b98350'); px(...P(49, 30, z + 6), 5, 2, '#ffe0a0'); }
  nightLamp();
}
function nightLamp(dz = 0) {
  const on = lampOn ?? TIMES[time].lamp > 0;
  box(46, 10, 30 + dz, 12, 12, 3, '#4a8a8a'); box(50, 14, 33 + dz, 4, 4, 8, '#e9dcc4'); box(42, 6, 41 + dz, 20, 20, 16, on ? '#ffd880' : '#c8a870');
}
function bed() {
  box(68, 0, 0, 82, 8, 52, '#7a4a32'); box(74, 8, 38, 70, 2, 9, '#935e3c');
  for (const [x, y] of [[70, 8], [142, 8], [70, 112], [142, 112]]) box(x, y, 0, 6, 6, 8, '#4a2e22');
  box(68, 8, 8, 82, 112, 9, '#8a5638'); box(70, 8, 17, 78, 110, 12, '#f2eef8');
  box(76, 12, 29, 30, 22, 7, '#ffffff'); box(112, 12, 29, 30, 22, 7, '#ffd0e0');
  box(70, 42, 29, 78, 76, 4, '#4a78b0'); box(70, 42, 33, 78, 10, 3, '#ffffff');
  for (let x = 78; x < 146; x += 17) for (let y = 62; y < 112; y += 16) { const a = P(x, y, 33); px(a[0] - 3, a[1], 7, 1, '#ffd86a'); px(a[0], a[1] - 3, 1, 7, '#ffd86a'); px(a[0] - 1, a[1] - 1, 3, 3, '#ff9ac0'); }
  for (let y = 56; y < 118; y += 12) line(P(148, y, 29), P(148, y, 17), '#3a6090');
  box(70, 100, 33, 78, 10, 2, '#ff7488');
  // gối ôm và gấu bông
  box(82, 30, 36, 56, 9, 8, '#8ad0b0'); for (let x = 90; x < 136; x += 12) line(P(x, 39, 36), P(x, 39, 44), '#5aa888');
  box(112, 50, 33, 16, 12, 15, '#c98a52'); box(111, 50, 48, 18, 13, 13, '#d99c60'); box(111, 50, 61, 5, 5, 5, '#c98a52'); box(124, 50, 61, 5, 5, 5, '#c98a52');
  const f = P(118, 63, 55); px(f[0] - 6, f[1], 2, 2, INK); px(f[0] + 3, f[1] + 2, 2, 2, INK); px(f[0] - 2, f[1] + 4, 4, 3, '#ffe0b8'); px(f[0] - 1, f[1] + 4, 2, 2, INK);
  box(112, 62, 33, 6, 8, 6, '#c98a52'); box(123, 62, 33, 6, 8, 6, '#c98a52');
}
function vanity() {
  face(onR(152, 190, 34, 92), '#c99a5a'); poly(onR(156, 186, 38, 88), '#bfe8f4'); poly([P(160, 0, 48), P(166, 0, 48), P(182, 0, 82), P(176, 0, 82)], '#eefaff');
  for (const x of [149, 191]) box(x, 24, 0, 4, 4, 27, '#e9dcc4');
  box(148, 2, 27, 48, 28, 5, '#f4e8d2'); box(152, 6, 18, 18, 24, 9, '#e9dcc4'); px(...P(160, 30, 24), 4, 2, '#c99a5a');
  [['#ff7a9a', 178], ['#a07ae0', 186]].forEach(([c, x]) => { box(x, 8, 32, 5, 5, 8, c); box(x + 1, 9, 40, 3, 3, 3, '#ffe0a0'); });
  box(162, 10, 32, 8, 8, 4, '#5cc0c4');
  for (const [x, y] of [[163, 44], [177, 44], [163, 58], [177, 58]]) box(x, y, 0, 3, 3, 13, '#7a5036');
  box(161, 42, 13, 21, 21, 6, '#a880f0');
}
function wardrobe() {
  box(0, 128, 0, 40, 62, 96, '#8a5a38'); box(-1, 126, 96, 43, 66, 6, '#6e4630');
  for (const y of [132, 161]) { face([P(40, y, 8), P(40, y + 25, 8), P(40, y + 25, 90), P(40, y, 90)], '#7c4f32'); face([P(40, y + 5, 50), P(40, y + 20, 50), P(40, y + 20, 82), P(40, y + 5, 82)], '#6a422a'); }
  for (const y of [153, 165]) px(...P(40, y, 48), 2, 9, '#ffe0a0');
  box(6, 136, 102, 28, 30, 11, '#5cc0c4'); box(9, 140, 113, 22, 22, 9, '#ffd04a');
}
function rug() {
  oval(112, 150, 0, 46, '#f4e0b0'); oval(112, 150, 0, 40, '#3e9a94'); oval(112, 150, 0, 30, '#f4e0b0'); oval(112, 150, 0, 26, '#e8845a');
  for (let a = 0; a < 6.28; a += .52) { const p = P(112 + Math.cos(a) * 35, 150 + Math.sin(a) * 35); px(p[0], p[1], 2, 2, '#ffd86a'); }
}
function slippers() { for (const y of [126, 137]) { box(88, y, 0, 13, 7, 3, '#ff8aa8'); box(88, y, 3, 6, 7, 4, '#ffb0c4'); } }
function livingWall() {
  const sky = TIMES[time].sky;
  // cửa sổ
  face(onL(14, 60, 50, 106), '#f4e8d2'); face(onL(18, 56, 54, 102), sky[0]); poly(onL(20, 54, 56, 74), sky[1]);
  if (time === 'toi') for (let i = 0; i < 10; i++) { const a = P(0, 22 + (i * 13) % 30, 72 + (i * 17) % 28); px(a[0], a[1], 1, 1, '#fff6c8'); }
  line(P(0, 37, 54), P(0, 37, 102), '#f4e8d2'); line(P(0, 18, 78), P(0, 56, 78), '#f4e8d2');
  face(onL(10, 22, 40, 110), '#f0a04a'); face(onL(52, 64, 40, 110), '#f0a04a');
  // tranh mèo trên sofa
  face(onL(86, 130, 62, 98), '#c99a5a'); face(onL(90, 126, 66, 94), '#bfe0d8'); face(onL(100, 116, 70, 84), '#f4a640');
  poly([P(0, 116, 84), P(0, 111, 92), P(0, 108, 84)], '#f4a640'); poly([P(0, 108, 84), P(0, 105, 92), P(0, 100, 84)], '#f4a640');
  px(...P(0, 112, 80), 2, 2, INK); px(...P(0, 104, 80), 2, 2, INK);
  // tranh phong cảnh trên lò sưởi
  face(onR(22, 58, 72, 104), '#c99a5a'); face(onR(25, 55, 75, 101), sky[1]); poly([P(25, 0, 75), P(55, 0, 75), P(36, 0, 94)], '#5aa66a'); poly([P(38, 0, 75), P(55, 0, 75), P(48, 0, 88)], '#478a58'); px(...P(48, 0, 97), 4, 4, '#ffe070');
  // đồng hồ
  const k = P(166, 0, 92); for (let i = -9; i <= 9; i++) { const w = Math.round(Math.sqrt(81 - i * i)); px(k[0] - w, k[1] + i, w * 2, 1, INK); } for (let i = -7; i <= 7; i++) { const w = Math.round(Math.sqrt(49 - i * i)); px(k[0] - w, k[1] + i, w * 2, 1, '#fff4dc'); } line(k, [k[0], k[1] - 5], INK); line(k, [k[0] + 4, k[1] + 1], '#e2485a');
}
function aquarium() {
  box(78, 0, 0, 74, 16, 34, '#7a4a32');
  for (const x of [82, 117]) { face([P(x, 16, 5), P(x + 30, 16, 5), P(x + 30, 16, 29), P(x, 16, 29)], '#8a5638'); px(...P(x + 15, 16, 20), 3, 2, '#ffe0a0'); }
  box(80, 1, 34, 70, 12, 4, '#4a2e22');
  face([P(82, 12, 38), P(148, 12, 38), P(148, 12, 86), P(82, 12, 86)], '#2a86b8');
  poly([P(84, 12, 70), P(146, 12, 70), P(146, 12, 82), P(84, 12, 82)], '#4aa8d0');
  poly([P(83, 12, 39), P(147, 12, 39), P(147, 12, 46), P(83, 12, 46)], '#e8cd92');
  for (const [x, h] of [[88, 22], [94, 14], [136, 26], [142, 16]]) for (let i = 0; i < h; i += 3) px(...P(x + Math.sin(i / 3 + t / 9) * 2, 12, 46 + i), 3, 3, i % 6 ? '#4ab870' : '#2f9a5c');
  const speed = splash > 0 ? 4 : 1;
  V.fish.forEach(([c, off, z, v]) => {
    const u = (off + t * v * speed * .8) % 104, back = u > 52, x = 88 + (back ? 104 - u : u), [a, b] = P(x, 12, z + Math.sin(t / 8 + off) * 2), d = back ? -1 : 1;
    px(a - 4, b - 2, 9, 5, INK); px(a - 3, b - 1, 7, 3, c); px(a - d * 7 - 1, b - 2, 3, 5, c); px(a + d * 2, b - 1, 1, 1, INK);
  });
  for (let i = 0; i < 5; i++) { const z = 46 + (t * 1.5 + i * 9) % 38; px(...P(130 + (i % 2) * 3, 12, z), 2, 2, '#d8f4ff'); }
  box(80, 1, 86, 70, 12, 5, '#4a2e22');
  line(P(86, 12, 82), P(98, 12, 60), '#9ad8f0');
}
function fireplace() {
  box(14, 0, 0, 52, 18, 50, '#b8685a');
  for (let z = 8; z < 50; z += 8) { line(P(14, 18, z), P(66, 18, z), '#8a4a40'); for (let x = 18 + (z % 16 ? 6 : 0); x < 66; x += 13) line(P(x, 18, z - 8), P(x, 18, z), '#8a4a40'); }
  face([P(25, 18, 0), P(55, 18, 0), P(55, 18, 30), P(25, 18, 30)], '#241418');
  if (fire) for (let i = 0; i < 7; i++) { const x = 28 + i * 4, h = 7 + Math.abs(Math.sin(t / 2 + i * 1.7)) * 12 + (i > 1 && i < 5 ? 4 : 0); const [a, b] = P(x, 18, 3); px(a, b - h, 4, h, '#e2485a'); px(a + 1, b - h * .7, 3, h * .7, '#ff9a3a'); px(a + 1, b - h * .35, 2, h * .35, '#ffe070'); }
  box(28, 16, 0, 24, 5, 4, '#5a3a2a');
  box(10, 0, 50, 60, 22, 5, '#f4e8d2');
  box(16, 6, 55, 5, 5, 11, '#ffe0a0'); px(...P(18, 9, 70), 2, 4, '#ff9a3a');
  box(52, 6, 55, 9, 9, 8, '#5cc0c4'); for (let i = 0; i < 3; i++) px(...P(54 + i * 3, 10, 68 + i % 2 * 3), 4, 4, ['#ff7a9a', '#ffd04a', '#ff7a9a'][i]);
}
function palm() {
  box(172, 8, 0, 18, 18, 18, '#d98a5a'); box(179, 15, 18, 4, 4, 34, '#8a6a3a');
  const [a, b] = P(181, 17, 56);
  for (const [dx, dy] of [[-1.6, -.2], [-1.2, -1], [-.4, -1.5], [.5, -1.4], [1.3, -.9], [1.5, 0]]) for (let i = 0; i < 9; i++) px(a + dx * i * 2 - 3, b + dy * i * 2 + i * i / 6, 7 - i / 2, 3, i % 2 ? '#3f9a58' : '#5ab870');
}
function sofa() {
  box(0, 66, 0, 14, 98, 44, '#c24a66');
  box(4, 66, 0, 36, 98, 16, '#d85a74');
  for (const y of [74, 114]) box(14, y, 16, 26, 38, 7, '#e8748c');
  box(4, 66, 16, 36, 9, 14, '#c24a66');
  box(13, 80, 23, 8, 22, 17, '#ffd07a'); box(13, 122, 23, 8, 22, 17, '#5cc0c4');
  box(4, 155, 16, 36, 9, 14, '#c24a66');
}
function coffeeTable() {
  for (const [x, y] of [[66, 96], [96, 96], [66, 138], [96, 138]]) box(x, y, 0, 4, 4, 16, '#5a3a2a');
  box(62, 92, 16, 42, 54, 5, '#a8713f');
  box(70, 100, 21, 14, 20, 3, '#5cc0c4'); box(70, 100, 24, 14, 20, 2, '#f4e8d2');
  box(88, 126, 21, 7, 7, 8, '#fff4dc'); for (let i = 0; i < 4; i++) px(...P(91 + Math.sin(t / 5 + i) * 2, 129, 33 + i * 4), 1, 2, '#ffffff');
  box(76, 130, 21, 12, 12, 2, '#f4f0ff'); box(79, 133, 23, 6, 6, 4, '#c98a52');
}
function bookcase() {
  box(0, 172, 0, 18, 28, 76, '#8a5a38');
  for (const z of [8, 32, 54]) { face([P(18, 175, z), P(18, 197, z), P(18, 197, z + 18), P(18, 175, z + 18)], '#4a2e22'); ['#ff6a72', '#ffd04a', '#5cc0c4', '#8ad07a', '#a07ae0', '#f4eee0'].forEach((c, i) => { const h = 11 + (i * 5 + z) % 6; poly([P(18, 176 + i * 3.4, z), P(18, 179 + i * 3.4, z), P(18, 179 + i * 3.4, z + h), P(18, 176 + i * 3.4, z + h)], c); }); }
  box(4, 178, 76, 10, 10, 9, '#d98a5a'); for (let i = 0; i < 4; i++) px(...P(14, 186 - i * 3, 88 + i % 2 * 4), 4, 4, '#5ab870');
}
function floorLamp() {
  box(40, 180, 0, 12, 12, 3, '#4a2e22'); box(45, 185, 3, 2, 2, 60, '#c99a5a'); box(36, 176, 60, 20, 20, 16, lampIsOn() ? '#ffd880' : '#c8a870');
}
function beanbag() { oval(158, 76, 0, 20, '#8d5d3a'); box(144, 62, 0, 28, 28, 11, '#5a8ad0'); box(147, 65, 11, 22, 22, 7, '#6a9ae0'); box(150, 62, 18, 16, 8, 9, '#5a8ad0'); }
function chandelier() {
  const [a, b] = P(100, 100, 152), s = Math.round(Math.sin(t / 14) * 2);
  line([a, b - 46], [a + s, b - 14], '#241c38');
  [[0, 0, 5], [-22, 4, 3], [22, 4, 3], [-11, 13, 3], [11, 13, 3]].forEach(([dx, dy, r], i) => { line([a + s, b - 14], [a + s + dx, b + dy - r], '#c99a5a'); const c = (i + (t >> 3)) % 3 ? '#ffe070' : '#fff6c8', x = a + s + dx, y = b + dy; px(x - r, y - 1, r * 2 + 1, 3, c); px(x - 1, y - r, 3, r * 2 + 1, c); px(x - 2, y - 2, 5, 5, c); });
}
const steam = (x, y, z) => { for (let i = 0; i < 3; i++) { const u = (t + i * 7) % 20, [a, b] = P(x, y, z + u); px(a + Math.sin((t + i * 9) / 4) * 3, b, u < 10 ? 3 : 2, 2, '#fff4ee'); } };
const flat = (x, y0, y1, z0, z1, c) => face([P(x, y1, z0), P(x, y0, z0), P(x, y0, z1), P(x, y1, z1)], c);
const front = (y, x0, x1, z0, z1, c) => face([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], c);
function kitchen() {
  room('#b4745c');
  for (let x = 0; x < S; x += 25) for (let y = 0; y < S; y += 25) floorRect(x, y, 25, 25, (x + y) / 25 % 2 ? '#e8d8bc' : '#c98a68');
  // gạch ốp tường
  for (let i = 0; i < 148; i += 12) for (let z = 36; z < 60; z += 12) { face(onR(i, i + 12, z, z + 12), '#e4f0ee', '#9cbcbc'); face(onL(i + 30 < 150 ? i + 30 : 138, i + 30 < 150 ? i + 42 : 150, z, z + 12), '#d4e4e2', '#90b0b0'); }
  // cửa sổ, chậu rau thơm
  const sky = TIMES[time].sky;
  face(onL(100, 146, 66, 110), '#f4e8d2'); face(onL(104, 142, 70, 106), sky[0]); poly(onL(106, 140, 72, 86), sky[1]);
  line(P(0, 123, 70), P(0, 123, 106), '#f4e8d2'); box(0, 98, 62, 7, 50, 4, '#e9d4b0');
  for (const y of [106, 122, 138]) { box(1, y, 66, 5, 7, 7, '#d98a5a'); for (let i = 0; i < 4; i++) px(...P(4, y + 6 - i * 2, 76 + i % 2 * 4), 3, 3, i % 2 ? '#3f9a58' : '#6ac47c'); }
  // kệ gia vị
  box(0, 36, 78, 9, 54, 3, '#7a4a32');
  ['#e2485a', '#ffd04a', '#8ad07a', '#f4eee0', '#a8713f', '#ff9a5a'].forEach((c, i) => { box(2, 39 + i * 8.5, 81, 5, 6, 10, c); box(2, 40 + i * 8.5, 91, 4, 4, 3, '#5a3a2a'); });
  // đồng hồ, giá treo muôi
  const k = P(112, 0, 92); for (let i = -10; i <= 10; i++) { const w = Math.round(Math.sqrt(100 - i * i)); px(k[0] - w, k[1] + i, w * 2, 1, '#e2647a'); } for (let i = -7; i <= 7; i++) { const w = Math.round(Math.sqrt(49 - i * i)); px(k[0] - w, k[1] + i, w * 2, 1, '#fff4dc'); } line(k, [k[0], k[1] - 5], INK); line(k, [k[0] + 4, k[1] + 1], INK);
  line(P(24, 1, 92), P(84, 1, 92), '#4a2e22');
  [30, 44, 58, 72].forEach((x, i) => { line(P(x, 1, 92), P(x, 1, 78), '#d8d8e8'); const [a, b] = P(x, 1, 76); px(a - 3, b - 2, 7, i % 2 ? 4 : 7, i % 2 ? '#c99a5a' : '#c8c8d8'); });
  // dãy bếp bên phải
  box(0, 0, 0, 150, 32, 34, '#6aa0a0'); box(0, 0, 34, 152, 35, 4, '#f4e8d2');
  for (const x of [96, 122]) { front(32, x, x + 22, 4, 30, '#7ab4b0'); px(...P(x + 9, 32, 24), 5, 2, '#ffe0a0'); }
  if (V.tools['Lò nướng']) {
  // lò nướng
  front(32, 36, 86, 3, 31, '#d8d8e4'); front(32, 41, 81, 6, 22, burn ? '#c8602a' : '#3a3050'); front(32, 46, 76, 8, 13, burn ? '#ffc060' : '#4a4060');
  for (const x of [46, 56, 66, 76]) px(...P(x, 32, 28), 3, 3, INK);
  }
  // bếp, nồi, chảo
  if (V.tools['Bếp']) {
  box(36, 4, 38, 52, 26, 3, '#3a3448');
  for (const x of [50, 74]) { oval(x, 17, 42, 9, '#1c1828'); if (burn) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t / 3; px(...P(x + Math.cos(a) * 8, 17 + Math.sin(a) * 8, 43 + (i + t) % 2), 2, 2, i % 2 ? '#5ab8ff' : '#ff9a3a'); } }
  }
  if (V.tools['Nồi']) {
  box(41, 9, 45, 18, 16, 13, '#e2647a'); box(40, 8, 58, 20, 18, 3, '#f0889a'); box(48, 15, 61, 4, 4, 4, INK); if (burn && V.tools['Bếp']) steam(50, 17, 68);
  }
  if (V.tools['Chảo']) {
  oval(74, 17, 45, 11, '#1c1828'); oval(74, 17, 47, 11, '#4a4458'); oval(74, 17, 48, 8, '#2a2438'); box(73, 27, 45, 4, 16, 3, '#2a2438'); oval(74, 17, 49, 5, '#fff4dc'); oval(74, 17, 50, 2, '#ffc030');
  }
  // nồi cơm, máy xay
  if (V.tools['Nồi cơm']) {
  box(98, 6, 38, 20, 20, 15, '#f4f0fa'); box(100, 8, 53, 16, 16, 5, '#d8d0ea'); px(...P(108, 26, 46), 3, 3, '#e2485a'); if (burn) steam(108, 16, 60);
  }
  if (V.tools['Máy xay']) {
  box(128, 8, 38, 13, 13, 9, '#4a4458'); box(129, 9, 47, 11, 11, 18, '#bfe8f4'); front(20, 130, 139, 48, 58, '#ff7a9a'); box(128, 8, 65, 13, 13, 4, '#e2647a');
  }
  if (V.tools['Tủ lạnh']) {
  // tủ lạnh
  box(160, 0, 0, 38, 36, 94, '#e8f0fa');
  if (door) {
    front(36, 163, 195, 6, 58, '#bfe0f0');
    for (const z of [22, 40]) line(P(163, 36, z), P(195, 36, z), '#7aa0b8');
    [[166, 8, '#ffffff'], [176, 8, '#ff7a9a'], [186, 8, '#8ad07a'], [168, 24, '#ffd04a'], [182, 24, '#ff9a5a'], [172, 42, '#e2485a'], [185, 42, '#a07ae0']].forEach(([x, z, c]) => front(36, x, x + 7, z, z + 11, c));
    box(160, 36, 4, 3, 30, 56, '#d8e4f4');
  } else { line(P(160, 36, 60), P(198, 36, 60), '#8aa0c0'); box(165, 36, 30, 3, 3, 22, '#8aa0c0'); box(165, 36, 66, 3, 3, 18, '#8aa0c0'); }
  front(36, 176, 184, 72, 82, '#ffd04a'); front(36, 186, 192, 68, 76, '#ff8aa8');
  }
  // dãy bếp bên trái: thớt dao, nồi hấp
  box(0, 35, 0, 30, 115, 34, '#6aa0a0'); box(0, 35, 34, 34, 117, 4, '#f4e8d2');
  for (const y of [40, 68, 96, 124]) { flat(30, y, y + 22, 4, 30, '#7ab4b0'); px(...P(30, y + 14, 24), 5, 2, '#ffe0a0'); }
  if (V.tools['Thớt']) {
  box(6, 48, 38, 22, 34, 3, '#c99a5a'); box(12, 56, 41, 8, 8, 5, '#e2485a'); box(16, 68, 41, 5, 12, 3, '#ff9a3a'); box(8, 70, 41, 4, 4, 4, '#6ac47c');
  line(P(24, 52, 43), P(24, 68, 43), '#e8e8f4'); line(P(23, 52, 43), P(23, 66, 43), '#c0c0d0'); line(P(24, 68, 43), P(24, 77, 43), '#4a2e22'); line(P(23, 68, 43), P(23, 77, 43), '#4a2e22');
  }
  if (V.tools['Nồi hấp']) {
  box(5, 100, 38, 24, 24, 9, '#d9a866'); box(5, 100, 47, 24, 24, 9, '#e8b874'); box(7, 102, 56, 20, 20, 4, '#c99a5a'); box(15, 110, 60, 4, 4, 4, '#7a4a32'); if (burn) steam(17, 112, 66);
  }
  // bàn ăn, ghế, giỏ trái cây
  oval(108, 138, 0, 46, '#b07a58');
  const chair = (x, y, back) => { for (const [a, b] of [[0, 0], [14, 0], [0, 14], [14, 14]]) box(x + a, y + b, 0, 3, 3, 18, '#7a4a32'); box(x, y, 18, 17, 17, 3, '#e8745a'); if (back) box(x, y, 21, 3, 17, 22, '#c9603f'); };
  chair(62, 128, true);
  slot('table', () => {
  for (const [x, y] of [[86, 116], [126, 116], [86, 156], [126, 156]]) box(x, y, 0, 4, 4, 24, '#7a4a32');
  box(82, 112, 24, 52, 52, 4, '#a8713f'); box(92, 112, 28, 32, 52, 1, '#fff4dc'); for (let y = 118; y < 162; y += 10) line(P(92, y, 29), P(124, y, 29), '#e2647a');
  box(99, 128, 29, 20, 20, 7, '#c99a5a');
  [[101, 130, '#e2485a'], [110, 132, '#ff9a3a'], [103, 139, '#ffd04a'], [111, 140, '#8ad07a']].forEach(([x, y, c]) => box(x, y, 36, 6, 6, 6, c));
  box(92, 152, 29, 8, 8, 8, '#5cc0c4'); oval(118, 118, 29, 7, '#ffffff'); oval(118, 118, 30, 4, '#ffd07a');
  });
  chair(142, 130, false);
  // đèn trần
  const [a, b] = P(100, 100, 186); line([a, b - 22], [a, b], '#241c38'); px(a - 6, b, 13, 4, '#3a3050'); px(a - 11, b + 4, 23, 6, '#e2647a'); px(a - 14, b + 10, 29, 3, '#c24a66'); px(a - 4, b + 13, 9, 4, lampIsOn() ? '#fff6c8' : '#c8a870');
}
function house() {
  box(18, 4, 0, 104, 56, 62, '#e8c89a');
  front(60, 56, 84, 0, 40, '#8a4a38'); px(...P(79, 60, 22), 3, 3, '#ffe0a0');
  for (const x of [28, 96]) { front(60, x, x + 18, 20, 42, TIMES[time].lamp ? '#ffd86a' : '#9ad0e8'); line(P(x + 9, 60, 20), P(x + 9, 60, 42), '#f4e8d2'); }
  for (const y of [14, 36]) face([P(122, y, 24), P(122, y + 14, 24), P(122, y + 14, 44), P(122, y, 44)], TIMES[time].lamp ? '#e8b84a' : '#78b0c8');
  for (let i = 0; i < 6; i++) box(12 + i * 5, 0 + i * 5, 62 + i * 6, 116 - i * 10, 64 - i * 10, 7, i % 2 ? '#c85a5a' : '#b84a52');
  box(86, 22, 92, 12, 12, 24, '#8a5a4a');
  for (let i = 0; i < 3; i++) { const u = (t + i * 14) % 42, [a, b] = P(92, 28, 118 + u); px(a + Math.sin(u / 6) * 5, b, 5 + u / 8, 4, '#e8e4f0'); }
}
function mailbox() {
  box(134, 56, 0, 5, 5, 22, '#7a5036'); box(128, 52, 22, 18, 13, 13, '#e85a5a'); box(128, 52, 35, 18, 13, 3, '#ff7a72');
  front(65, 131, 143, 29, 31, INK);
  const up = (t >> 3) % 2; box(146, 56, 28, 2, 2, 14, '#f4e8d2'); box(146, 56, 36 + up * 2, 2, 10, 7, '#ffd04a');
}
function fence(x0, y0, x1, y1) {
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 18);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; box(x, y, 0, 4, 4, 17, '#f4f0e8'); }
  for (const z of [6, 12]) line(P(x0, y0 + 2, z), P(x1 + 2, y1 + 2, z), '#d8d0c0');
}
function lantern(x, y) { box(x, y, 0, 3, 3, 32, '#4a3a4a'); box(x - 3, y - 3, 32, 9, 9, 10, lampIsOn() ? '#ffd86a' : '#c8a870'); box(x - 4, y - 4, 42, 11, 11, 3, '#c24a66'); }
function well() {
  oval(34, 130, 0, 22, '#9a9aa8'); box(18, 116, 0, 32, 30, 16, '#b8b8c8'); floorRect(23, 121, 22, 20, '#3a78a8', 16);
  box(18, 128, 16, 4, 4, 30, '#7a5036'); box(46, 128, 16, 4, 4, 30, '#7a5036'); box(12, 116, 46, 44, 28, 6, '#c85a5a'); box(18, 122, 52, 32, 16, 5, '#b84a52');
}
function scarecrow() {
  box(62, 196, 0, 4, 4, 34, '#7a5036'); box(52, 197, 24, 24, 3, 3, '#7a5036'); box(58, 193, 18, 13, 10, 15, '#c24a66');
  box(58, 193, 33, 13, 11, 12, '#f0d090'); px(...P(62, 204, 40), 2, 2, INK); px(...P(68, 204, 40), 2, 2, INK); box(52, 188, 45, 25, 21, 3, '#c99a3a'); box(58, 193, 48, 13, 11, 7, '#d8aa4a');
}
function windmill() {
  box(22, 258, 0, 36, 34, 56, '#e8dcc8'); box(26, 262, 56, 28, 26, 16, '#c85a5a'); front(292, 34, 46, 0, 22, '#8a4a38');
  const [a, b] = P(40, 294, 58), r = t / 9;
  for (let i = 0; i < 4; i++) { const q = r + i * Math.PI / 2, c = Math.cos(q), s = Math.sin(q); poly([[a, b], [a + c * 36 - s * 9, b + s * 36 + c * 9], [a + c * 36, b + s * 36]], '#f4f0fa'); line([a, b], [a + c * 36, b + s * 36], '#7a5036'); }
  px(a - 2, b - 2, 5, 5, INK);
}
function swing() {
  const s = Math.sin(t / 8) * 5;
  box(36, 328, 0, 4, 4, 46, '#8a5a3a'); box(84, 328, 0, 4, 4, 46, '#8a5a3a');
  line(P(56, 330 + s, 14), P(56, 330, 46), INK); line(P(70, 330 + s, 14), P(70, 330, 46), INK); box(52, 326 + s, 11, 22, 9, 3, '#e8745a'); box(36, 328, 46, 52, 4, 4, '#8a5a3a');
}
function bench() { for (const x of [186, 226]) box(x, 318, 0, 5, 16, 11, '#8a8a9a'); box(182, 316, 11, 54, 20, 4, '#b8b8c8'); box(182, 332, 15, 54, 4, 13, '#a8a8b8'); }
function beehive() { box(362, 104, 0, 4, 4, 14, '#7a5036'); [20, 24, 20, 12].forEach((w, i) => box(364 - w / 2, 106 - w / 2, 12 + i * 8, w, w, 8, i % 2 ? '#e8b040' : '#ffc850')); for (let i = 0; i < 3; i++) { const q = t / 6 + i * 2.1, [a, b] = P(364 + Math.cos(q) * 24, 106 + Math.sin(q) * 18, 30 + Math.sin(q * 2) * 9); px(a, b, 3, 2, '#ffd83a'); px(a + 1, b - 1, 2, 1, '#ffffff'); } }
function greenhouse() {
  box(354, 158, 0, 48, 58, 8, '#8a9a9a'); box(358, 162, 8, 40, 50, 30, '#a8e0e0'); box(366, 162, 38, 24, 50, 12, '#c8f0f0');
  for (const y of [178, 196]) line(P(398, y, 8), P(398, y, 38), '#f4f8f8'); for (const x of [371, 384]) line(P(x, 212, 8), P(x, 212, 38), '#f4f8f8');
  for (const x of [366, 379, 390]) px(...P(x, 212, 20), 5, 7, '#4aa860');
}
function fountain() {
  oval(372, 290, 0, 36, '#8a8a9a'); oval(372, 290, 5, 34, '#c8c8d8'); oval(372, 290, 7, 28, '#4aa0d0');
  for (let i = 0; i < 2; i++) { const q = t / 14 + i * Math.PI, [a, b] = P(372 + Math.cos(q) * 18, 290 + Math.sin(q) * 18, 8); px(a - 3, b - 1, 7, 3, i ? '#ff8a3a' : '#f4f4ff'); px(a - 5, b - 2, 2, 5, '#ff8a3a'); }
  box(368, 286, 7, 8, 8, 24, '#c8c8d8'); box(364, 282, 31, 16, 16, 4, '#b8b8c8');
  for (let i = 0; i < 8; i++) { const u = ((t + i * 3) % 14) / 14, q = i * .8, [a, b] = P(372 + Math.cos(q) * 22 * u, 290 + Math.sin(q) * 22 * u, 38 + 18 * u - 46 * u * u); px(a, b, 2, 3, '#d8f4ff'); }
}
function tag(sx, sy, text, bg = '#f4e0b0') {
  g.font = 'bold 11px monospace'; const w = Math.round(g.measureText(text).width) + 8;
  px(sx - w / 2 - 1, sy - 9, w + 2, 15, INK); px(sx - w / 2, sy - 8, w, 13, bg);
  g.fillStyle = INK; g.textAlign = 'center'; g.fillText(text, sx, sy + 2); g.textAlign = 'left';
}
function person(x, y, cloth, hair, bob = 0) {
  oval(x, y, 0, 9, '#8a7a68');
  const [bx, by] = P(x, y), a = bx - 10, b = by - 36 - bob, r = (u, v, w, h, c) => px(a + u, b + v, w, h, c);
  r(5, 30, 4, 6, INK); r(12, 30, 4, 6, INK); r(3, 18, 15, 14, INK); r(4, 19, 13, 12, cloth); r(1, 19, 3, 9, cloth); r(17, 19, 3, 9, cloth); r(1, 27, 3, 3, '#ffd0a8'); r(17, 27, 3, 3, '#ffd0a8');
  r(4, 4, 14, 15, INK); r(5, 5, 12, 13, '#ffd0a8'); r(5, 3, 12, 5, hair); r(4, 6, 2, 9, hair); r(16, 6, 2, 9, hair); r(7, 11, 2, 3, INK); r(13, 11, 2, 3, INK); r(9, 15, 4, 1, '#b0484a');
}
const HX = i => (i < 2 ? i : i + 1) * 130 - 90, MART = 142, GATE = 200;
const Q = (x, y, z = 0) => [220 + x - y, 100 + (x + y) / 2 - z];
const lit = () => TIMES[time].lamp > 0;
// người (toạ độ màn hình, chân ở x,y); back = quay lưng
function walker(x, y, cloth, hair, s = 1.2, step = 0, back = false) {
  const r = (u, v, w, h, c) => px(x + u * s, y + v * s, Math.ceil(w * s), Math.ceil(h * s), c);
  r(-8, -2, 16, 4, 'rgba(0,0,0,.22)');
  r(-6, -8, 5, 8 - step * 2, INK); r(1, -8, 5, 8 - (1 - step) * 2, INK);
  r(-8, -21, 16, 14, INK); r(-7, -20, 14, 12, cloth); r(-10, -20, 3, 10, cloth); r(7, -20, 3, 10, cloth); r(-10, -10, 3, 3, '#ffd0a8'); r(7, -10, 3, 3, '#ffd0a8');
  r(-8, -36, 16, 16, INK); r(-7, -35, 14, 14, back ? hair : '#ffd0a8'); r(-7, -36, 14, 5, hair); r(-8, -33, 3, 11, hair); r(5, -33, 3, 11, hair);
  if (!back) { r(-4, -28, 2, 3, INK); r(2, -28, 2, 3, INK); r(-2, -23, 4, 1, '#b0484a'); }
}
function homeAt(f, i, x) {
  const h = 42 + (i % 3) * 7, y = 8;
  box(x, y, 0, 80, 54, h, f.wall);
  front(y + 54, x + 31, x + 51, 0, 28, shade(f.roof, -.3)); px(...P(x + 46, y + 54, 15), 3, 3, '#ffe0a0');
  for (const u of [6, 57]) front(y + 54, x + u, x + u + 17, 14, 31, lit() ? '#ffd86a' : '#9ad0e8');
  face([P(x + 80, y + 14, 14), P(x + 80, y + 38, 14), P(x + 80, y + 38, 31), P(x + 80, y + 14, 31)], lit() ? '#e8b84a' : '#78b0c8');
  for (let k = 0; k < 4; k++) box(x - 5 + k * 6, y - 5 + k * 6, h + k * 6, 90 - k * 12, 64 - k * 12, 6, k % 2 ? shade(f.roof, .14) : f.roof);
  // mỗi nhà một món riêng theo tính người ở
  const d = y + 62;
  if (i === 0) [4, 14, 24, 62, 72].forEach((u, k) => { box(x + u, d, 0, 6, 6, 5, '#d98a5a'); box(x + u + 1, d + 1, 8, 4, 4, 4, ['#ff7a9a', '#ffd04a', '#ff9ab0'][k % 3]); });
  if (i === 1) { box(x + 62, d, 0, 18, 14, 13, '#c8c8d8'); box(x + 61, d - 1, 13, 20, 16, 3, '#8a8a9a'); for (let k = 0; k < 3; k++) { const u = (t + k * 8) % 24, [a, b] = P(x + 71, d + 7, 18 + u); px(a + Math.sin(u / 3) * 3, b, 3, 3, '#fff4ee'); } }
  if (i === 2) { for (let k = 0; k < 6; k++) face([P(x + 25 + k * 6, y + 54, 36), P(x + 31 + k * 6, y + 54, 36), P(x + 31 + k * 6, y + 66, 29), P(x + 25 + k * 6, y + 66, 29)], k % 2 ? '#ffffff' : '#ff7a9a'); box(x + 60, d, 0, 20, 12, 12, '#f4d0a0'); box(x + 64, d + 2, 12, 12, 8, 6, '#ff9ab0'); }
  if (i === 3) { box(x + 90, 40, 0, 8, 8, 30, '#6a4a32'); box(x + 80, 30, 30, 28, 28, 18, '#3f8a48'); box(x + 86, 36, 48, 16, 16, 8, '#55a455'); box(x + 6, d, 8, 26, 9, 3, '#8a5a3a'); box(x + 8, d + 2, 0, 3, 3, 8, '#8a5a3a'); box(x + 27, d + 2, 0, 3, 3, 8, '#8a5a3a'); }
  if (i === 4) { const s = Math.sin(t / 9) * 3; line(P(x + 68, d, 10), P(x + 68 + s, d, 52), INK); box(x + 62 + s, d - 4, 52, 11, 9, 14, '#ff5a6a'); box(x + 62, d - 2, 0, 12, 10, 10, '#ffd04a'); }
  if (i === 5) { for (const u of [8, 30]) { const [a, b] = P(x + u, d + 4, 7); box(x + u - 6, d + 3, 1, 12, 2, 12, '#2a2a34'); px(a - 2, b - 2, 4, 4, '#d8d8e8'); } box(x + 8, d + 3, 8, 22, 2, 3, '#e85a5a'); }
  if (i === 6) { box(x + 60, d, 0, 20, 10, 18, '#c8783a'); box(x + 66, d + 2, 18, 8, 6, 4, INK); px(...P(x + 66, d + 10, 10), 6, 6, '#ffd04a'); }
  if (i === 7) for (let k = 0; k < 4; k++) { box(x + 4 + k * 11, d, 0, 8, 8, 9, '#d98a5a'); box(x + 5 + k * 11, d + 1, 9, 6, 6, 6 + (k % 2) * 5, '#4aa860'); }
}
function mart(x) {
  box(x, 0, 0, 110, 64, 62, '#f4f0e8'); box(x - 4, -4, 62, 118, 72, 8, '#4a88b8');
  front(64, x + 36, x + 74, 0, 34, '#9ad0e8'); line(P(x + 55, 64, 0), P(x + 55, 64, 34), '#f4f8ff');
  for (const u of [6, 82]) front(64, x + u, x + u + 22, 8, 30, lit() ? '#ffd86a' : '#bfe4f4');
  for (let k = 0; k < 6; k++) face([P(x + 30 + k * 8, 64, 46), P(x + 38 + k * 8, 64, 46), P(x + 38 + k * 8, 80, 36), P(x + 30 + k * 8, 80, 36)], k % 2 ? '#ffffff' : '#e85a5a');
  tag(...P(x + 55, 64, 58), 'SIÊU THỊ', '#ffd04a');
}
// sân và cổng nhà mình: trượt cùng con phố
function yard(pan) {
  const keep = [OX, OY];
  org(keep[0] - pan, keep[1] - pan / 2);
  floorRect(-600, 196, 2300, 340, '#6ca850');
  for (let i = 0; i < 110; i++) { const x = (((i * 53 - pan) % 700) + 700) % 700 - 220 + pan, [a, b] = P(x, 200 + (i * 29) % 190); px(a, b, 2, 2, i % 3 ? '#86bc62' : '#5a9048'); }
  floorRect(160, 196, 74, 200, '#d8c098');
  const picket = x => { box(x, 196, 0, 4, 4, 17, '#f4f0e8'); };
  for (let x = -592; x < 146; x += 14) if (x - pan > -420) picket(x);
  line(P(-600, 198, 7), P(148, 198, 7), '#d8d0c0'); line(P(-600, 198, 13), P(148, 198, 13), '#d8d0c0');
  const post = x => { box(x, 193, 0, 10, 10, 34, '#a8713f'); box(x - 2, 191, 34, 14, 14, 4, '#c99a5a'); box(x + 2, 195, 38, 6, 6, 8, lampIsOn() ? '#ffd86a' : '#c8a870'); };
  post(148); box(158, 203, 4, 4, 30, 24, '#c99a5a'); // cánh cổng mở vào trong
  post(236); box(232, 203, 4, 4, 30, 24, '#c99a5a');
  for (let x = 250; x < 1500; x += 14) if (x - pan < 560) picket(x);
  line(P(248, 198, 7), P(1500, 198, 7), '#d8d0c0'); line(P(248, 198, 13), P(1500, 198, 13), '#d8d0c0');
  // hộp thư
  box(258, 208, 0, 4, 4, 20, '#7a5036'); box(251, 204, 20, 18, 12, 12, '#e85a5a'); box(251, 204, 32, 18, 12, 3, '#ff7a72'); front(216, 254, 266, 26, 28, INK); box(269, 208, 28 + ((t >> 3) % 2) * 2, 2, 9, 6, '#ffd04a');
  // Lame quay lưng ở cổng
  org(...keep);
  const [x, y] = Q(196 - pan, 216), j = hop > 0 ? Math.round(Math.sin((24 - hop) / 24 * Math.PI) * 14) : 0, b = y - j;
  lameScreen(x, b + 4, 1.5);
}
const AISLES = [
  [[50, 14, 40], 36, 32, 'Đồ khô', 'gạo 8, mì sợi 10, bột mì 10, đường 6, muối 4, rong biển 15'],
  [[126, 14, 40], 36, 32, 'Gia vị', 'dầu ăn 8, nước mắm 8, nước tương 8, bơ 15, mật ong 20, sô-cô-la 20'],
  [[18, 52, 40], 30, 34, 'Tủ mát', 'trứng 10, sữa 12, đậu phụ 10, phô mai 20, đá viên 4'],
  [[18, 122, 40], 30, 34, 'Thịt cá', 'thịt heo 25, thịt gà 25, thịt bò 40, cá 30, tôm 35'],
  [[96, 90, 30], 30, 28, 'Hạt giống', 'cải 15, xà lách 18, hành 12, cà rốt 23… nhân sâm 375; cây giống 600–1200; phân bón 8'],
  [[176, 60, 30], 26, 34, 'Đồ nhà', 'nội thất và dụng cụ bếp: thớt 150, nồi 150, chảo 180, tủ lạnh 450, lò nướng 1350; thức ăn thú 10'],
];
function shelf(x, y, w, d, colors, side) {
  box(x, y, 0, w, d, 62, '#c99a6a');
  for (const z of [6, 26, 46]) {
    if (side) { face([P(x + w, y + 3, z), P(x + w, y + d - 3, z), P(x + w, y + d - 3, z + 14), P(x + w, y + 3, z + 14)], '#5a3a2a'); for (let i = 0; i < (d - 10) / 10; i++) box(x + w - 2, y + 5 + i * 10, z, 4, 7, 9 + i % 3, colors[(i + z) % colors.length]); }
    else { front(y + d, x + 3, x + w - 3, z, z + 14, '#5a3a2a'); for (let i = 0; i < (w - 10) / 10; i++) box(x + 5 + i * 10, y + d - 2, z, 7, 4, 9 + i % 3, colors[(i + z) % colors.length]); }
  }
}
function market() {
  room('#5a8aa0');
  for (let x = 0; x < S; x += 25) for (let y = 0; y < S; y += 25) floorRect(x, y, 25, 25, (x + y) / 25 % 2 ? '#e4e8ee' : '#c8d0da');
  shelf(14, 0, 70, 24, ['#f4eee0', '#ffd04a', '#c99a5a', '#8ad07a'], false);
  shelf(92, 0, 70, 24, ['#e2485a', '#a8713f', '#ff9a5a', '#5cc0c4'], false);
  shelf(0, 26, 24, 62, ['#ffffff', '#bfe8f4', '#ffd07a'], true);
  box(0, 96, 0, 30, 70, 30, '#e8f0fa'); face([P(2, 98, 30), P(28, 98, 30), P(28, 164, 30), P(2, 164, 30)], '#bfe0f0');
  [['#e8707a', 106], ['#f0c0a0', 120], ['#c8404a', 134], ['#ff9a6a', 148]].forEach(([c, y]) => box(7, y, 30, 16, 10, 5, c));
  box(72, 68, 0, 48, 44, 18, '#8a5a38');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { box(76 + i * 11, 72 + j * 13, 18, 8, 9, 12, ['#8ad07a', '#ffd04a', '#ff8a6a', '#a07ae0'][(i + j) % 4]); px(...P(80 + i * 11, 81 + j * 13, 27), 3, 3, '#ffffff'); }
  box(158, 36, 0, 34, 44, 10, '#d85a74'); box(158, 36, 10, 10, 44, 24, '#c24a66'); box(172, 60, 10, 4, 4, 30, '#c99a5a'); box(166, 54, 40, 16, 16, 13, '#ffd880');
  person(118, 172, '#e85a5a', '#4a2e22');
  box(128, 140, 0, 30, 58, 28, '#4a88b8'); box(126, 138, 28, 34, 62, 4, '#f4e8d2'); box(134, 148, 32, 16, 14, 14, '#3a3448'); box(140, 176, 32, 10, 10, 8, '#ffd04a');
  lame();
  AISLES.forEach(([p, , , name]) => tag(...P(p[0], p[1], p[2] + 40), name));
  tag(...P(143, 169, 58), 'QUẦY THU MUA', '#ffd04a');
}
function medal(y, z, c, ribbon) {
  const [a, b] = P(0, y, z); px(a - 4, b - 10, 3, 8, ribbon); px(a + 1, b - 10, 3, 8, ribbon);
  for (let i = -5; i <= 5; i++) { const w = Math.round(Math.sqrt(25 - i * i)); px(a - w - 1, b + i, w * 2 + 2, 1, INK); px(a - w, b + i, w * 2, 1, c); }
  px(a - 2, b - 3, 2, 3, shade(c, .55));
}
// cúp: ô c là màu, null là bóng mờ chưa đạt
function cup(x, y, z, c) {
  const [a, b] = P(x, y, z), body = c || '#5a5070', hi = c ? shade(c, .5) : '#6e648a';
  const r = (u, v, w, h, col) => px(a + u, b + v, w, h, col);
  r(-7, -3, 15, 4, shade(body, -.35)); r(-2, -9, 5, 6, body); r(-9, -23, 19, 15, INK); r(-8, -22, 17, 12, body); r(-5, -10, 11, 2, body);
  r(-13, -20, 5, 2, body); r(-13, -18, 2, 6, body); r(9, -20, 5, 2, body); r(12, -18, 2, 6, body); r(-6, -20, 2, 8, hi);
  if (!c) { r(-1, -20, 3, 6, '#2c2347'); r(-1, -12, 3, 2, '#2c2347'); }
  else if ((t + x) % 24 < 8) { r(5, -27, 1, 7, '#fff'); r(2, -24, 7, 1, '#fff'); }
}
const beam = (x, y, z, a = .08) => { const [ax, ay] = P(x, y, 150), [bx, by] = P(x, y, z); g.globalCompositeOperation = 'lighter'; poly([[ax - 3, ay], [ax + 3, ay], [bx + 20, by], [bx - 20, by]], `rgba(255,232,170,${a})`); g.globalCompositeOperation = 'source-over'; };
function gallery() {
  room('#5a3a5a');
  for (let x = 0; x < S; x += 40) for (let y = 0; y < S; y += 40) floorRect(x, y, 40, 40, (x + y) / 40 % 2 ? '#4a3a58' : '#55446a');
  floorRect(74, 0, 56, S, '#a8324a'); floorRect(78, 0, 4, S, '#ffd04a'); floorRect(122, 0, 4, S, '#ffd04a');
  // bảng huy chương (tường trái)
  face(onL(18, 98, 44, 108), '#c99a5a'); face(onL(22, 94, 48, 104), '#2c2347');
  V.medals.slice(0, 4).forEach((c, i) => medal(32 + i * 18, 86, c, ['#e2485a', '#4a78b0', '#5ab870', '#a07ae0'][i]));
  V.medals.slice(4, 8).forEach((c, i) => medal(32 + i * 18, 62, c, ['#e2485a', '#4a78b0', '#5ab870', '#a07ae0'][i]));
  for (let i = Math.max(0, V.medals.length - 4); i < 4; i++) { const [a, b] = P(0, 32 + i * 18, 62); px(a - 4, b - 4, 8, 8, '#3a3058'); g.fillStyle = '#8a80a8'; g.font = 'bold 8px monospace'; g.fillText('?', a - 2, b + 3); }
  // ảnh chụp nhà theo thời gian
  [[112, 72], [146, 80], [178, 68]].forEach(([y, z], i) => {
    face(onL(y - 14, y + 12, z, z + 28), '#f4e8d2'); face(onL(y - 11, y + 9, z + 6, z + 25), '#3a3058');
    const c = V.shots?.[i]; if (!c) return;
    // ảnh nghiêng theo tường: góc trên trái, góc trên phải, góc dưới trái
    const [ax, ay] = P(0, y + 9, z + 25), [bx, by] = P(0, y - 11, z + 25), [, dy] = P(0, y + 9, z + 6);
    g.save(); g.transform((bx - ax) / 368, (by - ay) / 368, 0, (dy - ay) / 312, ax, ay); g.drawImage(c, 36, 24, 368, 312, 0, 0, 368, 312); g.restore();
  });
  // bản đồ thế giới phát sáng (tường phải)
  face(onR(16, 92, 50, 108), '#c99a5a'); face(onR(20, 88, 54, 104), '#1c2a5a');
  for (const [x, z, w, h] of [[24, 88, 16, 10], [30, 72, 8, 14], [46, 84, 12, 14], [52, 68, 9, 12], [62, 86, 20, 12], [74, 66, 10, 7]]) face(onR(x, x + w, z, z + h), '#4aa878', '#3a8a62');
  [[30, 92], [50, 90], [66, 94], [72, 90], [78, 92]].forEach(([x, z], i) => { if ((t + i * 5) % 20 < 14) px(...P(x, 0, z), 3, 3, '#ffe070'); });
  // bảng kỷ lục
  face(onR(108, 182, 56, 108), '#c99a5a'); face(onR(112, 178, 60, 104), '#241c38');
  [['#ffd04a', 52], ['#5cc0c4', 40], ['#ff8aa8', 46], ['#8ad07a', 30]].forEach(([c, w], i) => { for (let x = 0; x < w; x += 5) px(...P(118 + x, 0, 96 - i * 10), 4, 3, c); });
  cups().forEach(([y, , c]) => beam(24, y, 34));
  // bục cúp dọc tường trái
  cups().forEach(([y, , c]) => { box(12, y - 12, 0, 24, 24, 26, '#e8e0f0'); box(10, y - 14, 26, 28, 28, 4, '#c99a5a'); cup(24, y, 30, c); });
  // tủ kính quà lễ hội
  box(142, 10, 0, 50, 30, 28, '#8a5a38');
  V.keeps.slice(0, 3).map((c, i) => [c, 150 + i * 14]).forEach(([c, x], i) => { box(x - 4, 21, 28, 9, 9, 10 + i * 3, c); px(...P(x, 26, 44 + i * 3), 3, 3, '#ffffff'); });
  g.globalAlpha = .28; box(142, 10, 28, 50, 30, 30, '#bfe8ff'); g.globalAlpha = 1;
  box(142, 10, 58, 50, 30, 3, '#c99a5a');
  // tượng Lame trên bục xoay
  if (V.statue) {
  beam(160, 96, 40, .1);
  oval(160, 96, 0, 24, '#c99a5a'); oval(160, 96, 6, 23, '#ffd04a'); oval(160, 96, 8, 18, '#e8b040');
  for (let i = 0; i < 6; i++) { const q = t / 10 + i * 1.047; px(...P(160 + Math.cos(q) * 21, 96 + Math.sin(q) * 21, 8), 3, 2, '#ffffff'); }
  const [a, b] = P(160, 96, 10), turn = Math.round(Math.sin(spin / 4) * 8), r = (u, v, w, h, c) => px(a + u, b + v, w, h, c);
  r(-6, -6, 4, 6, '#b8862a'); r(3, -6, 4, 6, '#b8862a'); r(-8, -22, 17, 16, '#e8b040'); r(-6, -34, 13, 13, '#ffd86a'); r(-3 + turn / 4, -29, 3, 2, INK); r(3 + turn / 4, -29, 3, 2, INK); r(-11, -37, 23, 4, '#c99a2a'); r(-7, -42, 15, 5, '#e8b040'); r(-4, -46, 9, 4, '#ffd86a'); r(-1, -50, 5, 4, '#c99a2a');
  }
  actors(false);
  // cọc dây nhung
  for (const y of [70, 130, 190]) { box(56, y, 0, 4, 4, 22, '#ffd04a'); box(55, y - 1, 22, 6, 6, 4, '#ffe070'); }
  for (const y of [70, 130]) for (let i = 0; i <= 10; i++) px(...P(58, y + i * 6, 20 - Math.sin(i / 10 * Math.PI) * 7), 3, 3, '#c24a66');
  cups().forEach(([y, name, c]) => tag(...P(46, y + 2, -4), name, c ? '#f4e0b0' : '#b8b0cc'));
}
const lampIsOn = () => lampOn ?? TIMES[time].lamp > 0;
function glow(x, y, k, rgb = '255,196,96') {
  g.globalCompositeOperation = 'lighter';
  for (const [r, a] of [[58, .05], [40, .07], [24, .09], [12, .12]]) { g.fillStyle = `rgba(${rgb},${a * k})`; g.beginPath(); for (let i = -r; i <= r; i += 2) { const w = Math.round(Math.sqrt(r * r - i * i)); g.rect(Math.round(x - w), Math.round(y + i), w * 2, 2); } g.fill(); }
  g.globalCompositeOperation = 'source-over';
}

// ---------- từng khu ----------
function bedroom() { room(); windowAndWall(); slot('rug', rug); slot('coatRack', coatRack); slot('nightstand', nightstand); if (V.swap?.nightstand) nightLamp(6); slot('vanity', vanity); slot('bed', bed); slot('wardrobe', wardrobe); slippers(); actors(); }
function living() {
  room('#3f7a78'); livingWall(); slot('fireplace', fireplace); slot('aquarium', aquarium); slot('palm', palm);
  slot('rug', () => {
  oval(92, 118, 0, 62, '#f4e0b0'); oval(92, 118, 0, 56, '#b0486a'); oval(92, 118, 0, 42, '#f4e0b0'); oval(92, 118, 0, 37, '#4a78b0');
  for (let a = 0; a < 6.28; a += .4) px(...P(92 + Math.cos(a) * 49, 118 + Math.sin(a) * 49), 3, 2, '#ffd86a');
  });
  slot('beanbag', beanbag); slot('sofa', sofa); slot('coffeeTable', coffeeTable); slot('bookcase', bookcase); slot('floorLamp', floorLamp); actors(); chandelier();
}
export const VISIT_AT = [[164, 112], [66, 168], [96, 66]]; // chỗ khách đứng trong phòng khách
  function visitor(i, k) { const f = FOLK[i], [x, y] = P(...VISIT_AT[k], 0); walker(x, y - ((t + k * 7) >> 4) % 2, f.c, f.h, 1.35); tag(x, y - 57, f.n); }
  function kitchenArea() { kitchen(); actors(); }

export const PLOTXY = i => [90 + (i % 6) * 42, 100 + Math.floor(i / 6) * 42];
export const TREEXY = i => [176 + i * 45, 30];
function plotDraw(p) {
  const [x, y] = PLOTXY(p.i);
  if (!p.open) {
    floorRect(x + 2, y + 2, 32, 32, '#7ab060');
    if (p.i !== V.plots.findIndex(q => !q.open)) { floorRect(x + 12, y + 12, 12, 12, '#6ca050'); return; }
    box(x + 16, y + 16, 0, 3, 3, 10, '#7a5036');
    const [a, b] = P(x + 18, y + 18, 14); px(a - 14, b - 8, 29, 15, INK); px(a - 13, b - 7, 27, 13, '#f4e0b0');
    g.fillStyle = INK; g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillText(p.price, a, b + 3); g.textAlign = 'left';
    return;
  }
  box(x, y, 0, 36, 36, 3, rain || p.crop ? '#6e4630' : '#94663e');
  for (const d of [9, 18, 27]) line(P(x + 2, y + d, 3), P(x + 34, y + d, 3), '#54341f');
  if (!p.crop) return;
  const big = p.crop === 'bingo' || p.crop === 'dua';
  (big ? [[11, 14], [25, 25]] : [[10, 10], [27, 11], [11, 27], [27, 27]]).forEach(([dx, dy]) => crop3(p.crop, p.form, x + dx, y + dy, big ? 1 : .75));
  if (p.form === 3 && (t + p.i * 3) % 12 < 7) star5(x + 18, y + 18, 30, 4, '#fff6a0');
  if (p.bugs && (t >> 2) % 2) { const [a, b] = P(x + 18, y + 18, 26); px(a - 4, b - 3, 8, 6, INK); px(a - 3, b - 2, 6, 4, '#e8404a'); }
}
const has = k => V.deco.has(k);
function garden() {
  const sky = TIMES[time].sky, GW = 420, GH = 360;
  px(0, 0, 440, 372, sky[0]);
  floorRect(-60, -60, GW + 120, GH + 120, '#5f9448'); floorRect(0, 0, GW, GH, '#86bc62');
  for (let i = 0; i < 420; i++) { const [a, b] = P((i * 53) % GW, (i * 97) % GH); px(a, b, 2, 2, i % 3 ? '#96cc70' : '#72a850'); if (i % 23 === 0) px(a, b - 2, 3, 3, ['#ff9ab0', '#fff6a0', '#ffffff'][i % 3]); }
  floorRect(0, 70, GW, 20, '#d8c098'); floorRect(62, 90, 18, GH - 90, '#d8c098');
  for (let x = 4; x < GW; x += 21) floorRect(x, 73 + (x % 2) * 5, 14, 10, '#c4a878');
  if (has('Hàng rào trắng')) { fence(0, 0, GW, 0); fence(0, 0, 0, GH); }
  const things = [[90, house], [195, mailbox]];
  [['Giếng', 164, well], ['Bù nhìn', 260, scarecrow], ['Cối xay gió', 300, windmill], ['Xích đu', 390, swing], ['Ghế đá', 520, bench], ['Tổ ong', 470, beehive], ['Nhà kính mini', 570, greenhouse], ['Vòi phun', 662, fountain]].forEach(([k, z, f]) => { if (has(k)) things.push([z, f]); });
  V.trees.forEach(o => { const [x, y] = TREEXY(o.i); things.push([x + y, () => { oval(x, y, 0, 18, '#5a9048'); if (o.owned) { tree3(x, y, o.ready ? o.color : '#3f8a48', .95); if (o.ready && (t >> 3) % 2) star5(x, y, 66, 4, '#fff6a0'); } else if (o.i === V.trees.findIndex(q => !q.owned)) tag(...P(x, y, 12), o.name + ' ' + o.cost); else { box(x - 1, y - 1, 0, 3, 3, 9, '#7a5036'); oval(x, y, 11, 5, '#5aa050'); } }]); });
  V.plots.forEach(p => { const [x, y] = PLOTXY(p.i); things.push([x + y + 20, () => plotDraw(p)]); });
  if (has('Đèn lồng vườn')) [96, 200, 304].forEach(x => things.push([x + 92, () => lantern(x, 92)]));
  V.pets.forEach(p => things.push([p.x + p.y, () => petsIn([p])]));
  V.furn.forEach(f => things.push([f.p[0] + f.p[1], () => placed(f)]));
  things.push([AT[3][0] + AT[3][1], lame]);
  things.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}

export const FOLKX = i => (i < 2 ? i : i + 1) * 130 - 90;
export function folkSpot(i, pan, guest, come) {
  const phase = t / (38 + i * 3) + i * 2;
  let [x, y] = Q(FOLKX(i) + 40 + Math.sin(phase) * 60 - pan, i % 2 ? 140 : 84);
  const moving = guest !== i || come < 1;
  if (guest === i) { const [gx, gy] = Q(206 - pan, 178); x += (gx - x) * come; y += (gy - y) * come; }
  return { x: Math.round(x), y: Math.round(y), moving, s: 1.2 + Math.max(0, y - 150) / 600 };
}
const WALKERS = [['#a07ae0', '#3a2a2a', 0, 112, .9], ['#e85a5a', '#c99a3a', 560, 146, -.7]];
function street() {
  const pan = -OX, keep = [OX, OY];
  const spots = FOLK.map((f, i) => ({ ...folkSpot(i, pan, V.guest, V.come), f, i }));
  org(220, 100);
  px(0, 0, 440, 372, '#86bc62');
  for (let i = 0; i < 260; i++) { const x = (((i * 97 - pan) % 1000) + 1000) % 1000 - 500, y = (i * 61) % 520 - 180, [a, b] = P(x, y); px(a, b, 2, 2, i % 3 ? '#96cc70' : '#72a850'); }
  floorRect(-500, 72, 1200, 20, '#d8c8b0'); floorRect(-500, 92, 1200, 66, '#7a7a8a'); floorRect(-500, 158, 1200, 20, '#d8c8b0');
  for (let x = -480 - (pan % 40); x < 640; x += 40) floorRect(x, 123, 20, 4, '#f4f0d8');
  for (let i = -2; i < 12; i++) { const x = i * 130 - 40 - pan; if (x > -420 && x < 420) tree3(x, -44, ['#ffffff', '#ff9ab0', '#ffd04a', '#e8404a'][(i + 4) % 4], .95); }
  const m = 142 - pan;
  FOLK.forEach((f, i) => { if (i === 2 && m > -330 && m < 380) mart(m); const x = FOLKX(i) - pan; if (x > -330 && x < 380) homeAt(f, i, x); });
  const all = [
    ...WALKERS.map(w => { const [x, y] = Q((((w[2] + t * w[4] - pan) % 900) + 900) % 900 - 350, w[3]); return { x: Math.round(x), y: Math.round(y), s: 1.2, c: w[0], h: w[1], moving: true }; }),
    ...spots.map(p => ({ ...p, c: p.f.c, h: p.f.h })),
  ].map(p => ({ key: p.y, run: () => {
    walker(p.x, p.y, p.c, p.h, p.s, p.moving ? (t >> 2) & 1 : 0);
    if (!p.f) return;
    const top = p.y - 38 * p.s;
    tag(p.x, top - 5, p.f.n + ' ' + '♥'.repeat(V.hearts[p.f.n] || 0));
    if (V.orders.includes(p.f.n)) tag(p.x, top - 20 - ((t >> 3) % 2) * 2, '!', '#ff9a3a');
  } }));
  for (let i = -1; i < 10; i++) { const x = i * 130 + 18 - pan; if (x > -330 && x < 360) all.push({ key: Q(x, 76)[1], run: () => lantern(x, 76) }); }
  all.sort((a, b) => a.key - b.key).forEach(o => o.run());
  yard(pan);
  org(...keep);
}
const cups = () => [[70, 'Cảng AVION'], [104, 'JETLAG'], [138, 'AQUA'], [172, 'TeaLab']].map(([y, n], i) => [y, n, [null, '#d8904a', '#d8d8e8', '#ffd04a'][V.cups[i]]]);
function trophy() { gallery(); }
function marketArea() { market(); }

// ---------- ánh sáng theo giờ ----------
function light() {
  const T = TIMES[time], k = Math.max(.5, T.lamp), tint = f => { if (T.tint) { g.globalAlpha = T.tint[1] * f; px(0, 0, 440, 372, T.tint[0]); g.globalAlpha = 1; } };
  const drops = () => { if (rain) { g.globalAlpha = .18; px(0, 0, 440, 372, '#1a2a5a'); g.globalAlpha = 1; for (let i = 0; i < 90; i++) { const x = (i * 71 - t * 3) % 440, y = (i * 113 + t * 17) % 372; px((x + 440) % 440, y, 1, 6, '#bfe0ff'); } } };
  if (scene === 3) { drops(); tint(1); if (lampIsOn() && has('Đèn lồng vườn')) [96, 200, 304].forEach(x => glow(...P(x + 1, 93, 37), .8)); if (lampIsOn()) glow(...P(70, 62, 28), .6); if (time === 'toi') for (let i = 0; i < 14; i++) { const [a, b] = P((i * 67) % 420, (i * 131) % 360, 14 + Math.sin(t / 7 + i) * 8); if ((t + i * 5) % 16 < 11) px(a + Math.sin(t / 11 + i) * 6, b, 2, 2, '#f8ff9a'); } return; }
  if (scene === 4) { drops(); tint(1); if (lampIsOn()) for (let i = -1; i < 10; i++) { const [x, y] = Q(i * 130 + 19 + OX, 77, 37); if (x > -40 && x < 480) glow(x, y, .7); } return; }
  if (scene === 6) { tint(.4); cups().forEach(([y, , c]) => { if (c) glow(...P(24, y, 40), .6); }); if (V.statue) glow(...P(160, 96, 30), .9); return; }
  if (scene === 5) return tint(.5);
  tint(1);
  if (scene === 2) { if (lampIsOn()) { const [a, b] = P(100, 100, 186); glow(a, b + 16, k); } if (V.tools['Bếp']) glow(...P(61, 32, 14), .6, '255,140,60'); if (door) glow(...P(179, 36, 34), .9, '190,230,255'); return; }
  if (lampIsOn()) { glow(...(scene === 0 ? P(52, 16, 48) : P(46, 186, 68)), k); if (scene === 1) { const [a, b] = P(100, 100, 152); glow(a, b, k * .8); } }
  if (scene === 1) { if (fire) glow(...P(40, 22, 14), k * (.85 + Math.sin(t / 2) * .15), '255,130,60'); if (T.lamp > 0) glow(...P(115, 14, 62), .7, '80,190,255'); }
}
export function draw(ctx, ox, oy) {
  sync(); use(ctx, ox, oy);
  g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'left';
  [bedroom, living, kitchenArea, garden, street, marketArea, trophy][V.area]();
  light();
}
export { HX, Q, TIMES, AISLES, tag };
