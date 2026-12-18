// Combo: đếm số câu trả lời đúng liên tiếp. Từ 3 câu có huy hiệu lửa nhỏ; mốc 5, 10, 20, 30, 50 có cảnh riêng.
// Chỉ là lớp hình đè lên (không chặn bấm), vẽ bằng mã. Tắt "Hiệu ứng chuyển động" thì chỉ còn huy hiệu đứng yên.
// Không lưu gì: sai một câu, hoặc nghỉ quá 10 phút, thì đếm lại từ đầu.
import * as sfx from './sfx.js';
import * as store from './store.js';
import { bus } from './util.js';

const IDLE = 10 * 60000;
export const TIERS = [5, 10, 20, 30, 50, 200, 500];
const NAMES = { 5: 'Nóng máy!', 10: 'Bùng lửa!', 20: 'Cháy rực!', 30: 'Pháo hoa!', 50: 'Huyền thoại!', 200: 'Lửa băng!', 500: 'Dải ngân hà!' };
// mốc đổi nhạc Combo: 10, 30, 50, 100, 200, 500; sau 500 thì cứ mỗi 100 câu
export const MUSIC_AT = [10, 30, 50, 100, 200, 500];
export const musicAt = k => MUSIC_AT.includes(k) || (k > 500 && k % 100 === 0);
let n = 0, before = 0, last = 0;
let badge = null, layer = null, raf = 0, hideT = 0;

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const host = () => document.querySelector('dialog[open]') || document.body;
export const count = () => n;
// combo cao nhất từng đạt (kỷ lục cá nhân, đồng bộ giữa các máy)
export const best = () => store.get('prefs', 'records')?.combo || 0;
// mốc cảnh ứng với số câu: 5, 10, 20, 30, 50, 200, 500; sau đó bội của 500 diễn cảnh 500, bội của 200 diễn cảnh 200, bội của 50 diễn cảnh 50
export const tierAt = k => (TIERS.includes(k) ? k : k > 500 && k % 500 === 0 ? 500 : k > 200 && k % 200 === 0 ? 200 : k > 50 && k % 50 === 0 ? 50 : 0);

export function hit(ok) {
  const now = Date.now();
  if (now - last > IDLE) n = 0;
  last = now;
  if (!ok) { before = n; n = 0; drop(); neon(); return; }
  before = 0; n++;
  if (n >= 3 && n > best()) store.put('prefs', 'records', { combo: n });
  if (n < 3) return;
  show();
  const tier = tierAt(n);
  if (tier) play(tier);
  neon();
  if (NEON.some(([k]) => k === n)) jolt();
  if (musicAt(n)) bus.emit('combo-music'); // mốc 10, 30, 50, 100, 200, 500 (rồi mỗi 100): đổi ngay sang một bài trong Nhạc Combo
}

// ---------- viền neon quanh màn hình: 15 xanh ngọc, 30 xanh lá, 50 vàng, 100 hồng, 150 cầu vồng, 200 lửa trắng xanh, 500 dải ngân hà ----------
export const NEON = [[15, '#2fe9ff'], [30, '#5dff6a'], [50, '#ffd930'], [100, '#ff3df2'], [150, 'rainbow'], [200, 'fire'], [500, 'galaxy']];
let frame = null, frameT = 0;
function neon() {
  clearTimeout(frameT);
  const lv = NEON.filter(([k]) => n >= k).pop();
  if (!lv) { if (frame) { const old = frame; frame = null; old.classList.add('out'); setTimeout(() => old.remove(), 450); } return; }
  if (!frame) {
    frame = document.createElement('div'); frame.className = 'combo-neon'; frame.setAttribute('aria-hidden', 'true');
    frame.innerHTML = '<b></b><b></b><b></b><b></b>' + Array.from({ length: 18 }, (_, i) => {
      const p = (i * 53) % 100, side = i % 4, at = side === 0 ? `left:${p}%;top:2px` : side === 1 ? `left:${p}%;bottom:2px` : side === 2 ? `top:${p}%;left:2px` : `top:${p}%;right:2px`;
      return `<i data-s="${side}" style="${at};animation-delay:${(i % 6) * 0.17}s"></i>`;
    }).join('');
  }
  const kind = ['rainbow', 'fire', 'galaxy'].includes(lv[1]) ? lv[1] : ''; // viền nhiều lớp (có dải chạy) dùng chung data-rainbow, riêng từng kiểu qua data-kind
  frame.dataset.rainbow = kind ? '1' : '';
  frame.dataset.kind = kind;
  frame.style.setProperty('--nc', kind === 'fire' ? '#9be7ff' : kind === 'galaxy' ? '#a98bff' : kind ? '#ffffff' : lv[1]);
  if (frame.parentNode !== host()) host().appendChild(frame);
  frameT = setTimeout(() => { frame?.remove(); frame = null; }, IDLE);
}
const hideNeon = () => { clearTimeout(frameT); frame?.remove(); frame = null; };
bus.on('show', hideNeon); // rời mục đang làm: cất viền (làm tiếp thì viền hiện lại)
// đạt mốc màu: rung nhẹ điện thoại và giật nhẹ khung đang làm
function jolt() {
  try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(35); } catch { /* máy không hỗ trợ */ }
  if (off()) return;
  const d = document.querySelector('dialog[open]'), target = d || document.querySelector('.view.active');
  target?.animate([0, -7, 6, -5, 4, -2, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 3 : -2}px)` })), { duration: 420, easing: 'ease-out' });
  frame?.animate([{ opacity: 1, filter: 'brightness(2.2)' }, { opacity: 1, filter: 'brightness(1)' }], { duration: 600 });
}
// "Tính là đúng": câu vừa bị chấm sai được công nhận, nối lại chuỗi cũ
export function undoMiss() { const k = before; before = 0; n = k; hit(true); }

function show() {
  clearTimeout(hideT);
  if (!badge) { badge = document.createElement('div'); badge.className = 'combo-badge'; badge.setAttribute('role', 'status'); }
  const lv = n >= 500 ? 7 : n >= 200 ? 6 : n >= 50 ? 5 : n >= 30 ? 4 : n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0;
  badge.dataset.lv = lv;
  badge.innerHTML = `<span class="gt">🔥 ${n}</span><small>combo</small>`;
  host().appendChild(badge);
  badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
  hideT = setTimeout(() => badge?.remove(), 6000);
}
function drop() {
  cancelAnimationFrame(raf); layer?.remove(); layer = null;
  if (!badge?.isConnected) return;
  clearTimeout(hideT); badge.dataset.lv = 'x'; badge.innerHTML = '<span class="gt">💨</span>';
  hideT = setTimeout(() => badge?.remove(), 900);
}

// ---------- cảnh theo mốc ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const HOT = ['#fff3b0', '#ffd84d', '#ff8f3a', '#e8454d'];
const RAIN = ['#ff5a5f', '#ff9f43', '#ffd84d', '#5fd068', '#5ab4ff', '#a98bff', '#ff8fc0'];
const star = (g, x, y, s, c) => { g.fillStyle = c; g.fillRect(x - s / 2, y - s * 1.5, s, s * 3); g.fillRect(x - s * 1.5, y - s / 2, s * 3, s); };
// ngọn lửa pixel: các hàng ô vuông thu dần lên trên, ngọn lắc lư
function flame(g, x, y, w, h, t, cols) {
  const s = Math.max(3, Math.round(w / 8));
  for (let r = 0; r * s < h; r++) {
    const p = r * s / h, ww = w * (1 - p) * (0.8 + 0.2 * Math.sin(t * 14 + r + x)), cx = x + Math.sin(t * 9 + r * 0.7 + x) * s * p * 2;
    g.fillStyle = cols[3]; g.fillRect(cx - ww / 2, y - r * s, ww, s);
    if (ww > s * 2) { g.fillStyle = cols[2]; g.fillRect(cx - ww * 0.34, y - r * s, ww * 0.68, s); }
    if (p < 0.6) { g.fillStyle = cols[1]; g.fillRect(cx - ww * 0.2, y - r * s, ww * 0.4, s); }
    if (p < 0.3) { g.fillStyle = cols[0]; g.fillRect(cx - ww * 0.1, y - r * s, ww * 0.2, s); }
  }
}
function burst(g, x, y, p, R, col) {
  if (p <= 0 || p >= 1) return;
  g.globalAlpha = 1 - p * p;
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, r = R * (0.15 + p * (i % 2 ? 0.7 : 1)); g.fillStyle = col; g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r + p * p * 40, 6, 6); }
  g.globalAlpha = 1;
}

// mỗi cảnh: (g, W, H, t) với t tính bằng giây; ms = thời lượng
const SCENES = {
  5: { ms: 1400, draw(g, W, H, t) { // tia lửa bắn ra quanh chữ
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, r = t * (150 + (i % 5) * 35); star(g, W / 2 + Math.cos(a) * r, H * 0.38 + Math.sin(a) * r, 5, HOT[i % 4]); }
  } },
  10: { ms: 1900, draw(g, W, H, t) { // hai cột lửa bùng ở hai góc
    const k = Math.min(1, t * 3);
    flame(g, W * 0.1, H, Math.min(110, W * 0.2), H * 0.34 * k, t, HOT); flame(g, W * 0.9, H, Math.min(110, W * 0.2), H * 0.34 * k, t + 1, HOT);
    for (let i = 0; i < 26; i++) { const p = (t * 0.9 + i * 0.137) % 1, side = i % 2 ? 0.1 : 0.9; star(g, W * side + Math.sin(i * 7) * 50, H - p * H * 0.6, 4, HOT[i % 3]); }
  } },
  20: { ms: 2300, draw(g, W, H, t) { // tường lửa cuộn lên từ đáy màn hình
    const k = Math.min(1, t * 2.2), n20 = Math.ceil(W / 54);
    for (let i = 0; i <= n20; i++) flame(g, i * W / n20, H, 76, H * (0.16 + 0.12 * Math.abs(Math.sin(i * 2.7 + t * 3))) * k, t + i, HOT);
    for (let i = 0; i < 40; i++) { const p = (t * 0.7 + i * 0.083) % 1; star(g, (i * 97) % W + Math.sin(t * 4 + i) * 12, H * (1 - p), 3, HOT[i % 3]); }
  } },
  30: { ms: 2600, draw(g, W, H, t) { // lửa xanh tím và pháo hoa
    const cold = ['#ffffff', '#9be7ff', '#5a8cff', '#7a4dd8'], m = Math.ceil(W / 80);
    for (let i = 0; i <= m; i++) flame(g, i * W / m, H, 70, H * 0.14 * Math.min(1, t * 2.2), t + i, cold);
    for (let i = 0; i < 7; i++) burst(g, W * (0.12 + ((i * 0.37) % 0.78)), H * (0.14 + ((i * 0.23) % 0.34)), (t - i * 0.24) / 0.9, Math.min(120, W * 0.22), RAIN[i % 7]);
  } },
  50: { ms: 3600, draw(g, W, H, t) { // phượng hoàng cầu vồng bay ngang, sao rơi, pháo hoa
    for (let i = 0; i < 60; i++) { const y = (rain50[i].y + t * rain50[i].v) % H; star(g, rain50[i].x * W, y, 3, RAIN[i % 7]); }
    for (let i = 0; i < 8; i++) burst(g, W * (0.1 + ((i * 0.41) % 0.82)), H * (0.1 + ((i * 0.29) % 0.5)), (t - 0.2 - i * 0.3) / 1, Math.min(150, W * 0.28), RAIN[(i * 3) % 7]);
    const p = Math.min(1.1, t / 2.8), x = -140 + p * (W + 280), y = H * 0.62 - Math.sin(p * Math.PI) * H * 0.22, flap = Math.sin(t * 13);
    for (let i = 0; i < 7; i++) { g.fillStyle = RAIN[i]; for (let k = 0; k < 14; k++) g.fillRect(x - 30 - k * 14, y - 24 + i * 8 + Math.sin(t * 8 + k * 0.6) * k * 1.4, 14, 8); } // đuôi 7 màu
    for (let k = 0; k < 6; k++) { g.fillStyle = HOT[k % 4]; g.fillRect(x - 18 - k * 9, y - 16 - k * 11 * flap - k * 4, 26, 11); g.fillRect(x - 18 - k * 9, y + 6 + k * 11 * flap + k * 4, 26, 11); } // hai cánh
    g.fillStyle = '#ff8f3a'; g.fillRect(x - 34, y - 12, 58, 26); g.fillStyle = '#ffd84d'; g.fillRect(x + 14, y - 26, 30, 28); g.fillRect(x - 14, y - 4, 34, 12);
    g.fillStyle = '#2d1f47'; g.fillRect(x + 30, y - 18, 6, 6); g.fillStyle = '#e8454d'; g.fillRect(x + 44, y - 12, 14, 8); g.fillRect(x + 16, y - 38, 8, 12); g.fillRect(x + 28, y - 34, 8, 8);
  } },
  200: { ms: 3400, draw(g, W, H, t) { // tường lửa trắng xanh, tia lửa bắn ra khắp màn hình
    const cold = ['#ffffff', '#d4f4ff', '#6db7ff', '#2f5fe0'], k = Math.min(1, t * 2.4), m = Math.ceil(W / 46);
    for (let i = 0; i <= m; i++) flame(g, i * W / m, H, 66, H * (0.2 + 0.16 * Math.abs(Math.sin(i * 2.3 + t * 3.4))) * k, t + i, cold);
    for (const s of spark200) { // tia lửa: bắn từ đáy lên rồi rơi, kéo đuôi sáng
      const u = t - s.t0; if (u < 0 || u > 1.6) continue;
      const x = s.x * W + s.vx * u * 60, y = H * 0.95 - s.vy * u * 90 + 300 * u * u;
      g.globalAlpha = Math.max(0, 1 - u / 1.6); star(g, x, y, s.sz, s.c);
      g.globalAlpha *= 0.45; star(g, x - s.vx * 6, y + s.vy * 8, s.sz * 0.7, '#9be7ff');
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) burst(g, W * (0.15 + ((i * 0.31) % 0.7)), H * (0.12 + ((i * 0.19) % 0.3)), (t - 0.3 - i * 0.35) / 1, Math.min(130, W * 0.24), cold[i % 3]);
  } },
  500: { ms: 5400, draw(g, W, H, t) { // dải ngân hà: trời tối phủ cả màn hình, thiên hà xoáy, sao băng, pháo hoa nhiều màu
    const k = Math.min(1, t * 1.6), cx = W / 2, cy = H * 0.46, R = Math.min(W, H * 1.5) * 0.55;
    g.fillStyle = `rgba(6, 3, 28, ${0.62 * k})`; g.fillRect(0, 0, W, H);
    for (const s of stars500) { g.globalAlpha = k * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + s.p))); g.fillStyle = '#fff'; g.fillRect(s.x * W, s.y * H, s.z, s.z); }
    g.globalAlpha = 1;
    const core = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); core.addColorStop(0, `rgba(255, 244, 214, ${0.9 * k})`); core.addColorStop(0.35, `rgba(169, 139, 255, ${0.5 * k})`); core.addColorStop(1, 'rgba(60, 20, 140, 0)');
    g.fillStyle = core; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const COL = ['#ffffff', '#ffe9a8', '#ff9ad1', '#a98bff', '#5ab4ff'];
    for (let i = 0; i < 600; i++) { // 3 nhánh xoắn, quay chậm
      const f = i / 600, arm = i % 3, r = f * R, a = arm * 2.094 + f * 5.6 + t * 0.55, j = ((i * 37) % 17 - 8) * (0.5 + f * 2.2);
      g.globalAlpha = k * (1 - f * 0.55); g.fillStyle = COL[Math.min(4, Math.floor(f * 5.2))];
      const sz = f < 0.25 ? 5 : 4; g.fillRect(cx + Math.cos(a) * r + j, cy + Math.sin(a) * r * 0.5 + j * 0.5, sz, sz);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { // sao băng
      const u = (t - 0.5 - i * 0.7) / 0.9; if (u < 0 || u > 1) continue;
      const x = W * (0.05 + ((i * 0.37) % 0.6)) + u * W * 0.4, y = H * (0.05 + ((i * 0.23) % 0.35)) + u * H * 0.3;
      for (let q = 0; q < 12; q++) { g.globalAlpha = (1 - u) * (1 - q / 12); g.fillStyle = q ? '#9be7ff' : '#fff'; g.fillRect(x - q * 9, y - q * 6, 6, 6); }
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 9; i++) burst(g, W * (0.08 + ((i * 0.43) % 0.84)), H * (0.08 + ((i * 0.27) % 0.5)), (t - 0.6 - i * 0.42) / 1.1, Math.min(170, W * 0.3), RAIN[(i * 2) % 7]);
  } },
};
const rain50 = Array.from({ length: 60 }, () => ({ x: Math.random(), y: rnd(0, 900), v: rnd(120, 320) }));
const spark200 = Array.from({ length: 90 }, () => ({ t0: rnd(0, 1.8), x: rnd(0.05, 0.95), vx: rnd(-2, 2), vy: rnd(2, 6.5), sz: Math.random() < 0.3 ? 5 : 3, c: ['#ffffff', '#d4f4ff', '#9be7ff'][Math.floor(rnd(0, 3))] }));
const stars500 = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() < 0.2 ? 3 : 2, p: rnd(0, 6.3) }));

export function play(tier) {
  const sc = SCENES[tier];
  if (!sc || document.hidden) return;
  sfx.play('reward');
  if (tier >= 200) sfx.fx('combo_' + tier); // tiếng ngân dài riêng cho hai mức lớn
  cancelAnimationFrame(raf); layer?.remove();
  layer = document.createElement('div');
  layer.className = 'combo-fx'; layer.dataset.tier = tier;
  layer.innerHTML = `<canvas aria-hidden="true"></canvas><div class="combo-word"><b class="gt">×${n || tier}</b><span>${NAMES[tier]}</span></div>`;
  host().appendChild(layer);
  const el = layer, still = off(), cv = el.querySelector('canvas');
  const W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext('2d');
  const end = () => { el.remove(); if (layer === el) layer = null; };
  if (still) { cv.remove(); setTimeout(end, 1500); return; }
  const t0 = performance.now();
  const frame = now => {
    if (layer !== el) return;
    const ms = now - t0;
    if (ms >= sc.ms) { end(); return; }
    g.clearRect(0, 0, W, H);
    el.style.opacity = ms > sc.ms - 350 ? String((sc.ms - ms) / 350) : '1';
    sc.draw(g, W, H, ms / 1000);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  setTimeout(end, sc.ms + 500); // phòng khi khung hình bị tạm dừng
}
