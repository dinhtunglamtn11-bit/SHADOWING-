// Bảng giải thích Gạch (nút "!" cạnh số Gạch ở Cảng). Mọi con số lấy từ mã (core.js, cipher-core.js, tracker.js), không gõ cứng ở đây,
// nên đổi luật ở nơi đó thì bảng tự đúng theo. facts() là phần thuần để thử tự động; html() vẽ bảng.
import * as K from './core.js';

// tên việc học ứng với từng khóa trong K.RATE (số Gạch lấy từ K.RATE)
export const LABELS = { c: 'Ôn 1 thẻ', k: 'Nói 1 câu', d: 'Chép 1 câu', x: 'Viết 1 chữ', n: 'Đọc xong 1 bài ở Thế giới', st: 'Đọc xong 1 chương Story', tp: 'Nộp 1 bài kiểm tra đạt' };

// passPct: ngưỡng đạt của bài kiểm tra (tracker.PASS_PCT); cipher: [thấp, cao] số Gạch Cipher (cipher-core.BRICK_RANGE)
export function facts({ passPct, cipher, doc = null, days = null, today = '' } = {}) {
  const chapters = K.CHAPTER_LISTS.map((list, i) => ({ name: K.CH_NAMES[i], total: list.reduce((s, b) => s + K.total(b), 0), parts: list.reduce((s, b) => s + b.parts.length, 0) }));
  const b0 = K.ALL[0], pct = to => Math.round(K.levelCost(b0, to) / K.total(b0) * 100);
  const f = {
    rates: Object.entries(K.RATE).map(([k, n]) => ({ key: k, label: LABELS[k] || k, n })),
    cap: K.CAP, bonusPct: Math.round(K.BONUS_RATE * 100), giftMax: K.GIFT_MAX, passPct,
    cipher: { lo: cipher?.[0], hi: cipher?.[1] },
    chapters, all: chapters.reduce((s, c) => s + c.total, 0), lvPct: [pct(2), pct(3)],
  };
  if (doc && days) { const s = K.summary(doc, days, today); f.mine = { balance: s.balance, today: s.today, gift: s.gift }; }
  return f;
}

// tr: hàm dịch của app; esc: thoát HTML
export function html(f, tr, esc) {
  const T = s => esc(tr(s)), row = (a, b, cls = '') => `<div class="port-hrow ${cls}"><span>${a}</span><b>${b}</b></div>`;
  const brick = n => `<b class="port-hb"><i></i>${n}</b>`;
  const out = [`<p class="port-hlead">${T('Gạch là vật liệu để xây cảng. Bạn học càng nhiều, Gạch càng nhiều.')}</p>`];
  if (f.mine) out.push(`<div class="port-hbox">${row(T('Gạch bạn đang có'), brick(f.mine.balance))}${row(T('Hôm nay đã được'), brick(f.mine.today))}</div>`);
  out.push(`<h4>${T('Học gì được bao nhiêu Gạch?')}</h4>`);
  out.push(f.rates.map(r => row(T(r.label) + (r.key === 'tp' ? ` ${f.passPct}%` : ''), '+' + r.n)).join(''));
  out.push(`<p class="port-note">${T('Mỗi ngày nhận tối đa')} <b>${f.cap}</b> ${T('Gạch')}.</p>`);
  out.push(`<h4>${T('Thưởng lượt học đầu')}</h4><p class="port-note">${T('Bấm học từ một công trình trong cảng. Lượt học đầu tiên trong ngày được thêm')} <b>${f.bonusPct}%</b> ${T('số Gạch của lượt đó, cộng khi bạn quay về cảng.')}</p>`);
  out.push(`<h4>${T('Gạch từ câu hỏi Cipher')}</h4><p class="port-note">${T('Trả lời đúng câu Cipher mỗi ngày: có ngày được')} <b>${f.cipher.lo}–${f.cipher.hi}</b> ${T('Gạch (ngày khác thưởng xu hoặc điểm AVION).')}</p>`);
  out.push(`<h4>${T('Quà khai trương')}</h4><p class="port-note">${T('Gạch của lịch sử học trước ngày mở cảng được tặng một lần, tối đa')} <b>${f.giftMax}</b> ${T('Gạch')}.${f.mine ? ` ${T('Quà của bạn:')} <b>${f.mine.gift}</b>.` : ''}</p>`);
  out.push(`<h4>${T('Tổng Gạch từng chương')}</h4>`);
  out.push(f.chapters.map(c => row(T(c.name), brick(c.total))).join(''));
  out.push(row(T('Cả sáu chương'), brick(f.all), 'sum'));
  out.push(`<p class="port-note">${T('Nâng cấp một công trình đã xong tốn thêm')} <b>${f.lvPct[0]}%</b> ${T('rồi')} <b>${f.lvPct[1]}%</b> ${T('giá của nó.')}</p>`);
  return out.join('');
}
