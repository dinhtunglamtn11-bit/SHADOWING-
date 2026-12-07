// Đọc to bằng giọng của máy. Bấm vào chữ hoặc biểu tượng 🔊 là nghe.
// Dùng giọng có sẵn trong trình duyệt/hệ điều hành, không tốn dữ liệu hay token.
import { esc, toast, langInfo } from './util.js';
import { prefs } from './prefs.js';

let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } };
try { loadVoices(); speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch {}
const warned = new Set();

const SCRIPT = {
  zh: /\p{Script=Han}/u,
  ja: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u,
  ko: /\p{Script=Hangul}/u,
};
const VIET = /[ăâđêôơưàảãạáằẳẵặắầẩẫậấèẻẽẹéềểễệếìỉĩịíòỏõọóồổỗộốờởỡợớùủũụúừửữựứỳỷỹỵý]/i;

// Chữ này có phải tiếng đang học (để đọc bằng giọng đó) hay là tiếng Việt?
export function isTarget(text, lang) {
  if (SCRIPT[lang]) return SCRIPT[lang].test(text);
  return /[a-z]/i.test(text) && !VIET.test(text);
}

// Giọng bạn đã chọn trong Cài đặt (lưu riêng từng máy vì mỗi máy có bộ giọng khác nhau)
export const savedVoices = () => { try { return JSON.parse(localStorage.getItem('voices') || '{}'); } catch { return {}; } };
export const allVoices = () => voices;
export function voiceFor(bcp) {
  const want = bcp.toLowerCase().replace('_', '-'), base = want.split('-')[0];
  const pick = savedVoices()[base];
  if (pick) { const v = voices.find(x => x.voiceURI === pick); if (v) return v; }
  return voices.find(v => v.lang.toLowerCase().replace('_', '-') === want)
    || voices.find(v => v.lang.toLowerCase().startsWith(base));
}

// Phần tử (loa / chữ) đang được đọc: tô nổi trong lúc đọc và bỏ ngay khi đọc xong, bị ngắt hoặc lỗi
let speakingEl = null;
const clearSpeaking = () => { speakingEl?.classList.remove('speaking'); speakingEl = null; };

// Giữ tham chiếu câu đang đọc (một số trình duyệt bỏ sự kiện nếu nó bị dọn khỏi bộ nhớ)
let current = null, watchdog = 0;
const SILENT = 'Không phát được tiếng đọc. Hãy tăng âm lượng, tắt chế độ im lặng và kiểm tra giọng đọc của ngôn ngữ đang học trong cài đặt máy.';

/* ---- Chuẩn bị chữ trước khi đọc ----
   1) Học tiếng nào thì chỉ đọc phần chữ tiếng đó: bỏ phần tiếng Việt (“肉 có nghĩa là gì?” → chỉ đọc 肉).
   2) Không đọc dấu câu ra tiếng: tách câu tại dấu rồi nghỉ giữa các đoạn (dấu phẩy nghỉ ngắn, dấu chấm / hỏi / than nghỉ dài hơn). */
const GAP = { short: 230, long: 520 };
const VSPEC = /[ăâđêôơưảãạấầẩẫậắằẳẵặẻẽẹếềểễệỉĩịỏõọốồổỗộớờởỡợủũụứừửữựỳỷỹỵ]/i;
const LET = /[\p{L}\p{N}]/u;
const LATIN_WORD = /^[\p{Script=Latin}\p{N}\p{P}\p{M}]*\p{Script=Latin}[\p{Script=Latin}\p{N}\p{P}\p{M}]*$/u;
function onlyTarget(s, base) {
  if (!SCRIPT[base] && base !== 'en') return s; /* ngôn ngữ khác (vi, fr…): giữ nguyên */
  const toks = s.split(/(\s+)/), drop = new Array(toks.length).fill(false);
  let i = 0;
  while (i < toks.length) {
    if (!/\s/.test(toks[i]) && LATIN_WORD.test(toks[i])) {
      let j = i; const run = [];
      while (j < toks.length && (/^\s+$/.test(toks[j]) || LATIN_WORD.test(toks[j]))) { if (!/\s/.test(toks[j])) run.push(j); j++; }
      const vs = run.filter(k => VIET.test(toks[k]));
      /* tiếng Việt khi có chữ chỉ riêng tiếng Việt (ă â đ ê ô ơ ư, dấu hỏi / ngã / nặng…) hoặc từ hai chữ có dấu trở lên; một chữ như “café” thì vẫn là tiếng Anh */
      if (vs.length && (vs.length >= 2 || VSPEC.test(toks[vs[0]]))) for (const k of run) if (k >= vs[0] && k <= vs[vs.length - 1]) drop[k] = true; /* từ chữ Việt có dấu đầu tiên đến cuối cùng là tiếng Việt: bỏ; chữ Latin đứng trước hoặc sau (apple, iPhone) giữ */
      i = j;
    } else i++;
  }
  let t = toks.filter((_, k) => !drop[k]).join('');
  if (base === 'en') t = t.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu, ' ');
  return t;
}
// → [{ t: đoạn cần đọc, pause: ms nghỉ sau đoạn (0 ở đoạn cuối) }]
export function speechParts(text, bcp = '') {
  const base = String(bcp).toLowerCase().split(/[-_]/)[0], raw = String(text ?? '').normalize('NFC');
  let s = onlyTarget(raw, base);
  if (!/[\p{L}\p{N}]/u.test(s) || (SCRIPT[base] && !SCRIPT[base].test(s))) s = raw; /* lọc xong không còn gì, hoặc chữ Hán / kana / Hangul biến mất (chữ toàn tiếng Việt…): đọc như cũ */
  const out = []; let buf = '';
  const push = pause => {
    const t = buf.replace(/\s+/g, ' ').trim(); buf = '';
    if (t) out.push({ t, pause }); else if (out.length && pause > out[out.length - 1].pause) out[out.length - 1].pause = pause;
  };
  const cs = [...s];
  for (let k = 0; k < cs.length; k++) {
    const ch = cs[k], nx = cs[k + 1] || '', pv = cs[k - 1] || '';
    if (/[,，、;；:：]/.test(ch)) { if (ch === ',' && /\d/.test(pv) && /\d/.test(nx)) buf += ch; else if (ch === ':' && /\d/.test(pv) && /\d/.test(nx)) buf += ch; else push(GAP.short); }
    else if (/[。！？!?…\n]/.test(ch)) push(GAP.long);
    else if (ch === '.') { if (/\d/.test(pv) && /\d/.test(nx)) buf += ch; else if (nx === '' || /\s/.test(nx) || /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(nx) || nx === '.') push(GAP.long); else buf += ch; }
    else if (/['’\-]/.test(ch)) buf += LET.test(pv) && LET.test(nx) ? ch : ' '; /* gạch nối, nháy đơn: chỉ giữ giữa hai chữ (don't, well-known); còn lại là dấu ngoặc / gạch ngang thì bỏ */
    else if (/[\p{P}\p{S}\p{Cf}]/u.test(ch)) buf += ' ';
    else buf += ch;
  }
  push(0);
  if (out.length) out[out.length - 1].pause = 0;
  return out;
}

let seq = 0, gapTimer = 0; /* seq: mỗi lần đọc mới làm các lần đọc dở dang cũ hết hiệu lực */
export function say(text, bcp, rate, el = null) {
  if (!text) return false;
  if (!('speechSynthesis' in window)) { toast('Trình duyệt này không có giọng đọc'); return false; }
  const parts = speechParts(text, bcp); if (!parts.length) return false;
  const mine = ++seq; /* tăng trước khi ngắt: sự kiện của lần đọc cũ (bị cancel) đến sau sẽ không làm gì */
  try { speechSynthesis.cancel(); } catch {}
  clearSpeaking(); clearTimeout(gapTimer);
  const done = () => { if (!el) return; if (speakingEl === el) clearSpeaking(); else el.classList.remove('speaking'); };
  if (el) {
    speakingEl = el; el.classList.add('speaking');
    setTimeout(done, Math.max(8000, parts.reduce((n, p) => n + p.t.length * 400 + p.pause, 0))); // phòng khi trình duyệt không báo kết thúc
  }
  if (!voices.length) loadVoices();
  const v = voiceFor(bcp);
  if (!v && !warned.has(bcp)) { warned.add(bcp); toast('Máy chưa có giọng đọc cho ngôn ngữ này (' + bcp + '). Hãy cài thêm giọng trong cài đặt hệ thống.', 6000); }
  const speakPart = i => {
    if (mine !== seq) return;
    const u = new SpeechSynthesisUtterance(parts[i].t);
    // Máy không phát được (thiếu giọng, lỗi bộ đọc, hoặc im luôn không báo gì) thì nói rõ cho người dùng
    current = u; clearTimeout(watchdog);
    const heard = () => { if (current === u) clearTimeout(watchdog); };
    u.onstart = heard;
    u.onend = () => { heard(); if (mine !== seq) return; if (i + 1 < parts.length) gapTimer = setTimeout(() => speakPart(i + 1), parts[i].pause); else done(); };
    u.onerror = e => {
      heard(); if (mine !== seq) return; done();
      if (current === u && e.error !== 'canceled' && e.error !== 'interrupted') toast(SILENT, 6000);
    };
    watchdog = setTimeout(() => { if (current === u && mine === seq) toast(SILENT, 6000); }, 5000);
    u.lang = bcp;
    if (v) u.voice = v;
    u.rate = rate || prefs.ttsRate || 0.9;
    speechSynthesis.speak(u);
  };
  speakPart(0);
  return true;
}

// Biểu tượng loa nhỏ, bấm là đọc đoạn text
export const spk = (text, bcp) => `<span class="spk" role="button" tabindex="0" data-say="${esc(text)}" data-lang="${bcp}" title="Nghe đọc">🔊</span>`;
// Chữ có thể bấm để nghe + loa bên cạnh (chỉ khi chữ đó là tiếng đang học)
export function sayable(text, lang) {
  if (!isTarget(text, lang)) return esc(text);
  const bcp = langInfo(lang).bcp;
  return `<span class="say" data-say="${esc(text)}" data-lang="${bcp}">${esc(text)}</span>${spk(text, bcp)}`;
}
// Chỉ thêm loa (dùng trong nút đáp án: bấm chữ là chọn, bấm loa là nghe)
export const withSpeaker = (text, lang) => esc(text) + (isTarget(text, lang) ? spk(text, langInfo(lang).bcp) : '');

// Bắt mọi lần bấm vào chữ/loa, kể cả khi nằm trong nút đáp án.
// Chỉ nhận phần tử có cả data-lang: nơi khác dùng data-say làm mã riêng và tự xử lý bấm.
document.addEventListener('click', e => {
  const el = e.target.closest('[data-say][data-lang]');
  if (!el) return;
  e.preventDefault(); e.stopPropagation();
  say(el.dataset.say, el.dataset.lang, undefined, el);
  el.blur?.(); // không để lại viền / màu “đang chọn” sau khi chạm trên điện thoại
}, true);
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.spk')) {
    e.preventDefault(); e.stopPropagation(); say(e.target.dataset.say, e.target.dataset.lang, undefined, e.target);
  }
}, true);
