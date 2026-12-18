// AQUA: 150 loài cá. Mỗi dòng: mã|tên|dáng|màu thân,màu bụng,màu vây|hoa văn|mặt|cờ
// Cờ: nơi hợp (f nước ngọt, m ngập mặn, r san hô, d biển sâu, i băng giá, o đại dương đêm) · P cá dữ · S theo đàn · B tầng đáy · N hay thức đêm · a..z nhỏ xíu (t)
// Mặt: 0 tròn xoe, 1 ngái ngủ, 2 cáu kỉnh, 3 cười toe, 4 ngơ ngác, 5 lạnh lùng, 6 ông cụ, 7 điệu đà

const RAW = {
  // ----- 50 Thường -----
  C: `goldfish|Cá vàng|gold|#ff8124,#ffe2a8,#ffa45c|scale|0|f
popeye|Cá vàng mắt lồi|gold|#3a2f52,#6a5a86,#55467a|none|4|f eye
carp|Cá chép|carp|#c9a24a,#f2e3b0,#e8a53c|scale|6|f
guppy|Cá bảy màu|guppy|#7fc6e8,#e8f6ff,#ff5c8a|spots|7|f S t
neon|Cá neon|tetra|#3a5fd0,#e8e8f4,#e8424a|neon|0|f S t
rummy|Cá sóc đầu đỏ|tetra|#c9d4e0,#f4f8ff,#e83a3a|redhead|0|f S t
zebra|Cá ngựa vằn|tetra|#e8e6c8,#fffbe8,#4a5a9a|hstripe|3|f S t
swordtail|Cá đuôi kiếm|sword|#ff5a3c,#ffb04a,#e8392a|none|3|f
platy|Cá mún|livebear|#ff8a2a,#ffd27a,#3a3050|tailspot|0|f t
molly|Cá bình tích|livebear|#3b3552,#8a80a8,#5a5078|none|1|f m t
betta|Cá chọi|betta|#3a4fd8,#6a8cff,#d8327a|rim|2|f
rosytetra|Cá hồng nhung|tetra|#f2788a,#ffd0d4,#c02038|shoulder|7|f S t
tigerbarb|Cá tứ vân|barb|#e8a83c,#ffe0a0,#e8542a|vbars|2|f S t
skirt|Cá cánh buồm|skirt|#aab4c4,#e8eef8,#3a3448|vbars|0|f S t
cory|Cá chuột|cory|#c8a878,#f0dcb8,#a8845a|spots|4|f B t
pleco|Cá lau kính|pleco|#6a5a48,#a89474,#4a3e30|spots|1|f B
gourami|Cá sặc gấm|gourami|#e8663a,#ffc46a,#3a9ad0|vbars|0|f
angel|Cá thần tiên|angel|#e8ecf4,#ffffff,#3a3550|vbars|5|f
harlequin|Cá tam giác|tetra|#f0a06a,#ffe0c4,#e8602c|wedge|0|f S t
dutch|Cá hòa lan|gold|#ffffff,#ffe8c8,#e8502c|patch|3|f
ricefish|Cá trâm|needlet|#e8dca0,#fffbe0,#8ab8c8|neon|4|f S t
ram|Cá phượng hoàng|cichlid|#e8c84a,#fff0a8,#4a7ae8|spots|7|f
whitecloud|Cá mây trắng|tetra|#9ac0a8,#eafff0,#e8423a|neon|0|f S t i
redtail|Cá đuôi đỏ|barb|#c8ccd8,#f4f6fc,#e8303a|redtailp|0|f S t
rainbowfish|Cá cầu vồng|rainbow|#4aa8d8,#c8f0a8,#ff9a3c|halves|3|f S
tilapia|Cá rô phi|cichlid|#8a9a8a,#d8e0c8,#c8705a|vbars|1|f m
rasbora|Cá lòng tong|needlet|#c8b878,#f8f0c8,#8a7a4a|neon|4|f S t
botia|Cá he|barb|#f0a830,#ffd870,#e8402a|none|3|f
mrigal|Cá mè|carp|#a8b8c4,#e8f0f4,#6a7a8a|scale|4|f
catfish|Cá trê con|catfish|#5a4a42,#c8b098,#3a2e2a|none|6|f B N
apple|Ốc táo|snail|#e8b83c,#fff0c0,#c88a20|none|1|f B t
cherry|Tép đỏ|shrimp|#e8423a,#ff9080,#b81e2a|none|0|f B S t
bee|Tép ong|shrimp|#f4f4fc,#ffffff,#2a2638|vbars|0|f B S t
crab|Cua cảnh|crab|#e8803c,#ffc070,#b8481e|none|2|m B t
dwarffrog|Ếch lùn|frog|#8a9a4a,#e8e0a8,#5a6a2a|spots|4|f t
paradise|Lia thia đồng|betta|#3aa890,#e8705a,#2a6a9a|vbars|2|f
bumblegoby|Cá bống vàng|goby|#f2c838,#fff0a0,#2a2638|vbars|1|f m B t
blacktetra|Cá hắc kỳ|skirt|#7a7890,#c8c8d8,#20202e|none|5|f S t
diamond|Cá kim cương|tetra|#b8d8e8,#f4ffff,#7ab8d8|spark|7|f S t
panda|Cá chuột gấu trúc|cory|#f4ece0,#ffffff,#2a2638|panda|0|f B t
ali|Cá ali|cichlid|#2f6ae8,#7ab0ff,#ffd23f|none|5|f
oranda|Cá vàng đầu lân|oranda|#ff7a1a,#fff0d0,#ffb060|scale|6|f
pearlscale|Cá vàng ngọc trai|pearl|#ffb04a,#fff4d8,#ff8124|pearls|0|f
dragonguppy|Cá bảy màu rồng|guppy|#2a9a8a,#a8f0d0,#8a3ae8|scale|7|f t
pearlgourami|Cá trân châu|gourami|#b8908a,#f4dcc8,#e8823c|pearls|7|f
rednose|Cá mũi đỏ|tetra|#c8d0dc,#f0f4fc,#e8303a|rednosep|3|f S t
nerita|Ốc nerita|snail|#3a3448,#c8b070,#e8c84a|vbars|1|f m B t
amano|Tép cam|shrimp|#ff9a30,#ffd090,#e8661a|none|3|f B S t
redcrab|Cua đỏ|crab|#d82a2a,#ff6a50,#8a1420|none|2|m B t
tadpole|Nòng nọc|tadpole|#4a4238,#a89a80,#2a2420|none|4|f t`,
  // ----- 28 Lạ thường + 12 Lạ tốt -----
  U: `clown|Cá hề|clown|#ff7a1a,#ffb050,#ffffff|bands|3|r
bluetang|Cá đuôi gai xanh|surgeon|#2a6ae8,#4a9aff,#ffd23f|tang|0|r
butterfly|Cá bướm|butterfly|#ffd23f,#fff0a0,#ffffff|eyeband|7|r
damsel|Cá thia|damsel|#3a8ae8,#8ad0ff,#ffd84d|none|3|r S t
goby|Cá bống|goby|#c8a080,#f0d8c0,#8a6a5a|spots|4|r m B t
parrot|Cá mó|parrot|#2ac0a8,#a8f0c8,#ff6a9a|scale|3|r
squirrel|Cá sơn đá|squirrel|#e8423a,#ffb0a0,#ffffff|hstripe|4|r d N
puffer|Cá nóc|puffer|#c8b05a,#fff4d0,#8a7030|spots|4|r m
boxfish|Cá nóc hộp|boxfish|#f2d03a,#fff0a0,#2a2638|spots|0|r
seahorse|Cá ngựa|seahorse|#e8a83c,#ffd880,#c0601e|rings|7|r m
discus|Cá dĩa|discus|#e86a3a,#ffc070,#3ac0e8|wave|5|f
flowerhorn|Cá la hán|horn|#e8485a,#ffb0b8,#3ad0c0|pearls|2|f P
koikh|Koi trắng đỏ|koi|#f8f6f0,#ffffff,#e8402a|patch|6|f
koiyellow|Koi vàng|koi|#ffc83a,#fff0a8,#f09a20|scale|6|f
flounder|Cá bơn|flat|#b89a68,#e8d8b0,#8a6a40|spots|1|m o B
flying|Cá chuồn|flying|#3a7ac0,#e0f0ff,#8ad0f0|none|0|o S
starfish|Sao biển|star|#ff8a3a,#ffc080,#c8481e|spots|3|r m B
seaurchin|Nhím biển|urchin|#5a3a8a,#8a6ab8,#2a1a4a|none|1|r d B
babyocto|Bạch tuộc con|octopus|#ff7a9a,#ffb8c8,#d84a70|none|0|r d t
inksquid|Mực ống|squid|#e8b8c8,#fff0f4,#b86a8a|spots|4|d o
lobster|Tôm hùm|lobster|#c8382a,#ff8a60,#8a1a14|none|2|r o B
hermit|Cua ẩn sĩ|hermit|#e8703c,#ffc890,#8a6a9a|vbars|4|r m B
lionfish|Cá mao tiên|lion|#c8483a,#ffe0c8,#8a2420|vbars|5|r P
mudskipper|Cá thòi lòi|skipper|#8a7a5a,#d8cca8,#4a9ab8|spots|4|m B
bichir|Cá khủng long|bichir|#8a9a6a,#e0e0b8,#5a6a3a|vbars|6|f B P
axolotl|Kỳ giông axolotl|axolotl|#ffb8c8,#ffe0e8,#e8507a|none|3|f B
horseshoe|Con sam|horseshoe|#8a7a48,#c8b880,#5a4a28|none|1|m B
swampeel|Lươn vườn|eel|#b88a3a,#f0d080,#6a4a1a|spots|1|f m B
grouper|Cá mú|grouper|#a86a48,#e8c8a0,#6a3a28|spots|2|r o P
snapper|Cá hồng biển|snapper|#e8485a,#ffc0b8,#b82a3a|scale|2|r o
mackerel|Cá thu con|tuna|#3a7a9a,#e8f4f8,#2a4a6a|wave|0|o S
needle|Cá kìm|needlef|#6ac0b0,#f0fffa,#3a7a70|neon|4|m o S
picasso|Cá bò picasso|trigger|#d8d0b0,#ffffff,#3a7ae8|picasso|4|r
wrasse|Cá bàng chài|wrasse|#3ac878,#c0f0a0,#e86ac0|hstripe|3|r
stonefish|Cá mặt quỷ|stone|#7a6458,#b89a88,#e86a3a|patch|2|r m B P
seaslug|Sên biển|slug|#4a5ae8,#8aa0ff,#ffb03a|spots|1|r B t
cucumber|Hải sâm|cucumber|#6a4a5a,#a88090,#d8a060|spots|1|r d B
pistol|Tôm gõ mõ|shrimp|#e8a060,#fff0c8,#3a8ac0|vbars|2|r m B t
mantis|Tôm bọ ngựa|mantis|#3ac070,#ffd840,#e8486a|spots|2|r B P
basketstar|Sao biển giỏ|basket|#c87a9a,#f0b8c8,#7a3a5a|none|1|d B`,
  // ----- 14 Hiếm thường, 10 Hiếm tốt, 6 Hiếm đầu bảng (xếp theo đúng thứ tự mạnh dần ở dưới) -----
  R: `redarowana|Cá rồng đỏ|arowana|#e03440,#ff8a5a,#ffc93c|scale|5|f P
whitearowana|Cá rồng bạch|arowana|#e8ecf8,#ffffff,#c8b8e8|scale|5|f P
stingray|Cá đuối|ray|#a8885a,#e8d0a0,#7a5a38|spots|0|m o B
bluespot|Cá đuối đốm xanh|ray|#c8a048,#f0e0a0,#2a7ae8|spots|3|r o B
moonjelly|Sứa trăng|jelly|#c8d8ff,#f0f6ff,#e8a8e8|none|1|d o
firejelly|Sứa lửa|jelly|#ff6a3a,#ffc070,#e8283a|wave|3|d o
seaturtle|Rùa biển|turtle|#4a8a5a,#e8dca0,#2a5a3a|scale|6|o r
leafydragon|Hải long lá|seadragon|#a8b838,#e8e880,#e8a030|rings|7|r
emperor|Cá thần tiên hoàng đế|angel|#2a3a9a,#3a5ad0,#ffd23f|emperor|5|r
eeleel|Lươn điện|eel|#3a4a68,#e8c850,#6ae8ff|spark|2|f P N
babyshark|Cá mập con|shark|#8a9ab0,#f0f4fa,#5a6a80|none|3|o P
hammerhead|Cá mập đầu búa|hammer|#7a8aa0,#e8ecf4,#4a5a70|none|5|o P
sunfishm|Cá mặt trăng|sunfish|#a8b0c0,#f0f0f4,#6a7080|spots|4|o
lantern|Cá lồng đèn|angler|#3a2e58,#6a5a90,#8af8ff|none|2|d P N
cuttle|Mực nang|cuttle|#c8907a,#f4d8c8,#7a4a8a|wave|0|o d
nautilus|Ốc anh vũ|nautilus|#f0e0c8,#fff8ec,#c8502a|vbars|1|d
piranha|Cá piranha|piranha|#6a7a8a,#e8603a,#3a4050|spots|2|f P S
babydolphin|Cá heo con|dolphin|#7ab0d8,#eaf6ff,#4a80b0|none|3|o
otter|Rái cá|otter|#8a5a38,#e8c8a0,#5a3420|none|3|f m
spidercrab|Cua nhện|spider|#e8782a,#ffd0a0,#a83a14|spots|1|d B
arapaima|Cá hải tượng|arapaima|#4a6a5a,#c8d0b8,#d8383a|scale|6|f P
gar|Cá sấu hỏa tiễn|gar|#7a8a4a,#e8e4b0,#4a5a28|spots|5|f P
ribboneel|Chình ruy băng|ribbon|#1a6ae8,#ffe040,#ffd23f|none|4|r d
lungfish|Cá phổi|lungfish|#7a6a58,#c8b8a0,#4a3e32|spots|6|f B
blueocto|Bạch tuộc đốm xanh|octopus|#f0d050,#fff0a0,#1a5ae8|rings|5|r P
elecray|Cá đuối điện|ray|#6a4a78,#b890c0,#ffe040|spark|2|d o B N
leopardshark|Cá mập mèo|shark|#c8b088,#f4ecd8,#4a3828|spots|1|m o P
fireflysquid|Mực đom đóm|squid|#3a2a6a,#6a5ab0,#6af8e8|spark|0|d N t
boxjelly|Sứa hộp|boxjelly|#a8f0f0,#e8ffff,#3ac8d8|none|4|d o P
moray|Chình moray|eel|#5a8a3a,#c8d870,#2a4a1a|spots|2|r d P`,
  // ----- 22 Sử thi -----
  E: `pinkdolphin|Cá heo hồng|dolphin|#ff9ac0,#ffe0ec,#e86a98|none|7|o m
humpback|Cá voi lưng gù con|humpback|#4a6a98,#e0e8f4,#2a4670|spots|3|o
orca|Cá voi sát thủ con|orca|#1a1a2c,#ffffff,#2a2a44|orcap|0|o i P
narwhal|Kỳ lân biển|narwhal|#a8b8d0,#eef2fa,#e8d8a0|spots|3|i
spermwhale|Cá nhà táng con|sperm|#6a5a7a,#c8c0d4,#4a3a5a|none|1|o d
whaleshark|Cá mập voi con|whaleshark|#3a5a8a,#e8f0fa,#2a4068|whalep|4|o
manta|Cá đuối manta|manta|#2a3458,#f0f4ff,#1a2038|patch|0|o r
dumbo|Bạch tuộc dumbo|dumbo|#ffa07a,#ffd0b8,#e8684a|none|0|d
giantsquid|Mực khổng lồ con|squid|#c8486a,#ff98a8,#8a2040|spots|5|d o P
seal|Hải cẩu|seal|#a8a8b8,#eeeef6,#6a6a80|spots|0|i
penguin|Chim cánh cụt|penguin|#26263c,#ffffff,#ffb02e|none|3|i
coelacanth|Cá vây tay|coelacanth|#2a4a8a,#5a80c0,#c8d8f8|pearls|6|d
oarfish|Cá mái chèo|oarfish|#c8d4e8,#f4f8ff,#e8383a|spots|7|d o
goblin|Cá mập yêu tinh|goblin|#e8a0a8,#ffd8d8,#b86a78|none|2|d P
greatwhite|Cá mập trắng con|shark|#6a7a90,#ffffff,#3a4a60|halfw|3|o P
beluga|Cá voi trắng|beluga|#e8f0f8,#ffffff,#b8c8e0|none|3|i
megamouth|Cá mập miệng to|megamouth|#3a3a58,#b0b0c8,#e8788a|none|4|d
dugong|Bò biển|manatee|#b8a090,#e8d8c8,#8a7060|none|1|m o
megacatfish|Cá hô khổng lồ|carp|#5a6a88,#d8e0ec,#e8a040|scale|6|f
sealion|Sư tử biển|sealion|#8a5a3a,#c89870,#5a3820|none|3|i o
leatherback|Rùa da|turtle|#32344a,#c8c0d0,#1a1c2c|vbars|6|o
walrus|Hải mã|walrus|#b8785a,#e8b898,#7a4830|none|6|i`,
  // ----- 8 Huyền thoại -----
  L: `waterdragon|Rồng nước|dragon|#2ab8d8,#b8f8ff,#4a6af0|scale|5|f o
koidragon|Cá chép hóa rồng|koidragon|#ffc21f,#fff0b0,#ff5a4a|scale|5|f
cloudwhale|Cá voi mây|cloudwhale|#c8e0ff,#ffffff,#ffb8e0|none|1|o i
mermaid|Người cá|mermaid|#3ac8b0,#ffd5b5,#ff6a9a|scale|7|r o
lakebeast|Thủy quái hồ|lake|#4a8a6a,#c8e0a0,#2a5a4a|spots|3|f d
turtlegod|Rùa thần|turtlegod|#2a8a5a,#e8d890,#ffc93c|scale|6|f o
galaxyjelly|Sứa ngân hà|galaxy|#5a3ae8,#c090ff,#ff7ad9|spark|1|d o
seaserpent|Rắn biển khổng lồ|serpent|#3a6ac0,#a8e0f0,#ff8a3a|scale|2|o d P`,
};

// ----- 45 loài thêm sau (bản chốt 18/12). Cột thứ 8 là giá xu ghi cứng, để giá 150 loài cũ không đổi. -----
const NEW = {
  C: `thanhngoc|Cá thanh ngọc|needlet|#4ad8b8,#e0fff4,#2a9a8a|neon|7|f S t|150
culi|Cá chạch culi|eel|#e8a040,#ffd890,#3a2a20|vbars|3|f B N|160
saclua|Cá sặc lửa|gourami|#ff5a2a,#ffc060,#d81e3a|wave|5|f|160
hoadiem|Cá hỏa diệm đăng|tetra|#ff8a1a,#ffe0a0,#e8402a|neon|0|f S t|170
nganha|Cá trâm ngân hà|needlet|#2a3a6a,#6a7ac0,#ff8a3a|spark|4|f S t|180
matxanh|Cá mắt xanh|rainbow|#d8e8a0,#fffbd0,#2ac8ff|rim|0|f S t|180
noctiny|Cá nóc tí hon|puffer|#8ac048,#f4ffd0,#4a6a20|spots|4|f t|190
tepxanh|Tép xanh mơ|shrimp|#4a9aff,#a8d8ff,#2a5ac8|none|7|f B S t|200
ocsung|Ốc sừng|snail|#3a2a18,#f0c83a,#2a1a10|vbars|1|f m B t|200
tybabuom|Cá tỳ bà bướm|pleco|#8a7a50,#e8d8a0,#5a4a28|spots|6|f B|210
kimngot|Cá kìm nước ngọt|needlef|#b8a878,#f8f0d0,#e8602c|none|4|f m S|220
hongngoc|Cá hồng ngọc|tetra|#e8102a,#ff8a9a,#8a0a1a|spark|7|f S t|230
chuotlun|Cá chuột lùn|cory|#d8c8b0,#fff8e8,#4a3a30|hstripe|3|f B S t|230
rodong|Cá rô đồng|cichlid|#6a7a40,#d0d890,#4a5a20|tailspot|2|f|240
loccon|Cá lóc con|bichir|#4a4a38,#c8c8a0,#2a2a20|vbars|2|f B P|250`,
  U: `nevang|Cá nẻ vàng|surgeon|#ffd21f,#fff27a,#f0a800|none|3|r|350
ngualun|Cá ngựa lùn|seahorse|#ff9ab8,#ffd8e4,#d84a78|spots|7|r t|360
thientl|Cá thiên thần lửa|angel|#e8301a,#ff8a2a,#2a4ae8|vbars|5|r|380
mandarin|Cá mandarin|goby|#1a7ae8,#ff8a2a,#2ac88a|wave|3|r B|400
tepdon|Tôm dọn vệ sinh|shrimp|#f4f4f0,#ffffff,#e8202a|hstripe|0|r B|410
bongco|Cá bống cờ|goby|#f8f0d8,#ffffff,#e8403a|tailspot|4|r B t|420
momong|Cá mõm ống|needlef|#c89858,#f8e8c0,#8a5a30|spots|6|r|440
canhim|Cá nhím|puffer|#d8b878,#fff8e0,#6a4a2a|spots|4|r|450
luoibua|Cá lưỡi búa|angel|#c8d8e8,#f8fcff,#7a90b0|none|4|d|460
octien|Ốc tiền|snail|#e8c060,#fff4c8,#8a5a20|spots|1|r B t|470
saoxanh|Sao biển xanh|star|#2a6ae8,#6aa0ff,#1a3a9a|spots|0|r B|480
suanguoc|Sứa ngược|jelly|#8ac8a0,#e0ffe8,#4a8a6a|spots|1|m o|500`,
  R: `duoio|Cá đuối ó|ray|#4a3a2a,#f0e8d8,#2a1a10|spots|5|o r B|1000
mapthamr|Cá mập thảm|shark|#a87a40,#e8d0a0,#5a3a18|patch|1|r B P|1030
rangnanh|Cá răng nanh|angler|#2a1a20,#5a3a48,#f0f0e0|none|2|d P N|1070
riusau|Cá rìu biển sâu|angel|#7a90a8,#d0e8f8,#4af0ff|spark|4|d N t|1100
caco|Cá cờ|tuna|#1a3a9a,#c8e0ff,#2a1a6a|vbars|5|o P|1140
suabom|Sứa bờm sư tử|jelly|#e8702a,#ffc878,#b8301a|wave|6|i o|1180
movit|Cá mỏ vịt|gar|#6a7080,#d8dce8,#4a5060|none|4|f P|1220
mucvoi|Mực vòi dài|squid|#d86a7a,#ffc0c8,#8a2a4a|spots|3|d o|1260
daugu|Cá đầu gù|grouper|#4a9a6a,#b8e8c0,#2a6a4a|scale|6|r|1300`,
  E: `voixanh|Cá voi xanh con|humpback|#2a6aa8,#a8d8f0,#1a4a7a|spots|3|o
phoinang|Cá nhám phơi nắng|megamouth|#6a5a48,#b8a890,#4a3a28|none|1|o i
greenland|Cá mập Greenland|shark|#5a5a60,#a8a8a8,#38383e|spots|1|i d
voibien|Voi biển|seal|#8a7060,#c8b0a0,#5a4030|none|6|i o
nuoc|Cá nược|beluga|#8a98a8,#d8e0e8,#6a7888|none|3|m o
catam|Cá tầm khổng lồ|gar|#5a6a58,#d8d8c0,#3a4a38|scale|6|f
heohn|Cá heo sông hồng ngọc|dolphin|#e8486a,#ffc0cc,#a81a3a|none|7|f m`,
  L: `kinhtrang|Cá kình ánh trăng|orca|#3a3a8a,#e8f0ff,#c8d8ff|orcap|0|o i
phuongngu|Phượng ngư|koidragon|#ff3a1a,#ffd04a,#ff9a1a|scale|7|f o`,
};

export const RANKS = ['C', 'U', 'R', 'E', 'L'];
export const RANK_NAME = { C: 'Thường', U: 'Lạ', R: 'Hiếm', E: 'Sử thi', L: 'Huyền thoại' };
export const RANK_COLOR = { C: '#9ab0c8', U: '#5fd08a', R: '#4aa8ff', E: '#c07aff', L: '#ffc23a' };

function parse(rank, text) {
  return text.trim().split('\n').map(line => {
    const [id, name, shape, cols, pat, face, flags = '', fixed] = line.split('|');
    const f = flags.split(' ').filter(Boolean);
    return { id, name, rank, shape, colors: cols.split(','), pat, face: +face, env: f.filter(x => 'fmrdio'.includes(x) && x.length === 1),
      pred: f.includes('P'), school: f.includes('S'), bottom: f.includes('B'), night: f.includes('N'), tiny: f.includes('t'), bigEye: f.includes('eye'), ...(fixed ? { price: +fixed } : {}) };
  });
}

const ADDED = RANKS.flatMap(r => parse(r, NEW[r]).map(s => ({ ...s, added: true })));
export const SPECIES = RANKS.flatMap(r => [...parse(r, RAW[r]), ...ADDED.filter(s => s.rank === r)]);
export const BY_ID = Object.fromEntries(SPECIES.map(s => [s.id, s]));

// Thứ bậc mạnh yếu trong hạng Lạ và Hiếm: quyết trần chỉ số, giá và số điều kiện mua
const BEST_U = ['discus', 'flowerhorn', 'koikh', 'koiyellow', 'mantis', 'lionfish', 'axolotl', 'seahorse', 'lobster', 'picasso', 'grouper', 'puffer'];
const BEST_R = ['babyshark', 'hammerhead', 'otter', 'blueocto', 'babydolphin', 'arapaima', 'sunfishm', 'emperor', 'leafydragon', 'seaturtle'];
const TOP_R = ['redarowana', 'whitearowana', 'bluespot', 'moray', 'lantern', 'boxjelly'];
export const TIERS = { // trần chỉ số, số điều kiện (kể cả xu)
  c: { name: 'Thường', cap: 60, conds: 1 }, u1: { name: 'Lạ thường', cap: 70, conds: 2 }, u2: { name: 'Lạ tốt', cap: 75, conds: 3 },
  r1: { name: 'Hiếm thường', cap: 84, conds: 4 }, r2: { name: 'Hiếm tốt', cap: 87, conds: 5 }, r3: { name: 'Hiếm đầu bảng', cap: 90, conds: 6 },
  e: { name: 'Sử thi', cap: 105, conds: 0 }, l: { name: 'Huyền thoại', cap: 120, conds: 0 },
};
export const tierOf = s => (s.rank === 'C' ? 'c' : s.rank === 'U' ? (BEST_U.includes(s.id) || s.added ? 'u2' : 'u1') : s.rank === 'R' ? (TOP_R.includes(s.id) ? 'r3' : BEST_R.includes(s.id) ? 'r2' : 'r1') : s.rank === 'E' ? 'e' : 'l');

// Giá xu: trong khoảng của hạng, loài mạnh hơn thì đắt hơn
const PRICE = { c: [80, 150], u1: [250, 340], u2: [350, 400], r1: [600, 750], r2: [780, 880], r3: [900, 1000] };
for (const s of SPECIES) {
  s.tier = tierOf(s);
  const r = PRICE[s.tier];
  if (r && !s.added) { const same = SPECIES.filter(x => tierOf(x) === s.tier && !x.added), i = same.indexOf(s); s.price = Math.round((r[0] + (r[1] - r[0]) * (same.length > 1 ? i / (same.length - 1) : 0)) / 10) * 10; }
}

// Thế mạnh 4 chỉ số (Tốc độ, Sức bền, Bứt phá, Khéo léo), tổng trọng số 4
const STYLE = {
  fast: [1, .86, .92, .84], tough: [.84, 1, .82, .88], burst: [.9, .84, 1, .82], agile: [.84, .86, .84, 1], even: [.93, .93, .92, .92],
};
const SHAPE_STYLE = { tetra: 'fast', needlet: 'fast', needlef: 'fast', flying: 'fast', tuna: 'fast', dolphin: 'fast', shark: 'fast', sword: 'fast', squid: 'burst', cuttle: 'agile',
  betta: 'burst', barb: 'burst', piranha: 'burst', mantis: 'burst', gar: 'burst', hammer: 'burst', goblin: 'burst', eel: 'burst', dragon: 'burst', koidragon: 'burst', arowana: 'fast',
  carp: 'tough', koi: 'tough', turtle: 'tough', turtlegod: 'tough', whaleshark: 'tough', humpback: 'tough', cloudwhale: 'tough', manatee: 'tough', walrus: 'tough', sperm: 'tough', crab: 'tough', hermit: 'tough', horseshoe: 'tough', snail: 'tough', catfish: 'tough', lungfish: 'tough',
  angel: 'agile', discus: 'agile', butterfly: 'agile', seahorse: 'agile', seadragon: 'agile', ribbon: 'agile', shrimp: 'agile', octopus: 'agile', seal: 'agile', penguin: 'agile', otter: 'agile', mermaid: 'agile', clown: 'agile' };
export const weights = s => STYLE[SHAPE_STYLE[s.shape] || 'even'];
export const STAT_NAME = ['Tốc độ', 'Sức bền', 'Bứt phá', 'Khéo léo'];
export const COLOR_WORDS = [['đỏ', /^#(e8[0-4]|d[0-8]|f27|e03)/i], ['cam', /^#ff[6-9a]/i], ['vàng', /^#(ff[b-e]|f[02]c|f[02]d|e8[b-d]|c9a)/i], ['xanh lá', /^#(3a[a-c]8|2a9|2ac|4a8a|5a8a|8a9a|a8b8|7a8a4)/i], ['xanh dương', /^#(2a6|3a[4-8]|3a5|3a7|4aa8|7ab0|1a6|2ab8|7fc|9ac)/i], ['tím', /^#(5a3|6a4a7|3a2f|6a5a|3a2a|7a)/i], ['hồng', /^#(ff9a|ffb8|ff7a9|c87a9|e8a0|e86a9)/i], ['trắng', /^#(f[4-9]f|e8[e-f]|c8d|c9d|b8d8)/i], ['nâu', /^#(8a5|8a6|8a7|a86|b89|b8a|7a6|6a5a4|c8a|b87)/i], ['đen', /^#(1a1|262|2a2|32|3b35)/i]];
export const colorName = s => (COLOR_WORDS.find(([, re]) => re.test(s.colors[0])) || ['xám'])[0];
