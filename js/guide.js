// Hướng dẫn sử dụng app (⚙ Cài đặt → 📖 Hướng dẫn sử dụng). Chỉ nạp khi mở. Chỉ có tiếng Việt.
// Khi thêm / đổi / bỏ một tính năng thì sửa cả ở đây.
// Mỗi phần: [tiêu đề, lời dẫn, [[tên chức năng, dùng để làm gì, cách làm / ví dụ]]]
const S = [
['🚀 Bắt đầu từ đâu', 'Nếu mới dùng, làm theo 6 bước này. Các mục còn lại dùng dần khi cần.', [
  ['1. Chọn ngôn ngữ đang học', 'Mọi video, thẻ, bài tập được tách theo ngôn ngữ (Trung, Anh, Nhật, Hàn).', 'Bấm nút ngôn ngữ ở thanh trên cùng.'],
  ['2. Tạo khóa học', 'Khung để xếp mọi thứ cho gọn: khóa ở ngoài, bài ở trong.', 'Thư viện → 🎓 Bài học → tạo thư mục “HSK1” → bên trong tạo “Bài 1”, “Bài 2”… Chi tiết xem phần “🗂 Xếp đồ theo khóa học”.', 'Học giáo trình Hán ngữ quyển 1 thì tạo khóa “Hán ngữ 1”, bài “Bài 1” đến “Bài 15”.'],
  ['3. Đưa nội dung vào', 'Học từ chính thứ bạn thích.', 'Mở thư mục bài → “Thêm vào thư mục”, hoặc Thư viện → Video → “Thêm video” (file trong máy) / “Thêm bằng link” (YouTube, .mp4), rồi thêm phụ đề. Từ mới thì thêm vào Kho từ vựng.'],
  ['4. Shadowing', 'Nghe và nói theo từng câu.', 'Mở video, bật “Lặp câu” hoặc “Dừng cuối câu”, nghe rồi nói theo.'],
  ['5. Đánh dấu thứ đang học', 'Để app chỉ hỏi những gì bạn đã học tới.', 'Ôn tập → Đang học → tick cả khóa, hoặc từng video, bộ bài tập, thư mục thẻ.'],
  ['6. Ôn mỗi ngày', 'Giữ kiến thức lâu.', 'Ôn tập → Ôn (thẻ đến hạn, câu hỏi, sổ lỗi). Xem việc cần làm ở Nhiệm vụ.'],
]],
['🧭 Thanh trên và thanh mục', 'Có 6 mục chính: Passport, Thư viện, Ôn tập, Thế giới, SCM, Nhiệm vụ.', [
  ['← Quay lại', 'Lùi một bước bên trong mục đang mở (không nhảy sang mục khác).', ''],
  ['Nút ngôn ngữ', 'Đổi ngôn ngữ đang học.', ''],
  ['🍵 TeaLab', 'Game quản lý tiệm trà. Cách chơi nằm trong Menu của game.', ''],
  ['🔊 Âm thanh, 🌙 Ngày / đêm, ⚙ Cài đặt', 'Tắt bật tiếng, đổi giao diện, mở cài đặt.', ''],
  ['Đăng nhập', 'Đồng bộ chữ và tiến độ giữa các máy. File video, PDF, ảnh, ghi âm KHÔNG đồng bộ, mỗi máy phải thêm file riêng.', 'Đăng nhập cùng một tài khoản trên máy tính và điện thoại.'],
  ['Lame', 'Nhân vật đứng ở mép màn hình, mặc đồ bạn mua ở Passport. Chạm vào Lame để nghe câu thoại và xem nhào lộn; chạm đúng thú đi cùng hoặc đồ đang cầm thì món đó diễn riêng.', 'Chỉnh ở Cài đặt → Nhân vật Lame.'],
]],
['📚 Thư viện', 'Nơi chứa tài liệu học. Các tab: Bài học, Video, Tài liệu, Ghi chú, Luyện âm.', [
  ['🎓 Bài học', 'Cây thư mục để xếp lộ trình (ví dụ HSK1 › Bài 1). Một thư mục chứa video, tài liệu, ghi chú, bài tập và bài kiểm tra, có thanh tiến độ.', 'Tạo “Thư mục lớn”, vào trong tạo thư mục con. Nút “Bài tiếp theo” mở việc đầu tiên chưa xong. Việc được tính là xong khi: video xem từ 85%, bài học đã đánh dấu, bộ bài tập đã làm ít nhất một lần, bài kiểm tra đạt từ 80%.'],
  ['🧾 Bài kiểm tra', 'Gom câu từ các bộ bài tập trong thư mục thành một đề, làm trên một trang, có thể hẹn giờ.', 'Vào một thư mục → “Bài kiểm tra mới”.'],
  ['📭 Chưa xếp thư mục', 'Thứ đã thêm nhưng chưa nằm trong thư mục nào. Luôn ở cuối.', 'Bấm 📁 ở một dòng, hoặc tick nhiều dòng rồi “Xếp các mục đã chọn”.'],
  ['🎬 Video', 'Danh sách video theo thư mục. Chỉ hiện thư mục đang có video.', 'Bấm tên thư mục để mở; nút ⋯ trên video để đổi tên, đổi thư mục, đổi khung ngang / dọc, xem bài tập gắn với video.'],
  ['📄 Tài liệu', 'Đọc PDF và file chữ ngay trong app, có đọc to và tra từ với file chữ.', '“Thêm tài liệu” rồi chọn file.'],
  ['📝 Ghi chú', 'Ghi chép, có thể gắn video hoặc âm thanh vào chữ.', '“Ghi chú mới” hoặc “Mở trình soạn”. Bôi đen chữ → gắn video / âm thanh; ở chế độ Xem bấm chữ đó để phát.'],
  ['🔎 Tìm câu', 'Tìm một từ trong mọi phụ đề, ghi chú, thẻ.', 'Gõ chữ Hán, phiên âm (không cần dấu) hoặc tiếng Việt.'],
  ['🔊 Luyện âm', 'Có cho Trung, Hàn, Nhật: nghe và gõ, phân biệt âm gần giống, đọc và nói, bảng chữ (hoặc bộ thủ), lộ trình phát âm.', 'Nghe câu → gõ hoặc nói lại → xem đáp án. Giọng đọc là giọng của máy bạn.'],
  ['⚠ Sắp xếp', 'Thứ tự thư mục và bài.', 'Cài đặt → Học tập → “Sắp xếp thư mục và bài”: bảng chữ cái, mới trước, hoặc cũ trước.'],
]],
['🗂 Xếp đồ theo khóa học (nên đọc)', 'App có 5 nơi chứa đồ: Thư viện, Kho từ vựng, Sổ thẻ, Viết chữ, Thế giới. Muốn mọi thứ khớp nhau, chỉ cần một quy tắc: ở đâu cũng đặt cấp ngoài là tên KHÓA, cấp trong là tên BÀI, và dùng cùng một tên.', [
  ['Quy tắc hai cấp', 'Cấp ngoài = KHÓA (ví dụ HSK1). Cấp trong = BÀI (ví dụ Bài 1). Cùng tên ở mọi nơi thì app tự hiểu là cùng một bài.', 'Thư viện: thư mục “HSK1” › thư mục con “Bài 1”. Kho từ vựng: mục lớn “HSK1” › nhóm “Bài 1”. Sổ thẻ: thư mục thẻ “HSK1” › nhóm con “Bài 1”. Viết chữ: cấp “HSK1” › chương “Bài 1”. Thế giới: chuyên mục (ví dụ “Đọc HSK1”) chọn thuộc khóa HSK1.', 'Tên “HSK1 – Bài 1” (có tên khóa ở đầu) cũng được hiểu là Bài 1 của HSK1.'],
  ['Bước 1. Tạo khóa và các bài', 'Mỗi thư mục ở ngoài cùng của Thư viện → Bài học là một khóa học.', 'Thư viện → 🎓 Bài học → tạo thư mục “HSK1” → mở nó → “＋ Tạo thư mục con” → “Bài 1”, “Bài 2”…', 'Có 2 khóa HSK1 và HSK2 thì tạo 2 thư mục ngoài cùng, mỗi thư mục có các bài riêng.'],
  ['Bước 2. Chọn khóa ở ô 🎓', 'Ô “🎓 Khóa học” nằm ở đầu Thư viện, Bài tập của tôi, Kho, Sổ thẻ, Viết chữ, Thế giới. Chọn một khóa thì chỉ hiện đồ của khóa đó. Chọn ở một nơi là mọi nơi đổi theo.', 'Chọn “Tất cả khóa học” để xem lại toàn bộ.'],
  ['Bước 3. Thêm từ vào Kho', 'Đang lọc khóa nào thì mục lớn mới tạo tự thuộc khóa đó. Ô đặt tên luôn có gợi ý: tên khóa, tên bài đã có ở Thư viện / Sổ thẻ / Viết chữ, và bài kế tiếp.', 'Kho → chọn mục lớn “HSK1”, nhóm “Bài 3” → “＋ Thêm từ”: ô Mục lớn và Nhóm đã điền sẵn. Gõ từ → “＋ Lưu và thêm tiếp” để nhập từ sau mà không phải gõ lại mục và nhóm. Nhập nhiều từ (📥 Nhập từ) cũng điền sẵn như vậy, và có ô “🎓 Gắn thẳng vào khóa học” (chọn khóa có sẵn hoặc tạo khóa mới): mọi mục lớn trong đợt nhập vào luôn khóa đó, từ chưa có dòng @mục thì vào mục mang tên khóa. Mục đang ở khóa khác thì app hỏi trước khi chuyển; từ đã nằm ở mục khác thì giữ chỗ cũ, trừ khi chọn “Ghi đè”.', 'Đang có “Bài 7” thì ô nhóm gợi ý luôn “Bài 8”.'],
  ['Bước 4. Làm thẻ ôn từ Kho', 'Thẻ tự vào đúng thư mục theo mục lớn và nhóm của từ, không phải chọn tay.', 'Kho → lọc nhóm “Bài 3” (hoặc “☑ Chọn nhiều” rồi tích từ) → “📒 Thêm vào sổ thẻ” → để nguyên lựa chọn “Theo mục lớn / nhóm của từng từ” → ✔ Thêm.', 'Từ ở HSK1 › Bài 3 vào thư mục thẻ “HSK1” › nhóm con “Bài 3”. Chưa có thư mục thì app tự tạo và tự cho thuộc khóa HSK1. Từ đã có thẻ thì thẻ cũ được chuyển sang, không tạo thẻ trùng.'],
  ['Bước 5. Xem cả khóa: 🗺 Cả khóa', 'Một trang hiện mọi thứ của khóa, mỗi dòng là một bài.', 'Bấm “🗺 Cả khóa” cạnh ô 🎓 (hoặc Cài đặt → Dữ liệu → 🎓 Khóa học và gán khóa). Chạm một ô để mở đúng chỗ đó. Ô “—” là phần bài đó chưa có. Dưới tên mỗi bài (và dòng 📈 Cả khóa) có thanh tiến độ: số thẻ đã thuộc (nhớ được từ 3 tuần trở lên), số thẻ đến hạn ôn, thẻ chưa học và từ hay sai, để biết bài nào cần ôn trước. Mở thư mục khóa ở Thư viện → 🎓 Bài học cũng thấy khung “Đã gắn vào khóa” (mọi mục lớn, thư mục thẻ, cấp Viết chữ, chuyên mục của khóa); mở thư mục một bài thì thấy “Từ và chữ của bài này”.', 'Dòng “📑 Bài 3”: [📁 4 bài · 2 bộ bài tập] [🔠 25 từ] [📒 Làm thẻ cho 25 từ] [🖊 —]. Nghĩa là Bài 3 có video và bài tập, có 25 từ trong Kho nhưng chưa có thẻ (bấm để làm), chưa có từ Viết chữ.'],
  ['🔍 Đối chiếu Kho ↔ Sổ thẻ', 'Xem theo từng khóa: từ nào trong Kho chưa có thẻ, thẻ nào nằm lệch thư mục, thẻ nào không có từ trong khóa.', 'Mở bảng 🎓 Gán khóa học → nút “🔍 Đối chiếu Kho ↔ Sổ thẻ”. Có nút tạo thẻ cho các từ chưa có (chọn sẵn thư mục thẻ của khóa) và nút chuyển thẻ lạc chỗ về.', 'Mỗi từ chỉ có một thẻ: từ ở cả HSK2 và HSK3 thì thẻ chỉ nằm một bên, mục “có thẻ ở khóa khác” là bình thường.'],
  ['🗑 Xóa từ cho sạch', 'Một từ có thể có mặt ở 3 nơi: Kho từ vựng (bản gốc), Sổ thẻ (thẻ ôn) và Viết chữ. Xóa từ ở Kho thì app hỏi một lần và mặc định xóa luôn thẻ và từ Viết chữ của từ đó.', 'Ở Kho bấm 🗑 (hoặc ☑ Chọn nhiều → 🗑 Xóa): hộp hỏi hiện số thẻ và số từ Viết chữ đi kèm, có ô tích “Xóa hẳn” nếu không muốn giữ trong Thùng rác. Xóa xong có thanh ↩ Hoàn tác.', 'Xóa một thẻ ở Sổ thẻ hay một từ ở Viết chữ thì từ trong Kho giữ nguyên. Còn thẻ hoặc từ Viết chữ sót lại sau khi xóa từ gốc: bấm 🧹 Dọn sót ở Kho để tìm và dọn.'],
  ['↩ Hoàn tác thao tác hàng loạt', 'Chuyển hoặc xóa nhiều thẻ / từ, Thêm vào Sổ thẻ, bỏ mục hay nhóm, gộp trùng: app làm ngay rồi hiện thanh “Đã … · ↩ Hoàn tác” ở dưới màn hình vài chục giây.', 'Bấm “↩ Hoàn tác” là mọi thứ vừa đổi (chỗ của thẻ, từ đã xóa, thẻ mới tạo) quay về như trước; bấm ✕ hoặc chờ là thanh tự tắt. Lịch ôn của thẻ giữ nguyên.', 'Việc nặng hơn (xóa cả truyện, xóa hẳn khỏi Thùng rác…) vẫn hỏi trước bằng hộp xác nhận màu cam; nút Hủy được chọn sẵn để bấm Enter nhầm cũng không mất gì.'],
  ['🎓 Gán khóa hàng loạt', 'Dùng khi đã có sẵn nhiều mục lớn, thư mục thẻ, cấp Viết chữ, chuyên mục mà chưa gán khóa.', 'Cài đặt → Dữ liệu → 🎓 Khóa học và gán khóa → “🎓 Gán khóa học…”. Tích “Chỉ hiện mục chưa có khóa”, chọn khóa ở từng dòng (lưu ngay), hoặc bấm “✨ Tự gán theo tên”.', '“Tự gán theo tên”: mục lớn “HSK1”, thư mục thẻ “HSK1 – Bài 2”, cấp “HSK1” tự vào khóa HSK1; nhóm tên “Bài 5” chỉ có ở khóa HSK2 thì vào HSK2.'],
  ['Lọc khóa mà thấy thiếu đồ', 'Từ / thẻ chưa thuộc khóa đang lọc sẽ bị ẩn, và app hiện dòng báo số lượng để bạn không tưởng là mất.', 'Bấm “👁 Xem các từ này” (Sổ thẻ: “Xem các thẻ này”) → “☑ Chọn nhiều” → tích → chuyển vào mục lớn / thư mục thẻ của khóa → “← Về khóa học”.', 'Dòng báo: “🎓 12 từ không thuộc khóa “HSK1” đang bị ẩn (chưa có mục lớn, hoặc mục lớn chưa gán khóa)”.'],
  ['Chọn nhiều để chuyển hàng loạt', 'Không phải chuyển từng cái.', 'Kho: “☑ Chọn nhiều” → chạm tiêu đề nhóm (khi xếp “Theo nhóm”) để chọn cả nhóm, “↕ Chọn liên tiếp” (chạm từ đầu rồi từ cuối), hoặc “📋 Chọn theo danh sách” → “🔖 Chuyển vào nhóm”, “🗃 Chuyển vào mục”, “📒 Vào sổ thẻ”, “🗑 Xóa”. Sổ thẻ: “☑ Chọn nhiều” → chạm thẻ hoặc “Chọn hết” → chọn thư mục → “📇 Chuyển vào thư mục” hoặc “🗑 Xóa”.'],
  ['Xóa vật chứa, giữ nội dung', 'Xóa thư mục / mục / nhóm KHÔNG xóa từ hay thẻ bên trong.', 'Sổ thẻ: chọn thư mục → 🗑 Xóa thư mục (thẻ về “Chưa xếp thư mục”). Kho: chọn mục lớn → ↩ Bỏ mục này (từ và nhóm vẫn còn); chọn nhóm → ↩ Bỏ nhóm này (từ về “Chưa phân nhóm”). Thư viện: xóa thư mục thì video, bài tập về “Chưa xếp thư mục”.'],
  ['▶ Làm cả thư mục (khóa học)', 'Ở Bài tập của tôi, thư mục khóa học tự thêm câu hỏi từ vựng của các mục lớn và thư mục thẻ thuộc khóa đó; 🔗 Nối từ vựng thêm được nguồn khác.', ''],
  ['📖 Đang học theo khóa', 'Tick cả khóa học một lần: video, bài tập trong các thư mục của khóa và các thư mục thẻ thuộc khóa.', 'Ôn tập → Đang học → mục 🎓 Khóa học.'],
  ['🎨 Màu, biểu tượng, 📌 ghim', 'Đổi màu, chọn 1 trong 12 biểu tượng, chọn khóa học, ghim lên đầu danh sách.', 'Bấm 🎨 khi đang mở thư mục bài học, chuyên mục Thế giới, thư mục thẻ, mục lớn hoặc nhóm của Kho, cấp Viết chữ.'],
  ['Biểu tượng vật chứa', '📁 thư mục bài học · 📇 thư mục thẻ · 🗃 mục lớn · 🔖 nhóm · 🗞 chuyên mục · 🪜 cấp, 📑 chương (bài) · 📭 chưa xếp vào đâu.', ''],
  ['Biểu tượng nội dung và hành động', '🎬 video · 📄 tài liệu · 📝 ghi chú · 📰 bài đọc · 🧩 bộ bài tập · 🧾 bài kiểm tra · ❓ câu hỏi · 🔠 từ · 📒 thẻ · 📕 lỗi. Nút: 📥 nhập / mở file · 📤 chép / xuất · 📋 dán · 🎲 bài mới ngẫu nhiên.', ''],
  ['Một từ, một nơi', 'Kho từ vựng là bản gốc của mỗi từ. Thẻ và từ Viết chữ cùng chữ được nối về từ đó.', 'Sửa phiên âm / nghĩa trong Kho thì thẻ và từ Viết chữ đổi theo; làm đúng / sai ở thẻ cũng ghi vào từ trong Kho. Thêm từ bằng Tra từ hoặc Viết chữ tự thêm (hoặc dùng lại) từ trong Kho.', 'Sửa nghĩa 学习 trong Kho từ “học” thành “học tập” → thẻ 学习 ở Sổ thẻ cũng hiện “học tập”.'],
  ['Nghĩa ở nơi khác', 'Từ có nghĩa khác ở nhiều nơi thì màn học, đọc và kiểm tra chỉ hiện nghĩa đầu tiên, kèm một ô nhỏ cạnh nghĩa.', 'Bấm ô nhỏ để xem nghĩa của từ ở các nơi khác (Kho theo mục, Sổ thẻ, Viết chữ). Trong bảng có hai nút: dấu chấm than là nghĩa sai cần sửa, ngôi sao là lưu để xem lại. Học xong vào Kho từ vựng, bấm nút dấu chấm than hoặc ngôi sao ở hàng bộ lọc để xem các từ đã lưu rồi sửa. Sửa xong thì dấu cần sửa tự mất.', 'Từ 会: HSK 1 là “biết”, HSK 2 là “sẽ”. Học HSK 1 chỉ thấy “biết”; bấm ô nhỏ thấy cả “sẽ”.'],
  ['🔍 Kiểm tra từ trùng', 'Quét 4 nhóm: thẻ trùng trong Sổ thẻ, cùng từ khác nghĩa (Kho / thẻ / Viết chữ), từ gần trùng trong Kho (hoa / thường, phồn / giản), cùng từ ở nhiều cấp Viết chữ.', 'Cài đặt → Dữ liệu → 🔍 Kiểm tra từ trùng. Mỗi nhóm chọn bản giữ hoặc gõ nghĩa chốt; “Giữ cả” để lần sau không hỏi lại; “Tự gộp hết theo gợi ý” khi có nhiều. Bản bị bỏ vào Thùng rác 30 ngày.'],
  ['Thêm thẻ không bị trùng', 'Mọi chỗ thêm thẻ đều kiểm tra trước: từ đã có thì hiện hộp nêu rõ từng từ.', 'Cùng nghĩa: bỏ qua hoặc vẫn thêm, có nút xóa thẻ trùng sẵn có. Khác nghĩa: giữ thẻ cũ, thay nghĩa mới, gộp hai nghĩa hoặc giữ cả hai.'],
  ['🗑 Thùng rác', 'Giữ thứ đã xóa 30 ngày.', 'Lọc theo loại, “Xóa hoàn toàn” loại đang lọc hoặc tất cả để giải phóng bộ nhớ (không khôi phục được nữa).'],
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
  ['Hanzii ↗', 'Trong khung tra từ tiếng Trung, bấm Hanzii để mở đúng từ đó trên từ điển Hanzii (tab mới).', 'Cần có mạng. Phần tra từ trong app vẫn dùng được khi không có mạng.'],
  ['🔖 Lưu câu', 'Đưa câu đang chạy vào sổ thẻ.', ''],
  ['⌨ Chép chính tả', 'Nghe rồi gõ lại, app chấm từng chữ / từng từ.', 'Có Nghe chậm và Gợi ý.'],
  ['🎙 Luyện nói', 'Ghi âm một câu, so sóng âm và cao độ với bản gốc, AI trên máy chấm điểm.', 'Nghe gốc → Ghi âm → Gốc → tôi → Chấm. Tăng tốc dần: 0.6× lên 1×.'],
  ['📝 Bài tập', 'Làm bài gắn với video, vừa xem vừa làm.', ''],
  ['🔤 Từ vựng', 'Liệt kê từ trong phụ đề để chọn thêm vào sổ thẻ (tiếng Trung).', ''],
  ['⛶ Tập trung', 'Ẩn thanh trên và dưới để học toàn màn hình.', 'Thoát bằng nút Thoát hoặc Esc.'],
]],
['🧠 Ôn tập', 'Bốn nhóm: Ôn, Bài tập, Từ và chữ, Đang học.', [
  ['Học tiếp', 'Mở lại video đang xem dở.', ''],
  ['Ôn → Ôn thẻ', 'Thẻ được hẹn ôn lại đúng lúc bạn sắp quên (lặp lại ngắt quãng).', 'Bấm “Bắt đầu ôn”, nhớ đáp án, lật thẻ, chấm Quên / Khó / Được / Dễ. Ví dụ chấm Dễ thì lâu mới gặp lại, Quên thì gặp lại ngay trong buổi.'],
  ['Ôn → Câu hỏi → Đề hôm nay', '10 câu ra từ video và thẻ tự thêm đang học; đề giữ nguyên trong ngày.', 'Dạng: chọn nghĩa, nghe chọn câu, điền từ. Câu sai vào sổ ôn.'],
  ['Ôn → Câu hỏi → Luyện ngẫu nhiên', 'Cùng loại câu nhưng làm không giới hạn.', 'Bấm Kết thúc để xem tỉ lệ đúng.'],
  ['Ôn → Sổ lỗi', 'Những câu từng làm sai, kèm số lần sai.', 'Ôn đúng liên tiếp đủ số lần thì được coi là đã nắm.'],
  ['Bài tập → Bài tập của tôi', 'Bộ câu hỏi do bạn nhập (nhanh nhất là nhờ AI tạo theo cú pháp).', 'Tạo bộ → mỗi dòng một câu, ví dụ “TN: Cảm ơn nói thế nào? | *谢谢 | 你好 | 再见 | 对不起” (dấu * là đáp án đúng). Trong màn soạn có bảng cú pháp đầy đủ và nút “Chèn ví dụ”. Nút “🔗 Nối từ vựng” nối một thư mục với mục lớn / nhóm trong Kho từ vựng và thư mục trong Sổ thẻ: bấm “Làm cả thư mục” là app tự thêm câu hỏi từ vựng (ưu tiên từ chưa làm, hay sai, lâu chưa gặp) cùng các bộ bài tập, thành một bài kiểm tra hoàn chỉnh.'],
  ['Bài tập → dạng mới', 'SC sắp xếp đoạn văn · DV đọc đoạn văn rồi chọn · NH nghe hội thoại rồi chọn · HT hội thoại nối tiếp (chọn sai một lượt là hỏng cả đoạn) · GC ghép cặp (mỗi lượt 5 cặp ngẫu nhiên).', 'Bấm “Nhờ AI tạo” để lấy prompt có sẵn cú pháp và ví dụ. Kiểm tra nhanh làm trên một trang nên không có GC và HT.'],
  ['Bài tập → VN viết chữ theo nét', 'Nhìn nghĩa và phiên âm, viết lại từng chữ Hán / kana vào ô, đúng thứ tự nét. Một câu có thể là cả từ hoặc câu ngắn (tối đa 12 chữ). Chỉ tiếng Trung và Nhật.', 'Cú pháp: VN: 我喜欢学中文。 | wǒ xǐhuan xué zhōngwén | Tôi thích học tiếng Trung. Viết xong bấm Nộp: app chấm thứ tự, hướng, vị trí từng nét, tô màu nét đúng / sai, đạt từ 70%. 💡 Gợi ý hiện nét kế tiếp (trừ 15 điểm chữ đó), 🎬 Xem nét chạy cả chữ (chữ đó tối đa 40 điểm). Prompt tổng có mục “✍ Bài viết chữ theo nét”.'],
  ['Bài tập → Kiểm tra nhanh', '20 câu trộn từ các bộ đang học.', ''],
  ['Bài tập → thư mục', 'Dùng chung thư mục với tab Bài học. Bộ gắn với video thì nằm cùng thư mục của video.', '📁 trên một bộ để chuyển; mở thư mục để “Làm cả thư mục”, đổi tên, xóa (nội dung không mất).'],
  ['Từ và chữ → Thẻ và từ → Sổ thẻ', 'Thẻ ôn theo lịch lặp lại, xếp theo thư mục thẻ (khóa) › nhóm con (bài).', '“＋ Thêm thẻ”: mặt trước, phiên âm, nghĩa. “＋ Thư mục mới” / “＋ Nhóm con” có gợi ý tên. “☑ Chọn nhiều” để chuyển hoặc xóa nhiều thẻ một lúc.', 'Thư mục “HSK1” › nhóm con “Bài 1”, “Bài 2”… Chọn “HSK1” để xem mọi thẻ của khóa, chọn “Bài 1” để xem riêng bài đó.'],
  ['Từ và chữ → Thẻ và từ → Kho từ vựng', 'Danh sách từ đầy đủ (kể cả từ tra khi đọc ở Thế giới), xếp theo mục lớn (khóa) › nhóm (bài). “✍️ Làm bài tập” có trắc nghiệm, gõ từ, và (tiếng Trung, tiếng Nhật) viết chữ theo nét: hiện nghĩa và phiên âm, viết xong bấm Nộp mới chấm, điểm ghi vào mục Viết chữ.', '“＋ Thêm từ” (tự điền mục và nhóm đang xem, có “Lưu và thêm tiếp”). “📥 Nhập từ” để dán nhiều từ: dòng “@mục: HSK1” mở mục lớn, dòng “# Bài 1” mở nhóm. Từ trùng chữ khác nghĩa (行 đi / 行 hàng) không tạo thêm từ mà nối nghĩa, phiên âm mới vào sau dấu “;”. Trước khi nhập, mở “🔍 Xem từng từ trùng” để thấy bản trong Kho và bản mới cạnh nhau, lọc theo khác nghĩa / khác mục / giống hệt, rồi chọn riêng từng từ: nối nghĩa, thay bằng bản mới, hay giữ nguyên bản cũ. Một từ có thể nằm ở nhiều chỗ (ví dụ 爱 ở cả HSK1 › Bài 1 và HSK2 › Bài 5) mà vẫn là một từ, một nghĩa, một tiến độ ôn: từ đã có ở mục / nhóm khác thì chọn “Ở cả chỗ cũ và chỗ mới” (mặc định), “Chỉ giữ ở chỗ cũ” hoặc “Chuyển hẳn sang chỗ mới”. Từ ở nhiều chỗ có nhãn “📌 n chỗ”; sửa, bỏ mục / nhóm hay 🗑 trên một dòng chỉ đổi đúng chỗ đó (🗑 hỏi bỏ khỏi chỗ này hay xóa hẳn). Mỗi lần nhập là một đợt: nhập nhầm thì bấm “↩ Hoàn tác cả đợt” (trên Kho ngay sau khi nhập, hoặc ở “🕘 Đợt nhập gần đây” trong tab Nhập từ) để xóa hết từ mới của đợt vào Thùng rác và trả từ cũ về như trước, giữ những chỗ bạn đã sửa sau đó. “📒 Thêm vào sổ thẻ” để ôn theo lịch. Xếp “Theo nhóm” để xem theo mục rồi đến nhóm; chọn một mục hoặc nhóm để đổi tên, bỏ, hay chuyển nhóm sang mục khác.', '@mục: HSK1 ↵ # Bài 1 ↵ 你好 | nǐ hǎo | xin chào | 你好，我叫小明。 = Xin chào, mình tên là Tiểu Minh.'],
  ['Kho → Làm bài tập, JETLAG', 'Ôn từ trong Kho bằng câu hỏi hoặc game.', 'Chọn cả mục lớn, từng nhóm hoặc tất cả. Làm bài tập lấy được cả từ Sổ thẻ; mặc định “Ưu tiên từ cần ôn”: hay hỏi từ chưa làm, từ hay sai, từ lâu chưa gặp, ít hỏi lại từ vừa đúng.'],
  ['Từ và chữ → Viết chữ', 'Tập viết đúng nét. Có Luyện chữ, Bộ viết (nhìn nghĩa viết chữ), Từ mới theo cấp (khóa) và chương (bài).', 'Gõ chữ cần luyện → Xem nét → Tập nét → Tự viết rồi nộp. Ở Từ mới, đặt cấp trùng tên khóa và chương trùng tên bài (ô nhập có gợi ý).', 'Cấp “HSK1”, chương “Bài 1” → màn 🗺 Cả khóa hiện số chữ của Bài 1 cạnh số từ và số thẻ.'],
  ['Từ và chữ → ✈ JETLAG', 'Game ôn từ: bay 6 chặng, mỗi chặng một kiểu chơi ngẫu nhiên từ chính bộ từ của bạn. Sau mỗi chặng chọn 1 món cho vali; đủ cặp hoặc bộ ba thì ra hiệu ứng đặc biệt. Hạ cánh cất 1 món vào tủ đồ để mang theo lần sau. Bay trọn 6 chặng để mở độ cao (FL) khó hơn. Nhạc riêng cho game: ⚙ Cài đặt → Nhạc nền → “Nhạc JETLAG”.', 'Chọn Kho từ vựng hoặc Sổ thẻ → chọn nhóm / thư mục và bộ lọc (cần ít nhất 20 từ) → Cất cánh.'],
  ['Đang học', 'Một chỗ duy nhất để tick thứ đang học. Mục không tick sẽ không vào Đề hôm nay, Luyện ngẫu nhiên, Kiểm tra nhanh và Ôn thẻ.', 'Đồ mới thêm mặc định “Chưa học”. Ví dụ nhập 10 bài một lúc nhưng mới học bài 1: chỉ tick bài 1. Bấm “▶ Làm” trực tiếp vào một bộ thì vẫn làm được dù chưa tick.'],
  ['Ăn mừng khi xong', 'Học xong buổi ôn hoặc nộp xong đề, Lame ăn mừng và hiện số câu đúng. Có 6 kiểu đổi ngẫu nhiên: thẻ bay vào hộp, pháo hoa, bóng bay, bục nhận cúp, tên lửa, vườn hoa.', 'Chạm để đóng. Tắt chuyển động ở Cài đặt → Giao diện.'],
  ['🔥 Combo đúng liên tiếp', 'Từ 3 câu đúng liền có huy hiệu lửa. Mốc 5, 10, 20, 30, 50 câu có cảnh riêng. Sai một câu hoặc nghỉ quá 10 phút thì đếm lại.', 'Tính ở ôn thẻ, đề ngẫu nhiên, bài làm từng câu, kho từ vựng, Luyện âm và đố vui. Bài nộp cả tờ không tính.'],
  ['Tốc độ đọc', 'Chỉnh giọng máy chậm / vừa / nhanh.', ''],
]],
['🌍 Thế giới của tôi', 'Góc đọc. Nội dung do bạn tự viết hoặc nhập (có prompt nhờ AI).', [
  ['📰 Article', 'Bài đọc xếp theo 🗞 chuyên mục, cuối bài có câu hỏi. Chuyên mục đổi được màu, biểu tượng, khóa học, ghim (nút 🎨 khi đang mở chuyên mục).', 'Đọc → trả lời → “Hoàn thành bài đọc”. Đạt từ 80% lần đầu được thêm xu.'],
  ['⚡ Flash, 🔭 Focus', 'Bài đăng ngắn lướt dọc, không có câu hỏi.', 'Có lưu ⭐, bình luận, nghe.'],
  ['🔑 Keyword', 'Thuật ngữ theo lĩnh vực.', ''],
  ['📜 Story', 'Đọc truyện dài chia chương, nhớ chỗ đang đọc.', 'Dán chữ hoặc chọn file .txt, app tự chia chương.'],
  ['🎯 Topics', 'Mỗi ngày quay ra một chủ đề để tự tìm hiểu 15 hoặc 30 phút rồi ghi lại.', ''],
  ['Đọc to, Tra từ, Màu trang, 📺 Toàn màn hình', 'Nghe bài, tra nghĩa, đổi màu nền đọc.', 'Từ tra được lưu vào kho từ vựng.'],
]],
['📦 SCM', 'Luyện tình huống chuỗi cung ứng: 18 case, 3 độ khó, chạy theo đồng hồ thật.', [
  ['Danh sách case', 'Gom theo 6 lĩnh vực, mặc định thu gọn; case đang làm dở nằm trên cùng.', 'Bấm tên lĩnh vực để mở.'],
  ['Làm một case','Đọc hồ sơ, làm từng bước trong thời hạn; bước bị khóa theo mốc giờ.', 'Tab Hồ sơ để đọc số liệu, tab Làm bài để trả lời. Case khó có cập nhật giữa chừng. Chấm 1–3 sao.'],
]],
['🎯 Nhiệm vụ', 'Theo dõi việc học, tính theo giờ Việt Nam.', [
  ['🔥 Ngọn lửa chuỗi ngày', 'Lửa lớn dần và đổi màu theo số ngày liên tiếp giữ được chuỗi. Mốc 3, 7, 21, 50, 80, 100, 130, 180 ngày mở một cảnh riêng.', 'Chạm vào ngọn lửa ở tab Hôm nay để xem lại các cảnh đã mở.'],
  ['⭐ Năm mức dấu', 'Mức 1 (đỏ): đủ mục tiêu phút hoặc 20 câu và thẻ, +15 🪙. Mức 2 (xanh): gấp đôi số phút hoặc 50, thêm 20 🪙. Mức 3 (vàng): gấp ba số phút hoặc 150, thêm 40 🪙. Mức 4 (ngọc lục bảo): 2 giờ 30 hoặc 500, thêm 200 🪙. Mức 5 (vé galaxy): 3 giờ 30 hoặc 1000, thêm 400 🪙.', 'Mức càng cao, hiệu ứng và tiếng lúc đóng dấu càng hoành tráng. Chỉ cần mức 1 là giữ được chuỗi. Đổi số câu của mức 1 thì mức 2 và 3 đổi theo cùng tỉ lệ; mức 4 và 5 cố định.'],
  ['📘 Sổ dấu nhập cảnh', 'Bấm nửa trên của con dấu (hoặc vòng nét đứt) trong khung chuỗi ngày (có ngọn lửa và ngày hôm nay), hoặc mục “Sổ dấu” trong Hồ sơ, để xem dấu từng ngày theo tháng. Lật tháng bằng mũi tên, hoặc kéo ngang trên trang.', 'Mỗi ngày giữ dấu ở mức cao nhất. Ngày nghỉ được vé cứu có hình vé.'],
  ['⭐ Thử thách tuần', 'Ở trang Nhiệm vụ: mỗi tuần bấm ô “Bốc thử thách” 4 lần, máy capsule nhả ngẫu nhiên 4 thử thách, gồm 2 dễ (120–180 🪙), 1 vừa (240–320), 1 khó (450–800). Không chọn lại được.', 'Có thử thách theo con dấu và theo lượng học (câu và thẻ, phút, chữ viết, bài kiểm tra…). Mọi máy của bạn nhận cùng một bộ.'],
  ['🎁 Rương hằng ngày', 'Ở Passport, đạt mục tiêu ngày thì mở được rương bằng máy capsule: phần lớn là xu, hiếm khi (5%) là một thẻ mới.', ''],
  ['🏵 Dấu tháng', 'Trong Sổ dấu: đủ 20 ngày có dấu thì được thưởng khi hết tháng. Xu tính theo tỉ lệ dấu từng mức (mức 1: 200, 2: 300, 3: 450, 4: 800, 5: 1500); đủ mọi ngày trong tháng thì nhân 1,5.', 'Ví dụ nửa số dấu mức 1, nửa mức 3 thì được 325 🪙. Bắt đầu từ tháng 12/2026.'],
  ['🥇 Kỷ lục cá nhân', 'Ở Hồ sơ → Thành tựu: chuỗi dài nhất, ngày nhiều câu nhất, ngày nhiều phút nhất, combo cao nhất.', ''],
  ['🧗 Thẻ khó', 'Ở Ôn tập → Ôn thẻ: gom những thẻ đã quên từ 3 lần trở lên.', 'Nhớ được 3 lần liền thì thẻ rời nhóm.'],
  ['🔔 Tiếng đúng, sai', 'Chấm từng câu thì đúng kêu “ting-ting”, sai kêu hai nốt trầm. Bài làm cả tờ chỉ kêu lúc nộp.', 'Bật, tắt riêng ở ⚙ Cài đặt → Âm thanh & nhạc → Tiếng đúng, sai. Nút loa trên cùng tắt tất cả.'],
  ['✈️ Máy bay giấy', 'Có thư hay bản tin hôm nay chưa đọc thì thỉnh thoảng một máy bay giấy lượn qua màn hình: đỏ là thư, vàng là bản tin. Chạm vào để đọc.', 'Bài vừa nhập chờ ít nhất 10 phút mới bay ra. Muốn đọc sớm thì mở Hộp thư.'],
  ['💌 Giấy thư', 'Mỗi loại thư một bộ giấy và phong bì riêng: lời nhắn, câu chuyện, châm ngôn, động viên, lời chúc, bài học, suy ngẫm, thơ; thư tự hẹn có viền thư hàng không.', 'Loại ghi ở dòng “Loại:” khi nhập thư.'],
  ['✈ Xong nhiệm vụ ngày', 'Làm xong hết nhiệm vụ trong ngày thì một đội máy bay giấy kéo băng rôn bay ngang màn hình, mỗi lần một câu chúc ngẫu nhiên.', 'Mỗi ngày một lần. Đang làm dở bài thì đợi bạn làm xong và thoát ra mới bay.'],
  ['✈️ Logo AVION', 'Mở app thì máy bay giấy kéo chữ AVION ra ở góc trên, sau đó bay vòng quanh trái đất. Từ 4h đến 18h thanh đầu trang là trời ngày có mặt trời và mây; còn lại là trời đêm có trăng sao, trái đất toả sáng vàng.', 'Màn hình điện thoại hẹp không hiện logo để đủ chỗ cho các nút.'],
  ['👆 Chạm vào AVION', 'Chạm chữ O: máy bay lượn một kiểu ngẫu nhiên rồi về quỹ đạo. Chạm chữ A: mặt trời hoặc mặt trăng cử động.', 'Màn hình điện thoại hẹp không có logo nên không chạm được.'],
  ['🛫 Màn chờ sân bay', 'Mở app thấy bảng giờ bay lật chữ và máy bay cất cánh. Cảnh và lời chào đổi theo 5 buổi: sáng, trưa, chiều, tối, đêm. Lần mở đầu trong ngày xem hết rồi chạm để vào; các lần sau chạm lúc nào vào lúc đó.', 'Tiếng thường chỉ kêu sau khi bạn đã chạm vào màn hình (quy định của trình duyệt).'],
  ['📅 Nhạc mốc chuỗi, 🏆 Nhạc dấu', 'Chuỗi đạt 5, 10, 15… thì sáng hôm sau bài đầu tiên lấy từ Nhạc mốc chuỗi. Dấu 4★ hoặc 5★ đóng xong ở Nhiệm vụ thì phát một bài trong Nhạc dấu.', 'Thêm bài ở Cài đặt. Bài chọn ngẫu nhiên, hết lượt mới lặp.'],
  ['🔥 Viền combo', 'Đúng liên tiếp 15, 30, 50, 100, 150 câu thì viền màn hình đổi màu neon, điện thoại rung nhẹ; sai một câu thì về từ đầu.', 'Mốc 30, 60, 90… phát một bài trong Nhạc Combo (thêm ở Cài đặt).'],
  ['🎨 Màu thư mục', 'Mỗi thư mục một màu. Mở thư mục (Bài học, Bài tập) rồi bấm “Màu” để đổi.', ''],
  ['⏸ Video tự dừng', 'Đang xem video mà sang mục khác thì video tự dừng, quay lại xem tiếp đúng chỗ đó.', 'Khung video nhỏ bên cạnh vẫn chạy, vì bạn còn nhìn thấy nó.'],
  ['🎫 Vé hết ngày', 'Mỗi mức dấu một bộ vé riêng (Phổ thông, Ưu tiên, Thương gia, Hạng nhất, Du hành vũ trụ), thêm vé Nghỉ phép và Bay chờ. Lần đầu mở app của ngày mới, máy in ra vé của ngày học trước: giờ mở app lần đầu và lần cuối, phút học, số câu, xu, chuỗi, kèm con dấu; cuống vé được xé. Vé in xong thì bạn tự kéo cuống để xé, theo chiều nào cũng được.', 'Bấm “Bắt đầu ngày mới” để cất vé. Xem lại: Sổ dấu → chọn ngày → Xem vé.'],
  ['📮 Hộp thư', 'Cạnh ô chuỗi ngày ở trang Nhiệm vụ. Mỗi ngày một lá thư mới; cờ đỏ dựng lên khi có thư chưa mở.', 'Mục Thư có yêu thích và “Viết cho tương lai” (hẹn 1 ngày đến 1 năm). Nghỉ vài ngày thư không dồn.'],
  ['📰 Bản tin', 'Cài đặt → Nhập bài Mail: chép prompt, đưa AI, dán kết quả. Bài hiện như một tờ báo, chia chuyên mục có tranh riêng.', 'Cú pháp: ===BÁO===, dòng ##[chuyên mục] Tiêu đề, rồi ===HẾT===.'],
  ['✅ Giữ chuỗi', 'Mỗi ngày đủ MỘT trong hai: số phút mục tiêu (video, ghi âm, đọc ở Thế giới), hoặc đủ số “câu và thẻ” (mặc định 20): câu bài tập, câu luyện ở Kho từ vựng và Luyện âm, thẻ đã ôn, chữ đã viết.', 'Ví dụ ôn 10 thẻ, viết 5 chữ và làm 5 câu là đủ. Đủ là được đóng dấu ARRIVED. Xem tiến độ ở khung chuỗi ngày (có ngọn lửa và ngày hôm nay); đổi mức ở cuối tab Hôm nay, đặt 0 để chỉ tính phút.'],
  ['🎟 Vé nghỉ', 'Lỡ một ngày thì vé tự dùng, chuỗi vẫn giữ (ngày nghỉ không được cộng). Có sẵn 1 vé; chuỗi đủ 7 ngày được thêm 1 vé, giữ tối đa 2.', 'Chạm hoặc rê chuột vào ngọn lửa cạnh ngày để xem còn mấy vé. Có 2 vé thì nghỉ liền 2 ngày vẫn giữ chuỗi. Nghỉ lâu hơn số vé thì chuỗi về 0, vé vẫn còn.'],
  ['👤 Ô vuông trên banner', 'Bấm để vào trang Hồ sơ, gồm các mục Lịch, Tổng kết, Nhật ký, Thành tựu, Sổ dấu, Vé tuần, Pomodoro. Việc của hôm nay nằm ở trang Nhiệm vụ bên ngoài.', 'Bấm “← Về” hoặc nút Back để về trang Nhiệm vụ.'],
  ['🌅 Hôm nay', 'Nhiệm vụ trong ngày, chuỗi ngày liên tiếp, thói quen tự đặt.', 'Ví dụ “Ôn 10 thẻ”, “Shadow 20 câu”. Làm xong tự được tính và cộng xu.'],
  ['📆 Lịch', 'Lịch cá nhân và nhắc việc.', 'App chỉ nhắc được khi đang mở. Muốn nhắc cả khi đã đóng app: xuất file .ics vào lịch điện thoại.'],
  ['📈 Tổng kết', 'Nhiệm vụ tuần, tháng, nhìn lại, thống kê thời gian học.', ''],
  ['📓 Nhật ký', 'Viết vài dòng mỗi ngày theo câu hỏi gợi ý (đổi được).', ''],
  ['🏅 Thành tựu, cấp độ', 'Huy hiệu và XP tích từ việc học. Có nhóm riêng cho con dấu, thử thách tuần, dấu tháng, combo và kỷ lục một ngày.', ''],
  ['🎫 Vé tuần', 'Trong Hồ sơ. Mỗi tuần một tấm vé máy bay tổng kết: giờ học, chuỗi ngày, số ngày có học, câu và thẻ đã làm. Hạng ghế (Standby → Private Jet) là mốc trong ngày bạn đạt nhiều ngày nhất của tuần. Điểm đến là nước của ngôn ngữ học nhiều nhất; học thêm ngôn ngữ khác thì ghi VIA như nối chuyến. Nền chọn ngẫu nhiên trong 30 cảnh, Lame mặc bộ đồ lúc mở thư. Sáng thứ Hai máy bay giấy xanh mang vé tuần trước tới, chạm vào để mở.', 'Bấm vào vé để xem to, có nút Lưu ảnh.'],
  ['🍅 Pomodoro', 'Trong Hồ sơ. Chọn nền và 15, 25, 45 hoặc 60 phút rồi bấm Bắt đầu: app chuyển sang toàn màn hình, cảnh lớn dần qua 5 chặng, mỗi nền một kiểu đồng hồ riêng. Hết giờ thì hộp nhạc kêu và được xu: phiên càng dài càng nhiều xu (15 phút 38, 25 phút 71, 45 phút 158, 60 phút 240). Mỗi phiên đã xong trong ngày cộng thêm 10% cho phiên sau, tối đa +50%. Đang đếm thỉnh thoảng có vật hiếm hiện ra trong cảnh (N, R, SR; mỗi nền 6–7 vật), chạm kịp thì được xu (N 10, R 30, SR 100) và ghi vào Sổ vật hiếm.', 'Chạm vào cảnh để xem hoạt cảnh. ⏸ tạm dừng; ✕ bấm hai lần để thoát. 3 nền có sẵn, 17 nền khác mua ở Cửa hàng trang trí → Nền Pomodoro.'],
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
  ['🎚 Âm lượng từng mục', 'Mỗi loại tiếng một thanh trượt riêng: nút bấm, đúng / sai, hiệu ứng và đóng dấu, tiếng JETLAG, Pomodoro, màn chờ sân bay. Mỗi danh sách nhạc (nhạc nền, Thế giới, Story, TeaLab, JETLAG, Combo, mốc chuỗi, dấu) cũng có thanh Âm lượng riêng.', 'Cài đặt → Âm thanh & nhạc. Mức riêng nhân với âm lượng chung: 100% là bằng âm lượng chung, 0% là im mục đó. Bấm ▶ để nghe thử. Các mức được đồng bộ giữa các máy; nút loa trên cùng vẫn tắt tất cả.'],
  ['✈️ Nhạc JETLAG', 'Danh sách nhạc riêng phát khi bạn mở JETLAG (Ôn tập → Từ và chữ); rời game thì về nhạc nền.', 'Cài đặt → Âm thanh & nhạc → ✈️ Nhạc JETLAG: Bật / Tắt, ＋ Thêm nhạc và thanh Âm lượng riêng. Danh sách trống hoặc tắt thì game dùng nhạc nền.'],
  ['Dùng offline', 'Tải sẵn từ điển, phông, dữ liệu nét, mô hình AI để dùng khi mất mạng.', ''],
  ['Prompt tổng', 'Chép prompt, dán vào ChatGPT / Claude để nó soạn nội dung đúng cú pháp của app.', ''],
  ['💾 Sao lưu và khôi phục', 'Giữ an toàn dữ liệu chữ và tiến độ (không gồm file video, PDF).', 'Nên tạo file sao lưu trước mỗi lần cập nhật app.'],
  ['🎓 Khóa học và gán khóa', 'Xem từng khóa theo bài, gán khóa cho nhiều mục cùng lúc.', 'Cài đặt → Dữ liệu → 🎓 Khóa học và gán khóa.'],
  ['🔍 Kiểm tra từ trùng', 'Tìm và gộp từ, thẻ bị trùng.', 'Cài đặt → Dữ liệu → 🔍 Kiểm tra từ trùng.'],
  ['🗑 Thùng rác', 'Thứ đã xóa giữ 30 ngày để khôi phục; “Xóa hoàn toàn” để giải phóng bộ nhớ.', ''],
]],
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// mỗi dòng: [tên, dùng để làm gì, 👉 cách làm, 📌 ví dụ (không bắt buộc)]
export const guideHtml = () => `<input type="search" id="gdFind" placeholder="🔍 Tìm trong hướng dẫn (ví dụ: khóa học, thẻ, xu)…" style="width:100%;margin:4px 0 8px">
  <div class="dim" id="gdNone" hidden>Không tìm thấy. Thử từ khác ngắn hơn.</div>` + S.map(([title, intro, rows]) =>
  `<details class="gd"><summary>${title}</summary>${intro ? `<p class="dim">${esc(intro)}</p>` : ''}${rows.map(([n, what, how, ex]) =>
    `<div class="gd-it"><b>${esc(n)}</b><div>${esc(what)}</div>${how ? `<div class="dim">👉 ${esc(how)}</div>` : ''}${ex ? `<div class="gd-ex">📌 Ví dụ: ${esc(ex)}</div>` : ''}</div>`).join('')}</details>`).join('');
// ô tìm: chỉ hiện các dòng có chữ cần tìm (không phân biệt dấu), tự mở phần chứa chúng
export function wireGuide(box) {
  const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
  box.querySelector('#gdFind')?.addEventListener('input', e => {
    const q = fold(e.target.value.trim()); let hit = 0;
    box.querySelectorAll('details.gd').forEach(d => {
      let n = 0;
      d.querySelectorAll('.gd-it').forEach(it => { const ok = !q || fold(it.textContent).includes(q); it.hidden = !ok; n += ok; });
      d.hidden = !!q && !n; if (q) d.open = n > 0; hit += n;
    });
    box.querySelector('#gdNone').hidden = !q || hit > 0;
  });
}
