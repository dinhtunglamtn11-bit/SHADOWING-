// AQUA: chấm đỏ trên nút ở thanh đầu trang khi hôm nay còn cá trong bể chưa được ăn.
// Nhẹ: chỉ đọc bản lưu, không nạp game, không ghi gì.
import { bus, vnDate } from '../util.js';
import { newest } from './ledger.js';

// cá ở ao và bộ sưu tầm không cần ăn
export const hungry = (s, day) => Object.values(s?.fish || {}).some(f => f.tank !== 'pond' && f.tank !== 'album' && f.fedDay !== day);

function paint() {
  document.querySelector('#btnAqua')?.classList.toggle('hungry', hungry(newest(), vnDate()));
}
bus.on('aqchange', paint);
bus.on('prefRemote', id => { if (id === 'aqua') paint(); });
bus.on('show', paint);
document.addEventListener('visibilitychange', paint);
setInterval(paint, 60000); // mở sẵn qua nửa đêm thì chấm tự hiện
paint();
