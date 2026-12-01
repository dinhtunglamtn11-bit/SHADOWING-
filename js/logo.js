// Logo AVION trên thanh đầu trang: máy bay giấy kéo chữ ra lúc mở app, sau đó chữ đứng yên, chỉ máy bay bay vòng quanh trái đất.
// Ban ngày (4h–18h giờ Việt Nam): mặt trời, mây, trái đất xanh. Ban đêm: mặt trăng, sao, trái đất có đèn thành phố.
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

// ---------- dựng và chạy ----------
const host = document.querySelector('#top .logo');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const isNight = () => { const h = new Date(Date.now() + 7 * 3600e3).getUTCHours(); return h < 4 || h >= 18; };
let night = null, clip, back, front, puffs = [], tail = [], jet, faces = [], order = '', start = 0, waiting = !!window.__splashOn, still = false;

function el(parent, tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.append(e);
  return e;
}
function build() {
  night = isNight(); still = false; order = '';
  root.dataset.avsky = night ? 'night' : 'day'; // thanh đầu trang đổi bầu trời cùng logo (pixel.css)
  host.innerHTML = `<svg viewBox="-2 -2 224 66" role="img" aria-label="AVION"><defs><clipPath id="avClip"><rect x="-4" y="-8" width="240" height="84"/></clipPath></defs>
    <g clip-path="url(#avClip)"><g class="av-back"></g>${behind(night)}<g shape-rendering="crispEdges">${letters()}</g>${ahead(night)}${globe(night)}${night ? glow() : ''}</g><g class="av-front"></g></svg>`;
  const svg = host.firstElementChild;
  clip = svg.querySelector('#avClip rect'); back = svg.querySelector('.av-back'); front = svg.querySelector('.av-front');
  const edge = night ? '#9fb0ee' : '#8aa6d8';
  const puff = parent => el(parent, 'rect', { fill: '#fff', stroke: edge, 'stroke-width': '.5', opacity: 0 });
  puffs = Array.from({ length: SEG }, (_, i) => puff(Math.sin(i * STEP) >= 0 ? front : back)); // vệt khói trên quỹ đạo: nửa sau khuất sau trái đất
  tail = Array.from({ length: 12 }, () => puff(front)); // khói theo sau lúc kéo chữ ra
  jet = el(front, 'g', {});
  faces = FACES.map(() => el(jet, 'path', { stroke: N, 'stroke-width': '.8', 'stroke-linejoin': 'round' }));
}
function drawJet(st) {
  const right = norm(cross(st.f, st.u)), k = st.size * (1 + st.p[2] / 170);
  const list = FACES.map((face, i) => {
    const q = face.map(v => { const m = PTS[v]; return add(st.p, mul(add(add(mul(st.f, m[0]), mul(right, m[1])), mul(st.u, m[2])), k)); });
    let b = 0.22 + 0.78 * Math.abs(dot(norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))), LIGHT));
    if (i === 2 || i === 3) b *= 0.86;
    if (i === 4) b *= 0.7;
    b = Math.min(1, b);
    faces[i].setAttribute('d', `M${q.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L')}Z`);
    faces[i].setAttribute('fill', `rgb(${[108, 122, 178].map(v => Math.round(v + (255 - v) * b))})`);
    return { i, z: (q[0][2] + q[1][2] + q[2][2]) / 3 - (i === 4 ? 0.8 : 0) };
  }).sort((a, b) => a.z - b.z);
  const key = list.map(o => o.i).join('');
  if (key !== order) { order = key; list.forEach(o => jet.append(faces[o.i])); }
}
function setPuff(r, x, y, age, opacity) {
  const s = Math.max(2, Math.round((1 + age * 0.65) * 1.8));
  r.setAttribute('x', Math.round(x - s / 2)); r.setAttribute('y', Math.round(y - s / 2));
  r.setAttribute('width', s); r.setAttribute('height', s); r.setAttribute('opacity', opacity.toFixed(2));
}
function draw(e) {
  const st = pose(e), intro = e < INTRO;
  clip.setAttribute('width', st.show >= 240 ? 240 : st.show + 4);
  const layer = intro || st.p[2] >= 0 ? front : back;
  if (jet.parentNode !== layer) layer.append(jet);
  drawJet(st);
  puffs.forEach((r, i) => {
    const a = i * STEP, age = (((st.t - a) % TAU) + TAU) % TAU;
    if (age < 0.45 || age > 4.8 || age > st.flown) { r.setAttribute('opacity', 0); return; }
    const p = orbit(a);
    setPuff(r, p[0], p[1] + Math.sin(i * 2.7) * 1.2, age, 1 - (age - 0.45) / 4.35);
  });
  tail.forEach((r, i) => {
    const x = st.p[0] - 18 - i * 7, d = (st.p[0] - x) / 90;
    if (!intro || x < -14 || d >= 1) { r.setAttribute('opacity', 0); return; }
    setPuff(r, x, 11 + Math.sin(x / 9) * 1.2, d * 3, 0.9 * (1 - d));
  });
}
function tick() {
  if (document.hidden) return;
  if (night !== isNight()) build(); // qua mốc 4h / 18h thì đổi cảnh (cả khi logo đang ẩn: bầu trời vẫn phải đổi)
  if (!host.getClientRects().length) return; // không nhìn thấy thì nghỉ
  if (root.dataset.motion === 'off' || reduce.matches) { // tắt chuyển động: vẽ một lần rồi đứng yên
    if (!still) { draw(INTRO + JOIN + LAP); still = true; }
    return;
  }
  still = false;
  if (waiting) { draw(0); return; }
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
