// Vật hiếm trong Pomodoro: thỉnh thoảng một vật hiếm hiện ra trong cảnh (đủ lâu để kịp nhìn: 12–24 giây), chạm vào thì được xu.
// Mỗi nền 6 vật, 3 mức: N (hay gặp nhất), R, SR (khó gặp nhất). Sổ sưu tập lưu trong pomo.js (S.rare).
// Ảnh pixel vẽ bằng hàng chữ: mỗi chữ là một màu (bảng PAL); a / b / d là màu đổi được theo từng vật.

const PAL = { k: '#2b1d3a', w: '#ffffff', r: '#e8452c', R: '#a8281a', y: '#ffd84d', Y: '#c9a227', o: '#ff9f43', g: '#5fb85a', G: '#2f7d3a', u: '#4a7be0', U: '#23306b', c: '#8fd3ff', p: '#ff8fc8', P: '#c94a8a', n: '#8a5a2a', N: '#5a3a1a', s: '#c0c8d8', S: '#7a8090', v: '#7a3fc0', t: '#e6c892', a: '#ffffff', b: '#c0c8d8', d: '#ffffff' };
// hình (mặt quay sang phải); f2 = khung thứ hai khi bay / đi
const SPR = {
  bird: { f1: ['....bb.....', '.....bb....', '.....bbbaa.', 'aa.aaaaaaky', '.aaaaaaaa..', '...........'], f2: ['...........', '........aa.', 'aa.aaaaaaky', '.aaaabbaa..', '.....bb....', '.....b.....'] },
  fish: { f1: ['...bbb...', 'b.aaaaaa.', 'bbaaadaka', 'b.aaaaaa.', '...bb....'] },
  puffer: { f1: ['..b.b..', '.aaaaa.', 'baaaaka', 'aadaaaa', '.aaaaa.', '..b.b..'] },
  jelly: { f1: ['.ddddd.', 'daaaaad', 'aaaaaaa', 'b.b.b.b', 'b.b.b.b', '.b...b.'], f2: ['.ddddd.', 'daaaaad', 'aaaaaaa', 'b.b.b.b', '.b.b.b.', 'b..b..b'] },
  bfly: { f1: ['aa...aa', 'aaakaaa', 'bbakabb', 'bb.k.bb', '.......'], f2: ['.......', '.aakaa.', '..aka..', '.bbkbb.', '.......'] },
  dfly: { f1: ['dd..dd.....', 'ddd.ddd....', 'aaaaaaaaakk', 'ddd.ddd....', 'dd..dd.....'], f2: ['...........', '.dd..dd....', 'aaaaaaaaakk', '.dd..dd....', '...........'] },
  mush: { f1: ['.aaaa.', 'awaawa', 'aaaaaa', '..tt..', '..tt..', '.tttt.'] },
  clover: { f1: ['gg.gg', 'gGgGg', '.gNg.', 'gGgGg', 'gg.gg', '..N..'] },
  apple: { f1: ['..Ng.', '.aaa.', 'adaaa', 'aaaaa', 'aaaab', '.abb.'] },
  starf: { f1: ['...a...', '...a...', 'aaaaaaa', '.aadaa.', '..aaa..', '.aa.aa.', 'a.....a'] },
  turtle: { f1: ['...bbbb...', '..bdbdbbaa', '.bbbbbbbak', '..a....a..'], f2: ['...bbbb...', '..bdbdbbaa', '.bbbbbbbak', '.a....a...'] },
  gem: { f1: ['.dad.', 'daaab', 'aaaab', '.aab.', '..b..'] },
  pearl: { f1: ['.ddd.', 'dwdaa', 'ddaaa', 'daaab', '.abb.'] },
  horse: { f1: ['..aa.', '.aaka', '..aay', '..aa.', '.baa.', '..aa.', '...a.', '..aa.'] },
  plane: { f1: ['d........', 'ddaa.....', '.ddddaaaa', '..bbb....'] },
  balloon: { f1: ['.aaa.', 'adaaa', 'aaaaa', 'aaaaa', '.aaa.', '..b..', '..s..', '.s...'] },
  heart: { f1: ['.aa.aa.', 'aaaaaaa', 'adaaaaa', '.aaaaa.', '..aaa..', '...a...', '...s...', '..s....'] },
  suit: { f1: ['..kkkk..', '..k..k..', 'aaaaaaaa', 'abaaaaba', 'aaaaaaaa', 'abaaaaba', 'k......k'] },
  ufo: { f1: ['....ccc....', '...ccwcc...', '.aaaaaaaaa.', 'abyabyabyaa', '.aaaaaaaaa.', '..y.....y..'] },
  shell: { f1: ['...a...', '..aba..', '.ababa.', 'abababa', 'aaaaaaa'] },
  crab: { f1: ['a.......a', 'aa.k.k.aa', '.aaaaaaa.', 'a.aaaaa.a', 'a.a...a.a'], f2: ['a.......a', 'aa.k.k.aa', '.aaaaaaa.', '.aaaaaaa.', '.a.a.a.a.'] },
  bottle: { f1: ['......k..', 'aaaaaaadk', 'awwwwaad.', 'aaaaaaa..'] },
  dolph: { f1: ['......bb....', '..aaaaaaaa..', '.aaaaaaaakaa', 'aa.dddddd...', 'a...........'] },
  sat: { f1: ['uuu.....uuu', 'uuu.sss.uuu', 'uuussyssuuu', 'uuu.sss.uuu', 'uuu.....uuu'] },
  rock: { f1: ['.bbbb..', 'bbaabbb', 'baaaabb', 'bbaabb.', '.bbb...'] },
  astro: { f1: ['.sss...', 'sccss..', 'sccsss.', '.ssss..', 'sssss..', 's.sss..', '.s..s..'] },
  bunny: { f1: ['..a..a..', '..a..a..', '.aaaaak.', 'aaaaaaaa', '.aaaaaa.', '.a....a.'], f2: ['..a..a..', '..a..a..', '.aaaaak.', 'aaaaaaaa', '.aaaaaa.', 'a......a'] },
  flake: { f1: ['...a...', 'a..a..a', '.a.a.a.', 'aaadaaa', '.a.a.a.', 'a..a..a', '...a...'] },
  fox: { f1: ['......b.b.', '.....aaaa.', 'bb..aaaaak', 'baaaaaaa..', '.aaaaaa...', '.a.a..a.a.'], f2: ['......b.b.', '.....aaaa.', 'bb..aaaaak', 'baaaaaaa..', '.aaaaaa...', '..a.aa.a..'] },
  petal: { f1: ['.aa.', 'aaab', '.bb.'] },
  lantern: { f1: ['..k..', '.aaa.', 'adaaa', 'aaaaa', 'adaaa', '.aaa.', '..y..'] },
  cookie: { f1: ['.a..a.', 'aaaaaa', 'akaaka', 'aaaaaa', 'aabbaa', '.aaaa.'] },
  cat: { f1: ['......a.a', '......aaa', 'a.....aka', '.aaaaaaaa', '..aaaaaa.', '..a.a..a.'], f2: ['......a.a', '......aaa', 'a.....aka', '.aaaaaaaa', '..aaaaaa.', '.a..a.a..'] },
  mouse: { f1: ['....aa.', 'baaaaak', '.aaaaaa', '..a..a.'], f2: ['....aa.', 'baaaaak', '.aaaaaa', '.a..a..'] },
  cup: { f1: ['..d.d..', '.d.d...', 'aaaaaa.', 'abpbbaa', 'abbbba.', '.aaaa..', 'bbbbbb.'] },
  crois: { f1: ['...aa...', '..abba..', '.abaaba.', 'ab....ba'] },
  hero: { f1: ['......aa.', '.rrr.aak.', 'rrruuuuuu', '..rruuu..', '....uu...'] },
  heli: { f1: ['aaaaaaaaa.', '....k.....', '..aaaacc..', 'aaaaaaccc.', '..aaaaaa..', '..k...k...'] },
  frog: { f1: ['.a...a.', 'akaaaka', 'aaaaaaa', 'daaaaad', 'a.a.a.a'] },
  hat: { f1: ['....a....', '...aba...', '..aaaaa..', 'aaaaaaaaa'] },
  grain: { f1: ['..a..', '.aa..', '..aa.', '.aa..', '..aa.', '.aa..', '..g..', '..g..'] },
  egg: { f1: ['.aaa.', 'abaaa', 'aaaba', 'abaaa', 'aaaaa', '.aaa.'] },
  ammo: { f1: ['.aaaaa.', 'aabbbaa', 'abaaaba', 'abaabba', 'aabbbba', '.aaaaa.'] },
  dino: { f1: ['......aa.', '......aka', '......aa.', 'a...aaaa.', 'aaaaaaa..', '.aaaaa...', '.a..a....'], f2: ['......aa.', '......aka', '......aa.', 'a...aaaa.', 'aaaaaaa..', '.aaaaa...', '..a..a...'] },
  amber: { f1: ['.aaa.', 'adaaa', 'aakaa', 'aaaab', '.abb.', '..b..'] },
  beetle: { f1: ['k.....k', '.aaaaa.', 'aadaaak', 'aaaaaa.', 'k.k.k..'], f2: ['k.....k', '.aaaaa.', 'aadaaak', 'aaaaaa.', '.k.k.k.'] },
  vase: { f1: ['.aaa.', '..a..', '.aaa.', 'abbba', 'aaaaa', 'abbba', '.aaa.'] },
  cham: { f1: ['...aaaa...', '..adadaaka', 'aaaaaaaaaa', 'a.a....a..', '.aa.......'], f2: ['...aaaa...', '..adadaaka', 'aaaaaaaaaa', '..a..a....', '.aa.......'] },
  orchid: { f1: ['..a.a..', '.aadaa.', 'aaayaaa', '.aaaaa.', '...g...', '..gg...', '...g...'] },
  kite: { f1: ['...a...', '..aba..', '.aabaa.', 'aaabaaa', '.aabaa.', '..aba..', '...a...', '...s...', '..s.s..'] },
  ticket: { f1: ['aaaaaaaa', 'abbbabaa', 'aaaaabaa', 'abbbabaa', 'aaaaaaaa'] },
  watch: { f1: ['..k...', 'aaaaa.', 'awwwwa', 'awkwwa', 'awwkwa', 'awwwwa', '.aaaa.'] },
  bubble: { f1: ['.ccc.', 'cw..c', 'c...c', 'c...c', '.ccc.'] },
  dkite: { f1: ['aa..........', 'aaa.d.d.d.d.', 'aaaaaaaaaaaa', 'aka.b.b.b.b.'] },
  whale: { f1: ['..aaaaaa....', '.aaaaaaaa..b', 'aaaaaaakaabb', '.dddddddaa.b', '..ddddd.....', '....s.s.....', '....nnn.....', '....nnn.....'] },
  carpet: { f1: ['y.y.y.y.y.y.', 'aaaaaaaaaaaa', 'abababababab', 'y.y.y.y.y.y.'], f2: ['.y.y.y.y.y.y', 'aaaaaaaaaaaa', 'abababababab', '.y.y.y.y.y.y'] },
  pencil: { f1: ['paaaaaaatk', 'paaaaaaatt'] },
  spider: { f1: ['...s...', '...s...', '.k.k.k.', '..kkk..', '.kkkkk.', 'k.k.k.k'] },
  pstar: { f1: ['..a..', '.aaa.', 'aaaaa', '.a.a.', 'a...a'] },
  crane: { f1: ['....a....', '...aaa...', 'aaaaaaaak', '..aaaaa..', '....a....'], f2: ['.........', '...aaa...', 'aaaaaaaak', '..aaaaa..', '.aa...aa.'] },
  hamst: { f1: ['.a...a.', 'aaaaaak', 'aadaaaa', 'aaaaaaa', '.a...a.'], f2: ['.a...a.', 'aaaaaak', 'aadaaaa', 'aaaaaaa', 'a.....a'] },
  book: { f1: ['aa.....aa', 'aaa...aaa', 'aaaa.aaaa', 'awwwbwwwa', 'awwwbwwwa', 'aaaabaaaa'], f2: ['.........', 'aaa...aaa', 'aaaa.aaaa', 'awwwbwwwa', 'awwwbwwwa', 'aaaabaaaa'] },
  key: { f1: ['.aaa.....', 'a...aaaaa', 'a...a.a.a', '.aaa.....'] },
  fairy: { f1: ['dd...dd', '.dd.dd.', '..pkp..', '..aaa..', '..aaa..', '...a...'], f2: ['.......', 'ddd.ddd', '..pkp..', '..aaa..', '..aaa..', '...a...'] },
  unic: { f1: ['..........y.', '.........aa.', '........aaak', 'a......paa..', 'aaaaaaaaaa..', '.aaaaaaaa...', '.a.a..a.a...', '.a.a..a.a...'], f2: ['..........y.', '.........aa.', '........aaak', 'a......paa..', 'aaaaaaaaaa..', '.aaaaaaaa...', '..a.a..a.a..', '..a.a..a.a..'] },
  lady: { f1: ['..k..', '.aka.', 'aakaa', '.aaa.'] },
  qbee: { f1: ['..dd.dd..', '..dd.dd..', 'ykykykyk.', 'ykykykykk', 'ykykykyk.', '.y.......'], f2: ['.........', '.dd...dd.', 'ykykykyk.', 'ykykykykk', 'ykykykyk.', '.y.......'] },
  honey: { f1: ['.kkkkk.', '.wwwww.', 'aaaaaaa', 'aayyaaa', 'ayyyyaa', 'aaaaaaa', '.aaaaa.'] },
  cater: { f1: ['........kk', '.aa.aa.aaa', 'aaaaaaaaa.'], f2: ['........kk', 'aa.aa.aaaa', '.aaaaaaaa.'] },
  seal: { f1: ['........a.', '......aaak', 'aaaaaaaaaa', 'daaaaaaad.', '..a....a..'] },
  narw: { f1: ['....aaaa......', '..aaaaaaa.....', 'aaaaaaaakadddd', 'adddddddaa....'] },
  peng: { f1: ['.kk..', 'kkwk.', 'kwwky', 'kwwk.', 'kwwk.', '.yy..'], f2: ['.kk..', 'kkwk.', 'kwwky', 'kwwk.', 'kwwk.', 'y..y.'] },
  lotus: { f1: ['...y...', '..pyp..', '.ppppp.', 'ppppppp', '.GGGGG.'] },
  slant: { f1: ['.aaa.', 'aaaaa', 'adaaa', 'aaaaa', 'aaaaa', '.aya.', '..y..'] },
  dboat: { f1: ['aa............', 'aka.......bb..', 'aaaaaaaaaaaaab', 'bbbbbbbbbbbbbb', '.bbbbbbbbbbbb.'] },
};
// vùng: [x0, y0, x1, y1] theo toạ độ cảnh 240×150; FW = cả chiều ngang (vào từ mép này, ra mép kia)
const FW = (y0, y1) => [-16, y0, 256, y1];
// [mức, tên Việt, tên Anh, hình, kiểu chuyển động, vùng, màu đổi, cỡ]
// kiểu: fly / swim / walk (đi ngang), pop (hiện ở một chỗ), rise (bay lên), fall (rơi xuống), streak (vệt sao), flut (bay lượn quanh một chỗ)
const RAW = {
  tree: [['N', 'Bướm vàng', 'Yellow butterfly', 'bfly', 'flut', [20, 90, 220, 125], { a: '#ffd84d', b: '#ff9f43' }],
    ['N', 'Nấm đỏ chấm trắng', 'Spotted toadstool', 'mush', 'pop', [80, 110, 230, 138], { a: '#e8452c' }],
    ['N', 'Chim sẻ xanh', 'Blue sparrow', 'bird', 'fly', FW(36, 60), { a: '#4a7be0', b: '#23306b' }],
    ['R', 'Cỏ bốn lá', 'Four-leaf clover', 'clover', 'pop', [80, 112, 230, 138]],
    ['R', 'Chuồn chuồn đỏ', 'Red dragonfly', 'dfly', 'fly', FW(88, 118), { a: '#e8452c', d: '#cfe8ff' }],
    ['SR', 'Táo vàng', 'Golden apple', 'apple', 'pop', [100, 48, 140, 72], { a: '#ffd84d', b: '#c9a227' }, 2]],
  tank: [['N', 'Cá vàng', 'Goldfish', 'fish', 'swim', FW(40, 110), { a: '#ff9f43', b: '#e8602a', d: '#ffd84d' }],
    ['N', 'Sứa hồng', 'Pink jellyfish', 'jelly', 'rise', [20, 40, 220, 130], { a: '#ff8fc8', b: '#c94a8a', d: '#ffd0e6' }],
    ['N', 'Cá nóc', 'Pufferfish', 'puffer', 'swim', FW(50, 115), { a: '#f0d070', b: '#a08030', d: '#ffffff' }],
    ['R', 'Sao biển', 'Starfish', 'starf', 'pop', [10, 136, 230, 141], { a: '#ff7a5a', d: '#ffd0b0' }],
    ['R', 'Rùa biển', 'Sea turtle', 'turtle', 'swim', FW(45, 105), { a: '#8ac070', b: '#3a7a4a', d: '#a0d080' }],
    ['SR', 'Ngọc trai', 'Pearl', 'pearl', 'pop', [20, 134, 220, 140], { a: '#e8e0f8', b: '#b8a8d8', d: '#ffffff' }],
    ['SR', 'Cá ngựa vàng', 'Golden seahorse', 'horse', 'rise', [20, 40, 220, 130], { a: '#ffd84d', b: '#c9a227' }, 2]],
  port: [['N', 'Máy bay giấy', 'Paper plane', 'plane', 'fly', FW(36, 62), { a: '#ffffff', d: '#dfe6f8', b: '#b8c0d8' }],
    ['N', 'Bồ câu', 'Pigeon', 'bird', 'fly', FW(40, 65), { a: '#b0b8c8', b: '#7a8090' }],
    ['N', 'Bóng bay đỏ', 'Red balloon', 'balloon', 'rise', [10, 20, 230, 120], { a: '#e8452c', d: '#ff9a88' }],
    ['R', 'Vali vàng', 'Golden suitcase', 'suit', 'pop', [15, 124, 225, 132], { a: '#ffd84d', b: '#c9a227' }],
    ['R', 'Bóng bay trái tim', 'Heart balloon', 'heart', 'rise', [10, 20, 230, 120], { a: '#ff5a8a', d: '#ffb0c8' }],
    ['SR', 'Đĩa bay', 'Flying saucer', 'ufo', 'fly', FW(36, 70), { a: '#c0c8d8', b: '#7a8090' }, 2]],
  beach: [['N', 'Mòng biển', 'Seagull', 'bird', 'fly', FW(15, 60), { a: '#ffffff', b: '#9aa4c4' }],
    ['N', 'Vỏ ốc hồng', 'Pink seashell', 'shell', 'pop', [10, 108, 160, 140], { a: '#ff9ab8', b: '#e86890' }],
    ['N', 'Cua đỏ', 'Red crab', 'crab', 'walk', [-16, 136, 165, 136], { a: '#e8452c' }],
    ['R', 'Chai thư', 'Message in a bottle', 'bottle', 'swim', FW(80, 92), { a: '#8fd3b0', d: '#5aa080' }],
    ['R', 'Cá heo', 'Dolphin', 'dolph', 'swim', FW(76, 90), { a: '#7a98c0', b: '#4a6890', d: '#dfe8f8' }],
    ['SR', 'Sao biển vàng', 'Golden starfish', 'starf', 'pop', [10, 108, 160, 138], { a: '#ffd84d', d: '#fff3b8' }, 2]],
  space: [['N', 'Sao băng', 'Shooting star', 'pstar', 'streak', [0, 30, 240, 100], { a: '#ffffff' }],
    ['N', 'Thiên thạch', 'Meteoroid', 'rock', 'fly', FW(30, 100), { a: '#9a8a7a', b: '#5a4a3a' }],
    ['N', 'Vệ tinh nhỏ', 'Little satellite', 'sat', 'fly', FW(30, 95)],
    ['R', 'Phi hành gia lạc', 'Lost astronaut', 'astro', 'flut', [20, 35, 220, 100]],
    ['R', 'Đĩa bay xanh', 'Green saucer', 'ufo', 'fly', FW(30, 90), { a: '#8ad070', b: '#3a7a4a' }],
    ['SR', 'Sao chổi vàng', 'Golden comet', 'pstar', 'streak', [0, 30, 240, 90], { a: '#ffd84d' }, 2]],
  snow: [['N', 'Thỏ tuyết', 'Snow hare', 'bunny', 'walk', FW(112, 112), { a: '#ffffff' }],
    ['N', 'Bông tuyết pha lê', 'Crystal snowflake', 'flake', 'fall', [10, 0, 230, 130], { a: '#a8d8ff', d: '#ffffff' }],
    ['N', 'Chim cổ đỏ', 'Robin', 'bird', 'fly', FW(32, 60), { a: '#e8602a', b: '#5a3a1a' }],
    ['R', 'Cáo tuyết', 'Arctic fox', 'fox', 'walk', FW(118, 118), { a: '#f4f8ff', b: '#c8d4e8' }],
    ['R', 'Cú tuyết', 'Snowy owl', 'bird', 'fly', FW(35, 62), { a: '#ffffff', b: '#c8d4e8' }, 2],
    ['SR', 'Bông tuyết vàng', 'Golden snowflake', 'flake', 'fall', [10, 0, 230, 130], { a: '#ffd84d', d: '#fff3b8' }, 2]],
  zen: [['N', 'Cá koi', 'Koi', 'fish', 'swim', [60, 126, 160, 136], { a: '#ff6a3a', b: '#ffffff', d: '#ffffff' }],
    ['N', 'Cánh anh đào', 'Cherry petal', 'petal', 'fall', [10, 0, 230, 140], { a: '#ffb8d0', b: '#ff8fb0' }, 2],
    ['N', 'Đom đóm', 'Firefly', 'gem', 'flut', [20, 90, 220, 140], { a: '#d8ff70', b: '#90c030', d: '#ffffff' }],
    ['R', 'Hạc trắng', 'White crane', 'crane', 'fly', FW(34, 60), { a: '#ffffff' }, 2],
    ['R', 'Đèn lồng giấy', 'Paper lantern', 'lantern', 'rise', [160, 30, 230, 115], { a: '#e8452c', d: '#ffb070' }],
    ['SR', 'Hạc vàng', 'Golden crane', 'crane', 'fly', FW(34, 60), { a: '#ffd84d' }, 2]],
  cafe: [['N', 'Bánh quy mèo', 'Cat cookie', 'cookie', 'pop', [20, 80, 140, 84], { a: '#e6b070', b: '#c08040' }],
    ['N', 'Mèo mướp', 'Tabby cat', 'cat', 'walk', FW(138, 138), { a: '#c89050' }],
    ['N', 'Chuột nhắt', 'Little mouse', 'mouse', 'walk', FW(142, 142), { a: '#9aa0b0', b: '#ff9ab8' }],
    ['R', 'Latte trái tim', 'Heart latte', 'cup', 'pop', [20, 78, 140, 82], { a: '#ffffff', b: '#a8784a', d: '#dfe6f8', p: '#fff0dc' }],
    ['R', 'Bánh sừng bò', 'Croissant', 'crois', 'pop', [20, 82, 140, 86], { a: '#e8a040', b: '#b06a20' }],
    ['SR', 'Hạt cà phê vàng', 'Golden coffee bean', 'gem', 'pop', [20, 78, 140, 84], { a: '#ffd84d', b: '#c9a227', d: '#fff3b8' }, 2]],
  city: [['N', 'Bồ câu trắng', 'White dove', 'bird', 'fly', FW(34, 55), { a: '#ffffff', b: '#c0c8d8' }],
    ['N', 'Mèo đen', 'Black cat', 'cat', 'walk', FW(140, 140), { a: '#3a3048' }],
    ['N', 'Bóng bay xanh', 'Blue balloon', 'balloon', 'rise', [80, 20, 230, 125], { a: '#4a9be8', d: '#a8d8ff' }],
    ['R', 'Trực thăng đồ chơi', 'Toy helicopter', 'heli', 'fly', FW(34, 60), { a: '#ffd84d', c: '#8fd3ff' }],
    ['R', 'Đèn trời', 'Sky lantern', 'slant', 'rise', [80, 20, 230, 125], { a: '#ff9f43', d: '#ffe0a0' }],
    ['SR', 'Siêu anh hùng', 'Superhero', 'hero', 'fly', FW(34, 60), { a: '#f0c8a0' }, 2]],
  terrace: [['N', 'Chuồn chuồn ớt', 'Chili dragonfly', 'dfly', 'fly', FW(65, 110), { a: '#ff5a3a', d: '#ffe0d8' }],
    ['N', 'Bướm xanh', 'Green butterfly', 'bfly', 'flut', [20, 70, 220, 130], { a: '#8ad070', b: '#3a8a4a' }],
    ['N', 'Ếch xanh', 'Green frog', 'frog', 'pop', [15, 90, 225, 140], { a: '#5fb85a', d: '#d8f0a0' }],
    ['R', 'Chim én', 'Swallow', 'bird', 'fly', FW(15, 55), { a: '#23306b', b: '#2b2b3a' }],
    ['R', 'Nón lá bay', 'Flying conical hat', 'hat', 'fly', FW(20, 60), { a: '#e6c892', b: '#b89a60' }, 2],
    ['SR', 'Bông lúa vàng', 'Golden rice ear', 'grain', 'pop', [15, 85, 225, 135], { a: '#ffd84d', g: '#c9a227' }, 2]],
  dino: [['N', 'Thằn lằn bay nhỏ', 'Little pterosaur', 'bird', 'fly', FW(30, 60), { a: '#c08050', b: '#8a5a2a' }, 2],
    ['N', 'Trứng khủng long', 'Dinosaur egg', 'egg', 'pop', [80, 110, 200, 140], { a: '#f0e8d0', b: '#8ac070' }],
    ['N', 'Chuồn chuồn khổng lồ', 'Giant dragonfly', 'dfly', 'fly', FW(80, 115), { a: '#3a9ab0', d: '#d8f0ff' }, 2],
    ['R', 'Hóa thạch ốc cúc', 'Ammonite fossil', 'ammo', 'pop', [80, 112, 200, 140], { a: '#c8b090', b: '#8a7050' }],
    ['R', 'Khủng long con', 'Baby dinosaur', 'dino', 'walk', FW(120, 120), { a: '#6ac060' }],
    ['SR', 'Hổ phách', 'Amber', 'amber', 'pop', [80, 110, 200, 138], { a: '#ffb030', b: '#c07010', d: '#ffe0a0' }, 2]],
  desert: [['N', 'Bọ hung', 'Dung beetle', 'beetle', 'walk', FW(132, 132), { a: '#3a3048', d: '#7a6a90' }],
    ['N', 'Đại bàng', 'Eagle', 'bird', 'fly', FW(35, 70), { a: '#8a5a2a', b: '#5a3a1a' }, 2],
    ['N', 'Thằn lằn cát', 'Sand lizard', 'cham', 'walk', FW(124, 124), { a: '#d8a860', d: '#a07040' }],
    ['R', 'Cáo tai to', 'Fennec fox', 'fox', 'walk', FW(128, 128), { a: '#f0c890', b: '#d09050' }],
    ['R', 'Bình gốm cổ', 'Ancient vase', 'vase', 'pop', [10, 105, 160, 140], { a: '#d07040', b: '#2b2b3a' }, 2],
    ['SR', 'Bọ hung vàng', 'Golden scarab', 'beetle', 'pop', [10, 105, 160, 140], { a: '#ffd84d', d: '#fff3b8' }, 2]],
  jungle: [['N', 'Bướm xanh lam', 'Blue morpho', 'bfly', 'flut', [20, 80, 220, 120], { a: '#3ab0ff', b: '#1a5aa0' }],
    ['N', 'Ếch phi tiêu', 'Poison dart frog', 'frog', 'pop', [15, 112, 225, 142], { a: '#3a8aff', d: '#ffd84d' }],
    ['N', 'Vẹt đỏ', 'Scarlet macaw', 'bird', 'fly', FW(36, 70), { a: '#e8452c', b: '#4a7be0' }],
    ['R', 'Tắc kè hoa', 'Chameleon', 'cham', 'walk', FW(122, 122), { a: '#6ac060', d: '#ffd84d' }],
    ['R', 'Chim thiên đường', 'Bird of paradise', 'bird', 'fly', FW(36, 70), { a: '#ff9f43', b: '#7a3fc0' }, 2],
    ['SR', 'Lan hiếm', 'Rare orchid', 'orchid', 'pop', [15, 108, 225, 136], { a: '#d070ff', d: '#ffffff' }, 2]],
  train: [['N', 'Chim sẻ', 'Sparrow', 'bird', 'fly', FW(35, 65), { a: '#a07040', b: '#5a3a1a' }],
    ['N', 'Thỏ rừng', 'Wild rabbit', 'bunny', 'walk', FW(106, 106), { a: '#c8a070' }],
    ['N', 'Diều giấy', 'Paper kite', 'kite', 'flut', [100, 20, 230, 70], { a: '#e8452c', b: '#ffd84d' }],
    ['R', 'Vé tàu vàng', 'Golden ticket', 'ticket', 'fall', [100, 0, 230, 110], { a: '#ffd84d', b: '#c9a227' }],
    ['R', 'Khinh khí cầu nhỏ', 'Little hot-air balloon', 'balloon', 'rise', [100, 15, 230, 100], { a: '#ff9f43', d: '#ffd84d' }, 2],
    ['SR', 'Đồng hồ bỏ túi', 'Pocket watch', 'watch', 'pop', [120, 100, 230, 140], { a: '#ffd84d' }, 2]],
  balloon: [['N', 'Bóng bay tim', 'Heart balloon', 'heart', 'rise', [10, 10, 230, 115], { a: '#ff5a8a', d: '#ffb0c8' }],
    ['N', 'Hải âu', 'Albatross', 'bird', 'fly', FW(40, 100), { a: '#ffffff', b: '#7a8090' }],
    ['N', 'Bong bóng xà phòng', 'Soap bubble', 'bubble', 'rise', [10, 10, 230, 115], { c: '#a8e0ff', w: '#ffffff' }, 2],
    ['R', 'Diều rồng', 'Dragon kite', 'dkite', 'fly', FW(40, 100), { a: '#e8452c', b: '#ffd84d', d: '#ffd84d' }, 2],
    ['R', 'Khinh khí cầu cá voi', 'Whale balloon', 'whale', 'fly', FW(40, 95), { a: '#4a7be0', d: '#dfe8f8' }, 2],
    ['SR', 'Thảm bay', 'Magic carpet', 'carpet', 'fly', FW(40, 100), { a: '#c0302a', b: '#7a3fc0' }, 2]],
  study: [['N', 'Bút chì vàng', 'Yellow pencil', 'pencil', 'pop', [150, 92, 230, 94], { a: '#ffd84d', t: '#f0c8a0', p: '#ff8fc8' }],
    ['N', 'Nhện nhỏ', 'Little spider', 'spider', 'fall', [20, 0, 230, 80]],
    ['N', 'Ngôi sao giấy', 'Paper star', 'pstar', 'fall', [20, 0, 230, 90], { a: '#ffd84d' }],
    ['R', 'Hạc giấy', 'Paper crane', 'crane', 'fly', FW(15, 55), { a: '#ff8fc8' }],
    ['R', 'Chuột hamster', 'Hamster', 'hamst', 'walk', [140, 90, 256, 90], { a: '#f0c070', d: '#ffffff' }],
    ['SR', 'Sách phép thuật', 'Spell book', 'book', 'flut', [20, 15, 230, 55], { a: '#7a3fc0', b: '#ffd84d', w: '#fff3dc' }, 2]],
  castle: [['N', 'Đom đóm', 'Firefly', 'gem', 'flut', [20, 95, 220, 140], { a: '#d8ff70', b: '#90c030', d: '#ffffff' }],
    ['N', 'Cú mèo', 'Owl', 'bird', 'fly', FW(34, 65), { a: '#a07040', b: '#5a3a1a' }, 2],
    ['N', 'Tiên nhỏ', 'Little fairy', 'fairy', 'flut', [20, 40, 220, 110], { a: '#8fd3ff', d: '#e8f8ff' }],
    ['R', 'Ếch đội vương miện', 'Crowned frog', 'frog', 'pop', [15, 118, 225, 140], { a: '#5fb85a', d: '#ffd84d' }],
    ['R', 'Chìa khóa vàng', 'Golden key', 'key', 'pop', [15, 118, 225, 140], { a: '#ffd84d' }, 2],
    ['SR', 'Kỳ lân', 'Unicorn', 'unic', 'walk', FW(128, 128), { a: '#ffffff', y: '#ffd84d', p: '#ff8fc8' }, 2]],
  bee: [['N', 'Bọ rùa', 'Ladybird', 'lady', 'pop', [15, 100, 225, 140], { a: '#e8452c' }, 2],
    ['N', 'Bướm cam', 'Orange butterfly', 'bfly', 'flut', [20, 70, 220, 125], { a: '#ff9f43', b: '#c05a10' }],
    ['N', 'Sâu xanh', 'Green caterpillar', 'cater', 'walk', FW(142, 142), { a: '#8ad070' }],
    ['R', 'Chim ruồi', 'Hummingbird', 'bird', 'flut', [20, 45, 220, 90], { a: '#2fb8a0', b: '#7a3fc0', y: '#2b2b3a' }],
    ['R', 'Ong chúa', 'Queen bee', 'qbee', 'fly', FW(45, 85), { d: '#dff0ff' }, 2],
    ['SR', 'Hũ mật vàng', 'Golden honey jar', 'honey', 'pop', [15, 100, 225, 135], { a: '#ffb030', y: '#ffe070' }, 2]],
  arctic: [['N', 'Cá tuyết', 'Cod', 'fish', 'swim', FW(139, 146), { a: '#8a9ab0', b: '#5a6a80', d: '#dfe8f8' }],
    ['N', 'Hải âu Bắc Cực', 'Arctic tern', 'bird', 'fly', FW(35, 80), { a: '#ffffff', b: '#9aa4c4', y: '#e8452c' }],
    ['N', 'Cánh cụt con', 'Penguin chick', 'peng', 'walk', [5, 118, 175, 118]],
    ['R', 'Hải cẩu con', 'Seal pup', 'seal', 'pop', [15, 112, 165, 118], { a: '#e8ecf4', d: '#c0c8d8' }],
    ['R', 'Sao băng cực quang', 'Aurora meteor', 'pstar', 'streak', [0, 35, 240, 80], { a: '#7affc8' }],
    ['SR', 'Kỳ lân biển', 'Narwhal', 'narw', 'swim', FW(136, 146), { a: '#9aa8c0', d: '#ffffff' }, 2]],
  hoian: [['N', 'Hoa đăng', 'Lotus lantern', 'lotus', 'swim', FW(115, 140)],
    ['N', 'Đèn trời', 'Sky lantern', 'slant', 'rise', [10, 30, 230, 110], { a: '#ff9f43', d: '#ffe0a0' }],
    ['N', 'Cá chép đỏ', 'Red carp', 'fish', 'swim', FW(118, 145), { a: '#e8452c', b: '#a8281a', d: '#ffd84d' }],
    ['R', 'Bướm đêm', 'Moon moth', 'bfly', 'flut', [20, 82, 220, 108], { a: '#b8f0c0', b: '#6ac090' }],
    ['R', 'Thuyền rồng nhỏ', 'Little dragon boat', 'dboat', 'swim', FW(116, 140), { a: '#e8452c', b: '#ffd84d' }],
    ['SR', 'Cá chép hóa rồng', 'Golden carp', 'fish', 'swim', FW(118, 145), { a: '#ffd84d', b: '#c9a227', d: '#fff3b8' }, 2]],
};
export const TIER = { N: { coins: 10, col: '#9ad0ff', w: 72 }, R: { coins: 30, col: '#c98aff', w: 23 }, SR: { coins: 100, col: '#ffd84d', w: 5 } };
const KEYS = ['tree', 'tank', 'port', 'beach', 'space', 'snow', 'zen', 'cafe', 'city', 'terrace', 'dino', 'desert', 'jungle', 'train', 'balloon', 'study', 'castle', 'bee', 'arctic', 'hoian'];
export const RARE = KEYS.map(k => RAW[k].map(([tier, vi, en, spr, mv, area, pal, sc], i) => ({ id: `${k}-${i}`, tier, vi, en, spr, mv, area, pal: pal || {}, sc: sc || 1 })));
export const ALL = RARE.flat();

// ---------- vẽ ----------
function grid(it, f2) {
  const s = SPR[it.spr], rows = (f2 && s.f2) || s.f1, w = Math.max(...rows.map(r => r.length));
  return { rows, w, h: rows.length };
}
export function size(it) { const g = grid(it); return [g.w * it.sc, g.h * it.sc]; }
// vẽ một vật (toạ độ góc trên trái); flip: quay mặt sang trái; shadow: chỉ bóng đen (sổ sưu tập chưa gặp)
export function paint(ctx, it, x, y, o = {}) {
  const { rows, w } = grid(it, o.f2), sc = it.sc * (o.k || 1), pal = { ...PAL, ...it.pal };
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.' || !pal[ch]) continue; ctx.fillStyle = o.shadow ? o.shadow : pal[ch]; ctx.fillRect(Math.round(x + (o.flip ? w - 1 - i : i) * sc), Math.round(y + j * sc), sc, sc); } });
}

// ---------- một vật đang hiện trong cảnh ----------
const DUR = { fly: 20, swim: 22, walk: 24, pop: 14, rise: 18, fall: 18, streak: 12, flut: 16 };
export function spawn(theme, now) {
  const list = RARE[theme]; if (!list) return null;
  let r = Math.random() * 100, tier = 'N'; for (const k of ['SR', 'R', 'N']) { if (r < TIER[k].w) { tier = k; break; } r -= TIER[k].w; }
  const pool = list.filter(x => x.tier === tier), it = pool[Math.floor(Math.random() * pool.length)] || list[0];
  const [x0, y0, x1, y1] = it.area, [w, h] = size(it), dir = Math.random() < .5 ? 1 : -1;
  return { it, t0: now, dur: DUR[it.mv], dir, rx: x0 + Math.random() * Math.max(0, x1 - x0 - w), ry: y0 + Math.random() * Math.max(0, y1 - y0 - (it.mv === 'walk' ? 0 : h)), ph: Math.random() * 6, w, h, x: -99, y: -99, caught: 0 };
}
function place(o, now) {
  const it = o.it, u = Math.min(1, (now - o.t0) / o.dur), [x0, y0, x1, y1] = it.area, s = now - o.t0;
  let x = o.rx, y = o.ry, flip = false;
  if (it.mv === 'fly' || it.mv === 'swim' || it.mv === 'walk') {
    const a = x0, b = x1 - o.w, p = o.dir > 0 ? u : 1 - u; x = a + (b - a) * p; flip = o.dir < 0;
    y = it.mv === 'walk' ? y1 - o.h : o.ry + Math.sin(s * (it.mv === 'fly' ? 1.6 : 1.1) + o.ph) * (it.mv === 'fly' ? 4 : 2);
  } else if (it.mv === 'rise') { y = y1 - o.h - (y1 - y0 - o.h) * u; x = o.rx + Math.sin(s * .9 + o.ph) * 5; }
  else if (it.mv === 'fall') { y = y0 + (y1 - y0 - o.h) * u; x = o.rx + Math.sin(s * 1.3 + o.ph) * 7; flip = Math.sin(s * 1.3 + o.ph) < 0; }
  else if (it.mv === 'streak') { const a = o.dir > 0; x = a ? x0 + (x1 - x0 - o.w) * u : x1 - o.w - (x1 - x0 - o.w) * u; y = y0 + (y1 - y0 - o.h) * u; flip = !a; }
  else if (it.mv === 'flut') { x = o.rx + Math.sin(s * .7 + o.ph) * 18; y = o.ry + Math.sin(s * 1.9 + o.ph) * 6; flip = Math.cos(s * .7 + o.ph) < 0; }
  else { y = o.ry + (Math.sin(s * 2 + o.ph) > .6 ? -1 : 0); } // pop: nhún nhẹ
  o.x = x; o.y = y; o.flip = flip; o.u = u;
}
// vẽ vật đang hiện: trả về false khi đã hết giờ
export function draw(ctx, o, now) {
  place(o, now);
  const it = o.it, s = now - o.t0, fade = Math.min(1, s / .8, (o.dur - s) / 1.5);
  if (o.caught) { // vừa bắt: bay lên, lấp lánh rồi tan
    const k = (now - o.caught) / 1.1; if (k >= 1) return false;
    ctx.globalAlpha = 1 - k; paint(ctx, it, o.cx, o.cy - k * 14, { flip: o.flip });
    sparkle(ctx, o.cx + o.w / 2, o.cy + o.h / 2 - k * 14, 6 + k * 16, TIER[it.tier].col, now); ctx.globalAlpha = 1; return true;
  }
  if (s >= o.dur) return false;
  ctx.globalAlpha = Math.max(0, fade);
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2, col = TIER[it.tier].col, pulse = .5 + .5 * Math.sin(now * 3);
  glowAt(ctx, cx, cy, Math.max(o.w, o.h) * .8 + 3, col, it.tier === 'N' ? .14 + .06 * pulse : it.tier === 'R' ? .22 + .1 * pulse : .3 + .15 * pulse);
  if (it.mv === 'streak') { for (let i = 1; i <= 14; i++) { ctx.globalAlpha = Math.max(0, fade) * (1 - i / 15) * .8; ctx.fillStyle = (PAL[it.pal.a] || it.pal.a || '#fff'); ctx.fillRect(Math.round(cx - (o.dir > 0 ? i * 2 : -i * 2)), Math.round(cy - i * ((it.area[3] - it.area[1]) / (it.area[2] - it.area[0])) * 2), it.sc, it.sc); } ctx.globalAlpha = Math.max(0, fade); }
  paint(ctx, it, o.x, o.y, { flip: o.flip, f2: Math.floor(s * 4) % 2 === 1 });
  if (it.tier === 'SR') sparkle(ctx, cx, cy, Math.max(o.w, o.h) * .7 + 4, '#fff3b8', now);
  ctx.globalAlpha = 1; return true;
}
function glowAt(ctx, x, y, r, col, a) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.globalAlpha *= .6; ctx.beginPath(); ctx.arc(x, y, r * .65, 0, 6.283); ctx.fill(); ctx.restore(); }
function sparkle(ctx, x, y, r, col, now) {
  ctx.fillStyle = col;
  for (let i = 0; i < 4; i++) { const a = now * 1.4 + i * 1.571, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r * .8), on = Math.sin(now * 6 + i * 2) > -.2; if (!on) continue; ctx.fillRect(px, py - 1, 1, 3); ctx.fillRect(px - 1, py, 3, 1); }
}
// chạm trúng (vùng chạm rộng hơn hình để dễ bấm)
export function hit(o, x, y) { return !o.caught && x >= o.x - 8 && x <= o.x + o.w + 8 && y >= o.y - 8 && y <= o.y + o.h + 8; }
