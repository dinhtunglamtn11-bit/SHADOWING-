// Nguồn từ dạng CÂY cho menu “Lấy từ” (Kho từ vựng → Làm bài tập): mục lớn → các nhóm con thụt vào ngay dưới → các mục con “Từ hay sai”.
// Mục con (collection `wsub`) chỉ là danh sách THAM CHIẾU tới từ đã có trong Kho: không tạo từ mới, không gây trùng từ,
// không phải mục nối từ vào bài tập (không dính vpool / folders.vlink). Xóa mục con chỉ gỡ danh sách, từ vẫn còn nguyên.
import * as store from './store.js';
import * as wp from './wplace.js';
import { esc, toast, getLang } from './util.js';
import { ask, undoable } from './ask.js';

export const COL = 'wsub';
export const enc = encodeURIComponent;
const az = (a, b) => a.localeCompare(b);

// ---------- dữ liệu ----------
export const all = lang => store.list(COL).filter(d => (d.lang || 'zh') === lang && Array.isArray(d.ids)).sort((a, b) => (a.cat || '').localeCompare(b.cat || '') || (a.at || 0) - (b.at || 0));
export const get = id => { const d = store.get(COL, id); return d && !d.deleted ? { id, ...d } : null; };
// từ của một mục con: chỉ các từ còn trong Kho (từ đã xóa tự rơi khỏi danh sách khi đếm, nhưng KHÔNG sửa danh sách ngầm)
export const wordsOf = (sub, words) => { const ids = new Set(sub.ids); return words.filter(w => ids.has(w.id)); };

// ---------- cây nguồn từ ----------
// V: các “chỗ” của từ (wp.views), words: mọi từ trong Kho, subs: các mục con của ngôn ngữ này.
// Trả về danh sách phẳng theo thứ tự hiển thị: { v, kind: 'cat'|'grp'|'sub'|'none', depth, name, cat, group, ws, id? }
//   cat  → v = '_c:<mục>'          lấy cả mục
//   grp  → v = '_g:<mục>/<nhóm>'   lấy riêng nhóm trong mục đó (nhóm trùng tên ở hai mục không bị lẫn)
//   sub  → v = '_s:<id>'           mục con “Từ hay sai”, nằm dưới mục cha
//   none → v = '_nocat'            “Chưa xếp mục”: từ / nhóm chưa thuộc mục nào, luôn ở cuối
export function sourceTree(V, words = [], subs = []) {
  const out = [], cats = [...new Set(V.map(w => w.cat || '').filter(Boolean))].sort(az);
  const subOf = c => subs.filter(s => (s.cat || '') === c).map(s => ({ v: '_s:' + s.id, kind: 'sub', depth: 1, name: s.name, cat: c, group: '', ws: wordsOf(s, words), id: s.id }));
  const groupsIn = (c, ws) => [...new Set(ws.map(w => w.group || '').filter(Boolean))].sort(az).map(g => ({ v: '_g:' + enc(c) + '/' + enc(g), kind: 'grp', depth: 1, name: g, cat: c, group: g, ws: ws.filter(w => w.group === g) }));
  for (const c of cats) {
    const ws = V.filter(w => w.cat === c);
    out.push({ v: '_c:' + c, kind: 'cat', depth: 0, name: c, cat: c, group: '', ws }, ...groupsIn(c, ws), ...subOf(c));
  }
  // mục con của mục đã bị xóa / đổi tên thì không mất: xếp vào “Chưa xếp mục”
  const lost = subs.filter(s => !s.cat || !cats.includes(s.cat)), loose = V.filter(w => !w.cat);
  if (loose.length || lost.length) {
    out.push({ v: '_nocat', kind: 'none', depth: 0, name: '', cat: '', group: '', ws: loose }, ...groupsIn('', loose),
      ...lost.map(s => ({ v: '_s:' + s.id, kind: 'sub', depth: 1, name: s.name, cat: '', group: '', ws: wordsOf(s, words), id: s.id })));
  }
  return out;
}
// Từ của một lựa chọn trong menu (để Bắt đầu). Trả về null nếu không phải lựa chọn của cây.
export const pick = (tree, v) => tree.find(o => o.v === v) || null;
// Giá trị cũ (nhóm viết thẳng tên) → giá trị mới của cây, để lựa chọn đã nhớ trước đây không bị mất
export function upgrade(tree, v) {
  if (!v || tree.some(o => o.v === v)) return v;
  const hit = tree.filter(o => o.kind === 'grp' && o.group === v);
  return hit.length === 1 ? hit[0].v : '';
}

// Nhãn một dòng của menu: mục cha có biểu tượng mục, nhóm con thụt vào với └
const NB = ' ';
export function label(o, t = s => s) {
  const n = wp.nIds(o.ws);
  if (o.kind === 'cat') return `🗃 ${t('Mục')}: ${o.name} (${n})`;
  if (o.kind === 'none') return `📭 ${t('Chưa xếp mục')} (${n})`;
  if (o.kind === 'grp') return `${NB}${NB}└ 🔖 ${t('Nhóm')}: ${o.name} (${n})`;
  return `${NB}${NB}└ ⚠ ${o.name} (${n})`;
}

// ---------- lưu các từ hay sai thành mục con ----------

const NAME_MAX = 60;
const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// mã từ trong Kho của các từ vừa làm sai: từ của Kho dùng id; thẻ nối với Kho (wref) dùng wref; thẻ chưa nối thì không có chỗ để tham chiếu
export function refsOf(words) {
  const ids = [], seen = new Set(); let loose = 0;
  for (const w of words) {
    const id = (w.src || 'w') === 'c' ? w.wref : w.id, d = id && store.get('wwords', id);
    if (!d || d.deleted) { loose++; continue; }
    if (!seen.has(id)) { seen.add(id); ids.push(id); }
  }
  return { ids, loose };
}
// nguồn của bài vừa làm → mục cha + nhãn để đặt tên (src = giá trị T.group lúc bắt đầu)
export function parentOf(src, ids, lang = getLang()) {
  let m;
  if (src?.startsWith('_c:')) return { cat: src.slice(3), label: src.slice(3) };
  if (src?.startsWith('_g:') && (m = /^_g:([^/]*)\/(.*)$/.exec(src))) return { cat: decodeURIComponent(m[1]), label: decodeURIComponent(m[2]) };
  if (src?.startsWith('_s:')) { const s = get(src.slice(3)); if (s) return { cat: s.cat || '', label: s.cat || '' }; }
  const cats = [...new Set(ids.map(id => wp.placesOf(store.get('wwords', id))[0]?.cat || ''))];
  return cats.length === 1 && cats[0] ? { cat: cats[0], label: cats[0] } : { cat: '', label: '' };
}
export const defaultName = (label, lang, cat) => {
  const base = 'Từ hay sai · ' + (label || 'Tất cả từ'), names = new Set(all(lang).filter(s => (s.cat || '') === cat).map(s => s.name));
  if (!names.has(base)) return base;
  for (let i = 2; ; i++) if (!names.has(`${base} (${i})`)) return `${base} (${i})`;
};

// hộp nhập tên (dùng khi tạo mới và đổi tên). Trả về tên đã cắt khoảng trắng, hoặc null nếu hủy
export function nameDialog({ title, initial = '', hint = '', ok = 'Lưu' }) {
  if (typeof nameDialog.answer === 'function') return Promise.resolve(nameDialog.answer({ title, initial }));
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.className = 'fcl-dlg dup-dlg ask-dlg';
    d.innerHTML = `<div class="hd"><span class="grow">${esc(title)}</span></div><div class="bd">${hint ? `<div class="dim">${esc(hint)}</div>` : ''}
      <label class="dim vsn-l"><span>Tên mục</span><input type="text" id="vsnName" maxlength="${NAME_MAX}" value="${esc(initial)}" autocomplete="off"></label>
      <div class="row ask-btns"><button class="btn" data-no>Hủy</button><button class="btn primary" data-yes>${esc(ok)}</button></div></div>`;
    document.body.appendChild(d); d.showModal();
    const inp = d.querySelector('#vsnName'), end = v => { d.close(); d.remove(); res(v); };
    inp.focus(); inp.select();
    const go = () => { const v = inp.value.trim().slice(0, NAME_MAX); if (!v) { toast('Hãy đặt tên cho mục'); inp.focus(); return; } end(v); };
    d.addEventListener('click', e => { if (e.target.closest('[data-yes]')) go(); else if (e.target === d || e.target.closest('[data-no]')) end(null); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } });
    d.addEventListener('cancel', e => { e.preventDefault(); end(null); });
  });
}

// Lưu các từ vừa sai: hỏi tên, hoặc hỏi thêm vào mục “Từ hay sai” đã có. KHÔNG tạo từ mới, KHÔNG bỏ từ nào ngầm.
// o: { lang, words (từ vừa sai, dạng của vpool), src (T.group), after() }. Trả về { id, added, kept, created } hoặc null nếu không lưu.
export async function saveWrong(o) {
  const lang = o.lang || getLang(), { ids, loose } = refsOf(o.words || []);
  if (!ids.length) { toast(loose ? 'Các từ sai này thuộc Sổ thẻ chưa nối với Kho nên chưa lưu được' : 'Không có từ sai nào để lưu', 4000); return null; }
  const { cat, label } = parentOf(o.src, ids, lang), mine = all(lang).filter(s => (s.cat || '') === cat && s.k === 'wrong').sort((a, b) => (b.u || b.at || 0) - (a.u || a.at || 0));
  const noteLoose = loose ? ` · ${loose} từ thuộc Sổ thẻ chưa nối Kho nên không vào danh sách` : '';
  if (mine.length) { // đã có mục “Từ hay sai” cho mục này: hỏi mỗi lần, không tự quyết
    const e = mine[0], have = new Set(e.ids), fresh = ids.filter(i => !have.has(i));
    if (await ask(`Mục “${e.name}” đã có (${e.ids.length} từ).\nThêm ${fresh.length} từ mới vào mục này${ids.length - fresh.length ? ` (${ids.length - fresh.length} từ đã có sẵn, giữ nguyên)` : ''}, hay tạo mục mới?`, { ok: 'Thêm vào mục đã có', cancel: 'Tạo mục mới', danger: false, title: 'Đã có mục Từ hay sai' })) {
      undoable(`Đã thêm ${fresh.length} từ vào “${e.name}”`, () => store.put(COL, e.id, { ids: [...e.ids, ...fresh] }), o.after);
      toast(`Đã thêm ${fresh.length} từ vào “${e.name}”${noteLoose}`, 4000);
      return { id: e.id, added: fresh.length, kept: ids.length - fresh.length, created: false };
    }
  }
  const name = await nameDialog({ title: '⚠ Lưu các từ hay sai', initial: defaultName(label, lang, cat), hint: `${ids.length} từ sẽ nằm trong mục con${cat ? ` của “${cat}”` : ''} (chỉ là danh sách tham chiếu, không tạo từ mới). Đổi tên nếu muốn.` });
  if (!name) return null;
  const id = newId();
  undoable(`Đã lưu ${ids.length} từ vào mục “${name}”`, () => store.put(COL, id, { lang, name, cat, k: 'wrong', ids, at: Date.now(), deleted: false }), o.after);
  toast(`Đã lưu ${ids.length} từ vào mục “${name}”${noteLoose}`, 4000);
  return { id, added: ids.length, kept: 0, created: true };
}

// đổi tên / xóa mục con (xóa chỉ gỡ danh sách, từ vẫn còn trong Kho; có Hoàn tác)
export async function rename(id, after) {
  const s = get(id); if (!s) return false;
  const name = await nameDialog({ title: '✏️ Đổi tên mục con', initial: s.name, ok: 'Đổi tên' });
  if (!name || name === s.name) return false;
  undoable(`Đã đổi tên thành “${name}”`, () => store.put(COL, id, { name }), after); after?.();
  return true;
}
export async function remove(id, after) {
  const s = get(id); if (!s) return false;
  if (!await ask(`Xóa mục con “${s.name}”?\nChỉ gỡ danh sách này; ${s.ids.length} từ vẫn còn nguyên trong Kho.`, { ok: 'Xóa mục con', danger: true })) return false;
  undoable(`Đã xóa mục con “${s.name}” (các từ vẫn còn trong Kho)`, () => store.del(COL, id), after); after?.();
  return true;
}
