// Khóa tiếng Hàn từ số 0, chương 1 (15 bài; bài bổ sung ở data2.js). Chỉ có dữ liệu, không đụng màn hình.
// Nội dung CHƯA được người bản xứ rà. Sửa nội dung thì chạy lại tests/index.html (t-kocourse.js kiểm tra cấu trúc).
//
import { EXTRA } from './data2.js';
// words:   'Hàn|phiên âm Latinh|nghĩa Việt' (mỗi dòng một từ, 8–10 từ mỗi bài, không trùng giữa các bài)
// dialog:  'người nói|câu Hàn|nghĩa Việt'
// grammar: { h: tên điểm, t: giải thích (**đậm**, xuống dòng), ex: 'Hàn|Việt' }
// listen:  câu Hàn thêm để luyện nghe ('Hàn|Việt'); phần nghe lấy cả từ mới lẫn các câu này
// read:    { text: đoạn Hàn, vi: bản dịch (hiện sau khi trả lời), q: [[câu hỏi Việt, [đáp án đúng, sai, sai]]] }
// write:   'Hàn|nghĩa Việt' (gõ Hangul theo nghĩa)
// quiz:    [câu hỏi, [đáp án ĐÚNG đứng đầu, sai, sai, sai]] (khi hiện thì xáo lại)

export const CHAPTER = { id: 'ko1', n: 1, title: 'Chương 1 · Làm quen', minutes: '25–40', deck: 'Tiếng Hàn từ số 0' };
export const PASS = 0.8;

const rows = s => s.trim().split('\n').map(r => r.split('|').map(x => x.trim()));
const words = s => rows(s).map(([w, rom, vi]) => ({ w, rom, vi }));
const dialog = s => rows(s).map(([who, ko, vi]) => ({ who, ko, vi }));
const pairs = s => rows(s).map(([ko, vi]) => ({ ko, vi }));

const BASE = [
{
  id: 'l1', title: 'Nguyên âm cơ bản', lab: { mode: 'abc', abc: 'table' },
  goals: ['Đọc và viết được 10 nguyên âm cơ bản ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ', 'Hiểu vai trò chữ ㅇ câm khi ghép âm tiết', 'Đọc được vài từ đầu tiên chỉ gồm nguyên âm'],
  letters: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'],
  words: words(`
아이|ai|em bé, đứa trẻ
오이|oi|dưa chuột
우유|uyu|sữa
여우|yeou|con cáo
이|i|cái răng
오|o|số 5
여유|yeoyu|sự thư thả
유아|yua|trẻ nhỏ (mầm non)`),
  dialog: dialog(`
민수|우유?|Sữa nhé?
란|오이!|Dưa chuột cơ!
민수|아이 우유.|Sữa của em bé.
란|아, 우유!|À, sữa!`),
  grammar: { h: 'Ghép một khối âm tiết', t: 'Chữ Hàn viết theo **từng khối**, mỗi khối là một âm tiết. Khối nào cũng bắt đầu bằng một phụ âm; khi âm tiết chỉ có nguyên âm thì đặt **ㅇ câm** vào chỗ phụ âm.\n**Nguyên âm dọc** (ㅏ ㅑ ㅓ ㅕ ㅣ) viết bên **phải**: 아, 어, 이.\n**Nguyên âm ngang** (ㅗ ㅛ ㅜ ㅠ ㅡ) viết **bên dưới**: 오, 우, 으.', ex: pairs(`
ㅇ + ㅏ = 아|âm “a”
ㅇ + ㅗ = 오|âm “ô”
ㅇ + ㅜ = 우|âm “u”
ㅇ + ㅡ = 으|âm “ư”`) },
  listen: pairs(`
아|a
어|ơ
오|ô
우|u
으|ư
이|i`),
  read: { text: '아이 우유. 오이.', vi: 'Sữa của em bé. Dưa chuột.', q: [['Trong đoạn có món đồ uống nào?', ['Sữa', 'Cà phê', 'Trà']], ['Từ 오이 nghĩa là gì?', ['Dưa chuột', 'Con cáo', 'Em bé']]] },
  write: pairs(`
아이|em bé
오이|dưa chuột
우유|sữa
여우|con cáo
이|cái răng`),
  quiz: [
    ['Âm “ô” viết là chữ nào?', ['ㅗ', 'ㅓ', 'ㅜ', 'ㅡ']],
    ['Âm “ư” viết là chữ nào?', ['ㅡ', 'ㅣ', 'ㅓ', 'ㅜ']],
    ['Khi âm tiết chỉ có nguyên âm, chữ nào đứng ở vị trí phụ âm đầu?', ['ㅇ', 'ㅎ', 'ㅁ', 'ㄱ']],
    ['Nguyên âm ㅜ viết ở đâu trong khối chữ?', ['Bên dưới phụ âm', 'Bên phải phụ âm', 'Bên trái phụ âm', 'Phía trên phụ âm']],
  ],
},
{
  id: 'l2', title: 'Phụ âm và ghép âm tiết', lab: { mode: 'abc', abc: 'grid' },
  goals: ['Đọc được các phụ âm cơ bản ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅎ', 'Biết thêm nhóm bật hơi ㅋ ㅌ ㅍ ㅊ và nhóm căng ㄲ ㄸ ㅃ ㅆ ㅉ', 'Ghép phụ âm với nguyên âm thành âm tiết và đọc từ 2–3 khối'],
  letters: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅎ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅊ'],
  words: words(`
나|na|tôi (thân mật)
너|neo|cậu, bạn (thân mật)
나무|namu|cái cây
바다|bada|biển
나비|nabi|con bướm
모자|moja|cái mũ
고기|gogi|thịt
커피|keopi|cà phê
지도|jido|bản đồ
어머니|eomeoni|mẹ`),
  dialog: dialog(`
민수|커피?|Cà phê nhé?
란|네, 커피.|Ừ, cà phê.
민수|고기?|Thịt không?
란|아니, 나는 우유!|Không, tớ uống sữa!`),
  grammar: { h: 'Phụ âm + nguyên âm', t: 'Mỗi phụ âm ghép với một nguyên âm thành một âm tiết: ㄴ + ㅏ = **나**, ㅁ + ㅜ = **무**.\n**Ba mức hơi** (người Việt hay nhầm): **thường** ㄱ ㄷ ㅂ ㅈ (nhẹ), **bật hơi** ㅋ ㅌ ㅍ ㅊ (thở mạnh), **căng** ㄲ ㄸ ㅃ ㅉ (bóp cổ họng, không thở).\nChữ ㄹ ở đầu âm tiết đọc gần giống “r” nhẹ.', ex: pairs(`
ㄱ + ㅏ = 가|đọc “ga”
ㅋ + ㅏ = 카|đọc “kha”, thở mạnh
ㄲ + ㅏ = 까|đọc “ga” căng
ㅁ + ㅗ = 모|đọc “mô”`) },
  listen: pairs(`
가|ga (thường)
카|kha (bật hơi)
까|kka (căng)
다|da
바|ba
사|sa`),
  read: { text: '나는 바다. 너는 나무.', vi: 'Tớ là biển. Cậu là cây.', q: [['Người nói là gì?', ['Biển', 'Cây', 'Bướm']], ['나무 nghĩa là gì?', ['Cái cây', 'Con bướm', 'Cái mũ']]] },
  write: pairs(`
나무|cái cây
바다|biển
나비|con bướm
모자|cái mũ
커피|cà phê`),
  quiz: [
    ['ㄴ + ㅏ ghép thành chữ nào?', ['나', '다', '마', '라']],
    ['Chữ nào là âm bật hơi?', ['카', '가', '까', '아']],
    ['Chữ nào là âm căng?', ['빠', '바', '파', '마']],
    ['ㅁ + ㅜ ghép thành chữ nào?', ['무', '부', '누', '모']],
  ],
},
{
  id: 'l3', title: 'Patchim (phụ âm cuối)', lab: { mode: 'pron', unit: 'bat' },
  goals: ['Hiểu patchim là phụ âm đứng dưới cùng của khối', 'Đọc đúng 7 âm cuối: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ', 'Đọc được các từ một hai khối có patchim'],
  words: words(`
물|mul|nước
밥|bap|cơm
집|jip|nhà
책|chaek|quyển sách
산|san|núi
눈|nun|mắt; tuyết
옷|ot|quần áo
꽃|kkot|bông hoa
강|gang|con sông
선생님|seonsaengnim|thầy, cô giáo`),
  dialog: dialog(`
민수|밥?|Cơm nhé?
란|네, 밥. 물?|Ừ, cơm. Còn nước?
민수|여기 물.|Nước đây.
란|네, 물!|Vâng, nước!`),
  grammar: { h: '7 âm cuối', t: 'Phụ âm viết **bên dưới** khối là **patchim**: 무 + ㄹ = **물**.\nDù viết nhiều chữ khác nhau, cuối âm tiết chỉ đọc 7 âm: **ㄱ** (k), **ㄴ** (n), **ㄷ** (t), **ㄹ** (l), **ㅁ** (m), **ㅂ** (p), **ㅇ** (ng).\nVí dụ 옷, 꽃 viết ㅅ, ㅊ nhưng cuối đều đọc **[t]**: 옷 [옫], 꽃 [꼳]. Âm cuối p, t, k **không bật ra**, giống tiếng Việt.', ex: pairs(`
바 + ㅂ = 밥|cơm, đọc [bap]
사 + ㄴ = 산|núi
가 + ㅇ = 강|sông, ㅇ cuối đọc “ng”
오 + ㅅ = 옷|áo, đọc [옫]`) },
  listen: pairs(`
산|núi
강|sông
밤|đêm
발|bàn chân`),
  read: { text: '산, 강, 꽃. 선생님 집.', vi: 'Núi, sông, hoa. Nhà của thầy cô.', q: [['Đoạn nói về nhà của ai?', ['Thầy cô giáo', 'Mẹ', 'Em bé']], ['강 nghĩa là gì?', ['Con sông', 'Núi', 'Bông hoa']]] },
  write: pairs(`
물|nước
밥|cơm
집|nhà
책|sách
선생님|thầy, cô giáo`),
  quiz: [
    ['Trong chữ 산, patchim là chữ nào?', ['ㄴ', 'ㅅ', 'ㅏ', 'ㄹ']],
    ['옷 đọc cuối âm là âm gì?', ['[t]', '[s]', '[p]', '[k]']],
    ['ㅇ đứng cuối âm tiết đọc là gì?', ['ng', 'câm', 'n', 'm']],
    ['Chữ nào có âm cuối [p]?', ['밥', '밤', '박', '발']],
  ],
},
{
  id: 'l4', title: 'Chào hỏi, cảm ơn, xin lỗi',
  goals: ['Chào và tạm biệt đúng phía (người đi / người ở lại)', 'Cảm ơn, xin lỗi, đáp lại', 'Trả lời “có / không” lịch sự'],
  words: words(`
안녕하세요|annyeonghaseyo|xin chào
안녕히 가세요|annyeonghi gaseyo|tạm biệt (nói với người đi)
안녕히 계세요|annyeonghi gyeseyo|tạm biệt (nói với người ở lại)
감사합니다|gamsahamnida [감사함니다]|cảm ơn (trang trọng)
고맙습니다|gomapseumnida [고맙씀니다]|cảm ơn
죄송합니다|joesonghamnida [죄송함니다]|xin lỗi (trang trọng)
미안해요|mianhaeyo|xin lỗi (thân hơn)
괜찮아요|gwaenchanayo [괜차나요]|không sao
네|ne|vâng, phải
아니요|aniyo|không`),
  dialog: dialog(`
민수|안녕하세요?|Xin chào bạn.
란|네, 안녕하세요?|Vâng, xin chào.
민수|죄송합니다.|Xin lỗi.
란|아니요, 괜찮아요.|Không, không sao đâu.
란|안녕히 가세요.|Tạm biệt (bạn đi nhé).
민수|네, 안녕히 계세요.|Vâng, tạm biệt (bạn ở lại nhé).`),
  grammar: { h: 'Đuôi lịch sự -요 và hai kiểu tạm biệt', t: 'Người mới học cứ dùng câu kết bằng **-요**: lịch sự mà tự nhiên, hợp với hầu hết tình huống hằng ngày.\nTạm biệt có hai câu: **안녕히 가세요** (“đi bình an”) nói với **người đi**; **안녕히 계세요** (“ở lại bình an”) nói với **người ở lại**. Cả hai cùng đi thì cùng nói 안녕히 가세요.\n**-ㅂ니다** (감사합니다) trang trọng hơn -요.', ex: pairs(`
감사합니다. / 아니에요.|Cảm ơn. / Không có gì.
미안해요. / 괜찮아요.|Xin lỗi. / Không sao.`) },
  listen: pairs(`
감사합니다|cảm ơn
죄송합니다|xin lỗi
괜찮아요|không sao
안녕히 가세요|tạm biệt người đi
안녕히 계세요|tạm biệt người ở lại`),
  read: { text: '란: 미안해요.\n민수: 아니요, 괜찮아요.', vi: 'Lan: Xin lỗi. / Minsu: Không, không sao đâu.', q: [['Lan đang làm gì?', ['Xin lỗi', 'Cảm ơn', 'Chào tạm biệt']], ['Minsu trả lời thế nào?', ['Không sao đâu', 'Cảm ơn bạn', 'Tạm biệt']]] },
  write: pairs(`
안녕하세요|xin chào
감사합니다|cảm ơn
죄송합니다|xin lỗi
괜찮아요|không sao
아니요|không`),
  quiz: [
    ['Bạn về trước, bạn mình ở lại. Bạn nói gì?', ['안녕히 계세요', '안녕히 가세요', '괜찮아요', '죄송합니다']],
    ['Bạn mình ra về, bạn ở lại. Bạn nói gì?', ['안녕히 가세요', '안녕히 계세요', '감사합니다', '네']],
    ['Ai đó nói 죄송합니다. Đáp lại hợp nhất?', ['괜찮아요', '고맙습니다', '안녕하세요', '네, 감사합니다']],
  ],
},
{
  id: 'l5', title: 'Tôi là… (예요 / 이에요)',
  goals: ['Tự giới thiệu tên', 'Nói “tôi là …” đúng đuôi theo patchim', 'Hỏi tên và nói “rất vui được gặp”'],
  words: words(`
저|jeo|tôi (khiêm nhường)
이름|ireum|tên
학생|haksaeng|học sinh, sinh viên
친구|chingu|bạn bè
씨|ssi|anh, chị (gắn sau tên)
만나서|mannaseo|vì được gặp
반가워요|bangawoyo|rất vui
뭐|mwo|cái gì`),
  dialog: dialog(`
민수|안녕하세요? 저는 민수예요.|Xin chào, tôi là Minsu.
란|저는 란이에요.|Tôi là Lan.
민수|만나서 반가워요.|Rất vui được gặp bạn.`),
  grammar: { h: '예요 / 이에요 (là)', t: 'Gắn **ngay sau danh từ** để nói “là …”.\nDanh từ **không có patchim** + **예요**: 민수 → 민수**예요**.\nDanh từ **có patchim** + **이에요**: 란 → 란**이에요**, 학생 → 학생**이에요**.\nHỏi thì giữ nguyên, lên giọng ở cuối: 학생이에요?', ex: pairs(`
저는 민수예요.|Tôi là Minsu.
저는 학생이에요.|Tôi là học sinh.
이름이 뭐예요?|Tên bạn là gì?`) },
  listen: pairs(`
저는 학생이에요.|Tôi là học sinh.
저는 민수예요.|Tôi là Minsu.
이름이 뭐예요?|Tên bạn là gì?
친구예요.|Là bạn (bè).`),
  read: { text: '안녕하세요? 저는 란이에요. 학생이에요. 민수 씨는 친구예요.', vi: 'Xin chào. Tôi là Lan. Tôi là sinh viên. Anh Minsu là bạn tôi.', q: [['Lan làm gì?', ['Là sinh viên', 'Là giáo viên', 'Là bác sĩ']], ['Minsu là ai với Lan?', ['Bạn bè', 'Thầy giáo', 'Em trai']]] },
  write: pairs(`
저|tôi
이름|tên
학생|học sinh
저는 란이에요|tôi là Lan
친구예요|là bạn bè`),
  quiz: [
    ['Điền: 저는 학생___.', ['이에요', '예요', '는', '은']],
    ['Điền: 저는 민수___.', ['예요', '이에요', '은', '는']],
    ['“Tên bạn là gì?” là câu nào?', ['이름이 뭐예요?', '이름이 있어요?', '학생이에요?', '만나서 뭐예요?']],
  ],
},
{
  id: 'l6', title: 'Người nước nào (은 / 는)',
  goals: ['Hỏi và nói quốc tịch', 'Dùng 은 / 는 để nêu chủ đề câu', 'Nhận tên vài nước'],
  words: words(`
나라|nara|đất nước
베트남|beteunam|Việt Nam
한국|hanguk|Hàn Quốc
중국|jungguk|Trung Quốc
일본|ilbon|Nhật Bản
미국|miguk|Mỹ
사람|saram|người
어느|eoneu|nào (nước nào)
어디|eodi|đâu`),
  dialog: dialog(`
민수|란 씨는 어느 나라 사람이에요?|Chị Lan là người nước nào?
란|저는 베트남 사람이에요.|Tôi là người Việt Nam.
란|민수 씨는 한국 사람이에요?|Anh Minsu là người Hàn à?
민수|네, 저는 한국 사람이에요.|Vâng, tôi là người Hàn.`),
  grammar: { h: 'Trợ từ chủ đề 은 / 는', t: '**은 / 는** đứng sau từ bạn đang nói về (“còn … thì”).\nTừ **có patchim** + **은**: 선생님**은**, 이름**은**.\nTừ **không patchim** + **는**: 저**는**, 민수 씨**는**.\n**Nước + 사람** = người nước đó: 베트남 사람, 한국 사람.', ex: pairs(`
저는 베트남 사람이에요.|Tôi là người Việt Nam.
선생님은 한국 사람이에요.|Thầy giáo là người Hàn.
이름은 란이에요.|Tên là Lan.`) },
  listen: pairs(`
저는 베트남 사람이에요.|Tôi là người Việt Nam.
어느 나라 사람이에요?|Bạn là người nước nào?
친구는 일본 사람이에요.|Bạn tôi là người Nhật.
선생님은 중국 사람이에요.|Thầy giáo là người Trung.`),
  read: { text: '저는 란이에요. 베트남 사람이에요. 친구는 미국 사람이에요.', vi: 'Tôi là Lan. Tôi là người Việt Nam. Bạn tôi là người Mỹ.', q: [['Lan là người nước nào?', ['Việt Nam', 'Mỹ', 'Hàn Quốc']], ['Người bạn của Lan là người nước nào?', ['Mỹ', 'Nhật Bản', 'Việt Nam']]] },
  write: pairs(`
베트남|Việt Nam
한국 사람|người Hàn Quốc
저는 베트남 사람이에요|tôi là người Việt Nam
일본|Nhật Bản
나라|đất nước`),
  quiz: [
    ['Điền: 선생님___ 한국 사람이에요.', ['은', '는', '예요', '를']],
    ['Điền: 저___ 베트남 사람이에요.', ['는', '은', '을', '이에요']],
    ['“Bạn là người nước nào?” là câu nào?', ['어느 나라 사람이에요?', '어디 사람이 있어요?', '이게 어느 나라예요?', '나라 이름이 뭐가 없어요?']],
  ],
},
{
  id: 'l7', title: 'Nghề nghiệp, 아니에요',
  goals: ['Nói nghề của mình và người khác', 'Phủ định “không phải là …”', 'Hỏi lại “còn bạn?”'],
  words: words(`
직업|jigeop|nghề nghiệp
회사원|hoesawon|nhân viên công ty
의사|uisa|bác sĩ
간호사|ganhosa|y tá
요리사|yorisa|đầu bếp
가수|gasu|ca sĩ
경찰|gyeongchal|cảnh sát
대학생|daehaksaeng|sinh viên đại học
아니에요|anieyo|không phải
그럼|geureom|vậy thì`),
  dialog: dialog(`
민수|란 씨는 회사원이에요?|Chị Lan là nhân viên công ty à?
란|아니요, 저는 회사원이 아니에요. 대학생이에요.|Không, tôi không phải nhân viên. Tôi là sinh viên.
란|민수 씨는요?|Còn anh Minsu?
민수|저는 요리사예요.|Tôi là đầu bếp.`),
  grammar: { h: '이 / 가 아니에요 (không phải là)', t: 'Muốn nói “không phải là …”: danh từ + **이 / 가** + **아니에요**.\nCó patchim + **이**: 학생**이** 아니에요.\nKhông patchim + **가**: 의사**가** 아니에요.\n**씨는요?** = “còn anh / chị thì sao?”', ex: pairs(`
저는 의사가 아니에요.|Tôi không phải bác sĩ.
저는 학생이 아니에요.|Tôi không phải học sinh.
아니요, 간호사예요.|Không, tôi là y tá.`) },
  listen: pairs(`
저는 회사원이에요.|Tôi là nhân viên công ty.
저는 의사가 아니에요.|Tôi không phải bác sĩ.
직업이 뭐예요?|Bạn làm nghề gì?
친구는 가수예요.|Bạn tôi là ca sĩ.`),
  read: { text: '저는 민수예요. 직업은 요리사예요. 친구는 의사가 아니에요. 간호사예요.', vi: 'Tôi là Minsu. Nghề của tôi là đầu bếp. Bạn tôi không phải bác sĩ, mà là y tá.', q: [['Minsu làm nghề gì?', ['Đầu bếp', 'Bác sĩ', 'Y tá']], ['Bạn của Minsu làm nghề gì?', ['Y tá', 'Bác sĩ', 'Cảnh sát']]] },
  write: pairs(`
의사|bác sĩ
회사원|nhân viên công ty
가수|ca sĩ
저는 학생이 아니에요|tôi không phải học sinh
직업|nghề nghiệp`),
  quiz: [
    ['Điền: 저는 학생___ 아니에요.', ['이', '가', '는', '예요']],
    ['Điền: 저는 의사___ 아니에요.', ['가', '이', '은', '예요']],
    ['“Còn anh thì sao?” là câu nào?', ['민수 씨는요?', '민수 씨예요?', '민수가 아니에요?', '민수 씨 뭐예요?']],
  ],
},
{
  id: 'l8', title: '이게 뭐예요? (Đây là cái gì?)',
  goals: ['Phân biệt đây / đó / kia', 'Hỏi và trả lời về đồ vật', 'Gọi tên đồ dùng quen thuộc'],
  words: words(`
이것|igeot|cái này
그것|geugeot|cái đó
저것|jeogeot|cái kia
가방|gabang|cái túi, cặp
시계|sigye|đồng hồ
연필|yeonpil|bút chì
우산|usan|cái ô (dù)
의자|uija|cái ghế
휴대폰|hyudaepon|điện thoại di động
컴퓨터|keompyuteo|máy tính`),
  dialog: dialog(`
란|이게 뭐예요?|Cái này là gì?
민수|그건 우산이에요.|Cái đó là cái ô.
란|저건 뭐예요?|Cái kia là gì?
민수|저건 시계예요.|Cái kia là đồng hồ.`),
  grammar: { h: '이것 / 그것 / 저것', t: '**이** (gần người nói), **그** (gần người nghe), **저** (xa cả hai).\nKhi nói chuyện thường rút gọn: 이것이 → **이게**, 그것이 → **그게**, 저것이 → **저게**; 이것은 → **이건**, 그것은 → **그건**, 저것은 → **저건**.\nMình chỉ đồ đang cầm thì hỏi **이게 뭐예요?**, người kia trả lời **그건 …** (vì đồ ở phía người hỏi).', ex: pairs(`
이게 뭐예요?|Cái này là gì?
그건 가방이에요.|Cái đó là cái túi.
저건 의자예요.|Cái kia là cái ghế.`) },
  listen: pairs(`
이게 뭐예요?|Cái này là gì?
그건 연필이에요.|Cái đó là bút chì.
저건 컴퓨터예요.|Cái kia là máy tính.
이것은 휴대폰이에요.|Đây là điện thoại.`),
  read: { text: '이것은 가방이에요. 그것은 연필이에요. 저것은 의자예요.', vi: 'Cái này là túi. Cái đó là bút chì. Cái kia là ghế.', q: [['Vật ở xa cả hai người là gì?', ['Cái ghế', 'Cái túi', 'Bút chì']], ['Vật ở gần người nói là gì?', ['Cái túi', 'Cái ghế', 'Đồng hồ']]] },
  write: pairs(`
이게 뭐예요|cái này là gì
가방|cái túi
시계|đồng hồ
우산|cái ô
컴퓨터|máy tính`),
  quiz: [
    ['Đồ ở gần người nghe thì dùng từ nào?', ['그것', '이것', '저것', '뭐']],
    ['이것이 rút gọn thành gì?', ['이게', '그게', '이건', '저게']],
    ['Bạn đang cầm quyển sổ, hỏi “Cái này là gì?”', ['이게 뭐예요?', '저게 뭐예요?', '그게 어디예요?', '이게 누구예요?']],
  ],
},
{
  id: 'l9', title: '있어요 / 없어요 (có / không có)',
  goals: ['Nói mình có hay không có cái gì', 'Nói đồ vật ở đâu với trợ từ 에', 'Hỏi “bạn có … không?”'],
  words: words(`
있어요|isseoyo [이써요]|có; ở
없어요|eopseoyo [업써요]|không có
시간|sigan|thời gian
돈|don|tiền
동생|dongsaeng|em (trai, gái)
고양이|goyangi|con mèo
개|gae|con chó
방|bang|căn phòng
침대|chimdae|cái giường
책상|chaeksang|cái bàn học`),
  dialog: dialog(`
민수|란 씨, 동생이 있어요?|Chị Lan, chị có em không?
란|네, 있어요. 민수 씨는요?|Vâng, có. Còn anh?
민수|저는 동생이 없어요. 고양이가 있어요.|Tôi không có em. Tôi có mèo.
란|고양이가 있어요? 좋아요!|Anh có mèo à? Thích quá!`),
  grammar: { h: '이 / 가 있어요 · 없어요', t: 'Danh từ + **이 / 가** + **있어요** (có) / **없어요** (không có). Có patchim + **이**, không patchim + **가**.\n**에** sau nơi chốn = “ở”: 방**에** 침대**가** 있어요 (trong phòng có giường).\nHỏi: thêm dấu hỏi và lên giọng: 시간 있어요?', ex: pairs(`
시간이 있어요?|Bạn có thời gian không?
돈이 없어요.|Tôi không có tiền.
방에 책상이 있어요.|Trong phòng có bàn học.`) },
  listen: pairs(`
시간 있어요?|Bạn có thời gian không?
돈이 없어요.|Tôi không có tiền.
방에 고양이가 있어요.|Trong phòng có mèo.
개가 없어요.|Không có chó.`),
  read: { text: '방에 침대가 있어요. 책상도 있어요. 개는 없어요. 고양이가 있어요.', vi: 'Trong phòng có giường. Cũng có bàn học. Không có chó. Có mèo.', q: [['Trong phòng KHÔNG có gì?', ['Chó', 'Giường', 'Bàn học']], ['Con vật nào có trong phòng?', ['Mèo', 'Chó', 'Không có con nào']]] },
  write: pairs(`
시간 있어요|bạn có thời gian không
돈이 없어요|không có tiền
고양이|con mèo
방에 침대가 있어요|trong phòng có giường
동생|em`),
  quiz: [
    ['Điền: 시간___ 있어요?', ['이', '가', '는', '에']],
    ['Điền: 고양이___ 있어요.', ['가', '이', '은', '예요']],
    ['Điền: 방___ 침대가 있어요.', ['에', '을', '를', '예요']],
    ['“Tôi không có em” là câu nào?', ['동생이 없어요', '동생이 아니에요', '동생이 있어요', '동생은 뭐예요']],
  ],
},
{
  id: 'l10', title: 'Ôn tập và thi thử nhỏ', test: true,
  goals: ['Ôn lại cả chương', 'Làm đề mini 30 câu: nghe và đọc (kiểu TOPIK I)', 'Đúng từ 80% là hoàn thành chương 1'],
  words: words(`
시험|siheom|kỳ thi
문제|munje|câu hỏi, đề bài
답|dap|đáp án
듣기|deutgi|phần nghe
읽기|ilgi [일끼]|phần đọc
연습|yeonseup|luyện tập
다시|dasi|lại, lần nữa
화이팅|hwaiting|cố lên!`),
  dialog: dialog(`
란|내일 시험이 있어요.|Mai có bài thi.
민수|연습 문제가 있어요?|Có bài luyện tập không?
란|네, 듣기하고 읽기가 있어요.|Có, có phần nghe và phần đọc.
민수|화이팅!|Cố lên!`),
  grammar: { h: 'Ôn lại các mẫu câu', t: '**N예요 / 이에요**: là… (bài 5)\n**N은 / 는**: còn… thì (bài 6)\n**N이 / 가 아니에요**: không phải là… (bài 7)\n**N이 / 가 있어요 / 없어요**: có / không có (bài 9)\n**V-아요 / 어요 · -았 / 었어요 · 안 V**: động từ, quá khứ, phủ định (bài 9A)', ex: pairs(`
저는 학생이에요.|Tôi là học sinh.
저는 의사가 아니에요.|Tôi không phải bác sĩ.
시간이 없어요.|Không có thời gian.
이게 뭐예요?|Cái này là gì?`) },
  listen: pairs(`
시험이 있어요.|Có bài thi.
다시 들어 보세요.|Hãy nghe lại.
답이 뭐예요?|Đáp án là gì?`),
  read: { text: '저는 란이에요. 베트남 사람이에요. 대학생이에요. 방에 고양이가 있어요. 개는 없어요.', vi: 'Tôi là Lan, người Việt Nam, là sinh viên. Trong phòng có mèo, không có chó.', q: [['Lan là ai?', ['Sinh viên người Việt Nam', 'Bác sĩ người Hàn', 'Đầu bếp người Nhật']], ['Trong phòng Lan có gì?', ['Con mèo', 'Con chó', 'Cái ô']]] },
  write: pairs(`
시험|kỳ thi
다시|lại lần nữa
연습|luyện tập
저는 대학생이에요|tôi là sinh viên đại học
화이팅|cố lên`),
  quiz: [],
},
];

// thứ tự học. Bài bổ sung mang số phụ (2A, 3A…) để số bài cũ và thư mục thẻ “Bài N” không đổi
const ORDER = ['l1', 'l2', 'l2a', 'l2b', 'l3', 'l3a', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l9a', 'l9b', 'l10'];
const ALL = [...BASE, ...EXTRA];
export const LESSONS = ORDER.map(id => ({ no: id.slice(1).toUpperCase(), ...ALL.find(l => l.id === id) }));

export const lessonById = id => LESSONS.find(l => l.id === id) || null;
