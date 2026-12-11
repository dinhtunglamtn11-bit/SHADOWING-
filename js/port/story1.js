// Cảng AVION, chương 1: toàn bộ chữ của truyện. Chép nguyên từ thiet-ke-game/chuong-1-duong-bang-co.md
// (mẩu hằng ngày: ban-cua-so.md; bảng manh mối: tuong-tac.md). tests/t-port-story.js đối chiếu từng câu với file gốc.
// Dòng thoại: ['@mã', câu] = nhân vật nói · ['', câu] = lời dẫn · trong câu, *…* là chữ nghiêng (tả hành động).
// CÓ ĐÁP ÁN: đừng đọc nếu muốn tự giải đố.

export const NAMES = { lame: 'Lame', pip: 'Pip', daisy: 'Daisy', mia: 'Mia', walter: 'Walter', ruby: 'Ruby', henry: 'Henry', sunny: 'Sunny', felix: 'Felix', arthur: 'Arthur', you: 'Bạn' };

export const OPENING = ['Chiếc xe buýt thả bạn xuống ở trạm cuối rồi quay đầu ngay, như sợ ở lại lâu. Bảng tuyến sau kính xe chỉ có điểm đầu, ô điểm cuối bỏ trống. Trước mặt là một sân bay nhỏ: đường băng cỏ mọc ngang gối, nhà ga lợp tôn thủng, tháp canh không có đèn. Trong túi bạn là tờ giấy nhận việc chỉ có một dòng: "Cảng AVION cần người trông." Không ghi ai gửi. Góc giấy có một vết mực tròn như in từ vành mũ, và dính một sợi lông xanh.'];

// ---------- cảnh ----------
// day: số ngày có học (từ khi mở cảng) mới mở · need: công trình phải xong ('rw','st','lp') hoặc công trình nhỏ ('wh-door')
// open: lời thoại · asks: lựa chọn không lấy manh mối (nghe xong chọn tiếp được) · after: lời sau khi đã hỏi
// clue: { picks, back (câu khi quay lại), got (khi lấy được) }
export const SCENES = [
  { id: 'c1', n: 'Cảnh 1', title: 'Đến nơi', who: 'lame', day: 0, stage: 1, cut: '1.1', intro: '1.0',
    open: [['', '*Có tiếng loảng xoảng. Một người đội mũ phi công rộng quá cỡ chui ra từ sau đống thùng, tay cầm cái vợt bắt bướm.*'],
      ['@lame', 'A, có người thật kìa! Mình tưởng lại là con cò. Mà con cò cũng được. ...Không, người thì hơn. Chắc vậy.'],
      ['@lame', 'Chào mừng đến cảng AVION. Đường băng mọc cỏ, nhà ga dột. Còn lại đều ổn. Ổn vừa vừa.'],
      ['@pip', 'Đáp đi! Đáp đi!'],
      ['@lame', 'Kệ nó. Nó học được đúng một câu. Hai, nếu tính tiếng ợ.']],
    asks: [['Ở đây từng đông lắm à?', [['@lame', 'Đông. Đông đến mức mình phải xếp hàng để than mệt. Có người đi, có người đón, có người chỉ đến uống trà rồi về.']]],
      ['Ai trông chỗ này trước tôi?', [['', '*Lame chỉnh mũ rất lâu.*'], ['@lame', '...Một người thắp đèn rất giỏi. Thôi, mình đi tìm cái chổi đã.']]],
      ['Con vẹt học câu đó của ai?', [['@lame', 'Chổi đâu rồi nhỉ? Chổi quan trọng lắm.']]]],
    after: [['', '*Trên bàn trực có một cái cốc, đáy còn vệt trà khô. Không ai dọn nó đi.*']] },
  { id: 'c2', n: 'Cảnh 2', title: 'Daisy và cái chổi', who: 'daisy', day: 1, stage: 1, cut: '1.2', items: ['ticket'],
    open: [['', '*Daisy đang quét đúng một ô gạch giữa nhà ga mênh mông. Ô đó sạch bóng.*'],
      ['@daisy', 'Ối dào, chổi đây. Cầm đi. Mười một năm mới có người hỏi mượn.'],
      ['@daisy', 'Hồi trước quét không xuể, giày dép đủ nước. Rồi bớt dần, ba năm liền trước khi đèn tắt hẳn. Giờ tôi quét một ô cho đỡ nhớ nghề.'],
      ['@daisy', 'Mẹ tôi bảo đi làm cho giỏi rồi về quét nhà cho mẹ. Để hết việc ở đây đã.'],
      ['@daisy', 'Mà này, nhấc chân lên. Đấy, nửa tấm vé. Có số 4, số 1, rồi rách.']],
    asks: [['Cho tôi giữ được không?', [['@daisy', 'Giữ đi. Nhưng nửa kia tôi mà thấy thì tôi giữ.']]],
      ['Chắc là rác thôi.', [['@daisy', 'Rác không ai xé cẩn thận thế. Người ta xé đôi để mỗi người cầm một nửa.']]]],
    once: true, after: [['', '*Nhận: nửa tấm vé.*']] },
  { id: 'c3', n: 'Cảnh 3', title: 'Kiện hàng đầu tiên', who: 'mia', day: 3, need: 'rw', stage: 1, items: ['jacket', 'letter1'], pz: ['p1'],
    open: [['', '*Đêm đầu tiên sau khi đường băng được dọn, bạn bị đánh thức bởi tiếng động cơ. Không thấy máy bay. Chỉ có một kiện hàng buộc dây dù nằm giữa đường băng, còn ẩm sương.*'],
      ['@mia', '*đeo túi thư chéo người, tóc rối* Báo tin: hàng đêm đáp rồi. Báo tin nữa: không ai ghi người gửi.'],
      ['@lame', 'Có tem hình ngọn đèn... Đừng mở. Ý mình là, mở nhẹ thôi. Ý mình là... mở đi, mình quay mặt.'],
      ['', '*Trong kiện là một chiếc áo khoác phi công cũ. Túi ngực có một trang giấy xé từ sổ.*'],
      ['letter', 'letter1'],
      ['', '*Mia đọc đến cuối thì quay mặt đi. Lame đã biến đâu mất.*']] },
  { id: 'c4', n: 'Cảnh 4', title: 'Walter', who: 'walter', day: 10, need: 'st', stage: 2, items: ['key'], pz: ['p2'],
    open: [['', '*Nhà ga dựng lại xong, việc đầu tiên bạn thấy là chiếc đồng hồ lớn đứng im. Bên dưới, một ông thợ máy đang lau cờ lê, lưng quay về phía nó như cố tình.*'],
      ['@walter', 'Đừng đụng. Cái. Đồng hồ.']],
    clue: { picks: [['Nó hỏng rồi, để tôi sửa.', [['@walter', 'Nó không hỏng.']]],
      ['Bác đã dừng nó, đúng không?', [['', '*Cái cờ lê ngừng lại.*'], ['@walter', '...Bốn giờ mười bảy. Ừ, là tôi.'], ['', '*Ông không nói thêm, nhưng chỉ lên bài thơ ai đó viết phấn trên tường.*']], true],
      ['Vâng, tôi không đụng.', [['@walter', 'Tốt.']]]],
      back: [['@walter', 'Tôi bảo nó không hỏng. Cậu nghĩ sao?']],
      got: [['', '*Nhận: chìa lên dây. Ông đặt nó vào tay bạn mà không nhìn:*'], ['@walter', 'Chưa phải bây giờ.']] } },
  { id: 'c5', n: 'Cảnh 5', title: 'Ruby', who: 'ruby', day: 12, need: 'st', stage: 2,
    open: [['', '*Quầy vé có tấm kính nứt, dán băng keo hình trái tim. Ruby đang đếm cuống vé, đếm lại, rồi đếm lại lần nữa.*'],
      ['@ruby', 'Mua vé không? Bán hết rồi. À chưa, còn đúng một chỗ. Hỏi giá thì miễn phí.'],
      ['@ruby', 'Chỗ này giữ cho người đi chuyến cuối. Người ta dặn: "Giữ hộ tôi một ghế về." Tám năm rồi, giá nào tôi cũng chưa bán.']],
    asks: [['Chuyến cuối là chuyến nào?', [['@ruby', 'Số thì tôi cố quên. Mặt người mua thì tôi sắp nhớ ra.']]],
      ['Bán cho tôi đi.', [['@ruby', 'Không. Nhưng tôi bán cho bạn cái nhìn tiếc nuối, miễn phí.']]],
      ['Chị giữ vé giỏi thật.', [['@ruby', 'Giữ vé dễ. Giữ lời mới khó.']]]] },
  { id: 'c6', n: 'Cảnh 6', title: 'Henry', who: 'henry', day: 14, need: 'st', stage: 2, items: ['postcard', 'stub'], pz: ['p4'],
    open: [['', '*Đúng chiều thứ năm, một ông lão mặc bộ đồ vía bước vào, ngồi xuống ghế số 7 như ghế nhà mình. Daisy thì thầm: năm nào cũng đến, ngồi đến tối, rồi về.*'],
      ['@henry', 'Cho tôi hỏi, chuyến bốn mười bảy đã về chưa?'],
      ['@walter', '*không ngẩng lên* Không có chuyến nào số đó.'],
      ['@henry', 'Có. Tôi có bưu thiếp của người lái. Hồi đó cậu ta hay ghé nhà tôi ăn cơm. Bạn đọc hộ được không? Mắt tôi giờ kém.']],
    clue: { card: true,
      right: [['@henry', 'Vậy là "hãy trả lời tôi"... *Ông ngồi rất lâu.* Tôi nhận cái này đúng hôm cha con tôi cãi nhau. Tôi để lên nóc tủ, bảo mai trả lời. Ai cũng bận.']],
      wrong: [['@henry', 'Không, người ấy không viết kiểu đó. Mai tôi mang kính, ta đọc lại.']],
      back: [], got: [['', '*Nhận: vé của Henry, sau lưng ghi `27 · 15 · 28`.*']] } },
  { id: 'c7', n: 'Cảnh 7', title: 'Sunny', who: 'sunny', day: 16, need: 'st', stage: 2, cut: '1.3', items: ['drawing'], pz: ['p5'],
    open: [['', '*Một cô bé nằm bò trên sàn, quanh mình là giấy vẽ. Tờ nào cũng có sương. Tờ mới nhất có một ngọn đèn.*'],
      ['@sunny', 'Em vẽ cái đèn á. Có người đứng dưới đèn vẫy tay á.'],
      ['@lame', '*giọng khác hẳn* Ai kể cho em?'],
      ['@sunny', 'Không ai kể. Em thấy trong sương. Anh chị thấy người đó đang làm gì?']],
    clue: { picks: [['Chắc đang chào tạm biệt.', [['@sunny', 'Không. Tạm biệt thì vẫy chậm.']]],
      ['Đang gọi ai đó.', [['@sunny', 'Đúng rồi! Gọi mãi nên mỏi tay. Em cho xem góc tranh.']], true],
      ['Đang đuổi muỗi.', [['@sunny', 'Trong sương không có muỗi.']]]],
      back: [['@sunny', 'Em vẽ lại rồi, tay người ấy đưa lên miệng.']],
      got: [['', '*Nhận: bức tranh, góc ghi hai hàng chữ so le: `D Ớ Đ N` và `Ư I È`.*']] } },
  { id: 'sa', n: 'Cảnh phụ A', title: 'Ghế và chổi', who: 'daisy', day: 18, need: 'st', stage: 2,
    open: [['', '*Daisy quét tới chân Walter. Ông không nhấc chân.*'],
      ['@daisy', 'Nhấc lên.'], ['@walter', 'Cô quét quanh.'], ['@daisy', 'Mười một năm tôi quét quanh người ta. Hôm nay tôi muốn quét thẳng.'], ['@walter', '*nhấc chân, nhìn ô gạch sạch* ...Hừ. Cũng được.']] },
  { id: 'c8', n: 'Cảnh 8', title: 'Felix và góc bản đồ', who: 'felix', day: 19, need: 'st', stage: 3, cut: '1.4', items: ['map'],
    open: [['', '*Felix trải bản đồ cảng lên ba cái ghế ghép lại. Mọi thứ được vẽ tỉ mỉ đến từng viên gạch vỡ, trừ một góc trắng tinh.*'],
      ['@felix', 'Bản đồ của tôi hụt một góc, chừng bốn bước nhân bốn bước. Không phải rách. Tôi cố ý không vẽ.']],
    clue: { picks: [['Anh quên à?', [['@felix', 'Người vẽ bản đồ không quên. Chỉ được nhờ.']]],
      ['Ai nhờ anh đừng vẽ?', [['@felix', 'Mia. Từ cái đêm đèn tắt. Cô ấy khóc, mà tôi thì không biết làm gì ngoài việc gật.']], true],
      ['Để tôi vẽ giúp.', [['@felix', 'Bạn còn chưa biết nó là gì.']]]],
      back: [['@felix', 'Bạn đã hỏi Mia đêm đó cô ấy cất gì chưa?']],
      got: [['', '*Nhận: góc bản đồ, có đánh dấu một cánh cửa.*']] } },
  { id: 'c9', n: 'Cảnh 9', title: 'Mia và kho cũ', who: 'mia', day: 22, need: 'st', stage: 3, items: ['vdpil'], pz: ['p3'],
    open: [['', '*Tối đó Mia ngồi trên bậc thềm, phân loại thư dưới ánh đèn pin. Có một xấp buộc dây thun chị luôn để riêng, và không bao giờ nhìn.*'],
      ['@mia', 'Tôi chưa làm mất lá nào. Tôi chỉ... chưa phát vài lá.']],
    clue: { picks: [['Chị phải phát hết ngay.', [['@mia', 'Có lá không còn ai ở địa chỉ.']]],
      ['Tôi không quan tâm.', [['@mia', 'Vậy thì thôi.']]],
      ['Chị đang chờ đúng người đến lấy?', [['', '*Chị nhìn bạn rất lâu.*'], ['@mia', '...Có lẽ là bạn.'], ['@mia', 'Cậu ấy dặn: "Có người mới thì đưa. Đừng đưa cho Lame, nó sẽ tự trách." Tôi không hiểu. Tôi vẫn làm theo.']], true]],
      back: [['@mia', 'Hôm qua bạn hỏi vội quá. Bạn nghĩ vì sao người ta giữ thư?']],
      got: [['', '*Nhận: mảnh giấy `VD PIL`.*']] } },
  { id: 'kho', n: 'Cảnh 9', title: 'Cửa kho kẹt', who: 'lame', day: 23, need: 'wh-door', after9: true, stage: 3, cut: '1.5', items: ['lamp', 'letter2'],
    open: [['', 'Cửa kho mới lắp mà đã kẹt cứng. Bên trong bụi dày, và một ngọn đèn bão hết dầu đặt trên một phong bì.'],
      ['letter', 'letter2'],
      ['@lame', '*liếc qua vai bạn, đến dòng thứ ba thì im* ...Mình đi cho Pip ăn.'],
      ['', '*Pip vừa ăn xong.*']] },
  { id: 'sb', n: 'Cảnh phụ B', title: 'Một vé trà', who: 'ruby', day: 26, need: 'st', stage: 3, cut: '1.6',
    open: [['', '*Ruby đặt trước mặt Henry một cốc trà và một cuống vé.*'],
      ['@ruby', 'Trà hai hào.'], ['@henry', 'Cho tôi hỏi, hồi đó cô cho tôi nợ mà?'], ['@ruby', 'Hồi đó ông còn trả. *Ngừng.* Thôi uống đi. Ngồi một mình thì miễn phí.'], ['@henry', 'Giờ tôi đang ngồi với cô.'], ['@ruby', '*kéo lại cuống vé, không xé*']] },
  { id: 'c10', n: 'Cảnh 10', title: 'Arthur', who: 'arthur', day: 28, need: 'wh', stage: 4,
    open: [['', '*Dọc đường băng có hai hàng cột đèn, bóng nào cũng bọc vải, buộc gọn gàng như người ta định quay lại. Arthur đang buộc lại một nút bị gió làm lỏng.*'],
      ['@arthur', 'Thắp đèn đường băng à. Từ từ. Tôi thôi nghề rồi.']],
    clue: { picks: [['Tôi trả công cho bác.', [['@arthur', 'Đèn này không ăn tiền.']]],
      ['Vậy tôi tự thắp.', [['@arthur', 'Cứ thử. Nó sẽ không sáng.']]],
      ['Đèn chỉ sáng khi có người nghe, đúng không?', [['@arthur', 'Ai dạy bạn câu đó?'], ['', '*Ông tháo một lớp vải.*'], ['@arthur', '...Được. Tôi thắp một ngọn.'], ['@arthur', 'Đêm đó tôi thắp đủ bốn mươi ngọn. Đến sáng tắt cả bốn mươi. Dầu còn nguyên, bấc còn nguyên. Từ từ tôi mới hiểu: không phải tại dầu.']], true]],
      back: [['@arthur', 'Đọc lại bưu thiếp của ông Henry đi, rồi nói tôi nghe đèn cần gì.']],
      got: [['', '*Nhận: ngọn đèn đầu tiên.*']] } },
  { id: 'c11', n: 'Cảnh 11', title: 'Khai trương', who: 'lame', day: 35, need: 'lp', after10: true, stage: 4, cut: '1.7', items: ['envelope'],
    open: [['', '*Cả cảng mặc đồ đẹp nhất. Henry thắt cà vạt. Walter không thay gì, nhưng đã rửa tay. Sunny cầm băng rôn viết sai một chữ, không ai nỡ sửa.*'],
      ['@lame', 'Trước khi cắt băng, cảng có lệ cũ: người trông mới gửi một lời nhắn vào hộp thư. Người trước bảo, lỡ có ai đang ở xa thì còn nghe được. Mình nghĩ là còn. Chắc vậy.'],
      ['', 'Chọn một câu để cất đi, đến chương 6 mới mở:']],
    message: ['Tôi nghe đây.', 'Về đi, cảng còn sáng đèn.', 'Không cần vội, tôi chờ được.', 'Kể cho tôi nghe chuyện của bạn.'],
    end: [['', '*Băng đứt. Ngọn đèn của Arthur sáng. Mọi người vỗ tay, trừ hai người đứng ở rìa.*'],
      ['@mia', '*nói nhỏ* Lame, cậu không định kể à?'], ['@lame', '...Chưa phải hôm nay.'],
      ['', '*Khuya, khi băng rôn đã cuốn lại, Pip đậu trên nóc đài. Nó mở miệng, và giọng phát ra không phải giọng vẹt, mà trầm, mệt, như từ rất xa:*'],
      ['@pip', 'Có ai... không?'],
      ['', '*Hết chương 1.*']] },
];

export const LETTERS = {
  letter1: { title: 'Thư 1: trang nhật ký', lines: ['Sương xuống sớm hơn mọi ngày.', 'Áo khoác tôi để trên ghế, ai lạnh cứ lấy.', 'Nếu ngọn đèn tắt, xin đừng trách người trực.', 'Gió đổi chiều lúc bốn giờ mười bảy.'] },
  letter2: { title: 'Thư 2: dưới ngọn đèn trong kho cũ', lines: ['Gửi người đến sau,', 'Tôi không đi vì giận. Tôi đi vì ở đây gọi mãi mà ít ai đáp.', 'Đừng trách người nghe. Sương làm người ta sợ cả giọng mình.', 'Nếu tôi chưa về mà đồng hồ ngủ, đánh thức nó dậy,', 'rồi vặn đài vào giờ gió đổi chiều.', 'E.'] },
};
// bưu thiếp của Henry: ▒▒▒ là chỗ nhòe, mỗi chỗ chọn 1 trong 3 chữ
export const CARD = { text: '"Nếu thư này đến nơi, xin ▒▒▒ tôi. Đèn chỉ ▒▒▒ khi có người nghe."', blanks: [['trả lời', 'đợi', 'quên'], ['sáng', 'tắt', 'cũ']], answer: ['trả lời', 'sáng'] };

// ---------- câu đố ----------
export const PUZZLES = {
  p1: { n: 1, kind: 'Chữ giấu', q: 'Trong trang nhật ký, Elias giấu một chữ. Chữ nào?', letter: 'letter1', opts: ['SƯƠNG', 'SÁNG', 'GIÓ', 'ĐÈN', 'VỀ', 'TRỰC'], a: 'SÁNG', tries: 1, hints: ['Đừng đọc theo chiều ngang', 'Mỗi dòng góp một chữ', 'Chữ đầu tiên là S'] },
  p2: { n: 2, kind: 'Thơ đố', poem: 'Mỗi ngày tôi nói thật hai lần, còn lại đều dối. Người làm tôi thành thế không ghét tôi, ông chỉ thương một phút.', opts: ['lịch cũ', 'đồng hồ chết', 'la bàn hỏng', 'tấm ảnh', 'lá thư chưa gửi', 'bia tưởng niệm'], a: 'đồng hồ chết', tries: 1, hints: ['Thứ này ở ngay trong nhà ga', 'Nó đứng yên, nên có lúc trùng giờ thật', 'Walter biết nó rõ nhất'] },
  p3: { n: 3, kind: 'Mật mã hai lớp', code: 'VD PIL', poem: 'Tôi đi giật lùi, và bước nào cũng quá một bậc.', opts: ['MÁI GA', 'NHÀ VÉ', 'KHO CŨ', 'KHO MỚI', 'LỒNG PIP', 'BỂ MƯA'], a: 'KHO CŨ', tries: 2, hints: ['Có hai việc phải làm', 'Lùi mỗi chữ một bậc, rồi đọc từ cuối', 'V lùi thành U, U là chữ cuối'] },
  p4: { n: 4, kind: 'Số thành chữ có khóa', code: '27 · 15 · 28', poem: 'Đếm từ đầu hàng, nhưng nhớ cộng cả chỗ tôi ngồi chờ.', alpha: true, opts: ['VÉ', 'THƯ', 'GA', 'ĐÈN', 'TRÀ', 'CỬA'], a: 'THƯ', tries: 2, hints: ['Số nào cũng lớn hơn mức cần', 'Trừ số ghế của Henry', '27 trừ 7 là 20, chữ T'] },
  p5: { n: 5, kind: 'Đọc so le', rows: ['D Ớ Đ N', 'Ư I È'], poem: 'Đèn đường băng đứng hai hàng. Đi theo đèn thì tới.', opts: ['TRÊN ĐÈN', 'SAU ĐÀI', 'DƯỚI GHẾ', 'DƯỚI ĐÈN', 'DƯỚI ĐÀI', 'SAU ĐÈN'], a: 'DƯỚI ĐÈN', tries: 2, hints: ['Nhìn cả hai hàng cùng lúc', 'Trên một chữ, dưới một chữ', 'D rồi Ư'] },
  p6: { n: 6, kind: 'Câu ghép', q: 'Ghép câu 3, 4, 5: thứ gì, ở đâu?', join: ['p3', 'p4', 'p5'], opts: ['thư dưới đèn trong kho cũ', 'thư dưới ghế trong kho cũ', 'thư dưới đèn ở nhà vé', 'vé dưới đèn trong kho cũ', 'thư sau đài trong kho mới', 'thư trên đèn trong kho cũ'], a: 'thư dưới đèn trong kho cũ', tries: 2, hints: ['Xem lại ba đáp án', 'Vật gì, ở đâu, trong nơi nào', 'Vật là thư'] },
};

// ---------- đoán giọng (mỗi chặng một câu, 1 lượt mỗi ngày) ----------
export const VOICES = [
  { id: 'v1', stage: 1, q: 'Mẩu giấy buộc vào cán chổi:', note: 'Ối dào, ai để chổi ngoài mưa? Mang vào đi.', opts: ['Daisy', 'Mia', 'Lame', 'Pip'], a: 'Daisy', hint: 'Nghe hai chữ đầu.' },
  { id: 'v2', stage: 2, q: 'Mẩu giấy trên ghế bảy:', note: 'Cho tôi hỏi, ai lau cái ghế này? Hồi đó nó đâu có bóng thế.', opts: ['Daisy', 'Henry', 'Walter', 'Ruby', 'Lame', 'Sunny'], a: 'Henry', hint: 'Đừng nhìn cái ghế. Nghe cách người ta mở lời.' },
  { id: 'v3', stage: 3, q: 'Pip nhại:', note: 'Hừ! Hừ! Miễn phí! Miễn phí!', tail: 'Nó vừa đậu gần hai người nào?', opts: ['Walter và Ruby', 'Walter và Henry', 'Daisy và Ruby', 'Mia và Walter', 'Felix và Ruby', 'Lame và Walter'], a: 'Walter và Ruby', hint: 'Con vẹt học mỗi người một tiếng.' },
  { id: 'v4', stage: 4, q: 'Giấy ký tên Arthur:', note: '(1) Từ từ thôi. (2) Bấc phải ngấm dầu. (3) Đèn nào cũng có tính. (4) Thắp mỗi ngọn giá hai hào.', tail: 'Câu nào lộ là giả?', opts: ['câu 1', 'câu 2', 'câu 3', 'câu 4'], a: 'câu 4', hint: 'Có người quy cái gì cũng ra giá. Không phải ông ấy.' },
];

// ---------- tán gẫu (bấm nhân vật lúc rảnh) ----------
export const CHATS = {
  lame: ['Bạn có để ý cái cửa thứ ba bên trái không? ...Mình cũng không. Nó là cửa bình thường.', 'Mình bắt được một con bướm bằng vợt. Rồi mình phải xin lỗi nó. Hai lần. Lần đầu chưa thành tâm lắm.'],
  pip: ['Đáp đi! Đáp đi! Hạt dưa! Hạt dưa!', 'Dưới... gốc... cây... *Ngừng rất lâu.* ...hạt dưa! Hạt dưa!'],
  daisy: ['Ối dào, lau giày đi. Không, lau cả chiếc kia, tôi không tin chiếc nào.', 'Ăn bánh thì ăn trên đĩa. Vụn nó không tự đi ra cửa đâu.', 'Ối dào, trời đẹp thì phơi giẻ, trời xấu thì giặt giẻ. Ngày nào cũng có việc.'],
  walter: ['Số mười hai. Nhớ lấy. Cờ lê của tôi.', 'Hừ. Không cáu. Mặt nó thế.', 'Cái ghế kêu. Siết rồi. Vẫn kêu. Hừ.'],
  ruby: ['Giá vé hôm nay giảm một nửa cho người không đi đâu.', 'Có người mặc áo xanh hỏi giá vé... À, bác đưa nước. Bác ấy mua nước.', 'Chỗ ngồi cạnh cửa giá hai hào. Đùa thôi. Một hào.', 'Cười một cái miễn phí. Cười cái thứ hai tính tiền.'],
  henry: ['Cho tôi hỏi, kính tôi đâu? Đừng bảo trên đầu. ...Trên đầu thật à.', 'Hôm nay thứ mấy? Hồi đó tôi nhớ ngày giỏi lắm.', 'Cho tôi hỏi, trà này của ai? Hồi đó ai pha tôi cũng nhận ra.'],
  mia: ['Báo tin: có thư gửi cho con cò. Đang nghĩ cách phát.'],
  sunny: ['Em vẽ chị Daisy cười á. Ba hôm mới bắt được lúc đó á.'],
  felix: ['Dấu chéo đỏ trên bản đồ ấy à? Cách cửa chừng bảy bước, tôi làm đổ tương ớt.'],
  arthur: ['Từ từ, đừng hỏi bóng nào đẹp nhất. Chúng nó nghe đấy.', 'Từ từ, lau bóng đèn phải thổi trước. Lau vội là xước.', 'Đèn với người giống nhau, thắp vội thì khói.'],
};

// ---------- thoại theo tình huống (when: khóa trong plot.situation) ----------
export const SAYS = [
  ['lame', 'streak7', 'Bảy ngày! Mình bắt đầu tin bạn là người thật.'],
  ['walter', 'morning', 'Sớm. Đồng hồ thì không biết.'],
  ['henry', 'away', 'Tôi tưởng bạn cũng đi chuyến 417.'],
  ['sunny', 'evening', 'Tối nay đèn trong tranh em to hơn.'],
  ['pip', 'tap3', 'Đáp đi! ...Đáp đi mà.'],
  ['daisy', 'built', 'Lại bụi xây dựng. Cảm ơn nhé.'],
  ['ruby', 'away', 'Chỗ của bạn tôi giữ, thu phí bằng một nụ cười.'],
  ['arthur', 'night19', 'Giờ này ngày xưa là giờ lên đèn.'],
  ['mia', 'newland', 'Có thư từ bên đó rồi này.'],
  ['felix', 'lands3', 'Giấy của tôi sắp không đủ rộng.'],
];

// ---------- chuyện nhỏ (khoảng 4 ngày học một chuyện) ----------
export const SIDES = [
  { id: 's1', day: 4, who: 'pip', text: 'Pip giấu cái chổi, tìm trong ba chỗ', prize: 'Lông vũ trang trí', dec: 'feather', kind: 'find' },
  { id: 's2', day: 8, who: 'daisy', text: 'Daisy nhờ chọn màu rèm nhà ga', prize: 'Rèm theo màu bạn chọn', dec: 'curtain', kind: 'color' },
  { id: 's3', day: 12, who: 'ruby', text: 'Ruby in nhầm trăm vé ngày hôm qua', prize: 'Cuống vé lưu niệm', dec: 'stub' },
  { id: 's4', day: 16, who: 'henry', text: 'Henry kể chuyện chuyến bay đầu đời', prize: 'Mẩu thư trong Va li kỷ vật', dec: 'letter' },
  { id: 's5', day: 20, who: 'sunny', text: 'Sunny mở triển lãm tranh một người xem', prize: 'Tranh treo ở ga', dec: 'paint' },
  { id: 's6', day: 24, who: 'felix', text: 'Felix đo đường băng bằng bước chân, cãi với Walter', prize: 'Bản đồ mới', dec: 'map' },
  { id: 's7', day: 28, who: 'arthur', text: 'Arthur dạy tên từng ngọn đèn', prize: 'Đèn trang trí', dec: 'light' },
  { id: 's8', day: 32, who: 'lame', text: 'Cả cảng chuẩn bị khai trương', prize: 'Băng rôn', dec: 'banner' },
];

// ---------- Va li kỷ vật ----------
export const ITEMS = [
  { id: 'key', name: 'Chìa lên dây', from: 'Walter', note: 'Cho thứ đang ngủ', at: 'c4' },
  { id: 'letter2', name: 'Thư 2 (kèm giờ 4:17)', from: 'Kho cũ', note: 'Có thư 1 đi kèm', at: 'kho' },
  { id: 'ticket', name: 'Nửa tấm vé', from: 'Daisy', note: 'Còn thiếu một nửa', at: 'c2' },
  { id: 'drawing', name: 'Bức tranh', from: 'Sunny', at: 'c7' },
  { id: 'map', name: 'Góc bản đồ', from: 'Felix', at: 'c8' },
  { id: 'envelope', name: 'Lời nhắn đã chọn', from: 'Bạn', note: 'Niêm phong đến chương 6', at: 'c11' },
  { id: 'jacket', name: 'Áo khoác phi công', at: 'c3' },
  { id: 'letter1', name: 'Thư 1 (trang nhật ký)', at: 'c3' },
  { id: 'postcard', name: 'Bưu thiếp của Henry', from: 'Henry', at: 'c6' },
  { id: 'stub', name: 'Vé của Henry', from: 'Henry', at: 'c6' },
  { id: 'vdpil', name: 'Mảnh VD PIL', from: 'Mia', at: 'c9' },
  { id: 'lamp', name: 'Đèn bão', from: 'Kho cũ', at: 'kho' },
];

// ---------- Lần trước ở cảng / câu bỏ lửng (tuong-tac.md mục 2) ----------
export const RECAP = [
  ['Bạn đến sân bay hoang. Một kiện hàng không người gửi đáp trong đêm.', 'Trong túi áo có một trang giấy. Áo vẫn còn ấm.'],
  ['Đồng hồ ga đứng im. Một ông lão hỏi chuyến 417.', 'Sunny vẽ người đứng dưới đèn. Em chưa từng gặp người đó.'],
  ['Kho cũ giữ một lá thư dưới ngọn đèn cạn dầu.', 'Đọc đến dòng thứ ba, Lame bỏ đi cho vẹt ăn. Vẹt vừa ăn xong.'],
  ['Ngọn đèn đầu tiên đã sáng.', 'Nửa đêm, con vẹt cất giọng người: "Có ai... không?"'],
];

// ---------- bảng manh mối (tuong-tac.md mục 4) ----------
export const BOARD = {
  q: 'Ai biết rõ đêm ấy mà giấu?',
  right: [['Lame lảng khi hỏi người trông cũ', 'c1'], ['Mia quay mặt khi đọc thư', 'c3'], ['Lame bỏ đi giữa lá thư 2', 'kho']],
  noise: [['Daisy giữ nửa vé', 'c2'], ['Ruby giữ ghế', 'c5'], ['Arthur thôi nghề', 'c10']],
  answer: 'Lame có mặt ở đâu đó đêm ấy',
  wrong: ['Mia làm tắt đèn', 'Walter đuổi người trực', 'Arthur quên thắp đèn'],
};

// ---------- mẩu hằng ngày chương 1 (ban-cua-so.md): [chặng, người, câu] ----------
export const SNIPS = [
  [1, 'lame', 'Mình đếm được bốn mươi bảy lỗ dột. Sáng nay bốn mươi tám. Hay mình đếm sai. Chắc vậy.'],
  [1, 'pip', 'Đáp đi! Đáp đi! Hạt dưa! Hạt dưa!'],
  [1, 'daisy', 'Ối dào, đừng bước lên ô gạch đó. Cả cảng có mỗi ô đó là sạch.'],
  [1, 'mia', 'Đi cả buổi, phát được một lá. Một lá cũng là có việc.'],
  [1, 'lame', 'Cái mũ này không rộng đâu. Tại đầu mình đang trong giai đoạn nhỏ.'],
  [1, 'daisy', 'Hồi trước có người rơi một chiếc dép trái. Tôi vẫn giữ, lỡ họ quay lại.'],
  [1, 'mia', 'Báo tin: túi vẫn nặng. Bỏ xuống thì người lại lệch.'],
  [1, 'lame', 'Bạn định ở lại thật à? Mình hỏi để biết có nên dọn thêm cái ghế. Dọn rồi. Hỏi cho có.'],
  [1, 'pip', '*rỉa lông, rồi nhìn rất lâu ra đường băng.*'],
  [1, 'daisy', 'Ối dào, bụi ở đây hiền lắm. Quét hôm nay, mai nó về đúng chỗ cũ.'],
  [2, 'walter', 'Cờ lê mười hai mất. Con vẹt trông vô tội. Nghi nó. Hừ.'],
  [2, 'ruby', 'Đếm cuống vé cho đỡ buồn, miễn phí. Đếm xong thì buồn vì hết cái để đếm.'],
  [2, 'henry', 'Ghế số bảy này hồi đó có nghiêng không? Ngồi lâu thành người hơi nghiêng.'],
  [2, 'sunny', 'Em vẽ con cò. Chị Daisy bảo giống cái chổi. Vậy là vẽ chổi.'],
  [2, 'walter', 'Máy không nói dối. Nó im. Im khó sửa.'],
  [2, 'henry', 'Hồi đó nhà tôi hay làm bánh gai. Ăn đi, đừng khen, khen thì mai tôi lại phải mang.'],
  [2, 'ruby', 'Quầy này từng có hàng dài tới cửa. Giờ hàng dài nhất là đàn kiến, mà kiến không trả tiền.'],
  [2, 'sunny', 'Anh chị vẽ được sương không á? Em toàn vẽ bằng cách không vẽ á.'],
  [2, 'lame', 'Mình không tránh cái đồng hồ. Mình chỉ thích đi đường vòng. Rất vòng. Chắc vậy.'],
  [2, 'daisy', 'Ối dào, thứ năm tôi lau ghế bảy hai lần. Có người sắp ngồi, nhấc tay ra.'],
  [3, 'felix', 'Tôi đo nhà ga bằng bước chân. Chân trái ra trăm lẻ hai bước, chân phải trăm lẻ chín.'],
  [3, 'mia', 'Báo tin: có lá tôi thuộc cả vết gấp, mà không biết trong viết gì.'],
  [3, 'felix', 'Vẽ bản đồ là nhớ hộ người khác: đồ họ để cách cửa mấy bước.'],
  [3, 'walter', 'Mơ quên khóa kho. Dậy kiểm. Khóa từ tám năm rồi. Hừ.'],
  [3, 'ruby', 'Có khuôn mặt cứ lảng vảng trong đầu tôi, không chịu trả tiền chỗ. Nó mà cười là tôi nhớ.'],
  [3, 'sunny', 'Em để dành bút màu vàng. Chỉ dùng cho đèn.'],
  [3, 'henry', 'Hồi đó con trai tôi sợ tiếng máy bay. Rồi lại thích. Trẻ đổi nhanh, người già theo không kịp.'],
  [3, 'lame', 'Kho cũ có mùi bí mật. Và mùi chuột. Chủ yếu chuột. Mình nghĩ chỉ có chuột. Chắc vậy.'],
  [3, 'pip', '*gõ mỏ vào cửa kho ba cái, rồi bỏ đi.*'],
  [3, 'felix', 'Giấy ẩm quá. Đường băng trên bản đồ trôi xuống sông chừng hai chục bước rồi.'],
  [4, 'arthur', 'Từ từ. Vải bọc đèn buộc nút lỏng thôi. Buộc chặt là không định mở lại.'],
  [4, 'walter', 'Arthur bảo thôi nghề. Người thôi nghề không lau bóng mỗi sáng. Hừ.'],
  [4, 'arthur', 'Từ từ ngửi. Dầu đèn có mùi buổi chiều. Đừng cười, tôi ngửi bốn mươi năm rồi.'],
  [4, 'daisy', 'Sắp khai trương ai cũng đòi quét chỗ mình đứng trước. Đứng yên đấy.'],
  [4, 'mia', 'Thiệp mời viết xong. Còn một tấm không biết gửi đâu.'],
  [4, 'ruby', 'Tôi in vé khai trương, giá không đồng. Vé không đi đâu cả, chỉ để người ta giữ.'],
  [4, 'sunny', 'Băng rôn em viết thiếu một dấu á. Em bảo là kiểu chữ mới á.'],
  [4, 'henry', 'Cà vạt này hồi đó mua để đi đón người. Đón hụt nên còn mới.'],
  [4, 'felix', 'Bốn mươi chấm đèn, cách nhau mười hai bước. Đẹp hơn tôi nhớ.'],
  [4, 'lame', 'Mai cắt băng. Mình tập cầm kéo rồi. Cái băng vẫn thắng. Hòa. Không, nó thắng.'],
];
