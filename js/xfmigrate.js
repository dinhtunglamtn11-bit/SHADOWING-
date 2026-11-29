// Trước SW v230 bài tập có “thư mục lớn” riêng (prefs/exfolders, bộ bài tập trỏ bằng trường xf). Nay chỉ còn MỘT hệ thư mục
// (thư mục bài học). Chuyển dữ liệu cũ sang; chạy bao nhiêu lần, trên máy nào cũng ra cùng kết quả (mã thư mục suy ra từ mã cũ).
//   - thư mục lớn → thư mục bài học cấp đầu (dùng lại thư mục cùng tên nếu đã có)
//   - bộ bài tập đã nằm trong một thư mục bài học thì giữ nguyên chỗ đó
import * as store from './store.js';
import * as tree from './tree.js';

export function migrateExFolders() {
  const d = store.get('prefs', 'exfolders')?.d;
  if (!d) return;
  const next = { ...d };
  let changed = false;
  for (const [id, f] of Object.entries(d)) {
    if (f.del || !f.name) continue;
    const same = tree.allFolders(f.lang || 'zh').find(x => !x.parent && x.name.trim().toLowerCase() === f.name.trim().toLowerCase());
    const to = same?.id || 'xf_' + id;
    if (!same) store.put('folders', to, { name: f.name, lang: f.lang || 'zh', parent: '', created: f.t || Date.now(), deleted: false });
    next[id] = { ...f, del: true, to };
    changed = true;
  }
  const folderIds = new Set(store.list('folders').map(f => f.id));
  for (const s of store.list('sets')) {
    const old = s.xf && next[s.xf];
    if (!old?.to) continue;
    // thư mục đích chưa có trên máy này (đang đồng bộ dở) thì để nguyên, lần sau chuyển tiếp: xóa xf lúc này là mất cách gom
    if (!folderIds.has(s.folder) && !folderIds.has(old.to)) continue;
    store.put('sets', s.id, folderIds.has(s.folder) ? { xf: '' } : { folder: old.to, xf: '' });
  }
  if (changed) store.put('prefs', 'exfolders', { d: next });
}
