// Máy bay giấy báo có bài mới trong Mail: đỏ san hô = thư, vàng = bản tin. Thỉnh thoảng bay ngang màn hình
// theo đường uốn lượn; chạm vào là đọc luôn. Bắt hụt thì lát sau bay lại, đọc rồi (ở đâu cũng được) thì thôi.
import * as store from './store.js';
import * as mail from './mail.js';
import * as recap from './recap.js';
import * as sfx from './sfx.js';
import * as focusmode from './focusmode.js';
import { vnDate } from './util.js';

const FIRST = [20, 180];   // giây: chuyến đầu sau khi mở app
const OTHER = [40, 100];   // còn loại kia chưa bay thì bay sớm
const AGAIN = [240, 600];  // bắt hụt thì chờ lâu hơn
const BUSY = 45;           // đang bận (xem video, gõ chữ, mở hộp thoại…): thử lại sau
const MIN_AGE = 10 * 60e3; // bài vừa nhập thì chờ ít nhất 10 phút mới bay ra
const KIND = {
  letter: { name: 'Có thư mới', c: '#ff6f7d', d: '#d8465a', l: '#ffc2c8' },
  news: { name: 'Có bản tin mới', c: '#ffc93c', d: '#e09a00', l: '#ffe9a8' },
  recap: { name: 'Vé tuần đã tới', c: '#3f6fc0', d: '#1f3a6e', l: '#ffd84d' }, // thư vé tổng kết tuần trước (recap.js)
};

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const between = ([a, b]) => a + Math.random() * (b - a);
let timer = 0, last = '', flying = null;
const flown = new Set();

// những gì đang chờ đọc hôm nay: { letter: id, news: id }
export function pending(now = Date.now()) {
  mail.deliver();
  const today = vnDate(), out = {};
  const l = mail.inbox().find(x => !x.openedAt && x.date === today);
  if (l && now - ((l.qid && store.get('mail', l.qid)?.created) || 0) >= MIN_AGE) out.letter = l.id;
  const n = mail.newsList().find(x => !x.readAt && vnDate(x.created) === today && now - x.created >= MIN_AGE);
  if (n) out.news = n.id;
  const w = recap.due(); if (w) out.recap = w;
  return out;
}

export function busy() {
  const a = document.activeElement;
  return window.__splashOn || document.hidden || document.querySelector('dialog[open]') || focusmode.on() || document.body.classList.contains('pm-on') /* đang chạy Pomodoro */ || ['tealab', 'player'].includes(document.body.dataset.view) /* đang chơi game hay học video: không chen ngang */
    || (a && (a.matches('input:not([type=range]):not([type=checkbox]), textarea') || a.isContentEditable))
    || [...document.querySelectorAll('video')].some(v => !v.paused && !v.muted);
}

function plan(sec) { clearTimeout(timer); timer = setTimeout(tick, sec * 1000); }
function tick() {
  if (flying) return;
  if (busy()) { plan(BUSY); return; }
  const p = pending(), kinds = Object.keys(p);
  if (!kinds.length) { plan(between(AGAIN) / 2); return; }
  const kind = kinds.find(k => k !== last) || kinds[0];
  fly(kind, p[kind]);
}
function landed() {
  flying = null;
  plan(between(Object.keys(pending()).some(k => !flown.has(k)) ? OTHER : AGAIN));
}

const svg = k => `<svg viewBox="0 0 34 24" shape-rendering="crispEdges" aria-hidden="true">
  <path d="M1 2 L33 11 L1 22 L9 12 Z" fill="#2d1f47"/>
  <path d="M4 4 L29 11 L10 11 Z" fill="${k.l}"/>
  <path d="M10 12 L29 12 L4 20 Z" fill="${k.c}"/>
  <path d="M10 12 L16 12 L8 18 Z" fill="${k.d}"/></svg>`;

// ---------- các đường bay ----------
// Mỗi kiểu nhận (t từ 0 đến 1, khung) và trả [x, y] như đang bay từ trái sang phải; bay từ phải sang thì lật gương.
// khung: w = bề ngang, top / H = đỉnh và chiều cao vùng bay (chừa thanh trên và thanh dưới), r1, r2 = số ngẫu nhiên của chuyến.
const TAU = Math.PI * 2;
const across = (t, w) => -80 + (w + 160) * t;
function loop(pt, t, B, start, len, size = 1) { // chèn một vòng nhào lộn vào đoạn [start, start + len]
  const u = (t - start) / len;
  if (u <= 0 || u >= 1) return pt;
  const R = Math.min(B.H * 0.32, Math.max(34, (B.w + 160) * len / TAU * 1.7)) * size, a = u * u * (3 - 2 * u) * TAU;
  return [pt[0] + R * Math.sin(a), pt[1] - R * (1 - Math.cos(a))];
}
export const STYLES = {
  // lượn sóng, giữa đường một vòng
  wave: (t, B) => loop([across(t, B.w), B.top + B.H * (0.45 + 0.25 * B.r1) + B.H * 0.12 * Math.sin(t * TAU * (1.5 + B.r2))], t, B, 0.35 + 0.2 * B.r1, 0.16),
  // hai vòng liên tiếp
  twin: (t, B) => { const pt = [across(t, B.w), B.top + B.H * (0.55 + 0.2 * B.r1) + B.H * 0.06 * Math.sin(t * TAU)]; return loop(loop(pt, t, B, 0.22, 0.14, 0.8), t, B, 0.58, 0.14, 0.8); },
  // bổ nhào xuống sâu rồi vút lên
  dive: (t, B) => [across(t, B.w), B.top + B.H * (0.08 + 0.1 * B.r1) + B.H * 0.78 * Math.sin(Math.PI * t) ** 4],
  // chéo từ trên xuống (hoặc dưới lên) theo hình chữ S
  slide: (t, B) => { const s = t * t * (3 - 2 * t), k = B.r1 < 0.5 ? s : 1 - s; return [across(t, B.w), B.top + B.H * (0.08 + 0.8 * k) + B.H * 0.09 * Math.sin(t * TAU * 2)]; },
  // ngoằn ngoèo
  zigzag: (t, B) => [across(t, B.w), B.top + B.H * (0.4 + 0.2 * B.r1) + B.H * 0.22 * (2 / Math.PI) * Math.asin(0.93 * Math.sin(t * TAU * 3))],
  // nhảy cóc: ba cú nảy thấp dần
  hop: (t, B) => [across(t, B.w), B.top + B.H * 0.82 - B.H * (0.7 - 0.35 * t) * Math.sin(t * Math.PI * 3) ** 2],
  // lượn một vòng thật to giữa màn hình
  orbit: (t, B) => {
    const R = Math.min(B.H * 0.36, B.w * 0.3), u = Math.max(0, Math.min(1, (t - 0.28) / 0.44)), a = u * TAU;
    const go = t < 0.28 ? t / 0.28 * 0.5 : t > 0.72 ? 0.5 + (t - 0.72) / 0.28 * 0.5 : 0.5;
    return [across(go, B.w) + R * Math.sin(a), B.top + B.H * 0.8 - R * (1 - Math.cos(a))];
  },
  // bay vào, ngoặt lại rồi ra đúng phía cũ
  boomerang: (t, B) => [-80 + (B.w * (0.62 + 0.2 * B.r1) + 80) * Math.sin(Math.PI * t), B.top + B.H * (0.12 + 0.7 * t * t * (3 - 2 * t)) + B.H * 0.05 * Math.sin(t * TAU * 2)],
};
let lastStyle = '';
const pickStyle = () => { const k = Object.keys(STYLES).filter(s => s !== lastStyle); return (lastStyle = k[Math.floor(Math.random() * k.length)]); };

// các khung hình kèm hướng mũi; trả thêm độ dài đường để giữ tốc độ bay đều giữa các kiểu
export function path(style, w, h, dir) {
  const N = 140, top = Math.max(100, h * 0.15), B = { w, top, H: Math.max(160, h - top - Math.max(120, h * 0.16)), r1: Math.random(), r2: Math.random() };
  const at = t => { const [x, y] = STYLES[style](t, B); return [dir > 0 ? x : w - x, y]; };
  let prev = null, len = 0, last = null;
  const frames = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, [x, y] = at(t), [ax, ay] = at(Math.max(0, t - 0.002)), [nx, ny] = at(Math.min(1, t + 0.002));
    let a = Math.atan2(ny - ay, nx - ax);
    if (prev !== null) { while (a - prev > Math.PI) a -= TAU; while (a - prev < -Math.PI) a += TAU; } // không quay ngược một vòng giữa hai khung
    prev = a;
    if (last) len += Math.hypot(x - last[0], y - last[1]);
    last = [x, y];
    // kiểu ngoặt lại: đổi chiều ngang thì lật thân (nhìn như máy bay nghiêng cánh); các kiểu khác giữ nguyên để vòng nhào lộn tự nhiên
    const flip = style === 'boomerang' ? (Math.cos(a) >= 0 ? 1 : -1) : dir;
    return { transform: `translate(${x - 36}px, ${y - 28}px) rotate(${a}rad) scaleY(${flip})` };
  });
  return { frames, len };
}

export function fly(kind, id, style = pickStyle()) {
  const k = KIND[kind], b = document.createElement('button');
  b.type = 'button'; b.className = 'pplane'; b.dataset.nosfx = ''; b.title = k.name; b.setAttribute('aria-label', k.name); b.innerHTML = svg(k);
  document.body.append(b);
  flying = b; last = kind; flown.add(kind);
  let anim = null, trail = 0, gone = 0;
  const leave = () => { clearInterval(trail); clearTimeout(gone); b.remove(); };
  b.onclick = () => {
    const from = b.getBoundingClientRect();
    leave();
    if (kind === 'letter') mail.openLetter(id, from); else if (kind === 'recap') recap.open(id, from); else mail.openNews(id);
    landed();
  };
  sfx.fx('plane');
  if (off()) { // tắt chuyển động: máy bay đậu yên ở góc một lúc
    b.classList.add('parked');
    gone = setTimeout(() => { leave(); landed(); }, 25000);
    return b;
  }
  const dir = Math.random() < 0.5 ? 1 : -1;
  const { frames, len } = path(style, innerWidth, innerHeight, dir);
  anim = b.animate(frames, { duration: Math.max(9000, Math.min(17000, len / 0.13)), easing: 'linear', fill: 'both' }); // khoảng 130 điểm ảnh mỗi giây
  anim.onfinish = () => { leave(); landed(); };
  b.onpointerenter = e => { if (e.pointerType === 'mouse') anim.pause(); }; // rê chuột tới thì đứng chờ
  b.onpointerleave = () => anim.play();
  trail = setInterval(() => {
    if (document.hidden || anim.playState !== 'running') return;
    const r = b.getBoundingClientRect(), dot = document.createElement('i');
    dot.className = 'pplane-dot'; dot.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${k.d}`;
    document.body.append(dot);
    setTimeout(() => dot.remove(), 1100);
  }, 150);
  return b;
}

export function init() { plan(between(FIRST)); }
