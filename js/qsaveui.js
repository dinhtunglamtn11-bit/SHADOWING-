// Tab “Câu đã lưu” trong Ôn tập: danh sách câu bạn đã đánh dấu ⭐, sửa đáp án (chữa lỗi dữ liệu) + ghi chú cá nhân, bỏ lưu, và luyện lại riêng các câu này.
// Không tự đổi gì ngầm: chỉ khi bạn bấm Sửa rồi Lưu thì bản đã lưu mới đổi (câu gốc ở nơi khác không bị đụng tới).
import { $, $$, esc, toast, getLang, keepScroll } from './util.js';
import * as store from './store.js';
import * as M from './mistakes.js';
import * as Q from './qsave.js';
import { runQuiz, reshuffle, blanksOf, joiner } from './exrun.js';
import { KIND_LABEL } from './exparse.js';
import { rngOf, shuffle } from './quiz.js';
import { undoable } from './ask.js';

let box = null, runner = null;
const filter = { kind: 'all', text: '', count: 10 };
let shownN = 50;
const norm = s => String(s || '').normalize('NFKC').toLowerCase();

export function render(el) {
  box = el;
  if (runner) { runner.attach(el); return; }
  draw();
}
export function reset() { runner?.stop(); runner = null; shownN = 50; }

// đáp án của câu, viết thành một dòng để đọc trong danh sách
export function answerText(q, lang = 'zh') {
  if (!q) return '';
  if (q.kind === 'mc') return q.options.filter(o => o.ok).map(o => o.t).join(' / ');
  if (q.kind === 'multi') return q.options.filter(o => o.ok).map(o => o.t).join(' · ');
  if (q.kind === 'tf') return q.ans ? 'Đúng' : 'Sai';
  if (q.kind === 'type') return q.answers.join(' / ');
  if (q.kind === 'fill' || q.kind === 'cloze') return blanksOf(q).map(p => p.a.join(' / ')).join(' · ');
  if (q.kind === 'order') return q.answers[0].join(joiner(lang));
  if (q.kind === 'match') return q.pairs.map(p => `${p.a} = ${p.b}`).join('; ');
  if (q.kind === 'chain') return q.steps.map(s => s.options.find(o => o.ok)?.t).join(' → ');
  if (q.kind === 'stroke') return [q.text, q.pron].filter(Boolean).join(' · ');
  return '';
}
const EDITABLE = ['mc', 'multi', 'tf', 'type', 'fill'];

const pool = lang => Q.all(lang).filter(d => (filter.kind === 'all' || d.kind === filter.kind) && (!filter.text || norm([d.label, d.note, answerText(Q.qOf(d), lang)].join(' ')).includes(norm(filter.text))));

function rowHtml(d, lang) {
  const q = Q.qOf(d), a = answerText(q, lang);
  return `<div class="card mbrow qsrow" data-id="${esc(d.id)}" style="cursor:default"><div class="ci"><span class="kbs"><span class="kb">${esc(KIND_LABEL[d.kind] || d.kind)}</span>${d.edited ? '<span class="kb">đã sửa</span>' : ''}</span><b class="mbq">${esc(d.label || '')}</b>
      ${a ? `<span class="qsans">Đáp án: <span class="gt">${esc(a)}</span></span>` : ''}${d.note ? `<span class="dim qsnote">📝 ${esc(d.note)}</span>` : ''}${d.src ? `<span class="dim mbsrc">${esc(d.src)}</span>` : ''}</div>
      <div class="qsbtns"><button class="btn" data-edit="${esc(d.id)}">✎ Sửa</button><button class="btn" data-unsave="${esc(d.id)}">Bỏ lưu</button></div></div>`;
}

function draw() {
  const lang = getLang(), all = Q.all(lang), kinds = [...new Set(all.map(d => d.kind))];
  box.innerHTML = `<div class="qcard"><div class="rvbig">⭐ Câu đã lưu</div>
      <div class="dim">${all.length} câu · bấm ⭐ ở góc bất kỳ câu hỏi nào trong Ôn tập để lưu, bấm lần nữa để bỏ lưu.</div>
      <div class="row"><button class="btn primary big" id="qsRun" ${all.length ? '' : 'disabled'}>▶ Luyện các câu đã lưu</button>
        <label class="dim">Số câu <select id="qsCount">${[5, 10, 20, 30, 0].map(n => `<option value="${n}" ${n === filter.count ? 'selected' : ''}>${n || 'Tất cả'}</option>`).join('')}</select></label></div></div>
    ${all.length ? `<div class="row"><label class="dim">Dạng <select id="qsKind"><option value="all">Tất cả dạng</option>${kinds.map(k => `<option value="${k}" ${filter.kind === k ? 'selected' : ''}>${esc(KIND_LABEL[k] || k)}</option>`).join('')}</select></label>
      <input id="qsFind" type="search" placeholder="🔍 Tìm trong câu, đáp án, ghi chú…" value="${esc(filter.text)}" autocomplete="off"></div>` : ''}
    <div class="cards mbl" id="qsList"></div><div id="qsMore"></div>`;
  $('#qsRun', box)?.addEventListener('click', run);
  $('#qsCount', box)?.addEventListener('change', e => { filter.count = +e.target.value; });
  $('#qsKind', box)?.addEventListener('change', e => { filter.kind = e.target.value; shownN = 50; drawList(); });
  $('#qsFind', box)?.addEventListener('input', e => { filter.text = e.target.value; shownN = 50; drawList(); }); // chỉ vẽ lại danh sách, ô tìm giữ nguyên con trỏ
  drawList();
}

function drawList() {
  const lang = getLang(), list = pool(lang), all = Q.all(lang);
  $('#qsList', box).innerHTML = list.length ? list.slice(0, shownN).map(d => rowHtml(d, lang)).join('')
    : `<div class="empty">${all.length ? 'Không có câu nào khớp bộ lọc.' : 'Chưa lưu câu nào. Khi làm bài, bấm ⭐ ở góc thẻ câu hỏi để giữ lại câu khó.'}</div>`;
  $('#qsMore', box).innerHTML = list.length > shownN ? `<div class="row c"><button class="btn" id="qsMoreBtn">▼ Hiện thêm (${list.length - shownN})</button></div>` : '';
  $('#qsMoreBtn', box)?.addEventListener('click', () => { shownN += 50; keepScroll($('#qsMoreBtn', box), drawList); });
  $$('[data-unsave]', box).forEach(b => b.onclick = () => {
    undoable('Đã bỏ lưu 1 câu', () => store.del(Q.COL, b.dataset.unsave), () => { if (box?.isConnected && !runner) draw(); });
    draw();
  });
  $$('[data-edit]', box).forEach(b => b.onclick = () => edit(b.dataset.edit));
}

function run() {
  const lang = getLang();
  let list = pool(lang);
  if (filter.count) list = shuffle(list, rngOf('qs' + Date.now())).slice(0, filter.count);
  const qs = shuffle(list.map(d => Q.qOf(d)).filter(Boolean).map(reshuffle), rngOf('qr' + Date.now()));
  if (!qs.length) { toast('Chưa có câu nào để luyện'); return; }
  runner?.stop();
  runner = runQuiz(box, { qs, lang, title: 'Câu đã lưu', exitLabel: 'Về câu đã lưu', onExit: () => { runner = null; draw(); }, onAgain: run });
}

// ---------- sửa đáp án + ghi chú ----------
// phần ô nhập của hộp sửa (tách ra để kiểm tra tự động dùng được)
export function editorHtml(q) {
  const can = EDITABLE.includes(q.kind);
  return !can ? '<div class="dim">Dạng này chưa sửa đáp án được ở đây, nhưng bạn vẫn ghi chú được.</div>' : [
    q.prompt != null && q.kind !== 'fill' ? `<label class="dim"><span>Đề</span><textarea data-f="prompt" rows="2">${esc(q.prompt)}</textarea></label>` : '',
    q.kind === 'mc' || q.kind === 'multi' ? `<div class="dim">Đáp án (${q.kind === 'mc' ? 'chọn ĐÚNG MỘT ô tròn' : 'tích các ô đúng'})</div>` + q.options.map((o, k) =>
      `<div class="qe-opt"><input type="${q.kind === 'mc' ? 'radio' : 'checkbox'}" name="qeok" data-ok="${k}" ${o.ok ? 'checked' : ''} aria-label="đúng"><input type="text" data-opt="${k}" value="${esc(o.t)}"></div>`).join('') : '',
    q.kind === 'tf' ? `<label class="dim"><span>Đáp án</span><select data-f="tf"><option value="1" ${q.ans ? 'selected' : ''}>Đúng</option><option value="0" ${q.ans ? '' : 'selected'}>Sai</option></select></label>` : '',
    q.kind === 'type' ? `<label class="dim"><span>Đáp án nhận (mỗi dòng một cách)</span><textarea data-f="answers" rows="3">${esc(q.answers.join('\n'))}</textarea></label>` : '',
    q.kind === 'fill' ? '<div class="dim">Đáp án từng chỗ trống (nhiều cách viết cách nhau bằng dấu /)</div>' + blanksOf(q).map((p, k) => `<label class="dim"><span>Chỗ trống ${k + 1}</span><input type="text" data-bl="${k}" value="${esc(p.a.join(' / '))}"></label>`).join('') : '',
  ].join('');
}
function edit(id) {
  const d = Q.get(id), q = d && Q.qOf(d); if (!d || !q) return;
  const fields = editorHtml(q);
  const dlg = document.createElement('dialog');
  dlg.className = 'fcl-dlg dup-dlg ask-dlg qs-dlg';
  dlg.innerHTML = `<div class="hd"><span class="grow">✎ Sửa câu đã lưu</span></div><div class="bd">
    <div class="dim">Chỉ đổi bản đã lưu ở đây, không đổi câu gốc.</div><div class="qeq">${esc(d.label || '')}</div>${fields}
    <label class="dim"><span>📝 Ghi chú của bạn</span><textarea data-f="note" rows="3" placeholder="Ví dụ: nhớ chữ này vì…">${esc(d.note || '')}</textarea></label>
    <div class="row ask-btns"><button class="btn" data-no>Hủy</button><button class="btn primary" data-yes>Lưu thay đổi</button></div></div>`;
  document.body.appendChild(dlg); dlg.showModal();
  const close = () => { dlg.close(); dlg.remove(); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-no]')) { close(); return; }
    if (!e.target.closest('[data-yes]')) return;
    const r = collect(dlg, q, d); if (r.err) { toast(r.err); return; }
    store.put(Q.COL, id, { qj: JSON.stringify(r.q), label: M.labelOf(r.q).slice(0, 160), note: r.note, edited: d.edited || r.changed });
    close(); toast('Đã lưu thay đổi ✓'); draw();
  });
}
// đọc các ô trong hộp sửa → câu mới (kiểm tra hợp lệ trước khi lưu)
export function collect(dlg, q, d = {}) {
  const base = d.qj ? JSON.parse(d.qj) : q, f = k => dlg.querySelector(`[data-f="${k}"]`), nq = JSON.parse(JSON.stringify(base)), note = (f('note')?.value || '').trim();
  if (q.kind === 'mc' || q.kind === 'multi') {
    nq.options.forEach((o, k) => { o.t = (dlg.querySelector(`[data-opt="${k}"]`).value || '').trim(); o.ok = dlg.querySelector(`[data-ok="${k}"]`).checked; });
    if (nq.options.some(o => !o.t)) return { err: 'Có đáp án để trống' };
    const n = nq.options.filter(o => o.ok).length;
    if (q.kind === 'mc' && n !== 1) return { err: 'Hãy chọn đúng một đáp án đúng' };
    if (q.kind === 'multi' && n < 1) return { err: 'Hãy tích ít nhất một đáp án đúng' };
  }
  if (f('prompt')) { nq.prompt = f('prompt').value.trim(); if (!nq.prompt) return { err: 'Đề không được để trống' }; }
  if (q.kind === 'tf') nq.ans = f('tf').value === '1';
  if (q.kind === 'type') { nq.answers = f('answers').value.split('\n').map(s => s.trim()).filter(Boolean); if (!nq.answers.length) return { err: 'Cần ít nhất một đáp án' }; }
  if (q.kind === 'fill') {
    let k = 0;
    for (const p of nq.parts) if (typeof p !== 'string') { p.a = dlg.querySelector(`[data-bl="${k++}"]`).value.split('/').map(s => s.trim()).filter(Boolean); if (!p.a.length) return { err: 'Mỗi chỗ trống cần ít nhất một đáp án' }; }
  }
  return { q: nq, note, changed: JSON.stringify(nq) !== JSON.stringify(base) };
}
