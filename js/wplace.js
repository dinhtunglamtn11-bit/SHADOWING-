// Chỗ của một từ trong Kho từ vựng (mục lớn › nhóm).
// Mỗi từ vẫn là MỘT bản (một nghĩa, một tiến độ ôn), nhưng có thể nằm ở nhiều chỗ:
//   chỗ chính = w.cat / w.group (như trước), chỗ thêm = w.also = [{ cat, group }, …]
// Ví dụ 爱 học ở HSK 1 › Bài 1, và cũng nằm trong danh sách HSK 2 › Bài 5.
// Mọi màn lọc / đếm theo mục, nhóm (Kho, bài tập, Khóa học, JETLAG, nối bài tập) đều dùng các hàm ở đây để thống nhất.
import * as store from './store.js';

const clean = s => String(s ?? '').trim();
// danh sách chỗ đã chuẩn hóa: chỗ chính đứng đầu; chỗ thêm phải có mục lớn; bỏ chỗ trùng
export function placesOf(w) {
  const out = [], seen = new Set();
  const list = [{ cat: clean(w?.cat), group: clean(w?.group) }, ...(Array.isArray(w?.also) ? w.also : []).map(a => ({ cat: clean(a?.cat), group: clean(a?.group) }))];
  list.forEach((p, i) => {
    if (i && !p.cat) return;
    const k = p.cat + '\u0001' + p.group; if (seen.has(k)) return;
    seen.add(k); out.push(p);
  });
  return out;
}
export const hasMore = w => placesOf(w).length > 1;
// trải mỗi từ thành từng chỗ (cùng id): dùng khi lọc / gom theo mục, nhóm. Chỗ chính giữ nguyên đối tượng gốc.
export const views = ws => ws.flatMap(w => placesOf(w).map((p, i) => (i ? { ...w, cat: p.cat, group: p.group, _alt: true } : w)));
// bỏ trùng theo id (giữ chỗ gặp trước): dùng khi cần mỗi từ một lần (danh sách phẳng, bài tập, thêm vào Sổ thẻ)
export const uniqById = ws => { const seen = new Set(); return ws.filter(w => !seen.has(w.id) && seen.add(w.id)); };
export const inCatAny = (w, c) => placesOf(w).some(p => p.cat === c);
export const label = p => (p.cat || 'Chưa có mục') + (p.group ? ' › ' + p.group : '');

// ghi danh sách chỗ vào từ: chỗ chính bị bỏ mục mà còn chỗ thêm → chỗ thêm đầu tiên lên làm chỗ chính
function write(id, ps) {
  let list = ps.filter((p, i) => i === 0 || p.cat);
  if (!list[0]?.cat && list.length > 1) list = list.slice(1);
  const norm = placesOf({ cat: list[0]?.cat || '', group: list[0]?.group || '', also: list.slice(1) });
  const [p0, ...rest] = norm.length ? norm : [{ cat: '', group: '' }];
  store.put('wwords', id, { cat: p0.cat, group: p0.group, also: rest });
}
// đổi một chỗ của từ. at = chỗ đang đổi ({ cat, group } của dòng đang xem), patch = { cat?, group? }.
// Đặt cat = '' cho một chỗ thêm nghĩa là bỏ từ khỏi chỗ đó.
export function setPlace(id, at, patch) {
  const w = store.get('wwords', id); if (!w) return false;
  const ps = placesOf(w), i = ps.findIndex(p => p.cat === clean(at?.cat) && p.group === clean(at?.group)); if (i < 0) return false; // chỗ không còn (đã đổi ở nơi khác): không đụng vào chỗ khác
  const p = { ...ps[i], ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, clean(v)])) };
  if (i > 0 && !p.cat) ps.splice(i, 1); else ps[i] = p;
  write(id, ps); return true;
}
// thêm một chỗ (đã có thì thôi)
export function addPlace(id, cat, group = '') {
  const w = store.get('wwords', id); if (!w || !clean(cat)) return false;
  const ps = placesOf(w); if (ps.some(p => p.cat === clean(cat) && p.group === clean(group))) return false;
  if (!ps[0].cat) ps[0] = { cat: clean(cat), group: clean(group) }; else ps.push({ cat: clean(cat), group: clean(group) });
  write(id, ps); return true;
}
// khóa của một chỗ cụ thể của một từ (dùng cho ô tích “Chọn nhiều” ở Kho)
export const vkey = w => w.id + '\u0001' + clean(w.cat) + '\u0001' + clean(w.group);
// đếm số từ (không đếm lặp khi một từ nằm ở nhiều chỗ)
export const nIds = ws => new Set(ws.map(w => w.id)).size;

// Đặt từ đã có (đang có mục) vào mục / nhóm mới, theo lựa chọn khi nhập hoặc thêm từ:
//   'keep' = giữ chỗ cũ, không thêm · 'both' = ở cả chỗ cũ và chỗ mới · 'move' = chuyển hẳn sang chỗ mới (bỏ các chỗ cũ)
// Cùng mục mà chỗ đó chưa có nhóm thì chỉ điền nhóm (như “bổ sung ô còn trống”).
// Hàm thuần (không ghi): dùng cho cả xem trước ở màn Nhập từ và lúc lưu thật, để hai bên luôn khớp nhau.
export function planPlace(ps, cat, group, place) {
  cat = clean(cat); group = clean(group); ps = ps.map(p => ({ ...p }));
  if (!cat || !ps[0]?.cat) return ps;
  const same = ps.filter(p => p.cat === cat);
  if (same.length) {
    if (!group || same.some(p => p.group === group)) return ps; // đã ở đúng chỗ này: không đổi gì (kể cả khi chọn chuyển)
    const e = same.find(p => !p.group); if (e) { e.group = group; return ps; }
  }
  if (place === 'move') return [{ cat, group }]; // chuyển hẳn: chỉ còn ở chỗ mới
  return place === 'both' ? [...ps, { cat, group }] : ps;
}
export function applyPlace(id, cat, group, place) {
  const w = store.get('wwords', id); if (!w) return false;
  const ps = placesOf(w), pl = planPlace(ps, cat, group, place), n = placesOf({ cat: pl[0].cat, group: pl[0].group, also: pl.slice(1) });
  if (JSON.stringify(n) === JSON.stringify(ps)) return false;
  write(id, n); return true;
}
// mỗi từ một lần trong mỗi mục lớn (từ ở hai nhóm của cùng mục chỉ đếm một): dùng khi đếm số từ theo mục
export const catViews = ws => { const s = new Set(); return views(ws).filter(w => { const k = w.id + '\u0001' + w.cat; return !s.has(k) && s.add(k); }); };
