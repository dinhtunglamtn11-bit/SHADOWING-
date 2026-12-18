// AQUA: 120 món trang trí: 80 món đầu, thêm 40 món (bản chốt 18/12) gồm Thường 22, Hiếm 12, Huyền thoại 6.
// Mỗi món: mã|tên|tác dụng|cỡ (S M L X)|tiếng khi chạm|chuyển động. Hình vẽ 32×32 ở ART.
import { painter, ell, poly, rect, and, not, line, tube, curve } from './paint.js';
import { ART2, GRID2 } from './decor-art2.js';
import { DECOR_CONDS, oldDecorConds } from './cond.js';

export const SIZE = { S: { name: 'Nhỏ', pts: 1, price: 150, px: 44 }, M: { name: 'Vừa', pts: 2, price: 400, px: 62 }, L: { name: 'Lớn', pts: 4, price: 900, px: 84 }, X: { name: 'Xịn', pts: 8, price: 2000, px: 112 } };
export const PRETTY_PRICE = 800; // vỏ sò
export const LEVEL_PTS = [2, 6, 14];

// mã|tên|mức theo cấp 1,2,3|đơn vị
export const FX = {
  epic: ['Gặp Sử thi', [4.5, 5, 6], '% mỗi ngày'], legend: ['Gặp Huyền thoại', [.9, 1, 1.2], '% mỗi ngày'], shell: ['Thêm vỏ sò', [10, 20, 30], '%'],
  coin: ['Rơi xu mỗi ngày', [5, 10, 20], ' xu'], xp: ['Cá lên cấp nhanh', [8, 15, 25], '%'], sta: ['Hồi thể lực', [10, 20, 30], '%'],
  food: ['Giảm giá thức ăn', [7, 13, 20], '%'], train: ['Thêm kinh nghiệm khi luyện', [5, 10, 15], '%'], race: ['Cộng chỉ số khi đua', [3, 6, 10], ''],
  mut: ['Sinh sản đột biến', [6, 7, 8], '%'], order: ['Khách đặt trả cao', [7, 13, 20], '%'], moss: ['Giảm rêu', [15, 30, 50], '%'], brave: ['Cá bớt sợ cá dữ', [30, 60, 100], '%'],
};

const RAW = `glowlamp|Đèn xanh|epic|S|ding|blink
seasnow|Tuyết biển|epic|S|chime|bubble
amethyst|Pha lê tím|epic|M|crystal|glow
temple|Đền cổ|epic|L|gong|glow
sunkcity|Thành phố chìm|epic|X|deep|blink
glowworm|Đom đóm nước|legend|S|chime|float
sunray|Tia nắng|legend|S|crystal|glow
drum|Trống đồng|legend|M|drum|shake
castle|Lâu đài|legend|L|horn|wave
aurora|Cực quang|legend|X|chime|glow
bigshell|Vỏ sò lớn|shell|S|clam|lid
pottery|Bình gốm|shell|S|clay|shake
pearl|Ngọc trai|shell|M|clam|lid
cannon|Đại bác|shell|L|boom|shake
chest|Rương vàng|shell|X|chest|lid
barrel|Thùng gỗ|coin|S|wood|float
anchor|Mỏ neo|coin|S|clank|sway
helm|Bánh lái|coin|M|creak|spin
wreck|Tàu đắm|coin|L|creak|sway
crown|Vương miện|coin|X|coin|glow
weed|Bèo|xp|S|leaf|sway
whitelamp|Đèn trắng|xp|S|ding|blink
redcoral|San hô đỏ|xp|M|pluck|sway
braincoral|San hô não|xp|L|pop|shake
fancoral|San hô quạt|xp|X|pluck|sway
spoonweed|Cỏ thìa|sta|S|leaf|sway
lotus|Sen mini|sta|S|drop|float
anemone|Hải quỳ|sta|M|squish|shrink
cave|Hang đá|sta|L|echo|glow
pagoda|Chùa một cột|sta|X|bell|glow
jarmoss|Rêu cầu|food|S|squish|shake
jar|Chum sành|food|S|clay|shake
driftwood|Lũa gỗ|food|M|wood|shake
basketboat|Thuyền thúng|food|L|splash|float
windmill|Cối xay|food|X|creak|spin
monkeybridge|Cầu khỉ|train|S|wood|shake
pebbles|Đá cuội|train|S|stone|shake
stonebridge|Cầu đá|train|M|stone|shake
statue|Tượng đá|train|L|stone|glow
gate|Cổng làng|train|X|gong|lid
bubbler|Máy sủi|race|S|bubble|bubble
hornwort|Rong đuôi chó|race|S|leaf|sway
bubblewall|Màn bọt|race|M|bubble|bubble
lighthouse|Hải đăng|race|L|horn|blink
tower|Tháp không lưu|race|X|radio|blink
glowalgae|Tảo phát sáng|mut|S|chime|sway
uvlamp|Đèn tím|mut|S|ding|blink
quartz|Thạch anh|mut|M|crystal|glow
volcano|Núi lửa|mut|L|boom|bubble
blackbox|Hộp đen|mut|X|radio|blink
nonla|Nón lá|order|S|wood|float
lantern|Đèn lồng Hội An|order|S|bell|sway
gatesign|Biển cửa ra|order|M|ding|blink
torii|Cổng Nhật|order|L|drum|glow
sunkplane|Máy bay chìm|order|X|clank|bubble
colorstone|Sỏi màu|moss|S|stone|shake
mushroom|Nhà nấm|moss|S|pop|shake
diver|Thợ lặn|moss|M|bubble|wave
pineapple|Nhà quả dứa|moss|L|horn|lid
lamediver|Lame thợ lặn|moss|X|giggle|wave
bamboo|Khóm tre|brave|S|bamboo|sway
stoneturtle|Rùa đá|brave|S|stone|shake
arch|Vòm đá|brave|M|echo|glow
balloon|Khinh khí cầu|brave|L|whoosh|float
rainbow|Cầu vồng|brave|X|chime|glow
miniplane|Máy bay mini|none|M|whoosh|float
suitcase|Vali chìm|none|M|chest|lid
conveyor|Băng chuyền|none|M|clank|wave
radar|Đài radar|none|M|radio|spin
runway|Đường băng đèn|none|M|ding|blink
xmastree|Cây thông|none|M|bell|blink
starlamp|Đèn ông sao|none|M|chime|spin
mooncake|Mâm bánh trung thu|none|M|drum|shake
peach|Cành đào|none|M|leaf|sway
apricot|Cành mai|none|M|leaf|sway
pumpkin|Bí ngô|none|M|pop|blink
snowman|Người tuyết|none|M|squish|wave
carplamp|Đèn cá chép|none|M|bell|sway
firework|Pháo bông nước|none|M|boom|bubble
giftbox|Hộp quà|none|M|chest|lid`;

// cỡ hình (tách riêng khỏi điểm tác dụng): t tí hon · s nhỏ · m vừa · l lớn · x rất lớn · g khổng lồ
export const SZ = { t: 30, s: 44, m: 62, l: 86, x: 118, g: 170 };
const OLD_SZ = { t: 'pebbles colorstone', s: 'glowlamp seasnow glowworm sunray bigshell pearl weed jarmoss bubbler', x: 'sunkcity castle chest wreck tower lighthouse volcano blackbox windmill gate fancoral pagoda sunkplane torii', g: 'aurora rainbow balloon' };
const szOf = (id, size) => Object.keys(OLD_SZ).find(k => OLD_SZ[k].split(' ').includes(id)) || { S: 's', M: 'm', L: 'l', X: 'l' }[size];
export const TIER_NAME = { c: 'Thường', h: 'Hiếm', t: 'Huyền thoại' };

// 40 món thêm: mã|tên|tác dụng|điểm (S M L)|tiếng|chuyển động|bậc|cỡ hình|giá xu
const RAW2 = `hermitshell|Ốc mượn hồn rỗng|none|S|clam|shake|c|t|150
oldcoin|Đồng xu cổ|coin|S|coin|glow|c|t|220
drystar|Sao biển khô|none|S|stone|shake|c|t|150
rustkey|Chìa khóa gỉ|train|S|clank|shake|c|t|220
bottlemsg|Chai thư|order|S|ding|float|c|t|250
redshroom|Nấm đỏ|none|S|pop|shake|c|s|250
teapotsunk|Ấm trà chìm|food|S|clay|shake|c|s|300
paperlantern|Đèn lồng giấy chìm|none|S|bell|sway|c|s|280
oldboot|Giày cũ|none|S|squish|shake|c|s|250
rubberduck|Vịt tắm|brave|S|giggle|float|c|s|300
watercactus|Xương rồng nước|sta|M|leaf|sway|c|m|500
wooddrum|Trống gỗ|none|M|drum|shake|c|m|450
stonexylo|Đàn đá|xp|M|chime|shake|c|m|550
oldshield|Khiên cổ|race|M|clank|glow|c|m|550
sunkglass|Đồng hồ cát chìm|none|M|crystal|glow|c|m|450
mossglobe|Địa cầu rêu|moss|M|wood|spin|c|m|500
minitorii|Cổng torii đỏ nhỏ|none|M|drum|glow|c|l|700
watermill|Cối nước|food|M|creak|spin|c|l|900
fallenlog|Thân cây đổ|sta|M|wood|shake|c|l|850
brokencolumn|Cột đền gãy|none|M|stone|shake|c|l|700
sunkbike|Xe đạp chìm|coin|M|clank|shake|c|l|900
phonebooth|Buồng điện thoại|none|M|ding|blink|c|l|750
musicbox|Hộp nhạc|xp|L|chime|lid|h|m|1200
oldmirror|Gương cổ|mut|L|crystal|glow|h|m|1300
buddha|Tượng phật đá|brave|L|bell|glow|h|m|1400
glowreef|Rạn san hô phát sáng|epic|L|chime|glow|h|l|1800
crystalarch|Cổng vòm pha lê|legend|L|crystal|glow|h|l|2000
octopusden|Tổ bạch tuộc|food|L|squish|shake|h|l|1700
ferriswheel|Guồng quay|race|L|creak|spin|h|l|1800
stonehead|Đầu tượng khổng lồ|train|L|stone|glow|h|l|1600
submarine|Tàu ngầm|coin|L|radio|float|h|x|2300
sunkballoon|Khinh khí cầu chìm|shell|L|whoosh|float|h|x|2100
locomotive|Đầu máy xe lửa|order|L|horn|wave|h|x|2400
dinobones|Bộ xương khủng long|moss|L|deep|shake|h|x|2500
dragonpalace|Cung điện Long Vương|none|L|gong|lid|t|g|7000
lifecoral|Cây san hô đời|none|L|chime|glow|t|g|6000
oceanhourglass|Đồng hồ cát đại dương|none|L|crystal|glow|t|x|5500
godclam|Trai thần ngậm ngọc|none|L|clam|lid|t|x|6500
oldlighthouse|Hải đăng nghìn năm|none|L|horn|blink|t|x|5000
whalebones|Bộ xương cá voi cổ|none|L|deep|glow|t|g|8000`;
// buff của 6 món Huyền thoại: chỉ tính cho bể đặt nó, mỗi bể 1 món, không tốn ô tác dụng
export const LEG_BUFF = {
  dragonpalace: 'Vỏ sò từ đua và đơn +50%', lifecoral: 'Cả bể lên cấp nhanh +40%', oceanhourglass: 'Ngày nuôi vào bộ sưu tầm tính ×1,5',
  godclam: 'Mỗi ngày nhả 50–150 vỏ sò', oldlighthouse: '+15 mọi chỉ số khi đua', whalebones: 'Gặp Sử thi 8%, Huyền thoại 1,5% mỗi ngày',
};

const OLD = RAW.split('\n').map((l, i) => {
  const [id, name, fx, size, sound, motion] = l.split('|'), big = fx !== 'none' && (size === 'L' || size === 'X');
  return { id, name, fx: fx === 'none' ? null : fx, size, sound, motion, price: fx === 'none' ? PRETTY_PRICE : SIZE[size].price, pretty: fx === 'none', shell: fx === 'none', tier: big ? 'h' : 'c', sz: szOf(id, size), leg: false, conds: oldDecorConds(i, big) };
});
const EXTRA = RAW2.split('\n').map(l => {
  const [id, name, fx, size, sound, motion, tier, sz, price] = l.split('|'), leg = tier === 't';
  return { id, name, fx: fx === 'none' ? null : fx, size, sound, motion, price: +price, pretty: fx === 'none' && !leg, shell: false, tier, sz, leg, conds: DECOR_CONDS[id] || [] };
});
export const DECOR = [...OLD, ...EXTRA];
export const DECOR_ID = Object.fromEntries(DECOR.map(d => [d.id, d]));

// ---------- hình vẽ 32×32 ----------
const ST = '#8d95a8', ST2 = '#6a7286', WD = '#9a6434', WD2 = '#6e431f', GD = '#ffc93c', GD2 = '#c9921c', GR = '#3fae5a', GR2 = '#2a7a40', RD = '#e0443a', PK = '#ff86b0', VI = '#9a6ae8', CY = '#6fd8e8', WH = '#ffffff', CR = '#f4e8c8', BL = '#3a6ae0';
const tri = (x1, y1, x2, y2, x3, y3) => poly([[x1, y1], [x2, y2], [x3, y3]]);
const bush = (F, x, c, h = 20, f = 0) => { for (let i = 0; i < 3; i++) F(tube(curve(x + (i - 1) * 5, 30, 12, 0, -h / 12 * (1 - Math.abs(i - 1) * .2), f + i * 2, 3), 2.2, .5), i === 1 ? c : GR2); };
const lamp = (F, c, f) => { F(rect(14, 12, 4, 18), ST2); F(ell(16, 30, 8, 2), ST); F(ell(16, 9, 7, 7), c); F(ell(16, 9, f % 2 ? 2 : 4, f % 2 ? 2 : 4), WH); F(rect(11, 2, 10, 2), ST2); };
const house = (F, body, roof) => { F(rect(8, 16, 16, 14), body); F(tri(4, 17, 28, 17, 16, 4), roof); F(rect(13, 21, 6, 9), WD2); F(ell(20, 20, 2.5, 2.5), CY); };

// ART[mã](F, f): f là số khung chuyển động 0..3 (40 món thêm nằm ở decor-art2.js)
export const ART = {
  glowlamp: (F, f) => lamp(F, '#58e8a8', f), whitelamp: (F, f) => lamp(F, '#fff4c0', f), uvlamp: (F, f) => lamp(F, '#c07aff', f),
  seasnow: (F, f) => { F(ell(16, 28, 13, 4), ST); [[8, 20], [15, 14], [22, 19], [11, 8], [24, 8], [18, 24]].forEach(([x, y], i) => F(ell(x, y + ((f + i) % 4), 1.6, 1.6), WH)); },
  amethyst: F => { F(ell(16, 29, 12, 3), ST2); F(poly([[14, 28], [10, 12], [14, 4], [19, 13], [18, 28]]), VI); F(poly([[7, 29], [4, 17], [8, 14], [13, 29]]), '#b890ff'); F(poly([[19, 29], [23, 14], [27, 13], [26, 29]]), '#7a4ac8'); F(tri(14, 6, 15, 22, 12, 13), '#d8c0ff'); },
  temple: F => { F(rect(3, 27, 26, 4), ST2); F(rect(5, 24, 22, 3), ST); [7, 12, 18, 23].forEach(x => F(rect(x, 13, 3, 11), CR)); F(rect(4, 11, 24, 3), ST); F(tri(3, 11, 29, 11, 16, 2), '#b8a878'); F(ell(16, 8, 2, 2), GD); },
  sunkcity: (F, f) => { [[2, 14, 7], [10, 6, 6], [17, 11, 6], [24, 17, 6]].forEach(([x, y, w], i) => { F(rect(x, y, w, 31 - y), i % 2 ? ST : ST2); for (let j = y + 3; j < 28; j += 5) F(rect(x + 2, j, 2, 2), (j + i + f) % 3 ? '#ffe98a' : '#4a5270'); }); F(tri(10, 6, 16, 6, 13, 1), RD); },
  glowworm: (F, f) => { bush(F, 16, GR, 14, f); [[8, 8], [22, 5], [16, 13], [27, 16], [5, 18]].forEach(([x, y], i) => F(ell(x + Math.sin(f + i) * 2, y + Math.cos(f * 2 + i), 1.8, 1.8), (f + i) % 3 ? '#e8ff6a' : '#fffbd0')); },
  sunray: (F, f) => { F(ell(16, 6, 6, 5), '#ffe25a'); for (let i = 0; i < 5; i++) F(line(16, 8, 3 + i * 6.5 + (f % 2), 30, i % 2 ? 1 : 1.6), i % 2 ? '#fff6b0' : '#ffe98a'); F(ell(16, 6, 3, 2.5), WH); },
  drum: F => { F(ell(16, 24, 13, 6), '#8a6a2a'); F(rect(3, 14, 26, 10), '#a8842e'); F(ell(16, 14, 13, 5), '#c9a43c'); F(ell(16, 14, 8, 3), '#a8842e'); F(ell(16, 14, 3, 1.4), GD); for (let x = 5; x < 28; x += 5) F(rect(x, 18, 2, 4), '#6e521a'); },
  castle: (F, f) => { F(rect(6, 14, 20, 17), ST); [3, 13, 23].forEach(x => { F(rect(x, 9, 7, 22), ST2); F(tri(x - 1, 9, x + 8, 9, x + 3.5, 1), RD); }); F(ell(16, 25, 4, 4), WD2); F(rect(12, 25, 8, 6), WD2); F(rect(5, 14, 3, 4), '#ffe98a'); F(rect(25, 14, 3, 4), '#ffe98a'); F(tri(17, 1, 23 + (f % 2), 3, 17, 5), GD); F(rect(16, 1, 1, 8), WD); },
  aurora: (F, f) => { F(ell(16, 30, 14, 3), ST2); [['#5affc0', 0], ['#5ac8ff', 5], ['#c07aff', 10], [PK, 15]].forEach(([c, o]) => F((x, y) => Math.abs(y - (o + 6 + Math.sin(x / 4 + f + o) * 3)) < 2.4 && x > 1 && x < 31, c)); },
  bigshell: (F, f) => { const o = f % 2 ? 4 : 0; F(and(ell(16, 25, 14, 9), (x, y) => y > 23), '#e8a878'); F(and(ell(16, 22 - o, 14, 14), (x, y) => y < 22 - o), '#ffc8a0'); for (let i = -2; i <= 2; i++) F(line(16, 21 - o, 16 + i * 5.5, 10 - o + Math.abs(i) * 2, .8), '#c8785a'); if (o) F(ell(16, 22, 3, 3), WH); },
  pottery: F => { F(ell(16, 21, 10, 10), '#b8643a'); F(rect(12, 7, 8, 6), '#b8643a'); F(rect(10, 5, 12, 3), '#d88850'); F(rect(7, 19, 18, 3), CR); F(line(8, 13, 11, 9, 1.4), '#d88850'); F(line(24, 13, 21, 9, 1.4), '#d88850'); },
  pearl: (F, f) => { F(and(ell(16, 25, 13, 7), (x, y) => y > 22), '#b890c8'); F(and(ell(16, 18 - (f % 2) * 3, 13, 11), (x, y) => y < 18 - (f % 2) * 3), '#d8b0e8'); F(ell(16, 22, 6, 6), '#f4f0ff'); F(ell(14, 20, 2, 2), WH); },
  cannon: F => { F(line(8, 20, 25, 11, 5), '#4a4e62'); F(ell(26, 10.5, 4, 5), '#6a7088'); F(ell(27, 10, 2, 3), '#20222e'); F(ell(12, 25, 7, 7), WD); F(ell(12, 25, 3, 3), WD2); F(line(5, 25, 19, 25, .8), WD2); F(line(12, 18, 12, 31, .8), WD2); },
  chest: (F, f) => { const o = f % 2 ? 5 : 0; F(rect(5, 17, 22, 13), WD); F(and(ell(16, 17 - o, 11, 9), (x, y) => y <= 17 - o), '#b8783e'); F(rect(5, 17, 22, 2), GD); F(rect(14, 16, 4, 7), GD); F(rect(5, 17, 2, 13), GD2); F(rect(25, 17, 2, 13), GD2); if (o) { F(ell(11, 15, 3, 2.5), GD); F(ell(19, 14, 3, 3), GD); F(ell(15, 13, 2, 2), '#fff1a8'); } },
  barrel: F => { F(ell(16, 18, 10, 13), WD); [9, 18, 26].forEach(y => F(and(ell(16, 18, 10, 13), rect(0, y, 32, 2)), '#4a4e62')); F(line(12, 7, 12, 29, .6), WD2); F(line(20, 7, 20, 29, .6), WD2); },
  anchor: F => { F(ell(16, 6, 4, 4), ST); F(ell(16, 6, 2, 2), null); F(rect(14, 9, 4, 19), ST); F(rect(9, 12, 14, 3), ST); F(and(not(ell(16, 18, 13, 13), ell(16, 16, 9, 10)), (x, y) => y > 21), ST2); F(tri(2, 25, 8, 20, 9, 26), ST2); F(tri(30, 25, 24, 20, 23, 26), ST2); },
  helm: (F, f) => { const a = f * .2; for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4; F(line(16, 16, 16 + Math.cos(t) * 15, 16 + Math.sin(t) * 15, 1.5), WD2); } F(not(ell(16, 16, 11, 11), ell(16, 16, 8, 8)), WD); F(ell(16, 16, 3.5, 3.5), GD); },
  wreck: F => { F(poly([[2, 19], [30, 16], [25, 29], [8, 30]]), WD); F(line(3, 22, 28, 20, .8), WD2); F(line(6, 26, 27, 24, .8), WD2); F(line(13, 18, 17, 2, 1.3), WD2); F(poly([[18, 3], [28, 9], [23, 11], [26, 15], [16, 14]]), CR); [9, 16, 23].forEach(x => F(ell(x, 23, 2, 2), '#20222e')); },
  crown: F => { F(ell(16, 28, 13, 3), ST2); F(poly([[5, 26], [3, 9], [10, 17], [16, 5], [22, 17], [29, 9], [27, 26]]), GD); F(rect(5, 21, 22, 3), GD2); [[3, 9], [16, 5], [29, 9]].forEach(([x, y]) => F(ell(x, y, 2.2, 2.2), RD)); F(ell(16, 22.5, 2, 2), CY); F(ell(9, 22.5, 1.5, 1.5), RD); F(ell(23, 22.5, 1.5, 1.5), GR); },
  weed: (F, f) => bush(F, 16, '#6ad86a', 16, f), spoonweed: (F, f) => { for (let i = 0; i < 4; i++) { const x = 7 + i * 6 + Math.sin(f + i) * 1.5; F(line(16, 30, x, 14 + i % 2 * 5, 1), GR2); F(ell(x, 12 + i % 2 * 5, 2.6, 4.5), GR); } },
  redcoral: (F, f) => { const s = Math.sin(f) * 1.2; F(line(16, 30, 16 + s, 12, 2.6), RD); F(line(16, 22, 7 + s, 12, 2), RD); F(line(16, 20, 25 + s, 9, 2), RD); F(line(10, 16, 6, 7, 1.5), '#ff7a5a'); F(line(22, 13, 20, 4, 1.5), '#ff7a5a'); F(ell(16, 30, 9, 2), ST2); },
  braincoral: F => { const b = and(ell(16, 25, 14, 13), (x, y) => y < 30); F(b, '#e8a05a'); F(and(b, (x, y) => Math.abs(Math.sin(x / 2.2 + Math.sin(y / 2) * 2)) < .3), '#a86a2a'); },
  fancoral: (F, f) => { const s = Math.sin(f) * 1; const fan = and(ell(16 + s, 18, 15, 16), (x, y) => y < 25); F(fan, '#d85ac0'); F(and(fan, (x, y) => Math.abs(Math.sin(Math.atan2(y - 30, x - 16) * 11)) < .25 || Math.abs(Math.sin(Math.hypot(x - 16, y - 30) / 1.8)) < .2), '#8a2a80'); F(rect(14, 24, 4, 7), '#8a2a80'); F(ell(16, 30, 8, 2), ST2); },
  lotus: F => { F(ell(16, 27, 14, 4), GR); F(tri(10, 26, 13, 12, 17, 26), PK); F(tri(22, 26, 19, 12, 15, 26), PK); F(tri(12, 26, 16, 7, 20, 26), '#ffb0cc'); F(tri(6, 25, 7, 17, 14, 26), '#e85a8a'); F(tri(26, 25, 25, 17, 18, 26), '#e85a8a'); F(ell(16, 25, 2, 2), GD); },
  anemone: (F, f) => { const h = f % 2 ? .65 : 1; for (let i = 0; i < 9; i++) F(tube(curve(6 + i * 2.5, 24, 9, (i - 4) * .35 * h, -1.7 * h, f + i, 1.5), 2, .3), i % 2 ? PK : '#e85ab0'); F(ell(16, 26, 11, 5), '#8a3a80'); },
  cave: F => { F(and(ell(16, 30, 15, 20), (x, y) => y < 31), ST); F(and(ell(16, 31, 7, 11), (x, y) => y < 31), '#20222e'); F(ell(8, 17, 3, 2), ST2); F(ell(23, 15, 4, 3), ST2); bush(F, 27, GR, 9); },
  pagoda: F => { F(ell(16, 29, 14, 3), '#3a8ab8'); F(rect(14, 18, 4, 11), ST); F(rect(8, 12, 16, 8), '#c8482a'); F(poly([[3, 13], [9, 6], [23, 6], [29, 13], [24, 11], [8, 11]]), '#6a3a2a'); F(rect(13, 14, 6, 6), '#ffe98a'); F(tri(12, 6, 20, 6, 16, 1), GD); },
  jarmoss: F => { F(ell(10, 24, 8, 7), GR); F(ell(22, 25, 7, 6), GR2); F(ell(16, 18, 6, 6), '#5ac870'); [[8, 21], [15, 15], [22, 23]].forEach(([x, y]) => F(ell(x, y, 1.5, 1.5), '#a8f0a8')); },
  jar: F => { F(ell(16, 21, 12, 10), '#8a5a3a'); F(rect(10, 8, 12, 5), '#a8704a'); F(rect(9, 7, 14, 3), '#6a4028'); F(line(7, 19, 25, 19, 1), '#6a4028'); },
  driftwood: F => { F(line(3, 29, 19, 17, 3), WD); F(line(19, 17, 29, 8, 2), WD); F(line(13, 21, 9, 8, 1.8), WD2); F(line(21, 16, 29, 22, 1.5), WD2); F(line(11, 12, 16, 6, 1), WD); },
  basketboat: F => { F(and(ell(16, 17, 14, 12), (x, y) => y > 17), WD); for (let x = 4; x < 29; x += 4) F(and(ell(16, 17, 14, 12), rect(x, 18, 1.2, 12)), WD2); F(ell(16, 17, 14, 4), '#c89058'); F(ell(16, 17, 11, 2.6), WD2); F(line(6, 17, 27, 6, 1), WD); F(ell(27, 6, 2.5, 3.5), WD); },
  windmill: (F, f) => { F(poly([[11, 31], [13, 13], [19, 13], [21, 31]]), ST); const a = f * .39; for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2; F(line(16, 12, 16 + Math.cos(t) * 13, 12 + Math.sin(t) * 13, 1), WD2); F(line(16 + Math.cos(t) * 5, 12 + Math.sin(t) * 5, 16 + Math.cos(t) * 12, 12 + Math.sin(t) * 12, 2.2), CR); } F(ell(16, 12, 2.5, 2.5), RD); },
  monkeybridge: F => { F(line(2, 25, 16, 12, 1.4), WD); F(line(16, 12, 30, 25, 1.4), WD); F(line(2, 19, 16, 6, .8), WD2); F(line(16, 6, 30, 19, .8), WD2); [6, 12, 20, 26].forEach(x => F(line(x, x < 16 ? 27 - x * .9 : x * .9 - 1, x, 30, 1), WD2)); },
  pebbles: F => { F(ell(9, 25, 8, 6), ST); F(ell(22, 26, 9, 5), ST2); F(ell(16, 18, 7, 5), '#b0b8c8'); F(ell(13, 16, 2, 1.4), '#dfe4ee'); F(ell(7, 23, 2, 1.4), '#dfe4ee'); },
  stonebridge: F => { F(not(and(ell(16, 30, 15, 19), (x, y) => y < 31), ell(16, 31, 8, 11)), ST); for (let i = 0; i < 6; i++) F(line(4 + i * 5, 17 + Math.abs(i - 2.5) * 3, 4 + i * 5, 12 + Math.abs(i - 2.5) * 3, .9), ST2); F(and(not(ell(16, 25, 15, 19), ell(16, 27, 15, 19)), (x, y) => y < 20), '#b0b8c8'); },
  statue: (F, f) => { F(rect(8, 26, 16, 5), ST2); F(ell(16, 21, 7, 7), ST); F(ell(16, 11, 6, 6), ST); F(ell(16, 4.5, 3, 3), ST); F(line(12, 11, 14, 11, .8), ST2); F(line(18, 11, 20, 11, .8), ST2); F(line(13, 14, 19, 14, .7), ST2); F(ell(16, 22, 3, 2), f % 2 ? '#ffe98a' : ST2); },
  gate: (F, f) => { F(rect(3, 10, 7, 21), CR); F(rect(22, 10, 7, 21), CR); F(rect(9, 12, 14, 5), CR); F(poly([[0, 11], [6, 4], [26, 4], [32, 11], [26, 9], [6, 9]]), '#8a3a2a'); F(rect(11, 13, 10, 3), RD); if (f % 2) F(rect(10, 18, 12, 13), '#ffe98a'); else { F(rect(10, 18, 5.6, 13), WD); F(rect(16.4, 18, 5.6, 13), WD); } },
  bubbler: (F, f) => { F(rect(9, 25, 14, 6), ST2); F(rect(12, 22, 8, 4), ST); [0, 1, 2, 3].forEach(i => { const y = 19 - ((f + i * 1.3) % 4) * 4.5; F(not(ell(16 + Math.sin(i * 2 + f) * 3, y, 2.6, 2.6), ell(16 + Math.sin(i * 2 + f) * 3, y, 1.3, 1.3)), '#d8f4ff'); }); },
  hornwort: (F, f) => { for (let i = 0; i < 3; i++) { const pts = curve(9 + i * 7, 30, 12, 0, -2, f + i, 3); F(tube(pts, 1.2, .2), GR2); pts.forEach(([x, y], j) => j % 2 && F(line(x - 3, y - 1, x + 3, y + 1, .7), GR)); } },
  bubblewall: (F, f) => { F(rect(2, 27, 28, 4), ST2); for (let i = 0; i < 14; i++) F(ell(4 + (i % 7) * 4, 25 - ((f * 3 + i * 7) % 22), 1.6, 1.6), i % 2 ? '#e8faff' : CY); },
  lighthouse: (F, f) => { F(ell(16, 29, 13, 3), ST2); F(poly([[10, 29], [13, 9], [19, 9], [22, 29]]), WH); [13, 21].forEach(y => F(and(poly([[10, 29], [13, 9], [19, 9], [22, 29]]), rect(0, y, 32, 4)), RD)); F(rect(12, 5, 8, 4), f % 2 ? '#ffe25a' : '#fff6c0'); F(tri(10, 5, 22, 5, 16, 0), RD); if (f % 2) { F(tri(12, 7, 0, 2, 0, 11), '#fff6b0'); } else F(tri(20, 7, 32, 2, 32, 11), '#fff6b0'); },
  tower: (F, f) => { F(poly([[12, 31], [14, 13], [18, 13], [20, 31]]), ST); F(poly([[7, 7], [25, 7], [22, 14], [10, 14]]), CY); F(line(11, 7, 12, 14, .6), ST2); F(line(21, 7, 20, 14, .6), ST2); F(rect(6, 5, 20, 3), ST2); F(line(16, 5, 16, 1, .7), ST2); F(ell(16, 1.5, 1.8, 1.8), f % 2 ? RD : GD); },
  glowalgae: (F, f) => { bush(F, 16, '#5affc0', 22, f); [[9, 14], [22, 10], [16, 6]].forEach(([x, y], i) => F(ell(x, y, 1.6, 1.6), (f + i) % 2 ? '#e0fff0' : '#8affd8')); },
  quartz: F => { F(ell(16, 29, 13, 3), ST2); F(poly([[13, 29], [11, 10], [16, 3], [21, 10], [19, 29]]), '#e8f4ff'); F(poly([[5, 29], [6, 15], [10, 13], [13, 29]]), '#c8e0f8'); F(poly([[19, 29], [23, 17], [28, 18], [27, 29]]), '#b0d0f0'); F(line(14, 11, 15, 27, .7), WH); },
  volcano: (F, f) => { F(poly([[1, 31], [11, 11], [21, 11], [31, 31]]), '#4a3e4e'); F(ell(16, 11, 5, 2), '#ff7a2a'); F(line(14, 12, 11, 22, 1), '#ff5a2a'); F(line(19, 12, 22, 18, 1), '#ffa02a'); for (let i = 0; i < 3; i++) F(ell(13 + i * 3, 8 - ((f + i) % 4) * 2, 1.6, 1.6), i % 2 ? '#ffc040' : '#ff6a2a'); },
  blackbox: (F, f) => { F(rect(5, 14, 22, 16), '#ff7a1a'); F(rect(5, 19, 22, 3), WH); F(rect(8, 10, 16, 4), '#c8561a'); F(ell(11, 26, 2, 2), '#20222e'); F(ell(22, 26, 2, 2), f % 2 ? '#5aff8a' : '#20482e'); },
  nonla: F => { F(tri(1, 27, 31, 27, 16, 5), '#e8d088'); [12, 17, 22].forEach(y => F(and(tri(1, 27, 31, 27, 16, 5), rect(0, y, 32, 1)), '#b89848')); F(line(8, 27, 16, 31, .7), RD); F(line(24, 27, 16, 31, .7), RD); },
  lantern: (F, f) => { const s = Math.sin(f) * 1.5; F(line(16, 0, 16 + s, 8, .6), WD2); F(ell(16 + s, 17, 11, 9), RD); [-6, 0, 6].forEach(d => F(line(16 + s + d * .4, 9, 16 + s + d, 17, .5), GD)); [-6, 0, 6].forEach(d => F(line(16 + s + d, 17, 16 + s + d * .4, 25, .5), GD)); F(rect(12 + s, 7, 8, 3), GD2); F(rect(12 + s, 25, 8, 3), GD2); F(line(16 + s, 28, 16 + s * 2, 32, 1), GD); },
  gatesign: (F, f) => { F(rect(15, 18, 3, 13), ST2); F(rect(2, 5, 28, 14), '#ffd23f'); F(rect(4, 7, 24, 10), '#20263c'); F(line(8, 12, 19, 12, 1.2), f % 2 ? '#ffe25a' : WH); F(tri(18, 8, 25, 12, 18, 16), f % 2 ? '#ffe25a' : WH); },
  torii: F => { F(rect(7, 9, 4, 22), RD); F(rect(21, 9, 4, 22), RD); F(poly([[0, 3], [8, 5], [24, 5], [32, 3], [30, 8], [2, 8]]), '#c83028'); F(rect(4, 12, 24, 3), RD); F(rect(14, 8, 4, 4), GD); F(rect(5, 29, 8, 2), '#20222e'); F(rect(19, 29, 8, 2), '#20222e'); },
  sunkplane: (F, f) => { F(poly([[2, 22], [9, 17], [27, 19], [31, 23], [26, 26], [6, 26]]), '#dfe4f0'); F(tri(4, 20, 2, 9, 11, 18), RD); F(poly([[13, 23], [8, 31], [15, 31], [22, 24]]), '#b8c0d4'); [14, 18, 22].forEach(x => F(ell(x, 20.5, 1.4, 1.4), '#3a6ae0')); F(line(3, 28, 30, 30, 1), '#c8b070'); if (f % 2) F(ell(28, 14, 1.5, 1.5), '#d8f4ff'); },
  colorstone: F => { [[7, 27, 5, RD], [15, 28, 5, GD], [23, 27, 5, BL], [11, 22, 4, GR], [20, 21, 4, VI], [16, 17, 3, PK]].forEach(([x, y, r, c]) => F(ell(x, y, r, r * .8), c)); },
  mushroom: F => { F(rect(10, 18, 12, 13), CR); F(and(ell(16, 18, 15, 13), (x, y) => y < 19), RD); [[9, 11], [18, 8], [24, 14], [14, 15]].forEach(([x, y]) => F(ell(x, y, 2.4, 2), WH)); F(ell(16, 27, 3, 4), WD); },
  diver: (F, f) => { F(rect(10, 16, 12, 11), '#c8863a'); F(ell(16, 10, 8, 8), '#e8b04a'); F(ell(16, 10, 5, 5), CY); F(ell(14, 8, 1.5, 1.5), WH); F(rect(10, 27, 5, 4), '#4a3a2a'); F(rect(17, 27, 5, 4), '#4a3a2a'); F(line(22, 18, 28, 14 - (f % 2) * 6, 2), '#c8863a'); F(line(10, 18, 5, 24, 2), '#c8863a'); },
  pineapple: (F, f) => { const b = ell(16, 20, 11, 12); F(b, '#ffb02e'); F(and(b, (x, y) => Math.abs((x + y) % 7) < 1 || Math.abs((x - y + 40) % 7) < 1), '#c87a1a'); [-6, -2, 2, 6].forEach(d => F(tri(13 + d, 10, 19 + d, 10, 16 + d * 1.7, 0), GR)); F(ell(16, 27, 4, 5), f % 2 ? '#ffe98a' : WD2); F(ell(11, 19, 2.5, 2.5), CY); F(ell(21, 19, 2.5, 2.5), CY); },
  lamediver: (F, f) => { F(rect(10, 17, 12, 10), '#ff8fc8'); F(ell(16, 10, 9, 9), '#8a5a39'); F(ell(16, 12, 6, 6), '#ffd5b5'); F(rect(10, 9, 12, 4), '#2b1d3a'); F(rect(11, 10, 4, 2), CY); F(rect(17, 10, 4, 2), CY); F(ell(16, 16, 2, 1), '#c4506a'); F(line(24, 4, 24, 13, 1.2), GD); F(rect(10, 27, 4, 3), GD); F(rect(18, 27, 4, 3), GD); F(line(22, 19, 28, 15 - (f % 2) * 5, 1.8), '#ffd5b5'); F(line(10, 19, 5, 24, 1.8), '#ffd5b5'); },
  bamboo: (F, f) => { for (let i = 0; i < 3; i++) { const s = Math.sin(f + i) * 1.2, x = 8 + i * 8; F(line(x, 31, x + s, 4 + i * 3, 1.8), '#5ab83a'); [24, 17, 10].forEach(y => F(line(x - 2 + s / 2, y, x + 2 + s / 2, y, .7), GR2)); F(tri(x + s, 6 + i * 3, x + s + 8, 8 + i * 3, x + s + 2, 10 + i * 3), GR); } },
  stoneturtle: F => { F(and(ell(15, 24, 12, 11), (x, y) => y < 25), '#7a9a7a'); F(ell(28, 22, 4, 4), ST); F(rect(6, 24, 5, 6), ST); F(rect(19, 24, 5, 6), ST); F(line(8, 18, 22, 18, .7), '#4a6a4a'); F(line(15, 14, 15, 24, .7), '#4a6a4a'); F(ell(29, 21, .9, .9), '#20222e'); },
  arch: F => { F(not(and(ell(16, 31, 15, 27), (x, y) => y < 32), ell(16, 32, 8, 20)), '#a89478'); F(ell(6, 18, 3, 2), '#7a6a54'); F(ell(25, 14, 3, 3), '#7a6a54'); bush(F, 5, GR, 8); },
  balloon: (F, f) => { const y = f % 2; F(ell(16, 11 + y, 12, 11), RD); F(and(ell(16, 11 + y, 12, 11), ell(16, 11 + y, 5, 11)), GD); F(line(9, 19 + y, 13, 26 + y, .6), WD2); F(line(23, 19 + y, 19, 26 + y, .6), WD2); F(rect(12, 26 + y, 8, 5), WD); },
  rainbow: (F, f) => { [RD, '#ff9a2a', GD, GR, BL, VI].forEach((c, i) => F(and(not(ell(16, 28, 15 - i * 1.7, 22 - i * 2.3), ell(16, 28, 13.3 - i * 1.7, 19.7 - i * 2.3)), (x, y) => y < 28), c)); F(ell(4, 28, 5, 3), WH); F(ell(28, 28, 5, 3), WH); F(ell(16, 4 + (f % 2), 1.4, 1.4), WH); },
  miniplane: (F, f) => { const y = Math.sin(f * 1.5) * 1.5; F(poly([[3, 16 + y], [8, 12 + y], [26, 13 + y], [30, 17 + y], [25, 20 + y], [7, 20 + y]]), WH); F(tri(4, 13 + y, 2, 5 + y, 10, 12 + y), BL); F(poly([[13, 17 + y], [9, 26 + y], [15, 26 + y], [22, 17 + y]]), '#b8c8f0'); [14, 18, 22].forEach(x => F(ell(x, 15 + y, 1.2, 1.2), BL)); F(line(16, 28, 16, 31, 1), ST); },
  suitcase: (F, f) => { const o = f % 2 ? 5 : 0; F(rect(4, 18, 24, 12), '#c8503a'); F(rect(4, 14 - o, 24, 5), '#e8684a'); F(line(12, 14 - o, 12, 10 - o, 1), '#20222e'); F(line(20, 14 - o, 20, 10 - o, 1), '#20222e'); F(line(12, 10 - o, 20, 10 - o, 1), '#20222e'); F(rect(8, 22, 6, 4), GD); if (o) F(rect(7, 16, 18, 3), CR); },
  conveyor: (F, f) => { F(rect(1, 22, 30, 6), '#4a4e62'); for (let x = 2; x < 30; x += 6) F(rect(x + (f % 4) * 1.5, 22, 2, 6), '#6a7088'); [5, 16, 27].forEach(x => F(ell(x, 29, 2.5, 2.5), ST2)); F(rect(6 + (f % 4) * 2, 14, 8, 8), '#3a8ae8'); F(rect(19 + (f % 4), 17, 6, 5), '#ffb02e'); },
  radar: (F, f) => { F(poly([[11, 31], [15, 19], [17, 19], [21, 31]]), ST2); const w = [11, 7, 2, 7][f % 4]; F(ell(16, 12, Math.max(2, w), 10), '#dfe4f0'); F(ell(16, 12, Math.max(1, w - 4), 6), ST); F(ell(16, 12, 1.6, 1.6), RD); },
  runway: (F, f) => { F(poly([[1, 30], [11, 16], [21, 16], [31, 30]]), '#4a4e62'); F(line(16, 18, 16, 28, .7), WH); for (let i = 0; i < 4; i++) { const on = (i + f) % 4 === 0; F(ell(10 - i * 2.8, 17 + i * 4, 1.5, 1.5), on ? '#ffe25a' : '#5a5a3a'); F(ell(22 + i * 2.8, 17 + i * 4, 1.5, 1.5), on ? '#ffe25a' : '#5a5a3a'); } },
  xmastree: (F, f) => { F(rect(14, 26, 4, 5), WD); [[27, 14], [20, 11], [13, 8]].forEach(([y, w]) => F(tri(16 - w, y, 16 + w, y, 16, y - 11), GR2)); [[10, 24, RD], [19, 25, GD], [13, 18, BL], [20, 17, RD], [16, 11, GD]].forEach(([x, y, c], i) => F(ell(x, y, 1.6, 1.6), (f + i) % 3 ? c : WH)); F(ell(16, 2.5, 2.4, 2.4), '#ffe25a'); },
  starlamp: (F, f) => { const a = f * .31; const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, t = a - Math.PI / 2 + i * Math.PI / 5; pts.push([16 + Math.cos(t) * r, 15 + Math.sin(t) * r]); } F(line(16, 15, 16, 31, 1), WD); F(poly(pts), RD); F(ell(16, 15, 5, 5), GD); },
  mooncake: F => { F(ell(16, 25, 15, 6), '#c83a2a'); F(ell(16, 23, 13, 4), GD); [[9, 20], [22, 20], [16, 17]].forEach(([x, y]) => { F(ell(x, y, 6, 4.5), '#c8863a'); F(ell(x, y - .5, 3, 2.2), '#e8ac5a'); F(ell(x, y - .5, 1, 1), '#c8863a'); }); },
  peach: (F, f) => { const s = Math.sin(f) * 1; F(line(10, 31, 16, 18, 1.6), WD2); F(line(16, 18, 26 + s, 7, 1), WD2); F(line(14, 22, 5 + s, 11, 1), WD2); F(line(16, 18, 13 + s, 4, .9), WD2); [[26, 7], [5, 11], [13, 4], [20, 13], [9, 17], [18, 9], [23, 3]].forEach(([x, y]) => { F(ell(x + s, y, 2.8, 2.6), PK); F(ell(x + s, y, 1, 1), GD); }); },
  apricot: (F, f) => { const s = Math.sin(f) * 1; F(line(20, 31, 15, 18, 1.6), WD2); F(line(15, 18, 5 + s, 8, 1), WD2); F(line(17, 23, 27 + s, 12, 1), WD2); F(line(15, 18, 19 + s, 5, .9), WD2); [[5, 8], [27, 12], [19, 5], [11, 13], [23, 17], [13, 5], [8, 2]].forEach(([x, y]) => { F(ell(x + s, y, 2.8, 2.6), '#ffd21f'); F(ell(x + s, y, 1, 1), '#e8702a'); }); },
  pumpkin: (F, f) => { F(ell(16, 21, 14, 10), '#ff8a1a'); F(ell(16, 21, 7, 10), '#ffa02e'); F(rect(14, 7, 4, 5), GR2); const c = f % 2 ? '#ffe25a' : '#7a3a0a'; F(tri(7, 20, 13, 20, 10, 15), c); F(tri(19, 20, 25, 20, 22, 15), c); F(poly([[8, 24], [12, 26], [14, 24], [18, 26], [20, 24], [24, 24], [21, 29], [11, 29]]), c); },
  snowman: (F, f) => { F(ell(16, 24, 9, 8), WH); F(ell(16, 12, 6, 6), WH); F(rect(10, 3, 12, 3), '#20263c'); F(rect(12, 0, 8, 4), '#20263c'); F(ell(14, 11, 1, 1), '#20263c'); F(ell(18, 11, 1, 1), '#20263c'); F(tri(16, 12, 16, 15, 23, 14), '#ff8a1a'); F(rect(10, 16, 12, 3), RD); F(line(23, 22, 29, 18 - (f % 2) * 4, .8), WD2); F(line(9, 22, 3, 18, .8), WD2); },
  carplamp: (F, f) => { const s = Math.sin(f) * 1.5; F(line(16, 0, 16, 7, .6), WD2); F(ell(14 + s, 17, 11, 8), RD); F(tri(23 + s, 17, 31 + s, 9, 31 + s, 25), GD); F(ell(9 + s, 15, 2.6, 2.6), WH); F(ell(9 + s, 15, 1.2, 1.2), '#20222e'); [13, 17, 21].forEach(x => F(line(x + s, 11, x + s, 23, .5), GD)); F(line(14 + s, 25, 14 + s * 2, 31, 1), GD); },
  firework: (F, f) => { F(rect(13, 24, 6, 7), '#c83a2a'); F(rect(13, 26, 6, 2), GD); const cols = [RD, GD, GR, CY, PK, VI]; if (f % 4) for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, r = 3 + (f % 4) * 3; F(ell(16 + Math.cos(t) * r, 13 + Math.sin(t) * r, 1.4, 1.4), cols[(i + f) % 6]); } else F(line(16, 23, 16, 14, 1), '#ffe25a'); },
  giftbox: (F, f) => { const o = f % 2 ? 4 : 0; F(rect(6, 17, 20, 14), BL); F(rect(4, 13 - o, 24, 5), '#5a8aff'); F(rect(14, 13 - o, 4, 18 + o), GD); F(ell(12, 11 - o, 4, 2.6), GD); F(ell(20, 11 - o, 4, 2.6), GD); if (o) F(ell(16, 15, 6, 2), '#fff6b0'); },
};

const cache = new Map();
export function decorArt(id, f = 0) {
  const key = id + ':' + f;
  let cv = cache.get(key);
  if (!cv) { const n = GRID2[id] || 32, p = painter(n, n, 2); (ART[id] || ART2[id] || (F => F(ell(16, 20, 10, 10), ST)))(p.F, f); cache.set(key, cv = p.canvas({ shade: .2 })); }
  return cv;
}
export const effectText = d => (d.leg ? LEG_BUFF[d.id] : d.fx ? FX[d.fx][0] : 'Chỉ để đẹp');
