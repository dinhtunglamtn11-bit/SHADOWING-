import * as sfx from './sfx.js';
// Chạm vào thú đi cùng hoặc đồ đang cầm của Lame: món đó tách ra diễn một động tác riêng, kèm biểu tượng bay lên.
// Chạm vào chính Lame: thêm các kiểu nhào lộn, dẻo người, nhảy cao… (nét mặt và câu thoại vẫn do lamefx.js lo).
const PAD = 10, BODY_W = 16, HOLD_TOP = 12, HOLD_H = 10, PET_H = 10;

// phần nào bị chạm: 'pet' (bên trái), 'hold' (bên phải) hay 'lame'. x, y tính theo ô của lưới hình
export function partAt(x, y, rows, eq) {
  const padL = eq.pet ? PAD : 0;
  if (eq.pet && x < padL && y >= rows - PET_H - 3) return 'pet';
  if (eq.hold && x >= padL + BODY_W - 1 && y >= HOLD_TOP - 3 && y < HOLD_TOP + HOLD_H + 3) return 'hold';
  return 'lame';
}
// cắt riêng hình của thú / vật cầm: so lưới đầy đủ với lưới đã giấu món đó, chỗ khác nhau là của món đó
export function sprite(Lm, eq, items, part) {
  const full = Lm.lameGrid(eq, items), bare = Lm.lameGrid(eq, items, { [part]: 99 });
  const pts = [];
  full.forEach((row, y) => row.forEach((c, x) => { if (c && c !== bare[y][x]) pts.push([x, y, c]); }));
  if (!pts.length) return null;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { x0, y0, w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1, pts: pts.map(([x, y, c]) => [x - x0, y - y0, c]) };
}

const pick = a => a[Math.floor(Math.random() * a.length)];
// d = hướng về giữa màn hình (1 sang phải, -1 sang trái); u = cỡ một ô, để động tác to nhỏ theo cỡ Lame
const T = (x = 0, y = 0, more = '') => ({ transform: `translate(${x}px, ${y}px) ${more}`.trim() });
const PET_MOVES = [
  { id: 'flip', ms: 900, k: (u, d) => [T(), T(d * 4 * u, -14 * u, 'rotate(180deg)'), T(d * 4 * u, -10 * u, 'rotate(360deg)'), T(0, 0, 'rotate(360deg)')], icons: ['💕', '✨'] },
  { id: 'dash', ms: 1700, k: (u, d) => [T(), T(d * 22 * u, 0, 'scaleX(1)'), T(d * 24 * u, -4 * u, 'scaleX(-1)'), T(d * 10 * u, 0, 'scaleX(-1)'), T(d * 4 * u, -3 * u, 'scaleX(-1)'), T(0, 0, 'scaleX(1)')], icons: ['💨', '🐾'] },
  { id: 'bounce', ms: 1300, k: u => [T(), T(0, -12 * u), T(0, 0, 'scale(1.3,.7)'), T(0, -8 * u), T(0, 0, 'scale(1.2,.8)'), T(0, -4 * u), T()], icons: ['🎵', '🎶'] },
  { id: 'wiggle', ms: 1000, k: u => [T(), T(-u, 0, 'rotate(-18deg)'), T(u, 0, 'rotate(18deg)'), T(-u, 0, 'rotate(-18deg)'), T(u, 0, 'rotate(18deg)'), T()], icons: ['❤️', '💗'] },
  { id: 'balloon', ms: 1800, k: (u, d) => [T(), T(d * 2 * u, -16 * u, 'scale(1.35)'), T(d * 6 * u, -22 * u, 'scale(1.5) rotate(10deg)'), T(d * 2 * u, -14 * u, 'scale(1.35) rotate(-10deg)'), T()], icons: ['🎈', '⭐'] },
  { id: 'nap', ms: 1700, k: () => [T(), T(0, 0, 'scale(1.15,.65)'), T(0, 0, 'scale(1.2,.6)'), T(0, 0, 'scale(1.15,.65)'), T()], icons: ['💤', '😴'] },
];
const HOLD_MOVES = [
  { id: 'toss', ms: 1100, k: u => [T(), T(0, -24 * u, 'rotate(360deg) scale(1.2)'), T(0, -24 * u, 'rotate(540deg) scale(1.2)'), T(0, 0, 'rotate(720deg)')], icons: ['✨', '⭐'] },
  { id: 'swing', ms: 1000, k: () => [T(), T(0, 0, 'rotate(-60deg)'), T(0, 0, 'rotate(55deg)'), T(0, 0, 'rotate(-35deg)'), T(0, 0, 'rotate(20deg)'), T()], icons: ['💫', '✨'] },
  { id: 'giant', ms: 1400, k: (u, d) => [T(), T(d * 6 * u, -8 * u, 'scale(3)'), T(d * 6 * u, -8 * u, 'scale(3) rotate(-12deg)'), T(d * 6 * u, -8 * u, 'scale(3) rotate(12deg)'), T()], icons: ['🌟', '😲'] },
  { id: 'orbit', ms: 1500, k: (u, d) => [T(), T(d * 8 * u, -14 * u, 'rotate(90deg)'), T(d * 18 * u, -2 * u, 'rotate(180deg)'), T(d * 8 * u, 6 * u, 'rotate(270deg)'), T(0, 0, 'rotate(360deg)')], icons: ['🌀', '✨'] },
  { id: 'shine', ms: 1100, k: () => [{ ...T(), filter: 'brightness(1)' }, { ...T(0, 0, 'scale(1.4)'), filter: 'brightness(2) drop-shadow(0 0 8px #ffd84d)' }, { ...T(), filter: 'brightness(1)' }, { ...T(0, 0, 'scale(1.4)'), filter: 'brightness(2) drop-shadow(0 0 10px #fff)' }, { ...T(), filter: 'brightness(1)' }], icons: ['✨', '💎'] },
];
const BODY_MOVES = [
  { ms: 1000, k: u => [T(), T(0, 2 * u, 'scale(1.2,.8)'), T(0, -14 * u, 'rotate(180deg)'), T(0, -8 * u, 'rotate(360deg)'), T(0, 0, 'rotate(360deg)')], icons: ['🤸', '✨'] },
  { ms: 1100, k: () => [T(), T(0, 0, 'scale(1.35,.65)'), T(0, 0, 'scale(.75,1.3)'), T(0, 0, 'scale(1.2,.85)'), T(0, 0, 'scale(.92,1.08)'), T()], icons: ['🍮', '😆'] },
  { ms: 1500, k: (u, d) => [T(), T(d * 12 * u, 0, 'skewX(14deg)'), T(d * 20 * u, 0, 'skewX(-10deg)'), T(d * 10 * u, 0, 'skewX(14deg)'), T()], icons: ['🕺', '🎵'] },
  { ms: 1200, k: u => [T(), T(0, 3 * u, 'scale(1.2,.75)'), T(0, -34 * u, 'scale(.9,1.15)'), T(0, -34 * u), T(0, 0, 'scale(1.3,.7)'), T()], icons: ['🚀', '⭐'] },
  { ms: 1000, k: () => [T(), T(0, 0, 'rotateY(180deg)'), T(0, 0, 'rotateY(360deg)'), T(0, 0, 'rotateY(540deg)'), T(0, 0, 'rotateY(720deg)')], icons: ['💃', '🌟'] },
];

const last = {};
function choose(key, list) { let m = pick(list); if (m === last[key]) m = list[(list.indexOf(m) + 1) % list.length]; return (last[key] = m); } // không lặp động tác vừa rồi
function particles(x, y, icons, count = 7) {
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span'); s.className = 'lamePart'; s.textContent = pick(icons); s.setAttribute('aria-hidden', 'true');
    s.style.left = Math.round(x) + 'px'; s.style.top = Math.round(y) + 'px'; document.body.append(s);
    const dx = (Math.random() - 0.5) * 110, dy = -40 - Math.random() * 80;
    s.animate([{ transform: 'translate(-50%, -50%) scale(.4)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.6}px)) scale(1.1)`, opacity: 1, offset: 0.35 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9)`, opacity: 0 }],
      { duration: 900 + Math.random() * 500, delay: i * 60, easing: 'ease-out', fill: 'both' }).onfinish = () => s.remove();
    setTimeout(() => s.remove(), 2400);
  }
}

// nhào lộn cả người (khung Lame ở mép màn hình)
export function bodyMove(edge, rect) {
  sfx.fx('boing');
  const m = choose('lame', BODY_MOVES), r = rect || edge.getBoundingClientRect(), u = r.height / 26, d = r.left + r.width / 2 > innerWidth / 2 ? -1 : 1;
  edge.animate(m.k(u, d), { duration: m.ms, easing: 'ease-in-out' });
  particles(r.left + r.width / 2, r.top + 8, m.icons, 5);
}

const busy = new Set();
// diễn riêng thú / vật cầm: ẩn món đó trên khung Lame (hide), cho bản chép bay nhảy, xong thì trả lại (show)
export function partMove(part, { edge, rect, Lm, eq, items, hide, show, moving }) {
  if (busy.has(part)) return false;
  const sp = sprite(Lm, eq, items, part);
  if (!sp) return false;
  const r = rect || edge.getBoundingClientRect(), s = r.width / Lm.lameGrid(eq, items)[0].length; // cỡ một ô lưới trên màn hình
  const x = r.left + sp.x0 * s, y = r.top + sp.y0 * s, d = r.left + r.width / 2 > innerWidth / 2 ? -1 : 1;
  const m = choose(part, part === 'pet' ? PET_MOVES : HOLD_MOVES);
  sfx.fx(part === 'pet' ? 'boing' : 'toss');
  particles(x + sp.w * s / 2, y, m.icons);
  if (!moving) return true;
  const cv = document.createElement('canvas'); cv.className = 'lameFly'; cv.width = sp.w * 4; cv.height = sp.h * 4;
  const g = cv.getContext('2d'); for (const [px, py, c] of sp.pts) { g.fillStyle = c; g.fillRect(px * 4, py * 4, 4, 4); }
  Object.assign(cv.style, { left: x + 'px', top: y + 'px', width: sp.w * s + 'px', height: sp.h * s + 'px' });
  document.body.append(cv); busy.add(part); hide(part);
  const done = () => { if (!busy.delete(part)) return; cv.remove(); show(part); };
  cv.animate(m.k(s, d), { duration: m.ms, easing: 'ease-in-out' }).onfinish = done;
  setTimeout(done, m.ms + 300);
  return true;
}
