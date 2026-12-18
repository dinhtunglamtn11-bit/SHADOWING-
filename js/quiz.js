// Bài tập hằng ngày: tự ra đề từ chính video và thẻ của bạn.
//  - Trắc nghiệm nghĩa: cho câu gốc, chọn nghĩa đúng.
//  - Nghe chọn câu: nghe một câu, chọn chữ đúng.
//  - Điền từ (chọn): câu bị khuyết một từ/chữ, chọn đáp án.
//  - Điền từ (gõ): câu bị khuyết, tự gõ đáp án.
// Câu làm sai tự vào sổ thẻ ôn.
import { $, esc, toast, vnDate, getLang, langInfo, isStudying, autoFocus, bus } from './util.js';
import * as store from './store.js';
import * as tracker from './tracker.js';
import * as cards from './cards.js';
import * as decks from './decks.js';
import { celebrate } from './celebrate.js';
import { playClip, canPlay, stopClip } from './clip.js';
import { sayable, withSpeaker } from './tts.js';
import { zhText } from './prefs.js';
import { askable, checkPinyin, toMarks, allHan, PY_HINT } from './pyin.js';
import * as qsave from './qsave.js';

const N = 10;
const LETTER = /[\p{L}\p{N}]/u;
export const norm = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// ---------- ngẫu nhiên có hạt giống (cùng ngày thì đề không đổi) ----------
export function rngOf(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const shuffle = (arr, rnd) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];

// ---------- nghĩa của câu: dòng 3 (hoặc dòng 2 nếu dòng 2 không phải phiên âm) ----------
export function meaningOf(lines, lang) {
  if (lines.length >= 3) return lines[2];
  if (lines.length === 2) {
    if (lang === 'zh') {
      const han = [...lines[0]].filter(ch => /\p{Script=Han}/u.test(ch)).length;
      if (han && lines[1].split(/\s+/).filter(Boolean).length === han) return '';
    }
    return lines[1];
  }
  return '';
}

// ---------- gom tài liệu ----------
// Phụ đề đã phân tích, nhớ theo video (JSON.parse phụ đề dài mất vài mili-giây mỗi video, mỗi lần ra đề)
const cueCache = new Map();
function cuesOf(it) {
  const c = cueCache.get(it.id);
  if (c && c.src === it.cues) return c.cs;
  let cs = []; try { cs = JSON.parse(it.cues); } catch { /* phụ đề hỏng: bỏ qua */ }
  cueCache.set(it.id, { src: it.cues, cs });
  return cs;
}
// Nạp sẵn phụ đề các video lúc rảnh (từng lát ngắn, không chặn giao diện) để lần ra đề đầu tiên không phải phân tích lúc bạn đang chờ
export function warm() {
  const vids = store.list('items').filter(it => it.type === 'video' && isStudying(it) && (it.lang || 'zh') === getLang() && it.cues).slice(0, 40);
  let i = 0;
  const slice = () => {
    const t = performance.now();
    while (i < vids.length && performance.now() - t < 6) cuesOf(vids[i++]);
    if (i < vids.length) setTimeout(slice, 40);
  };
  setTimeout(slice, 300);
}
const MAX_VIDEOS = 30; // một đề chỉ có 10 câu: lấy ngẫu nhiên tối đa 30 video là đủ phong phú, thư viện hàng trăm video vẫn ra đề tức thì

async function gather(lang, rnd) {
  const mats = [];
  const vids = store.list('items').filter(it => it.type === 'video' && isStudying(it) && (it.lang || 'zh') === lang && it.cues);
  const pick = vids.length > MAX_VIDEOS ? shuffle(vids, rnd).slice(0, MAX_VIDEOS) : vids;
  const have = await store.assetKeys(); // một lần đọc cho mọi video, thay vì hỏi từng file
  for (const it of pick) {
    const has = !!it.assetId && have.has(it.assetId);
    cuesOf(it).forEach((c, i) => { if ((c.lines[0] || '').trim().length >= 2) mats.push({ itemId: it.id, idx: i, lines: c.lines, t0: c.start, t1: c.end, has }); });
  }
  for (const cd of cards.allCards(lang)) if (cd.type === 'manual' && decks.studying(cd)) mats.push({ itemId: null, idx: -1, lines: [cd.front, ...(cd.back || [])], has: false });
  return mats;
}

// ---------- điền từ ----------
function makeCloze(line, lang, rnd, count) {
  if (langInfo(lang).words) {
    const parts = line.split(/(\s+)/);
    const cand = parts.map((p, i) => ({ p, i })).filter(x => !/^\s+$/.test(x.p) && (x.p.match(/\p{L}/gu) || []).length >= 3);
    if (!cand.length) return null;
    const pick = cand[Math.floor(rnd() * cand.length)];
    const answer = pick.p.replace(/[^\p{L}\p{N}']/gu, '').replace(/^'+|'+$/g, '');
    return { before: parts.slice(0, pick.i).join(''), after: parts.slice(pick.i + 1).join(''), blank: pick.p.replace(/[\p{L}\p{N}']+/u, '_____'), ans: answer };
  }
  const chars = [...line], idx = chars.map((c, i) => (LETTER.test(c) ? i : -1)).filter(i => i >= 0);
  if (idx.length < 3) return null;
  let s = idx[Math.floor(rnd() * idx.length)], k = 1;
  if (count === 2 && LETTER.test(chars[s + 1] || '')) k = 2;
  return { before: chars.slice(0, s).join(''), after: chars.slice(s + k).join(''), blank: '＿'.repeat(k), ans: chars.slice(s, s + k).join('') };
}

function tokenPool(mats, lang) {
  const out = [];
  for (const m of mats) {
    if (langInfo(lang).words) out.push(...(m.lines[0].match(/[\p{L}']{3,}/gu) || []).map(w => w.toLowerCase()));
    else out.push(...[...m.lines[0]].filter(c => LETTER.test(c)));
  }
  return uniq(out);
}

// từ hỏi được phiên âm (mỗi chữ một lần)
function pinyinWords(lang) {
  const out = new Map();
  const add = (word, pron, meaning) => { const k = String(word || '').trim(); if (k && k.length <= 6 && !out.has(k) && askable(k, pron)) out.set(k, { word: k, pron: toMarks(pron, k), meaning: meaning || '' }); };
  for (const x of store.list('wwords')) if ((x.lang || 'zh') === lang) add(x.word, x.pron, x.meaning);
  for (const cd of cards.allCards(lang)) if (cd.type === 'manual' && decks.studying(cd)) add(cd.front, cd.back?.[0], cd.back?.[1]);
  return [...out.values()];
}

// ---------- ra đề ----------
export async function generate(lang, seed) {
  const rnd = rngOf(seed);
  const mats = await gather(lang, rnd);
  if (mats.length < 4) return { error: 'Cần ít nhất 4 câu có phụ đề (từ video hoặc thẻ) để ra bài tập. Hãy thêm video có phụ đề cho ' + langInfo(lang).name + ', hoặc tick các video muốn ra đề ở Ôn tập → Đang học.' };
  const weak = new Set(cards.allCards(lang).filter(c => c.weak && c.itemId).map(c => c.itemId + ':' + c.idx));
  const ordered = shuffle(mats, rnd).sort((a, b) => (weak.has(b.itemId + ':' + b.idx) ? 1 : 0) - (weak.has(a.itemId + ':' + a.idx) ? 1 : 0));

  const withMeaning = mats.filter(m => meaningOf(m.lines, lang));
  const meanings = uniq(withMeaning.map(m => meaningOf(m.lines, lang)));
  const sentences = uniq(mats.map(m => m.lines[0]));
  const tokens = tokenPool(mats, lang);
  // gõ phiên âm (chỉ tiếng Trung): lấy từ trong Kho từ vựng và thẻ tự thêm có ghi phiên âm
  const pyWords = lang === 'zh' ? shuffle(pinyinWords(lang), rnd) : [];
  const types = ['mc-meaning', 'cloze-choice', 'mc-listen', 'cloze-type', 'pinyin'].filter(t =>
    t === 'pinyin' ? pyWords.length > 0 :
    t === 'mc-meaning' ? meanings.length >= 4 :
    t === 'mc-listen' ? mats.some(m => m.has) && sentences.length >= 4 :
    tokens.length >= 4);
  if (!types.length) return { error: 'Chưa đủ dữ liệu để ra bài tập (cần phụ đề có nghĩa, hoặc đủ chữ để điền).' };

  const qs = [];
  const pickOpts = (answer, pool) => {
    const others = shuffle(pool.filter(x => x !== answer), rnd).slice(0, 3);
    const opts = shuffle([answer, ...others], rnd);
    return { options: opts, answer: opts.indexOf(answer) };
  };
  let guard = 0, p = 0, w = 0;
  while (qs.length < N && guard++ < N * 8) {
    const type = types[qs.length % types.length];
    if (type === 'pinyin') {
      const x = pyWords[w++ % pyWords.length];
      qs.push({ type, itemId: null, idx: -1, lang, word: x.word, pron: x.pron, meaning: x.meaning, lines: [x.word, x.pron, x.meaning].filter(Boolean) });
      continue;
    }
    const m = ordered[p++ % ordered.length]; // mỗi câu dùng 1 lần rồi mới lặp
    const base = { type, itemId: m.itemId, idx: m.idx, lines: m.lines, lang };
    if (type === 'mc-meaning') {
      const mean = meaningOf(m.lines, lang); if (!mean) continue;
      qs.push({ ...base, prompt: m.lines[0], ...pickOpts(mean, meanings) });
    } else if (type === 'mc-listen') {
      if (!m.has) continue;
      qs.push({ ...base, audio: { itemId: m.itemId, t0: m.t0, t1: m.t1 }, ...pickOpts(m.lines[0], sentences) });
    } else {
      const cl = makeCloze(m.lines[0], lang, rnd, type === 'cloze-type' ? 2 : 1); if (!cl) continue;
      const hint = meaningOf(m.lines, lang);
      if (type === 'cloze-choice') qs.push({ ...base, ...cl, hint, ...pickOpts(cl.ans, tokens) });
      else qs.push({ ...base, ...cl, hint });
    }
  }
  if (!qs.length) return { error: 'Không ra được câu hỏi nào từ dữ liệu hiện có.' };
  return { qs };
}

// ---------- giao diện ----------
let box = null, state = null, key = '', round = 0, busy = false, active = false;
export const deactivate = () => { active = false; stopClip(); }; // gọi khi chuyển sang tab khác
const keyOf = () => `quiz:${vnDate()}:${getLang()}:${round}`;
const save = () => { if (state?.free) return; try { localStorage.setItem(key, JSON.stringify(state)); } catch {} }; // luyện ngẫu nhiên không lưu lượt
const todayRounds = () => { let n = 0; try { for (const k of Object.keys(localStorage)) if (k.startsWith(`quiz:${vnDate()}:${getLang()}:`)) n++; } catch {} return n; };

export async function render(el) {
  box = el; active = true;
  if (busy) return;
  // mở lại lượt gần nhất chưa xong trong hôm nay; nếu xong hết thì hiện kết quả
  if (!state || state.free || state.lang !== getLang() || state.date !== vnDate()) {
    round = Math.max(0, todayRounds() - 1); key = keyOf();
    try { state = JSON.parse(localStorage.getItem(key) || 'null'); } catch { state = null; }
    if (state && (state.lang !== getLang() || state.date !== vnDate())) state = null;
  }
  if (!state) { await start(); return; }
  draw();
}

// ---------- luyện ngẫu nhiên: câu hỏi không giới hạn từ mọi video đang tick “Đang học” (và thẻ tự thêm), hết lượt thì tự ra lượt mới ----------
export async function renderFree(el) {
  box = el; active = true;
  if (busy) return;
  if (!state || !state.free || state.lang !== getLang()) { await startFree(true); return; }
  draw();
}
async function startFree(reset = false) {
  if (reset) bus.emit('duck'); // bắt đầu ván mới: nhạc nền nhường chỗ một chút (music.js); sang lượt câu kế tiếp thì không
  busy = true; box.innerHTML = '<div class="empty">Đang ra đề…</div>';
  const keep = !reset && state?.free ? { n: state.n, ok: state.ok } : { n: 0, ok: 0 };
  const g = await generate(getLang(), `free:${Date.now()}:${Math.random()}`);
  busy = false;
  if (!active) return; // đã chuyển sang tab khác trong lúc ra đề
  if (g.error) { state = null; box.innerHTML = `<div class="empty">${esc(g.error)}</div>`; return; }
  state = { free: true, date: vnDate(), lang: getLang(), qs: g.qs, i: 0, res: [], n: keep.n, ok: keep.ok };
  draw();
}

async function start() {
  bus.emit('duck');
  busy = true; box.innerHTML = '<div class="empty">Đang ra đề…</div>';
  key = keyOf();
  const g = await generate(getLang(), key);
  busy = false;
  if (!active) return; // đã chuyển sang tab khác trong lúc ra đề
  if (g.error) { state = null; box.innerHTML = `<div class="empty">${esc(g.error)}</div>`; return; }
  state = { date: vnDate(), lang: getLang(), qs: g.qs, i: 0, res: [] };
  save(); draw();
}

function draw() {
  stopClip();
  const { qs, i, res } = state;
  if (state.ended) return summary();
  if (i >= qs.length) return state.free ? startFree() : summary();
  const q = qs[i], bcp = langInfo(q.lang).bcp, answered = res[i] != null;
  const done = res.filter(r => r).length;
  let body = '';
  if (q.type === 'mc-meaning') body = `<div class="qlabel">Chọn nghĩa đúng · bấm vào chữ để nghe</div><div class="qtext" lang="${bcp}">${sayable(q.prompt, q.lang)}</div>${opts(q, answered, false)}`;
  else if (q.type === 'mc-listen') body = `<div class="qlabel">Nghe và chọn câu đúng</div><div class="row c"><button class="btn primary big" id="qPlay">🔊 Nghe</button></div>${opts(q, answered, true)}`;
  else if (q.type === 'cloze-choice') body = `<div class="qlabel">Điền vào chỗ trống</div><div class="qtext" lang="${bcp}">${esc(q.before)}<span class="blank">${answered ? `<b class="${res[i].ok ? 'ok' : 'bad'}">${esc(res[i].ok ? q.ans : q.options[res[i].sel])}</b>` : esc(q.blank)}</span>${esc(q.after)}</div>${q.hint ? `<div class="dim">Nghĩa: ${esc(q.hint)}</div>` : ''}${opts(q, answered, true)}`;
  else if (q.type === 'pinyin') body = `<div class="qlabel">Gõ PHIÊN ÂM (${PY_HINT}), không gõ chữ Hán</div><div class="qtext" lang="${bcp}">${answered ? sayable(q.word, q.lang) : esc(q.word)}</div>${q.meaning ? `<div class="dim">Nghĩa: ${esc(q.meaning)}</div>` : ''}` +
    `<div class="row"><input id="qType" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ${answered ? `value="${esc(res[i].typed || '')}" disabled` : ''} placeholder="Gõ phiên âm, ví dụ ni3 hao3"><button class="btn primary" id="qSubmit" ${answered ? 'hidden' : ''}>Trả lời</button></div>`;
  else body = `<div class="qlabel">Điền vào chỗ trống (${q.lang === 'zh' && allHan([q.ans]) ? 'gõ CHỮ HÁN' : 'gõ đáp án'})</div><div class="qtext" lang="${bcp}">${esc(q.before)}<span class="blank">${answered ? `<b class="${res[i].ok ? 'ok' : 'bad'}">${esc(q.ans)}</b>` : esc(q.blank)}</span>${esc(q.after)}</div>${q.hint ? `<div class="dim">Nghĩa: ${esc(q.hint)}</div>` : ''}` +
    `<div class="row"><input id="qType" type="text" lang="${bcp}" autocomplete="off" autocapitalize="off" spellcheck="false" ${answered ? `value="${esc(res[i].typed || '')}" disabled` : ''} placeholder="Gõ phần còn thiếu"><button class="btn primary" id="qSubmit" ${answered ? 'hidden' : ''}>Trả lời</button></div>`;
  const fb = answered ? `<div class="qfb ${res[i].ok ? 'ok' : 'bad'}">${res[i].ok ? '✅ Đúng!' : '❌ Chưa đúng'}</div>` +
    `<div class="qexp" lang="${bcp}">${q.lines.map((l, k) => `<div class="${k ? 'dim' : ''}">${k ? esc(l) : sayable(l, q.lang)}</div>`).join('')}</div>` +
    `<div class="row"><button class="btn primary" id="qNext">${state.free || i + 1 < qs.length ? 'Tiếp ▶' : 'Xem kết quả'}</button></div>` : '';
  const prog = state.free
    ? `<div class="qprog"><span style="flex:1">🎲 Đã làm ${state.n} câu · đúng ${state.ok}${state.n ? ` (${Math.round(100 * state.ok / state.n)}%)` : ''}</span><button class="btn" id="qEnd">⏹ Kết thúc</button></div>`
    : `<div class="qprog"><span>Câu ${i + 1}/${qs.length}</span><progress max="${qs.length}" value="${done}"></progress><button class="btn" id="qEnd">⏹ Kết thúc</button></div>`;
  box.innerHTML = `${prog}<div class="qcard">${qsave.btnHtml(qsave.isSaved(q.lang, qsave.fromQuiz(q)))}${body}${fb}</div>`;
  qsave.wire($('.qcard', box), q.lang, () => qsave.fromQuiz(state.qs[state.i]), state.free ? 'Luyện ngẫu nhiên' : 'Đề hôm nay');

  $('#qPlay', box)?.addEventListener('click', async () => { if (!(await playClip(q.audio.itemId, q.audio.t0, q.audio.t1, q.lang))) toast('Không phát được: video chưa có file trên máy này'); });
  if (q.type === 'mc-listen' && !answered) setTimeout(() => $('#qPlay', box)?.click(), 200);
  box.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.o)));
  $('#qSubmit', box)?.addEventListener('click', submitTyped);
  $('#qType', box)?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submitTyped(); } });
  $('#qNext', box)?.addEventListener('click', () => { state.i++; save(); draw(); });
  $('#qEnd', box).onclick = end;
  if (!answered) autoFocus($('#qType', box));
}

function opts(q, answered, mono) {
  return `<div class="qopts">${q.options.map((o, k) => {
    const r = state.res[state.i];
    const cls = answered ? (k === q.answer ? 'right' : r.sel === k ? 'wrong' : '') : '';
    // loa trong nút đáp án: chữ trong ô chọn đáp án, câu của dạng “nghe” chỉ cho nghe sau khi đã trả lời
    const spk = q.type === 'cloze-choice' || (q.type === 'mc-listen' && answered);
    return `<button class="qopt ${cls}" data-o="${k}" ${answered ? 'disabled' : ''} lang="${langInfo(q.lang).bcp}"><i>${k + 1}</i><span>${spk ? withSpeaker(o, q.lang) : esc(o)}</span></button>`;
  }).join('')}</div>`;
}

function record(ok, extra) {
  const q = state.qs[state.i];
  state.res[state.i] = { ok, ...extra };
  if (state.free) { state.n++; if (ok) state.ok++; }
  tracker.quiz(ok);
  if (!ok && q.itemId != null && q.idx >= 0 && cards.addCueCard(q.itemId, q.idx, { weak: true })) toast('Câu sai đã vào sổ ôn 📒');
  save(); draw();
}
function answer(o) { if (state.res[state.i] == null) record(o === state.qs[state.i].answer, { sel: o }); }
function submitTyped() {
  const q = state.qs[state.i], v = $('#qType', box).value;
  if (!v.trim()) { toast('Hãy gõ đáp án'); return; }
  record(q.type === 'pinyin' ? checkPinyin(v, q.pron, q.word) : norm(zhText(v, q.lang)) === norm(zhText(q.ans, q.lang)), { typed: v });
}

// Kết thúc giữa chừng: hiện kết quả phần đã làm (chưa làm câu nào thì về trang ôn thẻ). Đề hằng ngày vẫn giữ để làm tiếp.
const toCards = () => document.dispatchEvent(new CustomEvent('review-tab', { detail: 'cards' }));
function end() {
  stopClip();
  const n = state.free ? state.n : state.res.filter(Boolean).length;
  if (!n) { if (state.free) state = null; toCards(); return; }
  state.ended = true; save(); summary();
}
// chỉ câu lấy từ video mới tự vào sổ thẻ (câu phiên âm, câu từ thẻ tự thêm thì đã có sẵn trong sổ / Kho)
const missNote = () => (state.qs.some((q, k) => state.res[k] && !state.res[k].ok && q.itemId != null) ? 'Các câu sai từ video đã được thêm vào sổ thẻ để ôn lại.' : 'Xem lại các câu sai rồi làm thêm một lượt nữa.');
function freeSummary() {
  const { n, ok } = state, pct = Math.round(100 * ok / n);
  box.innerHTML = `<div class="qcard"><div class="score ${pct >= 80 ? 'ok' : pct >= 50 ? 'miss' : 'bad'}">${ok}/${n} đúng · ${pct}%</div>` +
    `<div class="dim">${ok === n ? '🎉 Hoàn hảo!' : missNote()}</div>` +
    `<div class="row"><button class="btn primary" id="qMore">↻ Làm lượt mới</button><button class="btn" id="qCards">📒 Ôn thẻ</button></div></div>`;
  if (!state.celebrated) { state.celebrated = true; celebrate({ ok, total: n }); }
  $('#qMore', box).onclick = () => startFree(true);
  $('#qCards', box).onclick = () => { state = null; toCards(); };
}

function summary() {
  if (state.free) return freeSummary();
  // kết thúc giữa chừng: chỉ liệt kê các câu đã làm
  const qs = state.ended ? state.qs.filter((_, k) => state.res[k]) : state.qs;
  const res = state.ended ? state.res.filter(Boolean) : state.res;
  const left = state.qs.length - qs.length, ok = res.filter(r => r && r.ok).length;
  const pct = Math.round(100 * ok / qs.length);
  box.innerHTML = `<div class="qcard"><div class="score ${pct >= 80 ? 'ok' : pct >= 50 ? 'miss' : 'bad'}">${ok}/${qs.length} đúng · ${pct}%</div>` +
    `<div class="qlist">${qs.map((q, k) => `<div class="${res[k]?.ok ? 'ok' : 'bad'}" lang="${langInfo(q.lang).bcp}">${res[k]?.ok ? '✓' : '✗'} ${esc(q.lines[0].slice(0, 60))}</div>`).join('')}</div>` +
    `<div class="dim">${ok === qs.length ? '🎉 Hoàn hảo!' : missNote()}</div>` +
    (left ? `<div class="dim">Còn ${left} câu chưa làm.</div>` : '') +
    `<div class="row">${left ? '<button class="btn primary" id="qResume">▶ Làm tiếp</button>' : ''}<button class="btn ${left ? '' : 'primary'}" id="qMore">➕ Làm thêm ${N} câu nữa</button><button class="btn" id="qCards">📒 Ôn thẻ</button></div></div>`;
  if (!left && !state.celebrated) { state.celebrated = true; save(); celebrate({ ok, total: qs.length }); } // mỗi đề chỉ ăn mừng một lần
  $('#qResume', box)?.addEventListener('click', () => { state.ended = false; if (state.res[state.i]) state.i++; save(); draw(); });
  $('#qMore', box).onclick = () => { round = todayRounds(); state = null; start(); };
  $('#qCards', box).onclick = toCards;
}

document.addEventListener('keydown', e => {
  if (!box || !box.isConnected || !state || state.ended || document.body.dataset.view !== 'review' || e.target.matches('input,textarea')) return;
  const q = state.qs[state.i];
  if (!q || state.res[state.i] != null) { if (e.key === 'Enter' && state.res[state.i] != null) $('#qNext', box)?.click(); return; }
  if (/^[1-4]$/.test(e.key) && q.options && +e.key <= q.options.length) answer(+e.key - 1);
});
