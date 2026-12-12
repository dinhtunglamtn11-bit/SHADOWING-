// Khóa tiếng Nhật từ số 0: các bài bổ sung của chương 1 (7A, 9A, 9B, 9C). Cùng cấu trúc với data1.js, thêm:
// speed: 'kana|phiên âm' cho phần ⚡ Đọc nhanh (bài 7A)
// kanji: 'chữ|Hán Việt|đọc để nghe|âm on / kun|nghĩa|ví dụ' (bài 9B)
// words cột thứ 4: cách đọc kana của từ viết bằng kanji (dùng cho câu gõ)
// Số bài (“7A”…) và thư mục thẻ “Bài 7A” lấy từ mã bài, nên KHÔNG đổi mã bài đã phát hành.
// Nội dung CHƯA được người bản xứ rà. Sửa thì chạy lại tests/index.html (t-jacourse.js).
import { words, lines, sents, answers, kanji } from './fmt.js';

export const PART3 = [
{
  id: 'j7a', title: 'Luyện đọc kana: chữ dễ nhầm và đọc nhanh', lab: { mode: 'abc', abc: 'table', lg: 'kb' },
  goals: ['Không nhầm các cặp シ / ツ, ソ / ン, ぬ / め, ね / れ / わ', 'Đọc cả từ một lần thay vì đánh vần từng chữ', 'Đọc nhanh 20 từ kana liên tiếp'],
  intro: [
    { h: 'Bốn chữ katakana hay nhầm nhất', t: '**シ (shi)** và **ツ (tsu)**: シ có hai chấm xếp **dọc** bên trái, nét dài **hất từ dưới lên**. ツ có hai chấm xếp **ngang** ở trên, nét dài **kéo từ trên xuống**.\n**ン (n)** và **ソ (so)**: cùng một chấm. ン chấm nằm ngang, nét **hất lên**; ソ chấm đứng, nét **kéo xuống**.\nMẹo: シ và ン “nhìn từ dưới lên”, ツ và ソ “rơi từ trên xuống”.' },
    { h: 'Hiragana hay nhầm', t: '**ぬ / め**: ぬ có cái đuôi cuộn, め không.\n**ね / れ / わ**: ね cuộn đuôi, れ đá chân ra ngoài, わ cong vào trong.\n**る / ろ**: る có viên ngọc cuối nét.\n**さ / き / ち**: き hai nét ngang, さ một nét; ち bụng quay sang phải.\n**は / ほ**: ほ có thêm một nét ngang, nét dọc không nhô lên trên.' },
    { h: 'Cách luyện đọc nhanh', t: '1. Đọc to, mỗi ngày 5 phút.\n2. Nhìn **cả từ** rồi mới đọc, đừng đọc rời từng chữ.\n3. Che phiên âm; vấp chữ nào thì viết chữ đó 5 lần.\n4. Làm ô ⚡ Đọc nhanh nhiều lượt, cố giảm số giây mỗi từ.' },
  ],
  words: words(`
シャツ|shatsu|áo sơ mi
ツアー|tsuaa|chuyến du lịch theo đoàn
ソファ|sofa|ghế sô-pha
ワイン|wain|rượu vang
ボタン|botan|cái nút
ぬの|nuno|tấm vải
めがね|megane|kính đeo mắt
ねつ|netsu|cơn sốt
れいぞうこ|reezooko|tủ lạnh
ろうそく|roosoku|cây nến`),
  dialog: lines(`
Ken|めがねは どこ？|megane wa doko?|Kính của tớ đâu rồi?
Mai|ソファの うえ。|sofa no ue.|Trên ghế sô-pha.
Ken|シャツは？|shatsu wa?|Còn áo sơ mi?
Mai|れいぞうこの となり。|reezooko no tonari.|Cạnh tủ lạnh.
Ken|えっ、れいぞうこ？|e', reezooko?|Hả, tủ lạnh á?
Mai|ねつ、ある？|netsu, aru?|Cậu bị sốt đấy à?`),
  grammar: [
    { h: 'Đọc theo cụm: từ + trợ từ', t: 'Câu tiếng Nhật ít khi có dấu cách. Hãy tách theo **cụm “từ + trợ từ”**: ソファの / うえに / めがねが / ある. Chữ kanji, katakana và trợ từ chính là chỗ để mắt nhận ra ranh giới.', ex: sents(`
ソファの うえに めがねが ある。|sofa no ue ni megane ga aru.|Có cái kính trên sô-pha.
へやに れいぞうこが ある。|heya ni reezooko ga aru.|Trong phòng có tủ lạnh.`) },
    { h: 'Ba chữ đọc khác khi làm trợ từ', t: 'Trợ từ **は** đọc **wa**, **へ** đọc **e**, **を** đọc **o**. Cũng chữ đó nhưng nằm **trong từ** thì đọc bình thường: はな (hana), へや (heya).', ex: sents(`
はなは きれい。|hana wa kiree.|Hoa thì đẹp.
へやへ いく。|heya e iku.|Đi vào phòng.
ほんを よむ。|hon o yomu.|Đọc sách.`) },
  ],
  mistakes: ['Đoán chữ シ / ツ theo “trông giống” mà không nhìn hướng hai chấm.', 'Đánh vần từng chữ: đọc chậm và quên mất đầu câu.', 'Đọc へ trong へや thành “e”: chỉ trợ từ へ mới đọc “e”.'],
  drills: [
    ['Chữ katakana nào đọc là “shi”?', ['シ', 'ツ', 'ソ', 'ン'], 'シ: chấm xếp dọc, nét hất lên.'],
    ['Chữ katakana nào đọc là “tsu”?', ['ツ', 'シ', 'ン', 'ソ'], 'ツ: chấm xếp ngang, nét kéo xuống.'],
    ['Chữ katakana nào đọc là “so”?', ['ソ', 'ン', 'シ', 'リ'], 'ソ kéo từ trên xuống.'],
    ['Chữ katakana nào đọc là “n”?', ['ン', 'ソ', 'ノ', 'ツ'], 'ン hất từ dưới lên.'],
    ['Chữ hiragana nào đọc là “me”?', ['め', 'ぬ', 'ね', 'の'], 'め không có đuôi cuộn.'],
    ['Chữ hiragana nào đọc là “re”?', ['れ', 'ね', 'わ', 'る'], 'れ đá chân ra ngoài.'],
    ['Chữ hiragana nào đọc là “ro”?', ['ろ', 'る', 'ら', 'そ'], 'ろ không có viên ngọc.'],
    ['Chữ katakana nào đọc là “ta”?', ['タ', 'ク', 'ケ', 'ヌ'], 'タ là ク thêm một gạch giữa.'],
    ['シャツ đọc thế nào?', ['shatsu', 'tsashi', 'shashi', 'tsatsu'], 'シャ = sha, ツ = tsu.'],
    ['Trong “へやへ”, hai chữ へ đọc là:', ['he rồi e', 'e rồi he', 'he rồi he', 'e rồi e'], 'へや là từ (he), へ sau đó là trợ từ (e).'],
  ],
  listen: sents(`
シーツ|shiitsu|ga trải giường
ソーセージ|sooseeji|xúc xích
ぬるい|nurui|âm ấm
めいし|meeshi|danh thiếp
わすれる|wasureru|quên
ツナ|tsuna|cá ngừ hộp
ソファの うえ。|sofa no ue.|Trên ghế sô-pha.`),
  read: { text: 'へやに ソファと れいぞうこが ある。\nソファの うえに シャツと めがね。\nれいぞうこの なかに ワインと ソーセージ。', rom: 'heya ni sofa to reezooko ga aru. sofa no ue ni shatsu to megane. reezooko no naka ni wain to sooseeji.', vi: 'Trong phòng có sô-pha và tủ lạnh. Trên sô-pha có áo sơ mi và kính. Trong tủ lạnh có rượu vang và xúc xích.', q: [['Trong tủ lạnh có gì?', ['Rượu vang và xúc xích', 'Áo sơ mi và kính', 'Nến và vải']], ['Kính ở đâu?', ['Trên sô-pha', 'Trong tủ lạnh', 'Dưới bàn']], ['Trong phòng có gì?', ['Sô-pha và tủ lạnh', 'Sô-pha và bàn', 'Tủ lạnh và giường']]] },
  write: answers(`
シャツ|áo sơ mi
ソファ|ghế sô-pha
ワイン|rượu vang
ぬの|tấm vải
めがね|kính đeo mắt
れいぞうこ|tủ lạnh
ろうそく|cây nến
ねつ|cơn sốt`),
  speed: sents(`
シーツ|shiitsu|
ツナ|tsuna|
ソース|soosu|
パソコン|pasokon|
エアコン|eakon|
ハンバーガー|hanbaagaa|
ぬるい|nurui|
めいし|meeshi|
わすれる|wasureru|
さかな|sakana|
きもち|kimochi|
ちから|chikara|
マスク|masuku|
タオル|taoru|
クラス|kurasu|
ルール|ruuru|
ロシア|roshia|
アメリカ|amerika|`),
  quiz: [
    ['Cặp nào khác nhau ở hướng nét dài?', ['ソ / ン', 'ア / イ', 'ロ / コ']],
    ['Hai chấm của ツ xếp thế nào?', ['Xếp ngang', 'Xếp dọc', 'Không có chấm']],
    ['Trợ từ へ đọc là:', ['e', 'he', 'o', 'wa']],
    ['“Tủ lạnh” là:', ['れいぞうこ', 'ろうそく', 'めがね', 'ぬの']],
    ['“Kính đeo mắt” là:', ['めがね', 'ぬがね', 'めかね', 'めがれ']],
    ['“Áo sơ mi” viết đúng là:', ['シャツ', 'ツャシ', 'シャシ', 'ツャツ']],
  ],
  homework: ['Viết 10 lần mỗi chữ シ ツ ソ ン, đúng hướng nét.', 'Chụp một nhãn hàng hay thực đơn tiếng Nhật trên mạng và đọc to hết phần kana.', 'Làm ⚡ Đọc nhanh mỗi ngày một lượt trong một tuần, ghi lại số giây.'],
},
{
  id: 'j9a', title: 'Câu và động từ: thể ます',
  goals: ['Đặt câu đúng trật tự, dùng trợ từ を に で へ と', 'Chia động từ sang thể lịch sự ます', 'Nói được quá khứ và phủ định'],
  intro: [
    { h: 'Động từ đứng cuối', t: 'Câu tiếng Nhật: **chủ đề – (thời gian, nơi chốn) – vật – động từ**. Trợ từ cho biết vai trò của từng cụm nên có thể đổi chỗ các cụm, riêng **động từ luôn ở cuối**.' },
    { h: 'Ba nhóm động từ', t: '**Nhóm 1** (đa số): đổi âm cuối từ hàng u sang hàng i rồi thêm ます: かく → かきます, のむ → のみます, いく → いきます.\n**Nhóm 2** (nhiều động từ đuôi -いる, -える): bỏ る thêm ます: たべる → たべます, みる → みます, ねる → ねます, おきる → おきます.\n**Nhóm 3** (bất quy tắc): する → します, くる → きます.\nLưu ý: **かえる** (về) trông như nhóm 2 nhưng thuộc nhóm 1: かえります.' },
    { h: 'Vì sao học ます trước', t: 'Thể ます lịch sự, dùng được với hầu hết mọi người, và đề JLPT N5 gặp rất nhiều. Từ điển lại ghi **thể thường** (よむ), nên cần biết đổi qua lại.' },
  ],
  words: words(`
たべます|tabemasu|ăn
のみます|nomimasu|uống
いきます|ikimasu|đi
きます|kimasu|đến
みます|mimasu|xem, nhìn
よみます|yomimasu|đọc
かきます|kakimasu|viết
します|shimasu|làm
ねます|nemasu|đi ngủ
おきます|okimasu|thức dậy`),
  dialog: lines(`
Tanaka|マイさんは あさ なんじに おきますか。|mai-san wa asa nanji ni okimasu ka.|Buổi sáng Mai dậy lúc mấy giờ?
Mai|ろくじに おきます。|rokuji ni okimasu.|Em dậy lúc 6 giờ.
Tanaka|あさごはんを たべますか。|asagohan o tabemasu ka.|Em có ăn sáng không?
Mai|いいえ、たべません。コーヒーを のみます。|iie, tabemasen. koohii o nomimasu.|Không, em không ăn. Em uống cà phê.
Tanaka|きのう なにを しましたか。|kinoo nani o shimashita ka.|Hôm qua em làm gì?
Mai|ともだちと えいがを みました。|tomodachi to eega o mimashita.|Em xem phim với bạn.`),
  grammar: [
    { h: 'Bốn dạng của ます', t: '**ます** làm, sẽ làm\n**ません** không làm\n**ました** đã làm\n**ませんでした** đã không làm\nTiếng Nhật không chia riêng thì tương lai: たべます là “ăn” hoặc “sẽ ăn”.', ex: sents(`
たべます。|tabemasu.|Tôi ăn.
たべません。|tabemasen.|Tôi không ăn.
たべました。|tabemashita.|Tôi đã ăn.
たべませんでした。|tabemasen deshita.|Tôi đã không ăn.`) },
    { h: 'Trợ từ của động từ', t: '**を** vật bị tác động\n**に** đích đến; thời điểm (しちじに)\n**で** nơi **làm việc gì**; phương tiện (バスで)\n**へ** hướng đi (đọc e)\n**と** cùng với ai\n**から … まで** từ … đến …', ex: sents(`
がっこうに いきます。|gakkoo ni ikimasu.|Đi đến trường.
がっこうで べんきょうします。|gakkoo de benkyoo shimasu.|Học ở trường.
バスで いきます。|basu de ikimasu.|Đi bằng xe buýt.
くじから ごじまで。|kuji kara goji made.|Từ 9 giờ đến 5 giờ.`) },
    { h: 'Mời và rủ: ませんか, ましょう', t: '**〜ませんか** = … không? (mời lịch sự). **〜ましょう** = cùng … đi.', ex: sents(`
コーヒーを のみませんか。|koohii o nomimasen ka.|Uống cà phê không?
ええ、のみましょう。|ee, nomimashoo.|Vâng, cùng uống nào.`) },
  ],
  mistakes: ['Dùng で cho đích đến: phải là がっこうに / へ いきます.', 'Quá khứ phủ định thiếu でした: phải là たべませんでした.', 'Chia かえる thành かえます: đúng là かえります.'],
  drills: [
    ['Thể ます của よむ (đọc) là:', ['よみます', 'よむます', 'よます', 'よります'], 'Nhóm 1: む → み.'],
    ['Thể ます của たべる là:', ['たべます', 'たべります', 'たべるます', 'たびます'], 'Nhóm 2: bỏ る.'],
    ['する đổi thành:', ['します', 'すります', 'すます', 'するます'], 'Bất quy tắc.'],
    ['くる (đến) đổi thành:', ['きます', 'くります', 'くます', 'こます'], 'Bất quy tắc.'],
    ['かえる (về) đổi thành:', ['かえります', 'かえます', 'かえるます', 'かいます'], 'Ngoại lệ thuộc nhóm 1.'],
    ['“Đã không ăn” là:', ['たべませんでした', 'たべません', 'たべました', 'たべないでした'], 'ません + でした.'],
    ['Điền: えき＿ まちます。(chờ ở ga)', ['で', 'を', 'へ', 'が'], 'Nơi làm việc gì dùng で.'],
    ['Điền: みず＿ のみます。', ['を', 'に', 'で', 'へ'], 'Vật bị tác động dùng を.'],
    ['Điền: ろくじ＿ おきます。', ['に', 'を', 'で', 'と'], 'Thời điểm dùng に.'],
    ['“Cùng với bạn” là:', ['ともだちと', 'ともだちを', 'ともだちで', 'ともだちへ'], 'と = cùng với.'],
  ],
  listen: sents(`
がっこうへ いきます。|gakkoo e ikimasu.|Tôi đi đến trường.
ほんを よみました。|hon o yomimashita.|Tôi đã đọc sách.
にくは たべません。|niku wa tabemasen.|Thịt thì tôi không ăn.
えきで ともだちに あいます。|eki de tomodachi ni aimasu.|Tôi gặp bạn ở nhà ga.
きのうは ねませんでした。|kinoo wa nemasen deshita.|Hôm qua tôi không ngủ.
バスで きました。|basu de kimashita.|Tôi đã đến bằng xe buýt.`),
  read: { text: 'わたしは まいにち しちじに おきます。\nパンを たべます。\nそれから がっこうへ いきます。\nきのうは がっこうへ いきませんでした。\nうちで ほんを よみました。', rom: 'watashi wa mainichi shichiji ni okimasu. pan o tabemasu. sorekara gakkoo e ikimasu. kinoo wa gakkoo e ikimasen deshita. uchi de hon o yomimashita.', vi: 'Ngày nào tôi cũng dậy lúc 7 giờ. Tôi ăn bánh mì. Sau đó đi đến trường. Hôm qua tôi không đến trường. Tôi đọc sách ở nhà.', q: [['Người viết dậy lúc mấy giờ?', ['7 giờ', '6 giờ', '9 giờ']], ['Người viết ăn gì?', ['Bánh mì', 'Cơm', 'Sushi']], ['Hôm qua người viết làm gì?', ['Đọc sách ở nhà', 'Đi học', 'Xem phim']]] },
  write: answers(`
たべます|ăn (lịch sự)
のみます|uống (lịch sự)
いきます|đi (lịch sự)
みました|đã xem
いきません|không đi
ねます|đi ngủ
おきます|thức dậy
ほんを よみます|đọc sách`),
  quiz: [
    ['Động từ đứng ở đâu trong câu?', ['Cuối câu', 'Đầu câu', 'Sau chủ đề ngay']],
    ['ました diễn tả:', ['Đã làm', 'Sẽ làm', 'Không làm', 'Đang làm']],
    ['で trong “バスで” là:', ['Phương tiện', 'Đích đến', 'Sở hữu', 'Chủ đề']],
    ['“Đọc sách không?” (rủ) là:', ['ほんを よみませんか', 'ほんを よみません', 'ほんを よみました', 'ほんを よみますね']],
    ['“Cùng uống nào” là:', ['のみましょう', 'のみません', 'のみました', 'のみます']],
    ['から … まで nghĩa là:', ['từ … đến …', 'vì … nên …', 'cả … lẫn …', 'của … và …']],
  ],
  homework: ['Viết 5 câu kể một ngày của bạn bằng thể ます.', 'Đổi 5 câu đó sang quá khứ, rồi sang phủ định.', 'Trước khi ngủ, tự hỏi きょう なにを しましたか và trả lời to.'],
},
{
  id: 'j9b', title: 'Kanji nhập môn: 40 chữ',
  goals: ['Hiểu kanji là gì, âm on và âm kun', 'Nhận mặt 40 kanji thông dụng và nghĩa của chúng', 'Đọc được các từ ghép đơn giản như 日本, 出口, 大学'],
  intro: [
    { h: 'Kanji là chữ Hán', t: 'Người Việt có lợi thế: nhiều kanji đọc theo **Hán Việt** đã biết nghĩa (大 đại = to, 学 học, 先 tiên = trước, 生 sinh). Trong bảng dưới có ghi âm Hán Việt.' },
    { h: 'Âm on và âm kun', t: '**Âm on** (mượn từ tiếng Hán) hay dùng trong **từ ghép**: 大学 = だい+がく.\n**Âm kun** (âm thuần Nhật) hay dùng khi chữ **đứng một mình** hoặc có đuôi kana: 大きい = おお+きい.\nĐừng cố thuộc mọi âm cùng lúc: **học theo từ**.' },
    { h: 'Cách học kanji', t: 'Mỗi ngày 5 chữ: nhìn hình, nhớ nghĩa, viết theo thứ tự nét (trên trước dưới sau, trái trước phải sau), rồi đọc từ ví dụ. Hôm sau ôn lại trước khi học chữ mới. Chia bài này ra **ít nhất 4–8 ngày**.' },
  ],
  kanji: kanji(`
一|nhất|いち|いち・ひと|một|一人 (ひとり) một người
二|nhị|に|に・ふた|hai|二人 (ふたり) hai người
三|tam|さん|さん・みっ|ba|三月 (さんがつ) tháng 3
四|tứ|よん|よん・し・よっ|bốn|四月 (しがつ) tháng 4
五|ngũ|ご|ご・いつ|năm (5)|五人 (ごにん) năm người
六|lục|ろく|ろく・むっ|sáu|六百 (ろっぴゃく) sáu trăm
七|thất|なな|なな・しち|bảy|七月 (しちがつ) tháng 7
八|bát|はち|はち・やっ|tám|八百 (はっぴゃく) tám trăm
九|cửu|きゅう|きゅう・く・ここの|chín|九月 (くがつ) tháng 9
十|thập|じゅう|じゅう・とお|mười|十月 (じゅうがつ) tháng 10
百|bách|ひゃく|ひゃく|trăm|三百 (さんびゃく) ba trăm
千|thiên|せん|せん・ち|nghìn|三千 (さんぜん) ba nghìn
万|vạn|まん|まん・ばん|mười nghìn|一万円 (いちまんえん) 10.000 yên
円|viên|えん|えん・まる|yên; hình tròn|百円 (ひゃくえん) 100 yên
日|nhật|ひ|にち・じつ・ひ・か|ngày; mặt trời|日本 (にほん) nước Nhật
月|nguyệt|つき|げつ・がつ・つき|trăng; tháng|月曜日 (げつようび) thứ Hai
火|hỏa|ひ|か・ひ|lửa|火曜日 (かようび) thứ Ba
水|thủy|みず|すい・みず|nước|水曜日 (すいようび) thứ Tư
木|mộc|き|もく・き|cây, gỗ|木曜日 (もくようび) thứ Năm
金|kim|かね|きん・かね|vàng; tiền|金曜日 (きんようび) thứ Sáu
土|thổ|つち|ど・つち|đất|土曜日 (どようび) thứ Bảy
人|nhân|ひと|じん・にん・ひと|người|日本人 (にほんじん) người Nhật
子|tử|こ|し・こ|con, trẻ|子ども (こども) trẻ con
女|nữ|おんな|じょ・おんな|nữ|女の人 (おんなのひと) người phụ nữ
男|nam|おとこ|だん・なん・おとこ|nam|男の人 (おとこのひと) người đàn ông
大|đại|おおきい|だい・たい・おお|to, lớn|大学 (だいがく) đại học
小|tiểu|ちいさい|しょう・ちい|nhỏ|小学校 (しょうがっこう) tiểu học
上|thượng|うえ|じょう・うえ|trên|上手 (じょうず) giỏi
下|hạ|した|か・げ・した|dưới|地下 (ちか) tầng hầm
中|trung|なか|ちゅう・なか|giữa, trong|中国 (ちゅうごく) Trung Quốc
山|sơn|やま|さん・やま|núi|火山 (かざん) núi lửa
川|xuyên|かわ|せん・かわ|sông|小川 (おがわ) con suối
口|khẩu|くち|こう・くち|miệng; cửa|入口 (いりぐち) lối vào
出|xuất|でる|しゅつ・で・だ|ra|出口 (でぐち) lối ra
入|nhập|はいる|にゅう・はい・い|vào|入口 (いりぐち) lối vào
学|học|がく|がく・まな|học|学生 (がくせい) học sinh
校|hiệu|こう|こう|trường|学校 (がっこう) trường học
先|tiên|さき|せん・さき|trước|先生 (せんせい) giáo viên
生|sinh|せい|せい・しょう・い・う|sống; sinh ra|先生 (せんせい) giáo viên
本|bản|ほん|ほん・もと|sách; gốc|日本 (にほん) nước Nhật`),
  words: words(`
日本|nihon|nước Nhật|にほん
大学|daigaku|trường đại học|だいがく
出口|deguchi|lối ra|でぐち
入口|iriguchi|lối vào|いりぐち
大人|otona|người lớn|おとな
男の人|otoko no hito|người đàn ông|おとこのひと
女の人|onna no hito|người phụ nữ|おんなのひと
一人|hitori|một người|ひとり
百円|hyaku en|một trăm yên|ひゃくえん
火山|kazan|núi lửa|かざん`),
  dialog: lines(`
Mai|すみません、出口は どこですか。|sumimasen, deguchi wa doko desu ka.|Cho hỏi, lối ra ở đâu ạ?
Tanaka|あそこです。入口の となりです。|asoko desu. iriguchi no tonari desu.|Đằng kia. Cạnh lối vào.
Mai|あの 男の人は 先生ですか。|ano otoko no hito wa sensee desu ka.|Người đàn ông kia là giáo viên ạ?
Tanaka|いいえ、あの 女の人が 先生です。|iie, ano onna no hito ga sensee desu.|Không, người phụ nữ kia mới là giáo viên.
Mai|日本の 大学は 大きいですね。|nihon no daigaku wa ookii desu ne.|Trường đại học Nhật to nhỉ.`),
  grammar: [
    { h: 'Thứ trong tuần', t: 'Bảy ngày ghép từ bảy chữ: **日** (CN) **月** (Hai) **火** (Ba) **水** (Tư) **木** (Năm) **金** (Sáu) **土** (Bảy), thêm **曜日** (ようび).', ex: sents(`
日曜日|nichiyoobi|Chủ nhật
月曜日|getsuyoobi|thứ Hai
金曜日|kin-yoobi|thứ Sáu
きょうは 水曜日です。|kyoo wa suiyoobi desu.|Hôm nay là thứ Tư.`) },
    { h: 'Kanji đi với kana (okurigana)', t: 'Phần **gốc nghĩa** viết kanji, phần **biến đổi** viết hiragana: 大**きい**, 出**ます**, 入**ります**. Đọc cả cụm như một từ.', ex: sents(`
大きい|ookii|to
小さい|chiisai|nhỏ
出ます|demasu|đi ra
入ります|hairimasu|đi vào`) },
  ],
  mistakes: ['Cố thuộc hết âm on, kun trước khi biết từ nào dùng âm đó.', 'Viết sai thứ tự nét nên chữ méo và khó tra.', 'Nhầm 人 với 入, và 大 với 犬 (chó) vì chỉ khác một chấm.'],
  drills: [
    ['Chữ 山 nghĩa là:', ['Núi', 'Sông', 'Ruộng', 'Cây'], '山 sơn = núi.'],
    ['Chữ nào là “nước”?', ['水', '木', '火', '土'], '水 thủy.'],
    ['出口 nghĩa là:', ['Lối ra', 'Lối vào', 'Miệng núi', 'Cửa sổ'], '出 ra + 口 cửa.'],
    ['大学 đọc là:', ['だいがく', 'おおがく', 'だいこう', 'たいがく'], 'Từ ghép dùng âm on.'],
    ['三百 đọc là:', ['さんびゃく', 'さんひゃく', 'さんぴゃく', 'みひゃく'], 'Biến âm: ひゃく → びゃく.'],
    ['Thứ Hai là:', ['月曜日', '火曜日', '日曜日', '金曜日'], '月 nguyệt.'],
    ['Chữ nào nghĩa là “người”?', ['人', '入', '大', '八'], '人 nhân; 入 là vào.'],
    ['“Một người” đọc là:', ['ひとり', 'いちにん', 'いちじん', 'ひとじん'], 'Đếm người đặc biệt: ひとり, ふたり.'],
    ['先生 nghĩa là:', ['Giáo viên', 'Học sinh', 'Trường học', 'Sinh viên'], '先 trước + 生 sinh.'],
    ['百円 là bao nhiêu?', ['100 yên', '1.000 yên', '10.000 yên', '10 yên'], '百 = trăm.'],
  ],
  listen: sents(`
日曜日です。|nichiyoobi desu.|Là Chủ nhật.
三百円です。|sanbyaku en desu.|300 yên.
水を ください。|mizu o kudasai.|Cho tôi nước.
山の 上です。|yama no ue desu.|Ở trên núi.
子どもが 一人 います。|kodomo ga hitori imasu.|Có một đứa trẻ.
小さい 川が あります。|chiisai kawa ga arimasu.|Có một con sông nhỏ.`),
  read: { text: 'わたしは 日本の 大学の 学生です。\n大学は 山の 下に あります。\n入口は 小さいです。\n先生は 女の人です。', rom: 'watashi wa nihon no daigaku no gakusee desu. daigaku wa yama no shita ni arimasu. iriguchi wa chiisai desu. sensee wa onna no hito desu.', vi: 'Tôi là sinh viên một trường đại học ở Nhật. Trường ở dưới chân núi. Lối vào thì nhỏ. Giáo viên là một người phụ nữ.', q: [['Trường đại học ở đâu?', ['Dưới chân núi', 'Cạnh sông', 'Trên núi']], ['Lối vào thế nào?', ['Nhỏ', 'To', 'Đông']], ['Giáo viên là ai?', ['Một người phụ nữ', 'Một người đàn ông', 'Một đứa trẻ']]] },
  write: answers(`
にほん|cách đọc của 日本
だいがく|cách đọc của 大学
でぐち|cách đọc của 出口
いりぐち|cách đọc của 入口
ひとり|cách đọc của 一人
ひゃくえん|cách đọc của 百円
やま|cách đọc của 山
みず|cách đọc của 水
がっこう|cách đọc của 学校
せんせい|cách đọc của 先生`),
  quiz: [
    ['Âm on thường dùng khi:', ['Chữ nằm trong từ ghép', 'Chữ đứng một mình', 'Viết katakana']],
    ['金曜日 là thứ mấy?', ['Thứ Sáu', 'Thứ Năm', 'Thứ Bảy', 'Chủ nhật']],
    ['入口 nghĩa là:', ['Lối vào', 'Lối ra', 'Người vào', 'Miệng to']],
    ['女 nghĩa là:', ['Nữ', 'Nam', 'Trẻ con', 'Người lớn']],
    ['万 là:', ['10.000', '1.000', '100', '100.000']],
    ['Chữ nào là “trên”?', ['上', '下', '中', '土']],
    ['中国 là nước nào?', ['Trung Quốc', 'Nhật Bản', 'Hàn Quốc', 'Việt Nam']],
  ],
  homework: ['Viết mỗi chữ 5 lần đúng thứ tự nét, chia 8 ngày, mỗi ngày 5 chữ.', 'Làm thẻ giấy: mặt trước kanji, mặt sau nghĩa và từ ví dụ.', 'Tìm trên ảnh đường phố Nhật các chữ 出口, 入口, 円.'],
},
{
  id: 'j9c', title: 'Tự học tiếp: số, giờ, gõ tiếng Nhật, tra từ',
  goals: ['Đọc số đến hàng nghìn, kể cả các âm biến đổi', 'Hỏi và nói giờ phút', 'Gõ được tiếng Nhật trên máy tính và điện thoại', 'Tự tra được một từ mới gặp trong câu'],
  intro: [
    { h: 'Số đếm', t: '1–10: いち, に, さん, よん, ご, ろく, なな, はち, きゅう, じゅう.\nGhép như tiếng Việt: にじゅう (20), さんじゅうご (35).\n**Trăm**: ひゃく, にひゃく, **さんびゃく**, よんひゃく, ごひゃく, **ろっぴゃく**, ななひゃく, **はっぴゃく**, きゅうひゃく.\n**Nghìn**: せん, にせん, **さんぜん**, よんせん, ごせん, ろくせん, ななせん, **はっせん**, きゅうせん.\n**Vạn**: いちまん (10.000).' },
    { h: 'Gõ tiếng Nhật', t: '**Windows**: Cài đặt → Thời gian & ngôn ngữ → Ngôn ngữ & khu vực → Thêm ngôn ngữ → 日本語 (Microsoft IME). Đổi bàn phím bằng **Windows + Space**; **Alt + `** bật / tắt gõ kana.\nGõ bằng chữ Latinh, máy tự đổi ra kana; bấm **Space** để chọn kanji, **Enter** để chốt, **F7** đổi sang katakana.\n**Điện thoại**: thêm bàn phím tiếng Nhật, chọn kiểu **Romaji** cho dễ lúc đầu.' },
    { h: 'Tra một từ mới', t: '**1. Bỏ trợ từ**: がっこうで → がっこう.\n**2. Đưa động từ về thể từ điển**: よみました → よむ, たべません → たべる.\n**3. Tra**: từ điển Mazii (mazii.net, chọn Nhật – Việt), hoặc jisho.org (tiếng Anh, tra được cả theo nét và bộ của kanji). Trong app, chạm vào từ ở phụ đề hoặc bài đọc để dùng **Tra từ** (cần mạng, nghĩa tiếng Anh).\n**4. Ghi vào Sổ thẻ** kèm câu bạn gặp.' },
  ],
  words: words(`
いま|ima|bây giờ
なんじ|nanji|mấy giờ
ごぜん|gozen|buổi sáng (trước 12 giờ)
ごご|gogo|buổi chiều (sau 12 giờ)
はん|han|rưỡi
すうじ|suuji|chữ số
でんわばんごう|denwa bangoo|số điện thoại
まいにち|mainichi|mỗi ngày
ことば|kotoba|từ ngữ
いみ|imi|ý nghĩa`),
  dialog: lines(`
Mai|いま なんじですか。|ima nanji desu ka.|Bây giờ mấy giờ ạ?
Tanaka|ごご よじはんです。|gogo yoji han desu.|4 giờ rưỡi chiều.
Mai|でんわばんごうは なんばんですか。|denwa bangoo wa nanban desu ka.|Số điện thoại của anh là số mấy?
Tanaka|ゼロきゅうゼロの いちにさんよんの ごろくななはちです。|zero kyuu zero no ichi ni san yon no go roku nana hachi desu.|090-1234-5678.
Mai|この ことばの いみは なんですか。|kono kotoba no imi wa nan desu ka.|Từ này nghĩa là gì?
Tanaka|じしょで しらべましょう。|jisho de shirabemashoo.|Mình tra từ điển nhé.`),
  grammar: [
    { h: 'Giờ: 〜じ', t: 'Số + **じ**. Có ba mốc giờ đọc đặc biệt: **よじ** (4), **しちじ** (7), **くじ** (9). **はん** = rưỡi.', ex: sents(`
よじ|yoji|4 giờ
しちじ|shichiji|7 giờ
くじはん|kuji han|9 giờ rưỡi
ごぜん じゅうじ|gozen juuji|10 giờ sáng`) },
    { h: 'Phút: 〜ふん / 〜ぷん', t: '**いっぷん** 1, **にふん** 2, **さんぷん** 3, **よんぷん** 4, **ごふん** 5, **ろっぷん** 6, **ななふん** 7, **はっぷん** 8, **きゅうふん** 9, **じゅっぷん** 10.', ex: sents(`
さんじ じゅっぷん|sanji juppun|3 giờ 10
いちじ ごふん|ichiji gofun|1 giờ 5`) },
    { h: 'Đếm đồ vật chung: ひとつ, ふたつ', t: '**ひとつ, ふたつ, みっつ, よっつ, いつつ, むっつ, ななつ, やっつ, ここのつ, とお**. Dùng khi mua hàng cho hầu hết đồ nhỏ.', ex: sents(`
これを ふたつ ください。|kore o futatsu kudasai.|Cho tôi hai cái này.`) },
  ],
  mistakes: ['Đọc 4 giờ là よんじ: đúng là よじ.', 'Đọc 300 là さんひゃく: đúng là さんびゃく.', 'Tra nguyên dạng よみました rồi không thấy: hãy đổi về よむ.'],
  drills: [
    ['4 giờ đọc là:', ['よじ', 'よんじ', 'しじ', 'よつじ'], 'よじ.'],
    ['9 giờ đọc là:', ['くじ', 'きゅうじ', 'ここのつじ', 'くうじ'], 'くじ.'],
    ['600 đọc là:', ['ろっぴゃく', 'ろくひゃく', 'ろくびゃく', 'むっぴゃく'], 'Biến âm ろっぴゃく.'],
    ['3.000 đọc là:', ['さんぜん', 'さんせん', 'みせん', 'さんびゃく'], 'せん → ぜん.'],
    ['10 phút đọc là:', ['じゅっぷん', 'じゅうふん', 'じゅうぶん', 'とおふん'], 'じゅっぷん.'],
    ['“2 giờ rưỡi” là:', ['にじはん', 'にはんじ', 'はんにじ', 'にじごふん'], 'Giờ rồi はん.'],
    ['“Hai cái” là:', ['ふたつ', 'ふたり', 'にほん', 'につ'], 'ふたり là hai người.'],
    ['たべません tra từ điển ở dạng:', ['たべる', 'たべす', 'たぶ', 'たべます'], 'Thể từ điển.'],
    ['Trong bộ gõ, phím đổi sang kanji là:', ['Space', 'Tab', 'Shift', 'Esc'], 'Space để chọn chữ.'],
  ],
  listen: sents(`
いま さんじです。|ima sanji desu.|Bây giờ là 3 giờ.
ごご しちじはんです。|gogo shichiji han desu.|7 giờ rưỡi tối.
はっぴゃくえんです。|happyaku en desu.|800 yên.
さんぜんえんです。|sanzen en desu.|3.000 yên.
よっつ ください。|yottsu kudasai.|Cho tôi bốn cái.
なんじに ねますか。|nanji ni nemasu ka.|Bạn đi ngủ lúc mấy giờ?`),
  read: { text: 'わたしは まいにち ろくじはんに おきます。\nしごとは くじから ごじまでです。\nひるごはんは ろっぴゃくえんです。\nよる じゅういちじに ねます。', rom: 'watashi wa mainichi rokuji han ni okimasu. shigoto wa kuji kara goji made desu. hirugohan wa roppyaku en desu. yoru juuichiji ni nemasu.', vi: 'Ngày nào tôi cũng dậy lúc 6 giờ rưỡi. Làm việc từ 9 giờ đến 5 giờ. Bữa trưa giá 600 yên. Tối 11 giờ đi ngủ.', q: [['Người viết dậy lúc nào?', ['6 giờ rưỡi', '6 giờ', '9 giờ']], ['Làm việc đến mấy giờ?', ['5 giờ', '9 giờ', '11 giờ']], ['Bữa trưa giá bao nhiêu?', ['600 yên', '800 yên', '6.000 yên']]] },
  write: answers(`
いま|bây giờ
よじ|4 giờ
くじ|9 giờ
さんびゃく|300
ろっぴゃく|600
ごぜん|buổi sáng (trước 12 giờ)
でんわ|điện thoại
ことば|từ ngữ`),
  quiz: [
    ['“Bây giờ mấy giờ?” là:', ['いま なんじですか', 'いま いくらですか', 'いま どこですか', 'いま だれですか']],
    ['7 giờ đọc là:', ['しちじ', 'ななぷん', 'ななつじ', 'はちじ']],
    ['800 đọc là:', ['はっぴゃく', 'はちひゃく', 'はちびゃく', 'やっぴゃく']],
    ['ごご nghĩa là:', ['Sau 12 giờ trưa', 'Trước 12 giờ', 'Nửa đêm', 'Mỗi ngày']],
    ['Đổi sang katakana khi gõ bằng phím:', ['F7', 'F1', 'F12', 'Caps Lock']],
    ['“Mỗi ngày” là:', ['まいにち', 'にちようび', 'ついたち', 'いちにち']],
  ],
  homework: ['Bật bàn phím tiếng Nhật và gõ bài tự giới thiệu của bạn.', 'Đọc to giờ trên đồng hồ mỗi khi nhìn điện thoại trong một ngày.', 'Chọn một bài hát hoặc video Nhật, tự tra 5 từ và lưu vào Sổ thẻ.'],
},
];
