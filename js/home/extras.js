// HOME: sự kiện đòi trang phục, chuyện và công thức riêng của hàng xóm (mở theo tim).
import * as art from './art.js';
import * as D from './data.js';

export const CAN = 'Bình tưới';
D.TOOL_PRICE[CAN] = 110;

// thứ Tư và thứ Bảy: một hàng xóm rủ Lame mặc đúng món
export const DRESS_DAYS = [3, 6];
export const DRESS_PRIZE = 80;
export const DRESS = [
  ['Emma', 'kimono', 'mở tiệc trà, rủ Lame mặc kimono.'], ['Lily', 'yukata', 'rủ đi xem pháo hoa, nhớ mặc yukata.'],
  ['Henry', 'samurai', 'kể chuyện thời xưa, muốn Lame đội mũ samurai.'], ['Jack', 'happi', 'mở quầy đồ nướng, cần Lame mặc áo happi phụ bán.'],
  ['Sophie', 'kanzashi', 'vẽ tranh chân dung, muốn Lame cài trâm kanzashi.'], ['Kevin', 'ninja', 'rủ chơi trốn tìm kiểu ninja.'],
  ['Rose', 'geta', 'mời đi dạo vườn đá, nhớ mang guốc geta.'], ['Ben', 'tengu', 'tổ chức đêm mặt nạ, muốn Lame đeo mặt nạ tengu.'],
  ['Emma', 'uniform', 'làm lại buổi chụp kỷ yếu, cần đồng phục.'], ['Lily', 'harajuku', 'mở phố thời trang, rủ Lame đội nơ harajuku.'],
  ['Henry', 'noh', 'diễn kịch ngoài sân, thiếu người đeo mặt nạ Noh.'], ['Jack', 'obi', 'đám cưới em họ, Lame cần thắt đai obi.'],
].map(([who, item, text]) => ({ who, item, text }));

// công thức riêng: thân tới 3 tim thì người đó chỉ cho
export const SECRET_HEARTS = 3;
const SEC = [
  ['Rose', 'Nồi', 'Canh ấm của Rose', ['cai', 'Trứng', 'hanh'], 'Canh cải thịt'],
  ['Jack', 'Nồi', 'Phở bò nhà Jack', ['Mì sợi', 'Thịt bò', 'hanh'], 'Phở gà'],
  ['Emma', 'Lò nướng', 'Bánh dâu của Emma', ['Bột mì', 'dau', 'Bơ', 'Đường'], 'Bánh táo'],
  ['Henry', 'Nồi', 'Cháo sâm của Henry', ['Gạo', 'sam', 'Trứng'], 'Cháo gà'],
  ['Lily', 'Tủ lạnh', 'Chè cam của Lily', ['cam', 'Sữa', 'Đường'], 'Chè xoài'],
  ['Kevin', 'Chảo', 'Cơm rang tôm của Kevin', ['Gạo', 'Tôm', 'Trứng'], 'Cơm rang'],
  ['Sophie', 'Thớt', 'Đĩa quả vườn của Sophie', ['xoai', 'vai', 'cam'], 'Đĩa trái cây'],
  ['Ben', 'Nồi', 'Bí hầm nghệ tây của Ben', ['bingo', 'nghetay', 'Sữa'], 'Súp khoai'],
];
export const SECRET = {};
for (const [who, tool, name, parts, base] of SEC) {
  SECRET[name] = who;
  D.RECIPES[name] = parts;
  const draw = art.DISHES.find(d => d[1] === base)[2];
  if (!art.DISHES.some(d => d[1] === name)) art.DISHES.push([tool, name, () => { draw(); art.px(...art.P(14, -6, 30), 4, 4, '#ff4a7a'); art.px(...art.P(17, -9, 30), 4, 4, '#ff4a7a'); art.px(...art.P(15.5, -7.5, 27), 5, 4, '#ff4a7a'); }]);
}

// chuyện riêng: mở ở 2 tim và 4 tim
export const STORY_HEARTS = [2, 4];
export const STORIES = {
  Rose: [['Chiếc khăn len', 'Rose đang đan dở một chiếc khăn từ mùa đông năm ngoái. “Tôi cứ tháo ra đan lại, vì muốn nó thật đẹp. Học tiếng cũng thế, sai thì làm lại, có gì đâu.”'], ['Lá thư cũ', 'Rose cho xem một lá thư viết bằng tiếng Anh từ năm 20 tuổi. “Hồi đó tôi viết sai gần nửa. Người nhận vẫn hiểu, và vẫn trả lời.”']],
  Jack: [['Nồi nước dùng đầu tiên', 'Jack kể lần đầu nấu phở: quên vớt bọt, nước đục như sữa. “Lần thứ mười mới trong. Đừng bỏ ở lần thứ hai.”'], ['Quán nhỏ trong mơ', 'Jack vẽ sơ đồ một quán sáu ghế trên giấy ăn. “Khi nào mở, ghế đầu tiên để dành cho Lame.”']],
  Emma: [['Bánh cháy', 'Emma giấu một khay bánh cháy sau lưng. “Đừng nói ai. Mẻ sau sẽ ngon, tôi thề.”'], ['Cuốn sổ công thức', 'Cuốn sổ của bà Emma đầy vết bơ. “Chỗ nào bẩn nhất là món ngon nhất, vì được mở nhiều nhất.”']],
  Henry: [['Cây đèn dầu', 'Henry thắp cây đèn cũ. “Tôi từng học thuộc mười từ mỗi đêm dưới ánh này. Đèn cạn thì đi ngủ.”'], ['Chuyến tàu đêm', 'Henry kể lần lạc ở ga xa, chỉ biết đúng một câu hỏi đường. “Một câu đó đưa tôi về nhà.”']],
  Lily: [['Quầy nước chanh', 'Lily đếm từng đồng trong hũ. “Con để dành mua kính thiên văn. Mỗi ngày một ít thôi.”'], ['Bản đồ sao', 'Lily trải tấm bản đồ sao tự vẽ. “Ngôi này con đặt tên là Lame, vì tối nào nó cũng ở đó.”']],
  Kevin: [['Tai nghe hỏng', 'Kevin buồn vì tai nghe chỉ còn một bên. “Thôi thì nghe một tai, đỡ ồn. Bài tiếng Anh vẫn vào.”'], ['Bài hát đầu tay', 'Kevin gảy một đoạn nhạc chưa đặt tên. “Lời còn thiếu hai câu. Cậu học thêm từ rồi điền giúp tôi.”']],
  Sophie: [['Hộp màu nước', 'Sophie pha mãi không ra màu trời chiều. “Không sao, mai trời lại chiều, mai thử tiếp.”'], ['Chuyến đi đầu tiên', 'Sophie mở cuốn hộ chiếu trống. “Trang đầu tiên tôi chưa biết đóng dấu nước nào. Cậu chọn giúp đi.”']],
  Ben: [['Cành giâm', 'Ben chỉ một cành khô cắm trong chậu. “Trông như chết, nhưng rễ đang mọc bên dưới. Phải chờ.”'], ['Vườn của cha', 'Ben kể mảnh vườn ngày nhỏ. “Cha tôi không dạy gì, chỉ ngày nào cũng ra vườn. Tôi học được đúng điều đó.”']],
};
