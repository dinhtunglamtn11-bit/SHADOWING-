// Ăn mừng khi học xong: Lame nhảy, thẻ bay vào hộp, hiện số câu đúng. Và lật thẻ Passport vừa mua.
// Tất cả vẽ bằng mã (không tải thêm gì), chạm để đóng, tắt chuyển động trong Cài đặt thì chỉ hiện bảng tĩnh.
import { confetti } from './scenes.js';
import * as sfx from './sfx.js';

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

// hình Lame đang mặc: chép từ khung Lame ở mép màn hình; chưa có thì vẽ một bạn nhỏ đơn giản
function drawLame(g, x, y, w) {
  const e = document.getElementById('lameEdge');
  if (e && e.width > 4 && e.height > 4) { g.drawImage(e, x, y, w, w * e.height / e.width); return; }
  const R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, c, d); };
  R(6, 0, 16, 5, '#5b3a22'); R(7, 4, 14, 12, '#ffd9b8'); R(10, 8, 2, 2, '#2d1f47'); R(16, 8, 2, 2, '#2d1f47'); R(12, 12, 4, 1, '#c2354a');
  R(6, 16, 16, 12, '#e8454d'); R(2, 14, 4, 8, '#ffd9b8'); R(22, 14, 4, 8, '#ffd9b8'); R(8, 28, 5, 8, '#2f4a8a'); R(15, 28, 5, 8, '#2f4a8a');
}

// ---------- các kiểu ăn mừng thêm (khung 160×96, đất ở y = 84) ----------
const COLS = ['#ff5a5f', '#ffd84d', '#5ab4ff', '#5fd068', '#ff8fc0', '#a98bff'];
const sky = (R, a, b) => { R(0, 0, 160, 46, a); R(0, 46, 160, 38, b); };
const burst = (R, x, y, p, col) => { if (p <= 0 || p >= 1) return; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 3 + p * 17; R(x + Math.cos(a) * r, y + Math.sin(a) * r + p * p * 7, 2, 2, col); } };
const trophy = (R, x, y) => { R(x + 2, y, 12, 9, '#ffd84d'); R(x, y + 1, 2, 5, '#ffd84d'); R(x + 14, y + 1, 2, 5, '#ffd84d'); R(x + 4, y + 2, 2, 5, '#fff3b0'); R(x + 5, y + 9, 6, 3, '#c9a227'); R(x + 7, y + 12, 2, 3, '#c9a227'); R(x + 3, y + 15, 10, 3, '#a8662a'); };

// mỗi kiểu: (g, R, t, still, n) — t tính bằng giây, n là số thẻ / câu (3..10)
const STYLES = {
  fireworks(g, R, t, still) { // pháo hoa đêm
    sky(R, '#14103a', '#2a1c58'); for (let i = 0; i < 22; i++) R((i * 47) % 158, (i * 19) % 44, 1, 1, '#ffffff');
    for (let i = 0; i < 6; i++) { const x = 20 + (i * 53) % 124, y = 14 + (i * 17) % 28, p = still ? 0.55 : ((t * 0.8 + i * 0.29) % 1.2); burst(R, x, y, p, COLS[i]); if (!still && p > 1) R(x, y + (1.2 - p) * 200, 1, 4, '#fff3b0'); }
    R(0, 84, 160, 12, '#1c1633'); for (let i = 0; i < 11; i++) { const h = 8 + (i * 7) % 14; R(i * 15, 84 - h, 12, h, '#241c46'); R(i * 15 + 4, 87 - h, 2, 2, '#ffd84d'); }
    drawLame(g, 62, 46 - (still ? 0 : Math.abs(Math.sin(t * 5)) * 6), 36);
  },
  balloons(g, R, t, still) { // chùm bóng nhấc Lame bay lên
    sky(R, '#8fd0ff', '#d6efff'); for (let i = 0; i < 3; i++) R((i * 64 + t * 6) % 190 - 24, 14 + i * 20, 24, 6, '#ffffff');
    R(0, 84, 160, 12, '#5fb04a'); R(0, 84, 160, 2, '#7fd060');
    const up = still ? 22 : Math.min(34, t * 14), x = 66 + (still ? 0 : Math.sin(t * 2) * 6), y = 50 - up;
    for (let i = 0; i < 5; i++) { const bx = x - 8 + i * 11, by = y - 6 - (i === 2 ? 14 : i % 2 ? 8 : 2); for (let k = 0; k < 14; k += 2) R(bx + 4 + (x + 14 - bx - 4) * k / 16, by + 12 + (y + 22 - by - 12) * k / 16, 1, 2, '#5b3a22'); R(bx + 2, by, 6, 12, COLS[i]); R(bx, by + 2, 10, 8, COLS[i]); R(bx + 2, by + 2, 2, 3, '#ffffff'); }
    drawLame(g, x, y + 14, 28);
  },
  podium(g, R, t, still) { // đứng bục nhận cúp
    sky(R, '#3a2a66', '#5a3f8a');
    for (const [x, d] of [[20, 1], [140, -1]]) { g.fillStyle = '#fff3b030'; g.beginPath(); g.moveTo(x, 0); g.lineTo(80 + (still ? 0 : Math.sin(t * 2) * 14 * d) - 22, 84); g.lineTo(80 + (still ? 0 : Math.sin(t * 2) * 14 * d) + 22, 84); g.closePath(); g.fill(); }
    R(0, 84, 160, 12, '#2d1f47'); R(56, 60, 48, 24, '#ffd84d'); R(56, 60, 48, 3, '#fff3b0'); R(20, 70, 36, 14, '#cfd6e8'); R(104, 74, 36, 10, '#c9905a'); R(78, 66, 4, 12, '#8a6a12'); R(75, 69, 3, 2, '#8a6a12'); R(75, 77, 10, 2, '#8a6a12');
    drawLame(g, 62, 22 - (still ? 0 : Math.abs(Math.sin(t * 6)) * 4), 32);
    trophy(R, 108, still ? 50 : Math.min(50, t * 55 - 18));
    for (let i = 0; i < 16; i++) { const y = still ? (i * 13) % 56 : (i * 17 + t * 30) % 66; R((i * 41) % 156, y, 2, 3, COLS[i % 6]); }
  },
  rocket(g, R, t, still, n) { // tên lửa chở thẻ bay lên
    sky(R, '#0b0d2e', '#33296a'); for (let i = 0; i < 30; i++) R((i * 53) % 158, (i * 23 + (still ? 0 : t * 26)) % 82, 1, 1, '#ffffff');
    R(0, 84, 160, 12, '#4a4378'); R(0, 84, 160, 2, '#6b6590');
    drawLame(g, 16, 48 - (still ? 0 : Math.abs(Math.sin(t * 4)) * 3), 34);
    const p = still ? 0.45 : Math.min(1, Math.max(0, (t - 0.5) / 2)), y = 52 - p * p * 62, x = 104;
    if (!still && p > 0) for (let i = 0; i < 6; i++) R(x + 3 + i * 2, y + 30, 2, 5 + Math.sin(t * 30 + i) * 4, i % 2 ? '#ffd84d' : '#ff8f3a');
    for (let i = 0; i < 6; i++) { const s = (t * 1.5 + i * 0.17) % 1; if (!still && p > 0.05) R(x + 6 + Math.sin(i * 3) * s * 16, y + 36 + s * 30, 4, 4, '#cfd6e855'); }
    R(x, y, 16, 30, '#ffffff'); R(x + 3, y - 6, 10, 6, '#e8454d'); R(x + 6, y - 10, 4, 4, '#e8454d'); R(x - 5, y + 18, 5, 12, '#e8454d'); R(x + 16, y + 18, 5, 12, '#e8454d'); R(x + 4, y + 6, 8, 8, '#5ab4ff'); R(x + 4, y + 18, 8, 9, '#ffd84d'); R(x + 6, y + 20, 4, 1, '#2d1f47'); R(x + 6, y + 23, 3, 1, '#2d1f47');
    for (let i = 0; i < Math.min(n, 5); i++) R(132 + (i % 2) * 3, 78 - i * 3, 14, 3, i % 2 ? '#ffffff' : '#fff3b0');
  },
  garden(g, R, t, still, n) { // mỗi thẻ nở thành một bông hoa
    sky(R, '#bfe3ff', '#fff0cc'); R(134, 8, 14, 14, '#ffd84d');
    R(0, 72, 160, 24, '#5fb04a'); R(0, 72, 160, 2, '#7fd060');
    for (let i = 0; i < n; i++) {
      const grow = still ? 1 : Math.max(0, Math.min(1, (t - 0.2 - i * 0.18) / 0.6)); if (!grow) continue;
      const x = 52 + i * (104 / n), h = (14 + (i % 3) * 8) * grow, y = 84 - (i % 2) * 5, c = COLS[i % 6];
      R(x + 3, y - h, 2, h, '#2f7a3a'); R(x, y - h * 0.5, 3, 2, '#3dbb5a');
      if (grow > 0.6) { R(x + 1, y - h - 6, 6, 3, c); R(x + 1, y - h + 1, 6, 3, c); R(x - 2, y - h - 3, 4, 5, c); R(x + 6, y - h - 3, 4, 5, c); R(x + 2, y - h - 3, 4, 4, '#fff3b0'); }
    }
    for (let i = 0; i < 3; i++) { const bx = 60 + i * 34 + (still ? 0 : Math.sin(t * 2 + i) * 10), by = 20 + i * 8 + (still ? 0 : Math.cos(t * 3 + i) * 5), w = still ? 4 : 2 + Math.abs(Math.sin(t * 12 + i)) * 3; R(bx - w, by, w, 4, COLS[(i + 4) % 6]); R(bx + 1, by, w, 4, COLS[(i + 4) % 6]); R(bx, by, 1, 5, '#2d1f47'); }
    drawLame(g, 10, 48 - (still ? 0 : Math.abs(Math.sin(t * 5)) * 5), 34);
  },
};
export const STYLE_IDS = ['box', ...Object.keys(STYLES)];
let lastStyle = '';
const pickStyle = () => { const pool = STYLE_IDS.filter(s => s !== lastStyle); return (lastStyle = pool[Math.floor(Math.random() * pool.length)]); }; // không lặp kiểu vừa rồi

let layer = null, raf = 0, timer = 0;
export function closeCelebrate() {
  cancelAnimationFrame(raf); clearTimeout(timer); layer?.remove(); layer = null;
}

// { ok, total } = số câu đúng; { cards } = số thẻ đã ôn
export function celebrate({ ok = null, total = null, cards = null, style = null } = {}) {
  if (document.hidden) return;
  const n = cards ?? total;
  if (!n) return;
  closeCelebrate();
  const pct = total ? Math.round(100 * ok / total) : 100;
  const head = cards != null ? `Đã ôn ${cards} thẻ` : `Đúng ${ok}/${total} câu`;
  const sub = cards != null ? 'Xong buổi ôn!' : pct === 100 ? 'Hoàn hảo!' : pct >= 80 ? 'Giỏi lắm!' : pct >= 50 ? 'Tiến bộ đấy!' : 'Xong rồi, mai làm tốt hơn nhé!';
  layer = document.createElement('div');
  layer.className = 'cele'; layer.setAttribute('role', 'status');
  layer.innerHTML = `<div class="cele-box"><canvas width="160" height="96" aria-hidden="true"></canvas><b>${head}</b><span>${sub}</span><small>Chạm để đóng</small></div>`;
  layer.addEventListener('click', closeCelebrate);
  (document.querySelector('dialog[open]') || document.body).appendChild(layer);
  const cv = layer.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const flying = Math.min(10, Math.max(3, n)), t0 = performance.now(), still = off();
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const kind = STYLE_IDS.includes(style) ? style : pickStyle();
  const frame = now => {
    if (!layer) return;
    const t = still ? 9 : (now - t0) / 1000;
    g.clearRect(0, 0, 160, 96);
    if (kind !== 'box') { STYLES[kind](g, R, t, still, flying); if (!still && t < 3.6) raf = requestAnimationFrame(frame); return; }
    R(0, 84, 160, 12, '#c9905a'); R(0, 84, 160, 2, '#e8c79a');
    const hop = still ? 0 : Math.abs(Math.sin(t * 6)) * (t < 2.2 ? 9 : 3);
    drawLame(g, 12, 44 - hop, 36);
    // hộp nhận thẻ, nảy nhẹ mỗi lần có thẻ rơi vào
    const landed = Math.max(0, Math.min(flying, Math.floor((t - 0.9) / 0.16) + 1)), bump = !still && landed < flying && t > 0.9 ? Math.round(Math.sin(t * 40)) : 0;
    const bx = 108, by = 60 + bump;
    R(bx, by - 4, 40, 5, '#6b4226');
    for (let i = 0; i < Math.min(landed, 5); i++) { R(bx + 5 + i * 6, by - 9 - (i % 2), 6, 10, '#ffffff'); R(bx + 6 + i * 6, by - 7 - (i % 2), 4, 1, '#5ab4ff'); }
    R(bx, by, 40, 24, '#a06a3c'); R(bx, by, 40, 3, '#c9905a'); R(bx + 14, by + 9, 12, 7, '#ffd84d'); R(bx + 18, by + 11, 4, 3, '#c86a1f');
    // thẻ bay theo đường cong từ tay Lame vào hộp
    for (let i = 0; i < flying && !still; i++) {
      const p = (t - i * 0.16) / 0.9; if (p <= 0 || p >= 1) continue;
      const x = 42 + (bx + 12 - 42) * p, y = 52 + (by - 10 - 52) * p - Math.sin(p * Math.PI) * 40, flip = Math.abs(Math.cos(p * 9 + i));
      const w = Math.max(2, Math.round(11 * flip));
      R(x - w / 2, y, w, 14, '#2d1f47'); R(x - w / 2 + 1, y + 1, Math.max(0, w - 2), 12, ['#ffffff', '#fff3b0', '#d6ecfb', '#ffd6e7'][i % 4]);
      if (w > 6) { R(x - 3, y + 4, 6, 1, '#7a6aa8'); R(x - 3, y + 7, 4, 1, '#7a6aa8'); }
    }
    if (!still && t < 3) raf = requestAnimationFrame(frame);
  };
  frame(t0);
  if (pct >= 50) requestAnimationFrame(() => layer && confetti(layer.querySelector('.cele-box'), pct >= 80 ? 44 : 20));
  timer = setTimeout(closeCelebrate, still ? 2600 : 4200);
}

// Mở thẻ vừa mua: bản phóng to đang đen trắng được tô màu dần từ giữa ra, rồi một vệt sáng quét qua. Xong thì thẻ nằm yên:
// bấm vào thẻ = đọc nội dung (read), bấm ra ngoài (hoặc Back) = đóng (close). Đang diễn mà bấm thì chỉ bỏ qua hoạt cảnh, chưa đóng.
export function flipCard(el, { hint = '', read, close } = {}) {
  const src = el?.querySelector('canvas');
  if (!src) return false;
  const still = off();
  const wrap = document.createElement('dialog'); wrap.className = 'cele cele-flip';
  const copy = cls => { const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0); cv.className = cls; return cv; };
  const card = document.createElement('div'); card.className = 'cele-card';
  const art = document.createElement('div'); art.className = 'rv-art';
  const gray = copy('rv-gray'), color = copy('rv-color'), ring = document.createElement('i'), sweep = document.createElement('i');
  ring.className = 'rv-ring'; sweep.className = 'rv-sweep';
  art.append(gray, color, ring, sweep);
  const name = document.createElement('b'); name.textContent = el.querySelector('.nm')?.textContent || '';
  card.append(art, name);
  const tip = document.createElement('small'); tip.className = 'rv-hint gt'; tip.textContent = hint; tip.style.visibility = 'hidden';
  wrap.append(card, tip); document.body.append(wrap); wrap.showModal();

  let ready = false, next = close, timer = 0;
  const anims = [];
  const settle = () => { // hoạt cảnh xong (hoặc bị bỏ qua): thẻ đủ màu, nằm chờ người xem
    if (ready) return;
    ready = true; clearTimeout(timer);
    anims.forEach(a => a.finish());
    tip.style.visibility = '';
  };
  wrap.addEventListener('click', e => {
    if (!ready) { settle(); return; }
    next = card.contains(e.target) ? read : close;
    wrap.close();
  });
  wrap.addEventListener('close', () => { clearTimeout(timer); wrap.remove(); next?.(); }, { once: true });
  if (still) { settle(); return true; }

  sfx.fx('reveal');
  const run = (node, frames, opt) => anims.push(node.animate(frames, opt));
  const ease = 'cubic-bezier(.45,0,.25,1)';
  run(card, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: 'ease-out' });
  run(color, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 1150, delay: 380, easing: ease, fill: 'both' });
  run(ring, [{ transform: 'translate(-50%,-50%) scale(0)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.15)', opacity: 1, offset: 0.1 }, { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 0 }], { duration: 1150, delay: 380, easing: ease, fill: 'both' });
  run(sweep, [{ transform: 'translateX(-160%) skewX(-18deg)' }, { transform: 'translateX(260%) skewX(-18deg)' }], { duration: 620, delay: 1540, easing: 'ease-in-out', fill: 'both' });
  timer = setTimeout(() => {
    card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 300 });
    confetti(card, 28);
    const layer = [...document.body.querySelectorAll(':scope > .scn-confetti')].pop();
    if (layer) wrap.append(layer); // hộp thoại nằm trên cùng: pháo giấy phải ở trong nó mới thấy
    timer = setTimeout(settle, 620);
  }, 1550);
  return true;
}
