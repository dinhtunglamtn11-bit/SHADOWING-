// Hộp thư: thư soạn sẵn (dùng khi hàng đợi của bạn đã hết), hai prompt nhập bài, và các mục báo.
// Thư soạn sẵn là lời viết riêng cho app và tục ngữ dân gian; không chép lời của tác giả còn bản quyền.

export const STARTERS = [
  ['cheer', 'Lame', 'Chào buổi học mới', 'Hôm nay không cần học thật nhiều đâu. Chỉ cần bắt đầu.\nMở một video, hoặc lật năm tấm thẻ, thế là cái khó nhất đã qua rồi.\n\nMình đợi ở đây nhé.'],
  ['proverb', 'Cụ Rùa', 'Nước chảy đá mòn', '水滴石穿\nshuǐ dī shí chuān\n\nGiọt nước nhỏ mãi cũng xuyên được đá. Mỗi ngày một chút, đừng xem thường chút ấy.'],
  ['story', 'Lame', 'Cái cây trước cửa sổ', 'Có người trồng một cái cây trước cửa sổ và ngày nào cũng nhìn xem nó cao thêm chưa. Một tuần, một tháng, cây vẫn y như cũ.\nNgười ấy chán, thôi không nhìn nữa, chỉ tưới.\nĐến mùa mưa, một sáng mở cửa ra thì cành đã che nửa khung kính.\n\nCái gì lớn chậm thường lớn lúc mình không để ý.'],
  ['proverb', 'Cụ Rùa', 'Nghìn dặm', '千里之行，始于足下\nqiān lǐ zhī xíng, shǐ yú zú xià\n\nĐường nghìn dặm bắt đầu từ một bước chân.'],
  ['cheer', 'Lame', 'Nếu hôm qua bạn nghỉ', 'Không sao cả. Nghỉ một ngày không xóa được những gì bạn đã nhớ.\nHôm nay làm một việc nhỏ thôi, mười câu cũng được. Quay lại là giỏi rồi.'],
  ['proverb', 'Cụ Rùa', 'Bảy lần ngã', '七転び八起き\nななころびやおき (nanakorobi yaoki)\n\nNgã bảy lần, đứng dậy tám lần.'],
  ['proverb', 'Cụ Rùa', 'Bắt đầu', '시작이 반이다\nsijagi banida\n\nBắt đầu được là đã xong một nửa.'],
  ['story', 'Cụ Rùa', 'Chiếc cốc đầy', 'Một cậu học trò đến xin học, nói liền một hồi những điều mình đã biết. Thầy rót trà cho cậu, rót mãi đến khi tràn ra bàn.\n"Đầy rồi ạ!" cậu kêu.\nThầy gật đầu: "Ừ. Cốc đầy thì không rót thêm được."\n\nHôm nay cứ làm một chiếc cốc vơi.'],
  ['think', 'Lame', 'Sai là chuyện tốt', 'Mỗi lần sai, Sổ lỗi giữ lại cho bạn một chỗ cần ôn. Người không sai lần nào chỉ là người đang ôn cái đã biết.'],
  ['proverb', 'Cụ Rùa', 'Có công mài sắt', 'Có công mài sắt, có ngày nên kim.\n\nCâu này cũ lắm rồi, mà lần nào cũng đúng.'],
  ['lesson', 'Lame', 'Đọc to lên', 'Thử đọc thành tiếng một câu bạn thích hôm nay. Miệng cũng cần nhớ, không chỉ mắt.'],
  ['proverb', 'Cụ Rùa', 'Quen tay', '熟能生巧\nshú néng shēng qiǎo\n\nLàm quen rồi sẽ khéo.'],
  ['msg', 'Mèo mướp', 'Nhắc nhỏ', 'Uống nước đi. Ngồi thẳng lưng lên.\nXong rồi hãy học tiếp, mình đang nhìn đấy.'],
  ['story', 'Lame', 'Người đi đường', 'Hai người cùng đi lên núi. Người thứ nhất cứ ngẩng nhìn đỉnh rồi than sao xa quá. Người thứ hai chỉ nhìn năm bước trước mặt, thỉnh thoảng dừng lại ngắm hoa.\nChiều xuống, người thứ hai đã ở trên đỉnh, còn lấy làm lạ: "Ơ, đến rồi à?"'],
  ['proverb', 'Cụ Rùa', 'Đi một ngày đàng', 'Đi một ngày đàng, học một sàng khôn.\n\nXem một video lạ, đọc một mẩu tin lạ cũng là đi đàng đấy.'],
  ['cheer', 'Lame', 'Khen bạn một câu', 'Bạn vẫn đang ở đây, vẫn mở app, vẫn đọc đến dòng này. Chừng đó đã đáng được khen rồi.'],
  ['proverb', 'Cụ Rùa', 'Học đến già', '活到老，学到老\nhuó dào lǎo, xué dào lǎo\n\nSống đến già, học đến già.'],
  ['lesson', 'Lame', 'Một từ cho hôm nay', 'Chọn một từ bất kỳ trong sổ, đặt với nó một câu về chính ngày hôm nay của bạn. Từ nào dính với đời mình thì nhớ lâu.'],
  ['proverb', 'Cụ Rùa', 'Kiến tha lâu', 'Kiến tha lâu cũng đầy tổ.\n\nXu cũng vậy, mà từ vựng cũng vậy.'],
  ['proverb', 'Cụ Rùa', 'Có chí', '有志者事竟成\nyǒu zhì zhě shì jìng chéng\n\nNgười có chí thì việc rồi cũng thành.'],
  ['story', 'Cụ Rùa', 'Hạt tre', 'Có giống tre mấy năm đầu gần như không nhú khỏi đất. Người ta bảo suốt thời gian ấy nó lo mọc rễ.\nRồi đến một mùa, nó vươn lên rất nhanh.\n\nNhững ngày bạn thấy mình không tiến bộ, có thể là ngày rễ đang mọc.'],
  ['lesson', 'Lame', 'Ngủ cũng là học', 'Học xong thì đi ngủ sớm một chút. Trí nhớ làm việc rất chăm trong lúc bạn ngủ.'],
  ['proverb', 'Cụ Rùa', 'Mỗi khởi đầu', '万事开头难\nwàn shì kāi tóu nán\n\nViệc gì lúc đầu cũng khó. Khó là bình thường.'],
  ['msg', 'Mèo mướp', 'Báo cáo của mèo', 'Hôm nay mình đã ngủ 16 tiếng. Phần học để bạn lo.'],
];

// ---------- mỗi loại thư một bộ giấy ----------
// paper: màu giấy · ink: màu tiêu đề · band: màu viền chính · line: dòng kẻ · env: [thân sau, thân trước, nắp] · seal: [sáp, viền sáp]
// tile: họa tiết khung (một ô SVG 24×24 lặp lại); chữ luôn nằm trên giấy trơn để dễ đọc
const tile = (bg, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'><rect width='24' height='24' fill='${bg}'/>${body}</svg>`)}")`;
const heart = (x, y, c) => `<path d='M${x} ${y + 2}h2v-2h2v2h2v-2h2v2h2v4h-2v2h-2v2h-2v-2h-2v-2h-2z' fill='${c}'/>`;
const star = (x, y, c) => `<path d='M${x + 3} ${y}h2v3h3v2h-3v3h-2v-3h-3v-2h3z' fill='${c}'/>`;
const dot = (x, y, s, c) => `<rect x='${x}' y='${y}' width='${s}' height='${s}' fill='${c}'/>`;
export const LETTER_TYPES = {
  msg: { icon: '💌', name: 'Lời nhắn', paper: '#fff6f4', ink: '#a02c45', band: '#e8677d', line: '#f6d3d8', env: ['#e79aa6', '#f7b9c2', '#f09fab'], seal: ['#c8283c', '#7a1526'],
    tile: tile('#f7a8b4', heart(1, 2, '#fff1f3') + heart(13, 14, '#d94f68')) },
  story: { icon: '📖', name: 'Câu chuyện', paper: '#f5f7ff', ink: '#2b3a82', band: '#4a5bb5', line: '#d5dcf5', env: ['#7d8fd0', '#a9b8ee', '#8d9fdc'], seal: ['#f2c14e', '#a87b12'],
    tile: tile('#3f4f9e', star(2, 2, '#ffe28a') + dot(17, 6, 2, '#cfd8ff') + dot(9, 17, 2, '#cfd8ff') + star(13, 13, '#fff6cf')) },
  proverb: { icon: '🪷', name: 'Châm ngôn', paper: '#f4fbf4', ink: '#1f6248', band: '#3d9470', line: '#cfe8d9', env: ['#7fbf9b', '#aedcc0', '#8fcaa8'], seal: ['#c8283c', '#7a1526'],
    tile: tile('#4f9f7b', "<g fill='none' stroke='#cdeedb' stroke-width='2' shape-rendering='auto'><circle cx='12' cy='24' r='11'/><circle cx='12' cy='24' r='6'/><circle cx='0' cy='12' r='11'/><circle cx='24' cy='12' r='11'/></g>") },
  cheer: { icon: '🌞', name: 'Động viên', paper: '#fff9ee', ink: '#a8530a', band: '#f08a24', line: '#fbe0bd', env: ['#f0a85a', '#ffcb85', '#f7b76a'], seal: ['#d9480f', '#8a2a05'],
    tile: tile('#f59a3a', "<path d='M0 24L24 0M-6 6L6 -6M18 30L30 18' stroke='#ffd9a0' stroke-width='6'/>") },
  wish: { icon: '🎁', name: 'Lời chúc', paper: '#fffbe9', ink: '#8a1f1f', band: '#d13b3b', line: '#f3e2ad', env: ['#c23a3a', '#e25555', '#d14646'], seal: ['#f2c14e', '#a87b12'],
    tile: tile('#c93636', dot(2, 3, 3, '#ffd84d') + dot(14, 2, 2, '#fff') + dot(9, 11, 3, '#7ec3ff') + dot(19, 13, 3, '#ffd84d') + dot(3, 18, 2, '#9be38f') + dot(15, 20, 2, '#ffb3c0')) },
  lesson: { icon: '📝', name: 'Bài học', paper: '#f2fbfc', ink: '#11606b', band: '#1c97a6', line: '#c9e9ed', env: ['#6cbac4', '#9bd8df', '#7fc7d0'], seal: ['#e0703a', '#8f3d17'],
    tile: tile('#2aa0ae', "<path d='M0 .5H24M.5 0V24M0 12.5H24M12.5 0V24' stroke='#bfeaf0' stroke-width='1'/>" + dot(5, 5, 3, '#ffe08a')) },
  think: { icon: '🌙', name: 'Suy ngẫm', paper: '#f9f6ff', ink: '#4b2d82', band: '#7b57c2', line: '#e2d8f5', env: ['#9d86cf', '#c1afea', '#ac96da'], seal: ['#5a3d99', '#321f60'],
    tile: tile('#6d4cb0', "<circle cx='7' cy='8' r='5' fill='#ffe9a8' shape-rendering='auto'/><circle cx='10' cy='6' r='5' fill='#6d4cb0' shape-rendering='auto'/>" + dot(17, 17, 2, '#d9ccff') + dot(18, 4, 1, '#d9ccff') + dot(4, 19, 1, '#d9ccff')) },
  poem: { icon: '🌸', name: 'Thơ', paper: '#fff8fc', ink: '#93306b', band: '#c9559a', line: '#f4d6e8', env: ['#d98fbc', '#f0b8da', '#e5a2cb'], seal: ['#a8327a', '#661a48'],
    tile: tile('#eab0d2', "<g fill='#fff2f9' shape-rendering='auto'><circle cx='7' cy='4' r='3'/><circle cx='10' cy='7' r='3'/><circle cx='7' cy='10' r='3'/><circle cx='4' cy='7' r='3'/></g><circle cx='7' cy='7' r='2' fill='#d4569c' shape-rendering='auto'/><path d='M16 16h4v2h2v2h-4v-2h-2z' fill='#8cc07a'/>") },
  self: { icon: '⏳', name: 'Thư mình gửi', paper: '#fffdf2', ink: '#2d1f47', band: '#3f6fb5', line: '#e6dcc0', env: ['#d9b978', '#f0d596', '#e8c880'], seal: ['#2f5fa8', '#17355f'],
    tile: tile('#fffdf2', "<path d='M-6 18L18 -6M18 42L42 18' stroke='#d8434a' stroke-width='6'/><path d='M-6 42L42 -6' stroke='#3f6fb5' stroke-width='6'/>") },
};

export const CATS = {
  'thời sự': { icon: '🗞', art: ['city', 'mic', 'news', 'megaphone'] },
  'thế giới': { icon: '🌍', art: ['globe', 'map', 'compass', 'flags'] },
  'kinh tế': { icon: '📈', art: ['chart', 'coins', 'piggy', 'scales'] },
  'khoa học': { icon: '🔬', art: ['flask', 'atom', 'microscope', 'magnet'] },
  'công nghệ': { icon: '💻', art: ['screen', 'robot', 'phone', 'satellite'] },
  'văn hóa': { icon: '🎭', art: ['temple', 'lantern', 'masks', 'fan'] },
  'thể thao': { icon: '⚽', art: ['ball', 'trophy', 'bicycle', 'medal'] },
  'giáo dục': { icon: '🎓', art: ['book', 'gradcap', 'pencil', 'blackboard'] },
  'sức khỏe': { icon: '🩺', art: ['heart', 'apple', 'dumbbell', 'medicine'] },
  'du lịch': { icon: '✈️', art: ['plane', 'tent', 'suitcase', 'lighthouse'] },
  'giải trí': { icon: '🎬', art: ['music', 'balloons', 'dice', 'kite'] },
  'môi trường': { icon: '🌱', art: ['tree', 'turbine', 'recycle', 'leaf'] },
  'đời sống': { icon: '🏠', art: ['house', 'coffee', 'bed', 'clock'] },
  'ẩm thực': { icon: '🍜', art: ['noodle', 'cake', 'teapot', 'icecream'] },
  'thiên nhiên': { icon: '🌸', art: ['valley', 'flower', 'waterfall', 'cactus'] },
  'động vật': { icon: '🐱', art: ['cat', 'fish', 'bird', 'butterfly'] },
  'vũ trụ': { icon: '🚀', art: ['planet', 'rocket', 'moon', 'telescope'] },
  'lịch sử': { icon: '⏳', art: ['pyramid', 'hourglass', 'scroll', 'castle'] },
  'nghệ thuật': { icon: '🎨', art: ['palette', 'frame', 'vase', 'easel'] },
  'âm nhạc': { icon: '🎵', art: ['guitar', 'headphones', 'piano', 'drum'] },
  'điện ảnh': { icon: '🎞', art: ['clapper', 'reel', 'camera', 'popcorn'] },
  'giao thông': { icon: '🚌', art: ['bus', 'boat', 'train', 'signal'] },
  'thời tiết': { icon: '🌦', art: ['rain', 'sunny', 'snow', 'rainbow'] },
  'xã hội': { icon: '👥', art: ['people', 'bubbles', 'handshake', 'gift'] },
  'sách': { icon: '📚', art: ['stack', 'lamp', 'shelf', 'quill'] },
  'ngôn ngữ': { icon: '🔤', art: ['letters', 'talk', 'hangul', 'dictionary'] },
  'việc làm': { icon: '💼', art: ['briefcase', 'gears', 'calendar', 'laptop'] },
  'khác': { icon: '📌', art: ['pin', 'envelope', 'star', 'question'] },
};

export const LETTER_PROMPT = `Bạn viết thư cho "Hộp thư" trong app học ngôn ngữ của tôi. Mỗi ngày app mở một lá.

YÊU CẦU
- Viết [SỐ LƯỢNG, ví dụ 30] lá thư ngắn (mỗi lá 2 đến 8 dòng), giọng ấm áp, không giáo điều.
- Trộn nhiều loại. Mỗi loại có giấy viết thư màu và họa tiết riêng, nên ghi đúng một trong tám tên sau ở dòng "Loại" (trong ngoặc là phạm vi):
  lời nhắn (hỏi han, tâm sự) · câu chuyện (truyện ngắn) · châm ngôn (tục ngữ, danh ngôn) · động viên (tiếp sức khi nản)
  lời chúc (mừng dịp vui, ngày lễ) · bài học (mẹo học, kinh nghiệm) · suy ngẫm (câu hỏi để tự nghĩ) · thơ (vài câu thơ tự sáng tác)
- Tên loại luôn viết bằng tiếng Việt, đúng như trên. Ghi sai thì thành "lời nhắn".
- Chủ đề tôi muốn: [ví dụ: kiên trì, đi làm, du lịch... hoặc để trống]
- Ngôn ngữ tôi đang học: [ví dụ: tiếng Trung]. Với châm ngôn bằng ngôn ngữ này, ghi nguyên văn, phiên âm, rồi nghĩa tiếng Việt.
- Chỉ ghi tên người nói khi bạn chắc chắn đúng; không chắc thì ghi là tục ngữ hoặc bỏ tên. Không chép nguyên bài viết hay lời bài hát có bản quyền.
- Người gửi: tự chọn trong Lame, Cụ Rùa, Mèo mướp. Mèo mướp viết vui, tỉnh bơ, không viết tiếng kêu kiểu "meo meo".

CHỈ TRẢ VỀ đúng cú pháp sau, mỗi lá một khối, không thêm lời nào khác:

===THƯ===
Loại: lời nhắn
Người gửi: Lame
Tiêu đề: ...
Nội dung:
...
===HẾT===
===THƯ===
Loại: châm ngôn
Người gửi: Cụ Rùa
Tiêu đề: ...
Nội dung:
...
===HẾT===`;

export const newsPrompt = (date = '[năm-tháng-ngày]', edition = 'sáng') => `Bạn là biên tập viên dàn trang "Bản tin" trong app của tôi. Tôi sẽ dán nội dung (hoặc đưa chủ đề) ở cuối.

YÊU CẦU
- Mỗi lần chỉ soạn MỘT tờ báo: đúng một khối ===BÁO=== ... ===HẾT===.
- Chia nội dung thành các mục theo chủ đề; mỗi mục có tiêu đề ngắn như tít báo, thân bài chia đoạn ngắn.
- Mỗi mục gắn đúng MỘT chuyên mục. App tự chọn biểu tượng và tranh minh họa theo chuyên mục, nên đừng mô tả hay chèn ảnh. Chọn cái sát nội dung nhất trong danh sách (trong ngoặc là phạm vi):
  thời sự (sự việc mới trong nước) · thế giới (tin quốc tế) · xã hội (con người, cộng đồng) · đời sống (nhà cửa, thói quen hằng ngày)
  kinh tế (tiền, thị trường, doanh nghiệp) · việc làm (nghề nghiệp, công sở) · công nghệ (thiết bị, phần mềm, AI) · khoa học (nghiên cứu, phát hiện)
  vũ trụ (thiên văn, không gian) · môi trường (khí hậu, bảo vệ môi trường) · thiên nhiên (cảnh quan, cây cỏ) · động vật (thú cưng, muông thú) · thời tiết (mưa nắng, dự báo)
  giáo dục (học tập, thi cử) · ngôn ngữ (từ vựng, ngữ pháp, cách học tiếng) · sách (đọc sách, viết lách) · lịch sử (chuyện xưa, di tích)
  văn hóa (phong tục, lễ hội) · nghệ thuật (hội họa, thủ công) · âm nhạc (bài hát, nhạc cụ) · điện ảnh (phim, diễn viên) · giải trí (trò chơi, chuyện vui)
  thể thao (thi đấu, vận động) · sức khỏe (y tế, dinh dưỡng) · ẩm thực (món ăn, đồ uống) · du lịch (điểm đến, hành trình) · giao thông (xe cộ, đi lại) · khác (không hợp mục nào)
- Tên chuyên mục luôn viết bằng tiếng Việt, đúng như trên, kể cả khi bài viết bằng ngôn ngữ khác. Ghi sai tên thì thành "khác".
- Nếu một mục hợp với nhiều chuyên mục, ưu tiên chuyên mục chưa dùng trong tờ này để tranh đỡ lặp.
- Chỉ dùng thông tin tôi đưa. Không bịa số liệu, tên người, trích dẫn. Chỗ nào không rõ thì bỏ.
- Một tờ nên có 3 đến 6 mục.
- Đây là báo ${edition}, phát hành ngày ${date}. Giữ nguyên hai dòng “Ngày:” và “Buổi:” như mẫu bên dưới.
- Nội dung phải đủ chi tiết, KHÔNG được quá ngắn: mỗi mục 3 đến 5 đoạn, ít nhất khoảng 150 từ (tiếng Trung: ít nhất 200 chữ), nêu rõ bối cảnh, diễn biến, số liệu, nguyên nhân và hệ quả nếu nguồn có. Không bịa thêm để kéo dài.

CÂU HỎI (bắt buộc, đặt ở cuối MỖI mục)
- Mỗi mục có 3 đến 4 câu True / False / Not Given.
- Câu hỏi phải bắt người đọc SUY LUẬN LOGIC và PHÂN TÍCH: nối các ý ở nhiều đoạn, so sánh, rút ra hệ quả, nhận ra khái quát quá mức hay lẫn lộn nguyên nhân với tương quan. Không chỉ dò lại đúng chữ trong bài.
- TRUE: suy ra chắc chắn được từ bài. FALSE: trái với bài. NOT GIVEN: bài không đủ cơ sở để kết luận đúng hay sai. Trộn đều ba loại, không theo thứ tự đoán được.
- Mỗi câu một dòng, đúng mẫu: ? câu khẳng định | TRUE hoặc FALSE hoặc NOT GIVEN | giải thích ngắn vì sao, dựa vào chỗ nào trong bài
- Trong câu và phần giải thích không dùng dấu |.
- Ngôn ngữ bài viết: [ví dụ: tiếng Việt, hoặc tiếng Trung kèm một đoạn tóm tắt tiếng Việt cuối mỗi mục]

CHỈ TRẢ VỀ đúng cú pháp sau, không thêm lời nào khác:

===BÁO===
Tên báo: Nhật Báo Lame
Ngày: ${date}
Buổi: ${edition}
##[kinh tế] Tiêu đề mục thứ nhất
Đoạn thứ nhất.

Đoạn thứ hai.
? Câu khẳng định thứ nhất | TRUE | Giải thích.
? Câu khẳng định thứ hai | FALSE | Giải thích.
? Câu khẳng định thứ ba | NOT GIVEN | Giải thích.
##[khoa học] Tiêu đề mục thứ hai
Đoạn...
? Câu khẳng định | TRUE | Giải thích.
===HẾT===

NỘI DUNG / CHỦ ĐỀ CỦA TÔI:
[dán vào đây]`;
