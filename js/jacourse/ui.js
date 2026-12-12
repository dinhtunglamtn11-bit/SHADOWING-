// Khóa tiếng Nhật từ số 0: giao diện (Thư viện → ⭐ Từ số 0, khi đang học tiếng Nhật). Nạp khi mở lần đầu.
// Màn: danh sách bài → một bài (mục lục, bài giảng, chữ, từ, hội thoại, ngữ pháp, lỗi hay mắc, tự luyện)
// → Ôn / Bài tập / Nghe / Nói / Đọc / Viết → Kiểm tra cuối bài.
// Chữ nội dung bài (tiếng Việt, tiếng Nhật) nằm trong .koc-vi nên không bị dịch theo ngôn ngữ giao diện.
import { $, $$, esc, toast, bus, getLang } from '../util.js';
import { say, spk, voiceFor } from '../tts.js';
import * as tracker from '../tracker.js';
import * as K from '../jalab-data.js';
import { report } from '../cardadd.js';
import { LESSONS, CHAPTER, PASS } from './data.js';
import * as L from './logic.js';

const BCP = 'ja-JP';
let box = null, opts = {};
const V = { view: 'home', id: null };
let S = null;                 // trạng thái của phần đang làm
let kbKata = false;           // bàn phím đang ở katakana
let showRom = true;
try { showRom = localStorage.getItem('jacRom') !== '0'; } catch { /* bỏ qua */ }

const cur = () => LESSONS.find(l => l.id === V.id);
const idx = () => LESSONS.findIndex(l => l.id === V.id);
const spoken = t => String(t).replace(/\s*\/\s*/g, '。').replace(/ /g, ''); // bỏ dấu cách để giọng đọc không ngắt vụn
const speak = (t, slow) => say(spoken(t), BCP, slow ? 0.55 : [...t].length > 8 ? 0.9 : 0.75);
const vi = (t, cls = '') => `<span class="koc-vi ${cls}">${esc(t)}</span>`;
const ja = (t, cls = '') => `<span class="koc-vi koc-ja ${cls}" lang="ja">${esc(t)}</span>`;
const rom = t => (showRom && t ? `<span class="koc-vi jac-rom">${esc(t)}</span>` : '');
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
  return `<div class="row plbar"><button class="btn" data-a="lib">← Thư viện</button><b class="grow">⭐ Tiếng Nhật từ số 0</b></div>
    <div class="qcard"><div class="rvbig">${vi(CHAPTER.title)}</div>
      <div class="dim">Đã đạt ${n}/${LESSONS.length} bài</div>${bar(n, LESSONS.length)}
      <div class="dim">Mỗi bài khoảng ${CHAPTER.minutes} phút, có thể chia hai buổi. Đúng từ ${Math.round(PASS * 100)}% ở bài kiểm tra cuối bài thì mở bài kế, từ mới vào Sổ thẻ.</div></div>
    <div class="qcard"><div class="qlabel">Học một bài thế nào</div>${list(['Đọc bài giảng, bấm nghe từng chữ và từng từ.', 'Ôn bài trước, rồi làm Bài tập để hiểu ngữ pháp.', 'Luyện đủ Nghe, Nói, Đọc, Viết.', 'Làm phần Tự luyện ngoài app, rồi mới kiểm tra cuối bài.'])}</div>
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
const wordRow = w => `<div class="koc-word">${ja(w.w, 'koc-big')}${spk(w.w, BCP)}${w.kana ? ja(w.kana, 'dim') : ''}${rom(w.rom)}<span class="koc-vi grow">${esc(w.vi)}</span></div>`;
const lettersHtml = l => (l.letters ? `<div class="dim">Bấm vào chữ để nghe. Đọc câu cách nhớ, rồi viết mỗi chữ 5 lần.</div>
  <div class="jac-letters">${l.letters.map(x => `<button class="jac-let" data-hear="${esc(x.ch)}"><b class="koc-ja" lang="ja">${x.ch}</b><span class="koc-vi"><i>${esc(x.rom)}</i> ${esc(x.tip)}</span></button>`).join('')}</div>` : '');
const kanjiHtml = l => (l.kanji ? `<div class="dim">Bấm vào chữ để nghe một cách đọc. Học theo từ ví dụ, mỗi ngày 5 chữ.</div>
  <div class="jac-letters">${l.kanji.map(k => `<button class="jac-let" data-hear="${esc(k.say)}"><b class="koc-ja" lang="ja">${k.ch}</b><span class="koc-vi"><i>${esc(k.hv)}</i> ${esc(k.vi)}<br>${esc(k.read)}<br>${esc(k.ex)}</span></button>`).join('')}</div>` : '');
const exRow = e => `<div class="koc-ex">${ja(e.ja, 'koc-mid')} ${spk(spoken(e.ja), BCP)} ${rom(e.rom)} ${vi(e.vi, 'dim')}</div>`;

function drawLesson() {
  const l = cur(), i = idx(), s = L.state(l.id), ps = L.partsOf(i);
  const done = ps.filter(([k]) => s[k]).length + (s.pass ? 1 : 0);
  const toc = [['intro', 'Bài giảng'], ...(l.letters ? [['letters', 'Chữ']] : []), ...(l.kanji ? [['kanji', 'Kanji']] : []), ['words', 'Từ mới'], ['dialog', 'Hội thoại'], ['grammar', 'Ngữ pháp'], ['mistakes', 'Lỗi hay mắc'], ['practice', 'Luyện tập'], ['home', 'Tự luyện'], ['test', 'Kiểm tra']];
  return `${head(`Chương ${CHAPTER.n} · Bài ${l.no} (${i + 1}/${LESSONS.length}) · ${CHAPTER.minutes} phút`, 'home')}
    ${bar(done, ps.length + 1)}
    <div class="qcard"><div class="rvbig">${vi(l.title)}</div><div class="qlabel">Học xong bạn sẽ</div>${list(l.goals)}
      ${l.lab && opts.openLab ? '<button class="btn" data-a="lab">🔤 Luyện thêm ở Luyện âm</button>' : ''}</div>
    <div class="jac-toc">${toc.map(([k, t]) => `<button class="btn" data-jump="${k}">${t}</button>`).join('')}<button class="btn ${showRom ? 'on' : ''}" data-a="rom">${showRom ? 'Ẩn phiên âm' : 'Hiện phiên âm'}</button></div>
    ${card('intro', 'Bài giảng', l.intro.map(x => `<b class="koc-vi">${esc(x.h)}</b><div class="koc-vi jac-text">${rich(x.t)}</div>`).join(''))}
    ${card('letters', 'Chữ trong bài', lettersHtml(l))}
    ${card('kanji', 'Kanji trong bài', kanjiHtml(l))}
    ${card('words', `Từ mới (${l.words.length})`, `${l.words.map(wordRow).join('')}${s.pass ? '<button class="btn" data-a="cards">📒 Thêm từ vào Sổ thẻ</button>' : ''}`)}
    ${card('dialog', 'Hội thoại', `${l.dialog.map(d => `<div class="koc-line"><b class="koc-vi dim">${esc(d.who)}</b><div>${ja(d.ja, 'koc-mid')} ${spk(spoken(d.ja), BCP)}<div>${rom(d.rom)}</div><div class="koc-vi dim">${esc(d.vi)}</div></div></div>`).join('')}<button class="btn" data-a="playall">▶ Nghe cả đoạn</button>`)}
    ${card('grammar', 'Ngữ pháp', l.grammar.map((g, k) => `<div class="jac-gram"><b class="koc-vi">${k + 1}. ${esc(g.h)}</b><div class="koc-vi jac-text">${rich(g.t)}</div>${g.ex.map(exRow).join('')}</div>`).join(''))}
    ${card('mistakes', 'Lỗi người Việt hay mắc', list(l.mistakes))}
    <div class="koc-four" data-sec="practice">${ps.map(([k, name]) => `<button class="btn big ${s[k] ? 'on' : ''}" data-part="${k}">${name}${s[k] ? ' ✓' : ''}</button>`).join('')}</div>
    ${card('home', 'Tự luyện ngoài app', list(l.homework))}
    <div class="qcard" data-sec="test"><div class="qlabel">Kiểm tra cuối bài</div><div class="dim"><span>${l.test ? 'Đề mini 30 câu: từ vựng, ngữ pháp, đọc, nghe.' : '15 câu: chữ, từ, nghe, gõ, ngữ pháp.'}</span> <span>Đúng từ ${Math.round(PASS * 100)}% là đạt.</span>${s.best != null ? ` <span>Điểm cao nhất: ${s.best}%.</span>` : ''}</div>
      <button class="btn primary big" data-a="test">${s.pass ? '↻ Làm lại' : '▶ Bắt đầu kiểm tra'}</button></div>
    ${s.pass && LESSONS[i + 1] ? `<div class="row"><button class="btn primary" data-les="${LESSONS[i + 1].id}">Bài kế ▶</button></div>` : ''}`;
}

// ---------- gõ kana: gõ Latinh tự đổi, hoặc bấm bàn phím ----------
function keyboard() {
  const conv = c => (kbKata ? K.toKata(c) : c);
  return `<div class="klkb jac-kb" lang="ja">${K.KEYROWS.map(row => `<div>${row.map(c => `<button class="btn" data-j="${conv(c)}">${conv(c)}</button>`).join('')}</div>`).join('')}
    <div><button class="btn" data-a="mod">゛゜ 小</button><button class="btn" data-j="ー">ー</button><button class="btn" data-a="kata">${kbKata ? 'ひら' : 'カタ'}</button><button class="btn" data-a="space">␣ cách</button><button class="btn" data-a="bs">⌫</button></div></div>`;
}
const typeBox = () => `<div class="row"><input class="klin" type="text" lang="ja" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="かな… (gõ Latinh cũng được)" value="${esc(S.input)}" ${S.done ? 'disabled' : ''}><button class="btn primary" data-a="go" ${S.done ? 'hidden' : ''}>Trả lời</button></div>${S.done ? '' : `<div class="dim">Gõ theo cách viết kana, không theo cách đọc: がっこう là “gakkou”, せんせい là “sensei”, dấu ー là “-”, こんにちは là “konnnichiha”. ん là “nn”, trợ từ は là “ha”, を là “wo”, chữ nhỏ っ gõ đôi phụ âm.</div>${keyboard()}`}`;

// ---------- câu hỏi (dùng chung) ----------
function qHtml(q) {
  const done = S.done;
  const listen = q.kind === 'listen' ? '<div class="row c"><button class="btn primary big" data-a="play">🔊 Nghe</button><button class="btn" data-a="slow">🐢 Chậm</button></div>' : '';
  const passage = q.passage ? `<div class="koc-pass koc-vi koc-ja" lang="ja">${esc(q.passage)}</div>` : '';
  let body;
  if (q.kind === 'type') {
    body = `${typeBox()}${done && !S.last ? `<div class="koc-ans">Đáp án: ${ja(q.ans, 'koc-mid')} ${spk(q.ans, BCP)}</div>` : ''}`;
  } else {
    body = `<div class="qopts">${q.opts.map((o, k) => {
      const cls = done ? (o === q.ans ? 'right' : S.pick === k ? 'wrong' : '') : '';
      return `<button class="qopt ${cls}" data-pick="${k}" ${done ? 'disabled' : ''}><i>${k + 1}</i><span class="koc-vi">${esc(o)}</span></button>`;
    }).join('')}</div>`;
  }
  return `<div class="qlabel koc-vi">${esc(q.prompt)}</div>${q.big ? `<div class="rvbig">${ja(q.big, 'koc-big')}</div>` : ''}${passage}${listen}${body}
    ${done ? `<div class="qfb ${S.last ? 'ok' : 'bad'}">${S.last ? '✅ Đúng!' : '❌ Chưa đúng'}</div>${q.note ? `<div class="koc-vi dim">${esc(q.note)}</div>` : ''}${q.after ? `<div class="koc-vi dim">${esc(q.after)}</div>` : ''}<div class="row"><button class="btn primary" data-a="next">Tiếp ▶</button></div>` : ''}`;
}

// ---------- các phần ----------
const TITLES = { review: '🔁 Ôn bài trước', drill: '🧩 Bài tập', listen: '🎧 Nghe', speak: '🎙 Nói', read: '📖 Đọc', write: '✍ Viết', speed: '⚡ Đọc nhanh', test: '🧾 Kiểm tra cuối bài' };
const PART_OF = { review: 'pv', drill: 'pe', listen: 'pn', read: 'pr', write: 'pw', speed: 'pf' };
function startRounds(view, qs, extra = {}) { S = { qs, i: 0, ok: 0, n: qs.length, done: false, pick: null, input: '', ...extra }; V.view = view; setKb(); draw(); scrollTo(0, 0); }
// bàn phím đổi sẵn sang katakana khi đáp án là katakana
const setKb = () => { const q = S?.qs?.[S.i]; if (q?.kind === 'type') kbKata = K.isKata(q.ans) && !L.mixedKana(q.ans); };
const readingHtml = l => `<div class="koc-pass koc-vi koc-ja" lang="ja">${esc(l.read.text)}</div><div>${rom(l.read.rom)}</div><div class="koc-vi dim">${esc(l.read.vi)}</div>`;

function drawRounds() {
  const l = cur();
  if (S.i >= S.n) return drawResult();
  const q = S.qs[S.i];
  const hint = V.view === 'write' && !S.done ? `<button class="btn" data-a="hint">👁 Gợi ý</button>${S.hint ? `<div class="koc-ans">${ja(q.ans, 'koc-mid')}</div>` : ''}` : '';
  return `${head(TITLES[V.view])}${bar(S.i, S.n)}<div class="dim">Câu ${S.i + 1}/${S.n} · đúng ${S.ok}${q.part ? ` · ${q.part}` : ''}</div>
    <div class="qcard">${qHtml(q)}${hint}</div>
    ${V.view === 'write' ? traceHtml(q) : ''}`;
}
function drawResult() {
  const l = cur(), i = idx(), pct = S.n ? Math.round(100 * S.ok / S.n) : 0;
  if (V.view !== 'test') {
    return `${head(TITLES[V.view])}<div class="qcard"><div class="rvbig">${S.ok}/${S.n} câu đúng (${pct}%)</div>
      ${V.view === 'read' ? readingHtml(l) : ''}${V.view === 'speed' ? `<div class="dim">Trung bình ${(S.secs / Math.max(1, S.n)).toFixed(1)} giây mỗi từ.</div>` : ''}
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
  const l = cur(), lines = [...l.dialog, ...l.words.slice(0, 5).map(w => ({ ja: w.w, rom: w.rom, vi: w.vi }))];
  return `${head(TITLES.speak)}<div class="dim">Nghe mẫu, ghi âm đọc theo, rồi nghe lại để tự so. App không chấm phát âm; bản ghi chỉ nằm trong máy.</div>
    ${lines.map((x, i) => `<div class="qcard">${ja(x.ja, 'koc-mid')}<div>${rom(x.rom)}</div><div class="koc-vi dim">${esc(x.vi)}</div>
      <div class="row"><button class="btn primary" data-hear="${esc(x.ja)}">🔊 Mẫu</button><button class="btn" data-slow="${esc(x.ja)}">🐢 Chậm</button><button class="btn" data-rec="${i}">🎙 Ghi âm</button><button class="btn" data-mine="${i}" disabled>▶ Nghe lại mình</button></div></div>`).join('')}
    <div class="row"><button class="btn primary big" data-a="spoke">✓ Tôi đã luyện xong</button></div>`;
}

// tập viết tay: tô theo chữ mờ (không chấm)
const traceHtml = q => `<div class="qcard"><div class="qlabel">Tập viết tay (tô theo chữ mờ, không chấm)</div>
  ${S.done || S.hint ? `<div class="koc-trace"><div class="koc-ghost koc-ja" lang="ja" style="font-size:${Math.min(150, Math.floor(280 / Math.max(1, [...q.ans.replace(/\s/g, '')].length)))}px">${esc(q.ans)}</div><canvas width="320" height="200"></canvas></div><button class="btn" data-a="wipe">⌫ Xóa nét</button>` : '<div class="dim">Trả lời hoặc bấm nút Gợi ý để hiện chữ mẫu.</div>'}</div>`;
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
let queue = 0;
const hush = () => { queue++; try { speechSynthesis.cancel(); } catch { /* bỏ qua */ } };
// đọc lần lượt các câu hội thoại
function playAll(lines) {
  const mine = ++queue;
  const next = i => {
    if (mine !== queue || i >= lines.length || !box?.offsetParent) return;
    const u = new SpeechSynthesisUtterance(spoken(lines[i])); u.lang = BCP; u.rate = 0.8;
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
  S.i++; S.done = false; S.pick = null; S.input = ''; S.hint = false; setKb();
  if (S.i >= S.n) {
    if (V.view === 'test') {
      S.result = L.finishQuiz(V.id, S.ok, S.n);
      tracker.test(S.result.pct);
      draw(); scrollTo(0, 0);
      if (S.result.first) addCardsNow();
      return;
    }
    if (V.view === 'speed') S.secs = (Date.now() - S.t0) / 1000;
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
// đổi Latinh đã gõ (phần trước con trỏ) thành kana
function toKana(i) {
  const a = i.selectionStart ?? i.value.length, head = i.value.slice(0, a);
  const nx = K.romaji(head, kbKata);
  if (nx === head) return;
  i.value = nx + i.value.slice(a);
  i.setSelectionRange(nx.length, nx.length);
}
function onInput(e) {
  if (!S || !e.target.classList.contains('klin')) return;
  if (!e.isComposing) toKana(e.target);
  S.input = e.target.value;
}
function typed() {
  const v = K.romaji($('.klin', box)?.value || '', kbKata, true);
  if (!v.trim()) { toast('Hãy gõ đáp án'); return; }
  S.input = v.trim(); submit(L.typedOk(S.qs[S.i], S.input));
}
const redrawKb = () => { const kb = $('.klkb', box); if (kb) kb.outerHTML = keyboard(); };
function startPart(k) {
  const l = cur();
  stopRec(true); hush();
  if (k === 'ps') { S = {}; V.view = 'speak'; draw(); scrollTo(0, 0); return; }
  if (k === 'pv') startRounds('review', L.reviewRounds(idx()));
  if (k === 'pe') startRounds('drill', L.drillRounds(l));
  if (k === 'pn') startRounds('listen', L.listenRounds(l));
  if (k === 'pr') startRounds('read', L.readRounds(l));
  if (k === 'pw') startRounds('write', L.writeRounds(l));
  if (k === 'pf') startRounds('speed', L.speedRounds(l), { t0: Date.now() });
}

function onClick(e) {
  const t = e.target.closest('button'); if (!t || t.disabled || !box.contains(t)) return;
  const d = t.dataset;
  if (d.les) { V.id = d.les; go('lesson'); return; }
  if (d.part) { startPart(d.part); return; }
  if (d.jump) { $(`[data-sec="${d.jump}"]`, box)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (d.hear !== undefined) { speak(d.hear); return; }
  if (d.slow !== undefined) { speak(d.slow, true); return; }
  if (d.rec !== undefined) { toggleRec(+d.rec); return; }
  if (d.mine !== undefined) { playMine(+d.mine); return; }
  if (d.j !== undefined) { edit(s => s + d.j); return; }
  if (d.pick !== undefined) { if (!S.done) { const q = S.qs[S.i]; S.pick = +d.pick; submit(q.opts[S.pick] === q.ans); } return; }
  switch (d.a) {
    case 'lib': leave(); opts.back?.(); break;
    case 'home': go('home'); break;
    case 'lesson': go('lesson'); break;
    case 'lab': leave(); opts.openLab?.(cur().lab); break;
    case 'rom': {
      showRom = !showRom; try { localStorage.setItem('jacRom', showRom ? '1' : '0'); } catch { /* bỏ qua */ }
      const y = box.closest('.view')?.scrollTop; draw(); if (y != null) box.closest('.view').scrollTop = y; break;
    }
    case 'playall': playAll(cur().dialog.map(x => x.ja)); break;
    case 'test': stopRec(true); hush(); startRounds('test', L.buildQuiz(cur()), { wrong: [] }); break;
    case 'cards': addCardsNow(); break;
    case 'spoke': L.save(V.id, { ps: true }); toast('Đã ghi phần Nói ✓', 1500); go('lesson'); break;
    case 'play': speak(S.qs[S.i].say); break;
    case 'slow': speak(S.qs[S.i].say, true); break;
    case 'go': typed(); break;
    case 'next': next(); break;
    case 'hint': S.input = $('.klin', box)?.value || ''; S.hint = !S.hint; draw(); break;
    case 'wipe': { const c = $('.koc-trace canvas', box); c?.getContext('2d').clearRect(0, 0, c.width, c.height); break; }
    case 'mod': edit((s, sel) => (sel ? s : K.modifyLast(s))); break;
    case 'kata': kbKata = !kbKata; redrawKb(); break;
    case 'bs': edit((s, sel) => (sel ? s : s.slice(0, -1))); break;
    case 'space': edit(s => s + ' '); break;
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
  loadSheet('kocCss', 'kocourse.css'); loadSheet('jacCss', 'jacourse.css'); // dùng chung kiểu với khóa tiếng Hàn
  if (!box._jac) {
    box._jac = true; box.addEventListener('click', onClick); box.addEventListener('keydown', onKey); box.addEventListener('input', onInput);
    box.addEventListener('compositionend', e => { if (S && e.target.classList.contains('klin')) { toKana(e.target); S.input = e.target.value; } });
  }
  draw();
}
export function leave() { stopRec(true); hush(); }
bus.on('show', v => { if (v !== 'library') leave(); });
bus.on('lang', () => { if (getLang() !== 'ja') { leave(); V.view = 'home'; } });
// tiến độ đổi từ máy khác: chỉ vẽ lại ở màn danh sách / màn bài, không cắt ngang câu đang làm
bus.on('store', c => { if ((c === 'prefs' || c === '*') && box?.isConnected && box.offsetParent && (V.view === 'home' || V.view === 'lesson') && !document.querySelector('dialog[open]')) { const y = box.closest('.view')?.scrollTop; draw(); if (y != null) box.closest('.view').scrollTop = y; } });
