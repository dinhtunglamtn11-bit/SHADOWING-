// Con dấu “ARRIVED” ở góc khung chuỗi hôm nay, kiểu dấu nhập cảnh trong hộ chiếu. Năm mức, số sao = mức; mức 4 ngọc lục bảo, mức 5 vé galaxy (stampart.js).
// Chưa đạt: vòng tròn nét đứt mờ. Lên mức mới: dấu mới rơi xuống đè lên dấu cũ, rung khung, văng mực, kêu tiếng riêng của mức đó (sfx.js).
// Dấu đè lên nút phía dưới nhưng không bắt chạm; chỉ vùng .stamp-hit (nửa trên, cách nút một khoảng) mở sổ dấu.
import * as sfx from './sfx.js';
import { emerald, ticket, paint } from './stampart.js';
import * as fx from './stampfx.js';
import { bus } from './util.js';

const KEY = 'stampSeen';
export const INK = ['#c8283c', '#1f5fc4', '#a86f00', '#0f8f63', '#8a35b8']; // màu mức 1…5 (khớp .st-lv* trong CSS)
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const stars = level => Array(level).fill('★').join(' ');

export function svg(level, date) {
  if (level === 4) return emerald(date);
  if (level === 5) return ticket(date);
  const d = `${date.slice(8)}·${date.slice(5, 7)}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="50" y="31" text-anchor="middle" font-size="12">${stars(level)}</text>
      <path d="M9 39H91M9 62H91" stroke="currentColor" stroke-width="2"/>
      <text x="50" y="56.5" text-anchor="middle" font-size="17" font-weight="900" textLength="74" lengthAdjust="spacingAndGlyphs">ARRIVED</text>
      <text x="50" y="77" text-anchor="middle" font-size="12" font-weight="700">${d}</text>
    </svg>`;
}

export function html(level, date) {
  const mark = level
    ? `<span class="stamp on gt st-lv${level}" data-lv="${level}" data-date="${date}" role="img" aria-label="ARRIVED">${svg(level, date)}</span>`
    : '<span class="stamp stamp-wait" aria-hidden="true"></span>';
  return `${mark}<button type="button" class="stamp-hit" data-stamp data-nosfx title="Mở sổ dấu nhập cảnh" aria-label="Mở sổ dấu nhập cảnh"></button>`;
}

// diễn cảnh đóng dấu trên một khung .keep đang có dấu; prev: mức đã đóng trước đó (nằm bên dưới cho tới lúc dấu mới đập xuống)
export function press(box, prev = 0, done) {
  const st = box?.querySelector('.stamp.on');
  if (!st) return;
  document.querySelectorAll('.stamp-layer').forEach(x => x.remove());
  box.querySelectorAll('.stamp-old').forEach(x => x.remove());
  const level = +st.dataset.lv, sound = () => sfx.play('stamp' + level);
  if (off()) { sound(); done?.(); return; }
  const hit = level < 4 ? sound : () => {}; // mức 4, 5: tiếng bắt đầu từ lúc dấu còn đang bay
  if (level >= 4) sound();
  let old = null;
  if (prev > 0 && prev < level) {
    old = document.createElement('span'); old.className = `stamp stamp-old gt st-lv${prev}`;
    old.innerHTML = svg(prev, st.dataset.date);
    st.before(old); paint(old);
  }
  fx.play(box, st, level, INK[level - 1], () => { old?.remove(); hit(); done?.(); });
}

// tự đóng một lần cho mỗi mức trong ngày (nhớ riêng từng máy, dạng "ngày:mức"); sau đó dấu nằm yên tới khi lên mức mới
let memo = ''; // phòng khi trình duyệt không cho ghi localStorage: vẫn không đóng lặp trong lần mở này
export function once(box, date) {
  const st = box?.querySelector('.stamp.on');
  if (!st) return;
  const level = +st.dataset.lv;
  let seen = 0;
  try {
    const [d, n] = String(localStorage.getItem(KEY) || '').split(':');
    if (d === date) seen = +(n || 1);
  } catch { /* bỏ qua */ }
  const [md, mn] = memo.split(':');
  if (md === date) seen = Math.max(seen, +mn);
  if (level <= seen) return;
  if (level >= 4) bus.emit('stamp-hold'); // nhạc nền nhỏ dần trong lúc dấu 4 / 5 sao đóng xuống
  st.style.visibility = 'hidden'; // chờ một nhịp cho trang hiện xong rồi mới đóng
  setTimeout(function go() {
    // trang vừa vẽ lại hoặc đã rời đi thì chưa tính là đã xem: lần vẽ sau sẽ đóng
    if (!st.isConnected || !st.offsetParent) return;
    if (document.querySelector('dialog[open]')) { setTimeout(go, 600); return; } // đang có hộp thoại che (cảnh mốc chuỗi…): đợi đóng rồi mới đóng dấu
    st.style.visibility = '';
    // chỉ ghi “đã đóng” khi dấu thật sự chạm khung: trang vẽ lại giữa chừng thì lần vẽ sau đóng lại cho trọn
    press(box, seen, () => { if (level >= 4) bus.emit('stamp-music', level); memo = `${date}:${level}`; try { localStorage.setItem(KEY, memo); } catch { /* bỏ qua */ } });
  }, 450);
}
