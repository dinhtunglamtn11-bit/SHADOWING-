import { g, OX, OY, use, org, P, INK, hex, shade, px, poly, line, loop, face, box, onL, onR, floorRect, oval, ell, cyl, ball, leaf, DIRS, rosette, star, crop3, tree3, BREEDS, PW, petCv, petG, rgb, FACES, petRender, petParts, petBlit, pet3, makePet, petStep, petPhase, petDraw, Bx, fy, fx, flat, legs, sparkle, table, chair, sofa, cabinet, shelves, pot, lampFloor, frame, rug, bed, plant, teddy, star5, scene2, catFace, family, LIVING, BEDROOM, SHOWCASE, KITCHEN_DECO, GARDEN_DECO, TOOLSET, bottle, bag, carton, tub, tray, fish, shrimp, egg, INGR, BITS, steamUp, bowl, plate, glass, rice, pizza, pie, DISHES, FRUITS, PLANTS, GIFTS, person, lame, PH, AX, AY } from './art.js';
// Chăm thú: act = eat | pet | bath | play. Sinh từ home-mau/choi-thu-nuoi.html.
export function mount({ cv, say, id, stage = 3, act, onDone }) {
let ended = false;
const done = () => { if (ended) return; ended = true; setTimeout(() => onDone(), 1200); };


const ACTS = { eat: 'Cho ăn', pet: 'Vuốt ve', bath: 'Tắm', play: 'Chơi' };
const K = 2, OXc = 180, OYc = 225, BOWL = [42, -4], HOME = [-10, -5];
const AREA = { x0: -70, x1: 70, y0: -70, y1: 70 };
let a, S;
const isDog = () => BREEDS[id][1] === 'cho';
const tell = s => { say.textContent = s; };
const screen = (x, y, z = 0) => [OXc + x - y, OYc + (x + y) / 2 - z];
const floor = (sx, sy) => { const dx = sx - OXc, dy = sy - OYc; return [dy + dx / 2, dy - dx / 2]; };
const clamp = v => Math.max(-68, Math.min(68, v));
function go(x, y, gait, then) { a.tx = clamp(x); a.ty = clamp(y); a.pose = gait; S.then = then; }
const moving = () => a.pose === 'walk' || a.pose === 'trot';
// đi tới sát một điểm, chừa chỗ cho cái đầu
function goNear(x, y, gait, then, reach = 34) { const d = Math.hypot(x - a.x, y - a.y) || 1; go(x - (x - a.x) / d * reach, y - (y - a.y) / d * reach, gait, () => { a.yaw = Math.atan2(y - a.y, x - a.x); then?.(); }); }
function start() {
  a = makePet(id, AREA, act === 'eat' ? -55 : HOME[0], act === 'eat' ? -8 : HOME[1], K * (.7 + stage * .08), stage); a.yaw = .25;
  S = { t: 0, food: 0, pouring: false, eating: false, love: 0, hearts: [], turn: 0, down: null, soap: [], rinse: false, clean: 0, shake: 0, drops: [], ball: null, got: 0, wand: null, jump: 0, near: 0, done: false, then: null };
  tell({ eat: 'Nhấn giữ vào bát để đổ hạt. Thả tay khi hạt tới khoảng xanh.', pet: 'Vuốt trên lưng nó, từ đầu về phía đuôi (từ phải sang trái).', bath: 'Xoa tay lên người nó cho đầy bọt xà phòng.', play: isDog() ? 'Kéo quả bóng rồi thả ở chỗ muốn ném.' : 'Giữ và vẫy cần câu. Mèo sẽ rình rồi vồ.' }[act]);
  if (act === 'play' && isDog()) S.ball = { x: 30, y: 50, z: 5, held: false, fly: null, mouth: false };
  draw();
}
const happy = (msg) => { done(); S.done = true; a.pose = 'sit'; a.timer = 10; for (let i = 0; i < 6; i++) S.hearts.push({ x: i * 9 - 24, k: -i * .12 }); tell(msg); };
function heart(x, y, c = '#ff5a8a') { px(x - 5, y - 2, 4, 5, c); px(x + 1, y - 2, 4, 5, c); px(x - 4, y + 2, 8, 3, c); px(x - 2, y + 5, 4, 2, c); }
function meter(v, band, label) {
  px(318, 60, 22, 154, INK); px(320, 62, 18, 150, '#3a3458');
  if (band) px(320, 62 + 150 * (1 - band[1]), 18, 150 * (band[1] - band[0]), '#4a9a5a');
  px(324, 62 + 150 * (1 - v), 10, 150 * v, '#ff9ab0');
  g.fillStyle = '#241f33'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillText(label, 329, 230);
}
function foodBowl() {
  cyl(...BOWL, 0, 13, 9, '#5a8ad0', '#3a60a0');
  const n = Math.round(S.food * 22);
  for (let i = 0; i < n; i++) { const q = i * 2.4, r = Math.sqrt(i / 22) * 10; ball(BOWL[0] + Math.cos(q) * r, BOWL[1] + Math.sin(q) * r, 9 + (i > 12 ? 3 : 0), 2.6, i % 2 ? '#b87838' : '#d8a058'); }
}
function draw() {
  use(cv.getContext('2d'), OXc, OYc); g.globalAlpha = 1;
  px(0, 0, 360, 380, '#f4d8a8');
  for (let i = 0; i < 9; i++) px(0, i * 16, 360, 2, '#e8c890');
  face([P(-95, -95), P(95, -95), P(95, 95), P(-95, 95)], act === 'bath' ? '#bfe0ee' : act === 'play' ? '#86bc62' : '#c99a6a');
  for (let v = -76; v < 95; v += 19) line(P(v, -95), P(v, 95), act === 'bath' ? '#a0cce0' : act === 'play' ? '#72a850' : '#b0845a');
  if (act === 'bath') { const [x, y] = screen(a.x, a.y); ell(x, y, 66, 34, '#5a8ad0'); ell(x, y - 3, 58, 28, '#9ad8f8'); }
  if (act === 'eat' && a.x + a.y < BOWL[0] + BOWL[1]) { oval(a.x, a.y, 0, 20, '#a87c50'); petDraw(a); foodBowl(); }
  else if (act === 'eat') { foodBowl(); petDraw(a); }
  else {
    if (act !== 'bath') oval(a.x, a.y, 0, 20, act === 'play' ? '#5a9048' : '#a87c50');
    const b = S.ball;
    if (b && !b.mouth && b.x + b.y < a.x + a.y) ball(b.x, b.y, b.z, 7, '#e8485a');
    petDraw(a, S.jump > 0 ? { pose: 'stand', air: Math.sin(S.jump / 10 * Math.PI) * 14 } : {});
    if (b && b.mouth) ball(a.x + Math.cos(a.yaw) * 36, a.y + Math.sin(a.yaw) * 36, 24, 7, '#e8485a');
    else if (b && b.x + b.y >= a.x + a.y) ball(b.x, b.y, b.z, 7, '#e8485a');
  }
  for (const s of S.soap) { const [x, y] = screen(a.x, a.y); ell(x + s.dx, y + s.dy, s.r + 1, s.r + 1, '#9ac0d8'); ell(x + s.dx, y + s.dy, s.r, s.r, '#ffffff'); }
  if (S.rinse) { px(150, 24, 60, 12, '#8a9ab8'); px(174, 8, 12, 18, '#8a9ab8'); for (let i = 0; i < 40; i++) { const k = ((S.t * 4 + i * 11) % 60) / 60; px(150 + (i * 17) % 60 + (i % 5 - 2) * k * 16, 38 + k * 180, 2, 6, '#5ab8ff'); } }
  for (const d of S.drops) px(d.x, d.y, 3, 4, '#5ab8ff');
  if (S.wand) { const w = S.wand; line([330, 360], [w.x, w.y - 20], '#7a5036'); line([w.x, w.y - 20], [w.x, w.y], '#8a8a9a'); const f = Math.sin(S.t * .9) * 4; poly([[w.x, w.y], [w.x - 9 + f, w.y + 14], [w.x + 2, w.y + 10]], '#ff7aa8'); poly([[w.x, w.y], [w.x + 9 + f, w.y + 13], [w.x - 1, w.y + 11]], '#5ac8f0'); }
  if (act === 'play' && !isDog() && !S.wand) { line([330, 360], [270, 310], '#7a5036'); line([270, 310], [270, 330], '#8a8a9a'); poly([[270, 330], [262, 346], [274, 341]], '#ff7aa8'); }
  for (const h of S.hearts) if (h.k >= 0) { const [x, y] = screen(a.x, a.y, 62); heart(x + h.x, y - h.k * 40); }
  if (act === 'eat') meter(S.food, S.eating || S.done ? null : [.6, .85], 'hạt');
  if (act === 'pet') meter(S.love, null, 'thích');
  if (act === 'bath') meter(S.rinse ? S.clean : Math.min(1, S.soap.length / 26), null, S.rinse ? 'sạch' : 'bọt');
  if (act === 'play') meter(S.got / 3, null, `${S.got}/3`);
}
// ---------- chạm ----------
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 380 / r.height]; };
const onPet = (x, y, pad = 0) => { const [px_, py] = screen(a.x, a.y, 24); return Math.abs(x - px_) < 62 + pad && Math.abs(y - py) < 48 + pad; };
function down(x, y) {
  S.down = { x, y, lx: x, ly: y };
  if (S.done) return;
  if (act === 'eat' && !S.eating) { const [bx, by] = screen(...BOWL, 6); if (Math.hypot(x - bx, y - by) < 36) S.pouring = true; }
  if (act === 'play') {
    if (!isDog()) S.wand = { x, y };
    else if (S.ball && !S.ball.mouth && !S.ball.fly && !moving()) { const [bx, by] = screen(S.ball.x, S.ball.y, S.ball.z); if (Math.hypot(x - bx, y - by) < 30) S.ball.held = true; }
  }
  draw();
}
function move(x, y) {
  const d = S.down; if (!d || S.done) return;
  if (act === 'bath' && !S.rinse && onPet(x, y, -6)) {
    if (Math.hypot(x - d.lx, y - d.ly) > 9) { const [cx, cy] = screen(a.x, a.y); S.soap.push({ dx: x - cx, dy: y - cy, r: 5 + Math.random() * 5 }); d.lx = x; d.ly = y; }
    if (S.soap.length >= 26) { S.rinse = true; S.down = null; tell('Đầy bọt rồi! Giờ nhấn giữ để xả nước.'); }
  }
  if (act === 'play') {
    if (S.wand) { S.wand.x = x; S.wand.y = y; }
    if (S.ball?.held) { const [fx_, fy_] = floor(x, y + 20); S.ball.x = clamp(fx_); S.ball.y = clamp(fy_); S.ball.z = 20; }
  }
  draw();
}
function up(x, y) {
  const d = S.down; S.down = null;
  if (!d || S.done) { S.pouring = false; return; }
  if (act === 'eat' && S.pouring) {
    S.pouring = false;
    if (S.food < .6) tell('Hơi ít, đổ thêm chút nữa.');
    else {
      S.eating = true; tell(S.food <= .85 ? 'Vừa đủ! Nó chạy tới ăn kìa.' : 'Đầy quá, nhưng nó không chê đâu.');
      goNear(...BOWL, 'trot', () => { a.pose = 'sniff'; }, 36);
    }
  } else if (act === 'pet' && S.turn <= 0) {
    const dx = x - d.x, dy = y - d.y;
    if (Math.hypot(dx, dy) > 30 && (onPet(d.x, d.y, 10) || onPet(x, y, 10))) {
      const [fx_, fy_] = [Math.cos(a.yaw) - Math.sin(a.yaw), (Math.cos(a.yaw) + Math.sin(a.yaw)) / 2]; // hướng đầu trên màn hình
      if (dx * fx_ + dy * fy_ < 0) {
        S.love = Math.min(1, S.love + .2); S.hearts.push({ x: Math.random() * 30 - 15, k: 0 });
        if (S.love >= 1) { happy('Nó nằm lăn ra, thích lắm.'); a.pose = 'lie'; a.timer = 0; } else tell('Đúng chiều rồi, nó thích đấy.');
      } else { S.turn = 20; a.yaw = 2.5; tell('Vuốt ngược lông! Nó quay mặt đi rồi.'); }
    }
  } else if (act === 'bath' && S.rinse) { tell(S.clean < 1 ? 'Giữ thêm để xả hết bọt.' : say.textContent); }
  else if (act === 'play') {
    S.wand = null;
    const b = S.ball;
    if (b?.held) {
      b.held = false;
      const [tx, ty] = floor(x, y).map(clamp);
      if (Math.hypot(tx - a.x, ty - a.y) < 45) { b.z = 5; tell('Ném xa hơn chút nữa.'); }
      else { b.fly = { x0: a.x, y0: a.y + 30, x1: tx, y1: ty, k: 0 }; tell('Bóng bay kìa!'); }
    }
  }
  draw();
}
function step() {
  S.t++; a.t += .09;
  if (moving()) { a.t -= .09; petStep(a, .09); if (!moving()) { a.pose = 'stand'; const f = S.then; S.then = null; f?.(); } }
  if (S.pouring) S.food = Math.min(1, S.food + .03);
  if (S.eating && a.pose === 'sniff') { S.food = Math.max(0, S.food - .014); if (S.food === 0) { S.eating = false; happy('Ăn sạch bát! Nó ngồi nhìn bạn cảm ơn.'); } }
  if (S.turn > 0 && --S.turn === 0 && !S.done) { a.yaw = .25; tell('Nó quay lại rồi, vuốt từ đầu về đuôi nhé.'); }
  if (act === 'bath' && S.rinse && !S.done) {
    if (S.down && !S.shake) { S.clean = Math.min(1, S.clean + .025); if (S.soap.length && S.t % 2) S.soap.shift(); }
    if (S.clean >= 1 && !S.shake) { S.shake = 18; S.soap = []; S.rinse = false; S.clean = 1; S.down = null; tell('Nó lắc mình, nước văng khắp nơi!'); S.lock = true; }
  }
  if (S.shake > 0) {
    a.yaw = .25 + Math.sin(S.shake * 2.2) * .45;
    const [x, y] = screen(a.x, a.y, 30);
    for (let i = 0; i < 6; i++) { const q = Math.random() * 6.28; S.drops.push({ x, y, vx: Math.cos(q) * 9, vy: Math.sin(q) * 7 - 3 }); }
    if (--S.shake === 0) { a.yaw = .25; happy('Thơm phức, sạch bong!'); }
  }
  for (const d of S.drops) { d.x += d.vx; d.y += d.vy; d.vy += 1.1; }
  S.drops = S.drops.filter(d => d.y < 380);
  const b = S.ball;
  if (b?.fly) {
    const f = b.fly; f.k = Math.min(1, f.k + .07);
    b.x = f.x0 + (f.x1 - f.x0) * f.k; b.y = f.y0 + (f.y1 - f.y0) * f.k; b.z = 5 + Math.sin(f.k * Math.PI) * 60;
    if (f.k > .4 && !moving()) goNear(f.x1, f.y1, 'trot', null, 32);
    if (f.k >= 1) {
      b.fly = null;
      goNear(b.x, b.y, 'trot', () => { b.mouth = true; goNear(30, 50, 'trot', () => {
        b.mouth = false; b.x = 30; b.y = 50; b.z = 5; S.got++; S.hearts.push({ x: 0, k: 0 });
        if (S.got >= 3) happy('Nhặt đủ 3 lần, nó khoái chí.'); else { a.pose = 'sit'; a.timer = 10; tell(`Nhặt về rồi! ${S.got}/3. Ném tiếp đi.`); }
      }, 36); }, 32);
    }
  }
  if (act === 'play' && !isDog() && !S.done) {
    if (S.jump > 0) {
      if (--S.jump === 0 && S.wand) {
        const [mx, my] = screen(a.x + Math.cos(a.yaw) * 36, a.y + Math.sin(a.yaw) * 36, 24);
        if (Math.hypot(S.wand.x - mx, S.wand.y - my) < 44) { S.got++; S.hearts.push({ x: 0, k: 0 }); if (S.got >= 3) { S.wand = null; happy('Vồ trúng 3 lần, mèo mãn nguyện.'); } else tell(`Vồ trúng! ${S.got}/3`); } else tell('Hụt rồi! Để nó rình lại.');
        S.near = -12;
      }
    } else if (S.wand) {
      const [tx, ty] = floor(S.wand.x, S.wand.y + 34), far = Math.hypot(tx - a.x, ty - a.y);
      if (far > 46) { goNear(tx, ty, far > 90 ? 'trot' : 'walk', null, 34); S.near = Math.min(S.near, 0); }
      else { if (moving()) a.pose = 'stand'; a.yaw = Math.atan2(ty - a.y, tx - a.x); if (++S.near > 8) { S.jump = 10; S.near = 0; } }
    } else if (moving()) a.pose = 'stand';
  }
  for (const h of S.hearts) h.k += .06;
  S.hearts = S.hearts.filter(h => h.k < 1);
  draw();
}
const onDown = e => { cv.setPointerCapture?.(e.pointerId); down(...at(e)); }, onMove = e => move(...at(e)), onUp = e => up(...at(e));
cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
start();
const timer = setInterval(step, 90);
return { stop() { ended = true; clearInterval(timer); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); }, get S() { return S; } };
}
