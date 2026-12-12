// Khóa tiếng Nhật từ số 0, chương 1: bài 6–10 (katakana và giao tiếp đầu tiên). Cùng cấu trúc với data1.js.
import { letters, words, lines, sents, answers } from './fmt.js';

export const PART2 = [
{
  id: 'j6', title: 'Katakana: từ ア đến ト', lab: { mode: 'abc', abc: 'table', lg: 'kb' },
  goals: ['Đọc và viết 20 chữ katakana ア–コ, サ–ト', 'Đọc được tên món ăn, đồ vật mượn từ tiếng nước ngoài', 'Dùng dấu kéo dài ー'],
  intro: [
    { h: 'Katakana dùng khi nào', t: 'Từ mượn (アイス = ice cream), tên nước và tên người nước ngoài (kể cả tên bạn), tiếng động, và để nhấn mạnh.\nÂm đọc **giống hệt** hiragana, chỉ khác hình chữ. Mọi quy tắc ゛ ゜ ゃゅょ っ đều dùng được.' },
    { h: 'Dấu kéo dài ー', t: 'Trong katakana, âm dài viết bằng một gạch **ー**: コート (kooto, áo khoác). Chữ này chiếm đúng một nhịp.' },
    { h: 'Mẹo đoán nghĩa', t: 'Đọc to rồi nghĩ tới tiếng Anh: タクシー → takushii → taxi. ジュース → juusu → juice. Người Nhật thêm nguyên âm sau phụ âm: test → テスト (te-su-to).' },
  ],
  letters: letters(`
ア|a|Cái rìu (axe)
イ|i|Người đứng (chữ i nghiêng)
ウ|u|Giống う, thêm một nét mũ
エ|e|Thanh dầm chữ I: chữ đầu của thang máy エレベーター
オ|o|Người đang ném (o)
カ|ka|Giống か bớt chấm
キ|ki|Giống き bớt phần dưới
ク|ku|Cái mỏ (く) dày hơn
ケ|ke|Chữ K bị nghiêng
コ|ko|Góc hộp, như chữ コ ngoặc
サ|sa|Ba nét như hàng rào
シ|shi|Hai chấm xếp DỌC, nét dài hất từ dưới lên
ス|su|Người đang chạy
セ|se|Giống せ gọn lại
ソ|so|Một chấm, nét dài kéo từ TRÊN xuống
タ|ta|Giống ク có thêm gạch giữa
チ|chi|Số 7 có gạch: cổ vũ (cheer)
ツ|tsu|Hai chấm xếp NGANG, nét dài kéo từ trên xuống
テ|te|Cột điện thoại (tele)
ト|to|Cái cọc có nhánh (totem)`),
  words: words(`
アイス|aisu|kem
ケーキ|keeki|bánh kem
コート|kooto|áo khoác
タクシー|takushii|taxi
テスト|tesuto|bài kiểm tra
ギター|gitaa|đàn ghi-ta
サッカー|sakkaa|bóng đá
ジュース|juusu|nước ép
チーズ|chiizu|phô mai
ソース|soosu|nước sốt`),
  dialog: lines(`
Ken|アイスと ケーキ、どちらが いい？|aisu to keeki, dochira ga ii?|Kem với bánh, cậu chọn gì?
Mai|ケーキが いい。|keeki ga ii.|Tớ chọn bánh.
Ken|ジュースは？|juusu wa?|Còn nước ép?
Mai|うん、おねがい。|un, onegai.|Ừ, lấy giúp tớ.
Ken|オーケー！|ookee!|OK!`),
  grammar: [
    { h: 'A が いい: chọn A', t: '**が** đánh dấu cái được chọn. **Aが いい** = “tôi lấy A”, dùng khi gọi món hay chọn đồ.', ex: sents(`
ケーキが いい。|keeki ga ii.|Tôi chọn bánh.
ジュースが いい。|juusu ga ii.|Tôi lấy nước ép.`) },
    { h: 'どちら: cái nào trong hai', t: '**AとB、どちらが いい？** = A hay B, thích cái nào hơn?', ex: sents(`
チーズと ソース、どちらが いい？|chiizu to soosu, dochira ga ii?|Phô mai hay nước sốt?`) },
  ],
  mistakes: ['Nhầm シ / ツ: シ hai chấm xếp dọc, ツ hai chấm xếp ngang.', 'Đọc ー thành gạch bỏ qua: ケキ thay vì ケーキ.', 'Đọc theo giọng tiếng Anh: người Nhật chỉ hiểu âm kana.'],
  drills: [
    ['Chữ nào đọc là “shi”?', ['シ', 'ツ', 'ソ', 'ト'], 'シ: chấm xếp dọc.'],
    ['Chữ nào đọc là “a”?', ['ア', 'イ', 'ウ', 'マ'], 'ア giống cái rìu.'],
    ['タクシー là:', ['Taxi', 'Bài kiểm tra', 'Nước sốt', 'Bóng đá'], 'takushii.'],
    ['“Kem” viết là:', ['アイス', 'アイシ', 'オイス', 'アース'], 'a-i-su.'],
    ['Dấu ー nghĩa là:', ['Kéo dài nguyên âm trước', 'Ngắt âm', 'Dấu gạch nối từ', 'Hỏi'], 'Một nhịp kéo dài.'],
    ['Chọn câu “Tôi lấy nước ép”:', ['ジュースが いい。', 'ジュースを いい。', 'いいが ジュース。', 'ジュースの いい。'], 'A が いい.'],
    ['サッカー có âm gì đặc biệt?', ['Âm ngắt ッ và âm dài ー', 'Chỉ âm dài', 'Âm ghép', 'Âm ん'], 'sak-kaa.'],
    ['テスト là:', ['Bài kiểm tra', 'Đàn ghi-ta', 'Áo khoác', 'Phô mai'], 'te-su-to = test.'],
  ],
  listen: sents(`
アイス|aisu|kem
コーチ|koochi|huấn luyện viên
スキー|sukii|trượt tuyết
ソックス|sokkusu|tất
セーター|seetaa|áo len
ケーキが いい。|keeki ga ii.|Tôi chọn bánh.
テストは あした。|tesuto wa ashita.|Mai kiểm tra.`),
  read: { text: 'きょうは サッカー。\nあしたは テスト。\nテストの あと、\nケーキと ジュース！', rom: 'kyoo wa sakkaa. ashita wa tesuto. tesuto no ato, keeki to juusu!', vi: 'Hôm nay đá bóng. Ngày mai kiểm tra. Sau bài kiểm tra: bánh và nước ép!', q: [['Hôm nay làm gì?', ['Đá bóng', 'Kiểm tra', 'Ăn bánh']], ['Bài kiểm tra khi nào?', ['Ngày mai', 'Hôm nay', 'Tuần sau']], ['Sau kiểm tra có gì?', ['Bánh và nước ép', 'Kem và sữa', 'Taxi']]] },
  write: answers(`
アイス|kem
ケーキ|bánh kem
テスト|bài kiểm tra
タクシー|taxi
ジュース|nước ép
ギター|đàn ghi-ta
コート|áo khoác`),
  quiz: [
    ['Katakana dùng chủ yếu cho:', ['Từ mượn và tên nước ngoài', 'Trợ từ', 'Đuôi động từ', 'Số đếm']],
    ['Âm đọc của katakana so với hiragana:', ['Giống hệt', 'Khác hoàn toàn', 'Cao hơn', 'Ngắn hơn']],
    ['Chữ nào đọc là “tsu”?', ['ツ', 'シ', 'ソ', 'ス']],
    ['Chữ nào đọc là “so”?', ['ソ', 'ツ', 'シ', 'セ']],
    ['“Áo khoác” là:', ['コート', 'コーチ', 'セーター', 'ソックス']],
    ['どちら dùng để hỏi:', ['Cái nào trong hai', 'Ở đâu', 'Bao nhiêu', 'Khi nào']],
  ],
  homework: ['Tìm 5 nhãn hàng viết katakana trên mạng và đọc thử.', 'Viết 20 chữ mới, đặt cạnh chữ hiragana cùng âm.', 'Tập riêng cặp シ / ツ và ソ: viết mỗi chữ 10 lần đúng hướng nét.'],
},
{
  id: 'j7', title: 'Katakana: từ ナ đến ン', lab: { mode: 'abc', abc: 'table', lg: 'kb' },
  goals: ['Hoàn thành 46 chữ katakana', 'Hỏi “nhà vệ sinh ở đâu” và hiểu câu chỉ đường ngắn', 'Đọc được tên nước, đồ ăn bằng katakana'],
  intro: [
    { h: '26 chữ còn lại', t: 'Bài này nhiều chữ: hãy chia **hai buổi**, buổi 1 học ナ–ホ, buổi 2 học マ–ン.' },
    { h: 'Ghép âm cho tiếng nước ngoài', t: 'Katakana có thêm cách ghép chỉ dùng cho từ mượn: **ファ** (fa), **ティ** (ti), **ウェ** (we), **ヴ** (v). Ví dụ: カフェ (kafe, quán cà phê).' },
    { h: 'Tên của bạn', t: 'Tên người Việt được phiên âm sang katakana theo âm gần nhất: Mai → マイ, Lan → ラン, Nam → ナム, Hương → フォン. Hãy thử viết tên mình.' },
  ],
  letters: letters(`
ナ|na|Cây thánh giá nghiêng (knife)
ニ|ni|Số hai 二
ヌ|nu|Đôi đũa gắp mì (noodle)
ネ|ne|Con mèo ngồi trên cột
ノ|no|Một gạch chéo: “no”
ハ|ha|Hai nét xòe: miệng cười ha ha
ヒ|hi|Người ngồi ghế
フ|fu|Góc núi Phú Sĩ
ヘ|he|Giống hệt へ
ホ|ho|Cây thánh giá thêm hai chấm
マ|ma|Cái cằm của mẹ (ma)
ミ|mi|Ba vạch: số 3
ム|mu|Mũi con bò kêu “mu”
メ|me|Chữ X: mắt nhắm
モ|mo|Giống も gọn hơn
ヤ|ya|Giống や bớt chấm
ユ|yu|Chữ コ có đáy dài
ヨ|yo|Chữ E ngược
ラ|ra|Gạch trên cái mũ
リ|ri|Gần giống り
ル|ru|Hai chân đang đi
レ|re|Một nét móc như dấu tích
ロ|ro|Cái hộp vuông
ワ|wa|Cái ly rượu (wine)
ヲ|o|Hiếm gặp
ン|n|Một chấm, nét dài hất từ DƯỚI lên (khác ソ)`),
  words: words(`
ベトナム|betonamu|Việt Nam
パン|pan|bánh mì
ノート|nooto|quyển vở
ホテル|hoteru|khách sạn
レストラン|resutoran|nhà hàng
バナナ|banana|quả chuối
カメラ|kamera|máy ảnh
メール|meeru|email, tin nhắn
トイレ|toire|nhà vệ sinh
アメリカ|amerika|nước Mỹ`),
  dialog: lines(`
Ken|すみません、トイレは どこ？|sumimasen, toire wa doko?|Xin lỗi, nhà vệ sinh ở đâu ạ?
Mai|レストランの となり。|resutoran no tonari.|Bên cạnh nhà hàng.
Ken|ホテルの レストラン？|hoteru no resutoran?|Nhà hàng của khách sạn à?
Mai|ええ、そう。|ee, soo.|Vâng, đúng rồi.
Ken|どうも ありがとう。|doomo arigatoo.|Cảm ơn nhiều.`),
  grammar: [
    { h: 'A は どこ: A ở đâu', t: '**どこ** = ở đâu. Trả lời bằng **ここ** (đây), **そこ** (đó), **あそこ** (đằng kia) hoặc **Bの となり** (cạnh B).', ex: sents(`
ホテルは どこ？|hoteru wa doko?|Khách sạn ở đâu?
レストランは あそこ。|resutoran wa asoko.|Nhà hàng ở đằng kia.
トイレは ここ。|toire wa koko.|Nhà vệ sinh ở đây.`) },
    { h: 'すみません: câu mở lời', t: '**すみません** vừa là “xin lỗi”, vừa là “làm ơn cho hỏi”, “cảm ơn đã làm phiền”. Muốn hỏi người lạ, nói câu này trước.', ex: sents(`
すみません、ホテルは どこ？|sumimasen, hoteru wa doko?|Cho hỏi, khách sạn ở đâu?`) },
  ],
  mistakes: ['Nhầm ン / ソ: ン hất lên, ソ kéo xuống.', 'Nhầm ヌ / ス và ワ / ウ / フ.', 'Đọc トイレ thành “toi-let”: đọc đúng ba nhịp to-i-re.'],
  drills: [
    ['Chữ nào đọc là “n”?', ['ン', 'ソ', 'リ', 'ノ'], 'ン hất từ dưới lên.'],
    ['ベトナム là:', ['Việt Nam', 'Nước Mỹ', 'Nhà hàng', 'Máy ảnh'], 'be-to-na-mu.'],
    ['Hỏi “khách sạn ở đâu?”', ['ホテルは どこ？', 'ホテルは なに？', 'どこは ホテル？', 'ホテルの どこ？'], 'A は どこ.'],
    ['“Cạnh nhà hàng” là:', ['レストランの となり', 'となりの レストラン', 'レストランは となり', 'レストランと となり'], 'Bの となり.'],
    ['パン là:', ['Bánh mì', 'Cái chảo', 'Áo', 'Bút'], 'pan.'],
    ['Chữ nào đọc là “wa”?', ['ワ', 'ウ', 'フ', 'ク'], 'ワ.'],
    ['Tên “Lan” viết katakana là:', ['ラン', 'ナン', 'ルン', 'ラソ'], 'ra-n.'],
    ['メール là:', ['Email', 'Phô mai', 'Áo khoác', 'Máy ảnh'], 'meeru.'],
  ],
  listen: sents(`
ホテル|hoteru|khách sạn
カフェ|kafe|quán cà phê
ハンバーガー|hanbaagaa|bánh hamburger
エアコン|eakon|máy lạnh
パソコン|pasokon|máy vi tính
トイレは どこ？|toire wa doko?|Nhà vệ sinh ở đâu?
レストランは あそこ。|resutoran wa asoko.|Nhà hàng ở đằng kia.`),
  read: { text: 'わたしは ベトナムで パンと バナナを たべる。\nホテルの となりの レストラン。\nカメラと ノート。', rom: 'watashi wa betonamu de pan to banana o taberu. hoteru no tonari no resutoran. kamera to nooto.', vi: 'Tôi ăn bánh mì và chuối ở Việt Nam. Nhà hàng cạnh khách sạn. Máy ảnh và quyển vở.', q: [['Người viết ăn gì?', ['Bánh mì và chuối', 'Hamburger', 'Bánh kem']], ['Nhà hàng ở đâu?', ['Cạnh khách sạn', 'Trong khách sạn', 'Ở Mỹ']], ['Ăn ở nước nào?', ['Việt Nam', 'Mỹ', 'Nhật']]] },
  write: answers(`
ベトナム|Việt Nam
パン|bánh mì
ホテル|khách sạn
トイレ|nhà vệ sinh
カメラ|máy ảnh
ノート|quyển vở
レストラン|nhà hàng`),
  quiz: [
    ['“Ở đâu” là:', ['どこ', 'なに', 'これ', 'どちら']],
    ['“Đằng kia” là:', ['あそこ', 'ここ', 'そこ', 'どこ']],
    ['Mở lời hỏi người lạ nên nói:', ['すみません', 'さようなら', 'いただきます', 'おやすみ']],
    ['Chữ nào đọc là “me”?', ['メ', 'ヌ', 'ナ', 'ノ']],
    ['Chữ nào đọc là “ro”?', ['ロ', 'コ', 'ヨ', 'ル']],
    ['カフェ đọc là:', ['kafe', 'kahue', 'kafu', 'kafuei']],
  ],
  homework: ['Viết tên bạn và tên 3 người thân bằng katakana.', 'Viết trọn bảng katakana một lần không nhìn mẫu.', 'Chỉ vào các phòng trong nhà và hỏi – đáp …は どこ.'],
},
{
  id: 'j8', title: 'Chào hỏi và phép lịch sự',
  goals: ['Chào đúng theo buổi trong ngày', 'Cảm ơn, xin lỗi, chúc trước và sau bữa ăn', 'Phân biệt lời lịch sự và lời thân mật'],
  intro: [
    { h: 'Hai cách nói', t: 'Tiếng Nhật đổi lời theo người nghe. **Lịch sự** (です・ます, ございます) dùng với người lạ, thầy cô, cấp trên, khách. **Thân mật** dùng với bạn thân, người nhà. Chưa chắc thì cứ dùng lịch sự.' },
    { h: 'Cúi chào (おじぎ)', t: 'Cúi nhẹ khoảng 15° khi chào thường ngày, 30° với khách, sâu hơn khi xin lỗi. Cúi từ hông, lưng thẳng. Người Nhật ít bắt tay, ít chạm người.' },
    { h: 'こんにちは viết chữ は', t: 'こんにちは và こんばんは kết thúc bằng **は đọc là wa**, vì vốn là trợ từ trong câu chào dài bị rút gọn.' },
    { h: 'Trợ từ へ: đi về phía', t: 'Trong bài đọc có **がっこうへ いく** (đi đến trường). Chữ **へ** khi là trợ từ chỉ hướng đi thì đọc là **e**.' },
  ],
  words: words(`
おはようございます|ohayoo gozaimasu|chào buổi sáng (lịch sự)
こんにちは|konnichiwa|xin chào (ban ngày)
こんばんは|konbanwa|chào buổi tối
ありがとうございます|arigatoo gozaimasu|cảm ơn (lịch sự)
すみません|sumimasen|xin lỗi; cho hỏi
さようなら|sayoonara|tạm biệt
おやすみなさい|oyasuminasai|chúc ngủ ngon
いただきます|itadakimasu|mời cơm (trước khi ăn)
ごちそうさまでした|gochisoosama deshita|cảm ơn bữa ăn
おねがいします|onegai shimasu|làm ơn, nhờ anh chị`),
  dialog: lines(`
Mai|たなかさん、おはようございます。|tanaka-san, ohayoo gozaimasu.|Chào buổi sáng, anh Tanaka.
Tanaka|おはようございます。いい てんきですね。|ohayoo gozaimasu. ii tenki desu ne.|Chào em. Trời đẹp nhỉ.
Mai|そうですね。|soo desu ne.|Vâng, đẹp thật ạ.
Tanaka|では、また。|dewa, mata.|Vậy hẹn gặp lại.
Mai|しつれいします。|shitsuree shimasu.|Em xin phép ạ.`),
  grammar: [
    { h: 'です: đuôi lịch sự', t: 'Thêm **です** vào cuối câu danh từ hoặc tính từ để thành lời lịch sự. Đọc nhẹ thành “des”. Câu thân mật ở bài trước + です = câu lịch sự.', ex: sents(`
いい てんきです。|ii tenki desu.|Trời đẹp ạ.
これは パンです。|kore wa pan desu.|Đây là bánh mì ạ.
おいしいです。|oishii desu.|Ngon ạ.`) },
    { h: 'Câu chào theo cặp', t: 'Nhiều câu chào có lời đáp cố định, học theo cặp.', ex: sents(`
ただいま / おかえりなさい|tadaima / okaerinasai|Con về rồi / Về rồi đấy à
いってきます / いってらっしゃい|ittekimasu / itterasshai|Con đi đây / Đi nhé
ありがとうございます / どういたしまして|arigatoo gozaimasu / doo itashimashite|Cảm ơn / Không có gì`) },
  ],
  mistakes: ['Nói さようなら với đồng nghiệp mỗi ngày: nghe như chia tay lâu. Dùng では、また hoặc おつかれさまでした.', 'Nói おはよう thiếu ございます với thầy cô.', 'Đọc こんにちは thành “…ha”.'],
  drills: [
    ['8 giờ sáng gặp thầy giáo, bạn nói:', ['おはようございます', 'こんばんは', 'おやすみなさい', 'おはよう'], 'Với thầy dùng dạng đầy đủ.'],
    ['Trước khi ăn nói:', ['いただきます', 'ごちそうさまでした', 'おねがいします', 'ただいま'], 'いただきます.'],
    ['Ăn xong nói:', ['ごちそうさまでした', 'いただきます', 'さようなら', 'どういたしまして'], 'ごちそうさまでした.'],
    ['Đáp lại lời cảm ơn:', ['どういたしまして', 'すみません', 'いってきます', 'こんにちは'], 'Không có gì.'],
    ['Đi ra khỏi nhà nói:', ['いってきます', 'ただいま', 'おかえりなさい', 'いってらっしゃい'], 'Người đi nói いってきます.'],
    ['Về đến nhà nói:', ['ただいま', 'おかえりなさい', 'いってきます', 'こんばんは'], 'Người về nói ただいま.'],
    ['Câu lịch sự của “おいしい” là:', ['おいしいです', 'おいしいね', 'おいしいの', 'おいしいを'], 'Thêm です.'],
    ['21 giờ, chào khi bắt đầu gặp:', ['こんばんは', 'おやすみなさい', 'こんにちは', 'おはようございます'], 'おやすみ chỉ nói trước khi đi ngủ.'],
  ],
  listen: sents(`
おはようございます。|ohayoo gozaimasu.|Chào buổi sáng.
いってきます。|ittekimasu.|Con đi đây.
おかえりなさい。|okaerinasai.|Về rồi đấy à.
どういたしまして。|doo itashimashite.|Không có gì.
しつれいします。|shitsuree shimasu.|Tôi xin phép.
おつかれさまでした。|otsukaresama deshita.|Anh chị đã vất vả rồi.
もう いちど おねがいします。|moo ichido onegai shimasu.|Làm ơn nói lại một lần nữa.`),
  read: { text: 'あさ、「おはようございます」。\nごはんの まえに「いただきます」。\nがっこうへ いく。「いってきます」。\nよる、「ただいま」。\nねる まえに「おやすみなさい」。', rom: 'asa, “ohayoo gozaimasu”. gohan no mae ni “itadakimasu”. gakkoo e iku. “ittekimasu”. yoru, “tadaima”. neru mae ni “oyasuminasai”.', vi: 'Sáng: “chào buổi sáng”. Trước bữa cơm: “mời cơm”. Đi học: “con đi đây”. Tối: “con về rồi”. Trước khi ngủ: “chúc ngủ ngon”.', q: [['Trước bữa cơm nói gì?', ['いただきます', 'ただいま', 'おやすみなさい']], ['“ただいま” được nói lúc nào?', ['Buổi tối khi về', 'Sáng khi dậy', 'Trước khi ăn']], ['Trước khi ngủ nói gì?', ['おやすみなさい', 'いってきます', 'おはようございます']]] },
  write: answers(`
こんにちは|xin chào (ban ngày)
こんばんは|chào buổi tối
すみません|xin lỗi
さようなら|tạm biệt
いただきます|mời cơm trước khi ăn
ただいま|câu nói khi về đến nhà
ありがとう|cảm ơn (thân mật)`),
  quiz: [
    ['Với người lạ nên dùng:', ['Lời lịch sự', 'Lời thân mật', 'Không chào', 'Tiếng lóng']],
    ['こんにちは kết thúc đọc là:', ['wa', 'ha', 'ba', 'a']],
    ['です dùng để:', ['Làm câu lịch sự', 'Tạo câu hỏi', 'Phủ định', 'Chỉ sở hữu']],
    ['Cúi chào thường ngày khoảng:', ['15 độ', '90 độ', 'Không cúi', '60 độ']],
    ['Nhờ nói lại một lần nữa:', ['もう いちど おねがいします', 'ちょっと まって', 'どういたしまして', 'しつれいします']],
    ['Rời chỗ làm về trước, nói:', ['しつれいします', 'ただいま', 'いただきます', 'おかえりなさい']],
  ],
  homework: ['Một ngày nói đủ: chào sáng, trước ăn, sau ăn, chúc ngủ ngon.', 'Đứng trước gương tập cúi chào cùng lúc nói.', 'Ghi âm hội thoại ở ô Nói và so với mẫu.'],
},
{
  id: 'j9', title: 'Tự giới thiệu: A は B です',
  goals: ['Giới thiệu tên, quốc tịch, nghề, sở thích trong 30 giây', 'Hỏi và trả lời bằng か', 'Phủ định bằng じゃ ありません'],
  intro: [
    { h: 'Khung bài tự giới thiệu', t: '1. **はじめまして。** (rất vui được gặp lần đầu)\n2. **マイです。** (tôi là Mai)\n3. **ベトナムから きました。** (tôi đến từ Việt Nam)\n4. **がくせいです。** (tôi là sinh viên)\n5. **どうぞ よろしく おねがいします。** (mong được giúp đỡ)' },
    { h: 'さん và わたし', t: 'Gọi người khác thêm **さん** (không phân biệt nam nữ). **Không** thêm さん cho tên mình.\nNgười Nhật hay bỏ わたし và あなた khi đã rõ; gọi người đối diện bằng tên + さん.' },
  ],
  words: words(`
はじめまして|hajimemashite|hân hạnh (lần đầu gặp)
よろしく|yoroshiku|mong được giúp đỡ
ベトナムじん|betonamujin|người Việt Nam
にほんじん|nihonjin|người Nhật
かいしゃいん|kaishain|nhân viên công ty
いしゃ|isha|bác sĩ
しごと|shigoto|công việc
おなまえ|onamae|tên (của anh chị)
しゅみ|shumi|sở thích
りょこう|ryokoo|du lịch`),
  dialog: lines(`
Mai|はじめまして。マイです。ベトナムから きました。|hajimemashite. mai desu. betonamu kara kimashita.|Hân hạnh. Em là Mai, đến từ Việt Nam.
Tanaka|たなかです。マイさんは がくせいですか。|tanaka desu. mai-san wa gakusee desu ka.|Tôi là Tanaka. Mai là sinh viên à?
Mai|いいえ、がくせいじゃ ありません。かいしゃいんです。|iie, gakusee ja arimasen. kaishain desu.|Không, em không phải sinh viên. Em là nhân viên công ty.
Tanaka|しゅみは なんですか。|shumi wa nan desu ka.|Sở thích của em là gì?
Mai|りょこうです。どうぞ よろしく おねがいします。|ryokoo desu. doozo yoroshiku onegai shimasu.|Là du lịch ạ. Mong anh giúp đỡ.`),
  grammar: [
    { h: 'A は B です: A là B', t: '**は** nêu chủ đề, **です** kết thúc câu lịch sự.', ex: sents(`
わたしは ベトナムじんです。|watashi wa betonamujin desu.|Tôi là người Việt Nam.
たなかさんは いしゃです。|tanaka-san wa isha desu.|Anh Tanaka là bác sĩ.`) },
    { h: 'Phủ định: じゃ ありません', t: 'Đổi です thành **じゃ ありません** (nói trang trọng: では ありません).', ex: sents(`
がくせいじゃ ありません。|gakusee ja arimasen.|Không phải sinh viên.
にほんじんじゃ ありません。|nihonjin ja arimasen.|Không phải người Nhật.`) },
    { h: 'Câu hỏi: thêm か', t: 'Giữ nguyên trật tự câu, thêm **か** ở cuối. Trả lời **はい** (vâng) hoặc **いいえ**. Không cần dấu chấm hỏi.', ex: sents(`
いしゃですか。|isha desu ka.|Anh là bác sĩ ạ?
はい、そうです。|hai, soo desu.|Vâng, đúng thế.
いいえ、ちがいます。|iie, chigaimasu.|Không, không phải.`) },
  ],
  mistakes: ['Nói “マイさんです” khi giới thiệu chính mình.', 'Quên か nên câu hỏi thành câu khẳng định.', 'Dùng あなた liên tục: nghe thiếu lịch sự.'],
  drills: [
    ['“Tôi là bác sĩ”:', ['わたしは いしゃです。', 'わたしの いしゃです。', 'いしゃは わたしか。', 'わたしを いしゃです。'], 'A は B です.'],
    ['Phủ định của “がくせいです”:', ['がくせいじゃ ありません', 'がくせいですか', 'がくせいじゃ です', 'ありません がくせい'], 'じゃ ありません.'],
    ['Biến thành câu hỏi:', ['かいしゃいんですか。', 'かかいしゃいんです。', 'かいしゃいんかです。', 'かいしゃいんですね。'], 'か ở cuối.'],
    ['Điền: ベトナム＿ きました。', ['から', 'の', 'を', 'は'], 'から = từ.'],
    ['Người Việt Nam là:', ['ベトナムじん', 'ベトナムご', 'にほんじん', 'ベトナムさん'], '…じん = người nước….'],
    ['Câu nói đầu tiên khi gặp lần đầu:', ['はじめまして', 'よろしく', 'さようなら', 'しつれいします'], 'はじめまして.'],
    ['Có thêm さん cho tên mình không?', ['Không', 'Có', 'Chỉ khi viết', 'Chỉ với bạn'], 'さん chỉ dành cho người khác.'],
    ['Hỏi sở thích:', ['しゅみは なんですか', 'しゅみは どこですか', 'おなまえは なんですか', 'しごとは なんですか'], 'しゅみ = sở thích.'],
  ],
  listen: sents(`
おなまえは なんですか。|onamae wa nan desu ka.|Tên anh chị là gì?
おしごとは なんですか。|oshigoto wa nan desu ka.|Anh chị làm nghề gì?
どこから きましたか。|doko kara kimashita ka.|Anh chị từ đâu đến?
はい、そうです。|hai, soo desu.|Vâng, đúng thế.
いいえ、ちがいます。|iie, chigaimasu.|Không, không phải.
わたしも かいしゃいんです。|watashi mo kaishain desu.|Tôi cũng là nhân viên công ty.`),
  read: { text: 'はじめまして。\nわたしは ナムです。\nベトナムから きました。\nかいしゃいんじゃ ありません。がくせいです。\nしゅみは サッカーです。\nどうぞ よろしく。', rom: 'hajimemashite. watashi wa namu desu. betonamu kara kimashita. kaishain ja arimasen. gakusee desu. shumi wa sakkaa desu. doozo yoroshiku.', vi: 'Hân hạnh. Tôi là Nam. Tôi đến từ Việt Nam. Tôi không phải nhân viên công ty, tôi là sinh viên. Sở thích là bóng đá. Mong được giúp đỡ.', q: [['Nam làm gì?', ['Sinh viên', 'Nhân viên công ty', 'Bác sĩ']], ['Sở thích của Nam?', ['Bóng đá', 'Du lịch', 'Đọc sách']], ['Nam đến từ đâu?', ['Việt Nam', 'Nhật', 'Mỹ']]] },
  write: answers(`
はじめまして|hân hạnh (lần đầu gặp)
ベトナムじん|người Việt Nam
しごと|công việc
しゅみ|sở thích
りょこう|du lịch
がくせいです|(tôi) là sinh viên
よろしく|mong được giúp đỡ`),
  quiz: [
    ['は trong “わたしは” dùng để:', ['Nêu chủ đề', 'Chỉ sở hữu', 'Chỉ tân ngữ', 'Hỏi']],
    ['Trả lời đồng ý lịch sự:', ['はい', 'うん', 'いいえ', 'ね']],
    ['から trong “ベトナムから”:', ['từ', 'đến', 'ở', 'và']],
    ['“Nhân viên công ty” là:', ['かいしゃいん', 'がくせい', 'せんせい', 'いしゃ']],
    ['Câu nào là câu hỏi?', ['がくせいですか。', 'がくせいです。', 'がくせいですね。', 'がくせいじゃ ありません。']],
    ['Câu kết bài tự giới thiệu:', ['どうぞ よろしく おねがいします', 'おやすみなさい', 'いただきます', 'すみません']],
  ],
  homework: ['Viết bài tự giới thiệu 5 câu của chính bạn.', 'Ghi âm bài đó, nghe lại, đọc đến khi trôi chảy dưới 30 giây.', 'Đặt 3 câu hỏi か để hỏi một người bạn tưởng tượng.'],
},
{
  id: 'j10', title: 'これ, それ, あれ và đề mini', test: true,
  goals: ['Chỉ đồ vật theo khoảng cách: này, đó, kia', 'Hỏi “đây là gì”, “của ai”, “bao nhiêu tiền”', 'Làm đề mini 30 câu kiểu JLPT N5 (từ vựng, ngữ pháp, đọc, nghe)'],
  intro: [
    { h: 'Ba khoảng cách', t: '**こ** = gần người nói. **そ** = gần người nghe. **あ** = xa cả hai. **ど** = hỏi.\nこれ / それ / あれ / どれ đứng một mình. この / その / あの / どの **phải** đi trước danh từ.' },
    { h: 'Ôn tập trước khi thi', t: 'Đề mini lấy câu từ cả 10 bài. Nên làm ô Ôn bài trước ở vài bài, đọc lại bảng kana, rồi mới thi. Đề không có phần nói và viết, giống JLPT.' },
  ],
  words: words(`
これ|kore|cái này
それ|sore|cái đó
あれ|are|cái kia
この|kono|(cái)… này
どれ|dore|cái nào
かばん|kaban|cái cặp, túi
かぎ|kagi|chìa khóa
かさ|kasa|cái ô
じしょ|jisho|từ điển
いくら|ikura|bao nhiêu tiền`),
  dialog: lines(`
Mai|すみません、それは なんですか。|sumimasen, sore wa nan desu ka.|Cho hỏi, cái đó là gì ạ?
Ten|これは かさです。|kore wa kasa desu.|Đây là cái ô.
Mai|あの かばんは いくらですか。|ano kaban wa ikura desu ka.|Cái túi kia giá bao nhiêu?
Ten|さんぜんえんです。|sanzen en desu.|3000 yên ạ.
Mai|じゃ、あれを ください。|ja, are o kudasai.|Vậy cho tôi cái kia.`),
  grammar: [
    { h: 'これ và この', t: '**これは かさです** (cái này là ô). **この かさは…** (cái ô này thì…). Không nói “これ かさ”.', ex: sents(`
これは じしょです。|kore wa jisho desu.|Đây là từ điển.
この じしょは わたしのです。|kono jisho wa watashi no desu.|Quyển từ điển này là của tôi.
それは だれの かぎですか。|sore wa dare no kagi desu ka.|Đó là chìa khóa của ai?`) },
    { h: 'N を ください: cho tôi N', t: 'Câu mua hàng, gọi món quan trọng nhất. **ください** = làm ơn cho.', ex: sents(`
これを ください。|kore o kudasai.|Cho tôi cái này.
みずを ください。|mizu o kudasai.|Cho tôi nước.`) },
    { h: 'Giá tiền: いくら', t: 'Đơn vị là **えん** (yên). Một số mốc: ひゃく (100), ごひゃく (500), せん (1000), にせん (2000), さんぜん (3000).', ex: sents(`
いくらですか。|ikura desu ka.|Bao nhiêu tiền?
ごひゃくえんです。|gohyaku en desu.|500 yên.`) },
  ],
  mistakes: ['Nói “この は” thay cho これは.', 'Lẫn それ và あれ: それ gần người nghe, あれ xa cả hai.', 'Đọc えん thành “en-n” nặng: chỉ e-n hai nhịp.'],
  drills: [
    ['Vật trên tay người nghe, bạn gọi là:', ['それ', 'これ', 'あれ', 'どれ'], 'Gần người nghe: そ.'],
    ['“Cái ô này”:', ['この かさ', 'これ かさ', 'かさ この', 'これの かさ'], 'この + danh từ.'],
    ['“Cho tôi cái này”:', ['これを ください', 'これは ください', 'ください これを', 'これの ください'], 'N を ください.'],
    ['Hỏi giá:', ['いくらですか', 'なんですか', 'どこですか', 'だれですか'], 'いくら = bao nhiêu tiền.'],
    ['“Của ai” là:', ['だれの', 'なんの', 'どこの', 'どれの'], 'だれ = ai.'],
    ['“わたしのです” nghĩa là:', ['Là của tôi', 'Là tôi', 'Không phải tôi', 'Của anh'], 'の thay cho danh từ đã nói.'],
    ['1000 yên:', ['せんえん', 'ひゃくえん', 'まんえん', 'じゅうえん'], 'せん = 1000.'],
    ['“Chìa khóa” là:', ['かぎ', 'かさ', 'かばん', 'かき'], 'かぎ có dấu ゛.'],
  ],
  listen: sents(`
それは なんですか。|sore wa nan desu ka.|Đó là gì?
あれは わたしの かばんです。|are wa watashi no kaban desu.|Kia là túi của tôi.
この ほんは いくらですか。|kono hon wa ikura desu ka.|Sách này bao nhiêu?
ごひゃくえんです。|gohyaku en desu.|500 yên.
みずを ください。|mizu o kudasai.|Cho tôi nước.
どれが いいですか。|dore ga ii desu ka.|Anh chị chọn cái nào?`),
  read: { text: 'これは わたしの かばんです。\nかばんの なかに、じしょと かぎが あります。\nあの かさは せんせいのです。\nじしょは にせんえんでした。', rom: 'kore wa watashi no kaban desu. kaban no naka ni, jisho to kagi ga arimasu. ano kasa wa sensee no desu. jisho wa nisen en deshita.', vi: 'Đây là túi của tôi. Trong túi có từ điển và chìa khóa. Cái ô kia là của thầy. Quyển từ điển giá 2000 yên.', q: [['Trong túi có gì?', ['Từ điển và chìa khóa', 'Cái ô', 'Sách và bút']], ['Cái ô của ai?', ['Của thầy', 'Của tôi', 'Của Mai']], ['Từ điển giá bao nhiêu?', ['2000 yên', '500 yên', '3000 yên']]] },
  write: answers(`
これ|cái này
かばん|cái túi
かぎ|chìa khóa
かさ|cái ô
じしょ|từ điển
いくらですか|bao nhiêu tiền ạ?
これを ください|cho tôi cái này`),
  quiz: [
    ['“Cái kia” (xa cả hai) là:', ['あれ', 'それ', 'これ', 'どれ']],
    ['Đi trước danh từ là:', ['この', 'これ', 'ここ', 'こちらは']],
    ['ください nghĩa là:', ['Cho tôi…', 'Cảm ơn', 'Xin lỗi', 'Tạm biệt']],
    ['Đơn vị tiền Nhật đọc là:', ['えん', 'ウォン', 'げん', 'ドル']],
    ['だれ nghĩa là:', ['Ai', 'Cái nào', 'Ở đâu', 'Khi nào']],
    ['“Cái nào” là:', ['どれ', 'だれ', 'どこ', 'いくら']],
  ],
  homework: ['Chỉ 10 đồ vật quanh bạn và hỏi – đáp これは なんですか.', 'Đóng vai mua hàng: hỏi giá rồi nói …を ください.', 'Sau khi thi, xem lại các câu sai và ôn đúng bài đó.'],
},
];
