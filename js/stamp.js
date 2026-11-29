// Con dấu “ARRIVED” ở góc khung chuỗi hôm nay, kiểu dấu nhập cảnh trong hộ chiếu.
// Chưa đủ: vòng tròn nét đứt mờ. Đủ: dấu đỏ; lần đầu thấy trong ngày thì dấu rơi xuống, rung khung, văng mực, kêu “cộp” nhẹ.
import * as sfx from './sfx.js';

const KEY = 'stampSeen';
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function html(done, date) {
  if (!done) return '<span class="stamp stamp-wait" aria-hidden="true"></span>';
  const d = `${date.slice(8)}·${date.slice(5, 7)}`;
  return `<button type="button" class="stamp on gt" data-stamp data-nosfx aria-label="ARRIVED ${d}">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="50" y="31" text-anchor="middle" font-size="11">★ ★ ★</text>
      <path d="M9 39H91M9 62H91" stroke="currentColor" stroke-width="2"/>
      <text x="50" y="56.5" text-anchor="middle" font-size="17" font-weight="900" textLength="74" lengthAdjust="spacingAndGlyphs">ARRIVED</text>
      <text x="50" y="77" text-anchor="middle" font-size="12" font-weight="700">${d}</text>
    </svg></button>`;
}

// diễn cảnh đóng dấu trên một khung .keep đang có dấu
export function press(box) {
  const st = box?.querySelector('.stamp.on');
  if (!st) return;
  box.querySelectorAll('.stamp-ink').forEach(x => x.remove());
  const hit = () => sfx.play('stamp');
  if (off()) { hit(); return; }
  const rest = 'rotate(-13deg) scale(1)';
  st.animate([
    { transform: 'rotate(8deg) scale(3.2) translateY(-18px)', opacity: 0 },
    { transform: 'rotate(-2deg) scale(2.2) translateY(-8px)', opacity: 1, offset: 0.45 },
    { transform: 'rotate(-13deg) scale(.88)', opacity: 1, offset: 0.75 },
    { transform: rest, opacity: 1 },
  ], { duration: 520, easing: 'cubic-bezier(.5, 0, .9, .6)' });
  setTimeout(() => {
    if (!st.isConnected) return;
    hit();
    box.animate([{ transform: 'translate(0, 0)' }, { transform: 'translate(-3px, 2px)' }, { transform: 'translate(3px, -1px)' }, { transform: 'translate(-2px, 1px)' }, { transform: 'translate(0, 0)' }], { duration: 240 });
    const cx = st.offsetLeft + st.offsetWidth / 2, cy = st.offsetTop + st.offsetHeight / 2, r0 = st.offsetWidth / 2;
    for (let i = 0; i < 12; i++) { // chấm mực văng quanh viền dấu
      const dot = document.createElement('i'); dot.className = 'stamp-ink';
      const a = i / 12 * 6.283 + Math.random() * 0.4, far = r0 + 6 + Math.random() * 16, size = 3 + Math.round(Math.random() * 4);
      Object.assign(dot.style, { left: cx - size / 2 + 'px', top: cy - size / 2 + 'px', width: size + 'px', height: size + 'px' });
      box.append(dot);
      dot.animate([{ transform: `translate(${Math.cos(a) * r0 * 0.8}px, ${Math.sin(a) * r0 * 0.8}px)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px)`, opacity: 0.85, offset: 0.25 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px)`, opacity: 0 }],
        { duration: 1400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => dot.remove();
      setTimeout(() => dot.remove(), 1600);
    }
  }, 390);
}

// tự đóng một lần cho mỗi ngày (nhớ riêng từng máy)
export function once(box, date) {
  const st = box?.querySelector('.stamp.on');
  if (!st) return;
  try { if (localStorage.getItem(KEY) === date) return; localStorage.setItem(KEY, date); } catch { /* bỏ qua */ }
  st.style.visibility = 'hidden'; // chờ một nhịp cho trang hiện xong rồi mới đóng
  setTimeout(() => { st.style.visibility = ''; press(box); }, 450);
}
