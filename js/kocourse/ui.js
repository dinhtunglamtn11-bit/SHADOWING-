// Khóa tiếng Hàn từ số 0: giao diện (Thư viện → ⭐ Từ số 0, chỉ khi đang học tiếng Hàn). Nạp khi mở lần đầu.
// Màn: danh sách bài → một bài (mục tiêu, từ mới, hội thoại, ngữ pháp) → Nghe / Nói / Đọc / Viết → Kiểm tra cuối bài.
// Chữ nội dung bài (tiếng Việt, tiếng Hàn) nằm trong .koc-vi nên không bị dịch theo ngôn ngữ giao diện.
import { $, $$, esc, toast, bus, getLang } from '../util.js';
import { say, spk, voiceFor } from '../tts.js';
import * as tracker from '../tracker.js';
import * as K from '../kolab-data.js';
import { report } from '../cardadd.js';
import { LESSONS, CHAPTER, PASS } from './data.js';
import * as L from './logic.js';

const BCP = 'ko-KR';
let box = null, opts = {};
const V = { view: 'home', id: null };
let S = null;      // trạng thái của phần đang làm (nghe / đọc / viết / kiểm tra)
let kbShift = false;

const cur = () => LESSONS.find(l => l.id === V.id);
const idx = () => LESSONS.findIndex(l => l.id === V.id);
const speak = (t, slow) => say(t, BCP, slow ? 0.55 : [...t].length > 6 ? 0.85 : 0.7);
const vi = (t, cls = '') => `<span class="koc-vi ${cls}">${esc(t)}</span>`;
const ko = (t, cls = '') => `<span class="koc-vi koc-ko ${cls}" lang="ko">${esc(t)}</span>`;
const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const bar = (n, total) => `<div class="plcov"><i><b style="width:${total ? Math.round(100 * n / total) : 0}%"></b></i></div>`;

// ---------- ghi âm (chỉ trong RAM) ----------
let rec = null, recGen = 0, recFor = -1, mineAu = null;
const clips = new Map(); // số dòng -> url bản ghi
function stopRec(drop = false) {
  recGen++; mineAu?.pause();
  try { rec?.recorder.state === 'recording' && rec.recorder.stop(); } catch { /* bỏ qua */ }
  try { rec?.stream.getTracks().forEach(t => t.stop()); } catch { /* bỏ qua */ }
  rec = null; recFor = -1;
  if (drop) { clips.forEach(u => URL.revokeObjectURL(u)); clips.clear(); }
}
async function toggleRec(i) {
  if (rec && recFor === i) { try { rec.recorder.stop(); } catch { /* bỏ qua */ } return; }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('Trình duyệt này không hỗ trợ ghi âm'); return; }
  stopRec();
  const gen = ++recGen;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (gen !== recGen) { stream.getTracks().forEach(t => t.stop()); return; }
    const recorder = new MediaRecorder(stream), chunks = [];
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      if (rec?.recorder !== recorder) return; // đã rời màn: bỏ bản ghi dở
      rec = null; recFor = -1;
      if (chunks.length) { if (clips.has(i)) URL.revokeObjectURL(clips.get(i)); clips.set(i, URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }))); tracker.speak(); }
      recBar();
    };
    rec = { recorder, stream }; recFor = i; recorder.start(); recBar();
    setTimeout(() => { try { recorder.state === 'recording' && recorder.stop(); } catch { /* bỏ qua */ } }, 15000);
  } catch { toast('Chưa được phép dùng micro: hãy cho phép micro cho trang này', 4000); }
}
function recBar() {
  if (!box) return;
  $$('[data-rec]', box).forEach(b => { const on = recFor === +b.dataset.rec; b.textContent = on ? '⏹ Dừng ghi' : '🎙 Ghi âm'; b.classList.toggle('on', on); });
  $$('[data-mine]', box).forEach(b => { b.disabled = !clips.has(+b.dataset.mine); });
}
const playMine = i => { const u = clips.get(i); if (!u) return; mineAu?.pause(); mineAu = new Audio(u); mineAu.play().catch(() => {}); };

// ---------- danh sách bài ----------
function drawHome() {
  const d = L.all(), n = L.passedCount(d);
  return `<div class="row plbar"><button class="btn" data-a="lib">← Thư viện</button><b class="grow">⭐ Tiếng Hàn từ số 0</b></div>
    <div class="qcard"><div class="rvbig">${vi(CHAPTER.title)}</div>
      <div class="dim">Đã đạt ${n}/${LESSONS.length} bài</div>${bar(n, LESSONS.length)}
      <div class="dim">Mỗi bài khoảng ${CHAPTER.minutes} phút. Đúng từ ${Math.round(PASS * 100)}% ở bài kiểm tra cuối bài thì mở bài kế, từ mới vào Sổ thẻ.</div></div>
    <div class="koc-list">${LESSONS.map((l, i) => {
      const s = d[l.id] || {}, open = L.unlocked(i, d), parts = L.PARTS.filter(([k]) => s[k]).length;
      return `<button class="koc-les ${s.pass ? 'done' : ''}" data-les="${l.id}" ${open ? '' : 'disabled'}>
        <b>${s.pass ? '✅' : open ? '▶' : '🔒'} <span>Bài ${i + 1}</span></b><span class="koc-vi grow">${esc(l.title)}</span>
        <small class="dim">${open ? `${s.best != null ? `Điểm cao nhất ${s.best}% · ` : ''}${parts}/4 kỹ năng` : 'Cần đạt bài trước'}</small></button>`;
    }).join('')}</div>
    ${n >= LESSONS.length ? '<div class="allDone">🏆 Bạn đã hoàn thành chương 1!</div>' : ''}`;
}

// ---------- một bài ----------
const head = (title, back = 'lesson') => `<div class="row plbar"><button class="btn" data-a="${back}">← ${back === 'home' ? 'Danh sách bài' : 'Về bài'}</button><b class="grow">${title}</b></div>`;
const wordRow = w => `<div class="koc-word">${ko(w.w, 'koc-big')}${spk(w.w, BCP)}<small class="koc-vi dim">${esc(w.rom)}</small><span class="koc-vi grow">${esc(w.vi)}</span></div>`;
function lettersHtml(l) {
  if (!l.letters) return '';
  const found = l.letters.map(ch => K.LETTERS.find(x => x.ch === ch)).filter(Boolean);
  return `<div class="qcard"><div class="qlabel">Chữ cái trong bài</div><div class="klgrid">${found.map(x => `<button class="klc" data-hear="${esc(x.say)}"><b lang="ko">${x.ch}</b><small>${esc(x.rom)}</small></button>`).join('')}</div></div>`;
}
function drawLesson() {
  const l = cur(), i = idx(), s = L.state(l.id), done = L.PARTS.filter(([k]) => s[k]).length + (s.pass ? 1 : 0);
  return `${head(`Chương ${CHAPTER.n} · Bài ${i + 1}/${LESSONS.length} · ~${CHAPTER.minutes} phút`, 'home')}
    ${bar(done, 5)}
    <div class="qcard"><div class="rvbig">${vi(l.title)}</div><div class="qlabel">Học xong bạn sẽ</div><ul class="koc-goals">${l.goals.map(g => `<li class="koc-vi">${esc(g)}</li>`).join('')}</ul>
      ${l.lab && opts.openLab ? '<button class="btn" data-a="lab">🔤 Luyện thêm ở Luyện âm</button>' : ''}</div>
    ${lettersHtml(l)}
    <div class="qcard"><div class="qlabel">Từ mới (${l.words.length})</div>${l.words.map(wordRow).join('')}
      ${s.pass ? '<button class="btn" data-a="cards">📒 Thêm từ vào Sổ thẻ</button>' : ''}</div>
    <div class="qcard"><div class="qlabel">Hội thoại</div>${l.dialog.map(d => `<div class="koc-line"><b class="koc-vi dim">${esc(d.who)}</b><div>${ko(d.ko, 'koc-mid')} ${spk(d.ko, BCP)}<div class="koc-vi dim">${esc(d.vi)}</div></div></div>`).join('')}
      <button class="btn" data-a="playall">▶ Nghe cả đoạn</button></div>
    <div class="qcard"><div class="qlabel">Ngữ pháp</div><b class="koc-vi">${esc(l.grammar.h)}</b><div class="koc-vi">${rich(l.grammar.t)}</div>
      ${l.grammar.ex.map(e => `<div class="koc-ex">${ko(e.ko, 'koc-mid')} ${spk(e.ko.split('=').pop().trim().replace(/\s*\/\s*/g, '. '), BCP)} ${vi(e.vi, 'dim')}</div>`).join('')}</div>
    <div class="koc-four">${L.PARTS.map(([k, name]) => `<button class="btn big ${s[k] ? 'on' : ''}" data-part="${k}">${name}${s[k] ? ' ✓' : ''}</button>`).join('')}</div>
    <div class="qcard"><div class="qlabel">Kiểm tra cuối bài</div><div class="dim"><span>${l.test ? 'Đề mini 20 câu: nghe và đọc.' : '10 câu.'}</span> <span>Đúng từ ${Math.round(PASS * 100)}% là đạt.</span>${s.best != null ? ` <span>Điểm cao nhất: ${s.best}%.</span>` : ''}</div>
      <button class="btn primary big" data-a="test">${s.pass ? '↻ Làm lại' : '▶ Bắt đầu kiểm tra'}</button></div>
    ${s.pass && LESSONS[i + 1] ? `<div class="row"><button class="btn primary" data-les="${LESSONS[i + 1].id}">Bài kế ▶</button></div>` : ''}`;
}

// ---------- ô gõ chữ Hàn ----------
function keyboard() {
  return `<div class="klkb" lang="ko">${K.KEYROWS.map((row, r) => `<div>${r === 2 ? `<button class="btn ${kbShift ? 'on' : ''}" data-a="shift">⇧</button>` : ''}${row.map(j => { const c = kbShift && K.SHIFT[j] || j; return `<button class="btn" data-j="${c}">${c}</button>`; }).join('')}${r === 2 ? '<button class="btn" data-a="bs">⌫</button>' : ''}</div>`).join('')}<div><button class="btn klsp" data-a="space">␣ cách</button></div></div>`;
}
const typeBox = q => `<div class="row"><input class="klin" type="text" lang="ko" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="한글…" value="${esc(S.input)}" ${S.done ? 'disabled' : ''}><button class="btn primary" data-a="go" ${S.done ? 'hidden' : ''}>Trả lời</button></div>${S.done ? '' : keyboard()}`;

// ---------- câu hỏi (dùng chung cho nghe, đọc, viết, kiểm tra) ----------
function qHtml(q) {
  const done = S.done;
  const listen = q.kind === 'listen' ? '<div class="row c"><button class="btn primary big" data-a="play">🔊 Nghe</button><button class="btn" data-a="slow">🐢 Chậm</button></div>' : '';
  const passage = q.passage ? `<div class="koc-pass koc-vi koc-ko" lang="ko">${esc(q.passage)}</div>` : '';
  let body;
  if (q.kind === 'type') {
    body = `${typeBox(q)}${done && !S.last ? `<div class="koc-ans">Đáp án: ${ko(q.ans, 'koc-mid')} ${spk(q.ans, BCP)}</div>` : ''}`;
  } else {
    body = `<div class="qopts">${q.opts.map((o, k) => {
      const cls = done ? (o === q.ans ? 'right' : S.pick === k ? 'wrong' : '') : '';
      return `<button class="qopt ${cls}" data-pick="${k}" ${done ? 'disabled' : ''}><i>${k + 1}</i><span class="koc-vi">${esc(o)}</span></button>`;
    }).join('')}</div>`;
  }
  return `<div class="qlabel koc-vi">${esc(q.prompt)}</div>${passage}${listen}${body}
    ${done ? `<div class="qfb ${S.last ? 'ok' : 'bad'}">${S.last ? '✅ Đúng!' : '❌ Chưa đúng'}</div><div class="row"><button class="btn primary" data-a="next">Tiếp ▶</button></div>` : ''}`;
}

// ---------- các phần ----------
function startRounds(view, qs, extra = {}) { S = { qs, i: 0, ok: 0, n: qs.length, done: false, pick: null, input: '', ...extra }; V.view = view; draw(); scrollTo(0, 0); }
function listenRounds(l) {
  const pool = [...l.words.map(w => ({ ko: w.w, vi: w.vi })), ...l.listen];
  const uniq = [...new Map(pool.map(x => [x.ko, x])).values()];
  return L.shuffle(uniq).slice(0, 6).map(x => ({ kind: 'listen', prompt: 'Nghe và chọn đúng', say: x.ko, ans: x.ko, opts: L.shuffle([x.ko, ...L.shuffle(uniq.filter(y => y.ko !== x.ko)).slice(0, 3).map(y => y.ko)]), after: x.vi }));
}
const readRounds = l => l.read.q.map(([prompt, o]) => ({ kind: 'choice', prompt, ans: o[0], opts: L.shuffle(o), passage: l.read.text }));
const writeRounds = l => l.write.map(w => ({ kind: 'type', prompt: `Gõ tiếng Hàn: “${w.vi}”`, ans: w.ko }));
const TITLES = { listen: '🎧 Nghe', speak: '🎙 Nói', read: '📖 Đọc', write: '✍ Viết', test: '🧾 Kiểm tra cuối bài' };
const PART_OF = { listen: 'pn', read: 'pr', write: 'pw' };

function drawRounds() {
  const l = cur();
  if (S.i >= S.n) return drawResult();
  const q = S.qs[S.i];
  const hint = V.view === 'write' && !S.done ? `<button class="btn" data-a="hint">👁 Gợi ý</button>${S.hint ? `<div class="koc-ans">${ko(q.ans, 'koc-mid')}</div>` : ''}` : '';
  return `${head(TITLES[V.view])}${bar(S.i, S.n)}<div class="dim">Câu ${S.i + 1}/${S.n} · đúng ${S.ok}${q.part ? ` · ${q.part}` : ''}</div>
    <div class="qcard">${qHtml(q)}${hint}${S.done && q.after ? `<div class="koc-vi dim">${esc(q.after)}</div>` : ''}${S.done && V.view === 'read' && S.i === S.n - 1 ? `<div class="koc-vi dim">${esc(l.read.vi)}</div>` : ''}</div>
    ${V.view === 'write' ? traceHtml(q) : ''}`;
}
function drawResult() {
  const l = cur(), i = idx(), pct = Math.round(100 * S.ok / S.n);
  if (V.view !== 'test') {
    return `${head(TITLES[V.view])}<div class="qcard"><div class="rvbig">${S.ok}/${S.n} câu đúng (${pct}%)</div>
      ${V.view === 'read' ? `<div class="koc-pass koc-vi koc-ko" lang="ko">${esc(l.read.text)}</div><div class="koc-vi dim">${esc(l.read.vi)}</div>` : ''}
      <div class="row"><button class="btn primary" data-a="lesson">← Về bài</button><button class="btn" data-part="${PART_OF[V.view]}">↻ Làm lại</button></div></div>`;
  }
  const r = S.result;
  return `${head(TITLES.test)}<div class="qcard"><div class="rvbig">${r.pass ? '🏆' : '💪'} ${S.ok}/${S.n} câu đúng (${r.pct}%)</div>
    <div class="dim">${r.pass ? (LESSONS[i + 1] ? 'Đạt! Bài kế đã mở.' : 'Đạt! Bạn đã hoàn thành chương 1.') : `Cần đúng từ ${Math.round(PASS * 100)}% để đạt. Xem lại bài rồi làm lại.`}</div>
    ${S.wrong.length ? `<div class="qlabel">Câu sai</div>${S.wrong.map(q => `<div class="koc-ex koc-vi">${esc(q.kind === 'listen' ? q.say : q.prompt)} → <b>${esc(q.ans)}</b></div>`).join('')}` : ''}
    <div class="row">${r.pass && LESSONS[i + 1] ? `<button class="btn primary" data-les="${LESSONS[i + 1].id}">Bài kế ▶</button>` : ''}<button class="btn ${r.pass ? '' : 'primary'}" data-a="test">↻ Làm lại</button>${r.pass ? '<button class="btn" data-a="cards">📒 Thêm từ vào Sổ thẻ</button>' : ''}<button class="btn" data-a="lesson">← Về bài</button></div></div>`;
}

// nói: nghe mẫu, ghi âm, nghe lại để tự so
function drawSpeak() {
  const l = cur(), lines = [...l.dialog.map(d => ({ ko: d.ko, vi: d.vi })), ...l.words.slice(0, 4).map(w => ({ ko: w.w, vi: w.vi }))];
  S.lines = lines;
  return `${head(TITLES.speak)}<div class="dim">Nghe mẫu, ghi âm đọc theo, rồi nghe lại để tự so. App không chấm phát âm; bản ghi chỉ nằm trong máy.</div>
    ${lines.map((x, i) => `<div class="qcard">${ko(x.ko, 'koc-mid')}<div class="koc-vi dim">${esc(x.vi)}</div>
      <div class="row"><button class="btn primary" data-hear="${esc(x.ko)}">🔊 Mẫu</button><button class="btn" data-slow="${esc(x.ko)}">🐢 Chậm</button><button class="btn" data-rec="${i}">🎙 Ghi âm</button><button class="btn" data-mine="${i}" disabled>▶ Nghe lại mình</button></div></div>`).join('')}
    <div class="row"><button class="btn primary big" data-a="spoke">✓ Tôi đã luyện xong</button></div>`;
}

// tập viết tay: tô theo chữ mờ (không chấm)
const traceHtml = q => `<div class="qcard"><div class="qlabel">Tập viết tay (tô theo chữ mờ, không chấm)</div>
  ${S.done || S.hint ? `<div class="koc-trace"><div class="koc-ghost" lang="ko" style="font-size:${Math.min(150, Math.floor(280 / Math.max(1, [...q.ans.replace(/\s/g, '')].length)))}px">${esc(q.ans)}</div><canvas width="320" height="200"></canvas></div><button class="btn" data-a="wipe">⌫ Xóa nét</button>` : '<div class="dim">Trả lời hoặc bấm nút Gợi ý để hiện chữ mẫu.</div>'}</div>`;
function wireTrace() {
  const c = $('.koc-trace canvas', box); if (!c) return;
  const g = c.getContext('2d');
  g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = getComputedStyle(c).color;
  let down = false;
  const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = e => { down = true; c.setPointerCapture(e.pointerId); const [x, y] = at(e); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.1, y); g.stroke(); };
  c.onpointermove = e => { if (!down) return; const [x, y] = at(e); g.lineTo(x, y); g.stroke(); };
  c.onpointerup = c.onpointercancel = () => { down = false; };
}

// ---------- vẽ chung ----------
function draw() {
  if (!box) return;
  if (V.view !== 'home' && !cur()) V.view = 'home';
  box.innerHTML = `<div class="koc">${V.view === 'home' ? drawHome() : V.view === 'lesson' ? drawLesson() : V.view === 'speak' ? drawSpeak() : drawRounds()}</div>`;
  recBar(); wireTrace();
  const inp = $('.klin', box);
  if (inp && !inp.disabled && matchMedia('(pointer: fine)').matches) { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
const go = view => { stopRec(true); hush(); V.view = view; draw(); scrollTo(0, 0); };
const hush = () => { queue++; try { speechSynthesis.cancel(); } catch { /* bỏ qua */ } };

// đọc lần lượt các câu hội thoại
let queue = 0;
function playAll(lines) {
  const mine = ++queue;
  const next = i => {
    if (mine !== queue || i >= lines.length || !box?.offsetParent) return;
    const u = new SpeechSynthesisUtterance(lines[i]); u.lang = BCP; u.rate = 0.8;
    const v = voiceFor(BCP); if (v) u.voice = v; // giọng đã chọn trong Cài đặt
    u.onend = () => setTimeout(() => next(i + 1), 400);
    speechSynthesis.speak(u);
  };
  try { speechSynthesis.cancel(); next(0); } catch { toast('Trình duyệt này không có giọng đọc'); }
}

async function addCardsNow() {
  const r = await L.addLessonCards(cur());
  const msg = report(r); if (msg) toast(msg, 4000);
}
// S.ok = số câu đúng, S.last = câu đang xem đúng hay sai
function submit(ok) {
  const q = S.qs[S.i];
  S.done = true; S.last = ok; if (ok) S.ok++; else S.wrong?.push(q);
  tracker.quiz(ok); draw();
}
function next() {
  S.i++; S.done = false; S.pick = null; S.input = ''; S.hint = false;
  if (S.i >= S.n) {
    if (V.view === 'test') {
      S.result = L.finishQuiz(V.id, S.ok, S.n);
      tracker.test(S.result.pct);
      draw(); scrollTo(0, 0);
      if (S.result.first) addCardsNow();
      return;
    }
    L.save(V.id, { [PART_OF[V.view]]: true });
  }
  hush(); draw(); scrollTo(0, 0);
}
function edit(fn) {
  const i = $('.klin', box); if (!i || i.disabled) return;
  const a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a;
  const before = fn(i.value.slice(0, a), a !== b);
  i.value = before + i.value.slice(b);
  i.setSelectionRange(before.length, before.length);
  S.input = i.value;
}
function typed() {
  const v = $('.klin', box)?.value || '';
  if (!v.trim()) { toast('Hãy gõ đáp án'); return; }
  S.input = v.trim(); submit(L.typedOk(S.qs[S.i], S.input));
}
function startPart(k) {
  const l = cur();
  stopRec(true); hush();
  if (k === 'ps') { S = {}; V.view = 'speak'; draw(); scrollTo(0, 0); return; }
  if (k === 'pn') startRounds('listen', listenRounds(l));
  if (k === 'pr') startRounds('read', readRounds(l));
  if (k === 'pw') startRounds('write', writeRounds(l));
}

function onClick(e) {
  const t = e.target.closest('button'); if (!t || t.disabled || !box.contains(t)) return;
  const d = t.dataset;
  if (d.les) { V.id = d.les; go('lesson'); return; }
  if (d.part) { startPart(d.part); return; }
  if (d.hear !== undefined) { speak(d.hear); return; }
  if (d.slow !== undefined) { speak(d.slow, true); return; }
  if (d.rec !== undefined) { toggleRec(+d.rec); return; }
  if (d.mine !== undefined) { playMine(+d.mine); return; }
  if (d.j !== undefined) { edit(s => K.addJamo(s, d.j)); if (kbShift) { kbShift = false; const kb = $('.klkb', box); if (kb) kb.outerHTML = keyboard(); } return; }
  if (d.pick !== undefined) { if (!S.done) { const q = S.qs[S.i]; S.pick = +d.pick; submit(q.opts[S.pick] === q.ans); } return; }
  switch (d.a) {
    case 'lib': leave(); opts.back?.(); break;
    case 'home': go('home'); break;
    case 'lesson': go('lesson'); break;
    case 'lab': leave(); opts.openLab?.(cur().lab); break;
    case 'playall': playAll(cur().dialog.map(x => x.ko)); break;
    case 'test': stopRec(true); hush(); startRounds('test', L.buildQuiz(cur()), { wrong: [] }); break;
    case 'cards': addCardsNow(); break;
    case 'spoke': L.save(V.id, { ps: true }); toast('Đã ghi phần Nói ✓', 1500); go('lesson'); break;
    case 'play': speak(S.qs[S.i].say); break;
    case 'slow': speak(S.qs[S.i].say, true); break;
    case 'go': typed(); break;
    case 'next': next(); break;
    case 'hint': S.input = $('.klin', box)?.value || ''; S.hint = !S.hint; draw(); break;
    case 'wipe': { const c = $('.koc-trace canvas', box); c?.getContext('2d').clearRect(0, 0, c.width, c.height); break; }
    case 'shift': kbShift = !kbShift; { const kb = $('.klkb', box); if (kb) kb.outerHTML = keyboard(); } break;
    case 'bs': edit((s, sel) => (sel ? s : K.backJamo(s))); break;
    case 'space': edit(s => s + ' '); break;
  }
}
function onKey(e) {
  if (!e.target.classList?.contains('klin')) return;
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); typed(); return; }
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  const j = e.key.length === 1 && (K.KEYMAP[e.key] || K.KEYMAP[e.key.toLowerCase()]);
  if (j) { e.preventDefault(); edit(s => K.addJamo(s, j)); }
  else if (e.key === 'Backspace' && e.target.selectionStart === e.target.selectionEnd) { e.preventDefault(); edit(s => K.backJamo(s)); }
}

// ---------- vào / ra ----------
let cssP = null;
const loadCss = () => (cssP ||= new Promise(res => {
  if ($('#kocCss')) return res();
  const l = document.createElement('link');
  l.id = 'kocCss'; l.rel = 'stylesheet'; l.href = 'kocourse.css';
  l.onload = l.onerror = () => res();
  document.head.append(l);
}));
export function render(el, o = {}) {
  box = el; opts = o; loadCss();
  if (!box._koc) { box._koc = true; box.addEventListener('click', onClick); box.addEventListener('keydown', onKey); box.addEventListener('input', e => { if (S && e.target.classList.contains('klin')) S.input = e.target.value; }); }
  draw();
}
export function leave() { stopRec(true); hush(); }
bus.on('show', v => { if (v !== 'library') leave(); });
bus.on('lang', () => { if (getLang() !== 'ko') { leave(); V.view = 'home'; } });
// tiến độ đổi từ máy khác: chỉ vẽ lại ở màn danh sách / màn bài, không cắt ngang câu đang làm
bus.on('store', c => { if ((c === 'prefs' || c === '*') && box?.isConnected && box.offsetParent && (V.view === 'home' || V.view === 'lesson') && !document.querySelector('dialog[open]')) { const y = box.closest('.view')?.scrollTop; draw(); if (y != null) box.closest('.view').scrollTop = y; } });
