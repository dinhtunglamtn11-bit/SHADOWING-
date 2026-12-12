// Khóa tiếng Hàn từ số 0: các bài bổ sung của chương 1 (2A, 2B, 3A, 9A, 9B). Cùng cấu trúc với data.js, thêm:
// - grammar có thể là MẢNG nhiều điểm ngữ pháp
// - contrast: các nhóm âm dễ nhầm để luyện nghe phân biệt (nghe một âm, chọn trong đúng nhóm đó)
// Số bài (“2A”…) và tên thư mục thẻ “Bài 2A” lấy từ mã bài, nên KHÔNG đổi mã bài đã phát hành.
// Nội dung CHƯA được người bản xứ rà. Sửa thì chạy lại tests/index.html (t-kocourse.js).
const rows = s => s.trim().split('\n').map(r => r.split('|').map(x => x.trim()));
const words = s => rows(s).map(([w, rom, vi]) => ({ w, rom, vi }));
const dialog = s => rows(s).map(([who, ko, vi]) => ({ who, ko, vi }));
const pairs = s => rows(s).map(([ko, vi]) => ({ ko, vi }));

export const EXTRA = [
{
  id: 'l2a', title: '11 nguyên âm ghép', lab: { mode: 'abc', abc: 'table' },
  goals: ['Đọc và viết được 11 nguyên âm ghép ㅐ ㅔ ㅒ ㅖ ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ', 'Biết nguyên âm ghép được tạo từ hai nguyên âm cơ bản nào', 'Biết những chữ nào ngày nay đọc gần như nhau'],
  letters: ['ㅐ', 'ㅔ', 'ㅒ', 'ㅖ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ'],
  contrast: [['아', '야', '와'], ['어', '여', '워'], ['이', '위', '의'], ['와', '워', '위'], ['에', '예', '웨']],
  words: words(`
새|sae|con chim
노래|norae|bài hát
얘기|yaegi|câu chuyện
가게|gage|cửa hàng
사과|sagwa|quả táo
돼지|dwaeji|con lợn
회사|hoesa|công ty
더워요|deowoyo|nóng (thời tiết)
귀|gwi|cái tai
의미|uimi|ý nghĩa`),
  dialog: dialog(`
민수|돼지고기?|Thịt lợn không?
란|아니요, 새우 주세요.|Không, cho tôi tôm.
민수|사과는요?|Còn táo thì sao?
란|네, 사과도 주세요.|Vâng, cho tôi cả táo.
민수|회사 뒤 가게에 가요.|Mình ra cửa hàng sau công ty nhé.
란|네, 가요!|Vâng, đi thôi!`),
  grammar: [
    { h: 'Ghép hai nguyên âm thành một', t: 'Nguyên âm ghép không phải học từ đầu: chỉ là hai nguyên âm cơ bản viết chung.\n**Thêm ㅣ**: ㅏ+ㅣ=**ㅐ**, ㅓ+ㅣ=**ㅔ**, ㅑ+ㅣ=**ㅒ**, ㅕ+ㅣ=**ㅖ**.\n**Bắt đầu bằng âm “u” lướt (w)**: ㅗ+ㅏ=**ㅘ** (oa), ㅗ+ㅐ=**ㅙ**, ㅗ+ㅣ=**ㅚ**, ㅜ+ㅓ=**ㅝ** (uơ), ㅜ+ㅔ=**ㅞ**, ㅜ+ㅣ=**ㅟ** (uy).\n**ㅡ+ㅣ=ㅢ** (ưi).\nTrong khối chữ, ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ viết **bọc góc dưới và bên phải** phụ âm: 과, 회, 귀, 의.', ex: pairs(`
ㅇ + ㅘ = 와|âm “oa”
ㄱ + ㅟ = 귀|cái tai
ㅇ + ㅢ = 의|âm “ưi”
ㄷ + ㅙ + 지 = 돼지|con lợn`) },
    { h: 'Những chữ đọc gần như nhau', t: 'Người Hàn ngày nay đọc **ㅐ và ㅔ** gần như nhau (đều như “ê / e”); **ㅙ, ㅚ, ㅞ** cũng gần như nhau (“uê”). Vì vậy **chỉ phân biệt được khi nhìn chữ viết**: học thuộc mặt chữ theo từng từ.\n**ㅖ** sau phụ âm thường đọc như ㅔ (시계 nghe gần “si-ghê”).\n**ㅢ**: đầu từ đọc “ưi” (의사); không ở đầu từ thường đọc “i”, đứng sau phụ âm thì đọc “i” (희 → [히]); khi nghĩa là “của” thường đọc “ê”.', ex: pairs(`
내 / 네|của tôi / của bạn hoặc “vâng” (nghe gần giống nhau)
왜|tại sao
예|vâng (trang trọng)`) },
  ],
  listen: pairs(`
와|oa
워|uơ
위|uy
의|ưi
왜|uê (tại sao)
웨이터|bồi bàn
예|vâng (trang trọng)`),
  read: { text: '가게에 가요.\n사과 주세요.\n새우도 주세요.\n회사 뒤 가게.', vi: 'Tôi ra cửa hàng. Cho tôi táo. Cho tôi cả tôm. Cửa hàng ở sau công ty.', q: [['Người nói đi đâu?', ['Cửa hàng', 'Trường học', 'Bệnh viện']], ['사과 nghĩa là gì?', ['Quả táo', 'Con lợn', 'Bài hát']], ['Cửa hàng ở đâu?', ['Sau công ty', 'Trước nhà', 'Trong trường']]] },
  write: pairs(`
새|con chim
노래|bài hát
사과|quả táo
돼지|con lợn
회사|công ty
가게|cửa hàng
귀|cái tai
의미|ý nghĩa`),
  quiz: [
    ['ㅗ + ㅏ ghép thành chữ nào?', ['ㅘ', 'ㅝ', 'ㅐ', 'ㅟ']],
    ['ㅜ + ㅓ ghép thành chữ nào?', ['ㅝ', 'ㅘ', 'ㅞ', 'ㅟ']],
    ['ㅡ + ㅣ ghép thành chữ nào?', ['ㅢ', 'ㅟ', 'ㅚ', 'ㅐ']],
    ['ㅓ + ㅣ ghép thành chữ nào?', ['ㅔ', 'ㅐ', 'ㅖ', 'ㅢ']],
    ['Trong lời nói ngày nay, ㅐ và ㅔ thế nào?', ['Đọc gần như nhau', 'Một cái là âm câm', 'Khác nhau như “a” và “u”']],
    ['Âm “uy” viết là chữ nào?', ['ㅟ', 'ㅢ', 'ㅝ', 'ㅘ']],
  ],
},
{
  id: 'l2b', title: 'Âm bật hơi và âm căng', lab: { mode: 'abc', abc: 'grid' },
  goals: ['Phân biệt ba mức: thường, bật hơi, căng', 'Nghe ra khác nhau trong từng cặp như 달 / 탈 / 딸', 'Đọc và viết được 9 chữ ㅋ ㅌ ㅍ ㅊ ㄲ ㄸ ㅃ ㅆ ㅉ'],
  letters: ['ㅋ', 'ㅌ', 'ㅍ', 'ㅊ', 'ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'],
  contrast: [['가', '카', '까'], ['다', '타', '따'], ['바', '파', '빠'], ['자', '차', '짜'], ['사', '싸'], ['달', '탈', '딸'], ['불', '풀', '뿔'], ['자요', '차요', '짜요']],
  words: words(`
코|ko|cái mũi
토끼|tokki|con thỏ
포도|podo|quả nho
치마|chima|cái váy
아빠|appa|bố
오빠|oppa|anh (em gái gọi)
꼬리|kkori|cái đuôi
뿌리|ppuri|cái rễ
싸요|ssayo|rẻ
짜요|jjayo|mặn`),
  dialog: dialog(`
란|오빠, 토끼 봐요!|Anh ơi, nhìn con thỏ kìa!
민수|와, 꼬리가 예뻐요.|Ồ, cái đuôi xinh quá.
란|저기 포도도 싸요.|Đằng kia nho cũng rẻ.
민수|그래요? 포도 사요!|Thế à? Mua nho đi!
란|아빠 것도 사요.|Mua cả phần cho bố nữa.`),
  grammar: [
    { h: 'Ba mức hơi', t: 'Tiếng Hàn phân biệt nghĩa bằng **luồng hơi** và **độ căng** của cổ họng, không phải bằng “g / k” như tiếng Việt.\n**Thường** ㄱ ㄷ ㅂ ㅈ ㅅ: nhẹ, hơi ít.\n**Bật hơi** ㅋ ㅌ ㅍ ㅊ: phả hơi mạnh.\n**Căng** ㄲ ㄸ ㅃ ㅉ ㅆ: siết cổ họng rồi bật ra, gần như không có hơi, giọng cao và gọn.\n**Tự kiểm tra**: để một mẩu giấy mỏng trước miệng. Đọc 파 giấy bay mạnh, 바 lay nhẹ, 빠 gần như đứng yên.', ex: pairs(`
달 / 탈 / 딸|mặt trăng / mặt nạ / con gái
불 / 풀 / 뿔|lửa / cỏ / cái sừng
자요 / 차요 / 짜요|đang ngủ / lạnh / mặn
사요 / 싸요|mua / rẻ`) },
    { h: 'Cách luyện tai', t: 'Nghe phần “Các cặp dễ nhầm” bên trên nhiều lần, **nhắm mắt** đoán âm rồi mới nhìn. Người Việt hay đọc ㅋ thành “kh” và ㅍ thành “ph”: **sai**, phải là “k” và “p” bật hơi (ngậm môi rồi bật với ㅍ).', ex: pairs(`
코|mũi (không đọc “khô”)
포도|nho (môi phải chạm nhau)`) },
  ],
  listen: pairs(`
비싸요|đắt
커요|to, lớn
타요|lên xe
파요|đào (đất)
아파요|đau
써요|viết; đắng`),
  read: { text: '아빠 코, 토끼 꼬리.\n포도가 싸요.\n치마가 비싸요.\n오빠가 포도 사요.', vi: 'Mũi của bố, đuôi của thỏ. Nho rẻ. Váy đắt. Anh trai mua nho.', q: [['Cái gì rẻ?', ['Nho', 'Váy', 'Con thỏ']], ['Cái gì đắt?', ['Váy', 'Nho', 'Cái mũi']], ['Ai mua nho?', ['Anh trai', 'Bố', 'Con thỏ']]] },
  write: pairs(`
코|cái mũi
토끼|con thỏ
포도|quả nho
치마|cái váy
아빠|bố
오빠|anh (em gái gọi)
꼬리|cái đuôi
짜요|mặn`),
  quiz: [
    ['Để giấy trước miệng, âm nào làm giấy bay mạnh nhất?', ['파', '바', '빠', '마']],
    ['Âm căng đọc thế nào?', ['Siết cổ họng, gần như không phả hơi', 'Phả hơi thật mạnh', 'Đọc kéo dài', 'Đọc nhỏ như thì thầm']],
    ['Chữ bật hơi của ㅂ là chữ nào?', ['ㅍ', 'ㅃ', 'ㅁ', 'ㅌ']],
    ['Chữ căng của ㅈ là chữ nào?', ['ㅉ', 'ㅊ', 'ㅆ', 'ㄸ']],
    ['딸 nghĩa là gì?', ['Con gái', 'Mặt trăng', 'Mặt nạ']],
    ['풀 nghĩa là gì?', ['Cỏ', 'Lửa', 'Cái sừng']],
  ],
},
{
  id: 'l3a', title: 'Quy tắc đọc: nối âm và biến âm', lab: { mode: 'pron' },
  goals: ['Đọc nối âm khi patchim gặp ㅇ', 'Nhận ra mũi hóa, căng hóa, bật hơi hóa, ㄹ hóa', 'Hiểu vì sao chữ viết một đằng, đọc một nẻo'],
  words: words(`
음악|eumak [으막]|âm nhạc
한국어|hangugeo [한구거]|tiếng Hàn
학교|hakgyo [학꾜]|trường học
식당|sikdang [식땅]|quán ăn
작년|jangnyeon [장년]|năm ngoái
같이|gachi [가치]|cùng nhau
축하|chuka [추카]|sự chúc mừng
설날|seollal [설랄]|Tết âm lịch
좋아요|joayo [조아요]|thích; tốt
입학|iphak [이팍]|nhập học`),
  dialog: dialog(`
민수|한국어를 공부해요?|Bạn học tiếng Hàn à?
란|네, 작년에 시작했어요.|Vâng, tôi bắt đầu từ năm ngoái.
민수|와, 발음이 좋아요!|Ồ, phát âm tốt đấy!
란|감사합니다. 음악을 많이 들어요.|Cảm ơn. Tôi nghe nhạc nhiều.
민수|학교 식당에 같이 가요.|Cùng ra căng tin trường nhé.
란|좋아요!|Được đấy!`),
  grammar: [
    { h: '1. Nối âm (연음)', t: 'Patchim đứng trước âm tiết bắt đầu bằng **ㅇ** thì **chuyển sang** đọc đầu âm tiết sau.\nPatchim kép: chữ sau chuyển đi (읽어요 → [일거요]).\n**ㅇ** không chuyển (강아지 đọc như viết). **ㅎ** thì mất luôn (좋아요 → [조아요], 많이 → [마니]).', ex: pairs(`
음악 → [으막]|âm nhạc
옷이 → [오시]|áo (làm chủ ngữ)
한국어 → [한구거]|tiếng Hàn
있어요 → [이써요]|có`) },
    { h: '2. Mũi hóa', t: 'Âm cuối **[ㄱ] [ㄷ] [ㅂ]** đứng trước **ㄴ, ㅁ** đổi thành **[ㅇ] [ㄴ] [ㅁ]**.', ex: pairs(`
작년 → [장년]|năm ngoái
있는 → [인는]|đang có
감사합니다 → [감사함니다]|cảm ơn`) },
    { h: '3. Căng hóa', t: 'Sau âm cuối **[ㄱ] [ㄷ] [ㅂ]**, các phụ âm ㄱ ㄷ ㅂ ㅅ ㅈ đọc thành **âm căng** ㄲ ㄸ ㅃ ㅆ ㅉ.', ex: pairs(`
학교 → [학꾜]|trường học
식당 → [식땅]|quán ăn
잡지 → [잡찌]|tạp chí`) },
    { h: '4. Gặp ㅎ thì bật hơi', t: '**ㅎ** đứng cạnh ㄱ ㄷ ㅂ ㅈ thì hai âm gộp thành **ㅋ ㅌ ㅍ ㅊ**.', ex: pairs(`
축하 → [추카]|chúc mừng
입학 → [이팍]|nhập học
좋고 → [조코]|tốt và…`) },
    { h: '5. ㄹ hóa và 같이', t: '**ㄴ** đứng cạnh **ㄹ** đọc thành **ㄹㄹ**.\nRiêng patchim **ㄷ, ㅌ** gặp **이** đọc thành **지, 치**.\nBạn không cần thuộc lòng ngay: nghe và đọc theo nhiều sẽ quen. Khi **viết** vẫn giữ đúng chính tả.', ex: pairs(`
설날 → [설랄]|Tết âm lịch
신라 → [실라]|nước Silla (tên cổ)
같이 → [가치]|cùng nhau`) },
  ],
  listen: pairs(`
옷이|áo (làm chủ ngữ)
있어요|có
합니다|làm (trang trọng)
많이|nhiều
좋고|tốt và…
신라|nước Silla`),
  read: { text: '오늘은 설날이에요.\n친구하고 같이 음악을 들어요.\n한국어 노래가 좋아요.', vi: 'Hôm nay là Tết âm lịch. Tôi cùng bạn nghe nhạc. Bài hát tiếng Hàn thật hay.', q: [['Hôm nay là ngày gì?', ['Tết âm lịch', 'Ngày nhập học', 'Sinh nhật']], ['같이 nghĩa là gì?', ['Cùng nhau', 'Một mình', 'Hôm qua']], ['Người nói làm gì với bạn?', ['Nghe nhạc', 'Ăn cơm', 'Đọc sách']]] },
  write: pairs(`
음악|âm nhạc
학교|trường học
식당|quán ăn
작년|năm ngoái
같이|cùng nhau
축하|sự chúc mừng
설날|Tết âm lịch
좋아요|thích; tốt`),
  quiz: [
    ['옷이 đọc thế nào?', ['[오시]', '[옫이]', '[오디]', '[옷시]']],
    ['한국어 đọc thế nào?', ['[한구거]', '[한국어]', '[한궁어]', '[한꾸거]']],
    ['작년 đọc thế nào?', ['[장년]', '[작년]', '[자년]', '[작녀]']],
    ['학교 đọc thế nào?', ['[학꾜]', '[하꾜]', '[항교]', '[학효]']],
    ['좋아요 đọc thế nào?', ['[조아요]', '[조하요]', '[졷아요]', '[조타요]']],
    ['축하 đọc thế nào?', ['[추카]', '[축까]', '[추하]', '[충하]']],
    ['설날 đọc thế nào?', ['[설랄]', '[설날]', '[서랄]', '[선날]']],
    ['같이 đọc thế nào?', ['[가치]', '[가티]', '[갇이]', '[가디]']],
    ['합니다 đọc thế nào?', ['[함니다]', '[합니다]', '[하미다]', '[합미다]']],
  ],
},
{
  id: 'l9a', title: 'Câu và động từ',
  goals: ['Xếp câu theo trật tự chủ ngữ – tân ngữ – động từ', 'Dùng trợ từ 을 / 를, 에, 에서', 'Chia động từ: lịch sự -아요 / 어요, quá khứ -았 / 었어요', 'Phủ định bằng 안, 못 và -지 않아요'],
  words: words(`
가다|gada|đi
오다|oda|đến
먹다|meokda [먹따]|ăn
마시다|masida|uống
보다|boda|xem, nhìn
읽다|ikda [익따]|đọc
하다|hada|làm
만나다|mannada|gặp
사다|sada|mua
공부하다|gongbuhada|học`),
  dialog: dialog(`
민수|란 씨, 어제 뭐 했어요?|Chị Lan, hôm qua chị làm gì?
란|친구를 만났어요. 같이 영화를 봤어요.|Tôi gặp bạn. Chúng tôi cùng xem phim.
민수|커피도 마셨어요?|Có uống cà phê nữa không?
란|아니요, 커피는 안 마셨어요. 차를 마셨어요.|Không, tôi không uống cà phê. Tôi uống trà.
민수|오늘은 뭐 해요?|Còn hôm nay chị làm gì?
란|도서관에서 한국어를 공부해요.|Tôi học tiếng Hàn ở thư viện.`),
  grammar: [
    { h: '1. Trật tự câu và trợ từ', t: 'Câu tiếng Hàn: **chủ ngữ – tân ngữ – động từ**. Động từ luôn đứng **cuối**. Chủ ngữ đã rõ thì thường bỏ.\nTrợ từ gắn **sau** danh từ:\n**은 / 는** chủ đề · **이 / 가** chủ ngữ\n**을 / 를** tân ngữ (có patchim: 을, không: 를)\n**에** đến đâu, vào lúc nào · **에서** làm việc gì **ở** đâu\n**도** cũng · **하고** và, cùng với', ex: pairs(`
저는 밥을 먹어요.|Tôi ăn cơm.
친구가 커피를 마셔요.|Bạn tôi uống cà phê.
학교에 가요.|Đi đến trường.
집에서 책을 읽어요.|Đọc sách ở nhà.`) },
    { h: '2. Đuôi lịch sự -아요 / -어요', t: 'Từ điển ghi động từ có đuôi **다** (먹다). Bỏ 다 còn **gốc**, rồi:\nnguyên âm cuối của gốc là **ㅏ hoặc ㅗ** → + **아요**;\ncòn lại → + **어요**;\n**하다** → **해요**.\nHai nguyên âm gặp nhau hay gộp lại: 가+아요 = **가요**, 오+아요 = **와요**, 보+아요 = **봐요**, 마시+어요 = **마셔요**.\n**Một số từ đổi cả gốc**, gặp thì học thuộc như từ mới: 듣다 → **들어요** (nghe), 덥다 → **더워요** (nóng), 쓰다 → **써요** (viết), 아프다 → **아파요** (đau).', ex: pairs(`
먹다 → 먹어요|ăn
가다 → 가요|đi
읽다 → 읽어요|đọc
공부하다 → 공부해요|học`) },
    { h: '3. Quá khứ -았 / -었어요', t: 'Chọn 았 / 었 theo đúng luật ở trên, rồi thêm **어요**. Cách nhớ: lấy dạng hiện tại, bỏ 요, thêm **ㅆ어요**: 가요 → **갔어요**, 먹어요 → **먹었어요**, 해요 → **했어요**.', ex: pairs(`
갔어요|đã đi
왔어요|đã đến
먹었어요|đã ăn
마셨어요|đã uống
샀어요|đã mua`) },
    { h: '4. Phủ định: 안, -지 않아요, 못', t: '**안** + động từ: 안 가요 (không đi). Với “danh từ + 하다” thì 안 chen vào giữa: 공부 **안** 해요.\nGốc + **지 않아요**: 가지 않아요 (không đi), trang trọng hơn một chút.\n**못** + động từ: **không thể** làm: 못 가요 (không đi được).', ex: pairs(`
안 먹어요.|Không ăn.
가지 않아요.|Không đi.
못 읽어요.|Không đọc được.`) },
  ],
  listen: pairs(`
학교에 가요.|Tôi đi đến trường.
밥을 먹었어요.|Tôi đã ăn cơm.
책을 읽어요.|Tôi đọc sách.
우유를 안 마셔요.|Tôi không uống sữa.
어제 친구를 만났어요.|Hôm qua tôi đã gặp bạn.
집에서 공부해요.|Tôi học ở nhà.`),
  read: { text: '저는 어제 시장에 갔어요.\n사과를 샀어요.\n고기는 안 샀어요.\n집에서 밥을 먹었어요.', vi: 'Hôm qua tôi đi chợ. Tôi mua táo. Tôi không mua thịt. Tôi ăn cơm ở nhà.', q: [['Hôm qua người nói đi đâu?', ['Chợ', 'Trường', 'Thư viện']], ['Người nói đã mua gì?', ['Táo', 'Thịt', 'Sách']], ['Người nói KHÔNG mua gì?', ['Thịt', 'Táo', 'Cơm']]] },
  write: pairs(`
가요|đi (lịch sự, hiện tại)
먹어요|ăn (lịch sự, hiện tại)
마셔요|uống (lịch sự, hiện tại)
갔어요|đã đi
했어요|đã làm
안 가요|không đi
저는 밥을 먹어요|tôi ăn cơm
학교에 가요|đi đến trường`),
  quiz: [
    ['Điền: 밥___ 먹어요.', ['을', '를', '에', '에서']],
    ['Điền: 커피___ 마셔요.', ['를', '을', '에', '에서']],
    ['Điền: 도서관___ 공부해요. (học ở thư viện)', ['에서', '을', '를', '도']],
    ['오다 ở dạng lịch sự hiện tại là gì?', ['와요', '오어요', '왔어요', '오요']],
    ['먹다 ở dạng quá khứ là gì?', ['먹었어요', '먹았어요', '먹어요', '먹겠어요']],
    ['마시다 ở dạng lịch sự hiện tại là gì?', ['마셔요', '마시아요', '마셨어요', '마시요']],
    ['“Không ăn” là câu nào?', ['안 먹어요', '먹어 안요', '없어 먹어요', '먹안어요']],
    ['Trật tự câu tiếng Hàn là gì?', ['Chủ ngữ – tân ngữ – động từ', 'Chủ ngữ – động từ – tân ngữ', 'Động từ – chủ ngữ – tân ngữ']],
  ],
},
{
  id: 'l9b', title: 'Tự học tiếp: số, giờ, gõ chữ Hàn, tra từ',
  goals: ['Dùng đúng hai bộ số: Hán Hàn và thuần Hàn', 'Hỏi và nói giờ', 'Gõ được chữ Hàn trên máy tính và điện thoại', 'Tự tra được một từ mới gặp trong câu'],
  words: words(`
숫자|sutja [숟짜]|chữ số
하나|hana|một
둘|dul|hai
셋|set [섿]|ba
넷|net [넫]|bốn
다섯|daseot [다섣]|năm (số 5)
지금|jigeum|bây giờ
시|si|giờ
분|bun|phút
사전|sajeon|từ điển`),
  dialog: dialog(`
민수|지금 몇 시예요?|Bây giờ là mấy giờ?
란|세 시 삼십 분이에요.|Ba giờ ba mươi phút.
민수|전화번호가 뭐예요?|Số điện thoại của bạn là gì?
란|공일공, 일이삼사, 오육칠팔이에요.|010-1234-5678.
민수|이 단어는 무슨 뜻이에요?|Từ này nghĩa là gì?
란|사전을 찾아 보세요.|Bạn tra từ điển thử xem.`),
  grammar: [
    { h: '1. Hai bộ số', t: '**Hán Hàn** (tiền, ngày tháng, phút, số điện thoại): 일 이 삼 사 오 육 칠 팔 구 십. Ghép như tiếng Việt: 이십 (20), 삼십오 (35), **백** 100, **천** 1.000, **만** 10.000. Số điện thoại đọc 0 là **공**.\n**Thuần Hàn** (đếm đồ, đếm người, giờ, tuổi): 하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열, 20 là 스물.\nTrước từ đếm, 4 số đầu và 20 đổi dạng: **한, 두, 세, 네, 스무**.', ex: pairs(`
사과 두 개|hai quả táo
친구 세 명|ba người bạn
오천 원|5.000 won
스무 살|20 tuổi`) },
    { h: '2. Nói giờ', t: '**Giờ** dùng số **thuần Hàn** + **시**. **Phút** dùng số **Hán Hàn** + **분**. **반** là rưỡi. **오전** sáng (a.m.), **오후** chiều tối (p.m.).', ex: pairs(`
한 시|1 giờ
두 시 반|2 giờ rưỡi
세 시 십 분|3 giờ 10 phút
오후 다섯 시|5 giờ chiều`) },
    { h: '3. Gõ chữ Hàn', t: '**Windows**: Cài đặt → Thời gian & ngôn ngữ → Ngôn ngữ & khu vực → Thêm ngôn ngữ → 한국어. Bấm **Windows + Space** để đổi bàn phím; trong bàn phím Hàn bấm **Alt phải** để đổi Hàn / Anh.\n**Điện thoại**: thêm bàn phím tiếng Hàn (kiểu 두벌식).\n**Cách xếp phím**: tay trái là phụ âm, tay phải là nguyên âm. Giữ **Shift** được ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ. Cứ gõ lần lượt, máy tự ghép khối: ㅎ + ㅏ + ㄴ = **한**. Nguyên âm ghép gõ hai phím: ㅗ rồi ㅏ ra ㅘ.', ex: pairs(`
ㅎ + ㅏ + ㄴ = 한|phím G, K, S
ㄱ + ㅡ + ㄹ = 글|phím R, M, F`) },
    { h: '4. Tra từ mới gặp trong câu', t: '**Bước 1. Bỏ trợ từ**: 학교에서 → **학교**.\n**Bước 2. Đưa động từ, tính từ về dạng có 다**: 갔어요 → **가다**, 먹어요 → **먹다**, 공부해요 → **공부하다**.\n**Bước 3. Tra**: từ điển học tiếng Hàn miễn phí có tiếng Việt của Viện Quốc ngữ Hàn Quốc: **krdict.korean.go.kr/vie**. Trong app, chạm vào từ ở phụ đề video hoặc bài đọc để dùng **Tra từ** (cần mạng, nghĩa tiếng Anh).\n**Bước 4. Ghi lại** vào Sổ thẻ kèm câu bạn gặp.', ex: pairs(`
갔어요 → 가다|đi
마셨어요 → 마시다|uống
친구를 → 친구|bạn bè`) },
  ],
  listen: pairs(`
한 시예요.|Một giờ.
두 시 반이에요.|Hai giờ rưỡi.
세 시 십 분이에요.|Ba giờ mười phút.
사과 두 개 주세요.|Cho tôi hai quả táo.
오천 원이에요.|5.000 won.
무슨 뜻이에요?|Nghĩa là gì?`),
  read: { text: '지금은 네 시 반이에요.\n저는 여섯 시에 밥을 먹어요.\n사과 세 개는 오천 원이에요.', vi: 'Bây giờ là 4 giờ rưỡi. Tôi ăn cơm lúc 6 giờ. Ba quả táo giá 5.000 won.', q: [['Bây giờ là mấy giờ?', ['4 giờ rưỡi', '6 giờ', '3 giờ rưỡi']], ['Người nói ăn cơm lúc nào?', ['6 giờ', '4 giờ', '5 giờ']], ['Ba quả táo giá bao nhiêu?', ['5.000 won', '3.000 won', '500 won']]] },
  write: pairs(`
하나|một
둘|hai
지금|bây giờ
사전|từ điển
숫자|chữ số
세 시|3 giờ
오 분|5 phút
두 개|hai cái`),
  quiz: [
    ['“3 giờ” nói thế nào?', ['세 시', '삼 시', '셋 시', '석 분']],
    ['“5 phút” nói thế nào?', ['오 분', '다섯 분', '오 시', '다섯 시']],
    ['“Hai quả táo” nói thế nào?', ['사과 두 개', '사과 둘 개', '사과 이 개', '두 사과 개']],
    ['Số điện thoại đọc bằng bộ số nào?', ['Hán Hàn (일, 이, 삼)', 'Thuần Hàn (하나, 둘, 셋)', 'Trộn cả hai bộ']],
    ['10.000 là chữ nào?', ['만', '천', '백', '십']],
    ['갔어요 tra từ điển ở dạng nào?', ['가다', '갔다', '가요', '갔어']],
    ['학교에서 tra từ điển ở dạng nào?', ['학교', '학교에', '에서', '교에서']],
    ['Trên bàn phím Hàn, Shift + ㄱ ra chữ gì?', ['ㄲ', 'ㅋ', 'ㄷ', 'ㅆ']],
  ],
},
];
