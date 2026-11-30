// Hiệu ứng lúc con dấu đập xuống, mức càng cao càng hoành tráng. Mọi thứ nằm trên một lớp phủ không bắt chạm, tự gỡ sau vài giây.
// 1: chấm mực · 2: thêm sóng mực · 3: hai sóng, tia sáng, sao văng · 4: chớp sáng, sóng bát giác, mưa ngọc · 5: trời đêm, đuôi sao chổi, sóng cầu vồng, pháo hoa pixel
const rnd = (a, b) => a + Math.random() * (b - a);
const GOLD = '#e0a100';
const RAINBOW = ['#ff8fd8', '#c9a2ff', '#7fd0ff', '#8ffff0', '#fff27a', '#ffb36b'];

function makeLayer(ms) {
  const el = document.createElement('div');
  el.className = 'stamp-layer'; el.setAttribute('aria-hidden', 'true');
  document.body.append(el);
  setTimeout(() => el.remove(), ms);
  return el;
}
// một mảnh nhỏ đặt tại (x, y), chạy theo các khung hình rồi biến mất
function bit(layer, x, y, w, h, css, frames, ms, delay = 0, cls = 'stamp-ink', easing = 'ease-out') {
  const d = document.createElement('i');
  d.className = cls;
  d.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;${css}`;
  layer.append(d);
  d.animate(frames, { duration: ms, delay, easing, fill: 'both' }).onfinish = () => d.remove();
  return d;
}
const at = (a, r) => `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px)`;

function dots(L, x, y, r0, color, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(0, 0.4), far = r0 + 6 + rnd(0, 16), s = 3 + Math.round(rnd(0, 4));
    bit(L, x, y, s, s, `background:${color};border-radius:50%`, [{ transform: at(a, r0 * 0.8), opacity: 1 }, { transform: at(a, far), opacity: 0.85, offset: 0.25 }, { transform: at(a, far), opacity: 0 }], 1400);
  }
}
function wave(L, x, y, size, color, delay = 0, grow = 1.6, radius = '50%', bw = 4) {
  bit(L, x, y, size, size, `border:${bw}px solid ${color};border-radius:${radius};box-sizing:border-box`, [{ transform: 'scale(.9)', opacity: 0.95 }, { transform: `scale(${grow})`, opacity: 0 }], 750, delay);
}
function rays(L, x, y, r0, colors, n, len, delay = 0) {
  for (let i = 0; i < n; i++) {
    const a = i * 360 / n;
    bit(L, x, y, 5, len, `background:${colors[i % colors.length]}`, [{ transform: `rotate(${a}deg) translateY(${-r0}px) scaleY(.2)`, opacity: 1 }, { transform: `rotate(${a}deg) translateY(${-r0 - 24}px) scaleY(1)`, opacity: 1, offset: 0.4 }, { transform: `rotate(${a}deg) translateY(${-r0 - 46}px) scaleY(.1)`, opacity: 0 }], 800, delay);
  }
}
function flyStars(L, x, y, color, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + 0.3;
    const s = bit(L, x, y, 16, 16, `color:${color};font:15px/16px sans-serif;font-style:normal;text-align:center`, [{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * 80}px, ${Math.sin(a) * 68}px) rotate(220deg) scale(1.2)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * 92}px, ${Math.sin(a) * 68 + 28}px) rotate(320deg)`, opacity: 0 }], 1300);
    s.textContent = '★';
  }
}
const flash = (L, x, y, color, size, ms = 520) => bit(L, x, y, size, size, `background:radial-gradient(circle, #fff 0 18%, ${color} 38%, transparent 70%);border-radius:50%`, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.95, offset: 0.25 }, { transform: 'scale(1.5)', opacity: 0 }], ms);

// mức 4: mảnh ngọc bắn ra rồi rơi
function gems(L, x, y, n = 26) {
  const tones = ['#17b57e', '#0f8f63', '#6ff0bd', '#e6fff4'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(0, 0.5), r = rnd(60, 135), s = rnd(7, 15), c = tones[i % 4], dx = Math.cos(a) * r, dy = Math.sin(a) * r * 0.75;
    bit(L, x, y, s, s * 1.5, `background:linear-gradient(135deg, #fff 0 30%, ${c} 30% 70%, #056245 70%);clip-path:polygon(50% 0, 100% 40%, 50% 100%, 0 40%)`,
      [{ transform: 'translate(0,0) rotate(0) scale(.3)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${rnd(180, 420)}deg) scale(1.1)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx * 1.15}px, ${dy + rnd(70, 140)}px) rotate(${rnd(420, 720)}deg) scale(.8)`, opacity: 0 }], rnd(1300, 1800));
  }
}
function sparkles(L, x, y, color, n, spread, delay = 0) {
  for (let i = 0; i < n; i++) {
    const s = rnd(10, 20);
    bit(L, x + rnd(-spread, spread), y + rnd(-spread * 0.7, spread * 0.7), s, s, `background:${color};clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)`,
      [{ transform: 'scale(0) rotate(0)', opacity: 0 }, { transform: 'scale(1) rotate(45deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], 750, delay + i * 70);
  }
}
// mức 5: pháo hoa pixel và mưa sao
function firework(L, x, y, color, delay) {
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * 6.283, r = i % 2 ? 62 : 40;
    bit(L, x, y, 6, 6, `background:${color};box-shadow:0 0 6px ${color}`, [{ transform: 'translate(0,0)', opacity: 0 }, { transform: at(a, r * 0.5), opacity: 1, offset: 0.2 }, { transform: at(a, r), opacity: 1, offset: 0.65 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r + 34}px)`, opacity: 0 }], 950, delay);
  }
}
function starRain(L, x, y, n) {
  for (let i = 0; i < n; i++) {
    const dx = rnd(-170, 120), up = rnd(50, 150), s = rnd(5, 9), c = RAINBOW[i % 6];
    bit(L, x, y, s, s, `background:${c};box-shadow:${s}px 0 0 ${c},-${s}px 0 0 ${c},0 ${s}px 0 ${c},0 -${s}px 0 ${c}`,
      [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx * 0.6}px, ${-up}px)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px, ${rnd(60, 190)}px)`, opacity: 0 }], rnd(1300, 2100), rnd(0, 200), 'stamp-ink', 'cubic-bezier(.2,.6,.4,1)');
  }
}
function nightSky(L, x, y) {
  const sky = bit(L, innerWidth / 2, innerHeight / 2, innerWidth, innerHeight, `background:radial-gradient(circle at ${x}px ${y}px, transparent 0 90px, rgba(20,8,56,.72) 230px)`,
    [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], 2600);
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('i'), n = rnd(2, 4);
    s.style.cssText = `position:absolute;left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;width:${n}px;height:${n}px;background:#fff`;
    sky.append(s);
    s.animate([{ opacity: 0.1 }, { opacity: 1 }, { opacity: 0.1 }], { duration: rnd(500, 900), delay: rnd(0, 500), iterations: 4 });
  }
}

const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: el.offsetWidth / 2 }; };
// kiểu rơi xuống của từng mức; hitAt: lúc dấu chạm khung
const REST = 'rotate(-13deg) scale(1)';
function entrance(level) {
  if (level === 4) return { ms: 760, hitAt: 560, frames: [{ transform: 'rotate(-373deg) scale(4)', opacity: 0 }, { transform: 'rotate(-120deg) scale(2.4)', opacity: 1, offset: 0.5 }, { transform: 'rotate(-13deg) scale(.82)', opacity: 1, offset: 0.76 }, { transform: 'rotate(-13deg) scale(1.1)', opacity: 1, offset: 0.9 }, { transform: REST, opacity: 1 }] };
  if (level === 5) return { ms: 1150, hitAt: 880, frames: [{ transform: 'translate(-300px, 150px) rotate(-70deg) scale(.4)', opacity: 0 }, { transform: 'translate(-190px, -20px) rotate(-30deg) scale(1.3)', opacity: 1, offset: 0.3 }, { transform: 'translate(-40px, -60px) rotate(12deg) scale(2.4)', opacity: 1, offset: 0.58 }, { transform: 'translate(0, 0) rotate(-13deg) scale(.8)', opacity: 1, offset: 0.77 }, { transform: 'rotate(-13deg) scale(1.12)', opacity: 1, offset: 0.88 }, { transform: REST, opacity: 1 }] };
  return { ms: 520, hitAt: 390, frames: [{ transform: 'rotate(8deg) scale(3.2) translateY(-18px)', opacity: 0 }, { transform: 'rotate(-2deg) scale(2.2) translateY(-8px)', opacity: 1, offset: 0.45 }, { transform: 'rotate(-13deg) scale(.88)', opacity: 1, offset: 0.75 }, { transform: REST, opacity: 1 }] };
}

// cho con dấu st rơi xuống khung box; onHit: gọi đúng lúc chạm (phát tiếng, gỡ dấu cũ)
export function play(box, st, level, color, onHit) {
  const e = entrance(level), L = makeLayer(e.hitAt + 3000), c = centre(st);
  if (level === 5) {
    nightSky(L, c.x, c.y);
    for (let i = 0; i < 16; i++) { // đuôi sao chổi chạy theo đường bay của vé
      const k = i / 16;
      bit(L, c.x - 300 * (1 - k) ** 1.4, c.y + 150 * (1 - k) - 90 * Math.sin(k * 3.14), 10, 10, `background:${RAINBOW[i % 6]};box-shadow:0 0 10px ${RAINBOW[i % 6]}`, [{ transform: 'scale(1.4)', opacity: 1 }, { transform: 'scale(.2) translateY(14px)', opacity: 0 }], 600, k * e.hitAt * 0.7);
    }
  }
  st.animate(e.frames, { duration: e.ms, easing: level >= 4 ? 'cubic-bezier(.4, 0, .6, 1)' : 'cubic-bezier(.5, 0, .9, .6)' });
  setTimeout(() => {
    if (!st.isConnected) { L.remove(); return; }
    onHit();
    const k = 2 + level;
    box.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${-k}px, ${k * 0.6}px)` }, { transform: `translate(${k}px, ${-k * 0.4}px)` }, { transform: `translate(${-k * 0.6}px, ${k * 0.3}px)` }, { transform: 'translate(0, 0)' }], { duration: 200 + level * 40 });
    const { x, y } = c, r = c.r, d = r * 2;
    if (level < 4) {
      dots(L, x, y, r, color);
      if (level >= 2) wave(L, x, y, d, color);
      if (level === 3) { wave(L, x, y, d, color, 180); rays(L, x, y, r + 14, [GOLD], 12, 30); flyStars(L, x, y, GOLD); }
    } else if (level === 4) {
      flash(L, x, y, 'rgba(111,240,189,.9)', d * 2.6);
      for (let i = 0; i < 3; i++) wave(L, x, y, d, i % 2 ? '#6ff0bd' : '#0f8f63', i * 170, 2 + i * 0.35, '30%', 5);
      rays(L, x, y, r + 12, ['#17b57e', '#fff', '#6ff0bd'], 18, 42);
      rays(L, x, y, r + 20, ['#6ff0bd', '#0f8f63'], 12, 30, 330);
      gems(L, x, y);
      sparkles(L, x, y, '#fff', 12, 110, 200);
      dots(L, x, y, r, color, 16);
    } else {
      flash(L, x, y, 'rgba(201,162,255,.95)', d * 3, 650);
      for (let i = 0; i < 4; i++) wave(L, x, y, d, RAINBOW[(i * 2) % 6], i * 150, 2.2 + i * 0.4, '10%', 5);
      rays(L, x, y, r, RAINBOW, 24, 52);
      starRain(L, x, y, 34);
      [[-150, -30, 0, 250], [-60, 90, 2, 520], [-210, 70, 4, 780], [-20, -80, 5, 1000], [-120, -90, 1, 1250]].forEach(([dx, dy, ci, t]) => firework(L, x + dx, y + dy, RAINBOW[ci], t));
      sparkles(L, x, y, '#fff7b0', 18, 130, 150);
    }
  }, e.hitAt);
}
