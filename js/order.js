// Thứ tự hiển thị chung cho thư mục, bài học, video, bài tập và thư mục thẻ. Chọn ở Cài đặt → Học tập (đồng bộ cùng cài đặt).
//   name = theo bảng chữ cái (mặc định) · new = mới thêm đứng trước · old = thêm trước đứng trước
import { prefs } from './prefs.js';

export const sortMode = () => prefs.sortBy || 'name';
const nameOf = x => String(x?.title || x?.name || x?.n || '');
const timeOf = x => x?.created || x?.t || x?.u || 0;
const byName = (a, b) => nameOf(a).localeCompare(nameOf(b), 'vi', { numeric: true, sensitivity: 'base' });

export function byOrder(a, b) {
  const m = sortMode();
  return (!!b?.pin - !!a?.pin) || (m === 'new' ? timeOf(b) - timeOf(a) : m === 'old' ? timeOf(a) - timeOf(b) : 0) || byName(a, b);
}
// thứ tự HỌC (nút “Bài tiếp theo”): không bao giờ đi ngược từ bài mới nhất về bài đầu
export const studyOrder = (a, b) => (sortMode() === 'name' ? 0 : timeOf(a) - timeOf(b)) || byName(a, b);
