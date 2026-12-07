// ✈ JETLAG: game ôn từ trong Ôn tập → Từ và chữ. Một bộ khung duy nhất ghép ngẫu nhiên kiểu chơi × cách xuất hiện × luật × mục tiêu,
// lấy chính bộ từ của người học (Kho từ vựng hoặc Sổ thẻ, chọn thư mục + bộ lọc). Chuyến bay 6 chặng, sau mỗi chặng chọn đồ,
// đồ ghép cặp / bộ ba ra hiệu ứng đặc biệt; tủ đồ giữ 1 món sang chuyến sau. Dữ liệu đồ, luật… nằm ở jetlag-data.js.
import { $, $$, esc, getLang, langInfo, toast, bus, vnDate } from './util.js';
import { uiLang } from './i18n.js';
import * as store from './store.js';
import * as wp from './wplace.js';
import * as decks from './decks.js';
import * as cards from './cards.js';
import * as sfx from './sfx.js';
import * as tracker from './tracker.js';
import { say, voiceFor } from './tts.js';
import * as D from './jetlag-data.js';
import { record as recordWords } from './vpool.js';
import { ask } from './ask.js';

const L = (vi, en) => (uiLang === 'vi' ? vi : en);
const N = a => L(a[0], a[1]);
const KEY = 'jetlag:v1', STAGES = 6, COIN_DAY = 60, MIN_WORDS = 20;
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmtN = n => Math.round(n).toLocaleString('vi-VN');
const cut = (s, n = 42) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const normK = s => String(s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();

// ---------- lưu trữ (máy này; có trong sao lưu) ----------
const DEF = () => ({ fl: 1, flMax: 1, best: 0, daily: { d: '', best: 0 }, locker: [], recipes: [], log: [], coins: { d: '', n: 0 }, sel: { src: 'w', groups: [], filter: 'all' }, carry: '', runs: 0 });
function db() { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ...DEF(), ...o, sel: { ...DEF().sel, ...(o.sel || {}) } }; } catch { return DEF(); } }
function put(patch) { const o = { ...db(), ...patch }; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* bỏ qua */ } return o; }

// ---------- số ngẫu nhiên (chuyến bay hôm nay dùng hạt giống theo ngày) ----------
function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const pickR = (r, a) => a[Math.floor(r() * a.length)];
const shuf = (a, r = Math.random) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// ---------- bộ từ ----------
const NOGRP = () => L('Chưa xếp nhóm', 'No group');
function sourceList(src, lang) {
  const now = Date.now();
  // Kho từ vựng: mục lớn (cat) chứa nhóm (group). Khóa nhóm = “mục␁nhóm” khi có mục, để hai nhóm trùng tên ở hai mục không bị gộp.
  if (src === 'w') return wp.views(store.list('wwords').filter(x => (x.lang || 'zh') === lang && !x.deleted && x.word && x.meaning)).map(x => ({ // từ ở nhiều chỗ: một dòng cho mỗi chỗ (cùng ref), poolOf bỏ trùng theo chữ
    id: 'w:' + x.id, ref: x.id, src, word: String(x.word).trim(), pron: x.pron || '', mean: String(x.meaning).trim(), cat: x.cat || '', grp: x.cat ? x.cat + CSEP + (x.group || '') : x.group || '', gl: x.group || NOGRP(),
    weak: (x.bad || 0) > 0 && (x.bad || 0) * 2 >= (x.ok || 0), created: x.created || 0, due: false, raw: store.get('wwords', x.id) || x,
  }));
  return cards.allCards(lang).filter(x => !x.deleted && x.front && Array.isArray(x.back) && [...String(x.front)].length <= 12).map(x => {
    const b = x.back.map(s => String(s || '').trim()).filter(Boolean);
    // thẻ thêm từ Kho từ vựng có dạng [phiên âm, nghĩa, câu ví dụ]: nghĩa là ô cuối KHÔNG chứa chữ Hán (tiếng Trung), không phải câu ví dụ
    const mi = lang === 'zh' ? b.findLastIndex(s => !/\p{Script=Han}/u.test(s)) : b.length - 1, mean = mi >= 0 ? b[mi] : b[b.length - 1];
    return { id: 'c:' + x.id, ref: x.id, src, word: String(x.front).trim(), pron: b.length > 1 && mi !== 0 ? b[0] : '', mean: mean || '', grp: decks.exists(x.deck) ? x.deck : '', gl: decks.exists(x.deck) ? decks.nameOf(x.deck) : L('Chưa xếp thư mục', 'No folder'), weak: !!x.weak || (x.lapses || 0) > 0, created: x.created || 0, due: (x.due || 0) <= now, raw: x };
  }).filter(x => x.mean);
}
function groupsOf(src, lang, list) {
  if (src === 'c') { const out = decks.list(lang).map(d => ({ id: d.id, n: d.n || d.name || '?', depth: d.depth })); if (list.some(x => !x.grp)) out.push({ id: '', n: L('Chưa xếp thư mục', 'No folder'), depth: 0 }); return out; }
  // Kho từ vựng: mỗi mục lớn một dòng (chọn = lấy cả mục), các nhóm của mục thụt vào bên dưới; nhóm không thuộc mục nào để sau cùng
  const out = [], by = s => [...new Set(s)].sort((a, b) => a.localeCompare(b));
  for (const c of by(list.map(x => x.cat).filter(Boolean))) {
    out.push({ id: CMARK + c, n: '🗃 ' + c, depth: 0, cat: true });
    const mine = list.filter(x => x.cat === c);
    for (const g of by(mine.map(x => x.grp))) out.push({ id: g, n: '🔖 ' + mine.find(x => x.grp === g).gl, depth: 1 });
  }
  for (const g of by(list.filter(x => !x.cat && x.grp).map(x => x.grp))) out.push({ id: g, n: '🔖 ' + g, depth: 0 });
  if (list.some(x => !x.cat && !x.grp)) out.push({ id: '', n: NOGRP(), depth: 0 });
  return out;
}
const CSEP = '\u0001', CMARK = '\u0002'; // CSEP nối mục với nhóm trong khóa nhóm; CMARK đánh dấu một lựa chọn là cả mục lớn
const inSel = (x, g, src) => src === 'c' ? (g === '' ? !x.grp : x.grp && decks.matches({ deck: x.grp }, g)) : g.startsWith(CMARK) ? x.cat === g.slice(1) : x.grp === g;
function poolOf(sel, lang = getLang()) {
  const all = sourceList(sel.src, lang), gs = sel.groups || [];
  const inGrp = x => !gs.length || gs.some(g => inSel(x, g, sel.src));
  const week = Date.now() - 7 * 864e5;
  const f = sel.filter || 'all', ok = x => f === 'all' || (f === 'weak' && x.weak) || (f === 'new' && x.created >= week) || (f === 'due' && x.due);
  const seen = new Set(), out = [];
  for (const x of all) { if (!inGrp(x) || !ok(x)) continue; const k = normK(x.word); if (seen.has(k)) continue; seen.add(k); out.push(x); }
  return out;
}

// ---------- độ giống nhau (cho Ô bẫy) ----------
const cjk = () => getLang() !== 'en';
const toks = s => normK(s).split(/[\s,;，；/()（）.]+/).filter(t => t.length > 1);
function sim(a, b) {
  let s = 0;
  if (cjk()) { const A = [...a.word], B = new Set(b.word); s += A.filter(c => B.has(c)).length * 3; if (A[0] === [...b.word][0]) s += 2; if (A.length === [...b.word].length) s += 1; }
  else { let i = 0; while (i < a.word.length && a.word[i]?.toLowerCase() === b.word[i]?.toLowerCase()) i++; s += Math.min(i, 4); if (Math.abs(a.word.length - b.word.length) <= 1) s += 1; }
  const ta = new Set(toks(a.mean)); s += toks(b.mean).filter(t => ta.has(t)).length * 2;
  return s;
}
// n đáp án nhiễu khác nghĩa / khác chữ với w; trap: ưu tiên từ giống nhất (đánh dấu .trap)
function others(w, n, key, trap, pool) {
  const kw = normK(w[key]), cand = pool.filter(x => x.id !== w.id && normK(x[key]) !== kw);
  let list;
  if (trap) { const top = cand.map(x => [sim(w, x), x]).sort((p, q) => q[0] - p[0]); list = [...shuf(top.slice(0, 5)).map(p => p[1]), ...shuf(top.slice(5).map(p => p[1]))]; }
  else list = shuf(cand);
  const used = new Set([kw]), out = [];
  for (const x of list) { const k = normK(x[key]); if (used.has(k)) continue; used.add(k); out.push({ x, trap: trap && sim(w, x) > 0 && out.length === 0 }); if (out.length === n) break; }
  return out;
}

// ---------- đồ, cặp, bộ ba ----------
const hasI = (run, id) => run.items.includes(id);
function recipesOn(items) {
  const has = id => items.includes(id), gHas = g => items.some(id => D.ITEM[id]?.g === g), gFull = g => D.ITEMS.filter(x => x.g === g).every(x => has(x.id));
  const out = new Set();
  for (const p of D.PAIRS) if (p.a.every(has)) out.add(p.id);
  for (const t of D.TRIOS) if (t.same ? gFull(t.same) : t.mix.every(gHas)) out.add(t.id);
  return out;
}
const RECIPE = Object.fromEntries([...D.PAIRS, ...D.TRIOS].map(x => [x.id, x]));
const on = (run, id) => run.fx.has(id);
function completes(items, id) { const a = recipesOn(items), b = recipesOn([...items, id]); return [...b].filter(x => !a.has(x)).map(x => RECIPE[x]); }

// ---------- dựng một chặng ----------
function eligible(pool) {
  const n = pool.length, bcp = langInfo().bcp;
  const grpN = Object.values(pool.reduce((m, x) => ((m[x.grp] = (m[x.grp] || 0) + 1), m), {})).filter(c => c >= 4).length;
  const ghepN = pool.filter(buildable).length;
  return Object.keys(D.MODES).filter(m => {
    if (n < D.MODES[m].min) return false;
    if (m === 'nghe') return 'speechSynthesis' in window && !!voiceFor(bcp);
    if (m === 'phan') return grpN >= 2;
    if (m === 'ghep') return ghepN >= 8;
    return true;
  });
}
function buildable(w) { const L2 = [...w.word]; return getLang() === 'en' ? /^[a-z]{3,9}$/i.test(w.word) : L2.length >= 2 && L2.length <= 6 && !/\s/.test(w.word); }

function genStage(run, idx, kind = '') {
  const r = run.rng, fl = run.fl, boss = idx === STAGES - 1 || (fl >= 8 && idx === 2);
  const modes = run.modes.filter(m => m !== run.lastMode || run.modes.length < 2);
  const mode = pickR(r, modes), lay = pickR(r, D.MODES[mode].lay);
  let nR = [r() < 0.5 ? 0 : 1, 1, 1, r() < 0.5 ? 1 : 2, 2, 2][idx];
  if (boss) nR = fl >= 5 ? 3 : r() < 0.35 ? 3 : 2;
  if (fl >= 3 && idx === 0) nR = Math.max(1, nR);
  if (kind === 'calm') nR = Math.max(0, nR - 1);
  if (kind === 'storm') nR = Math.min(3, nR + 1);
  let cand = Object.keys(D.RULES).filter(k => { const R = D.RULES[k]; return (!R.m || R.m.includes(mode)) && (!R.lay || R.lay.includes(lay)) && !(mode === 'nghe' && k === 'rev'); });
  if (fl >= 4 && cand.includes('trap')) cand.push('trap'); // độ cao 4: ô bẫy hay ra gấp đôi
  const rules = [];
  for (const k of shuf(cand, r)) { if (rules.length >= nR) break; if (rules.includes(k) || D.CLASH.some(([a, b]) => (a === k && rules.includes(b)) || (b === k && rules.includes(a)))) continue; rules.push(k); }
  let goals = Object.keys(D.GOALS).filter(g => !D.GOALS[g].m || D.GOALS[g].m.includes(mode));
  if (mode === 'lat') goals = ['clear', 'score', 'speed'];
  if (boss) { const hard = goals.filter(g => ['perfect', 'streak', 'score'].includes(g)); if (hard.length) goals = hard; }
  const goal = pickR(r, goals);
  run.lastMode = mode;
  return { idx, mode, lay, rules, goal, boss, storm: kind === 'storm', calm: kind === 'calm' };
}
function specOf(st, run) {
  const fl = run.fl, tf = fl >= 2 ? 0.9 : 1, single = !D.BOARD.has(st.mode);
  const s = { need: 12, limit: 50e3, target: 0, cap: fl >= 6 ? 2 : 3 };
  if (st.goal === 'clear') { s.need = st.mode === 'lat' ? 8 : 12; s.limit = st.mode === 'lat' ? 60e3 : st.mode === 'noi' ? 55e3 : st.mode === 'ghep' ? 75e3 : 50e3; }
  if (st.goal === 'score') { s.target = Math.round(1500 * (1 + 0.15 * (fl - 1)) * (st.boss ? 1.25 : 1) * (st.storm ? 1.5 : 1)); s.limit = st.mode === 'ghep' ? 65e3 : 45e3; s.need = 0; }
  if (st.goal === 'survive') { s.limit = 60e3; s.need = 0; }
  if (st.goal === 'streak') { s.need = st.boss ? 12 : 10; s.limit = st.mode === 'ghep' ? 80e3 : 60e3; }
  if (st.goal === 'perfect') { s.need = 12; s.limit = st.mode === 'ghep' ? 80e3 : 60e3; s.cap = 2; }
  if (st.goal === 'speed') { s.need = st.mode === 'lat' ? 8 : 12; s.limit = st.mode === 'lat' ? 45e3 : st.mode === 'noi' ? 40e3 : st.mode === 'ghep' ? 60e3 : 36e3; }
  if (st.goal !== 'survive') s.limit *= tf;
  if (hasI(run, 'watch')) s.limit += st.goal === 'survive' ? -8e3 : 8e3;
  if (st.rules.includes('onelife')) s.cap = 1;
  else if (st.goal === 'perfect') s.cap = 2; // “Không sai”: luôn chỉ được sai 1 lần, giáp không cộng thêm
  else { if (on(run, 'armor')) s.cap += 2; s.cap += run.capBonus || 0; }
  s.single = single;
  return s;
}
const goalText = (st, s) => ({ clear: L(`Trả lời đúng ${s.need} ${D.BOARD.has(st.mode) ? 'cặp' : 'câu'}`, `Get ${s.need} right`), score: L(`Đạt ${fmtN(s.target)} điểm`, `Reach ${fmtN(s.target)} points`), survive: L(`Trụ vững ${Math.round(s.limit / 1000)} giây`, `Survive ${Math.round(s.limit / 1000)} s`), streak: L(`Đúng liền ${s.need} câu`, `${s.need} in a row`), perfect: L(`${s.need} câu, sai tối đa 1`, `${s.need} answers, max 1 miss`), speed: L(`Xong ${s.need} ${D.BOARD.has(st.mode) ? 'cặp' : 'câu'} thật nhanh`, `Finish ${s.need} fast`) }[st.goal]);
// máy bay chở khách nhìn ngang, mũi hướng sang phải (mẫu B người dùng chốt); bánh xe ở đáy hình. Mỗi lần vẽ có id gradient riêng.
let planeN = 0;
function plane() {
  const k = 'jlp' + (++planeN);
  return `<svg class="jl-plane" viewBox="-4 -2 166 58" aria-hidden="true"><defs><linearGradient id="${k}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eef3f9"/><stop offset="1" stop-color="#b4c3d6"/></linearGradient><linearGradient id="${k}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a9af5"/><stop offset="1" stop-color="#1c4fae"/></linearGradient><linearGradient id="${k}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4ebf4"/><stop offset="1" stop-color="#7b8ba2"/></linearGradient></defs>`
    + `<path d="M8 22 L2 1.5 Q2 -.5 5 0 L13 1 L37 22 Z" fill="url(#${k}t)"/><text x="9.5" y="16" font-size="9" font-weight="700" font-family="Arial,sans-serif" fill="#fff">A</text>`
    + `<path d="M4 27 Q4 20 16 20 L126 20 Q148 20 158 31 Q150 42 126 42 L16 42 Q6 42 4 36 Z" fill="url(#${k}b)" stroke="#a9b9cd" stroke-width=".8"/>`
    + `<path d="M5 33.6 H154 Q152.5 36.6 149 37 H6 Z" fill="url(#${k}t)"/>`
    + `<path d="M141 24 Q150.5 25.5 155 30 H143.5 Q141.2 27.4 141 24 Z" fill="#1d3557"/><path d="M144 25.2 Q148 26 150.5 27.6" stroke="#9cc6ff" stroke-width=".9" fill="none"/>`
    + `<g fill="none" stroke="#b3c1d3" stroke-width=".8"><rect x="131" y="22.5" width="5.5" height="10" rx="1.6"/><rect x="20" y="22.5" width="5.5" height="10" rx="1.6"/></g>`
    + `<g fill="#3a6aa6">${[34, 42, 50, 58, 66, 74, 82, 90, 98, 106, 114, 122].map(x => `<rect x="${x}" y="25" width="3.6" height="4.4" rx="1.6"/>`).join('')}</g>`
    + `<path d="M3 31 H25 L31 33.4 L2 34.6 Z" fill="#1c4fae"/>`
    + `<path d="M58 35.5 H99 L83 49 H69 Z" fill="url(#${k}e)" stroke="#7b8ba2" stroke-width=".6"/>`
    + `<rect x="64" y="40" width="25" height="8.6" rx="4.3" fill="url(#${k}e)" stroke="#6b7b92" stroke-width=".6"/><rect x="85" y="41.2" width="4" height="6.2" rx="2" fill="#3d4757"/>`
    + `<g class="jl-gear"><path d="M76 42 V49 M134 42 V49" stroke="#4a5160" stroke-width="2"/><circle cx="76" cy="50.2" r="3.6" fill="#222"/><circle cx="76" cy="50.2" r="1.3" fill="#9aa4b2"/><circle cx="134" cy="50.6" r="3.1" fill="#222"/><circle cx="134" cy="50.6" r="1.1" fill="#9aa4b2"/></g></svg>`;
}
// đường bay 6 chặng: chấm đã qua, chặng hiện tại, chặng trùm; máy bay đứng ở chặng `from` rồi bay tới `to`
function pathHtml(from, to = from, done = from) {
  return `<div class="jl-path" data-to="${to}">${Array.from({ length: STAGES }, (_, i) => `<i class="${i < done ? 'done' : ''} ${i === to ? 'cur' : ''} ${i === STAGES - 1 ? 'boss' : ''}"></i>`).join('')}<b class="jl-pl" style="--p:${from / (STAGES - 1)}">${plane()}</b></div>`;
}
function movePlane(scope) { const p = $('.jl-path', scope); if (!p) return; const pl = $('.jl-pl', p), to = +p.dataset.to / (STAGES - 1); requestAnimationFrame(() => requestAnimationFrame(() => pl.style.setProperty('--p', to))); }
// hạt sáng bung ra quanh một phần tử (đúng câu, từ vàng)
function burst(host, el, color = '#7dd87d', n = 8) {
  if (off() || !host || !el) return;
  const hb = host.getBoundingClientRect(), b = el.getBoundingClientRect(), x = b.left + b.width / 2 - hb.left, y = b.top + b.height / 2 - hb.top;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'jl-spark'; p.style.cssText = `left:${x}px;top:${y}px;background:${color}`; host.append(p);
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, r = 34 + Math.random() * 26;
    p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.3)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
  }
}
const lame = () => {}; // Lame được cất đi khi ở JETLAG (người dùng yêu cầu), nên game không gọi phản ứng của Lame
// màn cất cánh / hạ cánh: đường băng, máy bay chạy đà rồi bay lên (hoặc sà xuống)
function runway(host, kind, title, sub) {
  const d = document.createElement('div'); d.className = `jl-runway ${kind}`;
  d.innerHTML = `<div class="jl-sun"></div><div class="jl-sky2"><i></i><i></i><i></i></div><div class="jl-city"></div><div class="jl-strip"><span></span><em></em></div><div class="jl-shd"></div><div class="jl-jet">${plane()}</div><div class="jl-rt"><b>${esc(title)}</b><span>${esc(sub)}</span></div>`;
  host.append(d);
  sfx.fx(kind === 'up' ? 'jl_takeoff' : kind === 'down' ? 'jl_land' : 'jl_turb');
  return sleep(off() ? 500 : kind === 'up' ? 2000 : 1700).then(() => d.remove());
}
const stageLine = st => `${D.MODES[st.mode].ic} ${N(D.MODES[st.mode].n)} · ${D.LAYOUTS[st.lay].ic} ${N(D.LAYOUTS[st.lay].n)}`;
const rulesHtml = st => st.rules.length ? st.rules.map(k => `<span class="jl-rule" title="${esc(N(D.RULES[k].d))}">${D.RULES[k].ic} ${esc(N(D.RULES[k].n))}</span>`).join('') : `<span class="jl-rule dim">${L('Không có luật', 'No rules')}</span>`;

// =====================================================================================
// MÀN CHUẨN BỊ
// =====================================================================================
let root = null, RUN = null;
// quay lại mục này giữa chuyến: gắn lại chuyến đang bay (hoặc vé vừa hạ cánh); đổi ngôn ngữ thì kết thúc chuyến
export function render(el) {
  if (RUN && RUN.lang !== getLang()) { if (!RUN.landed) land(true, RUN, true); RUN = null; }
  if (RUN && RUN.root && (!RUN.landed || RUN.root.querySelector('.jl-land'))) { el.innerHTML = ''; el.append(RUN.root); root = RUN.root; return; }
  RUN = null; el.innerHTML = '<div class="jl-root"></div>'; root = el.firstChild; drawPrep();
}

function drawPrep() {
  const o = db(), lang = getLang(), sel = o.sel, all = sourceList(sel.src, lang), gs = groupsOf(sel.src, lang, all);
  sel.groups = (sel.groups || []).filter(g => gs.some(x => x.id === g));
  const pool = poolOf(sel, lang), enough = pool.length >= MIN_WORDS, today = vnDate();
  const fl = Math.min(o.fl, o.flMax), carryOk = o.locker.includes(o.carry) ? o.carry : '';
  const cnt = g => new Set(all.filter(x => inSel(x, g, sel.src)).map(x => x.ref)).size; // đếm từ, không đếm lặp khi một từ ở hai nhóm
  const F = [['all', L('Tất cả', 'All')], ['weak', L('Hay sai', 'Often wrong')], ['new', L('Mới 7 ngày', 'New (7 days)')], ...(sel.src === 'c' ? [['due', L('Đến hạn', 'Due')]] : [])];
  root.innerHTML = `<div class="jl-prep">
    <div class="jl-hero"><div class="jl-hplane">${plane()}</div><div class="jl-logo">JETLAG</div></div>
    <div class="dim jl-sub">${L('Bay 6 chặng, mỗi chặng một kiểu chơi ngẫu nhiên từ bộ từ của bạn. Chọn đồ sau mỗi chặng, ghép cặp và bộ ba để ra hiệu ứng đặc biệt.', 'Six random stages built from your own words. Pick an item after each stage; pairs and trios unlock special effects.')}</div>
    <div class="qcard jl-box">
      <div class="seg jl-src"><button data-src="w" class="${sel.src === 'w' ? 'on' : ''}">🔠 ${L('Kho từ vựng', 'Vocabulary')}</button><button data-src="c" class="${sel.src === 'c' ? 'on' : ''}">🗂 ${L('Sổ thẻ', 'Cards')}</button></div>
      <div class="jl-lbl">${sel.src === 'c' ? L('Thư mục', 'Folders') : gs.some(g => g.cat) ? L('Mục lớn / nhóm', 'Categories / groups') : L('Nhóm', 'Groups')} <span class="dim">${L('(không chọn = tất cả)', '(none = all)')}</span></div>
      <div class="jl-groups">${gs.length ? gs.map(g => `<label class="jl-g ${g.depth ? 'sub' : ''} ${g.cat ? 'cat' : ''}"><input type="checkbox" value="${esc(g.id)}" ${sel.groups.includes(g.id) ? 'checked' : ''}> <span class="gt">${esc(g.n)}</span> <span class="dim">${cnt(g.id)}</span></label>`).join('') : `<span class="dim">${L('Chưa có nhóm nào', 'No groups yet')}</span>`}</div>
      <div class="jl-lbl">${L('Lọc', 'Filter')}</div>
      <div class="seg jl-filter">${F.map(([k, n]) => `<button data-f="${k}" class="${(sel.filter || 'all') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="jl-count ${enough ? 'ok' : 'bad'}">${L('Bộ từ đã chọn', 'Words selected')}: <b>${pool.length}</b> ${enough ? '✔' : L(`· cần tối thiểu ${MIN_WORDS} từ: chọn thêm nhóm hoặc bỏ bớt bộ lọc`, `· need at least ${MIN_WORDS}: add groups or loosen the filter`)}</div>
    </div>
    <div class="qcard jl-box">
      <div class="jl-row"><span class="jl-lbl">${L('Độ cao', 'Altitude')}</span><select id="jlFl">${Array.from({ length: o.flMax }, (_, i) => i + 1).map(i => `<option value="${i}" ${i === fl ? 'selected' : ''}>FL ${i} · ${esc(N(D.FL[i].n))}</option>`).join('')}</select></div>
      ${o.flMax < D.FL_MAX ? `<div class="dim jl-note">${L(`Bay trọn 6 chặng ở FL ${o.flMax} để mở FL ${o.flMax + 1}.`, `Finish all 6 stages at FL ${o.flMax} to unlock FL ${o.flMax + 1}.`)}</div>` : ''}
      <div class="jl-row"><span class="jl-lbl">${L('Món mang theo', 'Carry-on item')}</span><select id="jlCarry"><option value="">${L('(không mang)', '(none)')}</option>${o.locker.filter(id => D.ITEM[id]).map(id => `<option value="${id}" ${id === carryOk ? 'selected' : ''}>${D.ITEM[id].ic} ${esc(N(D.ITEM[id].n))}</option>`).join('')}</select></div>
      ${o.locker.length ? '' : `<div class="dim jl-note">${L('Tủ đồ trống: hạ cánh xong được cất 1 món vào tủ để mang theo lần sau.', 'Locker is empty: after landing you can store 1 item for next time.')}</div>`}
    </div>
    <div class="jl-go"><button class="btn primary" id="jlGo" ${enough ? '' : 'disabled'}>🛫 ${L('Cất cánh', 'Take off')}</button>
      <button class="btn" id="jlDaily" ${enough ? '' : 'disabled'}>🗓 ${L('Chuyến bay hôm nay', "Today's flight")}</button></div>
    <div class="dim jl-best">🏅 ${L('Kỷ lục', 'Best')}: ${fmtN(o.best)} · 🗓 ${L('Hôm nay', 'Today')}: ${o.daily.d === today ? fmtN(o.daily.best) : '—'}</div>
    <details class="jl-books"><summary>📔 ${L('Sổ nhật ký bay', 'Flight log')} ${o.log.length}/28 · 📜 ${L('Sổ công thức', 'Recipe book')} ${o.recipes.length}/${D.PAIRS.length + D.TRIOS.length}</summary>
      <div class="jl-logs">${Object.entries(D.MODES).flatMap(([m, M]) => M.lay.map(l => { const k = m + '·' + l, got = o.log.includes(k); return `<span class="jl-stamp ${got ? 'got' : ''}" title="${esc(N(M.n) + ' · ' + N(D.LAYOUTS[l].n))}">${got ? M.ic + D.LAYOUTS[l].ic : '?'}</span>`; })).join('')}</div>
      <div class="jl-recs">${[...D.PAIRS, ...D.TRIOS].map(x => { const got = o.recipes.includes(x.id), how = x.a ? x.a.map(i => D.ITEM[i].ic).join(' + ') : x.same ? D.GROUPS[x.same].ic.repeat(3) : x.mix.map(g => D.GROUPS[g].ic).join(' + '); return `<div class="jl-rec ${got ? 'got' : ''}"><b>${got ? x.ic + ' ' + esc(N(x.n)) : '❔ ???'}</b> <span class="dim">${how}${got ? ' · ' + esc(N(x.d)) : ''}</span></div>`; }).join('')}</div>
    </details>
  </div>`;
  const saveSel = patch => { put({ sel: { ...db().sel, ...patch } }); drawPrep(); };
  $$('.jl-src button', root).forEach(b => { b.onclick = () => saveSel({ src: b.dataset.src, groups: [], filter: 'all' }); });
  $$('.jl-filter button', root).forEach(b => { b.onclick = () => saveSel({ filter: b.dataset.f }); });
  $$('.jl-groups input', root).forEach(i => { i.onchange = () => saveSel({ groups: $$('.jl-groups input:checked', root).map(x => x.value) }); });
  $('#jlFl', root).onchange = e => put({ fl: +e.target.value });
  $('#jlCarry', root).onchange = e => put({ carry: e.target.value });
  $('#jlGo', root).onclick = () => start(false);
  $('#jlDaily', root).onclick = () => start(true);
}

// =====================================================================================
// CHUYẾN BAY
// =====================================================================================
function start(daily) {
  if (RUN && RUN.alive) return; // bấm hai lần: không mở chuyến thứ hai
  const o = db(), pool = poolOf(o.sel);
  if (pool.length < MIN_WORDS) { toast(L(`Cần tối thiểu ${MIN_WORDS} từ`, `Need at least ${MIN_WORDS} words`)); return; }
  const fl = Math.min(o.fl, o.flMax), carry = o.locker.includes(o.carry) ? o.carry : '';
  const seed = daily ? hash('jetlag' + vnDate() + fl) : (Math.random() * 2 ** 32) >>> 0;
  RUN = { root, lang: getLang(), alive: true, daily, fl, rng: rngOf(seed), pool, modes: eligible(pool), items: carry ? [carry] : [], fx: new Set(), idx: 0, score: 0, stageScores: [], lastMode: '',
    wrong: new Map(), right: new Set(), res: new Map(), asked: 0, oks: 0, gc: 0, phoenix: false, rewinds: 3, chute: false, soft: false, capBonus: 0, newLog: [], newRec: [], won: false, flight: 'JL-' + String(1000 + Math.floor(Math.random() * 9000)) };
  RUN.fx = recipesOn(RUN.items);
  if (!RUN.modes.length) { toast(L('Bộ từ chưa đủ để chơi', 'Not enough words to play')); RUN = null; return; }

  RUN.next = genStage(RUN, 0);
  flight();
}

async function flight() {
  const run = RUN;
  await runway(run.root, 'up', L('Cất cánh!', 'Take off!'), `✈ ${run.flight} · FL ${run.fl}${run.daily ? ' · 🗓' : ''}`);
  if (!run.alive) return;
  for (run.idx = 0; run.idx < STAGES && run.alive; run.idx++) {
    const st = run.next; let res = await playStage(st);
    if (!run.alive) return;
    if (!res.ok && on(run, 'soft') && !run.soft) { run.soft = true; await banner('🛬', N(RECIPE.soft.n), L('Chơi lại chặng này với luật mới', 'Replaying this stage with new rules')); run.next = genStage(run, run.idx); run.idx--; continue; }
    if (!res.ok && hasI(run, 'chute') && !run.chute && run.idx < STAGES - 1) { run.chute = true; await banner('🪂', L('Bung dù!', 'Parachute!'), L('Trượt chặng nhưng vẫn bay tiếp', 'Stage failed, but the flight goes on')); res = { ...res, ok: true, saved: true }; }
    if (!res.ok) break;
    if (run.idx === STAGES - 1) { run.won = true; break; }
    const nxt = run.idx + 1;
    if (run.idx === 2 || run.idx === 4) run.next = await chooseRoute(nxt); else run.next = genStage(run, nxt);
    if (!run.alive) return;
    await chooseItem(run.next);
    if (!run.alive) return;
  }
  if (run.alive && run.won && on(run, 'blackbox') && run.wrong.size) await playBonus();
  if (!run.alive) return;
  run.root.innerHTML = '';
  await runway(run.root, run.won ? 'down' : 'bump', run.won ? L('Hạ cánh an toàn', 'Smooth landing') : L('Hạ cánh khẩn cấp', 'Emergency landing'), `✈ ${run.flight}`);
  if (run.alive) land();
}

// ---------- chọn tuyến (sau chặng 3 và 5) ----------
function chooseRoute(nxt) {
  const run = RUN, calm = genStage(run, nxt, 'calm'), storm = genStage(run, nxt, 'storm');
  return new Promise(res => {
    run.root.innerHTML = `<div class="jl-mid">${pathHtml(nxt - 1, nxt, nxt)}<div class="jl-h">🗺 ${L('Chọn tuyến bay', 'Choose your route')}</div>
      <div class="jl-routes">${[['calm', '☁️', L('Tuyến êm', 'Calm route'), L('Ít luật hơn', 'Fewer rules'), calm], ['storm', '⛈', L('Tuyến bão', 'Storm route'), L('Thêm luật · điểm x1,5', 'More rules · x1.5 points'), storm]].map(([k, ic, n, d, st]) => `
        <button class="jl-route ${k}" data-k="${k}"><b>${ic} ${n}</b><span class="dim">${d}</span><span>${stageLine(st)}</span><span class="jl-rules">${rulesHtml(st)}</span><span class="dim">${D.GOALS[st.goal].ic} ${esc(goalText(st, specOf(st, run)))}</span></button>`).join('')}</div></div>`;
    movePlane(run.root); sfx.fx('jl_ding');
    let done = false;
    $$('.jl-route', run.root).forEach(b => { b.onclick = () => { if (done) return; done = true; sfx.play('primary'); if (b.dataset.k === 'storm') sfx.fx('jl_turb'); res(b.dataset.k === 'calm' ? calm : storm); }; });
  });
}

// ---------- chọn đồ sau mỗi chặng ----------
function chooseItem(nextSt) {
  const run = RUN, o = db(), n = run.fl >= 7 ? 2 : 3;
  const pool = D.ITEMS.filter(x => x.fl <= o.flMax && !run.items.includes(x.id));
  const weight = x => 1 + (completes(run.items, x.id).length ? 1.6 : 0) + (nextSt.rules.some(k => COUNTER[k] === x.id || (k === 'ice' && x.g === 'fire')) ? 0.8 : 0);
  const offer = [];
  const bag = pool.slice();
  while (offer.length < n && bag.length) { const tot = bag.reduce((s, x) => s + weight(x), 0); let r = Math.random() * tot, i = 0; for (; i < bag.length - 1; i++) { r -= weight(bag[i]); if (r <= 0) break; } offer.push(bag.splice(i, 1)[0]); }
  if (!offer.length) return Promise.resolve();
  return new Promise(res => {
    const full = run.items.length >= 6;
    run.root.innerHTML = `<div class="jl-mid">${pathHtml(Math.max(0, nextSt.idx - 1), nextSt.idx, nextSt.idx)}
      <div class="jl-h">🧳 ${L('Chọn 1 món cho vali', 'Pick 1 item for your bag')} <span class="dim">${run.items.length}/6</span></div>
      <div class="jl-next">${L('Chặng sau', 'Next stage')} ${nextSt.idx + 1}/${STAGES}${nextSt.boss ? ' · 👑 ' + L('TRÙM', 'BOSS') : ''}: ${stageLine(nextSt)} <span class="jl-rules">${rulesHtml(nextSt)}</span> <span class="dim">${D.GOALS[nextSt.goal].ic} ${esc(goalText(nextSt, specOf(nextSt, run)))}</span></div>
      <div class="jl-offer">${offer.map(x => { const c = completes(run.items, x.id), ctr = nextSt.rules.some(k => COUNTER[k] === x.id || (k === 'ice' && x.g === 'fire'));
        return `<button class="jl-item ${c.length ? 'combo' : ''}" data-id="${x.id}"><span class="jl-iic">${x.ic}</span><b>${esc(N(x.n))}</b><span class="jl-ig">${D.GROUPS[x.g].ic} ${esc(N(D.GROUPS[x.g].n))}</span><span class="jl-id">${esc(N(x.d))}</span>${c.length ? `<span class="jl-ic">✨ ${L('Ghép được', 'Completes')}: ${c.map(r => r.ic + ' ' + esc(N(r.n))).join(', ')}</span>` : ''}${ctr ? `<span class="jl-ctr">🛡 ${L('Khắc chế chặng sau', 'Counters next stage')}</span>` : ''}</button>`; }).join('')}</div>
      ${full ? `<div class="dim">${L('Vali đã đầy: chọn món mới rồi bỏ một món cũ.', 'Bag is full: pick one, then drop an old item.')}</div>` : ''}
      <button class="btn jl-skip">${L('Không lấy gì', 'Take nothing')}</button>
      ${bagHtml(run)}</div>`;
    movePlane(run.root);
    $('.jl-skip', run.root).onclick = () => { if (!busy) { busy = true; res(); } };
    let busy = false;
    $$('.jl-item', run.root).forEach(b => { b.onclick = async () => {
      if (busy) return; busy = true; const id = b.dataset.id;
      if (run.items.length >= 6) { const drop = await pickDrop(); if (!drop) { busy = false; return; } run.items = run.items.filter(x => x !== drop); }
      await flyToBag(b, run);
      run.items.push(id); sfx.play('ok');
      const before = run.fx; run.fx = recipesOn(run.items);
      for (const r of run.fx) if (!before.has(r)) await reveal(RECIPE[r]);
      res();
    }; });
  });
}
// món vừa chọn bay vào ô trống của vali
function flyToBag(btn, run) {
  const ic = $('.jl-iic', btn), slot = $$('.jl-mid .jl-slot', run.root)[Math.min(run.items.length, 5)];
  btn.classList.add('picked'); sfx.fx('toss');
  if (off() || !ic || !slot) return sleep(150);
  const a = ic.getBoundingClientRect(), b = slot.getBoundingClientRect(), c = ic.cloneNode(true);
  c.className = 'jl-flyic'; c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(c);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  return new Promise(res => { c.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(1.2) rotate(-12deg)`, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) scale(.55)` }], { duration: 620, easing: 'ease-in-out' }).onfinish = () => { c.remove(); slot.textContent = ic.textContent; slot.classList.remove('vac'); slot.classList.add('pop'); res(); }; });
}
const COUNTER = { dark: 'torch', trap: 'compass', onelife: 'vest', fuel: 'bandage', speed: 'sand', fade: 'camera', shuffle: 'lens', goldw: 'coin', twin: 'lens' };
function pickDrop() {
  const run = RUN;
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'jl-drop';
    d.innerHTML = `<div class="qcard"><b>${L('Bỏ món nào?', 'Drop which item?')}</b><div class="jl-bag">${run.items.map(id => `<button class="jl-slot" data-id="${id}" title="${esc(N(D.ITEM[id].d))}">${D.ITEM[id].ic}<small>${esc(N(D.ITEM[id].n))}</small></button>`).join('')}</div><button class="btn jl-cancel">${L('Thôi', 'Cancel')}</button></div>`;
    run.root.append(d);
    $$('.jl-slot', d).forEach(b => { b.onclick = () => { d.remove(); res(b.dataset.id); }; });
    $('.jl-cancel', d).onclick = () => { d.remove(); res(''); };
  });
}
function bagHtml(run) {
  const fx = [...run.fx].map(id => `<span class="jl-fx" title="${esc(N(RECIPE[id].d))}">${RECIPE[id].ic} ${esc(N(RECIPE[id].n))}</span>`).join('');
  return `<div class="jl-bagw"><div class="jl-bag">${Array.from({ length: 6 }, (_, i) => { const id = run.items[i]; return id ? `<span class="jl-slot" title="${esc(N(D.ITEM[id].n) + ': ' + N(D.ITEM[id].d))}">${D.ITEM[id].ic}</span>` : '<span class="jl-slot vac"></span>'; }).join('')}</div>${fx ? `<div class="jl-fxs">${fx}</div>` : ''}</div>`;
}
// hiệu ứng lộ công thức mới
async function reveal(rec) {
  const run = RUN, trio = !!(rec.same || rec.mix);
  const o = db(); if (!o.recipes.includes(rec.id)) { put({ recipes: [...o.recipes, rec.id] }); run.newRec.push(rec.id); }
  const d = document.createElement('div'); d.className = 'jl-reveal' + (trio ? ' trio' : '');
  d.innerHTML = `<div class="jl-rv"><div class="jl-rvic">${rec.ic}</div><b>${trio ? '✨ ' : ''}${esc(N(rec.n))}</b><span>${esc(N(rec.d))}</span></div>`;
  run.root.append(d);
  sfx.fx(trio ? 'reveal' : 'chime'); lame(trio ? 'cheer' : 'ok');
  if (!off()) d.firstChild.animate([{ transform: 'scale(.3) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'ease-out' });
  if (trio) import('./scenes.js').then(m => m.confetti(d.firstChild, 50)).catch(() => {});
  await sleep(trio ? 1900 : 1300);
  d.remove();
}
function banner(ic, title, sub) {
  const run = RUN, d = document.createElement('div'); d.className = 'jl-reveal';
  d.innerHTML = `<div class="jl-rv"><div class="jl-rvic">${ic}</div><b>${esc(title)}</b><span>${esc(sub)}</span></div>`;
  run.root.append(d); sfx.fx('chime');
  return sleep(1400).then(() => d.remove());
}

// =====================================================================================
// MỘT CHẶNG
// =====================================================================================
function playStage(st, bonus = null) {
  const run = RUN, sp = specOf(st, run), R = new Set(st.rules), lang = getLang(), bcp = langInfo().bcp;
  if (!bonus) { const k = st.mode + '·' + st.lay; const o = db(); if (!o.log.includes(k)) { put({ log: [...o.log, k] }); run.newLog.push(k); } }
  return new Promise(resolve => {
    const S = { time: sp.limit, el: 0, score: 0, errors: 0, streak: 0, best: 0, done: 0, cleanRun: 0, vest: hasI(run, 'vest'), kite: hasI(run, 'kite') ? 1 : 0, balloon: hasI(run, 'balloon') ? 2 : 0, ace: on(run, 'ace') ? 1 : 0,
      freeze: on(run, 'freeze'), frozenUntil: 0, pinNext: false, sniper: false, fast5: 0, mega: false, finished: false, q: null, queue: [], wave: [], waveT: 0, recent: [], notebook: [], skipped: [], shufT: 0, t0: performance.now(), perfectRun: true, boardN: 0 };
    run.root.innerHTML = `<div class="jl-play ${st.boss ? 'boss' : ''} ${st.storm ? 'storm' : ''}">
      <div class="jl-hud"><div class="jl-h1"><b>${bonus ? '📦 ' + L('Chặng thưởng', 'Bonus') : `${L('Chặng', 'Stage')} ${st.idx + 1}/${STAGES}${st.boss ? ' 👑' : ''}`}</b> <span>${stageLine(st)}</span> <button class="jl-x" title="${L('Rời chuyến', 'Leave flight')}">✕</button></div>
        ${bonus ? '' : pathHtml(st.idx, st.idx, st.idx)}
        <div class="jl-rules">${bonus ? '' : rulesHtml(st)}</div>
        <div class="jl-h2"><span class="jl-goal"></span><span class="jl-sc">0</span><span class="jl-stk"></span><span class="jl-hp"></span></div>
        <div class="jl-bar"><i></i></div></div>
      <div class="jl-area lay-${st.lay} mode-${st.mode} ${st.boss ? 'sky-boss' : st.storm ? 'sky-storm' : st.calm ? 'sky-calm' : ''} ${R.has('dark') ? 'sky-night' : ''}"></div>
      <div class="jl-tools"></div>
      ${st.boss ? `<div class="jl-lame">${L('Chặng trùm đây! Bám chắc nhé ✈', 'Boss stage! Hold on tight ✈')}</div>` : ''}
    </div>`;
    const area = $('.jl-area', run.root), bar = $('.jl-bar i', run.root);
    try { $('.jl-hud', run.root).scrollIntoView({ block: 'start', behavior: off() ? 'auto' : 'smooth' }); } catch { /* bỏ qua */ }
    $('.jl-x', run.root).onclick = async () => { if (await ask(L('Rời chuyến bay? Điểm và từ đã ôn vẫn được tính.', 'Leave the flight? Points and reviewed words still count.'))) { S.finished = true; clearTimeout(waveTO); run.score += S.score; run.alive = false; land(true); } };
    // ----- bóng tối -----
    if (R.has('dark')) {
      const mv = e => { const dk = $('.jl-dark', area); if (!dk) return; const b = area.getBoundingClientRect(); dk.style.setProperty('--x', (e.clientX - b.left) + 'px'); dk.style.setProperty('--y', (e.clientY - b.top) + 'px'); };
      area.addEventListener('pointermove', mv); area.addEventListener('pointerdown', mv);
    }
    // ----- công cụ dùng được (diều, bóng bay, phi công) -----
    const tools = () => { const t = $('.jl-tools', run.root); if (!t) return; t.innerHTML = bagHtml(run) + `<div class="jl-acts">${S.kite && !D.BOARD.has(st.mode) ? `<button class="btn jl-a" data-a="kite">🪁 ${L('Đổi câu', 'Swap')}</button>` : ''}${S.balloon && !D.BOARD.has(st.mode) ? `<button class="btn jl-a" data-a="balloon">🎈 ${L('Bỏ qua', 'Skip')} ×${S.balloon}</button>` : ''}${S.ace ? `<button class="btn jl-a" data-a="ace">🧑‍✈️ ${L('Tự trả lời', 'Auto')}</button>` : ''}${run.rewinds < 3 || on(run, 'tmachine') ? (on(run, 'tmachine') ? `<span class="jl-rw">⏪ ×${run.rewinds}</span>` : '') : ''}</div>`;
      $$('.jl-a', t).forEach(b => { b.onclick = () => act(b.dataset.a); }); };
    tools();
    const hud = () => {
      const g = $('.jl-goal', run.root); if (!g) return;
      const prog = st.goal === 'score' ? `${fmtN(S.score)}/${fmtN(sp.target)}` : st.goal === 'survive' ? `${Math.ceil(S.time / 1000)}s` : st.goal === 'streak' ? `${S.streak}/${sp.need}` : `${S.done}/${sp.need}`;
      g.textContent = `${D.GOALS[st.goal].ic} ${prog}`;
      $('.jl-sc', run.root).textContent = '★ ' + fmtN(run.score + S.score);
      const m = mult(false); $('.jl-stk', run.root).textContent = S.streak ? `🔥${S.streak}${m > 1.05 ? ' ×' + (Math.round(m * 10) / 10) : ''}` : '';
      $('.jl-hp', run.root).textContent = bonus ? '' : '❤'.repeat(Math.max(0, sp.cap - S.errors)) + '🖤'.repeat(Math.min(sp.cap, S.errors));
      bar.style.width = Math.max(0, Math.min(100, (S.time / sp.limit) * 100)) + '%';
      bar.classList.toggle('low', S.time < 8000);
    };
    // ----- điểm -----
    function mult(forAnswer = true, q = null, dt = 9e9) {
      let m = R.has('fire') ? (S.streak >= 10 ? 3 : S.streak >= 5 ? 2 : 1) : 1 + 0.03 * Math.min(S.streak, 20);
      if (hasI(run, 'lighter')) m += 0.5;
      if (on(run, 'blaze') && S.streak >= 10) m = Math.max(m, 4);
      if (!forAnswer) return m;
      if (q?.mega) m *= 5; else if (q?.gold) m *= 3;
      const early = S.el < 5000;
      if (early && on(run, 'rush') && dt < 1000) m *= 4; else if (early && hasI(run, 'ghour')) m *= 2; else if (hasI(run, 'fan') && dt < 1000) m *= 1.5;
      if (hasI(run, 'dice')) m *= 0.5 + Math.random() * 2.5;
      if (hasI(run, 'knot') && q?.w && run.right.has(q.w.id)) m *= 1.3;
      if (S.pinNext) { m *= 3; S.pinNext = false; }
      if (S.sniper) m *= 2;
      if (q?.x2) m *= 2;
      if (st.storm) m *= 1.5;
      m *= 1 + 0.1 * (run.fl - 1);
      return m;
    }
    const pop = (txt, cls = '') => { if (off()) return; const p = document.createElement('div'); p.className = 'jl-pop ' + cls; p.textContent = txt; area.append(p); setTimeout(() => p.remove(), 900); };
    const flash = cls => { if (off()) return; area.classList.remove('fl-ok', 'fl-bad', 'fl-soft'); void area.offsetWidth; area.classList.add(cls); };
    // sai: rung khung, chớp đỏ, tim vỡ; soft = được đỡ (tua lại / áo phao)
    function fxWrong(soft) {
      if (soft) { sfx.fx('boing'); flash('fl-soft'); return; }
      sfx.play('wrong'); flash('fl-bad');
      const pl = $('.jl-play', run.root); if (pl && !off()) pl.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,2px)' }, { transform: 'translate(6px,-2px)' }, { transform: 'translate(-3px,1px)' }, { transform: 'none' }], { duration: 280 });
      const hp = $('.jl-hp', run.root); if (hp) { hp.classList.remove('hit'); void hp.offsetWidth; hp.classList.add('hit'); }
    }
    // đúng: chớp xanh, hạt sáng; mốc chuỗi 5 / 10 / 15 / 20 / 30 hiện chữ lớn và tiếng riêng
    const MILES = [5, 10, 15, 20, 30, 40, 50];
    function fxRight(q, el) {
      flash('fl-ok');
      if (q?.gold || q?.mega) { sfx.fx('jl_gold'); burst(area, el || $('.jl-car', area), '#ffd34d', q.mega ? 16 : 10); }
      else burst(area, el, '#7dd87d', 7);
      const lv = MILES.indexOf(S.streak);
      if (lv >= 0) {
        sfx.fx('jl_streak', lv + 1); if (S.streak >= 10) lame('ok');
        if (!off()) { const c = document.createElement('div'); c.className = 'jl-combo lv' + Math.min(lv, 3); c.innerHTML = `🔥 ${S.streak} <small>${L('LIỀN!', 'IN A ROW!')}</small>`; area.append(c); setTimeout(() => c.remove(), 1100); }
        const sk = $('.jl-stk', run.root); if (sk) { sk.classList.remove('boom'); void sk.offsetWidth; sk.classList.add('boom'); }
      }
    }
    let lastSec = 99;
    const note = (w, ok) => { if (!w || bonus === 'x') return; const r = run.res.get(w.id) || { w, ok: 0, bad: 0 }; ok ? r.ok++ : r.bad++; run.res.set(w.id, r); run.asked++; if (ok) run.oks++; if (ok) { if (!run.right.has(w.id) && !run.wrong.has(w.id) && on(run, 'autopilot')) addTime(1000); run.right.add(w.id); } else run.wrong.set(w.id, w); };
    const addTime = ms => { if (st.goal === 'survive') S.time = Math.max(0, S.time - ms); else S.time = Math.min(sp.limit + 30e3, S.time + ms); };
    function good(q, dt = 9e9, base = 100, el = null) {
      S.streak++; S.best = Math.max(S.best, S.streak); S.done++; S.cleanRun++;
      let pts = Math.round(base * mult(true, q, dt));
      if (bonus) pts = 500;
      S.score += pts; pop('+' + fmtN(pts), q?.gold || q?.mega ? 'gold' : '');
      if (q?.w) note(q.w, true); if (q?.w2) note(q.w2, true);
      if ((q?.gold || q?.mega) && on(run, 'treasure')) run.gc++;
      if (hasI(run, 'chili') && S.streak % 3 === 0) addTime(1000);
      if (hasI(run, 'pin') && S.streak % 5 === 0) S.pinNext = true;
      if (on(run, 'sniper') && S.cleanRun >= 8) S.sniper = true;
      if (on(run, 'bolt')) { S.fast5 = dt < 2000 ? S.fast5 + 1 : 0; if (S.fast5 >= 5) { S.fast5 = 0; S.mega = true; } }
      sfx.play('right'); fxRight(q, el); hud(); check();
    }
    // trả về 'rewind' (tua lại: hỏi lại câu này), 'vest' (áo phao đỡ) hoặc false (tính lỗi)
    function bad(q, why = '') {
      if (q?.w) note(q.w, false); // dù được đỡ, từ vẫn ghi là sai để ôn lại
      if (bonus) { sfx.play('wrong'); return false; }
      if (on(run, 'tmachine') && run.rewinds > 0 && q && !why) { run.rewinds--; pop('⏪ ' + L('Tua lại', 'Rewind'), 'info'); fxWrong(true); tools(); return 'rewind'; }
      if (S.vest) { S.vest = false; pop('🦺 ' + L('Áo phao đỡ', 'Vest saved you'), 'info'); fxWrong(true); return 'vest'; }
      S.errors++; S.perfectRun = false; S.cleanRun = 0; S.sniper = false; S.fast5 = 0;
      if (R.has('fuel') && !hasI(run, 'bandage')) { S.time -= 5000; pop('⛽ −5s', 'bad'); }
      if (S.streak > 0) {
        if (hasI(run, 'cracker')) { const p = S.streak * 50; S.score += p; pop('🧨 +' + p, 'gold'); }
        if (on(run, 'gamble') && Math.random() < 0.5) pop('🎲 ' + L('Giữ chuỗi!', 'Streak kept!'), 'info'); else S.streak = 0;
      }
      if (q?.w && hasI(run, 'notebook')) S.notebook.push({ w: q.w, at: S.done + 3 });
      fxWrong(false);
      hud();
      if (S.errors >= sp.cap) { end(false, why || 'cap'); return false; }
      return false;
    }
    function check() {
      if (S.finished) return;
      const g = st.goal;
      if (bonus) { if (S.done >= bonus.length) end(true); return; }
      if ((g === 'clear' || g === 'speed' || g === 'perfect') && S.done >= sp.need) end(true);
      else if (g === 'score' && S.score >= sp.target) end(true);
      else if (g === 'streak' && S.streak >= sp.need) end(true);
    }
    function end(ok, why = '') {
      if (S.finished) return; S.finished = true; cancelAnimationFrame(raf); clearTimeout(waveTO);
      let gain = S.score;
      if (ok && !bonus) { const left = st.goal === 'survive' ? 0 : Math.max(0, S.time); gain += Math.round(left / 1000) * 20; if (S.errors === 0 && hasI(run, 'scope')) gain = Math.round(gain * 1.4); }
      if (on(run, 'autopilot')) run.capBonus = ok && S.errors === 0 ? 1 : 0;
      run.score += gain; run.stageScores.push(gain);
      if (!run.alive) return;
      if (ok) { sfx.play('reward'); sfx.fx('plane'); lame(st.boss || bonus ? 'cheer' : 'ok'); } else { sfx.play('bad'); sfx.fx('jl_turb'); lame('bad'); }
      area.innerHTML = `<div class="jl-end ${ok ? 'ok' : 'bad'}"><div class="jl-endic">${ok ? '🛬' : '💥'}</div><b>${ok ? (bonus ? L('Xong chặng thưởng!', 'Bonus done!') : L('Qua chặng!', 'Stage cleared!')) : L('Trượt chặng', 'Stage failed')}</b>
        <span>+${fmtN(gain)} ★ ${!ok ? '· ' + ({ cap: L('hết lượt sai', 'too many mistakes'), time: L('hết giờ', 'out of time'), overflow: L('dồn quá nhiều', 'queue overflow'), late: L('trễ câu', 'too slow') }[why] || '') : S.errors === 0 && !bonus ? '· ✨ ' + L('Hoàn hảo', 'Flawless') : ''}</span></div>`;
      if (ok && !off()) { import('./scenes.js').then(m => m.confetti(area.firstChild, 28)).catch(() => {}); area.insertAdjacentHTML('beforeend', '<div class="jl-flyby">' + plane() + '</div>'); }
      setTimeout(() => resolve({ ok, gain }), ok ? 1300 : 1700);
    }
    // ----- hành động của đồ -----
    function act(a) {
      if (S.finished) return;
      if (a === 'kite' && S.kite) { S.kite = 0; sfx.play('tap'); nextQ(true); }
      if (a === 'balloon' && S.balloon && S.q) { S.balloon--; if (on(run, 'tailwind')) S.skipped.push({ w: S.q.w, at: S.done + 4 }); pop('🎈', 'info'); nextQ(true); }
      if (a === 'ace' && S.ace) { S.ace = 0; if (BOARDQ) BOARDQ.auto(); else if (S.q) { const q = S.q; S.q = null; if (st.lay === 'wave') S.wave.shift(); good(q); if (!S.finished) nextQ(); } }
      tools();
    }

    // ===================== CÂU HỎI TỪNG CÂU =====================
    const pool = run.pool;
    const bins = st.mode === 'phan' ? pickBins() : null;
    function pickBins() { const by = {}; for (const w of run.pool) (by[w.grp] = by[w.grp] || []).push(w); const ok = Object.entries(by).filter(([, l]) => l.length >= 4); return shuf(ok).slice(0, ok.length >= 3 && Math.random() < 0.5 ? 3 : 2).map(([g, l]) => ({ g, n: l[0].gl, l })); }
    let bonusI = 0;
    function drawWord(filter = null) {
      if (bonus) return bonus[bonusI++ % bonus.length];
      const due = [...S.notebook, ...S.skipped].find(x => x.at <= S.done && (!filter || filter(x.w)));
      if (due) { S.notebook = S.notebook.filter(x => x !== due); const sk = S.skipped.includes(due); S.skipped = S.skipped.filter(x => x !== due); return sk ? { ...due.w, _x2: true } : due.w; }
      let list = filter ? pool.filter(filter) : pool;
      const fresh = list.filter(w => !S.recent.includes(w.id)); if (fresh.length >= 4) list = fresh;
      const wt = w => 1 + (w.weak ? 1.5 : 0) + (run.wrong.has(w.id) ? 2 : 0) + (run.res.has(w.id) ? 0 : 0.5);
      const tot = list.reduce((s, w) => s + wt(w), 0); let r = Math.random() * tot;
      for (const w of list) { r -= wt(w); if (r <= 0) { S.recent = [w.id, ...S.recent].slice(0, 8); return w; } }
      return list[0];
    }
    const goldChance = () => (on(run, 'king') ? 0.25 : 0) || (R.has('goldw') ? 0.2 : 0) + (hasI(run, 'coin') ? 0.1 : 0);
    const W = (w, big = false) => `<span lang="${bcp}" class="${big ? 'jl-w' : ''}">${esc(w.word)}</span>`;
    function makeQ() {
      const m = st.mode, trap = R.has('trap'), rev = R.has('rev');
      const w = drawWord(m === 'ghep' ? buildable : m === 'phan' ? (x => bins.some(b => b.g === x.grp)) : null);
      const q = { w, kind: m, gold: false, mega: false, ice: 0, x2: !!w._x2 };
      if (S.mega) { q.mega = true; S.mega = false; } else if (Math.random() < goldChance()) q.gold = true;
      if (R.has('ice') && Math.random() < 0.22) q.ice = run.items.some(id => D.ITEM[id].g === 'fire') ? 0 : 2;
      if (m === 'chon' || m === 'nghe') {
        const key = m === 'chon' && rev ? 'word' : 'mean';
        if (m === 'chon' && R.has('twin')) {
          const w2 = drawWord(x => x.id !== w.id && normK(x.mean) !== normK(w.mean)); q.w2 = w2;
          const ds = others(w, 2, key, trap, pool.filter(x => x.id !== w2.id && normK(x.mean) !== normK(w2.mean)));
          q.prompt = `${W(w, true)} <span class="dim">+</span> ${W(w2, true)}`; q.need = 2;
          q.opts = shuf([{ t: w[key], ok: true, w }, { t: w2[key], ok: true, w: w2 }, ...ds.map(d => ({ t: d.x[key], trap: d.trap }))]);
        } else {
          const ds = others(w, 3, key, trap, pool);
          q.prompt = m === 'nghe' ? `<button class="jl-say">🔊</button>` : key === 'word' ? `<span class="jl-m">${esc(w.mean)}</span>` : W(w, true);
          q.opts = shuf([{ t: w[key], ok: true }, ...ds.map(d => ({ t: d.x[key], trap: d.trap }))]);
          q.optLang = key === 'word';
        }
      } else if (m === 'ds') {
        const truth = Math.random() < 0.5, o = truth ? null : others(w, 1, 'mean', trap, pool)[0];
        q.truth = truth || !o; const mean = q.truth ? w.mean : o.x.mean;
        q.prompt = rev ? `<span class="jl-m">${esc(mean)}</span> <span class="jl-eq">=</span> ${W(w, true)}` : `${W(w, true)} <span class="jl-eq">=</span> <span class="jl-m">${esc(mean)}</span>`;
        q.opts = [{ t: '✅ ' + L('Cho qua', 'Pass'), ok: q.truth, sys: true }, { t: '⛔ ' + L('Chặn', 'Stop'), ok: !q.truth, sys: true }];
      } else if (m === 'kela') {
        const ws = [w, ...others(w, 3, 'mean', false, pool).map(d => d.x)], j = Math.floor(Math.random() * ws.length), liar = ws[j];
        const fake = others(liar, 1, 'mean', trap, pool.filter(x => !ws.includes(x)))[0]?.x || ws[(j + 1) % ws.length];
        q.prompt = `<span class="jl-m">🕵 ${L('Tìm cặp bị ghép sai', 'Find the wrong pair')}</span>`;
        q.opts = ws.map((x, i) => ({ html: rev ? `<span class="jl-m">${esc(cut(i === j ? fake.mean : x.mean, 30))}</span> = ${W(x)}` : `${W(x)} = <span class="jl-m">${esc(cut(i === j ? fake.mean : x.mean, 30))}</span>`, ok: i === j, w: x }));
        q.w = liar;
      } else if (m === 'phan') {
        q.prompt = W(w, true);
        q.opts = bins.map(b => ({ t: (w.src === 'c' ? '📇 ' : '🔖 ') + b.n, ok: b.g === w.grp, sys: true }));
      } else if (m === 'ghep') {
        const chars = getLang() === 'en' ? [...w.word.toLowerCase()] : [...w.word];
        const extraN = Math.min(9, chars.length + 3) - chars.length, extra = [];
        const src = trap ? others(w, 6, 'word', true, pool).map(d => d.x) : shuf(pool).slice(0, 12);
        for (const x of src) for (const c of (getLang() === 'en' ? [...x.word.toLowerCase()] : [...x.word])) { if (extra.length >= extraN) break; if (!/\s/.test(c)) extra.push(c); }
        while (extra.length < extraN) extra.push(getLang() === 'en' ? 'etaoinsr'[Math.floor(Math.random() * 8)] : '的');
        q.seq = chars; q.pos = 0; q.clean = true;
        q.prompt = `<span class="jl-m">${esc(w.mean)}</span>${w.pron ? '' : ''}`;
        q.opts = shuf([...chars.map(c => ({ t: c, ch: true })), ...extra.map(c => ({ t: c, ch: true }))]);
        q.optLang = true;
      }
      return q;
    }
    // ----- thời hạn mỗi câu (băng chuyền / rơi) -----
    const progress = () => Math.min(1, st.goal === 'score' ? S.score / Math.max(1, sp.target) : st.goal === 'survive' ? S.el / sp.limit : S.done / Math.max(1, sp.need));
    const speedF = () => (R.has('speed') ? 1 + 0.7 * progress() : 1) * (hasI(run, 'sand') ? 1 / 1.2 : 1);
    const qTime = q => { let t = (st.mode === 'ghep' ? 9000 : st.mode === 'kela' ? 7000 : 5200) * (run.fl >= 2 ? 0.9 : 1) / speedF(); if (q.gold || q.mega) t *= 0.6; return t; };

    function renderQ(q) {
      if (!q) return;
      const lay = st.lay;
      area.querySelector('.jl-q')?.remove();
      const box = document.createElement('div'); box.className = 'jl-q';
      const carrier = `<div class="jl-car qtext ${q.gold ? 'gold' : ''} ${q.mega ? 'mega' : ''} ${q.ice === 2 ? 'ice' : ''} ${R.has('fade') ? 'fade' : ''}">${q.prompt}${q.need === 2 ? `<span class="dim jl-tw">${L('chọn cả 2 nghĩa', 'pick both meanings')}</span>` : ''}</div>`;
      const opt = (o, i) => `<button class="jl-opt qopt ${o.trap && (hasI(run, 'compass') || on(run, 'eagle')) ? 'trapmark' : ''} ${o.ch ? 'ch' : ''} ${o.sys ? 'sys' : ''}" data-i="${i}" ${o.optLang ? `lang="${bcp}"` : ''}>${o.html || (q.optLang && !o.sys ? `<span lang="${bcp}">${esc(o.t)}</span>` : esc(cut(o.t)))}</button>`;
      box.innerHTML = (lay === 'wave' ? `<div class="jl-waveq"></div>` : '') + carrier + `<div class="jl-opts n${q.opts.length}">${q.opts.map(opt).join('')}</div>`;
      area.append(box);
      const car = $('.jl-car', box), opts = $('.jl-opts', box);
      // hiệu ứng mắt: gạch một đáp án sai
      if ((hasI(run, 'lens') || on(run, 'eagle')) && q.opts.length >= 4 && !q.seq) { const wrongs = $$('.jl-opt', opts).filter(b => !q.opts[+b.dataset.i].ok); const k = on(run, 'eagle') ? wrongs.find(b => q.opts[+b.dataset.i].trap) || wrongs[0] : wrongs[0]; k?.classList.add(on(run, 'eagle') ? 'crossed' : 'dimmed'); }
      // cách xuất hiện
      q.t0 = performance.now(); q.dl = 0;
      if (lay === 'belt' || lay === 'fall') { q.dl = qTime(q); car.style.animationDuration = q.dl + 'ms'; car.classList.add(lay === 'belt' ? 'mv-belt' : 'mv-fall'); }
      if (lay === 'fall') car.style.setProperty('--fall', Math.max(0, opts.offsetTop - car.offsetTop - car.offsetHeight - 8) + 'px'); // rơi tới sát hàng đáp án, không đè lên
      if (lay === 'ring') { opts.classList.add('ring'); const n = q.opts.length; $$('.jl-opt', opts).forEach((b, i) => { b.style.setProperty('--a', (i * 360 / n) + 'deg'); }); opts.style.animationDuration = (14 / speedF()) + 's'; }
      if (lay === 'float') { opts.classList.add('float'); $$('.jl-opt', opts).forEach((b, i) => { b.style.left = ((i % 2 ? 52 : 3) + Math.random() * 4) + '%'; b.style.top = (4 + Math.floor(i / 2) * 46 + Math.random() * 10) + '%'; b.style.setProperty('--dx', (Math.random() * 24 - 12) + 'px'); b.style.setProperty('--dy', (Math.random() * 24 - 12) + 'px'); b.style.animationDuration = (2.6 + Math.random() * 2) / speedF() + 's'; }); }
      if (q.kind === 'nghe') { const sayIt = () => say(q.w.word, bcp, 0.9); /* không tự đọc: chỉ đọc khi bấm loa */ $('.jl-say', box).onclick = e => { e.stopPropagation(); sayIt(); }; }
      if ((q.gold || q.mega) && !q.dl) q.goldUntil = performance.now() + 3200;
      $$('.jl-opt', opts).forEach(b => { b.onclick = () => answer(q, +b.dataset.i, b); });
      if (lay === 'wave') paintWave();
    }
    function answer(q, i, btn) {
      if (S.finished || q !== S.q) return;
      const o = q.opts[i], dt = performance.now() - q.t0;
      if (q.seq) { // ghép chữ: nhặt đúng thứ tự
        if (btn.disabled) return;
        if (o.t === q.seq[q.pos]) { btn.disabled = true; btn.classList.add('used'); q.pos++; const car = $('.jl-car', area); car.querySelector('.jl-built')?.remove(); car.insertAdjacentHTML('beforeend', `<div class="jl-built" lang="${bcp}">${esc(q.seq.slice(0, q.pos).join(''))}</div>`); sfx.play('tap');
          if (q.pos >= q.seq.length) { if (q.clean && hasI(run, 'ruler')) addTime(1000); finishQ(q, true, dt, btn); } }
        else { q.clean = false; btn.classList.add('no'); setTimeout(() => btn.classList.remove('no'), 300); if (!bad(q)) { /* tiếp tục ghép */ } }
        return;
      }
      if (q.need === 2) { // song sinh: chọn cả hai nghĩa
        if (btn.classList.contains('yes')) return;
        if (o.ok) { btn.classList.add('yes'); q.got = (q.got || 0) + 1; if (q.got >= 2) finishQ(q, true, dt, btn); }
        else { btn.classList.add('no'); if (!bad(q) && !S.finished) { S.q = null; if (st.lay === 'wave') S.wave.shift(); setTimeout(() => { if (!S.finished) nextQ(); }, 420); } }
        return;
      }
      if (o.ok) finishQ(q, true, dt, btn);
      else {
        btn.classList.add('no'); $$('.jl-opt', area).find(b => q.opts[+b.dataset.i].ok)?.classList.add('yes');
        const forgiven = bad(q);
        if (S.finished) return;
        if (forgiven === 'rewind') { setTimeout(() => { if (!S.finished && S.q === q) { S.q = reshuffle(q); renderQ(S.q); } }, 450); return; }
        if (on(run, 'photo')) { S.q = null; setTimeout(() => { if (S.finished) return; S.q = reshuffle(q); renderQ(S.q); }, 1000); return; }
        S.q = null; if (st.lay === 'wave') S.wave.shift(); setTimeout(() => { if (!S.finished) nextQ(); }, 420);
      }
    }
    const reshuffle = q => ({ ...q, opts: q.seq ? q.opts : shuf(q.opts), t0: performance.now(), got: 0 });
    function finishQ(q, ok, dt, btn = null) {
      if (q.ice === 2) { q.ice = 1; pop('🧊💥', 'info'); sfx.fx('jl_ice'); burst(area, $('.jl-car', area), '#bfe8ff', 12); S.q = reshuffle(q); renderQ(S.q); return; }
      S.q = null;
      if (st.lay === 'wave') S.wave.shift();
      good(q, dt, q.need === 2 ? 160 : q.kind === 'ghep' ? 150 : 100, btn);
      if (!S.finished) setTimeout(() => { if (!S.finished) nextQ(); }, 160);
    }
    function nextQ(skip = false) {
      if (S.finished) return;
      if (st.lay === 'wave') { if (skip) S.wave.shift(); if (!S.wave.length) S.wave.push(makeQ()); S.q = S.wave[0]; renderQ(S.q); return; }
      S.q = makeQ(); renderQ(S.q);
    }
    let waveTO = 0;
    function paintWave() { const w = $('.jl-waveq', area); if (!w) return; w.innerHTML = S.wave.slice(1).map(x => `<span class="jl-wq qtext">${x.kind === 'nghe' ? '🔊' : x.kind === 'kela' ? '🕵' : x.w ? `<span lang="${bcp}">${esc(cut(x.w.word, 8))}</span>` : '?'}</span>`).join('') + (S.wave.length >= 4 ? `<span class="jl-wwarn">⚠</span>` : ''); }
    function waveTick() {
      if (!S.finished && !area.offsetParent) { waveTO = setTimeout(waveTick, 500); return; }
      if (S.finished) return;
      if (S.wave.length >= 5) { S.wave.splice(1, 1); if (!bad(null, 'overflow')) pop('🌊 ' + L('Dồn quá!', 'Overflow!'), 'bad'); }
      else S.wave.push(makeQ());
      paintWave();
      if (!S.finished) waveTO = setTimeout(waveTick, 2600 / speedF() * (run.fl >= 2 ? 0.9 : 1));
    }

    // ===================== CHƠI TRÊN BÀN: NỐI, LẬT NHỚ =====================
    let BOARDQ = null, BRING = () => {};
    function board() {
      const m = st.mode, nPair = m === 'noi' ? 6 : 8, ws = [];
      while (ws.length < nPair) { const w = drawWord(x => !ws.some(y => y.id === x.id || normK(y.mean) === normK(x.mean))); if (!w || ws.includes(w)) break; ws.push(w); }
      S.boardN++;
      const tiles = [...ws.map(w => ({ w, side: 'w' })), ...ws.map(w => ({ w, side: 'm' }))];
      const golds = new Set(ws.filter(() => Math.random() < goldChance()).map(w => w.id));
      let order = m === 'noi' && st.lay === 'grid' ? [...shuf(tiles.filter(t => t.side === 'w')), ...shuf(tiles.filter(t => t.side === 'm'))] : shuf(tiles);
      area.querySelector('.jl-board')?.remove();
      const bd = document.createElement('div'); bd.className = `jl-board ${m} b-${st.lay}`;
      const tileH = t => `<span class="jl-face">${t.side === 'w' ? `<span lang="${bcp}" class="qtext">${esc(t.w.word)}</span>` : `<span class="jl-u">${esc(cut(t.w.mean, 26))}</span>`}</span>`;
      const tileB = (t, i) => `<button class="jl-tile ${t.side} ${golds.has(t.w.id) ? 'gold' : ''} ${m === 'lat' ? 'down' : ''} ${R.has('fade') && t.side === 'w' ? 'fade' : ''}" data-i="${i}">${tileH(t)}</button>`;
      if (st.lay === 'ring') { // vòng xoay: một vòng ô quay quanh, phần còn lại đứng yên ở giữa
        const spin = m === 'noi' ? order.map((t, i) => (t.side === 'w' ? i : -1)).filter(i => i >= 0) : order.map((_, i) => i).slice(0, 10);
        const mid = order.map((_, i) => i).filter(i => !spin.includes(i));
        bd.innerHTML = `<div class="jl-spin">${spin.map(i => tileB(order[i], i)).join('')}</div><div class="jl-center">${mid.map(i => tileB(order[i], i)).join('')}</div>`;
      } else bd.innerHTML = order.map(tileB).join('');
      area.append(bd);
      const els = $$('.jl-tile', bd);
      if (st.lay === 'ring') { bd.classList.add('ring'); BRING = () => $$('.jl-spin .jl-tile', bd).forEach((b, k, a) => b.style.setProperty('--a', (k * 360 / a.length) + 'deg')); BRING(); $('.jl-spin', bd).style.animationDuration = (22 / speedF()) + 's'; }
      if (st.lay === 'float') { const cols = els.length > 12 ? 4 : 3, rows = Math.ceil(els.length / cols), cw = 100 / cols, rh = 100 / rows; shuf(els).forEach((b, k) => { const c = k % cols, r = Math.floor(k / cols); b.style.width = (cw - 6) + '%'; b.style.left = (c * cw + 1 + Math.random() * 4) + '%'; b.style.top = (r * rh + 1 + Math.random() * Math.max(0, rh - 16)) + '%'; }); }
      if (st.lay === 'float') els.forEach(b => { b.style.setProperty('--dx', (Math.random() * 16 - 8) + 'px'); b.style.setProperty('--dy', (Math.random() * 16 - 8) + 'px'); b.style.animationDuration = (2.8 + Math.random() * 2) / speedF() + 's'; });
      let sel = null, busy = false, left = ws.length, t0 = performance.now();
      const matched = (a, b) => {
        a.classList.add('gone'); b.classList.add('gone'); left--;
        const t = order[+a.dataset.i], q = { w: t.w, gold: golds.has(t.w.id) };
        if (hasI(run, 'ruler') && m === 'noi' && clean) addTime(1000);
        clean = true; good(q, performance.now() - t0, 100, b); t0 = performance.now();
        if (!S.finished && left <= 0) setTimeout(() => { if (!S.finished) board(); }, 350);
      };
      let clean = true;
      if (m === 'lat') { // lật nhớ: lật ngửa thoáng đầu ván nếu có máy ảnh
        const peek = on(run, 'photo') ? 2000 : hasI(run, 'camera') ? 1000 : 0;
        if (peek) { busy = true; els.forEach(b => b.classList.remove('down')); setTimeout(() => { els.forEach(b => b.classList.add('down')); busy = false; }, peek); }
      }
      els.forEach(b => { b.onclick = () => {
        if (S.finished || busy || b.classList.contains('gone')) return;
        if (m === 'lat') {
          if (!b.classList.contains('down')) return;
          b.classList.remove('down'); sfx.play('tap'); if (!off()) b.animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: 180 });
          if (!sel) { sel = b; return; }
          const A = order[+sel.dataset.i], B = order[+b.dataset.i], s0 = sel; sel = null;
          if (A.w.id === B.w.id && A.side !== B.side) { setTimeout(() => matched(s0, b), 250); }
          else { busy = true; setTimeout(() => { s0.classList.add('down'); b.classList.add('down'); busy = false; }, 750); }
          return;
        }
        if (!sel) { sel = b; b.classList.add('sel'); return; }
        if (sel === b) { b.classList.remove('sel'); sel = null; return; }
        const A = order[+sel.dataset.i], B = order[+b.dataset.i];
        if (A.side === B.side) { sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
        const s0 = sel; sel = null; s0.classList.remove('sel');
        if (A.w.id === B.w.id) matched(s0, b);
        else { clean = false; s0.classList.add('no'); b.classList.add('no'); setTimeout(() => { s0.classList.remove('no'); b.classList.remove('no'); }, 350); bad({ w: A.side === 'w' ? A.w : B.w }); }
      }; });
      BOARDQ = { auto() { const rest = els.filter(x => !x.classList.contains('gone')); const a = rest[0]; if (!a) return; const pa = order[+a.dataset.i]; const b = rest.find(x => x !== a && order[+x.dataset.i].w.id === pa.w.id); if (b) { a.classList.remove('down'); b.classList.remove('down'); matched(a, b); } },
        shuffle() { if (busy) return; const rest = els.filter(x => !x.classList.contains('gone')); if (st.lay === 'float') { const pos = shuf(rest.map(x => [x.style.left, x.style.top])); rest.forEach((x, i) => { x.style.left = pos[i][0]; x.style.top = pos[i][1]; }); } else shuf(rest).forEach(x => x.parentElement.append(x)); BRING(); if (!off()) bd.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 260 }); sfx.fx('rip'); } };
    }

    // ===================== VÒNG LẶP =====================
    let raf = 0, last = performance.now();
    function loop(now) {
      if (S.finished) return;
      // rời tab giữa chặng (quá 1,5 giây): kết thúc và vẫn lưu kết quả; quay lại ngay thì chơi tiếp
      if (!run.root.isConnected || !run.alive) { S.goneAt = S.goneAt || now; if (!run.alive || now - S.goneAt > 1500) { S.finished = true; clearTimeout(waveTO); run.score += S.score; land(true, run, true); return; } last = now; raf = requestAnimationFrame(loop); return; }
      S.goneAt = 0;
      const dt = Math.min(100, now - last); last = now;
      if (!area.offsetParent) { raf = requestAnimationFrame(loop); return; } // đang xem mục khác: dừng đồng hồ
      if (now >= S.frozenUntil) { S.time -= dt; S.el += dt; }
      if (S.freeze && S.time < 3000 && st.goal !== 'survive') { S.freeze = false; S.frozenUntil = now + 3000; pop('🧊 ' + L('Ngưng đọng', 'Freeze'), 'info'); sfx.fx('jl_ice'); area.classList.add('frozen'); setTimeout(() => area.classList.remove('frozen'), 3000); }
      const sec = Math.ceil(S.time / 1000);
      if (sec !== lastSec) { lastSec = sec; if (sec <= 5 && sec > 0 && st.goal !== 'survive' && now >= S.frozenUntil) sfx.fx('jl_tick'); }
      if (S.time <= 0) {
        if (on(run, 'phoenix') && !run.phoenix && S.streak >= 15 && st.goal !== 'survive') { run.phoenix = true; S.time = 15000; pop('🐦‍🔥 ' + L('Phượng hoàng!', 'Phoenix!'), 'gold'); sfx.fx('reveal'); burst(area, area, '#ff8f3a', 18); }
        else { if (st.goal === 'survive' || bonus) end(true); else end(false, 'time'); return; }
      }
      // thời hạn mỗi câu
      const q = S.q;
      if (q && q.dl && now - q.t0 > q.dl) { S.q = null; const car = $('.jl-car', area); car?.classList.add('miss'); bad(q, 'late'); setTimeout(() => { if (!S.finished) nextQ(); }, 300); }
      if (q && q.goldUntil && now > q.goldUntil) { q.gold = q.mega = false; q.goldUntil = 0; $('.jl-car', area)?.classList.remove('gold', 'mega'); }
      if (R.has('shuffle') && now - S.shufT > 5000) { S.shufT = now; shuffleNow(); }
      if (Math.floor(S.el / 250) !== Math.floor((S.el - dt) / 250)) hud();
      raf = requestAnimationFrame(loop);
    }
    // Xáo trộn: đổi chỗ đáp án (Trôi thì đổi vị trí đang trôi; Vòng xoay thì đổi góc)
    function shuffleNow() {
      if (BOARDQ) { BOARDQ.shuffle(); return; }
      const o = $('.jl-opts', area); if (!o) return;
      const bs = $$('.jl-opt', o);
      if (o.classList.contains('float') || o.classList.contains('ring')) { const pos = shuf(bs.map(b => [b.style.left, b.style.top, b.style.getPropertyValue('--a')])); bs.forEach((b, i) => { b.style.left = pos[i][0]; b.style.top = pos[i][1]; b.style.setProperty('--a', pos[i][2]); }); }
      else shuf(bs).forEach(b => o.append(b));
      if (!off()) o.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260 });
      sfx.fx('rip');
    }
    // ----- bắt đầu: màn giới thiệu chặng -----
    (async () => {
      area.innerHTML = `<div class="jl-intro"><div class="jl-ib">${bonus ? '📦 ' + L('Hộp đen: ôn lại từ đã sai', 'Black box: missed words') : stageLine(st)}</div><div class="jl-rules">${bonus ? '' : rulesHtml(st)}</div><div class="jl-ig2">${D.GOALS[st.goal].ic} ${esc(bonus ? L(`${bonus.length} từ · mỗi từ đúng +500`, `${bonus.length} words · +500 each`) : goalText(st, sp))}</div><div class="jl-cd"></div></div>`;
      hud();
      if (st.boss) { const w = document.createElement('div'); w.className = 'jl-warn'; w.textContent = '⚠ ' + L('CHẶNG TRÙM', 'BOSS STAGE') + ' ⚠'; $('.jl-intro', area)?.prepend(w); sfx.fx('jl_alarm'); lame('rank'); await sleep(off() ? 300 : 1100); }
      else { sfx.fx('jl_ding'); await sleep(off() ? 150 : 500); }
      // đang đếm mà rời tab: chờ tối đa 1,5 giây cho người chơi quay lại, quá thì kết thúc và lưu kết quả
      const stay = async () => { for (let t = 0; run.alive && !run.root.isConnected && t < 1500; t += 100) await sleep(100); if (run.alive && !run.root.isConnected) { S.finished = true; land(true, run, true); } return run.alive && !S.finished; };
      for (const n of [3, 2, 1, 0]) {
        if (!await stay()) return;
        const c = $('.jl-cd', area); if (c) { c.textContent = n || L('BAY!', 'GO!'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); }
        sfx.fx('jl_beep', !n); await sleep(off() ? 200 : n ? 600 : 420);
      }
      if (!await stay()) return;
      area.innerHTML = '';
      if (R.has('dark')) { const dk = document.createElement('div'); dk.className = 'jl-dark'; dk.style.setProperty('--r', (hasI(run, 'torch') ? 150 : 78) + 'px'); dk.style.setProperty('--x', '50%'); dk.style.setProperty('--y', '40%'); area.append(dk); }
      S.t0 = performance.now(); last = performance.now();
      if (D.BOARD.has(st.mode)) board();
      else if (st.lay === 'wave') { S.wave = [makeQ(), makeQ()]; S.q = S.wave[0]; renderQ(S.q); waveTO = setTimeout(waveTick, 2600); }
      else nextQ();
      raf = requestAnimationFrame(loop);
    })();
  });
}

async function playBonus() {
  const run = RUN, words = [...run.wrong.values()].slice(0, 15);
  await banner('📦', N(RECIPE.blackbox.n), L('Chặng thưởng: ôn lại từ đã sai', 'Bonus stage: your missed words'));
  const st = { idx: STAGES, mode: 'chon', lay: 'grid', rules: [], goal: 'clear', boss: false };
  await playStage(st, words);
}

// =====================================================================================
// HẠ CÁNH
// =====================================================================================
// silent: rời game giữa chừng (đổi tab) thì chỉ lưu kết quả, không vẽ vé
function land(quit = false, run = RUN, silent = false) {
  if (!run || run.landed) return; run.landed = true; run.alive = false;
  const o = db(), today = vnDate();
  // ghi kết quả vào từ: Kho từ vựng đếm đúng / sai; Sổ thẻ đánh dấu câu yếu khi sai
  recordWords([...run.res.values()].map(r => ({ w: r.w, ok: !r.bad }))); // Kho và Sổ thẻ: đếm đúng / sai, lần gặp gần nhất (dùng chung với bài kiểm tra)
  if (run.asked >= 5) try { tracker.test(Math.round(100 * run.oks / run.asked)); } catch { /* bỏ qua */ }
  // xu (có trần mỗi ngày)
  let coins = Math.floor(run.score / 450) + run.gc;
  if (hasI(run, 'wallet')) coins = Math.round(coins * 1.2);
  if (on(run, 'king')) coins *= 2;
  const cd = o.coins.d === today ? o.coins.n : 0, give = Math.max(0, Math.min(coins, COIN_DAY - cd));
  if (give) bus.emit('jlcoins', give);
  const seat = [...D.SEATS].reverse().find(s => run.score >= s[0]);
  const newBest = run.score > o.best, dBest = run.daily && run.score > (o.daily.d === today ? o.daily.best : 0);
  const flUp = run.won && run.fl >= o.flMax && o.flMax < D.FL_MAX;
  put({ best: Math.max(o.best, run.score), coins: { d: today, n: cd + give }, runs: o.runs + 1, ...(run.daily ? { daily: { d: today, best: Math.max(run.score, o.daily.d === today ? o.daily.best : 0) } } : {}), ...(flUp ? { flMax: o.flMax + 1, fl: o.flMax + 1 } : {}) });
  const wrongs = [...run.wrong.values()].slice(0, 8), pct = run.asked ? Math.round(100 * run.oks / run.asked) : 0, bcp = langInfo().bcp;
  if (silent || !run.root?.isConnected) { if (RUN === run) RUN = null; return; }
  if (give) lame('coin');
  run.root.innerHTML = `<div class="jl-land">
    <div class="jl-ticket"><div class="jl-stamp2 ${run.won ? 'ok' : 'bad'}">${run.won ? 'LANDED' : quit ? 'LEFT' : 'DIVERTED'}</div><div class="jl-th">✈ ${run.flight} ${run.won ? L('ĐÃ HẠ CÁNH', 'HAS LANDED') : quit ? L('ĐÃ RỜI CHUYẾN', 'LEFT THE FLIGHT') : L('HẠ CÁNH KHẨN CẤP', 'EMERGENCY LANDING')} · FL ${run.fl}${run.daily ? ' · 🗓' : ''}</div>
      <div class="jl-tr"><span>${L('Tổng điểm', 'Score')}</span><b>${fmtN(run.score)}${newBest ? ' 🏅 ' + L('Kỷ lục mới!', 'New best!') : dBest ? ' 🗓 ' + L('Kỷ lục hôm nay!', "Today's best!") : ''}</b></div>
      <div class="jl-tr"><span>${L('Hạng ghế', 'Seat')}</span><b>${seat[1]} ${seat[2]}</b></div>
      <div class="jl-tr"><span>${L('Chặng', 'Stages')}</span><b>${run.won ? STAGES : Math.min(run.idx, STAGES)}/${STAGES}${run.won ? ' ✔' : ''}</b></div>
      <div class="jl-tr"><span>${L('Ôn được', 'Reviewed')}</span><b>${run.asked} ${L('lượt từ', 'answers')} · ${L('đúng', 'right')} ${pct}%</b></div>
      ${wrongs.length ? `<div class="jl-tr"><span>${L('Hay sai', 'Missed')}</span><b class="jl-wr">${wrongs.map(w => `<span lang="${bcp}" class="qtext" title="${esc(w.mean)}">${esc(w.word)}</span>`).join(' · ')}</b></div>` : ''}
      ${run.newRec.length ? `<div class="jl-tr"><span>${L('Công thức mới', 'New recipes')}</span><b>${run.newRec.map(id => RECIPE[id].ic + ' ' + esc(N(RECIPE[id].n))).join(', ')}</b></div>` : ''}
      ${run.newLog.length ? `<div class="jl-tr"><span>📔 ${L('Nhật ký bay', 'Flight log')}</span><b>+${run.newLog.length} ${L('dấu mới', 'new stamps')}</b></div>` : ''}
      ${flUp ? `<div class="jl-tr"><span>⬆ ${L('Độ cao', 'Altitude')}</span><b>${L('Mở', 'Unlocked')} FL ${o.flMax + 1}: ${esc(N(D.FL[o.flMax + 1].n))}</b></div>` : ''}
      <div class="jl-tr"><span>🪙 ${L('Xu', 'Coins')}</span><b>+${give}${give < coins ? ' · ' + L('đã chạm trần hôm nay', 'daily cap reached') : ''}</b></div>
    </div>
    ${run.items.length ? `<div class="qcard jl-box"><b>🗄 ${L('Cất 1 món vào tủ đồ để mang theo lần sau', 'Store 1 item in your locker for next time')}</b><div class="jl-bag">${run.items.map(id => `<button class="jl-slot ${o.locker.includes(id) ? 'have' : ''}" data-id="${id}" title="${esc(N(D.ITEM[id].d))}">${D.ITEM[id].ic}<small>${esc(N(D.ITEM[id].n))}</small></button>`).join('')}</div><div class="dim jl-note">${L('Tủ giữ tối đa 6 món.', 'The locker holds up to 6 items.')}</div></div>` : ''}
    <div class="jl-go"><button class="btn primary" id="jlAgain">🛫 ${L('Bay tiếp', 'Fly again')}</button><button class="btn" id="jlHome">🏠 ${L('Về màn chuẩn bị', 'Back')}</button></div>
  </div>`;
  if (newBest || run.won) import('./scenes.js').then(m => m.confetti($('.jl-ticket', run.root), 40)).catch(() => {});
  sfx.play(run.won ? 'unlock' : 'ok'); sfx.fx('tear');
  if (!off()) { $('.jl-ticket', run.root).animate([{ transform: 'translateY(60px) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.3,1.1)' }); setTimeout(() => sfx.fx('medal_fall'), 900); }
  // cất đúng 1 món mỗi lần hạ cánh: bấm món khác thì đổi món vừa cất
  const lock0 = o.locker.slice(); let picked = '';
  $$('.jl-land .jl-slot', run.root).forEach(b => { b.onclick = () => {
    const id = b.dataset.id; if (id === picked) return;
    let locker = db().locker.filter(x => x !== id && !(x === picked && !lock0.includes(picked)));
    locker = [id, ...locker].slice(0, 6); picked = id; put({ locker, carry: id }); sfx.fx('toss');
    $$('.jl-land .jl-slot', run.root).forEach(x => { x.classList.toggle('have', locker.includes(x.dataset.id)); x.classList.toggle('pick', x === b); });
    toast(L('Đã cất vào tủ đồ và chọn mang theo lần sau', 'Stored, and set as your next carry-on'));
  }; });
  const r0 = run.root;
  $('#jlAgain', r0).onclick = () => { root = r0; RUN = null; start(run.daily); };
  $('#jlHome', r0).onclick = () => { root = r0; RUN = null; drawPrep(); };
}

