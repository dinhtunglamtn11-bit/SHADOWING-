// Thùng rác: mục đã xóa được giữ 30 ngày để khôi phục, sau đó nội dung bị dọn (store.purgeOld).
import { $, esc, toast, fmtMB } from './util.js';
import * as store from './store.js';
import { ask } from './ask.js';

const KEEP_DAYS = 30, DAY = 864e5;
const KIND = { items: 'Video / tài liệu / ghi chú', cards: 'Thẻ', sets: 'Bộ bài tập', wsets: 'Bộ viết', folders: 'Thư mục', articles: 'Bài đọc', wfolders: 'Chuyên mục', tests: 'Bài kiểm tra', mistakes: 'Sổ lỗi', wwords: 'Từ vựng (Kho)', posts: 'Bài Flash / Focus / Keyword', events: 'Lịch', hwwords: 'Từ Viết chữ', topics: 'Chủ đề (Topics)', topiclogs: 'Bài Topics', mail: 'Hộp thư' };

function label(c, d) {
  if (c === 'cards') return [d.front, (d.back || [])[0]].filter(Boolean).join(' · ');
  if (c === 'folders') return d.name;
  if (c === 'mistakes') return d.label;
  if (c === 'wwords' || c === 'hwwords') return [d.word, d.meaning].filter(Boolean).join(' · ');
  if (c === 'posts') return (d.body || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (c === 'mail') return d.title || d.name || '';
  if (c === 'topiclogs') return [d.date, d.name].filter(Boolean).join(' · ');
  return d.title || d.name || '';
}
function icon(c, d) {
  if (c === 'items') return d.type === 'video' ? '🎬' : d.type === 'note' ? '📝' : '📄';
  return { cards: '📒', sets: '🧩', wsets: '🖊', folders: '📁', articles: '📰', wfolders: '🗞', tests: '🧾', mistakes: '📕', wwords: '🔠', posts: '📱', events: '📆', hwwords: '🖊', topics: '🎯', topiclogs: '🎯', mail: '✉️' }[c] || '📄';
}
const deletedAt = d => d.deletedAt || d.u || 0;

export function entries() {
  const out = [];
  for (const c of store.TRASHABLE) for (const d of store.listDeleted(c)) out.push({ c, d });
  return out.sort((a, b) => deletedAt(b.d) - deletedAt(a.d));
}

function ago(t) {
  const n = Math.floor((Date.now() - t) / DAY);
  return n <= 0 ? 'hôm nay' : n + ' ngày trước';
}

let kind = ''; // lọc theo loại; nút “Xóa hoàn toàn” áp dụng cho loại đang lọc
function render() {
  const every = entries(), list = kind ? every.filter(x => x.c === kind) : every, box = $('#trashList');
  const kinds = [...new Set(every.map(x => x.c))];
  if (kind && !kinds.includes(kind)) { kind = ''; return render(); }
  $('#trashKind').innerHTML = `<option value="">Tất cả loại (${every.length})</option>` + kinds.map(c => `<option value="${c}" ${c === kind ? 'selected' : ''}>${icon(c, {})} ${KIND[c] || c} (${every.filter(x => x.c === c).length})</option>`).join('');
  $('#trashKind').hidden = !every.length;
  $('#trashInfo').textContent = list.length ? `${list.length} mục` : '';
  $('#trashEmpty').hidden = list.length > 0;
  $('#trashClear').disabled = !list.length;
  $('#trashClear').textContent = kind ? `🗑 Xóa hoàn toàn loại này (${list.length})` : `🗑 Xóa hoàn toàn tất cả (${list.length})`;
  box.innerHTML = list.map(({ c, d }) => {
    const left = Math.max(0, KEEP_DAYS - Math.floor((Date.now() - deletedAt(d)) / DAY));
    return `<div class="lib"><span class="ti">${icon(c, d)}</span>
      <div class="n"><b>${esc(label(c, d)) || '—'}</b><span>${KIND[c]} · xóa ${ago(deletedAt(d))} · còn ${left} ngày</span></div>
      <button class="btn" data-r="${c}|${d.id}">↩ Khôi phục</button><button class="btn danger" data-p="${c}|${d.id}">🗑 Xóa hẳn</button></div>`;
  }).join('');
  refresh();
}

export function refresh() {
  const n = entries().length;
  const b = $('#btnTrash');
  if (b) b.innerHTML = `🗑 Thùng rác${n ? ` (${n})` : ''}`;
}

export function init() {
  store.purgeOld(KEEP_DAYS);
  const dlg = $('#trashDlg');
  $('#btnTrash').onclick = () => { render(); dlg.showModal(); };
  $('#trashClose').onclick = () => dlg.close();
  $('#trashKind').onchange = e => { kind = e.target.value; render(); };
  $('#btnCourses')?.addEventListener('click', async () => (await import('./courses.js')).openCourse());
  $('#btnDupes')?.addEventListener('click', async () => (await import('./dupes.js')).openScanner());
  $('#btnSettings').addEventListener('click', refresh);
  $('#trashList').onclick = async e => {
    const r = e.target.closest('[data-r]'), p = e.target.closest('[data-p]');
    if (r) {
      const [c, id] = r.dataset.r.split('|');
      store.undelete(c, id);
      toast(c === 'items' && store.get(c, id)?.type !== 'note' ? 'Đã khôi phục (file video/PDF đã xóa khỏi máy, hãy chọn lại file)' : 'Đã khôi phục', 4500);
      render();
    } else if (p && await ask('Xóa hẳn mục này? Không thể khôi phục nữa.')) {
      const [c, id] = p.dataset.p.split('|');
      store.purge(c, id); render();
    }
  };
  $('#trashClear').onclick = async () => {
    const list = entries().filter(x => !kind || x.c === kind);
    if (!list.length || !await ask(`Xóa hoàn toàn ${list.length} mục${kind ? ' loại “' + KIND[kind] + '”' : ''} trong thùng rác để giải phóng bộ nhớ? Không thể khôi phục nữa.`)) return;
    list.forEach(({ c, d }) => store.purge(c, d.id));
    toast(`Đã xóa hoàn toàn ${list.length} mục`); render();
  };
  refresh();
}
