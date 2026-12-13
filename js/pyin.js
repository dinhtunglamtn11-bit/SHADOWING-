// Phiên âm tiếng Trung: nhận cả kiểu số (dian4 ying3) lẫn kiểu dấu (diànyǐng), app luôn HIỆN kiểu dấu.
// Chấm bài: đưa cả đáp án lẫn chữ người học gõ về cùng một dạng rồi so, nên sai thanh là sai, viết liền hay cách đều được.
const TONE = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
const HAN = /\p{Script=Han}/u;
// chữ vốn đọc thanh nhẹ: phiên âm không có dấu vẫn là đúng
const NEUTRAL = new Set('吗呢吧了的得地着过啊呀嘛么们啦哦呗喽');
// âm tiết cuối của một đoạn viết liền (meshi4 → “shi”), để đặt dấu đúng chỗ khi trước nó là âm thanh nhẹ
const LAST = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[iuü]?(?:ai|ei|ao|ou|an|en|ang|eng|ong|er|a|o|e|i|u|ü)(?:ng|n)?r?$/;

const base = s => String(s || '').normalize('NFC').toLowerCase()
  .replace(/u:/g, 'ü').replace(/v/g, 'ü').replace(/ɑ/g, 'a').replace(/ɡ/g, 'g')
  .replace(/[ăĕĭŏŭ]/g, c => 'ǎěǐǒǔ'['ăĕĭŏŭ'.indexOf(c)]) // dấu trăng hay bị gõ thay dấu móc
  .replace(/([ln])ue/g, '$1üe');

function mark(syl, tone) { // đặt dấu lên đúng nguyên âm của MỘT âm tiết
  if (tone < 1 || tone > 4) return syl;
  let k = syl.indexOf('a');
  if (k < 0) k = syl.indexOf('e');
  if (k < 0 && syl.includes('ou')) k = syl.indexOf('o');
  if (k < 0) for (let i = syl.length - 1; i >= 0; i--) if (TONE[syl[i]]) { k = i; break; }
  return k < 0 || !TONE[syl[k]] ? syl + tone : syl.slice(0, k) + TONE[syl[k]][tone - 1] + syl.slice(k + 1);
}
const markRun = (run, tone) => { const m = LAST.exec(run), at = m ? m.index : 0; return run.slice(0, at) + mark(run.slice(at), tone); };
const numbered = s => s.replace(/([a-zü]+)([0-5])/g, (_, run, t) => markRun(run, +t));

export const canon = s => numbered(base(s)).replace(/[^\p{L}\p{N}]/gu, '');
// chữ nhiều cách đọc: “xíng; háng”, “hǎo, hào”; phần chú thích trong ngoặc “háng (ngân hàng)” không phải phiên âm.
// Dấu phẩy chỉ tách khi là một từ; câu có dấu phẩy thì giữ nguyên cả câu (không cho đúng khi mới gõ một nửa).
const NOTE = /[(（][^)）]*[)）]/g;
function parts(pron, word = '') {
  const sep = /[,，。.!?！？]/.test(word) || [...String(word)].length > 4 ? /[;；/／|]/ : /[;；/／|,，]/;
  const p = String(pron || ''), bare = p.replace(NOTE, ' ');
  return [...new Set([...bare.split(sep), ...(bare !== p ? p.split(sep) : [])].map(x => x.trim()).filter(Boolean))];
}
const hasTone = s => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(s);

// từ này có hỏi phiên âm được không: là chữ Hán, có phiên âm ghi đủ thanh (hoặc vốn là thanh nhẹ)
export function askable(word, pron) {
  const han = [...String(word || '')].filter(c => HAN.test(c));
  if (!han.length) return false;
  return parts(pron, word).some(p => { const c = canon(p); return c && !/\d/.test(c) && (hasTone(c) || han.every(h => NEUTRAL.has(h))); });
}
export function checkPinyin(given, pron, word = '') {
  const g = canon(given);
  return !!g && parts(pron, word).some(p => canon(p) === g);
}
// để HIỆN: phiên âm kiểu số đổi sang kiểu dấu; từ ngắn (tối đa 4 chữ) thì viết liền. Kiểu dấu sẵn có thì giữ nguyên.
export function toMarks(pron, word = '') {
  const src = String(pron || '');
  if (!/[a-zü:][0-5]/i.test(src) || (word && !HAN.test(word))) return src; // tiếng khác: không đụng vào
  const joinUp = [...String(word || '')].filter(c => HAN.test(c)).length <= 4;
  return src.split(/(\s*[;；/／|，,。.!！?？]\s*)/).map((seg, k) => {
    if (k % 2) return seg;
    const toks = seg.trim().split(/\s+/).map(t => t.replace(/((?:u:|[a-zü])+)([0-5])/gi, (_, run, n) => {
      const low = base(run), out = markRun(low, +n);
      return run[0] !== run[0].toLowerCase() ? out[0].toUpperCase() + out.slice(1) : out;
    }));
    if (!joinUp) return toks.join(' ');
    return toks.reduce((a, t) => a + (a && /^[aāáǎàoōóǒòeēéěè]/i.test(t) ? '’' : '') + t, '');
  }).join('');
}
// đáp án toàn chữ Hán → ghi rõ “gõ chữ Hán” để không nhầm với bài gõ phiên âm
export const allHan = list => list.length > 0 && list.every(a => HAN.test(a) && !/[a-zA-ZÀ-ỹ]/.test(a));
export const PY_HINT = 'pinyin kèm số thanh, ví dụ ni3 hao3';
