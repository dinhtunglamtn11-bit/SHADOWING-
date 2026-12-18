// Từ đang học đưa vào lễ hội: chọn tiếng học nhiều nhất, và soạn lá thư điền chỗ trống từ từ của người dùng.
export const LANGS = ['zh', 'en', 'ja', 'ko'];
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
export const width = s => [...String(s)].reduce((n, c) => n + (CJK.test(c) ? 2 : 1), 0); // bề ngang theo ô chữ đơn

// bank: { zh: [từ...], en: [...] } → tiếng có nhiều từ nhất ('' nếu chưa có từ nào)
export const mainLang = bank => LANGS.filter(l => bank[l]?.length).sort((a, b) => bank[b].length - bank[a].length)[0] || '';

const shuffle = (a, r) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// chữ gần giống: chung ký tự, cùng chữ đầu, dài gần bằng
const near = (a, b) => [...new Set(a)].filter(c => b.includes(c)).length * 2 + (a[0] === b[0] ? 2 : 0) - Math.abs([...a].length - [...b].length) * .5;
const short = s => String(s).split(/[;；\n]/)[0].trim();
const clip = (s, n) => { let o = ''; for (const c of s) { if (width(o + c) > n) return o + '…'; o += c; } return o; };

// words: [{ word, meaning, sentence?, ok?, st?, seen? }] → tối đa n dòng [câu có ___, đáp án, [2 từ nhiễu], nghĩa]
export function letterLines(words, n = 8, r = Math.random) {
  const seen = new Set(), all = [];
  for (const w of words) {
    const word = String(w.word || '').trim(), mean = short(w.meaning || '');
    if (!word || !mean || width(word) > 24 || seen.has(word.toLowerCase())) continue;
    seen.add(word.toLowerCase());
    all.push({ word, mean, sentence: String(w.sentence || '').trim(), learned: !!(w.ok || w.st || w.seen) });
  }
  if (all.length < 3) return [];
  // từ đã học đứng trước
  const picked = [...shuffle(all.filter(w => w.learned), r), ...shuffle(all.filter(w => !w.learned), r)].slice(0, n);
  return picked.map(w => {
    const others = shuffle(all.filter(o => o.word !== w.word && o.mean !== w.mean), r)
      .sort((a, b) => near(w.word, b.word) - near(w.word, a.word)).slice(0, 2).map(o => o.word);
    if (others.length < 2) return null;
    const at = w.sentence.toLowerCase().indexOf(w.word.toLowerCase());
    const cut = at >= 0 ? (w.sentence.slice(0, at) + '___' + w.sentence.slice(at + w.word.length)) : '';
    const text = cut && width(cut) <= 40 ? cut : `${clip(w.mean, 30)}: ___`;
    return [text, w.word, others, `${w.word}: ${w.mean}`];
  }).filter(Boolean);
}
