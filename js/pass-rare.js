// Thẻ hiếm của mỗi nước: mua bằng 80 AP (không bằng xu), nước phải mở trước.
// Tách khỏi bộ thẻ thường: không tính vào số thẻ, câu chuyện, hạng hay danh hiệu. Đã mua lưu ở prefs/ap use['rare-xx'].
import * as ap from './ap.js';
import { render, paint } from './pass-kit.js';
import { ask } from './ask.js';

export const PRICE = 80;
// [tên Việt, tên Anh, ghi chú Việt, ghi chú Anh, hàm vẽ]
export const RARE = {
  ao: ['Hình khắc đá Tchitundo-Hulo', 'Tchitundo-Hulo rock engravings', 'Ở tỉnh Namibe, trên những khối đá lớn giữa vùng khô cằn còn lại hàng loạt vòng tròn và hình học do người xưa khắc từ hàng nghìn năm trước. Đến nay người ta vẫn chưa rõ hết ý nghĩa.', 'In Namibe province, huge rocks in dry country carry circles and geometric figures carved thousands of years ago. Their meaning is still not fully known.',
    d => d.bg('o').e(8, 10, 7, 5, 'n').e(6, 9, 2.4, 2.4, 'y').e(6, 9, 1.2, 1.2, 'n').e(11, 11, 1.8, 1.8, 'y').p('n', 11, 11).l(8, 6, 12, 7, 'y').p('y', 3, 12, 8, 13)],
  ar: ['Hang Bàn Tay (Cueva de las Manos)', 'Cave of the Hands', 'Trong một hẻm núi ở Patagonia, vách đá in kín những bàn tay người. Người xưa đặt tay lên đá rồi thổi màu qua ống xương, cách đây hơn 9.000 năm.', 'In a Patagonian canyon the rock is covered in human hands, made by blowing paint around them through bone pipes more than 9,000 years ago.',
    d => d.bg('t').r(2, 7, 4, 4, 'r').p('r', 2, 6, 2, 5, 3, 5, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 8).r(9, 9, 4, 4, 'N').p('N', 9, 8, 9, 7, 10, 7, 10, 6, 11, 7, 11, 6, 12, 8, 12, 7, 8, 10).e(11, 3.5, 2, 2, 'y')],
  au: ['Thông Wollemi', 'Wollemi pine', 'Loài cây này chỉ được biết qua hóa thạch, tưởng đã mất từ lâu, cho đến năm 1994 một người kiểm lâm leo xuống khe núi gần Sydney và thấy cả một đám còn sống.', 'Known only from fossils and thought long gone, this tree was found alive in 1994 by a park ranger who climbed into a gorge near Sydney.',
    d => d.bg('c').r(7, 9, 2, 6, 'n').tri(4, 2, 8, 6, 'G').tri(3, 5, 10, 6, 'g').p('G', 5, 10, 10, 10, 6, 9, 9, 9).r(0, 14, 16, 2, 'N')],
  br: ['Thác Khói (Cachoeira da Fumaça)', 'Smoke Falls', 'Ở vùng Chapada Diamantina, thác cao hơn 300 mét. Gió thổi mạnh tới mức nước tan thành bụi và bay ngược lên trời, nhìn như khói.', 'In Chapada Diamantina this waterfall drops over 300 metres. The wind can break it into spray and blow it back up like smoke.',
    d => d.bg('c').r(0, 4, 6, 12, 'n').r(11, 6, 5, 10, 'N').r(6, 5, 2, 10, 'w').p('w', 8, 4, 9, 3, 10, 2, 9, 5, 11, 3, 7, 3, 8, 1).r(6, 14, 5, 2, 'b').p('g', 1, 3, 3, 3, 13, 5, 15, 5)],
  ca: ['Đá Hopewell và thủy triều vịnh Fundy', 'Hopewell Rocks', 'Vịnh Fundy có mức thủy triều thuộc hàng cao nhất thế giới, có nơi hơn 15 mét. Sáng đi bộ dưới chân những cột đá, chiều chèo thuyền ngang ngọn của chúng.', 'The Bay of Fundy has some of the highest tides on Earth. Walk under these rock pillars in the morning and paddle past their tops in the afternoon.',
    d => d.bg('c').r(0, 11, 16, 5, 'b').r(3, 6, 3, 8, 'n').e(4.5, 5, 3, 2.2, 'n').e(4.5, 3.8, 2.4, 1.4, 'g').r(10, 8, 3, 6, 'N').e(11.5, 7, 2.6, 2, 'N').e(11.5, 6, 2, 1.2, 'G').p('w', 1, 12, 8, 13, 14, 12)],
  ch: ['Hồ ngầm Saint-Léonard', 'Saint-Léonard underground lake', 'Dưới một sườn núi trồng nho ở bang Valais có một hồ nước dài chừng 300 mét. Khách ngồi thuyền chèo trong hang, nước trong và lặng như gương.', 'Under a vineyard slope in Valais lies a lake about 300 metres long. Visitors row across it inside the cave on water as still as glass.',
    d => d.bg('A').r(0, 0, 16, 3, 'k').tri(2, 3, 3, 3, 'k').tri(11, 3, 3, 2, 'k').r(0, 10, 16, 6, 'C').r(0, 11, 16, 1, 'c').r(5, 9, 7, 2, 'n').p('s', 8, 7).r(8, 8, 1, 1, 'r').l(9, 8, 13, 11, 't')],
  cn: ['Nữ thư (Nüshu)', 'Nüshu, the women’s script', 'Ở huyện Giang Vĩnh, Hồ Nam, phụ nữ ngày xưa không được đi học đã dùng một thứ chữ riêng, nét mảnh nghiêng như lá. Họ viết thư, chép bài hát gửi cho chị em gái kết nghĩa.', 'In Jiangyong, Hunan, women kept out of school used their own slender script to write letters and songs to their sworn sisters.',
    d => d.bg('r').r(3, 1, 10, 14, 't').l(5, 3, 7, 5, 'k').l(6, 5, 5, 7, 'k').l(9, 3, 11, 4, 'k').l(10, 5, 9, 8, 'k').l(5, 9, 7, 11, 'k').p('k', 5, 12, 6, 10).l(9, 10, 11, 12, 'k').p('k', 9, 12, 11, 10)],
  eg: ['Hang Người Bơi', 'Cave of Swimmers', 'Giữa sa mạc Gilf Kebir khô khốc có những hình người nhỏ đang bơi vẽ trên vách đá. Chúng nhắc rằng hàng nghìn năm trước nơi này từng có nước.', 'In the bone-dry Gilf Kebir, small swimming figures painted on rock remind us that there was once water here, thousands of years ago.',
    d => d.bg('t').r(0, 0, 16, 3, 'n').l(3, 7, 8, 6, 'r').p('r', 9, 5, 10, 5, 2, 8, 2, 6, 6, 8, 5, 5).l(7, 11, 12, 10, 'r').p('r', 13, 9, 14, 9, 6, 12, 6, 10, 10, 12, 9, 9)],
  fr: ['Cầu cạn Millau', 'Millau Viaduct', 'Khánh thành năm 2004, cầu vắt qua thung lũng sông Tarn. Cột cao nhất tính cả trụ dây là 343 mét, cao hơn tháp Eiffel. Sáng sớm mây phủ dưới chân, xe chạy như trên trời.', 'Opened in 2004 across the Tarn valley, its tallest mast reaches 343 metres, higher than the Eiffel Tower. At dawn cars seem to drive above the clouds.',
    d => d.bg('c').r(0, 9, 16, 1, 'k').r(4, 3, 1, 12, 'a').r(11, 3, 1, 12, 'a').l(4, 3, 1, 9, 'A').l(4, 3, 7, 9, 'A').l(11, 3, 8, 9, 'A').l(11, 3, 14, 9, 'A').e(3, 14, 5, 2, 'w').e(12, 13, 5, 2.4, 'w')],
  gh: ['Làng nổi cọc Nzulezu', 'Nzulezu stilt village', 'Một ngôi làng dựng hẳn trên cọc giữa hồ ở miền Tây Ghana. Muốn đến phải đi xuồng độc mộc qua rừng ngập nước. Trường học cũng nằm trên sàn gỗ.', 'A whole village built on stilts over a lake in western Ghana, reached by canoe through flooded forest. Even the school stands on a wooden deck.',
    d => d.bg('c').r(0, 11, 16, 5, 'C').r(2, 8, 12, 1, 'N').r(3, 5, 4, 3, 't').tri(2, 2, 6, 3, 'n').r(9, 5, 4, 3, 't').tri(8, 2, 6, 3, 'n').p('N', 3, 9, 3, 10, 3, 11, 8, 9, 8, 10, 8, 11, 12, 9, 12, 10, 12, 11).r(4, 13, 7, 1, 'n')],
  in: ['Giếng bậc thang Chand Baori', 'Chand Baori stepwell', 'Ở làng Abhaneri, bang Rajasthan, một giếng sâu 13 tầng với khoảng 3.500 bậc thang xếp thành hình chữ V lặp đi lặp lại, xây từ khoảng thế kỷ 9 để lấy nước mùa khô.', 'In Abhaneri, Rajasthan, this 13-level well has about 3,500 steps in repeating V shapes, built around the 9th century to reach water in the dry season.',
    d => { d.bg('t'); for (let i = 0; i < 6; i++) d.r(i, 2 + i * 2, 16 - i * 2, 1, 'n').p('N', i, 3 + i * 2, 15 - i, 3 + i * 2); d.r(6, 13, 4, 3, 'C'); }],
  it: ['Giếng Thánh Patrizio', 'St Patrick’s Well', 'Giếng ở Orvieto có hai cầu thang xoắn ốc lồng vào nhau: một lối cho lừa chở nước đi xuống, một lối đi lên, hai bên không bao giờ đụng mặt.', 'This well in Orvieto has two spiral stairs wound together: mules went down one and came up the other, never meeting.',
    d => d.bg('n').e(8, 8, 7, 7, 't').e(8, 8, 5, 5, 'N').e(8, 8, 3, 3, 'B').p('w', 8, 2, 11, 3, 13, 6, 13, 10, 11, 12).p('y', 8, 13, 5, 12, 3, 10, 3, 6, 5, 4)],
  jp: ['Suikinkutsu (đàn nước trong lòng đất)', 'Suikinkutsu water chime', 'Người ta chôn úp một chum gốm dưới đất cạnh chậu rửa tay trong vườn. Từng giọt nước rơi vào lòng chum vang lên trong trẻo như tiếng đàn koto.', 'An upturned jar is buried beside a garden washbasin. Drops falling inside ring out as clear as a koto.',
    d => d.bg('g').r(0, 7, 16, 9, 'N').e(8, 12, 4.5, 4, 'n').e(8, 12.5, 3.2, 3, 'k').r(5, 14, 7, 2, 'C').r(4, 4, 8, 3, 'a').r(5, 4, 6, 1, 'c').p('c', 8, 7, 8, 9, 8, 11).p('y', 12, 10, 13, 9, 13, 12)],
  kr: ['Tranh khắc đá Bangudae', 'Bangudae petroglyphs', 'Trên một vách đá bên suối ở Ulsan, người tiền sử khắc cá voi, thuyền và cảnh đi săn. Có cả cá voi mẹ cõng con trên lưng.', 'On a streamside cliff at Ulsan, prehistoric people carved whales, boats and hunts, including a mother whale carrying her calf.',
    d => d.bg('a').e(7, 6, 5, 2.6, 'k').tri(11, 3, 4, 3, 'k').p('w', 4, 5).e(7, 3, 2, 1, 'k').r(3, 12, 9, 1, 'k').p('k', 4, 11, 6, 11, 8, 11, 10, 11, 2, 11, 12, 11).r(0, 14, 16, 2, 'C')],
  lr: ['Chữ Kpelle', 'Kpelle syllabary', 'Khoảng những năm 1930, một vị tù trưởng người Kpelle tên Gbili đặt ra bộ chữ riêng cho tiếng mình, được dùng để ghi sổ sách và viết thư trong làng.', 'Around the 1930s a Kpelle chief named Gbili created a script for his own language, used for village records and letters.',
    d => d.bg('n').r(2, 2, 12, 12, 't').p('k', 4, 4, 5, 5, 6, 4, 5, 6, 9, 4, 10, 4, 11, 5, 10, 6, 9, 5).l(4, 9, 6, 11, 'k').l(6, 9, 4, 11, 'k').r(9, 9, 3, 1, 'k').r(10, 9, 1, 3, 'k').p('k', 9, 11, 11, 11)],
  ly: ['Miệng núi lửa Waw an Namus', 'Waw an Namus crater', 'Giữa sa mạc phía nam Libya có một vùng tro đen tròn nhìn rõ từ trên cao, giữa miệng núi lửa lại có mấy hồ nước nhỏ xanh biếc viền lau sậy.', 'In southern Libya’s desert a ring of black ash surrounds a volcanic crater with small blue lakes fringed by reeds.',
    d => d.bg('t').e(8, 8, 7.5, 6.5, 'A').e(8, 8, 5, 4.2, 'k').e(8, 8, 2.8, 2.4, 'n').e(5, 8, 1.6, 1.2, 'c').e(11, 9, 1.4, 1, 'C').e(8, 11, 1.2, .9, 'c').p('g', 4, 9, 12, 10, 9, 11)],
  mg: ['Tắc kè hoa tí hon Brookesia nana', 'Brookesia nana, a tiny chameleon', 'Được mô tả năm 2021 ở miền bắc Madagascar. Con đực trưởng thành chỉ nhỏ cỡ hạt hướng dương, đậu gọn trên đầu ngón tay.', 'Described in 2021 from northern Madagascar, the adult male is about the size of a sunflower seed and fits on a fingertip.',
    d => d.bg('g').r(5, 8, 6, 8, 's').e(8, 8, 3, 2.4, 's').r(6, 4, 4, 2, 'n').e(10.5, 4, 1.4, 1.3, 'n').p('k', 11, 4).p('n', 5, 4, 4, 5, 4, 6, 5, 6, 7, 6, 9, 6)],
  my: ['Rừng đá nhọn Mulu', 'Mulu Pinnacles', 'Trên sườn núi Api ở Sarawak, mưa gặm đá vôi qua hàng triệu năm thành những lưỡi đá xám sắc cao tới hàng chục mét, nhô lên giữa rừng. Đường lên có đoạn phải bám thang và dây.', 'On Mount Api in Sarawak, rain has cut limestone into grey blades tens of metres tall above the forest. The climb needs ladders and ropes.',
    d => d.bg('c').tri(1, 3, 4, 11, 'a').tri(4, 1, 5, 13, 'A').tri(8, 4, 4, 10, 'a').tri(11, 2, 4, 12, 'A').r(0, 12, 16, 4, 'G').p('g', 2, 11, 6, 11, 10, 11, 13, 11)],
  nl: ['Mô hình hành tinh của Eisinga', 'Eisinga’s planetarium', 'Ở Franeker, một người chải len mê thiên văn dựng mô hình hệ mặt trời ngay trên trần phòng khách từ năm 1774 đến 1781. Máy chạy bằng quả lắc, đến nay vẫn chỉ đúng.', 'In Franeker a wool comber built a model of the solar system on his living-room ceiling between 1774 and 1781. It still runs.',
    d => d.bg('B').e(8, 8, 7, 7, 'C').e(8, 8, 6, 6, 'B').e(8, 8, 4, 4, 'C').e(8, 8, 3, 3, 'B').e(8, 8, 1.8, 1.8, 'y').p('w', 12, 8, 4, 10).p('r', 8, 2).p('c', 11, 13)],
  nz: ['Cá heo Pelorus Jack', 'Pelorus Jack the dolphin', 'Từ khoảng 1888 đến 1912, một chú cá heo thường bơi ra đón và dẫn tàu qua eo biển. Năm 1904 nó được ra lệnh bảo vệ riêng, một việc rất hiếm thời đó.', 'From about 1888 to 1912 a dolphin met ships and swam with them near Cook Strait. In 1904 it was given its own legal protection, very rare then.',
    d => d.bg('c').r(0, 10, 16, 6, 'b').e(8, 8, 5.5, 2.8, 'a').tri(6, 3, 4, 3, 'a').tri(12, 5, 4, 3, 'A').r(2, 9, 3, 1, 'A').p('k', 5, 7).e(8, 9.4, 3.5, 1, 'w').p('w', 2, 11, 13, 12, 7, 13)],
  pt: ['Đàn dơi giữ sách ở Coimbra', 'The library bats of Coimbra', 'Trong thư viện Joanina có những đàn dơi nhỏ sống sau tủ sách. Đêm xuống chúng ra ăn côn trùng phá giấy, còn người giữ thư viện thì phủ bàn bằng tấm da.', 'Small bats live behind the shelves of the Joanina Library and eat paper-chewing insects at night, while keepers cover the tables with leather.',
    d => d.bg('n').r(1, 8, 14, 7, 'N').p('r', 2, 9, 2, 10, 2, 11, 2, 12).r(4, 10, 2, 4, 'y').r(7, 9, 2, 5, 'g').r(10, 11, 2, 3, 'b').e(8, 4, 1.6, 2, 'k').tri(1, 2, 6, 3, 'k').tri(9, 2, 6, 3, 'k').p('y', 7, 3, 9, 3).p('k', 7, 1, 9, 1)],
  ru: ['Cột đá Lena', 'Lena Pillars', 'Dọc sông Lena ở Yakutia, những cột đá cao hàng trăm mét đứng sát nhau như bức tường thành. Nơi đây mùa đông lạnh dưới âm 50 độ, mùa hè lại nóng trên 30.', 'Along the Lena River in Yakutia, pillars stand like a fortress wall, in a land of winters below −50 and summers above 30 degrees.',
    d => d.bg('c').r(1, 4, 2, 8, 'n').r(4, 2, 2, 10, 'o').r(7, 5, 2, 7, 'n').r(10, 3, 2, 9, 'o').r(13, 6, 2, 6, 'n').p('g', 1, 3, 4, 1, 10, 2, 13, 5).r(0, 12, 16, 4, 'b').p('c', 3, 13, 9, 14)],
  sa: ['Tảng đá Al-Naslaa', 'Al-Naslaa rock', 'Gần ốc đảo Tayma, một khối sa thạch lớn bị tách làm đôi thẳng như dao cắt, mỗi nửa đứng trên một bệ nhỏ. Trên mặt đá còn hình khắc người xưa.', 'Near the Tayma oasis a large sandstone block is split as if by a blade, each half balanced on a small base, with ancient carvings on its face.',
    d => d.bg('c').r(0, 13, 16, 3, 't').e(4.5, 7, 3.6, 5.5, 'n').e(11.5, 7, 3.6, 5.5, 'n').r(7, 0, 2, 13, 'c').r(3, 12, 3, 2, 'N').r(10, 12, 3, 2, 'N').p('t', 3, 6, 4, 6, 5, 5, 4, 8, 3, 9)],
  us: ['Đá biết đi ở Thung lũng Chết', 'Sailing stones', 'Trên đáy hồ cạn Racetrack, những tảng đá để lại vệt dài sau lưng. Năm 2014 người ta mới tận mắt thấy: lớp băng mỏng bị gió nhẹ đẩy đã trôi đá đi.', 'On the dry Racetrack lake bed, stones leave long trails. Only in 2014 was it seen happening: thin ice pushed by light wind slides them along.',
    d => d.bg('t').r(0, 0, 16, 4, 'o').tri(1, 1, 6, 3, 'n').tri(8, 2, 6, 2, 'N').l(1, 14, 9, 9, 'n').l(1, 13, 8, 9, 'n').e(11, 8.5, 2.6, 2, 'A').p('a', 10, 7, 11, 7)],
  vn: ['Mộc bản triều Nguyễn', 'Nguyen dynasty woodblocks', 'Hơn 34.000 tấm gỗ khắc chữ ngược dùng để in sử sách và chiếu chỉ, nay giữ ở Đà Lạt và được UNESCO ghi vào Ký ức Thế giới năm 2009.', 'More than 34,000 reverse-carved woodblocks used to print histories and decrees, kept in Da Lat and listed in UNESCO’s Memory of the World in 2009.',
    d => d.bg('r').r(2, 3, 12, 11, 'n').r(3, 4, 10, 9, 'N').p('t', 4, 5, 5, 5, 4, 6, 5, 7, 4, 7, 7, 5, 8, 6, 7, 7, 8, 5, 10, 5, 11, 5, 10, 7, 11, 6, 4, 9, 5, 10, 4, 11, 7, 10, 8, 9, 8, 11, 10, 9, 11, 10, 10, 11)],
};
export const key = cc => 'rare-' + cc;
export const owned = cc => ap.bought(key(cc));
// mua: nước phải đang mở, đủ AP, chưa mua
export const buy = (cc, open) => !!RARE[cc] && open && ap.spend(key(cc), PRICE);

const grey = c => { if (!c) return c; const n = parseInt(c.slice(1), 16), v = Math.round(((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10 * .55 + 80).toString(16).padStart(2, '0'); return '#' + v + v + v; }; // chưa mua: xám nhưng vẫn thấy hình
export function art(cc, colored = true) {
  const it = { fn: RARE[cc][4] }, g = render(it), cv = document.createElement('canvas');
  paint(cv, colored ? g : g.map(r => r.map(grey)), 4); cv.className = 'cv';
  return cv;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// chèn khung thẻ hiếm ngay trước dãy tab của màn một nước
export function mount(root, cc, o) {
  const tabs = root.querySelector('.pp-tabs');
  if (!tabs || !RARE[cc]) return;
  root.querySelector('.pp-rare')?.remove();
  tabs.before(card(cc, o));
}
export function card(cc, { vi, open, onBought }) {
  const c = RARE[cc], t = (a, b) => (vi ? a : b), has = owned(cc), can = open && ap.balance() >= PRICE;
  const box = document.createElement('div'); box.className = 'pp-rare' + (has ? ' own' : '');
  box.innerHTML = `<span class="cv"></span><span class="tx"><small>✦ ${t('Thẻ hiếm', 'Rare card')}</small><b class="gt">${esc(vi ? c[0] : c[1])}</b>`
    + (has ? `<span class="gt">${esc(vi ? c[2] : c[3])}</span></span>`
      : `<span class="dim">${open ? (can ? t('Mua bằng AP để đọc.', 'Buy with AP to read it.') : t(`Còn thiếu ${PRICE - ap.balance()} AP.`, `${PRICE - ap.balance()} AP to go.`)) : t('Mở nước này trước đã.', 'Open this country first.')}</span></span><button class="btn primary" ${can ? '' : 'disabled'}>${PRICE} AP</button>`);
  box.querySelector('.cv').replaceWith(art(cc, has));
  box.querySelector('button')?.addEventListener('click', async () => {
    if (!await ask(t(`Mua thẻ hiếm này với ${PRICE} AP?`, `Buy this rare card for ${PRICE} AP?`))) return;
    if (buy(cc, open)) onBought();
  });
  return box;
}
