// Hội thoại người dùng tự nhập (soạn bằng prompt trong app). Chỉ xử lý chữ, không đụng giao diện.
export const PROMPT = names => `Soạn hội thoại cho người học tiếng [NGÔN NGỮ], trình độ [TRÌNH ĐỘ].
Người hàng xóm: [TÊN — một trong: ${names.join(', ')}] — tính cách: [TÍNH CÁCH]. Chủ đề: [CHỦ ĐỀ].
Soạn [SỐ] cuộc trò chuyện, mỗi cuộc 3–5 lượt. Câu ngắn, tự nhiên, đúng đời thường.
Mỗi lượt: hàng xóm nói 1 câu, tôi có 3 câu để chọn (1 câu đúng ý đánh dấu +, 2 câu lệch ý đánh dấu -), hàng xóm đáp lại từng câu.
Chỉ trả về đúng định dạng sau, không giải thích thêm:

=== HỘI THOẠI
người: [TÊN]
tiếng: [NGÔN NGỮ]
chủ đề: [CHỦ ĐỀ]
--- LƯỢT
H: câu | phiên âm | nghĩa tiếng Việt
+: câu của tôi | phiên âm | nghĩa
  > hàng xóm đáp | phiên âm | nghĩa
-: câu của tôi | phiên âm | nghĩa
  > hàng xóm đáp | phiên âm | nghĩa
-: câu của tôi | phiên âm | nghĩa
  > hàng xóm đáp | phiên âm | nghĩa
=== HẾT`;

const VOICE = [[/trung|中|chinese|hán/i, 'zh-CN'], [/nhật|日|japan/i, 'ja-JP'], [/hàn|한|korea/i, 'ko-KR'], [/việt|viet/i, 'vi-VN'], [/anh|english/i, 'en-US']];
export const voiceOf = lang => VOICE.find(([re]) => re.test(lang))?.[1] || 'en-US';

// "câu | phiên âm | nghĩa" → [câu, "phiên âm · nghĩa"]
const pair = s => { const [a, ...rest] = s.split('|').map(x => x.trim()); return [a || '', rest.filter(Boolean).join(' · ')]; };
const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

function one(block, names) {
  const t = { who: '', lang: '', topic: '', turns: [] };
  let turn = null, opt = null, bad = '';
  for (const raw of block.split('\n')) {
    const s = raw.trim().replace(/\*\*/g, '');
    let m;
    if (!s || /^```/.test(s) || /^===/.test(s)) continue;
    if ((m = /^(người|tiếng|chủ đề)\s*[:：]\s*(.*)$/i.exec(s))) t[{ 'người': 'who', 'tiếng': 'lang', 'chủ đề': 'topic' }[m[1].toLowerCase()]] = m[2].trim();
    else if (/^-{2,}\s*LƯỢT/i.test(s)) { turn = { ask: null, opts: [] }; opt = null; t.turns.push(turn); }
    else if (turn && (m = /^H\s*[:：]\s*(.+)$/i.exec(s))) turn.ask = pair(m[1]);
    else if (turn && (m = /^([+\-–])\s*[:：]\s*(.+)$/.exec(s))) { opt = { t: pair(m[2]), r: null, ok: m[1] === '+' ? 1 : 0 }; turn.opts.push(opt); }
    else if (opt && (m = /^[>＞]\s*(.+)$/.exec(s))) opt.r = pair(m[1]);
    else bad ||= `dòng không đúng định dạng: “${s.slice(0, 40)}”`;
  }
  const who = names.find(n => n.toLowerCase() === t.who.toLowerCase());
  const turnBad = t.turns.findIndex(x => !x.ask?.[0] || x.opts.length !== 3 || x.opts.filter(o => o.ok).length !== 1 || x.opts.some(o => !o.t[0] || !o.r?.[0]));
  const why = bad || (!who ? `không có hàng xóm tên “${t.who || '?'}”` : !t.lang ? 'thiếu dòng “tiếng:”' : t.turns.length < 3 ? `chỉ có ${t.turns.length} lượt, cần ít nhất 3` : turnBad >= 0 ? `lượt ${turnBad + 1} thiếu câu (cần 1 câu H, 1 câu +, 2 câu -, mỗi câu có dòng >)` : '');
  const title = `${who || t.who || '?'} · ${t.topic || 'không chủ đề'}`;
  return why ? { title, why } : { title, talk: { ...t, who, topic: t.topic || 'Trò chuyện', id: hash([who, t.topic, ...t.turns.map(x => x.ask[0])].join('|')) } };
}

// văn bản dán vào → { good: [{ title, talk, block }], bad: [{ title, why }] }. Không bỏ cuộc nào mà không báo.
export function parse(text, names) {
  const good = [], bad = [];
  const parts = String(text).replace(/\r/g, '').split(/^\s*(?:\*\*)?===\s*HỘI THOẠI.*$/im).slice(1);
  for (const p of parts) {
    const block = p.split(/^\s*(?:\*\*)?===\s*HẾT.*$/im)[0].trim(), r = one(block, names);
    if (r.talk) good.push({ ...r, block }); else bad.push(r);
  }
  return { good, bad };
}
export const read = (blocks, names) => (blocks || []).map(b => ({ ...one(b, names), block: b })).filter(r => r.talk).map(r => r.talk);

// slot 0: tiếng khác tiếng Việt; slot 1: tiếng Việt. Cuộc chưa nói đứng trước; đã nói hôm nay vẫn giữ tới hết ngày.
// used: lượt này hôm nay đã nói xong rồi → chỉ giữ cuộc tự soạn đã nói hôm nay, cuộc mới để dành hôm sau.
export const pick = (talks, slot, done, day, used) => talks.find(t => (voiceOf(t.lang) === 'vi-VN') === !!slot && (done?.[t.id] === day || (!used && !done?.[t.id]))) || null;
