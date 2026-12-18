// HOME: số liệu đã chốt trong thiet-ke-home.md và thiet-ke-home-bo-sung.md (không đụng giao diện).

// cây: [mã, mức 0/1/2, tên, hạt, phút lớn, giá bán 1★ theo hình thái 1/2/3, cách thu hoạch, màu quả]
export const CROPS = [
  ['cai', 0, 'Cải xanh', 15, 20, [17, 20, 24], 'pull', '#7ac85a'], ['xalach', 0, 'Xà lách', 18, 25, [21, 26, 30], 'pull', '#aee070'],
  ['hanh', 0, 'Hành', 12, 15, [14, 17, 20], 'pull', '#f4e8f4'], ['carot', 0, 'Cà rốt', 23, 40, [27, 33, 39], 'pull', '#ff8a2a'],
  ['khoai', 0, 'Khoai tây', 30, 50, [35, 43, 50], 'pull', '#f0c870'], ['cachua', 0, 'Cà chua', 38, 60, [44, 54, 63], 'tap', '#e8303a'],
  ['dualeo', 1, 'Dưa leo', 42, 60, [49, 60, 70], 'tap', '#6ab84a'], ['ot', 1, 'Ớt', 45, 70, [53, 64, 75], 'tap', '#e8202a'],
  ['lua', 1, 'Lúa mì', 45, 75, [53, 64, 75], 'swipe', '#e8c04a'], ['ngo', 1, 'Ngô', 60, 80, [70, 85, 100], 'tap', '#ffd83a'],
  ['dau', 1, 'Dâu tây', 75, 90, [90, 109, 128], 'tap', '#e82a4a'], ['bingo', 1, 'Bí ngô', 120, 150, [142, 173, 203], 'tap', '#ff8a2a'],
  ['nghetay', 2, 'Nghệ tây', 270, 280, [322, 391, 460], 'swipe', '#b070e0'], ['dua', 2, 'Dưa vàng', 300, 300, [357, 434, 510], 'tap', '#ffd03a'],
  ['sam', 2, 'Nhân sâm', 375, 360, [448, 544, 640], 'pull', '#f0d8a8'],
].map(([id, tier, name, seed, min, sell, style, color]) => ({ id, tier, name, seed, min, sell, style, color }));
export const CROP = Object.fromEntries(CROPS.map(c => [c.id, c]));

// cây ăn quả: [mã, tên, giá cây, giờ một đợt, giá bán một quả, màu]
export const TREES = [['chanh', 'Chanh', 600, 2, 18, '#d8f04a'], ['cam', 'Cam', 750, 2, 25, '#ff9a2a'], ['tao', 'Táo', 750, 2, 25, '#e8404a'], ['xoai', 'Xoài', 900, 3, 35, '#ffc83a'], ['dao', 'Đào', 1000, 3, 40, '#ff9ab0'], ['vai', 'Vải', 1200, 3, 45, '#c8305a']]
  .map(([id, name, cost, hours, sell, color]) => ({ id, name, cost, hours, sell, color }));
export const TREE = Object.fromEntries(TREES.map(t => [t.id, t]));
export const FRUIT_PER = 4;

export const STAR_MULT = [0, 1, 1.5, 2];
export const PLOT_START = 12, PLOT_MAX = 24;
export const plotPrice = i => (i < 16 ? 250 : i < 20 ? 500 : 900); // i: thứ tự ô (0..23)
export const dropsFor = c => Math.ceil(c.min / 20);
export const SEC_PER_DROP = 120; // 2 phút học = 1 giọt

export const MARKET = [['Gạo', 8], ['Trứng', 10], ['Sữa', 12], ['Đậu phụ', 10], ['Mì sợi', 10], ['Bột mì', 10], ['Đường', 6], ['Muối', 4], ['Dầu ăn', 8], ['Nước mắm', 8], ['Nước tương', 8], ['Bơ', 15], ['Phô mai', 20], ['Mật ong', 20], ['Sô-cô-la', 20], ['Rong biển', 15], ['Đá viên', 4], ['Thịt heo', 25], ['Thịt gà', 25], ['Thịt bò', 40], ['Cá', 30], ['Tôm', 35]];
export const PRICE = { ...Object.fromEntries(MARKET), 'Phân bón': 8, 'Thức ăn thú': 10 };

export const TOOL_PRICE = { 'Bếp': 300, 'Thớt': 150, 'Nồi': 150, 'Chảo': 180, 'Nồi cơm': 300, 'Nồi hấp': 400, 'Tủ lạnh': 450, 'Máy xay': 600, 'Lò nướng': 1350 };
export const NEEDS_STOVE = ['Nồi', 'Chảo', 'Nồi hấp'];

// công thức: tên món → nguyên liệu (mã cây/quả hoặc tên đồ siêu thị), mỗi mục là một phần
export const RECIPES = {
  'Salad xà lách': ['xalach', 'cachua', 'Dầu ăn'], 'Gỏi dưa leo tôm': ['dualeo', 'Tôm', 'Nước mắm'], 'Nộm dưa cà rốt': ['dualeo', 'carot', 'Đường'], 'Đĩa trái cây': ['cam', 'tao', 'dau'],
  'Cơm trắng': ['Gạo', 'Gạo'], 'Xôi ngô': ['Gạo', 'ngo', 'Đường'], 'Cơm gà nghệ tây': ['Gạo', 'Thịt gà', 'nghetay'],
  'Canh cải thịt': ['cai', 'Thịt heo', 'Muối'], 'Canh bí tôm': ['bingo', 'Tôm', 'Muối'], 'Canh cà chua trứng': ['cachua', 'Trứng', 'hanh'], 'Súp khoai': ['khoai', 'carot', 'Sữa'], 'Phở gà': ['Mì sợi', 'Thịt gà', 'hanh'], 'Cháo gà': ['Gạo', 'Thịt gà', 'hanh'], 'Chè bí ngô': ['bingo', 'Đường', 'Sữa'], 'Gà hầm sâm': ['Thịt gà', 'sam', 'Muối'],
  'Trứng rán hành': ['Trứng', 'hanh', 'Dầu ăn'], 'Cải xào bò': ['cai', 'Thịt bò', 'Dầu ăn'], 'Cà chua xào trứng': ['cachua', 'Trứng', 'Dầu ăn'], 'Khoai chiên': ['khoai', 'Dầu ăn', 'Muối'], 'Cá chiên nước mắm': ['Cá', 'Nước mắm', 'Dầu ăn'], 'Đậu phụ sốt cà': ['Đậu phụ', 'cachua', 'Nước tương'], 'Mì xào': ['Mì sợi', 'cai', 'Thịt heo'], 'Cơm rang': ['Gạo', 'Trứng', 'carot'], 'Tôm rim ớt': ['Tôm', 'ot', 'Nước mắm'], 'Hoa bí xào': ['bingo', 'Dầu ăn', 'Muối'],
  'Ngô hấp': ['ngo', 'ngo'], 'Cá hấp hành': ['Cá', 'hanh', 'Nước tương'], 'Bí hấp mật ong': ['bingo', 'Mật ong'], 'Bánh bao': ['lua', 'Thịt heo', 'Trứng'],
  'Bánh mì': ['lua', 'Bơ', 'Muối'], 'Pizza': ['lua', 'cachua', 'Phô mai'], 'Bánh táo': ['Bột mì', 'tao', 'Bơ'], 'Gà nướng mật ong': ['Thịt gà', 'Mật ong', 'ot'], 'Bánh bí ngô': ['Bột mì', 'bingo', 'Trứng'],
  'Sữa chua dâu': ['Sữa', 'dau', 'Đá viên'], 'Chè xoài': ['xoai', 'Sữa', 'Đường'], 'Thạch vải': ['vai', 'Đường', 'Đá viên'],
  'Sinh tố dâu': ['dau', 'Sữa', 'Đá viên'], 'Nước cam mật ong': ['cam', 'Mật ong', 'Đá viên'], 'Sinh tố dưa vàng': ['dua', 'Sữa', 'Đá viên'],
};
export const baseValue = id => (CROP[id] ? CROP[id].sell[0] : TREE[id] ? TREE[id].sell : PRICE[id] || 0);
export const dishPrice = name => Math.round(1.5 * RECIPES[name].reduce((n, i) => n + baseValue(i), 0)); // giá 1★
export const itemName = id => CROP[id]?.name || TREE[id]?.name || id;

export const FOLK = [
  { n: 'Rose', c: '#d8688a', h: '#b8b8c8', wall: '#f0d8c0', roof: '#c85a5a', likes: ['Canh', 'cai', 'xalach'] },
  { n: 'Jack', c: '#4a78b0', h: '#4a2e22', wall: '#d8e4c0', roof: '#5a8a5a', likes: ['Phở', 'xào', 'chiên'] },
  { n: 'Emma', c: '#e8a04a', h: '#c8582a', wall: '#f8e0e8', roof: '#d8688a', likes: ['Bánh', 'dau'] },
  { n: 'Henry', c: '#6a5a8a', h: '#e8e8f0', wall: '#e0d0b0', roof: '#7a5a42', likes: ['sam', 'Cháo'] },
  { n: 'Lily', c: '#ffd04a', h: '#6a4028', wall: '#c8e4f0', roof: '#4a88b8', likes: ['cam', 'tao', 'Chè', 'Sinh tố'] },
  { n: 'Kevin', c: '#4a4a5a', h: '#241c28', wall: '#d8d8e0', roof: '#5a5a78', likes: ['Cơm', 'Mì'] },
  { n: 'Sophie', c: '#5cc0a0', h: '#ffd86a', wall: '#f4e8c8', roof: '#c88a3a', likes: ['Đĩa', 'vai', 'xoai'] },
  { n: 'Ben', c: '#7a9a4a', h: '#8a8a8a', wall: '#e8d0b8', roof: '#8a4a38', likes: ['nghetay', 'bingo', 'dualeo'] },
];
export const FRIEND_GIFTS = { 3: ['seed', 'dau', 3], 5: ['seed', 'sam', 1] }; // thân tới mức này được tặng

// điều kiện mở nội thất Hiếm / Huyền thoại (tên đúng như trong kho hình). d: ngày đạt mục tiêu, s: chuỗi, w: từ thuộc
export function unlockOf(name, price, tier) {
  if (tier === 1) return price < 900 ? { d: 30 } : price <= 1200 ? { d: 60, w: 300 } : { d: 90, s: 14 };
  if (tier === 2) return { 'Đèn chùm sao': { d: 150, w: 800 }, 'Bục xoay ánh sáng': { d: 180 }, 'Giường mây': { d: 200, s: 30 }, 'Cây thần kỳ': { d: 250 }, 'Lò sưởi gạch bếp': { d: 300 }, 'Cửa trời đêm': { d: 300, w: 1500 }, 'Bể cá âm tường': { d: 400, w: 2000 }, 'Cửa sổ ngắm thiên hà': { d: 500, s: 100 }, 'Tượng Lame': { d: 600 }, 'Tượng Thần Nông (+6%)': { d: 200 }, 'Đài phun cá chép (+8%)': { d: 250 } }[name] || { d: 180 };
  return null;
}
export const RARE_BREED_DAYS = 60;
export const COZY = [1, 3, 10]; // điểm ấm cúng theo mức của đồ phòng khách

export const BREED_INFO = {
  muop: { price: 500, trait: 'Lười, ngủ trên bàn bếp. Hay tha xu lẻ về.' }, tamthe: { price: 500, trait: 'Đỏng đảnh. Hay tha hạt giống về.' },
  xiem: { price: 1500, rare: true, trait: 'Nói nhiều. Kêu báo khi có đơn mới.' }, xam: { price: 1500, rare: true, trait: 'Điềm tĩnh, ôm gối. Lâu đói hơn.' },
  vang: { price: 500, trait: 'Trung thành, theo chân. Đuổi sâu: vườn ít sâu hơn một nửa.' }, shiba: { price: 500, trait: 'Bướng. Đào được đồ chôn trong vườn.' },
  corgi: { price: 1500, rare: true, trait: 'Chân ngắn, hay lăn. Hàng xóm ghé nhiều hơn.' }, husky: { price: 1500, rare: true, trait: 'Phá, hay hú. Thỉnh thoảng tha về hạt hiếm.' },
};
export const SLOT_PRICE = [0, 800, 1600, 3000];
export const STAGE_DAYS = [0, 3, 8, 16, 30]; // số ngày được cho ăn để lớn lên mức 1..5

// 30 chuyện mỗi ngày: [khu, chuyện, nút, xu thưởng]
export const EVENTS = [
  ['garden', 'Quạ đậu trên bù nhìn.', 'Xua quạ', 10], ['garden', 'Cầu vồng hiện sau mưa.', 'Ngắm cầu vồng', 8], ['garden', 'Nấm mọc qua đêm.', 'Hái nấm', 15], ['garden', 'Ốc sên đang đua nhau.', 'Cổ vũ', 8], ['garden', 'Chim làm tổ trên hàng rào.', 'Rắc ít thóc', 10], ['garden', 'Một con bướm lạ ghé vườn.', 'Lại gần xem', 12], ['garden', 'Quả bí mang hình mặt cười.', 'Cười lại', 10], ['garden', 'Gió thổi tới một hạt lạ.', 'Nhặt lên', 20],
  ['living', 'Lame mất một chiếc tất.', 'Tìm dưới ghế', 8], ['living', 'Đồng hồ chạy ngược.', 'Lên dây lại', 10], ['kitchen', 'Tủ lạnh kêu ọc ọc.', 'Mở ra xem', 10], ['living', 'Chú chuột gián điệp thò đầu ra.', 'Chào chuột', 12], ['living', 'Bóng đèn nhấp nháy theo nhạc.', 'Nhảy một đoạn', 8], ['living', 'Có tiếng leng keng dưới ghế.', 'Nhặt xu', 25], ['bed', 'Cái gối phồng to bất thường.', 'Vỗ gối', 10], ['bed', 'Thư cũ trong ngăn kéo.', 'Đọc thư', 15],
  ['kitchen', 'Nồi tự mở nắp.', 'Đậy lại', 8], ['kitchen', 'Mùi bánh thơm thu hút hàng xóm.', 'Mời nếm', 20], ['kitchen', 'Đàn kiến đang khiêng đường.', 'Đổi cho vụn bánh', 10], ['kitchen', 'Một công thức bí mật rơi ra.', 'Cất vào sổ', 18], ['kitchen', 'Quả trứng hai lòng đỏ.', 'Khoe Lame', 12], ['kitchen', 'Cái thìa biến mất.', 'Đi tìm thìa', 8],
  ['street', 'Xe kem đi qua phố.', 'Mua một cây', 8], ['street', 'Bác đưa thư lạc đường.', 'Chỉ đường', 15], ['street', 'Lily bán nước chanh.', 'Mua một cốc', 10], ['street', 'Jack mang món mới nhờ nếm.', 'Nếm thử', 15], ['street', 'Emma sang xin ít bột.', 'Cho mượn', 18], ['street', 'Henry kể chuyện dưới đèn.', 'Ngồi nghe', 15], ['street', 'Sophie hỏi đường.', 'Chỉ đường', 12], ['street', 'Ben tặng một cành giâm.', 'Cảm ơn bác', 20],
];
export const FESTS = ['Mưa Kẹo', 'Mọi Thứ Khổng Lồ', 'Chợ Ma Dễ Thương', 'Mèo Làm Chủ Nhà', 'Nhà Bay Theo Bóng', 'Rau Bỏ Trốn', 'Rồng Con Ở Nhờ', 'Đại Chiến Nồi Chảo', 'Sao Rơi Vào Vườn', 'Thư Từ Tương Lai', 'Hóa Trang Thành Món Ăn'];
export const FEST_PRIZE = [0, 20, 50, 100]; // xu cho mốc Đồng / Bạc / Vàng (mỗi mốc một lần mỗi lễ)

// chạm đồ hiện từ: theo khu (0 ngủ, 1 khách, 2 bếp, 3 vườn): [điểm x, y, z, nửa rộng, nửa cao, việt, anh, trung, phiên âm]
export const WORDS = {
  0: [[115, 30, 40, 40, 24, 'cái giường', 'bed', '床', 'chuáng'], [20, 160, 60, 24, 45, 'tủ quần áo', 'wardrobe', '衣柜', 'yīguì'], [172, 14, 60, 18, 30, 'cái gương', 'mirror', '镜子', 'jìngzi'], [0, 90, 76, 34, 28, 'cửa sổ', 'window', '窗户', 'chuānghu'], [122, 0, 102, 12, 12, 'đồng hồ', 'clock', '时钟', 'shízhōng'], [112, 150, 0, 36, 18, 'tấm thảm', 'rug', '地毯', 'dìtǎn']],
  1: [[22, 115, 24, 38, 26, 'ghế sofa', 'sofa', '沙发', 'shāfā'], [83, 119, 22, 24, 18, 'bàn trà', 'coffee table', '茶几', 'chájī'], [8, 186, 40, 18, 34, 'giá sách', 'bookshelf', '书架', 'shūjià'], [181, 17, 50, 20, 30, 'cây cảnh', 'plant', '植物', 'zhíwù']],
  2: [[18, 96, 36, 30, 16, 'bàn bếp', 'counter', '台面', 'táimiàn'], [108, 138, 26, 36, 24, 'bàn ăn', 'dining table', '餐桌', 'cānzhuō'], [0, 122, 90, 26, 22, 'cửa sổ', 'window', '窗户', 'chuānghu']],
  3: [[131, 62, 24, 14, 20, 'hộp thư', 'mailbox', '信箱', 'xìnxiāng']],
};

// 4 cúp: mốc đồng / bạc / vàng của từng game
export const CUPS = [
  { id: 'port', name: 'Cảng AVION', unit: 'phần công trình đã xây', marks: [40, 120, 250] },
  { id: 'jet', name: 'JETLAG', unit: 'chuyến đã bay', marks: [20, 60, 150] },
  { id: 'aqua', name: 'AQUA', unit: 'loài cá khác nhau đang nuôi', marks: [15, 40, 80] },
  { id: 'tea', name: 'TeaLab', unit: 'ngày đã mở quán', marks: [30, 90, 180] },
];
export const FILM_PRIZE = 2000;
