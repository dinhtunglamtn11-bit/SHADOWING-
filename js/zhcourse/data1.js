// Khóa tiếng Trung từ số 0, chương 1: bài 1–5 (pinyin, thanh điệu, biến điệu). Chỉ có dữ liệu.
// Nội dung CHƯA được người bản xứ rà. Sửa nội dung thì chạy lại tests/index.html (t-zhcourse.js).
//
// Pinyin viết TÁCH từng âm tiết (mỗi chữ Hán một âm tiết) để người mới dễ đọc và để app chấm được.
// 一 và 不 ghi theo thanh đọc thật (yí, bú…); hai thanh 3 đi liền vẫn ghi thanh 3 như sách giáo khoa.
//
// sounds:  'âm|chữ Hán để máy đọc mẫu|cách phát âm'
// words:   'chữ|pinyin|nghĩa|Hán Việt'            dialog: 'người nói|câu|pinyin|nghĩa'
// grammar: [{ h, t, ex: 'câu|pinyin|nghĩa' }]
// drills:  [câu hỏi, [đáp án ĐÚNG đứng đầu, sai, sai, sai], lời giải thích]
// listen:  'câu|pinyin|nghĩa'                     write: 'chữ|pinyin|nghĩa|pinyin cũng được (nếu có)'
// quiz:    [câu hỏi, [đáp án ĐÚNG đứng đầu, sai, sai, sai]]
import { sounds, words, lines, sents, answers } from './fmt.js';

export const PART1 = [
{
  id: 'z1', title: 'Pinyin 1: sáu vận mẫu đơn và b p m f · d t n l', lab: 'i-bpmf',
  goals: ['Hiểu chữ Hán, pinyin và thanh điệu khác nhau thế nào', 'Đọc được 6 vận mẫu đơn a o e i u ü', 'Đọc được 8 thanh mẫu đầu và ghép thành âm tiết', 'Phân biệt cặp bật hơi b–p, d–t'],
  intro: [
    { h: 'Tiếng Trung gồm những gì', t: '**Chữ Hán** (汉字 Hàn zì) là chữ viết: mỗi chữ là một âm tiết có nghĩa. Khóa này dùng chữ **giản thể**.\n**Pinyin** (拼音) là cách ghi âm bằng chữ Latinh. Pinyin giúp đọc và gõ, không thay được chữ Hán.\n**Thanh điệu** là độ cao của giọng. Đổi thanh là đổi nghĩa, giống tiếng Việt “ma, má, mả”.' },
    { h: 'Một âm tiết = thanh mẫu + vận mẫu + thanh điệu', t: 'Ví dụ **mǎ** (马, ngựa): thanh mẫu **m**, vận mẫu **a**, thanh **3** (dấu ˇ).\nChữ cái pinyin **không đọc theo kiểu Việt**: b đọc gần “p”, d đọc gần “t”, t đọc gần “th”.' },
    { h: 'Bật hơi hay không bật hơi', t: 'Đặt một tờ giấy mỏng trước miệng.\n**b, d**: giấy gần như không động.\n**p, t**: giấy bay mạnh.\nNgười Trung nghe hai loại này là hai âm khác hẳn nhau.' },
    { h: 'Cách tập mỗi ngày', t: '1. Bấm vào ô âm để nghe mẫu, đọc to theo 3 lần.\n2. Ghi âm ở ô Nói và so với mẫu.\n3. Che nghĩa, nhìn pinyin đọc lại cả bảng.' },
  ],
  sounds: sounds(`
a|啊|a: miệng há to, như “a” tiếng Việt
o|喔|o: môi tròn, gần “ô”, hơi trượt về “ơ”
e|鹅|e: KHÔNG đọc “e” Việt; gần “ơ” nhưng lưỡi lùi sâu
i|衣|i: như “i”, miệng dẹt
u|屋|u: như “u”, môi tròn chu ra
ü|鱼|ü: nói “i” rồi giữ lưỡi, chu môi tròn như “u” (gần “uy”)
b|波|b: như “p” Việt, KHÔNG bật hơi
p|坡|p: bật hơi mạnh
m|摸|m: như “m”
f|佛|f: như “ph”
d|得|d: như “t” Việt, không bật hơi, KHÔNG đọc “đ”
t|特|t: như “th” nhưng hơi mạnh hơn
n|呢|n: như “n”, hơi ra mũi
l|乐|l: như “l”, hơi ra hai bên lưỡi`),
  words: words(`
爸爸|bà ba|bố|ba ba
妈妈|mā ma|mẹ|ma ma
大|dà|to, lớn|đại
米|mǐ|gạo|mễ
马|mǎ|con ngựa|mã
八|bā|số tám|bát
你|nǐ|bạn, anh, chị|nhĩ
他|tā|anh ấy, ông ấy|tha
不|bù|không|bất
女|nǚ|nữ, con gái|nữ`),
  dialog: lines(`
Minh|爸爸？|bà ba?|Bố ạ?
Lan|不，妈妈。|bù, mā ma.|Không, mẹ đây.
Minh|妈妈，马！|mā ma, mǎ!|Mẹ ơi, ngựa!
Lan|大马。|dà mǎ.|Con ngựa to.
Minh|爸爸的马？|bà ba de mǎ?|Ngựa của bố ạ?
Lan|不，他的马。|bù, tā de mǎ.|Không, ngựa của anh ấy.`),
  grammar: [
    { h: 'Câu ngắn nhất: chỉ cần một từ', t: 'Khi đã rõ đang nói chuyện gì, người Trung trả lời rất ngắn: một danh từ hoặc một chữ **不** (không).', ex: sents(`
马。|mǎ.|Ngựa.
不。|bù.|Không.
大马。|dà mǎ.|Ngựa to.`) },
    { h: 'Tính từ đứng trước danh từ', t: 'Ngược với tiếng Việt: **大马** = “to ngựa” = con ngựa to. Với từ một chữ như 大, ghép thẳng vào danh từ.', ex: sents(`
大米|dà mǐ|gạo (nghĩa đen: gạo to)
大马|dà mǎ|ngựa to
大妈|dà mā|bác gái, cô lớn tuổi`) },
  ],
  mistakes: ['Đọc b thành “b” Việt (rung dây thanh): b tiếng Trung giống “p”.', 'Đọc d thành “đ”: d tiếng Trung giống “t”.', 'Đọc e thành “e” như “em”: phải gần “ơ”.', 'Đọc ü thành “u”: 女 nǚ sẽ thành nǔ, nghe sai.'],
  drills: [
    ['Âm nào phải bật hơi?', ['p', 'b', 'd', 'm'], 'p và t bật hơi; b và d không.'],
    ['Chữ d trong pinyin đọc gần âm Việt nào?', ['t', 'đ', 'd', 'th'], 'd = t không bật hơi.'],
    ['Chữ t trong pinyin đọc gần âm Việt nào?', ['th', 't', 'đ', 'tr'], 't bật hơi, gần “th”.'],
    ['Trong âm tiết mǎ, thanh mẫu là gì?', ['m', 'a', 'mǎ', 'ǎ'], 'Thanh mẫu là phụ âm đầu.'],
    ['Âm ü đọc thế nào?', ['Nói “i” rồi chu tròn môi', 'Giống “u”', 'Giống “ư”', 'Giống “i” bình thường'], 'Lưỡi của i, môi của u.'],
    ['Âm e trong pinyin gần với:', ['“ơ”', '“e” trong “em”', '“ê”', '“a”'], 'e tiếng Trung lùi sâu, gần “ơ”.'],
    ['“大马” nghĩa là:', ['Ngựa to', 'Mẹ to', 'Gạo to', 'Ngựa của mẹ'], 'Tính từ đứng trước danh từ.'],
    ['Vì sao phải học thanh điệu?', ['Đổi thanh là đổi nghĩa', 'Để đọc nhanh hơn', 'Chỉ để nghe cho hay', 'Chỉ cần khi hát'], 'mā là mẹ, mǎ là ngựa.'],
  ],
  listen: sents(`
爸|bà|bố
怕|pà|sợ
大|dà|to
他|tā|anh ấy
拿|ná|cầm
拉|lā|kéo
米|mǐ|gạo
皮|pí|da`),
  read: { text: '爸爸的马大，妈妈的马不大。\n他的米不多。', py: 'bà ba de mǎ dà, mā ma de mǎ bú dà. tā de mǐ bù duō.', vi: 'Ngựa của bố to, ngựa của mẹ không to. Gạo của anh ấy không nhiều.', q: [['Ngựa của ai to?', ['Của bố', 'Của mẹ', 'Của anh ấy']], ['Ngựa của mẹ thế nào?', ['Không to', 'Rất to', 'Màu trắng']], ['Cái gì của anh ấy không nhiều?', ['Gạo', 'Ngựa', 'Nước']]] },
  write: answers(`
爸爸|bà ba|bố
妈妈|mā ma|mẹ
大|dà|to, lớn
米|mǐ|gạo
马|mǎ|con ngựa
八|bā|số tám
你|nǐ|bạn`),
  quiz: [
    ['Pinyin dùng để làm gì?', ['Ghi âm đọc của chữ Hán', 'Thay hẳn chữ Hán', 'Ghi nghĩa tiếng Việt', 'Đếm số nét']],
    ['Khóa này dùng loại chữ Hán nào?', ['Giản thể', 'Phồn thể', 'Chữ Nôm', 'Kana']],
    ['Thử tờ giấy: âm nào làm giấy bay?', ['t', 'd', 'b', 'n']],
    ['“女” đọc là:', ['nǚ', 'nǔ', 'nǐ', 'lǚ']],
    ['“Mẹ” là:', ['妈妈', '爸爸', '大马', '大米']],
    ['Một âm tiết tiếng Trung gồm:', ['Thanh mẫu, vận mẫu, thanh điệu', 'Chỉ phụ âm', 'Chỉ nguyên âm', 'Chữ cái và số nét']],
  ],
  homework: ['Đọc to 14 ô âm 3 lượt, lượt cuối không bấm nghe mẫu.', 'Cầm tờ giấy đọc luân phiên b–p, d–t mỗi cặp 10 lần.', 'Sáng mai đọc lại 10 từ mới, che nghĩa.'],
},
{
  id: 'z2', title: 'Pinyin 2: g k h · j q x · zh ch sh r · z c s', lab: 'i-jqx',
  goals: ['Đọc được đủ 21 thanh mẫu', 'Phân biệt ba nhóm dễ nhầm: j q x, zh ch sh r, z c s', 'Nhớ chữ i đọc khác sau zh ch sh r và z c s', 'Đọc được 10 từ mới'],
  intro: [
    { h: 'Ba nhóm âm “xì” khó nhất', t: '**j q x** (mặt lưỡi): đầu lưỡi chạm sau răng dưới, miệng dẹt như đang cười.\n**zh ch sh r** (uốn lưỡi): đầu lưỡi cong lên chạm sau lợi trên.\n**z c s** (đầu lưỡi): lưỡi thẳng, chạm sau răng trên.' },
    { h: 'Chữ i có ba cách đọc', t: 'Sau phụ âm thường: **i** như “i” (jī, mǐ).\nSau **z c s**: đọc gần “ư” (zì nghe như “tsư”).\nSau **zh ch sh r**: đọc gần “ư” nhưng lưỡi vẫn uốn (shì).' },
    { h: 'j q x và chữ u', t: 'Sau j, q, x chỉ có vận mẫu bắt đầu bằng **i** hoặc **ü**. Khi đi với ü, người ta **bỏ hai chấm**: ju, qu, xu vẫn đọc là jü, qü, xü.' },
  ],
  sounds: sounds(`
g|哥|g: như “c / k” Việt, không bật hơi
k|科|k: bật hơi mạnh, gần “kh”
h|喝|h: giữa “h” và “kh”, cọ xát nhẹ ở cuống lưỡi
j|鸡|j: gần “ch” nhưng mặt lưỡi, không bật hơi
q|七|q: như j nhưng bật hơi mạnh
x|西|x: gần “x” Việt, lưỡi phẳng, miệng cười
zh|知|zh: gần “tr” (miền Trung), uốn lưỡi, không bật hơi
ch|吃|ch: như zh nhưng bật hơi
sh|师|sh: gần “s” miền Trung, uốn lưỡi
r|日|r: uốn lưỡi, rung nhẹ, KHÔNG rung đầu lưỡi như “r” Việt
z|字|z: như “ch” nhưng đầu lưỡi sau răng, gần “ts”, không bật hơi
c|次|c: như z nhưng bật hơi; KHÔNG đọc “c/k”
s|四|s: như “x” Việt, đầu lưỡi sau răng`),
  words: words(`
哥哥|gē ge|anh trai|ca ca
课|kè|bài học, tiết học|khóa
喝|hē|uống|hát
鸡|jī|con gà|kê
七|qī|số bảy|thất
西|xī|phía tây|tây
书|shū|sách|thư
吃|chī|ăn|ngật
字|zì|chữ|tự
四|sì|số bốn|tứ`),
  dialog: lines(`
Minh|哥哥，你吃鸡吗？|gē ge, nǐ chī jī ma?|Anh ơi, anh ăn gà không?
Nam|不吃。我喝水。|bù chī. wǒ hē shuǐ.|Không ăn. Anh uống nước.
Minh|你看书吗？|nǐ kàn shū ma?|Anh đọc sách à?
Nam|看。|kàn.|Ừ, đọc.
Minh|几个字？四个？|jǐ ge zì? sì ge?|Mấy chữ? Bốn chữ à?
Nam|七个字。|qī ge zì.|Bảy chữ.`),
  grammar: [
    { h: 'Câu hỏi có – không: thêm 吗', t: 'Thêm **吗** (ma, thanh nhẹ) vào cuối câu kể là thành câu hỏi. Trật tự từ giữ nguyên.', ex: sents(`
你吃。|nǐ chī.|Bạn ăn.
你吃吗？|nǐ chī ma?|Bạn ăn không?
你喝吗？|nǐ hē ma?|Bạn uống không?`) },
    { h: 'Trả lời bằng chính động từ', t: 'Tiếng Trung ít dùng “vâng / không” một mình. Có thì lặp lại động từ, không thì thêm **不** trước động từ.', ex: sents(`
吃。|chī.|Có (ăn).
不吃。|bù chī.|Không (ăn).
不喝。|bù hē.|Không (uống).`) },
  ],
  mistakes: ['Đọc c thành “c / k”: c tiếng Trung là “ts” bật hơi.', 'Đọc j q x giống zh ch sh: j q x miệng dẹt, lưỡi phẳng; zh ch sh cong lưỡi.', 'Đọc zì, shì thành “zi”, “shi”: chữ i ở đây gần “ư”.', 'Đọc qù thành “ku”: q luôn đi với ü hoặc i.'],
  drills: [
    ['Âm nào là âm uốn lưỡi?', ['zh', 'z', 'j', 'g'], 'zh ch sh r uốn lưỡi.'],
    ['Âm nào bật hơi?', ['q', 'j', 'z', 'g'], 'q, c, ch, k, p, t bật hơi.'],
    ['“xu” thực ra đọc là:', ['xü', 'xu', 'su', 'shu'], 'Sau j q x, u là ü bỏ hai chấm.'],
    ['Trong “zì”, chữ i đọc gần:', ['“ư”', '“i”', '“a”', '“ê”'], 'Sau z c s, i đọc gần “ư”.'],
    ['Chữ c trong pinyin đọc gần:', ['“ts” bật hơi', '“k”', '“x”', '“ch” không bật hơi'], 'c = ts bật hơi.'],
    ['Sau j q x là vận mẫu bắt đầu bằng gì?', ['i hoặc ü', 'a hoặc o', 'e hoặc u', 'chữ nào cũng được'], 'Ví dụ jia, xiao; còn jü viết là ju.'],
    ['“你吃吗？” nghĩa là:', ['Bạn ăn không?', 'Bạn ăn gì?', 'Bạn đã ăn.', 'Bạn đừng ăn.'], '吗 tạo câu hỏi có – không.'],
    ['Không muốn uống, trả lời:', ['不喝。', '喝吗。', '不吃。', '喝。'], '不 đứng trước động từ.'],
  ],
  listen: sents(`
鸡|jī|gà
七|qī|bảy
西|xī|phía tây
吃|chī|ăn
书|shū|sách
字|zì|chữ
次|cì|lần
四|sì|bốn
是|shì|là`),
  read: { text: '哥哥喝水，不吃鸡。\n他看书，书很大。', py: 'gē ge hē shuǐ, bù chī jī. tā kàn shū, shū hěn dà.', vi: 'Anh trai uống nước, không ăn gà. Anh ấy đọc sách, quyển sách rất to.', q: [['Anh trai uống gì?', ['Nước', 'Trà', 'Canh']], ['Anh ấy không ăn gì?', ['Gà', 'Cơm', 'Cá']], ['Quyển sách thế nào?', ['Rất to', 'Rất nhỏ', 'Rất mới']]] },
  write: answers(`
哥哥|gē ge|anh trai
喝|hē|uống
吃|chī|ăn
书|shū|sách
字|zì|chữ
四|sì|số bốn
七|qī|số bảy`),
  quiz: [
    ['Có bao nhiêu thanh mẫu trong pinyin (không kể y, w)?', ['21', '6', '26', '36']],
    ['Cặp nào chỉ khác bật hơi?', ['z – c', 'z – zh', 's – sh', 'n – l']],
    ['Cặp nào khác nhau ở chỗ uốn lưỡi?', ['s – sh', 'b – p', 'd – t', 'j – q']],
    ['“书” đọc là:', ['shū', 'sū', 'xū', 'chū']],
    ['“Ăn” là:', ['吃', '喝', '看', '书']],
    ['Đặt 吗 ở đâu để hỏi?', ['Cuối câu', 'Đầu câu', 'Trước động từ', 'Sau chủ ngữ']],
  ],
  homework: ['Đọc lần lượt j–zh–z, q–ch–c, x–sh–s, mỗi hàng 5 lần.', 'Vào Luyện âm → Phát âm làm một lượt cặp z ↔ zh.', 'Đọc to 10 từ mới rồi ghi âm nghe lại.'],
},
{
  id: 'z3', title: 'Pinyin 3: vận mẫu kép, vận mũi và y · w', lab: 'f-ai-ei-ao-ou',
  goals: ['Đọc được vận mẫu kép ai ei ao ou ia ie ua uo üe', 'Phân biệt -n và -ng', 'Biết khi nào viết y, w', 'Đọc được 10 từ mới'],
  intro: [
    { h: 'Vận mẫu kép: trượt từ âm này sang âm kia', t: 'Đọc liền một hơi, âm đầu rõ hơn: **ai** (gần “ai”), **ei** (gần “ây”), **ao** (gần “ao”), **ou** (gần “âu”).\n**ia, ie, ua, uo, üe**: âm sau rõ hơn (uo gần “ua-ô”).' },
    { h: 'Vận mũi: -n và -ng', t: '**-n**: đầu lưỡi chạm lợi trên khi kết thúc (an, en, in).\n**-ng**: cuống lưỡi nâng, miệng không khép (ang, eng, ing, ong).\nTiếng Việt cũng có hai âm này nên rất dễ: an ≈ “an”, ang ≈ “ang”. Riêng **ian** đọc gần “i-en”.' },
    { h: 'y và w', t: 'Âm tiết không có thanh mẫu mà bắt đầu bằng i, u, ü thì viết thêm y hoặc w:\ni → **yi**, ia → **ya**, ie → **ye**, iou → **you**\nu → **wu**, ua → **wa**, uo → **wo**\nü → **yu**, üe → **yue**' },
    { h: 'Ba vần viết tắt', t: '**iou** viết là **iu** (liù), **uei** viết là **ui** (shuǐ), **uen** viết là **un** (lún). Khi đọc vẫn có âm giữa.' },
  ],
  sounds: sounds(`
ai|爱|ai: gần “ai”
ei|诶|ei: gần “ây”
ao|袄|ao: gần “ao”
ou|欧|ou: gần “âu”
an|安|an: gần “an”
en|恩|en: gần “ân”
ang|昂|ang: gần “ang”
eng|灯|eng: gần “âng” (trong chữ 灯 dēng)
ong|东|ong: gần “ung” (trong chữ 东 dōng)
ian|烟|ian: gần “i-en”, KHÔNG đọc “ian”
iu|六|iu: gần “i-âu” (trong chữ 六 liù)
ui|水|ui: gần “uây” (trong chữ 水 shuǐ)
er|二|er: “ơ” rồi cuộn lưỡi`),
  words: words(`
好|hǎo|tốt, khỏe|hảo
水|shuǐ|nước|thủy
朋友|péng you|bạn bè|bằng hữu
猫|māo|con mèo|miêu
狗|gǒu|con chó|cẩu
山|shān|núi|sơn
我|wǒ|tôi|ngã
月|yuè|mặt trăng, tháng|nguyệt
星星|xīng xing|ngôi sao|tinh tinh
牛|niú|con bò, con trâu|ngưu`),
  dialog: lines(`
Lan|你好！|nǐ hǎo!|Chào bạn!
Minh|你好！你有猫吗？|nǐ hǎo! nǐ yǒu māo ma?|Chào bạn! Bạn có mèo không?
Lan|没有。我有狗。|méi you. wǒ yǒu gǒu.|Không. Mình có chó.
Minh|狗好吗？|gǒu hǎo ma?|Con chó ngoan không?
Lan|很好。它是我朋友。|hěn hǎo. tā shì wǒ péng you.|Rất ngoan. Nó là bạn mình.
Minh|我有一只猫。|wǒ yǒu yì zhī māo.|Mình có một con mèo.`),
  grammar: [
    { h: '有 (có) và 没有 (không có)', t: '**有** yǒu = có. Phủ định của 有 là **没有** méi you, **không** nói 不有.', ex: sents(`
我有猫。|wǒ yǒu māo.|Tôi có mèo.
我没有狗。|wǒ méi you gǒu.|Tôi không có chó.
你有书吗？|nǐ yǒu shū ma?|Bạn có sách không?`) },
    { h: '很 + tính từ', t: 'Khi nói “cái gì thế nào”, tiếng Trung thường đặt **很** (rất) trước tính từ và **không dùng 是**. 很 lúc này đôi khi chỉ để câu nghe trọn vẹn.', ex: sents(`
我很好。|wǒ hěn hǎo.|Tôi khỏe.
山很大。|shān hěn dà.|Núi (rất) to.
水很好。|shuǐ hěn hǎo.|Nước tốt.`) },
  ],
  mistakes: ['Đọc ian thành “i-an”: phải gần “i-en”.', 'Đọc ou thành “ô-u” rời nhau: đọc liền như “âu”.', 'Đọc shuǐ thành “shui” bỏ âm giữa: phải có “uây”.', 'Nói 不有: phủ định của 有 luôn là 没有.'],
  drills: [
    ['“i” đứng một mình viết là:', ['yi', 'i', 'wi', 'ii'], 'Không thanh mẫu thì thêm y.'],
    ['“uo” không có thanh mẫu viết là:', ['wo', 'uo', 'yo', 'vo'], 'u → w.'],
    ['“iu” là viết tắt của:', ['iou', 'iu', 'ieu', 'iau'], 'liù có âm giữa “o”.'],
    ['“ui” là viết tắt của:', ['uei', 'uai', 'ui', 'uoi'], 'shuǐ đọc có “uây”.'],
    ['Vần nào kết thúc bằng -ng?', ['ang', 'an', 'en', 'in'], 'Cuống lưỡi nâng lên.'],
    ['“ian” đọc gần:', ['i-en', 'i-an', 'i-ơn', 'i-ăng'], 'a trong ian thành e.'],
    ['“Tôi không có chó” là:', ['我没有狗。', '我不有狗。', '我不狗。', '我没狗有。'], '没有 là phủ định của 有.'],
    ['“Tôi khỏe” là:', ['我很好。', '我是好。', '我有好。', '我吗好。'], 'Tính từ không cần 是.'],
  ],
  listen: sents(`
好|hǎo|tốt
猫|māo|mèo
狗|gǒu|chó
山|shān|núi
水|shuǐ|nước
六|liù|sáu
月|yuè|trăng, tháng
灯|dēng|đèn
我|wǒ|tôi`),
  read: { text: '我有一个朋友。\n他有猫，没有狗。\n他的猫很好。', py: 'wǒ yǒu yí ge péng you. tā yǒu māo, méi you gǒu. tā de māo hěn hǎo.', vi: 'Tôi có một người bạn. Bạn ấy có mèo, không có chó. Con mèo của bạn ấy rất ngoan.', q: [['Người bạn có con gì?', ['Mèo', 'Chó', 'Ngựa']], ['Người bạn không có con gì?', ['Chó', 'Mèo', 'Bò']], ['Con mèo thế nào?', ['Rất ngoan', 'Rất to', 'Không ngoan']]] },
  write: answers(`
好|hǎo|tốt, khỏe
水|shuǐ|nước
朋友|péng you|bạn bè
猫|māo|con mèo
狗|gǒu|con chó
山|shān|núi
我|wǒ|tôi`),
  quiz: [
    ['“我” đọc là:', ['wǒ', 'uǒ', 'ngǒ', 'wǔ']],
    ['“Bạn bè” là:', ['朋友', '星星', '爸爸', '哥哥']],
    ['Vần nào KHÔNG kết thúc bằng âm mũi?', ['ao', 'an', 'ang', 'ong']],
    ['“没有” nghĩa là:', ['Không có', 'Không phải', 'Có', 'Đừng']],
    ['“yue” là vận mẫu nào?', ['üe', 'ue', 'ie', 'uo']],
    ['Câu nào đúng?', ['山很大。', '山是很大。', '山很是大。', '很山大。']],
  ],
  homework: ['Đọc các cặp an–ang, en–eng, in–ing mỗi cặp 5 lần.', 'Chỉ vào đồ vật hoặc con vật quanh nhà, nói “我有…” hoặc “我没有…”.', 'Ghi âm đoạn đọc hiểu và nghe lại.'],
},
{
  id: 'z4', title: 'Bốn thanh điệu và thanh nhẹ', lab: 't-four',
  goals: ['Đọc đúng bốn thanh và thanh nhẹ', 'Nghe phân biệt 妈 麻 马 骂', 'Đặt dấu thanh đúng chữ cái', 'Đọc được 10 từ mới'],
  intro: [
    { h: 'Bốn thanh (vẽ theo thang cao 1–5)', t: '**Thanh 1** ā: cao và ngang (5→5). Gần như đọc không dấu nhưng cao hơn.\n**Thanh 2** á: đi lên (3→5). Gần dấu sắc.\n**Thanh 3** ǎ: xuống thấp rồi hơi lên (2→1→4). Gần dấu hỏi giọng Bắc.\n**Thanh 4** à: rơi mạnh từ cao xuống (5→1). Ngắn, dứt khoát.' },
    { h: 'Thanh nhẹ', t: 'Âm không có dấu (ma, de, ge…) đọc **ngắn và nhẹ**, độ cao tùy âm đứng trước. Ví dụ 妈妈 mā ma: âm sau rất nhẹ.' },
    { h: 'Dấu thanh đặt ở đâu', t: '1. Có **a** hoặc **e** thì đặt ở đó (hǎo, xiè).\n2. Vần **ou** đặt ở o (gǒu).\n3. Còn lại đặt ở nguyên âm **cuối** (liù, shuǐ).' },
    { h: 'Mẹo cho người Việt', t: 'Thanh 4 không phải dấu huyền: huyền thấp và êm, thanh 4 bắt đầu **rất cao** rồi đổ xuống như ra lệnh “Đi!”.\nThanh 1 phải giữ cao đến hết âm.' },
  ],
  sounds: sounds(`
mā|妈|Thanh 1: cao, ngang. 妈 = mẹ
má|麻|Thanh 2: đi lên. 麻 = gai, tê
mǎ|马|Thanh 3: thấp xuống rồi lên. 马 = ngựa
mà|骂|Thanh 4: rơi mạnh. 骂 = mắng
ma|吗|Thanh nhẹ: ngắn, nhẹ. 吗 = … không?`),
  words: words(`
天|tiān|trời, ngày|thiên
人|rén|người|nhân
手|shǒu|bàn tay|thủ
看|kàn|nhìn, xem, đọc|khán
汤|tāng|canh|thang
糖|táng|đường, kẹo|đường
买|mǎi|mua|mãi
卖|mài|bán|mại
问|wèn|hỏi|vấn
耳朵|ěr duo|cái tai|nhĩ đóa`),
  dialog: lines(`
Minh|你买汤吗？|nǐ mǎi tāng ma?|Bạn mua canh à?
Lan|不，我买糖。|bù, wǒ mǎi táng.|Không, mình mua kẹo.
Minh|他卖糖吗？|tā mài táng ma?|Anh ấy bán kẹo à?
Lan|卖。你问他。|mài. nǐ wèn tā.|Có bán. Bạn hỏi anh ấy đi.
Minh|你看，天很好。|nǐ kàn, tiān hěn hǎo.|Bạn xem, trời đẹp quá.
Lan|天很好，人很多。|tiān hěn hǎo, rén hěn duō.|Trời đẹp, người đông.`),
  grammar: [
    { h: 'Chủ ngữ + động từ + tân ngữ', t: 'Trật tự câu giống tiếng Việt: **ai – làm gì – cái gì**.', ex: sents(`
我买糖。|wǒ mǎi táng.|Tôi mua kẹo.
他卖汤。|tā mài tāng.|Anh ấy bán canh.
你看书。|nǐ kàn shū.|Bạn đọc sách.`) },
    { h: '很多: nhiều', t: '**多** duō = nhiều. Nói “người đông” là **人很多**, đặt 很多 sau danh từ; cũng có thể nói **很多人** (nhiều người).', ex: sents(`
人很多。|rén hěn duō.|Người đông.
很多人。|hěn duō rén.|Nhiều người.
我有很多书。|wǒ yǒu hěn duō shū.|Tôi có nhiều sách.`) },
  ],
  mistakes: ['Đọc thanh 4 như dấu huyền: phải bắt đầu cao rồi rơi.', 'Đọc thanh 1 quá thấp, thành thanh ngang trầm.', 'Đọc thanh nhẹ rõ như thanh 1: phải ngắn hẳn lại.', 'Lẫn 买 mǎi (mua) với 卖 mài (bán): sai thanh là ngược nghĩa.'],
  drills: [
    ['Thanh nào “cao và ngang”?', ['Thanh 1', 'Thanh 2', 'Thanh 3', 'Thanh 4'], 'ā là thanh 1.'],
    ['Thanh nào “rơi mạnh từ cao xuống”?', ['Thanh 4', 'Thanh 1', 'Thanh 2', 'Thanh 3'], 'à là thanh 4.'],
    ['“Mua” là:', ['mǎi', 'mài', 'mái', 'māi'], '买 mǎi mua, 卖 mài bán.'],
    ['“汤” (canh) đọc là:', ['tāng', 'táng', 'tǎng', 'tàng'], '汤 thanh 1, 糖 thanh 2.'],
    ['Âm “hao” thanh 3 viết đúng là:', ['hǎo', 'haǒ', 'ȟao', 'hao3̌'], 'Có a thì đặt dấu ở a.'],
    ['Âm “liu” thanh 4 viết đúng là:', ['liù', 'lìu', 'l̀iu', 'liu`'], 'iu: đặt ở chữ cuối.'],
    ['Âm thứ hai của 妈妈 đọc thế nào?', ['Thanh nhẹ', 'Thanh 1', 'Thanh 4', 'Thanh 2'], 'mā ma.'],
    ['“很多人” nghĩa là:', ['Nhiều người', 'Người rất to', 'Một người', 'Không có người'], '很多 = nhiều.'],
  ],
  listen: sents(`
妈|mā|mẹ
麻|má|gai, tê
马|mǎ|ngựa
骂|mà|mắng
汤|tāng|canh
糖|táng|đường, kẹo
买|mǎi|mua
卖|mài|bán
问|wèn|hỏi`),
  read: { text: '天很好，人很多。\n妈妈买汤，爸爸买糖。\n我不买，我看。', py: 'tiān hěn hǎo, rén hěn duō. mā ma mǎi tāng, bà ba mǎi táng. wǒ bù mǎi, wǒ kàn.', vi: 'Trời đẹp, người đông. Mẹ mua canh, bố mua kẹo. Tôi không mua, tôi xem.', q: [['Mẹ mua gì?', ['Canh', 'Kẹo', 'Sách']], ['Bố mua gì?', ['Kẹo', 'Canh', 'Cá']], ['Người viết làm gì?', ['Chỉ xem, không mua', 'Bán kẹo', 'Mua canh']]] },
  write: answers(`
天|tiān|trời, ngày
人|rén|người
手|shǒu|bàn tay
看|kàn|xem, nhìn
买|mǎi|mua
卖|mài|bán
问|wèn|hỏi`),
  quiz: [
    ['Tiếng Trung phổ thông có mấy thanh chính?', ['4 thanh và thanh nhẹ', '6 thanh', '3 thanh', 'Không có thanh']],
    ['“马” đọc là:', ['mǎ', 'mā', 'mà', 'má']],
    ['“卖” nghĩa là:', ['Bán', 'Mua', 'Hỏi', 'Mắng']],
    ['Vần ou đặt dấu ở đâu?', ['Chữ o', 'Chữ u', 'Cả hai', 'Trên phụ âm']],
    ['Thanh 2 đi thế nào?', ['Đi lên', 'Đi ngang', 'Đi xuống', 'Đứt quãng']],
    ['“Tay” là:', ['手', '书', '水', '人']],
  ],
  homework: ['Đọc mā má mǎ mà 10 lượt, tay vẽ đường cao độ trong không khí.', 'Ghi âm 买 và 卖, nghe lại xem có phân biệt được không.', 'Vào Luyện âm → Phát âm làm bài “Bốn thanh điệu”.'],
},
{
  id: 'z5', title: 'Biến điệu và quy tắc viết pinyin', lab: 't-sandhi',
  goals: ['Đọc đúng hai thanh 3 đi liền', 'Đổi thanh của 不 và 一 đúng lúc', 'Nhớ quy tắc viết pinyin', 'Đọc được 10 từ mới'],
  intro: [
    { h: 'Hai thanh 3 đi liền', t: 'Thanh 3 thứ nhất đọc thành **thanh 2**: 你好 viết **nǐ hǎo**, đọc **ní hǎo**. Chữ viết pinyin vẫn giữ dấu thanh 3.' },
    { h: 'Nửa thanh 3', t: 'Thanh 3 đứng trước thanh 1, 2, 4 hoặc thanh nhẹ chỉ đọc **phần thấp**, không nhấc lên: 很多 hěn duō.' },
    { h: '不 bù đổi thanh', t: 'Trước **thanh 4**, 不 đọc **bú**: 不是 bú shì, 不对 bú duì.\nTrước thanh 1, 2, 3 vẫn đọc bù: 不吃 bù chī, 不好 bù hǎo.' },
    { h: '一 yī đổi thanh', t: 'Đếm số hoặc đứng cuối: **yī**.\nTrước thanh 4: **yí** (一个 yí ge, vì 个 vốn là gè).\nTrước thanh 1, 2, 3: **yì** (一天 yì tiān, 一起 yì qǐ).' },
    { h: 'Viết pinyin', t: 'Viết chuẩn thì **viết liền theo từ** (nǐhǎo, péngyou) và viết hoa tên riêng (Yuènán). Trong khóa này app tách từng âm tiết cho dễ đọc; ở ô Viết bạn gõ liền hay tách đều được.\nGõ pinyin có số thanh: **ni3 hao3** (thanh nhẹ không cần số, chữ ü gõ **v**).' },
  ],
  words: words(`
很好|hěn hǎo|rất tốt|ngận hảo
可以|kě yǐ|được, có thể|khả dĩ
水果|shuǐ guǒ|hoa quả|thủy quả
不是|bú shì|không phải|bất thị
不对|bú duì|không đúng|bất đối
一个|yí ge|một cái|nhất cá
一起|yì qǐ|cùng nhau|nhất khởi
一天|yì tiān|một ngày|nhất thiên
喜欢|xǐ huan|thích|hỷ hoan
东西|dōng xi|đồ vật|đông tây`),
  dialog: lines(`
Lan|你喜欢水果吗？|nǐ xǐ huan shuǐ guǒ ma?|Bạn thích hoa quả không?
Minh|很喜欢。|hěn xǐ huan.|Rất thích.
Lan|我们一起买，可以吗？|wǒ men yì qǐ mǎi, kě yǐ ma?|Chúng mình cùng mua được không?
Minh|可以。这个东西是水果吗？|kě yǐ. zhè ge dōng xi shì shuǐ guǒ ma?|Được. Cái này có phải hoa quả không?
Lan|不是。|bú shì.|Không phải.
Minh|不是水果？我不买。|bú shì shuǐ guǒ? wǒ bù mǎi.|Không phải hoa quả à? Mình không mua.`),
  grammar: [
    { h: '可以吗？ xin phép', t: 'Đặt **，可以吗？** sau một câu đề nghị để hỏi “được không?”. Đồng ý: **可以**. Không: **不可以** bù kě yǐ.', ex: sents(`
我看看，可以吗？|wǒ kàn kan, kě yǐ ma?|Tôi xem chút được không?
可以。|kě yǐ.|Được.
不可以。|bù kě yǐ.|Không được.`) },
    { h: '一起 + động từ', t: '**一起** đứng **trước** động từ, sau chủ ngữ: chúng ta cùng làm gì.', ex: sents(`
我们一起吃。|wǒ men yì qǐ chī.|Chúng mình cùng ăn.
我们一起看书。|wǒ men yì qǐ kàn shū.|Chúng mình cùng đọc sách.
他和我一起买水果。|tā hé wǒ yì qǐ mǎi shuǐ guǒ.|Anh ấy cùng tôi mua hoa quả.`) },
  ],
  mistakes: ['Đọc 你好 đủ hai thanh 3, nghe rất nặng.', 'Đọc 不是 là “bù shì”: phải là bú shì.', 'Đặt 一起 sau động từ như tiếng Việt: phải nói 一起吃, không nói 吃一起.', 'Tưởng 东西 là “đông tây”: đọc dōng xi (xi nhẹ) thì nghĩa là đồ vật.'],
  drills: [
    ['你好 đọc thật là:', ['ní hǎo', 'nǐ hǎo', 'nī hǎo', 'nì háo'], 'Hai thanh 3: âm đầu thành thanh 2.'],
    ['不 trước 是 (shì) đọc là:', ['bú', 'bù', 'bǔ', 'bū'], 'Trước thanh 4 thì bú.'],
    ['不 trước 吃 (chī) đọc là:', ['bù', 'bú', 'bǔ', 'bu'], 'Trước thanh 1 vẫn bù.'],
    ['一 trong 一天 đọc là:', ['yì', 'yī', 'yí', 'yǐ'], 'Trước thanh 1 thì yì.'],
    ['一 trong 一个 đọc là:', ['yí', 'yì', 'yī', 'yǐ'], '个 gốc thanh 4 nên đọc yí.'],
    ['Đếm “một, hai, ba”, 一 đọc là:', ['yī', 'yí', 'yì', 'yǐ'], 'Đếm số giữ thanh 1.'],
    ['Gõ pinyin số thanh cho 女 là:', ['nv3', 'nu3', 'nu4', 'ni3'], 'ü gõ bằng v.'],
    ['“Chúng mình cùng ăn” là:', ['我们一起吃。', '我们吃一起。', '一起我们吃。', '我们吃都一起。'], '一起 đứng trước động từ.'],
  ],
  listen: sents(`
很好|hěn hǎo|rất tốt
可以|kě yǐ|được
不是|bú shì|không phải
不对|bú duì|không đúng
一个|yí ge|một cái
一起|yì qǐ|cùng nhau
水果|shuǐ guǒ|hoa quả
喜欢|xǐ huan|thích`),
  read: { text: '我很喜欢水果。\n一天，我和朋友一起买水果。\n水果很好，东西不贵。', py: 'wǒ hěn xǐ huan shuǐ guǒ. yì tiān, wǒ hé péng you yì qǐ mǎi shuǐ guǒ. shuǐ guǒ hěn hǎo, dōng xi bú guì.', vi: 'Tôi rất thích hoa quả. Một hôm, tôi cùng bạn đi mua hoa quả. Hoa quả rất ngon, đồ không đắt.', q: [['Người viết thích gì?', ['Hoa quả', 'Canh', 'Sách']], ['Đi mua cùng ai?', ['Bạn', 'Mẹ', 'Anh trai']], ['Giá cả thế nào?', ['Không đắt', 'Rất đắt', 'Không nói đến']]] },
  write: answers(`
很好|hěn hǎo|rất tốt
可以|kě yǐ|được, có thể
水果|shuǐ guǒ|hoa quả
不是|bú shì|không phải|bù shì
一个|yí ge|một cái|yī ge
一起|yì qǐ|cùng nhau|yī qǐ
喜欢|xǐ huan|thích`),
  quiz: [
    ['可以 đọc thật là:', ['ké yǐ', 'kě yǐ', 'kè yí', 'kē yī']],
    ['“不对” đọc là:', ['bú duì', 'bù duì', 'bǔ duì', 'bū duì']],
    ['“Đồ vật” là:', ['东西', '一起', '水果', '朋友']],
    ['Nhóm nào viết dấu thanh 3 nhưng đọc khác?', ['你好', '天天', '妈妈', '不吃']],
    ['“Thích” là:', ['喜欢', '可以', '很好', '看']],
    ['Tên riêng trong pinyin viết thế nào?', ['Viết hoa chữ đầu', 'Viết thường hết', 'Viết hoa hết', 'Không viết dấu']],
  ],
  homework: ['Đọc 你好, 很好, 可以, 水果 mỗi từ 5 lần cho quen ní hǎo.', 'Tự nói 5 câu “我喜欢…”.', 'Vào Luyện âm → Phát âm làm bài biến điệu thanh 3 và 一 / 不.'],
},
];
