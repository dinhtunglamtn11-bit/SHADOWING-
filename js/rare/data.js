// Vật phẩm Hiếm / Huyền thoại của Lame và cửa hàng trang trí (bản chốt 13/12). Phần này THUẦN: chỉ danh mục và điều kiện,
// không đụng DOM, không đọc kho, để bộ kiểm tra tự động chạy được. Đạt ĐỦ điều kiện mới được mua bằng xu, không tự nhận.
// Hình vẽ ở js/rare/art-*.js (nạp khi cần), số liệu học ở js/rare/stats.js.

// ---------- giá và mốc chung ----------
export const DAYS_H = [60, 90, 120, 150, 200, 250], DAYS_T = [300, 450, 600];          // số ngày đạt mục tiêu phút tối thiểu
export const COMMON_PCT_H = [30, 35, 40, 45, 50, 55], COMMON_PCT_T = [65, 72, 80];    // % đồ thường cùng ngăn phải có
export const TITLE_PCT_H = [30, 34, 38, 42, 46, 50], TITLE_PCT_T = [53, 57, 60];       // ngăn Danh hiệu: tối đa 60 % (danh hiệu phải đạt chứ không mua được)
export const RARE_NEED_T = [2, 4, 6];                                                 // số món Hiếm cùng ngăn (cho Huyền thoại)
export const PRICE_H = [800, 900, 1000, 1100, 1300, 1500], PRICE_T = [3000, 4000, 5000];
export const PRICE_RIDE_H = [750, 800, 850, 900, 950, 1000, 1100, 1150, 1200, 1250, 1300, 1400, 1500];
export const PRICE_RIDE_T = [3000, 3300, 3600, 4000, 4300, 4600, 5000];
export const PRICE_ACT = [3000, 3200, 3400, 3600, 3800, 4000, 4200, 4400, 4600, 4800, 5000];

// ---------- 12 ngăn × (6 Hiếm + 3 Huyền thoại) ----------
// [khóa, ngăn cửa hàng, ô mặc trên Lame ('' = trang trí), loại trang trí, số đo, 9 mốc, 9 món [vi, en, hiệu ứng?]]
export const GROUPS = [
  ['hat', 'Mũ và tóc', 'head', '', 'streak', [30, 45, 60, 75, 100, 120, 150, 200, 300], [
    ['Mũ rơm hoa cúc', 'Daisy straw hat'], ['Mũ len tai mèo', 'Cat-ear beanie'], ['Nón lá sơn thủy', 'Landscape conical hat'], ['Mũ họa sĩ', 'Painter’s beret'], ['Vòng hoa đom đóm', 'Firefly flower crown'], ['Mũ phi hành', 'Space helmet'],
    ['Vương miện tinh tú', 'Starlight crown', 'Sao xoay quanh đầu'], ['Sừng rồng ngọc', 'Jade dragon horns', 'Khói ngọc bay lên'], ['Hào quang mặt trời', 'Sun halo', 'Tia nắng tỏa']]],
  ['face', 'Mặt', 'face', '', 'cipher', [40, 60, 90, 120, 160, 190, 220, 330, 450], [
    ['Kính tri thức', 'Scholar glasses'], ['Kính thám tử', 'Detective monocle'], ['Khăn ninja', 'Ninja scarf'], ['Kính phi công', 'Aviator goggles'], ['Mặt nạ vũ hội', 'Ballroom mask'], ['Kính hologram', 'Hologram visor'],
    ['Mặt nạ cáo linh', 'Spirit fox mask', 'Lửa xanh'], ['Mắt tinh vân', 'Nebula eyes', 'Mắt phát sáng'], ['Mặt nạ phượng', 'Phoenix mask', 'Tàn lửa bay']]],
  ['tail', 'Eo và đuôi', 'waist', '', 'reviews', [2000, 3500, 5000, 6500, 8500, 11000, 15000, 22000, 30000], [
    ['Túi cuộn giấy', 'Scroll satchel'], ['Đuôi cáo', 'Fox tail'], ['Cánh chuồn', 'Dragonfly wings'], ['Đai phi công', 'Pilot harness'], ['Đuôi rồng ngọc', 'Jade dragon tail'], ['Cánh bướm pha lê', 'Crystal butterfly wings'],
    ['Đuôi sao chổi', 'Comet tail', 'Vệt bụi sáng'], ['Cánh phượng', 'Phoenix wings', 'Lông lửa rơi'], ['Chín đuôi ánh trăng', 'Nine moonlit tails', 'Trăng gợn sóng']]],
  ['shoe', 'Giày dép', 'feet', '', 'goalDays', [70, 100, 130, 170, 210, 260, 350, 480, 600], [
    ['Giày lá', 'Leaf shoes'], ['Ủng tuyết', 'Snow boots'], ['Guốc anh đào', 'Sakura clogs'], ['Giày LED', 'LED sneakers'], ['Giày cánh', 'Winged shoes'], ['Giày lửa xanh', 'Blue flame shoes'],
    ['Hài mây', 'Cloud slippers', 'Mây nở dưới chân'], ['Ủng ngân hà', 'Galaxy boots', 'Dấu chân sao'], ['Giày thời gian', 'Time shoes', 'Vòng đồng hồ']]],
  ['suit', 'Trang phục vui', 'outfit', '', 'chapters', [1, 2, 3, 4, 5, 6, 7500, 11000, 15000], [
    ['Đồ tiếp viên', 'Cabin crew uniform'], ['Áo thợ máy', 'Mechanic overalls'], ['Kimono trăng', 'Moon kimono'], ['Hanbok ngọc', 'Jade hanbok'], ['Áo cơ trưởng', 'Captain uniform'], ['Giáp giấy', 'Origami armour'],
    ['Áo choàng tinh vân', 'Nebula cloak', 'Áo chảy màu'], ['Long bào mây', 'Cloud dragon robe', 'Rồng chạy trên áo'], ['Giáp phượng', 'Phoenix armour', 'Bùng lửa']]],
  ['hand', 'Cầm tay', 'hold', '', 'speak', [1000, 2000, 3000, 4000, 5000, 6000, 8000, 11000, 15000], [
    ['Quạt xếp tranh', 'Painted folding fan'], ['Máy ghi âm cổ', 'Vintage recorder'], ['Micro vàng', 'Golden microphone'], ['Đèn lồng chữ', 'Word lantern'], ['La bàn sao', 'Star compass'], ['Sáo trúc ngọc', 'Jade bamboo flute'],
    ['Trượng cực quang', 'Aurora staff', 'Dải cực quang'], ['Cầu thiên văn', 'Orrery', 'Hành tinh quay'], ['Bút thần', 'Magic brush', 'Viết chữ giữa không trung']]],
  ['pet', 'Thú cưng', 'pet', '', 'mastered', [200, 350, 500, 700, 900, 1200, 1600, 2200, 3000], [
    ['Mèo thư viện', 'Library cat'], ['Cáo tuyết', 'Snow fox'], ['Gấu trúc nhỏ', 'Little panda'], ['Cú đeo kính', 'Bespectacled owl'], ['Rái cá bơi không', 'Sky-swimming otter'], ['Hươu sao', 'Spotted deer'],
    ['Rồng con sách vở', 'Book dragonling', 'Phun chữ'], ['Phượng con', 'Phoenix chick', 'Tái sinh từ tro'], ['Cá voi trời', 'Sky whale', 'Bơi vòng, thả bong bóng']]],
  ['bg', 'Nền Passport', '', 'theme', 'ccs', [8, 10, 13, 16, 19, 22, 23, 24, 25], [
    ['Bến bình minh', 'Sunrise harbour'], ['Rừng tre', 'Bamboo grove'], ['Phố anh đào', 'Sakura street'], ['Sa mạc sao', 'Starry desert'], ['Vịnh đảo', 'Island bay'], ['Trời đèn lồng', 'Lantern sky'],
    ['Cực quang toàn cầu', 'World aurora', 'Dải sáng trôi'], ['Thành phố trên mây', 'City above the clouds', 'Mây và đèn'], ['Vũ trụ hộ chiếu', 'Passport universe', 'Tem bay quanh']]],
  ['frm', 'Khung thẻ', '', 'frame', 'tests', [20, 35, 50, 70, 90, 120, 160, 220, 280], [
    ['Khung tre', 'Woven bamboo frame'], ['Khung hoa đào', 'Peach blossom frame'], ['Khung đồng cổ', 'Antique copper frame'], ['Khung neon', 'Neon tube frame'], ['Khung sóng bạc', 'Silver wave frame'], ['Khung mạch điện', 'Circuit frame'],
    ['Khung pha lê sống', 'Living crystal frame', 'Ánh khúc xạ'], ['Khung rồng cuộn', 'Coiling dragon frame', 'Rồng chạy viền'], ['Khung ngân hà', 'Galaxy frame', 'Sao chảy']]],
  ['ttl', 'Danh hiệu', '', 'title', 'written', [800, 1500, 2500, 3500, 4500, 5500, 7000, 10000, 13000], [
    ['Tay bút tập sự', 'Apprentice pen'], ['Người gom nét', 'Stroke gatherer'], ['Thợ chữ', 'Letter smith'], ['Nhà thư pháp', 'Calligrapher'], ['Bậc thầy nét', 'Stroke master'], ['Người giữ chữ', 'Keeper of letters'],
    ['Đại thư pháp gia', 'Grand calligrapher', 'Nét mực tự viết'], ['Huyền thoại ngòi bút', 'Legend of the nib', 'Tia mực vàng'], ['Thần bút AVION', 'AVION divine brush', 'Chữ phát sáng']]],
  ['buy', 'Hiệu ứng mua', '', 'fx', 'ap', [1500, 2200, 3000, 3700, 5000, 6200, 7500, 11000, 15000], [
    ['Mưa hoa', 'Flower shower'], ['Pháo giấy vàng', 'Golden confetti'], ['Đàn bướm', 'Butterfly swarm'], ['Bong bóng ngọc', 'Jade bubbles'], ['Sấm tím', 'Violet thunder'], ['Mưa sao băng', 'Meteor shower'],
    ['Cổng không gian', 'Space portal', 'Xoáy hút'], ['Rồng bay', 'Flying dragon', 'Rồng lướt màn hình'], ['Phượng tái sinh', 'Phoenix rebirth', 'Bùng cháy rồi hồi sinh']]],
  ['skin', 'Giao diện app', '', 'skin', 'goalDays', [60, 90, 120, 160, 200, 250, 330, 470, 600], [
    ['Rừng đom đóm', 'Firefly forest'], ['Phố mưa', 'Rainy street'], ['Đền anh đào', 'Sakura shrine'], ['Tuyết đêm', 'Night snow'], ['Hoàng hôn sa mạc', 'Desert dusk'], ['Đại dương phát quang', 'Glowing ocean'],
    ['Giữa biển sao', 'Sea of stars', 'Sao xoay'], ['Cung điện mây', 'Cloud palace', 'Mây trôi, tiếng chuông'], ['Giấc mơ cực quang', 'Aurora dream', 'Nền đổi màu']]],
];

// ---------- phương tiện: 13 Hiếm mở lần lượt + 7 Huyền thoại ----------
export const RIDES_H = [ // [vi, en, Gạch cảng, ngày]
  ['Ván trượt gỗ', 'Wooden skateboard', 5000, 60], ['Vali bánh xe', 'Rolling suitcase', 7000, 75], ['Xe đẩy hành lý', 'Luggage trolley', 9000, 90], ['Máy bay giấy khổng lồ', 'Giant paper plane', 11000, 105],
  ['Giày patin', 'Roller skates', 12500, 120], ['Xe tự cân bằng', 'Self-balancing scooter', 14000, 135], ['Đám mây bông', 'Cotton cloud', 15500, 150], ['Ô bay', 'Flying umbrella', 17000, 165],
  ['Xe đạp giỏ sách', 'Book-basket bicycle', 18500, 180], ['Thuyền giấy', 'Paper boat', 20000, 200], ['Ván phản lực', 'Jet board', 22000, 220], ['Xe buýt sân bay', 'Airport bus', 23500, 235], ['Hạc giấy', 'Paper crane', 25000, 250],
];
export const RIDES_T = [ // [vi, en, hiệu ứng, ngày, điều kiện riêng [[số đo, mốc]...]]
  ['Thảm bay', 'Flying carpet', 'Cát vàng cuộn', 300, [['ccs', 22]]], ['Chổi phù thủy', 'Witch’s broom', 'Vệt sao tím', 350, [['cipher', 250]]], ['Khí cầu tí hon', 'Tiny balloon', 'Đèn trời', 400, [['cipher', 320]]],
  ['Phi cơ AVION', 'AVION aircraft', 'Vệt mây, đèn tín hiệu', 450, [['chapters', 6], ['ap', 11000]]], ['Đĩa bay', 'Flying saucer', 'Chùm sáng hút chữ', 500, [['ccs', 25]]], ['Rồng nhỏ', 'Little dragon', 'Lượn, phun tia sáng', 550, [['course', 100]]], ['Sách phép', 'Spell book', 'Chữ đang học bay ra', 600, [['mastered', 3000]]],
];

// ---------- 11 hành động khi chạm Lame (toàn Huyền thoại) ----------
export const ACT_SHOP = [30, 40, 50, 60, 70, 80, 90, 100, 110, 130, 150];
export const ACTS = [ // [khóa, vi, en, mô tả, ngày, điều kiện riêng]
  ['read', 'Đọc sách bay', 'Flying reader', 'Lame ngồi đọc, trang sách lật và bay quanh.', 300, [['mastered', 1500]]],
  ['magic', 'Ảo thuật khí cầu', 'Balloon magic', 'Lame vẩy mũ rút ra một quả khí cầu.', 300, [['cipher', 220]]],
  ['salute', 'Phi công chào', 'Pilot salute', 'Đội mũ phi công, giậm chân và chào nghiêm.', 300, [['chapters', 6], ['ap', 7500]]],
  ['guitar', 'Gảy guitar', 'Guitar strum', 'Lame gảy đàn, nốt nhạc bay lên.', 300, [['speak', 7000]]],
  ['tea', 'Trà khói thành chữ', 'Word-steam tea', 'Lame pha trà, khói uốn thành chữ.', 300, [['reviews', 15000]]],
  ['doze', 'Ngủ gật giật mình', 'Doze and jolt', 'Lame gật gù ngủ rồi giật bắn dậy.', 300, []],
  ['party', 'Nhảy mừng tung mũ', 'Hat-toss party', 'Lame nhảy lên, tung mũ và pháo giấy.', 400, []],
  ['wave', 'Vẫy chào', 'Big wave', 'Lame vẫy tay thật tươi, tim bay theo.', 300, [['streak', 150]]],
  ['aurora', 'Gọi cực quang', 'Summon the aurora', 'Dải cực quang hiện quanh Lame.', 300, [['streak', 250]]],
  ['rain', 'Mưa chữ Hàn Nhật Trung', 'Rain of letters', 'Chữ Hàn, Nhật, Trung rơi, Lame hứng lấy.', 300, [['course', 100]]],
  ['warp', 'Dịch chuyển', 'Teleport', 'Lame tan thành hạt sáng rồi hiện lại.', 400, [['ccs', 25]]],
];

// tên số đo để hiện điều kiện
export const LABEL = {
  streak: ['Chuỗi ngày dài nhất', 'Longest streak'], cipher: ['Câu Cipher trả lời đúng', 'Cipher answers right'], reviews: ['Lượt ôn thẻ', 'Card reviews'],
  goalDays: ['Ngày đạt mục tiêu phút', 'Days meeting the minute goal'], chapters: ['Chương Cảng AVION đã xây xong', 'AVION Port chapters finished'], ap: ['Tổng AP đã kiếm', 'AP earned in total'],
  speak: ['Câu nghe và nói (shadow, chép, nói)', 'Listening and speaking sentences'], mastered: ['Thẻ đã thuộc (nhớ từ 21 ngày)', 'Cards mastered (21+ days)'], ccs: ['Số nước có thẻ', 'Countries with cards'],
  tests: ['Bài kiểm tra đạt từ 80 điểm', 'Tests scored 80+'], written: ['Chữ đã viết', 'Characters written'], bricks: ['Gạch cảng đã kiếm', 'Port bricks earned'],
  course: ['Khóa Hàn và Nhật: % bài đạt từ 95 điểm', 'Korean and Japanese courses: % of lessons at 95+'], shop: ['Số món cửa hàng đã có', 'Shop items owned'],
  days: ['Ngày đạt mục tiêu phút', 'Days meeting the minute goal'], common: ['Đồ thường cùng ngăn', 'Common items in this shelf'], rare: ['Món Hiếm cùng ngăn', 'Rare items in this shelf'], rideRare: ['Phương tiện Hiếm đã có', 'Rare rides owned'], prev: ['Đã mua món trước', 'Previous item bought'],
};

// ---------- dựng danh sách ----------
const note = (tier, fx) => (tier === 't' ? `Huyền thoại. Hiệu ứng riêng: ${fx.toLowerCase()}.` : 'Hiếm. Vẽ nét mượt, chuyển động nhẹ nhàng.');
function build() {
  const out = [];
  for (const [g, sub, slot, deco, metric, goals, list] of GROUPS) {
    list.forEach(([vi, en, fx], i) => {
      const tier = i < 6 ? 'h' : 't', k = tier === 'h' ? i : i - 6;
      const id = g === 'skin' ? 'sh-sk-r' + (i + 1) : `sh-r-${g}${i + 1}`;
      const reqs = [];
      const days = (tier === 'h' ? DAYS_H : DAYS_T)[k];
      if (g === 'suit' && tier === 't') reqs.push({ k: 'chapters', v: 6 }, { k: 'ap', v: goals[i] });
      else reqs.push({ k: metric, v: goals[i] });
      if (metric === 'goalDays') reqs[0].v = Math.max(reqs[0].v, days); else reqs.push({ k: 'days', v: days });
      reqs.push({ k: 'common', v: (g === 'ttl' ? (tier === 'h' ? TITLE_PCT_H : TITLE_PCT_T) : tier === 'h' ? COMMON_PCT_H : COMMON_PCT_T)[k], sub });
      if (tier === 't') reqs.push({ k: 'rare', v: RARE_NEED_T[k], g });
      out.push({ id, key: g + (i + 1), g, n: i + 1, sub, slot, deco, tier, vi, en, fx: fx || '', note: note(tier, fx || ''), price: (tier === 'h' ? PRICE_H : PRICE_T)[k], reqs });
    });
  }
  RIDES_H.forEach(([vi, en, bricks, days], i) => {
    const reqs = [{ k: 'bricks', v: bricks }, { k: 'days', v: days }];
    if (i) reqs.push({ k: 'prev', v: 1, id: 'sh-r-ride' + i });
    out.push({ id: 'sh-r-ride' + (i + 1), key: 'ride' + (i + 1), g: 'ride', n: i + 1, sub: 'Phương tiện', slot: 'ride', deco: '', tier: 'h', vi, en, fx: '', note: note('h', ''), price: PRICE_RIDE_H[i], reqs });
  });
  RIDES_T.forEach(([vi, en, fx, days, own], i) => {
    const n = i + 14, reqs = [...own.map(([k, v]) => ({ k, v })), { k: 'days', v: days }, { k: 'rideRare', v: i + 7 }];
    out.push({ id: 'sh-r-ride' + n, key: 'ride' + n, g: 'ride', n, sub: 'Phương tiện', slot: 'ride', deco: '', tier: 't', vi, en, fx, note: note('t', fx), price: PRICE_RIDE_T[i], reqs });
  });
  ACTS.forEach(([a, vi, en, desc, days, own], i) => {
    const reqs = [...own.map(([k, v]) => ({ k, v })), { k: 'days', v: days }, { k: 'shop', v: ACT_SHOP[i] }];
    out.push({ id: 'sh-r-act' + (i + 1), key: 'act' + (i + 1), act: a, g: 'act', n: i + 1, sub: 'Hành động', slot: '', deco: '', tier: 't', vi, en, fx: '', note: desc + ' Chạm vào Lame để xem.', price: PRICE_ACT[i], reqs });
  });
  return out;
}
export const RARE = build();
export const BY_ID = Object.fromEntries(RARE.map(x => [x.id, x]));
export const isRare = id => !!id && Object.prototype.hasOwnProperty.call(BY_ID, id);

// ---------- xét điều kiện ----------
// st: { streak, cipher, reviews, goalDays, chapters, ap, speak, mastered, ccs, tests, written, bricks, course, shop,
//       com: { ngăn: [đã có, tổng] }, hiem: { ngăn: số Hiếm đã có }, rideRare, has(id) }
export function check(it, st) {
  return it.reqs.map(r => {
    let have = 0, need = r.v;
    if (r.k === 'days') have = st.goalDays || 0;
    else if (r.k === 'common') { const [own, total] = st.com?.[r.sub] || [0, 0]; have = own; need = Math.ceil(total * r.v / 100); }
    else if (r.k === 'rare') have = st.hiem?.[r.g] || 0;
    else if (r.k === 'prev') have = st.has?.(r.id) ? 1 : 0;
    else have = st[r.k] || 0;
    return { k: r.k, have, need, ok: have >= need, pct: r.k === 'common' ? r.v : 0, id: r.id };
  });
}
export const eligible = (it, st) => check(it, st).every(r => r.ok);
