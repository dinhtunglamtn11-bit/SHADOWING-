// Khóa tiếng Trung từ số 0, chương 1: bài 11–15 (số và giờ, sinh hoạt, mua sắm, tự học, thi thử). Định dạng như data1.js.
import { words, hanzi, lines, sents, answers } from './fmt.js';

export const PART3 = [
{
  id: 'z11', title: 'Số, tiền, giờ và ngày tháng', lab: null,
  goals: ['Đếm từ 0 đến 999', 'Hỏi giá và nói giá', 'Nói giờ và phút', 'Nói ngày, tháng, thứ'],
  intro: [
    { h: 'Số', t: '1 一, 2 二, 3 三, 4 四, 5 五 wǔ, 6 六, 7 七, 8 八, 9 九 jiǔ, 10 十.\n11 = 十一, 20 = 二十, 35 = 三十五.\n100 = 一百, 105 = **一百零五**, 250 = 二百五十.\nNói điện thoại, số 1 hay đọc là **yāo**.' },
    { h: 'Tiền', t: 'Đơn vị: **块** kuài (đồng, nói miệng; viết là 元 yuán), **毛** máo (hào).\n**多少钱？** = Bao nhiêu tiền?' },
    { h: 'Giờ', t: '**点** giờ, **分** phút, **半** bàn (rưỡi).\n两点 = 2 giờ (không nói 二点). 三点半 = 3 rưỡi.\nBuổi đứng trước giờ: **上午** sáng, **下午** chiều, **晚上** tối.' },
    { h: 'Ngày tháng', t: 'Từ lớn đến nhỏ: **年 – 月 – 号**. Ví dụ 十月一号 = ngày 1 tháng 10.\nThứ: **星期一** (thứ Hai) … **星期六** (thứ Bảy), **星期天** (Chủ nhật).' },
  ],
  hanzi: hanzi(`
四|sì|tứ|5|bốn: khung ngoài, hai nét trong, đóng đáy|四个
五|wǔ|ngũ|4|năm|五天
六|liù|lục|4|sáu|六月
七|qī|thất|2|bảy|七点
八|bā|bát|2|tám: hai nét tách ra|八块
九|jiǔ|cửu|2|chín|九号
百|bǎi|bách|6|trăm: một nét trên chữ 白|一百
钱|qián|tiền|10|tiền: bộ Kim 钅 gợi kim loại|多少钱`),
  words: words(`
零|líng|số không|linh
百|bǎi|trăm|bách
块|kuài|đồng (tiền)|khối
钱|qián|tiền|tiền
多少|duō shao|bao nhiêu|đa thiểu
点|diǎn|giờ|điểm
现在|xiàn zài|bây giờ|hiện tại
今天|jīn tiān|hôm nay|kim thiên
号|hào|ngày (trong tháng), số|hiệu
星期|xīng qī|tuần, thứ|tinh kỳ`),
  dialog: lines(`
Lan|现在几点？|xiàn zài jǐ diǎn?|Bây giờ mấy giờ?
Minh|现在三点半。|xiàn zài sān diǎn bàn.|Bây giờ 3 rưỡi.
Lan|今天几号？星期几？|jīn tiān jǐ hào? xīng qī jǐ?|Hôm nay ngày mấy? Thứ mấy?
Minh|今天十月八号，星期六。|jīn tiān shí yuè bā hào, xīng qī liù.|Hôm nay mùng 8 tháng 10, thứ Bảy.
Lan|这本书多少钱？|zhè běn shū duō shao qián?|Quyển sách này bao nhiêu tiền?
Minh|二十五块。|èr shí wǔ kuài.|25 đồng.
Lan|那个呢？|nà ge ne?|Thế cái kia?
Minh|一百零五块。|yì bǎi líng wǔ kuài.|105 đồng.`),
  grammar: [
    { h: 'Câu giờ, ngày, giá không cần 是', t: 'Nói thời gian và giá tiền, đặt thẳng con số sau chủ ngữ. Phủ định thì dùng 不是.', ex: sents(`
现在两点。|xiàn zài liǎng diǎn.|Bây giờ 2 giờ.
今天星期一。|jīn tiān xīng qī yī.|Hôm nay thứ Hai.
一本二十块。|yì běn èr shí kuài.|Một quyển 20 đồng.`) },
    { h: '几 và 多少', t: '**几** cho số nhỏ (dưới 10) và cho giờ, ngày, thứ; phải kèm lượng từ. **多少** cho số lớn hoặc không đoán được, có thể bỏ lượng từ.', ex: sents(`
几个人？|jǐ ge rén?|Mấy người?
多少钱？|duō shao qián?|Bao nhiêu tiền?
多少学生？|duō shao xué sheng?|Bao nhiêu học sinh?`) },
  ],
  mistakes: ['Nói 二点 cho 2 giờ: phải là 两点.', 'Nói ngược ngày tháng 八号十月: phải là 十月八号.', 'Bỏ 零 ở giữa: 105 là 一百零五, còn 一百五 lại là 150.', 'Đọc 四 (sì) và 十 (shí) giống nhau: chú ý uốn lưỡi.'],
  drills: [
    ['35 đọc là:', ['三十五', '五十三', '三五十', '十三五'], 'Chục trước, đơn vị sau.'],
    ['105 đọc là:', ['一百零五', '一百五', '百零五十', '一零五百'], 'Cần 零.'],
    ['一百五 là số:', ['150', '105', '510', '15'], 'Nói gọn của 一百五十.'],
    ['“2 giờ” là:', ['两点', '二点', '两分', '二号'], 'Dùng 两.'],
    ['“Rưỡi” là:', ['半', '分', '点', '号'], '三点半.'],
    ['Thứ Hai là:', ['星期一', '星期二', '星期天', '一星期'], '星期一 là thứ Hai.'],
    ['“Bao nhiêu tiền?” là:', ['多少钱？', '几块是？', '什么钱？', '钱多吗？'], '多少钱.'],
    ['“Ngày 1 tháng 10” là:', ['十月一号', '一号十月', '十号一月', '一月十号'], 'Tháng trước, ngày sau.'],
  ],
  listen: sents(`
现在几点？|xiàn zài jǐ diǎn?|Bây giờ mấy giờ?
三点半。|sān diǎn bàn.|3 rưỡi.
多少钱？|duō shao qián?|Bao nhiêu tiền?
十四块。|shí sì kuài.|14 đồng.
四十块。|sì shí kuài.|40 đồng.
今天星期天。|jīn tiān xīng qī tiān.|Hôm nay Chủ nhật.
十月一号。|shí yuè yī hào.|Ngày 1 tháng 10.
两百块。|liǎng bǎi kuài.|200 đồng.`),
  read: { text: '今天是九月六号，星期五。\n上午八点我有课。\n中午我吃饭，花了十五块钱。\n晚上七点半我看书。', py: 'jīn tiān shì jiǔ yuè liù hào, xīng qī wǔ. shàng wǔ bā diǎn wǒ yǒu kè. zhōng wǔ wǒ chī fàn, huā le shí wǔ kuài qián. wǎn shang qī diǎn bàn wǒ kàn shū.', vi: 'Hôm nay là ngày 6 tháng 9, thứ Sáu. 8 giờ sáng tôi có tiết học. Buổi trưa tôi ăn cơm, hết 15 đồng. 7 rưỡi tối tôi đọc sách.', q: [['Hôm nay thứ mấy?', ['Thứ Sáu', 'Thứ Năm', 'Thứ Bảy']], ['Bữa trưa hết bao nhiêu?', ['15 đồng', '50 đồng', '5 đồng']], ['Mấy giờ đọc sách?', ['7 rưỡi tối', '8 giờ sáng', '7 giờ sáng']]] },
  write: answers(`
零|líng|số không
百|bǎi|trăm
钱|qián|tiền
多少|duō shao|bao nhiêu
现在|xiàn zài|bây giờ
今天|jīn tiān|hôm nay
星期|xīng qī|tuần, thứ
点|diǎn|giờ`),
  quiz: [
    ['48 là:', ['四十八', '八十四', '十四八', '四八十']],
    ['“现在” nghĩa là:', ['Bây giờ', 'Hôm nay', 'Ngày mai', 'Buổi tối']],
    ['“下午三点” là:', ['3 giờ chiều', '3 giờ sáng', '3 giờ rưỡi', 'Thứ Tư buổi chiều']],
    ['“星期天” là:', ['Chủ nhật', 'Thứ Hai', 'Ngày trời đẹp', 'Cuối tháng']],
    ['Trên bảng giá, chữ 元 đọc là:', ['yuán', 'kuài', 'máo', 'qián']],
    ['Câu nào đúng?', ['现在两点。', '现在是二点吗几。', '两点现在是的。', '现在二分点。']],
  ],
  homework: ['Đọc to giờ mỗi lần nhìn đồng hồ trong một ngày.', 'Đọc giá 10 món đồ quanh bạn bằng tiếng Trung.', 'Nói ngày sinh và số điện thoại của bạn (tập cho mình, không ghi vào app).'],
},
{
  id: 'z12', title: 'Một ngày của tôi: động từ, thời gian, 了', lab: null,
  goals: ['Kể một ngày sinh hoạt', 'Đặt thời gian và nơi chốn đúng chỗ', 'Dùng 了 cho việc đã xảy ra (sơ bộ)', 'Phủ định quá khứ bằng 没'],
  intro: [
    { h: 'Động từ không chia', t: 'Động từ tiếng Trung **không đổi hình** theo người hay thời gian. Muốn biết lúc nào, nhìn từ chỉ thời gian và các hạt như 了.' },
    { h: 'Trật tự câu đầy đủ', t: '**Ai + lúc nào + ở đâu + làm gì**\n我 + 晚上 + 在家 + 看书。\nThời gian và nơi chốn đứng **trước** động từ.' },
    { h: '了 nghĩa gì (mức nhập môn)', t: '**了** đặt sau động từ hoặc cuối câu cho biết việc **đã xảy ra** hoặc tình hình **đã thay đổi**. Nó không hoàn toàn là “thì quá khứ”; chương sau sẽ học kỹ hơn.' },
  ],
  words: words(`
起床|qǐ chuáng|thức dậy|khởi sàng
睡觉|shuì jiào|đi ngủ|thụy giác
工作|gōng zuò|làm việc, công việc|công tác
学习|xué xí|học|học tập
去|qù|đi|khứ
回家|huí jiā|về nhà|hồi gia
昨天|zuó tiān|hôm qua|tạc thiên
早饭|zǎo fàn|bữa sáng|tảo phạn
商店|shāng diàn|cửa hàng|thương điếm
了|le|rồi (hạt đã xảy ra)|liễu`),
  dialog: lines(`
Minh|你几点起床？|nǐ jǐ diǎn qǐ chuáng?|Bạn dậy lúc mấy giờ?
Lan|我六点半起床。|wǒ liù diǎn bàn qǐ chuáng.|Mình dậy lúc 6 rưỡi.
Minh|你吃早饭了吗？|nǐ chī zǎo fàn le ma?|Bạn ăn sáng chưa?
Lan|吃了。你呢？|chī le. nǐ ne?|Ăn rồi. Còn bạn?
Minh|我没吃。|wǒ méi chī.|Mình chưa ăn.
Lan|昨天晚上你去哪里了？|zuó tiān wǎn shang nǐ qù nǎ li le?|Tối qua bạn đi đâu?
Minh|我去商店了，十点回家。|wǒ qù shāng diàn le, shí diǎn huí jiā.|Mình đi cửa hàng, 10 giờ về nhà.`),
  grammar: [
    { h: '在 + nơi chốn + động từ', t: '**在** zài = ở, tại. Cả cụm đứng trước động từ: 在家看书, không nói 看书在家.', ex: sents(`
我在家学习。|wǒ zài jiā xué xí.|Tôi học ở nhà.
爸爸在商店工作。|bà ba zài shāng diàn gōng zuò.|Bố làm việc ở cửa hàng.
你在哪里工作？|nǐ zài nǎ li gōng zuò?|Bạn làm việc ở đâu?`) },
    { h: 'Đã làm: động từ + 了; chưa / không làm: 没 + động từ', t: 'Phủ định việc đã qua dùng **没** và **bỏ 了**. Hỏi “… chưa?” dùng **了吗？**', ex: sents(`
我吃了。|wǒ chī le.|Tôi ăn rồi.
我没吃。|wǒ méi chī.|Tôi chưa ăn.
你去了吗？|nǐ qù le ma?|Bạn đi chưa?`) },
    { h: '不 và 没', t: '**不**: không muốn, thói quen, hiện tại và tương lai. **没**: việc đã không xảy ra.', ex: sents(`
我不喝酒。|wǒ bù hē jiǔ.|Tôi không uống rượu.
昨天我没喝酒。|zuó tiān wǒ méi hē jiǔ.|Hôm qua tôi không uống rượu.
明天我不去。|míng tiān wǒ bú qù.|Mai tôi không đi.`) },
  ],
  mistakes: ['Đặt nơi chốn sau động từ: 我学习在家 → 我在家学习.', 'Dùng 没…了 cùng lúc: 我没吃了 sai, 我没吃 đúng.', 'Dùng 不 cho việc hôm qua không làm: phải dùng 没.', 'Thêm 了 cho thói quen: 我每天六点起床 (không có 了).'],
  drills: [
    ['“Tôi học ở nhà” là:', ['我在家学习。', '我学习在家。', '在学习我家。', '我家在学习。'], '在 + nơi + động từ.'],
    ['“Tôi chưa ăn” là:', ['我没吃。', '我不吃了吗。', '我没吃了。', '我吃没。'], '没 + động từ, bỏ 了.'],
    ['“Bạn đi chưa?” là:', ['你去了吗？', '你去没了？', '你不去吗了？', '了你去吗？'], '了吗.'],
    ['“Mai tôi không đi” dùng:', ['不', '没', '没有了', '别了'], 'Tương lai dùng 不.'],
    ['“Hôm qua tôi không đi” là:', ['昨天我没去。', '昨天我不去了吗。', '我没昨天去了。', '昨天我没去了。'], 'Quá khứ dùng 没.'],
    ['“Tôi dậy lúc 6 giờ” là:', ['我六点起床。', '我起床六点。', '起床我六点。', '我六起床点。'], 'Giờ đứng trước động từ.'],
    ['“Thức dậy” là:', ['起床', '睡觉', '回家', '工作'], '床 là giường.'],
    ['Câu thói quen đúng:', ['我每天看书。', '我每天看书了没。', '看书我每天了。', '我看每天书。'], 'Thói quen không cần 了.'],
  ],
  listen: sents(`
我六点起床。|wǒ liù diǎn qǐ chuáng.|Tôi dậy lúc 6 giờ.
你吃早饭了吗？|nǐ chī zǎo fàn le ma?|Bạn ăn sáng chưa?
我没吃。|wǒ méi chī.|Tôi chưa ăn.
我在家学习。|wǒ zài jiā xué xí.|Tôi học ở nhà.
昨天我去商店了。|zuó tiān wǒ qù shāng diàn le.|Hôm qua tôi đi cửa hàng.
你几点睡觉？|nǐ jǐ diǎn shuì jiào?|Bạn ngủ lúc mấy giờ?
爸爸回家了。|bà ba huí jiā le.|Bố về nhà rồi.`),
  read: { text: '我每天六点起床，七点吃早饭。\n上午我在大学学习，下午在商店工作。\n昨天下午我没工作。\n我和朋友去看电影了，晚上九点回家。\n我十一点睡觉。', py: 'wǒ měi tiān liù diǎn qǐ chuáng, qī diǎn chī zǎo fàn. shàng wǔ wǒ zài dà xué xué xí, xià wǔ zài shāng diàn gōng zuò. zuó tiān xià wǔ wǒ méi gōng zuò. wǒ hé péng you qù kàn diàn yǐng le, wǎn shang jiǔ diǎn huí jiā. wǒ shí yī diǎn shuì jiào.', vi: 'Ngày nào tôi cũng dậy lúc 6 giờ, 7 giờ ăn sáng. Buổi sáng tôi học ở đại học, buổi chiều làm ở cửa hàng. Chiều hôm qua tôi không làm việc. Tôi cùng bạn đi xem phim, 9 giờ tối về nhà. 11 giờ tôi đi ngủ.', q: [['Buổi chiều người viết thường làm gì?', ['Làm ở cửa hàng', 'Học ở đại học', 'Xem phim']], ['Chiều hôm qua làm gì?', ['Đi xem phim', 'Đi làm', 'Ngủ']], ['Đi ngủ lúc mấy giờ?', ['11 giờ', '9 giờ', '7 giờ']]] },
  write: answers(`
起床|qǐ chuáng|thức dậy
睡觉|shuì jiào|đi ngủ
工作|gōng zuò|làm việc
学习|xué xí|học
去|qù|đi
回家|huí jiā|về nhà
昨天|zuó tiān|hôm qua
早饭|zǎo fàn|bữa sáng`),
  quiz: [
    ['觉 trong 睡觉 đọc là:', ['jiào', 'jué', 'jiǎo', 'zhào']],
    ['了 đặt sau động từ cho biết:', ['Việc đã xảy ra', 'Câu hỏi', 'Sở hữu', 'Phủ định']],
    ['“回家” là:', ['Về nhà', 'Ở nhà', 'Ra khỏi nhà', 'Nhà mới']],
    ['Thời gian đứng ở đâu?', ['Trước động từ', 'Cuối câu', 'Sau tân ngữ', 'Đâu cũng được']],
    ['“商店” là:', ['Cửa hàng', 'Trường học', 'Bệnh viện', 'Nhà ga']],
    ['“Chưa đi” là:', ['没去', '不去了吗', '去没', '没去了']],
  ],
  homework: ['Viết 6 câu kể một ngày của bạn, có giờ và nơi chốn.', 'Kể hôm qua: 3 việc đã làm (了), 2 việc không làm (没).', 'Ghi âm đoạn đọc hiểu, đọc liền không vấp.'],
},
{
  id: 'z13', title: 'Ăn uống, mua sắm và hỏi đường', lab: null,
  goals: ['Gọi món và đồ uống', 'Hỏi giá, chê đắt, xin bớt', 'Hỏi một nơi ở đâu', 'Dùng 要, 在, 哪里, 这个, 那个'],
  intro: [
    { h: 'Gọi món', t: 'Gọi nhân viên: **服务员！** fú wù yuán.\n**我要…** = cho tôi…\n**买单！** mǎi dān = tính tiền.' },
    { h: 'Mua sắm', t: '**太贵了！** tài guì le = đắt quá!\n**便宜一点儿吧** pián yi yì diǎnr ba = rẻ hơn chút nhé.' },
    { h: 'Hỏi đường', t: '**请问，…在哪里？** = Cho hỏi, … ở đâu?\nHướng: **前边** phía trước, **后边** phía sau, **左边** bên trái, **右边** bên phải.\n(Người miền Bắc Trung Quốc hay nói 哪儿 nǎr thay cho 哪里.)' },
  ],
  words: words(`
要|yào|muốn, cần, lấy|yếu
茶|chá|trà|trà
米饭|mǐ fàn|cơm|mễ phạn
面条|miàn tiáo|mì sợi|miến điều
哪里|nǎ li|ở đâu|ná lý
在|zài|ở|tại
这个|zhè ge|cái này|giá cá
那个|nà ge|cái kia|ná cá
贵|guì|đắt|quý
洗手间|xǐ shǒu jiān|nhà vệ sinh|tẩy thủ gian`),
  dialog: lines(`
NV|您好，您要什么？|nín hǎo, nín yào shén me?|Chào anh chị, anh chị dùng gì ạ?
Lan|我要一碗面条和一杯茶。|wǒ yào yì wǎn miàn tiáo hé yì bēi chá.|Cho tôi một bát mì và một cốc trà.
NV|好的。要米饭吗？|hǎo de. yào mǐ fàn ma?|Vâng. Có lấy cơm không ạ?
Lan|不要，谢谢。请问，洗手间在哪里？|bú yào, xiè xie. qǐng wèn, xǐ shǒu jiān zài nǎ li?|Không, cảm ơn. Cho hỏi, nhà vệ sinh ở đâu?
NV|在那个门的左边。|zài nà ge mén de zuǒ bian.|Ở bên trái cái cửa kia.
Lan|多少钱？|duō shao qián?|Bao nhiêu tiền?
NV|三十块。|sān shí kuài.|30 đồng.
Lan|不贵，很好吃！|bú guì, hěn hǎo chī!|Không đắt, rất ngon!`),
  grammar: [
    { h: 'Vật + 在 + nơi', t: '**在** làm động từ chính: cái gì **ở** đâu. Khác 有: **nơi + 有 + vật** (ở đâu có gì).', ex: sents(`
书在哪里？|shū zài nǎ li?|Sách ở đâu?
书在家。|shū zài jiā.|Sách ở nhà.
家里有书。|jiā li yǒu shū.|Trong nhà có sách.`) },
    { h: '要: muốn, cần', t: '**要 + danh từ**: lấy, mua. **要 + động từ**: muốn, sắp làm. **不要**: không lấy / đừng.', ex: sents(`
我要这个。|wǒ yào zhè ge.|Tôi lấy cái này.
我要喝茶。|wǒ yào hē chá.|Tôi muốn uống trà.
不要说话。|bú yào shuō huà.|Đừng nói chuyện.`) },
    { h: '太…了: quá', t: 'Kẹp tính từ giữa **太** và **了** để cảm thán.', ex: sents(`
太贵了！|tài guì le!|Đắt quá!
太好了！|tài hǎo le!|Tuyệt quá!
太大了。|tài dà le.|To quá.`) },
  ],
  mistakes: ['Lẫn 哪里 (nǎ li, ở đâu) và 那里 (nà li, ở đó): khác nhau đúng một thanh.', 'Nói 在家有书: phải là 家里有书.', 'Nói 很贵了 để than đắt: dùng 太贵了.', 'Quên lượng từ khi gọi món: 一碗面条, 一杯茶.'],
  drills: [
    ['“Cho tôi một cốc trà” là:', ['我要一杯茶。', '我要茶一杯个。', '我一杯要茶。', '要我一杯茶的。'], '要 + số + lượng từ.'],
    ['“Nhà vệ sinh ở đâu?” là:', ['洗手间在哪里？', '哪里洗手间有的？', '洗手间有哪里？', '在洗手间哪里？'], 'Vật + 在 + 哪里.'],
    ['“Đắt quá!” là:', ['太贵了！', '很贵了吗！', '贵太！', '太了贵！'], '太…了.'],
    ['哪里 nghĩa là:', ['Ở đâu', 'Ở đó', 'Ở đây', 'Cái nào'], '哪 thanh 3 là để hỏi.'],
    ['“Cái này” là:', ['这个', '那个', '哪个', '几个'], '这 = này.'],
    ['“Trong nhà có mèo” là:', ['家里有猫。', '猫有家里。', '在家里猫有。', '家里在猫。'], 'Nơi + 有 + vật.'],
    ['不要 nghĩa là:', ['Không lấy / đừng', 'Không có', 'Không phải', 'Không sao'], '要 phủ định.'],
    ['Lượng từ của bát mì:', ['碗', '本', '只', '口'], '一碗面条.'],
  ],
  listen: sents(`
您要什么？|nín yào shén me?|Anh chị dùng gì?
我要米饭。|wǒ yào mǐ fàn.|Cho tôi cơm.
太贵了！|tài guì le!|Đắt quá!
洗手间在哪里？|xǐ shǒu jiān zài nǎ li?|Nhà vệ sinh ở đâu?
在右边。|zài yòu bian.|Ở bên phải.
我要这个，不要那个。|wǒ yào zhè ge, bú yào nà ge.|Tôi lấy cái này, không lấy cái kia.
一杯茶多少钱？|yì bēi chá duō shao qián?|Một cốc trà bao nhiêu tiền?`),
  read: { text: '学校前边有一个小饭店。\n饭店的面条很好吃，也不贵。\n一碗面条十二块，一杯茶三块。\n今天我要了一碗面条和两杯茶。', py: 'xué xiào qián bian yǒu yí ge xiǎo fàn diàn. fàn diàn de miàn tiáo hěn hǎo chī, yě bú guì. yì wǎn miàn tiáo shí èr kuài, yì bēi chá sān kuài. jīn tiān wǒ yào le yì wǎn miàn tiáo hé liǎng bēi chá.', vi: 'Trước trường có một quán ăn nhỏ. Mì của quán rất ngon mà cũng không đắt. Một bát mì 12 đồng, một cốc trà 3 đồng. Hôm nay tôi gọi một bát mì và hai cốc trà.', q: [['Quán ở đâu?', ['Trước trường', 'Sau trường', 'Cạnh nhà']], ['Một bát mì bao nhiêu?', ['12 đồng', '3 đồng', '20 đồng']], ['Hôm nay người viết trả tất cả bao nhiêu?', ['18 đồng', '15 đồng', '12 đồng']]] },
  write: answers(`
要|yào|muốn, lấy
茶|chá|trà
米饭|mǐ fàn|cơm
哪里|nǎ li|ở đâu
在|zài|ở
这个|zhè ge|cái này
那个|nà ge|cái kia
贵|guì|đắt`),
  quiz: [
    ['“面条” là:', ['Mì sợi', 'Cơm', 'Bánh bao', 'Canh']],
    ['“左边” là:', ['Bên trái', 'Bên phải', 'Phía trước', 'Phía sau']],
    ['“买单” nghĩa là:', ['Tính tiền', 'Mua một mình', 'Gọi món', 'Bán hàng']],
    ['“服务员” là:', ['Nhân viên phục vụ', 'Khách hàng', 'Đầu bếp', 'Chủ nhà']],
    ['那里 đọc là:', ['nà li', 'nǎ li', 'zhè li', 'ná lǐ']],
    ['“便宜” nghĩa là:', ['Rẻ', 'Đắt', 'Ngon', 'Tiện']],
  ],
  homework: ['Đóng cả hai vai gọi món – tính tiền.', 'Chỉ đồ trong nhà và nói “…在…”.', 'Xem một video mua hàng tiếng Trung, ghi lại 3 câu nghe được.'],
},
{
  id: 'z14', title: 'Tự học: gõ, tra từ và lộ trình HSK', lab: null,
  goals: ['Gõ được câu tiếng Trung bằng pinyin', 'Tra chữ lạ và lưu vào Sổ thẻ', 'Đọc một đoạn có từ chưa biết', 'Hiểu kỳ thi HSK thi gì'],
  intro: [
    { h: 'Gõ pinyin ra chữ Hán', t: 'Gõ liền pinyin không dấu: **wo shi xuesheng** → 我是学生. Bộ gõ đoán theo cả cụm nên gõ cả từ sẽ đúng hơn gõ từng chữ. Phím số hoặc dấu cách để chọn chữ.' },
    { h: 'Tra từ trong app', t: 'Trong video, tài liệu, ghi chú: bấm vào chữ để xem pinyin và nghĩa (từ điển Hán–Anh chạy được cả khi mất mạng), rồi lưu vào Sổ thẻ. Ở mục Viết chữ có thể tập từng nét của từ mới.' },
    { h: 'Đọc đoạn có từ lạ', t: '1. Đọc lướt, gạch dưới từ đã biết.\n2. Đoán nghĩa từ lạ qua **bộ thủ**, **âm Hán Việt** và câu xung quanh.\n3. Sau đó mới tra. Chỉ lưu từ gặp lại nhiều lần.' },
    { h: 'HSK thi gì', t: 'Theo thang HSK 2.0 đang quen dùng: HSK 1 khoảng 150 từ, HSK 2 khoảng 300 từ, chỉ thi **nghe và đọc**; HSK 3 trở lên thêm **viết**; thi **nói** là kỳ riêng (HSKK). Chuẩn HSK 3.0 mới đang được áp dụng dần: hãy xem trang chính thức chinesetest.cn trước khi đăng ký.' },
  ],
  words: words(`
电脑|diàn nǎo|máy tính|điện não
汉字|hàn zì|chữ Hán|Hán tự
拼音|pīn yīn|pinyin|bính âm
词典|cí diǎn|từ điển|từ điển
查|chá|tra cứu|tra
写|xiě|viết|tả
读|dú|đọc|độc
听|tīng|nghe|thính
意思|yì si|nghĩa, ý|ý tứ
考试|kǎo shì|thi, kỳ thi|khảo thí`),
  dialog: lines(`
Lan|这个汉字怎么读？|zhè ge hàn zì zěn me dú?|Chữ này đọc thế nào?
Minh|我不知道。查词典吧。|wǒ bù zhī dào. chá cí diǎn ba.|Mình không biết. Tra từ điển đi.
Lan|是什么意思？|shì shén me yì si?|Nghĩa là gì?
Minh|意思是“电脑”。|yì si shì “diàn nǎo”.|Nghĩa là “máy tính”.
Lan|“电脑”怎么写？|“diàn nǎo” zěn me xiě?|“Máy tính” viết thế nào?
Minh|你在电脑上打拼音，就可以了。|nǐ zài diàn nǎo shàng dǎ pīn yīn, jiù kě yǐ le.|Bạn gõ pinyin trên máy tính là được.
Lan|请你再说一遍。|qǐng nǐ zài shuō yí biàn.|Bạn nói lại một lần nữa nhé.`),
  grammar: [
    { h: '怎么 + động từ: làm thế nào', t: '**怎么** zěn me đứng trước động từ để hỏi cách làm. Đây là câu “cứu nguy” khi tự học.', ex: sents(`
这个字怎么读？|zhè ge zì zěn me dú?|Chữ này đọc thế nào?
怎么写？|zěn me xiě?|Viết thế nào?
用汉语怎么说？|yòng hàn yǔ zěn me shuō?|Tiếng Trung nói thế nào?`) },
    { h: '会 và 能', t: '**会** huì: biết làm (do học). **能** néng: làm được (do điều kiện).', ex: sents(`
我会写汉字。|wǒ huì xiě hàn zì.|Tôi biết viết chữ Hán.
我不会说广东话。|wǒ bú huì shuō guǎng dōng huà.|Tôi không biết nói tiếng Quảng Đông.
今天我能来。|jīn tiān wǒ néng lái.|Hôm nay tôi đến được.`) },
  ],
  mistakes: ['Gõ từng chữ một rồi chọn: gõ cả từ hoặc cụm sẽ đúng hơn.', 'Lưu quá nhiều từ một lúc rồi không ôn: mỗi ngày 5–10 từ là vừa.', 'Chỉ nhìn pinyin mà bỏ chữ Hán: thi HSK 3 trở lên không còn pinyin.', 'Lẫn 会 và 能: biết bơi là 会游泳.'],
  drills: [
    ['Hỏi “chữ này đọc thế nào?”:', ['这个字怎么读？', '这个字读什么怎么？', '怎么这个字读吗？', '这个字是读吗？'], '怎么 + động từ.'],
    ['“词典” là:', ['Từ điển', 'Bài thơ', 'Điển tích', 'Sách giáo khoa'], 'cí diǎn.'],
    ['“意思” nghĩa là:', ['Nghĩa, ý', 'Suy nghĩ', 'Muốn', 'Thích'], 'yì si.'],
    ['Biết viết chữ Hán (đã học):', ['会写', '能写吗了', '写会', '可写会'], '会 là kỹ năng.'],
    ['HSK 1 và 2 thi:', ['Nghe và đọc', 'Nghe, nói, đọc, viết', 'Chỉ viết', 'Chỉ nói'], 'Theo thang 2.0.'],
    ['Thi nói tiếng Trung tên là:', ['HSKK', 'HSK 9', 'TOCFL viết', 'JLPT'], 'HSKK thi riêng.'],
    ['Gặp chữ có bộ 讠 chưa biết, đoán nó liên quan:', ['Lời nói', 'Nước', 'Cây', 'Lửa'], 'Bộ Ngôn.'],
    ['“请再说一遍” nghĩa là:', ['Xin nói lại lần nữa', 'Xin nói chậm', 'Xin đừng nói', 'Xin viết ra'], '再 = lại.'],
  ],
  listen: sents(`
这个字怎么读？|zhè ge zì zěn me dú?|Chữ này đọc thế nào?
是什么意思？|shì shén me yì si?|Nghĩa là gì?
请再说一遍。|qǐng zài shuō yí biàn.|Xin nói lại.
请说慢一点儿。|qǐng shuō màn yì diǎnr.|Xin nói chậm một chút.
我不知道。|wǒ bù zhī dào.|Tôi không biết.
我会写汉字。|wǒ huì xiě hàn zì.|Tôi biết viết chữ Hán.
我们查词典吧。|wǒ men chá cí diǎn ba.|Mình tra từ điển đi.`),
  read: { text: '我每天学习汉语。\n早上我听录音，晚上我写汉字。\n不认识的字，我查词典。\n我的电脑可以打汉字。\n明年我想参加考试。', py: 'wǒ měi tiān xué xí hàn yǔ. zǎo shang wǒ tīng lù yīn, wǎn shang wǒ xiě hàn zì. bú rèn shi de zì, wǒ chá cí diǎn. wǒ de diàn nǎo kě yǐ dǎ hàn zì. míng nián wǒ xiǎng cān jiā kǎo shì.', vi: 'Ngày nào tôi cũng học tiếng Trung. Buổi sáng tôi nghe ghi âm, buổi tối tôi viết chữ Hán. Chữ nào không biết, tôi tra từ điển. Máy tính của tôi gõ được chữ Hán. Sang năm tôi muốn đi thi.', q: [['Buổi sáng người viết làm gì?', ['Nghe ghi âm', 'Viết chữ Hán', 'Đi thi']], ['Gặp chữ không biết thì sao?', ['Tra từ điển', 'Bỏ qua', 'Hỏi mẹ']], ['Sang năm muốn làm gì?', ['Đi thi', 'Mua máy tính', 'Đi Trung Quốc']]] },
  write: answers(`
电脑|diàn nǎo|máy tính
汉字|hàn zì|chữ Hán
拼音|pīn yīn|pinyin
词典|cí diǎn|từ điển
写|xiě|viết
读|dú|đọc
听|tīng|nghe
考试|kǎo shì|kỳ thi`),
  quiz: [
    ['查 đọc là:', ['chá', 'zhā', 'cá', 'qiá']],
    ['“怎么” hỏi về:', ['Cách làm', 'Nơi chốn', 'Số lượng', 'Người']],
    ['“听” là:', ['Nghe', 'Nói', 'Đọc', 'Viết']],
    ['Nói “tôi không biết” (không có thông tin):', ['我不知道。', '我不认字。', '我没有道。', '我知道不。']],
    ['HSK bắt đầu thi viết từ cấp (thang 2.0):', ['HSK 3', 'HSK 1', 'HSK 2', 'HSK 6']],
    ['“打汉字” nghĩa là:', ['Gõ chữ Hán', 'Đánh vần', 'Vẽ tranh', 'Xóa chữ']],
  ],
  homework: ['Gõ lại đoạn tự giới thiệu ở bài 9 bằng bộ gõ.', 'Chọn một video tiếng Trung ngắn, tra 5 từ và lưu vào Sổ thẻ.', 'Lập lịch: mỗi ngày ôn Sổ thẻ 10 phút, nghe 10 phút.'],
},
{
  id: 'z15', title: 'Ôn tập chương 1 và thi thử', lab: null, test: true,
  goals: ['Tổng ôn pinyin, chữ, từ, ngữ pháp', 'Làm đề mini 30 câu', 'Biết phần nào còn yếu', 'Lên kế hoạch học tiếp'],
  intro: [
    { h: 'Ôn theo bốn nhóm', t: '**Âm**: thanh mẫu khó (j q x, zh ch sh r, z c s), bốn thanh, biến điệu.\n**Chữ**: thứ tự nét, bộ thủ, số.\n**Câu**: 是, 吗, 呢, 不 / 没, 的, 有, lượng từ, 了, 在, 想, 要.\n**Tình huống**: chào hỏi, giới thiệu, giờ giấc, mua bán.' },
    { h: 'Đề thi thử', t: 'Đề mini 30 câu theo dạng gần HSK 1: **Từ vựng** 8, **Ngữ pháp** 8, **Đọc** 4, **Nghe** 10. Đúng từ 80% là đạt. Đây là đề tự soạn, không phải đề HSK thật.' },
    { h: 'Sau chương 1', t: 'Bạn đã đọc được pinyin và chữ cơ bản, tự gõ và tra được. Hãy ôn Sổ thẻ hằng ngày, xem video ngắn có phụ đề, và luyện tiếp Phát âm.' },
  ],
  words: words(`
复习|fù xí|ôn tập|phục tập
准备|zhǔn bèi|chuẩn bị|chuẩn bị
开始|kāi shǐ|bắt đầu|khai thủy
题|tí|câu hỏi, đề bài|đề
答案|dá àn|đáp án|đáp án
对|duì|đúng|đối
错|cuò|sai|thác
分数|fēn shù|điểm số|phân số
加油|jiā yóu|cố lên|gia du
水平|shuǐ píng|trình độ|thủy bình`),
  dialog: lines(`
Lan|明天考试，你准备好了吗？|míng tiān kǎo shì, nǐ zhǔn bèi hǎo le ma?|Mai thi, bạn chuẩn bị xong chưa?
Minh|还没有。我在复习汉字。|hái méi you. wǒ zài fù xí hàn zì.|Chưa. Mình đang ôn chữ Hán.
Lan|听力呢？|tīng lì ne?|Còn phần nghe?
Minh|听力有一点儿难。|tīng lì yǒu yì diǎnr nán.|Phần nghe hơi khó.
Lan|我们一起做题吧。|wǒ men yì qǐ zuò tí ba.|Chúng mình cùng làm đề đi.
Minh|好！开始吧。|hǎo! kāi shǐ ba.|Được! Bắt đầu nào.
Lan|加油！|jiā yóu!|Cố lên!`),
  grammar: [
    { h: '在 + động từ: đang làm', t: '**在** đứng ngay trước động từ cho biết việc đang diễn ra.', ex: sents(`
我在复习。|wǒ zài fù xí.|Tôi đang ôn.
他在睡觉。|tā zài shuì jiào.|Anh ấy đang ngủ.
你在做什么？|nǐ zài zuò shén me?|Bạn đang làm gì?`) },
    { h: '吧: đề nghị nhẹ nhàng', t: 'Thêm **吧** cuối câu để rủ, đề nghị hoặc đoán.', ex: sents(`
我们开始吧。|wǒ men kāi shǐ ba.|Chúng ta bắt đầu nhé.
你是学生吧？|nǐ shì xué sheng ba?|Bạn là sinh viên nhỉ?
吃吧！|chī ba!|Ăn đi!`) },
  ],
  mistakes: ['Vội chọn đáp án khi chưa nghe hết câu.', 'Quên thanh điệu khi ôn từ: ôn cả chữ, âm, thanh.', 'Chỉ làm đề mà không xem lại câu sai.', 'Lẫn 不 và 没, 的 và 了: xem lại bài 10 và 12.'],
  drills: [
    ['Chọn câu đúng:', ['我是越南人。', '我很是越南人。', '我越南人是。', '是我越南人。'], 'A 是 B.'],
    ['Điền: 我 ___ 有弟弟。', ['没', '不', '别', '了'], '没有.'],
    ['Điền: 三 ___ 书', ['本', '口', '只', '杯'], '本 cho sách.'],
    ['Điền: 昨天我去商店 ___ 。', ['了', '的', '吗', '呢'], 'Việc đã xảy ra.'],
    ['“他在睡觉” nghĩa là:', ['Anh ấy đang ngủ', 'Anh ấy ngủ rồi dậy', 'Anh ấy muốn ngủ', 'Anh ấy ở giường'], '在 + động từ.'],
    ['Thanh đúng của 老师:', ['lǎo shī', 'láo shǐ', 'lào shī', 'lǎo shì'], '3 rồi 1.'],
    ['Chữ có nghĩa “sai”:', ['错', '对', '题', '分'], 'cuò.'],
    ['“加油” dùng để:', ['Cổ vũ', 'Chào', 'Xin lỗi', 'Hỏi giá'], 'Cố lên.'],
  ],
  listen: sents(`
我们开始吧。|wǒ men kāi shǐ ba.|Chúng ta bắt đầu nhé.
你准备好了吗？|nǐ zhǔn bèi hǎo le ma?|Bạn chuẩn bị xong chưa?
我在复习。|wǒ zài fù xí.|Tôi đang ôn.
这个题很难。|zhè ge tí hěn nán.|Câu này khó.
你的答案对了。|nǐ de dá àn duì le.|Đáp án của bạn đúng rồi.
加油！|jiā yóu!|Cố lên!
明天考试。|míng tiān kǎo shì.|Mai thi.`),
  read: { text: '我学习汉语两个月了。\n现在我会说一点儿汉语，也会写很多汉字。\n下个星期我要考试，所以我每天复习。\n老师说我的水平不错，我很高兴。', py: 'wǒ xué xí hàn yǔ liǎng ge yuè le. xiàn zài wǒ huì shuō yì diǎnr hàn yǔ, yě huì xiě hěn duō hàn zì. xià ge xīng qī wǒ yào kǎo shì, suǒ yǐ wǒ měi tiān fù xí. lǎo shī shuō wǒ de shuǐ píng bú cuò, wǒ hěn gāo xìng.', vi: 'Tôi học tiếng Trung được hai tháng rồi. Bây giờ tôi nói được một chút tiếng Trung, cũng viết được nhiều chữ Hán. Tuần sau tôi thi nên ngày nào cũng ôn. Thầy nói trình độ của tôi khá, tôi rất vui.', q: [['Người viết học được bao lâu?', ['Hai tháng', 'Hai năm', 'Hai tuần']], ['Vì sao ngày nào cũng ôn?', ['Tuần sau thi', 'Mai đi làm', 'Thầy bắt']], ['Thầy nói trình độ thế nào?', ['Khá', 'Còn kém', 'Rất giỏi']]] },
  write: answers(`
复习|fù xí|ôn tập
准备|zhǔn bèi|chuẩn bị
开始|kāi shǐ|bắt đầu
答案|dá àn|đáp án
对|duì|đúng
错|cuò|sai
加油|jiā yóu|cố lên
水平|shuǐ píng|trình độ`),
  quiz: [
    ['“复习” là:', ['Ôn tập', 'Chuẩn bị', 'Bắt đầu', 'Thi']],
    ['“吧” cuối câu dùng để:', ['Đề nghị nhẹ', 'Phủ định', 'Sở hữu', 'Quá khứ']],
    ['“不错” nghĩa là:', ['Khá, không tệ', 'Không đúng', 'Sai rồi', 'Không được']],
    ['“下个星期” là:', ['Tuần sau', 'Tuần trước', 'Thứ Hai', 'Tuần này']],
    ['“一点儿” nghĩa là:', ['Một chút', 'Một giờ', 'Một điểm', 'Một mình']],
    ['“难” (nán) nghĩa là:', ['Khó', 'Dễ', 'Nam', 'Nhanh']],
  ],
  homework: ['Làm lại kiểm tra của các bài điểm thấp nhất.', 'Ôn Sổ thẻ thư mục “Tiếng Trung từ số 0”.', 'Tự nói một phút về bản thân, ghi âm và giữ lại để so sau này.'],
},
];
