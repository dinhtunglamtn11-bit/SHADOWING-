// Khóa tiếng Trung từ số 0: giao diện (Thư viện → ⭐ Từ số 0, khi đang học tiếng Trung). Nạp khi mở lần đầu.
// Màn: danh sách bài → một bài (mục lục, bài giảng, âm / chữ Hán, từ, hội thoại, ngữ pháp, lỗi hay mắc, tự luyện)
// → Ôn / Bài tập / Nghe / Nói / Đọc / Viết → Kiểm tra cuối bài.
// Chữ nội dung bài (tiếng Việt, tiếng Trung) nằm trong .koc-vi nên không bị dịch theo ngôn ngữ giao diện.
import { $, $$, esc, toast, bus, getLang } from '../util.js';
import { say, spk, voiceFor } from '../tts.js';
import * as tracker from '../tracker.js';
import { report } from '../cardadd.js';
import { loadStrokesFor, createCoach } from '../strokes.js';
import { LESSONS, CHAPTER, PASS } from './data.js';
import * as L from './logic.js';

const BCP = 'zh-CN';
let box = null, opts = {};
const V = { view: 'home', id: null };
let S = null;                 // trạng thái của phần đang làm
let coach = null, coachCh = '', demoT = 0; // ô tập nét đang mở
let showPy = true;
try { showPy = localStorage.getItem('zhcPy') !== '0'; } catch { /* bỏ qua */ }

const cur = () => LESSONS.find(l => l.id === V.id);
const idx = () => LESSONS.findIndex(l => l.id === V.id);
const speak = (t, slow) => say(t, BCP, slow ? 0.55 : [...t].length > 8 ? 0.9 : 0.75);
const vi = (t, cls = '') => `<span class="koc-vi ${cls}">${esc(t)}</span>`;
const zh = (t, cls = '') => `<span class="koc-vi zhc-zh ${cls}" lang="zh-CN">${esc(t)}</span>`;
const py = t => (showPy && t ? `<span class="koc-vi jac-rom">${esc(t)}</span>` : '');
const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const bar = (n, total) => `<div class="plcov"><i><b style="width:${total ? Math.round(100 * n / total) : 0}%"></b></i></div>`;
const list = items => `<ul class="koc-goals">${items.map(g => `<li class="koc-vi">${esc(g)}</li>`).join('')}</ul>`;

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
  return `<div class="row plbar"><button class="btn" data-a="lib">← Thư viện</button><b class="grow">⭐ Tiếng Trung từ số 0</b></div>
    <div class="qcard"><div class="rvbig">${vi(CHAPTER.title)}</div>
      <div class="dim">Đã đạt ${n}/${LESSONS.length} bài</div>${bar(n, LESSONS.length)}
      <div class="dim">Mỗi bài khoảng ${CHAPTER.minutes} phút, có thể chia hai buổi. Đúng từ ${Math.round(PASS * 100)}% ở bài kiểm tra cuối bài thì mở bài kế, từ mới vào Sổ thẻ.</div></div>
    <div class="qcard"><div class="qlabel">Học một bài thế nào</div>${list(['Đọc bài giảng, bấm nghe từng âm và từng từ.', 'Ôn bài trước, rồi làm Bài tập để hiểu ngữ pháp.', 'Luyện đủ Nghe, Nói, Đọc, Viết.', 'Làm phần Tự luyện ngoài app, rồi mới kiểm tra cuối bài.'])}</div>
    <div class="koc-list">${LESSONS.map((l, i) => {
      const s = d[l.id] || {}, open = L.unlocked(i, d), ps = L.partsOf(i), done = ps.filter(([k]) => s[k]).length;
      return `<button class="koc-les ${s.pass ? 'done' : ''}" data-les="${l.id}" ${open ? '' : 'disabled'}>
        <b>${s.pass ? '✅' : open ? '▶' : '🔒'} <span>Bài ${l.no}</span></b><span class="koc-vi grow">${esc(l.title)}</span>
        <small class="dim">${open ? `${s.best != null ? `Điểm cao nhất ${s.best}% · ` : ''}${done}/${ps.length} phần` : 'Cần đạt bài trước'}</small></button>`;
    }).join('')}</div>
    ${n >= LESSONS.length ? '<div class="allDone">🏆 Bạn đã hoàn thành chương 1!</div>' : ''}`;
}

// ---------- một bài ----------
const head = (title, back = 'lesson') => `<div class="row plbar"><button class="btn" data-a="${back}">← ${back === 'home' ? 'Danh sách bài' : 'Về bài'}</button><b class="grow">${title}</b></div>`;
const card = (id, title, body) => (body ? `<div class="qcard" data-sec="${id}"><div class="qlabel">${title}</div>${body}</div>` : '');
const wordRow = w => `<div class="koc-word">${zh(w.w, 'koc-big')}${spk(w.w, BCP)}${py(w.py)}<span class="koc-vi grow">${esc(w.vi)}</span>${w.hv ? vi(w.hv, 'dim zhc-hv') : ''}</div>`;
const soundsHtml = l => (l.sounds ? `<div class="dim">Bấm vào ô để nghe chữ mẫu có âm đó. Đọc to theo, mỗi âm 3 lần.</div>
  <div class="jac-letters">${l.sounds.map(x => `<button class="jac-let" data-hear="${esc(x.say)}"><b lang="en">${esc(x.ch)}</b><span class="koc-vi"><i class="zhc-zh">${esc(x.say)}</i> ${esc(x.tip)}</span></button>`).join('')}</div>` : '');
const hanziHtml = l => (l.hanzi ? `<div class="dim">Bấm vào chữ để nghe và tập nét. Nét mẫu cần mạng ở lần đầu.</div>
  <div class="zhc-coach"></div>
  <div class="jac-letters">${l.hanzi.map(k => `<button class="jac-let" data-stroke="${esc(k.ch)}"><b class="zhc-zh" lang="zh-CN">${k.ch}</b><span class="koc-vi"><i>${esc(k.py)} · ${esc(k.hv)} · ${k.n} nét</i> ${esc(k.vi)}<br>${esc(k.ex)}</span></button>`).join('')}</div>` : '');
const exRow = e => `<div class="koc-ex">${zh(e.zh, 'koc-mid')} ${spk(e.zh, BCP)} ${py(e.py)} ${vi(e.vi, 'dim')}</div>`;

function drawLesson() {
  const l = cur(), i = idx(), s = L.state(l.id), ps = L.partsOf(i);
  const done = ps.filter(([k]) => s[k]).length + (s.pass ? 1 : 0);
  const toc = [['intro', 'Bài giảng'], ...(l.sounds ? [['sounds', 'Âm']] : []), ...(l.hanzi ? [['hanzi', 'Chữ Hán']] : []), ['words', 'Từ mới'], ['dialog', 'Hội thoại'], ['grammar', 'Ngữ pháp'], ['mistakes', 'Lỗi hay mắc'], ['practice', 'Luyện tập'], ['home', 'Tự luyện'], ['test', 'Kiểm tra']];
  return `${head(`Chương ${CHAPTER.n} · Bài ${l.no} (${i + 1}/${LESSONS.length}) · ${CHAPTER.minutes} phút`, 'home')}
    ${bar(done, ps.length + 1)}
    <div class="qcard"><div class="rvbig">${vi(l.title)}</div><div class="qlabel">Học xong bạn sẽ</div>${list(l.goals)}
      ${l.lab && opts.openLab ? '<button class="btn" data-a="lab">🔤 Luyện thêm ở Luyện âm</button>' : ''}</div>
    <div class="jac-toc">${toc.map(([k, t]) => `<button class="btn" data-jump="${k}">${t}</button>`).join('')}<button class="btn ${showPy ? 'on' : ''}" data-a="py">${showPy ? 'Ẩn phiên âm' : 'Hiện phiên âm'}</button></div>
    ${card('intro', 'Bài giảng', l.intro.map(x => `<b class="koc-vi">${esc(x.h)}</b><div class="koc-vi jac-text">${rich(x.t)}</div>`).join(''))}
    ${card('sounds', 'Âm trong bài', soundsHtml(l))}
    ${card('hanzi', 'Chữ Hán trong bài', hanziHtml(l))}
    ${card('words', `Từ mới (${l.words.length})`, `${l.words.map(wordRow).join('')}${s.pass ? '<button class="btn" data-a="cards">📒 Thêm từ vào Sổ thẻ</button>' : ''}`)}
    ${card('dialog', 'Hội thoại', `${l.dialog.map(d => `<div class="koc-line"><b class="koc-vi dim">${esc(d.who)}</b><div>${zh(d.zh, 'koc-mid')} ${spk(d.zh, BCP)}<div>${py(d.py)}</div><div class="koc-vi dim">${esc(d.vi)}</div></div></div>`).join('')}<button class="btn" data-a="playall">▶ Nghe cả đoạn</button>`)}
    ${card('grammar', 'Ngữ pháp', l.grammar.map((g, k) => `<div class="jac-gram"><b class="koc-vi">${k + 1}. ${esc(g.h)}</b><div class="koc-vi jac-text">${rich(g.t)}</div>${g.ex.map(exRow).join('')}</div>`).join(''))}
    ${card('mistakes', 'Lỗi người Việt hay mắc', list(l.mistakes))}
    <div class="koc-four" data-sec="practice">${ps.map(([k, name]) => `<button class="btn big ${s[k] ? 'on' : ''}" data-part="${k}">${name}${s[k] ? ' ✓' : ''}</button>`).join('')}</div>
    ${card('home', 'Tự luyện ngoài app', list(l.homework))}
    <div class="qcard" data-sec="test"><div class="qlabel">Kiểm tra cuối bài</div><div class="dim"><span>${l.test ? 'Đề mini 30 câu: từ vựng, ngữ pháp, đọc, nghe.' : '15 câu: chữ, từ, nghe, gõ, ngữ pháp.'}</span> <span>Đúng từ ${Math.round(PASS * 100)}% là đạt.</span>${s.best != null ? ` <span>Điểm cao nhất: ${s.best}%.</span>` : ''}</div>
      <button class="btn primary big" data-a="test">${s.pass ? '↻ Làm lại' : '▶ Bắt đầu kiểm tra'}</button></div>
    ${s.pass && LESSONS[i + 1] ? `<div class="row"><button class="btn primary" data-les="${LESSONS[i + 1].id}">Bài kế ▶</button></div>` : ''}`;
}

// ---------- tập viết từng nét (chấm theo dữ liệu nét của app) ----------
async function openStroke(ch) {
  const host = $('.zhc-coach', box); if (!host) return;
  coach?.destroy(); coach = null; coachCh = ch;
  speak(ch);
  host.innerHTML = '<div class="dim">Đang tải nét chữ…</div>';
  try {
    const strokes = await loadStrokesFor(ch, 'zh');
    if (coachCh !== ch || !host.isConnected) return;
    host.innerHTML = `<div class="zhc-pad"></div><div class="dim zhc-msg">Viết đè lên chữ mờ theo đúng thứ tự nét.</div>
      <div class="row c"><button class="btn" data-a="demo">▶ Xem mẫu</button><button class="btn" data-a="again">↻ Viết lại</button><button class="btn" data-a="shut">✕ Đóng</button></div>`;
    const msg = $('.zhc-msg', host);
    coach = createCoach($('.zhc-pad', host), {
      strokes, size: Math.min(260, Math.max(180, host.clientWidth - 24)), mode: 'trace', level: 'easy',
      onMessage: t => { if (t) msg.textContent = t; },
      onDone: ({ mistakes }) => { msg.textContent = mistakes ? `Xong! Sai ${mistakes} lần.` : 'Xong! Đúng cả thứ tự nét.'; },
    });
    host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch {
    if (coachCh === ch && host.isConnected) host.innerHTML = '<div class="dim">Không tải được nét chữ: kiểm tra mạng rồi bấm lại.</div>';
  }
}
function closeStroke() { coach?.destroy(); coach = null; coachCh = ''; const h = box && $('.zhc-coach', box); if (h) h.innerHTML = ''; }

// ---------- câu hỏi (dùng chung) ----------
const typeBox = () => `<div class="row"><input class="klin" type="text" lang="zh-CN" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="汉字 / pinyin…" value="${esc(S.input)}" ${S.done ? 'disabled' : ''}><button class="btn primary" data-a="go" ${S.done ? 'hidden' : ''}>Trả lời</button></div>${S.done ? '' : '<div class="dim">Gõ chữ Hán bằng bộ gõ tiếng Trung, hoặc gõ pinyin kèm số thanh: ni3 hao3 (thanh nhẹ không cần số, chữ ü gõ v).</div>'}`;
function qHtml(q) {
  const done = S.done;
  const listen = q.kind === 'listen' ? '<div class="row c"><button class="btn primary big" data-a="play">🔊 Nghe</button><button class="btn" data-a="slow">🐢 Chậm</button></div>' : '';
  const passage = q.passage ? `<div class="koc-pass koc-vi zhc-zh" lang="zh-CN">${esc(q.passage)}</div>` : '';
  let body;
  if (q.kind === 'type') {
    body = `${typeBox()}${done ? `<div class="koc-ans">${S.last ? '' : 'Đáp án: '}${zh(q.ans, 'koc-mid')} ${spk(q.ans, BCP)} ${vi(q.py, 'jac-rom')}</div>` : ''}`;
  } else {
    body = `<div class="qopts">${q.opts.map((o, k) => {
      const cls = done ? (o === q.ans ? 'right' : S.pick === k ? 'wrong' : '') : '';
      return `<button class="qopt ${cls}" data-pick="${k}" ${done ? 'disabled' : ''}><i>${k + 1}</i><span class="koc-vi">${esc(o)}</span></button>`;
    }).join('')}</div>`;
  }
  return `<div class="qlabel koc-vi">${esc(q.prompt)}</div>${passage}${listen}${body}
    ${done ? `<div class="qfb ${S.last ? 'ok' : 'bad'}">${S.last ? '✅ Đúng!' : '❌ Chưa đúng'}</div>${q.note ? `<div class="koc-vi dim">${esc(q.note)}</div>` : ''}${q.after ? `<div class="koc-vi dim">${esc(q.after)}</div>` : ''}<div class="row"><button class="btn primary" data-a="next">Tiếp ▶</button></div>` : ''}`;
}

// ---------- các phần ----------
const TITLES = { review: '🔁 Ôn bài trước', drill: '🧩 Bài tập', listen: '🎧 Nghe', speak: '🎙 Nói', read: '📖 Đọc', write: '✍ Viết', test: '🧾 Kiểm tra cuối bài' };
const PART_OF = { review: 'pv', drill: 'pe', listen: 'pn', read: 'pr', write: 'pw' };
function startRounds(view, qs, extra = {}) { S = { qs, i: 0, ok: 0, n: qs.length, done: false, pick: null, input: '', ...extra }; V.view = view; draw(); scrollTo(0, 0); }
const readingHtml = l => `<div class="koc-pass koc-vi zhc-zh" lang="zh-CN">${esc(l.read.text)}</div><div>${py(l.read.py)}</div><div class="koc-vi dim">${esc(l.read.vi)}</div>`;

function drawRounds() {
  const l = cur();
  if (S.i >= S.n) return drawResult();
  const q = S.qs[S.i];
  const hint = V.view === 'write' && !S.done ? `<button class="btn" data-a="hint">👁 Gợi ý</button>${S.hint ? `<div class="koc-ans">${zh(q.ans, 'koc-mid')} ${vi(q.py, 'jac-rom')}</div>` : ''}` : '';
  return `${head(TITLES[V.view])}${bar(S.i, S.n)}<div class="dim">Câu ${S.i + 1}/${S.n} · đúng ${S.ok}${q.part ? ` · ${q.part}` : ''}</div>
    <div class="qcard">${qHtml(q)}${hint}</div>
    ${V.view === 'write' ? traceHtml(q) : ''}`;
}
function drawResult() {
  const l = cur(), i = idx(), pct = S.n ? Math.round(100 * S.ok / S.n) : 0;
  if (V.view !== 'test') {
    return `${head(TITLES[V.view])}<div class="qcard"><div class="rvbig">${S.ok}/${S.n} câu đúng (${pct}%)</div>
      ${V.view === 'read' ? readingHtml(l) : ''}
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
  const l = cur(), rows = [...l.dialog, ...l.words.slice(0, 5).map(w => ({ zh: w.w, py: w.py, vi: w.vi }))];
  return `${head(TITLES.speak)}<div class="dim">Nghe mẫu, ghi âm đọc theo, rồi nghe lại để tự so. App không chấm phát âm; bản ghi chỉ nằm trong máy.</div>
    ${rows.map((x, i) => `<div class="qcard">${zh(x.zh, 'koc-mid')}<div>${py(x.py)}</div><div class="koc-vi dim">${esc(x.vi)}</div>
      <div class="row"><button class="btn primary" data-hear="${esc(x.zh)}">🔊 Mẫu</button><button class="btn" data-slow="${esc(x.zh)}">🐢 Chậm</button><button class="btn" data-rec="${i}">🎙 Ghi âm</button><button class="btn" data-mine="${i}" disabled>▶ Nghe lại mình</button></div></div>`).join('')}
    <div class="row"><button class="btn primary big" data-a="spoke">✓ Tôi đã luyện xong</button></div>`;
}

// tập viết tay: tô theo chữ mờ (không chấm)
const traceHtml = q => `<div class="qcard"><div class="qlabel">Tập viết tay (tô theo chữ mờ, không chấm)</div>
  ${S.done || S.hint ? `<div class="koc-trace"><div class="koc-ghost zhc-zh" lang="zh-CN" style="font-size:${Math.min(150, Math.floor(280 / Math.max(1, [...q.ans].length)))}px">${esc(q.ans)}</div><canvas width="320" height="200"></canvas></div><button class="btn" data-a="wipe">⌫ Xóa nét</button>` : '<div class="dim">Trả lời hoặc bấm nút Gợi ý để hiện chữ mẫu.</div>'}</div>`;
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
  coach?.destroy(); coach = null; coachCh = '';
  box.innerHTML = `<div class="koc">${V.view === 'home' ? drawHome() : V.view === 'lesson' ? drawLesson() : V.view === 'speak' ? drawSpeak() : drawRounds()}</div>`;
  recBar(); wireTrace();
  const inp = $('.klin', box);
  if (inp && !inp.disabled && matchMedia('(pointer: fine)').matches) { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
const redraw = () => { const y = box.closest('.view')?.scrollTop; draw(); if (y != null) box.closest('.view').scrollTop = y; };
const go = view => { stopRec(true); hush(); V.view = view; draw(); scrollTo(0, 0); };
let queue = 0;
const hush = () => { queue++; try { speechSynthesis.cancel(); } catch { /* bỏ qua */ } };
// đọc lần lượt các câu hội thoại
function playAll(rows) {
  const mine = ++queue;
  const next = i => {
    if (mine !== queue || i >= rows.length || !box?.offsetParent) return;
    const u = new SpeechSynthesisUtterance(rows[i]); u.lang = BCP; u.rate = 0.8;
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
function typed() {
  const v = ($('.klin', box)?.value || '').trim();
  if (!v) { toast('Hãy gõ đáp án'); return; }
  S.input = v; submit(L.typedOk(S.qs[S.i], v));
}
function startPart(k) {
  const l = cur();
  stopRec(true); hush();
  if (k === 'ps') { S = {}; V.view = 'speak'; draw(); scrollTo(0, 0); return; }
  if (k === 'pv') startRounds('review', L.reviewRounds(idx()));
  if (k === 'pe') startRounds('drill', L.drillRounds(l));
  if (k === 'pn') startRounds('listen', L.listenRounds(l));
  if (k === 'pr') startRounds('read', L.readRounds(l));
  if (k === 'pw') startRounds('write', L.writeRounds(l));
}

function onClick(e) {
  const t = e.target.closest('button'); if (!t || t.disabled || !box.contains(t)) return;
  const d = t.dataset;
  if (d.les) { V.id = d.les; go('lesson'); return; }
  if (d.part) { startPart(d.part); return; }
  if (d.jump) { $(`[data-sec="${d.jump}"]`, box)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (d.stroke !== undefined) { openStroke(d.stroke); return; }
  if (d.hear !== undefined) { speak(d.hear); return; }
  if (d.slow !== undefined) { speak(d.slow, true); return; }
  if (d.rec !== undefined) { toggleRec(+d.rec); return; }
  if (d.mine !== undefined) { playMine(+d.mine); return; }
  if (d.pick !== undefined) { if (!S.done) { const q = S.qs[S.i]; S.pick = +d.pick; submit(q.opts[S.pick] === q.ans); } return; }
  switch (d.a) {
    case 'lib': leave(); opts.back?.(); break;
    case 'home': go('home'); break;
    case 'lesson': go('lesson'); break;
    case 'lab': { const id = cur().lab; leave(); opts.openLab?.(id === 'rad' ? { mode: 'rad' } : { mode: 'pron', unit: id }); break; }
    case 'py': showPy = !showPy; try { localStorage.setItem('zhcPy', showPy ? '1' : '0'); } catch { /* bỏ qua */ } redraw(); break;
    case 'playall': playAll(cur().dialog.map(x => x.zh)); break;
    case 'test': stopRec(true); hush(); startRounds('test', L.buildQuiz(cur()), { wrong: [] }); break;
    case 'cards': addCardsNow(); break;
    case 'spoke': L.save(V.id, { ps: true }); toast('Đã ghi phần Nói ✓', 1500); go('lesson'); break;
    case 'play': speak(S.qs[S.i].say); break;
    case 'slow': speak(S.qs[S.i].say, true); break;
    case 'go': typed(); break;
    case 'next': next(); break;
    case 'hint': S.input = $('.klin', box)?.value || ''; S.hint = !S.hint; draw(); break;
    case 'wipe': { const c = $('.koc-trace canvas', box); c?.getContext('2d').clearRect(0, 0, c.width, c.height); break; }
    case 'demo': clearTimeout(demoT); coach?.restart(); coach?.animate(false); demoT = setTimeout(() => coach?.stopAnim(), (coach?.strokeCount || 1) * 1000 + 600); break;
    case 'again': clearTimeout(demoT); coach?.restart(); break;
    case 'shut': closeStroke(); break;
  }
}
function onKey(e) {
  if (!e.target.classList?.contains('klin')) return;
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); typed(); }
}

// ---------- vào / ra ----------
const loadSheet = (id, href) => new Promise(res => {
  if ($(`#${id}`)) return res();
  const l = document.createElement('link');
  l.id = id; l.rel = 'stylesheet'; l.href = href;
  l.onload = l.onerror = () => res();
  document.head.append(l);
});
export function render(el, o = {}) {
  box = el; opts = o;
  loadSheet('kocCss', 'kocourse.css'); loadSheet('jacCss', 'jacourse.css'); loadSheet('zhcCss', 'zhcourse.css'); // dùng chung kiểu với khóa Hàn, Nhật
  if (!box._zhc) {
    box._zhc = true; box.addEventListener('click', onClick); box.addEventListener('keydown', onKey);
    box.addEventListener('input', e => { if (S && e.target.classList.contains('klin')) S.input = e.target.value; });
  }
  draw();
}
export function leave() { stopRec(true); hush(); coach?.stopAnim(); }
bus.on('show', v => { if (v !== 'library') leave(); });
bus.on('lang', () => { if (getLang() !== 'zh') { leave(); V.view = 'home'; } });
// tiến độ đổi từ máy khác: chỉ vẽ lại ở màn danh sách / màn bài, không cắt ngang câu đang làm hay chữ đang tập nét
bus.on('store', c => { if ((c === 'prefs' || c === '*') && box?.isConnected && box.offsetParent && (V.view === 'home' || V.view === 'lesson') && !coachCh && !document.querySelector('dialog[open]')) redraw(); });
