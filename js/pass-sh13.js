import { add, setCC } from './pass-kit.js';
import { POMO } from './pomo-data.js';
setCC('sh');
// Cửa hàng trang trí · Nền Pomodoro: 17 nền mua được (3 nền đầu có sẵn). Hình thẻ là chính cảnh ở chặng 5 (pomo.js thumb).
POMO.forEach((p, i) => {
  if (!p.price) return;
  add(1, 'Nền Pomodoro', 'sh-po-' + p.k, p.vi, p.en, p.note, null, { pomo: i, price: p.price, shop: true, scene: true });
});
