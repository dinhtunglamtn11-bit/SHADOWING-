// AQUA: điều kiện mua 70 loài Lạ và Hiếm (ngoài xu). Gán ngẫu nhiên một lần rồi cố định; đừng sinh lại, người chơi đã thấy bảng này.
// t: card = thẻ Passport · stamp = dấu hạng một nước (1 Đồng, 2 Bạc) · lame = đồ Cửa hàng của Lame · fish = cá đang ở trong đúng bể định thả · decor = trang trí đang đặt trong bể đó
export const CONDS = {
  clown: [{"t":"decor","id":"weed","name":"Bèo"}],
  bluetang: [{"t":"lame","id":"sh-fangs","name":"Răng nanh ma cà rồng"}],
  butterfly: [{"t":"fish","id":"gourami","name":"Cá sặc gấm"}],
  damsel: [{"t":"lame","id":"sh-saber","name":"Kiếm ánh sáng"}],
  goby: [{"t":"decor","id":"bigshell","name":"Vỏ sò lớn"}],
  parrot: [{"t":"lame","id":"sh-n-flipflop","name":"Dép tông biển"}],
  squirrel: [{"t":"card","id":"jishin","name":"Động đất"}],
  puffer: [{"t":"card","id":"komainu","name":"Komainu"},{"t":"lame","id":"sh-n-sushi","name":"Đĩa sushi"}],
  boxfish: [{"t":"decor","id":"glowworm","name":"Đom đóm nước"}],
  seahorse: [{"t":"lame","id":"sh-icecream","name":"Kem ốc quế"},{"t":"decor","id":"quartz","name":"Thạch anh"}],
  discus: [{"t":"fish","id":"rainbowfish","name":"Cá cầu vồng"},{"t":"decor","id":"glowalgae","name":"Tảo phát sáng"}],
  flowerhorn: [{"t":"card","id":"gion","name":"Gion Matsuri (Kyoto, tháng 7)"},{"t":"fish","id":"ricefish","name":"Cá trâm"}],
  koikh: [{"t":"card","id":"nai","name":"Nai ở Nara"},{"t":"lame","id":"sh-flippers","name":"Chân vịt lặn biển"}],
  koiyellow: [{"t":"lame","id":"sh-n-sporty","name":"Áo đấu số 10"},{"t":"decor","id":"amethyst","name":"Pha lê tím"}],
  flounder: [{"t":"card","id":"kyushu","name":"Kyushu"}],
  flying: [{"t":"card","id":"furisode","name":"Furisode"}],
  starfish: [{"t":"lame","id":"sh-bowbelt","name":"Nơ thắt eo"}],
  seaurchin: [{"t":"fish","id":"ali","name":"Cá ali"}],
  babyocto: [{"t":"fish","id":"oranda","name":"Cá vàng đầu lân"}],
  inksquid: [{"t":"fish","id":"ram","name":"Cá phượng hoàng"}],
  lobster: [{"t":"lame","id":"sh-n-turban","name":"Khăn xếp"},{"t":"fish","id":"molly","name":"Cá bình tích"}],
  hermit: [{"t":"lame","id":"sh-starbelt","name":"Thắt lưng ngôi sao"}],
  lionfish: [{"t":"lame","id":"sh-3dglasses","name":"Kính 3D"},{"t":"fish","id":"tadpole","name":"Nòng nọc"}],
  mudskipper: [{"t":"fish","id":"crab","name":"Cua cảnh"}],
  bichir: [{"t":"lame","id":"sh-n-sakura","name":"Kẹp tóc anh đào"}],
  axolotl: [{"t":"card","id":"wagashi","name":"Wagashi"},{"t":"lame","id":"sh-n-rocketmodel","name":"Mô hình tên lửa"}],
  horseshoe: [{"t":"stamp","cc":"jp","tier":1,"name":"Nhật Bản"}],
  swampeel: [{"t":"lame","id":"sh-n-turban","name":"Khăn xếp"}],
  grouper: [{"t":"card","id":"tsukimi","name":"Tsukimi dango"},{"t":"lame","id":"sh-sailor","name":"Mũ thủy thủ"}],
  snapper: [{"t":"decor","id":"bigshell","name":"Vỏ sò lớn"}],
  mackerel: [{"t":"lame","id":"sh-n-fireshoes","name":"Giày bốc lửa"}],
  needle: [{"t":"card","id":"arashiyama","name":"Rừng tre Arashiyama (Kyoto)"}],
  picasso: [{"t":"card","id":"shogatsu","name":"Shogatsu (Tết)"},{"t":"decor","id":"driftwood","name":"Lũa gỗ"}],
  wrasse: [{"t":"stamp","cc":"jp","tier":1,"name":"Nhật Bản"}],
  stonefish: [{"t":"card","id":"kanto","name":"Tokyo và vùng Kanto"}],
  seaslug: [{"t":"card","id":"ise","name":"Đền Ise (Ise Jingu)"}],
  cucumber: [{"t":"lame","id":"sh-blush","name":"Má hồng dán"}],
  pistol: [{"t":"fish","id":"redcrab","name":"Cua đỏ"}],
  mantis: [{"t":"card","id":"hupmi","name":"Húp mì thành tiếng"},{"t":"fish","id":"bumblegoby","name":"Cá bống vàng"}],
  basketstar: [{"t":"decor","id":"jar","name":"Chum sành"}],
  redarowana: [{"t":"card","id":"kamakura","name":"Thời Kamakura (khoảng 1185–1333)"},{"t":"stamp","cc":"vn","tier":2,"name":"Việt Nam"},{"t":"lame","id":"sh-pumpkin","name":"Mũ bí ngô"},{"t":"fish","id":"gar","name":"Cá sấu hỏa tiễn"},{"t":"decor","id":"cave","name":"Hang đá"}],
  whitearowana: [{"t":"card","id":"kyogen","name":"Kyogen"},{"t":"stamp","cc":"cn","tier":2,"name":"Trung Quốc"},{"t":"lame","id":"sh-dog","name":"Cún nâu"},{"t":"fish","id":"flowerhorn","name":"Cá la hán"},{"t":"decor","id":"pearl","name":"Ngọc trai"}],
  stingray: [{"t":"card","id":"karaoke","name":"Karaoke"},{"t":"lame","id":"sh-n-trident","name":"Đinh ba thủy thần"},{"t":"fish","id":"hermit","name":"Cua ẩn sĩ"}],
  bluespot: [{"t":"card","id":"chanoyu","name":"Trà đạo (chanoyu)"},{"t":"stamp","cc":"kr","tier":2,"name":"Hàn Quốc"},{"t":"lame","id":"sh-n-blackcat","name":"Mèo mun"},{"t":"fish","id":"cucumber","name":"Hải sâm"},{"t":"decor","id":"arch","name":"Vòm đá"}],
  moonjelly: [{"t":"card","id":"game","name":"Trò chơi điện tử"},{"t":"stamp","cc":"kr","tier":1,"name":"Hàn Quốc"},{"t":"lame","id":"sh-n-panda","name":"Bộ đồ gấu trúc"}],
  firejelly: [{"t":"card","id":"himeji","name":"Lâu đài Himeji"},{"t":"lame","id":"sh-bunny","name":"Tai thỏ"},{"t":"decor","id":"anemone","name":"Hải quỳ"}],
  seaturtle: [{"t":"card","id":"kakigori","name":"Đá bào (kakigori)"},{"t":"lame","id":"sh-n-iceshoes","name":"Giày pha lê băng"},{"t":"fish","id":"inksquid","name":"Mực ống"},{"t":"decor","id":"wreck","name":"Tàu đắm"}],
  leafydragon: [{"t":"card","id":"fushimi","name":"Đền Fushimi Inari (Kyoto)"},{"t":"stamp","cc":"jp","tier":1,"name":"Nhật Bản"},{"t":"fish","id":"lobster","name":"Tôm hùm"},{"t":"decor","id":"quartz","name":"Thạch anh"}],
  emperor: [{"t":"card","id":"manga","name":"Manga"},{"t":"stamp","cc":"jp","tier":1,"name":"Nhật Bản"},{"t":"lame","id":"sh-n-parrot","name":"Vẹt sặc sỡ"},{"t":"fish","id":"snapper","name":"Cá hồng biển"}],
  eeleel: [{"t":"card","id":"fushimi","name":"Đền Fushimi Inari (Kyoto)"},{"t":"lame","id":"sh-n-hourglass","name":"Đồng hồ cát"},{"t":"decor","id":"arch","name":"Vòm đá"}],
  babyshark: [{"t":"card","id":"origami","name":"Origami"},{"t":"lame","id":"sh-hardhat","name":"Mũ bảo hộ"},{"t":"fish","id":"mackerel","name":"Cá thu con"},{"t":"decor","id":"cannon","name":"Đại bác"}],
  hammerhead: [{"t":"card","id":"haiku","name":"Haiku"},{"t":"stamp","cc":"vn","tier":1,"name":"Việt Nam"},{"t":"lame","id":"sh-n-skis","name":"Ván trượt tuyết"},{"t":"fish","id":"inksquid","name":"Mực ống"}],
  sunfishm: [{"t":"card","id":"happi","name":"Haori và happi"},{"t":"stamp","cc":"cn","tier":1,"name":"Trung Quốc"},{"t":"lame","id":"sh-wings","name":"Đôi cánh nhỏ"},{"t":"fish","id":"flying","name":"Cá chuồn"}],
  lantern: [{"t":"card","id":"anime","name":"Anime"},{"t":"stamp","cc":"cn","tier":2,"name":"Trung Quốc"},{"t":"lame","id":"sh-dog","name":"Cún nâu"},{"t":"fish","id":"inksquid","name":"Mực ống"},{"t":"decor","id":"gatesign","name":"Biển cửa ra"}],
  cuttle: [{"t":"stamp","cc":"vn","tier":1,"name":"Việt Nam"},{"t":"lame","id":"sh-tutu","name":"Váy ba lê tutu"},{"t":"decor","id":"diver","name":"Thợ lặn"}],
  nautilus: [{"t":"stamp","cc":"kr","tier":1,"name":"Hàn Quốc"},{"t":"lame","id":"sh-n-pilot","name":"Đồng phục phi công"},{"t":"decor","id":"pineapple","name":"Nhà quả dứa"}],
  piranha: [{"t":"card","id":"okinawa","name":"Okinawa"},{"t":"lame","id":"sh-fox","name":"Cáo đỏ"},{"t":"fish","id":"discus","name":"Cá dĩa"}],
  babydolphin: [{"t":"stamp","cc":"kr","tier":1,"name":"Hàn Quốc"},{"t":"lame","id":"sh-n-farmer","name":"Áo bà ba"},{"t":"fish","id":"mackerel","name":"Cá thu con"},{"t":"decor","id":"helm","name":"Bánh lái"}],
  otter: [{"t":"card","id":"meishi","name":"Meishi (danh thiếp)"},{"t":"stamp","cc":"vn","tier":1,"name":"Việt Nam"},{"t":"lame","id":"sh-flippers","name":"Chân vịt lặn biển"},{"t":"decor","id":"quartz","name":"Thạch anh"}],
  spidercrab: [{"t":"card","id":"kyushu","name":"Kyushu"},{"t":"stamp","cc":"cn","tier":1,"name":"Trung Quốc"},{"t":"fish","id":"babyocto","name":"Bạch tuộc con"}],
  arapaima: [{"t":"stamp","cc":"cn","tier":1,"name":"Trung Quốc"},{"t":"lame","id":"sh-n-springs","name":"Giày lò xo"},{"t":"fish","id":"bichir","name":"Cá khủng long"},{"t":"decor","id":"volcano","name":"Núi lửa"}],
  gar: [{"t":"stamp","cc":"kr","tier":1,"name":"Hàn Quốc"},{"t":"fish","id":"bichir","name":"Cá khủng long"},{"t":"decor","id":"quartz","name":"Thạch anh"}],
  ribboneel: [{"t":"card","id":"game","name":"Trò chơi điện tử"},{"t":"lame","id":"sh-glowshoes","name":"Giày phát sáng"},{"t":"fish","id":"pistol","name":"Tôm gõ mõ"}],
  lungfish: [{"t":"card","id":"tezuka","name":"Osamu Tezuka"},{"t":"lame","id":"sh-n-mooncake","name":"Bé bánh trung thu"},{"t":"decor","id":"drum","name":"Trống đồng"}],
  blueocto: [{"t":"card","id":"takoyaki","name":"Takoyaki"},{"t":"stamp","cc":"vn","tier":1,"name":"Việt Nam"},{"t":"lame","id":"sh-n-tamate","name":"Mũ nghệ nhân lông chim"},{"t":"fish","id":"picasso","name":"Cá bò picasso"}],
  elecray: [{"t":"card","id":"akita","name":"Chó Akita"},{"t":"stamp","cc":"kr","tier":1,"name":"Hàn Quốc"},{"t":"lame","id":"sh-pig","name":"Heo hồng"}],
  leopardshark: [{"t":"card","id":"furisode","name":"Furisode"},{"t":"stamp","cc":"kr","tier":1,"name":"Hàn Quốc"},{"t":"lame","id":"sh-saber","name":"Kiếm ánh sáng"}],
  fireflysquid: [{"t":"card","id":"happi","name":"Haori và happi"},{"t":"lame","id":"sh-n-koala","name":"Gấu túi koala"},{"t":"decor","id":"driftwood","name":"Lũa gỗ"}],
  boxjelly: [{"t":"card","id":"akita","name":"Chó Akita"},{"t":"stamp","cc":"vn","tier":2,"name":"Việt Nam"},{"t":"lame","id":"sh-ghostsheet","name":"Áo choàng ma trắng"},{"t":"fish","id":"ribboneel","name":"Chình ruy băng"},{"t":"decor","id":"redcoral","name":"San hô đỏ"}],
  moray: [{"t":"card","id":"okonomiyaki","name":"Okonomiyaki"},{"t":"stamp","cc":"cn","tier":2,"name":"Trung Quốc"},{"t":"lame","id":"sh-n-cape","name":"Áo choàng sau lưng"},{"t":"fish","id":"mantis","name":"Tôm bọ ngựa"},{"t":"decor","id":"quartz","name":"Thạch anh"}],
};

// ---------- đợt thêm 18/12 ----------
const L = (id, name) => ({ t: 'lame', id, name }), Fh = (id, name) => ({ t: 'fish', id, name }), D = (id, name) => ({ t: 'decor', id, name });
const H = (g, n, name) => ({ t: 'tier', g, n, name }); // có n món từ bậc Hiếm trở lên (g: ngăn, '' = bất kỳ)
Object.assign(CONDS, {
  thanhngoc: [L('sh-n-tiara2', 'Mấn đính ngọc')], culi: [L('sh-bandana', 'Khăn rằn')], saclua: [L('sh-n-flame', 'Tóc lửa')], hoadiem: [L('sh-n-maplamp', 'Đèn dầu thám hiểm')], nganha: [L('sh-fx-stars', 'Mưa sao')],
  matxanh: [L('sh-sunnies', 'Kính râm tròn')], noctiny: [L('sh-duckie', 'Vịt cao su')], tepxanh: [L('sh-n-sprout', 'Mầm cây trên đầu')], ocsung: [L('sh-antlers', 'Sừng nai')], tybabuom: [L('sh-n-butterfly', 'Cánh bướm')],
  kimngot: [L('sh-n-pencil', 'Bút chì khổng lồ')], hongngoc: [L('sh-n-fr-ruby', 'Khung hồng ngọc')], chuotlun: [L('sh-n-mouse', 'Chuột nhắt')], rodong: [L('sh-n-conical', 'Nón lá')], loccon: [L('sh-n-farmer', 'Áo bà ba')],
  nevang: [L('sh-n-hawaii', 'Áo hoa nghỉ mát'), Fh('bluetang', 'Cá đuôi gai xanh')], ngualun: [L('sh-n-monocleg', 'Kính lúp soi chữ'), Fh('seahorse', 'Cá ngựa')], thientl: [L('sh-n-angel', 'Áo thiên thần'), D('redcoral', 'San hô đỏ')],
  mandarin: [L('sh-n-qipao', 'Sườn xám ngọc'), Fh('damsel', 'Cá thia')], tepdon: [L('sh-lab', 'Áo choàng phòng thí nghiệm'), D('anemone', 'Hải quỳ')], bongco: [L('sh-flag', 'Cờ nhỏ'), Fh('goby', 'Cá bống')],
  momong: [L('sh-n-flute', 'Sáo trúc'), D('spoonweed', 'Cỏ thìa')], canhim: [L('sh-viking', 'Mũ chiến binh Viking'), Fh('puffer', 'Cá nóc')], luoibua: [L('sh-toolbelt', 'Đai dụng cụ'), D('barrel', 'Thùng gỗ')],
  octien: [L('sh-fx-coins', 'Mưa xu vàng'), D('bigshell', 'Vỏ sò lớn')], saoxanh: [L('sh-n-medal', 'Huy chương vàng'), Fh('starfish', 'Sao biển')], suanguoc: [L('sh-pajamas', 'Bộ đồ ngủ ngôi sao'), D('glowlamp', 'Đèn xanh')],
  duoio: [H('say', 1, 'khung thoại'), Fh('stingray', 'Cá đuối'), D('arch', 'Vòm đá')], mapthamr: [L('sh-explorer', 'Đồ thám hiểm'), Fh('leopardshark', 'Cá mập mèo'), D('driftwood', 'Lũa gỗ')],
  rangnanh: [L('sh-fangs', 'Răng nanh ma cà rồng'), H('av', 1, 'avatar'), Fh('lantern', 'Cá lồng đèn')], riusau: [L('sh-n-maplamp', 'Đèn dầu thám hiểm'), Fh('fireflysquid', 'Mực đom đóm'), D('uvlamp', 'Đèn tím')],
  caco: [H('bg', 1, 'nền hồ sơ'), Fh('needle', 'Cá kìm'), D('helm', 'Bánh lái')], suabom: [L('sh-lion', 'Sư tử con'), Fh('firejelly', 'Sứa lửa'), D('amethyst', 'Pha lê tím')],
  movit: [L('sh-duckslip', 'Dép vịt vàng'), H('fr', 1, 'khung hồ sơ'), Fh('arapaima', 'Cá hải tượng')], mucvoi: [H('idle', 1, 'hoạt ảnh Lame'), Fh('cuttle', 'Mực nang'), D('wreck', 'Tàu đắm')],
  daugu: [L('sh-n-graduategold', 'Mũ tiến sĩ viền vàng'), Fh('grouper', 'Cá mú'), D('cave', 'Hang đá')],
});

// Trang trí: 40 món mới có điều kiện riêng
export const DECOR_CONDS = {
  hermitshell: [L('sh-snail', 'Ốc sên')], oldcoin: [L('sh-fx-coins', 'Mưa xu vàng')], drystar: [L('sh-sandals', 'Xăng đan')], rustkey: [L('sh-toolbelt', 'Đai dụng cụ')], bottlemsg: [L('sh-plane', 'Máy bay giấy')],
  redshroom: [L('sh-mushroom', 'Mũ nấm')], teapotsunk: [L('sh-n-teapot', 'Ấm trà gốm')], paperlantern: [L('sh-lantern', 'Đèn lồng giấy')], oldboot: [L('sh-n-sneakerred', 'Giày thể thao đỏ')], rubberduck: [L('sh-duckie', 'Vịt cao su')],
  watercactus: [L('sh-n-cactus', 'Chậu xương rồng')], wooddrum: [L('sh-n-drum', 'Trống cơm')], stonexylo: [L('sh-guitar', 'Đàn guitar')], oldshield: [L('sh-shield', 'Khiên hiệp sĩ')], sunkglass: [L('sh-n-hourglass', 'Đồng hồ cát')], mossglobe: [L('sh-globe', 'Quả địa cầu')],
  minitorii: [L('sh-n-clogs', 'Guốc mộc Hà Lan')], watermill: [L('sh-n-conical', 'Nón lá')], fallenlog: [L('sh-cattail', 'Đuôi mèo')], brokencolumn: [L('sh-n-laurel', 'Vòng nguyệt quế')], sunkbike: [L('sh-n-skateboard', 'Ván trượt')], phonebooth: [L('sh-headphones', 'Tai nghe')],
  musicbox: [L('sh-n-mic', 'Micro ca hát'), L('sh-n-fx-music', 'Mưa nốt nhạc'), Fh('betta', 'Cá chọi')], oldmirror: [L('sh-n-roundgold', 'Kính gọng vàng tròn'), L('sh-n-fr-silver', 'Khung bạc'), Fh('angel', 'Cá thần tiên')],
  buddha: [L('sh-n-lotusfeet', 'Đài sen dưới chân'), L('sh-n-lotus', 'Hoa sen cài tóc'), Fh('carp', 'Cá chép')], glowreef: [L('sh-glowshoes', 'Giày phát sáng'), L('sh-fr-leaf', 'Khung lá xanh'), Fh('clown', 'Cá hề')],
  crystalarch: [L('sh-n-crystal', 'Quả cầu pha lê'), L('sh-fr-ice', 'Khung băng'), Fh('diamond', 'Cá kim cương')], octopusden: [L('sh-n-octocap', 'Bạch tuộc đội đầu'), L('sh-octopus', 'Bạch tuộc tím'), Fh('babyocto', 'Bạch tuộc con')],
  ferriswheel: [L('sh-propeller', 'Mũ chong chóng'), L('sh-yoyo', 'Yo-yo'), Fh('neon', 'Cá neon')], stonehead: [L('sh-n-sombrero', 'Mũ rộng vành Mexico'), L('sh-n-hero', 'Mặt nạ hiệp sĩ đêm'), Fh('oranda', 'Cá vàng đầu lân')],
  submarine: [L('sh-snorkel', 'Kính lặn'), L('sh-robot', 'Rô-bốt nhỏ'), Fh('swordtail', 'Cá đuôi kiếm')], sunkballoon: [L('sh-balloon', 'Bóng bay đỏ'), L('sh-kite', 'Diều giấy'), Fh('guppy', 'Cá bảy màu')],
  locomotive: [L('sh-n-fr-ticket', 'Khung vé tàu'), L('sh-n-sporty', 'Áo đấu số 10'), Fh('catfish', 'Cá trê con')], dinobones: [L('sh-dino', 'Bộ đồ khủng long'), L('sh-n-dragontail', 'Đuôi rồng'), Fh('bichir', 'Cá khủng long')],
};
// 6 món Huyền thoại: 1 đồ Hiếm + 1 khung hoặc nền hồ sơ + bể đủ cấp
const LEG = lv => [H('', 1, 'đồ cửa hàng'), { t: 'prof' }, { t: 'lv', v: lv }];
Object.assign(DECOR_CONDS, { dragonpalace: LEG(14), lifecoral: LEG(12), oceanhourglass: LEG(11), godclam: LEG(13), oldlighthouse: LEG(10), whalebones: LEG(16) });
// món cũ chưa mua: Nhỏ, Vừa cần 1 đồ; Lớn, Xịn cần 2 đồ và 1 loài cá. Chia xoay vòng theo thứ tự món, đừng đổi thứ tự hai bảng này.
const POOL = [L('sh-duckie', 'Vịt cao su'), L('sh-sandals', 'Xăng đan'), L('sh-plane', 'Máy bay giấy'), L('sh-mushroom', 'Mũ nấm'), L('sh-n-teapot', 'Ấm trà gốm'), L('sh-lantern', 'Đèn lồng giấy'), L('sh-n-cactus', 'Chậu xương rồng'), L('sh-n-drum', 'Trống cơm'),
  L('sh-guitar', 'Đàn guitar'), L('sh-shield', 'Khiên hiệp sĩ'), L('sh-globe', 'Quả địa cầu'), L('sh-cattail', 'Đuôi mèo'), L('sh-headphones', 'Tai nghe'), L('sh-yoyo', 'Yo-yo'), L('sh-kite', 'Diều giấy'), L('sh-flag', 'Cờ nhỏ'), L('sh-bandana', 'Khăn rằn'), L('sh-sunnies', 'Kính râm tròn'), L('sh-snail', 'Ốc sên')];
const POOL_FISH = [Fh('goldfish', 'Cá vàng'), Fh('neon', 'Cá neon'), Fh('guppy', 'Cá bảy màu'), Fh('betta', 'Cá chọi'), Fh('carp', 'Cá chép'), Fh('angel', 'Cá thần tiên'), Fh('molly', 'Cá bình tích')];
export function oldDecorConds(i, big) {
  const a = POOL[i % POOL.length];
  return big ? [a, POOL[(i + 7) % POOL.length], POOL_FISH[i % POOL_FISH.length]] : [a];
}

// bể: chỉ xét khi mở bể chưa có
export const TANK_CONDS = {
  mangrove: [L('sh-rainboots', 'Ủng đi mưa'), L('sh-n-frog', 'Mũ ếch xanh')], reef: [L('sh-flippers', 'Chân vịt lặn biển'), L('sh-sandals', 'Xăng đan'), L('sh-swimring', 'Phao bơi')],
  deep: [L('sh-snorkel', 'Kính lặn'), L('sh-n-th-deepsea', 'Đáy biển sâu'), H('', 1, 'đồ cửa hàng')], ice: [L('sh-snowsuit', 'Áo phao tuyết'), L('sh-fr-ice', 'Khung băng'), H('', 2, 'đồ cửa hàng')],
  ocean: [L('sh-sk-ocean', 'Đại dương sâu'), H('', 3, 'đồ cửa hàng'), H('frbg', 1, 'khung hoặc nền hồ sơ')],
};
export const TRAIL_CONDS = {
  bubble: [L('sh-fx-bubbles', 'Bong bóng')], star: [L('sh-fx-stars', 'Mưa sao')], heart: [L('sh-fx-hearts', 'Mưa trái tim')], ring: [L('sh-swimring', 'Phao bơi')], beam: [L('sh-glowshoes', 'Giày phát sáng')], petal: [L('sh-fx-petals', 'Mưa cánh hoa')],
  leaf: [L('sh-n-fx-leaves', 'Lá thu rơi')], snow: [L('sh-fx-snow', 'Tuyết rơi')], note: [L('sh-n-fx-music', 'Mưa nốt nhạc')], firefly: [L('sh-lantern', 'Đèn lồng giấy')], ink: [L('sh-n-brush', 'Bút lông thư pháp')], bolt: [L('sh-n-fx-lightning', 'Tia chớp')],
  flame: [L('sh-n-fireshoes', 'Giày bốc lửa')], coin: [L('sh-fx-coins', 'Mưa xu vàng')], rainbow: [L('sh-n-fx-rainbow', 'Cầu vồng mừng')], galaxy: [L('sh-th-galaxy', 'Thiên hà')],
};
// nền / đáy / khung bể: mẫu thứ 2, 3, 4 cần % đồ thường của ngăn tương ứng
export const LOOK_SUB = { bg: 'Nền Passport', sub: 'Giày dép', frame: 'Khung thẻ' }, LOOK_PCT = [0, 30, 45, 60];
