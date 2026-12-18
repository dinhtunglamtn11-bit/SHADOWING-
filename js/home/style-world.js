// HOME mở thêm khi SỞ HỮU khung / nền hồ sơ (mua ở cửa hàng): phong cảnh và thời tiết ở vườn, trước cổng; 6 sự kiện Huyền thoại.
// Phong cảnh đặt theo tọa độ isometric của khu (đi theo khi kéo); thời tiết và sự kiện vẽ theo màn hình 440 × 372.
import { ell, dv, dot, poly, line, glow, spark, star5, at, alpha, loop, fade, rnd, rgba, leaf, flower, flame, ribbon, TAU, INK } from '../rare/kit.js';
import { ownedOf } from '../style/data.js';

export const EVENTS = { fr_dragon: ['Ngày rồng ghé vườn', 'Rồng tặng một viên ngọc'], fr_phoenix: ['Đêm lửa phượng', 'Phượng thả xuống một chiếc lông vàng'], fr_galaxy: ['Chợ sao rơi', 'Bạn nhặt được một ngôi sao'], bg_islands: ['Lễ hội khí cầu', 'Khí cầu thả quà'], bg_wish: ['Đêm ước nguyện', 'Đèn ước nguyện gửi lại lộc'], bg_dock: ['Tàu vũ trụ ghé phố', 'Phi hành đoàn gửi quà'] };
const hash = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
// mỗi sự kiện đã mở rơi vào đúng một thứ trong tuần, tuần nào cũng đổi thứ
export function eventOn(day, ids) {
  const d = new Date(day + 'T00:00:00Z'), week = Math.floor((d / 864e5 + 3) / 7), dow = (d.getUTCDay() + 6) % 7;
  const owned = [...ownedOf(ids, 'fr').map(k => 'fr_' + k), ...ownedOf(ids, 'bg').map(k => 'bg_' + k)].filter(k => EVENTS[k]);
  return owned.find(k => hash(k + week) % 7 === dow) || '';
}
export const prizeOf = (key, day) => 30 + hash(key + day) % 51; // 30–80 xu

const post = (c, x, y, h, col = '#8a5a30') => line(c, [x, y, x, y - h], col, 3);
// ---------- phong cảnh: [khu 3 vườn / 4 cổng] → [x, y] trong tọa độ khu ----------
const SCENE = {
  bamboo: [[20, -24], [60, -26], [100, -28], [140, -30], (c, t, i) => { [-7, 0, 7].forEach((dx, k) => { const s = Math.sin(t + i + k) * 2; line(c, [dx, 0, dx + s, -46 - k * 5], '#5f9a2a', 3.4); [-14, -28].forEach(y => line(c, [dx - 2, y, dx + 2, y], '#2f5a1a', 1.4)); leaf(c, dx + s, -46 - k * 5, 13, -0.4 + k * 0.5, '#8ac85a', '#2f5a1a', 0.7); leaf(c, dx + s, -44 - k * 5, 12, 2.6 + k * 0.4, '#7fc43a', '#2f5a1a', 0.7); }); }],
  wood: [[0, 250], [0, 285], [0, 320], [0, 355], c => { [-9, 3].forEach(dx => { poly(c, [dx, 0, dx, -18, dx + 3, -22, dx + 6, -18, dx + 6, 0], '#c89058', INK, 1); }); line(c, [-12, -13, 12, -6], '#9a6a3a', 2.6); line(c, [-12, -6, 12, 1], '#9a6a3a', 2.6); }],
  flower: [[118, 44], [146, 52], [30, 110], (c, t, i) => { ell(c, 0, 0, 18, 8, '#8a5a3a', INK, 1); for (let k = 0; k < 7; k++) { const x = -13 + k * 4.4, y = -4 - (k % 2) * 5 + Math.sin(t * 2 + k + i) * 0.8; line(c, [x, 1, x, y], '#3f8a48', 1.2); flower(c, x, y, 4.4, ['#ff8fb8', '#ffd84d', '#fff', '#c9a8ff'][(k + i) % 4], '#ff9f43', 5, k); } }],
  shell: [[350, 300], (c, t) => { ell(c, 0, 0, 36, 17, '#c8a870', INK, 1.4); ell(c, 0, -1, 31, 13, '#6ac8e8', null); [0, 1].forEach(k => { const u = (t / 3 + k / 2) % 1; ell(c, -8 + k * 18, -2 + k * 3, u * 12, u * 5, null, rgba('#ffffff', 1 - u), 1); }); leaf(c, 8, -3, 12, 0.3, '#5fa83a', null); dot(c, 14, -4, 3, '#ff9ab0'); star5(c, -30, 12, 6, '#ff9f6a', INK, 0.8); }],
  ticket: [[34, 96], c => { post(c, 0, 0, 24); ell(c, 0, -30, 17, 8, '#e8f0ff', INK, 1.2); poly(c, [-4, -30, -14, -16, -6, -16, 6, -28], '#4aa8ff', INK, 1); poly(c, [-12, -32, -20, -44, -14, -43, -5, -34], '#4aa8ff', INK, 1); [0, 6, 12].forEach(x => dot(c, x - 2, -32, 2, '#57c8ff')); line(c, [8, -36, 8, -46], '#e8402a', 2); poly(c, [8, -46, 17, -43, 8, -40], '#e8402a', null); }],
  candy: [[71, 222], [71, 254], [71, 286], [71, 318], [71, 350], c => { [[-6, -2, '#ff8fb8'], [6, 1, '#7affc0'], [0, 8, '#ffd84d'], [-2, -10, '#c9a8ff']].forEach(([x, y, col]) => { ell(c, x, y, 6, 3.6, col, '#7a1a3a', 0.8); line(c, [x - 3, y - 1, x + 3, y + 1], '#fff', 1); }); }],
  autumn: [[390, 60], (c, t) => { post(c, 0, 0, 40, '#6a4220'); [[0, -52, 22], [-17, -40, 14], [17, -42, 15], [0, -70, 13]].forEach(([x, y, r], i) => dot(c, x, y, r, ['#e8602a', '#c0392b', '#ff8a2e'][i % 3])); for (let i = 0; i < 16; i++) leaf(c, -24 + rnd(i) * 48, -72 + rnd(i + 9) * 42, 8, i, ['#ffb02e', '#e8402a'][i % 2], null); loop(t, 5, 4, (u, i, a) => leaf(c, -20 + a * 40 - u * 14, -44 + u * 50, 7, t * 2 + i, '#ff7a2e', null)); }],
  wave: [[430, 250], (c, t) => { ell(c, 0, 0, 52, 70, '#f0d890', '#b89850', 1.4, -0.5); ell(c, 24, 6, 24, 52, '#57b8e8', null, 0, -0.5); [0, 1, 2].forEach(k => dv(c, `M${4 + Math.sin(t * 2 + k) * 3} ${-26 + k * 24}q8 -6 16 0`, null, '#ffffff', 2)); post(c, -22, -8, 26, '#c0c8d8'); poly(c, [-44, -34, -22, -46, 0, -34], '#ff5a4a', INK, 1); star5(c, -8, 30, 6, '#ff9f6a', INK, 0.8); }],
  lantern: [[40, 350], [120, 350], [200, 350], [280, 350], (c, t, i) => { post(c, 0, 0, 40, '#8a1d20'); line(c, [0, -38, 12, -38], '#8a1d20', 2); at(c, 12, -36, Math.sin(t * 2 + i) * 0.18, () => { glow(c, 0, 9, 16, '#ffb02e', 0.6); ell(c, 0, 9, 7, 8, '#e8402a', INK, 1); line(c, [-4, 2, 4, 2], '#ffd84d', 2); line(c, [-4, 16, 4, 16], '#ffd84d', 2); }); }],
  ice: [[350, 36], (c, t) => { ell(c, 0, 4, 34, 14, '#eef6ff', '#9ac0e0', 1); ell(c, 0, -8, 13, 12, '#fff', INK, 1); ell(c, 0, -26, 9, 9, '#fff', INK, 1); dot(c, -3, -28, 1.4, INK); dot(c, 3, -28, 1.4, INK); poly(c, [0, -25, 9, -23, 0, -23], '#ff8a2e', INK, 0.6); line(c, [-9, -18, 9, -18], '#e8402a', 3); line(c, [-12, -10, -23, -20], '#6a4220', 1.6); line(c, [12, -10, 23, -20], '#6a4220', 1.6); loop(t, 8, 2.6, (u, i, a, b) => dot(c, -30 + a * 60, -50 + u * 55, 1.2 + b, rgba('#ffffff', fade(u)))); }],
  neon: [[26, 40], (c, t) => { post(c, -18, 0, 34, '#3a3a4a'); post(c, 18, 0, 34, '#3a3a4a'); c.fillStyle = '#14102a'; c.fillRect(-28, -58, 56, 26); const on = Math.sin(t * 9) > -0.95; c.save(); c.shadowBlur = on ? 8 : 0; c.shadowColor = '#ff4fd8'; c.strokeStyle = on ? '#ff7ae2' : '#6a2a5a'; c.lineWidth = 2; c.strokeRect(-26, -56, 52, 22); c.fillStyle = '#8df6ff'; c.font = '700 13px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAME', 0, -44); c.restore(); }],
  jade: [[71, 92], c => { [-20, 20].forEach(x => { c.fillStyle = '#9aa8a0'; c.fillRect(x - 5, -44, 10, 44); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(x - 5, -44, 10, 44); line(c, [x - 5, -28, x + 5, -28], '#6a7870', 1); line(c, [x - 5, -13, x + 5, -13], '#6a7870', 1); }); poly(c, [-32, -44, -26, -56, 26, -56, 32, -44], '#5f8a70', INK, 1.2); ell(c, 0, -50, 5, 5, '#5fe0a8', INK, 1); leaf(c, -24, -44, 11, 2, '#5fa83a', null); leaf(c, 26, -52, 11, 0.6, '#5fa83a', null); }],
};

const YARD_X = [130, 280, 85, 350, 120, 420, 490, 560, 630, 700, 770, 840, 910];
export function scenery(c, area, ox, oy, t, ids) {
  if (area !== 3 && area !== 4) return;
  if (area === 4) { oy = 100 + ox / 2; ox += 220; } // phố vẽ theo gốc riêng, sân nhà trượt chéo khi kéo
  for (const k of ownedOf(ids, 'fr')) {
    const list = SCENE[k]; if (!list) continue;
    const draw = list[list.length - 1];
    // ở trước cổng, cùng phong cảnh đó nằm dọc sân nhà (dưới hàng rào), tránh lối đi; kéo dọc phố để xem hết
    const n = Object.keys(SCENE).indexOf(k), spots = area === 3 ? list.slice(0, -1) : [[YARD_X[n], 232 + (n % 2) * 38]];
    spots.forEach(([x, y], i) => at(c, ox + x - y, oy + (x + y) / 2, 0, () => draw(c, t, i)));
  }
  if (ownedOf(ids, 'fr').includes('star')) { for (const [a, b] of [[0, 220], [220, 440]]) { dv(c, `M${a} 6Q${(a + b) / 2} 40 ${b} 6`, null, '#3a3a4a', 1); for (let i = 1; i < 8; i++) { const u = i / 8, x = a + (b - a) * u, y = 6 + 68 * u * (1 - u), col = ['#ffd84d', '#ff7ad0', '#7affc0', '#8fd3ff'][i % 4]; glow(c, x, y + 3, 7, col, 0.45 + 0.4 * Math.sin(t * 3 + i)); dot(c, x, y + 3, 2.4, col); } } }
}

// ---------- thời tiết theo nền hồ sơ đã có: mỗi ngày một kiểu trong số đã mở ----------
const fall = (c, t, n, speed, fn) => loop(t, n, speed, (u, i, a) => fn(((a * 500 - u * 60) % 460 + 460) % 460 - 10, u * 390 - 10, i));
const wash = (c, col, a) => { c.fillStyle = rgba(col, a); c.fillRect(0, 0, 440, 372); };
const WEATHER = {
  meadow: (c, t) => [0, 1, 2, 3].forEach(i => { const x = 220 + Math.cos(t * (0.3 + i * 0.07) + i * 2) * 170, y = 150 + Math.sin(t * (0.5 + i * 0.1) + i) * 90, f = Math.abs(Math.sin(t * 11 + i)), col = ['#ffb02e', '#8fd3ff', '#ff8fb8', '#ffe36b'][i]; [-1, 1].forEach(d => ell(c, x + d * f * 4, y, f * 4, 3.4, col, INK, 0.7)); line(c, [x, y - 3, x, y + 4], INK, 1.2); }),
  rain: (c, t) => { wash(c, '#1a2a5a', 0.18); fall(c, t, 90, 0.8, (x, y) => line(c, [x, y, x - 3, y + 10], '#bfe0ffcc', 1.2)); [[90, 300], [300, 330], [210, 260]].forEach(([x, y], i) => { ell(c, x, y, 24, 8, '#6a9ac888', null); const u = (t + i * 0.4) % 1; ell(c, x + i * 3, y, u * 14, u * 5, null, rgba('#ffffff', 1 - u), 1); }); },
  snow: (c, t) => fall(c, t, 70, 6, (x, y, i) => dot(c, x + Math.sin(t + i) * 8, y, 1.2 + rnd(i) * 2, '#ffffffee')),
  sakura: (c, t) => fall(c, t, 34, 6, (x, y, i) => at(c, x, y, t * 2 + i, () => ell(c, 0, 0, 3.6, 2, '#ffb0cc', null))),
  maple: (c, t) => fall(c, t, 20, 5, (x, y, i) => leaf(c, x, y, 10, t * 2 + i, ['#e8402a', '#ffb02e', '#c0602a'][i % 3], null)),
  sunset: c => { const g = c.createLinearGradient(0, 0, 0, 372); g.addColorStop(0, 'rgba(255,90,60,0.28)'); g.addColorStop(0.6, 'rgba(255,170,60,0.14)'); g.addColorStop(1, 'rgba(120,40,120,0.12)'); c.fillStyle = g; c.fillRect(0, 0, 440, 372); },
  stars: (c, t) => { wash(c, '#0a0a3a', 0.22); for (let i = 0; i < 40; i++) spark(c, rnd(i) * 440, rnd(i + 7) * 190, 1 + rnd(i + 3) * 3, '#fff8d0', 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + i))); },
  lavender: (c, t) => loop(t, 6, 18, (u, i, a, b) => { c.fillStyle = 'rgba(230,220,255,0.20)'; c.beginPath(); c.ellipse(u * 640 - 100, 80 + b * 240, 90, 18, 0, 0, TAU); c.fill(); }),
  ocean: (c, t) => { ['#ff5a5a', '#ffb02e', '#ffe36b', '#5fd87a', '#57a8ff', '#b07aff'].forEach((col, i) => { c.strokeStyle = rgba(col, 0.55); c.lineWidth = 5; c.beginPath(); c.arc(220, 250, 215 - i * 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); fall(c, t, 30, 1, (x, y) => line(c, [x, y, x - 1, y + 7], '#dff6ffaa', 1)); },
  city: (c, t) => { wash(c, '#1a0a3a', 0.2); loop(t, 4, 2.4, (u, i) => { const n = Math.floor(t / 2.4 + i / 4), x = 40 + rnd(i + n * 7) * 360, y = 24 + rnd(i + n * 3) * 80, col = ['#ffd84d', '#6ff0ff', '#ff7ad0', '#9aff8a'][i]; for (let k = 0; k < 14; k++) { const a = k * TAU / 14, d = u * 38; alpha(c, fade(u), () => line(c, [x + Math.cos(a) * d * 0.6, y + Math.sin(a) * d * 0.6, x + Math.cos(a) * d, y + Math.sin(a) * d], col, 2)); } }); },
  lava: (c, t) => { wash(c, '#ff3a10', 0.16); loop(t, 18, 5, (u, i, a) => dot(c, a * 440 + Math.sin(t + i) * 8, 372 - u * 300, 2 * (1 - u) + 0.6, rgba('#ffb02e', fade(u)))); },
  festival: (c, t) => loop(t, 12, 14, (u, i, a, b) => { const x = a * 440 + Math.sin(t + i) * 8, y = 400 - u * 420, r = 5 + b * 4; glow(c, x, y, r * 2.4, '#ffb02e', 0.5); poly(c, [x - r * 0.7, y - r, x + r * 0.7, y - r, x + r, y + r * 0.8, x - r, y + r * 0.8], '#ff7a2e', '#8a2a10', 1); }),
  aurora: (c, t) => [['#4dffb0', 26, 0], ['#59c8ff', 48, 2], ['#b07aff', 34, 4]].forEach(([col, y, ph]) => { for (let x = 0; x <= 440; x += 6) { const yy = y + Math.sin(x / 60 + t * 0.6 + ph) * 16; const g = c.createLinearGradient(0, yy - 24, 0, yy + 24); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.5, rgba(col, 0.3)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x, yy - 24, 6, 48); } }),
};
export const weatherOn = (day, ids) => { const list = ownedOf(ids, 'bg').filter(k => WEATHER[k]); return list.length ? list[hash(day) % list.length] : ''; };
export function weather(c, area, t, day, ids) { if (area !== 3 && area !== 4) return; const k = weatherOn(day, ids); if (k) WEATHER[k](c, t); }

// ---------- sự kiện: một nhân vật bay trên trời, chạm để nhận xu ----------
export const eventAt = t => [330 + Math.sin(t * 0.7) * 40, 86 + Math.sin(t * 1.3) * 14];
const ART = {
  fr_dragon: (c, t) => { ribbon(c, u => [u * 60 - 4, Math.sin(u * 8 - t * 5) * 8 * u], u => 15 * (1 - u * 0.8), '#3ec98a', '#0e4a34', 1.4, 34); ell(c, -8, 0, 13, 11, '#4fe0a0', '#0e4a34', 1.4); [-4, 4].forEach(dy => { dot(c, -12, dy, 2.4, '#fff'); dot(c, -13, dy, 1.2, INK); line(c, [-4, dy * 2, 8, dy * 4], '#ffd84d', 2.4); }); glow(c, -24, 4, 10, '#fff2b0', 0.9); dot(c, -24, 4, 4, '#fff'); },
  fr_phoenix: (c, t) => { const f = Math.sin(t * 6) * 0.3; [-1, 1].forEach(d => [-1.2, -0.8, -0.4, 0].forEach((a, i) => leaf(c, d * 4, 0, 32 - i * 4, (d > 0 ? a : Math.PI - a) + f * d, i % 2 ? '#ff8a2e' : '#e8402a', '#7a1d10', 0.9))); ell(c, 0, 6, 8, 12, '#ffb02e', '#7a1d10', 1.2); dot(c, 0, -6, 7, '#ffb02e'); dot(c, -2, -7, 1.3, INK); dot(c, 2, -7, 1.3, INK); [0, 1, 2].forEach(i => flame(c, -6 + i * 6, 32, 14, 7, t + i, ['#ff5a2e', '#ffd84d', '#fff'])); },
  fr_galaxy: (c, t) => { loop(t, 14, 1.6, (u, i, a) => spark(c, -30 + a * 60, -20 + u * 60, 3.4 * (1 - u) + 1, ['#fff', '#8fd3ff', '#ff9ee8'][i % 3])); star5(c, 0, 0, 15, '#ffe36b', INK, 1.4, Math.sin(t * 2) * 0.3); dot(c, -4, -2, 1.6, INK); dot(c, 4, -2, 1.6, INK); },
  bg_islands: (c, t) => [[-26, 8, '#ff5a4a'], [20, 14, '#7affc0'], [0, -6, '#ffd84d']].forEach(([x, y, col], i) => { const yy = y + Math.sin(t * 2 + i) * 4; ell(c, x, yy, 11, 13, col, INK, 1.2); line(c, [x - 6, yy + 11, x - 3, yy + 20], INK, 0.8); line(c, [x + 6, yy + 11, x + 3, yy + 20], INK, 0.8); c.fillStyle = '#8a5a30'; c.fillRect(x - 4, yy + 20, 8, 6); }),
  bg_wish: (c, t) => { glow(c, 0, 4, 34, '#ffb02e', 0.6); poly(c, [-11, -16, 11, -16, 15, 14, -15, 14], '#ffd8a0', '#8a2a10', 1.4); dot(c, 0, 10, 4, '#ff7a2e'); star5(c, 0, -3, 5, '#e8402a'); loop(t, 8, 2, (u, i, a) => spark(c, -26 + a * 52, 24 - u * 50, 3, '#fff2b0', fade(u))); },
  bg_dock: (c, t) => { loop(t, 7, 0.6, v => dot(c, 24 + v * 26, 3, 5 * (1 - v), rgba('#8fd3ff', 1 - v))); ell(c, 0, 0, 26, 10, '#dfe6f8', INK, 1.4); ell(c, 0, -7, 11, 9, '#8fd3ff', INK, 1.2); [-14, 0, 14].forEach((x, i) => dot(c, x, 3, 3, Math.sin(t * 6 + i) > 0 ? '#ff5a4a' : '#ffd84d')); alpha(c, 0.25 + 0.15 * Math.sin(t * 4), () => poly(c, [-10, 9, 10, 9, 24, 56, -24, 56], '#fff2b0', null)); },
};
export function event(c, t, key) { if (!ART[key]) return; const [x, y] = eventAt(t); at(c, x, y, 0, () => ART[key](c, t)); glow(c, x, y - 34, 9, '#fff2b0', 0.9); c.fillStyle = INK; c.font = '700 14px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, y - 34); }
