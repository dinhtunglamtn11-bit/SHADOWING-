// Khóa tiếng Trung từ số 0, chương 1: bài 6–10 (nét, bộ thủ, chào hỏi, giới thiệu, gia đình). Định dạng như data1.js.
// hanzi: 'chữ|pinyin|Hán Việt|số nét|nghĩa và cách nhớ|từ ví dụ'. Số nét đã đối chiếu dữ liệu hanzi-writer.
import { words, hanzi, lines, sents, answers } from './fmt.js';

export const PART2 = [
{
  id: 'z6', title: 'Chữ Hán: nét cơ bản và thứ tự nét', lab: null,
  goals: ['Gọi tên được các nét cơ bản', 'Nhớ quy tắc thứ tự nét', 'Viết được 10 chữ Hán đầu tiên', 'Cài bộ gõ tiếng Trung trên máy'],
  intro: [
    { h: 'Sáu nét cơ bản', t: '**一** ngang (héng): trái sang phải.\n**丨** sổ (shù): trên xuống dưới.\n**丿** phẩy (piě): xuống bên trái.\n**㇏** mác (nà): xuống bên phải.\n**丶** chấm (diǎn).\n**㇀** hất (tí): đi lên bên phải.\nNgoài ra có nét **gập** và nét **móc** ghép từ các nét trên.' },
    { h: 'Quy tắc thứ tự nét', t: '1. Ngang trước, sổ sau: 十\n2. Phẩy trước, mác sau: 人\n3. Trên trước, dưới sau: 三\n4. Trái trước, phải sau: 川\n5. Ngoài trước, trong sau: 月\n6. Vào nhà rồi mới đóng cửa: 回, 国\n7. Giữa trước, hai bên sau: 小' },
    { h: 'Vì sao phải đúng thứ tự', t: 'Viết đúng thứ tự thì chữ cân đối, nhớ lâu, viết nhanh, và viết tay trên điện thoại mới nhận ra.' },
    { h: 'Cài bộ gõ tiếng Trung', t: '**Windows**: Cài đặt → Thời gian & ngôn ngữ → Ngôn ngữ → Thêm → 中文(简体) → dùng Microsoft Pinyin.\n**Android**: Gboard → Ngôn ngữ → Thêm “Tiếng Trung (giản thể), Pinyin”.\n**iPhone**: Cài đặt → Cài đặt chung → Bàn phím → Thêm bàn phím → Tiếng Trung giản thể, Pinyin.\nGõ “nihao” rồi chọn 你好. Ở ô Viết, gõ chữ Hán hoặc pinyin có số thanh đều được tính.' },
  ],
  hanzi: hanzi(`
一|yī|nhất|1|một: một nét ngang|一个
二|èr|nhị|2|hai: ngang ngắn trên, ngang dài dưới|二月
三|sān|tam|3|ba: ba nét ngang, trên xuống|三天
十|shí|thập|2|mười: ngang trước, sổ sau|十月
人|rén|nhân|2|người: hai chân đang bước, phẩy trước mác sau|好人
大|dà|đại|3|to: người (人) dang hai tay|大人
小|xiǎo|tiểu|3|nhỏ: móc giữa trước, hai chấm sau|小猫
口|kǒu|khẩu|3|miệng: cái ô vuông; nét ngang dưới viết sau cùng|人口
中|zhōng|trung|4|ở giữa: vẽ 口 rồi sổ xuyên qua|中国
上|shàng|thượng|3|trên: nét ở phía trên vạch đất|上山`),
  words: words(`
二|èr|số hai|nhị
三|sān|số ba|tam
十|shí|số mười|thập
上|shàng|trên, lên|thượng
下|xià|dưới, xuống|hạ
小|xiǎo|nhỏ|tiểu
中|zhōng|giữa|trung
口|kǒu|miệng|khẩu
土|tǔ|đất|thổ
工人|gōng rén|công nhân|công nhân`),
  dialog: lines(`
Lan|这是什么字？|zhè shì shén me zì?|Đây là chữ gì?
Minh|这是“大”。|zhè shì “dà”.|Đây là chữ “đại”.
Lan|这个字有几画？|zhè ge zì yǒu jǐ huà?|Chữ này có mấy nét?
Minh|三画。|sān huà.|Ba nét.
Lan|“小”也是三画吗？|“xiǎo” yě shì sān huà ma?|Chữ “tiểu” cũng ba nét à?
Minh|对，也是三画。|duì, yě shì sān huà.|Đúng, cũng ba nét.`),
  grammar: [
    { h: '这是… / 那是…', t: '**这** zhè = đây, này; **那** nà = đó, kia. Cộng **是** (là) để giới thiệu đồ vật, chữ, người.', ex: sents(`
这是书。|zhè shì shū.|Đây là sách.
那是山。|nà shì shān.|Kia là núi.
这是什么？|zhè shì shén me?|Đây là gì?`) },
    { h: '也: cũng', t: '**也** yě luôn đứng **sau chủ ngữ, trước động từ**, không đứng cuối câu.', ex: sents(`
我也是。|wǒ yě shì.|Tôi cũng vậy.
他也有书。|tā yě yǒu shū.|Anh ấy cũng có sách.
那也是“人”字。|nà yě shì “rén” zì.|Đó cũng là chữ “nhân”.`) },
  ],
  mistakes: ['Viết 十 sổ trước ngang sau.', 'Viết 口 bằng một vòng liền: phải ba nét, sổ – ngang gập – ngang.', 'Đặt 也 cuối câu như “tôi cũng… ” kiểu nói Việt: 也 đứng trước động từ.', 'Lẫn 人 (người) và 入 (vào): 入 nét mác trùm lên nét phẩy.'],
  drills: [
    ['Nét “丿” gọi là gì?', ['Phẩy', 'Mác', 'Sổ', 'Hất'], 'Phẩy đi xuống bên trái.'],
    ['Viết 十 nét nào trước?', ['Ngang', 'Sổ', 'Cùng lúc', 'Tùy ý'], 'Ngang trước, sổ sau.'],
    ['Viết 人 nét nào trước?', ['Phẩy', 'Mác', 'Ngang', 'Chấm'], 'Phẩy trước, mác sau.'],
    ['Viết 小 nét nào trước?', ['Nét giữa', 'Chấm trái', 'Chấm phải', 'Tùy ý'], 'Giữa trước, hai bên sau.'],
    ['口 có mấy nét?', ['3', '4', '1', '2'], 'Sổ, ngang gập, ngang.'],
    ['Chữ nào nghĩa là “dưới”?', ['下', '上', '中', '土'], '下: nét nằm dưới vạch.'],
    ['“那是什么？” nghĩa là:', ['Kia là gì?', 'Đây là gì?', 'Kia là ai?', 'Có mấy cái?'], '那 = kia.'],
    ['“Tôi cũng có sách” là:', ['我也有书。', '我有书也。', '也我有书。', '我有也书。'], '也 đứng trước động từ.'],
  ],
  listen: sents(`
二|èr|hai
三|sān|ba
十|shí|mười
上|shàng|trên
下|xià|dưới
小|xiǎo|nhỏ
中|zhōng|giữa
这是什么？|zhè shì shén me?|Đây là gì?`),
  read: { text: '这是山，那是水。\n山很大，水很小。\n山上有人，山下也有人。', py: 'zhè shì shān, nà shì shuǐ. shān hěn dà, shuǐ hěn xiǎo. shān shàng yǒu rén, shān xià yě yǒu rén.', vi: 'Đây là núi, kia là nước. Núi to, dòng nước nhỏ. Trên núi có người, dưới núi cũng có người.', q: [['Cái gì to?', ['Núi', 'Nước', 'Người']], ['Trên núi có gì?', ['Người', 'Mèo', 'Nhà']], ['Dưới núi thế nào?', ['Cũng có người', 'Không có ai', 'Có ngựa']]] },
  write: answers(`
二|èr|số hai
三|sān|số ba
十|shí|số mười
上|shàng|trên
下|xià|dưới
小|xiǎo|nhỏ
中|zhōng|giữa
口|kǒu|miệng`),
  quiz: [
    ['“Ngoài trước, trong sau” áp dụng cho chữ nào?', ['月', '十', '三', '人']],
    ['“中” có mấy nét?', ['4', '3', '5', '2']],
    ['“大” là chữ người (人) thêm gì?', ['Một nét ngang', 'Một chấm', 'Một nét sổ', 'Một cái miệng']],
    ['“Nhỏ” là:', ['小', '大', '口', '上']],
    ['这 đọc là:', ['zhè', 'nà', 'shì', 'yě']],
    ['Chữ Hán giản thể của Trung Quốc đại lục khác chữ phồn thể ở:', ['Ít nét hơn ở nhiều chữ', 'Cách đọc hoàn toàn khác', 'Viết từ phải sang trái', 'Không có thứ tự nét']],
  ],
  homework: ['Viết 10 chữ trong bài, mỗi chữ 10 lần đúng thứ tự nét (bấm “Tập nét” để xem mẫu).', 'Cài bộ gõ tiếng Trung và gõ thử 你好, 中国.', 'Tìm ba chữ đã học trên bao bì hoặc video.'],
},
{
  id: 'z7', title: 'Bộ thủ cơ bản: chìa khóa nhớ chữ', lab: 'rad',
  goals: ['Hiểu bộ thủ gợi nghĩa thế nào', 'Nhận ra 10 bộ thủ hay gặp', 'Đoán được nhóm nghĩa của một chữ lạ', 'Viết được các chữ ghép đơn giản'],
  intro: [
    { h: 'Chữ ghép từ mảnh nhỏ', t: 'Đa số chữ Hán gồm hai phần: **bộ thủ** gợi nghĩa và phần còn lại thường gợi âm.\nVí dụ **妈** mā = 女 (phụ nữ, gợi nghĩa) + 马 mǎ (gợi âm).' },
    { h: 'Bộ thủ đổi hình khi đứng bên', t: '人 → **亻** (他, 你)\n水 → **氵** (河, 汤)\n手 → **扌** (打)\n言 → **讠** (说, 话)\n心 → **忄** (忙)\n火 → **灬** khi nằm dưới (热)' },
    { h: 'Âm Hán Việt giúp nhớ', t: '明 minh = 日 (mặt trời) + 月 (trăng): sáng.\n休 hưu = 人 (người) + 木 (cây): người tựa gốc cây nghỉ.\n好 hảo = 女 + 子: có con gái con trai là tốt.' },
    { h: 'Tra theo bộ thủ', t: 'Gặp chữ lạ, nhận bộ thủ để đoán nghĩa trước, rồi vẽ hoặc dán chữ vào ô Tra từ để xem pinyin và nghĩa. Muốn học đủ 214 bộ, bấm “Luyện thêm ở Luyện âm” (mục Bộ thủ).' },
  ],
  hanzi: hanzi(`
女|nǚ|nữ|3|bộ Nữ: người phụ nữ ngồi|妈, 姐, 好
子|zǐ|tử|3|bộ Tử: đứa bé|儿子, 字
日|rì|nhật|4|bộ Nhật: mặt trời|明, 时
月|yuè|nguyệt|4|bộ Nguyệt: mặt trăng (hoặc thịt)|明, 朋
木|mù|mộc|4|bộ Mộc: cái cây có rễ|树, 休
水|shuǐ|thủy|4|bộ Thủy: dòng nước, khi đứng bên viết 氵|河, 汤
火|huǒ|hỏa|4|bộ Hỏa: ngọn lửa|火车, 灯
心|xīn|tâm|4|bộ Tâm: trái tim|想, 忙
言|yán|ngôn|7|bộ Ngôn: lời nói, giản thể đứng bên viết 讠|说, 话
手|shǒu|thủ|4|bộ Thủ: bàn tay, đứng bên viết 扌|打, 手机`),
  words: words(`
女儿|nǚ ér|con gái (con của mình)|nữ nhi
儿子|ér zi|con trai (con của mình)|nhi tử
好吃|hǎo chī|ngon|hảo ngật
明天|míng tiān|ngày mai|minh thiên
休息|xiū xi|nghỉ ngơi|hưu tức
河|hé|con sông|hà
树|shù|cái cây|thụ
火车|huǒ chē|tàu hỏa|hỏa xa
想|xiǎng|nhớ, nghĩ, muốn|tưởng
说话|shuō huà|nói chuyện|thuyết thoại`),
  dialog: lines(`
Lan|“明”是什么意思？|“míng” shì shén me yì si?|Chữ “minh” nghĩa là gì?
Minh|左边是日，右边是月。|zuǒ bian shì rì, yòu bian shì yuè.|Bên trái là mặt trời, bên phải là mặt trăng.
Lan|太阳和月亮，很亮！|tài yáng hé yuè liang, hěn liàng!|Mặt trời và mặt trăng, sáng thật!
Minh|明天你休息吗？|míng tiān nǐ xiū xi ma?|Ngày mai bạn nghỉ không?
Lan|休息。我想坐火车。|xiū xi. wǒ xiǎng zuò huǒ chē.|Nghỉ. Mình muốn đi tàu hỏa.
Minh|好，我们一起去。|hǎo, wǒ men yì qǐ qù.|Được, chúng mình cùng đi.`),
  grammar: [
    { h: '想 + động từ: muốn', t: '**想** xiǎng đứng trước động từ nghĩa là **muốn** làm gì. Đứng trước người thì là **nhớ**. Phủ định: **不想**.', ex: sents(`
我想休息。|wǒ xiǎng xiū xi.|Tôi muốn nghỉ.
我不想说话。|wǒ bù xiǎng shuō huà.|Tôi không muốn nói chuyện.
我想你。|wǒ xiǎng nǐ.|Tôi nhớ bạn.`) },
    { h: 'Từ chỉ thời gian đứng trước', t: '**明天** (ngày mai) đặt ở đầu câu hoặc ngay sau chủ ngữ, **trước động từ**. Không đặt cuối câu như tiếng Việt.', ex: sents(`
明天我休息。|míng tiān wǒ xiū xi.|Ngày mai tôi nghỉ.
我明天去。|wǒ míng tiān qù.|Ngày mai tôi đi.
你明天想吃什么？|nǐ míng tiān xiǎng chī shén me?|Mai bạn muốn ăn gì?`) },
  ],
  mistakes: ['Nghĩ bộ thủ luôn cho biết chính xác nghĩa: nó chỉ gợi nhóm nghĩa.', 'Viết 氵 thành 冫 (thiếu một chấm).', 'Đặt 明天 cuối câu: phải đặt trước động từ.', 'Nói 女儿, 儿子 để chỉ “cô gái, chàng trai” bất kỳ: hai từ này là con của ai đó.'],
  drills: [
    ['Chữ có bộ 氵 thường liên quan đến:', ['Nước', 'Lửa', 'Cây', 'Lời nói'], '氵 là bộ Thủy.'],
    ['Chữ có bộ 讠 thường liên quan đến:', ['Lời nói', 'Tay', 'Người', 'Thức ăn'], '讠 là bộ Ngôn.'],
    ['明 gồm:', ['日 + 月', '日 + 日', '木 + 月', '人 + 月'], 'Mặt trời và trăng.'],
    ['休 gồm:', ['亻 + 木', '亻 + 水', '女 + 子', '口 + 木'], 'Người tựa cây.'],
    ['亻 là dạng đứng bên của:', ['人', '入', '八', '大'], 'Bộ Nhân.'],
    ['Trong 妈, phần nào gợi âm?', ['马', '女', 'Cả hai', 'Không phần nào'], '马 mǎ gợi âm mā.'],
    ['“Tôi muốn nghỉ” là:', ['我想休息。', '我休息想。', '想我休息。', '我是休息。'], '想 đứng trước động từ.'],
    ['“Ngày mai tôi đi” là:', ['我明天去。', '我去明天。', '我去了明天。', '去我明天。'], 'Thời gian đứng trước động từ.'],
  ],
  listen: sents(`
明天|míng tiān|ngày mai
休息|xiū xi|nghỉ
火车|huǒ chē|tàu hỏa
好吃|hǎo chī|ngon
说话|shuō huà|nói chuyện
儿子|ér zi|con trai
女儿|nǚ ér|con gái
树|shù|cây
河|hé|sông`),
  read: { text: '明天我休息。\n我想和儿子一起坐火车。\n山下有河，河边有树。', py: 'míng tiān wǒ xiū xi. wǒ xiǎng hé ér zi yì qǐ zuò huǒ chē. shān xià yǒu hé, hé biān yǒu shù.', vi: 'Ngày mai tôi nghỉ. Tôi muốn cùng con trai đi tàu hỏa. Dưới núi có sông, bên sông có cây.', q: [['Ngày mai người viết làm gì?', ['Nghỉ', 'Đi làm', 'Đi học']], ['Đi tàu với ai?', ['Con trai', 'Con gái', 'Bạn']], ['Bên sông có gì?', ['Cây', 'Nhà', 'Người']]] },
  write: answers(`
女儿|nǚ ér|con gái
儿子|ér zi|con trai
好吃|hǎo chī|ngon
明天|míng tiān|ngày mai
休息|xiū xi|nghỉ ngơi
河|hé|con sông
树|shù|cái cây
想|xiǎng|muốn, nhớ`),
  quiz: [
    ['Bộ 扌 liên quan đến:', ['Tay', 'Chân', 'Nước', 'Đất']],
    ['Âm Hán Việt “hưu” là chữ nào?', ['休', '体', '树', '明']],
    ['“好” gồm:', ['女 + 子', '女 + 马', '子 + 口', '人 + 子']],
    ['“Tàu hỏa” là:', ['火车', '汽车', '开水', '火山']],
    ['“不想” nghĩa là:', ['Không muốn', 'Không được', 'Không phải', 'Không có']],
    ['说话 nghĩa là:', ['Nói chuyện', 'Viết chữ', 'Nghe nhạc', 'Đọc sách']],
  ],
  homework: ['Vẽ sơ đồ: mỗi bộ thủ một ô, điền hai chữ đã biết vào.', 'Đặt 3 câu với 想.', 'Vào Luyện âm → Bộ thủ học 10 bộ đầu tiên.'],
},
{
  id: 'z8', title: 'Chào hỏi và lịch sự', lab: null,
  goals: ['Chào theo người và theo giờ', 'Cảm ơn, xin lỗi và đáp lại', 'Dùng 您 khi cần kính trọng', 'Nhờ vả lịch sự với 请'],
  intro: [
    { h: 'Chào', t: '**你好** dùng mọi lúc. **您好** lịch sự hơn, cho người lớn tuổi, thầy cô, khách.\n**早上好** (chào buổi sáng), người Trung cũng hay nói gọn **早!**\nGặp nhiều người: **大家好** dà jiā hǎo.' },
    { h: 'Người Trung hỏi thăm thế nào', t: '**你吃了吗？** (ăn chưa?) và **你去哪里？** (đi đâu đấy?) thường chỉ là lời chào, không cần trả lời dài.' },
    { h: 'Tạm biệt', t: '**再见** (hẹn gặp lại), **明天见** (mai gặp), **晚安** (chúc ngủ ngon, chỉ nói trước khi ngủ).' },
  ],
  words: words(`
你好|nǐ hǎo|xin chào|nhĩ hảo
您|nín|ông, bà, ngài (kính trọng)|nâm
早上好|zǎo shang hǎo|chào buổi sáng|tảo thượng hảo
再见|zài jiàn|tạm biệt|tái kiến
谢谢|xiè xie|cảm ơn|tạ tạ
不客气|bú kè qi|không có gì|bất khách khí
对不起|duì bu qǐ|xin lỗi|đối bất khởi
没关系|méi guān xi|không sao|một quan hệ
请|qǐng|mời, xin|thỉnh
晚安|wǎn ān|chúc ngủ ngon|vãn an`),
  dialog: lines(`
Lan|老师，您好！|lǎo shī, nín hǎo!|Em chào thầy ạ!
Thầy|你好！请坐。|nǐ hǎo! qǐng zuò.|Chào em! Mời ngồi.
Lan|谢谢您。|xiè xie nín.|Em cảm ơn thầy.
Thầy|不客气。|bú kè qi.|Không có gì.
Lan|对不起，我来晚了。|duì bu qǐ, wǒ lái wǎn le.|Em xin lỗi, em đến muộn.
Thầy|没关系。|méi guān xi.|Không sao.
Lan|老师，明天见！|lǎo shī, míng tiān jiàn!|Mai gặp lại thầy ạ!`),
  grammar: [
    { h: '请 + động từ: mời / xin', t: '**请** đứng trước động từ để mời hoặc nhờ lịch sự.', ex: sents(`
请坐。|qǐng zuò.|Mời ngồi.
请喝水。|qǐng hē shuǐ.|Mời uống nước.
请问。|qǐng wèn.|Cho tôi hỏi.`) },
    { h: 'Chức danh đứng sau họ', t: 'Họ đứng trước, chức danh đứng sau: **王老师** = thầy Vương. Không nói 老师王.', ex: sents(`
王老师好！|wáng lǎo shī hǎo!|Chào thầy Vương!
李先生，您好。|lǐ xiān sheng, nín hǎo.|Chào ông Lý.
张女士，早上好。|zhāng nǚ shì, zǎo shang hǎo.|Chào buổi sáng bà Trương.`) },
  ],
  mistakes: ['Dùng 晚安 để chào buổi tối khi mới gặp: 晚安 là chúc ngủ ngon. Chào tối là 晚上好.', 'Đáp 谢谢 bằng 没关系: 没关系 dùng đáp lời xin lỗi.', 'Gọi người lớn tuổi bằng 你 trong tình huống trang trọng: dùng 您.', 'Nói 老师王: phải là 王老师.'],
  drills: [
    ['Người ta nói 谢谢, bạn đáp:', ['不客气。', '没关系。', '对不起。', '再见。'], '不客气 đáp lời cảm ơn.'],
    ['Người ta nói 对不起, bạn đáp:', ['没关系。', '不客气。', '谢谢。', '请坐。'], '没关系 đáp lời xin lỗi.'],
    ['Chào thầy giáo lịch sự:', ['老师，您好！', '老师，晚安！', '你老师好！', '老师，再见你！'], '您 kính trọng.'],
    ['Trước khi đi ngủ nói:', ['晚安', '早上好', '你好', '请问'], '晚安 chúc ngủ ngon.'],
    ['“Mời uống nước” là:', ['请喝水。', '喝请水。', '请水喝。', '水请喝。'], '请 + động từ.'],
    ['“Cho tôi hỏi” là:', ['请问', '请坐', '请进', '问请'], '问 là hỏi.'],
    ['“Thầy Lý” là:', ['李老师', '老师李', '李先师', '老李师'], 'Họ trước, chức danh sau.'],
    ['“您” khác “你” ở:', ['Kính trọng hơn', 'Số nhiều', 'Chỉ nữ', 'Chỉ người lạ nhỏ tuổi'], '您 là kính ngữ.'],
  ],
  listen: sents(`
你好！|nǐ hǎo!|Xin chào!
早上好！|zǎo shang hǎo!|Chào buổi sáng!
谢谢你。|xiè xie nǐ.|Cảm ơn bạn.
不客气。|bú kè qi.|Không có gì.
对不起。|duì bu qǐ.|Xin lỗi.
没关系。|méi guān xi.|Không sao.
再见！|zài jiàn!|Tạm biệt!
请喝水。|qǐng hē shuǐ.|Mời uống nước.`),
  read: { text: '早上，我看见王老师。\n我说：“老师，您好！”\n老师说：“你好！”\n下课了，我们说再见。', py: 'zǎo shang, wǒ kàn jiàn wáng lǎo shī. wǒ shuō: “lǎo shī, nín hǎo!” lǎo shī shuō: “nǐ hǎo!” xià kè le, wǒ men shuō zài jiàn.', vi: 'Buổi sáng, tôi gặp thầy Vương. Tôi nói: “Em chào thầy ạ!” Thầy nói: “Chào em!” Tan học, chúng tôi nói tạm biệt.', q: [['Người viết gặp ai?', ['Thầy Vương', 'Thầy Lý', 'Bạn']], ['Gặp lúc nào?', ['Buổi sáng', 'Buổi tối', 'Buổi trưa']], ['Tan học họ nói gì?', ['Tạm biệt', 'Chúc ngủ ngon', 'Xin lỗi']]] },
  write: answers(`
你好|nǐ hǎo|xin chào
您|nín|ngài (kính trọng)
再见|zài jiàn|tạm biệt
谢谢|xiè xie|cảm ơn
不客气|bú kè qi|không có gì|bù kè qi
对不起|duì bu qǐ|xin lỗi
没关系|méi guān xi|không sao
请|qǐng|mời, xin`),
  quiz: [
    ['“Cảm ơn” là:', ['谢谢', '再见', '请问', '没关系']],
    ['不客气 đọc là:', ['bú kè qi', 'bù kè qì', 'bǔ kē qi', 'bú kě qī']],
    ['“大家好” dùng khi:', ['Chào nhiều người', 'Chào một người lớn', 'Tạm biệt', 'Chúc ngủ ngon']],
    ['“明天见” nghĩa là:', ['Mai gặp', 'Hôm nay gặp', 'Đã gặp', 'Không gặp']],
    ['“Chào buổi sáng” là:', ['早上好', '晚安', '晚上好', '再见']],
    ['Đến muộn nên nói:', ['对不起', '不客气', '晚安', '请坐']],
  ],
  homework: ['Tập một đoạn chào – cảm ơn – tạm biệt, đóng cả hai vai.', 'Ghi âm và so thanh của 谢谢 (âm sau nhẹ).', 'Trong một ngày, thầm nói bằng tiếng Trung mỗi khi cảm ơn ai.'],
},
{
  id: 'z9', title: 'Giới thiệu bản thân: 是, 叫, 吗, 呢', lab: null,
  goals: ['Nói tên, nước, nghề của mình', 'Hỏi tên người khác', 'Dùng 是 và 不是', 'Hỏi lại bằng 呢'],
  intro: [
    { h: 'Họ và tên', t: '**你叫什么名字？** = Bạn tên là gì? → **我叫…**\nHỏi lịch sự: **您贵姓？** → **我姓王。** (姓 = mang họ)' },
    { h: 'Tên Việt trong tiếng Trung', t: 'Tên Việt đọc theo âm của chữ Hán tương ứng: Nguyễn 阮 Ruǎn, Trần 陈 Chén, Lê 黎 Lí, Phạm 范 Fàn, Minh 明 Míng, Lan 兰 Lán. Nhờ có Hán Việt, bạn tìm được chữ cho tên mình rất nhanh.' },
    { h: 'Nước + 人', t: '**越南人** người Việt Nam, **中国人** người Trung Quốc. Hỏi: **你是哪国人？** (nǐ shì nǎ guó rén?)' },
  ],
  words: words(`
叫|jiào|tên là, gọi|khiếu
名字|míng zi|tên|danh tự
是|shì|là|thị
什么|shén me|gì, cái gì|thậm ma
越南|yuè nán|Việt Nam|Việt Nam
中国|zhōng guó|Trung Quốc|Trung Quốc
学生|xué sheng|học sinh, sinh viên|học sinh
老师|lǎo shī|giáo viên|lão sư
认识|rèn shi|quen biết|nhận thức
高兴|gāo xìng|vui|cao hứng`),
  dialog: lines(`
Lan|你好！你叫什么名字？|nǐ hǎo! nǐ jiào shén me míng zi?|Chào bạn! Bạn tên là gì?
David|我叫大卫。你呢？|wǒ jiào dà wèi. nǐ ne?|Mình tên David. Còn bạn?
Lan|我叫阮兰。|wǒ jiào ruǎn lán.|Mình tên Nguyễn Lan.
David|你是中国人吗？|nǐ shì zhōng guó rén ma?|Bạn là người Trung Quốc à?
Lan|不是，我是越南人。|bú shì, wǒ shì yuè nán rén.|Không, mình là người Việt Nam.
David|你是老师吗？|nǐ shì lǎo shī ma?|Bạn là giáo viên à?
Lan|不是，我是学生。|bú shì, wǒ shì xué sheng.|Không, mình là sinh viên.
David|认识你很高兴。|rèn shi nǐ hěn gāo xìng.|Rất vui được biết bạn.`),
  grammar: [
    { h: 'A 是 B / A 不是 B', t: '**是** nối hai danh từ. Phủ định **不是** (bú shì). Nhớ: **không** dùng 是 trước tính từ (我很高兴, không nói 我是高兴).', ex: sents(`
我是学生。|wǒ shì xué sheng.|Tôi là sinh viên.
他不是老师。|tā bú shì lǎo shī.|Anh ấy không phải giáo viên.
她是中国人。|tā shì zhōng guó rén.|Cô ấy là người Trung Quốc.`) },
    { h: 'Từ để hỏi đứng đúng chỗ câu trả lời', t: '**什么** (gì) đặt ngay chỗ thông tin cần hỏi, không đảo lên đầu, và **không thêm 吗**.', ex: sents(`
你叫什么名字？|nǐ jiào shén me míng zi?|Bạn tên gì?
这是什么书？|zhè shì shén me shū?|Đây là sách gì?
你喝什么？|nǐ hē shén me?|Bạn uống gì?`) },
    { h: '呢: còn… thì sao?', t: 'Sau khi nói về mình, thêm **呢** để hỏi ngược lại mà không lặp cả câu.', ex: sents(`
我很好，你呢？|wǒ hěn hǎo, nǐ ne?|Mình khỏe, còn bạn?
我是学生，他呢？|wǒ shì xué sheng, tā ne?|Mình là sinh viên, còn anh ấy?
我喝水，你呢？|wǒ hē shuǐ, nǐ ne?|Mình uống nước, còn bạn?`) },
  ],
  mistakes: ['Nói 我是很高兴: tính từ không đi với 是.', 'Hỏi “你叫什么名字吗？”: đã có 什么 thì bỏ 吗.', 'Đảo 什么 lên đầu câu như tiếng Anh.', 'Viết 他 cho phụ nữ: “cô ấy” là 她 (đọc vẫn là tā).'],
  drills: [
    ['“Tôi tên là Minh” là:', ['我叫明。', '我名字叫是明。', '我是叫明。', '叫我明是。'], '我叫 + tên.'],
    ['“Tôi không phải giáo viên” là:', ['我不是老师。', '我是不老师。', '我没是老师。', '我不老师。'], 'Phủ định của 是 là 不是.'],
    ['Câu hỏi nào đúng?', ['你叫什么名字？', '你叫什么名字吗？', '什么你叫名字？', '你什么叫名字？'], 'Không thêm 吗.'],
    ['“Còn bạn?” là:', ['你呢？', '你吗？', '你什么？', '呢你？'], '呢 hỏi lại.'],
    ['Câu nào đúng?', ['我很高兴。', '我是高兴。', '我是很高兴。', '我高兴是。'], 'Tính từ dùng 很.'],
    ['“Người Việt Nam” là:', ['越南人', '人越南', '越南国', '中越人'], 'Tên nước + 人.'],
    ['“她” dùng cho:', ['Cô ấy', 'Anh ấy', 'Nó (con vật)', 'Tôi'], '她 có bộ 女.'],
    ['“认识你很高兴” nghĩa là:', ['Rất vui được biết bạn', 'Bạn có vui không', 'Tôi không quen bạn', 'Hẹn gặp lại'], '认识 = quen biết.'],
  ],
  listen: sents(`
你叫什么名字？|nǐ jiào shén me míng zi?|Bạn tên gì?
我是学生。|wǒ shì xué sheng.|Tôi là sinh viên.
我不是老师。|wǒ bú shì lǎo shī.|Tôi không phải giáo viên.
你是中国人吗？|nǐ shì zhōng guó rén ma?|Bạn là người Trung Quốc à?
我是越南人。|wǒ shì yuè nán rén.|Tôi là người Việt Nam.
认识你很高兴。|rèn shi nǐ hěn gāo xìng.|Rất vui được biết bạn.
你呢？|nǐ ne?|Còn bạn?`),
  read: { text: '大家好！我叫阮明。\n我是越南人，不是中国人。\n我是学生，我学习汉语。\n我的老师是中国人。\n认识大家很高兴。', py: 'dà jiā hǎo! wǒ jiào ruǎn míng. wǒ shì yuè nán rén, bú shì zhōng guó rén. wǒ shì xué sheng, wǒ xué xí hàn yǔ. wǒ de lǎo shī shì zhōng guó rén. rèn shi dà jiā hěn gāo xìng.', vi: 'Chào mọi người! Tôi tên là Nguyễn Minh. Tôi là người Việt Nam, không phải người Trung Quốc. Tôi là sinh viên, tôi học tiếng Trung. Giáo viên của tôi là người Trung Quốc. Rất vui được biết mọi người.', q: [['Người viết là người nước nào?', ['Việt Nam', 'Trung Quốc', 'Nhật Bản']], ['Người viết làm gì?', ['Sinh viên', 'Giáo viên', 'Công nhân']], ['Giáo viên là người nước nào?', ['Trung Quốc', 'Việt Nam', 'Mỹ']]] },
  write: answers(`
名字|míng zi|tên
是|shì|là
什么|shén me|gì
越南|yuè nán|Việt Nam
中国|zhōng guó|Trung Quốc
学生|xué sheng|học sinh, sinh viên
老师|lǎo shī|giáo viên
高兴|gāo xìng|vui`),
  quiz: [
    ['“叫” nghĩa là:', ['Tên là, gọi', 'Là', 'Có', 'Ở']],
    ['“您贵姓？” dùng để hỏi:', ['Họ (lịch sự)', 'Tuổi', 'Nghề', 'Địa chỉ']],
    ['什么 đọc là:', ['shén me', 'shěn mè', 'sén me', 'shén mó']],
    ['“我也是学生” nghĩa là:', ['Tôi cũng là sinh viên', 'Tôi chỉ là sinh viên', 'Tôi là sinh viên à', 'Tôi không là sinh viên']],
    ['“老师” là:', ['Giáo viên', 'Người già', 'Sinh viên', 'Bạn bè']],
    ['Hỏi quốc tịch:', ['你是哪国人？', '你叫什么？', '你好吗？', '你喝什么？']],
  ],
  homework: ['Viết đoạn tự giới thiệu 5 câu, ghi âm đọc.', 'Tìm chữ Hán cho họ tên của bạn bằng ô Tra từ.', 'Tập hỏi – đáp tên, nước, nghề cả hai vai.'],
},
{
  id: 'z10', title: 'Gia đình và đồ vật: 的, 有, lượng từ', lab: null,
  goals: ['Kể trong nhà có ai', 'Nói “của” bằng 的', 'Đếm với lượng từ 个, 本, 口', 'Hỏi “mấy” bằng 几'],
  intro: [
    { h: 'Lượng từ là gì', t: 'Giữa số và danh từ phải có **lượng từ**, giống “cái, con, quyển” trong tiếng Việt. Tiếng Trung bắt buộc hơn: **一个人**, không nói 一人.' },
    { h: 'Ba lượng từ đầu tiên', t: '**个** ge: dùng chung nhất (人, 朋友, 学生).\n**本** běn: sách, vở.\n**口** kǒu: số người trong nhà (我家有四口人).\nThêm: **只** zhī (mèo, chó), **杯** bēi (cốc nước).' },
    { h: '两 và 二', t: 'Đếm “hai cái” dùng **两** liǎng: 两个人, 两本书. **二** dùng khi đếm số, số thứ tự, số điện thoại.' },
  ],
  words: words(`
家|jiā|nhà, gia đình|gia
有|yǒu|có|hữu
没有|méi you|không có|một hữu
个|gè|cái, người (lượng từ)|cá
本|běn|quyển (lượng từ)|bản
几|jǐ|mấy|kỷ
的|de|của|đích
姐姐|jiě jie|chị gái|tỷ tỷ
弟弟|dì di|em trai|đệ đệ
手机|shǒu jī|điện thoại di động|thủ cơ`),
  dialog: lines(`
David|你家有几口人？|nǐ jiā yǒu jǐ kǒu rén?|Nhà bạn có mấy người?
Lan|我家有四口人：爸爸、妈妈、弟弟和我。|wǒ jiā yǒu sì kǒu rén: bà ba, mā ma, dì di hé wǒ.|Nhà mình có bốn người: bố, mẹ, em trai và mình.
David|你有姐姐吗？|nǐ yǒu jiě jie ma?|Bạn có chị gái không?
Lan|没有。你呢？|méi you. nǐ ne?|Không. Còn bạn?
David|我有两个姐姐。这是我姐姐的手机。|wǒ yǒu liǎng ge jiě jie. zhè shì wǒ jiě jie de shǒu jī.|Mình có hai chị. Đây là điện thoại của chị mình.
Lan|你的书呢？|nǐ de shū ne?|Thế sách của bạn đâu?
David|在家。我有三本汉语书。|zài jiā. wǒ yǒu sān běn hàn yǔ shū.|Ở nhà. Mình có ba quyển sách tiếng Trung.`),
  grammar: [
    { h: 'Người có + 的 + vật', t: 'Người sở hữu đứng **trước**, ngược tiếng Việt: **我的书** = sách của tôi. Với người thân, hay bỏ 的: **我妈妈**, **我家**.', ex: sents(`
我的书|wǒ de shū|sách của tôi
老师的手机|lǎo shī de shǒu jī|điện thoại của thầy
我妈妈很好。|wǒ mā ma hěn hǎo.|Mẹ tôi khỏe.`) },
    { h: 'Số + lượng từ + danh từ', t: 'Ba phần theo đúng thứ tự. Hỏi số lượng ít (dưới 10) dùng **几 + lượng từ**.', ex: sents(`
三本书|sān běn shū|ba quyển sách
两个朋友|liǎng ge péng you|hai người bạn
你有几本书？|nǐ yǒu jǐ běn shū?|Bạn có mấy quyển sách?`) },
    { h: '和: và', t: '**和** hé nối hai danh từ. Không dùng để nối hai câu.', ex: sents(`
爸爸和妈妈|bà ba hé mā ma|bố và mẹ
猫和狗|māo hé gǒu|mèo và chó
我和弟弟是学生。|wǒ hé dì di shì xué sheng.|Tôi và em trai là học sinh.`) },
  ],
  mistakes: ['Nói 书我的 theo thứ tự tiếng Việt: phải là 我的书.', 'Bỏ lượng từ: 三书 sai, 三本书 đúng.', 'Nói 二个人: phải là 两个人.', 'Nói 不有: phải là 没有.'],
  drills: [
    ['“Sách của tôi” là:', ['我的书', '书的我', '书我的', '的我书'], 'Chủ sở hữu + 的 + vật.'],
    ['Lượng từ của sách:', ['本', '口', '只', '杯'], '一本书.'],
    ['“Hai người bạn” là:', ['两个朋友', '二个朋友', '两朋友', '朋友两个'], '两 + 个.'],
    ['Đếm người trong nhà dùng:', ['口', '本', '只', '杯'], '四口人.'],
    ['“Nhà bạn có mấy người?” là:', ['你家有几口人？', '你家有多少本人？', '几口人你家有？', '你家是几口人吗？'], '几 + lượng từ.'],
    ['“Tôi không có chị gái” là:', ['我没有姐姐。', '我不有姐姐。', '我不是姐姐。', '我没姐姐有。'], '没有.'],
    ['“和” nghĩa là:', ['Và', 'Của', 'Cũng', 'Có'], 'Nối hai danh từ.'],
    ['Câu nào đúng?', ['这是老师的书。', '这是书老师的。', '这老师是的书。', '这是的老师书。'], 'Người + 的 + vật.'],
  ],
  listen: sents(`
我家有四口人。|wǒ jiā yǒu sì kǒu rén.|Nhà tôi có bốn người.
你有弟弟吗？|nǐ yǒu dì di ma?|Bạn có em trai không?
我没有姐姐。|wǒ méi you jiě jie.|Tôi không có chị gái.
这是我的手机。|zhè shì wǒ de shǒu jī.|Đây là điện thoại của tôi.
两个朋友|liǎng ge péng you|hai người bạn
三本书|sān běn shū|ba quyển sách
你有几本书？|nǐ yǒu jǐ běn shū?|Bạn có mấy quyển sách?`),
  read: { text: '我家有五口人：爸爸、妈妈、姐姐、弟弟和我。\n爸爸是工人，妈妈是老师。\n姐姐有很多书，弟弟有一只小狗。\n我没有狗，我有一个手机。', py: 'wǒ jiā yǒu wǔ kǒu rén: bà ba, mā ma, jiě jie, dì di hé wǒ. bà ba shì gōng rén, mā ma shì lǎo shī. jiě jie yǒu hěn duō shū, dì di yǒu yì zhī xiǎo gǒu. wǒ méi you gǒu, wǒ yǒu yí ge shǒu jī.', vi: 'Nhà tôi có năm người: bố, mẹ, chị gái, em trai và tôi. Bố là công nhân, mẹ là giáo viên. Chị có nhiều sách, em trai có một con chó nhỏ. Tôi không có chó, tôi có một chiếc điện thoại.', q: [['Nhà có mấy người?', ['5', '4', '6']], ['Mẹ làm nghề gì?', ['Giáo viên', 'Công nhân', 'Sinh viên']], ['Ai có chó nhỏ?', ['Em trai', 'Chị gái', 'Người viết']]] },
  write: answers(`
家|jiā|nhà, gia đình
有|yǒu|có
没有|méi you|không có
本|běn|quyển
几|jǐ|mấy
姐姐|jiě jie|chị gái
弟弟|dì di|em trai
手机|shǒu jī|điện thoại`),
  quiz: [
    ['的 đọc là:', ['de (thanh nhẹ)', 'dě', 'dì (thanh 4)', 'tè']],
    ['“我家” là:', ['Nhà tôi', 'Người nhà', 'Tôi ở nhà', 'Về nhà']],
    ['Lượng từ dùng chung nhất:', ['个', '本', '口', '只']],
    ['“手机” là:', ['Điện thoại di động', 'Bàn tay', 'Máy tính', 'Đồng hồ']],
    ['“几” dùng khi:', ['Hỏi số lượng ít', 'Hỏi giá tiền', 'Hỏi tên', 'Hỏi nơi chốn']],
    ['“一只猫” nghĩa là:', ['Một con mèo', 'Chỉ có mèo', 'Mèo một mình', 'Mèo thứ nhất']],
  ],
  homework: ['Viết 5 câu về gia đình bạn, có 口, 个 và 的.', 'Đếm đồ trên bàn kèm lượng từ.', 'Đưa ảnh gia đình ra, giới thiệu: 这是我的…'],
},
];
