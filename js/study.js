// Ôn tập → “Đang học”: một chỗ duy nhất để tick video, bộ bài tập và thư mục thẻ đang học.
// Chỉ mục được tick mới vào Đề hôm nay, Luyện ngẫu nhiên, Kiểm tra nhanh và Ôn thẻ.
import { $, $$, esc, getLang, isStudying, tickNew, setTickNew } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as decks from './decks.js';
import * as tree from './tree.js';
import { migrateExFolders } from './xfmigrate.js';
import { byOrder } from './order.js';

const open = new Set(); // thư mục đang mở (mặc định thu gọn)
const mark = (n, total) => (n === total ? '☑' : n ? '◩' : '☐');

// gom video và bộ bài tập theo thư mục; thứ chưa xếp thư mục luôn ở cuối
function groups(l) {
  const folders = tree.flatTree(l), fids = new Set(folders.map(f => f.id));
  const mine = c => store.list(c).filter(x => (x.lang || 'zh') === l).sort(byOrder);
  const all = mine('items');
  const by = new Map(), at = tree.setFolderOf(l);
  const put = (k, row) => (by.get(k) || by.set(k, []).get(k)).push(row);
  for (const i of all) if (i.type === 'video') put(fids.has(i.folder) ? i.folder : '', { col: 'items', id: i.id, icon: '🎬', title: i.title || 'Không tên', on: isStudying(i) });
  for (const s of mine('sets')) {
    const k = at(s);
    put(k, { col: 'sets', id: s.id, icon: '🧩', title: s.title || 'Bộ bài tập', on: isStudying(s) });
  }
  return [...folders.map(f => [f.id, f.label]), ['', '']]
    .filter(([k]) => by.has(k)).map(([key, name]) => ({ key, name, rows: by.get(key) }));
}

export function render(box) {
  migrateExFolders();
  const l = getLang(), gs = groups(l), rows = gs.flatMap(g => g.rows), n = c => rows.filter(r => r.col === c);
  const count = c => `${n(c).filter(r => r.on).length}/${n(c).length}`;
  const mineCards = cards.allCards(l);
  const inDeck = id => mineCards.filter(c => (decks.exists(c.deck) ? c.deck : '') === id).length;
  const dk = [...decks.list(l), { id: '', n: '', depth: 0 }].filter(d => d.id || inDeck(''));
  const line = (attr, on, icon, title, own = true, tail = '') => `<button type="button" class="btn stu-row ${on ? 'on' : ''}" ${attr} aria-pressed="${on}"><i>${on ? '☑' : '☐'}</i><span>${icon} <span${own ? ' class="gt"' : ''}>${title}</span>${tail}</span></button>`;
  const folder = g => {
    const on = g.rows.filter(r => r.on).length;
    return `<details class="grp stu-grp" data-key="${esc(g.key)}"${open.has(g.key) ? ' open' : ''}><summary><button type="button" class="btn stall ${on === g.rows.length ? 'on' : on ? 'part' : ''}" data-grp="${esc(g.key)}" title="Tick / bỏ tick “Đang học” cho cả thư mục này">${mark(on, g.rows.length)}</button> ${g.key ? `📁 <span class="gt">${esc(g.name)}</span>` : '📂 <span>Chưa xếp thư mục</span>'} <small class="dim">${on}/${g.rows.length}</small></summary>
      <div class="stu-list">${g.rows.map(r => line(`data-row="${r.col}:${r.id}"`, r.on, r.icon, esc(r.title))).join('')}</div></details>`;
  };
  box.innerHTML = `<div class="qcard">
      <b>📖 Bạn đang học gì?</b>
      <div class="dim">Chỉ những mục được tick mới vào Đề hôm nay, Luyện ngẫu nhiên, Kiểm tra nhanh và Ôn thẻ.</div>
      <div class="row"><button class="btn" data-all="1">☑ Chọn tất cả</button><button class="btn" data-all="0">☐ Bỏ chọn tất cả</button><button class="btn ${tickNew() ? 'on' : ''}" id="stuNew" title="Video, bộ bài tập và thư mục thẻ mới thêm được tick sẵn hay để “Chưa học”">Mới thêm: ${tickNew() ? 'Đang học' : 'Chưa học'}</button></div>
    </div>
    <div class="nw-sec">Video và bài tập</div>
    <div class="dim">Đang học ${count('items')} video · ${count('sets')} bộ bài tập</div>
    ${gs.length ? gs.map(folder).join('') : '<div class="empty">Chưa có video hay bài tập nào.</div>'}
    <div class="nw-sec">Thẻ</div>
    ${dk.length ? `<div class="stu-list">${dk.map(d => line(`data-deck="${d.id}"`, decks.isOn(l, d.id), d.id ? (d.depth ? '└ 📒' : '📒') : '📂', d.id ? esc(d.n) : 'Chưa xếp thư mục', !!d.id, ` <small class="dim">${inDeck(d.id)} thẻ</small>`)).join('')}</div>` : '<div class="empty">Chưa có thẻ nào.</div>'}`;

  const redraw = () => { const y = scrollY; render(box); scrollTo(0, y); };
  const set = (list, on) => { for (const r of list) if (r.on !== on) store.put(r.col, r.id, { study: on }); };
  $$('details.stu-grp', box).forEach(d => d.ontoggle = () => { d.open ? open.add(d.dataset.key) : open.delete(d.dataset.key); });
  $$('[data-grp]', box).forEach(b => b.onclick = e => {
    e.preventDefault(); e.stopPropagation(); // không mở / đóng thư mục
    const g = gs.find(x => x.key === b.dataset.grp); set(g.rows, !g.rows.every(r => r.on)); redraw();
  });
  $$('[data-row]', box).forEach(b => b.onclick = () => { const r = rows.find(x => x.col + ':' + x.id === b.dataset.row); set([r], !r.on); redraw(); });
  $$('[data-deck]', box).forEach(b => b.onclick = () => { decks.setOn(l, b.dataset.deck, !decks.isOn(l, b.dataset.deck)); redraw(); });
  $$('[data-all]', box).forEach(b => b.onclick = () => {
    const on = b.dataset.all === '1';
    set(rows, on); for (const d of dk) decks.setOn(l, d.id, on); redraw();
  });
  $('#stuNew', box).onclick = () => { setTickNew(!tickNew()); redraw(); };
}
