// Màu thư mục: mỗi thư mục có một màu (chọn tay, chưa chọn thì tự chia theo mã để không còn toàn màu vàng).
// Biểu tượng thư mục pixel vốn màu vàng nên đổi sắc bằng bộ lọc; nền ô minh họa dùng màu nhạt tương ứng.
import { esc } from './util.js';
import * as store from './store.js';

export const COLORS = [
  { k: 'amber', name: 'Vàng', bg: '#ffe9b8', ink: '#f2b705', filter: 'none' },
  { k: 'orange', name: 'Cam', bg: '#ffd9b8', ink: '#f08a24', filter: 'hue-rotate(-18deg) saturate(1.25)' },
  { k: 'red', name: 'Đỏ', bg: '#ffc9c9', ink: '#e5484d', filter: 'hue-rotate(-48deg) saturate(1.4)' },
  { k: 'pink', name: 'Hồng', bg: '#ffcfe6', ink: '#e464a8', filter: 'hue-rotate(-90deg) saturate(1.1)' },
  { k: 'purple', name: 'Tím', bg: '#e0d2ff', ink: '#8b5cf6', filter: 'hue-rotate(215deg)' },
  { k: 'blue', name: 'Xanh dương', bg: '#cbe4ff', ink: '#3b82f6', filter: 'hue-rotate(165deg)' },
  { k: 'teal', name: 'Xanh ngọc', bg: '#c4f1ec', ink: '#14b8a6', filter: 'hue-rotate(125deg)' },
  { k: 'green', name: 'Xanh lá', bg: '#d3f2c2', ink: '#4caf50', filter: 'hue-rotate(60deg)' },
  { k: 'gray', name: 'Xám', bg: '#dfe0e8', ink: '#8b8fa8', filter: 'grayscale(1) brightness(1.05)' },
];
const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
export const colorOf = (id, f) => COLORS.find(c => c.k === f?.color) || COLORS[hash(id) % (COLORS.length - 1)];
// biến CSS cho một thư mục: --fc nền nhạt, --fi màu đậm, --ff bộ lọc cho biểu tượng
export const vars = (id, f) => { const c = colorOf(id, f); return `--fc:${c.bg};--fi:${c.ink};--ff:${c.filter}`; };

// hộp chọn màu; coll: 'folders' | 'wfolders'
export function pick(coll, id, done) {
  const f = store.get(coll, id);
  if (!f) return;
  const cur = colorOf(id, f).k, d = document.createElement('dialog');
  d.className = 'fcl-dlg';
  d.innerHTML = `<div class="hd"><span class="grow">🎨 <span>Màu thư mục</span></span><button class="btn" data-x aria-label="Đóng">✕</button></div>
    <div class="bd"><div class="fcl-grid">${COLORS.map(c => `<button type="button" class="fcl${c.k === cur ? ' on' : ''}" data-c="${c.k}" style="--fc:${c.bg};--fi:${c.ink}" title="${esc(c.name)}"><i></i><span>${c.name}</span></button>`).join('')}</div></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-c]');
    if (b) { store.put(coll, id, { color: b.dataset.c }); d.close(); done?.(); }
    else if (e.target === d || e.target.closest('[data-x]')) d.close();
  });
  d.addEventListener('close', () => d.remove(), { once: true });
  d.showModal();
}
