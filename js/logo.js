// Logo AVION trên thanh đầu trang: máy bay giấy kéo chữ ra lúc mở app, sau đó chữ đứng yên, chỉ máy bay bay vòng quanh trái đất.
// Ban ngày (4h–18h giờ Việt Nam): mặt trời, mây, trái đất xanh. Ban đêm: mặt trăng, sao, trái đất có đèn thành phố.
import { onScreen } from './util.js';
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2, N = '#1d2456';
const R = (x, y, w, h, c, extra = '') => `<rect x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" fill="${c}" ${extra}/>`;

// ---------- chữ ----------
const FONT = { A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'], I: ['111', '010', '010', '010', '010', '010', '111'], N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'] };
const word = (dx, dy, c, extra) => [['A', 19], ['V', 55], ['I', 91], ['N', 171]].map(([ch, x]) => FONT[ch].map((row, r) => [...row].map((v, k) => (v === '1' ? R(x + k * 6 + dx, 14 + r * 6 + dy, 6, 6, c, extra) : '')).join('')).join('')).join('');
const letters = () => [[-2, 0], [2, 0], [0, -2], [0, 2], [3, 3]].map(([a, b]) => word(a, b, N)).join('') + word(0, 0, '#fff', 'stroke="#cfd6ef" stroke-width=".6"');

// ---------- họa tiết ----------
const SUN = ['000010000', '010000010', '000111000', '001111100', '101111101', '001111100', '000111000', '010000010', '000010000'];
const CLOUD = ['0000111000', '0011111100', '0111111110', '1111111111', '0111111110'];
const MOON = ['0011100', '0111000', '1110000', '1110000', '1110000', '1111001', '0111110', '0011100'];
const STAR = ['00100', '00100', '11111', '00100', '00100'], TINY = ['010', '111', '010'];
function art(a, x, y, s, c, edge = N) {
  const q = [];
  a.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') q.push([x + i * s, y + j * s]); }));
  return (edge ? q.map(([px, py]) => R(px - 1, py - 1, s + 2, s + 2, edge)).join('') : '') + q.map(([px, py]) => R(px, py, s + 0.05, s + 0.05, c)).join('');
}
const behind = night => (night ? art(MOON, 5, 3, 3, '#ffeaa0') : art(SUN, 3, 1, 2.8, '#ffd23f'));
const ahead = night => (night
  ? art(STAR, 194, 6, 2, '#ffd23f') + art(TINY, 100, 4, 1.4, '#fff', null) + art(TINY, 58, 6, 1.4, '#fff', null) + art(STAR, 202, 52, 1.3, '#ffd23f') + art(TINY, 12, 52, 1.8, '#fff', null)
  : art(CLOUD, 181, 45, 2.6, '#fff') + art(CLOUD, 186, 6, 1.4, '#fff'));

// ---------- trái đất pixel (vẽ sẵn từ bản đồ thế giới, nhìn về châu Á) ----------
// a b c: biển (sáng → tối) · d e f: đất · g h i: vùng khô · j k l: băng · w: mây
const GRID = [
  '.............aajaaaaa.............',
  '..........daaaaaaaaaaajd..........',
  '........dddaaaaajaaaaaaddb........',
  '.......ddddaadjjjjjjaaadaww.......',
  '.....dddddddddaaaaaaddwwwabbb.....',
  '....adddddddddddddddddadaabbbc....',
  '....ddddwwwddddddddddaaaaabbbb....',
  '...dwwwwdddddddddddddddaaabbbbc...',
  '..adddgggddgggggdddddddaaabbbbcc..',
  '..dddggggdgggggggdddddadaabbbbbc..',
  '.ddddggggdgggggggddddaaaabbbbbbcc.',
  '.ddddgggddggggggdddadaddabbbbbccc.',
  '.ddddddddddgggdddddaaaaaabbbbbccc.',
  'ddddddddddddddddddddaaaabbbbbbcccc',
  'ddddaadggddddddddddaaaaabbbbbbcccc',
  'dddaaaagdddddddddddaaaabbbbbbccccc',
  'ddaaaaadddaadddddaaaaaabbbbbbccccc',
  'ddaaaaadaaaaddddaaadaabbbbbbcccccc',
  'ddaaaaadaaaaadddaaaaabbbbbbbcccccc',
  'daaaaaaadaaaaaadaaaabbbbbbbccccccc',
  'daaaaaaaaaaaaaaaaaabebbbbbbccccccc',
  '.aaaaaaaaaaaaddaadebbbbbbbccccccc.',
  '.aaaaaaaaaaaaddadeebbbbbecccccccc.',
  '.aaaaaaaaaaaaadabebebbbbfffcccccc.',
  '..daaaaaaaaaaaabbbbbbbbccccccccc..',
  '..baaaaaaaaaabbbbbbbbbficfcccccc..',
  '...baaaaaaabbbbbbbbbeiiiiicwwwc...',
  '....bbbbbbbbbbbbbbbeiiwwwwwccc....',
  '....bbbbbbbbbbbbbeeiiiiiiifccc....',
  '.....bbbbbbbbbbbbcffiiiiifccc.....',
  '.......bbbbbbbbcccffcccffcc.......',
  '........cccccccccccccccccc........',
  '..........cccccccccccccc..........',
  '.............cccccccc.............',
];
const CITY = [[15,16],[15,19],[18,10],[19,13],[17,15],[20,11],[23,11],[13,18],[14,22],[15,24],[19,18],[10,15],[8,13],[25,29]];
const DAY = ['#318fe8', '#2272cf', '#17559f', '#56bf5c', '#3a9a50', '#28743f', '#d9bb6a', '#b99a52', '#8f7640', '#e8f4ff', '#c4daf0', '#9bb4d4'];
const NIGHT = ['#182a68', '#101d50', '#0a1238', '#33497f', '#273a68', '#1c2a4e', '#33497f', '#273a68', '#1c2a4e', '#8494c4', '#6a78a8', '#525e8a'];
function globe(night) {
  const n = GRID.length, s = 40 / n, pal = night ? NIGHT : DAY;
  const colour = ch => (ch === 'w' ? (night ? '#3a4c86' : '#fff') : pal[ch.charCodeAt(0) - 97]);
  const ring = (grow, c) => { // viền tròn kiểu pixel
    const m = n + grow * 2;
    let out = '';
    for (let j = 0; j < m; j++) {
      let a = -1, b = -1;
      for (let i = 0; i < m; i++) { const u = (i + 0.5 - m / 2) / (m / 2), v = (j + 0.5 - m / 2) / (m / 2); if (u * u + v * v <= 1) { if (a < 0) a = i; b = i; } }
      if (a >= 0) out += R(120 + (a - grow) * s, 15 + (j - grow) * s, (b - a + 1) * s, s + 0.05, c);
    }
    return out;
  };
  let out = ring(4, night ? '#ffe27a' : '#a9e4ff') + ring(3, N);
  GRID.forEach((row, j) => {
    for (let i = 0; i < n;) {
      if (row[i] === '.') { i++; continue; }
      let k = i + 1;
      while (k < n && row[k] === row[i]) k++;
      out += R(120 + i * s, 15 + j * s, (k - i) * s + 0.05, s + 0.05, colour(row[i]));
      i = k;
    }
  });
  if (night) out += CITY.map(([i, j], k) => R(120 + i * s, 15 + j * s, s, s, '#ffe27a', `class="av-lt" style="animation-delay:${(k % 7) * 0.35}s"`)).join('');
  return `<g shape-rendering="crispEdges">${out}</g>`;
}

// ban đêm: viền sáng vàng mỏng ôm sát trái đất, thở nhẹ (chỉ đổi độ trong của cả nhóm, không tốn máy).
// Bán kính ngoài cùng 28: chữ I và N bên cạnh cách tâm 29, nên vầng sáng không bao giờ đè lên chữ.
const halo = (r, w, o) => `<circle cx="140" cy="35" r="${r}" fill="none" stroke="#ffe666" stroke-width="${w}" opacity="${o}"/>`;
const glow = () => `<g class="av-glow">${halo(25.3, 1.6, 0.95)}${halo(26.8, 1.6, 0.4)}</g>`;

// ---------- đường bay và máy bay giấy (dựng theo khối, mặt hứng sáng thì sáng) ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], sub = (a, b) => add(a, mul(b, -1));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => mul(a, 1 / (Math.hypot(...a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, k) => add(mul(a, 1 - k), mul(b, k));
const ortho = (f, u) => norm(sub(u, mul(f, dot(u, f))));
const PHI = 24 * Math.PI / 180, TILT = -18 * Math.PI / 180, CEN = [140, 35, 0];
const tilt = v => {
  const y = v[1] * Math.cos(PHI) + v[2] * Math.sin(PHI), z = -v[1] * Math.sin(PHI) + v[2] * Math.cos(PHI), c = Math.cos(TILT), s = Math.sin(TILT);
  return [v[0] * c - y * s, v[0] * s + y * c, z];
};
const orbit = t => add(CEN, tilt([33 * Math.cos(t), 0, 33 * Math.sin(t)]));
function orbitState(t) {
  const p = orbit(t), f = norm(tilt([-Math.sin(t), 0, Math.cos(t)])), up = norm(add(mul(tilt([0, -1, 0]), 0.86), mul(norm(sub(CEN, p)), 0.5)));
  return { p, f, u: ortho(f, up) };
}
const PTS = { n: [14, 0, 0], l: [-10, -11, 2.6], r: [-10, 11, 2.6], c: [-8, 0, 0], li: [-10, -2, 0.6], ri: [-10, 2, 0.6], k: [-9, 0, -5.5] };
const FACES = [['n', 'l', 'li'], ['n', 'ri', 'r'], ['n', 'li', 'c'], ['n', 'c', 'ri'], ['n', 'c', 'k']];
const LIGHT = norm([-0.45, -0.75, 0.5]);

const INTRO = 2400, JOIN = 1100, LAP = 4400, T0 = Math.PI * 0.55, SEG = 40, STEP = TAU / SEG;
const UP0 = [0, -0.62, 0.78];
function pose(e) { // vị trí máy bay sau e mili giây
  if (e < INTRO) {
    const k = 1 - Math.pow(1 - e / INTRO, 1.7), x = -18 + k * 238, f = norm([238, Math.cos(k * Math.PI * 3) * 24, 0]);
    return { p: [x, 11 + Math.sin(k * Math.PI * 3) * 2.6, 0], f, u: ortho(f, UP0), show: Math.max(0, x - 4), flown: 0, t: T0, size: 0.9 };
  }
  if (e < INTRO + JOIN) { // lượn xuống nhập vào quỹ đạo
    const q = (e - INTRO) / JOIN, end = orbitState(T0), u = 1 - q;
    const p0 = [220, 11, 0], p1 = [240, 42, 8], p3 = end.p, p2 = sub(p3, mul(end.f, 34));
    const p = add(add(mul(p0, u * u * u), mul(p1, 3 * u * u * q)), add(mul(p2, 3 * u * q * q), mul(p3, q * q * q)));
    const f = norm(add(add(mul(sub(p1, p0), 3 * u * u), mul(sub(p2, p1), 6 * u * q)), mul(sub(p3, p2), 3 * q * q)));
    return { p, f, u: ortho(f, norm(mix(UP0, end.u, q))), show: 240, flown: 0, t: T0, size: 0.9 - q * 0.1 };
  }
  const flown = (e - INTRO - JOIN) / LAP * TAU, t = T0 + flown;
  return { ...orbitState(t), show: 240, flown, t, size: 0.8 };
}

// ---------- chạm để chơi: chữ O → máy bay lượn, chữ A → mặt trời / mặt trăng ----------
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
function even(fn) { // đi đều tốc độ dọc đường cong
  const n = 400, len = [0];
  let prev = fn(0);
  for (let i = 1; i <= n; i++) { const p = fn(i / n); len.push(len[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1])); prev = p; }
  return u => {
    const d = Math.max(0, Math.min(1, u)) * len[n];
    let a = 0, b = n;
    while (b - a > 1) { const m = (a + b) >> 1; if (len[m] < d) a = m; else b = m; }
    return fn((a + (d - len[a]) / ((len[b] - len[a]) || 1)) / n);
  };
}
const bez = (a, b, c, d) => k => { const u = 1 - k; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * k * b[i] + 3 * u * k * k * c[i] + k * k * k * d[i]); };
const heartAt = k => {
  const a = TAU * k, x = 16 * Math.pow(Math.sin(a), 3), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
  return [88 + x * 3.7, 30 - y * 2.55];
};
const FLIGHTS = [ // [kiểu, thời gian]
  ['loop', 6000, even(k => { const a = Math.PI * 0.36 + TAU * k; return [110 + 118 * Math.cos(a), 35 + 34 * Math.sin(a), Math.sin(a)]; })], // vòng lớn ôm cả chữ
  ['eight', 7000, even(k => { const a = 0.3 + TAU * k; return [108 + 112 * Math.sin(a), 35 + 29 * Math.sin(2 * a), Math.cos(a) + 0.2]; })], // số 8
  ['heart', 6000, null], // vẽ trái tim khói đỏ lẫn trắng
];
const ACTS = [6000, 4600, 3800]; // đi ngang trời rồi lặn · nảy trên đỉnh chữ · thức giấc nháy mắt
const orbitAt = e => T0 + (e - INTRO - JOIN) / LAP * TAU; // vị trí trên quỹ đạo tại thời điểm e
let fly = null, act = null, lastFly = -1, lastAct = -1, restT = T0, busyUntil = 0, running = false;
const pick = (n, last) => { let i = Math.floor(Math.random() * (last < 0 ? n : n - 1)); if (last >= 0 && i >= last) i++; return i; }; // ngẫu nhiên, không lặp liền hai lần

function flightPos(k) { // vị trí máy bay khi đang lượn: rời và nhập quỹ đạo thật êm
  const [kind, dur] = FLIGHTS[fly.i], e = fly.e0 + k * dur, w = sm(k / 0.2) * sm((1 - k) / 0.2);
  if (kind === 'heart') { // bay tới đỉnh tim, vẽ trọn một vòng rồi mới về
    const t = k * dur, seg = t < 1100 ? 0 : t < 4700 ? 1 : 2;
    const p = seg === 0 ? fly.go(t / 1100) : seg === 1 ? heartAt((t - 1100) / 3600) : fly.back((t - 4700) / 1300);
    return { p, z: 1, w: sm(k / 0.1) * sm((1 - k) / 0.1), red: seg === 1, e };
  }
  const o = orbit(orbitAt(e)), c = FLIGHTS[fly.i][2](k);
  return { p: [o[0] + (c[0] - o[0]) * w, o[1] + (c[1] - o[1]) * w], z: o[2] * (1 - w) + c[2] * 30 * w, w, red: false, e };
}
function flyState(e) {
  const dur = FLIGHTS[fly.i][1], k = Math.max(0, (e - fly.e0) / dur);
  if (k >= 1) { restT = orbitAt(fly.e0 + dur); fly = null; return null; }
  const a = flightPos(Math.max(0, k - 0.006)), c = flightPos(k), b = flightPos(Math.min(1, k + 0.006));
  const o = orbitState(orbitAt(e)), f = norm(mix(o.f, norm([b.p[0] - a.p[0], b.p[1] - a.p[1], 0]), c.w));
  // nhả khói tại chỗ vừa bay qua
  if (!fly.emit) fly.emit = c.p;
  if (Math.hypot(c.p[0] - fly.emit[0], c.p[1] - fly.emit[1]) > (c.red ? 4.6 : 6)) {
    fly.emit = c.p;
    const q = smoke[fly.n++ % smoke.length], red = c.red && fly.n % 2 === 0, layer = c.z >= 0 ? front : back;
    q.born = e; q.life = c.red ? (red ? 2200 : 1900) : 1400; q.x = c.p[0] - f[0] * 9; q.y = c.p[1] - f[1] * 9;
    sa(q.r, 'fill', red ? '#ff8a94' : '#fff');
    sa(q.r, 'stroke', red ? '#d85a6c' : night ? '#9fb0ee' : '#8aa6d8');
    layer.insertBefore(q.r, jet.parentNode === layer ? jet : null);
    busyUntil = Math.max(busyUntil, e + q.life);
  }
  return { p: [c.p[0], c.p[1], 0], f, u: ortho(f, norm(mix(o.u, UP0, c.w))), size: 0.8 + 0.14 * c.w, front: c.z >= 0 };
}

const AC = [15.6, 14]; // tâm mặt trời / mặt trăng
const place = (x, y, sx = 1, sy = sx, rot = 0) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-AC[0]} ${-AC[1]})`;
const HOPS = [[15.6, 14], [40, 6], [70, 6], [100, 6], [140, 2], [186, 6], [140, 2], [70, 6], [15.6, 14]];
function drawAct(e) {
  let under = '', underOp = 1, over = '', overOp = 0, face = '', zzz = '';
  if (act) {
    const k = Math.max(0, (e - act.e0) / ACTS[act.i]);
    if (k >= 1) act = null;
    else if (act.i === 0) { // đi ngang trời rồi lặn sau chữ, sau đó mọc lại
      let x, y;
      if (k < 0.62) { const q = sm(k / 0.62); x = AC[0] + q * 190; y = AC[1] - Math.sin(q * Math.PI) * 16 + q * q * q * 60; underOp = 1 - sm((k - 0.5) / 0.12); }
      else { const q = sm((k - 0.62) / 0.38); x = AC[0]; y = AC[1] + (1 - q) * 58; underOp = sm((k - 0.62) / 0.14); }
      under = place(x, y, 1, 1, night ? Math.sin(k * TAU) * 14 : sm(k) * 360);
    } else if (act.i === 1) { // nảy tưng trên đỉnh chữ, chạm xuống thì nhún
      const n = HOPS.length - 1, x = Math.min(n - 1e-6, k * n), i = Math.floor(x), u = x - i, a = HOPS[i], b = HOPS[i + 1];
      const small = sm(k / 0.08) * sm((1 - k) / 0.08), sc = 1 - 0.38 * small, land = Math.pow(1 - Math.sin(Math.PI * u), 5), h = 8;
      underOp = 0; overOp = 1;
      over = place(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * h * u * (1 - u) + land * 2, sc * (1 + 0.18 * land), sc * (1 - 0.18 * land), night ? Math.sin(u * Math.PI) * (b[0] > a[0] ? 10 : -10) : 0);
    } else { // thức giấc, nháy mắt (ban đêm: ngủ gật rồi hé mắt)
      const on = sm(k / 0.18) * sm((1 - k) / 0.18), pop = 1 + 0.38 * on + Math.sin(k * TAU * 4) * 0.025 * on;
      underOp = 0; overOp = 1;
      over = place(AC[0] + 4 * on, AC[1] + 4 * on, pop, pop, Math.sin(k * TAU * 2) * 9 * on);
      if (!night) {
        const lid = Math.max(0, 1 - Math.abs(k - 0.45) / 0.045, 1 - Math.abs(k - 0.68) / 0.045), h = Math.max(0.7, 3.4 * (1 - lid));
        face = `<g opacity="${on.toFixed(2)}">${R(8.6, 13.4 - h / 2, 2.2, h, N)}${R(14.6, 13.4 - h / 2, 2.2, h, N)}<path d="M9 17.5q3.6 ${(2 + 2 * on).toFixed(1)} 7.6 0" fill="none" stroke="${N}" stroke-width="1.2" stroke-linecap="round"/></g>`;
      } else {
        const open = sm((k - 0.5) / 0.12) * (1 - sm((k - 0.82) / 0.1)), h = 0.9 + 2.4 * open;
        face = `<g opacity="${on.toFixed(2)}">${R(9.2, 13 - h / 2, 2.6, h, N)}<path d="M9 18.5q2.4 2 4.6 0" fill="none" stroke="${N}" stroke-width="1" stroke-linecap="round"/></g>`;
        for (let i = 0; i < 3; i++) {
          const q = (k * 2.2 - i * 0.28) % 1;
          if (k < 0.55 && q > 0) zzz += `<text x="${(30 + q * 22 + i * 3).toFixed(1)}" y="${(14 - q * 24).toFixed(1)}" font-family="monospace" font-weight="700" font-size="${(6 + q * 9).toFixed(1)}" fill="#fff" opacity="${(Math.sin(q * Math.PI) * (1 - sm((k - 0.45) / 0.1))).toFixed(2)}">z</text>`;
        }
      }
    }
  }
  sa(aUnder, 'opacity', underOp); sa(aUnder, 'transform', under);
  sa(aOver, 'opacity', overOp); sa(aOver, 'transform', over);
  if (aFace.__h !== face) aFace.innerHTML = aFace.__h = face; // không dựng lại khi không đổi (lúc nghỉ luôn rỗng)
  if (aZ.__h !== zzz) aZ.innerHTML = aZ.__h = zzz;
}
function play(kind) {
  if (waiting || still || !start) return;
  const e = performance.now() - start;
  if (e < INTRO + JOIN) return; // đang mở đầu
  if (kind === 'plane') {
    if (fly) return;
    const i = (lastFly = pick(FLIGHTS.length, lastFly));
    fly = { i, e0: e, n: 0, emit: null };
    if (FLIGHTS[i][0] === 'heart') {
      const from = orbit(orbitAt(e)), to = orbit(orbitAt(e + FLIGHTS[i][1])), dip = heartAt(0);
      fly.go = bez(from, [176, 30], [96, -12], dip); fly.back = bez(dip, [84, -10], [196, 60], to);
    }
  } else {
    if (act) return;
    act = { i: (lastAct = pick(ACTS.length, lastAct)), e0: e };
  }
  host.style.zIndex = 60; // lượn tràn xuống dưới thanh đầu trang thì vẫn nằm trên
  if (!running) { running = true; requestAnimationFrame(run); }
}
function run() { // chạy theo nhịp màn hình chỉ trong lúc đang diễn
  const e = performance.now() - start;
  draw(e);
  if (fly || act || e < busyUntil) requestAnimationFrame(run);
  else { running = false; host.style.zIndex = ''; }
}

// ---------- dựng và chạy ----------
const host = document.querySelector('#top .logo');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 359px)'); // khớp pixel.css: màn rất hẹp (<360px) ẩn logo
let posed = false;
// chỉ ghi thuộc tính khi giá trị đổi: logo vẽ 20 lần/giây, trước đây ghi lại ~5.000 giá trị y hệt mỗi giây (90 cụm khói đã ẩn vẫn ghi “ẩn”)
function sa(e, k, v) { const c = e.__av || (e.__av = {}); v = String(v); if (c[k] !== v) { c[k] = v; e.setAttribute(k, v); } }
const isNight = () => { const h = new Date(Date.now() + 7 * 3600e3).getUTCHours(); return h < 4 || h >= 18; };
let night = null, clip, back, front, puffs = [], tail = [], smoke = [], jet, faces = [], order = '', start = 0, waiting = !!window.__splashOn, still = false;
let aUnder, aOver, aFace, aZ;

function el(parent, tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.append(e);
  return e;
}
// Gộp các ô vuông pixel đứng cạnh nhau (cùng màu, liền nhau trong thứ tự vẽ) thành một <path>: chữ + trái đất có ~750 ô,
// mỗi lần máy bay nhích trình duyệt phải vẽ lại từng ô. Giữ đúng thứ tự vẽ nên hình y hệt; ô có thuộc tính khác (class, viền…) giữ nguyên.
function mergeRects(g) {
  let run = [], fill = null;
  const end = () => {
    if (run.length > 1) {
      const d = run.map(r => `M${r.getAttribute('x')} ${r.getAttribute('y')}h${r.getAttribute('width')}v${r.getAttribute('height')}h-${r.getAttribute('width')}z`).join('');
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', fill);
      run[0].replaceWith(p); run.slice(1).forEach(r => r.remove());
    }
    run = []; fill = null;
  };
  for (const c of [...g.children]) {
    const plain = c.tagName === 'rect' && c.attributes.length === 5 && c.hasAttribute('fill') && !c.closest('clipPath');
    if (!plain) { end(); continue; }
    const f = c.getAttribute('fill');
    if (f !== fill) end();
    fill = f; run.push(c);
  }
  end();
}
function build() {
  night = isNight(); still = false; order = ''; fly = act = null;
  posed = false; busyUntil = 0; restT = T0;
  root.dataset.avsky = night ? 'night' : 'day'; // thanh đầu trang đổi bầu trời cùng logo (pixel.css)
  host.innerHTML = `<svg viewBox="-2 -2 224 66" role="img" aria-label="AVION"><defs><clipPath id="avClip"><rect x="-4" y="-8" width="240" height="84"/></clipPath></defs>
    <g clip-path="url(#avClip)"><g class="av-back"></g><g class="av-a">${behind(night)}</g><g shape-rendering="crispEdges">${letters()}</g>${ahead(night)}${globe(night)}${night ? glow() : ''}</g>
    <g class="av-a2" opacity="0">${behind(night)}<g></g></g><g></g><g class="av-front"></g>
    <rect class="av-hit" data-p="sun" x="0" y="0" width="52" height="62" fill="transparent"/><circle class="av-hit" data-p="plane" cx="140" cy="35" r="27" fill="transparent"/></svg>`;
  const svg = host.firstElementChild;
  svg.querySelectorAll('g[clip-path], g[shape-rendering], .av-a, .av-a2').forEach(mergeRects);
  clip = svg.querySelector('#avClip rect'); back = svg.querySelector('.av-back'); front = svg.querySelector('.av-front');
  aUnder = svg.querySelector('.av-a'); aOver = svg.querySelector('.av-a2'); aFace = aOver.lastElementChild; aZ = aOver.nextElementSibling;
  const edge = night ? '#9fb0ee' : '#8aa6d8';
  const puff = parent => el(parent, 'rect', { fill: '#fff', stroke: edge, 'stroke-width': '.5', opacity: 0 });
  puffs = Array.from({ length: SEG }, (_, i) => puff(Math.sin(i * STEP) >= 0 ? front : back)); // vệt khói trên quỹ đạo: nửa sau khuất sau trái đất
  tail = Array.from({ length: 12 }, () => puff(front)); // khói theo sau lúc kéo chữ ra
  smoke = Array.from({ length: 90 }, () => ({ r: puff(front), born: -1e12, life: 1 })); // khói lúc lượn
  jet = el(front, 'g', {});
  faces = FACES.map(() => el(jet, 'path', { stroke: N, 'stroke-width': '.8', 'stroke-linejoin': 'round' }));
  svg.querySelectorAll('.av-hit').forEach(h => h.addEventListener('click', () => play(h.dataset.p)));
}
function drawJet(st) {
  const right = norm(cross(st.f, st.u)), k = st.size * (1 + st.p[2] / 170);
  const list = FACES.map((face, i) => {
    const q = face.map(v => { const m = PTS[v]; return add(st.p, mul(add(add(mul(st.f, m[0]), mul(right, m[1])), mul(st.u, m[2])), k)); });
    let b = 0.22 + 0.78 * Math.abs(dot(norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))), LIGHT));
    if (i === 2 || i === 3) b *= 0.86;
    if (i === 4) b *= 0.7;
    b = Math.min(1, b);
    sa(faces[i], 'd', `M${q.map(v => v[0].toFixed(2) + ' ' + v[1].toFixed(2)).join('L')}Z`);
    sa(faces[i], 'fill', `rgb(${[108, 122, 178].map(v => Math.round(v + (255 - v) * b))})`);
    return { i, z: (q[0][2] + q[1][2] + q[2][2]) / 3 - (i === 4 ? 0.8 : 0) };
  }).sort((a, b) => a.z - b.z);
  const key = list.map(o => o.i).join('');
  if (key !== order) { order = key; list.forEach(o => jet.append(faces[o.i])); }
}
function setPuff(r, x, y, age, opacity) {
  const s = Math.max(2, Math.round((1 + age * 0.65) * 1.8));
  sa(r, 'x', Math.round(x - s / 2)); sa(r, 'y', Math.round(y - s / 2));
  sa(r, 'width', s); sa(r, 'height', s); sa(r, 'opacity', opacity.toFixed(2));
}
function draw(e) {
  const intro = e < INTRO, trick = fly ? flyState(e) : null, st = trick || pose(e);
  if (st.show !== undefined && st.show < 240) { sa(clip, 'x', -4); sa(clip, 'y', -8); sa(clip, 'width', st.show + 4); sa(clip, 'height', 84); }
  else { sa(clip, 'x', -60); sa(clip, 'y', -40); sa(clip, 'width', 340); sa(clip, 'height', 170); } // mở đầu xong: không cắt, để còn lượn ra ngoài
  const layer = (trick ? trick.front : intro || st.p[2] >= 0) ? front : back;
  if (jet.parentNode !== layer) layer.append(jet);
  drawJet(st);
  const t = trick ? 0 : st.t, shown = trick ? -1 : Math.min(st.flown, t - restT); // vừa lượn về: vệt quỹ đạo mọc lại dần
  puffs.forEach((r, i) => {
    const a = i * STEP, age = (((t - a) % TAU) + TAU) % TAU;
    if (age < 0.45 || age > 4.8 || age > shown) { sa(r, 'opacity', 0); return; }
    const p = orbit(a);
    setPuff(r, p[0], p[1] + Math.sin(i * 2.7) * 1.2, age, 1 - (age - 0.45) / 4.35);
  });
  tail.forEach((r, i) => {
    const x = st.p[0] - 18 - i * 7, d = (st.p[0] - x) / 90;
    if (!intro || x < -14 || d >= 1) { sa(r, 'opacity', 0); return; }
    setPuff(r, x, 11 + Math.sin(x / 9) * 1.2, d * 3, 0.9 * (1 - d));
  });
  for (const q of smoke) {
    const a = (e - q.born) / q.life;
    if (a < 0 || a >= 1) { sa(q.r, 'opacity', 0); continue; }
    const s = 2 + a * 5;
    sa(q.r, 'x', (q.x - s / 2).toFixed(2)); sa(q.r, 'y', (q.y - s / 2).toFixed(2));
    sa(q.r, 'width', s.toFixed(2)); sa(q.r, 'height', s.toFixed(2)); sa(q.r, 'opacity', (1 - a * a).toFixed(3));
  }
  drawAct(e);
}
function tick() {
  if (document.hidden || running) return;
  if (night !== isNight()) build(); // qua mốc 4h / 18h thì đổi cảnh (cả khi logo đang ẩn: bầu trời vẫn phải đổi)
  if (small.matches || waiting && posed || !onScreen(host)) return; // điện thoại ẩn logo, hoặc không nhìn thấy: nghỉ, không bắt trình duyệt tính lại bố cục
  if (root.dataset.motion === 'off' || reduce.matches) { // tắt chuyển động: vẽ một lần rồi đứng yên
    if (!still) { draw(INTRO + JOIN + LAP); still = true; }
    return;
  }
  still = false;
  if (waiting) { if (!posed) { draw(0); posed = true; } return; } // màn chờ còn: vẽ đứng một lần, không vẽ lại 20 lần/giây
  const now = performance.now();
  if (!start) start = now;
  draw(now - start);
}

if (host) {
  build();
  addEventListener('splash-done', () => { waiting = false; start = 0; }, { once: true }); // màn chờ đóng xong mới chạy đoạn mở đầu
  setInterval(tick, 50);
  tick();
}
