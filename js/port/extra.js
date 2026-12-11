// Cảng AVION, phần bổ sung sau 6 chương: quà và cách gọi riêng, đoạn thưởng đoán trúng, bài lái, đèn từng nước,
// nâng máy bay, chuyện hằng tuần sau khi hết truyện. Chữ và giá ở đây KHÔNG có trong kịch bản.

// người nào hợp món trang trí nào (mã đồ trang trí)
export const LIKES = {
  lame: 'banner', walter: 'cup', mia: 'letter', henry: 'note', sunny: 'paint', pip: 'feather', daisy: 'curtain', felix: 'map', ruby: 'stub', arthur: 'light',
  tom: 'bell', noah: 'ferry', nora: 'onair', cole: 'oldplane', hazel: 'meter', stella: 'starmap', rosie: 'phin', hugo: 'pots', leo: 'speaker', ivy: 'vase',
  jack: 'planes', black: 'sign', lily: 'lantern', clara: 'tray', max: 'bolts', bella: 'clouds', grace: 'museum', grant: 'stamps', oliver: 'horn',
};
// đủ một đèn: cách người đó gọi bạn
export const NICK = {
  lame: 'Người trông', walter: 'Cậu trẻ', mia: 'Người nhận', henry: 'Cháu', sunny: 'Bạn lớn', pip: 'Bánh', daisy: 'Cưng', felix: 'Bốn bước', ruby: 'Khách quen',
  arthur: 'Người thắp', tom: 'Này, ấy', noah: 'Khách ruột', nora: 'Ca trực', cole: 'Đồng đội', hazel: 'Mẫu số một', stella: 'Sao Mai', rosie: 'Cưng ơi', hugo: 'Sếp',
  leo: 'Nhịp mười', ivy: 'Hướng dương', jack: 'Chủ bánh', black: 'Cậu kia', lily: 'Người chịu đợi', clara: 'Quý khách quen', max: 'Anh chị chủ ạ', bella: 'Hoa tiêu',
  grace: 'Người ghi nhận', grant: 'Số một trong sổ', oliver: 'Nguồn tin',
};
// được tặng đúng món: +2 điểm thân thiết. Mỗi người nhận một món, mỗi món tặng một người; sai thì mai thử lại.
export function give(doc, who, dec, today) {
  if (!LIKES[who] || doc?.gifts?.[who] || Object.values(doc?.gifts || {}).includes(dec) || doc?.gtry?.[who] === today) return null;
  const ok = LIKES[who] === dec;
  return { ok, patch: ok ? { gifts: { ...(doc?.gifts || {}), [who]: dec } } : { gtry: { ...(doc?.gtry || {}), [who]: today } } };
}

// đoán trúng bảng manh mối: người liên quan nói riêng (không xác nhận sớm đáp án)
export const BOARD_EXTRA = {
  1: ['lame', '...Cậu nhìn mình kiểu đó làm gì. Thôi, mình đi cho vẹt ăn đây.'],
  2: ['lame', 'Ai bảo cái bóng đó thấp? ...Thôi, đừng đo.'],
  3: ['mia', 'Cậu biết rồi thì giữ hộ tôi mấy hôm. Tôi sẽ tự nói.'],
  4: ['black', 'Giày tôi sạch thì cậu cứ thấy. Đừng nói với ai.'],
  5: ['bella', 'Em cũng tính ra đúng chỗ đó. Em chỉ sợ mình tính sai.'],
  6: ['lame', 'Mình... chưa nói đâu nhé. Cậu cũng đừng nói.'],
};

// bài lái ở Học viện bay: cứ 7 giờ bay mở một bài
export const LESSONS = [
  ['Nghe trước, bay sau', 'cole', 'Trước khi chạm cần lái, im một phút. Nghe động cơ, nghe gió, nghe đài. Cái gì kêu lạ thì đừng bay.'],
  ['Giữ đường chì', 'bella', 'Vạch đường trên giấy trước. Lên trời gió đẩy lệch, đừng cãi gió, chỉnh từng chút về lại vạch.'],
  ['Xăng chia đôi', 'cole', 'Nửa bình để đi, nửa bình để về. Tới nửa kim mà chưa thấy bến thì quay đầu. Không ai chê người quay đầu. Rõ.'],
  ['Bay trong sương', 'bella', 'Không thấy gì thì đừng tin bụng mình, tin kim. Nói to số giờ, số hướng. Dưới đất có người đang nghe.'],
  ['Đáp xuống', 'cole', 'Hạ chậm. Thấy đèn đầu đường băng thì nháy hai cái, đợi hai cái đáp lại. Không ai đáp thì lượn thêm một vòng, đừng bỏ đi.'],
];
export const lessonsOpen = hours => Math.max(0, Math.min(LESSONS.length, Math.floor(hours / 7) + 1));

// 25 kiểu đèn: [dáng, màu kính, màu nắp]
export const LAMPS = {
  ao: ['round', '#ff9a4a', '#b3262e'], ar: ['tall', '#8fd0f0', '#d9a845'], au: ['square', '#ffd25e', '#2f6a58'], br: ['cone', '#7fe06a', '#e8c24a'], ca: ['square', '#ff8a8a', '#b3262e'],
  ch: ['tall', '#fff2c8', '#b3262e'], cn: ['paper', '#ff5a4a', '#d9a845'], eg: ['cone', '#ffc857', '#7a5a2a'], fr: ['tall', '#b8d0ff', '#2f4a7a'], gh: ['round', '#ffd25e', '#2f7a4a'],
  in: ['round', '#ffb347', '#c4568a'], it: ['cone', '#c8f0c0', '#b3262e'], jp: ['paper', '#fff6e8', '#b3262e'], kr: ['paper', '#ffb8c8', '#4a74bd'], lr: ['square', '#e8f0ff', '#4a74bd'],
  ly: ['tall', '#a8f0d0', '#7a5a2a'], mg: ['round', '#ff8a5a', '#2f7a4a'], my: ['cone', '#ffe070', '#2f4a7a'], nl: ['square', '#ffb060', '#e87a3a'], nz: ['round', '#a0e8ff', '#17171d'],
  pt: ['square', '#ffe8a0', '#2f6a58'], ru: ['tall', '#f0d0ff', '#8f2f45'], sa: ['cone', '#d0ffc0', '#d9a845'], us: ['square', '#d8ecff', '#2f4a7a'], vn: ['paper', '#ffc040', '#b3262e'],
};
export function drawLamp(g, cc, x = 0, y = 0) {
  const [shape, glass, cap] = LAMPS[cc] || LAMPS.vn, R = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, w, h); };
  R(7, 0, 2, 3, '#8d97a8');
  if (shape === 'round') { R(5, 4, 6, 10, glass); R(3, 6, 10, 6, glass); R(4, 3, 8, 2, cap); R(4, 13, 8, 2, cap); }
  else if (shape === 'square') { R(3, 4, 10, 10, glass); R(7, 4, 2, 10, cap); R(2, 3, 12, 2, cap); R(2, 13, 12, 2, cap); }
  else if (shape === 'tall') { R(5, 3, 6, 13, glass); R(4, 2, 8, 2, cap); R(4, 15, 8, 2, cap); }
  else if (shape === 'cone') { R(6, 4, 4, 3, glass); R(4, 7, 8, 4, glass); R(3, 11, 10, 3, glass); R(5, 3, 6, 2, cap); R(2, 13, 12, 2, cap); }
  else { R(3, 5, 10, 9, glass); R(4, 4, 8, 11, glass); [6, 9, 12].forEach(b => R(3, b, 10, 1, cap)); R(5, 3, 6, 1, cap); R(6, 15, 4, 2, cap); }
}
const urls = {};
export function lampUrl(cc) {
  if (!urls[cc]) { const c = document.createElement('canvas'); c.width = 16; c.height = 18; drawLamp(c.getContext('2d'), cc); urls[cc] = c.toDataURL(); }
  return urls[cc];
}

// nâng máy bay ở Nhà chứa, trả bằng AP
export const PLANE = [
  { key: 'plane1', cost: 60, name: 'Sọc vàng dọc thân' },
  { key: 'plane2', cost: 120, name: 'Đầu cánh mạ vàng' },
  { key: 'plane3', cost: 200, name: 'Đèn mũi và cờ đuôi' },
];
// vẽ đè lên máy bay có gốc (x, y) trong art4
export function paintPlane(g, x, y, level) {
  const R = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, w, h); };
  if (level >= 1) R(12, 21, 34, 2, '#ffc857');
  if (level >= 2) { R(20, 30, 10, 3, '#ffd25e'); R(2, 4, 4, 3, '#ffd25e'); }
  if (level >= 3) { R(57, 17, 3, 3, '#fff2b8'); R(0, 0, 1, 5, '#8d97a8'); R(1, 0, 7, 4, '#4f8a6a'); }
}

// chuyện hằng tuần ở bàn cửa sổ, sau khi hết truyện: mỗi tuần một chuyện, không mất chuyện cũ
export const WEEKLY = [
  ['henry', 'Bố thằng Jack gửi thư. Ba dòng. Tôi đọc mười lần, đến lần thứ mười một thì đi nấu cơm.'],
  ['daisy', 'Ối dào, cái ghế cạnh ô gạch của tôi hôm nay có hai người ngồi tranh. Tôi phải kê thêm cái nữa.'],
  ['walter', 'Tôi pha trà nóng. Cậu ta uống ngay. Tám năm tôi mới thấy một cái cốc cạn.'],
  ['mia', 'Báo tin: hôm nay phát bốn mươi hai lá, không lá nào bị trả. Tôi ngồi xuống thở một lúc.'],
  ['sunny', 'Em vẽ chú Elias á. Chú bảo mũi chú không to thế. Em để nguyên.'],
  ['rosie', 'Giờ quán pha hai cốc là có hai người uống, cưng ạ. Tôi quen tay vẫn pha ba.'],
  ['hugo', 'Này! Cậu ta khen món 417. Tôi nấu lại đúng như cũ, vẫn hỏng. Cậu ta vẫn khen.'],
  ['noah', 'Đò giờ chạy hai chiều, nghen. Chiều nào tôi cũng hỏi khách chừng nào về.'],
  ['nora', 'Tôi tắt loa đi ngủ một đêm. Sáng dậy cảng vẫn còn. Hết.'],
  ['lame', 'Mình viết thêm một tờ giấy. Chưa gửi. Cái mũ này cũng cần người trông hộ, một hôm thôi.'],
  ['black', 'Họ đặt tên tôi cho cái ghế. Tôi phản đối. Rồi tôi ngồi thử.'],
  ['lily', 'Anh tôi đòi thả diều. Lớn rồi còn thả diều. ...Tôi mang dây ra rồi.'],
  ['grant', 'Điều 14: đã bỏ khoản giữ thư. Tôi tự bỏ. Có đóng dấu.'],
  ['ruby', 'Sổ vé đóng rồi. Tôi mở sổ mới, trang đầu ghi: ai về cũng được.'],
  ['arthur', 'Đèn gác dạo này tôi không phải lau nhiều. Có người lau trước. Không biết ai.'],
  ['jack', 'Con giữ cho bố một cái bánh. Bố chưa về thì nó cứng. Con giữ cái khác.'],
];
export const weeksSince = (from, today) => (from ? Math.floor((Date.parse(today) - Date.parse(from)) / (7 * 864e5)) : -1);
export const weeklyOpen = (doc, today) => Math.max(0, Math.min(WEEKLY.length, weeksSince(doc?.seen?.jz, today) + 1));
