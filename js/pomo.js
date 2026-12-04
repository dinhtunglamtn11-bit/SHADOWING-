// Pomodoro (mục trong Hồ sơ): chọn nền + thời lượng, bấm Bắt đầu là vào toàn màn hình đếm ngược.
// Cảnh lớn dần qua 5 chặng, mỗi nền một kiểu đồng hồ riêng (pomo-art.js, nạp khi cần). Hết giờ: tiếng hộp nhạc.
// 3 nền đầu có sẵn, 17 nền còn lại mua ở cửa hàng trang trí của Passport (pass-sh13.js, id 'sh-po-' + k).
import { $, bus, toast, vnDate } from './util.js';
import { POMO } from './pomo-data.js';
import * as pass from './passport.js';
import * as sfx from './sfx.js';
import * as RR from './pomo-rare.js';

const KEY = 'pomo:v1', LENS = [15, 25, 45, 60];
let S = load();
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) return { th: +o.th || 0, len: LENS.includes(+o.len) ? +o.len : 25, amb: !!o.amb, n: +o.n || 0, min: +o.min || 0, d: o.d || '', dn: +o.dn || 0, coins: +o.coins || 0, rare: o.rare && typeof o.rare === 'object' ? o.rare : {} }; } catch { /* bỏ qua */ } return { th: 0, len: 25, amb: false, n: 0, min: 0, d: '', dn: 0, coins: 0, rare: {} }; }
// xu mỗi phiên: phiên càng dài thì mỗi phút càng đáng giá (2 xu/phút + phần tăng theo bình phương thời lượng),
// và mỗi phiên đã xong trong ngày cộng thêm 10% cho phiên sau (tối đa +50%)
const doneToday = () => (S.d === vnDate() ? S.dn : 0);
const boost = k => 1 + Math.min(k, 5) * 0.1;
export const coinsFor = (len, k = doneToday()) => Math.round((2 * len + len * len / 30) * boost(k));
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ } }

let A = null; // pomo-art.js
const art = () => (A ? Promise.resolve(A) : import('./pomo-art.js').then(m => (A = m)));
const idOf = i => 'sh-po-' + POMO[i].k;
const owns = i => !POMO[i].price || (pass.ownedIds?.() || []).includes(idOf(i));
const fmt = sec => { sec = Math.max(0, Math.ceil(sec)); return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; };
const quiet = () => sfx.muted?.(); // tắt toàn bộ âm thanh: bỏ âm nền và tiếng chuông chặng (tiếng báo hết giờ vẫn kêu)

// ---------- ảnh nhỏ của từng nền (chặng 5, không đồng hồ): vẽ dần từng cái để khỏi giật ----------
const THUMB = new Map();
export async function thumb(i) {
  if (THUMB.has(i)) return THUMB.get(i);
  const m = await art(), c = document.createElement('canvas'); c.width = m.W; c.height = m.H;
  m.use(c); m.resetFx(); m.frame(i, 4, 3, 0, null, 1); m.resetFx();
  THUMB.set(i, c); return c;
}
const copy = (src, cv) => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(src, 0, 0, cv.width, cv.height); };

// ---------- trang trong Hồ sơ ----------
let host = null, prevT = 0, prevTh = -1, prevSt = 0, prevTime = 0;
export function panel(el) {
  host = el; if (!el) return;
  const i = S.th, own = owns(i);
  el.innerHTML = `<div class="pm">
    <div class="pm-prev"><canvas id="pmPrev" width="240" height="150"></canvas></div>
    <div class="pm-tip dim" id="pmTip"></div>
    <div class="pm-ctl"><div class="seg pm-len">${LENS.map(m => `<button data-pmlen="${m}" class="${S.len === m ? 'on' : ''}">${m}′<small class="pm-c">🪙${coinsFor(m)}</small></button>`).join('')}</div>${doneToday() ? `<span class="pm-bonus">🔥 ×${boost(doneToday()).toFixed(1)}</span>` : ''}
      <button class="btn${S.amb ? ' on' : ''}" data-pmamb>${S.amb ? '🔊' : '🔈'} Âm nền</button></div>
    ${own ? '<button class="btn primary pm-go" data-pmgo>▶ Bắt đầu</button>' : `<button class="btn pm-go pm-buy" data-pmshop>🔒 <span>Mua ở cửa hàng</span> · 🪙 ${POMO[i].price}</button>`}
    <h3>Nền</h3>
    <div class="pm-grid">${POMO.map((p, j) => `<button class="pm-th${j === i ? ' on' : ''}${owns(j) ? '' : ' lock'}" data-pmth="${j}"><canvas width="120" height="75"></canvas><span class="pm-nm">${p.vi}</span>${owns(j) ? '' : `<small>🔒 🪙 ${p.price}</small>`}</button>`).join('')}</div>
    <button class="btn pm-bookbtn${book ? ' on' : ''}" data-pmbook>📖 <span>Sổ vật hiếm</span> <b>${RR.ALL.filter(x => S.rare[x.id]).length}/${RR.ALL.length}</b></button>
    ${book ? bookHtml() : ''}
    <div class="pm-sum dim">🍅 ${S.n} · ⏱ ${S.min}′ · 🪙 ${S.coins}</div>
  </div>`;
  art().then(m => { const tip = $('#pmTip', el); if (tip) tip.textContent = m.THEMES[S.th].tip; });
  const cvs = [...el.querySelectorAll('.pm-th canvas')];
  const next = j => { if (j >= cvs.length || !cvs[j].isConnected) return; thumb(j).then(c => { copy(c, cvs[j]); setTimeout(() => next(j + 1), THUMB.size > j + 1 ? 0 : 30); }); };
  next(0);
  if (book) paintBook(el);
  startPrev();
}
function startPrev() {
  clearInterval(prevT);
  let last = performance.now(), t0 = last;
  prevT = setInterval(() => {
    const cv = host && $('#pmPrev', host);
    if (!cv || !cv.isConnected) { clearInterval(prevT); return; }
    if (document.hidden || run || !cv.offsetParent) return; // trang khác đang mở / app ẩn: không vẽ
    art().then(m => {
      const now = performance.now(), dt = Math.min(.2, (now - last) / 1000); last = now;
      if (prevTh !== S.th) { prevTh = S.th; m.resetFx(); t0 = now; }
      const t = (now - t0) / 1000, st = prevSt = Math.floor(t / 3) % 5; // xem trước: mỗi 3 giây sang một chặng
      prevTime = t; m.use(cv); m.frame(S.th, st, t, dt, fmt(S.len * 60), st / 5);
    });
  }, 100);
}
function redraw() { if (host?.isConnected) panel(host); }

document.addEventListener('click', e => {
  if (!host || !host.contains(e.target)) return;
  const b = e.target.closest('button');
  if (!b) { const cv = e.target.closest('#pmPrev'); if (cv && A) { A.AU(); const [x, y] = xy(e, cv); A.tap(S.th, x, y, prevTime, prevSt); } return; }
  const d = b.dataset;
  if (d.pmlen) { S.len = +d.pmlen; save(); redraw(); return; }
  if (d.pmbook !== undefined) { book = !book; redraw(); if (book) setTimeout(() => $('.pm-book', host)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); return; }
  if (d.pmamb !== undefined) { S.amb = !S.amb; save(); redraw(); return; }
  if (d.pmth) { S.th = +d.pmth; save(); redraw(); return; }
  if (d.pmshop !== undefined) { pass.shopAt?.('Nền Pomodoro'); return; }
  if (d.pmgo !== undefined) start();
});

// từ cửa hàng: “Dùng ở Pomodoro”
export function useTheme(id) {
  const i = POMO.findIndex(p => "sh-po-" + p.k === id); if (i < 0) return;
  S.th = i; save(); bus.emit('nav', 'quest'); bus.emit('quest-tab', 'pomo');
}

// ---------- phiên đếm ngược toàn màn hình ----------
let run = null, loopT = 0, lock = null, idleT = 0, armT = 0;
function ov() {
  let o = $('#pmFs'); if (o) return o;
  o = document.createElement('div'); o.id = 'pmFs'; o.className = 'pm-fs'; o.hidden = true;
  o.innerHTML = '<canvas width="240" height="150"></canvas><div class="pm-won" hidden></div><div class="pm-catch" hidden></div><div class="pm-bar"><button type="button" data-pmp title="Tạm dừng">⏸</button><button type="button" data-pmx title="Thoát">✕</button></div>';
  document.body.append(o);
  const wake = () => { o.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => o.classList.add('idle'), 2500); };
  o.addEventListener('pointermove', wake); o.addEventListener('pointerdown', wake);
  o.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b?.dataset.pmp !== undefined) { e.stopPropagation(); if (run.done) again(); else pause(); return; }
    if (b?.dataset.pmx !== undefined) { e.stopPropagation(); quit(b); return; }
    const cv = e.target.closest('canvas'); if (cv && run && A) { A.AU(); const [x, y] = xy(e, cv); if (run.rare && RR.hit(run.rare, x, y)) { catchRare(); return; } A.tap(run.th, x, y, performance.now() / 1000, run.stage); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && run && !run.paused) getLock(); });
  return o;
}
function xy(e, cv) { // canvas co giãn kiểu “contain”: bỏ phần viền đen hai bên
  const b = cv.getBoundingClientRect(), k = Math.min(b.width / 240, b.height / 150), w = 240 * k, h = 150 * k;
  return [(e.clientX - b.left - (b.width - w) / 2) / w * 240, (e.clientY - b.top - (b.height - h) / 2) / h * 150];
}
const getLock = () => navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {}); // giữ màn hình sáng khi đang đếm
const dropLock = () => { lock?.release?.().catch(() => {}); lock = null; };
const elapsed = () => (run.paused ? run.pausedAt : performance.now()) - run.t0 - run.off;

async function start() {
  if (!owns(S.th)) return;
  const m = await art(); m.AU();
  run = { th: S.th, len: S.len * 60, t0: performance.now(), off: 0, paused: false, pausedAt: 0, done: false, stage: 0, last: performance.now(), amb: 0, rare: null, nextRare: performance.now() / 1000 + 90 + Math.random() * 150 };
  m.resetFx();
  const o = ov(); o.hidden = false; o.classList.remove('idle'); $('.pm-won', o).hidden = true; bar();
  document.body.classList.add('pm-on');
  try { await o.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape').catch(() => {}); } catch { /* trình duyệt không cho toàn màn hình: vẫn phủ kín cửa sổ */ }
  getLock();
  clearInterval(loopT); loopT = setInterval(tick, 50); tick();
}
function tick() {
  if (!run || !A) return;
  const now = performance.now(), dt = Math.min(.2, (now - run.last) / 1000), t = now / 1000; run.last = now;
  const sec = elapsed() / 1000, p = Math.min(1, sec / run.len);
  if (!run.done && sec >= run.len) finish();
  const st = Math.min(4, Math.floor(p * 5));
  if (st > run.stage) { run.stage = st; if (!quiet()) [523, 659, 784, 1046].forEach((f, i) => A.tone(f, .5, .04, 'sine', i * .09)); }
  if (S.amb && !run.paused && !run.done && !quiet() && t > run.amb) { A.amb(run.th, run.stage); run.amb = t + 1.8 + Math.random() * 3; }
  A.use($('#pmFs canvas'));
  const blink = run.done && (t % 1) < .35, paused = run.paused && (t % 1.2) < .4;
  A.frame(run.th, run.stage, t, run.paused ? 0 : dt, blink || paused ? null : fmt(run.len - sec), p);
  rareTick(t, dt);
}
function finish() {
  run.done = true; A.ENDS[1][1](); // hộp nhạc
  const len = Math.round(run.len / 60), coins = coinsFor(len), today = vnDate();
  S.dn = (S.d === today ? S.dn : 0) + 1; S.d = today;
  S.n++; S.min += len; S.coins += coins; save(); dropLock(); bar();
  bus.emit('pomocoins', coins);
  const won = $('#pmFs .pm-won'); if (won) { won.textContent = `+${coins} 🪙`; won.hidden = false; }
  toast(`🍅 +1 · ${len}′ · +${coins} 🪙`, 3500);
}
function pause() {
  if (run.paused) { run.off += performance.now() - run.pausedAt; run.paused = false; getLock(); }
  else { run.paused = true; run.pausedAt = performance.now(); dropLock(); }
  bar();
}
function again() { run = { ...run, t0: performance.now(), off: 0, paused: false, done: false, stage: 0, rare: null, nextRare: performance.now() / 1000 + 90 + Math.random() * 150 }; A.resetFx(); getLock(); bar(); const w = $("#pmFs .pm-won"); if (w) w.hidden = true; }
function bar() {
  const o = $('#pmFs'); if (!o || !run) return;
  const p = $('[data-pmp]', o); p.textContent = run.done ? '↺' : run.paused ? '▶' : '⏸';
  p.title = run.done ? 'Làm lại' : run.paused ? 'Tiếp tục' : 'Tạm dừng';
  o.classList.toggle('done', run.done);
}
function quit(b) {
  if (!run.done && !b.classList.contains('arm')) { // đang đếm: bấm hai lần mới thoát, tránh lỡ tay
    b.classList.add('arm'); b.textContent = '✕?'; clearTimeout(armT);
    armT = setTimeout(() => { b.classList.remove('arm'); b.textContent = '✕'; }, 3000); return;
  }
  clearTimeout(armT); b.classList.remove('arm'); b.textContent = '✕';
  clearInterval(loopT); run = null; dropLock();
  const o = $('#pmFs'); o.hidden = true; document.body.classList.remove('pm-on');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  try { screen.orientation?.unlock?.(); } catch { /* bỏ qua */ }
  redraw();
}

// ---------- vật hiếm ----------
let book = false, catchT = 0;
function rareTick(t, dt) {
  if (run.done) { run.rare = null; return; }
  if (run.paused) { run.nextRare += dt; if (run.rare && !run.rare.caught) run.rare.t0 += dt; } // tạm dừng: vật đứng yên, không hiện vật mới
  else if (!run.rare && t >= run.nextRare) {
    run.rare = RR.spawn(run.th, t);
    if (run.rare && !quiet()) [1568, 2093].forEach((f, i) => A.tone(f, .6, .022, 'sine', i * .14)); // tiếng leng keng nhỏ báo có vật hiếm
  }
  if (!run.rare) return;
  if (!RR.draw($('#pmFs canvas').getContext('2d'), run.rare, t)) { run.rare = null; run.nextRare = t + 180 + Math.random() * 240; } // vật sau: 3–7 phút nữa
}
function catchRare() {
  const o = run.rare, it = o.it, c = RR.TIER[it.tier].coins, first = !S.rare[it.id];
  o.caught = performance.now() / 1000; o.cx = o.x; o.cy = o.y;
  S.rare[it.id] = (S.rare[it.id] || 0) + 1; S.coins += c; save();
  bus.emit('pomocoins', c);
  if (!quiet()) ({ N: [1046, 1318], R: [1046, 1318, 1568], SR: [1046, 1318, 1568, 2093, 2637] })[it.tier].forEach((f, i) => A.tone(f, .5, .045, 'triangle', i * .08));
  const el = $('#pmFs .pm-catch'); if (!el) return;
  el.innerHTML = `${first ? '<b class="pm-new">✦</b> ' : ''}<span class="pm-tier t-${it.tier}">${it.tier}</span> <span>${it.vi}</span> · +${c} 🪙`;
  el.hidden = true; void el.offsetWidth; el.hidden = false; // chạy lại hiệu ứng hiện
  clearTimeout(catchT); catchT = setTimeout(() => { el.hidden = true; }, 3200);
}
function bookHtml() {
  return `<div class="pm-book">${RR.RARE.map((list, i) => `<div class="pm-bk"><div class="pm-bkh"><span>${POMO[i].vi}</span><small>${list.filter(x => S.rare[x.id]).length}/${list.length}</small></div>
    <div class="pm-bkrow">${list.map(x => { const n = S.rare[x.id] || 0; return `<div class="pm-cell${n ? '' : ' no'}"><canvas data-rid="${x.id}" width="44" height="34"></canvas><span class="pm-tier t-${x.tier}">${x.tier}</span>${n ? `<span class="pm-cn">${x.vi}</span>` : '<span class="pm-cn">???</span>'}${n > 1 ? `<small>×${n}</small>` : ''}</div>`; }).join('')}</div></div>`).join('')}</div>`;
}
function paintBook(el) {
  el.querySelectorAll('.pm-book canvas[data-rid]').forEach(cv => {
    const it = RR.ALL.find(x => x.id === cv.dataset.rid); if (!it) return;
    const [w, h] = RR.size(it), gw = w / it.sc, gh = h / it.sc, px = Math.max(1, Math.floor(Math.min(40 / gw, 30 / gh))), k = px / it.sc;
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    RR.paint(g, it, Math.round((cv.width - gw * px) / 2), Math.round((cv.height - gh * px) / 2), { k, shadow: S.rare[it.id] ? null : '#3a3550' });
  });
}
