// Đoạn giới thiệu 30 giây khi mở cảng lần đầu: chuyện cũ của cảng, rồi cách chơi (học → Gạch → xây → người về).
// secs 29 + 1 giây giữ hình cuối = 30 giây. Xem lại ở Va li → Cảnh đã xem.
import { W, H, layer, paintStatic, glow, sprites } from './art.js';
import { body } from './people.js';
import { BUILDINGS } from './core.js';

const OUT = '#241f33';
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const IDS = BUILDINGS.slice(0, 4).flatMap(b => b.parts.map(p => p.id)); // công trình chương 1
const upTo = n => Object.fromEntries(IDS.slice(0, n).map(id => [id, 1]));
const cache = new Map();
const view = (n, night, lit = 0) => {
  const key = n + '|' + night + '|' + lit;
  if (!cache.has(key)) cache.set(key, layer(W, H, g => paintStatic(g, upTo(n), { night, lit })));
  return cache.get(key);
};
let who = null;
const kit = () => who ||= { ch: sprites(false), folk: ['mia', 'walter', 'ruby', 'henry', 'sunny', 'felix'].map(body) };

// các đoạn: [bắt đầu, lời dẫn]
export const BEATS = [
  [0, 'Ngày xưa, ở trạm cuối có một cảng bay không bao giờ tắt đèn.'],
  [5, 'Rồi một đêm, đèn tắt. Người ta lần lượt đi mất.'],
  [9, 'Giờ cỏ mọc ngang gối. Cảng cần một người trông. Người đó là bạn.'],
  [13, 'Mỗi lần bạn học bài, cảng nhận thêm Gạch.'],
  [18, 'Gạch dựng lại đường băng, nhà ga, kho cũ và những ngọn đèn.'],
  [23, 'Đèn sáng tới đâu, người xưa về tới đó, mang theo chuyện cũ và câu đố.'],
  [26.5, 'Cảng AVION'],
];

function plane(p0, x, y, dir = 1) { // dir 1: mũi bên trái; -1: bay sang phải
  const X = v => x + v * dir, p = { R: (a, b, w, h, col) => p0.R(Math.min(X(a - x), X(a - x + w)), b, w, h, col), P: (pts, col) => p0.P(pts.map(([a, b]) => [X(a - x), b]), col) };
  p.R(x - 30, y - 5, 62, 11, OUT); p.R(x - 29, y - 4, 60, 9, '#f4efdc'); p.R(x - 34, y - 1, 5, 4, '#f4efdc');
  p.P([[x + 22, y - 4], [x + 32, y - 19], [x + 32, y - 4]], '#c0392b'); p.P([[x - 6, y + 2], [x + 12, y + 2], [x + 4, y + 17]], '#c0392b');
  for (let i = -20; i < 18; i += 8) p.R(x + i, y - 2, 4, 3, '#4a74bd');
}
// người đi bộ: nhún nhẹ theo bước
const walk = (c, img, x, feet, t, i) => c.drawImage(img, x, feet - img.height - Math.abs(Math.sin(t * 7 + i * 1.7)) * 2);
const brick = (p, x, y) => { p.R(x - 1, y - 1, 18, 10, OUT); p.R(x, y, 16, 8, '#c0603f'); p.R(x + 1, y + 1, 14, 2, '#dc8663'); p.R(x + 8, y + 4, 1, 4, '#8f4029'); };
const dust = (p, x, y, k) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 6 + k * (20 + i % 5 * 5); p.R(x + Math.cos(a) * r, y + Math.sin(a) * r * .45 - k * 14, 4 * (1 - k) + 1, 4 * (1 - k) + 1, '#e8ddc9'); } };

function past(p, c, t) {
  c.drawImage(view(24, true, 40), 0, 0);
  const k = ease((t - .4) / 4.2);
  plane(p, 520 - k * 420, 40 + k * k * 150);
  if (t > 3) glow(c, 480 - k * 420, 40 + k * k * 150, 20, 10, .5);
}
function dark(p, c, t) {
  const lit = Math.round(40 * (1 - ease((t - 5.3) / 2)) / 8) * 8;
  c.drawImage(view(24, true, lit), 0, 0);
  const gone = ease((t - 7) / 1.6);
  if (gone) { c.globalAlpha = gone; c.drawImage(view(0, true), 0, 0); c.globalAlpha = 1; }
  kit().folk.slice(0, 4).forEach((img, i) => {
    const x = 90 + i * 70 + Math.max(0, t - 5.4 - i * .35) * 95;
    c.globalAlpha = clamp(1 - (x - 380) / 90); if (c.globalAlpha > 0) walk(c, img, x, 204, t, i); c.globalAlpha = 1;
  });
}
function now(p, c, t) {
  const k = ease((t - 9) / 3), z = 1.35 - k * .35;
  c.drawImage(view(0, false), (W - W / z) * (1 - k) * .5, H - H / z, W / z, H / z, 0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = (i * 113 + t * (9 + i * 3)) % (W + 160) - 110; c.globalAlpha = .45; p.D(x, 128 + (i * 23) % 60, 120, 8, '#eef4f2'); c.globalAlpha = 1; }
  const j = ease((t - 10.4) / .9);
  if (j) c.drawImage(kit().ch.lame, 300, 148 + (1 - j) * 80 - Math.sin(clamp((t - 11.3) / .6) * Math.PI) * 14);
  const f = ease((t - 11) / 1.4);
  if (f) c.drawImage(kit().ch.pip, 460 - f * 130, 70 + Math.sin(f * Math.PI) * 46 + Math.sin(t * 9) * 2);
}
function study(p, c, t) {
  const u = t - 13;
  p.R(0, 0, W, H, '#3a3050'); glow(c, 120, 96, 120, 90, .35); p.R(0, 170, W, 50, '#8a5a3a'); p.R(0, 170, W, 4, '#a87149');
  // chồng thẻ đang lật: mỗi thẻ một thứ tiếng
  p.R(66, 62, 112, 112, OUT); p.R(70, 66, 104, 104, '#d9ccae');
  const turn = (u * 1.25) % 1, n = Math.floor(u * 1.25), w = Math.max(4, 104 * Math.abs(Math.cos(turn * Math.PI)));
  p.R(122 - w / 2 - 3, 55, w + 6, 106, OUT); p.R(122 - w / 2, 58, w, 100, '#f4efdc');
  if (w > 60) { c.fillStyle = OUT; c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['好', 'A', 'あ', '한'][(n + (turn > .5)) % 4], 122, 106); }
  // gạch bay từ thẻ sang đống
  let got = 0;
  for (let i = 0; i < 15; i++) {
    const k = (u - .4 - i * .27) / .6, tx = 270 + (i % 5) * 19 + (Math.floor(i / 5) % 2) * 8, ty = 160 - Math.floor(i / 5) * 10;
    if (k <= 0) continue;
    if (k >= 1) { got++; brick(p, tx, ty); dust(p, tx + 8, ty + 6, (k - 1) * 1.6); } else brick(p, 150 + (tx - 150) * k, 100 + (ty - 100) * k - Math.sin(k * Math.PI) * 66);
  }
  c.fillStyle = '#ffd25e'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+' + got * 10 + ' Gạch', 316, 96);
}
function rebuild(p, c, t) {
  const u = t - 18, step = Math.min(4, Math.floor(u / .95)), since = u - step * .95;
  c.drawImage(view(step * 6, false), 0, 0);
  if (step < 4 || since < 1) { // công trình mới hiện dần lên
    const next = Math.min(4, step + 1), k = ease((since - .45) / .5);
    if (next !== step && k) { c.globalAlpha = k; c.drawImage(view(next * 6, false), 0, 0); c.globalAlpha = 1; }
    const [x, y] = [[240, 192], [170, 120], [394, 130], [240, 206]][Math.min(3, step)];
    if (step < 4) { for (let i = 0; i < 6; i++) { const f = clamp(since / .45 - i * .07); if (f > 0 && f < 1) brick(p, x - 60 + i * 22, -10 + f * (y + 4)); } dust(p, x, y, (since - .45) / .5); }
  }
}
function home(p, c, t) {
  const u = t - 23;
  c.drawImage(view(24, false), 0, 0);
  const night = ease(u / 1.6);
  c.globalAlpha = night; c.drawImage(view(24, true, Math.round(40 * ease((u - .6) / 2) / 8) * 8), 0, 0); c.globalAlpha = 1;
  kit().folk.forEach((img, i) => {
    const left = i < 3, stop = left ? 70 + i * 52 : 270 + (i - 3) * 52, k = ease((u - .15 - (left ? 2 - i : i - 3) * .25) / 1.7);
    if (!k) return;
    const x = (left ? -50 : 490) + (stop - (left ? -50 : 490)) * k;
    walk(c, img, x, 204, k < 1 ? t : 0, k < 1 ? i : 0);
    if (u > 2 + i * .12) { const y = 204 - img.height - 20 + Math.sin(t * 4 + i) * 2; p.R(x + 10, y, 14, 16, OUT); p.R(x + 11, y + 1, 12, 14, '#ffd25e'); c.fillStyle = OUT; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i % 2 ? '?' : '!', x + 17, y + 8); }
  });
}
function title(p, c, t) {
  const u = t - 26.5;
  c.drawImage(view(24, true, 40), 0, 0);
  kit().folk.forEach((img, i) => c.drawImage(img, i < 3 ? 70 + i * 52 : 270 + (i - 3) * 52, 204 - img.height));
  const k = ease(u / 1.6);
  plane(p, -40 + k * 330, 96 - k * 74, -1);
  const b = ease(u / 2);
  glow(c, 463, 52, 12 + b * 46, 10 + b * 34, .55); // đèn trên tháp sáng trở lại
  for (let i = 0; i < 18; i++) { const f = (u * .5 + i * .137) % 1; p.R((i * 89 + 30) % W, 150 - f * 120 - (i % 4) * 8, 2, 2, '#ffe9a8'); }
}

const DRAW = [past, dark, now, study, rebuild, home, title];
const beat = t => { let i = BEATS.length - 1; while (t < BEATS[i][0]) i--; return i; };

export const CUTINTRO = {
  '1.0': {
    name: 'Giới thiệu cảng', secs: 29, story: true,
    stillText: BEATS.slice(0, -1).map(b => b[1]).join(' '),
    draw(p, c, t) {
      const i = beat(t);
      DRAW[i](p, c, t);
      // tối dần rồi sáng lại giữa hai đoạn
      const next = BEATS[i + 1]?.[0], a = Math.max(i === 2 || i === 3 || i === 4 ? 1 - (t - BEATS[i][0]) / .35 : 0, next && (i === 1 || i === 2 || i === 3) ? 1 - (next - t) / .35 : 0, i === 0 ? 1 - t / .8 : 0);
      if (a > 0) { c.globalAlpha = Math.min(1, a); p.R(0, 0, W, H, '#0d0f19'); c.globalAlpha = 1; }
    },
    caption: t => BEATS[beat(t)][1],
  },
};
