// JETLAG: bảng dữ liệu (đồ, công thức ghép, luật, kiểu chơi, mục tiêu, độ cao). Chỉ là dữ liệu: muốn thêm món / luật thì thêm một dòng.
// Mỗi chữ có 2 thứ tiếng [vi, en]; giao diện tiếng Trung dùng bản tiếng Anh.

// ---------- 8 nhóm đồ ----------
export const GROUPS = {
  time: { ic: '⏱', n: ['Thời gian', 'Time'] },
  fire: { ic: '🔥', n: ['Lửa', 'Fire'] },
  gold: { ic: '💎', n: ['Vàng', 'Gold'] },
  shield: { ic: '🛡', n: ['Khiên', 'Shield'] },
  eye: { ic: '👁', n: ['Mắt', 'Eye'] },
  wind: { ic: '🌀', n: ['Gió', 'Wind'] },
  mind: { ic: '🧠', n: ['Trí nhớ', 'Memory'] },
  aim: { ic: '🎯', n: ['Chính xác', 'Precision'] },
};

// ---------- 24 món (fl = độ cao mở khóa; 16 món có sẵn, 8 món mở dần) ----------
export const ITEMS = [
  { id: 'watch', g: 'time', ic: '⌚', n: ['Đồng hồ phi công', 'Pilot watch'], d: ['+8 giây mỗi chặng', '+8 s every stage'], fl: 1 },
  { id: 'sand', g: 'time', ic: '⏳', n: ['Cát chậm', 'Slow sand'], d: ['Thẻ chạy, rơi, trôi chậm hơn 20%', 'Cards move 20% slower'], fl: 1 },
  { id: 'ghour', g: 'time', ic: '🕰', n: ['Giờ vàng', 'Golden hour'], d: ['5 giây đầu mỗi chặng: điểm x2', 'First 5 s of a stage: x2 points'], fl: 1 },
  { id: 'lighter', g: 'fire', ic: '🔥', n: ['Bật lửa', 'Lighter'], d: ['Hệ số chuỗi +0,5', 'Streak multiplier +0.5'], fl: 1 },
  { id: 'chili', g: 'fire', ic: '🌶', n: ['Ớt cay', 'Chili'], d: ['Đúng liền 3 câu: +1 giây', 'Every 3 in a row: +1 s'], fl: 1 },
  { id: 'cracker', g: 'fire', ic: '🧨', n: ['Pháo', 'Firecracker'], d: ['Đứt chuỗi thì nổ: +50 điểm mỗi câu của chuỗi', 'Broken streak explodes: +50 per streak answer'], fl: 4 },
  { id: 'coin', g: 'gold', ic: '🪙', n: ['Đồng xu may', 'Lucky coin'], d: ['10% từ thường thành từ vàng', '10% of words turn gold'], fl: 1 },
  { id: 'wallet', g: 'gold', ic: '💰', n: ['Ví da', 'Leather wallet'], d: ['+20% xu cuối chuyến', '+20% coins at landing'], fl: 1 },
  { id: 'dice', g: 'gold', ic: '🎰', n: ['Xúc xắc', 'Dice'], d: ['Điểm mỗi câu ngẫu nhiên x0,5 – x3', 'Each answer scores x0.5 – x3 at random'], fl: 4 },
  { id: 'vest', g: 'shield', ic: '🦺', n: ['Áo phao', 'Life vest'], d: ['Lần sai đầu tiên mỗi chặng không tính', 'First mistake of each stage is forgiven'], fl: 1 },
  { id: 'bandage', g: 'shield', ic: '🩹', n: ['Băng cá nhân', 'Bandage'], d: ['Sai không bị trừ giờ', 'Mistakes cost no time'], fl: 1 },
  { id: 'chute', g: 'shield', ic: '🪂', n: ['Dù', 'Parachute'], d: ['Trượt một chặng vẫn được đi tiếp (1 lần)', 'Fail a stage and still fly on (once)'], fl: 1 },
  { id: 'lens', g: 'eye', ic: '🔍', n: ['Kính lúp', 'Magnifier'], d: ['Một đáp án nhiễu mờ đi', 'One wrong option fades'], fl: 1 },
  { id: 'torch', g: 'eye', ic: '🔦', n: ['Đèn pin', 'Flashlight'], d: ['Bóng tối: vùng sáng to gấp đôi', 'Darkness: light circle twice as big'], fl: 1 },
  { id: 'compass', g: 'eye', ic: '🧭', n: ['La bàn', 'Compass'], d: ['Ô bẫy có viền đỏ nhạt', 'Trap options get a faint red edge'], fl: 1 },
  { id: 'kite', g: 'wind', ic: '🪁', n: ['Diều', 'Kite'], d: ['Đổi câu hỏi 1 lần mỗi chặng', 'Swap a question once per stage'], fl: 1 },
  { id: 'fan', g: 'wind', ic: '💨', n: ['Quạt', 'Fan'], d: ['Trả lời trong 1 giây: +50% điểm', 'Answer within 1 s: +50% points'], fl: 1 },
  { id: 'balloon', g: 'wind', ic: '🎈', n: ['Bóng bay', 'Balloon'], d: ['Bỏ qua 2 câu mỗi chặng, không mất chuỗi', 'Skip 2 questions per stage, streak kept'], fl: 1 },
  { id: 'notebook', g: 'mind', ic: '📓', n: ['Sổ tay', 'Notebook'], d: ['Từ vừa sai quay lại sau 3 câu', 'A missed word comes back 3 questions later'], fl: 2 },
  { id: 'camera', g: 'mind', ic: '📷', n: ['Máy ảnh', 'Camera'], d: ['Lật nhớ: cả bàn lật ngửa 1 giây đầu', 'Memory: whole board shown for 1 s'], fl: 2 },
  { id: 'knot', g: 'mind', ic: '🧵', n: ['Nút thắt', 'Knot'], d: ['Từ đã đúng trong chuyến, gặp lại +30% điểm', 'Words already right this flight: +30% points'], fl: 2 },
  { id: 'scope', g: 'aim', ic: '🔭', n: ['Ống ngắm', 'Scope'], d: ['Chặng không sai lần nào: +40% điểm chặng', 'Flawless stage: +40% stage points'], fl: 3 },
  { id: 'pin', g: 'aim', ic: '📍', n: ['Kim chỉ', 'Pin'], d: ['Đúng liền 5 câu: câu kế tiếp x3', '5 in a row: next answer x3'], fl: 3 },
  { id: 'ruler', g: 'aim', ic: '📏', n: ['Thước kẻ', 'Ruler'], d: ['Nối / Ghép chữ không vấp: +1 giây', 'Clean match / build: +1 s'], fl: 3 },
];
export const ITEM = Object.fromEntries(ITEMS.map(x => [x.id, x]));

// ---------- 11 cặp đôi (đủ 2 món đúng tên) ----------
export const PAIRS = [
  { id: 'freeze', a: ['watch', 'sand'], ic: '🧊', n: ['Ngưng đọng', 'Time freeze'], d: ['Sắp hết giờ thì thời gian đứng yên 3 giây (1 lần mỗi chặng)', 'When time runs low, the clock stops for 3 s (once a stage)'] },
  { id: 'blaze', a: ['lighter', 'chili'], ic: '☄️', n: ['Hỏa tốc', 'Blaze'], d: ['Chuỗi đạt 10: mỗi câu đúng x4', 'Streak 10+: every answer x4'] },
  { id: 'treasure', a: ['coin', 'wallet'], ic: '👑', n: ['Kho báu', 'Treasure'], d: ['Từ vàng cho thêm 1 xu thật', 'Gold words give 1 real coin'] },
  { id: 'armor', a: ['vest', 'bandage'], ic: '🛡️', n: ['Giáp dày', 'Heavy armor'], d: ['Mỗi chặng chịu thêm 2 lỗi', 'Each stage allows 2 more mistakes'] },
  { id: 'eagle', a: ['lens', 'compass'], ic: '🦅', n: ['Mắt đại bàng', 'Eagle eye'], d: ['Bẫy lộ hẳn, một đáp án sai bị gạch', 'Traps exposed, one wrong option crossed out'] },
  { id: 'tailwind', a: ['kite', 'balloon'], ic: '🌬', n: ['Gió đẩy', 'Tailwind'], d: ['Câu bỏ qua quay lại sau với điểm x2', 'Skipped questions return later for x2'] },
  { id: 'gamble', a: ['cracker', 'dice'], ic: '🎲', n: ['Canh bạc lửa', 'Fire gamble'], d: ['Đứt chuỗi: 50% giữ được chuỗi', 'Broken streak: 50% chance to keep it'] },
  { id: 'rush', a: ['ghour', 'fan'], ic: '⚡', n: ['Thần tốc', 'Rush'], d: ['5 giây đầu, trả lời trong 1 giây: x4', 'First 5 s, answer within 1 s: x4'] },
  { id: 'photo', a: ['notebook', 'camera'], ic: '🖼', n: ['Trí nhớ ảnh', 'Photo memory'], d: ['Sai thì hiện đáp án 1 giây rồi hỏi lại ngay', 'Miss → answer shown 1 s, asked again'] },
  { id: 'sniper', a: ['scope', 'pin'], ic: '🎯', n: ['Bắn tỉa', 'Sniper'], d: ['Đúng liền 8 câu không sai: mọi câu sau x2 tới khi sai', '8 clean in a row: x2 until a miss'] },
  { id: 'soft', a: ['chute', 'knot'], ic: '🛬', n: ['Hạ cánh mềm', 'Soft landing'], d: ['Trượt chặng: chơi lại chặng đó với luật mới (1 lần)', 'Fail a stage: replay it with new rules (once)'] },
];

// ---------- 7 bộ ba: same = đủ cả 3 món của nhóm; mix = mỗi nhóm ít nhất 1 món ----------
export const TRIOS = [
  { id: 'phoenix', same: 'fire', ic: '🐦‍🔥', n: ['Phượng hoàng', 'Phoenix'], d: ['Hết giờ khi chuỗi ≥ 15: hồi sinh thêm 15 giây (1 lần mỗi chuyến)', 'Time out with streak ≥ 15: revive +15 s (once a flight)'] },
  { id: 'tmachine', same: 'time', ic: '⏪', n: ['Cỗ máy thời gian', 'Time machine'], d: ['Tua lại câu vừa sai (3 lần mỗi chuyến)', 'Rewind a missed answer (3 per flight)'] },
  { id: 'king', same: 'gold', ic: '🤴', n: ['Vua hàng không', 'Sky king'], d: ['25% từ là từ vàng, xu cuối chuyến x2', '25% gold words, landing coins x2'] },
  { id: 'blackbox', same: 'mind', ic: '📦', n: ['Hộp đen', 'Black box'], d: ['Chặng thưởng sau chặng 6: ôn lại mọi từ đã sai, mỗi từ đúng +500', 'Bonus stage after 6: every missed word, +500 each'] },
  { id: 'ace', mix: ['shield', 'wind', 'eye'], ic: '🧑‍✈️', n: ['Phi công lão luyện', 'Ace pilot'], d: ['Mỗi chặng 1 câu tự trả lời đúng', 'One auto-answer per stage'] },
  { id: 'bolt', mix: ['fire', 'gold', 'wind'], ic: '🌩', n: ['Tia chớp vàng', 'Golden bolt'], d: ['Đúng nhanh liền 5 câu: một từ vàng lớn x5', '5 fast answers in a row: a big x5 gold word'] },
  { id: 'autopilot', mix: ['aim', 'mind', 'time'], ic: '🛰', n: ['Lái tự động', 'Autopilot'], d: ['Từ đúng ngay lần đầu +1 giây; chặng hoàn hảo: chặng sau chịu thêm 1 lỗi', 'First-time right +1 s; flawless stage: +1 mistake allowed next stage'] },
];

// ---------- 8 kiểu gặp cặp × cách xuất hiện hợp lệ (28 cách chơi) ----------
export const LAYOUTS = {
  grid: { ic: '▦', n: ['Lưới', 'Grid'] },
  belt: { ic: '🧳', n: ['Băng chuyền', 'Conveyor'] },
  fall: { ic: '⬇', n: ['Rơi', 'Falling'] },
  ring: { ic: '🔄', n: ['Vòng xoay', 'Carousel'] },
  wave: { ic: '🌊', n: ['Đợt dồn', 'Waves'] },
  float: { ic: '🎈', n: ['Trôi', 'Drift'] },
};
export const MODES = {
  chon: { ic: '🔘', n: ['Chọn', 'Pick'], lay: ['grid', 'belt', 'fall', 'ring', 'wave', 'float'], min: 8 },
  ds: { ic: '⚖', n: ['Đúng / Sai', 'True / False'], lay: ['grid', 'belt', 'fall', 'wave', 'float'], min: 6 },
  nghe: { ic: '🎧', n: ['Nghe chọn', 'Listen'], lay: ['grid', 'fall', 'wave', 'float'], min: 8 },
  noi: { ic: '🔗', n: ['Nối', 'Match'], lay: ['grid', 'ring', 'float'], min: 12 },
  phan: { ic: '🗃', n: ['Phân loại', 'Sort'], lay: ['belt', 'fall', 'wave'], min: 10 },
  kela: { ic: '🕵', n: ['Kẻ lạ', 'Odd one'], lay: ['grid', 'ring', 'wave'], min: 10 },
  lat: { ic: '🃏', n: ['Lật nhớ', 'Memory'], lay: ['grid', 'ring'], min: 12 },
  ghep: { ic: '🧩', n: ['Ghép chữ', 'Build'], lay: ['grid', 'fall'], min: 8 },
};
export const BOARD = new Set(['noi', 'lat']); // chơi trên bàn; còn lại là từng câu một

// ---------- 12 luật biến tấu: m = kiểu chơi dùng được (bỏ trống = mọi kiểu); lay = cách xuất hiện dùng được ----------
export const RULES = {
  rev: { ic: '🔄', n: ['Đảo chiều', 'Reverse'], d: ['Cho nghĩa, tìm từ', 'Meaning given, find the word'], m: ['chon', 'ds', 'kela'] },
  fade: { ic: '🌫', n: ['Mờ dần', 'Fading'], d: ['Chữ nhòe dần theo thời gian', 'Text fades away'], m: ['chon', 'ds', 'ghep', 'phan', 'kela', 'noi'] },
  fire: { ic: '🔥', n: ['Chuỗi lửa', 'Fire streak'], d: ['Đúng liền 5 câu x2, liền 10 câu x3', '5 in a row x2, 10 in a row x3'] },
  trap: { ic: '🪤', n: ['Ô bẫy', 'Traps'], d: ['Đáp án nhiễu giống mặt chữ, gần nghĩa', 'Look-alike wrong options'], m: ['chon', 'ds', 'nghe', 'kela', 'ghep'] },
  fuel: { ic: '⛽', n: ['Nhiên liệu', 'Fuel'], d: ['Mỗi lần sai bị trừ 5 giây', 'Each mistake costs 5 s'] },
  dark: { ic: '🌑', n: ['Bóng tối', 'Darkness'], d: ['Chỉ thấy vùng quanh ngón tay', 'Only the area near your finger is lit'], m: ['chon', 'ds', 'nghe', 'noi', 'phan', 'kela', 'ghep'] },
  twin: { ic: '👯', n: ['Song sinh', 'Twins'], d: ['Hai từ cùng lúc, chọn cả hai nghĩa', 'Two words at once, pick both meanings'], m: ['chon'], lay: ['grid', 'ring', 'float'] },
  speed: { ic: '⏩', n: ['Tăng tốc', 'Speed-up'], d: ['Càng về cuối càng nhanh', 'Faster and faster'], lay: ['belt', 'fall', 'ring', 'wave', 'float'] },
  shuffle: { ic: '🔀', n: ['Xáo trộn', 'Shuffle'], d: ['Đáp án đổi chỗ mỗi 5 giây', 'Options swap places every 5 s'], m: ['chon', 'nghe', 'kela', 'noi', 'lat', 'ghep'] },
  goldw: { ic: '🪙', n: ['Từ vàng', 'Gold words'], d: ['Vài từ x3 điểm nhưng biến mất nhanh', 'Some words x3 but vanish fast'] },
  ice: { ic: '🧊', n: ['Băng giá', 'Ice'], d: ['Vài câu phải đúng 2 lần mới vỡ (có đồ nhóm Lửa thì băng tan)', 'Some questions must be answered twice (Fire items melt the ice)'], m: ['chon', 'ds', 'nghe', 'kela', 'ghep', 'phan'] },
  onelife: { ic: '💀', n: ['Một mạng', 'One life'], d: ['Sai một lần là trượt chặng', 'One mistake fails the stage'] },
};
export const CLASH = [['fade', 'dark'], ['onelife', 'fuel'], ['twin', 'rev']]; // cặp luật không đi cùng nhau

// ---------- 6 mục tiêu: m = kiểu chơi dùng được ----------
export const GOALS = {
  clear: { ic: '🧹', n: ['Dọn bàn', 'Clear'] },
  score: { ic: '🏁', n: ['Mốc điểm', 'Score'] },
  survive: { ic: '⏱', n: ['Sống sót', 'Survive'], m: ['chon', 'ds', 'nghe', 'phan', 'kela', 'ghep'] },
  streak: { ic: '🔗', n: ['Chuỗi', 'Streak'], m: ['chon', 'ds', 'nghe', 'phan', 'kela', 'ghep', 'noi'] },
  perfect: { ic: '✨', n: ['Không sai', 'Flawless'], m: ['chon', 'ds', 'nghe', 'phan', 'kela', 'ghep', 'noi'] },
  speed: { ic: '🚀', n: ['Tốc độ', 'Speed'] },
};

// ---------- độ cao: mỗi bậc thêm một điểm khó ----------
export const FL = [
  null,
  { n: ['Luật gốc', 'Base rules'] },
  { n: ['Thời gian mỗi câu −10%', 'Time per answer −10%'] },
  { n: ['Chặng 1 luôn có luật', 'Stage 1 always has a rule'] },
  { n: ['Ô bẫy nhiều gấp đôi', 'Twice as many traps'] },
  { n: ['Chặng trùm có 3 luật', 'Boss stage has 3 rules'] },
  { n: ['Mỗi chặng chỉ chịu 2 lỗi', 'Only 2 mistakes per stage'] },
  { n: ['Chọn đồ chỉ còn 2 món', 'Only 2 items to choose from'] },
  { n: ['Chặng 3 cũng là chặng trùm', 'Stage 3 is a boss too'] },
];
export const FL_MAX = 8;

// hạng ghế theo điểm cả chuyến
export const SEATS = [[0, 'ECONOMY', '38F'], [6000, 'PREMIUM', '21C'], [11000, 'BUSINESS', '7A'], [17000, 'FIRST CLASS', '2A'], [25000, 'PRIVATE JET', '1A']];
