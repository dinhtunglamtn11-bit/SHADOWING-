// Lame "sống" khi đang dùng vật phẩm Hiếm / Huyền thoại hoặc đang diễn một hành động: vẽ hình pixel và nét mượt chung MỘT canvas,
// nên mọi động tác có sẵn (nhảy, xoay…) kéo theo cả món đồ. Canvas nới rộng ra quanh Lame; thân Lame đứng nguyên chỗ.
// Không có món nào thì canvas trở lại đúng như cũ. Tắt trong Cài đặt → Hiệu ứng vật phẩm (hoặc tắt chuyển động) thì chỉ vẽ một hình đứng yên.
import { loadArt, addView, fitCanvas, drawLayer, paintGrid, applyPose, bobOf, hasRare, ART, ACTIONS } from './stage.js';
import { BY_ID } from './data.js';

export const rfxOn = () => { const d = document.documentElement.dataset; return d.rfx !== 'off' && d.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches; };

// khung theo ô (x tính từ cột đầu của thân Lame, y từ hàng đầu): full = chỗ hiệu ứng vẽ tới, solid = phần phải luôn nằm trong màn hình
const BOX = {
  head: { full: [-4, -7, 20, 26], solid: [0, 0, 16, 26] }, face: { full: [-4, -2, 20, 26], solid: [0, 0, 16, 26] },
  waist: { full: [-12, -4, 28, 30], solid: [-4, 0, 21, 26] }, feet: { full: [-5, 0, 21, 29], solid: [0, 0, 16, 26] },
  outfit: { full: [-5, 0, 21, 29], solid: [0, 0, 16, 26] }, hold: { full: [0, -5, 30, 27], solid: [0, 0, 26, 26] },
  pet: { full: [-13, 3, 16, 27], solid: [-11, 0, 16, 26] }, ride: { full: [-12, -6, 30, 40], solid: [-8, 0, 23, 32] },
  act: { full: [-10, -13, 27, 28], solid: [0, 0, 16, 26] },
  pet9: { full: [-13, -3, 29, 26], solid: [-11, 0, 22, 26] }, ride19: { full: [-15, -6, 38, 40], solid: [-13, 0, 30, 32] },
};
const boxOf = (eq, padL, w, act) => {
  const full = [-padL, 0, w - padL, 26], solid = full.slice();
  const add = b => { for (const [a, src] of [[full, b.full], [solid, b.solid]]) { a[0] = Math.min(a[0], src[0]); a[1] = Math.min(a[1], src[1]); a[2] = Math.max(a[2], src[2]); a[3] = Math.max(a[3], src[3]); } };
  for (const [slot, id] of Object.entries(eq)) if (BY_ID[id] && BOX[slot]) add(BOX[BY_ID[id].key] || BOX[slot]);
  if (act) add(BOX.act);
  return { full, solid };
};

const S = new WeakMap(); // canvas → trạng thái
export const isLive = cv => S.has(cv);

function draw(cv, st, t) {
  const { grid, eq, s, box, padL } = st, [x0, y0, x1, y1] = box.full, c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  const fx = rfxOn(), tt = fx ? t : 1, k = { t: tt, fx }, d = cv.width / ((x1 - x0) * s);
  let act = st.act && ACTIONS?.[st.act.key], u = 0, at = 0;
  if (act) { at = t - (st.act.t0 ||= t); u = at / (act.ms / 1000); if (u >= 1) { const done = st.act.done; st.act = null; act = null; done?.(); return; } }
  c.setTransform(s * d, 0, 0, s * d, -x0 * s * d, -y0 * s * d);
  c.translate(0, fx && !act ? bobOf(eq, tt) : 0);
  if (act) {
    const p = act.pose?.(u, at) || {}, wear = { ...eq }; delete wear.hold; // tay đang bận diễn: cất món đang cầm
    const a = { u, t: at, fx };
    c.save(); act.back?.(c, a); c.restore();
    c.save(); applyPose(c, p); c.globalAlpha = p.alpha ?? 1; drawLayer(c, wear, k, false); paintGrid(c, grid, -padL, 0); drawLayer(c, wear, k, true); c.restore();
    c.save(); act.front?.(c, a); c.restore();
  } else { drawLayer(c, eq, k, false); paintGrid(c, grid, -padL, 0); drawLayer(c, eq, k, true); }
}

function layout(cv, st) {
  const { grid, eq, s } = st, box = st.box = boxOf(eq, st.padL, grid[0].length, st.act), [x0, y0, x1, y1] = box.full, m = box.solid;
  fitCanvas(cv, (x1 - x0) * s, (y1 - y0) * s);
  // lề âm kéo phần hiệu ứng thừa ra ngoài mép, để thân Lame và món đồ đứng đúng chỗ như cũ
  cv.style.marginRight = -(x1 - m[2]) * s + 'px'; cv.style.marginLeft = -(m[0] - x0) * s + 'px'; cv.style.marginBottom = -(y1 - m[3]) * s + 'px';
  cv.style.transformOrigin = `${(8 - x0) * s}px ${(24 - y0) * s}px`;
  cv._lame = { x: (-st.padL - x0) * s, y: -y0 * s, s, w: grid[0].length * s, h: grid.length * s }; // chỗ hình pixel nằm trong canvas (để biết chạm vào đâu)
}

export function stop(cv) {
  const st = S.get(cv); if (!st) return;
  st.off?.(); S.delete(cv); delete cv._lame;
  for (const k of ['width', 'height', 'marginRight', 'marginLeft', 'marginBottom', 'transformOrigin']) cv.style[k] = '';
  cv.classList.remove('rare'); cv.width = 1;
  st.onStop?.();
}

// vẽ / cập nhật canvas cv với lưới pixel mới. Trả false nếu không cần chế độ này (người gọi tự vẽ pixel như cũ).
// opt.still: chỉ vẽ một hình; opt.onPaint: gọi sau khi đổi khung (để đặt lại vùng chạm)
export function paint(cv, grid, eq, s, opt = {}) {
  let st = S.get(cv);
  if (!hasRare(eq) && !st?.act) { stop(cv); return false; }
  if (!ART) { loadArt().then(() => opt.ready?.()).catch(() => {}); return false; }
  if (!st) { S.set(cv, st = {}); cv.classList.add('rare'); }
  Object.assign(st, { grid, eq, s, padL: eq.pet ? 10 : 0, onStop: opt.onStop });
  layout(cv, st);
  const animate = rfxOn() && !opt.still;
  if (animate || st.act) st.off ||= addView({ el: cv, auto: false, draw: t => draw(cv, st, t) });
  else { st.off?.(); st.off = null; }
  draw(cv, st, performance.now() / 1000);
  opt.onPaint?.();
  return true;
}

// diễn một hành động trên canvas đang hiện; xong thì gọi done()
export async function play(cv, key, grid, eq, s, done, opt = {}) {
  await loadArt();
  if (!ACTIONS[key]) return false;
  let st = S.get(cv);
  if (!st) { S.set(cv, st = {}); cv.classList.add('rare'); }
  const act = st.act = { key, done: () => { done?.(); } };
  paint(cv, grid, eq, s, opt);
  setTimeout(() => { if (st.act === act) { st.act = null; done?.(); } }, ACTIONS[key].ms + 800); // phòng khi ẩn tab giữa chừng; không cắt nhầm hành động sau
  return true;
}
