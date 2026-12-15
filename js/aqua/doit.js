// AQUA: nút "Làm" cạnh mỗi nhiệm vụ đưa thẳng tới chỗ làm việc đó.
// Mỗi dòng: [kiểu, chỗ tới, lời chỉ, trạng thái bảng]. Kiểu: panel (mở bảng), tool (cầm đồ), note (chỉ cách làm trên bể).
const panel = (p, text, ui) => ['panel', p, text, ui];
const note = text => ['note', '', text];
const tool = id => ['tool', id];
const food = panel('food'), race = panel('race');
const order = panel('trade', '', { trade: 'order' }), market = panel('trade', '', { trade: 'market' });
const fish = text => panel('fishes', text, { list: 'tank' });
const breed = fish('Chạm một con trưởng thành rồi chọn Sinh sản');

export const WAY = {
  feedTank: food, feedFish: food, nohunger: food, feedTank_any: food,
  hand: tool('hand'), ball: tool('ball'), torch: tool('torch'), mirror: tool('mirror'), follow: tool('magnify'), toy: tool('feather'),
  moss: note('Chà ngón tay lên các vệt rêu trên kính'),
  circle: note('Vuốt một vòng tròn rộng trên mặt nước'),
  stir: note('Xoay ngón tay thành vòng nhỏ, hai vòng liền'),
  knock: note('Chạm vào chỗ trống trên nước để gõ kính'),
  clap: note('Chạm nhanh 3 lần vào một chỗ trống'),
  pet: note('Giữ ngón tay trên một con cá để vuốt ve'),
  blow: note('Giữ ngón tay sát đáy bể để thổi bong bóng'),
  flip: note('Chạm nhanh 2 lần vào một con cá'),
  card: note('Chạm vào một con cá để xem thẻ tên'),
  decoPlay: note('Chạm vào các món trang trí trong bể'),
  call: note('Chạm kính một lần để gọi con đã học Đến khi gõ'),
  pick: note('Chạm món đồ mà Thợ lượm để dưới đáy bể'),
  quick: note('Làm việc ở nút ⚡ góc trên bể'),
  whistle: ['whistle'], decoMove: ['arrange'], photo: ['photo'],
  win: race, win_weeds: race, win_late: race, win_low: race, win_relay: race, win_boss: race, aid: race, race, streak: race,
  order, order_trick: order, haggle: order, sell: market, sell_high: market,
  home: fish('Chạm một con đang ở sai môi trường rồi chuyển bể'),
  teach: fish('Chạm một con rồi chọn Dạy trò'),
  show: fish('Chạm một con biết trò rồi bảo diễn'),
  roll: fish('Chạm một con rồi quay buff'),
  team: fish('Chạm từng con rồi cho đi làm'),
  hatch: breed, name_baby: breed, star4: breed,
};
