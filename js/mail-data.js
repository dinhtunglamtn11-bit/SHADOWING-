// Hộp thư: thư soạn sẵn (dùng khi hàng đợi của bạn đã hết), hai prompt nhập bài, và các mục báo.
// Thư soạn sẵn là lời viết riêng cho app và tục ngữ dân gian; không chép lời của tác giả còn bản quyền.

export const STARTERS = [
  ['msg', 'Lame', 'Chào buổi học mới', 'Hôm nay không cần học thật nhiều đâu. Chỉ cần bắt đầu.\nMở một video, hoặc lật năm tấm thẻ, thế là cái khó nhất đã qua rồi.\n\nMình đợi ở đây nhé.'],
  ['proverb', 'Cụ Mèo', 'Nước chảy đá mòn', '水滴石穿\nshuǐ dī shí chuān\n\nGiọt nước nhỏ mãi cũng xuyên được đá. Mỗi ngày một chút, đừng xem thường chút ấy.'],
  ['story', 'Lame', 'Cái cây trước cửa sổ', 'Có người trồng một cái cây trước cửa sổ và ngày nào cũng nhìn xem nó cao thêm chưa. Một tuần, một tháng, cây vẫn y như cũ.\nNgười ấy chán, thôi không nhìn nữa, chỉ tưới.\nĐến mùa mưa, một sáng mở cửa ra thì cành đã che nửa khung kính.\n\nCái gì lớn chậm thường lớn lúc mình không để ý.'],
  ['proverb', 'Cụ Mèo', 'Nghìn dặm', '千里之行，始于足下\nqiān lǐ zhī xíng, shǐ yú zú xià\n\nĐường nghìn dặm bắt đầu từ một bước chân.'],
  ['msg', 'Lame', 'Nếu hôm qua bạn nghỉ', 'Không sao cả. Nghỉ một ngày không xóa được những gì bạn đã nhớ.\nHôm nay làm một việc nhỏ thôi, mười câu cũng được. Quay lại là giỏi rồi.'],
  ['proverb', 'Cụ Mèo', 'Bảy lần ngã', '七転び八起き\nななころびやおき (nanakorobi yaoki)\n\nNgã bảy lần, đứng dậy tám lần.'],
  ['proverb', 'Cụ Mèo', 'Bắt đầu', '시작이 반이다\nsijagi banida\n\nBắt đầu được là đã xong một nửa.'],
  ['story', 'Cụ Mèo', 'Chiếc cốc đầy', 'Một cậu học trò đến xin học, nói liền một hồi những điều mình đã biết. Thầy rót trà cho cậu, rót mãi đến khi tràn ra bàn.\n"Đầy rồi ạ!" cậu kêu.\nThầy gật đầu: "Ừ. Cốc đầy thì không rót thêm được."\n\nHôm nay cứ làm một chiếc cốc vơi.'],
  ['msg', 'Lame', 'Sai là chuyện tốt', 'Mỗi lần sai, Sổ lỗi giữ lại cho bạn một chỗ cần ôn. Người không sai lần nào chỉ là người đang ôn cái đã biết.'],
  ['proverb', 'Cụ Mèo', 'Có công mài sắt', 'Có công mài sắt, có ngày nên kim.\n\nCâu này cũ lắm rồi, mà lần nào cũng đúng.'],
  ['msg', 'Lame', 'Đọc to lên', 'Thử đọc thành tiếng một câu bạn thích hôm nay. Miệng cũng cần nhớ, không chỉ mắt.'],
  ['proverb', 'Cụ Mèo', 'Quen tay', '熟能生巧\nshú néng shēng qiǎo\n\nLàm quen rồi sẽ khéo.'],
  ['msg', 'Mèo mướp', 'Meo', 'Meo meo.\n(Dịch: nhớ uống nước, ngồi thẳng lưng, rồi hãy học tiếp.)'],
  ['story', 'Lame', 'Người đi đường', 'Hai người cùng đi lên núi. Người thứ nhất cứ ngẩng nhìn đỉnh rồi than sao xa quá. Người thứ hai chỉ nhìn năm bước trước mặt, thỉnh thoảng dừng lại ngắm hoa.\nChiều xuống, người thứ hai đã ở trên đỉnh, còn lấy làm lạ: "Ơ, đến rồi à?"'],
  ['proverb', 'Cụ Mèo', 'Đi một ngày đàng', 'Đi một ngày đàng, học một sàng khôn.\n\nXem một video lạ, đọc một mẩu tin lạ cũng là đi đàng đấy.'],
  ['msg', 'Lame', 'Khen bạn một câu', 'Bạn vẫn đang ở đây, vẫn mở app, vẫn đọc đến dòng này. Chừng đó đã đáng được khen rồi.'],
  ['proverb', 'Cụ Mèo', 'Học đến già', '活到老，学到老\nhuó dào lǎo, xué dào lǎo\n\nSống đến già, học đến già.'],
  ['msg', 'Lame', 'Một từ cho hôm nay', 'Chọn một từ bất kỳ trong sổ, đặt với nó một câu về chính ngày hôm nay của bạn. Từ nào dính với đời mình thì nhớ lâu.'],
  ['proverb', 'Cụ Mèo', 'Kiến tha lâu', 'Kiến tha lâu cũng đầy tổ.\n\nXu cũng vậy, mà từ vựng cũng vậy.'],
  ['proverb', 'Cụ Mèo', 'Có chí', '有志者事竟成\nyǒu zhì zhě shì jìng chéng\n\nNgười có chí thì việc rồi cũng thành.'],
  ['story', 'Cụ Mèo', 'Hạt tre', 'Có giống tre mấy năm đầu gần như không nhú khỏi đất. Người ta bảo suốt thời gian ấy nó lo mọc rễ.\nRồi đến một mùa, nó vươn lên rất nhanh.\n\nNhững ngày bạn thấy mình không tiến bộ, có thể là ngày rễ đang mọc.'],
  ['msg', 'Lame', 'Ngủ cũng là học', 'Học xong thì đi ngủ sớm một chút. Trí nhớ làm việc rất chăm trong lúc bạn ngủ.'],
  ['proverb', 'Cụ Mèo', 'Mỗi khởi đầu', '万事开头难\nwàn shì kāi tóu nán\n\nViệc gì lúc đầu cũng khó. Khó là bình thường.'],
  ['msg', 'Mèo mướp', 'Báo cáo của mèo', 'Hôm nay mình đã ngủ 16 tiếng. Phần học để bạn lo.'],
];

export const CATS = {
  'thời sự': { icon: '🗞', art: 'city' }, 'thế giới': { icon: '🌍', art: 'globe' }, 'kinh tế': { icon: '📈', art: 'chart' },
  'khoa học': { icon: '🔬', art: 'flask' }, 'công nghệ': { icon: '💻', art: 'screen' }, 'văn hóa': { icon: '🎭', art: 'temple' },
  'thể thao': { icon: '⚽', art: 'ball' }, 'giáo dục': { icon: '🎓', art: 'book' }, 'sức khỏe': { icon: '🩺', art: 'heart' },
  'du lịch': { icon: '✈️', art: 'plane' }, 'giải trí': { icon: '🎬', art: 'music' }, 'môi trường': { icon: '🌱', art: 'tree' },
  'đời sống': { icon: '🏠', art: 'house' }, 'khác': { icon: '📌', art: 'pin' },
};

export const LETTER_PROMPT = `Bạn viết thư cho "Hộp thư" trong app học ngôn ngữ của tôi. Mỗi ngày app mở một lá.

YÊU CẦU
- Viết [SỐ LƯỢNG, ví dụ 30] lá thư ngắn (mỗi lá 2 đến 8 dòng), giọng ấm áp, không giáo điều.
- Trộn ba loại: câu chuyện, lời nhắn, châm ngôn.
- Chủ đề tôi muốn: [ví dụ: kiên trì, đi làm, du lịch... hoặc để trống]
- Ngôn ngữ tôi đang học: [ví dụ: tiếng Trung]. Với châm ngôn bằng ngôn ngữ này, ghi nguyên văn, phiên âm, rồi nghĩa tiếng Việt.
- Chỉ ghi tên người nói khi bạn chắc chắn đúng; không chắc thì ghi là tục ngữ hoặc bỏ tên. Không chép nguyên bài viết hay lời bài hát có bản quyền.
- Người gửi: tự chọn trong Lame, Cụ Mèo, Mèo mướp.

CHỈ TRẢ VỀ đúng cú pháp sau, mỗi lá một khối, không thêm lời nào khác:

===THƯ===
Loại: câu chuyện | lời nhắn | châm ngôn
Người gửi: Lame
Tiêu đề: ...
Nội dung:
...
===HẾT===`;

export const NEWS_PROMPT = `Bạn là biên tập viên dàn trang "Bản tin" trong app của tôi. Tôi sẽ dán nội dung (hoặc đưa chủ đề) ở cuối.

YÊU CẦU
- Chia nội dung thành các mục theo chủ đề; mỗi mục có tiêu đề ngắn như tít báo, thân bài chia đoạn ngắn.
- Mỗi mục gắn đúng MỘT chuyên mục trong: thời sự, thế giới, kinh tế, khoa học, công nghệ, văn hóa, thể thao, giáo dục, sức khỏe, du lịch, giải trí, môi trường, đời sống, khác.
- Chỉ dùng thông tin tôi đưa. Không bịa số liệu, tên người, trích dẫn. Chỗ nào không rõ thì bỏ.
- Ngôn ngữ bài viết: [ví dụ: tiếng Việt, hoặc tiếng Trung kèm một đoạn tóm tắt tiếng Việt cuối mỗi mục]

CHỈ TRẢ VỀ đúng cú pháp sau, không thêm lời nào khác:

===BÁO===
Tên báo: Nhật Báo Lame
Ngày: [năm-tháng-ngày, ví dụ 2026-12-01]
##[kinh tế] Tiêu đề mục thứ nhất
Đoạn thứ nhất.

Đoạn thứ hai.
##[khoa học] Tiêu đề mục thứ hai
Đoạn...
===HẾT===

NỘI DUNG / CHỦ ĐỀ CỦA TÔI:
[dán vào đây]`;
