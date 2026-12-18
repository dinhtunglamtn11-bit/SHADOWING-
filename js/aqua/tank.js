// AQUA: cảnh bể vẽ trên canvas (nền, đáy, khung, trang trí, rêu, ngày đêm, cá, hiệu ứng) và mọi trò nghịch bằng tay.
// Cảnh chỉ vẽ và báo việc người chơi vừa làm qua host.on(...); luật chơi nằm ở rules.js.
import { BY_ID } from './species.js';
import { DECOR_ID, SZ, decorArt } from './decor.js';
import * as C from './catalog.js';
import { fishSprite, spriteReady, SCALE, DW, DH } from './art.js';
import { makeAgent, swim, setBehaviour, emote , crawls, playful, lowest } from './swim.js';
import { sfx, decorSound } from './sound.js';
import { seeded, stage, mossLevel, seasonOf, inTank } from './rules.js';
import { mix } from './paint.js';

const R = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pickOne = l => l[Math.random() * l.length | 0];
const TAU = Math.PI * 2;

// phản ứng khi bị chạm, theo tính cách: [ký hiệu, tiếng, kiểu]
const REACT = { glutton: ['🍤', 'chomp', 'near'], shy: ['💧', 'bubble', 'flee'], curious: ['?', 'huh', 'near'], lazy: ['…', 'yawn', 'stay'], hyper: ['!', 'happy', 'spin'], clingy: ['♥', 'happy', 'near'] };
// trò ngớ ngẩn: ai hay làm (tính cách) | việc làm
const SILLY = [
  { n: ['hyper', 'curious'], run(T, a) { T.go(a, a.x < T.w.W / 2 ? 0 : T.w.W, a.y, { speed: 4, arrive: () => { sfx('knock'); T.still(a, 1.4); emote(a, '💫'); } }); } }, // đâm mặt vào kính
  { n: ['glutton'], run(T, a) { let n = 3; const hic = () => { if (!T.alive(a)) return; sfx('hiccup'); emote(a, '!', .5); T.bubble(a.x + a.face * a.hw * .6, a.y, 2); if (--n) T.later(700, hic); }; hic(); } }, // nấc
  { n: ['lazy'], run(T, a) { T.still(a, 3, { flipY: true }); emote(a, 'z', 2.4); T.later(2500, () => { if (T.alive(a)) { sfx('boing'); emote(a, '!'); T.spin(a); } }); } }, // ngủ gật trôi ngửa
  { n: ['glutton', 'curious'], run(T, a) { const b = { x: clamp(a.x + a.face * 60, 20, T.w.W - 20), y: clamp(a.y - 30, T.w.top + 20, T.w.bottom - 20), r: 5, v: 0, life: 6 }; T.fx.bubbles.push(b); T.go(a, b.x, b.y, { arrive: () => { T.fx.bubbles.splice(T.fx.bubbles.indexOf(b), 1); sfx('chomp'); emote(a, '?'); } }); } }, // đớp nhầm bong bóng
  { n: ['hyper'], run(T, a) { T.spin(a, 3, 2); emote(a, '💫', 2.2); sfx('tail'); } }, // đuổi theo đuôi
  { n: ['shy', 'clingy'], run(T, a) { T.still(a, 2.4, { puff: true }); emote(a, '💢'); sfx('huh'); } }, // phồng má dọa bóng mình
  { n: ['curious'], run(T, a) { const d = pickOne(T.w.decor); if (!d) return; T.go(a, d.x, d.y, { arrive: () => { T.still(a, 2, { tilt: .9 }); emote(a, '💦', 2); sfx('squeak'); T.later(2000, () => { sfx('d_pop'); T.spin(a); }); } }); } }, // kẹt đầu
  { n: ['clingy', 'curious'], run(T, a) { a.hat = 'leaf'; emote(a, '♪', 2); sfx('d_leaf'); T.later(9000, () => { a.hat = ''; }); } }, // đội lá rong làm tóc
  { n: ['glutton', 'curious'], run(T, a) { T.go(a, a.x, T.w.bottom, { arrive: () => { sfx('chomp'); T.later(900, () => { sfx('d_stone'); T.fx.bits.push({ x: a.x + a.face * a.hw, y: a.y, vx: a.face * 80, vy: -40, g: 90, life: 2, c: '#8a8078', s: 4 }); emote(a, '!'); }); } }); } }, // ngậm sỏi phun ra
  { n: ['shy', 'lazy'], run(T, a) { T.still(a, .8); emote(a, '…', .8); T.later(800, () => { if (!T.alive(a)) return; sfx('sneeze'); a.vx = -a.face * 180; emote(a, '💦'); T.bubble(a.x + a.face * a.hw, a.y, 5); }); } }, // hắt xì bay lùi
  { n: ['glutton'], run(T, a) { const b = T.other(a); if (!b) return; const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, p = { x, y, life: 8, silly: true }; T.fx.food.push(p); T.go(a, x - a.hw * .5, y); T.go(b, x + b.hw * .5, y); T.later(2200, () => { p.silly = false; emote(a, '?'); emote(b, '?'); sfx('plop'); }); } }, // giành rồi làm rơi
  { n: ['shy', 'lazy'], run(T, a) { T.go(a, a.x, T.w.bottom, { arrive: () => { a.stone = true; T.still(a, 3); const b = T.other(a); if (b) T.go(b, a.x, a.y, { arrive: () => { sfx('bump'); a.stone = false; emote(a, '!'); emote(b, '?'); T.spin(a); } }); T.later(3500, () => { a.stone = false; }); } }); } }, // giả làm đá
  { n: ['lazy', 'curious'], run(T, a) { a.cmd = { type: 'go', x: a.x - a.face * 90, y: a.y, t: 3, speed: 1.2, face: a.face, done: () => emote(a, '?', 2) }; } }, // bơi ngược rồi quên quay lại
  { n: ['clingy'], run(T, a) { const shell = { x: -10, y: T.w.bottom - R(40, 120), vx: 34, vy: 0, g: 0, life: 14, c: '#ffd9b0', s: 9, shell: true }; T.fx.bits.push(shell); T.w.fish.slice(0, 4).forEach((f, i) => { f.cmd = { type: 'go', x: () => shell.x - 30 - i * 34, y: () => shell.y, t: 10, stay: true, speed: 1.4 }; }); emote(a, '♪'); sfx('d_clam'); } }, // xếp hàng theo vỏ sò
  { n: ['curious', 'clingy'], run(T, a) { T.go(a, T.w.W / 2, T.w.H / 2, { stay: true, arrive: () => { a.big = 1.25; emote(a, '👀', 2.6); sfx('huh'); T.later(2600, () => { a.big = 1; a.cmd = null; }); } }); } }, // nhìn chằm chằm
  { n: ['glutton', 'lazy'], run(T, a) { T.still(a, 1.6); T.later(600, () => { if (!T.alive(a)) return; sfx('burp'); T.fx.bubbles.push({ x: a.x + a.face * a.hw * .8, y: a.y - 4, r: 9, v: 40, life: 4 }); T.later(600, () => { a.vx = -a.face * 90; emote(a, '!'); }); }); } }, // ợ
  { n: ['hyper', 'lazy'], run(T, a) { T.go(a, a.x, T.w.bottom, { arrive: () => { a.vx = a.face * 150; sfx('slide'); emote(a, '💦'); T.sand(a.x, T.w.bottom); T.spin(a); } }); } }, // trượt vây
  { n: ['curious'], run(T, a) { const d = pickOne(T.w.decor); if (!d) return; T.go(a, d.x + d.w * .8, d.y, { arrive: () => { T.still(a, 3, { tilt: -.5, face: -1 }); emote(a, '✨', 2.5); sfx('d_ding'); } }); } }, // bắt chước tượng
  { n: ['hyper', 'clingy'], run(T, a) { const b = T.other(a); if (!b) return; T.go(a, b.x - 40, b.y, { arrive: () => { a.big = 1.18; emote(a, '💪', 1.5); sfx('happy'); T.later(1500, () => { a.big = 1; T.go(a, a.x, T.w.bottom, { speed: 3, arrive: () => { sfx('bump'); emote(a, '💫'); T.sand(a.x, a.y); } }); }); } }); } }, // khoe cơ rồi va rong
  { n: ['shy'], run(T, a) { const big = [...T.w.fish].sort((p, q) => q.hw - p.hw)[0]; if (!big || big === a) return; a.cmd = { type: 'go', x: () => big.x - big.face * (big.hw * .6), y: () => big.y, t: 6, stay: true }; a.big = 1.2; emote(a, '😎', 2); sfx('squeak'); T.later(6000, () => { a.big = 1; }); } }, // núp sau con to
];

export function createTank(canvas, host) {
  const c = canvas.getContext('2d');
  const w = { W: 640, H: 360, top: 14, bottom: 322, t: 0, night: false, fish: [], decor: [], emit: (e, a) => { if (e === 'sand') sand(a.x + a.face * a.hw * .6, w.bottom - 4, 2); if (e === 'gulp') { sfx('bubble'); ripple(a.x, w.top); bubble(a.x, w.top + 8, 3); } } };
  const fx = { bubbles: [], bits: [], ripples: [], hearts: [], food: [], trail: [], texts: [] };
  let S = null, tid = '', zoom = 1, dpr = 1, raf = 0, last = 0, bg = null, moss = null, mossCells = [], mossLv = 0, flash = 0, nextSilly = R(15, 30), dark = 0, weather = 0;
  let plants = [];
  let painted = 0; // thời gian đã vẽ hình cá mới trong khung này (ms)
  const view = { tool: '', arrange: false, follow: null, sel: '', photo: '', hold: null, drag: false };
  const toys = []; // bóng, vòng, gương, lông vũ, kính lúp
  const timers = new Set();
  const later = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

  // ---------- hiệu ứng nhỏ ----------
  function bubble(x, y, n = 1) { for (let i = 0; i < n; i++) fx.bubbles.push({ x: x + R(-5, 5), y: y + R(-3, 3), r: R(1.5, 4), v: R(22, 46), life: R(2, 5) }); }
  function ripple(x, y) { fx.ripples.push({ x, y, r: 3, life: .8 }); }
  function sand(x, y, n = 6) { for (let i = 0; i < n; i++) fx.bits.push({ x: x + R(-6, 6), y, vx: R(-24, 24), vy: R(-46, -8), g: 90, life: R(.5, 1), c: '#d8c090', s: R(1.5, 3) }); }
  function hearts(x, y, n = 1) { for (let i = 0; i < n; i++) fx.hearts.push({ x: x + R(-10, 10), y: y + R(-6, 4), v: R(18, 32), life: R(1, 1.6), c: '#ff5c8a' }); }
  const text = (x, y, s, color = '#fff') => fx.texts.push({ x, y, s, color, life: 1.6 });

  // ---------- điều khiển cá ----------
  const T = {
    w, fx, later, bubble, sand,
    alive: a => w.fish.includes(a),
    other: a => pickOne(w.fish.filter(o => o !== a && !o.cmd)),
    go: (a, x, y, o = {}) => { a.cmd = { type: 'go', x, y, t: o.t || 6, linger: .1, ...o }; },
    still: (a, secs, o = {}) => { a.cmd = { type: 'still', t: secs, ...o }; },
    spin: (a, secs = .9, turns = 1) => { a.cmd = { type: 'spin', t: secs, dur: secs, turns }; },
    flee: (a, x, y, secs = 1) => { a.cmd = { type: 'flee', x, y, t: secs }; },
  };

  // ---------- kích thước ----------
  function resize() {
    const box = { width: canvas.clientWidth, height: canvas.clientHeight }; // cỡ bố cục, không đổi khi khung bị quay
    if (!box.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    zoom = clamp(Math.min(box.width / 620, box.height / 340), .6, 1.7);
    if (box.width < 520) zoom = clamp(box.width / 430, .72, 1);
    const W = box.width / zoom, H = box.height / zoom, ox = w.W, oy = w.H;
    w.W = W; w.H = H; w.bottom = H - Math.max(26, H * .09);
    canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
    for (const a of w.fish) { a.x *= W / ox; a.y *= H / oy; }
    bg = null; moss = null;
    layoutDecor();
  }

  // ---------- nạp bể ----------
  const sizeOf = f => (BY_ID[f.sp].tiny ? .82 : 1) * [.86, 1, 1.14][stage(f)] * (BY_ID[f.sp].rank === 'C' ? 1 : 1.04);
  function syncFish() {
    const want = Object.entries(S.fish).filter(([, f]) => f.tank === tid);
    const old = new Map(w.fish.map(a => [a.id, a]));
    w.fish = want.map(([id, f]) => {
      const k = sizeOf(f), rank = BY_ID[f.sp].rank, hw = DW * SCALE[rank] * k / 2, hh = DH * SCALE[rank] * k / 2;
      const speed = 30 * ({ C: 1, U: 1, R: .9, E: .78, L: .66 }[rank]) * (f.nature === 'hyper' ? 1.25 : f.nature === 'lazy' ? .75 : 1) * (w.night && !BY_ID[f.sp].night ? .7 : 1);
      const base = { id, sp: f.sp, color: f.color, nature: f.nature, hearts: f.hearts, stage: stage(f), trail: f.trail, tricks: f.tricks, hw, hh, v: speed, hungry: false };
      return Object.assign(old.get(id) || makeAgent({ x: R(hw, w.W - hw), y: BY_ID[f.sp].bottom ? w.bottom - hh : R(w.top + hh, w.bottom - hh), ...base }), base);
    });
    const v = S.visit; // khách ghé thăm: bơi lượn trong bể tới khi hết giờ
    if (v && v.tank === tid && !v.shot && Date.now() < v.until) {
      const rank = BY_ID[v.sp].rank, hw = DW * SCALE[rank] / 2, hh = DH * SCALE[rank] / 2, base = { id: 'visit', sp: v.sp, color: 0, nature: 'curious', hearts: 0, stage: 2, trail: '', tricks: [], hw, hh, v: 30 };
      w.fish.push(Object.assign(old.get('visit') || makeAgent({ x: -hw, y: w.H * .4, ...base }), base));
    }
    if (view.follow && !w.fish.includes(view.follow)) view.follow = null;
  }
  function layoutDecor() {
    if (!S) return;
    const old = new Map(w.decor.map(o => [o.id, o]));
    w.decor = (S.tanks[tid]?.decor || []).map(p => {
      const d = DECOR_ID[p.id], size = Math.min(SZ[d.sz] * .9, w.H * .62);
      return { id: p.id, d, p, x: clamp(p.x * w.W, size / 2, w.W - size / 2), y: w.bottom - size / 2 + 8, w: size, h: size, anim: old.get(p.id)?.anim || 0, show: old.get(p.id)?.show };
    }).sort((a, b) => b.h - a.h);
  }
  function setTank(state, id) {
    const change = id !== tid;
    S = state; tid = id;
    if (change) { w.fish = []; w.rewind = 0; view.follow = null; view.tool = ''; view.arrange = false; toys.length = 0; for (const k of Object.keys(fx)) fx[k].length = 0; bg = null; moss = null; }
    if (!canvas.width) resize();
    season = seasonOf(host.env().day);
    syncFish(); layoutDecor(); buildMoss();
    bg = null;
  }

  // ---------- rêu ----------
  function buildMoss() {
    const lv = S ? mossLevel(S, host.env(), tid) : 0;
    if (lv === mossLv && moss !== null) return;
    mossLv = lv; mossCells = [];
    moss = false;
    if (!lv) return;
    const rnd = seeded(tid + S.tanks[tid].clean), n = lv * 16;
    for (let i = 0; i < n; i++) {
      const edge = rnd() < .7, x = edge && rnd() < .5 ? (rnd() < .5 ? rnd() * .14 : 1 - rnd() * .14) : rnd(), y = edge && x > .14 && x < .86 ? (rnd() < .5 ? rnd() * .18 : 1 - rnd() * .2) : rnd();
      mossCells.push({ x, y, r: 10 + rnd() * 10 * lv, a: .25 + .1 * lv, wipe: 1 });
    }
    moss = true;
  }
  function rubMoss(x, y) {
    let hit = false;
    for (const m of mossCells) if (m.wipe > 0 && Math.hypot(m.x * w.W - x, m.y * w.H - y) < m.r + 14) { m.wipe -= .5; hit = true; if (Math.random() < .3) fx.bits.push({ x, y, vx: R(-30, 30), vy: R(-20, 30), g: 60, life: 1, c: '#5a8a3a', s: 3 }); }
    if (!hit) return;
    if (Math.random() < .2) sfx('squeak');
    const left = mossCells.filter(m => m.wipe > 0).length;
    if (left <= mossCells.length * .2) { mossCells = []; mossLv = 0; flash = .5; sfx('happy'); text(w.W / 2, w.H / 2, 'Sạch bong!'); host.on('moss'); }
  }

  // ---------- nền ----------
  function drawBg() {
    const tank = C.TANK[tid], t = S.tanks[tid], cv = document.createElement('canvas');
    const W = Math.ceil(w.W / 2), H = Math.ceil(w.H / 2), sandY = Math.floor(w.bottom / 2);
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), rnd = seeded(tid + t.bg);
    const [top, low] = tank.water, v = t.bg;
    const tint = [[null, 0], ['#ff9a6a', .28], ['#1a1040', .42], ['#8ab0c8', .35]];
    let a = top, b = low;
    if (tid === 'fresh' && v === 2) { a = mix(top, '#ffb070', .55); b = mix(low, '#8a4a5a', .35); }
    else if (v) { a = mix(top, tint[v][0], tint[v][1]); b = mix(low, tint[v][0], tint[v][1] * .6); }
    const bands = 14;
    for (let i = 0; i < bands; i++) { g.fillStyle = mix(a, b, i / (bands - 1)); g.fillRect(0, Math.floor(i * sandY / bands), W, Math.ceil(sandY / bands) + 1); }
    const blob = (x, y, rx, ry, color) => { g.fillStyle = color; for (let yy = -ry; yy <= ry; yy += 2) { const half = Math.round(rx * Math.sqrt(1 - (yy / ry) ** 2)); g.fillRect(Math.round(x - half), Math.round(y + yy), half * 2, 2); } };
    const far = mix(b, '#000000', .18), mid = mix(b, a, .3);
    const hills = (color, base, amp, step) => { g.fillStyle = color; for (let x = 0; x < W; x += 2) { const h = base + Math.sin(x / step + v * 2) * amp + Math.sin(x / (step * .37)) * amp * .4; g.fillRect(x, sandY - h, 2, h); } };
    const stars = (n, color) => { g.fillStyle = color; for (let i = 0; i < n; i++) g.fillRect(rnd() * W | 0, rnd() * sandY * .55 | 0, 1, 1); };
    plants = [];
    const weeds = (n, color, max) => { for (let i = 0; i < n; i++) { const x = rnd() * W, h = max * (.4 + rnd() * .6); plants.push({ x: x * 2, h: h * 2, i, color, bend: 0 }); } };
    const rocks = (n, color) => { for (let i = 0; i < n; i++) blob(rnd() * W, sandY, 10 + rnd() * 22, 8 + rnd() * 18, color); };
    hills(mid, 26, 10, 26); hills(far, 12, 6, 14);
    if (tid === 'fresh') {
      rocks(4, far); weeds(14, mix('#2f8a48', b, .45), 60);
      if (v === 1) for (let i = 0; i < 9; i++) { const x = rnd() * W, y = 12 + rnd() * 30; blob(x, y, 9, 3, '#3a9a5a'); if (i % 2) blob(x, y - 3, 3, 3, '#ff9bc1'); }
      if (v === 2) { blob(W * .78, 30, 14, 14, '#ffd070'); weeds(40, mix('#c8a040', b, .3), 26); }
    } else if (tid === 'mangrove') {
      g.fillStyle = mix('#3a2a1a', b, .35);
      for (let i = 0; i < 7; i++) { const x = (i + rnd() * .8) * W / 7; g.fillRect(x, 0, 4, sandY * .55); for (let k = -2; k <= 2; k++) if (k) for (let y = 0; y < sandY * .5; y += 2) g.fillRect(Math.round(x + k * 9 * Math.sin((y / (sandY * .5)) * 1.4)), sandY * .5 + y, 3, 2); }
      if (v === 1) blob(W * .25, 34, 15, 15, '#ff8a4a');
      if (v === 3) stars(46, '#d8ff6a');
    } else if (tid === 'reef') {
      const cols = ['#ff6a7a', '#ffb04a', '#c86ae8', '#4ad8b8'];
      for (let i = 0; i < 16; i++) { const x = rnd() * W, col = mix(pickSeed(cols, rnd), b, .42); for (let k = 0; k < 3; k++) { const h = 10 + rnd() * 26; g.fillStyle = col; g.fillRect(x + k * 5 - 5, sandY - h, 3, h); blob(x + k * 5 - 4, sandY - h, 3, 3, col); } }
      if (v === 2) { rocks(5, mix('#a85a7a', b, .5)); }
      if (v === 3) stars(90, '#ffd8e8');
    } else if (tid === 'deep') {
      rocks(9, '#0a1024');
      if (v === 0) stars(30, '#4ad8d8');
      if (v === 1) for (let i = 0; i < 4; i++) { const x = (i + .5) * W / 4; g.fillStyle = '#141830'; g.fillRect(x - 7, sandY - 30, 14, 30); for (let k = 0; k < 8; k++) blob(x + rnd() * 16 - 8, sandY - 36 - k * 9, 4 + k, 3 + k * .5, 'rgba(120,120,150,.14)'); g.fillStyle = '#ff7a3a'; g.fillRect(x - 4, sandY - 31, 8, 2); }
      if (v === 2) for (let i = 0; i < 9; i++) { const x = rnd() * W, y = 20 + rnd() * sandY * .6; blob(x, y, 8, 6, 'rgba(200,150,255,.4)'); g.fillStyle = 'rgba(200,150,255,.3)'; for (let k = -1; k <= 1; k++) g.fillRect(x + k * 4, y + 5, 1, 12); }
      if (v === 3) wreck(g, W * .62, sandY, '#0c1020');
    } else if (tid === 'ice') {
      for (let i = 0; i < 12; i++) { const x = rnd() * W, h = 14 + rnd() * 44; g.fillStyle = mix('#e8fbff', b, .35); for (let y = 0; y < h; y += 2) { const half = 9 * (1 - y / h); g.fillRect(x - half, v === 0 && i % 2 ? y : sandY - y, half * 2, 2); } }
      if (v === 1) stars(120, '#ffffff');
      if (v === 2) for (let k = 0; k < 3; k++) { g.fillStyle = ['rgba(120,255,190,.25)', 'rgba(170,140,255,.22)', 'rgba(90,220,255,.2)'][k]; for (let x = 0; x < W; x += 2) g.fillRect(x, 8 + k * 12 + Math.sin(x / 22 + k * 2) * 12, 2, 22); }
      if (v === 3) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) { let x = rnd() * W, y = 0; while (y < sandY * .6) { g.fillRect(x, y, 1, 4); x += rnd() * 8 - 4; y += 4; } } }
    } else {
      stars(110, '#ffffff');
      if (v === 0) { blob(W * .72, 30, 17, 17, '#fff4c8'); blob(W * .72 - 6, 26, 4, 3, '#e8d8a0'); }
      if (v === 1) { g.fillStyle = '#ffe98a'; for (let i = 0; i < 5; i++) { const x = rnd() * W, y = rnd() * sandY * .4; for (let k = 0; k < 14; k++) { g.globalAlpha = 1 - k / 14; g.fillRect(x - k * 2, y - k, 2, 1); } } g.globalAlpha = 1; }
      if (v === 2) for (let i = 0; i < 7; i++) blob(rnd() * W, 10 + rnd() * 20, 26, 10, 'rgba(60,60,100,.6)');
      if (v === 3) for (let i = 0; i < 400; i++) { const x = rnd() * W; g.fillStyle = rnd() < .5 ? '#c8b8ff' : '#8ad8ff'; g.fillRect(x, sandY * .2 + Math.sin(x / 40) * 14 + (rnd() - .5) * 30, 1, 1); }
      rocks(5, '#0c0a28');
    }
    // đáy bể
    const SUB = { fresh: [['#e8e4d8', '#c8c0b0'], ['#b8a890', '#8a7a68'], ['#8a6444', '#6a4a30']], mangrove: [['#7a5a3c', '#5a3e28'], ['#c8a878', '#9a7a54'], ['#6a4c34', '#a88a60']], reef: [['#f4ecd8', '#d8c8a8'], ['#f4c8c0', '#d89a98'], ['#e8d0b8', '#c8a088']],
      deep: [['#242838', '#10141f'], ['#4a4250', '#2a2430'], ['#2a3a4a', '#4ad8c8']], ice: [['#eef8ff', '#c8e0f0'], ['#a8c0d0', '#7a96a8'], ['#d0e8ff', '#8ab8ff']], ocean: [['#2a2a3a', '#161622'], ['#4a4a62', '#c8ccdc'], ['#3a2a5a', '#c8a8ff']] };
    const [s1, s2] = SUB[tid][t.sub];
    for (let x = 0; x < W; x += 2) { const y = sandY + Math.round(Math.sin(x / 19) * 2 + Math.sin(x / 7)); g.fillStyle = s1; g.fillRect(x, y, 2, H - y); g.fillStyle = mix(s1, '#ffffff', .25); g.fillRect(x, y, 2, 1); }
    for (let i = 0; i < W * 1.3; i++) { g.fillStyle = rnd() < .5 ? s2 : mix(s1, '#ffffff', .2); const big = t.sub === 1 ? 4 : 2; g.fillRect(rnd() * W | 0, sandY + 3 + rnd() * (H - sandY - 3) | 0, big, big > 2 ? 3 : 1); }
    return cv;
  }
  const pickSeed = (l, rnd) => l[rnd() * l.length | 0];
  function wreck(g, x, y, color) { g.fillStyle = color; for (let i = 0; i < 26; i += 2) g.fillRect(x - 40 + i, y - i, 80 - i * 1.4, 2); g.fillRect(x - 4, y - 70, 3, 46); g.fillRect(x - 18, y - 62, 30, 2); g.fillRect(x + 20, y - 52, 3, 30); }

  // ---------- khung ----------
  const FRAMES = { fresh: [['#a8743c', '#7a4e24'], ['#c8d878', '#8aa040'], ['#8a9a90', '#4a6a5a']], mangrove: [['#6a4a30', '#3a2a1a'], ['#d8b878', '#9a7a48'], ['#9a8a70', '#5a4c3c']], reef: [['#f4d8b8', '#c8987a'], ['#e85a5a', '#a82a3a'], ['#f4f0ff', '#c8c0e0']],
    deep: [['#8a5a44', '#4a2a20'], ['#c8a850', '#6a5418'], ['#b8c8ff', '#6a7ac8']], ice: [['#d8f4ff', '#8ac8e8'], ['#e8eef4', '#9aa8b8'], ['#c8b098', '#f4fbff']], ocean: [['#b08a50', '#6a4c24'], ['#ffd84d', '#b08a10'], ['#2a2a62', '#ffe98a']] };
  function drawFrame() {
    const t = S.tanks[tid], gold = t.lv >= 20, [a, b] = gold ? ['#ffd84d', '#a87a08'] : FRAMES[tid][t.frame], th = 7;
    c.fillStyle = a; c.fillRect(0, 0, w.W, th); c.fillRect(0, w.H - th, w.W, th); c.fillRect(0, 0, th, w.H); c.fillRect(w.W - th, 0, th, w.H);
    c.fillStyle = b; c.fillRect(th - 2, th - 2, w.W - 2 * th + 4, 2); c.fillRect(th - 2, w.H - th, w.W - 2 * th + 4, 2); c.fillRect(th - 2, th - 2, 2, w.H - 2 * th + 4); c.fillRect(w.W - th, th - 2, 2, w.H - 2 * th + 4);
    for (let x = 18; x < w.W - 10; x += 34) { c.fillRect(x, 2, 8, 2); c.fillRect(x + 12, w.H - 4, 8, 2); }
    for (let y = 18; y < w.H - 10; y += 34) { c.fillRect(2, y, 2, 8); c.fillRect(w.W - 4, y + 12, 2, 8); }
    if (gold) for (let i = 0; i < 8; i++) { const k = (w.t * .12 + i / 8) % 1, x = i % 2 ? k * w.W : (1 - k) * w.W, y = i % 2 ? 3 : w.H - 3; star(x, y, 3, '#fff'); }
  }
  const star = (x, y, r, color) => { c.fillStyle = color; c.fillRect(x - r, y - .5, r * 2 + 1, 1.5); c.fillRect(x - .5, y - r, 1.5, r * 2 + 1); };

  // ---------- mùa lễ: đồ treo trên mặt nước và thứ rơi nhẹ ----------
  let season = '';
  function drawSeason() {
    if (!season) return;
    const fall = { noel: ['dot', '#ffffff'], tet: ['petal', Math.random() < .5 ? '#ff9bc1' : '#ffd84d'], midautumn: ['star', '#ffe98a'], halloween: ['dot', '#c86ae8'] }[season];
    if (!still.matches && Math.random() < .06 && fx.trail.length < 200) fx.trail.push({ x: R(0, w.W), y: 10, vx: R(-8, 8), vy: R(10, 22), life: 6, max: 6, kind: fall[0], color: fall[1], k: Math.random() * 6 });
    const box = (x, y, bw, bh, col) => { c.fillStyle = '#241f33'; c.fillRect(x - 1, y - 1, bw + 2, bh + 2); c.fillStyle = col; c.fillRect(x, y, bw, bh); };
    if (season === 'noel') { // dây đèn
      for (let i = 0, x = 16; x < w.W - 10; i++, x += 30) { const y = 12 + Math.sin(i * 1.7) * 4; c.fillStyle = '#2a6a3a'; c.fillRect(x - 15, y - 3, 30, 2); box(x, y, 5, 7, ['#ff5c6a', '#ffd84d', '#6ae86a', '#6ab8ff'][(i + Math.floor(w.t * 1.5)) % 4]); }
      return;
    }
    for (const [i, k] of [.1, .26, .74, .9].entries()) { // bốn món treo đung đưa
      const x = k * w.W + Math.sin(w.t * 1.2 + i) * 4, y = 30 + (i % 2) * 14;
      c.fillStyle = '#241f33'; c.fillRect(x, 6, 1, y - 6);
      if (season === 'tet') { box(x - 7, y + 3, 15, 4, '#ffd84d'); box(x - 10, y + 7, 21, 16, '#e8424a'); box(x - 7, y + 23, 15, 4, '#ffd84d'); c.fillStyle = '#ffd84d'; c.fillRect(x, y + 27, 2, 8); }
      else if (season === 'midautumn') { c.beginPath(); for (let k = 0; k < 10; k++) { const an = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 6 : 14; c.lineTo(x + Math.cos(an) * rr, y + 14 + Math.sin(an) * rr); } c.closePath(); c.fillStyle = '#ff5c6a'; c.fill(); c.strokeStyle = '#241f33'; c.lineWidth = 1.5; c.stroke(); box(x - 2, y + 12, 5, 5, '#ffd84d'); c.fillStyle = '#ffd84d'; c.fillRect(x - 1, y + 26, 2, 7); }
      else { box(x - 11, y + 6, 23, 18, '#ff8a3d'); box(x - 2, y + 1, 5, 5, '#3fae5a'); c.fillStyle = '#241f33'; c.fillRect(x - 6, y + 11, 4, 4); c.fillRect(x + 4, y + 11, 4, 4); c.fillRect(x - 6, y + 19, 14, 2); }
    }
  }

  // cúp giải Đại dương bày trên cát
  function drawCup(x, y) {
    const box = (dx, dy, bw, bh, col) => { c.fillStyle = '#241f33'; c.fillRect(x + dx - 1, y + dy - 1, bw + 2, bh + 2); c.fillStyle = col; c.fillRect(x + dx, y + dy, bw, bh); };
    box(-18, -38, 6, 12, '#e8a800'); box(12, -38, 6, 12, '#e8a800'); box(-12, -42, 24, 20, '#ffd84d'); box(-3, -21, 6, 10, '#e8a800'); box(-11, -10, 22, 8, '#a8743c');
    c.fillStyle = '#fff'; c.fillRect(x - 8, y - 39, 3, 12); c.font = 'bold 10px system-ui'; c.textAlign = 'center'; c.fillText('×' + S.cups, x, y - 3);
    if (w.t % 3 < .4) star(x + 14, y - 44, 3, '#fff');
  }

  // ---------- trang trí ----------
  function drawDecor(o) {
    const { d } = o, t = w.t, an = o.anim;
    o.anim = Math.max(0, an - .016);
    const frame = d.motion === 'lid' ? (an > 0 ? 1 : 0) : Math.floor(t * (an > 0 ? 8 : 2.2) + o.x) % 4;
    const img = decorArt(o.id, frame);
    let dx = 0, dy = 0, rot = 0, sx = o.p.flip ? -1 : 1, sy = 1, glow = 0;
    const k = an > 0 ? Math.sin((1 - an) * Math.PI) : 0;
    if (d.motion === 'sway') rot = Math.sin(t * 1.3 + o.x) * .045 + Math.sin(an * 18) * an * .2;
    else if (d.motion === 'float') dy = Math.sin(t * 1.6 + o.x) * 3 - k * 10;
    else if (d.motion === 'shake') rot = Math.sin(an * 40) * an * .16;
    else if (d.motion === 'spin') rot = an > 0 ? (1 - an) * TAU * 2 : Math.sin(t * .5) * .05;
    else if (d.motion === 'shrink') { sy = 1 - k * .4; sx *= 1 + k * .2; }
    else if (d.motion === 'glow') glow = .16 + Math.sin(t * 2 + o.x) * .08 + k * .4;
    else if (d.motion === 'blink') glow = (Math.floor(t * 1.2 + o.x) % 2 ? .24 : .06) + k * .4;
    else if (d.motion === 'wave') { sx *= 1 + Math.sin(t * 3) * .015; rot = Math.sin(an * 20) * an * .08; }
    else if (d.motion === 'bubble') { if (Math.random() < .03 + an * .6) bubble(o.x + R(-o.w * .2, o.w * .2), o.y - o.h * .3); }
    else if (d.motion === 'lid') { if (an > .5 && Math.random() < .3) bubble(o.x, o.y - o.h * .2); }
    if (glow) { const gr = c.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.w * .75); const col = ['255,230,140', '150,220,255', '210,160,255'][(o.id.length + (an > 0 ? 1 + Math.floor(an * 6) : 0)) % 3]; gr.addColorStop(0, `rgba(${col},${glow})`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(o.x - o.w, o.y - o.h, o.w * 2, o.h * 2); }
    c.save(); c.translate(o.x + dx, o.y + o.h / 2 + dy); c.rotate(rot); c.scale(sx, sy); c.drawImage(img, -o.w / 2, -o.h, o.w, o.h); c.restore();
    if (view.sel === o.id) { c.strokeStyle = '#ffd84d'; c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeRect(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h); c.setLineDash([]); }
  }
  // ---------- màn diễn của 6 món Huyền thoại (chạm vào món) ----------
  const SHOW = 5; // giây
  const swimmers = () => w.fish.filter(f => playful(f.sp) && !crawls(f.sp));
  function startShow(o) {
    if (o.show != null && w.t - o.show < SHOW) return;
    o.show = w.t;
    if (o.id === 'oceanhourglass') w.rewind = w.t + SHOW; // cá bơi lùi
    if (o.id === 'oldlighthouse') { const list = swimmers(); list.forEach((a, i) => { a.cmd = null; T.go(a, w.W * (.12 + .76 * (i + .5) / list.length), w.H * .42, { speed: 2.4, linger: 2.5, face: 1 }); }); }
    if (o.id === 'dragonpalace') for (const a of swimmers().slice(0, 4)) T.go(a, o.x + R(-o.w, o.w), o.y - o.h * .7, { speed: 1.8, linger: 2 });
    if (o.id === 'whalebones') { sfx('d_stone'); for (const a of swimmers()) emote(a, '!', 1.5); }
  }
  function px4(x, y, wd, ht, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), wd, ht); }
  function drawShows() {
    for (const o of w.decor) {
      if (o.show == null) continue;
      const k = (w.t - o.show) / SHOW;
      if (k >= 1) { o.show = null; continue; }
      const ease = Math.min(1, k * 4, (1 - k) * 4), top = o.y - o.h / 2;
      c.save();
      if (o.id === 'dragonpalace') { // cổng mở, lính tôm ra chào
        const gw = o.w * .26 * ease;
        px4(o.x - gw / 2, o.y + o.h * .12, gw, o.h * .3, 'rgba(255,224,130,.85)');
        for (let i = 0; i < 4; i++) {
          const side = i % 2 ? 1 : -1, x = o.x + side * (o.w * .2 + (i < 2 ? .28 : .5) * o.w * ease), y = o.y + o.h * .32 + Math.abs(Math.sin(w.t * 6 + i)) * -4;
          c.globalAlpha = ease; px4(x - 5, y - 4, 10, 8, '#e0503a'); px4(x - 3, y - 10, 6, 6, '#f07858'); px4(x - 2, y - 9, 2, 2, '#1c1024'); px4(x - 4, y + 4, 2, 4, '#a03020'); px4(x + 2, y + 4, 2, 4, '#a03020'); px4(x + side * 8, y - 16, 2, 22, '#d8c890'); px4(x + side * 8 - 2, y - 20, 6, 4, '#ffe070');
        }
        c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe9a0'; c.fillText('Cung nghênh!', o.x, top - 8);
      } else if (o.id === 'lifecoral') { // nở hoa, sáng cả bể
        c.fillStyle = `rgba(255,170,210,${.16 * ease})`; c.fillRect(0, 0, w.W, w.H);
        for (let i = 0; i < 26; i++) { const p = (k * 1.6 + i / 26) % 1, a = i * 2.4; c.globalAlpha = ease * (1 - p * .7); const x = o.x + Math.cos(a) * p * o.w * 1.5, y = top + Math.sin(a) * p * o.h * .7 - p * 30; px4(x - 3, y - 1, 6, 2, '#ffb0d0'); px4(x - 1, y - 3, 2, 6, '#ffb0d0'); px4(x - 1, y - 1, 2, 2, '#fff0a0'); }
      } else if (o.id === 'oceanhourglass') { // cát chảy ngược
        for (let i = 0; i < 30; i++) { const p = (w.t * .7 + i / 30) % 1; c.globalAlpha = ease; px4(o.x + Math.sin(i * 7) * (1 - p) * o.w * .14 - 1, o.y + o.h * .3 - p * o.h * .6, 3, 3, '#ffe28a'); }
        c.globalAlpha = ease; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c8f4ff'; c.fillText('⟲', o.x, top - 8);
      } else if (o.id === 'godclam') { // ngọc nổi lên
        const y = o.y - o.h * .1 - Math.min(1, k * 1.5) * w.H * .42, r = 7 + Math.sin(w.t * 5);
        const gr = c.createRadialGradient(o.x, y, 1, o.x, y, r * 5); gr.addColorStop(0, `rgba(255,250,220,${.7 * ease})`); gr.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = gr; c.fillRect(o.x - r * 5, y - r * 5, r * 10, r * 10);
        c.globalAlpha = ease; c.fillStyle = '#fff8ec'; c.beginPath(); c.arc(o.x, y, r, 0, TAU); c.fill(); px4(o.x - 3, y - 4, 3, 3, '#ffffff');
      } else if (o.id === 'oldlighthouse') { // đèn quét
        const ang = -Math.PI / 2 + Math.sin(k * Math.PI * 4) * 1.35, len = w.W, y = o.y - o.h * .28;
        c.fillStyle = `rgba(255,240,160,${.22 * ease})`; c.beginPath(); c.moveTo(o.x, y); c.lineTo(o.x + Math.cos(ang - .16) * len, y + Math.sin(ang - .16) * len); c.lineTo(o.x + Math.cos(ang + .16) * len, y + Math.sin(ang + .16) * len); c.closePath(); c.fill();
      } else if (o.id === 'whalebones') { // bóng ma cá voi bơi ngang
        const img = fishSprite('voixanh', { color: 0, phase: Math.floor(w.t * 4), blink: false, open: k > .4 && k < .6, puff: 0, stage: 2 });
        const ww = w.W * .62, hh = ww * img.height / img.width;
        c.globalAlpha = .42 * ease; c.imageSmoothingEnabled = false; c.drawImage(img, -ww + k * (w.W + ww), w.H * .22 + Math.sin(k * 8) * 10, ww, hh);
      }
      c.restore();
    }
  }
  function playDecor(o) {
    o.anim = 1; decorSound(o.d);
    if (o.d.leg) startShow(o);
    host.on('decoPlay', o.id); // sau cùng: báo việc có thể làm bể vẽ lại
    bubble(o.x, o.y - o.h * .4, 3);
    for (const a of w.fish.filter(f => playful(f.sp) && !f.cmd && Math.hypot(f.x - o.x, f.y - o.y) < 190).slice(0, 3)) {
      if (a.nature === 'shy') { T.flee(a, o.x, o.y, .7); emote(a, '!'); }
      else if (a.nature === 'lazy') emote(a, '…');
      else if (Math.random() < .3) { T.go(a, o.x, o.y, { speed: 2.6 }); a.cmd.linger = 1.5; emote(a, '♪'); }
      else { T.go(a, o.x + (a.x < o.x ? -1 : 1) * (o.w / 2 + a.hw * .6), o.y - o.h * .2, { speed: 2 }); a.cmd.linger = 1.2; emote(a, '?'); }
    }
  }

  // ---------- cá ----------
  function drawFish(a) {
    const rank = BY_ID[a.sp].rank, big = a.big || 1;
    const look = { color: a.color, phase: Math.floor(a.frame), blink: a.asleep || (w.t + a.seed) % 4.3 < .14, open: a.open || a.eat > 0, puff: a.puff, stage: a.stage };
    let img = spriteReady(a.sp, look);
    if (!img) {
      if (painted < 8) { const s = performance.now(); img = fishSprite(a.sp, look); painted += performance.now() - s; }
      else if (a.img) img = a.img;
      else return; // bể đông: cá mới hiện dần qua vài khung, không đứng hình lúc mở
    }
    a.img = img;
    const W = a.hw * 2 * big, H = a.hh * 2 * big, crawl = crawls(a.sp), tilt = a.tilt || (crawl ? 0 : clamp(a.vy / (Math.abs(a.vx) + 40), -.45, .45) * a.face);
    c.save(); c.translate(Math.round(a.x * 2) / 2, Math.round((a.y + (crawl ? 0 : Math.sin(w.t * 2.2 + a.seed) * 1.2)) * 2) / 2);
    c.globalAlpha = a.alpha ?? 1;
    if (rank === 'L' || rank === 'E') { const r = a.hw * (rank === 'L' ? 1.2 : .95), gr = c.createRadialGradient(0, 0, 2, 0, 0, r); gr.addColorStop(0, rank === 'L' ? 'rgba(255,230,150,.3)' : 'rgba(150,230,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(-r, -r, r * 2, r * 2); }
    c.rotate(tilt + (a.spin || 0) * a.face);
    const turn = Math.abs(a.turn) < .18 ? (a.turn < 0 ? -.18 : .18) : a.turn;
    c.scale(w.rewind > w.t ? -turn : turn, a.flipY ? -1 : 1);
    if (a.stone) c.filter = 'grayscale(1) brightness(.7)';
    c.drawImage(img, -W / 2, -H / 2, W, H);
    c.filter = 'none';
    if (a.hat) { c.fillStyle = a.hat === 'leaf' ? '#3fae5a' : a.hat === 'cap' ? '#e8424a' : '#241f33'; const hx = W * .22, hy = -H * .26; if (a.hat === 'glasses') { c.fillRect(hx - 4, hy + 8, 7, 5); c.fillRect(hx + 6, hy + 8, 7, 5); c.fillRect(hx + 3, hy + 9, 3, 2); } else { c.fillRect(hx - 8, hy, 16, 4); c.fillRect(hx - 4, hy - 7, 9, 8); } }
    c.restore();
    if ((rank === 'E' || rank === 'L') && Math.random() < .06) fx.trail.push({ x: a.x + R(-a.hw, a.hw), y: a.y + R(-a.hh, a.hh), vx: 0, vy: -6, life: .9, max: .9, kind: 'star', color: rank === 'L' ? '#ffe98a' : '#bff0ff' });
    if (a.trail && S.opt.trails !== false) emitTrail(a);
    if (a.emote) { const y = a.y - a.hh * big - 6; c.fillStyle = '#fff'; c.strokeStyle = '#241f33'; c.lineWidth = 1.5; c.beginPath(); c.arc(a.x, y, 9, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#241f33'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.emote, a.x, y + .5); }
    if (view.tool === 'torch' && a.asleep && Math.random() < .02) fx.texts.push({ x: a.x, y: a.y - a.hh, s: 'z', color: '#cfe8ff', life: 1 });
  }
  const TRAIL_SHAPE = { bubble: 'bubble', star: 'star', heart: 'heart', ring: 'ring', beam: 'beam', petal: 'petal', leaf: 'petal', snow: 'star', note: 'note', firefly: 'dot', ink: 'ink', bolt: 'bolt', flame: 'flame', coin: 'coin', rainbow: 'rainbow', galaxy: 'galaxy' };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function emitTrail(a) {
    if (still.matches || fx.trail.length > 220 ||a.speed < 6 || Math.random() > (w.fish.length > 18 ? .14 : .28)) return;
    const full = a.boosted > 0 || w.fish.length < 14, life = (full ? 1.6 : .9);
    fx.trail.push({ x: a.x - a.face * a.hw * .9, y: a.y + R(-a.hh * .3, a.hh * .3), vx: -a.face * R(4, 14), vy: TRAIL_SHAPE[a.trail] === 'petal' ? R(6, 18) : R(-10, 8), life, max: life, kind: TRAIL_SHAPE[a.trail] || 'dot', color: C.TRAIL[a.trail]?.color || '#fff', k: Math.random() * 6 });
  }
  function drawParticle(p) {
    const s = 3 * (.5 + p.life / p.max * .5), x = p.x, y = p.y;
    c.globalAlpha = clamp(p.life / p.max * 1.4, 0, 1); c.fillStyle = c.strokeStyle = p.color; c.lineWidth = 1.4;
    if (p.kind === 'bubble' || p.kind === 'ring') { c.beginPath(); c.arc(x, y, p.kind === 'ring' ? (1 - p.life / p.max) * 10 + 2 : s, 0, TAU); c.stroke(); }
    else if (p.kind === 'star') star(x, y, s, p.color);
    else if (p.kind === 'galaxy') { star(x, y, s, p.color); c.fillStyle = '#fff'; c.fillRect(x + Math.cos(p.k + w.t * 3) * 7, y + Math.sin(p.k + w.t * 3) * 7, 2, 2); }
    else if (p.kind === 'heart') { c.fillRect(x - s, y - s, s, s); c.fillRect(x + 1, y - s, s, s); c.fillRect(x - s + 1, y, s * 2 - 1, s * .8); c.fillRect(x - 1, y + s * .8, 2.4, 2); }
    else if (p.kind === 'note') { c.fillRect(x, y - 7, 1.6, 8); c.fillRect(x - 3, y, 4.6, 3); c.fillRect(x, y - 7, 5, 2); }
    else if (p.kind === 'petal') { c.save(); c.translate(x, y); c.rotate(p.k + w.t * 2); c.fillRect(-s, -s / 2, s * 2, s); c.restore(); }
    else if (p.kind === 'beam') c.fillRect(x - 9, y, 18, 1.6);
    else if (p.kind === 'ink') { c.globalAlpha *= .5; c.beginPath(); c.arc(x, y, (1.4 - p.life / p.max) * 9, 0, TAU); c.fill(); }
    else if (p.kind === 'bolt') { c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x - 3, y); c.lineTo(x + 2, y - 1); c.lineTo(x - 1, y + 6); c.stroke(); }
    else if (p.kind === 'flame') { c.fillRect(x - s / 2, y - s * 1.6, s, s * 2.4); c.fillStyle = '#d8fff4'; c.fillRect(x - 1, y - 1, 2, 3); }
    else if (p.kind === 'coin') { const wd = Math.abs(Math.cos(p.k + w.t * 5)) * s + 1; c.fillRect(x - wd / 2, y - s, wd, s * 2); }
    else if (p.kind === 'rainbow') ['#ff6a6a', '#ffd84d', '#6ae86a', '#6ab8ff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x - 3, y - 5 + i * 2.5, 6, 2.5); });
    else { c.fillRect(x - 1.5, y - 1.5, 3, 3); c.globalAlpha *= .3; c.fillRect(x - 3.5, y - 3.5, 7, 7); }
    c.globalAlpha = 1;
  }

  // ---------- đồ rơi, trứng ----------
  const dropPos = (d, i) => ({ x: clamp(d.x * w.W, 20, w.W - 20), y: w.bottom - 4 - (i % 3) * 5 });
  function drawDrops() {
    (S.tanks[tid].drops || []).forEach((d, i) => {
      const p = dropPos(d, i), y = p.y + Math.sin(w.t * 3 + i) * 2;
      c.fillStyle = '#241f33';
      if (d.k === 'shell' || d.k === 'pick') { c.fillRect(p.x - 9, y - 6, 18, 11); c.fillStyle = '#ffd9b0'; c.fillRect(p.x - 8, y - 5, 16, 9); c.fillStyle = '#e8906a'; for (let k = -5; k <= 5; k += 4) c.fillRect(p.x + k, y - 4, 1.5, 8); }
      else if (d.k === 'food') { c.fillRect(p.x - 9, y - 6, 14, 12); c.fillRect(p.x + 4, y - 8, 7, 16); c.fillStyle = '#ff8a3d'; c.fillRect(p.x - 7, y - 4, 10, 8); c.fillRect(p.x + 6, y - 6, 3, 12); c.fillStyle = '#fff'; c.fillRect(p.x - 5, y - 2, 2, 2); }
      else if (d.k === 'gene') { c.fillRect(p.x - 7, y - 9, 14, 18); c.fillStyle = '#8af0d0'; c.fillRect(p.x - 5, y - 7, 10, 14); c.fillStyle = '#c86ae8'; c.fillRect(p.x - 2, y - 5, 4, 10); }
      else if (d.k === 'aid') { c.fillRect(p.x - 8, y - 8, 16, 16); c.fillStyle = '#6ab8ff'; c.fillRect(p.x - 6, y - 6, 12, 12); c.fillStyle = '#fff'; c.fillRect(p.x - 1, y - 4, 2, 8); c.fillRect(p.x - 4, y - 1, 8, 2); }
      else { c.fillRect(p.x - 9, y - 7, 18, 14); c.fillStyle = '#ff9bc1'; c.fillRect(p.x - 7, y - 5, 14, 10); c.fillStyle = '#fff'; c.fillRect(p.x - 1, y - 5, 2, 10); c.fillRect(p.x - 7, y - 1, 14, 2); }
      if ((w.t * 2 + i) % 3 < .5) star(p.x + 8, y - 9, 3, '#fff');
    });
    S.eggs.filter(e => e.tank === tid).forEach((e, i) => {
      const x = w.W * .2 + i * 44, y = w.bottom - 8, shake = e.due <= host.env().day || (w.t % 3 < .5) ? Math.sin(w.t * 30) * 1.5 : 0;
      for (const [dx, dy] of [[-9, 2], [0, -4], [8, 3], [-1, 6]]) { c.fillStyle = '#241f33'; c.beginPath(); c.arc(x + dx + shake, y + dy, 7, 0, TAU); c.fill(); c.fillStyle = e.strange ? '#c8a8ff' : '#ffc86a'; c.beginPath(); c.arc(x + dx + shake, y + dy, 5.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + dx + shake - 2, y + dy - 3, 2, 2); }
    });
  }

  // vòng: nửa sau (bên trái) vẽ trước cá, nửa trước (bên phải) vẽ sau cá, nên cá trông như chui xuyên qua vòng
  function drawRing(o, front) {
    c.lineCap = 'butt'; c.lineWidth = 6; c.strokeStyle = '#241f33'; c.beginPath(); c.ellipse(o.x, o.y, 14, 40, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); c.stroke();
    c.lineWidth = 3; c.strokeStyle = front ? '#ffd84d' : '#d9a92a'; c.stroke();
  }
  // ---------- đồ chơi ----------
  function drawToys(dt) {
    for (const o of toys) {
      // buông tay thì vật chìm: gương và vòng đứng trên cát, lông vũ rơi chậm (bóng tự rơi ở dưới)
      if (!view.hold && o.k !== 'ball') { const rest = w.bottom - (o.k === 'mirror' ? 36 : o.k === 'ring' ? 42 : 14); if (o.y < rest) o.y = Math.min(rest, o.y + (o.k === 'feather' ? 14 : 36) * dt); }
      if (o.k === 'ball') {
        o.vy += 26 * dt; const drag = Math.pow(.7, dt); o.vx *= drag; o.vy *= drag; o.x += o.vx * dt; o.y += o.vy * dt; o.rot = (o.rot || 0) + o.vx * dt / 11;
        if (o.x < 16 || o.x > w.W - 16) { o.vx *= -.8; o.x = clamp(o.x, 16, w.W - 16); }
        if (o.y > w.bottom - 12) { o.y = w.bottom - 12; o.vy = -Math.abs(o.vy) * .6; }
        if (o.y < w.top + 14) { o.y = w.top + 14; o.vy = Math.abs(o.vy) * .4; }
        for (const a of w.fish) if (playful(a.sp) && Math.hypot(a.x - o.x, a.y - o.y) < a.hw * .7 + 10) { o.vx = (o.x - a.x) * 3 + a.face * 40; o.vy = (o.y - a.y) * 3 - 36; emote(a, '♪', .8); a.cmd = null; if (!(o.cool > w.t)) { sfx('d_pop'); o.cool = w.t + .4; } }
        c.fillStyle = '#241f33'; c.beginPath(); c.arc(o.x, o.y, 13, 0, TAU); c.fill(); c.fillStyle = '#ff5c6a'; c.beginPath(); c.arc(o.x, o.y, 11, 0, TAU); c.fill(); c.save(); c.translate(o.x, o.y); c.rotate(o.rot); c.fillStyle = '#fff'; c.fillRect(-11, -2, 22, 4); c.fillRect(-6, -7, 4, 3); c.restore();
      } else if (o.k === 'ring') drawRing(o, true);
      else if (o.k === 'mirror') { c.fillStyle = '#241f33'; c.fillRect(o.x - 24, o.y - 34, 48, 68); c.fillStyle = '#d8a850'; c.fillRect(o.x - 21, o.y - 31, 42, 62); c.fillStyle = '#cfeaff'; c.fillRect(o.x - 16, o.y - 26, 32, 52); c.fillStyle = '#fff'; c.fillRect(o.x - 11, o.y - 20, 4, 20); }
      else if (o.k === 'feather') { c.save(); c.translate(o.x, o.y); c.rotate(Math.sin(w.t * 6) * .4); c.fillStyle = '#ff9bc1'; for (let i = 0; i < 18; i += 3) c.fillRect(-9 + i / 3, -18 + i * 2, 18 - i / 1.5, 4); c.fillStyle = '#fff'; c.fillRect(-1, -20, 2, 44); c.restore(); }
    }
  }
  function toyTick() {
    const toy = toys[0];
    if (!toy || Math.random() > .02) return;
    for (const a of w.fish.filter(f => !f.cmd && playful(f.sp)).slice(0, 4)) {
      if (toy.k === 'ball' || toy.k === 'feather') { T.go(a, () => toy.x, () => toy.y, { speed: 2.4, t: 3 }); a.cmd.stay = true; }
      else if (toy.k === 'ring') T.go(a, toy.x - a.face * 40, toy.y, { arrive: () => { T.go(a, toy.x + (a.x < toy.x ? 60 : -60), toy.y, { speed: 3, arrive: () => { sfx('happy'); emote(a, '★'); } }); } });
      else if (toy.k === 'mirror') { const s = BY_ID[a.sp]; T.go(a, toy.x + (a.x < toy.x ? -1 : 1) * (a.hw + 26), toy.y, { speed: 2, arrive: () => { if (s.id === 'betta' || a.nature === 'hyper' || a.nature === 'shy') { T.still(a, 2.5, { puff: true, face: a.x < toy.x ? 1 : -1 }); emote(a, '💢'); sfx('huh'); if (s.id === 'betta') host.on('mirror'); } else { emote(a, '?'); T.still(a, 1.5, { face: a.x < toy.x ? 1 : -1 }); } } }); break; }
    }
  }

  // ---------- mỗi khung hình ----------
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    if (!S || !canvas.isConnected || document.hidden || canvas.offsetParent === null) { last = ms; return; }
    if (ms - last < 30) return; // khoảng 30 khung/giây là đủ mượt cho nét pixel
    const dt = Math.min(.08, (ms - last) / 1000 || .033); last = ms;
    w.t += dt;
    painted = 0;
    const hour = new Date().getHours(), night = hour >= 18 || hour < 6;
    if (night !== w.night) { w.night = night; syncFish(); }
    if (!bg) bg = drawBg();
    c.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
    c.imageSmoothingEnabled = false;
    if (view.follow) { const f = view.follow, k = 1.9; c.translate(-clamp(f.x * k - w.W / 2, 0, w.W * (k - 1)), -clamp(f.y * k - w.H / 2, 0, w.H * (k - 1))); c.scale(k, k); }
    c.drawImage(bg, 0, 0, w.W, w.H);
    drawPlants(dt); drawCaustics();
    drawWater(dt);
    for (const a of w.fish) { if (a.eat > 0) a.eat -= dt; if (a.boosted > 0) a.boosted -= dt; feedTick(a); swim(a, w, dt); }
    for (const a of w.fish) if (!BY_ID[a.sp].bottom && Math.random() < .0022) fx.bubbles.push({ x: a.x + a.face * a.hw * .8, y: a.y, r: R(1, 2.2), v: R(18, 30), life: R(3, 6) });
    for (const a of w.fish) if (a.behind) drawFish(a);
    for (const o of w.decor) drawDecor(o);
    if (S.cups && S.tanks[tid].cup) drawCup(w.W - 40, w.bottom);
    drawSeason();
    for (const p of fx.trail) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; drawParticle(p); }
    for (const o of toys) if (o.k === 'ring') drawRing(o, false);
    for (const a of w.fish) if (!a.behind) drawFish(a);
    drawShows();
    drawDrops(); drawToys(dt); toyTick();
    drawFx(dt);
    drawDark(night, dt);
    drawMossLayer();
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash * .5})`; c.fillRect(0, 0, w.W, w.H); flash -= dt; }
    c.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
    drawFrame();
    idle(dt);
  }
  function drawPlants(dt) {
    for (const p of plants) {
      let push = 0;
      for (const a of w.fish) if (Math.abs(a.x - p.x) < a.hw + 6 && a.y + a.hh > w.bottom - p.h) push += clamp(a.vx * .5, -16, 16);
      p.bend += (push - p.bend) * Math.min(1, dt * 2.5);
      c.fillStyle = p.color;
      for (let y = 0; y < p.h; y += 4) {
        const k = y / p.h, sway = still.matches ? 0 : Math.sin(w.t * 1.1 + p.i * 1.7 - k * 2.2) * 9 * k;
        c.fillRect(Math.round((p.x + Math.sin(y / 14 + p.i) * 6 + sway + p.bend * k * k) / 2) * 2, w.bottom - y - 4, 6, 4);
      }
    }
  }
  // vệt nắng loang trên cát
  function drawCaustics() {
    if (tid === 'deep' || tid === 'ocean' || w.night) return;
    c.fillStyle = '#fffbe0';
    for (let i = 0; i < 14; i++) {
      const x = ((i * .137 + Math.sin(w.t * .21 + i) * .03 + w.t * .006) % 1) * w.W, y = w.bottom + 8 + (i % 3) * 7;
      c.globalAlpha = Math.max(0, .1 + Math.sin(w.t * 1.7 + i * 2.3) * .09);
      c.beginPath(); c.ellipse(x, y, 16 + Math.sin(w.t + i) * 6, 2.5, 0, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }

  function drawWater(dt) {
    if (tid !== 'deep') for (let i = 0; i < 5; i++) { // tia sáng xiên
      const x = ((i * .23 + w.t * .008) % 1.2) * w.W - 60 + Math.sin(w.t * .4 + i) * 18, a = (w.night ? .025 : .07) + Math.sin(w.t * .7 + i * 2) * .025;
      c.fillStyle = `rgba(${w.night ? '190,200,255' : '255,255,220'},${Math.max(0, a)})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 26, 0); c.lineTo(x - 34, w.bottom); c.lineTo(x - 92, w.bottom); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.28)'; for (let x = 0; x < w.W; x += 14) c.fillRect(x, 8 + Math.round(Math.sin(x / 30 + w.t * 2) * 2), 9, 2); // sóng mặt nước
    c.fillStyle = 'rgba(0,0,20,.14)'; for (const a of w.fish) { const k = clamp(1 - (w.bottom - a.y) / (w.H * .7), .15, 1); c.beginPath(); c.ellipse(a.x, w.bottom + 6, a.hw * .6 * k, 3 * k, 0, 0, TAU); c.fill(); } // bóng cá
    weather -= dt;
    const t = S.tanks[tid];
    if (tid === 'fresh' && t.bg === 3 && Math.random() < .5) { c.fillStyle = 'rgba(220,240,255,.6)'; for (let i = 0; i < 6; i++) c.fillRect(R(0, w.W), R(0, 8), 1, 7); if (Math.random() < .15) ripple(R(0, w.W), w.top); }
    if (tid === 'ice' && Math.random() < .2) fx.trail.push({ x: R(0, w.W), y: 8, vx: R(-6, 6), vy: R(10, 22), life: 5, max: 5, kind: 'dot', color: '#ffffff' });
    if (tid === 'ocean' && t.bg === 1 && weather <= 0) { weather = R(2, 6); fx.trail.push({ x: R(w.W * .3, w.W), y: R(10, w.H * .25), vx: -160, vy: 70, life: .8, max: .8, kind: 'beam', color: '#ffe98a' }); }
    if (Math.random() < .03) bubble(R(10, w.W - 10), w.bottom - 2);
  }
  function drawFx(dt) {
    for (const b of fx.bubbles) { b.y -= b.v * dt; b.r = Math.min(5.5, b.r + dt * .35); b.x += Math.sin(w.t * 4 + b.r * 3) * 8 * dt; b.life -= dt; if (b.y < w.top) { b.life = 0; if (b.r > 3) ripple(b.x, w.top); } c.strokeStyle = 'rgba(235,252,255,.85)'; c.lineWidth = 1.2; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.fillRect(b.x - b.r * .5, b.y - b.r * .5, 1.5, 1.5); }
    for (const p of fx.bits) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.y > w.bottom && p.g) { p.y = w.bottom; p.vy = 0; p.vx *= .8; } c.fillStyle = p.c; if (p.shell) { c.fillStyle = '#241f33'; c.fillRect(p.x - p.s - 1, p.y - p.s / 2 - 1, p.s * 2 + 2, p.s + 2); c.fillStyle = p.c; } c.fillRect(p.x - p.s / 2 - (p.shell ? p.s / 2 : 0), p.y - p.s / 2, p.shell ? p.s * 2 : p.s, p.s); }
    for (const p of fx.food) { if (!p.silly && (!p.hand || p.drop) && p.y < w.bottom - 3) { p.y = Math.min(w.bottom - 3, p.y + (p.sink || 45) * dt); p.x += Math.sin(w.t * 3 + p.y * .05) * 14 * dt; } p.life -= dt; c.fillStyle = '#241f33'; c.fillRect(p.x - 3, p.y - 3, 7, 7); c.fillStyle = p.color || '#ffb04a'; c.fillRect(p.x - 2, p.y - 2, 5, 5); }
    for (const r of fx.ripples) { r.r += 46 * dt; r.life -= dt; c.strokeStyle = `rgba(255,255,255,${Math.max(0, r.life)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * .6, 0, 0, TAU); c.stroke(); }
    for (const h of fx.hearts) { h.y -= h.v * dt; h.life -= dt; c.globalAlpha = clamp(h.life, 0, 1); c.fillStyle = h.c; c.fillRect(h.x - 5, h.y - 4, 4, 4); c.fillRect(h.x + 1, h.y - 4, 4, 4); c.fillRect(h.x - 5, h.y - 1, 10, 3); c.fillRect(h.x - 3, h.y + 2, 6, 2); c.fillRect(h.x - 1, h.y + 4, 2, 2); c.globalAlpha = 1; }
    for (const t of fx.texts) { t.y -= 14 * dt; t.life -= dt; c.globalAlpha = clamp(t.life, 0, 1); c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#241f33'; c.strokeText(t.s, t.x, t.y); c.fillStyle = t.color; c.fillText(t.s, t.x, t.y); c.globalAlpha = 1; }
    for (const k of Object.keys(fx)) { const l = fx[k]; for (let i = l.length - 1; i >= 0; i--) if (l[i].life <= 0) l.splice(i, 1); }
  }
  let shade = null;
  function drawDark(night, dt) {
    const want = view.tool === 'torch' ? .78 : night ? .34 : 0;
    dark += (want - dark) * Math.min(1, dt * 4);
    if (dark < .02) return;
    if (view.tool === 'torch' && view.hold) {
      shade ||= document.createElement('canvas');
      if (shade.width !== Math.ceil(w.W) || shade.height !== Math.ceil(w.H)) { shade.width = Math.ceil(w.W); shade.height = Math.ceil(w.H); }
      const s = shade.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, w.W, w.H); s.fillStyle = `rgba(6,8,30,${dark})`; s.fillRect(0, 0, w.W, w.H);
      s.globalCompositeOperation = 'destination-out'; const gr = s.createRadialGradient(view.hold.x, view.hold.y, 14, view.hold.x, view.hold.y, 80); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = gr; s.fillRect(0, 0, w.W, w.H);
      c.drawImage(shade, 0, 0, w.W, w.H);
    } else { c.fillStyle = `rgba(6,8,30,${dark})`; c.fillRect(0, 0, w.W, w.H); }
  }
  function drawMossLayer() {
    for (const m of mossCells) {
      if (m.wipe <= 0) continue;
      const x = m.x * w.W, y = m.y * w.H;
      c.fillStyle = `rgba(74,120,48,${m.a * m.wipe})`;
      for (let yy = -m.r; yy <= m.r; yy += 4) { const half = Math.sqrt(m.r * m.r - yy * yy); c.fillRect(Math.round((x - half) / 4) * 4, Math.round((y + yy) / 4) * 4, Math.round(half / 2) * 4, 4); }
    }
  }
  function feedTick(a) {
    if (a.cmd && !a.cmd.food) return;
    const reach = f => (crawls(a.sp) ? f.y > w.bottom - a.hh * 1.6 - 8 : !BY_ID[a.sp].bottom || f.y > lowest(a, w));
    const p = fx.food.filter(f => !f.silly && !f.taken && reach(f)).sort((m, n) => Math.hypot(m.x - a.x, m.y - a.y) - Math.hypot(n.x - a.x, n.y - a.y))[0];
    if (!p) return;
    const mx = a.x + a.face * a.hw * .7;
    if (Math.hypot(p.x - mx, crawls(a.sp) ? 0 : p.y - a.y) < 16) {
      p.life = 0; p.taken = true; a.eat = .5; a.boosted = 3; a.cmd = null; sfx('chomp'); if (Math.random() < .35) hearts(a.x, a.y - a.hh);
      if (p.hand) { host.on('hand', a.id); emote(a, '♥'); }
    } else { a.cmd = { type: 'go', x: () => p.x - (p.x > a.x ? 1 : -1) * a.hw * .7, y: () => p.y, t: .25, stay: true, speed: 2.6, food: true }; }
  }
  function idle(dt) {
    if (view.follow) { view.followT += dt; if (view.followT >= 1) { view.followT -= 1; host.on('follow'); } }
    nextSilly -= dt;
    if (nextSilly > 0 || view.tool || view.arrange) return;
    nextSilly = R(18, 40);
    const free = w.fish.filter(a => playful(a.sp) && !a.cmd && !a.asleep);
    if (!free.length) return;
    const a = pickOne(free), list = SILLY.filter(s => s.n.includes(a.nature));
    pickOne(list.length ? list : SILLY).run(T, a);
  }

  // ---------- tay người chơi ----------
  const at = e => {
    const r = canvas.getBoundingClientRect();
    const turned = canvas.closest('.rot'); // khung đang quay 90 độ thì đổi trục ngón tay
    let x = (turned ? e.clientY - r.top : e.clientX - r.left) / zoom, y = (turned ? r.right - e.clientX : e.clientY - r.top) / zoom;
    if (view.follow) { const f = view.follow, k = 1.9; x = (x + clamp(f.x * k - w.W / 2, 0, w.W * (k - 1))) / k; y = (y + clamp(f.y * k - w.H / 2, 0, w.H * (k - 1))) / k; }
    return { x, y };
  };
  const fishAt = (x, y) => [...w.fish].reverse().find(a => Math.abs(x - a.x) < Math.max(16, a.hw * .8) && Math.abs(y - a.y) < Math.max(14, a.hh * .8));
  const decorAt = (x, y) => [...w.decor].reverse().find(o => Math.abs(x - o.x) < o.w * .42 && Math.abs(y - o.y) < o.h * .46);
  let ptr = null, taps = [], petT = 0;

  function react(a) {
    const [sym, snd, kind] = REACT[a.nature] || REACT.curious;
    emote(a, sym); sfx(snd);
    if (kind === 'flee') T.flee(a, a.x - a.face * 30, a.y + 20, .7);
    else if (kind === 'spin') T.spin(a);
    else T.still(a, 1.6);
    if (a.hearts >= 6 && Math.random() < .5) hearts(a.x, a.y - a.hh, 2);
  }
  function gather(x, y, secs = 2.5, filter = () => true) {
    w.fish.filter(a => playful(a.sp) && filter(a)).forEach((a, i) => { if (a.nature === 'lazy' && Math.random() < .5) return; const ang = i * 2.4; a.cmd = { type: 'go', x: x + Math.cos(ang) * (16 + i * 4), y: y + Math.sin(ang) * (12 + i * 2), t: secs + 1, linger: secs * .5 }; });
  }
  function knock(x, y) {
    sfx('knock'); ripple(x, y); ripple(x, y); host.on('knock');
    for (const a of w.fish.filter(f => playful(f.sp))) {
      const d = Math.hypot(a.x - x, a.y - y);
      if (a.nature === 'shy' && d < 170) { T.flee(a, x, y, .9); emote(a, '!'); }
      else if (d < 200 && Math.random() < .55 && !a.cmd) { a.cmd = { type: 'go', x: x + (a.x < x ? -1 : 1) * a.hw, y, t: 3.5, linger: 1 }; emote(a, '?', 1); }
    }
    const trained = w.fish.filter(a => a.tricks.includes('knock'));
    if (trained.length) { const a = pickOne(trained); T.go(a, x, y, { speed: 3.4, t: 4 }); a.cmd.linger = 1.5; emote(a, '♥'); host.on('call'); host.on('show'); }
  }
// mồi chìm dần tới đáy rồi nằm thêm vài giây mới tan
  const fallLife = (y, sink) => Math.max(0, w.bottom - y) / sink + 4;
  function feedDrop(x, y, n = 1, hand = false) {
    for (let i = 0; i < n; i++) {
      const fy = clamp(y + R(-4, 4), w.top, w.bottom), sink = R(38, 62);
      fx.food.push({ x: clamp(x + R(-16, 16) * (n > 1), 10, w.W - 10), y: fy, sink, life: hand ? 9 : fallLife(fy, sink), color: pickOne(['#ffb04a', '#ff7a5a', '#c8e86a']), hand });
    }
    ripple(x, y); sfx('plop');
  }
  // vẽ vòng: tổng góc quay của đường tay quanh tâm
  function loops(path) {
    if (path.length < 8) return null;
    const cx = path.reduce((n, p) => n + p.x, 0) / path.length, cy = path.reduce((n, p) => n + p.y, 0) / path.length;
    const r = path.reduce((n, p) => n + Math.hypot(p.x - cx, p.y - cy), 0) / path.length;
    let turn = 0;
    for (let i = 1; i < path.length; i++) { let d = Math.atan2(path[i].y - cy, path[i].x - cx) - Math.atan2(path[i - 1].y - cy, path[i - 1].x - cx); if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; turn += d; }
    return { cx, cy, r, turn: turn / TAU };
  }
  function dropTap(x, y) {
    const t = S.tanks[tid];
    for (let i = t.drops.length - 1; i >= 0; i--) { const p = dropPos(t.drops[i], i); if (Math.hypot(p.x - x, p.y - y) < 17) { sfx('shell'); hearts(p.x, p.y, 1); host.on('collect', i); return true; } }
    return false;
  }

  function down(e) {
    if (!S || e.button > 0) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
    const p = at(e);
    ptr = { x0: p.x, y0: p.y, t0: performance.now(), path: [p], moved: false, fish: fishAt(p.x, p.y), decor: null, long: false, strokes: 0 };
    view.hold = p;
    if (view.arrange) { const o = decorAt(p.x, p.y); ptr.decor = o || null; view.sel = o?.id || ''; host.on('select', view.sel); return; }
    if (dropTap(p.x, p.y)) { ptr.done = true; return; }
    if (!ptr.fish) ptr.decor = decorAt(p.x, p.y);
    if (view.tool === 'hand') { fx.food.push(ptr.food = { x: p.x, y: p.y, life: 30, hand: true }); sfx('plop'); return; }
    if (view.tool === 'torch') { sfx('d_pop'); return; }
    if (view.tool === 'feather' || view.tool === 'ball') { if (toys[0]) Object.assign(toys[0], { x: p.x, y: p.y, vx: 0, vy: 0 }); return; }
    // giữ yên: vuốt ve cá, hoặc thổi bong bóng ở đáy
    petT = setTimeout(() => {
      if (!ptr || ptr.moved) return;
      ptr.long = true;
      if (ptr.fish) { pet(ptr.fish); }
      else if (ptr.decor) { ptr.decor.anim = 1; decorSound(ptr.decor.d); ptr.rattle = setInterval(() => { if (ptr?.decor) { ptr.decor.anim = 1; bubble(ptr.decor.x, ptr.decor.y - ptr.decor.h * .4, 2); } }, 500); }
      else if (ptr.y0 > w.bottom - 40) { ptr.blow = setInterval(() => { if (ptr) { bubble(view.hold.x, view.hold.y, 3); sfx('bubble'); } }, 180); host.on('blow'); gather(ptr.x0, ptr.y0 - 40, 2, () => Math.random() < .4); }
      else { gather(ptr.x0, ptr.y0, 3, a => a.nature === 'curious' || a.nature === 'clingy'); }
    }, 420);
  }
  function pet(a) {
    const d = BY_ID[a.sp];
    hearts(a.x, a.y - a.hh, 3); sfx('purr');
    if (a.puff || d.shape === 'puffer') { T.still(a, 2, { puff: true }); emote(a, '😆'); sfx('d_giggle'); }
    else if (a.nature === 'shy' && a.hearts < 4) { T.flee(a, a.x - a.face * 20, a.y, .6); emote(a, '💧'); }
    else { T.still(a, 2.2, { tilt: a.hearts >= 6 ? -.25 : 0 }); emote(a, '♥'); }
    if (a.hearts >= 8) later(700, () => { if (T.alive(a)) { T.still(a, 1.6, { flipY: true }); sfx('d_giggle'); } });
    host.on('pet', a.id);
  }
  function move(e) {
    if (!ptr) return;
    const p = at(e), prev = ptr.path[ptr.path.length - 1];
    view.hold = p;
    if (Math.hypot(p.x - ptr.x0, p.y - ptr.y0) > 9) { if (!ptr.moved) clearTimeout(petT); ptr.moved = true; }
    if (Math.hypot(p.x - prev.x, p.y - prev.y) < 7) return;
    ptr.path.push(p); if (ptr.path.length > 90) ptr.path.shift();
    if (view.arrange) { if (ptr.decor) { ptr.decor.x = clamp(p.x, ptr.decor.w / 2, w.W - ptr.decor.w / 2); } return; }
    if (ptr.done) return;
    if (ptr.food) { ptr.food.x = p.x; ptr.food.y = p.y; return; }
    if (view.tool === 'torch') { for (const a of w.fish) if (Math.hypot(a.x - p.x, a.y - p.y) < 40) { if (a.asleep) host.on('torch'); else if (!a.cmd && a.nature !== 'shy') { a.cmd = { type: 'go', x: () => view.hold?.x ?? p.x, y: () => view.hold?.y ?? p.y, t: 1.5, stay: true, speed: 1.5 }; } } return; }
    if (view.tool === 'feather' || view.tool === 'ball') { const o = toys[0]; if (o) { o.vx = (p.x - prev.x) * 8; o.vy = (p.y - prev.y) * 8; o.x = p.x; o.y = p.y; host.on('toy'); } return; }
    if (view.tool === 'ring' || view.tool === 'mirror') { if (toys[0]) { toys[0].x = p.x; toys[0].y = p.y; } return; }
    if (mossCells.length) { rubMoss(p.x, p.y); return; }
    // vuốt ngang sát mặt nước: rắc mồi
    if (ptr.y0 < w.top + 36 && p.y < w.top + 50) { if (Math.abs(p.x - (ptr.lastFeed ?? ptr.x0)) > 26) { ptr.lastFeed = p.x; feedDrop(p.x, w.top + 8); ptr.fed = true; } return; }
    if (ptr.fish) { // vuốt chậm trên cá: ru ngủ, chải vảy; kéo xa: dắt đi dạo
      const a = ptr.fish;
      if (Math.hypot(p.x - a.x, p.y - a.y) < a.hw) { ptr.strokes++; if (ptr.strokes % 6 === 0) { fx.trail.push({ x: p.x, y: p.y, vx: 0, vy: -10, life: 1, max: 1, kind: 'star', color: '#fff' }); sfx('shell'); }
        if (ptr.strokes === 14 && performance.now() - ptr.t0 > 1800) { T.still(a, 6, { tilt: .3 * a.face }); emote(a, 'z', 5); sfx('yawn'); host.on('pet', a.id); } return; }
      if (a.hearts >= 3 || a.tricks.includes('finger')) { a.cmd = { type: 'go', x: () => view.hold?.x ?? p.x, y: () => view.hold?.y ?? p.y, t: 1.2, stay: true, speed: 1.8 }; if (a.tricks.includes('finger') && !ptr.shown) { ptr.shown = true; host.on('show'); } }
      return;
    }
    if (ptr.decor) return;
    const school = w.fish.filter(a => a.nature !== 'lazy' && a.nature !== 'shy');
    school.forEach((a, i) => { a.cmd = { type: 'go', x: () => (view.hold?.x ?? p.x) - Math.cos(i) * 18 * (i % 4), y: () => (view.hold?.y ?? p.y) + Math.sin(i * 2) * 14 * (i % 3), t: .9, stay: true, speed: 1.8 }; });
  }
  function up() {
    if (!ptr) return;
    const q = ptr; ptr = null;
    clearTimeout(petT); clearInterval(q.blow); clearInterval(q.rattle);
    const last_ = view.hold || { x: q.x0, y: q.y0 };
    if (view.tool !== 'torch') view.hold = null;
    if (view.arrange) { if (q.decor && q.moved) { sfx('place'); sand(q.decor.x, w.bottom); host.on('moveDecor', q.decor.id, q.decor.x / w.W); } return; }
    if (q.done) return;
    if (q.food) { q.food.drop = true; q.food.life = fallLife(q.food.y, 45); return; } // buông tay: viên mồi chìm xuống
    if (view.tool && view.tool !== 'net' && view.tool !== 'magnify' && view.tool !== 'hat' && view.tool !== 'call') { if (view.tool === 'ball') host.on('ball'); if (!q.moved && view.tool !== 'torch' && toys[0]) { toys[0].x = q.x0; toys[0].y = q.y0; sfx('d_pop'); } return; }
    if (q.fed) { host.on('scatter'); return; }
    if (q.long) {
      // trốn tìm: che ngón tay một lúc rồi nhả, mấy con tò mò giật mình "ú òa"
      if (!q.fish && !q.decor && !q.blow) { sfx('happy'); for (const a of w.fish.filter(f => f.nature === 'curious' || f.nature === 'clingy')) { a.cmd = null; T.spin(a); emote(a, '!'); } }
      return;
    }
    // dắt một con tới chỗ con khác: hai con chào nhau
    const pal = q.moved && q.fish && w.fish.find(a => a !== q.fish && Math.hypot(a.x - last_.x, a.y - last_.y) < a.hw + 10);
    if (pal) { const me = q.fish; T.still(me, 1.8, { face: pal.x > me.x ? 1 : -1 }); T.still(pal, 1.8, { face: me.x > pal.x ? 1 : -1 }); emote(me, '♥', 1.8); emote(pal, '♪', 1.8); sfx('happy'); return; }
    if (q.moved) {
      const l = loops(q.path);
      if (l && Math.abs(l.turn) > .85 && l.r > 26) {
        if (l.r < 70 && Math.abs(l.turn) > 1.7) { sfx('d_whoosh'); host.on('stir'); w.fish.filter(a => playful(a.sp)).forEach((a, i) => { a.cmd = { type: 'spin', t: 1.4, dur: 1.4, turns: 1 }; a.vx = Math.cos(i + l.cx) * 90; }); for (let i = 0; i < 40; i++) fx.trail.push({ x: l.cx + Math.cos(i / 6) * i * 1.6, y: l.cy + Math.sin(i / 6) * i, vx: -Math.sin(i / 6) * 40, vy: Math.cos(i / 6) * 40, life: 1.2, max: 1.2, kind: 'bubble', color: '#e8fbff' }); }
        else { sfx('happy'); host.on('circle'); const dir = Math.sign(l.turn); w.fish.filter(a => playful(a.sp)).forEach((a, i, all) => { const off = i / all.length * TAU, t0 = w.t; a.cmd = { type: 'go', x: () => l.cx + Math.cos(off + (w.t - t0) * 1.6 * dir) * l.r, y: () => l.cy + Math.sin(off + (w.t - t0) * 1.6 * dir) * l.r * .7, t: 5, stay: true, speed: 2.4 }; }); }
      } else if (q.fish && Math.hypot(last_.x - q.x0, last_.y - q.y0) > 50 && performance.now() - q.t0 < 350) { T.flee(q.fish, q.x0, q.y0, .8); emote(q.fish, '!'); sfx('tail'); }
      return;
    }
    tap(q.x0, q.y0, q.fish, q.decor);
  }
  function tap(x, y, a, o) {
    const now = performance.now();
    taps = taps.filter(t => now - t.t < 650); taps.push({ t: now, x, y, a });
    if (view.tool === 'net') { if (a) { sfx('d_splash'); host.on('net', a.id); } return; }
    if (view.tool === 'call') return;
    if (view.tool === 'magnify') { if (a) { view.follow = view.follow === a ? null : a; view.followT = 0; sfx('d_ding'); host.on('card_peek', a.id); } else view.follow = null; return; }
    if (view.tool === 'hat') { if (a) { const list = ['', 'cap', 'leaf', 'glasses']; a.hat = list[(list.indexOf(a.hat || '') + 1) % list.length]; sfx('d_pop'); emote(a, '✨'); } return; }
    if (a) {
      const same = taps.filter(t => t.a === a).length;
      if (same >= 2) { taps = []; T.spin(a, 1); sfx('happy'); emote(a, '♪'); host.on('flip'); return; }
      if (a.asleep) { setBehaviour(a, 'wave'); sfx('huh'); emote(a, '!'); return; }
      if (a.cmd?.type === 'still' && a.cmd.puff) { a.cmd = null; a.puff = false; sfx('d_pop'); hearts(a.x, a.y, 2); emote(a, '♥'); return; } // dỗ cá đang dỗi
      if (a.hearts >= 5 && x > a.x + a.face * a.hw * .2 === a.face > 0 && y > a.y + a.hh * .2) { sfx('d_clam'); emote(a, '🙌'); T.still(a, .9, { tilt: -.4 * a.face }); return; } // đập tay với vây
      react(a); host.on('card', a.id); return;
    }
    if (o) { playDecor(o); return; }
    const near = taps.filter(t => !t.a && Math.hypot(t.x - x, t.y - y) < 60).length;
    if (near >= 3) { taps = []; sfx('clap'); host.on('clap'); gather(x, y, 3); return; }
    if (near === 2) { sfx('knock'); ripple(x, y); for (const f of w.fish) { T.still(f, 1.6, { face: x > f.x ? 1 : -1 }); emote(f, '👀', 1.4); } return; }
    knock(x, y);
  }
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const ro = new ResizeObserver(() => { resize(); if (S) buildMoss(); }); ro.observe(canvas);
  raf = requestAnimationFrame(frame);

  const byId = id => w.fish.find(a => a.id === id);
  return {
    setTank, byId, view, world: w,
    greet() { w.fish.filter(a => a.hearts >= 4 && !a.cmd).forEach((a, i) => { T.go(a, w.W * .5 + Math.cos(i * 2.4) * (30 + i * 12), w.H * .5 + Math.sin(i * 2.4) * (20 + i * 6), { speed: 2.4, t: 4 }); a.cmd.linger = 1.2; emote(a, '♥', 1.6); }); },
    refresh(state) { if (state.cur && state.cur !== tid) return setTank(state, state.cur); S = state; syncFish(); layoutDecor(); buildMoss(); bg = null; },
    setTool(tool) {
      view.tool = view.tool === tool ? '' : tool; view.follow = null; toys.length = 0;
      const k = view.tool;
      if (k === 'ball' || k === 'ring' || k === 'mirror' || k === 'feather') toys.push({ k, x: w.W / 2, y: w.H * .4, vx: k === 'ball' ? 40 : 0, vy: 0 });
      if (k) sfx('place');
      return view.tool;
    },
    setArrange(v) { view.arrange = v; view.sel = ''; view.tool = ''; toys.length = 0; },
    feed(foodId) { sfx('plop'); const n = clamp(w.fish.length + 3, 6, 22); for (let i = 0; i < n; i++) later(i * 60, () => feedDrop(R(w.W * .15, w.W * .85), w.top + 8, 1)); if (foodId !== 'flake') later(300, () => sfx('d_splash')); },
    whistle() { sfx('whistle'); host.on('whistle'); gather(w.W / 2, w.H * .35, 3); },
    callName(id) { const a = byId(id); if (!a) return; sfx('whistle'); later(250, () => { T.go(a, w.W / 2, w.H / 2, { speed: 3 }); a.cmd.linger = 2; a.big = 1.2; emote(a, '♥', 2.5); sfx('happy'); later(3000, () => { a.big = 1; }); }); if (a.tricks.includes('knock')) host.on('call'); },
    celebrate(ids) { for (const id of ids) { const a = byId(id); if (a) { T.spin(a, 1.2, 2); hearts(a.x, a.y - a.hh, 3); emote(a, '★'); } } },
    showTrick(id, trick) {
      const a = byId(id); if (!a) return;
      a.showT = 8; // trò là kĩ năng đặc biệt: đang diễn thì ốc, cua cũng xoay, nhảy được
      const cx = w.W / 2, cy = w.H * .45;
      T.go(a, cx, cy, { speed: 3, arrive: () => {
        sfx('trick'); host.on('show');
        if (trick === 'spin') T.spin(a, 1.6, 3);
        else if (trick === 'bubble') { T.still(a, 2); for (let i = 0; i < 8; i++) later(i * 160, () => bubble(a.x + a.face * a.hw, a.y, 2)); }
        else if (trick === 'jump') T.go(a, a.x + a.face * 40, w.top, { speed: 5, arrive: () => { sfx('d_splash'); ripple(a.x, w.top); bubble(a.x, w.top + 10, 8); T.spin(a, 1); } });
        else if (trick === 'wipe') { T.go(a, 20, cy, { speed: 2, arrive: () => { sfx('squeak'); emote(a, '✨'); } }); }
        else if (trick === 'sleep') { T.still(a, 3, { flipY: true }); emote(a, 'z', 3); sfx('yawn'); }
        else if (trick === 'treasure') T.go(a, a.x, w.bottom, { arrive: () => { sand(a.x, w.bottom, 16); sfx('d_chest'); host.on('dig', a.id); } });
        else if (trick === 'flip') { T.spin(a, 2, 4); for (let i = 0; i < 24; i++) fx.trail.push({ x: cx + Math.cos(i / 4) * 40, y: cy + Math.sin(i / 4) * 40, vx: Math.cos(i / 4) * 30, vy: Math.sin(i / 4) * 30, life: 1.4, max: 1.4, kind: 'star', color: '#ffe98a' }); }
        else if (trick === 'lead') { w.fish.filter(f => f !== a).forEach((f, i) => { f.cmd = { type: 'go', x: () => a.x - a.face * (40 + i * 24), y: () => a.y + Math.sin(w.t * 3 + i) * 10, t: 5, stay: true, speed: 2.2 }; }); T.go(a, w.W * .85, cy, { speed: 1.4, t: 5 }); }
        else if (trick === 'finger') emote(a, '👆', 2);
        else { emote(a, '♥'); T.still(a, 1.5); }
      } });
    },
    text, hearts, bubbleAt: bubble, flashNow: () => { flash = .8; },
    celebrateAll() { for (let i = 0; i < 60; i++) fx.trail.push({ x: R(0, w.W), y: R(-10, w.H * .5), vx: R(-12, 12), vy: R(14, 50), life: R(1.4, 3), max: 3, kind: pickOne(['star', 'petal', 'heart', 'note']), color: pickOne(['#ffd84d', '#ff9bc1', '#8ad8ff', '#a8f08a']), k: Math.random() * 6 }); },
    // ảnh chụp: canvas đang vẽ + khung đã chọn
    snapshot(style) {
      const out = document.createElement('canvas'), pad = style === 'none' ? 0 : Math.round(canvas.width * .03), bottom = style === 'polaroid' ? pad * 3 : 0;
      out.width = canvas.width + pad * 2; out.height = canvas.height + pad * 2 + bottom;
      const g = out.getContext('2d');
      g.fillStyle = { polaroid: '#fbf7ee', gold: '#e8b83c', sea: '#1a5aa8', none: '#000' }[style] || '#fff'; g.fillRect(0, 0, out.width, out.height);
      g.drawImage(canvas, pad, pad);
      if (style === 'polaroid') { g.fillStyle = '#241f33'; g.font = `bold ${Math.round(pad * 1.2)}px system-ui`; g.textAlign = 'center'; g.fillText(`AQUA · ${C.TANK[tid].name} · ${host.env().day.split('-').reverse().join('/')}`, out.width / 2, canvas.height + pad + bottom * .75); }
      if (style === 'gold' || style === 'sea') { g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, pad / 5); g.strokeRect(pad / 2, pad / 2, out.width - pad, out.height - pad); }
      return out;
    },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); timers.forEach(clearTimeout); clearTimeout(petT); clearInterval(ptr?.blow); clearInterval(ptr?.rattle); ptr = null; },
  };
}
