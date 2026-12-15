// AQUA: mọi bảng số của game (bể, thức ăn, trò, buff, đua, nghề, nhiệm vụ, huy chương…). Đúng theo thiet-ke-be-ca.md.

export const TANKS = [
  { id: 'fresh', env: 'f', name: 'Nước ngọt', price: 0, perk: 'Cho ăn vảy 2 lần mỗi ngày', water: ['#7fd8e8', '#1f6a8a'],
    bg: ['Suối sáng', 'Ao sen', 'Ruộng chiều', 'Mưa rào'], sub: ['Sỏi trắng', 'Sỏi cuội', 'Đất phù sa'], frame: ['Gỗ mộc', 'Tre', 'Đá rêu'] },
  { id: 'mangrove', env: 'm', name: 'Ngập mặn', price: 2000, perk: 'Trứng nở nhanh gấp đôi', water: ['#9fd0a8', '#2a5a48'],
    bg: ['Rừng đước', 'Hoàng hôn', 'Triều rút', 'Đom đóm đêm'], sub: ['Bùn nâu', 'Cát pha', 'Rễ đan'], frame: ['Rễ cây', 'Dây thừng', 'Gỗ lũa'] },
  { id: 'reef', env: 'r', name: 'San hô', price: 3000, perk: 'Cá đang sống ở bể này khi giao đơn được trả thêm 25%', water: ['#62d8f0', '#1a5aa8'],
    bg: ['Rạn nắng', 'Rạn chiều', 'Vách san hô', 'Mùa trứng nở'], sub: ['Cát trắng', 'Cát hồng', 'Vụn vỏ sò'], frame: ['Vỏ ốc', 'San hô đỏ', 'Ngọc trai'] },
  { id: 'deep', env: 'd', name: 'Biển sâu', price: 5000, perk: 'Mỗi ngày nhặt vỏ sò, 10% ra gen hiếm', water: ['#1a3a6a', '#050a1e'],
    bg: ['Vực tối', 'Miệng phun khói', 'Rừng sứa', 'Xác tàu'], sub: ['Đá đen', 'Tro núi lửa', 'Cát phát quang'], frame: ['Sắt gỉ', 'Kính tàu lặn', 'Pha lê'] },
  { id: 'ice', env: 'i', name: 'Băng giá', price: 8000, perk: 'Thêm 30% kinh nghiệm, tốn thức ăn hơn', water: ['#c8f0ff', '#3a7ab0'],
    bg: ['Hang băng', 'Trời tuyết', 'Cực quang', 'Băng nứt'], sub: ['Cát tuyết', 'Đá lạnh', 'Tinh thể'], frame: ['Băng trong', 'Bạc', 'Gỗ phủ tuyết'] },
  { id: 'ocean', env: 'o', name: 'Đại dương đêm', price: 12000, perk: 'Cá ghé thăm ở lại lâu gấp đôi', water: ['#2a3a8a', '#080620'],
    bg: ['Trăng tròn', 'Sao băng', 'Bão xa', 'Ngân hà soi nước'], sub: ['Cát đen', 'Cát ánh bạc', 'Bụi sao'], frame: ['Đồng cổ', 'Vàng', 'Chòm sao'] },
];
export const TANK = Object.fromEntries(TANKS.map(t => [t.id, t]));
export const BG_PRICE = [0, 1000, 3000, 5000], SUB_PRICE = [0, 1000, 2500], FRAME_PRICE = [0, 1500, 4000];
export const CAPS = [10, 15, 20, 25, 30], CAP_PRICE = [0, 300, 700, 1500, 2500];
export const WORKERS = [4, 5, 6, 7, 8], EPIC_MAX = [2, 2, 3, 3, 4], LEGEND_MAX = [2, 2, 2, 3, 4];

export const MAX_LV = { C: 20, U: 30, R: 40, E: 50, L: 60 };
export const RANK_CAP = { C: 60, U: 75, R: 90, E: 105, L: 120 };
export const DAYS_NEED = { C: 7, U: 14, R: 30, E: 45, L: 60 };
export const MOVE_FEE = { C: 10, U: 20, R: 40, E: 80, L: 150 };
export const ROLL_PRICE = { C: 75, U: 150, R: 250, E: 400, L: 600 }, LOCK_BUFF = 100;
export const RACE_POINTS = { C: 1, U: 2, R: 3, E: 5, L: 7 };
export const NAME_PRICE = n => (n <= 0 ? 0 : n === 1 ? 5 : n === 2 ? 10 : 15);
export const PRICE_BAND = { C: [8, 20], U: [20, 45], R: [60, 120] };
export const ORDER_PAY = { C: 30, U: 60, R: 150 };

export const FOODS = [
  { id: 'flake', name: 'Vảy', cost: 0, sta: 30, note: 'miễn phí, mỗi bể 1 lần/ngày' },
  { id: 'worm', name: 'Trùn', cost: 20, sta: 60, note: 'kinh nghiệm gấp đôi trong ngày' },
  { id: 'bait', name: 'Mồi đặc biệt', cost: 100, sta: 100, note: 'chọn loại cá dễ ghé thăm vào ngày mai, không tăng tỉ lệ' },
];

export const NATURES = {
  glutton: { name: 'Tham ăn', note: 'hồi nhanh, hơi nặng nề' }, shy: { name: 'Nhát', note: 'né giỏi, sợ đối thủ to' }, curious: { name: 'Tò mò', note: 'hay nhặt được đồ' },
  lazy: { name: 'Lười', note: 'ít mệt, xuất phát chậm' }, hyper: { name: 'Hiếu động', note: 'nhanh, mau mệt' }, clingy: { name: 'Quấn người', note: 'nghe lệnh tốt' },
};
export const NATURE_KEYS = Object.keys(NATURES);

export const TRICKS = [
  { id: 'knock', name: 'Đến khi gõ', hearts: 3, race: 'xuất phát nhanh hơn', other: 'gọi một con ra giữa đàn đông' },
  { id: 'spin', name: 'Xoay vòng', hearts: 3, race: 'né chướng ngại tốt hơn', other: 'thỉnh thoảng nhả thêm vỏ sò' },
  { id: 'bubble', name: 'Thổi bong bóng', hearts: 4, race: 'che mắt đối thủ bám sau', other: 'bong bóng có khi chứa quà' },
  { id: 'jump', name: 'Nhảy khỏi mặt nước', hearts: 5, race: 'vượt rào ở đường Rừng rong', other: 'khách đặt trả thêm 20%' },
  { id: 'finger', name: 'Bơi theo ngón tay', hearts: 5, race: 'chạm để đổi làn', other: 'đút ăn chính xác, không phí mồi' },
  { id: 'wipe', name: 'Lau kính', hearts: 6, race: 'không có', other: 'tự ăn rêu, bể lâu bẩn' },
  { id: 'lead', name: 'Dẫn đàn', hearts: 7, race: 'bám đuôi đỡ tốn sức', other: 'đàn cùng loài lên cấp nhanh hơn' },
  { id: 'sleep', name: 'Giả ngủ', hearts: 7, race: 'hồi lại ít thể lực giữa đường dài', other: 'hồi thể lực nhanh hơn trong bể' },
  { id: 'treasure', name: 'Tìm kho báu', hearts: 8, race: 'không có', other: 'mỗi ngày đào 1 lần: vỏ sò, gen, món trang trí' },
  { id: 'flip', name: 'Lộn nhào', hearts: 9, race: 'bứt phá cuối đường mạnh hơn hẳn', other: 'hoạt ảnh và hiệu ứng riêng' },
];
export const TRICK = Object.fromEntries(TRICKS.map(t => [t.id, t]));
export const trickFee = t => (t.hearts >= 7 ? 500 : 200);

// 15 buff đặc biệt
export const SPECIAL_BUFFS = [
  ['dash', 'Nước rút thần tốc', 'bứt rất mạnh đoạn cuối', 'nửa đầu chậm hơn'], ['tireless', 'Không biết mệt', 'đua tốn ít thể lực', 'ăn gấp đôi'],
  ['cold', 'Miễn nhiễm nước lạnh', 'không chậm ở đường lạnh', 'yếu hơn ở nước ấm'], ['double', 'Gấp đôi vỏ sò', 'thắng được gấp đôi', 'thua mất thêm thể lực'],
  ['aura', 'Hào quang', 'cá cùng bể cộng chỉ số', 'bản thân giảm chỉ số'], ['thunder', 'Xuất phát sấm', 'dẫn đầu ngay từ đầu', 'dễ hụt hơi cuối đường'],
  ['current', 'Lướt dòng', 'không sợ dòng ngược', 'kém ở nước lặng'], ['eyes', 'Mắt tinh', 'không vướng rong', 'Tốc độ giảm'],
  ['comeback', 'Lật ngược thế cờ', 'ở cuối thì tăng tốc mạnh', 'đang dẫn thì chậm lại'], ['hunter', 'Săn mồi', 'mang về mồi cho cả bể ăn vặt', 'cá nhỏ trong bể sợ'],
  ['lucky', 'Thần tài', 'khách trả cao hơn', 'đua kém hơn'], ['gene', 'Di truyền trội', '30% con được 1 buff', 'sinh xong nghỉ đua 1 ngày'],
  ['reckless', 'Liều lĩnh', 'Bứt phá tăng mạnh', 'dễ va chướng ngại'], ['calm', 'Điềm tĩnh', 'không bị cá dữ hay đối thủ làm rối', 'xuất phát chậm'],
  ['pack', 'Bầy đàn', 'rất mạnh khi bể có từ 4 con cùng loài', 'yếu khi lẻ loi'],
].map(([id, name, good, bad]) => ({ id, name, good, bad }));
export const BUFF = Object.fromEntries(SPECIAL_BUFFS.map(b => [b.id, b]));
export const STAT_BUFF = [{ up: 3, down: 1, w: 62 }, { up: 6, down: 3, w: 28 }, { up: 10, down: 5, w: 10 }];

export const LEAGUES = [
  { id: 'pond', name: 'Ao làng', ranks: ['C'], pay: 10, lv: 3, len: 1 },
  { id: 'river', name: 'Sông', ranks: ['U'], pay: 15, lv: 9, len: 1.1 },
  { id: 'bay', name: 'Vịnh', ranks: ['R'], pay: 25, lv: 11, len: 1.2 },
  { id: 'sea', name: 'Biển (tiếp sức)', ranks: ['C', 'U', 'R', 'E', 'L'], pay: 40, lv: 13, relay: true, len: .75 },
  { id: 'abyss', name: 'Đại dương (Truyền thuyết)', ranks: ['E', 'L'], pay: 80, lv: 1, len: 1.35, medal: 'friend' },
];
export const STEPS = ['Đồng', 'Bạc', 'Vàng'];
export const TRACKS = [
  { id: 'straight', name: 'Thẳng dài', note: 'lợi Tốc độ', w: [1, .2, .2, .2], color: '#4ab8e8' },
  { id: 'loop', name: 'Vòng xa', note: 'lợi Sức bền', w: [.3, 1, .1, .2], color: '#4a8ae0' },
  { id: 'sprint', name: 'Nước rút', note: 'lợi Bứt phá', w: [.3, .1, 1, .2], color: '#2ac8c0' },
  { id: 'weeds', name: 'Rừng rong', note: 'lợi Khéo léo', w: [.3, .2, .1, 1], color: '#3a9a6a', medal: 'pondace' },
  { id: 'counter', name: 'Dòng ngược', note: 'lợi Sức bền, buff Lướt dòng', w: [.4, 1, .2, .2], color: '#3a6ac0' },
  { id: 'cold', name: 'Nước lạnh', note: 'buff Miễn nhiễm nước lạnh', w: [.6, .4, .3, .3], color: '#8ac8f0' },
];
export const TRACK = Object.fromEntries(TRACKS.map(t => [t.id, t]));
export const TACTICS = [
  { id: 'lead', name: 'Dẫn đầu', note: 'nhanh ngay từ đầu, tốn sức' },
  { id: 'draft', name: 'Bám đuôi', note: 'tiết kiệm sức, chắc' },
  { id: 'late', name: 'Bứt cuối', note: 'rủi ro: chậm đầu, bung cuối' },
];
export const AIDS = [
  ['weed', 'Rong tiếp sức', 40, 'thêm 20 thể lực trong trận'], ['jet', 'Vây phản lực', 60, 'thêm 1 lần bứt tốc'], ['goggle', 'Kính bơi', 50, 'không vướng rong'],
  ['coat', 'Áo giữ ấm', 50, 'không chậm ở nước lạnh'], ['float', 'Phao chắn', 50, 'đỡ 1 lần va chạm'], ['bell', 'Chuông xuất phát', 40, 'xuất phát nhanh hơn'],
  ['slick', 'Vỏ trơn', 50, 'đỡ tốn sức ở đường Dòng ngược'], ['lure', 'Mồi nhử', 60, 'một đối thủ bị chậm lại vài giây'], ['ink', 'Màn mực', 80, 'che mắt đối thủ bám sau'],
  ['scope', 'Kính dò đường', 30, 'thấy trước chướng ngại'], ['turn', 'Phao đổi vận', 70, 'đang cuối thì được đẩy vọt lên'], ['charm', 'Bùa may', 100, 'thắng được thêm 50% vỏ sò'],
  ['milk', 'Sữa rong', 90, 'thua không tốn thể lực'], ['horn', 'Còi cổ vũ', 80, 'tiếp sức: con sau được cộng tốc độ'], ['glass', 'Đồng hồ cát', 120, 'một lần bấm bứt tốc sớm không bị hụt hơi'],
].map(([id, name, price, note]) => ({ id, name, price, note }));
export const AID = Object.fromEntries(AIDS.map(a => [a.id, a]));
export const POND_TICKET = 50; // vé quay buff bán ở Ao làng, chỉ cho cá Thường

export const TRAILS = [
  ['bubble', 'Bong bóng', 500, '#d8f4ff'], ['star', 'Sao lấp lánh', 1000, '#ffe25a'], ['heart', 'Trái tim', 1500, '#ff5c8a'], ['ring', 'Vòng sóng', 1500, '#5be0ff'],
  ['beam', 'Vệt sáng', 2000, '#4fd1ff'], ['petal', 'Cánh hoa', 2000, '#ff9bc1'], ['leaf', 'Lá rụng', 2000, '#8cf26b'], ['snow', 'Bông tuyết', 2500, '#dff4ff'],
  ['note', 'Nốt nhạc', 2500, '#c8a8ff'], ['firefly', 'Đom đóm', 3000, '#c6ff6a'], ['ink', 'Mực loang', 3000, '#1b1030'], ['bolt', 'Tia điện', 3500, '#ffe94d'],
  ['flame', 'Lửa xanh', 4000, '#35e0c0'], ['coin', 'Xu vàng', 4000, '#ffb02e'], ['rainbow', 'Cầu vồng', 5000, '#ff6a6a'], ['galaxy', 'Ngân hà', 8000, '#8f7bff'],
].map(([id, name, price, color]) => ({ id, name, price, color }));
export const TRAIL = Object.fromEntries(TRAILS.map(t => [t.id, t]));
export const trailSlots = lv => (lv >= 20 ? 5 : lv >= 13 ? 4 : lv >= 7 ? 3 : 2);

// ---------- nghề (chỉ cá Thường và Lạ đạt cấp tối đa) ----------
export const JOBS = {
  clean: ['Dọn vệ sinh', 'bể lâu bẩn'], dancer: ['Vũ công', 'thỉnh thoảng nhả vỏ sò'], nanny: ['Bảo mẫu', 'trứng nở nhanh hơn'], chef: ['Đầu bếp', 'giảm giá thức ăn'],
  helper: ['Phụ tá', 'cá cùng bể thêm kinh nghiệm'], guard: ['Bảo vệ', 'cá nhỏ bớt sợ cá dữ'], nurse: ['Y tá', 'cá cùng bể hồi thể lực nhanh'], model: ['Người mẫu', 'khách đặt trả cao hơn'],
  picker: ['Thợ lượm', 'mỗi ngày nhặt đồ trong bể'], coach: ['Huấn luyện viên', 'cá cùng bể luyện được thêm kinh nghiệm'], cheer: ['Cổ động viên', 'cá cùng bể đua được cộng nhẹ chỉ số'],
  digger: ['Thợ đào cát', 'thỉnh thoảng đào được đồ hỗ trợ đua'], match: ['Bà mối', 'đẻ trứng thường xuyên hơn'], lamp: ['Thắp đèn', 'cá ban đêm hồi sức nhanh'],
  post: ['Đưa thư', 'thêm 1 đơn khách đặt'], watch: ['Lính gác đêm', 'ngăn rớt tim khi quên cho ăn 1 lần mỗi tuần'], seer: ['Thầy bói', 'báo trước giá chợ cá ngày mai'], doctor: ['Bác sĩ', 'cá cạn thể lực tự hồi một phần'],
};
const JOB_OF = {
  clean: ['pleco', 'apple', 'nerita'], dancer: ['neon', 'rummy'], nanny: ['carp', 'goldfish'], chef: ['cherry', 'bee', 'amano', 'crab', 'redcrab'],
  cheer: ['betta', 'tigerbarb'], digger: ['cory', 'panda'], match: ['guppy', 'platy', 'molly'], lamp: ['ram', 'diamond'],
  guard: ['puffer', 'seaurchin', 'mantis'], nurse: ['clown', 'seahorse', 'cucumber'], model: ['koikh', 'koiyellow', 'discus', 'flowerhorn'], picker: ['babyocto', 'inksquid', 'hermit'],
  post: ['flying', 'needle'], watch: ['mudskipper', 'horseshoe'], seer: ['starfish', 'basketstar'], doctor: ['axolotl', 'swampeel'],
};
export const jobOf = s => {
  if (s.rank !== 'C' && s.rank !== 'U') return null;
  const k = Object.keys(JOB_OF).find(j => JOB_OF[j].includes(s.id));
  return k || (s.rank === 'C' ? 'helper' : 'coach');
};

export const MEDALS = [
  ['pondace', 'Tay đua Ao làng', 'thắng 10 trận', 'đường đua Rừng rong'], ['speed', 'Vua tốc độ', 'có cá Tốc độ 70', '1 lượt quay buff miễn phí'],
  ['breeder', 'Nhà lai giống', 'ra 1 cá đột biến', 'khóa được 2 gen'], ['trusted', 'Chủ tiệm uy tín', 'giao 20 đơn', 'đơn khó, trả cao'],
  ['friend', 'Người kết thân', 'thu nạp 1 Sử thi', 'giải Đại dương'],
].map(([id, name, how, gives]) => ({ id, name, how, gives }));

export const TANK_UNLOCK = [
  [1, 'cho ăn, 4 ô trang trí tác dụng'], [2, 'nhiệm vụ nhanh'], [3, 'giải Ao làng'], [4, 'học trò'], [5, 'khách đặt'], [6, 'chợ cá'], [7, 'sinh sản'], [8, 'nghề cho cá Thường, Lạ'],
  [9, 'giải Sông'], [10, 'thêm ô trang trí'], [11, 'giải Vịnh'], [12, 'thêm ô trang trí'], [13, 'giải Biển tiếp sức'], [14, 'thêm ô trang trí'], [15, 'mồi đặc biệt'],
  [16, 'thêm ô trang trí (đủ 8)'], [17, 'đường đua khó, đơn khó'], [20, 'khung bể vàng'],
];
export const decorSlots = lv => 4 + [10, 12, 14, 16].filter(n => lv >= n).length;
export const NEED = { race: 3, trick: 4, order: 5, market: 6, breed: 7, job: 8, food_bait: 15 };

// ---------- nhiệm vụ ngày ----------
export const DAILY_TIERS = [[1, 5, 3, 30], [5, 7, 4, 40], [10, 8, 5, 50], [15, 10, 6, 60], [20, 12, 7, 70]]; // [cấp từ, được giao, chọn làm, thưởng]
export const QUEST_GROUPS = { care: [1, 'Chăm sóc'], play: [1, 'Chơi cùng cá'], deco: [1, 'Bày bể'], race: [3, 'Đua'], trick: [4, 'Trò'], trade: [5, 'Khách và chợ'], breed: [7, 'Sinh sản'], job: [8, 'Nghề'], pro: [13, 'Đua cao'] };
// [mã, nhóm, chữ, số đếm cần, sự kiện]
export const QUESTS = [
  ['feed2', 'care', 'Cho 2 bể ăn', 2, 'feedTank'], ['moss', 'care', 'Lau sạch rêu', 1, 'moss'], ['feed10', 'care', 'Cho 10 con ăn', 10, 'feedFish'], ['hand3', 'care', 'Đút tận tay 3 lần', 3, 'hand'], ['nohunger', 'care', 'Không để con nào đói', 1, 'nohunger'],
  ['ball', 'play', 'Thả bóng cho cá đẩy', 1, 'ball'], ['torch', 'play', 'Soi đèn pin tìm con đang ngủ', 1, 'torch'], ['circle', 'play', 'Vẽ vòng cho đàn bơi theo', 1, 'circle'], ['mirror', 'play', 'Đặt gương cho cá chọi', 1, 'mirror'], ['follow', 'play', 'Theo chân một con 30 giây', 30, 'follow'],
  ['move3', 'deco', 'Đổi chỗ 3 món trang trí', 3, 'decoMove'], ['photo', 'deco', 'Chụp một tấm ảnh bể', 1, 'photo'], ['home', 'deco', 'Chuyển 1 con về đúng môi trường', 1, 'home'],
  ['win5', 'race', 'Thắng 5 trận', 5, 'win'], ['winweed', 'race', 'Thắng 1 đường Rừng rong', 1, 'win_weeds'], ['winlate', 'race', 'Thắng bằng chiến thuật Bứt cuối', 1, 'win_late'], ['useaid', 'race', 'Dùng 1 đồ hỗ trợ', 1, 'aid'], ['winlow', 'race', 'Thắng bằng cá hạng thấp nhất đang có', 1, 'win_low'], ['streak3', 'race', 'Thắng 3 trận liền', 3, 'streak'],
  ['teach', 'trick', 'Dạy 1 trò', 1, 'teach'], ['call', 'trick', 'Gọi cá bằng Đến khi gõ', 1, 'call'], ['show3', 'trick', 'Xem cá biết trò diễn 3 lần', 3, 'show'],
  ['order2', 'trade', 'Giao 2 đơn', 2, 'order'], ['ordertrick', 'trade', 'Giao 1 đơn cá biết trò', 1, 'order_trick'], ['haggle', 'trade', 'Ra giá lại thành công', 1, 'haggle'], ['sell3', 'trade', 'Bán 3 con ở chợ', 3, 'sell'], ['sellhigh', 'trade', 'Bán đúng ngày giá cao', 1, 'sell_high'],
  ['hatch', 'breed', 'Ấp 1 ổ trứng', 1, 'hatch'], ['namebaby', 'breed', 'Đặt tên cho cá mới nở', 1, 'name_baby'], ['star4', 'breed', 'Ra 1 con có chỉ số 4 sao', 1, 'star4'],
  ['team', 'job', 'Xếp đủ đội đi làm', 1, 'team'], ['pick', 'job', 'Nhận đồ từ Thợ lượm', 1, 'pick'],
  ['relay', 'pro', 'Thắng 1 trận tiếp sức', 1, 'win_relay'], ['boss', 'pro', 'Thắng đối thủ trùm', 1, 'win_boss'], ['roll', 'pro', 'Quay 1 lượt buff', 1, 'roll'],
].map(([id, group, text, n, ev]) => ({ id, group, text, n, ev }));
export const QUICK = [
  ['q_tap', 'Chạm kính 3 lần', 3, 'knock'], ['q_feed', 'Rải mồi cho cá', 1, 'feedTank_any'], ['q_pet', 'Vuốt ve 2 con', 2, 'pet'], ['q_deco', 'Chạm vào 3 món trang trí', 3, 'decoPlay'],
  ['q_bubble', 'Thổi một chùm bong bóng', 1, 'blow'], ['q_stir', 'Khuấy nước thành xoáy', 1, 'stir'], ['q_flip', 'Làm một con cá lộn vòng', 1, 'flip'], ['q_look', 'Soi một con bằng thẻ tên', 2, 'card'],
  ['q_toy', 'Kéo đồ chơi cho cá đuổi', 1, 'toy'], ['q_clap', 'Vỗ tay gọi cả đàn', 1, 'clap'], ['q_whistle', 'Huýt sáo gọi cá', 1, 'whistle'], ['q_race', 'Đua 1 trận', 1, 'race'],
].map(([id, text, n, ev]) => ({ id, text, n, ev }));
export const WEEKLY = [
  ['w_feed', 'Cho bể ăn 10 lần trong tuần', 10, 'feedTank'], ['w_win', 'Thắng 12 trận trong tuần', 12, 'win'], ['w_order', 'Giao 8 đơn trong tuần', 8, 'order'], ['w_pet', 'Chơi với cá 30 lần trong tuần', 30, 'pet'],
  ['w_moss', 'Lau rêu 3 lần trong tuần', 3, 'moss'], ['w_quick', 'Xong 10 nhiệm vụ nhanh trong tuần', 10, 'quick'], ['w_daily', 'Xong 15 nhiệm vụ ngày trong tuần', 15, 'daily'],
].map(([id, text, n, ev]) => ({ id, text, n, ev }));
