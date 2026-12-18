import { g, OX, OY, use, org, P, INK, hex, shade, px, poly, line, loop, face, box, onL, onR, floorRect, oval, ell, cyl, ball, leaf, DIRS, rosette, star, crop3, tree3, BREEDS, PW, petCv, petG, rgb, FACES, petRender, petParts, petBlit, pet3, makePet, petStep, petPhase, petDraw, Bx, fy, fx, flat, legs, sparkle, table, chair, sofa, cabinet, shelves, pot, lampFloor, frame, rug, bed, plant, teddy, star5, scene2, catFace, family, LIVING, BEDROOM, SHOWCASE, KITCHEN_DECO, GARDEN_DECO, TOOLSET, bottle, bag, carton, tub, tray, fish, shrimp, egg, INGR, BITS, steamUp, bowl, plate, glass, rice, pizza, pie, DISHES, FRUITS, PLANTS, GIFTS, person, lame, PH, AX, AY } from './art.js';
// Nấu ăn: 8 dụng cụ, thanh 3 màu. onDone(độ chính xác 0..1). Sinh từ home-mau/choi-thu-nau.html.
export const TOOL_NAMES = ['Thớt', 'Nồi', 'Chảo', 'Nồi cơm', 'Nồi hấp', 'Lò nướng', 'Tủ lạnh', 'Máy xay'];
export function mount({ cv, say, tool: toolNo, dish, parts = [], onDone }) {

const Z = 2.5, CX = 180, CY = 236;
const clamp01 = v => Math.max(0, Math.min(1, v)), avg = l => l.reduce((a, b) => a + b, 0) / (l.length || 1);
let S, ended = false;
const DISH = n => DISHES.find(d => d[1] === n)[2];
const tell = s => { say.textContent = s; };
const finish = acc => { if (ended) return; ended = true; setTimeout(() => onDone(acc), 500); };
const txt = (s, x, y, size = 12, c = '#241f33') => { g.font = `bold ${size}px monospace`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y); };
const art = (draw, x = CX, y = CY, z = Z) => { g.setTransform(z, 0, 0, z, x, y); org(0, 0); draw(); g.setTransform(1, 0, 0, 1, 0, 0); };
const tool = i => art(TOOLSET[i][2]);
const meter = (v, band, label) => { px(322, 70, 22, 164, INK); px(324, 72, 18, 160, '#3a3458'); if (band) px(324, 72 + 160 * (1 - band[1]), 18, 160 * (band[1] - band[0]), '#4a9a5a'); px(328, 72 + 160 * (1 - clamp01(v)), 10, 160 * clamp01(v), '#ff9a3a'); txt(label, 333, 248, 10); };
const flame = (x, y, k, t) => { for (let i = -3; i <= 3; i++) { const h = (8 + 24 * k) * (1 - Math.abs(i) / 5) + Math.sin(t + i * 2) * 3; poly([[x + i * 13 - 6, y], [x + i * 13, y - h], [x + i * 13 + 6, y]], '#ff8a2a'); poly([[x + i * 13 - 3, y], [x + i * 13, y - h * .55], [x + i * 13 + 3, y]], '#ffe070'); } };
const dot = (x, y, r, c) => { ell(x, y, r + 1, r + 1, INK); ell(x, y, r, r, c); };
const chip = (x, y, label, color, on) => { px(x - 34, y - 26, 68, 52, on ? '#ffd04a' : INK); px(x - 31, y - 23, 62, 46, '#fff4dc'); dot(x, y - 6, 9, color); txt(label, x, y + 17, 10); };
const inChip = (x, y, cx, cy) => Math.abs(x - cx) < 36 && Math.abs(y - cy) < 28;
const need = (v, target, tol) => clamp01(1 - Math.max(0, Math.abs(v - target) - tol) / .25);
// thanh 3 màu: xanh = cao, cam = vừa, đỏ = thấp, ngoài màu = không đạt
const RG = .05, RO = .11, RR = .18, BANDS = [[RR, '#d8483a'], [RO, '#f09a30'], [RG, '#3faa55']];
const zs = d => { d = Math.abs(d); return d <= RG ? 1 : d <= RO ? .75 : d <= RR ? .45 : 0; };
const zname = s => s === 1 ? 'Xanh! Tuyệt.' : s >= .75 ? 'Cam, khá.' : s > 0 ? 'Đỏ, hơi kém.' : 'Ra ngoài vạch, không đạt.';
const zones = (x, y, len, thick, c, vertical) => { for (const [r, col] of BANDS) { const a = clamp01(c - r), b = clamp01(c + r); if (vertical) px(x, y + len * (1 - b), thick, len * (b - a), col); else px(x + len * a, y, len * (b - a), thick, col); } };
const hbar = (v, c, y = 340, x = 60, w = 240) => { px(x, y, w, 18, INK); px(x + 2, y + 2, w - 4, 14, '#3a3458'); zones(x, y + 2, w, 14, c); px(x + w * clamp01(v) - 3, y - 7, 7, 32, INK); px(x + w * clamp01(v) - 1, y - 6, 3, 30, '#ffffff'); };
const vbar = (v, c, label) => { px(322, 70, 24, 164, INK); px(324, 72, 20, 160, '#3a3458'); zones(324, 72, 160, 20, c, true); const y = 72 + 160 * (1 - clamp01(v)); px(316, y - 3, 34, 7, INK); px(317, y - 1, 32, 3, '#ffffff'); txt(label, 334, 248, 10); };
const sweep = v => { S.t = (S.t || 0) + 1; S.pos += S.dir * (v + Math.min(.008, S.t * .00002)); if (S.pos >= 1 || S.pos <= 0) { S.dir *= -1; S.pos = clamp01(S.pos); } };
const hit = s => { S.sc.push(s); S.i++; tell(zname(s)); };
const GAMES = [
  { name: 'Thớt dao', dish: 'Salad xà lách', price: 36, // dao chạy ngang, vuốt xuống khi dao tới vạch
    init: () => ({ i: 0, marks: [118, 222, 150, 250, 190], sc: [], from: null, pos: 0, dir: 1, chop: 0, cuts: [] }),
    help: 'Dao chạy qua lại. Vuốt xuống khi dao tới vạch xanh.',
    x: p => 75 + p * 210,
    down(x, y) { S.from = y; S.at = this.x(S.pos); },
    up(x, y) { const f = S.from; S.from = null; if (f == null || y - f < 30 || S.chop) return tell('Vuốt từ trên xuống để cắt.'); S.cuts.push(S.at); S.chop = 8; hit(zs((S.at - S.marks[S.i]) / 210)); },
    tick() { if (S.chop) { if (!--S.chop && S.i >= 5) finish(avg(S.sc)); return; } sweep(.011 + S.i * .004); },
    draw() { px(46, 146, 268, 112, INK); px(49, 149, 262, 106, '#d8a868'); px(49, 244, 262, 11, '#b08048'); px(70, 168, 220, 52, '#4a9a50'); for (let i = 0; i < 11; i++) dot(80 + i * 20, 178 + (i % 3) * 14, 11, i % 2 ? '#8ed05a' : '#aee070'); S.cuts.forEach(c => px(c - 2, 164, 4, 60, '#5a3420')); const m = S.marks[Math.min(4, S.i)]; zones(m - 105, 228, 210, 14, .5); for (let y = 152; y < 228; y += 12) px(m - 1, y, 3, 6, '#ffffff'); const k = S.chop ? S.at : this.x(S.pos), drop = S.chop ? 92 : 0; px(k - 6, 56 + drop, 12, 24, INK); px(k - 4, 58 + drop, 8, 20, '#5a3420'); px(k - 4, 80 + drop, 8, 56, INK); px(k - 2, 80 + drop, 4, 53, '#e8ecf4'); txt(`${S.i}/5 nhát`, 180, 40, 14); } },
  { name: 'Nồi', dish: 'Canh cà chua trứng', price: 45,
    init: () => ({ want: [0, 1, 2].sort(() => Math.random() - .5), i: 0, sc: [], heat: 0, hold: false, time: 0, sum: 0 }),
    help: 'Thả nguyên liệu đúng thứ tự ghi ở trên, rồi giữ lửa ở vạch xanh.',
    items: parts.length === 3 ? parts : [['Cà chua', '#e8303a'], ['Trứng', '#ffd84a'], ['Hành', '#4aa860']],
    down(x, y) { if (S.i < 3) { const k = [0, 1, 2].find(k => inChip(x, y, 80 + k * 100, 340)); if (k == null) return; S.sc.push(k === S.want[S.i] ? 1 : 0); tell(k === S.want[S.i] ? 'Đúng rồi!' : 'Sai thứ tự mất rồi.'); if (++S.i === 3) tell('Nhấn giữ để tăng lửa, thả ra để hạ. Lửa sẽ đổi nhanh dần.'); } else S.hold = true; },
    up: () => { S.hold = false; },
    tick() { if (S.i < 3) return; const v = .012 * (1 + S.time / 90); S.heat = clamp01(S.heat + (S.hold ? v : -v * .7)); if (S.heat > .3 || S.time) { S.time++; S.sum += zs((S.heat - .65) * .75); } if (S.time >= 140) { const h = Math.min(1, S.sum / 140 * 1.12); finish(h >= .3 ? avg([avg(S.sc), h]) : 0); } },
    draw(t) { if (S.i === 3) flame(180, 300, S.heat, t / 2); px(96, 208, 168, 66, INK); px(99, 208, 162, 63, '#c8485a'); px(99, 208, 14, 63, '#e06878'); px(74, 218, 24, 14, INK); px(262, 218, 24, 14, INK); ell(180, 208, 86, 30, INK); ell(180, 208, 82, 27, '#e06878'); ell(180, 210, 72, 21, S.i === 3 ? '#f0a860' : '#a8d8f0'); for (let i = 0; i < S.i; i++) for (let k = 0; k < 3; k++) dot(140 + i * 34 + k * 9, 206 + k * 5 + Math.sin(t * .25 + i + k) * 2, 6, this.items[S.want[i]][1]); txt(S.want.map(k => this.items[k][0]).join(' → '), 180, 40, 13); if (S.i < 3) this.items.forEach(([n, c], k) => chip(80 + k * 100, 340, n, c)); else { vbar(S.heat, .65, 'lửa'); px(90, 348, 180, 12, INK); px(92, 350, 176 * S.time / 140, 8, '#5ac8ff'); txt('thời gian nấu', 180, 374, 10); } } },
  { name: 'Chảo', dish: 'Trứng rán hành', price: 42,
    init: () => ({ i: 0, pos: 0, dir: 1, sc: [], air: 0, from: null }),
    help: 'Khi kim chạy vào vạch xanh thì vuốt lên để hất chảo.',
    down(x, y) { S.from = y; S.at = S.pos; },
    up(x, y) { const f = S.from; S.from = null; if (f == null || f - y < 30 || S.air) return tell('Vuốt lên trên để hất.'); S.air = 18; hit(zs(S.at - .5)); },
    tick() { sweep(.014 + S.i * .005); if (S.air && !--S.air && S.i >= 5) finish(avg(S.sc)); },
    draw(t) { flame(170, 292, .35, t / 2); const k = S.air ? (18 - S.air) / 18 : 0, h = Math.sin(k * Math.PI) * 92, flip = Math.cos(k * Math.PI * 2), jerk = S.air > 13 ? 10 : 0; art(() => { cyl(-4, 0, 0, 16, 7, '#4a4458', '#2a2438'); Bx(18, 0, 3, 22, 5, 3, '#2a2438'); }, CX, CY - jerk); ell(170, 211 - h, 25, 13 * Math.abs(flip) + 2, '#fff4dc'); if (flip > 0) ell(170, 210 - h, 10, 7 * flip + 1, '#ffc030'); [[-16, 2], [12, 6], [4, -8], [19, -3], [-6, 8]].forEach(([dx, dy], i) => px(170 + dx * (1 + h / 130), 211 + dy * Math.abs(flip) - h * (1 + (i % 3) * .16), 5, 3, '#4aa860')); hbar(S.pos, .5); txt(`${S.i}/5 lần hất`, 180, 40, 14); } },
  { name: 'Nồi cơm', dish: 'Cơm trắng', price: 30,
    init: () => ({ turn: 0, ang: null, level: 0, hold: false, step: 0 }),
    help: 'Xoay tay thành vòng tròn trên nồi để vo gạo.',
    down(x, y) { if (S.step === 0) S.ang = Math.atan2(y - 230, x - 180); else S.hold = true; },
    move(x, y) { if (S.step !== 0 || S.ang == null) return; const a = Math.atan2(y - 230, x - 180); let d = a - S.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); S.ang = a; S.turn += Math.abs(d); if (S.turn >= 25) { S.step = 1; S.ang = null; tell('Gạo sạch rồi. Nhấn giữ để đổ nước (chảy nhanh dần), thả ở vạch xanh.'); } },
    up() { S.ang = null; if (S.step === 1 && S.hold) { S.hold = false; if (S.level > .3) finish(zs(S.level - .7)); } },
    tick() { if (S.hold) { S.level = clamp01(S.level + .003 + S.level * .014); if (S.level >= 1) { S.hold = false; finish(0); } } },
    draw(t) { if (S.step === 0) { art(TOOLSET[4][2], CX, CY + 40, 2.2); ell(180, 230, 70, 45, INK); ell(180, 230, 66, 41, '#d8d8e4'); ell(180, 232, 54, 32, '#e8f4ff'); for (let i = 0; i < 30; i++) { const q = i * 2.4 + S.turn, r = 8 + (i % 7) * 6; px(180 + Math.cos(q) * r, 232 + Math.sin(q) * r * .6, 5, 3, '#ffffff'); px(180 + Math.cos(q) * r, 235 + Math.sin(q) * r * .6, 5, 1, '#c8c0a8'); } px(90, 348, 180, 12, INK); px(92, 350, 176 * clamp01(S.turn / 25), 8, '#5ac8ff'); txt('vo gạo', 180, 374, 10); } else { tool(4); vbar(S.level, .7, 'nước'); if (S.hold) for (let i = 0; i < 14; i++) px(174 + (i % 3) * 5, 60 + ((t * 5 + i * 13) % 100), 3, 9, '#7ac8ff'); } txt(S.step ? 'Đổ nước' : 'Vo gạo', 180, 40, 14); } },
  { name: 'Nồi hấp', dish: 'Bánh bao', price: 48,
    init: () => ({ i: 0, steam: 0, v: .006, sc: [], open: 0 }),
    help: 'Hơi nước dâng nhanh dần. Tới vạch xanh thì chạm để mở nắp.',
    down() { if (S.open) return; S.open = 22; hit(zs(S.steam - .75)); },
    tick() { if (S.open) { if (!--S.open) { if (S.i >= 3) return finish(avg(S.sc)); S.steam = 0; S.v = .006 + S.i * .0035; } return; } S.v *= 1.022; S.steam = clamp01(S.steam + S.v); if (S.steam >= 1) this.down(); },
    draw(t) { flame(180, 320, .25, t / 2); tool(5); if (S.open) for (let i = 0; i < 26; i++) dot(130 + (i * 37) % 100, 170 - ((t * 4 + i * 9) % 90), 4 + i % 4, '#ffffff'); else for (let i = 0; i < S.steam * 20; i++) dot(140 + (i * 29) % 80, 168 - ((t * 2 + i * 11) % (20 + S.steam * 60)), 3, '#ffffff'); vbar(S.steam, .75, 'hơi'); txt(`Mẻ ${Math.min(3, S.i + 1)}/3`, 180, 40, 14); } },
  { name: 'Lò nướng', dish: 'Pizza', price: 90,
    init: () => ({ step: 0, temp: .2, target: [.45, .6, .75][Math.floor(Math.random() * 3)], bake: 0, v: 0, drag: false }),
    help: 'Kéo núm vào vạch xanh (đúng nhiệt độ công thức), rồi bấm Nướng.',
    deg: v => Math.round((100 + v * 160) / 5) * 5,
    down(x, y) { if (S.step === 1) { const done = zs(S.bake - .75); finish(done ? avg([zs(S.temp - S.target), done]) : 0); return tell(done ? zname(done) : S.bake < .75 ? 'Còn sống, không đạt.' : 'Cháy mất rồi, không đạt.'); } if (y > 305 && y < 345) S.drag = true; if (inChip(x, y, 180, 362)) { S.step = 1; S.v = .002 + S.temp * .003; tell('Bánh chín nhanh dần. Tới vạch xanh thì chạm để lấy ra.'); } this.move(x, y); },
    move(x) { if (S.drag && S.step === 0) S.temp = clamp01((x - 60) / 240); },
    up() { S.drag = false; },
    tick() { if (S.step === 1) { S.v *= 1.014; S.bake = clamp01(S.bake + S.v); if (S.bake >= 1) this.down(0, 0); } },
    draw() { art(TOOLSET[8][2], CX, 220, 2.6); txt(`Công thức: ${this.deg(S.target)}°C`, 180, 40, 14); if (S.step === 0) { hbar(S.temp, S.target, 318); dot(60 + 240 * S.temp, 327, 11, '#ff9a3a'); txt(`${this.deg(S.temp)}°C`, 180, 302, 13); px(146, 348, 68, 28, INK); px(149, 351, 62, 22, '#ff9a3a'); txt('Nướng', 180, 367, 12); } else { const k = S.bake, c = k < .4 ? '#f4e0b0' : k < .68 ? '#eac070' : k < .84 ? '#d89838' : k < .93 ? '#a8641c' : '#5a3010'; ell(180, 330, 52, 24, INK); ell(180, 328, 50, 22, c); ell(180, 327, 40, 16, shade(c, .12)); for (let i = 0; i < 6; i++) ell(160 + (i * 17) % 40, 320 + (i * 7) % 16, 4, 2, k > .9 ? '#3a1a10' : '#d8383a'); vbar(k, .75, 'chín'); } } },
  { name: 'Tủ lạnh', dish: 'Sữa chua dâu', price: 40,
    init: () => ({ want: [0, 1, 2, 3].sort(() => Math.random() - .5), got: [], sc: [], i: 0, peek: 60, pos: 0, dir: 1 }),
    help: 'Nhớ thứ tự các lớp. Sau đó chạm đúng lớp khi kim ở vạch xanh.',
    items: [['Sữa chua', '#fff4f8'], ['Dâu', '#e82a4a'], ['Thạch', '#ff9ab8'], ['Đá', '#a8e0ff']],
    down(x, y) { if (S.peek > 0) return; const k = [0, 1, 2, 3].find(k => inChip(x, y, 58 + k * 82, 346)); if (k == null) return; const ok = k === S.want[S.i]; S.got.push(k); hit(ok ? zs(S.pos - .5) : 0); if (!ok) tell('Nhầm lớp, không đạt lớp này.'); if (S.i === 4) finish(avg(S.sc)); },
    tick() { if (S.peek > 0) S.peek--; else sweep(.012 + S.i * .005); },
    draw() { art(TOOLSET[6][2], 76, 250, 2); px(148, 66, 84, 208, INK); px(152, 70, 76, 200, '#e8faff'); S.got.forEach((k, i) => { px(152, 226 - i * 44, 76, 44, this.items[k][1]); px(152, 226 - i * 44, 76, 3, shade(this.items[k][1], -.2)); }); if (S.peek > 0) { txt('Từ dưới lên:', 180, 30, 13); txt(S.want.map(k => this.items[k][0]).join(' → '), 180, 50, 12); } else { txt(`Lớp ${Math.min(4, S.i + 1)}/4`, 180, 40, 14); hbar(S.pos, .5, 288); } this.items.forEach(([n, c], k) => chip(58 + k * 82, 346, n, c)); } },
  { name: 'Máy xay', dish: 'Sinh tố dâu', price: 38,
    init: () => ({ i: 0, sc: [], foam: .2, v: 0, hold: false, rest: 0 }),
    help: 'Giữ để xay, bọt dâng nhanh dần. Thả tay ở vạch xanh. Xay 4 đợt.',
    down() { if (S.rest) return; S.hold = true; S.v = .006 + S.i * .0035; },
    up() { if (!S.hold) return; S.hold = false; if (S.foam < .35) return tell('Giữ lâu hơn chút.'); S.rest = 16; hit(zs(S.foam - .78)); },
    tick() { if (S.hold) { S.v *= 1.03; S.foam = clamp01(S.foam + S.v); if (S.foam >= 1) { S.hold = false; S.rest = 16; hit(0); tell('Trào ra ngoài, không đạt đợt này.'); } return; } S.foam = Math.max(.2, S.foam - .045); if (S.rest && !--S.rest && S.i >= 4) finish(avg(S.sc)); },
    draw(t) { tool(7); const k = clamp01(S.foam), x = 180, top = 236 - 82 * k; if (S.hold) for (let i = 0; i < 22; i++) dot(x + Math.cos(t / 2 + i * 2) * 13, top + 6 + (i * 7) % 40, 3, i % 3 ? '#ff7a9a' : '#e82a4a'); px(x - 20, top, 40, 7, '#ffd0dc'); if (S.foam >= 1) for (let i = 0; i < 10; i++) dot(x + (i % 2 ? 1 : -1) * (22 + (i * 5 + t) % 24), 154 + (i * 11 + t * 3) % 80, 4, '#ff9ab0'); vbar(S.foam, .78, 'bọt'); txt(`Đợt ${Math.min(4, S.i + 1)}/4`, 180, 40, 14); } },
];
const G = GAMES[toolNo];
if (dish) G.dish = dish;
S = G.init(); tell(G.help);
let T = 0;
function draw(t) {
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0);
  px(0, 0, 360, 380, '#f4e4c8'); for (let x = 0; x < 360; x += 40) for (let y = 0; y < 150; y += 30) px(x + (y % 60 ? 20 : 0), y, 38, 28, '#e8d4b0'); px(0, 150, 360, 230, '#c99a6a'); px(0, 150, 360, 8, '#8a5a38');
  G.draw(t);
}
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 380 / r.height]; };
const send = (name, e) => { if (ended) return; G[name]?.(...at(e)); draw(T); };
const onDown = e => { cv.setPointerCapture?.(e.pointerId); send('down', e); }, onMove = e => send('move', e), onUp = e => send('up', e);
cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
draw(0);
const timer = setInterval(() => { T++; if (!ended) G.tick?.(); draw(T); }, 45);
return { stop() { ended = true; clearInterval(timer); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); }, G, get S() { return S; } };
}
