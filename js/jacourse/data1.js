// Khóa tiếng Nhật từ số 0, chương 1: bài 1–5 (hiragana và quy tắc đọc). Chỉ có dữ liệu.
// Nội dung CHƯA được người bản xứ rà. Sửa nội dung thì chạy lại tests/index.html (t-jacourse.js kiểm tra
// cấu trúc, và bài 1–7 chỉ được dùng chữ kana đã học).
//
// intro:   các đoạn bài giảng { h, t } (**đậm**, xuống dòng)
// letters: 'chữ|phiên âm|cách nhớ'
// words:   'kana|phiên âm|nghĩa'        dialog: 'người nói|câu|phiên âm|nghĩa'
// grammar: [{ h, t, ex: 'câu|phiên âm|nghĩa' }]
// drills:  [câu hỏi, [đáp án ĐÚNG đứng đầu, sai, sai, sai], lời giải thích]
// listen:  'câu|phiên âm|nghĩa'          write: 'kana|nghĩa' (gõ theo nghĩa)
// quiz:    [câu hỏi, [đáp án ĐÚNG đứng đầu, sai, sai, sai]]
import { letters, words, lines, sents, answers } from './fmt.js';

export const PART1 = [
{
  id: 'j1', title: 'Hiragana: hàng あ và か', lab: { mode: 'abc', abc: 'table', lg: 'hb' },
  goals: ['Hiểu tiếng Nhật viết bằng những loại chữ nào', 'Đọc và viết được 10 chữ あいうえお かきくけこ', 'Đọc được 10 từ đầu tiên, trả lời “vâng / không”'],
  intro: [
    { h: 'Ba loại chữ của tiếng Nhật', t: '**Hiragana** (ひらがな): chữ nét mềm, dùng cho từ thuần Nhật và ngữ pháp. Học đầu tiên.\n**Katakana** (カタカナ): chữ nét cứng, dùng cho từ mượn (cà phê, taxi…) và tên nước ngoài. Học ở bài 6–7.\n**Kanji** (漢字): chữ Hán, học dần từ sau chương 1.\nHiragana và katakana mỗi bộ có 46 chữ cơ bản, mỗi chữ ghi một âm, đọc thế nào viết thế ấy.' },
    { h: 'Năm nguyên âm', t: 'Mọi âm tiếng Nhật đều xoay quanh 5 nguyên âm: **a i u e o**, đúng theo thứ tự đó trong bảng chữ.\na: như “a”. i: như “i”. u: gần “ư”, **không chu môi**. e: giữa “ê” và “e”. o: như “ô”.' },
    { h: 'Cách học chữ mỗi ngày', t: '1. Bấm vào chữ để nghe, đọc to theo 3 lần.\n2. Đọc câu “cách nhớ” và hình dung.\n3. Viết mỗi chữ ít nhất 5 lần: nét trên trước dưới sau, trái trước phải sau, ngang trước sổ sau.\n4. Che phiên âm, tự đọc lại cả hàng.' },
  ],
  letters: letters(`
あ|a|Chữ thập xuyên qua một vòng xoắn: miệng há to “a!”
い|i|Hai nét đứng như hai chữ i viết cạnh nhau
う|u|Một chấm trên cái lưng cong, như người cúi xuống “ư…”
え|e|Chấm trên đầu, dưới là người đang bước đi
お|o|Giống あ nhưng có thêm một chấm bay ra bên phải
か|ka|Lưỡi dao (ka) cắt, mảnh vụn là chấm bên phải
き|ki|Hình chìa khóa (key → ki)
く|ku|Cái mỏ chim đang kêu “cu cu”
け|ke|Một cột rào và một cái cây bên cạnh
こ|ko|Hai nét ngang như hai con cá (cá koi)`),
  words: words(`
あい|ai|tình yêu
いえ|ie|ngôi nhà
うえ|ue|phía trên
あお|ao|màu xanh lam
あか|aka|màu đỏ
えき|eki|nhà ga
かお|kao|khuôn mặt
いけ|ike|cái ao
こえ|koe|giọng nói
かき|kaki|quả hồng`),
  dialog: lines(`
Mai|えき？|eki?|Nhà ga à?
Ken|いいえ、いけ。|iie, ike.|Không, cái ao.
Mai|いけ？|ike?|Cái ao?
Ken|ええ、いけ。|ee, ike.|Ừ, cái ao.
Mai|おおきい いけ！|ookii ike!|Cái ao to quá!`),
  grammar: [
    { h: 'Mỗi chữ là một nhịp', t: 'Tiếng Nhật đọc đều theo **nhịp** (mora): mỗi chữ kana dài đúng một nhịp. Hãy vỗ tay mỗi chữ một cái.\nHai nguyên âm giống nhau đứng cạnh nhau thì đọc kéo dài hai nhịp: いい (tốt) dài gấp đôi い (dạ dày).', ex: sents(`
いえ|i-e|ngôi nhà (2 nhịp)
いいえ|i-i-e|không (3 nhịp)
ええ|e-e|vâng, ừ (2 nhịp)`) },
    { h: 'Hỏi bằng cách lên giọng', t: 'Trong lời nói thân mật, chỉ cần **lên giọng ở cuối** là thành câu hỏi. Trả lời bằng **ええ** (ừ) hoặc **いいえ** (không).', ex: sents(`
いえ？|ie?|Nhà à?
ええ、いえ。|ee, ie.|Ừ, nhà.
いいえ、えき。|iie, eki.|Không, nhà ga.`) },
  ],
  mistakes: ['Đọc う thành “u” chu môi kiểu tiếng Việt: hãy để môi thả lỏng.', 'Đọc いいえ quá nhanh thành いえ: “không” thành “ngôi nhà”.', 'Thêm thanh điệu tiếng Việt vào từng chữ: tiếng Nhật chỉ lên xuống nhẹ.'],
  drills: [
    ['Chữ nào đọc là “u”?', ['う', 'え', 'お', 'い'], 'う là một chấm trên lưng cong.'],
    ['Chữ nào đọc là “ki”?', ['き', 'け', 'か', 'こ'], 'き giống chìa khóa (key).'],
    ['“あお” là màu gì?', ['Xanh lam', 'Đỏ', 'Trắng', 'Đen'], 'あお = xanh lam, あか = đỏ.'],
    ['Điền chữ còn thiếu: え＿ (nhà ga)', ['き', 'け', 'く', 'こ'], 'えき = nhà ga.'],
    ['Người ta hỏi “いけ？” và đó đúng là cái ao. Bạn đáp:', ['ええ、いけ。', 'いいえ、いけ。', 'いいえ、えき。', 'ええ、いえ。'], 'ええ = đúng rồi, いいえ = không phải.'],
    ['Từ nào có 3 nhịp?', ['いいえ', 'いけ', 'こえ', 'あい'], 'い-い-え là ba nhịp.'],
    ['Phân biệt: chữ nào là “o”, không phải “a”?', ['お', 'あ', 'め', 'ぬ'], 'お có chấm bay ra bên phải.'],
    ['“かお” nghĩa là gì?', ['Khuôn mặt', 'Giọng nói', 'Quả hồng', 'Phía trên'], 'かお = mặt.'],
  ],
  listen: sents(`
いい|ii|tốt, được
いく|iku|đi
かく|kaku|viết
きく|kiku|nghe
ここ|koko|chỗ này
おおきい|ookii|to, lớn`),
  read: { text: 'あかい かき。\nあおい いけ。\nおおきい えき。', rom: 'akai kaki. aoi ike. ookii eki.', vi: 'Quả hồng đỏ. Cái ao xanh. Nhà ga to.', q: [['Quả hồng màu gì?', ['Đỏ', 'Xanh', 'Vàng']], ['Cái gì màu xanh?', ['Cái ao', 'Quả hồng', 'Khuôn mặt']], ['Nhà ga thế nào?', ['To', 'Đỏ', 'Ở trên']]] },
  write: answers(`
いえ|ngôi nhà
あか|màu đỏ
えき|nhà ga
こえ|giọng nói
いけ|cái ao
かお|khuôn mặt
うえ|phía trên`),
  quiz: [
    ['Bộ chữ nào dùng cho từ mượn nước ngoài?', ['Katakana', 'Hiragana', 'Kanji', 'Romaji']],
    ['Thứ tự 5 nguyên âm trong bảng chữ là gì?', ['a i u e o', 'a e i o u', 'a o u e i', 'i e a o u']],
    ['Âm う đọc thế nào?', ['Gần “ư”, không chu môi', '“u” chu môi tròn', 'Giống “ô”', 'Giống “uy”']],
    ['Mỗi chữ kana đọc dài bao nhiêu?', ['Một nhịp', 'Nửa nhịp', 'Hai nhịp', 'Tùy chữ']],
    ['“Không” nói là gì?', ['いいえ', 'ええ', 'いえ', 'うえ']],
    ['Muốn biến lời nói thân mật thành câu hỏi, ta làm gì?', ['Lên giọng cuối câu', 'Thêm あ vào đầu', 'Đảo chữ', 'Đọc kéo dài']],
  ],
  homework: ['Viết bảng あ–こ ra giấy 5 lượt, không nhìn mẫu ở lượt cuối.', 'Tìm trong nhà một vật màu あか và một vật màu あお, đọc to tên màu.', 'Sáng mai ôn lại: che phiên âm, đọc 10 chữ trong 15 giây.'],
},
{
  id: 'j2', title: 'Hiragana: hàng さ và た', lab: { mode: 'abc', abc: 'table', lg: 'hb' },
  goals: ['Đọc và viết thêm 10 chữ さしすせそ たちつてと', 'Nhớ ba cách đọc khác quy luật: し, ち, つ', 'Khen ngon, kêu nóng bằng tính từ đuôi い'],
  intro: [
    { h: 'Ba chữ đọc khác quy luật', t: 'Đáng lẽ là “si, ti, tu” nhưng tiếng Nhật đọc:\n**し = shi**: gần “si” trong tiếng Việt, môi hơi tròn, hơi thổi mạnh.\n**ち = chi**: gần “chi”.\n**つ = tsu**: chạm lưỡi như “t” rồi xì “s”, miệng ở tư thế “ư”. Không đọc thành “su” hay “chư”.' },
    { h: 'Âm câm lướt', t: 'Chữ う và い đi sau phụ âm xì thường bị nuốt nhẹ: **すき** (thích) nghe như “s’ki”, **した** (dưới) nghe như “sh’ta”. Vẫn tính đủ một nhịp.' },
  ],
  letters: letters(`
さ|sa|Giống き bớt một nét ngang: con cá sa-ba quẫy đuôi
し|shi|Cái lưỡi câu thả xuống: “suỵt, shhh”
す|su|Cây thánh giá có một vòng xoắn (xoắn như sợi mì su)
せ|se|Cái miệng cười hở răng
そ|so|Đường zíc zắc một nét như đường khâu
た|ta|Trông như chữ t và chữ a viết liền
ち|chi|Số 5 bị nghiêng; ngược với さ
つ|tsu|Con sóng lớn (tsunami)
て|te|Bàn tay (て) xòe ra, giống chữ T
と|to|Cái gai đâm vào ngón chân (toe)`),
  words: words(`
すし|sushi|món sushi
さけ|sake|rượu sake; cá hồi
しお|shio|muối
せかい|sekai|thế giới
そと|soto|bên ngoài
たこ|tako|bạch tuộc
ちち|chichi|bố (của mình)
つくえ|tsukue|cái bàn
て|te|bàn tay
とけい|tokei|đồng hồ`),
  dialog: lines(`
Ken|すし、おいしい？|sushi, oishii?|Sushi ngon không?
Mai|ええ、おいしい！|ee, oishii!|Ừ, ngon!
Ken|さけ、あつい？|sake, atsui?|Rượu nóng không?
Mai|いいえ。すしと さけ、すき？|iie. sushi to sake, suki?|Không. Cậu thích sushi với sake à?
Ken|すき、すき！|suki, suki!|Thích, thích lắm!`),
  grammar: [
    { h: 'Tính từ đuôi い đứng được một mình', t: 'Các tính từ như **おいしい** (ngon), **あつい** (nóng), **たかい** (đắt, cao) kết thúc bằng い. Trong lời nói thân mật, một mình tính từ đã là một câu. Đặt trước danh từ thì bổ nghĩa cho danh từ, ngược thứ tự tiếng Việt.', ex: sents(`
おいしい！|oishii!|Ngon quá!
あつい さけ|atsui sake|rượu nóng
たかい とけい|takai tokei|đồng hồ đắt tiền`) },
    { h: 'と nghĩa là “và” khi nối danh từ', t: '**A と B** = A và B. Chỉ dùng để nối danh từ, không nối câu.', ex: sents(`
すしと さけ|sushi to sake|sushi và sake
つくえと いす|tsukue to isu|bàn và ghế`) },
  ],
  mistakes: ['Đọc つ thành “su” hoặc “chu”: hãy bật lưỡi “t” trước rồi mới xì.', 'Viết nhầm さ và ち: bụng chữ さ phình sang trái, bụng chữ ち phình sang phải như số 5.', 'Đặt tính từ sau danh từ như tiếng Việt: phải là あつい さけ.'],
  drills: [
    ['Chữ nào đọc là “tsu”?', ['つ', 'し', 'ち', 'す'], 'つ hình con sóng.'],
    ['Chữ nào đọc là “shi”?', ['し', 'つ', 'そ', 'と'], 'し hình lưỡi câu.'],
    ['さ hay ち: chữ nào đọc “sa”?', ['さ', 'ち', 'き', 'た'], 'さ = sa, ち = chi.'],
    ['“Đồng hồ đắt tiền” nói thế nào?', ['たかい とけい', 'とけい たかい', 'あつい とけい', 'たかい つくえ'], 'Tính từ đứng trước danh từ.'],
    ['“Sushi và sake” là:', ['すしと さけ', 'すし さけと', 'すしの さけ', 'さけと そと'], 'と đặt giữa hai danh từ.'],
    ['“おいしい” nghĩa là gì?', ['Ngon', 'Nóng', 'Đắt', 'To'], 'おいしい = ngon.'],
    ['Điền chữ: つ＿え (cái bàn)', ['く', 'き', 'け', 'こ'], 'つくえ = bàn.'],
    ['“そと” nghĩa là gì?', ['Bên ngoài', 'Phía trên', 'Bên trong', 'Thế giới'], 'そと = ngoài.'],
  ],
  listen: sents(`
あさ|asa|buổi sáng
あした|ashita|ngày mai
すき|suki|thích
ちかい|chikai|gần
とおい|tooi|xa
した|shita|bên dưới
たかい|takai|đắt, cao`),
  read: { text: 'あさ、すし。\nおいしい すし。\nさけ、たかい。\nつくえと とけい。', rom: 'asa, sushi. oishii sushi. sake, takai. tsukue to tokei.', vi: 'Buổi sáng, sushi. Sushi ngon. Rượu sake đắt. Cái bàn và cái đồng hồ.', q: [['Ăn sushi lúc nào?', ['Buổi sáng', 'Buổi tối', 'Ngày mai']], ['Cái gì đắt?', ['Rượu sake', 'Sushi', 'Đồng hồ']], ['Sushi thế nào?', ['Ngon', 'Nóng', 'Xa']]] },
  write: answers(`
すし|món sushi
しお|muối
そと|bên ngoài
つくえ|cái bàn
とけい|đồng hồ
おいしい|ngon
あした|ngày mai`),
  quiz: [
    ['Chữ nào KHÔNG đọc theo quy luật phụ âm + nguyên âm của hàng?', ['ち', 'た', 'て', 'と']],
    ['Trong すき, âm う thường:', ['Bị nuốt nhẹ', 'Kéo dài', 'Đọc thành “ô”', 'Lên giọng mạnh']],
    ['Vị trí đúng của tính từ?', ['Trước danh từ', 'Sau danh từ', 'Cuối đoạn', 'Trước と']],
    ['と dùng để nối:', ['Hai danh từ', 'Hai câu', 'Hai động từ', 'Tính từ và câu']],
    ['“Nóng” là:', ['あつい', 'ちかい', 'とおい', 'たかい']],
    ['“Ngày mai” là:', ['あした', 'あさ', 'した', 'そと']],
  ],
  homework: ['Viết lại 20 chữ đã học theo hàng, rồi viết theo thứ tự lộn xộn.', 'Khi ăn bữa tiếp theo, nói thầm おいしい hoặc あつい.', 'Làm thẻ nhớ giấy cho さ / ち / き và xáo lên đọc.'],
},
{
  id: 'j3', title: 'Hiragana: hàng な, は, ま', lab: { mode: 'abc', abc: 'table', lg: 'hb' },
  goals: ['Đọc và viết thêm 15 chữ なにぬねの はひふへほ まみむめも', 'Đọc đúng trợ từ は là “wa”', 'Nói được “A của B” bằng の và “cũng” bằng も'],
  intro: [
    { h: 'Trợ từ: xương sống của câu', t: 'Tiếng Nhật gắn một chữ nhỏ **sau** danh từ để cho biết danh từ đó làm gì trong câu. Đó là trợ từ. Bài này gặp ba trợ từ:\n**は** (viết “ha”, đọc **wa**): nêu chủ đề “còn về…”.\n**の**: của.\n**も**: cũng.' },
    { h: 'Âm ふ', t: '**ふ** không phải “phu” kiểu tiếng Việt: hai môi để gần nhau rồi **thổi nhẹ** như thổi nến, không chạm răng vào môi.' },
  ],
  letters: letters(`
な|na|Cây thánh giá, một chấm và một nút thắt: cái nơ (na)
に|ni|Một cột và hai thanh ngang: “ni” là số 2
ぬ|nu|Sợi mì (noodle) rối có đuôi cuộn
ね|ne|Con mèo (ねこ) ngồi cuộn đuôi
の|no|Biển cấm: “no!”
は|ha|Cột nhà và người đứng cười “ha ha”
ひ|hi|Cái miệng cười toe “hi”
ふ|fu|Núi Phú Sĩ (Fuji) và tuyết rơi
へ|he|Ngọn đồi thấp
ほ|ho|Giống は thêm một thanh trên đầu
ま|ma|Cột ăng-ten hai thanh, dưới có nút
み|mi|Số 21 viết liền
む|mu|Con bò kêu “mu” có cái đuôi
め|me|Giống ぬ nhưng không cuộn đuôi: con mắt (め)
も|mo|Lưỡi câu móc thêm hai con mồi`),
  words: words(`
なつ|natsu|mùa hè
にく|niku|thịt
いぬ|inu|con chó
ねこ|neko|con mèo
はな|hana|bông hoa; cái mũi
ひと|hito|con người
ふね|fune|con thuyền
ほし|hoshi|ngôi sao
みみ|mimi|cái tai
もも|momo|quả đào`),
  dialog: lines(`
Ken|ねこ？ いぬ？|neko? inu?|Mèo hay chó?
Mai|ねこ。ちいさい ねこ。|neko. chiisai neko.|Mèo. Con mèo nhỏ.
Ken|なまえは？|namae wa?|Tên nó là gì?
Mai|なまえは もも。|namae wa momo.|Tên là Momo.
Ken|いい なまえ！|ii namae!|Tên hay quá!`),
  grammar: [
    { h: 'A は B: A thì là B', t: '**は** đứng sau chủ đề, đọc là **wa**. Phần sau nói điều gì đó về chủ đề. Thân mật thì không cần động từ “là”.', ex: sents(`
なまえは もも。|namae wa momo.|Tên là Momo.
はなは あかい。|hana wa akai.|Hoa thì đỏ.
なつは あつい。|natsu wa atsui.|Mùa hè nóng.`) },
    { h: 'A の B: B của A', t: 'Thứ tự **ngược** tiếng Việt: người sở hữu đứng trước.', ex: sents(`
ねこの みみ|neko no mimi|tai của con mèo
ひとの いぬ|hito no inu|chó của người ta
なつの はな|natsu no hana|hoa mùa hè`) },
    { h: 'も: cũng', t: '**も** thay cho は khi điều nói sau giống điều đã nói trước. **A も B も** = cả A lẫn B.', ex: sents(`
いぬも すき。|inu mo suki.|Chó cũng thích.
にくも ももも おいしい。|niku mo momo mo oishii.|Cả thịt lẫn đào đều ngon.`) },
  ],
  mistakes: ['Đọc trợ từ は thành “ha”: khi là trợ từ phải đọc “wa”.', 'Nhầm ぬ / め và ね / れ: để ý cái đuôi cuộn.', 'Nói “みみ の ねこ” cho “tai mèo”: đúng là ねこの みみ.'],
  drills: [
    ['Trong “なまえは もも”, chữ は đọc là:', ['wa', 'ha', 'ba', 'o'], 'Trợ từ は đọc wa.'],
    ['“Tai của con mèo” là:', ['ねこの みみ', 'みみの ねこ', 'ねこは みみ', 'ねこも みみ'], 'Chủ sở hữu đứng trước の.'],
    ['Điền trợ từ: なつ＿ あつい。(Mùa hè thì nóng)', ['は', 'の', 'も', 'と'], 'は nêu chủ đề.'],
    ['Điền trợ từ: ねこは すき。いぬ＿ すき。(Chó cũng thích)', ['も', 'の', 'は', 'と'], 'も = cũng.'],
    ['Chữ nào có đuôi cuộn, đọc là “nu”?', ['ぬ', 'め', 'ね', 'の'], 'ぬ có đuôi cuộn, め không.'],
    ['“ほし” nghĩa là gì?', ['Ngôi sao', 'Bông hoa', 'Con thuyền', 'Con người'], 'ほし = sao.'],
    ['“はな” còn có nghĩa nào ngoài hoa?', ['Cái mũi', 'Cái tai', 'Con mắt', 'Bàn tay'], 'はな: hoa hoặc mũi.'],
    ['Cách đọc ふ đúng là:', ['Thổi nhẹ qua hai môi', 'Răng cắn môi dưới', 'Bật “h” từ cổ họng', 'Giống “pu”'], 'Như thổi nến.'],
  ],
  listen: sents(`
はは|haha|mẹ (của mình)
なに|nani|cái gì
のむ|nomu|uống
ねむい|nemui|buồn ngủ
ふたつ|futatsu|hai cái
ちいさい|chiisai|nhỏ
なまえは なに？|namae wa nani?|Tên là gì?`),
  read: { text: 'なつの はなは あかい。\nねこの みみは ちいさい。\nいぬは そと。\nちちは ねこも いぬも すき。', rom: 'natsu no hana wa akai. neko no mimi wa chiisai. inu wa soto. chichi wa neko mo inu mo suki.', vi: 'Hoa mùa hè màu đỏ. Tai mèo thì nhỏ. Con chó ở ngoài. Bố thích cả mèo lẫn chó.', q: [['Cái gì nhỏ?', ['Tai mèo', 'Con chó', 'Bông hoa']], ['Con chó ở đâu?', ['Bên ngoài', 'Trong nhà', 'Trên thuyền']], ['Hoa mùa hè màu gì?', ['Đỏ', 'Xanh', 'Trắng']]] },
  write: answers(`
ねこ|con mèo
いぬ|con chó
はな|bông hoa
ひと|con người
ふね|con thuyền
なまえ|tên
ねこの みみ|tai của con mèo`),
  quiz: [
    ['Trợ từ の nghĩa là:', ['của', 'cũng', 'và', 'thì']],
    ['Trợ từ も nghĩa là:', ['cũng', 'của', 'ở', 'và']],
    ['Trợ từ đứng ở đâu so với danh từ?', ['Sau danh từ', 'Trước danh từ', 'Đầu câu', 'Giữa hai chữ của danh từ']],
    ['Chữ nào đọc là “ho”?', ['ほ', 'は', 'ま', 'よ']],
    ['“Mùa hè” là:', ['なつ', 'あさ', 'ふね', 'はは']],
    ['“Cái gì” là:', ['なに', 'にく', 'ねこ', 'のむ']],
  ],
  homework: ['Chỉ vào 3 đồ vật của người thân và nói theo mẫu ちちの… / ははの….', 'Viết 15 chữ mới, khoanh những cặp bạn hay nhầm.', 'Ôn lại bài 1–2 bằng ô “Ôn bài trước”.'],
},
{
  id: 'j4', title: 'Hiragana: や, ら, わ, ん', lab: { mode: 'abc', abc: 'table', lg: 'hb' },
  goals: ['Đọc và viết 11 chữ còn lại: hoàn thành 46 chữ hiragana', 'Phát âm đúng âm ら (r Nhật) và âm ん', 'Nói “làm gì cái gì” bằng trợ từ を'],
  intro: [
    { h: 'Âm r của tiếng Nhật', t: '**らりるれろ**: đầu lưỡi chạm nhẹ một cái vào chân răng trên rồi bật ra, nằm giữa “r”, “l” và “đ” tiếng Việt. Không rung lưỡi.' },
    { h: 'Âm ん đổi theo âm đứng sau', t: '**ん** tự chiếm một nhịp. Trước p, b, m đọc như “m”; trước t, d, n đọc như “n”; trước k, g đọc như “ng”. Người Việt đọc khá dễ, chỉ cần nhớ **giữ đủ một nhịp**.' },
    { h: 'Câu có động từ', t: 'Tiếng Nhật đặt **động từ ở cuối câu**: “tôi sách đọc”. Vật chịu tác động đi với trợ từ **を** (đọc là “o”).' },
  ],
  letters: letters(`
や|ya|Con bò Tây Tạng (yak) có sừng
ゆ|yu|Con cá đang bơi (cá trong nước yu = nước nóng)
よ|yo|Người vẫy tay “yo!”
ら|ra|Con thỏ ngồi, có cái chấm làm tai
り|ri|Hai cọng sậy bên bờ sông (river)
る|ru|Đường rẽ kết thúc bằng một viên ngọc (ruby)
れ|re|Người quỳ, chân đá ra ngoài
ろ|ro|Con đường (road) không có viên ngọc
わ|wa|Giống れ nhưng cong vào trong: thiên nga (swan)
を|o|Người trượt ván; chỉ dùng làm trợ từ
ん|n|Trông như chữ n viết thảo`),
  words: words(`
やま|yama|ngọn núi
ゆき|yuki|tuyết
よる|yoru|buổi tối
さくら|sakura|hoa anh đào
くるま|kuruma|xe hơi
しろ|shiro|màu trắng
わたし|watashi|tôi
ほん|hon|quyển sách
てんき|tenki|thời tiết
かわ|kawa|con sông`),
  dialog: lines(`
Ken|これは なに？|kore wa nani?|Cái này là gì?
Mai|わたしの ほん。|watashi no hon.|Sách của tớ.
Ken|なんの ほん？|nan no hon?|Sách về gì?
Mai|やまの ほん。よる、よむ。|yama no hon. yoru, yomu.|Sách về núi. Tối tớ đọc.
Ken|いいね。わたしも よむ。|ii ne. watashi mo yomu.|Hay đấy. Tớ cũng đọc.`),
  grammar: [
    { h: 'N を V: làm gì với cái gì', t: 'Vật bị tác động + **を** + động từ. Động từ ở **cuối câu**. Dạng ở đây là thể thân mật (thể từ điển); thể lịch sự học ở bài 9–10 và chương sau.', ex: sents(`
ほんを よむ。|hon o yomu.|Đọc sách.
やまを みる。|yama o miru.|Ngắm núi.`) },
    { h: 'これ: cái này', t: '**これ** chỉ vật ở gần mình. **これは なに？** = Cái này là gì? Trước の thì なに đọc thành **なん**.', ex: sents(`
これは くるま。|kore wa kuruma.|Cái này là xe hơi.
なんの はな？|nan no hana?|Hoa gì thế?
さくらの はな。|sakura no hana.|Hoa anh đào.`) },
    { h: 'ね: nhỉ, đấy', t: 'Thêm **ね** cuối câu để tìm sự đồng tình, như “nhỉ”, “nhé”.', ex: sents(`
いい てんきね。|ii tenki ne.|Trời đẹp nhỉ.
しろいね。|shiroi ne.|Trắng nhỉ.`) },
  ],
  mistakes: ['Rung lưỡi khi đọc ら: chỉ chạm một lần.', 'Nhầm わ / れ / ね và る / ろ.', 'Để động từ giữa câu như tiếng Việt: phải là ほんを よむ.'],
  drills: [
    ['Câu đúng cho “đọc sách” là:', ['ほんを よむ。', 'よむ ほんを。', 'ほんは よむを。', 'ほんの よむ。'], 'Tân ngữ + を + động từ.'],
    ['Trợ từ を đọc là:', ['o', 'wo nhấn mạnh', 'wa', 'e'], 'Đọc như お.'],
    ['Hỏi “cái này là gì?”', ['これは なに？', 'これを なに？', 'なには これ？', 'これの なに？'], 'これは なに？'],
    ['Chữ nào đọc là “ru”?', ['る', 'ろ', 'れ', 'ら'], 'る có viên ngọc ở cuối.'],
    ['Chữ nào đọc là “wa”?', ['わ', 'れ', 'ね', 'ゆ'], 'わ cong vào trong.'],
    ['“やま” nghĩa là gì?', ['Núi', 'Sông', 'Tuyết', 'Buổi tối'], 'やま = núi, かわ = sông.'],
    ['ん đọc dài bao nhiêu?', ['Một nhịp', 'Không tính nhịp', 'Nửa nhịp', 'Hai nhịp'], 'ん là một nhịp riêng.'],
    ['Điền: いい てんき＿。(Trời đẹp nhỉ)', ['ね', 'を', 'の', 'も'], 'ね = nhỉ.'],
  ],
  listen: sents(`
よむ|yomu|đọc
みる|miru|xem, nhìn
のる|noru|lên xe
ひろい|hiroi|rộng
ふるい|furui|cũ
おやすみ|oyasumi|chúc ngủ ngon
ほんを よむ。|hon o yomu.|Đọc sách.`),
  read: { text: 'わたしは よる、ほんを よむ。\nやまの ほん。\nやまの ゆきは しろい。\nはるは さくらを みる。', rom: 'watashi wa yoru, hon o yomu. yama no hon. yama no yuki wa shiroi. haru wa sakura o miru.', vi: 'Buổi tối tôi đọc sách. Sách về núi. Tuyết trên núi trắng. Mùa xuân ngắm hoa anh đào.', q: [['Người viết đọc sách lúc nào?', ['Buổi tối', 'Buổi sáng', 'Mùa hè']], ['Tuyết trên núi màu gì?', ['Trắng', 'Xanh', 'Đỏ']], ['Mùa xuân người viết làm gì?', ['Ngắm hoa anh đào', 'Đọc sách', 'Đi thuyền']]] },
  write: answers(`
やま|ngọn núi
ゆき|tuyết
くるま|xe hơi
わたし|tôi
ほん|quyển sách
さくら|hoa anh đào
ほんを よむ|đọc sách`),
  quiz: [
    ['Âm r trong らりるれろ đọc thế nào?', ['Đầu lưỡi chạm nhẹ một lần', 'Rung lưỡi nhiều lần', 'Giống “gi”', 'Cuộn lưỡi sâu']],
    ['Động từ tiếng Nhật đứng ở đâu?', ['Cuối câu', 'Đầu câu', 'Sau chủ ngữ ngay', 'Trước を']],
    ['を đánh dấu:', ['Vật bị tác động', 'Chủ sở hữu', 'Chủ đề', 'Nơi chốn']],
    ['“Tôi” là:', ['わたし', 'ねこ', 'よる', 'しろ']],
    ['Trước の, なに thường đọc là:', ['なん', 'なに', 'な', 'にん']],
    ['Hiragana cơ bản có bao nhiêu chữ?', ['46', '26', '50', '29']],
  ],
  homework: ['Viết trọn bảng 46 chữ theo đúng vị trí, kiểm lại ở Luyện âm.', 'Tả ba việc bạn làm tối nay theo mẫu …を….', 'Đọc lại phần Đọc của bài 1–4 không nhìn phiên âm.'],
},
{
  id: 'j5', title: 'Âm đục, âm ghép, âm ngắt, âm dài', lab: { mode: 'abc', abc: 'table', lg: 'hd' },
  goals: ['Đọc được âm có dấu ゛ và ゜', 'Đọc được âm ghép với ゃゅょ nhỏ', 'Phân biệt âm ngắt っ và âm dài, vì sai là đổi nghĩa'],
  intro: [
    { h: 'Dấu ゛ (tenten) và ゜ (maru)', t: 'Thêm hai phẩy hoặc vòng tròn để đổi phụ âm, không cần học chữ mới:\n**か→が** (k→g), **さ→ざ** (s→z), **た→だ** (t→d), **は→ば** (h→b), **は→ぱ** (h→p).\nNgoại lệ: **じ** đọc “ji”.' },
    { h: 'Âm ghép (ゃ ゅ ょ nhỏ)', t: 'Chữ cột i + ゃ/ゅ/ょ viết nhỏ = **một nhịp**: きゃ (kya), しゅ (shu), ちょ (cho), じょ (jo), りょ (ryo).\nViết to là hai nhịp và thành từ khác: **びょういん** (bệnh viện) khác **びよういん** (tiệm làm tóc).' },
    { h: 'Âm ngắt っ', t: 'Chữ **つ viết nhỏ**: ngừng đúng một nhịp rồi bật phụ âm sau. Viết phiên âm bằng cách gấp đôi phụ âm: きって = ki-t-te.' },
    { h: 'Âm dài', t: 'Kéo nguyên âm thêm một nhịp:\nhàng a + あ, hàng i + い, hàng u + う.\nhàng e + **い** hoặc え (せんせい đọc “sen-see”).\nhàng o + **う** hoặc お (がっこう đọc “gak-koo”).' },
  ],
  letters: letters(`
が|ga|か thêm ゛
ざ|za|さ thêm ゛
だ|da|た thêm ゛
ば|ba|は thêm ゛
ぱ|pa|は thêm ゜
じ|ji|し thêm ゛
きゃ|kya|き + ゃ nhỏ
しゅ|shu|し + ゅ nhỏ
ちょ|cho|ち + ょ nhỏ
りょ|ryo|り + ょ nhỏ
じゃ|ja|じ + ゃ nhỏ
にゅ|nyu|に + ゅ nhỏ`),
  words: words(`
がくせい|gakusee|học sinh, sinh viên
でんわ|denwa|điện thoại
ざっし|zasshi|tạp chí
きって|kitte|con tem
おちゃ|ocha|trà
きょう|kyoo|hôm nay
びょういん|byooin|bệnh viện
せんせい|sensee|giáo viên
ぎゅうにゅう|gyuunyuu|sữa bò
がっこう|gakkoo|trường học`),
  dialog: lines(`
Ken|きょう、がっこう？|kyoo, gakkoo?|Hôm nay đi học à?
Mai|いいえ、びょういん。|iie, byooin.|Không, đi bệnh viện.
Ken|びょうき？|byooki?|Cậu ốm à?
Mai|ええ、ちょっと。|ee, chotto.|Ừ, một chút.
Ken|おだいじに。|odaiji ni.|Giữ gìn sức khỏe nhé.`),
  grammar: [
    { h: 'Độ dài và âm ngắt làm đổi nghĩa', t: 'Đây là lỗi người học hay mắc nhất. Đọc từng cặp và vỗ tay theo nhịp.', ex: sents(`
おばさん / おばあさん|obasan / obaasan|cô, bác / bà
おじさん / おじいさん|ojisan / ojiisan|chú, bác / ông
きて / きって|kite / kitte|hãy đến / con tem
びよういん / びょういん|biyooin / byooin|tiệm làm tóc / bệnh viện`) },
    { h: 'ちょっと: một chút', t: '**ちょっと** dùng cực nhiều: “một chút”, và còn dùng để từ chối khéo (“chuyện đó thì… hơi khó”).', ex: sents(`
ちょっと まって。|chotto matte.|Đợi một chút.
きょうは ちょっと…|kyoo wa chotto…|Hôm nay thì hơi… (từ chối khéo)`) },
  ],
  mistakes: ['Bỏ nhịp của っ: きって thành きて.', 'Không kéo đủ âm dài: おばあさん thành おばさん.', 'Đọc きゃ thành hai tiếng “ki-a”.'],
  drills: [
    ['Thêm ゛ vào か được chữ nào?', ['が', 'ざ', 'だ', 'ば'], 'k → g.'],
    ['は thêm ゜ đọc là:', ['pa', 'ba', 'ha', 'fa'], '゜ cho âm p.'],
    ['“Bệnh viện” là:', ['びょういん', 'びよういん', 'びょうき', 'ぎゅうにゅう'], 'ょ nhỏ: byo.'],
    ['“Con tem” là:', ['きって', 'きて', 'きつて', 'きっと'], 'っ ngắt một nhịp.'],
    ['“Bà” là:', ['おばあさん', 'おばさん', 'おじいさん', 'おじさん'], 'Kéo dài あ.'],
    ['せんせい đọc đuôi thế nào?', ['“see” kéo dài', '“sê-i” tách rời', '“sai”', '“se” ngắn'], 'え + い đọc dài.'],
    ['きょう có mấy nhịp?', ['2', '1', '3', '4'], 'きょ-う.'],
    ['Từ chối khéo lời rủ, có thể nói:', ['ちょっと…', 'いいね！', 'ええ！', 'おだいじに'], 'ちょっと… là từ chối nhẹ nhàng.'],
  ],
  listen: sents(`
おばさん|obasan|cô, bác gái
おばあさん|obaasan|bà
じしょ|jisho|từ điển
ざんねん|zannen|tiếc quá
ゆっくり|yukkuri|chậm rãi
ちょっと まって。|chotto matte.|Đợi một chút.
おだいじに。|odaiji ni.|Giữ gìn sức khỏe.`),
  read: { text: 'きょうは がっこう。\nせんせいは びょうき。\nがくせいは ざっしを よむ。\nわたしは おちゃを のむ。', rom: 'kyoo wa gakkoo. sensee wa byooki. gakusee wa zasshi o yomu. watashi wa ocha o nomu.', vi: 'Hôm nay ở trường. Thầy bị ốm. Học sinh đọc tạp chí. Tôi uống trà.', q: [['Ai bị ốm?', ['Giáo viên', 'Học sinh', 'Người viết']], ['Học sinh làm gì?', ['Đọc tạp chí', 'Uống trà', 'Gọi điện']], ['Người viết uống gì?', ['Trà', 'Sữa', 'Rượu']]] },
  write: answers(`
がっこう|trường học
せんせい|giáo viên
でんわ|điện thoại
きって|con tem
おちゃ|trà
きょう|hôm nay
ざっし|tạp chí
びょういん|bệnh viện`),
  quiz: [
    ['Âm ghép きゃ tính mấy nhịp?', ['1', '2', '3', 'Nửa']],
    ['っ viết nhỏ có tác dụng:', ['Ngắt một nhịp trước phụ âm sau', 'Kéo dài nguyên âm', 'Đọc thành “tsu”', 'Lên giọng']],
    ['Âm o dài thường viết thêm chữ:', ['う', 'い', 'ん', 'っ']],
    ['じ đọc là:', ['ji', 'shi', 'zu', 'gi']],
    ['“Sữa bò” là:', ['ぎゅうにゅう', 'きゅうにゅう', 'ぎゅにゅ', 'じゅうにゅう']],
    ['“Đợi một chút” là:', ['ちょっと まって', 'ちょっと いいえ', 'きって まって', 'ゆっくり のむ']],
  ],
  homework: ['Đọc to 4 cặp dễ nhầm, ghi âm ở ô Nói rồi nghe lại.', 'Viết tên 5 đồ vật có dấu ゛ hoặc ゜.', 'Ôn cả bảng hiragana một lượt trước khi sang katakana.'],
},
];
