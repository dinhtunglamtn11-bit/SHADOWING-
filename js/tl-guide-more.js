// TeaLab: phần giải thích chi tiết trong Menu → Hướng dẫn (tab “Biểu tượng” và “Chi tiết & ví dụ”). Chỉ có tiếng Việt.
// Số liệu lấy theo tl-data.js (PARAMS) và tl-guide.js: đổi luật chơi thì sửa cả ở đây.

// [tên nhóm, [[mã icon trong tl-art.js, tên, ý nghĩa]]]
export const ICONS = [
  ['Thanh số liệu trên cùng', [
    ['day', 'Ngày (N)', 'Ngày game thứ mấy trên 90, kèm thứ và ngày dương lịch.'],
    ['clock', 'Giờ game', 'Chỉ chạy khi quán đang mở cửa.'],
    ['sun', 'Buổi ban ngày', 'S1 Sáng, S2 Trưa, S3 Chiều.'],
    ['moon', 'Buổi tối', 'S4 Tối, S5 Đêm.'],
    ['bolt', 'AP / IP', 'Trên thanh số liệu là AP (số lệnh còn ra được). Ở mục Thành tích, tia sét là IP (điểm mua công cụ phân tích).'],
    ['rep', 'Uy tín R', '0–100. Cao thì đông khách và đủ điều kiện nâng cấp.'],
    ['coin', 'Tiền', 'Ô ở góc cảnh tiệm là tiền mặt (đỏ là đang âm). Ở mục Thành tích là xu cộng sang Passport.'],
  ]],
  ['Thời tiết (nhãn trên cảnh)', [
    ['sun', 'Nắng', 'Thời tiết đổi lượng khách và món họ chọn.'], ['cloud', 'Nhiều mây', ''], ['drizzle', 'Mưa phùn', ''], ['rain', 'Mưa', ''],
    ['cold', 'Lạnh', 'Đồ nóng được chuộng hơn.'], ['hot', 'Nóng', 'Đồ lạnh được chuộng hơn.'],
  ]],
  ['Hàng nút dưới cùng', [
    ['cal', 'Lịch', 'Ngày lễ, ngày nhà cung cấp đóng cửa, cột mốc. Xem trước để trữ hàng.'],
    ['mail', 'Thư', 'Tin tức và việc cần quyết định (có hạn). Số đỏ là thư chưa đọc.'],
    ['trophy', 'Thành tích', 'Sao cột mốc, huy hiệu, công cụ phân tích mua bằng IP.'],
    ['calc', 'Máy tính', 'Tính như máy bỏ túi, có sẵn công thức kinh doanh.'],
    ['report', 'Báo cáo', 'Doanh thu, kho, dòng tiền, chỉ số, ba quyết định tốn tiền nhất.'],
    ['menu', 'Menu', 'Đi ngủ, trang trí, hướng dẫn, hồ sơ, cài đặt, sao lưu, chơi lại.'],
  ]],
  ['Trong lúc chơi', [
    ['play', 'Mở cửa / chạy', 'Cho đồng hồ chạy.'], ['pause', 'Tạm dừng', 'Mở bất kỳ cửa sổ nào cũng tự dừng.'],
    ['star', 'Sao', 'Mỗi cột mốc tối đa 3 sao; trong Lịch đánh dấu ngày lễ / cột mốc.'],
    ['warn', 'Cảnh báo', 'Có việc cần bạn xử lý, ví dụ thư cần quyết định.'],
    ['lock', 'Khóa', 'Chưa mở được, hoặc nhà cung cấp đóng cửa ngày đó.'],
    ['eye', 'Công khai', 'Tin ai cũng biết.'],
    ['ribbon', 'Huy hiệu', 'Thành tích đã đạt.'],
  ]],
];

// [tiêu đề, [[tên tính năng, nó có tác dụng gì, làm thế nào, ví dụ]]]
export const DETAILS = [
  ['Một buổi bán từ đầu đến cuối', [
    ['1. Chuẩn bị', 'Quyết định mọi thứ trước khi khách tới; không tốn AP.', 'Xem giá và thực đơn → xem kho, đặt hàng → ghi dự đoán số ly → bấm “Mở cửa”.', 'N1: xem lãi mỗi ly, giữ giá gợi ý, đoán bán 60–90 ly rồi mở cửa.'],
    ['2. Mở cửa', 'Đồng hồ chạy, khách tới mua.', 'Chọn tốc độ ×1 / ×2 / ×4. Theo dõi đơn đang chờ và khối kho trực tiếp. Chỉ can thiệp khi cần vì mỗi lệnh tốn AP.', 'Thấy trân châu chuyển ô vàng giữa buổi: bấm Giao khẩn trước khi hết.'],
    ['3. Xem lại', 'Biết vì sao lãi hay lỗ.', 'Đọc chẩn đoán, xem khách bỏ đi vì gì, đặt hàng cho buổi sau, bấm “Buổi tiếp theo”.', 'Báo “hết đá”: lần sau đặt thêm đá, vì thiếu một thứ là cả món ngừng bán.'],
  ]],
  ['Giá bán', [
    ['Đổi giá (− / ＋)', 'Giá cao: lãi mỗi ly lớn, ít khách. Giá thấp: đông khách, dễ hết hàng và quá tải. Được đặt từ 70% đến 150% giá tham chiếu.', 'Ở pha Chuẩn bị đổi miễn phí; đang bán tốn 1 AP.', 'Giá 28K, vốn 9,4K thì lãi gộp 18,6K một ly.'],
    ['Điểm hòa vốn', 'Số ly tối thiểu để đủ trả chi phí cố định.', 'Máy tính: BE(chi phí cố định;lãi mỗi ly).', 'Giai đoạn 1 chi phí cố định 550K/ngày. Lãi 18,6K/ly: BE(550000;18600) ≈ 29,6, tức phải bán ít nhất 30 ly/ngày.'],
    ['Độ co giãn (ELA)', 'Cho biết tăng giá có lợi không.', 'ELA(giá cũ;giá mới;số ly cũ;số ly mới). Trị tuyệt đối dưới 1 thì tăng giá có lợi.', 'ELA(25;28;100;92) ≈ −0,67: giá tăng 12% mà số ly chỉ giảm 8%, doanh thu từ 2.500K lên 2.576K.'],
    ['Khuyến mãi', 'Tăng khách khoảng 10%, dùng nhiều ngày liền thì yếu dần.', 'Đang bán bấm 📣, tốn 2 AP.', 'Dùng vào buổi vắng khi kho còn nhiều hàng sắp hỏng.'],
  ]],
  ['Kho và đặt hàng', [
    ['Chọn nhà cung cấp', 'A ổn định, chất lượng cao. B rẻ hơn khoảng 7% nhưng hay trễ, có giao khẩn. C chỉ hàng tươi, chất lượng rất cao (từ giai đoạn 2). D rẻ nhất nhưng thất thường.', 'Mục Đặt hàng, chọn A–D rồi chọn số lượng.', 'Hàng cần chắc chắn trước ngày lễ thì đặt A; hàng khô không gấp thì B cho rẻ.'],
    ['Điểm đặt lại (ROP)', 'Còn bao nhiêu thì nên đặt thêm để không hụt trong lúc chờ.', 'ROP(dùng mỗi buổi;số buổi chờ;độ dao động;z).', 'Dùng 50 phần/buổi, chờ 2 buổi, dao động 12, z = 1,64: ROP ≈ 128. Còn 128 phần là đặt.'],
    ['Lượng đặt kinh tế (EOQ)', 'Mỗi lần đặt bao nhiêu để tổng phí giao + phí giữ nhỏ nhất.', 'EOQ(nhu cầu kỳ;phí một lần đặt;phí giữ một phần).', 'EOQ(1400;15;2) ≈ 145 phần mỗi lần.'],
    ['Hàng tươi (NV)', 'Hàng hỏng nhanh thì cân giữa lãi mất khi thiếu và tiền mất khi thừa.', 'NV(nhu cầu TB;độ lệch;lãi mất nếu thiếu;tiền mất nếu thừa).', 'NV(110;18;9;4) ≈ 119: chuẩn bị khoảng 119 phần, nhiều hơn trung bình vì thiếu thì thiệt hơn thừa.'],
    ['Giao khẩn', 'Cứu khi sắp hết giữa buổi: chỉ từ B, giá ×1,3 cộng phí 30K, đến sau khoảng 60 phút game, tối đa 2 lần mỗi buổi.', 'Bấm 🚚, tốn 2 AP.', 'Đặt ngay khi ô kho vừa chuyển vàng, đừng đợi đỏ.'],
    ['Sức chứa và phí giữ', 'Kệ khô, tủ lạnh, ngăn đá có giới hạn; cuối ngày tính phí trên hàng tồn (khô 1%, lạnh 2%).', 'Đặt hàng → Mở rộng kho (+50% mỗi khu).', 'Đặt cả tuần một lần đỡ phí giao nhưng tốn phí giữ và dễ hỏng.'],
    ['Đặt hàng tự động', 'Đỡ phải nhớ đặt.', 'Đặt hàng → 🤖: chọn luật (s,Q), (s,S) hoặc định kỳ cho từng nguyên liệu.', '(s,Q) = (128; 145): còn 128 thì tự đặt 145. Trước Tết nhớ chỉnh tay vì luật không biết lịch.'],
  ]],
  ['Vận hành', [
    ['Nghỉ giải lao', 'Quầy dừng 15 phút game, hồi 10 sức khỏe cho Lame; mệt thì pha sai nhiều.', 'Bấm ☕, tốn 1 AP.', 'Nghỉ lúc vắng khách.'],
    ['Nấu sẵn theo mẻ (từ giai đoạn 2)', 'Trân châu nấu 40 phút, trà ủ 20 phút; dư cuối buổi phải đổ.', 'Pha Chuẩn bị chọn số nấu sẵn và ngưỡng nấu thêm; đang bán bấm Nấu thêm (1 AP).', 'Đoán bán 80 ly trà sữa thì nấu quanh mức đó, không nấu gấp đôi.'],
    ['Nhân viên và trạm', 'Xếp người vào thu ngân, pha chế, đóng gói, giao hàng; trạm nghẽn nhất quyết định số ly làm được.', 'Phỏng vấn → thuê → xếp trạm → xem công suất cuối buổi.', 'Pha chế 100% còn thu ngân 50%: thêm người pha chế mới tăng được số ly.'],
  ]],
  ['Tìm trong Báo cáo', [
    ['Bốn nhóm báo cáo', 'Hôm nay: Ngày, Sổ cái. Tiền: Dòng tiền, Biểu đồ, Tốn tiền. Kho: Kho, Nhà cung cấp. Phân tích: Chỉ số, Dự báo, ABC–XYZ, Sổ giả thuyết, Đã lưu.', 'Bấm nhóm ở hàng trên rồi chọn mục ở hàng dưới. Mục chưa mở khóa thì chưa hiện.', 'Muốn xem khoản sắp phải trả: Tiền → Dòng tiền.'],
  ]],
  ['Cảnh trong game', [
    ['Cảnh theo tháng, mưa và lễ', 'Chỉ để ngắm, không đổi luật chơi. Cửa hàng giữ nguyên; phố bên ngoài và bài trí bên trong đổi khi sang tháng, khi mưa và ngày lễ (Noel, năm mới, Tết, Valentine, rằm).', 'Bấm “Vào trong” / “Ra ngoài” để xem cả hai.', 'Tháng 12 có người tuyết và rừng thông; ngày mưa có vũng nước, người che ô; Tết có pháo hoa, mai đào và bánh chưng.'],
  ]],
  ['Phát triển và mục tiêu', [
    ['Nâng cấp tiệm', 'Mở thêm món, nhân viên, AP; chi phí cố định mỗi ngày cũng tăng.', 'Cần đủ tiền mặt, uy tín và còn vốn lưu động. Lên giai đoạn 2: 20M, R 55, đã qua 14 ngày. Giai đoạn 3: 60M, R 65. Giai đoạn 4: 160M, R 72, DQI 55.', 'Đủ tiền nhưng kho và dòng tiền đang căng thì nên chờ.'],
    ['Dự đoán', 'Trúng được IP; tập đoán nhu cầu để đặt hàng đúng.', 'Trước khi mở cửa nhập khoảng thấp – cao.', 'Khoảng 70–90 mà trúng được điểm cao hơn khoảng 40–150.'],
    ['Dòng tiền', 'Có lãi vẫn có thể thiếu tiền khi đến kỳ trả lương, thuê nhà, thuế.', 'Báo cáo → Dòng tiền, xem khoản sắp phải trả.', 'Trước khi nâng cấp, trừ lương tuần tới rồi mới quyết.'],
    ['Đi ngủ', 'Chạy nhanh các buổi còn lại (phí 5% doanh thu, không tính điểm chất lượng).', 'Menu → đặt Kế hoạch đứng → Đi ngủ.', 'Dùng cho ngày thường đã ổn; ngày lễ nên tự chơi.'],
  ]],
];
