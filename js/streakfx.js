// Ngọn lửa chuỗi ngày học: càng nhiều ngày càng lớn và đổi màu; mỗi mốc mở một cảnh riêng (vẽ bằng mã).
// Mốc đã xem lưu ở prefs/streakfx (đồng bộ) nên mỗi mốc chỉ tự bật một lần.
import * as store from './store.js';
import { confetti } from './scenes.js';
import { onScreen } from './util.js';

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const MILES = [3, 7, 21, 50, 80, 100, 130, 180];
const SCENES = {
  3: ['Đốm lửa đầu tiên', 'Ba ngày liền. Lửa đã bén, giữ cho nó cháy nhé.'],
  7: ['Đêm đèn lồng', 'Trọn một tuần. Mỗi chiếc đèn là một ngày bạn đã đến.'],
  21: ['Khu vườn nở hoa', 'Hai mươi mốt ngày, thói quen bắt đầu mọc rễ.'],
  50: ['Cắm cờ trên đỉnh', 'Năm mươi ngày. Nhìn lại đoạn dốc bạn vừa leo.'],
  80: ['Ngọn hải đăng', 'Tám mươi ngày, ánh sáng của bạn đã đủ dẫn đường.'],
  100: ['Pháo hoa trăm ngày', 'Một trăm ngày liên tiếp. Cả thành phố ăn mừng.'],
  130: ['Cực quang', 'Một trăm ba mươi ngày: cảnh chỉ người đi rất xa mới thấy.'],
  180: ['Giữa các vì sao', 'Nửa năm không đứt đoạn. Bạn đã bay thật xa.'],
};
// [ngoài, giữa, lõi] theo mốc đã đạt
const COLORS = [['#c2354a', '#ff8f3a', '#ffd84d'], ['#e8452c', '#ff9a3c', '#ffe27a'], ['#d92f6a', '#ff7b4a', '#ffd84d'], ['#c83ca0', '#ff6fb5', '#ffd6f0'], ['#7a3fc0', '#a98bff', '#efe4ff'], ['#2f5fd0', '#5ab4ff', '#e4f4ff'], ['#0f9aa8', '#4fe0d8', '#f0ffff'], ['#1f8a4a', '#5fe08a', '#f2ffe0'], ['#c86a1f', '#ffd84d', '#ffffff']];
export const tierOf = days => MILES.filter(m => days >= m).length; // 0..8

export function drawFlame(g, w, h, days, t, center) {
  g.clearRect(0, 0, w, h);
  const tier = tierOf(days), [c1, c2, c3] = days ? COLORS[tier] : ['#7d7799', '#9a93c4', '#c9c4de'];
  const size = days ? 0.45 + 0.55 * Math.min(1, (tier + Math.min(days, 3) / 3) / 8) : 0.35;
  const cx = w / 2, top = size * (h - 4), half = size * (w / 2 - 1);
  const base = center ? Math.round((h + top) / 2) : h - 2; // center: lửa nhỏ vẫn nằm giữa khung theo chiều dọc
  const layer = (col, k, hk, sp) => {
    g.fillStyle = col;
    for (let x = Math.floor(cx - half * k); x <= cx + half * k; x++) {
      const d = Math.abs(x + 0.5 - cx) / (half * k || 1), wob = Math.sin(t * sp + x * 0.9) * 0.12 + Math.sin(t * sp * 1.7 + x * 0.4) * 0.08;
      const height = Math.round(top * hk * Math.max(0, 1 - d * d + wob * (1 - d * 0.5)));
      if (height > 0) g.fillRect(x, base - height, 1, height);
    }
  };
  layer(c1, 1, 1, 5); layer(c2, 0.7, 0.76, 6.5); layer(c3, 0.36, 0.46, 8);
  if (tier >= 3) { g.fillStyle = c3; for (let i = 0; i < tier; i++) { const p = (t * 0.6 + i * 0.37) % 1; g.fillRect(Math.round(cx + Math.sin(i * 2.4 + t) * half), Math.round(base - top * 0.5 - p * (h - top * 0.5)), 1, 1); } } // tàn lửa
}

// vòng vẽ dùng chung: chạy khi khung còn trên trang, khoảng 12 hình / giây
function animate(cv, paint) {
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  if (off()) { paint(g, 1.3); return; }
  paint(g, 0);
  let seen = false, tries = 0;
  // hẹn giờ 12 lần / giây thay cho vẽ theo khung hình: khung bị gỡ thì dừng hẳn, đang ở mục khác thì không vẽ
  const id = setInterval(() => {
    if (!cv.isConnected) { if (seen || ++tries > 40) clearInterval(id); return; }
    seen = true;
    if (!document.hidden && onScreen(cv)) paint(g, performance.now() / 1000);
  }, 83);
}
export const mountFlame = (cv, days) => animate(cv, (g, t) => drawFlame(g, cv.width, cv.height, days, t, true));

function paintScene(g, m, t) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const sky = (a, b, hh = 90) => { const mix = p => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join(''); for (let y = 0; y < hh; y += 3) R(0, y, 160, 3, mix(y / hh)); };
  const stars = n => { for (let i = 0; i < n; i++) if ((Math.floor(t * 2) + i) % 5) R((i * 53) % 158, (i * 29) % 46, 1, 1, '#ffffff'); };
  const kid = (x, y, shirt = '#e8454d') => { R(x + 1, y, 6, 2, '#5b3a22'); R(x + 1, y + 2, 6, 5, '#ffd9b8'); R(x + 2, y + 4, 1, 1, '#2d1f47'); R(x + 5, y + 4, 1, 1, '#2d1f47'); R(x, y + 7, 8, 6, shirt); R(x + 1, y + 13, 2, 3, '#2f4a8a'); R(x + 5, y + 13, 2, 3, '#2f4a8a'); };
  const flame = (x, y, w, h, tier) => { const [c1, c2, c3] = COLORS[tier]; for (let i = 0; i < w; i++) { const d = Math.abs(i - w / 2) / (w / 2), hh = h * Math.max(0, 1 - d * d + Math.sin(t * 7 + i) * 0.15); R(x + i, y - hh, 1, hh, c1); R(x + i, y - hh * 0.65, 1, hh * 0.65, d < 0.7 ? c2 : c1); if (d < 0.35) R(x + i, y - hh * 0.4, 1, hh * 0.4, c3); } };
  const burst = (x, y, p, col) => { if (p > 1) return; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = 4 + p * 18; R(x + Math.cos(a) * r, y + Math.sin(a) * r + p * p * 8, 2, 2, col); } };
  if (m === 3) {
    sky('#141a40', '#3a2a5a'); stars(30); R(0, 70, 160, 20, '#2a3a2a'); R(8, 40, 14, 30, '#1c2a1c'); R(136, 34, 16, 36, '#1c2a1c');
    g.fillStyle = '#ffb84d22'; g.beginPath(); g.arc(80, 66, 30 + Math.sin(t * 6) * 2, 0, 7); g.fill();
    R(68, 72, 24, 3, '#5b3a22'); R(72, 70, 16, 3, '#6b4226'); flame(71, 71, 18, 24, 1); kid(48, 60); kid(104, 60, '#5ab4ff');
  } else if (m === 7) {
    sky('#1c1245', '#7a3f6a'); stars(20); R(0, 74, 160, 16, '#2a2240'); for (let i = 0; i < 12; i++) R(i * 14, 66 - (i * 7) % 10, 12, 8 + (i * 7) % 10, '#1c1633');
    for (let i = 0; i < 7; i++) { const x = 12 + i * 21 + Math.sin(t + i) * 3, y = 62 - ((t * 5 + i * 17) % 62); g.fillStyle = '#ffd84d30'; g.beginPath(); g.arc(x + 4, y + 5, 9, 0, 7); g.fill(); R(x, y + 1, 8, 9, '#e8454d'); R(x + 1, y + 2, 6, 7, '#ff9a3c'); R(x + 3, y + 3, 2, 5, '#ffe27a'); R(x + 3, y + 10, 2, 3, '#ffd84d'); }
    kid(76, 70);
  } else if (m === 21) {
    sky('#bfe3ff', '#fff0cc'); R(124, 8, 14, 14, '#ffd84d'); R(0, 66, 160, 24, '#5fb04a'); R(0, 66, 160, 2, '#7fd060');
    for (let i = 0; i < 21; i++) { const x = 4 + (i * 15) % 150, y = 68 + (i % 3) * 6, sw = Math.sin(t * 2 + i) * 1, c = ['#ff7fb5', '#ffd84d', '#ffffff', '#a98bff', '#ff9a3c'][i % 5]; R(x + 2, y, 1, 7, '#2f7a3a'); R(x + sw, y - 4, 5, 5, c); R(x + 2 + sw, y - 2, 1, 1, '#c86a1f'); }
    R(74, 40, 4, 28, '#6b4226'); R(62, 24, 28, 18, '#2f9a4a'); R(68, 18, 16, 8, '#3dbb5a'); for (let i = 0; i < 8; i++) R(64 + (i * 7) % 24, 24 + (i * 5) % 14, 3, 3, '#ffb0cc'); kid(100, 58);
  } else if (m === 50) {
    sky('#7ec3ff', '#ffd9b8'); for (let i = 0; i < 3; i++) R((t * 4 + i * 60) % 190 - 24, 12 + i * 9, 22, 5, '#ffffff');
    for (let y = 30; y < 90; y++) { const hw = (y - 30) * 1.1; R(80 - hw, y, hw * 2, 1, y < 44 ? '#ffffff' : y < 70 ? '#7a86b8' : '#5a6498'); }
    R(80, 8, 1, 23, '#5b3a22'); for (let i = 0; i < 14; i++) R(81 + i, 9 + Math.sin(t * 6 - i * 0.6) * 1.2, 1, 8, '#e8454d'); R(85, 11, 4, 3, '#ffd84d'); kid(68, 18);
  } else if (m === 80) {
    sky('#101838', '#34508a'); stars(24); R(0, 64, 160, 26, '#1f4a7a'); for (let i = 0; i < 18; i++) R((i * 23 + t * 6) % 164 - 4, 68 + (i % 4) * 5, 8, 1, '#5a90c8');
    const a = Math.sin(t * 0.9); g.fillStyle = '#fff3b038'; g.beginPath(); g.moveTo(40, 22); g.lineTo(40 + 140 * a, 4); g.lineTo(40 + 140 * a, 44); g.closePath(); g.fill();
    R(30, 66, 24, 8, '#4a4a62'); for (let i = 0; i < 6; i++) R(36 + i * 0.4, 28 + i * 7, 12 - i * 0.8, 7, i % 2 ? '#ffffff' : '#e8454d'); R(35, 18, 14, 10, '#2d1f47'); R(37, 20, 10, 6, '#ffe27a'); R(34, 15, 16, 3, '#e8454d');
    R(106, 66, 26, 5, '#6b4226'); R(118, 52, 1, 14, '#5b3a22'); R(119, 53, 8, 8, '#ffffff'); kid(110, 51);
  } else if (m === 100) {
    sky('#0c0a28', '#2a1c50'); stars(16); const cols = ['#ff5a5f', '#ffd84d', '#5ab4ff', '#5fd068', '#ff8fc0'];
    for (let i = 0; i < 5; i++) { const p = (t * 0.55 + i * 0.23) % 1.3; burst(20 + i * 31, 18 + (i % 3) * 10, p, cols[i]); }
    for (let i = 0; i < 12; i++) { const h = 14 + (i * 11) % 20; R(i * 14, 90 - h, 12, h, '#141030'); for (let r = 0; r < h - 6; r += 5) R(i * 14 + 3, 94 - h + r, 2, 2, (i + r) % 3 ? '#ffd84d' : '#3a3460'); }
    flame(68, 50, 24, 30, 6); g.fillStyle = '#ffffff'; g.font = 'bold 13px monospace'; g.textAlign = 'center'; g.fillText('100', 80, 66);
  } else if (m === 130) {
    sky('#06102a', '#123a4a'); stars(34);
    for (let x = 0; x < 160; x += 2) { const y = 14 + Math.sin(x * 0.05 + t * 0.8) * 10 + Math.sin(x * 0.11 - t) * 4; g.fillStyle = '#5fe08a55'; g.fillRect(x, y, 2, 22); g.fillStyle = '#a98bff40'; g.fillRect(x, y - 8, 2, 12); g.fillStyle = '#4fe0d840'; g.fillRect(x, y + 16, 2, 12); }
    R(0, 70, 160, 20, '#dfeaf8'); for (const [x, h] of [[10, 22], [26, 16], [134, 20], [148, 14]]) for (let i = 0; i < h; i += 3) R(x - i / 3, 70 - h + i, i / 1.5 + 2, 3, '#12302a');
    R(66, 60, 28, 12, '#c9905a'); R(64, 56, 32, 5, '#ffffff'); R(74, 63, 6, 9, '#ffd84d'); kid(100, 58, '#7a3fc0');
  } else {
    sky('#05051a', '#1a1040'); stars(60);
    R(8, 58, 40, 40, '#3a6ad0'); R(14, 64, 14, 8, '#5fb04a'); R(30, 76, 12, 8, '#5fb04a'); R(132, 10, 16, 16, '#e8e4f4'); R(136, 14, 4, 4, '#c9c4de');
    const y = 34 + Math.sin(t * 1.6) * 4; flame(66, y + 36, 10, -1, 8);
    for (let i = 0; i < 12; i++) { const d = Math.abs(i - 6); R(62 + i, y + 24, 1, (8 - d) + Math.sin(t * 12 + i) * 3, i % 2 ? '#ffd84d' : '#ff8f3a'); }
    R(62, y - 4, 12, 28, '#ffffff'); R(64, y - 10, 8, 6, '#e8454d'); R(66, y - 13, 4, 3, '#e8454d'); R(57, y + 14, 5, 12, '#e8454d'); R(74, y + 14, 5, 12, '#e8454d'); R(64, y + 3, 8, 8, '#5ab4ff'); R(65, y + 4, 6, 6, '#ffd9b8'); R(66, y + 6, 1, 1, '#2d1f47'); R(69, y + 6, 1, 1, '#2d1f47');
    const sx = (t * 40) % 220 - 30; R(sx, 20 + sx * 0.15, 10, 1, '#ffffff'); R(sx + 10, 20 + (sx + 10) * 0.15, 2, 2, '#ffe27a');
  }
}

function dialog() {
  let d = document.getElementById('streakDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'streakDlg'; document.body.appendChild(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); }
  return d;
}
export function openScene(m, back) {
  const d = dialog(), [title, text] = SCENES[m];
  d.innerHTML = `<div class="stk-box"><canvas width="160" height="90" class="stk-scene"></canvas><b>🔥 ${m} ngày: ${title}</b><span>${text}</span><div class="row c">${back ? '<button type="button" class="btn" data-back>← Các mốc</button>' : ''}<button type="button" class="btn primary" data-x>Đóng</button></div></div>`;
  if (!d.open) d.showModal();
  animate(d.querySelector('canvas'), (g, t) => paintScene(g, m, t));
  d.querySelector('[data-back]')?.addEventListener('click', back);
  confetti(d.querySelector('.stk-box'), 36);
}
export function openGallery(days, best) {
  const d = dialog(), top = Math.max(days, best || 0);
  d.innerHTML = `<div class="stk-box"><b>🔥 Chuỗi hiện tại: ${days} ngày</b><span class="dim">Dài nhất: ${top} ngày. Chạm một mốc đã mở để xem lại cảnh.</span><div class="stk-grid">${MILES.map(m => `<button type="button" class="stk-it ${top >= m ? '' : 'locked'}" data-m="${m}" ${top >= m ? '' : 'disabled'}><canvas width="160" height="90"></canvas><small>${m} ngày${top >= m ? '' : ` · còn ${m - days}`}</small></button>`).join('')}</div><button type="button" class="btn primary" data-x>Đóng</button></div>`;
  if (!d.open) d.showModal();
  d.querySelectorAll('.stk-it').forEach(b => { const m = +b.dataset.m; paintScene(b.querySelector('canvas').getContext('2d'), m, 2); b.onclick = () => openScene(m, () => openGallery(days, best)); });
}
// vừa chạm mốc mới thì tự bật cảnh (mỗi mốc một lần)
export function checkMilestone(days) {
  const seen = store.get('prefs', 'streakfx')?.seen || [], fresh = MILES.filter(m => days >= m && !seen.includes(m));
  if (!fresh.length || document.querySelector('dialog[open]')) return;
  store.put('prefs', 'streakfx', { seen: [...seen, ...fresh] });
  openScene(fresh[fresh.length - 1]);
}
