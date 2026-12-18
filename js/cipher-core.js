// Cipher: mỗi ngày một câu hỏi suy luận. Phần này là dữ liệu và luật, không đụng giao diện.
// Đồng bộ ở collection 'cipher' (ít tài liệu):
//   'b-…'   một đợt nhập: {kind:'batch', items:[câu…]}; ghi một lần rồi thôi
//   'state' {open:{ngày: mã câu}, ans:{ngày:{q, ok, pick, at}}, del:{mã câu: lúc xóa}}
// Các bảng khóa theo ngày / mã nên hai máy gộp được (store.mergePort). Câu đã mở mà chưa trả lời thì không ghi vào 'ans',
// nên hết ngày là nó tự quay lại kho.
import * as store from './store.js';
import * as ap from './ap.js';
import * as bonus from './bonusq.js';
import { uid, vnDate } from './util.js';

export const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
export const TFNG = ['True', 'False', 'Not given'];

export const PROMPT = `Bạn soạn câu hỏi suy luận cho mình. Hãy viết 10 câu, trộn đều 3 dạng, độ khó vừa đến khó.
Ngôn ngữ của đề: tiếng Việt (mình có thể đổi ở dòng này). Chủ đề: đa dạng (đời sống, khoa học, lịch sử, công việc, logic).

Quy tắc:
- Câu trả lời phải suy ra được từ đoạn đề, không cần kiến thức ngoài, và chỉ có một cách chấm đúng.
- “Not given” là khi đoạn đề không cho đủ thông tin để nói đúng hay sai.
- Dạng nhiều đáp án: 4 đến 6 lựa chọn, ít nhất 2 đáp án đúng.
- Dạng một đáp án: 4 lựa chọn.
- Giải thích ngắn gọn vì sao đúng và vì sao các lựa chọn kia sai.

Trả về đúng cú pháp dưới đây, giữ nguyên các nhãn “Dạng:”, “Đề:”, “Câu hỏi:”, “Đáp án:”, “Giải thích:”. Không thêm chữ nào khác.

===CÂU===
Dạng: TFNG
Đề:
(đoạn đề)
Câu hỏi: (một phát biểu để đánh giá)
Đáp án: True
Giải thích:
(giải thích)
===CÂU===
Dạng: Nhiều đáp án
Đề:
(đoạn đề)
Câu hỏi: (câu hỏi)
A. …
B. …
C. …
D. …
Đáp án: A, C
Giải thích:
(giải thích)
===CÂU===
Dạng: Một đáp án
Đề:
(đoạn đề)
Câu hỏi: (câu hỏi)
A. …
B. …
C. …
D. …
Đáp án: B
Giải thích:
(giải thích)
===HẾT===`;

// ---------- đọc cú pháp nhập ----------
const LABEL = { 'dạng': 't', type: 't', 'đề': 'p', 'đoạn đề': 'p', passage: 'p', 'câu hỏi': 'q', question: 'q', 'đáp án': 'a', answer: 'a', 'giải thích': 'e', explanation: 'e' };
const LINE = new RegExp('^\\s*[*#>\\s]*(' + Object.keys(LABEL).join('|') + ')\\s*[*]*\\s*[:：]\\s*[*]*[ \\t]*(.*)$', 'i');
const OPT = /^\s*[*]*([A-H])[*]*\s*[.)、:：]\s*(.+)$/;
const typeOf = t => (/tfng|true|false|not\s*given|đúng\s*\/?\s*sai/i.test(t) ? 'tfng' : /nhiều|multi/i.test(t) ? 'multi' : /một|1\b|single|one/i.test(t) ? 'one' : '');
const tfIndex = a => { const s = a.trim().toLowerCase().replace(/[.!*]/g, ''); return /^(not\s*given|ng|không (được )?(cho|đề cập|nêu))$/.test(s) ? 2 : /^(true|t|đúng)$/.test(s) ? 0 : /^(false|f|sai)$/.test(s) ? 1 : -1; };

export function parseOne(block) {
  const f = { t: [], p: [], q: [], a: [], e: [] }, opts = [];
  let cur = '';
  for (const line of block.split('\n')) {
    const m = line.match(LINE);
    if (m) { cur = LABEL[m[1].toLowerCase()]; if (m[2].trim()) f[cur].push(m[2]); continue; }
    const o = (cur === 'q' || cur === 'o') && line.match(OPT);
    if (o) { cur = 'o'; opts.push({ k: o[1], text: o[2].trim() }); continue; }
    if (cur === 'o') { if (line.trim()) opts[opts.length - 1].text += '\n' + line.trim(); continue; }
    if (cur) f[cur].push(line);
  }
  const txt = k => f[k].join('\n').trim();
  let t = typeOf(txt('t'));
  const q = txt('q'), p = txt('p'), e = txt('e'), ans = txt('a');
  if (!q) return { err: 'thiếu “Câu hỏi:”' };
  if (!ans) return { err: 'thiếu “Đáp án:”' };
  if (!t && !opts.length && tfIndex(ans) >= 0) t = 'tfng';
  if (!t && opts.length) t = /[A-H]\W+[A-H]/i.test(ans) ? 'multi' : 'one';
  if (!t) return { err: 'không rõ dạng câu' };
  if (t === 'tfng') {
    const i = tfIndex(ans);
    return i < 0 ? { err: 'đáp án phải là True, False hoặc Not given' } : { t, p, q, e, o: [], a: [i] };
  }
  if (opts.length < 2) return { err: 'cần ít nhất 2 lựa chọn A, B…' };
  if (opts.some((o, i) => o.k !== 'ABCDEFGH'[i])) return { err: 'các lựa chọn phải theo thứ tự A, B, C…' };
  if (!/^[\sA-H,;+&/.*]*(và|and)?[\sA-H,;+&/.*]*$/i.test(ans)) return { err: 'đáp án phải là chữ cái, ví dụ A, C' };
  const letters = ans.replace(/và|and/gi, ' ').toUpperCase().match(/[A-H]/g) || [];
  const a = [...new Set(letters.map(l => 'ABCDEFGH'.indexOf(l)))].sort((x, y) => x - y);
  if (!a.length || a.some(i => i >= opts.length)) return { err: 'đáp án không khớp các lựa chọn' };
  if (t === 'one' && a.length > 1) return { err: 'dạng một đáp án mà có nhiều đáp án' };
  return { t, p, q, e, o: opts.map(o => o.text), a };
}
export function parse(text) {
  const parts = String(text).normalize('NFC').replace(/\r/g, '').replace(/^\s*```.*$/gm, '')
    .split(/^\s*={2,}\s*(?:CÂU|HẾT)[^=\n]*={2,}\s*$/im).map(s => s.trim()).filter(Boolean);
  const items = [], bad = [];
  parts.forEach((b, i) => {
    const r = parseOne(b);
    if (!r.err) items.push(r);
    else if (LINE.test(b.split('\n').find(l => LINE.test(l)) || '')) bad.push({ n: i + 1, why: r.err, head: b.split('\n').find(l => l.trim()).slice(0, 60) });
  });
  return { items, bad };
}

// ---------- kho ----------
export const norm = x => `${x.p}\n${x.q}`.normalize('NFC').toLowerCase().replace(/[\p{P}\p{S}\s]+/gu, ' ').trim();
export const state = () => store.get('cipher', 'state') || {};
const patch = p => store.put('cipher', 'state', p);
export const allItems = () => store.list('cipher').filter(d => d.kind === 'batch').sort((a, b) => a.id.localeCompare(b.id)).flatMap(d => d.items || []);
export const byId = id => allItems().find(x => x.id === id);
const answered = s => new Set(Object.values(s.ans || {}).map(v => v?.q));
export function pool(s = state()) {
  const used = answered(s);
  return allItems().filter(x => !used.has(x.id) && !s.del?.[x.id]);
}
// đánh dấu câu trùng (với kho hoặc trong chính đợt dán): chỉ đánh dấu, người dùng tự quyết
export function findDupes(items) {
  const gone = state().del || {}, seen = new Map(allItems().filter(x => !gone[x.id]).map(x => [norm(x), { item: x, inBank: true }]));
  return items.map(x => { const k = norm(x), had = seen.get(k); if (!had) seen.set(k, { item: x, inBank: false }); return had || null; });
}
export function add(items) {
  if (!items.length) return '';
  const id = 'b-' + Date.now().toString(36) + '-' + uid();
  store.put('cipher', id, { kind: 'batch', items: items.map((x, i) => ({ id: `${id}.${i}`, t: x.t, p: x.p, q: x.q, o: x.o, a: x.a, e: x.e })), created: Date.now(), deleted: false });
  return id;
}

// ---------- câu của hôm nay ----------
// Chọn theo ngày nên các máy cùng kho thì ra cùng một câu; câu đã mở trong ngày thì giữ nguyên.
export function todayQ(date = vnDate()) {
  const s = state();
  if (s.ans?.[date]) return { date, done: s.ans[date], item: byId(s.ans[date].q) };
  const list = pool(s), had = list.find(x => x.id === s.open?.[date]);
  return { date, done: null, item: had || (list.length ? list[hash('cipher-q:' + date) % list.length] : null) };
}
export const opened = date => !!state().open?.[date]; // đã mở thư hôm đó rồi (đồng bộ giữa các máy)
export function markOpen(date, id) { if (state().open?.[date] !== id) patch({ open: { ...(state().open || {}), [date]: id } }); }

export const grade = (item, pick) => pick.length === item.a.length && [...pick].sort((a, b) => a - b).every((v, i) => v === item.a[i]);

// Thưởng cố định theo ngày (không theo câu, không theo máy): hai máy cùng trả lời đúng vẫn chỉ ra một món, một lần.
const KINDS = [['coin', 80, 120], ['ap', 4, 7], ['brick', 10, 20]];
export const BRICK_RANGE = KINDS.find(k => k[0] === 'brick').slice(1); // [thấp, cao] Gạch Cipher; bảng giải thích Gạch của cảng đọc số này
export function rewardOf(date) {
  const [kind, lo, hi] = KINDS[hash('cipher-kind:' + date) % KINDS.length];
  return { kind, n: lo + hash('cipher-n:' + date) % (hi - lo + 1) };
}
export function grant(date) {
  const r = rewardOf(date);
  if (r.kind === 'coin') bonus.grant('cipher:' + date, r.n);
  else if (r.kind === 'ap') ap.gift('q@' + date, r.n);
  else {
    const cx = store.get('prefs', 'port')?.cx || {}; // Gạch của Cipher: cảng cộng bảng này vào số dư (port/core.js)
    if (!cx[date]) store.put('prefs', 'port', { cx: { ...cx, [date]: r.n } });
  }
  return r;
}
// trả lời câu của ngày `date`; qua ngày rồi thì lượt đã mất
export function answer(date, id, pick) {
  const item = byId(id);
  if (!item || date !== vnDate() || state().ans?.[date]) return null;
  const ok = grade(item, pick);
  patch({ ans: { ...(state().ans || {}), [date]: { q: id, ok, pick: [...pick], at: Date.now() } } });
  return { ok, reward: ok ? grant(date) : null };
}

// ---------- hồ sơ đã đóng ----------
export function closed() {
  const s = state(), items = new Map(allItems().map(x => [x.id, x]));
  return Object.entries(s.ans || {}).map(([date, v]) => ({ date, ...v, item: items.get(v.q) }))
    .filter(x => x.item && !s.del?.[x.q]).sort((a, b) => b.date.localeCompare(a.date));
}
export function remove(id) { patch({ del: { ...(state().del || {}), [id]: Date.now() } }); }
