// AQUA: chế độ tập trung. Chỉ còn bể cá, nằm ngang, phủ kín màn, có đồng hồ.
// Không cho xu, không ghi dữ liệu chơi (phần thưởng theo giờ học là việc của Pomodoro).
import { sfx } from './sound.js';

export const TIMES = [0, 15, 25, 45, 60]; // phút; 0 = không hẹn giờ
export const clock = sec => {
  const s = Math.max(0, Math.floor(sec)), h = Math.floor(s / 3600), p = n => String(n).padStart(2, '0');
  return (h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
};
// điện thoại đang cầm dọc mà máy không tự xoay được thì tự quay khung game 90 độ
export const needTurn = (w, h, touch) => h > w && (touch || w < 600);

const KEY = 'aqua:focus';
let root = null, t0 = 0, min = 0, rang = false, timer = 0, lock = null, after = () => {};

export const focusing = () => !!root;

const el = s => root.querySelector(s);
function paint() {
  if (!root) return;
  const sec = (Date.now() - t0) / 1000, done = min && sec >= min * 60;
  el('.aq-ftime').textContent = !min ? `⏱ ${clock(sec)}` : done ? `✓ ${min} phút` : `⏳ ${clock(min * 60 - sec + .999)}`;
  if (done && !rang) {
    rang = true; sfx('d_bell');
    el('.aq-fmsg').textContent = `Xong ${min} phút rồi. Nghỉ mắt một chút nhé.`;
    el('.aq-fmsg').hidden = false;
  }
}
function turn() {
  if (!root) return;
  const w = innerWidth, h = innerHeight, on = needTurn(w, h, matchMedia('(pointer: coarse)').matches);
  root.classList.toggle('rot', on);
  root.style.setProperty('--fw', w + 'px'); root.style.setProperty('--fh', h + 'px');
}
const keepAwake = () => navigator.wakeLock?.request('screen').then(l => { if (root) lock = l; else l.release(); }).catch(() => {});
const seen = () => { if (!document.hidden) { keepAwake(); paint(); } };

export async function startFocus(node, onStop) {
  if (root) return;
  root = node; after = onStop; t0 = Date.now(); rang = false;
  try { min = +localStorage.getItem(KEY) || 0; } catch { min = 0; }
  if (!TIMES.includes(min)) min = 0;
  root.classList.add('focus');
  el('.aq-focus').hidden = false; el('.aq-fmsg').hidden = true;
  turn(); paint(); sfx('open');
  addEventListener('resize', turn); document.addEventListener('visibilitychange', seen);
  timer = setInterval(paint, 500); keepAwake();
  try { await root.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* máy không cho: đã tự quay khung */ }
  turn();
}
// bấm vào đồng hồ: đổi số phút hẹn, đếm lại từ đầu
export function nextTime() {
  if (!root) return;
  min = TIMES[(TIMES.indexOf(min) + 1) % TIMES.length]; t0 = Date.now(); rang = false;
  try { localStorage.setItem(KEY, String(min)); } catch { /* bỏ qua */ }
  el('.aq-fmsg').hidden = !min;
  el('.aq-fmsg').textContent = min ? `Hẹn ${min} phút` : '';
  const msg = el('.aq-fmsg'), text = msg.textContent;
  setTimeout(() => { if (msg.textContent === text) msg.hidden = true; }, 1600);
  sfx('d_pop'); paint();
}
export function stopFocus() {
  if (!root) return;
  const node = root;
  clearInterval(timer); removeEventListener('resize', turn); document.removeEventListener('visibilitychange', seen);
  lock?.release?.().catch(() => {}); lock = null;
  node.classList.remove('focus', 'rot'); el('.aq-focus').hidden = true;
  root = null;
  if (document.fullscreenElement === node) document.exitFullscreen().catch(() => {});
  try { screen.orientation?.unlock?.(); } catch { /* bỏ qua */ }
  after();
}
