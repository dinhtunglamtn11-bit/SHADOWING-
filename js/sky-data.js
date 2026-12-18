// Vật thể lạ trên trời: danh sách 200 món, tỉ lệ gieo, giá xu và cách gộp sổ giữa các máy. Chỉ là phép tính (không DOM, không kho).
//
// Sổ lưu bốn bảng, chỉ thêm chứ không xóa, nên hai máy gộp bằng phép hợp là không mất, không nhân đôi:
//   got  {mã bản: [mã món, số sao, lúc bắt]}           mã bản = 'ngày-số lượt' (lượt gieo giống nhau trên mọi máy)
//   made {mã bản: [mã món, số sao, lúc ghép, a, b, c]} bản ghép từ ba bản a, b, c
//   sold {mã bản: lúc bán}                             xu từ bán = cộng giá các bản hợp lệ nằm trong bảng này
//   miss {mã món: 1}                                   đã thấy mà lỡ (hiện bóng đen)

export const GROUPS = [
  ['sea', 'Biển trên trời', 'Sky sea', '🐟'],
  ['myth', 'Thần thoại', 'Myths', '🐉'],
  ['space', 'Khách vũ trụ', 'Space visitors', '🛸'],
  ['ride', 'Phương tiện kỳ quặc', 'Odd rides', '🎈'],
  ['stray', 'Đồ đi lạc', 'Lost things', '🧳'],
  ['food', 'Tiệm bánh bay', 'Flying snacks', '🍩', 13, 5],
  ['garden', 'Vườn trên mây', 'Cloud garden', '🦋', 13, 5],
  ['toy', 'Hộp đồ chơi', 'Toy box', '🧸', 13, 5],
  ['weather', 'Trời và sao', 'Weather and stars', '🌈', 13, 5],
  ['critter', 'Thú biết bay', 'Flying critters', '🐷', 13, 5],
  ['sport', 'Sân thể thao', 'Sports field', '⚽', 6, 3],
  ['music', 'Nhạc cụ', 'Instruments', '🎸', 6, 3],
  ['gem', 'Kho báu', 'Treasure', '💎', 6, 3],
  ['gadget', 'Đồ công nghệ', 'Gadgets', '💡', 6, 3],
];
const NAMES = {
  sea: 'Sứa đèn|Lantern jellyfish;Cá chuồn|Flying fish;Cá ngựa|Seahorse;Cá đuối|Manta ray;Cá nóc phồng|Puffer fish;Mực tí hon|Tiny squid;Sao biển|Starfish;Rùa cõng đảo|Island turtle;Khí cầu bạch tuộc|Octopus balloon;Kỳ lân biển|Narwhal;Cá voi mây|Cloud whale;Cá mập sấm|Thunder shark',
  myth: 'Rồng giấy|Paper dragon;Cú đưa thư|Mail owl;Ngựa bay|Pegasus;Chim sấm|Thunderbird;Tiên bụi|Dust fairy;Mèo có cánh|Winged cat;Cá chép hóa rồng|Dragon carp;Cáo chín đuôi|Nine-tailed fox;Sư tử cánh|Winged lion;Kỳ lân mây|Cloud unicorn;Phượng hoàng|Phoenix;Rồng phương Đông|Eastern dragon',
  space: 'Đĩa bay|Flying saucer;Vệ tinh|Satellite;Robot nhảy dù|Parachute robot;Sao chổi con|Baby comet;Thiên thạch cười|Laughing meteor;Chó phi hành|Astro dog;Tên lửa lon nước|Soda-can rocket;Phi hành gia lạc|Lost astronaut;Bò bị hút lên|Abducted cow;Trạm vũ trụ mini|Mini space station;Hành tinh tí hon|Tiny planet;Tàu mẹ|Mothership',
  ride: 'Chổi bay|Flying broom;Xe đạp bay|Flying bicycle;Bồn tắm bay|Flying bathtub;Thảm bay|Magic carpet;Ghế xoay phản lực|Jet office chair;Thuyền giấy|Paper boat;Ô cánh quạt|Propeller umbrella;Nhà treo bóng bay|Balloon house;Tàu ngầm đi lạc|Lost submarine;Xe buýt có cánh|Winged bus;Thuyền buồm mây|Cloud ship;Tàu hỏa trên trời|Sky train',
  stray: 'Chiếc ô|Umbrella;Tất lẻ|Odd sock;Bánh mì|Baguette;Lá thư|Letter;Ly trà sữa|Milk tea;Gấu bông|Teddy bear;Chìa khóa|Key;Vali mọc cánh|Winged suitcase;Ấm trà|Teapot;Đồng hồ chạy ngược|Backward clock;Đàn piano bay|Flying piano;Rương kho báu|Treasure chest',
  food: 'Bánh vòng|Donut;Bánh bao|Steamed bun;Sushi|Sushi;Kem ốc quế|Ice cream cone;Dưa hấu|Watermelon;Pizza|Pizza;Bánh cupcake|Cupcake;Cơm nắm|Rice ball;Trứng ốp la|Fried egg;Bánh sừng bò|Croissant;Kẹo mút|Lollipop;Bánh quy|Cookie;Quả dâu|Strawberry;Bát phở|Pho bowl;Bánh trung thu|Mooncake;Mì ramen|Ramen;Bánh kẹp|Hamburger;Ly cà phê|Coffee cup;Bánh kem ba tầng|Three-tier cake;Xe kem trên mây|Cloud ice cream cart',
  garden: 'Bướm cam|Orange butterfly;Ong mật|Honeybee;Chuồn chuồn|Dragonfly;Bọ rùa|Ladybug;Đom đóm|Firefly;Bồ công anh|Dandelion;Lá phong|Maple leaf;Hoa anh đào|Cherry blossom;Ốc sên bay|Flying snail;Sâu róm|Caterpillar;Nấm nhảy dù|Parachute mushroom;Quả thông|Pine cone;Hoa hướng dương|Sunflower;Bướm trăng|Moon moth;Chim ruồi|Hummingbird;Hoa sen|Lotus;Bọ cánh vàng|Golden beetle;Tổ ong bay|Flying beehive;Bướm cầu vồng|Rainbow butterfly;Cây thần tí hon|Little world tree',
  toy: 'Con quay|Spinning top;Cánh diều|Kite;Vịt cao su|Rubber duck;Khối rubik|Puzzle cube;Xúc xắc|Die;Bóng nhiều màu|Beach ball;Ngựa gỗ|Rocking horse;Robot dây cót|Wind-up robot;Con yo-yo|Yo-yo;Chong chóng|Pinwheel;Tàu đồ chơi|Toy train;Búp bê lồng nhau|Nesting doll;Xe hơi con|Toy car;Con lật đật|Roly-poly doll;Máy chơi game|Game console;Hộp nhạc|Music box;Quân mã|Chess knight;Trống lắc|Rattle drum;Lâu đài xếp hình|Block castle;Đu quay tí hon|Tiny ferris wheel',
  weather: 'Mây cười|Smiling cloud;Giọt mưa|Raindrop;Bông tuyết|Snowflake;Tia chớp|Lightning bolt;Mặt trời con|Little sun;Trăng khuyết|Crescent moon;Ngôi sao|Star;Cầu vồng|Rainbow;Lốc xoáy con|Little twister;Người tuyết|Snowman;Mây mưa|Rain cloud;Sao băng|Shooting star;Đèn trời|Sky lantern;Dải cực quang|Aurora;Mây hình thỏ|Bunny cloud;Thỏ ngọc|Moon rabbit;Nhật thực|Eclipse;Đèn ông sao|Star lantern;Chòm sao gấu|Bear constellation;Thần gió|Wind spirit',
  critter: 'Heo bay|Flying pig;Mèo trên mây|Cloud cat;Cún tai cánh|Flappy puppy;Thỏ bóng bay|Balloon bunny;Gấu trúc|Panda;Cánh cụt phản lực|Jet penguin;Vịt con|Duckling;Ếch đội ô|Umbrella frog;Cừu mây|Cloud sheep;Chuột khí cầu|Balloon hamster;Dơi con|Little bat;Sóc bay|Flying squirrel;Chim sẻ|Sparrow;Cáo tuyết|Snow fox;Chuột lang nước|Capybara;Voi tai bay|Flying elephant;Hạc giấy|Paper crane;Nai sao|Star deer;Bạch hổ|White tiger;Đầu lân|Lion dance head',
  sport: 'Bóng đá|Football;Bóng rổ|Basketball;Quả cầu lông|Shuttlecock;Găng đấm bốc|Boxing glove;Ván trượt|Skateboard;Bóng tennis|Tennis ball;Cúp vàng|Gold trophy;Huy chương vàng|Gold medal;Giày chạy có cánh|Winged sneaker;Ngọn đuốc Thế vận hội|Olympic torch',
  music: 'Đàn guitar|Guitar;Kèn trumpet|Trumpet;Trống|Drum;Nốt nhạc đôi|Twin notes;Đàn violin|Violin;Tai nghe|Headphones;Kèn saxophone|Saxophone;Đĩa than|Vinyl record;Micro vàng|Gold microphone;Đàn hạc|Harp',
  gem: 'Đồng xu vàng|Gold coin;Ngọc lục bảo|Emerald;Chiếc nhẫn|Ring;Chuỗi ngọc trai|Pearl necklace;Bản đồ kho báu|Treasure map;La bàn|Compass;Kim cương|Diamond;Vương miện|Crown;Đèn thần|Magic lamp;Quả cầu pha lê|Crystal ball',
  gadget: 'Bóng đèn|Light bulb;Máy ảnh|Camera;Điện thoại|Phone;Kính lúp|Magnifier;Đồng hồ cát|Hourglass;Tấm pin mặt trời|Solar panel;Kính thiên văn|Telescope;Máy bay không người lái|Drone;Sách phép thuật|Spell book;Cỗ máy thời gian|Time machine',
};
// trong mỗi nhóm xếp thường trước, rồi hiếm, cuối là huyền thoại; 5 nhóm đầu 7+3+2, 5 nhóm tiếp 13+5+2, 4 nhóm cuối 6+3+1
export const ITEMS = [], BY_ID = {};
for (const [g, , , , c = 7, r = 3] of GROUPS) NAMES[g].split(';').forEach((s, i) => {
  const [vi, en] = s.split('|'), it = { id: g + (i + 1), g, vi, en, tier: i < c ? 0 : i < c + r ? 1 : 2 };
  ITEMS.push(it); BY_ID[it.id] = it;
});
export const TIERS = [['Thường', 'Common'], ['Hiếm', 'Rare'], ['Huyền thoại', 'Legendary']];
export const PRICE = [[8, 30, 100], [40, 150, 500], [200, 700, 2500]]; // [hạng][số sao − 1]
export const priceOf = (k, s) => PRICE[BY_ID[k]?.tier]?.[s - 1] || 0;

export const SLOT_SEC = 15 * 60; // mỗi 15 phút dùng app thật là một lượt gieo
export const CAP = 12;           // tối đa mỗi ngày
// theo thời gian đã dùng trong ngày: 15–30 phút, 30–60, 1–2 giờ, 2–3 giờ, trên 3 giờ
export const RATES = [[85, 13, 1.8, 0.2], [83, 14.5, 2.2, 0.3], [80, 16.5, 3, 0.5], [77, 18.5, 3.7, 0.8], [75, 20, 4, 1]]; // không gì, thường, hiếm, huyền thoại
export const STARS = [[96, 3.8, 0.2], [94, 5.5, 0.5], [91, 8, 1], [88, 9.5, 2.5], [85, 11.5, 3.5]];
export const bracket = n => (n <= 1 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : n <= 11 ? 3 : 4);

export const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const pick = (r, table) => { let a = 0; for (let i = 0; i < table.length; i++) { a += table[i]; if (r < a) return i; } return table.length - 1; };
const unit = t => hash(t) / 4294967296 * 100;
function raw(seed, date, n) {
  const key = `${seed}|${date}|${n}`, tier = pick(unit('t' + key), RATES[bracket(n)]) - 1;
  if (tier < 0) return null;
  const pool = ITEMS.filter(i => i.tier === tier);
  return { k: pool[hash('k' + key) % pool.length].id, s: pick(unit('s' + key), STARS[bracket(n)]) + 1 };
}
// lượt thứ n trong ngày ra gì (null: không có gì). Cố định theo ngày nên hai máy ra như nhau và trần 12 luôn đúng.
export function roll(seed, date, n) {
  const hit = raw(seed, date, n); if (!hit) return null;
  let before = 0;
  for (let i = 1; i < n; i++) if (raw(seed, date, i)) before++;
  return before < CAP ? { ...hit, id: `${date}-${n}` } : null;
}

// ---------- sổ ----------
export const blank = () => ({ got: {}, made: {}, sold: {}, miss: {}, act: {} });
const early = (a, b) => (!a ? b : !b ? a : a[2] <= b[2] ? a : b);
export function merge(a, b) {
  const out = blank();
  for (const s of [a, b]) {
    if (!s) continue;
    for (const f of ['got', 'made']) for (const [id, v] of Object.entries(s[f] || {})) out[f][id] = early(out[f][id], v);
    for (const [id, t] of Object.entries(s.sold || {})) out.sold[id] = out.sold[id] ? Math.min(out.sold[id], t) : t;
    Object.assign(out.miss, s.miss || {});
    for (const [k, v] of Object.entries(s.act || {})) out.act[k] = Math.max(out.act[k] || 0, v);
  }
  return out;
}
// Tính ra các bản còn hợp lệ. Bản ghép chỉ tính khi cả ba bản nguồn còn nguyên (chưa bán, chưa bị ghép lần khác):
// hai máy lỡ cùng dùng một bản lúc mất mạng thì bản đã bán thắng, bản ghép sớm hơn thắng.
export function view(S) {
  const all = new Map(), used = new Set();
  for (const [id, [k, s, t]] of Object.entries(S.got || {})) if (BY_ID[k]) all.set(id, { id, k, s, t });
  const made = Object.entries(S.made || {}).sort((x, y) => x[1][2] - y[1][2] || (x[0] < y[0] ? -1 : 1));
  for (const [id, [k, s, t, ...from]] of made) {
    if (!BY_ID[k] || !from.every(f => all.has(f) && !used.has(f) && !S.sold?.[f])) continue;
    from.forEach(f => used.add(f));
    all.set(id, { id, k, s, t });
  }
  const owned = {}, sold = [];
  for (const c of all.values()) {
    if (used.has(c.id)) continue;
    if (S.sold?.[c.id]) sold.push(c); else (owned[c.k] ||= []).push(c);
  }
  for (const l of Object.values(owned)) l.sort((x, y) => y.s - x.s || x.t - y.t); // bản đầu là bản giữ (cao sao nhất)
  const seen = new Set([...all.values()].map(c => c.k));
  return { owned, sold, seen };
}
export const coinsOf = S => view(S).sold.reduce((n, c) => n + priceOf(c.k, c.s), 0);
export const spares = list => (list || []).slice(1); // bản thừa: mọi bản trừ bản giữ
export const fusable = (list, s) => s < 3 && (list || []).filter(c => c.s === s).length >= 3;

// AVION Points nhận ngay khi bắt: [hạng][số sao − 1]. Mỗi lần bắt (mã lần xuất hiện) chỉ nhận một lần, nên hai máy không nhân đôi.
export const AP = [[1, 2, 4], [3, 6, 12], [10, 20, 40]];
export const apOf = (k, s) => AP[BY_ID[k]?.tier]?.[s - 1] || 0;
