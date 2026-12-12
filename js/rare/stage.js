// Ghép vật phẩm Hiếm / Huyền thoại quanh Lame: hai lớp canvas nét mượt (sau lưng / trước mặt) chồng lên hình pixel.
// Một vòng vẽ chung; chỉ chạy khi có hình đang hiện trên màn hình, tự dừng khi ẩn tab. Hình vẽ chỉ nạp khi thật sự cần.
import { onScreen } from '../util.js';
import { BY_ID, isRare } from './data.js';

export let ART = null, ACTIONS = null;
let loading = null;
export function loadArt() {
  return loading ||= Promise.all([import('./art-hat.js'), import('./art-face.js'), import('./art-tail.js'), import('./art-shoe.js'), import('./art-suit.js'), import('./art-hand.js'), import('./art-pet.js'), import('./art-ride.js'), import('./actions.js')])
    .then(([h, f, t, s, u, a, p, r, ac]) => { ART = { ...h.HAT, ...f.FACE, ...t.TAIL, ...s.SHOE, ...u.SUIT, ...a.HAND, ...p.PET, ...r.RIDE }; ACTIONS = ac.ACTIONS; })
    .catch(e => { loading = null; throw e; });
}

const BACK = ['ride', 'waist', 'head', 'face', 'outfit', 'feet', 'hold', 'pet'];   // thứ tự lớp sau lưng
const FRONT = ['outfit', 'waist', 'feet', 'ride', 'face', 'head', 'hold', 'pet'];  // thứ tự lớp trước mặt
export const rareSlots = eq => Object.entries(eq || {}).filter(([, id]) => isRare(id));
export const hasRare = eq => rareSlots(eq).length > 0;
export const LIFT = 5; // số ô Lame phải nhấc lên để có chỗ cho phương tiện dưới chân

export function drawLayer(c, eq, k, front) {
  if (!ART) return;
  for (const s of front ? FRONT : BACK) {
    const it = BY_ID[eq[s]]; if (!it) continue;
    const f = ART[it.key]?.[front ? 'front' : 'back']; if (!f) continue;
    c.save(); f(c, k); c.restore();
  }
}
// phương tiện bay thì cả Lame nhấp nhô: trả về độ lệch dọc (ô)
export function bobOf(eq, t) {
  const it = BY_ID[eq?.ride]; if (!it || !ART) return 0;
  const b = ART[it.key]?.bob; return b ? Math.sin(t * 2.1) * b - b : 0;
}
const GRIDS = new WeakMap(); // vẽ lưới ra ảnh 1 điểm = 1 ô rồi phóng không làm mịn: không lộ đường kẻ giữa các ô
export function paintGrid(c, grid, ox = 0, oy = 0) {
  let cv = GRIDS.get(grid);
  if (!cv) {
    GRIDS.set(grid, cv = document.createElement('canvas')); cv.width = grid[0].length; cv.height = grid.length;
    const g = cv.getContext('2d'); grid.forEach((row, y) => row.forEach((col, x) => { if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }));
  }
  const smooth = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(cv, ox, oy); c.imageSmoothingEnabled = smooth;
}

// ---------- vòng vẽ chung ----------
const views = new Set();
let raf = 0, last = 0;
function frame(now) {
  raf = 0;
  if (document.hidden) return;
  if (now - last >= 15) { // tối đa ~60 hình / giây
    last = now; const t = now / 1000;
    for (const v of views) {
      if (!v.el.isConnected) { if (v.auto) views.delete(v); continue; }
      if (onScreen(v.el)) v.draw(t);
    }
  }
  if (views.size) raf = requestAnimationFrame(frame);
}
export const wake = () => { if (!raf && views.size && !document.hidden) raf = requestAnimationFrame(frame); };
export function addView(v) { views.add(v); wake(); return () => views.delete(v); }
export const removeView = v => views.delete(v);
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', wake);
export const viewCount = () => views.size;

export function fitCanvas(cv, cssW, cssH) {
  const d = Math.min(2.5, devicePixelRatio || 1), w = Math.round(cssW * d), h = Math.round(cssH * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  return d;
}

// ---------- hình xem trước ----------
// khung nhìn theo ô lưới cho từng ngăn: [x, y, rộng, cao]
export const VIEW = {
  hat: [-3, -5, 22, 22], face: [-1, 1, 18, 18], tail: [-12, -4, 40, 34], shoe: [0, 14, 16, 14], suit: [-4, 7, 24, 22],
  hand: [0, 0, 27, 27], pet: [-13, 5, 31, 23], pet9: [-13, -3, 42, 34], ride: [-11, 0, 38, 36], act: [-9, -10, 34, 38], all: [-8, -5, 32, 34],
};
const BASE = new WeakMap(); // Lame trơn: dựng một lần cho mỗi hàm lưới
const baseGrid = fn => BASE.get(fn) || (BASE.set(fn, fn({}, {})), BASE.get(fn));
// vẽ Lame (dạng thường) cùng món đồ, vừa khít một ô vuông cạnh px (CSS px)
export function paintPreview(cv, it, lameGridFn, t, size, fx = true) {
  const d = fitCanvas(cv, size, size), c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  if (!ART) return;
  const box = VIEW[it.key] || VIEW[it.g] || VIEW.all, s = size * d / Math.max(box[2], box[3]);
  c.setTransform(s, 0, 0, s, -box[0] * s + (size * d - box[2] * s) / 2, -box[1] * s + (size * d - box[3] * s) / 2);
  const eq = it.slot ? { [it.slot]: it.id } : {}, k = { t, fx }, bob = bobOf(eq, t), lift = c.getTransform();
  c.translate(0, bob);
  const act = it.act && ACTIONS[it.act];
  if (act) {
    const at = (t % (act.ms / 1000 + 0.6)), u = Math.min(1, at / (act.ms / 1000)), st = act.pose?.(u, at) || {};
    c.save(); act.back?.(c, { u, t: at, fx }); c.restore();
    c.save(); applyPose(c, st); c.globalAlpha = st.alpha ?? 1; paintGrid(c, baseGrid(lameGridFn)); c.restore();
    c.save(); act.front?.(c, { u, t: at, fx }); c.restore();
  } else {
    drawLayer(c, eq, k, false);
    paintGrid(c, baseGrid(lameGridFn));
    drawLayer(c, eq, k, true);
  }
  c.setTransform(lift);
}
// biến đổi thân Lame trong một hành động: dời, xoay, co giãn quanh giữa hai bàn chân
export function applyPose(c, p) {
  c.translate(8 + (p.x || 0), 24 + (p.y || 0));
  if (p.rot) c.rotate(p.rot);
  c.scale(p.sx ?? 1, p.sy ?? 1);
  c.translate(-8, -24);
}
