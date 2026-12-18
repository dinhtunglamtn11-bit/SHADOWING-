// Làm bài MỘT TRANG: mọi câu hỏi nằm trên cùng một trang, làm xong hết rồi bấm “Hoàn thành” để chấm điểm.
// Dùng cho bài kiểm tra (lessons.js) và phần câu hỏi dưới bài đọc của “Thế giới của tôi” (world.js).
import { $, $$, esc, toast, langInfo } from './util.js';
import { celebrate } from './celebrate.js';
import * as tracker from './tracker.js';
import * as cards from './cards.js';
import { addCards, report } from './cardadd.js';
import { sayable, withSpeaker, say } from './tts.js';
import { okType, typeLabel, typeHolder, pyPrompt, fillNote, okAnswer, same, joiner, blanksOf, fullOf, cardOf, reshuffle, dialogHtml, passageHtml, talkOf } from './exrun.js';
import { grabChip } from './dnd.js';
import * as mistakes from './mistakes.js';
import * as sfx from './sfx.js';
import { KIND_LABEL, kindKey, sheetOk } from './exparse.js';
import { newState, mountWrite, gradeWrite, recordWrite, written, overrideHtml, wireOverride, reviseWrite } from './exwrite.js';
import { ask } from './ask.js';

// ---------- ô chọn giới hạn thời gian (dùng ở màn soạn bài kiểm tra) ----------
export const TIME_OPTS = [0, 5, 10, 15, 20, 30, 45, 60, 90];
export function timeHtml(id, value = 0) {
  const known = TIME_OPTS.includes(value), custom = value > 0 && !known;
  return `<label class="dim">Giới hạn thời gian <select id="${id}">${TIME_OPTS.map(m => `<option value="${m}" ${m === value ? 'selected' : ''}>${m ? m + ' phút' : 'Không giới hạn'}</option>`).join('')}<option value="custom" ${custom ? 'selected' : ''}>Tùy chỉnh…</option></select>
    <input id="${id}Min" type="number" min="1" max="300" value="${custom ? value : 15}" style="width:72px" ${custom ? '' : 'hidden'}> <span id="${id}Unit" ${custom ? '' : 'hidden'}>phút</span></label>`;
}
export function wireTime(root, id) {
  const sel = $('#' + id, root);
  sel.addEventListener('change', () => { const c = sel.value === 'custom'; $('#' + id + 'Min', root).hidden = !c; $('#' + id + 'Unit', root).hidden = !c; });
}
export function readTime(root, id) {
  const v = $('#' + id, root).value;
  return v === 'custom' ? Math.max(1, Math.min(300, Math.round(+$('#' + id + 'Min', root).value) || 15)) : +v || 0;
}
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const initState = (q, L) => (q.kind === 'stroke' ? newState(q, L) : q.kind === 'multi' ? { picks: [] } : q.kind === 'order' ? { placed: [] } : q.kind === 'cloze' ? { slots: blanksOf(q).map(() => null), focus: null }
  : q.kind === 'fill' ? { typed: blanksOf(q).map(() => '') } : q.kind === 'type' ? { typed: '' } : { sel: null });

// o: { qs (mỗi câu có thể có sec = tên phần), lang, title, intro, submitLabel, onDone({ok,total,pct}), onExit, exitLabel, onAgain, extra:[{label, fn}] }
export function runSheet(box, o) {
  const L = o.lang || 'zh', bcp = langInfo(L).bcp, J = joiner(L), qs = o.qs.filter(sheetOk); // ghép cặp, hội thoại nối tiếp chỉ làm từng câu một
  const st = qs.map(q => initState(q, L));
  let busy = false; // đang chấm phần viết chữ (cần tải dữ liệu nét)
  let res = null; // sau khi nộp: [{ ok, each }]
  let lastTop = { used: 0, force: false };
  const t0 = Date.now(), limit = (o.timeLimit || 0) * 60000, deadline = limit ? t0 + limit : 0;
  let tick = null;
  const chip = (b, cls, off) => `<button class="wchip ${cls}" data-b="${b.id}" ${off ? 'disabled' : ''}>${esc(b.t)}</button>`;

  const answered = i => {
    const q = qs[i], s = st[i];
    if (q.kind === 'mc' || q.kind === 'tf') return s.sel != null;
    if (q.kind === 'multi') return s.picks.length > 0;
    if (q.kind === 'type') return !!s.typed.trim();
    if (q.kind === 'fill') return s.typed.some(t => t.trim());
    if (q.kind === 'order') return s.placed.length > 0;
    if (q.kind === 'stroke') return written(s);
    return s.slots.some(x => x != null);
  };

  function blockHtml(i) {
    const q = qs[i], s = st[i], g = !!res, r = res?.[i], dis = g ? 'disabled' : '';
    const listenRow = `<div class="row"><button class="btn" data-say="${i}">🔊 Nghe</button><button class="btn" data-slow="${i}">🐢 Nghe chậm</button></div>`;
    let b = '';
    if (q.kind === 'mc') {
      const first = i === 0 || qs[i - 1].grp !== q.grp; // đoạn văn / hội thoại chỉ hiện ở câu đầu của nhóm
      const ctx = q.passage ? (first ? passageHtml(q.passage, L, bcp) : '<div class="dim">(Dựa vào đoạn văn ở trên)</div>')
        : q.dialog ? (first ? listenRow + (g ? dialogHtml(q.dialog, L, bcp) : '') : '<div class="dim">(Dựa vào đoạn hội thoại ở trên)</div>') : '';
      b = `<div class="qlabel">${esc(q.label || 'Chọn đáp án đúng')}</div>${q.listen ? listenRow : `${ctx}<div class="qtext" lang="${bcp}">${q.sayPrompt || !q.label ? sayable(q.prompt, L) : esc(q.prompt)}</div>`}` +
        `<div class="qopts">${q.options.map((op, k) => `<button class="qopt ${g ? (op.ok ? 'right' : s.sel === k ? 'wrong' : '') : s.sel === k ? 'sel' : ''}" data-o="${k}" ${dis} lang="${bcp}"><i>${String.fromCharCode(65 + k)}</i><span>${withSpeaker(op.t, L)}</span></button>`).join('')}</div>`;
    } else if (q.kind === 'multi') {
      const n = q.options.filter(o => o.ok).length;
      b = `<div class="qlabel">Chọn TẤT CẢ đáp án đúng (có ${n} đáp án đúng)</div><div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>` +
        `<div class="qopts">${q.options.map((op, k) => { const on = s.picks.includes(k); return `<button class="qopt ${g ? (op.ok ? 'right' : on ? 'wrong' : '') : on ? 'sel' : ''}" data-m="${k}" ${dis} lang="${bcp}"><i>${g ? (op.ok ? '✓' : on ? '✗' : '') : on ? '✓' : ''}</i><span>${withSpeaker(op.t, L)}</span></button>`; }).join('')}</div>`;
    } else if (q.kind === 'tf') {
      const cls = v => (g ? (q.ans === v ? 'right' : s.sel === v ? 'wrong' : '') : s.sel === v ? 'sel' : '');
      b = `<div class="qlabel">Đúng hay sai?</div><div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>` +
        `<div class="qopts two"><button class="qopt ${cls(true)}" data-tf="1" ${dis}><i>A</i><span>Đúng</span></button><button class="qopt ${cls(false)}" data-tf="0" ${dis}><i>B</i><span>Sai</span></button></div>`;
    } else if (q.kind === 'type') {
      b = `<div class="qlabel">${esc(typeLabel(q, L))}</div>${q.py ? pyPrompt(q, L, bcp, !!g) : q.listen ? listenRow : `<div class="qtext" lang="${bcp}">${sayable(q.prompt, L)}</div>`}` +
        `<input class="sin ${g ? (r.ok ? 'okin' : 'badin') : ''}" type="text" lang="${bcp}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${typeHolder(q, L)}" value="${esc(s.typed)}" ${dis}>` +
        (g && !r.ok ? `<div class="dim">Đáp án: ${q.answers.map(a => sayable(a, L)).join(' / ')}</div>` : '');
    } else if (q.kind === 'fill') {
      let n = 0;
      b = `<div class="qlabel">Điền vào chỗ trống${fillNote(blanksOf(q).map(p => p.a[0]), L)}</div><div class="qtext fill" lang="${bcp}">${q.parts.map(p => {
        if (typeof p === 'string') return esc(p);
        const k = n++, w = Math.max(3, Math.max(...p.a.map(a => [...a].length)) + 1);
        return `<input class="fin ${g ? (r.each[k] ? 'okin' : 'badin') : ''}" data-b="${k}" size="${w}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(s.typed[k] || '')}" ${dis}>`;
      }).join('')}</div>${q.hint ? `<div class="dim">Gợi ý: <span class="qhint">${esc(q.hint)}</span></div>` : ''}` +
        (g && !r.ok ? `<div class="dim">Đáp án: ${blanksOf(q).map(p => sayable(p.a[0], L) + (p.a.length > 1 ? ' <small>(hoặc ' + esc(p.a.slice(1).join(' / ')) + ')</small>' : '')).join(' · ')}</div>` : '');
    } else if (q.kind === 'order') {
      const used = new Set(s.placed), by = id => q.bank.find(x => x.id === id);
      const ln = q.lines ? ' lines' : '';
      b = `<div class="qlabel">${q.lines ? 'Sắp xếp các câu thành đoạn văn đúng thứ tự' : 'Sắp xếp các từ thành câu có nghĩa'}</div>${q.hint ? `<div class="dim">Gợi ý: <span class="qhint">${esc(q.hint)}</span></div>` : ''}` +
        `<div class="ordzone${ln} ${g ? (r.ok ? 'okz' : 'badz') : ''}" data-drop="zone" lang="${bcp}">${s.placed.length ? s.placed.map(id => chip(by(id), 'in', g)).join('') : '<span class="dim ph">Bấm hoặc kéo các từ xuống đây</span>'}</div>` +
        (g ? '' : `<div class="ordbank${ln}" data-drop="bank" lang="${bcp}">${q.bank.filter(x => !used.has(x.id)).map(x => chip(x, '', g)).join('')}</div><div class="row"><button class="btn exreset">↺ Xếp lại</button></div>`) +
        (g && !r.ok ? (q.lines ? `<div class="dim">Thứ tự đúng:</div><ol class="seqans" lang="${bcp}">${q.answers[0].map(t => `<li>${sayable(t, L)}</li>`).join('')}</ol>` : `<div class="dim">Đáp án: ${esc(q.answers.map(a => a.join(J)).join('  /  '))}</div>`) : '');
    } else if (q.kind === 'cloze') {
      const used = new Set(s.slots.filter(x => x != null)); let n = 0;
      b = `<div class="qlabel">Kéo các từ vào chỗ trống (hoặc bấm từ rồi bấm chỗ trống)</div><div class="qtext clz" lang="${bcp}">${q.parts.map(p => {
        if (typeof p === 'string') return esc(p);
        const k = n++, id = s.slots[k], w = id != null ? q.bank.find(x => x.id === id) : null;
        return `<span class="slot ${g ? (r.each[k] ? 'okin' : 'badin') : s.focus === k ? 'foc' : ''}" data-slot="${k}">${w ? chip(w, 'in', g) : '＿＿'}</span>`;
      }).join('')}</div>${q.hint ? `<div class="dim">Gợi ý: <span class="qhint">${esc(q.hint)}</span></div>` : ''}` +
        (g ? '' : `<div class="ordbank" data-drop="bank" lang="${bcp}">${q.bank.filter(x => !used.has(x.id)).map(x => chip(x, '', g)).join('')}</div><div class="row"><button class="btn exreset">↺ Làm lại</button></div>`) +
        (g && !r.ok ? `<div class="dim">Đáp án: ${blanksOf(q).map(p => sayable(p.a[0], L)).join(' · ')}</div>` : '');
    } else if (q.kind === 'stroke') b = '<div class="vnhost"></div>';
    let fb = '';
    if (g) {
      const full = fullOf(q, L);
      fb = `<div class="qfb ${r.ok ? 'ok' : 'bad'}">${q.kind === 'stroke' ? (r.ok ? '✅ Đạt' : '❌ Chưa đạt (cần từ 70%)') : r.ok ? '✅ Đúng rồi' : '❌ Chưa đúng'}</div>` + (full ? `<div class="qexp" lang="${bcp}">${sayable(full, L)}</div>` : '') + (q.explain ? `<div class="qexp dim">${esc(q.explain)}</div>` : '') + (q.kind === 'stroke' && r.wr && written(s) ? overrideHtml(r.pick) : '');
    }
    return `<section class="sq ${g ? (r.ok ? 'ok' : 'bad') : ''}" data-i="${i}"><div class="sqn">${i + 1}</div><div class="sqb">${b}${fb}</div></section>`;
  }

  const listHtml = () => qs.map((q, i) => (q.sec && q.sec !== qs[i - 1]?.sec ? `<h4 class="sqsec gt">${esc(q.sec)}</h4>` : '') + blockHtml(i)).join('');
  const el = i => box.querySelector(`.sq[data-i="${i}"]`);

  function draw() {
    box.innerHTML = `<div class="sheet">${deadline && !res ? `<div class="shtimer" id="shTimer">⏱ ${clock(deadline - Date.now())}</div>` : ''}${o.title ? `<h3 class="shtitle gt">${esc(o.title)}</h3>` : ''}${o.intro || ''}<div id="shTop"></div><div class="shlist">${listHtml()}</div>
      <div class="shbar"><span class="dim" id="shCount"></span><progress id="shProg" max="${qs.length}" value="0"></progress>${res ? '' : `<button class="btn primary big" id="shSubmit">✅ ${esc(o.submitLabel || 'Hoàn thành')}</button>`}</div></div>`;
    qs.forEach((_, i) => wire(i));
    $('#shSubmit', box)?.addEventListener('click', () => submit(false));
    count();
    startTimer();
  }
  function startTimer() {
    if (!deadline || tick || res) return;
    tick = setInterval(() => {
      const el = $('#shTimer', box);
      if (res || !el || !box.isConnected) { clearInterval(tick); tick = null; return; }
      const left = deadline - Date.now();
      el.textContent = '⏱ ' + clock(left);
      el.classList.toggle('low', left < 60000);
      if (left <= 0) { clearInterval(tick); tick = null; toast('Hết giờ! Bài được nộp tự động', 4000); submit(true); }
    }, 500);
  }
  function redo(i) { const n = el(i); n.outerHTML = blockHtml(i); wire(i); count(); }
  function count() {
    const a = qs.filter((_, i) => answered(i)).length;
    const c = $('#shCount', box), p = $('#shProg', box);
    if (c) c.textContent = res ? `${res.filter(r => r.ok).length}/${qs.length} đúng` : `Đã trả lời ${a}/${qs.length}`;
    if (p) p.value = res ? res.filter(r => r.ok).length : a;
  }

  function wire(i) {
    const q = qs[i], s = st[i], n = el(i);
    if (n && q.kind === 'stroke') mountWrite($('.vnhost', n), { q, lang: L, st: s, result: res ? res[i].wr : null, onInput: count });
    if (n && res && q.kind === 'stroke' && res[i]?.wr && written(s)) wireOverride(n, (nowOk, pick) => reviseStroke(i, nowOk, pick));
    if (!n || res) { if (n) wireSay(n, i); return; }
    $$('[data-o]', n).forEach(b => b.onclick = () => { s.sel = +b.dataset.o; redo(i); });
    $$('[data-tf]', n).forEach(b => b.onclick = () => { s.sel = b.dataset.tf === '1'; redo(i); });
    $$('[data-m]', n).forEach(b => b.onclick = () => { const k = +b.dataset.m; s.picks = s.picks.includes(k) ? s.picks.filter(x => x !== k) : [...s.picks, k]; redo(i); });
    $('.sin', n)?.addEventListener('input', e => { s.typed = e.target.value; count(); });
    $$('.fin', n).forEach(inp => inp.addEventListener('input', e => { s.typed[+inp.dataset.b] = e.target.value; count(); }));
    $('.exreset', n)?.addEventListener('click', () => { st[i] = initState(q, L); redo(i); });
    $$('.slot', n).forEach(sl => sl.addEventListener('click', e => { if (e.target.closest('.wchip')) return; const k = +sl.dataset.slot; s.focus = s.focus === k ? null : k; redo(i); }));
    $$('.wchip', n).forEach(c => {
      const id = +c.dataset.b;
      c.addEventListener('pointerdown', e => grabChip(e, c, () => tap(i, id, c), (target, x, y) => drop(i, id, target, x, y)));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i, id, c); } });
    });
    wireSay(n, i);
  }
  function wireSay(n, i) {
    $('[data-say]', n)?.addEventListener('click', () => say(talkOf(qs[i], L), bcp));
    $('[data-slow]', n)?.addEventListener('click', () => say(talkOf(qs[i], L), bcp, 0.55));
  }

  function tap(i, id, c) {
    const q = qs[i], s = st[i], placed = !!c.closest('.ordzone, .slot');
    if (q.kind === 'order') { if (placed) s.placed = s.placed.filter(x => x !== id); else s.placed.push(id); }
    else if (placed) s.slots[s.slots.indexOf(id)] = null;
    else {
      const k = s.focus != null && s.slots[s.focus] == null ? s.focus : s.slots.indexOf(null);
      if (k < 0) { toast('Hết chỗ trống: bấm một từ trong chỗ trống để gỡ ra'); return; }
      s.slots[k] = id; s.focus = null;
    }
    redo(i);
  }
  function drop(i, id, target, x, y) {
    const q = qs[i], s = st[i];
    if (q.kind === 'order') {
      if (target?.closest('.ordzone')) {
        s.placed = s.placed.filter(v => v !== id);
        const t = target.closest('.wchip');
        let at = s.placed.length;
        if (t && t.dataset.b != null) { const j = s.placed.indexOf(+t.dataset.b), r = t.getBoundingClientRect(); if (j >= 0) at = (q.lines ? y < r.top + r.height / 2 : x < r.left + r.width / 2) ? j : j + 1; }
        s.placed.splice(at, 0, id);
      } else if (target?.closest('.ordbank')) s.placed = s.placed.filter(v => v !== id);
    } else {
      const slot = target?.closest('.slot');
      if (slot) {
        const k = +slot.dataset.slot, from = s.slots.indexOf(id), prev = s.slots[k];
        s.slots[k] = id;
        if (from >= 0 && from !== k) s.slots[from] = prev ?? null;
      } else if (target?.closest('.ordbank')) { const from = s.slots.indexOf(id); if (from >= 0) s.slots[from] = null; }
    }
    redo(i);
  }

  function grade(i) {
    const q = qs[i], s = st[i];
    if (q.kind === 'mc') return { ok: !!q.options[s.sel]?.ok };
    if (q.kind === 'tf') return { ok: s.sel === q.ans };
    if (q.kind === 'multi') return { ok: q.options.every((o, k) => o.ok === s.picks.includes(k)) }; // chọn đủ và không chọn thừa
    if (q.kind === 'type') return { ok: !!s.typed.trim() && okType(q, s.typed, L) };
    if (q.kind === 'fill') { const each = blanksOf(q).map((p, k) => !!(s.typed[k] || '').trim() && okAnswer(s.typed[k], p.a, L)); return { ok: each.every(Boolean), each }; }
    if (q.kind === 'order') { const words = s.placed.map(id => q.bank.find(b => b.id === id).t); return { ok: q.answers.some(a => a.length === words.length && a.every((w, k) => same(w, words[k], L))) }; }
    const each = blanksOf(q).map((p, k) => s.slots[k] != null && okAnswer(q.bank.find(b => b.id === s.slots[k]).t, p.a, L));
    return { ok: each.every(Boolean), each };
  }

  // bảng điểm theo từng dạng câu: dạng nào thấp nhất là dạng yếu
  function kindTable() {
    const by = {};
    qs.forEach((q, i) => { const k = kindKey(q); (by[k] ||= { ok: 0, total: 0 }); by[k].total++; if (res[i].ok) by[k].ok++; });
    const keys = Object.keys(by).sort((a, b) => by[a].ok / by[a].total - by[b].ok / by[b].total || by[b].total - by[a].total);
    const weak = keys.find(k => by[k].ok < by[k].total);
    const rows = keys.map(k => { const x = by[k], p = Math.round(100 * x.ok / x.total); return `<div class="krow ${x.ok === x.total ? 'full' : k === weak ? 'weak' : ''}"><span class="kn">${esc(KIND_LABEL[k] || k)}</span><div class="prog"><i style="width:${p}%"></i></div><b>${x.ok}/${x.total}</b></div>`; }).join('');
    const note = weak ? `<div class="kweak">Yếu nhất: <b>${esc(KIND_LABEL[weak] || weak)}</b> (${by[weak].ok}/${by[weak].total}). Nên ôn lại dạng này.</div>` : '<div class="kweak good">Không có dạng nào yếu 🎉</div>';
    return { by, html: `<div class="kstat"><div class="dim">Điểm theo dạng câu</div>${rows}${note}</div>` };
  }

  async function submit(force) {
    if (res || busy) return;
    const blank = qs.filter((_, i) => !answered(i)).length;
    if (blank && !force && !await ask(`Còn ${blank} câu chưa trả lời. Vẫn nộp bài?`)) return;
    if (tick) { clearInterval(tick); tick = null; }
    const used = Date.now() - t0;
    // câu viết chữ: chấm trước (cần dữ liệu nét, thường đã tải sẵn khi vẽ ô viết)
    busy = true;
    const btn = $('#shSubmit', box); if (btn) { btn.disabled = true; btn.textContent = 'Đang chấm…'; }
    const wr = await Promise.all(qs.map((q, i) => (q.kind === 'stroke' ? gradeWrite(q, L, st[i]) : null))).finally(() => { busy = false; });
    if (!box.isConnected || res) return;
    res = qs.map((q, i) => { const r = wr[i] ? { ok: written(st[i]) && wr[i].ok, wr: wr[i] } : grade(i); r.base = r.ok; return r; });
    qs.forEach((q, i) => { if (wr[i]) recordWrite(L, st[i], wr[i]); });
    res.forEach((r, i) => { if (answered(i)) tracker.quiz(r.ok, { silent: true }); mistakes.record(qs[i], r.ok, L, o.src || o.title || ''); });
    draw();
    const { ok, pct, wrong, kt } = showTop(used, force);
    $('#shTop', box).scrollIntoView({ block: 'start', behavior: 'smooth' });
    setTimeout(() => sfx.play(pct >= 60 ? 'ok' : 'bad'), 160); // sau tiếng bấm nút nộp bài
    o.onDone?.({ ok, total: qs.length, pct, wrong, by: kt.by, used });
    celebrate({ ok, total: qs.length });
  }

  // khung điểm đầu bài đã nộp: vẽ lại được khi bạn tự đổi đúng / sai một câu viết chữ
  function showTop(used, force) {
    lastTop = { used, force };
    const ok = res.filter(r => r.ok).length, pct = Math.round(100 * ok / qs.length), wrong = qs.filter((_, i) => !res[i].ok), kt = kindTable();
    $('#shTop', box).innerHTML = `<div class="qcard sheetscore"><div class="score ${pct >= 80 ? 'ok' : pct >= 50 ? 'miss' : 'bad'}">${ok}/${qs.length} đúng · ${pct}%</div>
      <div class="dim">⏱ Thời gian làm bài: ${clock(used)}${force ? ' (hết giờ)' : ''}${deadline ? ` · giới hạn ${o.timeLimit} phút` : ''}</div>
      <div class="dim">${wrong.length ? `${wrong.length} câu chưa đúng: xem đáp án và giải thích ngay bên dưới từng câu. Các câu sai đã vào Sổ lỗi.` : '🎉 Hoàn hảo!'}</div>${kt.html}
      <div class="row"><button class="btn primary" id="shAgain">↻ Làm lại</button>${wrong.length ? '<button class="btn" id="shWrong">🔁 Làm lại câu sai</button><button class="btn" id="shCards">📒 Câu sai → sổ thẻ</button>' : ''}${(o.extra || []).map((x, k) => `<button class="btn" data-x="${k}">${esc(x.label)}</button>`).join('')}${o.onExit ? `<button class="btn" id="shExit">${esc(o.exitLabel || 'Thoát')}</button>` : ''}</div></div>`;
    $('#shAgain', box).onclick = () => (o.onAgain ? o.onAgain() : runSheet(box, { ...o, qs: qs.map(reshuffle) }));
    $('#shWrong', box)?.addEventListener('click', () => runSheet(box, { ...o, qs: wrong.map(reshuffle), onDone: null, timeLimit: 0, title: (o.title ? o.title + ' · ' : '') + 'câu sai' }));
    $('#shCards', box)?.addEventListener('click', async () => { // kiểm tra trùng: từ đã có thẻ thì hỏi trước, không tạo thêm
      const r = await addCards(L, wrong.map(q => cardOf(q, L)).filter(c => c && c.front)); const m = report(r); if (m) toast(m + ' 📒', 3500);
    });
    $$('[data-x]', box).forEach(b => b.onclick = () => o.extra[+b.dataset.x].fn());
    $('#shExit', box)?.addEventListener('click', () => o.onExit());
    return { ok, pct, wrong, kt };
  }

  // bạn tự quyết đúng / sai cho câu viết chữ sau khi nộp: đổi kết quả đúng một lần (xu, Sổ lỗi), đổi ý thì cộng / trừ lại chênh lệch
  function reviseStroke(i, nowOk, pick) {
    const r = res?.[i], q = qs[i]; if (!r || !r.wr) return;
    r.pick = pick;
    if (nowOk !== r.ok) {
      r.ok = nowOk; r.ov = nowOk !== r.base;
      reviseWrite(L, st[i], r.wr, nowOk, r.base);
      mistakes.revise(q, nowOk, L, o.src || o.title || '');
      sfx.answer(nowOk);
      const t = showTop(lastTop.used, lastTop.force);
      o.onRevise?.({ ok: t.ok, total: qs.length, pct: t.pct, wrong: t.wrong, by: t.kt.by, used: lastTop.used });
    }
    redo(i);
  }

  draw();
  return { stop() {} };
}
