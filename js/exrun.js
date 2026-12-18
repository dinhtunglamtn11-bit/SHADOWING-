// Chạy một lượt làm bài: trắc nghiệm, đúng/sai, gõ đáp án, điền từ, sắp xếp câu, kéo thả điền khuyết, nghe rồi chọn / gõ.
// Dùng cho “Bài tập của tôi” (sets.js): làm từng câu, có đáp án ngay. Bài làm một trang (kiểm tra, bài đọc) nằm ở exsheet.js.
import { $, $$, esc, toast, langInfo, autoFocus } from './util.js';
import { celebrate } from './celebrate.js';
import * as tracker from './tracker.js';
import * as cards from './cards.js';
import { addCards, report } from './cardadd.js';
import { sayable, withSpeaker, say } from './tts.js';
import { rngOf, shuffle, norm } from './quiz.js';
import { zhText } from './prefs.js';
import { grabChip } from './dnd.js';
import * as mistakes from './mistakes.js';
import { newState, mountWrite, gradeWrite, recordWrite, written, emptyCount, overrideHtml, wireOverride, reviseWrite } from './exwrite.js';
import * as combo from './combo.js';
import * as qsave from './qsave.js';
import * as sfx from './sfx.js';
import { ask } from './ask.js';
import { checkPinyin, allHan, PY_HINT } from './pyin.js';

// tiếng Trung: gõ phồn thể hay giản thể đều được
export const okAnswer = (typed, list, lang) => list.some(a => norm(zhText(a, lang)) === norm(zhText(typed, lang)));
export const okType = (q, typed, lang) => (q.py ? checkPinyin(typed, q.answers[0], q.prompt) : okAnswer(typed, q.answers, lang));
// “gõ CHỮ HÁN” chỉ ghi cho tiếng Trung (tiếng Nhật đáp án có cả kana)
const hanOnly = (list, lang) => lang === 'zh' && allHan(list);
// câu gõ: ghi rõ phải gõ phiên âm hay chữ Hán
export const typeLabel = (q, lang) => (q.py ? `Gõ PHIÊN ÂM (${PY_HINT}), không gõ chữ Hán` : hanOnly(q.answers, lang) ? (q.listen ? `${q.label} (CHỮ HÁN)` : 'Gõ CHỮ HÁN') : q.listen ? q.label : 'Gõ đáp án');
export const typeHolder = (q, lang) => (q.py ? 'Gõ phiên âm, ví dụ ni3 hao3' : hanOnly(q.answers, lang) ? 'Gõ chữ Hán' : 'Gõ đáp án');
export const fillNote = (list, lang) => (hanOnly(list, lang) ? ' (gõ CHỮ HÁN)' : '');
// chữ được hỏi phiên âm: chưa trả lời thì không cho bấm nghe (nghe là biết đáp án)
export const pyPrompt = (q, lang, bcp, done) => `<div class="qtext" lang="${bcp}">${done ? sayable(q.prompt, lang) : esc(q.prompt)}</div>${q.meaning ? `<div class="dim">Nghĩa: ${esc(q.meaning)}</div>` : ''}`;
export const same = (a, b, lang) => { const x = zhText(a, lang), y = zhText(b, lang); return norm(x) ? norm(x) === norm(y) : x === y; };
export const joiner = lang => (lang === 'zh' || lang === 'ja' ? '' : ' ');
export const blanksOf = q => q.parts.filter(p => typeof p !== 'string');
export const fullOf = (q, lang) => {
  if (q.kind === 'fill' || q.kind === 'cloze') return q.parts.map(p => (typeof p === 'string' ? p : p.a[0])).join('');
  if (q.kind === 'order') return q.answers[0].join(q.lines ? ' ' : joiner(lang));
  if (q.kind === 'stroke') return zhText(q.text, lang);
  return q.listen || '';
};
// hội thoại: bỏ tên người nói khi đọc, thêm dấu ngắt để máy đọc có nghỉ giữa các lời
const who = /^\s*([^\s:：|]{1,10})\s*[:：]\s*/;
export const dialogSpeech = (lines, lang) => lines.map(l => { const t = l.replace(who, '').trim(); return /[。？！.?!…]$/.test(t) ? t : t + (lang === 'zh' || lang === 'ja' ? '。' : '.'); }).join(' ');
export const dialogHtml = (lines, lang, bcp) => `<div class="dlgbox" lang="${bcp}">${lines.map(l => { const m = l.match(who); return `<div class="dlgline">${m ? `<b>${esc(m[1])}</b>` : ''}<span>${sayable(m ? l.slice(m[0].length) : l, lang)}</span></div>`; }).join('')}</div>`;
export const passageHtml = (text, lang, bcp) => `<div class="pasbox" lang="${bcp}">${text.split('\n').map(p => `<p>${sayable(p, lang)}</p>`).join('')}</div>`;
export const talkOf = (q, lang) => (q.dialog ? dialogSpeech(q.dialog, lang) : q.listen);

// Nội dung thẻ ôn cho một câu sai
export function cardOf(q, lang) {
  if (q.card) return q.card;
  const ex = q.explain ? [q.explain] : [];
  if (q.kind === 'mc') return { front: q.prompt || q.listen, back: [q.options.find(o => o.ok).t, ...ex] };
  if (q.kind === 'multi') return { front: q.prompt, back: [q.options.filter(o => o.ok).map(o => o.t).join(' / '), ...ex] };
  if (q.kind === 'tf') return { front: q.prompt, back: [q.ans ? 'Đúng' : 'Sai', ...ex] };
  if (q.kind === 'type') return { front: q.prompt || q.listen, back: [q.listen ? '' : q.answers.join(' / '), ...ex] };
  if (q.kind === 'fill' || q.kind === 'cloze') return { front: fullOf(q, lang), back: [q.hint, ...ex] };
  if (q.kind === 'order') return { front: fullOf(q, lang), back: [q.hint, ...ex] };
  if (q.kind === 'match') return { front: q.pairs.map(p => p.a).join(' · '), back: [q.pairs.map(p => `${p.a} = ${p.b}`).join('; ')] };
  if (q.kind === 'chain') return { front: q.prompt, back: [q.steps.map(s => s.options.find(o => o.ok).t).join(' → '), ...ex] };
  if (q.kind === 'stroke') return { front: zhText(q.text, lang), back: [q.pron, q.meaning, ...ex] };
  return null;
}

function summaryText(q, lang) {
  if (q.kind === 'match') return 'Ghép cặp: ' + q.prompt;
  if (q.kind === 'chain') return '💬 ' + q.prompt;
  if (q.kind === 'stroke') return '✍ ' + zhText(q.text, lang);
  if (q.tag === 'dlisten') return '🎧 ' + q.prompt;
  if (q.kind === 'fill' || q.kind === 'cloze') return q.parts.map(p => (typeof p === 'string' ? p : `[${p.a[0]}]`)).join('');
  if (q.kind === 'order') return fullOf(q, lang);
  if (q.listen) return '🔊 ' + (q.kind === 'type' ? q.listen : q.options.find(o => o.ok).t);
  return q.prompt || q.options.find(o => o.ok).t;
}

export const reshuffle = q => {
  const rnd = rngOf('r' + Date.now() + Math.random());
  if (q.options) return { ...q, options: shuffle(q.options, rnd) };
  if (q.bank) return { ...q, bank: shuffle(q.bank, rnd) };
  if (q.kind === 'match') return { ...q, left: shuffle(q.left, rnd), right: shuffle(q.right, rnd) };
  if (q.kind === 'chain') return { ...q, steps: q.steps.map(s => ({ ...s, options: shuffle(s.options, rnd) })) };
  return q;
};

let cur = null; // lượt đang chạy (để phím tắt biết)

// o: { qs, lang, title, onExit, exitLabel, onAgain, onDone({ok,total,pct}), extra:[{label, fn}] }
export function runQuiz(box0, o) {
  let box = box0;
  const L = o.lang || 'zh', bcp = langInfo(L).bcp, J = joiner(L);
  let S = null;
  const me = { get S() { return S; }, get box() { return box; } };
  const begin = qs => { S = { qs, i: 0, res: [], st: [], done: false }; cur = me; draw(); };
  const stOf = (q, i) => (S.st[i] ??= q.kind === 'multi' ? { picks: [] } : q.kind === 'order' ? { placed: [] } : q.kind === 'match' ? { done: [], sel: null, miss: 0, bad: null }
    : q.kind === 'chain' ? { step: 0, picks: [] } : q.kind === 'stroke' ? newState(q, L) : { slots: blanksOf(q).map(() => null), focus: null });

  function promptOf(q) {
    if (q.kind === 'mc') {
      if (q.listen) return `<div class="qlabel">${esc(q.label)}</div>${listenRow()}`;
      if (q.passage) return `<div class="qlabel">${esc(q.label)}</div>${passageHtml(q.passage, L, bcp)}<div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>`;
      if (q.dialog) return `<div class="qlabel">${esc(q.label)}</div>${listenRow()}${S.res[S.i] != null ? dialogHtml(q.dialog, L, bcp) : ''}<div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>`;
      return `<div class="qlabel">${esc(q.label || 'Chọn đáp án đúng')}</div><div class="qtext" lang="${bcp}">${q.sayPrompt || !q.label ? sayable(q.prompt, L) : esc(q.prompt)}</div>`;
    }
    if (q.kind === 'multi') return `<div class="qlabel">Chọn TẤT CẢ đáp án đúng (có ${q.options.filter(o => o.ok).length} đáp án đúng)</div><div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>`;
    if (q.kind === 'tf') return `<div class="qlabel">Đúng hay sai?</div><div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>`;
    if (q.kind === 'type') return q.py ? `<div class="qlabel">${esc(typeLabel(q, L))}</div>${pyPrompt(q, L, bcp, S.res[S.i] != null)}` : q.listen ? `<div class="qlabel">${esc(typeLabel(q, L))}</div>${listenRow()}` : `<div class="qlabel">${esc(typeLabel(q, L))}</div><div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>`;
    return '';
  }
  const listenRow = () => '<div class="row c"><button class="btn primary big" id="msListenBtn">🔊 Nghe</button><button class="btn" id="msSlowBtn">🐢 Nghe chậm</button></div>';
  const chip = (b, cls, off) => `<button class="wchip ${cls}" data-b="${b.id}" ${off ? 'disabled' : ''}>${esc(b.t)}</button>`;

  function draw() {
    const { qs, i, res } = S;
    if (i >= qs.length) return summary();
    const q = qs[i], r = res[i], answered = r != null;
    let body = promptOf(q);
    if (q.kind === 'mc') {
      body += `<div class="qopts">${q.options.map((op, k) => `<button class="qopt ${answered ? (op.ok ? 'right' : r.sel === k ? 'wrong' : '') : ''}" data-o="${k}" ${answered ? 'disabled' : ''} lang="${bcp}"><i>${k + 1}</i><span>${withSpeaker(op.t, L)}</span></button>`).join('')}</div>`;
    } else if (q.kind === 'multi') {
      const st = stOf(q, i);
      body += `<div class="qopts">${q.options.map((op, k) => { const on = (answered ? r.picks : st.picks).includes(k); return `<button class="qopt ${answered ? (op.ok ? 'right' : on ? 'wrong' : '') : on ? 'sel' : ''}" data-m="${k}" ${answered ? 'disabled' : ''} lang="${bcp}"><i>${answered ? (op.ok ? '✓' : on ? '✗' : '') : on ? '✓' : k + 1}</i><span>${withSpeaker(op.t, L)}</span></button>`; }).join('')}</div>`;
      if (!answered) body += '<div class="row"><button class="btn primary" id="msSubmit">Kiểm tra</button></div>';
    } else if (q.kind === 'tf') {
      body += `<div class="qopts two"><button class="qopt ${answered ? (q.ans === true ? 'right' : r.sel === true ? 'wrong' : '') : ''}" data-tf="1" ${answered ? 'disabled' : ''}><i>1</i><span>Đúng</span></button>` +
        `<button class="qopt ${answered ? (q.ans === false ? 'right' : r.sel === false ? 'wrong' : '') : ''}" data-tf="0" ${answered ? 'disabled' : ''}><i>2</i><span>Sai</span></button></div>`;
    } else if (q.kind === 'type') {
      body += `<div class="row"><input id="msIn" type="text" lang="${bcp}" autocomplete="off" autocapitalize="off" spellcheck="false" ${answered ? `value="${esc(r.typed)}" disabled class="${r.ok ? 'okin' : 'badin'}"` : ''} placeholder="${typeHolder(q, L)}"><button class="btn primary" id="msSubmit" ${answered ? 'hidden' : ''}>Trả lời</button></div>`;
      if (answered && !r.ok) body += `<div class="dim">Đáp án: ${q.answers.map(a => sayable(a, L)).join(' / ')}</div>`;
    } else if (q.kind === 'fill') {
      let b = 0;
      body += `<div class="qlabel">Điền vào chỗ trống${fillNote(blanksOf(q).map(p => p.a[0]), L)}</div><div class="qtext fill" lang="${bcp}">${q.parts.map(p => {
        if (typeof p === 'string') return esc(p);
        const k = b++, w = Math.max(3, Math.max(...p.a.map(a => [...a].length)) + 1);
        return `<input class="fin ${answered ? (r.each[k] ? 'okin' : 'badin') : ''}" data-b="${k}" size="${w}" autocomplete="off" autocapitalize="off" spellcheck="false" ${answered ? `value="${esc(r.typed[k] || '')}" disabled` : ''}>`;
      }).join('')}</div>${q.hint ? `<div class="dim">Gợi ý: <span class="qhint">${esc(q.hint)}</span></div>` : ''}`;
      if (!answered) body += '<div class="row"><button class="btn primary" id="msSubmit">Trả lời</button></div>';
      else if (!r.ok) body += `<div class="dim">Đáp án: ${blanksOf(q).map(p => sayable(p.a[0], L) + (p.a.length > 1 ? ' <small>(hoặc ' + esc(p.a.slice(1).join(' / ')) + ')</small>' : '')).join(' · ')}</div>`;
    } else if (q.kind === 'order') {
      const st = stOf(q, i), used = new Set(st.placed), by = id => q.bank.find(b => b.id === id), ln = q.lines ? ' lines' : '';
      body += `<div class="qlabel">${q.lines ? 'Sắp xếp các câu thành đoạn văn đúng thứ tự' : 'Sắp xếp các từ thành câu có nghĩa'}</div>${q.hint ? `<div class="dim">Gợi ý: <span class="qhint">${esc(q.hint)}</span></div>` : ''}` +
        `<div class="ordzone${ln} ${answered ? (r.ok ? 'okz' : 'badz') : ''}" data-drop="zone" lang="${bcp}">${st.placed.length ? st.placed.map(id => chip(by(id), 'in', answered)).join('') : `<span class="dim ph">Bấm hoặc kéo các ${q.lines ? 'câu' : 'từ'} xuống đây</span>`}</div>` +
        `<div class="ordbank${ln}" data-drop="bank" lang="${bcp}">${q.bank.filter(b => !used.has(b.id)).map(b => chip(b, '', answered)).join('')}</div>`;
      if (!answered) body += '<div class="row"><button class="btn primary" id="msSubmit">Kiểm tra</button><button class="btn" id="exReset">↺ Xếp lại</button></div>';
      else if (!r.ok) body += q.lines ? `<div class="dim">Thứ tự đúng:</div><ol class="seqans" lang="${bcp}">${q.answers[0].map(t => `<li>${sayable(t, L)}</li>`).join('')}</ol>` : `<div class="dim">Đáp án: ${esc(q.answers.map(a => a.join(J)).join('  /  '))}</div>`;
    } else if (q.kind === 'match') {
      const st = stOf(q, i), done = new Set(answered ? q.pairs.map((_, k) => k) : st.done);
      const cell = (side, k) => {
        const p = q.pairs[k], on = st.sel && st.sel.side === side && st.sel.k === k, bad = st.bad && st.bad[side] === k;
        return `<button class="mtc ${done.has(k) ? 'ok' : bad ? 'bad' : on ? 'sel' : ''}" data-mt="${side}" data-k="${k}" ${done.has(k) || answered ? 'disabled' : ''} ${side === 'a' ? `lang="${bcp}"` : ''}>${side === 'a' ? `${esc(p.a)}${p.pron ? `<small>${esc(p.pron)}</small>` : ''}` : esc(p.b)}</button>`;
      };
      body += `<div class="qlabel">Ghép mỗi từ với nghĩa đúng (bấm một ô bên trái rồi một ô bên phải)</div>` +
        `<div class="mtgrid"><div class="mtcol">${q.left.map(k => cell('a', k)).join('')}</div><div class="mtcol">${(answered ? q.left : q.right).map(k => cell('b', k)).join('')}</div></div>` +
        (answered ? `<div class="dim">${r.miss ? `Ghép nhầm ${r.miss} lần` : 'Không ghép nhầm lần nào'}</div>` : `<div class="dim">Đã ghép ${st.done.length}/${q.pairs.length}${st.miss ? ` · nhầm ${st.miss} lần` : ''}</div>`);
    } else if (q.kind === 'chain') {
      const st = stOf(q, i), upto = answered ? q.steps.length : st.step;
      let talk = '';
      for (let s = 0; s < q.steps.length; s++) {
        const step = q.steps[s], right = step.options.findIndex(o => o.ok);
        if (s > upto) break;
        if (step.them) talk += `<div class="bub them" lang="${bcp}">${sayable(step.them, L)}</div>`;
        if (s < st.picks.length) talk += `<div class="bub me ok" lang="${bcp}">${sayable(step.options[st.picks[s]].t, L)}</div>`;
        else if (answered) {
          if (s === r.reached && r.wrong != null) talk += `<div class="bub me bad" lang="${bcp}"><s>${esc(step.options[r.wrong].t)}</s></div>`;
          talk += `<div class="bub me miss" lang="${bcp}">${sayable(step.options[right].t, L)}${step.explain ? `<small>${esc(step.explain)}</small>` : ''}</div>`;
        }
      }
      if (answered && q.end) talk += `<div class="bub them" lang="${bcp}">${sayable(q.end, L)}</div>`;
      body += `<div class="qlabel">Chọn câu đáp hợp lý để hội thoại tiếp diễn${answered ? '' : ` · lượt ${st.step + 1}/${q.steps.length}`}</div><div class="chat">${talk}</div>`;
      if (answered) body += `<div class="dim">Đúng ${r.reached}/${q.steps.length} lượt${r.ok ? '' : ': chọn sai một lượt là hỏng cả đoạn hội thoại'}</div>`;
      else body += `<div class="qopts">${q.steps[st.step].options.map((op, k) => `<button class="qopt" data-c="${k}" lang="${bcp}"><i>${k + 1}</i><span>${esc(op.t)}</span></button>`).join('')}</div>`;
    } else if (q.kind === 'cloze') {
      const st = stOf(q, i), used = new Set(st.slots.filter(x => x != null)); let b = 0;
      body += `<div class="qlabel">Kéo các từ vào chỗ trống (hoặc bấm từ rồi bấm chỗ trống)</div><div class="qtext clz" lang="${bcp}">${q.parts.map(p => {
        if (typeof p === 'string') return esc(p);
        const k = b++, id = st.slots[k], w = id != null ? q.bank.find(x => x.id === id) : null;
        return `<span class="slot ${answered ? (r.each[k] ? 'okin' : 'badin') : st.focus === k ? 'foc' : ''}" data-slot="${k}">${w ? chip(w, 'in', answered) : '＿＿'}</span>`;
      }).join('')}</div>${q.hint ? `<div class="dim">Gợi ý: <span class="qhint">${esc(q.hint)}</span></div>` : ''}` +
        `<div class="ordbank" data-drop="bank" lang="${bcp}">${q.bank.filter(w => !used.has(w.id)).map(w => chip(w, '', answered)).join('')}</div>`;
      if (!answered) body += '<div class="row"><button class="btn primary" id="msSubmit">Kiểm tra</button><button class="btn" id="exReset">↺ Làm lại</button></div>';
      else if (!r.ok) body += `<div class="dim">Đáp án: ${blanksOf(q).map(p => sayable(p.a[0], L)).join(' · ')}</div>`;
    } else if (q.kind === 'stroke') body += '<div class="vnhost"></div>';
    let fb = '';
    if (answered) {
      const full = fullOf(q, L);
      fb = `<div class="qfb ${r.ok ? 'ok' : 'bad'}">${q.kind === 'stroke' ? (r.ok ? '✅ Đạt' : '❌ Chưa đạt (cần từ 70%)') : r.ok ? '✅ Đúng!' : '❌ Chưa đúng'}</div>` +
        (full ? `<div class="qexp" lang="${bcp}">${sayable(full, L)}</div>` : '') +
        (q.explain ? `<div class="qexp dim">${esc(q.explain)}</div>` : '') + (q.pnote ? `<div class="qexp dim">📝 ${esc(q.pnote)}</div>` : '') +
        (q.kind === 'stroke' && r.wr ? overrideHtml(r.pick) : '') +
        `<div class="row"><button class="btn primary" id="msNext">${i + 1 >= qs.length ? 'Xem kết quả' : 'Tiếp ▶'}</button></div>`;
    }
    box.innerHTML = `<div class="row"><button class="btn" id="msQuit">← Thoát</button>${(o.side || []).map((x, k) => `<button class="btn" data-side="${k}">${esc(x.label)}</button>`).join('')}<span class="dim qtitle">${esc(o.title || '')}</span></div>
      <div class="qprog"><span>Câu ${i + 1}/${qs.length}</span><progress max="${qs.length}" value="${res.filter(Boolean).length}"></progress></div>
      <div class="qcard">${qsave.btnHtml(qsave.isSaved(L, q))}${body}${fb}</div>`;
    qsave.wire($('.qcard', box), L, () => S.qs[S.i], o.title || '');

    $('#msQuit', box).onclick = () => { stop(); o.onExit?.(); };
    $$('[data-side]', box).forEach(b => b.onclick = () => { stop(); o.side[+b.dataset.side].fn(); });
    $$('[data-o]', box).forEach(b => b.onclick = () => finish(q.options[+b.dataset.o].ok, { sel: +b.dataset.o }));
    $$('[data-m]', box).forEach(b => b.onclick = () => { const st = stOf(q, i), k = +b.dataset.m; st.picks = st.picks.includes(k) ? st.picks.filter(x => x !== k) : [...st.picks, k]; draw(); });
    $$('[data-tf]', box).forEach(b => b.onclick = () => finish((b.dataset.tf === '1') === q.ans, { sel: b.dataset.tf === '1' }));
    $('#msSubmit', box)?.addEventListener('click', submit);
    const inputs = $$('#msIn, .fin', box);
    inputs.forEach((inp, k) => inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      if (k < inputs.length - 1) inputs[k + 1].focus(); else submit();
    }));
    $('#msNext', box)?.addEventListener('click', () => { S.i++; draw(); });
    if (answered && q.kind === 'stroke' && r.wr) wireOverride($('.qcard', box), (nowOk, pick) => reviseStroke(q, i, nowOk, pick));
    $('#msListenBtn', box)?.addEventListener('click', () => say(talkOf(q, L), bcp));
    $('#msSlowBtn', box)?.addEventListener('click', () => say(talkOf(q, L), bcp, 0.55));
    // nghe: không tự đọc, chỉ đọc khi bấm nút loa
    if (!answered) autoFocus(inputs[0]);
    if (!answered && (q.kind === 'order' || q.kind === 'cloze')) wire(q);
    if (!answered && q.kind === 'match') $$('[data-mt]', box).forEach(b => b.onclick = () => matchTap(q, b.dataset.mt, +b.dataset.k));
    if (!answered && q.kind === 'chain') $$('[data-c]', box).forEach(b => b.onclick = () => chainPick(q, +b.dataset.c));
    if (q.kind === 'stroke') mountWrite($('.vnhost', box), { q, lang: L, st: stOf(q, i), result: answered ? r.wr : null, submit: answered ? null : { label: '✔ Nộp', fn: () => strokeSubmit(q) } });
  }

  // ---------- viết chữ theo nét: viết xong mới chấm ----------
  let grading = false;
  async function strokeSubmit(q) {
    const i = S.i, st = stOf(q, i);
    if (grading || S.res[i] != null) return;
    if (!written(st)) { toast('Hãy viết chữ vào ô rồi mới nộp'); return; }
    const empty = emptyCount(st);
    if (empty && !await ask(`${empty} ô chưa viết gì. Vẫn nộp?`)) return;
    grading = true;
    const wr = await gradeWrite(q, L, st).finally(() => { grading = false; });
    if (S.qs[S.i] !== q || S.i !== i || S.res[i] != null) return; // đã chuyển câu trong lúc chấm
    recordWrite(L, st, wr);
    finish(wr.ok, { wr });
  }

  // bạn tự quyết đúng / sai cho câu viết chữ: đổi kết quả một lần (xu, chuỗi, Sổ lỗi), đổi ý thì cộng / trừ lại đúng chênh lệch
  function reviseStroke(q, i, nowOk, pick) {
    const r = S.res[i]; if (!r || S.i !== i) return;
    r.pick = pick;
    if (nowOk !== r.ok) {
      r.ok = nowOk; r.ov = nowOk !== r.base;
      reviseWrite(L, stOf(q, i), r.wr, nowOk, r.base);
      mistakes.revise(q, nowOk, L, o.title);
      if (nowOk) combo.undoMiss(); else combo.hit(false);
      sfx.answer(nowOk);
    }
    draw();
  }

  // ---------- ghép cặp ----------
  function matchTap(q, side, k) {
    const st = stOf(q, S.i);
    if (side === 'a') say(q.pairs[k].a, bcp);
    if (!st.sel || st.sel.side === side) { st.sel = st.sel && st.sel.side === side && st.sel.k === k ? null : { side, k }; draw(); return; }
    if (st.sel.k === k) {
      st.done.push(k); st.sel = null;
      if (st.done.length === q.pairs.length) { finish(st.miss === 0, { miss: st.miss }); return; }
    } else {
      st.miss++;
      st.bad = { [st.sel.side]: st.sel.k, [side]: k }; st.sel = null;
      setTimeout(() => { if (st.bad && S.qs[S.i] === q) { st.bad = null; draw(); } }, 450);
    }
    draw();
  }
  // ---------- hội thoại nối tiếp: chọn sai một lượt là dừng, các lượt sau tính sai ----------
  function chainPick(q, k) {
    const st = stOf(q, S.i), step = q.steps[st.step];
    if (step.options[k].ok) {
      st.picks.push(k); st.step++;
      if (st.step >= q.steps.length) { finish(true, { reached: q.steps.length }); return; }
      draw();
    } else finish(false, { reached: st.step, wrong: k });
  }

  // ---------- chạm / kéo thả cho sắp xếp câu và điền khuyết ----------
  function wire(q) {
    const st = stOf(q, S.i);
    $('#exReset', box)?.addEventListener('click', () => { S.st[S.i] = null; draw(); });
    $$('.slot', box).forEach(s => s.addEventListener('click', e => {
      if (e.target.closest('.wchip')) return;
      const k = +s.dataset.slot; st.focus = st.focus === k ? null : k; draw();
    }));
    $$('.wchip', box).forEach(c => {
      c.addEventListener('pointerdown', e => grab(e, c, q, st));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap(q, st, +c.dataset.b, c); } });
    });
  }
  function grab(e, chip, q, st) {
    const id = +chip.dataset.b;
    grabChip(e, chip, () => tap(q, st, id, chip), (el, x, y) => drop(q, st, id, el, x, y));
  }
  function tap(q, st, id, chip) {
    const placed = !!chip.closest('.ordzone, .slot');
    if (q.kind === 'order') {
      if (placed) st.placed = st.placed.filter(x => x !== id); else st.placed.push(id);
    } else if (placed) {
      st.slots[st.slots.indexOf(id)] = null;
    } else {
      const k = st.focus != null && st.slots[st.focus] == null ? st.focus : st.slots.indexOf(null);
      if (k < 0) { toast('Hết chỗ trống: bấm một từ trong chỗ trống để gỡ ra'); return; }
      st.slots[k] = id; st.focus = null;
    }
    draw();
  }
  function drop(q, st, id, el, x, y) {
    if (q.kind === 'order') {
      const zone = el?.closest('.ordzone');
      if (zone) {
        st.placed = st.placed.filter(v => v !== id);
        const t = el.closest('.wchip');
        let at = st.placed.length;
        if (t && t.dataset.b != null) {
          const j = st.placed.indexOf(+t.dataset.b), r = t.getBoundingClientRect();
          if (j >= 0) at = (q.lines ? y < r.top + r.height / 2 : x < r.left + r.width / 2) ? j : j + 1; // câu xếp dọc: so theo chiều cao
        }
        st.placed.splice(at, 0, id);
      } else if (el?.closest('.ordbank')) st.placed = st.placed.filter(v => v !== id);
    } else {
      const slot = el?.closest('.slot');
      if (slot) {
        const k = +slot.dataset.slot, from = st.slots.indexOf(id), prev = st.slots[k];
        st.slots[k] = id;
        if (from >= 0 && from !== k) st.slots[from] = prev ?? null;
      } else if (el?.closest('.ordbank')) {
        const from = st.slots.indexOf(id); if (from >= 0) st.slots[from] = null;
      }
    }
    draw();
  }

  function finish(ok, extra) {
    if (S.res[S.i] != null) return;
    S.res[S.i] = { ok, base: ok, ...extra };
    tracker.quiz(ok);
    mistakes.record(S.qs[S.i], ok, L, o.title);
    draw();
  }
  function submit() {
    const q = S.qs[S.i];
    if (q.kind === 'multi') {
      const st = stOf(q, S.i);
      if (!st.picks.length) { toast('Hãy chọn ít nhất một đáp án'); return; }
      finish(q.options.every((o, k) => o.ok === st.picks.includes(k)), { picks: [...st.picks] });
    } else if (q.kind === 'type') {
      const v = $('#msIn', box).value;
      if (!v.trim()) { toast('Hãy gõ đáp án'); return; }
      finish(okType(q, v, L), { typed: v });
    } else if (q.kind === 'fill') {
      const typed = $$('.fin', box).map(x => x.value), blanks = blanksOf(q);
      if (typed.every(t => !t.trim())) { toast('Hãy điền vào chỗ trống'); return; }
      const each = blanks.map((p, k) => okAnswer(typed[k] || '', p.a, L));
      finish(each.every(Boolean), { typed, each });
    } else if (q.kind === 'order') {
      const st = stOf(q, S.i);
      if (st.placed.length < 2) { toast('Hãy xếp các từ thành câu'); return; }
      const words = st.placed.map(id => q.bank.find(b => b.id === id).t);
      finish(q.answers.some(a => a.length === words.length && a.every((w, k) => same(w, words[k], L))), {});
    } else if (q.kind === 'cloze') {
      const st = stOf(q, S.i);
      if (st.slots.some(x => x == null)) { toast('Hãy điền hết các chỗ trống'); return; }
      const each = blanksOf(q).map((p, k) => okAnswer(q.bank.find(b => b.id === st.slots[k]).t, p.a, L));
      finish(each.every(Boolean), { each });
    }
  }

  function summary() {
    const { qs, res } = S, ok = res.filter(r => r && r.ok).length, pct = Math.round(100 * ok / qs.length);
    const wrong = qs.filter((_, k) => !(res[k] && res[k].ok));
    if (!S.done) { S.done = true; o.onDone?.({ ok, total: qs.length, pct, qs, res }); celebrate({ ok, total: qs.length }); }
    box.innerHTML = `<div class="qcard"><div class="score ${pct >= 80 ? 'ok' : pct >= 50 ? 'miss' : 'bad'}">${ok}/${qs.length} đúng · ${pct}%</div>
      <div class="qlist">${qs.map((q, k) => `<div class="${res[k]?.ok ? 'ok' : 'bad'}">${res[k]?.ok ? '✓' : '✗'} ${esc(summaryText(q, L))}</div>`).join('')}</div>
      <div class="dim">${wrong.length ? `${wrong.length} câu chưa đúng.` : '🎉 Hoàn hảo!'}</div>
      <div class="row"><button class="btn primary" id="msAgain">↻ Làm lại</button>${wrong.length ? '<button class="btn" id="msWrong">🔁 Làm lại câu sai</button><button class="btn" id="msToCards">📒 Câu sai → sổ thẻ</button>' : ''}${(o.extra || []).map((x, k) => (x.when && !x.when() ? '' : `<button class="btn" data-x="${k}">${esc(x.label)}</button>`)).join('')}<button class="btn" id="msList">${esc(o.exitLabel || 'Danh sách')}</button></div></div>`;
    $('#msAgain', box).onclick = () => (o.onAgain ? (stop(), o.onAgain()) : begin(o.qs.map(reshuffle)));
    $('#msWrong', box)?.addEventListener('click', () => begin(wrong.map(reshuffle)));
    $('#msToCards', box)?.addEventListener('click', async () => { // kiểm tra trùng: từ đã có thẻ thì hỏi trước, không tạo thêm
      const list = wrong.map(q => cardOf(q, L)).filter(c => c && c.front);
      const r = await addCards(L, list); const m = report(r); if (m) toast(m + ' 📒', 3500);
    });
    $$('[data-x]', box).forEach(b => b.onclick = () => { stop(); o.extra[+b.dataset.x].fn(); });
    $('#msList', box).onclick = () => { stop(); o.onExit?.(); };
  }

  const stop = () => { if (cur === me) cur = null; };
  begin(o.qs);
  // gắn lại vào khung mới (khi người dùng chuyển tab rồi quay lại) và vẽ lại câu đang làm
  return { stop, attach(b) { box = b; cur = me; draw(); } };
}

document.addEventListener('keydown', e => {
  if (!cur || !cur.box.isConnected || cur.box.offsetParent === null || e.target.matches('input,textarea,select')) return;
  const { S, box } = cur, q = S.qs[S.i];
  if (!q) return;
  if (e.key === 'Enter' && e.target.closest('button')) return; // để nút tự xử lý
  if (S.res[S.i] != null) { if (e.key === 'Enter') $('#msNext', box)?.click(); return; }
  if (/^[1-9]$/.test(e.key)) {
    if (q.kind === 'multi' && +e.key <= q.options.length) $$('[data-m]', box)[+e.key - 1]?.click();
    else if (q.kind === 'mc' && +e.key <= q.options.length) $$('[data-o]', box)[+e.key - 1]?.click();
    else if (q.kind === 'tf' && (e.key === '1' || e.key === '2')) $$('[data-tf]', box)[+e.key - 1]?.click();
    else if (q.kind === 'chain') $$('[data-c]', box)[+e.key - 1]?.click();
  } else if (e.key === 'Enter' && (q.kind === 'order' || q.kind === 'cloze' || q.kind === 'multi')) $('#msSubmit', box)?.click();
});
