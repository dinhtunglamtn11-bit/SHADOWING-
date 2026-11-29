// TeaLab: cảnh đổi theo tháng game, mưa và ngày lễ. Chỉ đổi phong cảnh bên ngoài và bài trí bên trong, KHÔNG đổi cửa hàng.
// Ngày game N1 = 01/12/2026. decor là danh sách lễ đang diễn ra (xem decorOf trong tl-art.js).
export const monthOf = day => new Date(Date.UTC(2026, 11, 1) + (Math.max(1, day || 1) - 1) * 864e5).getUTCMonth() + 1;

const star = (R, x, y, p, col) => { if (p > 1) return; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = 2 + p * 11; R(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r + p * p * 5), 1, 1, col); } };
const FIRE = ['#ff5a5f', '#ffd84d', '#5ab4ff', '#5fd068', '#ff8fc0'];

// ---------- bầu trời và xa cảnh (vẽ sau dãy nhà, trước vỉa hè và cửa hàng) ----------
export function farLayer(g, R, o) {
  const { t = 0, k = 0, day = 1, decor = [], rain } = o, m = monthOf(day), night = k >= 3;
  if (decor.includes('tet') || decor.includes('newyear')) {
    if (night) for (let i = 0; i < 4; i++) star(R, 18 + i * 38, 10 + (i % 2) * 8, (t * 0.5 + i * 0.27) % 1.25, FIRE[i]);
    if (decor.includes('tet')) { R(0, 8, 60, 1, '#c2354a'); for (let i = 0; i < 6; i++) { const x = 4 + i * 10, sw = Math.round(Math.sin(t + i)); R(x + sw, 9, 5, 6, '#e8454d'); R(x + 1 + sw, 10, 3, 4, '#ffd84d'); R(x + 2 + sw, 15, 1, 2, '#ffd84d'); } } // dây đèn lồng giăng phố
  }
  if (decor.includes('ram')) { R(120, 4, 16, 16, '#fff3b0'); R(118, 7, 20, 10, '#fff3b0'); R(124, 8, 4, 4, '#e8d88a'); R(130, 13, 3, 3, '#e8d88a'); }
  if (rain) return;
  // mỗi tháng một nét ở chân trời
  if (m === 12) for (const [x, h] of [[2, 16], [14, 11], [44, 13], [152, 15]]) { for (let i = 0; i < h; i += 3) R(x - (i >> 2), 58 - h + i, 3 + (i >> 1), 3, '#2f6a52'); R(x, 58 - h - 1, 3, 2, '#ffffff'); R(x - 1, 58 - h + 6, 4, 1, '#ffffff'); } // rừng thông phủ tuyết
  else if (m === 1) { for (const x of [6, 18, 150]) { R(x, 42, 2, 16, '#6b4a3a'); R(x - 4, 44, 4, 1, '#6b4a3a'); R(x + 2, 47, 5, 1, '#6b4a3a'); R(x - 3, 50, 3, 1, '#6b4a3a'); } g.fillStyle = '#ffffff2a'; g.fillRect(0, 44, 160, 14); } // cành trơ và sương mù
  else if (m === 2 || m === 3) for (const x of [4, 16, 148]) { R(x + 4, 44, 2, 14, '#6b4226'); R(x, 36, 11, 9, m === 2 ? '#ffb0cc' : '#7fd060'); R(x + 2, 33, 7, 4, m === 2 ? '#ff7fb5' : '#a8e060'); R(x + 3, 39, 2, 2, '#ffffff'); }
  else if (m >= 4 && m <= 8) for (const x of [4, 150]) { R(x + 4, 36, 2, 22, '#8a5a36'); for (const [a, b] of [[-3, 34], [3, 31], [9, 34], [-1, 31]]) R(x + a, b, 6, 3, '#2f9a4a'); }
  else for (const x of [4, 16, 148]) { R(x + 4, 44, 2, 14, '#6b4226'); R(x, 35, 11, 10, '#e8823a'); R(x + 2, 32, 7, 4, '#ffb04a'); R(x + 6, 39, 2, 2, '#c2354a'); }
}

// đồ trên vỉa hè bên trái quán, mỗi tháng một kiểu
function streetProps(R, m, t) {
  const x = 38, y = 70;
  if (m === 12) { R(x, y - 9, 11, 9, '#ffffff'); R(x + 2, y - 16, 7, 7, '#ffffff'); R(x + 3, y - 14, 1, 1, '#2d1f47'); R(x + 7, y - 14, 1, 1, '#2d1f47'); R(x + 5, y - 12, 3, 1, '#ff8f3a'); R(x + 2, y - 10, 7, 2, '#e8454d'); R(x + 2, y - 19, 7, 3, '#2d1f47'); } // người tuyết
  else if (m === 1) { R(x, y - 24, 1, 24, '#5b3a22'); R(x + 1, y - 24, 16, 9, '#e8454d'); R(x + 3, y - 22, 3, 5, '#ffd84d'); R(x + 8, y - 22, 3, 5, '#ffd84d'); R(x + 13, y - 22, 2, 5, '#ffd84d'); R(x - 6, y - 4, 5, 4, '#5ab4ff'); R(x - 5, y - 6, 3, 2, '#ffd84d'); } // cờ mừng năm mới
  else if (m === 2) { R(x + 6, y - 18, 3, 18, '#6b4226'); for (const [a, b] of [[0, -28], [7, -31], [13, -26], [-2, -21], [6, -23], [12, -19], [3, -16]]) { R(x + a, y + b, 7, 6, '#ff9ac4'); R(x + a + 2, y + b + 2, 2, 2, '#ffffff'); } } // cây đào lớn
  else if (m >= 3 && m <= 5) { R(x - 4, y - 4, 24, 4, '#8a5a36'); for (let i = 0; i < 8; i++) { R(x - 3 + i * 3, y - 9, 1, 5, '#2f9a4a'); R(x - 4 + i * 3, y - 12 + (i % 2) * 2, 3, 3, ['#ff7fb5', '#ffd84d', '#ffffff', '#a98bff'][i % 4]); } } // luống hoa
  else if (m >= 6 && m <= 8) { R(x, y - 11, 18, 8, '#4fd1c5'); R(x + 2, y - 3, 3, 3, '#2d1f47'); R(x + 13, y - 3, 3, 3, '#2d1f47'); R(x + 8, y - 22, 1, 11, '#5b3a22'); for (let i = 0; i < 4; i++) R(x - 1 + i * 5, y - 24 + (i === 0 || i === 3 ? 1 : 0), 5, 3, i % 2 ? '#ffffff' : '#ff7fb5'); for (let i = 0; i < 3; i++) R(x + 3 + i * 5, y - 14, 3, 3, ['#ff7fb5', '#fff3b0', '#c9905a'][i]); } // xe kem
  else { for (const [a, w] of [[-4, 10], [3, 12], [12, 9]]) R(x + a, y - 3, w, 3, '#e8823a'); R(x + 2, y - 10, 9, 8, '#ff8f3a'); R(x + 4, y - 8, 1, 2, '#2d1f47'); R(x + 8, y - 8, 1, 2, '#2d1f47'); R(x + 4, y - 5, 5, 1, '#2d1f47'); R(x + 6, y - 12, 2, 2, '#2f9a4a'); } // bí ngô, đống lá
}

// ---------- lớp trước (vẽ sau cùng: mặt đường, hạt bay, mưa) ----------
export function nearLayer(g, R, o, G) {
  const { t = 0, day = 1, decor = [], rain, open = true } = o, m = monthOf(day);
  if ((G?.x0 ?? 90) > 60) streetProps(R, m, t); // quán lớn thì nhường chỗ
  if (rain) {
    for (const [x, y, w] of [[14, 80, 22], [64, 92, 30], [112, 82, 18], [140, 95, 16], [40, 66, 12]]) { R(x, y, w, 2, '#8fa8d8'); R(x + 3, y - 1, w - 6, 1, '#b8ccee'); const p = (t * 1.6 + x * 0.07) % 1; R(x + (w >> 1) - Math.round(p * 4), y, 1, 1, '#ffffff'); R(x + (w >> 1) + Math.round(p * 4), y, 1, 1, '#ffffff'); } // vũng nước gợn vòng
    for (let i = 0; i < 3; i++) { const x = ((t * (5 + i) + i * 58) % 185) - 14, y = 62 + i * 2, c = ['#e8454d', '#ffd84d', '#5ab4ff'][i]; R(x + 2, y - 5, 8, 2, c); R(x, y - 3, 12, 2, c); R(x + 6, y - 7, 1, 2, '#2d1f47'); R(x + 6, y - 1, 1, 5, '#5b3a22'); R(x + 4, y + 1, 4, 3, '#ffd9b8'); R(x + 3, y + 4, 6, 6, '#4a4378'); R(x + 4, y + 10, 2, 3, '#2d1f47'); R(x + 7, y + 10, 2, 3, '#2d1f47'); } // người che ô đi ngang
    if (open) { R(G.x0 - 2, G.awnY + 7, G.x1 - G.x0 + 4, 1, '#bfe3ff'); for (let x = G.x0; x < G.x1; x += 7) R(x, G.awnY + 8 + Math.round((t * 18 + x) % 8), 1, 2, '#bfe3ff'); } // nước nhỏ từ mái hiên
    g.fillStyle = '#2a3a6a24'; g.fillRect(0, 0, 160, 100);
    return;
  }
  const fall = (n, col, speed, w) => { for (let i = 0; i < n; i++) { const x = ((i * 41 + Math.sin(t * 0.9 + i) * 6 + t * 4) % 166) - 3, y = (i * 29 + t * speed) % 98; R(x, y, w, w > 1 && i % 2 ? 1 : w, Array.isArray(col) ? col[i % col.length] : col); } };
  if (decor.includes('tet')) { for (let i = 0; i < 7; i++) { const x = (i * 27 + Math.sin(t + i) * 5) % 156, y = (i * 33 + t * 9) % 94; R(x, y, 4, 5, '#e8454d'); R(x + 1, y + 1, 2, 2, '#ffd84d'); } fall(12, ['#ffd84d', '#ffb0cc'], 7, 2); } // bao lì xì và cánh mai, đào rơi
  else if (m === 12) { if (!decor.includes('snow')) fall(14, '#ffffff', 6, 1); for (let x = 2; x < 160; x += 13) R(x, 72 + (x % 3), 7, 1, '#ffffff'); }
  else if (m === 2) fall(10, ['#ffb0cc', '#ff7fb5'], 7, 2);
  else if (m >= 3 && m <= 5) fall(8, ['#ffffff', '#fff3a8'], 5, 1);
  else if (m >= 9 && m <= 11) fall(9, ['#e8823a', '#c2354a', '#ffb04a'], 9, 2);
}

// ---------- bên trong quán ----------
export function roomLayer(g, R, o) {
  const { t = 0, day = 1, decor = [], rain, k = 0 } = o, m = monthOf(day), blink = i => ((t | 0) + i) % 2;
  const winX = 12, winW = 34; // khung cửa sổ bên trái
  if (rain) {
    for (let i = 0; i < 26; i++) { const x = winX + (i * 13) % winW, y = 9 + ((i * 7 + t * 26) % 26); R(x, y, 1, 3, '#bfe3ff'); }
    R(70, 74, 7, 10, '#5b5478'); for (let i = 0; i < 3; i++) { R(71 + i * 2, 66 + i, 1, 9, '#5b3a22'); R(70 + i * 2, 64 + i, 3, 3, ['#e8454d', '#ffd84d', '#5ab4ff'][i]); } // ống cắm ô
  } else if (m === 12) for (let i = 0; i < 14; i++) R(winX + (i * 11 + t * 2) % winW, 9 + ((i * 5 + t * 7) % 27), 1, 1, '#ffffff'); // tuyết ngoài cửa sổ
  else if (m === 2) for (let i = 0; i < 8; i++) R(winX + (i * 9 + t * 3) % winW, 9 + ((i * 7 + t * 5) % 27), 2, 1, '#ffb0cc');
  // rèm cửa sổ và khăn trải bàn đổi màu theo tháng
  const [c1, c2] = m === 12 ? ['#2f8a4a', '#e8454d'] : m === 1 ? ['#2f5fd0', '#e4f4ff'] : m === 2 ? ['#ff7fb5', '#ffd6e7'] : m <= 5 ? ['#5fb04a', '#fff3a8'] : m <= 8 ? ['#1fa8b8', '#e4fff8'] : ['#c8661f', '#ffd9a0'];
  for (const x of [9, 44]) { R(x, 8, 5, 22, c1); R(x, 8, 5, 2, c2); R(x, 22, 5, 2, c2); }
  const tables = (o.stage || 1) === 2 ? 2 : (o.stage || 1) === 3 ? 4 : (o.stage || 1) >= 4 ? 6 : 0;
  for (let i = 0; i < tables; i++) { const x = 8 + (i % 3) * 26, y = 72 + Math.floor(i / 3) * 14; R(x + 5, y, 8, 3, c1); R(x + 6, y + 1, 6, 1, c2); }
  if (!tables) { R(8, 64, 60, 2, c1); for (let x = 10; x < 66; x += 6) R(x, 66, 3, 2, c2); }
  // dải trang trí theo tháng dưới trần
  const garland = (a, b) => { for (let x = 2; x < 158; x += 7) { const y = 4 + Math.round(Math.sin(x / 12) * 1.5); R(x, y, 7, 1, '#5b3a22'); R(x + 2, y + 1, 3, 3, (x / 7 | 0) % 2 ? a : b); } };
  if (m === 12) { garland('#2f9a4a', '#e8454d'); R(52, 30, 3, 8, '#ffffff'); R(52, 28, 3, 2, '#ffd84d'); }
  else if (m === 1) { garland('#5ab4ff', '#ffffff'); R(60, 31, 18, 10, '#ffffff'); R(60, 31, 18, 3, '#e8454d'); for (let i = 0; i < 8; i++) R(62 + (i % 4) * 4, 36 + (i >> 2) * 3, 2, 2, '#5b5478'); } // tờ lịch năm mới
  else if (m === 2) { garland('#ff7fb5', '#ffd84d'); if (!decor.includes('tet')) { R(64, 36, 7, 6, '#5ab4ff'); R(67, 22, 1, 14, '#6b4226'); for (const [a, b] of [[62, 24], [69, 22], [64, 29], [72, 28], [66, 19]]) R(a, b, 3, 3, '#ff7fb5'); } } // bình đào
  else if (m >= 3 && m <= 5) { garland('#7fd060', '#fff3a8'); R(64, 36, 8, 6, '#c9905a'); for (let i = 0; i < 3; i++) { R(66 + i * 2, 28 + i, 1, 8, '#2f9a4a'); R(65 + i * 2, 26 + i, 3, 3, ['#ff7fb5', '#ffd84d', '#a98bff'][i]); } }
  else if (m >= 6 && m <= 8) { garland('#ffd84d', '#4fd1c5'); R(64, 22, 12, 12, '#4fd1c5'); R(69, 23, 2, 10, '#ffffff'); R(65, 27, 10, 2, '#ffffff'); R(69, 34, 2, 8, '#9a93c4'); } // quạt
  else { garland('#e8823a', '#c2354a'); R(62, 34, 14, 8, '#e8823a'); R(65, 36, 2, 2, '#2d1f47'); R(71, 36, 2, 2, '#2d1f47'); R(68, 31, 2, 3, '#2f9a4a'); }
  // ---------- lễ ----------
  if (decor.includes('noel')) for (const x of [92, 108, 124]) { R(x, 61, 4, 7, '#e8454d'); R(x, 66, 6, 3, '#e8454d'); R(x, 61, 4, 2, '#ffffff'); }  // vớ treo quầy (cây thông đã có sẵn)
  if (decor.includes('newyear')) { for (let i = 0; i < 24; i++) R((i * 37) % 158, 8 + ((i * 11 + t * 8) % 50), 2, 1, FIRE[i % 5]); }
  if (decor.includes('tet')) {
    for (const x of [3, 85]) { R(x, 6, 4, 28, '#c2354a'); R(x, 6, 4, 1, '#ffd84d'); for (let y = 10; y < 32; y += 5) R(x + 1, y, 2, 3, '#ffd84d'); } // câu đối
    R(64, 34, 10, 8, '#e8454d'); R(68, 18, 2, 16, '#6b4226'); for (const [a, b] of [[62, 20], [70, 17], [64, 25], [72, 24], [60, 28], [74, 29], [66, 13]]) R(a, b, 4, 4, '#ffd84d'); // chậu mai
    for (const [x, y] of [[112, 50], [118, 50], [115, 45]]) { R(x, y, 6, 6, '#2f8a3a'); R(x + 2, y, 2, 6, '#e8d88a'); R(x, y + 2, 6, 2, '#e8d88a'); } // bánh chưng trên quầy
    for (let i = 0; i < 5; i++) { const x = 8 + i * 12, sw = Math.round(Math.sin(t + i)); R(x + sw, 44, 4, 6, '#e8454d'); R(x + 1 + sw, 45, 2, 2, '#ffd84d'); } // bao lì xì treo
  }
  if (decor.includes('valentine')) { for (const [x, y, c] of [[52, 18, '#ff5a5f'], [57, 12, '#ff8fc0'], [80, 15, '#ff5a5f']]) { const by = y + Math.round(Math.sin(t * 1.4 + x)); R(x, by, 3, 2, c); R(x + 3, by, 3, 2, c); R(x, by + 2, 6, 2, c); R(x + 1, by + 4, 4, 1, c); R(x + 2, by + 5, 2, 1, c); R(x + 3, by + 6, 1, 8, '#9a93c4'); } R(128, 50, 5, 6, '#5ab4ff'); for (let i = 0; i < 3; i++) R(127 + i * 3, 46 + (i % 2), 3, 3, '#e8454d'); } // bóng tim, hoa trên quầy
  if (decor.includes('ram')) { for (let i = 0; i < 4; i++) { const x = 14 + i * 22, y = 4 + Math.round(Math.sin(t + i)); R(x + 3, 3, 1, y + 2, '#5b3a22'); R(x, y + 5, 8, 8, '#ffd84d'); R(x + 1, y + 6, 6, 6, '#ff9a3c'); R(x + 2, y + 7, 4, 4, '#ffd84d'); } }
  if (day === 1) { for (let x = 86; x < 158; x += 8) { R(x, 55, 5, 3, '#e8454d'); R(x + 2, 58, 1, 3, '#ffd84d'); } for (const x of [78, 150]) { R(x, 74, 8, 8, '#c9905a'); for (let i = 0; i < 6; i++) R(x - 2 + (i * 3) % 10, 66 + (i % 3) * 3, 4, 4, ['#ff7fb5', '#ffd84d', '#ffffff'][i % 3]); } } // ngày khai trương: nơ và lẵng hoa
  if (k >= 3 && decor.length) { g.fillStyle = '#ffd84d14'; g.fillRect(0, 0, 160, 100); }
}
