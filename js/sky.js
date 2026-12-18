// Vật thể lạ trên trời: đếm thời gian dùng app thật, gieo mỗi 15 phút, cho vật bay ngang, lưu và đồng bộ sổ.
// Đồng bộ ở prefs/sky_<năm>, chỉ ghi khi bắt, bán, ghép (bóng đen của món lỡ đi kèm lần ghi sau).
import * as store from './store.js';
import * as sfx from './sfx.js';
import * as planes from './planes.js';
import * as ap from './ap.js';
import * as D from './sky-data.js';
import { plan } from './sky-paths.js';
import { paint, FRAMES, W } from './sky-art.js';
import { bus, vnDate, deviceId, esc } from './util.js';
import { uiLang } from './i18n.js';

const KEY = 'sky:v1', RUN = 'sky:run', NEW = 'sky:new';
const FIRST_YEAR = 2026;
const t = (vi, en) => (uiLang === 'vi' ? vi : en);
const readLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; } };
const writeLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bỏ qua */ } };

let S = null;
const state = () => (S ||= D.merge(readLS(KEY, D.blank()), null));
export const reset = () => { S = null; };
export const view = () => D.view(state());
export const coins = () => D.coinsOf(state());
export const missed = k => !!state().miss[k];
export const newKinds = () => readLS(NEW, []);
export function markSeen(k) { const l = newKinds(); if (l.includes(k)) writeLS(NEW, l.filter(x => x !== k)); }
export const count = () => Object.keys(view().owned).length;

// ---------- đồng bộ ----------
function save() { S = D.merge(readLS(KEY, D.blank()), state()); writeLS(KEY, S); } // gộp với bản đã lưu: tab khác vừa ghi thì không bị đè mất
const yearOf = id => id.slice(0, 4);
export function push() { // ghi phần của từng năm; miss và giờ dùng đi theo năm hiện tại
  const s = state(), now = vnDate().slice(0, 4), docs = {};
  const doc = y => (docs[y] ||= { got: {}, made: {}, sold: {} });
  for (const f of ['got', 'made', 'sold']) for (const [id, v] of Object.entries(s[f])) doc(yearOf(id))[f][id] = v;
  Object.assign(doc(now), { miss: s.miss, act: s.act });
  // chỉ ghi năm nào có gì mới so với bản trong kho
  for (const [y, body] of Object.entries(docs)) {
    const have = store.get('prefs', 'sky_' + y) || {};
    if (Object.entries(body).some(([f, m]) => Object.keys(m).some(k => have[f]?.[k] === undefined || (f === 'act' && m[k] > have[f][k])))) store.put('prefs', 'sky_' + y, body);
  }
}
export function pull(doc) { // gộp một bản từ kho / từ mạng vào máy này
  if (!doc) return false;
  const before = JSON.stringify(state()), next = D.merge(state(), doc);
  if (JSON.stringify(next) === before) return false;
  S = next; save(); bus.emit('skychange'); return true;
}
function pullAll() { for (let y = FIRST_YEAR; y <= +vnDate().slice(0, 4); y++) pull(store.get('prefs', 'sky_' + y)); }
function commit() {
  const r = run(), d = vnDate();
  if (r.sec) state().act[d + '|' + deviceId()] = r.sec;
  save(); push(); store.flushPush(); bus.emit('skychange');
}

// ---------- bắt, lỡ, bán, ghép ----------
export function catchIt(hit, now = Date.now()) {
  const s = state(); if (s.got[hit.id]) return false;
  const fresh = !view().seen.has(hit.k);
  s.got[hit.id] = [hit.k, hit.s, now];
  if (fresh) writeLS(NEW, [...newKinds().filter(k => k !== hit.k), hit.k]);
  commit(); return { fresh };
}
export function miss(hit) { if (!state().got[hit.id]) { state().miss[hit.k] = 1; save(); bus.emit('skychange'); } }
// chỉ bán được bản thừa: bản cao sao nhất của mỗi món luôn ở lại
export function sell(ids, now = Date.now()) {
  const extra = new Map(Object.values(view().owned).flatMap(l => D.spares(l)).map(c => [c.id, c]));
  let sum = 0;
  for (const id of ids) { const c = extra.get(id); if (c && !state().sold[id]) { state().sold[id] = now; sum += D.priceOf(c.k, c.s); extra.delete(id); } }
  if (sum) commit();
  return sum;
}
export const spareList = () => Object.values(view().owned).flatMap(l => D.spares(l));
export function fuse(k, s, now = Date.now()) {
  const list = view().owned[k] || [];
  if (!D.fusable(list, s)) return false;
  const from = list.filter(c => c.s === s).slice(-3).map(c => c.id);
  state().made[`${vnDate(now)}-f${now.toString(36)}`] = [k, s + 1, now, ...from];
  commit(); return true;
}

// ---------- thời gian dùng app thật và lượt gieo ----------
let R = null;
const run = () => { R ||= readLS(RUN, null); const d = vnDate(); if (!R || R.d !== d) R = { d, sec: 0, n: null, q: [] }; return R; };
let lastInput = 0;
const playing = () => [...document.querySelectorAll('video, audio')].some(m => !m.paused && !m.ended);
const seed = () => readLS('passport:v1', {}).since || store.get('prefs', 'passport')?.since || '';
// bước thời gian (giây): cộng giờ dùng, qua mốc 15 phút thì gieo
export function step(sec, using) {
  const r = run(), d = r.d, me = d + '|' + deviceId();
  if (using) r.sec += sec;
  const others = Object.entries(state().act).reduce((n, [k, v]) => n + (k !== me && k.startsWith(d + '|') ? v : 0), 0);
  const n = Math.floor((r.sec + others) / D.SLOT_SEC);
  if (r.n === null) r.n = n; // vừa mở app: không gieo bù
  else if (n > r.n) {
    r.n = n; // nhảy nhiều mốc (vừa đồng bộ từ máy kia) thì chỉ xét mốc mới nhất
    const hit = using && D.roll(seed(), d, n);
    if (hit && !state().got[hit.id]) r.q = [...r.q, hit].slice(-3);
  }
  writeLS(RUN, r);
  return r;
}

// đang bận thì chưa thả: làm bài, gõ chữ, xem video, hộp thoại, khinh khí cầu, máy bay giấy…
function blocked() {
  if (planes.busy()) return true;
  const b = document.body;
  if (b.dataset.view === 'review' || ['dictmode', 'speakmode', 'cueedit', 'segmode', 'lookup', 'vx-on', 'port-trip'].some(c => b.classList.contains(c))) return true;
  return [...document.querySelectorAll('.sheet, #msQuit, .qcard, .pp-quiz')].some(e => e.getClientRects().length);
}
export const busy = () => !!document.querySelector('.pplane, .cph-balloon, .sky-fly') || blocked();

// ---------- vật bay ----------
let flying = null, nextAt = 0;
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DURATION = 8000; // ngắn nhất; đường dài và món hiếm bay lâu hơn (xem durationOf)
const done = hit => { const r = run(); r.q = r.q.filter(x => x.id !== hit.id); writeLS(RUN, r); };
// các đốm sáng đi đúng đường của vật, trễ dần nên thành vệt đuôi
function trail(path, w, h, duration = DURATION) {
  return Array.from({ length: 14 }, (_, i) => {
    const d = document.createElement('i'), size = Math.max(3, 10 - i * 0.55);
    d.className = 'sky-trail'; d.style.cssText = `width:${size}px;height:${size}px;margin:${h / 2 - size / 2}px 0 0 ${w / 2 - size / 2}px;opacity:${0.9 - i * 0.055}`;
    document.body.append(d);
    d.animate(path.map(f => ({ transform: f.transform.replace(/ rotate\(.*$/, '') })), { duration, delay: 90 + i * 55, easing: 'linear', fill: 'both' });
    return d;
  });
}
// bay theo đàn: hai ba bóng nhỏ bay sau vật chính theo đúng đường đó, chỉ để ngắm (không chạm được)
function flock(path, duration, hit, rtl, w, h) {
  const n = 2 + (D.hash('mates' + hit.id) % 2), mw = Math.round(w * 0.42), mh = Math.round(h * 0.42);
  return Array.from({ length: n }, (_, i) => {
    const c = document.createElement('canvas'); c.width = W; c.className = 'sky-mate'; c.setAttribute('aria-hidden', 'true');
    paint(c, hit.k, 0, { flip: rtl });
    const back = (rtl ? 1 : -1) * (30 + i * 22), up = [-34, 30, -6][i];
    c.style.cssText = `width:${mw}px;height:${mh}px;margin:${(h - mh) / 2 + up}px 0 0 ${(w - mw) / 2 + back}px`;
    document.body.append(c);
    const a = c.animate(path, { duration, delay: 260 * (i + 1), easing: 'linear', fill: 'both' });
    a.onfinish = () => c.remove();
    return c;
  });
}
export function fly(hit) {
  const it = D.BY_ID[hit.k];
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sky-fly t' + it.tier; b.dataset.nosfx = ''; b.title = t('Vật thể lạ: chạm để bắt', 'Strange object: tap to catch'); b.setAttribute('aria-label', b.title);
  const cv = document.createElement('canvas'); cv.width = W; b.append(cv);
  document.body.append(b);
  const w = b.offsetWidth || 128, h = b.offsetHeight || 96, top = 70 + (D.hash('y' + hit.id) % 1000) / 1000 * Math.max(0, innerHeight * 0.55 - 70);
  // lộ trình và kiểu bay chọn theo mã lần xuất hiện; đang đọc toàn màn hình thì đi sát mép cho ít che chữ
  const still = off(), pl = still ? null : plan(hit, { W: innerWidth, H: innerHeight, w, h, reading: document.body.classList.contains('sp-reading') });
  const rtl = pl ? pl.rtl : D.hash('side' + hit.id) % 2 === 1;
  let f = 0; paint(cv, hit.k, 0, { flip: rtl });
  let anim = null, timer = 0, spin = 0, dots = [], mates = [], offX = 0, offY = 0, lastDodge = 0, left = 0;
  const sweep = () => { dots.forEach(x => x.remove()); dots = []; };
  const killMates = () => { mates.forEach(x => x.remove()); mates = []; };
  const unwatch = () => removeEventListener('pointermove', near);
  const end = () => { sweep(); unwatch(); clearInterval(spin); clearTimeout(timer); if (flying === b) { flying = null; nextAt = Date.now() + 60000; } };
  const abort = () => { end(); killMates(); anim?.cancel(); b.remove(); }; // bị che giữa chừng: chưa tính là lỡ, lát nữa bay lại
  const gone = () => { if (!b.isConnected) return; end(); b.remove(); done(hit); miss(hit); };
  // né ngón tay: con trỏ tới gần (hoặc chạm trúng lần đầu) thì lách đi một đoạn, rồi mới cho bắt
  const dodge = (px, py) => {
    const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = cx - px, dy = cy - py; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    if (m < 4) { dx = 0; dy = cy > innerHeight / 2 ? -1 : 1; }
    offX += Math.max(-r.left, Math.min(dx * 150, innerWidth - r.width - r.left));
    offY += Math.max(-r.top, Math.min(dy * 150, innerHeight - r.height - r.top));
    b.style.translate = `${offX}px ${offY}px`; lastDodge = Date.now(); left--;
    sfx.fx?.('flyby');
  };
  function near(e) {
    if (left <= 0 || e.pointerType !== 'mouse' || Date.now() - lastDodge < 700 || b.classList.contains('pop')) return;
    const r = b.getBoundingClientRect();
    if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < Math.max(r.width, r.height) * 0.75) dodge(e.clientX, e.clientY);
  }
  if (still) { b.style.transform = `translate(${Math.max(0, innerWidth - w - 16)}px, ${top}px)`; timer = setTimeout(gone, 12000); }
  else {
    anim = b.animate(pl.frames, { duration: pl.duration, easing: 'linear', fill: 'both' });
    anim.onfinish = gone;
    if (pl.style === 'loop' || pl.style === 'meteor') dots = trail(pl.frames, w, h, pl.duration); // vệt sao đuôi
    if (pl.style === 'flock') mates = flock(pl.frames, pl.duration, hit, rtl, w, h);
    if (pl.style === 'dodge') { left = 2; b.classList.add('dodge'); addEventListener('pointermove', near, { passive: true }); }
  }
  spin = setInterval(() => {
    if (!b.isConnected) return end();
    if (blocked()) return abort(); // vừa gõ chữ, mở video, làm bài…: cất đi, không tính là lỡ
    if (!off()) paint(cv, hit.k, ++f % FRAMES, { flip: rtl });
  }, 100);
  const grab = e => {
    e.preventDefault(); if (b.classList.contains('pop')) return;
    if (Date.now() - lastDodge < 450) return; // cú chạm vừa làm nó lách, chưa tính là bắt
    if (left > 0 && e.type === 'pointerdown') { if (e.pointerType !== 'mouse') { dodge(e.clientX, e.clientY); left = 0; } else dodge(e.clientX, e.clientY); return; }
    clearInterval(spin); clearTimeout(timer); anim?.pause(); sweep(); killMates(); unwatch(); b.classList.add('pop'); done(hit);
    const got = catchIt(hit), pts = got ? D.apOf(hit.k, hit.s) : 0;
    if (pts) ap.gift('s@' + hit.id, pts); // AP theo hạng và sao, mỗi lần bắt một lần
    sfx.fx('cap_open'); if (it.tier || hit.s > 1) setTimeout(() => sfx.play('reward'), 250);
    if (got) note(hit, got.fresh, pts);
    setTimeout(() => { end(); b.remove(); }, 450);
  };
  b.addEventListener('pointerdown', grab); b.addEventListener('click', grab);
  flying = b;
  if (it.tier) sfx.fx('flyby');
  return b;
}
export const stars = s => '★'.repeat(s) + '☆'.repeat(3 - s);
export function note(hit, fresh, pts = 0) {
  document.querySelector('.sky-note')?.remove();
  const it = D.BY_ID[hit.k], n = document.createElement('button');
  n.type = 'button'; n.className = 'sky-note t' + it.tier;
  const cv = document.createElement('canvas'); paint(cv, hit.k);
  n.innerHTML = `<span><b class="gt">${esc(t(it.vi, it.en))}</b> <i>${stars(hit.s)}</i>${pts ? ` <em class="sky-ap">+${pts} AP</em>` : ''}<small>${fresh ? t('Món mới! ', 'New! ') : ''}${t('Chạm để xem trong Sổ bầu trời', 'Tap to open the Sky log')}</small></span>`;
  n.prepend(cv);
  n.onclick = () => { n.remove(); bus.emit('skyopen', hit.k); };
  document.body.append(n);
  setTimeout(() => n.remove(), 6000);
  return n;
}

const STEP = 5;
function tick() {
  const r = step(STEP, !document.hidden && (Date.now() - lastInput < 60000 || playing()));
  if (r.q.length && !flying && Date.now() >= nextAt && !busy()) fly(r.q[0]);
}
export function init() {
  if (!document.querySelector('link[data-sky]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'sky.css'; l.dataset.sky = ''; document.head.append(l); }
  lastInput = Date.now();
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(e, () => { lastInput = Date.now(); }, { capture: true, passive: true });
  bus.on('store', c => { if (c === 'prefs' || c === '*') pullAll(); });
  setTimeout(pullAll, 3000);
  setInterval(tick, STEP * 1000);
}
