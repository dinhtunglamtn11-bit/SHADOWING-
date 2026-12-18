// HOME: lớp hiệu ứng phủ lên tranh (hạt, chữ nổi, chớp máy ảnh) và chữ nổi trên thanh tiêu đề.
// Toạ độ trùng với canvas tranh 440×372. Chỉ chạy vòng vẽ khi còn hạt.
let cv = null, g = null, list = [], raf = 0, prev = 0, flashA = 0;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mount(stage) {
  cv = Object.assign(document.createElement('canvas'), { className: 'hm-fx', width: 440, height: 372 });
  cv.setAttribute('aria-hidden', 'true');
  stage.appendChild(cv); g = cv.getContext('2d'); list = []; flashA = 0;
}
export function clear() { list = []; flashA = 0; g?.clearRect(0, 0, 440, 372); }
export function unmount() { cancelAnimationFrame(raf); raf = 0; list = []; cv = g = null; }
function run() { if (!raf && g) { prev = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (!g) { raf = 0; return; }
  g.clearRect(0, 0, 440, 372);
  list = list.filter(p => (p.age += dt) < p.life);
  for (const p of list) {
    if (p.age < 0) continue;
    p.vy += p.gr * dt; p.x += (p.vx + (p.sway ? Math.sin(p.age * 3 + p.ph) * p.sway : 0)) * dt; p.y += p.vy * dt;
    g.globalAlpha = Math.max(0, Math.min(1, (p.life - p.age) * 2.5, p.age * 8)) * (p.a ?? 1);
    SHAPE[p.kind](Math.round(p.x), Math.round(p.y), p);
  }
  g.globalAlpha = 1;
  if (flashA > 0) { g.fillStyle = `rgba(255,255,255,${flashA.toFixed(2)})`; g.fillRect(0, 0, 440, 372); flashA -= dt * 2.6; }
  raf = list.length || flashA > 0 ? requestAnimationFrame(frame) : 0;
  if (!raf) g.clearRect(0, 0, 440, 372);
}

const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const rows = (x, y, map, c, u = 2) => map.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') box(x + (i - r.length / 2) * u, y + (j - map.length / 2) * u, u, u, c); }));
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const NOTE = ['..##', '..#.', '..#.', '###.', '###.'];
const SHAPE = {
  heart: (x, y, p) => { rows(x, y + 1, HEART, '#241f33', p.u + .6); rows(x, y, HEART, p.c, p.u); },
  coin: (x, y, p) => { const w = 2 + Math.abs(Math.round(Math.sin(p.age * 9 + p.ph) * 5)); box(x - w / 2 - 1, y - 6, w + 2, 12, '#7a4a10'); box(x - w / 2, y - 5, w, 10, '#ffd04a'); box(x - 1, y - 3, Math.min(2, w), 6, '#fff0a0'); },
  spark: (x, y, p) => { const r = Math.round(p.u * (1 + Math.sin(p.age * 12 + p.ph))); box(x - 1, y - r - 1, 2, r * 2 + 2, p.c); box(x - r - 1, y - 1, r * 2 + 2, 2, p.c); box(x - 1, y - 1, 2, 2, '#ffffff'); },
  leaf: (x, y, p) => { const f = Math.sin(p.age * 6 + p.ph) > 0; box(x, y, f ? 6 : 3, f ? 3 : 6, p.c); box(x + 1, y + 1, 2, 1, '#e8ffd0'); },
  drop: (x, y) => { box(x, y - 4, 2, 2, '#bfe8ff'); box(x - 1, y - 2, 4, 4, '#5ac8ff'); box(x, y + 2, 2, 1, '#5ac8ff'); },
  note: (x, y, p) => rows(x, y, NOTE, p.c, 2),
  dust: (x, y, p) => box(x, y, p.u, p.u, p.c),
  petal: (x, y, p) => { box(x, y, 4, 3, p.c); box(x + 1, y + 3, 2, 1, p.c); },
  fly: (x, y, p) => { if (Math.sin(p.age * 4 + p.ph) > -.3) { box(x - 2, y - 2, 6, 6, 'rgba(248,255,154,.25)'); box(x, y, 2, 2, '#f8ff9a'); } },
  steam: (x, y, p) => { const s = 3 + Math.round(p.age * 4); box(x - s / 2, y - s / 2, s, s, 'rgba(255,255,255,.55)'); },
  text: (x, y, p) => { g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#241f33'; g.strokeText(p.s, x, y); g.fillStyle = p.c; g.fillText(p.s, x, y); },
  ring: (x, y, p) => { const r = 4 + p.age * 40; g.strokeStyle = p.c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.stroke(); },
};

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const add = p => { list.push({ age: 0, life: 1, vx: 0, vy: 0, gr: 0, u: 2, ph: Math.random() * 6, ...p }); };
const BURST = {
  heart: (x, y) => ({ kind: 'heart', x: x + rnd(-14, 14), y: y + rnd(-6, 8), vx: rnd(-14, 14), vy: rnd(-55, -25), sway: 14, life: rnd(.9, 1.4), c: pick(['#ff6a8a', '#ff9ac4', '#ff4a6a']), u: 2, age: -rnd(0, .25) }),
  coin: (x, y) => ({ kind: 'coin', x: x + rnd(-8, 8), y, vx: rnd(-70, 70), vy: rnd(-170, -80), gr: 340, life: rnd(.8, 1.1), age: -rnd(0, .2) }),
  spark: (x, y) => ({ kind: 'spark', x: x + rnd(-24, 24), y: y + rnd(-20, 16), vy: rnd(-18, -4), life: rnd(.5, 1.1), c: pick(['#ffe070', '#ffffff', '#8ae0ff']), u: 3, age: -rnd(0, .35) }),
  leaf: (x, y) => ({ kind: 'leaf', x: x + rnd(-16, 16), y: y + rnd(-6, 6), vx: rnd(-50, 50), vy: rnd(-110, -40), gr: 190, sway: 30, life: rnd(.8, 1.3), c: pick(['#7ac85a', '#4aa858', '#b8e070']) }),
  drop: (x, y) => ({ kind: 'drop', x: x + rnd(-22, 22), y: y - rnd(14, 34), vy: rnd(20, 60), gr: 260, life: rnd(.45, .7), age: -rnd(0, .3) }),
  note: (x, y) => ({ kind: 'note', x: x + rnd(-12, 12), y, vx: rnd(-12, 12), vy: rnd(-40, -20), sway: 18, life: rnd(1, 1.5), c: pick(['#ffffff', '#ffe070', '#8ae0ff']), age: -rnd(0, .3) }),
  dirt: (x, y) => ({ kind: 'dust', x: x + rnd(-12, 12), y, vx: rnd(-55, 55), vy: rnd(-90, -30), gr: 260, life: rnd(.4, .7), c: pick(['#8a5a38', '#b07a48', '#6a4028']), u: 3 }),
  confetti: () => ({ kind: 'petal', x: rnd(20, 420), y: rnd(-40, 40), vx: rnd(-20, 20), vy: rnd(60, 130), sway: 40, life: rnd(2, 3), c: pick(['#ff6a8a', '#ffd04a', '#5ac8ff', '#7ac85a', '#c89aff']), age: -rnd(0, .6) }),
  steam: (x, y) => ({ kind: 'steam', x: x + rnd(-6, 6), y, vy: rnd(-26, -14), sway: 10, life: rnd(1, 1.6), a: .7, age: -rnd(0, .5) }),
};
export function burst(kind, x, y, n = 8) {
  if (!g || calm()) return;
  for (let i = 0; i < n; i++) add(BURST[kind](x, y));
  run();
}
export function ring(x, y, c = '#ffffff') { if (!g || calm()) return; add({ kind: 'ring', x, y, c, life: .45 }); run(); }
export function text(s, x = 220, y = 70, c = '#ffe070') { if (!g) return; add({ kind: 'text', x, y, s, c, vy: calm() ? 0 : -18, life: 1.8 }); run(); }
export function flash() { if (!g || calm()) return; flashA = .9; run(); }
// chuyện nhỏ trong không khí, gọi đều từ vòng khung hình
export function air(area, { night, rain, fire }) {
  if (!g || calm() || rain) return;
  if (area === 3 && Math.random() < .12) add(night ? { kind: 'fly', x: rnd(20, 420), y: rnd(90, 340), vx: rnd(-10, 10), vy: rnd(-8, 8), sway: 16, life: rnd(3, 5) } : { kind: 'petal', x: rnd(-20, 360), y: -8, vx: rnd(14, 34), vy: rnd(22, 40), sway: 24, life: rnd(5, 8), c: pick(['#ffd0e0', '#fff4f8', '#ffe070']) });
  else if (area === 4 && Math.random() < .05) add({ kind: night ? 'fly' : 'petal', x: rnd(20, 420), y: night ? rnd(60, 260) : -8, vx: rnd(8, 26), vy: night ? 0 : rnd(20, 34), sway: 22, life: rnd(4, 7), c: '#ffd0e0' });
  else if ((area === 0 || area === 1 || area === 6) && Math.random() < .05) add({ kind: 'dust', x: rnd(90, 350), y: rnd(80, 280), vx: rnd(-5, 5), vy: rnd(-7, -2), sway: 6, life: rnd(3, 5), c: '#fff4c8', a: .7 });
  else if (area === 2 && fire && Math.random() < .1) add(BURST.steam(172, 148));
  else return;
  run();
}
// chữ nổi ngắn cạnh một ô trên thanh tiêu đề (“+120”)
export function float(el, s, up = true) {
  if (!el) return;
  const r = el.getBoundingClientRect(), x = Object.assign(document.createElement('b'), { className: 'hm-float' + (up ? '' : ' down'), textContent: s });
  x.setAttribute('aria-hidden', 'true');
  x.style.left = `${r.left + r.width / 2}px`; x.style.top = `${r.bottom}px`;
  el.closest('#home').appendChild(x); setTimeout(() => x.remove(), 1300);
  el.classList.remove('hm-bump'); void el.offsetWidth; el.classList.add('hm-bump');
}
