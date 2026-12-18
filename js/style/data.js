// Đồ trang trí hồ sơ và đồ mới của Lame (bản chốt 18/12/2026). Phần này THUẦN: danh mục và điều kiện, để bộ kiểm tra chạy được.
// Đồ cần có được ghi bằng mã món cửa hàng. Đạt ĐỦ điều kiện mới mua được bằng xu.
import { check as rareCheck } from '../rare/data.js';

// ngăn cửa hàng theo loại; deco: ô "đang dùng" (mỗi ô một món). Hoạt ảnh và tương tác: có bao nhiêu dùng bấy nhiêu.
export const CATS = {
  av: { sub: 'Avatar', en: 'Avatars', icon: '🙂', deco: 'av' },
  fr: { sub: 'Khung hồ sơ', en: 'Profile frames', icon: '🪟', deco: 'pfr' },
  bg: { sub: 'Nền hồ sơ', en: 'Profile backgrounds', icon: '🌄', deco: 'pbg' },
  idle: { sub: 'Hoạt ảnh Lame', en: 'Lame idle acts', icon: '🎪', deco: '' },
  aura: { sub: 'Hiệu ứng Lame', en: 'Lame auras', icon: '✨', deco: 'aura' },
  play: { sub: 'Tương tác Lame', en: 'Lame games', icon: '🤝', deco: '' },
  say: { sub: 'Khung thoại', en: 'Speech bubbles', icon: '💬', deco: 'say' },
};
export const STYLE_SUBS = Object.values(CATS).map(c => c.sub);

// bậc: c Thường, h Hiếm, t Huyền thoại
const PROFILE_H = { pct: [30, 30, 35, 40, 40, 45, 50, 55], days: [60, 90, 120, 120, 150, 180, 210, 250] };
const LAME = { price: [150, 180, 220, 260, 300, 340, 400, 450, 900, 1000, 1100, 1300, 3000, 4000], pct: [30, 40, 45, 55], days: [60, 120, 180, 250], tpct: [65, 80], tdays: [300, 500] };

// mỗi dòng: [khóa, tên Việt, tên Anh, [mã đồ cần], giá (bỏ trống với đồ Lame)]
const AV = [
  ['smile', 'Lame cười', 'Smiling Lame', ['sh-blush'], 150], ['cat', 'Lame mèo', 'Cat Lame', ['sh-catears'], 180], ['bunny', 'Lame thỏ', 'Bunny Lame', ['sh-bunny'], 200], ['chef', 'Lame đầu bếp', 'Chef Lame', ['sh-chef'], 220],
  ['pirate', 'Lame cướp biển', 'Pirate Lame', ['sh-pirate'], 240], ['detective', 'Lame thám tử', 'Detective Lame', ['sh-n-detective'], 260], ['dog', 'Cún con', 'Puppy', ['sh-dog'], 280], ['orange', 'Mèo cam', 'Orange cat', ['sh-cat'], 300],
  ['panda', 'Gấu trúc', 'Panda', ['sh-panda'], 320], ['owl', 'Cú mèo', 'Owl', ['sh-owl'], 340], ['milktea', 'Ly trà sữa', 'Milk tea', ['sh-bubbletea'], 370], ['plane', 'Máy bay giấy', 'Paper plane', ['sh-plane'], 400],
  ['pilot', 'Phi công', 'Pilot', ['sh-n-pilot', 'sh-camera'], 800], ['astro', 'Nhà du hành', 'Astronaut', ['sh-helmet', 'sh-astro'], 850], ['mage', 'Pháp sư', 'Mage', ['sh-wizard', 'sh-wand'], 900], ['samurai', 'Samurai', 'Samurai', ['sh-n-samue', 'sh-saber'], 950],
  ['ninja', 'Ninja', 'Ninja', ['sh-ninjasuit', 'sh-ninjamask'], 1000], ['fox', 'Cáo trắng', 'White fox', ['sh-n-foxmask', 'sh-fox'], 1100], ['brush', 'Thư pháp gia', 'Calligrapher', ['sh-n-brush', 'sh-n-aodai'], 1200], ['royal', 'Công chúa / hoàng tử', 'Royal', ['sh-tiara', 'sh-prince'], 1300],
  ['phoenix', 'Chim phượng sải cánh', 'Spread-winged phoenix', ['sh-r-pet6'], 3000], ['dragon', 'Rồng con phun chữ', 'Word-breathing dragon', ['sh-r-pet4'], 3500], ['whale', 'Cá voi mây', 'Cloud whale', ['sh-r-pet5'], 4000], ['nebula', 'Lame tinh vân', 'Nebula Lame', ['sh-r-suit6'], 4500],
];
const FR = [
  ['bamboo', 'Tre', 'Bamboo', ['sh-n-fr-bamboo'], 200], ['wood', 'Gỗ', 'Wood', ['sh-fr-wood'], 230], ['flower', 'Hoa', 'Flowers', ['sh-fr-heart'], 260], ['shell', 'Vỏ sò', 'Seashells', ['sh-n-shell'], 290],
  ['ticket', 'Vé máy bay', 'Boarding pass', ['sh-n-fr-ticket'], 320], ['candy', 'Kẹo', 'Candy', ['sh-fr-candy'], 350], ['autumn', 'Lá thu', 'Autumn leaves', ['sh-n-fr-bronze'], 400], ['star', 'Sao', 'Stars', ['sh-fr-star'], 450],
  ['wave', 'Sóng biển', 'Ocean waves', ['sh-n-fr-ocean', 'sh-swimring'], 900], ['lantern', 'Đèn lồng', 'Lanterns', ['sh-lantern', 'sh-fr-gold'], 1000], ['ice', 'Băng tuyết', 'Ice', ['sh-fr-ice', 'sh-n-beanie'], 1100], ['neon', 'Neon', 'Neon', ['sh-fr-neon', 'sh-n-pixelshades'], 1200], ['jade', 'Ngọc', 'Jade', ['sh-n-fr-emerald', 'sh-n-tiara2'], 1400],
  ['dragon', 'Rồng cuộn', 'Coiling dragon', ['sh-r-frm5'], 3000], ['phoenix', 'Phượng hoàng', 'Phoenix', ['sh-r-tail3'], 4000], ['galaxy', 'Ngân hà', 'Galaxy', ['sh-r-frm4'], 4500],
];
const BG = [
  ['meadow', 'Đồng cỏ sáng', 'Bright meadow', ['sh-th-grass'], 300], ['rain', 'Mưa đêm', 'Night rain', ['sh-n-th-rain'], 320], ['snow', 'Tuyết trắng', 'White snow', ['sh-th-snow'], 350], ['sakura', 'Hoa anh đào', 'Sakura', ['sh-th-sakura'], 380],
  ['maple', 'Lá phong', 'Maple', ['sh-n-th-maple'], 400], ['sunset', 'Hoàng hôn', 'Sunset', ['sh-th-sunset'], 430], ['stars', 'Trời sao', 'Starry sky', ['sh-th-star'], 460], ['lavender', 'Oải hương', 'Lavender', ['sh-n-th-lavender'], 500],
  ['ocean', 'Đại dương', 'Ocean', ['sh-th-ocean', 'sh-flippers'], 1000], ['city', 'Thành phố đêm', 'Night city', ['sh-th-city', 'sh-glowshoes'], 1100], ['lava', 'Dung nham', 'Lava', ['sh-th-lava', 'sh-n-fr-lava'], 1250], ['festival', 'Hội đèn lồng', 'Lantern festival', ['sh-n-th-lantern', 'sh-n-aodai'], 1350], ['aurora', 'Cực quang', 'Aurora', ['sh-n-th-aurora', 'sh-n-fr-aurora'], 1500],
  ['islands', 'Đảo mây trôi', 'Floating isles', ['sh-r-bg6'], 3500], ['wish', 'Biển sao ước', 'Wishing sea', ['sh-sk-r6'], 4000], ['dock', 'Bến tàu vũ trụ', 'Space dock', ['sh-r-bg4'], 5000],
];
const IDLE = [
  ['yawn', 'Ngáp dài', 'Big yawn', ['sh-n-sleepmask']], ['whistle', 'Huýt sáo', 'Whistling', ['sh-n-flute']], ['munch', 'Nhai bánh', 'Snacking', ['sh-donut']], ['yoyo', 'Chơi yo-yo', 'Yo-yo', ['sh-yoyo']],
  ['gum', 'Thổi bóng kẹo', 'Bubble gum', ['sh-n-bubblegum']], ['peek', 'Đọc lén', 'Sneaky reading', ['sh-nerd']], ['gym', 'Tập thể dục', 'Workout', ['sh-track']], ['pup', 'Nghịch cún', 'Playing with a puppy', ['sh-dog']],
  ['fishing', 'Câu cá trên mép màn hình', 'Edge fishing', ['sh-n-otter']], ['paper', 'Gấp và phóng máy bay giấy', 'Paper planes', ['sh-plane']], ['teatime', 'Pha trà ngồi thưởng', 'Tea time', ['sh-n-teapot']], ['stargaze', 'Ngắm sao bằng ống nhòm', 'Stargazing', ['sh-telescope']],
  ['circus', 'Gánh xiếc mini', 'Mini circus', ['sh-r-hand4']], ['camp', 'Cắm trại theo giờ', 'Campsite', ['sh-r-pet2']],
];
const AURA = [
  ['leaves', 'Lá bay', 'Drifting leaves', ['sh-n-sprout']], ['bubbles', 'Bong bóng nhỏ', 'Little bubbles', ['sh-duckie']], ['notes', 'Nốt nhạc', 'Music notes', ['sh-n-mic']], ['hearts', 'Tim nhỏ', 'Tiny hearts', ['sh-heartglasses']],
  ['sparkle', 'Sao lấp lánh', 'Sparkles', ['sh-sparkles']], ['petals', 'Cánh hoa', 'Petals', ['sh-daisy']], ['flakes', 'Bụi tuyết', 'Snow dust', ['sh-n-beanie']], ['fireflies', 'Đom đóm', 'Fireflies', ['sh-lantern']],
  ['butterfly', 'Bướm lượn', 'Butterflies', ['sh-n-butterfly']], ['trail', 'Vệt cầu vồng', 'Rainbow trail', ['sh-rainbowshoes']], ['flame', 'Lửa dưới chân', 'Foot flames', ['sh-n-fireshoes']], ['frost', 'Vòng băng xoay', 'Frost ring', ['sh-n-icecrown']],
  ['words', 'Đom đóm xếp chữ', 'Firefly letters', ['sh-r-hat5']], ['milkyway', 'Dải ngân hà', 'Milky way', ['sh-r-hand5']],
];
const PLAY = [
  ['pat', 'Vuốt đầu', 'Head pat', ['sh-catears']], ['highfive', 'Đập tay', 'High five', ['sh-n-pixelshades']], ['tickle', 'Cù lét', 'Tickle', ['sh-n-beard']], ['feed', 'Cho ăn bánh', 'Feed a cake', ['sh-cupcake']],
  ['catch', 'Ném bóng cho Lame đỡ', 'Play catch', ['sh-balloon']], ['drag', 'Bế Lame đi chỗ khác', 'Carry Lame', ['sh-swimring']], ['umbrella', 'Che ô khi mưa', 'Umbrella', ['sh-umbrella']], ['photo', 'Chụp ảnh tạo dáng', 'Photo pose', ['sh-camera']],
  ['rps', 'Oẳn tù tì', 'Rock paper scissors', ['sh-wand']], ['hide', 'Trốn tìm', 'Hide and seek', ['sh-ninjamask']], ['drum', 'Đánh trống theo nhịp', 'Drum beat', ['sh-n-drum']], ['fortune', 'Bói bài vui', 'Daily fortune', ['sh-n-crystal']],
  ['fly', 'Cưỡi Lame bay', 'Fly with Lame', ['sh-r-tail6']], ['duet', 'Song ca', 'Duet', ['sh-r-hand3']],
];
const SAY = [
  ['paper', 'Khung giấy kẻ', 'Lined paper', ['sh-nerd']], ['cloud', 'Khung mây', 'Cloud', ['sh-n-cloudhat']], ['heart', 'Khung trái tim', 'Hearts', ['sh-fr-heart']], ['wood', 'Khung gỗ', 'Wood', ['sh-fr-wood']],
  ['leaf', 'Khung lá', 'Leaves', ['sh-fr-leaf']], ['ticket', 'Khung vé tàu', 'Ticket', ['sh-n-fr-ticket']], ['candy', 'Khung kẹo', 'Candy', ['sh-fr-candy']], ['bamboo', 'Khung trúc', 'Bamboo', ['sh-n-fr-bamboo']],
  ['wave', 'Khung sóng vỗ', 'Waves', ['sh-n-fr-ocean']], ['neon', 'Khung đèn neon', 'Neon', ['sh-fr-neon']], ['star', 'Khung sao bay', 'Flying stars', ['sh-fr-star']], ['ice', 'Khung băng tan', 'Melting ice', ['sh-fr-ice']],
  ['dragon', 'Khung rồng', 'Dragon', ['sh-r-frm3']], ['scroll', 'Khung cuộn thư', 'Scroll', ['sh-r-frm6']],
];

// mở thêm trong HOME khi SỞ HỮU khung / nền (đợt 3)
export const HOME_FR = {
  bamboo: 'hàng tre sau vườn', wood: 'hàng rào gỗ mới', flower: 'luống hoa trước nhà', shell: 'ao nhỏ', ticket: 'hộp thư máy bay', candy: 'đường lát kẹo', autumn: 'cây phong', star: 'đèn dây trên mái',
  wave: 'bãi cát cạnh vườn', lantern: 'phố đèn lồng', ice: 'góc người tuyết', neon: 'biển hiệu neon', jade: 'cổng đá cổ',
  dragon: 'sự kiện Ngày rồng ghé vườn', phoenix: 'sự kiện Đêm lửa phượng', galaxy: 'sự kiện Chợ sao rơi',
};
export const HOME_BG = {
  meadow: 'nắng có bướm', rain: 'mưa to, vũng nước', snow: 'tuyết rơi', sakura: 'gió cánh hoa', maple: 'gió lá thu', sunset: 'hoàng hôn cam', stars: 'đêm nhiều sao', lavender: 'sương sớm',
  ocean: 'mưa bóng mây kèm cầu vồng', city: 'đêm pháo hoa', lava: 'chiều nắng đỏ', festival: 'đèn trời bay', aurora: 'cực quang',
  islands: 'sự kiện Lễ hội khí cầu', wish: 'sự kiện Đêm ước nguyện', dock: 'sự kiện Tàu vũ trụ ghé phố',
};

function build() {
  const out = [];
  const push = (cat, i, [key, vi, en, need], tier, price, reqs) => out.push({ id: `sh-st-${cat}-${key}`, cat, key, sub: CATS[cat].sub, deco: CATS[cat].deco, tier, vi, en, need, price,
    reqs: [...need.map(id => ({ k: 'item', v: 1, id })), ...reqs] });
  // hồ sơ: Thường chỉ cần đồ; Hiếm thêm % đồ thường và ngày học; Huyền thoại 65–80 % và 300–600 ngày
  const profile = (cat, list, nc, nh, tdays, tpct) => list.forEach((row, i) => {
    const tier = i < nc ? 'c' : i < nc + nh ? 'h' : 't', k = tier === 'h' ? i - nc : i - nc - nh;
    const reqs = tier === 'c' ? [] : tier === 'h' ? [{ k: 'common', v: PROFILE_H.pct[k], from: row[3][0] }, { k: 'days', v: PROFILE_H.days[k] }] : [{ k: 'common', v: tpct[k], from: row[3][0] }, { k: 'days', v: tdays[k] }];
    push(cat, i, row, tier, row[4], reqs);
  });
  profile('av', AV, 12, 8, [300, 450, 550, 600], [65, 70, 75, 80]);
  profile('fr', FR, 8, 5, [300, 450, 600], [65, 72, 80]);
  profile('bg', BG, 8, 5, [300, 450, 600], [65, 72, 80]);
  for (const [cat, list] of [['idle', IDLE], ['aura', AURA], ['play', PLAY], ['say', SAY]]) list.forEach((row, i) => {
    const tier = i < 8 ? 'c' : i < 12 ? 'h' : 't', k = tier === 'h' ? i - 8 : i - 12;
    const reqs = tier === 'c' ? [] : tier === 'h' ? [{ k: 'common', v: LAME.pct[k], from: row[3][0] }, { k: 'days', v: LAME.days[k] }] : [{ k: 'common', v: LAME.tpct[k], from: row[3][0] }, { k: 'days', v: LAME.tdays[k] }];
    push(cat, i, row, tier, LAME.price[i], reqs);
  });
  return out;
}
export const STYLE = build();
export const BY_ID = Object.fromEntries(STYLE.map(x => [x.id, x]));
export const isStyle = id => !!id && Object.prototype.hasOwnProperty.call(BY_ID, id);
export const ownedOf = (ids, cat) => ids.filter(id => BY_ID[id]?.cat === cat).map(id => BY_ID[id].key);

// st: như rare/data.js check, thêm has(id). subOf(mã) trả ngăn của món (để tính % đồ thường cùng ngăn).
export function check(it, st, subOf) {
  return it.reqs.map(r => (r.k === 'item' ? { k: 'item', id: r.id, have: st.has(r.id) ? 1 : 0, need: 1, ok: !!st.has(r.id), pct: 0 }
    : { ...rareCheck({ reqs: [r.k === 'common' ? { ...r, sub: subOf(r.from) } : r] }, st)[0], sub: r.k === 'common' ? subOf(r.from) : '' }));
}
export const eligible = (it, st, subOf) => check(it, st, subOf).every(r => r.ok);
