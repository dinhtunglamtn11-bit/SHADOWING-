// Hướng dẫn sử dụng app (⚙ Cài đặt → 📖 Hướng dẫn sử dụng). Chỉ nạp khi mở. Chỉ có tiếng Việt.
// Khi thêm / đổi / bỏ một tính năng thì sửa cả ở đây.
// Mỗi phần: [tiêu đề, lời dẫn, [[tên chức năng, dùng để làm gì, cách làm / ví dụ]]]
const S = [
['🚀 Bắt đầu từ đâu', 'Nếu mới dùng, làm theo 5 bước này. Các mục còn lại dùng dần khi cần.', [
  ['1. Chọn ngôn ngữ đang học', 'Mọi video, thẻ, bài tập được tách theo ngôn ngữ (Trung, Anh, Nhật, Hàn).', 'Bấm nút ngôn ngữ ở thanh trên cùng.'],
  ['2. Đưa nội dung vào', 'Học từ chính thứ bạn thích.', 'Thư viện → Video → “Thêm video” (file trong máy) hoặc “Thêm bằng link” (YouTube, .mp4), rồi thêm phụ đề.'],
  ['3. Shadowing', 'Nghe và nói theo từng câu.', 'Mở video, bật “Lặp câu” hoặc “Dừng cuối câu”, nghe rồi nói theo.'],
  ['4. Đánh dấu thứ đang học', 'Để app chỉ hỏi những gì bạn đã học tới.', 'Ôn tập → Đang học → tick video, bộ bài tập, thư mục thẻ.'],
  ['5. Ôn mỗi ngày', 'Giữ kiến thức lâu.', 'Ôn tập → Ôn (thẻ đến hạn, câu hỏi, sổ lỗi). Xem việc cần làm ở Nhiệm vụ.'],
]],
['🧭 Thanh trên và thanh mục', 'Có 6 mục chính: Passport, Thư viện, Ôn tập, Thế giới, SCM, Nhiệm vụ.', [
  ['← Quay lại', 'Lùi một bước bên trong mục đang mở (không nhảy sang mục khác).', ''],
  ['Nút ngôn ngữ', 'Đổi ngôn ngữ đang học.', ''],
  ['🍵 TeaLab', 'Game quản lý tiệm trà. Cách chơi nằm trong Menu của game.', ''],
  ['🔊 Âm thanh, 🌙 Ngày / đêm, ⚙ Cài đặt', 'Tắt bật tiếng, đổi giao diện, mở cài đặt.', ''],
  ['Đăng nhập', 'Đồng bộ chữ và tiến độ giữa các máy. File video, PDF, ảnh, ghi âm KHÔNG đồng bộ, mỗi máy phải thêm file riêng.', 'Đăng nhập cùng một tài khoản trên máy tính và điện thoại.'],
  ['Lame', 'Nhân vật đứng ở mép màn hình, mặc đồ bạn mua ở Passport. Chạm vào để nghe câu thoại.', 'Chỉnh ở Cài đặt → Nhân vật Lame.'],
]],
['📚 Thư viện', 'Nơi chứa tài liệu học. Các tab: Bài học, Video, Tài liệu, Ghi chú, Luyện âm.', [
  ['🎓 Bài học', 'Cây thư mục để xếp lộ trình (ví dụ HSK1 › Bài 1). Một thư mục chứa video, tài liệu, ghi chú, bài tập và bài kiểm tra, có thanh tiến độ.', 'Tạo “Thư mục lớn”, vào trong tạo thư mục con. Nút “Bài tiếp theo” mở việc đầu tiên chưa xong. Việc được tính là xong khi: video xem từ 85%, bài học đã đánh dấu, bộ bài tập đã làm ít nhất một lần, bài kiểm tra đạt từ 80%.'],
  ['📋 Bài kiểm tra', 'Gom câu từ các bộ bài tập trong thư mục thành một đề, làm trên một trang, có thể hẹn giờ.', 'Vào một thư mục → “Bài kiểm tra mới”.'],
  ['📂 Chưa xếp thư mục', 'Thứ đã thêm nhưng chưa nằm trong thư mục nào. Luôn ở cuối.', 'Bấm 📁 ở một dòng, hoặc tick nhiều dòng rồi “Xếp các mục đã chọn”.'],
  ['🎬 Video', 'Danh sách video theo thư mục. Chỉ hiện thư mục đang có video.', 'Bấm tên thư mục để mở; nút ⋯ trên video để đổi tên, đổi thư mục, đổi khung ngang / dọc, xem bài tập gắn với video.'],
  ['📄 Tài liệu', 'Đọc PDF và file chữ ngay trong app, có đọc to và tra từ với file chữ.', '“Thêm tài liệu” rồi chọn file.'],
  ['📝 Ghi chú', 'Ghi chép, có thể gắn video hoặc âm thanh vào chữ.', '“Ghi chú mới” hoặc “Mở trình soạn”. Bôi đen chữ → gắn video / âm thanh; ở chế độ Xem bấm chữ đó để phát.'],
  ['🔎 Tìm câu', 'Tìm một từ trong mọi phụ đề, ghi chú, thẻ.', 'Gõ chữ Hán, phiên âm (không cần dấu) hoặc tiếng Việt.'],
  ['🔊 Luyện âm', 'Có cho Trung, Hàn, Nhật: nghe và gõ, phân biệt âm gần giống, đọc và nói, bảng chữ (hoặc bộ thủ), lộ trình phát âm.', 'Nghe câu → gõ hoặc nói lại → xem đáp án. Giọng đọc là giọng của máy bạn.'],
  ['⚠ Sắp xếp', 'Thứ tự thư mục và bài.', 'Cài đặt → Học tập → “Sắp xếp thư mục và bài”: bảng chữ cái, mới trước, hoặc cũ trước.'],
]],
['🎧 Màn học video (shadowing)', 'Mở một video để vào.', [
  ['⏮ ↺ ▶ ⏭', 'Câu trước, nghe lại câu, phát / dừng, câu sau. Chạm một câu trong danh sách để nhảy tới.', 'Phím tắt đổi được ở Cài đặt → Phím tắt.'],
  ['🔁 Lặp câu, Dừng cuối câu, Tốc độ', 'Nghe kỹ một câu, có thời gian nói theo.', 'Mở ⚙ cạnh video. Mỗi video nhớ tốc độ riêng.'],
  ['🙈 Ẩn dòng dưới', 'Tự thử hiểu trước khi xem phiên âm và nghĩa.', 'Bấm để đổi: hiện hết → ẩn nghĩa → ẩn cả hai.'],
  ['🎙 Ghi âm khi shadowing', 'Ghi giọng bạn theo từng câu khi video chạy, nghe lại để so.', 'Bật 🎙 rồi Play, nói theo (nên đeo tai nghe). Bản ghi chỉ tạm, không lưu.'],
  ['💬 Phụ đề', 'Thêm phụ đề từ file hoặc dán chữ.', 'Mỗi dòng: gốc | phiên âm | nghĩa.'],
  ['✨ Canh từ', 'Tự tạo phụ đề và canh giờ từng từ theo giọng.', 'Bản “Chính xác” tải mô hình AI ở lần đầu.'],
  ['✏️ Sửa phụ đề', 'Sửa một câu (✏️ đầu danh sách) hoặc nhiều câu một lúc, xuất .srt.', ''],
  ['📑 Chia đoạn', 'Video tự dừng cuối mỗi đoạn để bạn nhại cả đoạn.', 'Chọn số lần tự lặp trước khi dừng.'],
  ['📖 Tra từ', 'Chạm từ trong phụ đề để xem nghĩa và lưu thành thẻ.', 'Tiếng Trung tra được không cần mạng; Anh, Nhật, Hàn cần mạng.'],
  ['🔖 Lưu câu', 'Đưa câu đang chạy vào sổ thẻ.', ''],
  ['⌨ Chép chính tả', 'Nghe rồi gõ lại, app chấm từng chữ / từng từ.', 'Có Nghe chậm và Gợi ý.'],
  ['🎙 Luyện nói', 'Ghi âm một câu, so sóng âm và cao độ với bản gốc, AI trên máy chấm điểm.', 'Nghe gốc → Ghi âm → Gốc → tôi → Chấm. Tăng tốc dần: 0.6× lên 1×.'],
  ['📝 Bài tập', 'Làm bài gắn với video, vừa xem vừa làm.', ''],
  ['🔤 Từ vựng', 'Liệt kê từ trong phụ đề để chọn thêm vào sổ thẻ (tiếng Trung).', ''],
  ['⛶ Tập trung', 'Ẩn thanh trên và dưới để học toàn màn hình.', 'Thoát bằng nút Thoát hoặc Esc.'],
]],
['📒 Ôn tập', 'Bốn nhóm: Ôn, Bài tập, Từ và chữ, Đang học.', [
  ['Học tiếp', 'Mở lại video đang xem dở.', ''],
  ['Ôn → Ôn thẻ', 'Thẻ được hẹn ôn lại đúng lúc bạn sắp quên (lặp lại ngắt quãng).', 'Bấm “Bắt đầu ôn”, nhớ đáp án, lật thẻ, chấm Quên / Khó / Được / Dễ. Ví dụ chấm Dễ thì lâu mới gặp lại, Quên thì gặp lại ngay trong buổi.'],
  ['Ôn → Câu hỏi → Đề hôm nay', '10 câu ra từ video và thẻ tự thêm đang học; đề giữ nguyên trong ngày.', 'Dạng: chọn nghĩa, nghe chọn câu, điền từ. Câu sai vào sổ ôn.'],
  ['Ôn → Câu hỏi → Luyện ngẫu nhiên', 'Cùng loại câu nhưng làm không giới hạn.', 'Bấm Kết thúc để xem tỉ lệ đúng.'],
  ['Ôn → Sổ lỗi', 'Những câu từng làm sai, kèm số lần sai.', 'Ôn đúng liên tiếp đủ số lần thì được coi là đã nắm.'],
  ['Bài tập → Bài tập của tôi', 'Bộ câu hỏi do bạn nhập (nhanh nhất là nhờ AI tạo theo cú pháp).', 'Tạo bộ → mỗi dòng một câu, ví dụ “TN: Cảm ơn nói thế nào? | *谢谢 | 你好 | 再见 | 对不起” (dấu * là đáp án đúng). Trong màn soạn có bảng cú pháp đầy đủ và nút “Chèn ví dụ”.'],
  ['Bài tập → Kiểm tra nhanh', '20 câu trộn từ các bộ đang học.', ''],
  ['Bài tập → thư mục', 'Dùng chung thư mục với tab Bài học. Bộ gắn với video thì nằm cùng thư mục của video.', '📁 trên một bộ để chuyển; mở thư mục để “Làm cả thư mục”, đổi tên, xóa (nội dung không mất).'],
  ['Từ và chữ → Thẻ và từ → Sổ thẻ', 'Quản lý thẻ và thư mục thẻ.', '“Thêm thẻ”: mặt trước, phiên âm, nghĩa.'],
  ['Từ và chữ → Thẻ và từ → Kho từ vựng', 'Danh sách từ đầy đủ (kể cả từ tra khi đọc ở Thế giới), có bài trắc nghiệm hoặc gõ từ.', '“Nhập từ” để dán nhiều từ một lúc; “Thêm tất cả vào sổ thẻ” để ôn theo lịch.'],
  ['Từ và chữ → Viết chữ', 'Tập viết đúng nét. Có Luyện chữ, Bộ viết (nhìn nghĩa viết chữ), Từ mới theo cấp và chương.', 'Gõ chữ cần luyện → Xem nét → Tập nét → Tự viết rồi nộp.'],
  ['Đang học', 'Một chỗ duy nhất để tick thứ đang học. Mục không tick sẽ không vào Đề hôm nay, Luyện ngẫu nhiên, Kiểm tra nhanh và Ôn thẻ.', 'Đồ mới thêm mặc định “Chưa học”. Ví dụ nhập 10 bài một lúc nhưng mới học bài 1: chỉ tick bài 1. Bấm “▶ Làm” trực tiếp vào một bộ thì vẫn làm được dù chưa tick.'],
  ['Ăn mừng khi xong', 'Học xong buổi ôn hoặc nộp xong đề, Lame ăn mừng và hiện số câu đúng. Có 6 kiểu đổi ngẫu nhiên: thẻ bay vào hộp, pháo hoa, bóng bay, bục nhận cúp, tên lửa, vườn hoa.', 'Chạm để đóng. Tắt chuyển động ở Cài đặt → Giao diện.'],
  ['Tốc độ đọc', 'Chỉnh giọng máy chậm / vừa / nhanh.', ''],
]],
['🌍 Thế giới của tôi', 'Góc đọc. Nội dung do bạn tự viết hoặc nhập (có prompt nhờ AI).', [
  ['📰 Article', 'Bài đọc theo chủ đề, cuối bài có câu hỏi.', 'Đọc → trả lời → “Hoàn thành bài đọc”. Đạt từ 80% lần đầu được thêm xu.'],
  ['⚡ Flash, 🔭 Focus', 'Bài đăng ngắn lướt dọc, không có câu hỏi.', 'Có lưu ⭐, bình luận, nghe.'],
  ['🔑 Keyword', 'Thuật ngữ theo lĩnh vực.', ''],
  ['📜 Story', 'Đọc truyện dài chia chương, nhớ chỗ đang đọc.', 'Dán chữ hoặc chọn file .txt, app tự chia chương.'],
  ['🎯 Topics', 'Mỗi ngày quay ra một chủ đề để tự tìm hiểu 15 hoặc 30 phút rồi ghi lại.', ''],
  ['Đọc to, Tra từ, Màu trang, 📺 Toàn màn hình', 'Nghe bài, tra nghĩa, đổi màu nền đọc.', 'Từ tra được lưu vào kho từ vựng.'],
]],
['📦 SCM', 'Luyện tình huống chuỗi cung ứng: 18 case, 3 độ khó, chạy theo đồng hồ thật.', [
  ['Làm một case', 'Đọc hồ sơ, làm từng bước trong thời hạn; bước bị khóa theo mốc giờ.', 'Tab Hồ sơ để đọc số liệu, tab Làm bài để trả lời. Case khó có cập nhật giữa chừng. Chấm 1–3 sao.'],
]],
['🎯 Nhiệm vụ', 'Theo dõi việc học, tính theo giờ Việt Nam.', [
  ['🔥 Ngọn lửa chuỗi ngày', 'Lửa lớn dần và đổi màu theo số ngày liên tiếp đạt mục tiêu. Mốc 3, 7, 21, 50, 80, 100, 130, 180 ngày mở một cảnh riêng.', 'Chạm vào ngọn lửa ở tab Hôm nay để xem lại các cảnh đã mở.'],
  ['🌅 Hôm nay', 'Nhiệm vụ trong ngày, chuỗi ngày liên tiếp, thói quen tự đặt.', 'Ví dụ “Ôn 10 thẻ”, “Shadow 20 câu”. Làm xong tự được tính và cộng xu.'],
  ['📆 Lịch', 'Lịch cá nhân và nhắc việc.', 'App chỉ nhắc được khi đang mở. Muốn nhắc cả khi đã đóng app: xuất file .ics vào lịch điện thoại.'],
  ['📈 Tổng kết', 'Nhiệm vụ tuần, tháng, nhìn lại, thống kê thời gian học.', ''],
  ['📓 Nhật ký', 'Viết vài dòng mỗi ngày theo câu hỏi gợi ý (đổi được).', ''],
  ['🏅 Thành tựu, cấp độ', 'Huy hiệu và XP tích từ việc học.', ''],
  ['Mục tiêu thời gian', 'Số phút muốn học mỗi ngày.', 'Cài đặt → Học tập.'],
]],
['🛂 Passport', 'Sưu tầm thẻ văn hóa các nước bằng xu kiếm từ việc học.', [
  ['Xu', 'Kiếm từ học, làm nhiệm vụ, đố vui, thử thách tuần.', 'Bấm “Cách kiếm xu” để xem hôm nay được bao nhiêu.'],
  ['Thẻ', 'Chưa mua thì đen trắng; mua rồi hiện màu và đọc được nguồn gốc. Đủ một nhóm thì mở câu chuyện.', 'Chọn châu → khu vực → nước.'],
  ['Lật thẻ và khung vàng', 'Mua thẻ thì thẻ lật từ đen trắng sang màu. Đủ mọi thẻ của một nước thì nước đó có khung vàng với họa tiết riêng.', 'Xem ở Passport → Hộ chiếu.'],
  ['Cửa hàng trang trí, Rương, Đố vui, Tem', 'Mũ, kính, thú cưng, nền cho Lame; rương mỗi ngày; 3 câu đố về thẻ đã mua; tem khi mặc đủ 3 món cùng một nước.', ''],
]],
['⚙ Cài đặt và dữ liệu', '', [
  ['Giao diện, cỡ chữ, ngôn ngữ app', 'Chủ đề, màu, phông, phóng to, tiếng Việt / English / 中文.', ''],
  ['Học tập', 'Thứ tự sắp xếp, mục tiêu ngày, số thẻ mới, thuật toán ôn, mức nhớ.', 'Mức nhớ cao hơn thì ôn dày hơn.'],
  ['Âm thanh và nhạc, Giọng đọc, Phím tắt', 'Nhạc nền riêng của bạn, chọn giọng máy, đổi phím.', ''],
  ['Dùng offline', 'Tải sẵn từ điển, phông, dữ liệu nét, mô hình AI để dùng khi mất mạng.', ''],
  ['Prompt tổng', 'Chép prompt, dán vào ChatGPT / Claude để nó soạn nội dung đúng cú pháp của app.', ''],
  ['💾 Sao lưu và khôi phục', 'Giữ an toàn dữ liệu chữ và tiến độ (không gồm file video, PDF).', 'Nên tạo file sao lưu trước mỗi lần cập nhật app.'],
  ['🗑 Thùng rác', 'Thứ đã xóa giữ 30 ngày để khôi phục.', ''],
]],
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const guideHtml = () => S.map(([title, intro, rows]) =>
  `<details class="gd"><summary>${title}</summary>${intro ? `<p class="dim">${esc(intro)}</p>` : ''}${rows.map(([n, what, how]) =>
    `<div class="gd-it"><b>${esc(n)}</b><div>${esc(what)}</div>${how ? `<div class="dim">👉 ${esc(how)}</div>` : ''}</div>`).join('')}</details>`).join('');
