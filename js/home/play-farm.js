import { g, OX, OY, use, org, P, INK, hex, shade, px, poly, line, loop, face, box, onL, onR, floorRect, oval, ell, cyl, ball, leaf, DIRS, rosette, star, crop3, tree3, BREEDS, PW, petCv, petG, rgb, FACES, petRender, petParts, petBlit, pet3, makePet, petStep, petPhase, petDraw, Bx, fy, fx, flat, legs, sparkle, table, chair, sofa, cabinet, shelves, pot, lampFloor, frame, rug, bed, plant, teddy, star5, scene2, catFace, family, LIVING, BEDROOM, SHOWCASE, KITCHEN_DECO, GARDEN_DECO, TOOLSET, bottle, bag, carton, tub, tray, fish, shrimp, egg, INGR, BITS, steamUp, bowl, plate, glass, rice, pizza, pie, DISHES, FRUITS, PLANTS, GIFTS, person, lame, PH, AX, AY } from './art.js';
// Trồng cây: gieo, lấp đất, tưới (mode 'sow'), bắt sâu cỏ ('care'), thu hoạch ('harvest'). Sinh từ home-mau/choi-thu.html.
export function mount({ cv, say, steps, crop, mode, onDone }) {
let ended = false;
const done = () => { if (ended) return; ended = true; setTimeout(() => onDone(), 700); };
const onDown = e => { if (ended) return; cv.setPointerCapture?.(e.pointerId); down(...at(e)); };
const onMove = e => move(...at(e)), onUp = e => { if (!ended) up(...at(e)); };

const STYLE = crop.style; // pull: nhổ, tap: hái, swipe: cắt
const SPOTS = []; for (const y of [-30, 0, 30]) for (const x of [-30, 0, 30]) SPOTS.push([x, y]);
const STEPS = ['Gieo', 'Lấp đất', 'Tưới', 'Chăm', 'Thu hoạch'];
let key = crop.key, S, over = false;
const Z = 1.3, world = (x, y) => [(x - 180) / Z + 180, (y - 220) / Z + 220]; // ô đất được phóng to quanh tâm
const reset = () => { S = { step: 0, cover: 0, water: 0, pouring: false, grow: 0, bugs: [], caught: 0, plants: SPOTS.map(([x, y]) => ({ x, y, done: false, fruit: [true, true, true] })), drag: null, fly: [], got: 0, t: 0, stars: 0 }; if (mode === 'harvest') S.step = 4; if (mode === 'care') { S.step = 3; S.grow = 0; } tell(); };
const HELP = () => [
  'Kéo túi hạt ở góc dưới, thả vào ô đất.',
  'Vuốt qua lại trên ô đất để lấp hạt.',
  'Nhấn giữ trên ô đất để tưới. Thả tay khi vạch nước nằm trong khoảng xanh.',
  'Cây đang lớn (đã tua nhanh). Thấy sâu hay cỏ thì chạm để bắt.',
  { pull: 'Đặt tay lên cây rồi kéo lên trên để nhổ.', tap: 'Chạm từng quả để hái.', swipe: 'Vuốt ngang qua cây để cắt.' }[STYLE],
  'Xong!',
][S.step];
function tell(extra) { say.textContent = extra || HELP(); [...(steps?.children || [])].forEach((e, i) => e.className = i < S.step ? 'done' : i === S.step ? 'on' : ''); }
const total = () => STYLE === 'tap' ? 27 : 9;
function finish() { S.step = 5; S.drag = null; tell(); done(); }
// ---------- hình ----------
const stageNow = () => mode === 'care' ? crop.stage || 1 : S.step < 3 ? 0 : crop.stage || 3;
function tomato(p) {
  cyl(p.x + 3, p.y - 3, 0, .8, 24, '#a87a4a'); cyl(p.x, p.y, 0, 1, 10, '#2f8a48');
  [[-4, 0, 9], [0, -4, 10], [3, 1, 11], [0, 3, 9], [0, 0, 15]].forEach(([a, b, z], i) => ball(p.x + a, p.y + b, z, i === 4 ? 6 : 5, i % 2 ? '#4aa452' : '#2f8a48'));
  TOM.forEach(([a, b, z], i) => { if (p.fruit[i]) ball(p.x + a, p.y + b, z, 3.6, crop.color); });
}
const TOM = [[7, 3, 8], [0, 8, 13], [8, -3, 15]];
function plant(p) {
  const s = stageNow();
  if (STYLE === 'swipe' && p.done) { for (const [a, b] of [[-4, -2], [0, 3], [4, -1], [2, 5], [-3, 4]]) line(P(p.x + a, p.y + b, 0), P(p.x + a, p.y + b, 4), '#c8a830'); return; }
  if (STYLE === 'pull' && p.done) { ell(...P(p.x, p.y), 6, 3, '#4a2e1a'); return; }
  if (STYLE === 'tap' && S.step >= 4) return tomato(p);
  const lift = S.drag && S.drag.plant === p ? S.drag.lift : 0, keepX = OX, keep = OY;
  org(keepX, keep - lift);
  if (STYLE === 'pull' && lift > 4) { for (let i = 0; i < 12; i += 2) cyl(p.x, p.y, -i - 2, 4.5 - i * .33, 2.5, crop.color); }
  crop3(key, s, p.x, p.y, 1.15);
  org(keepX, keep);
}
function seedBag(x, y) { px(x - 18, y - 22, 36, 40, INK); px(x - 16, y - 20, 32, 36, '#f4e8d0'); px(x - 16, y - 20, 32, 9, '#4aa860'); const keep = [OX, OY]; org(x, y + 10); crop3(key, 3, 0, 0, .8); org(...keep); }
function can(x, y) { px(x - 14, y - 8, 28, 18, INK); px(x - 12, y - 6, 24, 14, '#5cc0c4'); line([x - 12, y], [x - 30, y - 12], '#3e9a94'); line([x - 12, y + 1], [x - 30, y - 11], '#3e9a94'); px(x - 34, y - 16, 7, 7, '#3e9a94'); line([x - 6, y - 8], [x, y - 18], '#3e9a94'); line([x, y - 18], [x + 10, y - 8], '#3e9a94'); }
function meter(v, band, label) {
  px(316, 60, 22, 164, INK); px(318, 62, 18, 160, '#3a3458');
  if (band) px(318, 62 + 160 * (1 - band[1]), 18, 160 * (band[1] - band[0]), '#4a9a5a');
  px(322, 62 + 160 * (1 - v), 10, 160 * v, '#5ac8ff');
  px(303, 228, 48, 17, '#241f33'); g.fillStyle = '#fff'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillText(label, 327, 241);
}
function draw() {
  use(cv.getContext('2d'), 180, 220);
  px(0, 0, 360, 380, '#8fd0ff'); px(0, 110, 360, 270, '#86bc62');
  for (let i = 0; i < 120; i++) px((i * 71) % 360, 115 + (i * 43) % 260, 2, 2, i % 3 ? '#96cc70' : '#72a850');
  const wet = Math.min(1, S.water), soil = wet > .2 ? '#6e4630' : '#8d5d3a';
  g.setTransform(Z, 0, 0, Z, 180 * (1 - Z), 220 * (1 - Z));
  box(-50, -50, -8, 100, 100, 8, soil);
  for (const d of [-30, 0, 30]) line(P(-48, d + 9, 0), P(48, d + 9, 0), shade(soil, -.25));
  const order = [...S.plants].sort((a, b) => a.x + a.y - b.x - b.y);
  if (S.step === 1) order.forEach(p => { if (S.cover < 1) { ell(...P(p.x, p.y), 7, 4, '#4a2e1a'); if (S.cover < .5) ball(p.x, p.y, 1, 2.2, '#e8c890'); } if (S.cover > 0) ell(...P(p.x, p.y), 7 * S.cover, 4 * S.cover, soil); });
  else if (S.step > 1) order.forEach(plant);
  if (S.step === 3) for (const b of S.bugs) {
    if (b.weed) rosette(b.x, b.y, 2, 9, '#c8d83a', 7, 6, .35);
    else { const w = Math.sin(S.t * .6 + b.x) * 2; for (let i = 0; i < 4; i++) ball(b.x + i * 3.5 - 5 + w, b.y, 14 + (i % 2) * 1.5, 3, i === 3 ? '#e8485a' : '#9ae040'); const [sx, sy] = P(b.x + 7 + w, b.y, 17); px(sx, sy, 2, 2, INK); }
  }
  if (S.pouring) { can(230, 110); for (let i = 0; i < 26; i++) { const k = ((S.t * 3 + i * 7) % 40) / 40; px(196 - k * 40 + (i % 5) * 9 - 18, 98 + k * (90 + (i % 7) * 8), 2, 5, '#bfeaff'); } }
  if (S.step >= 4) cyl(20, 85, 0, 16, 14, '#c99a5a', '#8a6030');
  if (S.step >= 4) for (let i = 0; i < Math.min(8, S.got); i++) ball(20 + Math.cos(i * 2.4) * 8, 85 + Math.sin(i * 2.4) * 8, 17 + (i % 2) * 3, 4.5, crop.color);
  for (const f of S.fly) { const k = f.k, bx = P(20, 85, 24); ell(f.from[0] + (bx[0] - f.from[0]) * k, f.from[1] + (bx[1] - f.from[1]) * k - Math.sin(k * Math.PI) * 50, 5, 5, f.c); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (S.step === 0) { const d = S.drag; seedBag(d ? d.x : 52, d ? d.y : 336); }
  if (S.step === 1) meter(S.cover, null, 'lấp');
  if (S.step === 2) meter(Math.min(1, S.water), [.62, .84], 'ẩm');
  if (S.step === 3) meter(S.grow, null, 'lớn');
  if (S.step >= 4) {
    g.fillStyle = '#241f33'; g.font = 'bold 13px monospace'; g.textAlign = 'left'; g.fillText(`Giỏ: ${S.got}/${total()}`, 12, 24);
  }
  if (S.step === 5) { px(110, 30, 140, 46, INK); px(113, 33, 134, 40, '#fff4dc'); g.fillStyle = '#4a9a5a'; g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillText('Xong!', 180, 61); }
}
// ---------- chạm ----------
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 380 / r.height]; };
const onSoil = (x, y) => Math.abs(x - 180) / 105 + Math.abs(y - 220) / 56 <= 1;
const collect = (from, c) => { S.got++; S.fly.push({ from, c, k: 0 }); if (S.got >= total()) finish(); else tell(); };
function cut(a, b) {
  for (const p of S.plants) {
    if (p.done) continue;
    const [x, y] = P(p.x, p.y, 12), dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(a[0] + dx * k - x, a[1] + dy * k - y) < 16 && Math.abs(dx) >= Math.abs(dy)) { p.done = true; collect([x, y], crop.color); }
  }
}
function down(sx, sy) {
  const [x, y] = world(sx, sy);
  org(180, 220);
  if (S.step === 0 && Math.abs(sx - 52) < 26 && Math.abs(sy - 336) < 30) S.drag = { x: sx, y: sy };
  else if (S.step === 1) S.drag = { x, y };
  else if (S.step === 2 && onSoil(x, y)) { S.pouring = true; S.drag = { x, y }; }
  else if (S.step === 3) { const i = S.bugs.findIndex(b => { const [a, c] = P(b.x, b.y, b.weed ? 4 : 15); return Math.hypot(a - x, c - y) < 22; }); if (i >= 0) { S.bugs.splice(i, 1); S.caught++; tell(`Bắt được ${S.caught}!`); if (S.caught >= 3) { S.step = 5; tell('Vườn sạch rồi!'); done(); } } }
  else if (S.step === 4) {
    if (STYLE === 'swipe') S.drag = { x, y };
    else if (STYLE === 'pull') { const p = S.plants.filter(p => !p.done).find(p => { const [a, c] = P(p.x, p.y, 10); return Math.hypot(a - x, c - y) < 22; }); if (p) S.drag = { x, y, plant: p, lift: 0 }; }
    else {
      let best = null, d = 16;
      for (const p of S.plants) TOM.forEach(([a, b, z], i) => { if (!p.fruit[i]) return; const q = P(p.x + a, p.y + b, z), m = Math.hypot(q[0] - x, q[1] - y); if (m < d) { d = m; best = { p, i, q }; } });
      if (best) { best.p.fruit[best.i] = false; collect(best.q, crop.color); }
    }
  }
  draw();
}
function move(sx, sy) {
  const d = S.drag; if (!d) return;
  const [x, y] = world(sx, sy);
  org(180, 220);
  if (S.step === 0) { d.x = sx; d.y = sy; }
  else if (S.step === 1) { if (onSoil(x, y)) S.cover = Math.min(1, S.cover + Math.hypot(x - d.x, y - d.y) / 700); d.x = x; d.y = y; if (S.cover >= 1) { S.step = 2; S.drag = null; tell(); } }
  else if (S.step === 4 && STYLE === 'swipe') { cut([d.x, d.y], [x, y]); if (S.drag) { d.x = x; d.y = y; } }
  else if (S.step === 4 && d.plant) d.lift = Math.max(0, Math.min(34, d.y - y));
  draw();
}
function up(sx, sy) {
  const [x, y] = world(sx, sy);
  const d = S.drag; S.drag = null;
  if (S.step === 0 && d) { if (onSoil(x, y)) { S.step = 1; tell(); } else tell('Thả túi hạt đúng lên ô đất nhé.'); }
  else if (S.step === 2 && S.pouring) {
    S.pouring = false;
    if (S.water < .62) tell('Đất còn khô, giữ thêm chút nữa.');
    else { const msg = S.water <= .84 ? 'Tưới vừa đẹp!' : 'Hơi nhiều nước, nhưng cây vẫn sống tốt.'; S.step = 5; tell(msg); done(); }
  } else if (S.step === 4 && d && d.plant) {
    if (d.lift > 24) { d.plant.done = true; collect([P(d.plant.x, d.plant.y, 30)[0], P(d.plant.x, d.plant.y, 30)[1]], crop.color); } else tell('Kéo cao hơn một chút.');
  }
  draw();
}
function step() {
  S.t++;
  if (S.pouring) S.water = Math.min(1, S.water + .028);
  if (S.step === 3) {
    S.grow = Math.min(1, S.grow + .012);
    if (S.t % 14 === 0 && S.bugs.length < 3 && S.grow < .9) { const [x, y] = SPOTS[Math.floor(Math.random() * 9)]; S.bugs.push({ x: x + 10, y: y + 10, weed: Math.random() < .5 }); }
    if (S.grow >= 1) S.grow = .4;
  }
  for (const f of S.fly) f.k += .12; S.fly = S.fly.filter(f => f.k < 1);
  draw();
}
cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
reset(); draw();
const timer = setInterval(step, 90);
return { stop() { ended = true; clearInterval(timer); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); }, get S() { return S; } };
}
