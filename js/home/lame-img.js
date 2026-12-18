// HOME: hình Lame đang mặc đồ, kể cả đồ Hiếm / Huyền thoại (vẽ nét mượt ở lớp riêng).
import { lameGrid } from '../pass-lame.js';
import { loadArt, drawLayer, paintGrid, bobOf, hasRare, ART } from '../rare/stage.js';

const RES = 6; // điểm ảnh cho một ô khi có đồ hiếm
const TALL = 32; // chiều cao Lame thường trong tranh phòng
const BOX = [-15, -12, 31, 34]; // vùng vẽ quanh thân Lame, tính theo ô
let cache = { key: '', grid: null };

function gridOf(eq, items) {
  const key = JSON.stringify(eq);
  if (cache.key !== key) cache = { key, grid: lameGrid(eq, items, null) };
  return cache.grid;
}
function flat(grid) {
  const c = document.createElement('canvas'); c.width = grid[0].length; c.height = grid.length;
  paintGrid(c.getContext('2d'), grid);
  return c;
}

export const hasRareEq = eq => hasRare(eq);

// trả về canvas kèm điểm giữa hai chân (ax, ay) và cỡ điểm ảnh u
export function frame(eq, items, t = 0, onReady) {
  const grid = gridOf(eq, items), rows = grid.length, w = grid[0].length;
  if (hasRare(eq) && !ART) loadArt().then(() => onReady?.()).catch(() => {});
  if (!hasRare(eq) || !ART) {
    const out = document.createElement('canvas'), k = TALL / rows;
    out.width = Math.round(w * k); out.height = TALL;
    const o = out.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(flat(grid), 0, 0, out.width, TALL);
    return out;
  }
  const padL = eq.pet ? 10 : 0, [x0, y0, x1, y1] = BOX;
  const out = document.createElement('canvas'); out.width = (x1 - x0) * RES; out.height = (y1 - y0) * RES;
  const c = out.getContext('2d'), k = { t, fx: true };
  c.setTransform(RES, 0, 0, RES, -x0 * RES, -y0 * RES);
  c.translate(0, bobOf(eq, t));
  drawLayer(c, eq, k, false); paintGrid(c, grid, -padL, 0); drawLayer(c, eq, k, true);
  out.ax = (w / 2 - padL - x0) * RES; out.ay = (rows - y0) * RES; out.u = TALL / rows / RES;
  return out;
}

// vẽ Lame vừa khít một khung (tủ đồ, ô chọn món): chân đặt sát đáy, giữa
export function fit(cv, eq, items, onReady) {
  const img = frame(eq, items, 1.3, onReady), x = cv.getContext('2d');
  x.clearRect(0, 0, cv.width, cv.height);
  const rare = !!img.u, u = img.u || 1, ax = img.ax ?? img.width / 2, ay = img.ay ?? img.height;
  // đồ hiếm tỏa rộng hơn thân: chừa thêm chỗ xung quanh
  const s = u * Math.min(cv.width / (rare ? 40 : Math.max(24, img.width)), cv.height / (rare ? 46 : 34));
  x.imageSmoothingEnabled = rare;
  x.drawImage(img, cv.width / 2 - ax * s, cv.height * .94 - ay * s, img.width * s, img.height * s);
}
