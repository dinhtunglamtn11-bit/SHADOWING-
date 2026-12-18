// Tạo “prompt” để dán vào ChatGPT / Claude: AI đọc tài liệu rồi trả về nhiều câu hỏi đúng cú pháp của phần mềm.
// Dùng cho “Bài tập của tôi” (từng video / tài liệu) và “Tin tức”.
import { $, $$, esc, toast, LANGS } from './util.js';

export const KIND_ORDER = ['TN', 'NN', 'DS', 'S', 'SC', 'G', 'PA', 'Đ', 'K', 'DV', 'N', 'NG', 'NH', 'HT', 'GC', 'VN', 'T'];
// dạng VN (viết chữ theo nét) chỉ có ở ngôn ngữ dùng chữ Hán / kana
export const STROKE_LANGS = ['zh', 'ja'];
const kindOk = (k, lang) => (k === 'PA' ? lang === 'zh' : k !== 'VN' || STROKE_LANGS.includes(lang));
// câu hỏi dưới bài đọc làm trên một trang: không có ghép cặp, hội thoại nối tiếp, và không cần thêm đoạn văn riêng
export const ARTICLE_KINDS = KIND_ORDER.filter(k => !['HT', 'GC', 'DV', 'T', 'VN', 'PA'].includes(k));
export const KIND_INFO = {
  TN: { name: 'Trắc nghiệm (4 đáp án)', syntax: 'TN: câu hỏi | *đáp án đúng | đáp án sai | đáp án sai | đáp án sai', rule: 'đúng 4 đáp án, chỉ MỘT đáp án có dấu * ở đầu; đáp án sai phải hợp lý, dễ nhầm; đổi vị trí đáp án đúng ngẫu nhiên' },
  NN: { name: 'Chọn nhiều đáp án', syntax: 'NN: câu hỏi | *đáp án đúng | *đáp án đúng | đáp án sai | đáp án sai', rule: '4–6 đáp án, có từ 2 đáp án đúng trở lên (mỗi đáp án đúng có dấu * ở đầu) và ít nhất 1 đáp án sai; người học phải chọn đủ mọi đáp án đúng mới được điểm; nên ghi rõ trong câu hỏi là chọn nhiều đáp án' },
  DS: { name: 'Đúng / Sai', syntax: 'DS: nhận định | đúng (hoặc sai)', rule: 'sau dấu | chỉ ghi “đúng” hoặc “sai”; khoảng một nửa số câu là “sai”' },
  S: { name: 'Sắp xếp câu', syntax: 'S: từ / từ / từ / từ | gợi ý bằng tiếng Việt', rule: 'cắt một câu hoàn chỉnh thành các từ/cụm từ cách nhau bằng dấu /, viết đúng thứ tự (phần mềm tự xáo trộn); phần gợi ý là nghĩa tiếng Việt của câu; có thể thêm từ gây nhiễu bằng cách đặt dấu + trước từ, ví dụ +的' },
  G: { name: 'Tự luận ngắn (gõ đáp án)', syntax: 'G: câu hỏi hoặc từ tiếng Việt | đáp án / đáp án chấp nhận khác', rule: 'đáp án ngắn (một từ hoặc một câu ngắn); các cách viết đúng khác nhau cách nhau bằng dấu /; câu hỏi phải ghi rõ người học cần gõ gì (ví dụ “Gõ bằng tiếng đang học: cảm ơn”); KHÔNG dùng dạng này để hỏi phiên âm (đã có dạng PA)' },
  PA: { name: 'Gõ phiên âm (pinyin + thanh điệu)', syntax: 'PA: chữ Hán | pinyin | nghĩa tiếng Việt', rule: 'người học thấy chữ Hán và nghĩa, rồi NHẬP PHIÊN ÂM (không nhập chữ Hán); pinyin ghi đủ thanh điệu, viết kiểu dấu (yǎnjing) hoặc kiểu số (yan3 jing), phần mềm tự đổi; chỉ lấy từ hoặc cụm 1–4 chữ, không lặp lại' },
  'Đ': { name: 'Điền từ (gõ vào chỗ trống)', syntax: 'Đ: câu có [đáp án] nằm trong ngoặc vuông | nghĩa tiếng Việt làm gợi ý', rule: 'đáp án để trong [ ], có thể nhiều chỗ trống; nhiều đáp án chấp nhận cách nhau bằng /' },
  K: { name: 'Đoạn văn khuyết, kéo thả từ vào chỗ trống', syntax: 'K: đoạn văn có [từ đúng] nằm trong ngoặc vuông | từ gây nhiễu / từ gây nhiễu | gợi ý', rule: 'dùng đoạn văn 2–4 câu, khuyết 3–6 chỗ; từ đúng để trong [ ]; phần sau dấu | thứ nhất là các từ gây nhiễu (cách nhau bằng /); phần thứ hai là gợi ý (không bắt buộc)' },
  N: { name: 'Nghe và chọn đáp án đúng', syntax: 'N: từ hoặc câu để máy đọc | *đáp án đúng | đáp án sai | đáp án sai | đáp án sai', rule: 'phần đầu là từ/câu tiếng đang học (máy sẽ đọc thành tiếng, người học không nhìn thấy chữ); các đáp án là nghĩa tiếng Việt, đúng một đáp án có dấu *' },
  NG: { name: 'Nghe và gõ đáp án', syntax: 'NG: từ hoặc câu để máy đọc | đáp án / đáp án khác', rule: 'người học nghe rồi gõ lại; nếu bỏ phần sau dấu | thì đáp án chính là câu được đọc (chép chính tả)' },
  SC: { name: 'Sắp xếp đoạn văn (xếp các câu theo thứ tự)', syntax: 'SC: câu 1 | câu 2 | câu 3 | câu 4', rule: 'viết 3–6 câu liền mạch thành một đoạn, theo ĐÚNG thứ tự (phần mềm tự xáo trộn); thứ tự phải suy ra được nhờ từ nối, mốc thời gian hoặc logic, chỉ có MỘT cách xếp hợp lý; các câu dài gần bằng nhau' },
  DV: { name: 'Đọc đoạn văn rồi chọn đáp án', syntax: 'DV: đoạn văn   rồi ngay dòng dưới:   ?: câu hỏi | *đáp án đúng | đáp án sai | đáp án sai | đáp án sai', rule: 'đoạn văn 3–8 câu viết bằng tiếng đang học, nằm trên MỘT dòng; ngay bên dưới là 2–4 dòng bắt đầu bằng “?:”, mỗi dòng 4 đáp án và chỉ MỘT đáp án có dấu *; hỏi ý chính, chi tiết và suy luận từ đoạn văn' },
  NH: { name: 'Nghe đoạn hội thoại rồi chọn đáp án', syntax: 'NH: A: lời thoại | B: lời thoại | A: lời thoại   rồi ngay dòng dưới:   ?: câu hỏi | *đúng | sai | sai | sai', rule: 'hội thoại 2–6 lượt trên MỘT dòng, các lời cách nhau bằng dấu |, đầu mỗi lời là tên người nói và dấu hai chấm (máy đọc to, người học không nhìn thấy chữ); ngay bên dưới là 1–3 dòng “?:” hỏi về nội dung vừa nghe' },
  HT: { name: 'Hội thoại nối tiếp (chọn câu đáp phù hợp)', syntax: 'HT: lời người kia   rồi   >: *câu đáp đúng | sai | sai | sai   rồi   <: lời tiếp theo của người kia   rồi   >: …', rule: '2–4 lượt đáp, mỗi dòng “>:” có 4 câu đáp và chỉ MỘT câu có dấu *; câu sai phải đúng ngữ pháp, cùng chủ đề nhưng không hợp với lời vừa nói; giữa hai dòng “>:” là một dòng “<:” cho lời tiếp của người kia; người học chọn sai một lượt là hỏng cả đoạn' },
  GC: { name: 'Ghép cặp từ và nghĩa', syntax: 'GC: từ | nghĩa tiếng Việt   (hoặc GC: từ | phiên âm | nghĩa)', rule: 'mỗi dòng MỘT cặp, tạo 5, 10 hoặc 15 cặp (phần mềm bốc ngẫu nhiên 5 cặp một lượt); các nghĩa không trùng nhau, dài gần bằng nhau và cùng loại từ để không đoán được theo hình thức' },
  VN: { name: 'Viết chữ theo nét (chấm thứ tự, hướng nét)', syntax: 'VN: chữ cần viết | phiên âm | nghĩa tiếng Việt   (hoặc VN: chữ | nghĩa)', rule: 'phần chữ cần viết là MỘT từ hoặc MỘT câu ngắn (tối đa 12 chữ Hán/kana; dấu câu được giữ nguyên, không phải viết); người học không thấy chữ, chỉ thấy nghĩa và phiên âm rồi viết lại từng chữ theo đúng thứ tự nét, app chấm từng nét; trộn cả từ 1–3 chữ và câu ngắn 4–10 chữ, ưu tiên từ và câu quan trọng trong NGUỒN; phiên âm ghi đủ dấu thanh' },
  T: { name: 'Từ vựng', syntax: 'T: từ | phiên âm | nghĩa tiếng Việt', rule: 'phần mềm tự sinh câu hỏi từ→nghĩa, nghĩa→từ, nghe→nghĩa; có thể bỏ phiên âm: T: từ | nghĩa; chỉ lấy những từ quan trọng, không trùng lặp' },
};

// Ví dụ cho từng ngôn ngữ (dùng làm mẫu trong prompt)
export const EX = {
  zh: {
    TN: 'TN: “Cảm ơn” nói thế nào? | *谢谢 | 你好 | 再见 | 对不起',
    NN: 'NN: Chọn TẤT CẢ lời chào | *你好 | *早上好 | 谢谢 | 再见',
    DS: 'DS: 再见 nghĩa là “Xin chào” | sai ~ 再见 (zàijiàn) là tạm biệt',
    S: 'S: 我 / 喜欢 / 学 / 中文 | Tôi thích học tiếng Trung',
    G: 'G: Xin chào | 你好 / nǐ hǎo',
    'Đ': 'Đ: 我[每天]去学校 | Tôi đi học mỗi ngày',
    K: 'K: 我每天[早上]喝[咖啡]，不喝茶。 | 晚上 / 牛奶 | Tôi uống cà phê mỗi sáng',
    N: 'N: 谢谢 | *Cảm ơn | Xin chào | Tạm biệt | Xin lỗi',
    NG: 'NG: 你好吗？ | 你好吗',
    SC: 'SC: 我早上七点起床。 | 起床以后，我先洗脸刷牙。 | 然后我吃了一碗面条。 | 吃完早饭，我坐公交车去学校。',
    DV: 'DV: 小明每天早上六点半起床。他先跑步二十分钟，然后回家吃早饭。他喜欢喝牛奶，不太喜欢喝咖啡。\n   ?: 小明早上做什么运动？ | *跑步二十分钟 | 游泳半个小时 | 打一会儿篮球 | 骑自行车上学\n   ?: 小明不太喜欢喝什么？ | *咖啡 | 牛奶 | 果汁 | 绿茶',
    NH: 'NH: 男：你周末想去哪儿？ | 女：我想去公园走走。 | 男：好啊，我们一起去吧。\n   ?: 女的周末想去哪儿？ | *公园 | 商店 | 图书馆 | 电影院',
    HT: 'HT: 你好，请问你叫什么名字？\n   >: *我叫小明，你呢？ | 我今年二十岁了。 | 我每天都很忙。 | 我很喜欢喝茶。\n   <: 我叫王丽。你是哪国人？\n   >: *我是越南人。 | 我叫李明。 | 我在北京学习。 | 我今天不上班。',
    GC: 'GC: 你好 | Xin chào\n   GC: 谢谢 | Cảm ơn\n   GC: 再见 | Tạm biệt',
    PA: 'PA: 眼睛 | yǎnjing | mắt\n   PA: 电影 | dian4 ying3 | phim',
    VN: 'VN: 学习 | xué xí | học tập\n   VN: 我很喜欢学中文。 | wǒ hěn xǐ huan xué zhōng wén | Tôi rất thích học tiếng Trung',
    T: 'T: 你好 | nǐ hǎo | Xin chào',
  },
  en: {
    TN: 'TN: What do you eat in the morning? | *breakfast | library | weather | neighbour',
    NN: 'NN: Chọn TẤT CẢ món ăn | *breakfast | *dinner | library | weather',
    DS: 'DS: A library is a place to buy food | sai ~ Library là thư viện',
    S: 'S: I / like / to / read / books | Tôi thích đọc sách',
    G: 'G: bữa sáng | breakfast',
    'Đ': 'Đ: She [goes/went] to the [library] | Cô ấy đến thư viện',
    K: 'K: Every [morning] I drink [coffee] before [work]. | evening / tea / school | Mỗi sáng tôi uống cà phê trước giờ làm',
    N: 'N: breakfast | *Bữa sáng | Thư viện | Thời tiết | Hàng xóm',
    NG: 'NG: How are you today?',
    SC: 'SC: I woke up late this morning. | Then I missed the early bus. | So I took a taxi to work. | I still arrived ten minutes late.',
    DV: 'DV: Tom works at a small bakery. He starts at five in the morning and bakes bread for the whole town. He goes home at noon.\n   ?: When does Tom start work? | *At five in the morning | At nine in the morning | At twelve o\'clock noon | Late in the evening',
    NH: 'NH: A: Are you free on Saturday? | B: Sorry, I have to visit my grandmother. | A: Maybe next week then.\n   ?: What will B do on Saturday? | *Visit her grandmother | Go to the cinema | Stay at home alone | Work at the office',
    HT: 'HT: Hi! Can I help you?\n   >: *Yes, I\'m looking for a jacket. | I bought this jacket last year. | It\'s very cold outside today. | My friend also works here.\n   <: What size do you need?\n   >: *Medium, please. | It costs fifty. | Blue, I think. | By card, please.',
    GC: 'GC: breakfast | bữa sáng\n   GC: library | thư viện\n   GC: weather | thời tiết',
    T: 'T: breakfast | bữa sáng',
  },
  ko: {
    TN: 'TN: “Cảm ơn” nói thế nào? | *감사합니다 | 안녕하세요 | 죄송합니다 | 안녕히 가세요',
    NN: 'NN: Chọn TẤT CẢ lời chào | *안녕하세요 | *안녕히 가세요 | 감사합니다 | 죄송합니다',
    DS: 'DS: 안녕하세요 nghĩa là “Tạm biệt” | sai',
    S: 'S: 저는 / 학생 / 입니다 | Tôi là học sinh',
    G: 'G: Xin lỗi | 죄송합니다',
    'Đ': 'Đ: 저는 [학생]입니다 | Tôi là học sinh',
    K: 'K: 저는 [매일] [학교]에 갑니다. | 집 / 가끔 | Tôi đi học mỗi ngày',
    N: 'N: 감사합니다 | *Cảm ơn | Xin chào | Xin lỗi | Tạm biệt',
    NG: 'NG: 안녕하세요',
    SC: 'SC: 아침 7시에 일어났어요. | 그리고 아침을 먹었어요. | 버스를 타고 학교에 갔어요. | 9시에 수업이 시작했어요.',
    DV: 'DV: 민수는 매일 아침 공원에서 운동해요. 운동 후에 집에서 커피를 마셔요.\n   ?: 민수는 어디에서 운동해요? | *공원에서 | 학교에서 | 회사에서 | 체육관에서',
    NH: 'NH: 남: 주말에 뭐 해요? | 여: 친구하고 영화를 볼 거예요.\n   ?: 여자는 주말에 뭐 해요? | *영화를 봐요 | 운동을 해요 | 요리를 해요 | 공부를 해요',
    HT: 'HT: 안녕하세요? 이름이 뭐예요?\n   >: *저는 민수예요. | 저는 학생이에요. | 날씨가 좋아요. | 커피가 좋아요.\n   <: 어느 나라 사람이에요?\n   >: *베트남 사람이에요. | 서울에 살아요. | 한국어를 배워요. | 내일 시간이 있어요.',
    GC: 'GC: 감사합니다 | Cảm ơn\n   GC: 학교 | trường học\n   GC: 친구 | bạn bè',
    T: 'T: 안녕하세요 | annyeonghaseyo | Xin chào',
  },
  ja: {
    TN: 'TN: “Cảm ơn” nói thế nào? | *ありがとう | こんにちは | すみません | さようなら',
    NN: 'NN: Chọn TẤT CẢ lời chào | *こんにちは | *おはよう | ありがとう | すみません',
    DS: 'DS: こんにちは nghĩa là “Tạm biệt” | sai',
    S: 'S: 私は / 学生 / です | Tôi là học sinh',
    G: 'G: Xin lỗi | すみません',
    'Đ': 'Đ: 私は[学生]です | Tôi là học sinh',
    K: 'K: 私は[毎日]、[学校]に行きます。 | 家 / 時々 | Tôi đi học mỗi ngày',
    N: 'N: ありがとう | *Cảm ơn | Xin chào | Xin lỗi | Tạm biệt',
    NG: 'NG: こんにちは',
    SC: 'SC: 朝7時に起きました。 | それから朝ご飯を食べました。 | 電車で学校へ行きました。 | 9時に授業が始まりました。',
    DV: 'DV: 田中さんは毎朝公園で走ります。そのあと、家でコーヒーを飲みます。\n   ?: 田中さんは毎朝どこで走りますか。 | *公園で | 学校で | 会社で | 駅前で',
    NH: 'NH: 男：週末は何をしますか。 | 女：友達と映画を見に行きます。\n   ?: 女の人は週末何をしますか。 | *映画を見ます | 料理をします | 勉強をします | 買い物をします',
    HT: 'HT: こんにちは。お名前は？\n   >: *田中です。よろしく。 | 毎日学校へ行きます。 | 今日はとても暑いです。 | コーヒーが好きです。\n   <: どこから来ましたか。\n   >: *ベトナムから来ました。 | 日本語を勉強しています。 | 東京に住んでいます。 | 明日は休みです。',
    GC: 'GC: ありがとう | Cảm ơn\n   GC: 学校 | trường học\n   GC: 友達 | bạn bè',
    VN: 'VN: 学生 | gakusei | học sinh\n   VN: 日本語を勉強します。 | nihongo o benkyou shimasu | Tôi học tiếng Nhật',
    T: 'T: こんにちは | konnichiwa | Xin chào',
  },
  vi: { // mục VN: nội dung đã là tiếng Việt nên ví dụ không cần phần dịch
    TN: 'TN: Thủ đô của Việt Nam là gì? | *Hà Nội | Huế | Đà Nẵng | Cần Thơ',
    NN: 'NN: Chọn TẤT CẢ thành phố ở miền Trung | *Huế | *Đà Nẵng | Hà Nội | Cần Thơ',
    DS: 'DS: Hà Nội là thủ đô của Việt Nam | đúng',
    S: 'S: Tôi / thích / đọc / sách / buổi sáng | Câu hoàn chỉnh',
    G: 'G: Thủ đô của Việt Nam | Hà Nội',
    'Đ': 'Đ: Mỗi sáng tôi uống một ly [cà phê] | Thức uống buổi sáng',
    K: 'K: Mỗi [sáng] tôi uống [cà phê] trước giờ làm. | tối / trà / trưa | Điền từ còn thiếu',
    N: 'N: Hà Nội | *Thủ đô của Việt Nam | Một loại cà phê | Một món ăn | Một con sông',
    NG: 'NG: Xin chào các bạn',
    SC: 'SC: Sáng nay tôi dậy muộn. | Vì vậy tôi lỡ chuyến xe buýt. | Tôi đành đi taxi đến công ty. | Cuối cùng tôi vẫn đến trễ mười phút.',
    DV: 'DV: Hội An là phố cổ ở Quảng Nam. Ban đêm, phố cổ thắp đèn lồng nhiều màu và người dân thả đèn hoa đăng trên sông Hoài.\n   ?: Ban đêm phố cổ Hội An có gì đặc biệt? | *Đèn lồng nhiều màu | Chợ nổi trên sông | Pháo hoa mỗi tối | Hội chợ sách cũ',
    NH: 'NH: Lan: Cuối tuần bạn đi đâu? | Minh: Mình về quê thăm bà.\n   ?: Cuối tuần Minh làm gì? | *Về quê thăm bà | Đi xem phim với bạn | Ở nhà ôn bài thi | Đi làm thêm ca tối',
    HT: 'HT: Chào bạn, bạn cần mua gì?\n   >: *Tôi muốn mua một cân cam. | Hôm nay trời nắng đẹp quá. | Tôi đang học tiếng Anh. | Nhà tôi ở gần chợ này.\n   <: Cam ở đây 40 nghìn một cân.\n   >: *Vậy cho tôi hai cân nhé. | Tôi thích màu xanh hơn. | Tôi đi bộ đến đây. | Bạn tên là gì vậy?',
    GC: 'GC: bánh mì | món bánh nướng kẹp nhân\n   GC: phở | món nước với bánh và thịt\n   GC: nem rán | món cuốn chiên giòn',
    T: 'T: cà phê | thức uống làm từ hạt cà phê rang',
  },
};

const nameOf = lang => (LANGS.find(l => l.id === lang) || { name: 'Tiếng Trung' }).name;
const lname = lang => nameOf(lang).replace(/^Tiếng /, 'tiếng ');

function kindBlock(kinds, lang) {
  const ex = EX[lang] || EX.zh;
  return kinds.map((k, n) => `${n + 1}) ${KIND_INFO[k].name}\n   Cú pháp: ${KIND_INFO[k].syntax}\n   Quy tắc: ${KIND_INFO[k].rule}.\n   Ví dụ: ${ex[k]}`).join('\n');
}
const common = lang => [
  '- Mỗi dòng là MỘT câu hỏi, bắt đầu bằng ký hiệu loại rồi dấu hai chấm; các phần trong dòng cách nhau bằng dấu | . Riêng DV, NH, HT có thêm các dòng con “?:”, “>:”, “<:” viết ngay bên dưới.',
  '- Yêu cầu đáp án không được ngắn quá hay dài quá để nhìn vào mà chọn: các đáp án (cả đúng lẫn sai) trong cùng một câu phải có độ dài gần tương đồng, cùng kiểu câu và cùng chủ đề. Đáp án sai phải hợp lý, có liên quan, dễ nhầm, đòi hỏi hiểu biết thật và phân tích rồi mới chọn được, thay vì chọn theo mẹo độ dài ngắn, hoặc đáp án quá thiếu logic, không liên quan.',
  '- Nếu trong chữ cần viết dấu | thì viết \\| ; muốn xuống dòng trong một câu thì viết \\n .',
  '- Lời giải thích (không bắt buộc, nên có ở câu khó) đặt ở cuối dòng sau dấu ~ , ví dụ: ~ vì … .',
  '- Chỉ dùng nội dung có trong NGUỒN, không bịa thêm. Câu hỏi, gợi ý, nghĩa và lời giải thích viết bằng tiếng Việt; nội dung đang học giữ nguyên ' + lname(lang) + '.',
  lang === 'zh' ? '- Chữ Hán dùng GIẢN THỂ.' : '',
].filter(Boolean).join('\n');

// Prompt tạo bài tập. opts: { lang, kinds, count, title, source }
export function setPrompt({ lang, kinds, count = 5, title = '', source = '' }) {
  const ks = KIND_ORDER.filter(k => kinds.includes(k) && kindOk(k, lang));
  return `Bạn là giáo viên ${lname(lang)}. Hãy đọc phần NGUỒN ở cuối rồi tạo bài tập${title ? ` cho bài “${title}”` : ''} theo ĐÚNG cú pháp dưới đây để tôi dán vào phần mềm học.

QUY TẮC ĐỊNH DẠNG (rất quan trọng):
- Chỉ trả về các dòng bài tập, đặt trong MỘT khối code, không giải thích thêm, không đánh số thứ tự.
- Dòng đầu tiên là tiêu đề bộ bài tập: # ${title || 'Tên bài'}
${common(lang)}

CÁC DẠNG CẦN TẠO (mỗi dạng khoảng ${count} câu; nguồn ngắn thì tạo ít hơn, đừng lặp ý):
${kindBlock(ks, lang)}

NGUỒN:
${source || '(dán nội dung bài học / phụ đề / đoạn văn vào đây)'}`;
}

// Prompt tạo bài đọc + câu hỏi cho Tin tức. opts: { lang, kinds, count, topic, level, articles, source }
export function newsPrompt({ lang, kinds, count = 4, topic = '', level = '', articles = 1, source = '' }) {
  const ks = KIND_ORDER.filter(k => kinds.includes(k) && ARTICLE_KINDS.includes(k));
  const ex = EX[lang] || EX.zh;
  const intro = source
    ? `Hãy đọc phần NGUỒN ở cuối, chia thành ${articles > 1 ? articles + ' bài đọc ngắn' : 'một bài đọc'} (mỗi bài khoảng 150–400 từ/chữ, có thể cắt gọn và viết lại cho dễ đọc) rồi tạo câu hỏi cho từng bài.`
    : `Hãy viết ${articles} bài đọc ngắn bằng ${lname(lang)} (mỗi bài khoảng 150–400 từ/chữ${topic ? `, chủ đề: ${topic}` : ', chủ đề đa dạng: văn hóa, đời sống, khoa học, du lịch…'}${level ? `, trình độ: ${level}` : ''}) rồi tạo câu hỏi cho từng bài.`;
  return `Bạn là biên tập viên và giáo viên ${lname(lang)}. ${intro}

ĐỊNH DẠNG ĐẦU RA (rất quan trọng): chỉ trả về nội dung trong MỘT khối code, không giải thích thêm. Mỗi bài có dạng:

=== Tiêu đề bài đọc
@chủ đề: Văn hóa
@biểu tượng: 🏮
@nguồn: (tên nguồn, không bắt buộc)
Đoạn văn thứ nhất của bài đọc.

Đoạn văn thứ hai (các đoạn cách nhau bằng một dòng trống).
--- hỏi
TN: câu hỏi về nội dung bài | *đáp án đúng | đáp án sai | đáp án sai | đáp án sai ~ lời giải thích
DS: nhận định về bài | đúng
(thêm các câu hỏi khác, mỗi dòng một câu)

Các bài nối tiếp nhau, mỗi bài bắt đầu bằng một dòng “=== Tiêu đề”.

QUY TẮC:
${common(lang)}
- Dòng @chủ đề và @biểu tượng (một emoji hợp nội dung) nên có; @nguồn có thể bỏ.
- Câu hỏi phải kiểm tra việc HIỂU bài đọc (ý chính, chi tiết, từ vựng trong ngữ cảnh), không hỏi kiến thức ngoài bài.

CÁC DẠNG CÂU HỎI (mỗi bài khoảng ${count} câu, ưu tiên trắc nghiệm và đúng/sai):
${kindBlock(ks, lang)}
${source ? `\nNGUỒN:\n${source}` : ''}`;
}

// Ghi chú ngắn về cú pháp bài đọc (hiện trong màn nhập của Tin tức)
export const NEWS_SYNTAX = `=== Tiêu đề bài đọc
@chủ đề: Văn hóa
@biểu tượng: 🏮
@nguồn: Tên nguồn (không bắt buộc)
Đoạn văn thứ nhất.

Đoạn văn thứ hai.
--- hỏi
TN: Câu hỏi? | *đáp án đúng | sai | sai | sai ~ giải thích
NN: Chọn tất cả đáp án đúng | *đúng | *đúng | sai | sai
DS: Nhận định | đúng`;

// Prompt tạo nhiều bài đăng ngắn kiểu mạng xã hội (mục Social của Thế giới, không có câu hỏi).
// opts: { lang, fields (tên các lĩnh vực, cách nhau dấu phẩy), posts (số bài mỗi lĩnh vực), level, source }
export function socialPrompt({ lang, kind = 'flash', fields = '', posts = 3, level = '', source = '' }) {
  if (kind === 'keyword') return keywordPrompt({ lang, fields, posts, level, source });
  const list = fields ? fields.split(/\s*[,;，、]\s*/).filter(Boolean) : [];
  const focus = kind === 'focus';
  const intro = focus
    ? (source
      ? `Hãy đọc phần NGUỒN ở cuối rồi viết lại thành các bài đọc DÀI, đi sâu vào thông tin, bằng ${lname(lang)}, chia theo lĩnh vực.`
      : `Hãy viết các bài đọc DÀI, đi sâu vào thông tin (giải thích nguyên nhân, cách hoạt động, bối cảnh, ví dụ cụ thể) bằng ${lname(lang)}, chia theo lĩnh vực${list.length ? `: ${list.join(', ')}` : ' (tự chọn 3–5 lĩnh vực đa dạng: khoa học, lịch sử, văn hóa, công nghệ, tâm lý…)'}. Mỗi lĩnh vực ${posts} bài.`)
    : (source
      ? `Hãy đọc phần NGUỒN ở cuối rồi rút ra các FACT ngắn, đơn giản mà hay bằng ${lname(lang)}, chia theo lĩnh vực.`
      : `Hãy viết các mẩu FACT ngắn, đơn giản mà hay (điều thú vị khiến người đọc “ồ!”) bằng ${lname(lang)}, chia theo lĩnh vực${list.length ? `: ${list.join(', ')}` : ' (tự chọn 3–5 lĩnh vực đa dạng: đời sống, khoa học, động vật, lịch sử, ẩm thực…)'}. Mỗi lĩnh vực ${posts} bài.`);
  const style = focus
    ? `Mỗi bài dài khoảng 150–350 từ (với tiếng Trung, Nhật: 300–700 chữ), chia thành 3–5 đoạn ngắn, giọng rõ ràng và có chiều sâu, thông tin chính xác, không sa vào văn nói. Mỗi bài bắt buộc có một dòng @tiêu đề.`
    : `Mỗi bài chỉ 1–3 câu, nêu MỘT fact gọn, dễ hiểu, thú vị, kèm một emoji.
GIỌNG VĂN: hơi vui, thân thiện như bạn bè kể chuyện: mở bằng chi tiết gây tò mò, ví von bằng chuyện đời thường, hơi tự giễu, và kết bằng một câu “lém” hoặc hình ảnh dễ nhớ. Không châm chọc ai, không đùa quá đà, không dùng tiếng lóng khó hiểu. Vui đến mấy thì thông tin vẫn phải ĐÚNG sự thật. Phải viết bằng ${lname(lang)} tự nhiên như người bản xứ đùa vui, KHÔNG dịch từng chữ từ tiếng Việt.
Ví dụ chỉ để bắt giọng (viết bằng tiếng Việt, KHÔNG sao chép, KHÔNG dùng lại nội dung): “🐙 Bạch tuộc có 3 trái tim: hai tim lo bơm máu qua mang, một tim lo phần còn lại. Điểm lạ là khi bơi, tim chính ngừng đập, nên nó thích bò dưới đáy hơn. Đúng kiểu ‘tim mệt thì nghỉ chân’, rất biết thương bản thân.”`;
  return `Bạn là người viết nội dung ${focus ? 'đọc hiểu' : 'kiến thức nhanh'} bằng ${lname(lang)}. ${intro}
${style}${level ? ` Độ khó từ vựng phù hợp trình độ ${level}.` : ''}

ĐỊNH DẠNG ĐẦU RA (rất quan trọng): chỉ trả về nội dung trong MỘT khối code, không giải thích thêm.

# Tên lĩnh vực
@tên: Tên người đăng (bịa cho tự nhiên)
@biểu tượng: 🐼
${focus ? '@tiêu đề: Tiêu đề của bài\n' : ''}@tag: #hashtag1 #hashtag2
Nội dung bài thứ nhất (có thể nhiều dòng).
---
@tên: Một người khác
${focus ? '@tiêu đề: Tiêu đề bài thứ hai\n' : ''}Nội dung bài thứ hai.

# Tên lĩnh vực khác
Nội dung bài…

QUY TẮC:
- Dòng bắt đầu bằng “# ” (có dấu cách) là tên một lĩnh vực mới; các bài trong cùng lĩnh vực cách nhau bằng một dòng chỉ có ba dấu gạch ngang ---.
- Các dòng ${focus ? '@tiêu đề, ' : ''}@tên, @biểu tượng (một emoji), @tag ${focus ? '(trừ @tiêu đề) ' : ''}đều không bắt buộc và phải nằm ngay đầu bài, trước nội dung.
- KHÔNG tạo câu hỏi, KHÔNG dịch sang tiếng Việt; chỉ viết nội dung bằng ${lname(lang)}.
${lang === 'zh' ? '- Chữ Hán dùng GIẢN THỂ.\n' : ''}${source ? `\nNGUỒN:\n${source}` : ''}`;
}

// Prompt tạo các thẻ giải thích thuật ngữ (mục Keyword của Thế giới). Tác giả của thuật ngữ chỉ ghi khi biết chắc.
function keywordPrompt({ lang, fields = '', posts = 3, level = '', source = '' }) {
  const list = fields ? fields.split(/\s*[,;，、]\s*/).filter(Boolean) : [];
  const intro = source
    ? `Hãy đọc phần NGUỒN ở cuối rồi rút ra các THUẬT NGỮ quan trọng và giải thích từng thuật ngữ bằng ${lname(lang)}, chia theo lĩnh vực.`
    : `Hãy chọn các THUẬT NGỮ quan trọng và giải thích từng thuật ngữ bằng ${lname(lang)}, chia theo lĩnh vực${list.length ? `: ${list.join(', ')}` : ' (tự chọn 3–5 lĩnh vực đa dạng)'}. Mỗi lĩnh vực ${posts} thuật ngữ.`;
  return `Bạn là người biên soạn từ điển thuật ngữ bằng ${lname(lang)}. ${intro}
Mỗi thuật ngữ giải thích khoảng 2–4 câu: nó là gì, dùng khi nào, kèm một ví dụ ngắn nếu giúp dễ hiểu${level ? `. Độ khó từ vựng phù hợp trình độ ${level}` : ''}.
GIỌNG VĂN: hơi vui, thân thiện như bạn bè giải thích cho nhau: ví von bằng tình huống đời thường, hơi tự giễu, kết bằng một câu “lém” hoặc hình ảnh dễ nhớ. Nhưng phần ĐỊNH NGHĨA phải chính xác và đủ ý (không vì vui mà làm sai hoặc thiếu nghĩa), không châm chọc ai, không đùa quá đà. Phải viết bằng ${lname(lang)} tự nhiên như người bản xứ đùa vui, KHÔNG dịch từng chữ từ tiếng Việt.
Ví dụ chỉ để bắt giọng (viết bằng tiếng Việt, KHÔNG sao chép, KHÔNG dùng lại nội dung): “Hiệu ứng roi da: khách chỉ đặt thêm một chút, nhưng mỗi khâu trong chuỗi cung ứng lại ‘đặt thêm cho chắc’, nên đến nhà máy đầu nguồn thì đơn hàng phình to như quả bóng. Kết quả là kho đầy hàng không ai mua, y như mua đồ giảm giá về xếp xó.”

ĐỊNH DẠNG ĐẦU RA (rất quan trọng): chỉ trả về nội dung trong MỘT khối code, không giải thích thêm.

# Tên lĩnh vực
@thuật ngữ: Tên thuật ngữ
@tác giả: Tên người đặt ra hoặc phát biểu thuật ngữ (chỉ ghi khi biết chắc, không biết thì BỎ dòng này)
@biểu tượng: 🔑
@tag: #hashtag1 #hashtag2
Phần giải thích thuật ngữ (có thể nhiều dòng).
---
@thuật ngữ: Thuật ngữ khác (không có tác giả)
Phần giải thích.

# Tên lĩnh vực khác
@thuật ngữ: …
Giải thích…

QUY TẮC:
- Dòng bắt đầu bằng “# ” (có dấu cách) là tên một lĩnh vực mới; các thuật ngữ trong cùng lĩnh vực cách nhau bằng một dòng chỉ có ba dấu gạch ngang ---.
- Dòng @thuật ngữ là BẮT BUỘC cho mỗi thuật ngữ. Các dòng @tác giả, @biểu tượng (một emoji), @tag không bắt buộc và phải nằm ngay đầu thuật ngữ, trước phần giải thích.
- @tác giả chỉ ghi khi thuật ngữ gắn với một người cụ thể (người đặt ra hoặc phát biểu đầu tiên) và bạn chắc chắn về điều đó. Tuyệt đối không bịa tác giả: không chắc thì bỏ dòng này.
- KHÔNG tạo câu hỏi, KHÔNG dịch sang tiếng Việt; chỉ viết nội dung bằng ${lname(lang)}.
${lang === 'zh' ? '- Chữ Hán dùng GIẢN THỂ.\n' : ''}${source ? `\nNGUỒN:\n${source}` : ''}`;
}
export const KEYWORD_SYNTAX = `# Logistics
@thuật ngữ: Hiệu ứng roi da (Bullwhip effect)
@tác giả: Jay Forrester
@biểu tượng: 🔑
@tag: #chuỗi_cung_ứng
Giải thích thuật ngữ thứ nhất (có thể nhiều dòng).
---
@thuật ngữ: Chuỗi cung ứng
Thuật ngữ này không có tác giả nên bỏ dòng @tác giả.

# Tài chính
@thuật ngữ: Dòng tiền
Giải thích thuật ngữ thứ ba.`;

// Prompt lập danh sách từ cho Kho từ vựng (Ôn tập → Từ và chữ → Thẻ và từ → Kho từ vựng → Nhập từ): từ | phiên âm | nghĩa | câu ví dụ (nghĩa câu sau “ = ”, không bắt buộc) | ghi chú, có mục lớn (@mục:) và nhóm (#)
export const VOCAB_BANK_SYNTAX = `@mục: Giao tiếp hằng ngày
# Bài 1: Chào hỏi
你好 | nǐ hǎo | xin chào | 你好，我叫小明。 = Xin chào, mình tên là Tiểu Minh. | lời chào thông dụng
谢谢 | xièxie | cảm ơn | 谢谢你的帮助。
再见 | zàijiàn | tạm biệt | 明天见，再见！ = Mai gặp nhé, tạm biệt!

# Bài 2: Gia đình
妈妈 | māma | mẹ | 我妈妈是老师。 = Mẹ tôi là giáo viên.
哥哥 | gēge | anh trai | 我哥哥很高。 = Anh trai tôi rất cao.`;

// Prompt nhờ AI lập danh sách từ cho Kho từ vựng. cat: mục lớn muốn xếp vào (để trống thì AI tự chia mục nếu danh sách dài).
export function vocabBankPrompt({ lang, topic = '', n = 20, level = '', cat = '' }) {
  const nm = lname(lang), pr = lang === 'zh' ? 'pinyin có dấu thanh' : lang === 'ja' ? 'hiragana (hoặc romaji)' : lang === 'ko' ? 'phiên âm Latin' : 'phiên âm IPA (có thể bỏ trống)';
  return `Bạn là giáo viên ${nm}. Hãy lập danh sách ${n} từ vựng ${nm}${topic ? ` về chủ đề: ${topic}` : ' thông dụng, chia thành vài nhóm chủ đề'}${level ? `, trình độ ${level}` : ''}.

ĐỊNH DẠNG ĐẦU RA (rất quan trọng): chỉ trả về nội dung trong MỘT khối code, không giải thích thêm. Mỗi từ một dòng, các cột cách nhau bằng dấu |:

@mục: Tên mục lớn
# Tên nhóm
từ | phiên âm (${pr}) | nghĩa tiếng Việt | câu ví dụ bằng ${nm} (ngắn) | ghi chú (không bắt buộc)

QUY TẮC:
${cat ? `- Chỉ dùng MỘT dòng mục lớn ở đầu: “@mục: ${cat}”; mọi nhóm đều nằm trong mục này.` : '- Dòng “@mục: ” là mục lớn, chứa nhiều nhóm liên quan. Danh sách ngắn thì chỉ cần 1 mục; dài thì chia 2–4 mục.'}
- Dòng bắt đầu bằng “# ” là tên nhóm (ngắn, 1–4 chữ); các từ nằm dưới nhóm đó. Mỗi nhóm ít nhất 4 từ.
- Cột nghĩa ngắn gọn bằng tiếng Việt (tối đa khoảng 25 ký tự); nhiều nghĩa thì cách nhau bằng dấu chấm phẩy ;
- Hai từ khác nhau không được có nghĩa giống hệt nhau (thêm chữ phân biệt nếu cần), không lặp lại từ.
- Cột ví dụ và ghi chú có thể bỏ trống; nếu bỏ cột cuối thì không cần thêm dấu |.
${lang === 'zh' ? '- Chữ Hán dùng GIẢN THỂ.\n' : ''}- Không đánh số thứ tự, không thêm bảng hay lời dẫn.`;
}

export const SOCIAL_SYNTAX = `# Công nghệ
@tên: Minh Anh
@biểu tượng: 🤖
@tag: #AI #học_tập
Nội dung bài đăng thứ nhất.
---
@tên: Bảo
Nội dung bài đăng thứ hai.

# Du lịch
Nội dung bài đăng thứ ba.`;

export const FOCUS_SYNTAX = `# Khoa học
@tên: Minh Anh
@biểu tượng: 🔭
@tiêu đề: Vì sao bầu trời có màu xanh?
@tag: #khoa_học #bầu_trời
Đoạn thứ nhất của bài dài.
Đoạn thứ hai, đi sâu vào thông tin.
---
@tiêu đề: Tiêu đề bài thứ hai
Nội dung bài thứ hai.

# Lịch sử
@tiêu đề: Tiêu đề bài thứ ba
Nội dung bài thứ ba.`;

// Vẽ bảng chọn dạng bài + khung prompt vào host.
// ctx: { state:{kinds,count}, kinds?:[các dạng được chọn], fields?:[{id,label,type,placeholder,value,min,max}], source?():Promise<string>,
//        build({kinds,count,f,source}):string, onPaste(text), pasteLabel? }
export function promptPanel(host, ctx) {
  const allow = ctx.kinds || KIND_ORDER, st = ctx.state;
  host.innerHTML = `<div class="pkinds">${KIND_ORDER.filter(k => allow.includes(k)).map(k => `<label class="pk"><input type="checkbox" data-k="${k}" ${st.kinds.includes(k) ? 'checked' : ''}> <b>${k}</b> ${KIND_INFO[k].name}</label>`).join('')}</div>
    <div class="row">${(ctx.fields || []).map(f => `<label class="dim">${f.label} <input id="pkf_${f.id}" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" placeholder="${esc(f.placeholder || '')}" ${f.min != null ? `min="${f.min}" max="${f.max}" style="width:72px"` : ''}></label>`).join('')}
      <label class="dim">Số câu mỗi dạng <input type="number" id="pkN" min="1" max="30" value="${st.count}" style="width:64px"></label></div>
    <div class="row"><button class="btn primary" id="pkCopy">📤 Chép prompt</button><button class="btn" id="pkPaste">📥 Dán kết quả của AI</button></div>
    <textarea id="pkOut" class="mono" rows="9" readonly spellcheck="false"></textarea>
    <div class="dim">Cách dùng: bấm “Chép prompt” → dán vào ChatGPT hoặc Claude (nếu prompt chưa có nội dung thì dán thêm văn bản / phụ đề vào cuối) → chép toàn bộ kết quả AI trả về → quay lại bấm “Dán kết quả của AI”.</div>`;
  const out = $('#pkOut', host);
  let src = '';
  const refresh = () => {
    st.kinds = $$('[data-k]', host).filter(c => c.checked).map(c => c.dataset.k);
    st.count = Math.max(1, Math.min(30, +$('#pkN', host).value || 5));
    const f = {}; (ctx.fields || []).forEach(x => { f[x.id] = $('#pkf_' + x.id, host).value.trim(); });
    out.value = st.kinds.length ? ctx.build({ kinds: st.kinds, count: st.count, f, source: src }) : 'Hãy chọn ít nhất một dạng bài.';
  };
  host.addEventListener('input', refresh);
  host.addEventListener('change', refresh);
  const reload = async () => { src = ctx.source ? await ctx.source() : ''; refresh(); };
  refresh(); reload();
  $('#pkCopy', host).onclick = async () => {
    refresh();
    try { await navigator.clipboard.writeText(out.value); toast('Đã chép prompt ✓'); }
    catch { out.select(); document.execCommand?.('copy'); toast('Đã chọn sẵn prompt: nhấn Ctrl+C để chép'); }
  };
  $('#pkPaste', host).onclick = async () => {
    let t = '';
    try { t = (await navigator.clipboard.readText()).trim(); } catch { /* bị chặn */ }
    if (!t) { toast('Chưa đọc được bộ nhớ tạm: hãy dán (Ctrl+V) kết quả vào ô nội dung'); return; }
    ctx.onPaste(t.replace(/^```\w*\n?|\n?```$/g, '').trim());
  };
  return { reload };
}