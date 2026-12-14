// Khung chòm sao của Thói quen hằng ngày: mỗi tổng số việc một hình, mỗi việc một ngôi sao; xong hết thì hình sáng lên.
// Không có chữ trong khung. Trạng thái giữ ở đây vì trang Nhiệm vụ vẽ lại canvas sau mỗi lần tick.
import { onScreen } from './util.js';
import * as sfx from './sfx.js';

// hộp 100×100, nhiều nét thì tách mảng; chỉ nét đầu được tô màu khi xong
export const FIGS = {
  5: ['#4aa3ff', '6,46 96,8 62,92 48,62 6,46', '48,62 96,8'],
  6: ['#4fb8a8', '26,10 74,10 94,36 50,94 6,36 26,10', '6,36 94,36'],
  7: ['#e8a82c', '50,8 68,16 74,34 78,62 92,76 8,76 22,62 26,34 32,16 50,8', '42,80 46,90 54,90 58,80'],
  8: ['#4aa3ff', '96,50 88,43 62,43 42,12 32,12 43,43 22,43 12,30 5,30 10,50 5,70 12,70 22,57 43,57 32,88 42,88 62,57 88,57 96,50'],
  9: ['#e4604a', '50,8 94,46 80,46 80,92 58,92 58,66 42,66 42,92 20,92 20,46 6,46 50,8'],
  10: ['#8a7ae0', '14,42 72,42 68,74 58,86 28,86 18,74 14,42', '72,48 88,48 92,58 86,68 70,70', '6,94 80,94', '30,32 36,22 30,12 34,4', '50,32 56,22 50,12 54,4'],
  11: ['#3f7fc4', '6,54 12,38 30,30 52,32 68,46 80,48 84,32 74,18 88,26 98,16 96,34 92,50 84,64 66,76 36,78 16,70 6,54'],
  12: ['#d8503f', '50,4 64,22 66,46 66,62 84,82 66,78 62,86 56,82 50,96 44,82 38,86 34,78 16,82 34,62 34,46 36,22 50,4'],
  13: ['#e8953c', '22,8 38,26 62,26 78,8 82,42 76,62 62,72 70,94 30,94 38,72 24,62 18,42 22,8'],
  14: ['#e8a82c', '10,82 6,24 30,48 50,10 70,48 94,24 90,82 10,82 12,68 88,68'],
  15: ['#4fb8a8', '52,6 84,60 52,60 52,6 46,18 18,60 46,60 46,18 46,68 6,68 22,90 78,90 94,68 46,68'],
  16: ['#4fa85a', '50,4 70,28 60,28 78,52 66,52 90,78 56,78 56,96 44,96 44,78 10,78 34,52 22,52 40,28 30,28 50,4'],
  17: ['#c4493c', '6,44 14,22 32,9 50,6 68,9 86,22 94,44 80,36 66,44 50,36 34,44 20,36 6,44 50,92 34,44 50,92 66,44 50,92 94,44'],
  18: ['#e8607f', '50,92 26,72 10,54 6,36 12,20 26,12 40,16 50,30 60,16 74,12 88,20 94,36 90,54 74,72 50,92'],
  19: ['#8a7ae0', '6,50 18,32 38,22 60,28 76,42 94,22 90,50 94,78 76,58 60,72 38,78 18,68 6,50 24,44 28,48 24,52 24,44'],
  20: ['#ffc94d', '50,4 61,36 96,36 68,58 79,94 50,72 21,94 32,58 4,36 39,36 50,4'],
};
export const figKey = n => Math.max(5, Math.min(20, Math.round(n)));

let k = 0, n = 0, v = 0, D = 0, T = 0, raf = 0, last = 0, seen = false, meteors = [], bits = [];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isDone = (kk, nn) => nn > 0 && kk >= nn;
export const state = () => ({ k, n, D });

// Gọi sau mỗi lần trang vẽ lại. Chỉ ăn mừng khi vừa tick đủ; mở lại trang lúc đã đủ thì hiện hình sáng sẵn.
export function mount(cv, done, total) {
  const fresh = seen && total === n && done === k + 1 && isDone(done, total);
  if (!seen || total !== n) v = done;
  if (!isDone(done, total)) { D = 0; meteors = []; bits = []; } else if (!isDone(k, n) || !seen) D = fresh ? 1 : 1000;
  k = done; n = total; seen = true;
  if (!cv) return;
  if (fresh) { setTimeout(() => sfx.fx('habsky'), 250); setTimeout(reveal, 250); }
  start();
}
// chỉ vẽ khi khung đang mở và đang ở trang Nhiệm vụ; không thấy thì dừng hẳn vòng vẽ để đỡ tốn pin
const visible = cv => !!cv && cv.closest('details')?.open !== false && cv.offsetParent !== null;
export const running = () => !!raf;
function start() { if (!raf && visible(document.querySelector('canvas.hab-sky'))) raf = requestAnimationFrame(loop); }
document.addEventListener('toggle', e => { if (e.target.matches?.('.pp-hab') && e.target.open) start(); }, true);
export function reset() { k = n = v = D = 0; seen = false; meteors = []; bits = []; }

function reveal() { // đang ở cuối danh sách thì cuộn lên xem khung sao (chỉ cuộn khung của trang, không cuộn cả tài liệu)
  const cv = document.querySelector('canvas.hab-sky'), sc = cv?.closest('#vQuest'); // tìm lại: trang có thể đã vẽ lại
  if (!sc) return;
  const a = cv.getBoundingClientRect(), b = sc.getBoundingClientRect();
  if (a.top < b.top || a.bottom > b.bottom) sc.scrollBy({ top: a.top - b.top - 12, behavior: still() ? 'auto' : 'smooth' });
}

function loop(now) {
  const cv = document.querySelector('canvas.hab-sky');
  if (!visible(cv)) { raf = 0; return; }
  raf = requestAnimationFrame(loop);
  if (now - last < 30 || !cv.clientWidth || !onScreen(cv) || document.hidden) return;
  last = now; T++;
  const calm = still();
  if (calm) v = k; else { v += (k - v) * 0.16; if (Math.abs(k - v) < 0.02) v = k; }
  if (isDone(k, n) && v === k) D = calm ? 1000 : D + 1;
  const w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
  draw(c, w / 2, h / 2);
}

function draw(c, W, H) {
  if (!n) { sky(c, W, H); return; }
  const [col, ...lines] = FIGS[figKey(n)];
  const s = Math.min(W, H) * 0.84 / 100, ox = (W - 100 * s) / 2, oy = (H - 100 * s) / 2;
  const P = lines.map(l => l.split(' ').map(a => { const [x, y] = a.split(',').map(Number); return [ox + x * s, oy + y * s]; }));
  const seg = []; let L = 0;
  P.forEach(p => p.slice(1).forEach((b, i) => { const l = Math.hypot(b[0] - p[i][0], b[1] - p[i][1]); seg.push([p[i], b, l]); L += l; }));
  const at = d => { let j = 0; while (j < seg.length - 1 && d > seg[j][2]) d -= seg[j++][2]; const [a, b, l] = seg[j], t = Math.min(1, d / l); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const R = (x, y, ww, hh, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), ww, hh); };
  const star = (x, y, r, f) => { R(x - r, y, r * 2 + 1, 1, f); R(x, y - r, 1, r * 2 + 1, f); if (r > 2) R(x - 1, y - 1, 3, 3, '#fff'); };
  sky(c, W, H);
  if (D) {
    c.globalAlpha = Math.min(1, D / 40) * 0.3; c.fillStyle = col; c.beginPath(); P[0].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.fill('evenodd');
    for (let i = 0; i < 60; i++) { c.globalAlpha = Math.min(1, D / 50) * Math.abs(Math.sin(T / 6 + i)); const [x, y] = at((i * 37.3) % L); R(x + ((i * 13) % 15) - 7, y + ((i * 29) % 15) - 7, 2, 2, i % 3 ? col : '#fff'); }
    c.globalAlpha = 1;
  }
  for (let d = 0; d < L; d += 4) { const [x, y] = at(d); R(x, y, 1, 1, '#5a4a96'); }
  const len = L * Math.min(v, n) / n;
  for (let d = 0; d < len; d++) { const [x, y] = at(d); R(x, y, 2, 2, D ? '#fff6dc' : col); }
  for (let i = 0; i < n; i++) {
    const [x, y] = at(L * (i + 0.6) / n);
    if (v < i + 0.6) { star(x, y, 1, '#8a7ac8'); continue; }
    star(x, y, 3 + ((T / 5 + i * 2) % 9 < 2 ? 1 : 0) + (D && D < 1000 && Math.floor(T / 2) % n === i ? 3 : 0), '#ffe08a');
  }
  if (!D || still()) return;
  const sw = (T % 75) * L / 60; // luồng sáng chạy quanh viền
  if (sw < L) { for (let d = 0; d < 28; d++) { const [x, y] = at((sw + d) % L); c.globalAlpha = 1 - d / 28; R(x - 1, y - 1, 3, 3, '#fff'); } c.globalAlpha = 1; }
  [[5, 22, 24, '#ffc94d'], [18, W - 24, 32, '#7dffb0'], [31, W - 34, H - 32, '#ff8fc0']].forEach(([when, x, y, color]) => { // ba chùm pháo sao
    if (D >= when && !bits.some(b => b.w === when) && D < when + 3) for (let i = 0; i < 24; i++) { const a = i * 0.262, sp = 0.9 + (i % 3) * 0.7; bits.push({ w: when, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 28, color }); }
  });
  if (D < 140 && D % 11 === 2) meteors.push({ x: W * (0.4 + 0.7 * Math.random()), y: -4, vx: -5.2, vy: 2.9 });
  meteors = meteors.filter(m => { m.x += m.vx; m.y += m.vy; for (let i = 0; i < 12; i++) { c.globalAlpha = 1 - i / 12; R(m.x - m.vx * i * 0.6, m.y - m.vy * i * 0.6, 2, 2, '#fff'); } c.globalAlpha = 1; return m.y < H + 30; });
  bits = bits.filter(b => { b.x += b.vx; b.y += b.vy; b.vy += 0.05; c.globalAlpha = Math.max(0, Math.min(1, b.l / 14)); R(b.x, b.y, 2, 2, b.color); c.globalAlpha = 1; return --b.l > 0; });
}

function sky(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0826'); g.addColorStop(1, '#2b1a55'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff6dc';
  for (let i = 0; i < 70; i++) { c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(T / 18 + i)); c.fillRect((i * 89 + i * i * 37) % Math.ceil(W), (i * 53 + i * i * 71) % Math.ceil(H), 1, 1); } // rải lệch để sao không xếp thành hàng
  c.globalAlpha = 1;
}
