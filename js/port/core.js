// Cảng AVION: phần tính toán thuần (không đụng DOM, không đọc kho), để thử tự động được.
// Dữ liệu học chỉ được ĐỌC. Cảng chỉ lưu một tài liệu prefs/port:
//   starts {ngày: quà khai trương}  ngày sớm nhất là ngày mở cảng
//   built  {mã công trình nhỏ: lúc xây}
//   bon    {ngày: Gạch thưởng 20% cho lượt học đầu bấm từ công trình}
//   hist   {ngày: Gạch của ngày đó}  (máy mới chỉ tải 120 ngày số liệu học, nên giữ tổng ở đây)
//   dec    {ngày: món trang trí nhận từ chuyến hàng đêm}
//   cx     {ngày: Gạch thưởng từ câu hỏi Cipher}
// Mọi bảng đều khóa theo ngày / mã, nên hai máy ghi cùng lúc thì Firestore gộp được, không đè nhau.

export const CAP = 200, GIFT_MAX = 300, BONUS_RATE = 0.2;
// ôn 1 thẻ = 1, nói / chép 1 câu = 2, viết 1 chữ = 1, đọc xong 1 bài (Thế giới n, chương Story st) = 10, kiểm tra đạt 80% = 20
export const RATE = { c: 1, k: 2, d: 2, x: 1, n: 10, st: 10, tp: 20 };

const P = (id, name, cost) => ({ id, name, cost });
export const BUILDINGS = [
  { id: 'rw', name: 'Đường băng', parts: [P('rw-grass', 'Nhổ cỏ', 25), P('rw-crate', 'Dọn thùng', 15), P('rw-hole', 'Lấp ổ gà', 20), P('rw-line', 'Sơn vạch', 20), P('rw-sock', 'Ống gió', 10), P('rw-sign', 'Biển số đường băng', 10)] },
  { id: 'st', name: 'Nhà ga', parts: [P('st-roof', 'Mái tôn', 120), P('st-booth', 'Quầy vé', 90), P('st-bench', 'Băng ghế', 80), P('st-curtain', 'Rèm cửa', 50), P('st-board', 'Bảng giờ bay phấn', 60), P('st-door', 'Cửa ra vào', 50)] },
  { id: 'wh', name: 'Kho cũ', parts: [P('wh-door', 'Cửa kho', 150), P('wh-window', 'Cửa sổ', 80), P('wh-shelf', 'Kệ hàng', 180), P('wh-cart', 'Xe đẩy hành lý', 90), P('wh-lost', 'Tủ đồ thất lạc', 120), P('wh-lamp', 'Đèn trần', 80)] },
  { id: 'lp', name: 'Đèn đường băng', parts: [P('lp-left', 'Hàng cột trái', 250), P('lp-right', 'Hàng cột phải', 250), P('lp-wire', 'Mắc dây', 250), P('lp-box', 'Tủ điện', 150), P('lp-bulb', 'Bóng đèn', 200), P('lp-end', 'Đèn đầu đường', 100)] },
];
// chương 2: Bầu trời đêm (cong-trinh-chuc-nang.md mục 5), tổng 2.450 Gạch; mở sau khi khai trương (xong cảnh c11)
export const BUILDINGS2 = [
  { id: 'ck', name: 'Đồng hồ ga', parts: [P('ck-face', 'Mặt kính', 60), P('ck-gear', 'Bánh răng', 90), P('ck-pend', 'Quả lắc', 50), P('ck-hands', 'Hai kim', 40), P('ck-bell', 'Chuông', 70), P('ck-flower', 'Bồn hoa chân đồng hồ', 40)] },
  { id: 'tw', name: 'Tháp không lưu', parts: [P('tw-base', 'Chân tháp', 200), P('tw-stair', 'Cầu thang sắt', 180), P('tw-cab', 'Buồng kính', 200), P('tw-desk', 'Bàn điều phối', 140), P('tw-scope', 'Ống nhòm', 80), P('tw-lamp', 'Đèn đỉnh', 100)] },
  { id: 'rd', name: 'Radar', parts: [P('rd-base', 'Bệ máy', 80), P('rd-post', 'Cột đỡ', 100), P('rd-dish', 'Đĩa quay', 120), P('rd-wire', 'Dây tín hiệu', 60), P('rd-screen', 'Màn xanh', 90), P('rd-chair', 'Ghế trực', 50)] },
  { id: 'rn', name: 'Đài phát đêm', parts: [P('rn-ant', 'Cột ăng ten', 150), P('rn-wire', 'Dây điện', 100), P('rn-desk', 'Bàn phát', 150), P('rn-mic', 'Micro', 100), P('rn-spk', 'Loa ngoài sân', 110), P('rn-air', 'Đèn “đang phát”', 90)] },
];
// chương 3: Phố sân bay (cong-trinh-chuc-nang.md mục 5), tổng 2.450 Gạch; mở sau đêm có tiếng gọi (xong cảnh d11)
export const BUILDINGS3 = [
  { id: 'cf', name: 'Quán cà phê', parts: [P('cf-roof', 'Mái quán', 130), P('cf-bar', 'Quầy pha', 110), P('cf-machine', 'Máy pha cà phê', 90), P('cf-table', 'Bàn cửa sổ', 70), P('cf-porch', 'Hiên có ghế', 60), P('cf-sign', 'Biển hiệu', 40)] },
  { id: 'ph', name: 'Khu phố', parts: [P('ph-kitchen', 'Bếp Hugo', 160), P('ph-flower', 'Hàng hoa', 110), P('ph-music', 'Góc đàn', 80), P('ph-inn', 'Nhà trọ', 180), P('ph-well', 'Giếng nước', 70), P('ph-bakery', 'Hàng bánh', 100)] },
  { id: 'gd', name: 'Ghế đá và đèn phố', parts: [P('gd-walk', 'Vỉa hè', 150), P('gd-bench', 'Ghế đá', 90), P('gd-lamp', 'Đèn đường', 110), P('gd-tree', 'Cây bóng mát', 70), P('gd-mail', 'Hòm thư phố', 60), P('gd-shelf', 'Kệ sách ngoài trời', 70)] },
  { id: 'hc', name: 'Hội chợ', parts: [P('hc-gate', 'Cổng chào', 120), P('hc-food', 'Sạp đồ ăn', 150), P('hc-game', 'Sạp trò chơi', 140), P('hc-stage', 'Sân khấu nhỏ', 130), P('hc-flags', 'Dây cờ', 60), P('hc-lights', 'Dây đèn', 100)] },
];
// chương 4: Phi hành đoàn (cong-trinh-chuc-nang.md mục 5), tổng 2.450 Gạch; mở sau hội chợ (xong cảnh r12)
export const BUILDINGS4 = [
  { id: 'hv', name: 'Học viện bay', parts: [P('hv-board', 'Bảng đen', 60), P('hv-desk', 'Bàn ghế', 80), P('hv-shelf', 'Tủ sách bay', 70), P('hv-model', 'Mô hình máy bay', 60), P('hv-cockpit', 'Buồng lái tập', 170), P('hv-sign', 'Biển trường', 60)] },
  { id: 'nc', name: 'Nhà chứa máy bay', parts: [P('nc-roof', 'Mái nhà chứa', 180), P('nc-door', 'Cửa lớn', 140), P('nc-tools', 'Bàn đồ nghề', 80), P('nc-rack', 'Giá phụ tùng', 90), P('nc-ladder', 'Thang sơn', 60), P('nc-paint', 'Sơn máy bay', 150)] },
  { id: 'cd', name: 'Cột đèn hiệu', parts: [P('cd-base', 'Móng cột', 90), P('cd-post', 'Thân cột', 160), P('cd-stair', 'Thang leo', 60), P('cd-lamps', 'Ba chao đèn', 120), P('cd-switch', 'Công tắc', 50), P('cd-hood', 'Mái che đèn', 70)] },
  { id: 'cb', name: 'Chuyến bay đầu', parts: [P('cb-fuel', 'Tiếp xăng', 140), P('cb-tire', 'Thay lốp', 100), P('cb-prop', 'Cánh quạt', 140), P('cb-seat', 'Ghế buồng lái', 90), P('cb-stair', 'Thang lên máy bay', 80), P('cb-lights', 'Đèn đầu đường băng', 150)] },
];
// chương 5: Kho báu (cong-trinh-chuc-nang.md mục 5), tổng 2.450 Gạch; mở sau chuyến bay đầu (xong cảnh f12)
export const BUILDINGS5 = [
  { id: 'bt', name: 'Bảo tàng cảng', parts: [P('bt-floor', 'Lát sàn', 180), P('bt-paint', 'Sơn tường', 120), P('bt-case', 'Tủ kính', 220), P('bt-lamps', 'Đèn rọi', 130), P('bt-name', 'Biển tên', 80), P('bt-book', 'Quầy sổ lưu niệm', 120)] },
  { id: 'hq', name: 'Kho hải quan', parts: [P('hq-crates', 'Dỡ thùng', 100), P('hq-shelf', 'Kệ', 140), P('hq-desk', 'Bàn con dấu', 90), P('hq-scale', 'Cân hành lý', 80), P('hq-files', 'Tủ hồ sơ', 90), P('hq-gate', 'Chắn cửa', 50)] },
  { id: 'bd', name: 'Phòng bản đồ', parts: [P('bd-floor', 'Sàn gỗ', 110), P('bd-map', 'Bản đồ trải sàn', 130), P('bd-table', 'Bàn vẽ', 80), P('bd-globe', 'Quả địa cầu', 70), P('bd-rolls', 'Tủ cuộn bản đồ', 70), P('bd-lamp', 'Đèn bàn', 40)] },
  { id: 'tl', name: 'Đêm triển lãm', parts: [P('tl-carpet', 'Thảm lối vào', 70), P('tl-lights', 'Đèn giăng', 110), P('tl-pedestal', 'Bục đèn bão', 90), P('tl-chairs', 'Ghế khách', 100), P('tl-tea', 'Bàn trà', 90), P('tl-gramo', 'Máy hát', 90)] },
];
// chương 6: Cảng quốc tế (cong-trinh-chuc-nang.md mục 6), tổng 2.450 Gạch; mở sau đêm Cole bay lên (xong cảnh g12)
export const BUILDINGS6 = [
  { id: 'dp', name: 'Đài phát lớn', parts: [P('dp-mast', 'Cột ăng ten cao', 140), P('dp-speakers', 'Dàn loa', 90), P('dp-desk', 'Bàn micro', 80), P('dp-case', 'Tủ máy', 90), P('dp-log', 'Sổ trực mới', 40), P('dp-door', 'Cửa cách âm', 60)] },
  { id: 'qt', name: 'Đường băng quốc tế', parts: [P('qt-ext', 'Đoạn nối dài', 220), P('qt-paint', 'Vạch sơn mới', 80), P('qt-lights', 'Đèn dẫn', 140), P('qt-sign', 'Biển chỉ đường', 60), P('qt-gate', 'Cổng chờ', 130), P('qt-flags', 'Cờ các nước', 70)] },
  { id: 'ds', name: 'Đại sảnh', parts: [P('ds-arch', 'Khung vòm', 140), P('ds-glass', 'Cửa kính', 90), P('ds-table', 'Bàn dài', 90), P('ds-board', 'Bảng giờ bay', 110), P('ds-fountain', 'Đài phun nước', 70), P('ds-lamp', 'Đèn chùm', 50)] },
  { id: 'dg', name: 'Ngọn đèn gác', parts: [P('dg-rail', 'Lan can đỉnh tháp', 100), P('dg-stand', 'Giá đèn', 150), P('dg-pulley', 'Ròng rọc', 110), P('dg-box', 'Hộp diêm đá', 60), P('dg-glass', 'Kính chắn gió', 110), P('dg-lamp', 'Đèn gác', 170)] },
];
export const CHAPTER_LISTS = [BUILDINGS, BUILDINGS2, BUILDINGS3, BUILDINGS4, BUILDINGS5, BUILDINGS6];
export const CH_NAMES = ['Chương 1 · Đường băng cỏ', 'Chương 2 · Bầu trời đêm', 'Chương 3 · Phố sân bay', 'Chương 4 · Phi hành đoàn', 'Chương 5 · Kho báu', 'Chương 6 · Cảng quốc tế'];
export const ALL = [...BUILDINGS, ...BUILDINGS2, ...BUILDINGS3, ...BUILDINGS4, ...BUILDINGS5, ...BUILDINGS6];
export const PARTS = Object.fromEntries(ALL.flatMap(b => b.parts.map(p => [p.id, { ...p, b: b.id }])));
export const total = b => b.parts.reduce((s, p) => s + p.cost, 0);

// món trang trí của chuyến hàng đêm (do-hoa/01, TT1-01…08)
export const DECOR = [['feather', '🪶', 'Lông vũ'], ['curtain', '🎗', 'Rèm'], ['stub', '🎫', 'Cuống vé'], ['letter', '💌', 'Mẩu thư đóng khung'], ['paint', '🖼', 'Tranh treo ga'], ['map', '🗺', 'Bản đồ treo'], ['light', '🏮', 'Đèn trang trí'], ['banner', '🚩', 'Băng rôn']];

export const raw = day => Object.entries(RATE).reduce((s, [k, v]) => s + v * (+day?.[k] || 0), 0);
export const dayBricks = (day, bonus = 0) => Math.min(CAP, raw(day) + (+bonus || 0));
export const startDate = (doc, today) => Object.keys(doc?.starts || {}).sort()[0] || today;
// quà khai trương: Gạch của lịch sử học TRƯỚC ngày mở cảng, tối đa 300
export function giftFor(days, start) {
  let s = 0;
  for (const [d, v] of days) if (d < start) s += dayBricks(v);
  return Math.min(GIFT_MAX, s);
}
export const bonusFor = day => Math.round(raw(day) * BONUS_RATE);

// Gạch từng ngày kể từ ngày mở cảng: lấy số lớn hơn giữa số tính lại và số đã ghi
export function dayMap(doc, days, today) {
  const start = startDate(doc, today), out = {};
  for (const [d, v] of days) if (d >= start) { const n = dayBricks(v, doc?.bon?.[d]); if (n) out[d] = n; }
  for (const [d, n] of Object.entries(doc?.hist || {})) if (d >= start && n > (out[d] || 0)) out[d] = n;
  return out;
}
// công trình đã xong 6 phần thì nâng được lên cấp 2 (40% giá) rồi cấp 3 (60% giá); lv {mã công trình: cấp}
export const levelOf = (doc, b) => Math.max(1, Math.min(3, doc?.lv?.[b.id] || 1));
export const levelCost = (b, to) => Math.round(total(b) * (to === 2 ? .4 : .6) / 10) * 10;
const levelSpent = doc => ALL.reduce((s, b) => s + (levelOf(doc, b) >= 2 ? levelCost(b, 2) : 0) + (levelOf(doc, b) >= 3 ? levelCost(b, 3) : 0), 0);
export const spent = doc => Object.keys(doc?.built || {}).reduce((s, id) => s + (PARTS[id]?.cost || 0), 0) + levelSpent(doc);
export function summary(doc, days, today) {
  const start = startDate(doc, today), map = dayMap(doc, days, today);
  const gift = doc?.starts?.[start] ?? giftFor(days, start);
  const earned = Object.values(map).reduce((a, b) => a + b, 0);
  return { start, gift, earned, balance: Math.max(0, gift + earned + Object.values(doc?.cx || {}).reduce((a, b) => a + b, 0) - spent(doc)), today: map[today] || 0 };
}
export const doneCount = (doc, b) => b.parts.filter(p => doc?.built?.[p.id]).length;
// công trình lớn mở theo thứ tự truyện: cái trước xong đủ 6 thì cái sau mới xây được
const GATES = ['c11', 'd11', 'r12', 'f12', 'g12']; // công trình đầu chương 2…6 phải chờ xong chương trước
export const unlocked = (doc, i) => i <= 0 || (doneCount(doc, ALL[i - 1]) === ALL[i - 1].parts.length && (i % 4 !== 0 || !!doc?.seen?.[GATES[i / 4 - 1]]));
export function canBuild(doc, days, today, id) {
  const p = PARTS[id];
  if (!p || doc?.built?.[id]) return false;
  return unlocked(doc, ALL.findIndex(b => b.id === p.b)) && summary(doc, days, today).balance >= p.cost;
}

// bảng việc hôm nay (tối đa 4): chỉ đếm việc học thật trong số liệu của hôm nay
export function tasks(day, due, today) {
  const v = k => +day?.[k] || 0;
  const t = (id, name, have, need, go, gain, done) => ({ id, name, have: Math.min(have, need), need, go, gain, done: done ?? have >= need });
  const list = [];
  if (due > 0 || v('c') > 0) list.push(t('cards', 'Ôn thẻ', v('c'), 20, 'cards', 20, v('c') >= 20 || (due <= 0 && v('c') > 0)));
  list.push(t('say', 'Nói hoặc chép câu', v('k') + v('d'), 5, 'video', 10));
  list.push(t('read', 'Đọc xong một bài', v('n') + v('st'), 1, 'read', 10));
  const odd = Math.round(Date.parse(today + 'T00:00:00Z') / 864e5) % 2;
  list.push(odd ? t('write', 'Viết chữ', v('x'), 10, 'write', 10) : t('test', 'Kiểm tra đạt 80%', v('tp'), 1, 'test', 20));
  return list.slice(0, 4);
}
// hành lý thất lạc = từ khó trong Sổ thẻ (cùng định nghĩa với nút “Thẻ khó” ở Ôn thẻ: quên từ 3 lần, chưa nhớ lại đủ 3 lần liền)
export const isLost = c => (c.lapses || 0) >= 3 && (c.reps || 0) < 3;

// chuyến hàng đêm: hôm trước có học, hôm nay chưa nhận, còn món chưa có
export function delivery(doc, days, today, yesterday, owned) {
  if (doc?.dec?.[today] || !raw(days.get(yesterday))) return null;
  const have = owned || new Set(Object.values(doc?.dec || {})), left = DECOR.filter(d => !have.has(d[0]));
  if (!left.length) return null;
  const h = [...today].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return left[h % left.length];
}

export function canLevel(doc, b, days, today) {
  const to = levelOf(doc, b) + 1;
  return to <= 3 && doneCount(doc, b) === b.parts.length && summary(doc, days, today).balance >= levelCost(b, to);
}
