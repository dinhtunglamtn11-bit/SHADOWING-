// Cảng AVION: màn game mở từ nút máy bay trên menu. Chỉ nạp khi bấm vào.
// Cảng chỉ ĐỌC dữ liệu học (tracker.byDate, thẻ) và chỉ ghi một tài liệu prefs/port (xem core.js).
import * as store from '../store.js';
import * as tracker from '../tracker.js';
import * as freeze from '../freeze.js';
import { prefs } from '../prefs.js';
import { tr } from '../i18n.js';
import { $, $$, esc, toast, bus, getLang, setLang, vnDate, vnHour, addDays } from '../util.js';
import * as K from './core.js';
import * as BR from './bricks.js';
import * as A from './art.js';
import * as A2 from './art2.js';
import * as A3 from './art3.js';
import * as A4 from './art4.js';
import * as A5 from './art5.js';
import * as A6 from './art6.js';
import * as ap from '../ap.js';
import * as X from './extra.js';
import * as M from './map.js';
import { S, setOff, setLevel, ambient, stop as stopSound } from './sound.js';
import * as P from './plot.js';
import { NAMES, RECAP, SAYS, CREW, CASE_TAGS, ITEMS, HELLO, BOOK_SAY, chatsFor } from './story.js';
import { body, BODY_SIZE, portrait, icon, hasIcon } from './people.js';
import { paintGauge, SIZE } from './gauges.js';
import { dragDrop } from './drag.js';
import { pose, pipPose, PAD } from './poses.js';
import { createStory } from './ui-story.js';

const TRIP = 'portTrip';
const doc = () => store.get('prefs', 'port') || {};
// một lượt vẽ cảng hỏi hai bảng này cả chục lần: tính một lần rồi dùng lại tới hết lượt (máy học lâu thì mỗi lần tính vài ms)
const perTurn = make => { let v = null; return () => { if (v === null) { v = make(); queueMicrotask(() => { v = null; }); } return v; }; };
const days = perTurn(() => tracker.byDate());
const allCards = perTurn(() => store.list('cards'));
const todayRaw = (m = days()) => K.raw(m.get(vnDate()));
const top = (d = doc()) => (d.seen?.g12 ? 6 : d.seen?.f12 ? 5 : d.seen?.r12 ? 4 : d.seen?.d11 ? 3 : d.seen?.c11 ? 2 : 1); // chương mới nhất đã mở
const view = () => Math.min(top(), ui?.chap || top());
const boxes = () => [A, A2, A3, A4, A5, A6][view() - 1];
// xong một chương: nhớ số ngày học lúc đó để đếm ngày của chương sau (chương 3 nhớ cả giờ, để đếm từ mới)
function startChapters() {
  const d = doc(), upTo = at => Object.keys(K.dayMap(d, days(), vnDate())).filter(k => k <= at).length;
  if (d.seen?.c11 && d.m2 == null) save({ m2: upTo(d.seen.c11) });
  if (d.seen?.d11 && d.m3 == null) save({ m3: upTo(d.seen.d11), m3t: Date.now() });
  if (d.seen?.r12 && d.m4 == null) save({ m4: upTo(d.seen.r12) });
  if (d.seen?.f12 && d.m5 == null) save({ m5: upTo(d.seen.f12) });
  if (d.seen?.g12 && d.m6 == null) save({ m6: upTo(d.seen.g12) });
}
// từ mới thêm vào Kho từ vựng từ khi mở chương 3: mỗi từ một ô đèn ở phố
const newWords = () => { const since = doc().m3t; return since ? store.list('wwords').filter(w => (w.lang || 'zh') === getLang() && !w.deleted && w.created >= since).length : 0; };

// ---------- ghi (luôn qua store.put để được gộp lượt ghi) ----------
function save(patch) {
  const d = doc(), today = vnDate();
  if (!d.starts) patch = { starts: { [today]: K.giftFor(days(), today) }, ...patch };
  store.put('prefs', 'port', patch);
}
// ghi lại tổng Gạch từng ngày (để máy mới, chỉ tải 120 ngày số liệu, vẫn giữ đủ Gạch)
function keepHist() {
  const d = doc(); if (!d.starts) return;
  const map = K.dayMap(d, days(), vnDate()), old = d.hist || {};
  if (Object.entries(map).some(([k, v]) => v > (old[k] || 0))) save({ hist: { ...old, ...map } });
}

// ---------- đi học rồi về cảng ----------
let trip = null; // { views: [mục được ở lại] }
const readTrip = () => { try { return JSON.parse(localStorage.getItem(TRIP) || 'null'); } catch { return null; } };
// lượt học đầu trong ngày bấm từ công trình: lúc về cảng (hoặc rời đi) cộng thêm 20% số Gạch của lượt đó
// live = lượt đi học đang diễn ra trong lần mở app này; app đã đóng giữa chừng thì chỉ tính tới lúc app bị ẩn lần cuối (t.r)
function settle(live) {
  const t = readTrip(); if (!t) return;
  try { localStorage.removeItem(TRIP); } catch { /* bỏ qua */ }
  const bonus = !live && t.r !== undefined ? Math.round(t.r * K.BONUS_RATE) : K.bonusFor(days().get(t.d)), d = doc();
  if (bonus > 0 && !d.bon?.[t.d]) { save({ bon: { ...(d.bon || {}), [t.d]: bonus } }); return bonus; }
}
function endTrip() {
  if (!trip) return;
  trip = null;
  document.body.classList.remove('port-trip');
  $('#portBack')?.remove();
  const n = settle(true); if (n) toast(`🧱 Thưởng lượt học đầu từ cảng: +${n} Gạch`, 3500);
  return n;
}
bus.on('show', v => { if (trip && !trip.views.includes(v)) endTrip(); }); // chuyển sang mục khác: nút “Về cảng” tự ẩn
// app bị ẩn hoặc đóng giữa lượt: ghi lại đã được bao nhiêu Gạch tới lúc này
const keepTrip = () => { const t = trip && readTrip(); if (t) try { localStorage.setItem(TRIP, JSON.stringify({ d: t.d, r: K.raw(days().get(t.d)) })); } catch { /* bỏ qua */ } };
addEventListener('pagehide', keepTrip);
document.addEventListener('visibilitychange', () => { if (document.hidden) keepTrip(); });

const GO = {
  cards: { view: 'review', views: ['review'], tab: 'cards' },
  pomo: { view: 'quest', views: ['quest'], quest: 'pomo' },
  hard: { view: 'review', views: ['review'], tab: 'cards', hard: true },
  write: { view: 'review', views: ['review'], tab: 'write' },
  test: { view: 'review', views: ['review'], tab: 'mine' },
  video: { view: 'library', views: ['library', 'player'], lib: 'video', hint: 'Mở một video rồi dùng 🎙 Luyện nói hoặc ⌨ Chép chính tả' },
  read: { view: 'world', views: ['world'], hint: 'Đọc hết một bài hoặc một chương truyện' },
  topics: { view: 'world', views: ['world'], sec: 'topics' },
  vocab: { view: 'review', views: ['review'], tab: 'vocab' },
  jetlag: { view: 'review', views: ['review'], tab: 'jetlag' },
  course: { view: 'library', views: ['library', 'player', 'review'], course: true },
  wrong: { view: 'review', views: ['review'], tab: 'mistakes' },
  dict: { view: 'library', views: ['library', 'player'], lib: 'video', hint: 'Mở một video rồi bấm ⌨ Chép chính tả' },
  passport: { view: 'passport', views: ['passport'] },
  mail: { view: 'quest', views: ['quest'], quest: 'ml-letters' },
  pron: { view: 'library', views: ['library', 'player'], click: '#libPron' },
  ja: { view: 'library', views: ['library', 'player'], lang: 'ja', click: '#libPron' },
  ko: { view: 'library', views: ['library', 'player'], lang: 'ko', click: '#libPron' },
  tix: { view: 'quest', views: ['quest'], quest: 'tix' },
};
const waitFor = async (test, ms = 8000) => { for (let t = 0; t < ms; t += 80) { const v = test(); if (v) return v; await new Promise(r => setTimeout(r, 80)); } return null; };
async function goStudy(kind) {
  const g = GO[kind]; if (!g) return;
  if (!doc().starts) save({});
  const d = doc(), today = vnDate();
  if (!d.bon?.[today] && !todayRaw()) { try { localStorage.setItem(TRIP, JSON.stringify({ d: today })); } catch { /* bỏ qua */ } }
  close();
  bus.emit('nav', g.view);
  if (g.quest) bus.emit('quest-tab', g.quest);
  trip = { views: g.views };
  document.body.classList.add('port-trip');
  const b = document.createElement('button');
  b.id = 'portBack'; b.className = 'btn primary port-back'; b.textContent = '✈ Về cảng';
  b.onclick = () => open();
  document.body.appendChild(b);
  if (g.lib) $(`#libTabs [data-t="${g.lib}"]`)?.click();
  if (g.lang) setLang(g.lang);
  if (g.click) (await waitFor(() => { const x = $(g.click); return x && !x.hidden ? x : null; }))?.click();
  if (g.sec) (await waitFor(() => $(`#wSec [data-s="${g.sec}"]`)))?.click();
  if (g.tab) {
    await waitFor(() => $('#rvBody')?.children.length); // Ôn tập được nạp muộn
    if (!trip) return;
    document.dispatchEvent(new CustomEvent('review-tab', { detail: g.tab }));
    if (g.hard) (await waitFor(() => $('#rvHard'), 1500))?.click();
  }
  if (g.course) (await import('../courses.js')).openCourse();
  if (g.hint) toast(g.hint, 4000);
}

// ---------- màn cảng ----------
let dlg = null, ui = null, raf = 0, entered = false;
const touch = () => matchMedia('(pointer: coarse)').matches;
const reduced = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

function loadCss() {
  if ($('#portCss')) return Promise.resolve();
  return new Promise(res => {
    const l = document.createElement('link');
    l.id = 'portCss'; l.rel = 'stylesheet'; l.href = 'port.css';
    l.onload = l.onerror = () => res();
    document.head.appendChild(l);
  });
}

// âm lượng hiệu ứng: bấm 🎚 để đổi vòng quanh; mặc định ×1,5 vì nhạc nền hay át tiếng
const FXV = [0.5, 1, 1.5, 2, 2.5];
const fxLevel = d => (FXV.includes(d.fxv) ? d.fxv : 1.5);
export async function open() {
  if (dlg) return;
  const bonus = endTrip() || settle(); // settle(): lượt đi học còn dở từ lần mở app trước
  // điện thoại / máy bảng: toàn màn hình rồi khóa ngang (phải xin toàn màn hình TRƯỚC khi mở hộp thoại để hộp nằm trên)
  if (touch()) {
    try {
      if (!document.fullscreenElement) { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); entered = true; }
      await screen.orientation?.lock?.('landscape');
    } catch { /* iPhone hoặc trình duyệt không cho: xoay bằng CSS */ }
  }
  await loadCss();
  if (dlg) return;
  $$('video, audio').forEach(m => { try { m.pause(); } catch { /* bỏ qua */ } });
  const m = days();
  if (!doc().starts && [...m.keys()].some(d => d < vnDate())) save({}); // máy chưa có lịch sử thì chưa ghi gì, tránh đè bản trên mạng
  keepHist();
  dlg = document.createElement('dialog');
  dlg.className = 'port-dlg';
  dlg.setAttribute('aria-label', 'Cảng AVION');
  dlg.innerHTML = `<div class="port-root">
    <div class="port-top">
      <button class="port-btn" data-a="exit" title="Rời cảng" aria-label="Rời cảng">✕</button>
      <b class="port-title">Cảng AVION</b><span class="port-chap"></span>
      <span class="port-grow"></span>
      <span class="port-brick" title="Gạch đang có"><i></i><b data-v="bal">0</b></span><button class="port-btn port-why" data-a="bricks" title="Gạch là gì? Học gì được bao nhiêu Gạch" aria-label="Giải thích về Gạch">!</button>
      <span class="port-today"><span>Hôm nay</span> <b data-v="today">0</b></span>
      <button class="port-btn port-news" data-a="news" title="Có chuyện mới" aria-label="Có chuyện mới" hidden>💬<b></b></button>
      <button class="port-btn" data-a="map" title="Bản đồ cảng" aria-label="Bản đồ cảng">🗺</button>
      <button class="port-btn" data-a="bag" title="Va li kỷ vật" aria-label="Va li kỷ vật">🧳</button>
      <button class="port-btn" data-a="mute" title="Âm thanh trong cảng"></button>
      <button class="port-btn" data-a="fxv" title="Âm lượng hiệu ứng" aria-label="Âm lượng hiệu ứng">🎚</button>
      <button class="port-btn" data-a="amb" title="Tiếng môi trường">🍃</button>
      <button class="port-btn" data-a="night" title="Ngày / đêm"></button>
    </div>
    <div class="port-stage"><div class="port-frame"><canvas width="${A.W}" height="${A.H}"></canvas></div><aside class="port-panel" hidden></aside><button class="port-next" data-a="next" hidden><i aria-hidden="true">🕊</i><span></span></button></div>
    <div class="port-tabs"></div>
  </div>`;
  document.body.appendChild(dlg);
  ui = { root: $('.port-root', dlg), stage: $('.port-stage', dlg), cv: $('canvas', dlg), panel: $('.port-panel', dlg), tabs: $('.port-tabs', dlg), sel: null };
  const el = dlg;
  el.addEventListener('close', () => { if (dlg === el) cleanup(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.port-help', dlg)) { e.preventDefault(); closeHelp(); return; } if (e.key !== 'Escape') e.stopPropagation(); }); // phím tắt của màn học bên dưới không được nhận
  dlg.addEventListener('click', onClick);
  dragDrop($('.port-panel', dlg), { item: '[data-chip]', drop: '[data-job], [data-cell]', ghostIn: dlg, onDrop(a, b) {
    const id = a.dataset.chip, isItem = !!a.querySelector('[data-icon]');
    if (b.dataset.job && !isItem) pickCrew(b.dataset.job, id); else if (b.dataset.cell != null && isItem) fillCase(b.dataset.cell, id); else return;
    S.soft(); refresh();
  } });
  dlg.addEventListener('change', e => { const x = e.target.dataset || {}; if (x.crew) pickCrew(x.crew, e.target.value); else if (x.case) fillCase(x.case, e.target.value); else if (x.tag) save({ tag: { ...(doc().tag || {}), [x.tag]: +e.target.value } }); else return; S.soft(); refresh(); });
  ui.cv.addEventListener('click', onTap);
  addEventListener('resize', layout);
  ui.say = document.createElement('div'); ui.say.className = 'port-bubble tp-u'; ui.say.hidden = true; ui.stage.appendChild(ui.say);
  ui.story = createStory({ root: ui.root, doc, n: studyN, today: vnDate, save, S, motion: () => !reduced(), snip: snipNow, changed: () => refresh() });
  dlg.addEventListener('cancel', e => { if ($('.port-help', dlg)) { e.preventDefault(); closeHelp(); } else if (ui?.story.busy()) { e.preventDefault(); ui.story.close(); } else if ($('.port-map', dlg)) { e.preventDefault(); closeMap(); } }); // Esc: đóng lớp truyện trước
  dlg.showModal();
  scene.init();
  layout(); refresh(); loop();
  // chữ báo trong cảng vẽ ngay trên cảnh (thanh thông báo của app nằm dưới hộp thoại)
  if (bonus) scene.float(240, 96, tr('Thưởng lượt học đầu từ cảng') + ' +' + bonus + ' ' + tr('Gạch'), 220);
  else if (!m.size && !doc().starts) scene.float(240, 96, tr('Học bài đầu tiên để có Gạch xây cảng'), 300);
  else greet();
  hello(m);
}
// dọn ngay, không đợi sự kiện close (tab đang ẩn thì sự kiện đến trễ, “Về cảng” sẽ không mở lại được)
export function close() { if (dlg) { dlg.close(); cleanup(); } }
function cleanup() {
  const d = dlg; if (!d) return;
  const story = ui?.story;
  dlg = null; ui = null;
  delete document.body.dataset.pch; delete document.body.dataset.pmute;
  cancelAnimationFrame(raf);
  removeEventListener('resize', layout);
  stopSound();
  clearTimeout(sayT); story?.destroy();
  d.remove();
  if (entered && document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); // toàn màn hình có sẵn từ trước thì để nguyên
  try { screen.orientation?.unlock?.(); } catch { /* bỏ qua */ }
  entered = false;
}

// xoay nội dung bằng CSS khi điện thoại vẫn đang dọc (iPhone không khóa được hướng); máy tính không xoay
function layout() {
  if (!ui) return;
  const z = parseFloat(document.documentElement.style.zoom) || 1, vw = innerWidth / z, vh = innerHeight / z, rot = touch() && vh > vw;
  const st = ui.root.style;
  st.width = (rot ? vh : vw) + 'px'; st.height = (rot ? vw : vh) + 'px';
  st.transform = rot ? `translate(${vw}px,0) rotate(90deg)` : 'none';
  ui.root.classList.toggle('port-rot', rot);
  const frame = ui.cv.parentElement, sw = frame.clientWidth, sh = frame.clientHeight, k = Math.max(0, Math.min(sw / A.W, sh / A.H));
  ui.cv.style.width = Math.floor(A.W * k) + 'px'; ui.cv.style.height = Math.floor(A.H * k) + 'px';
}

const isNight = () => { const n = doc().night; if (n === 'day') return false; if (n === 'night') return true; const h = vnHour(); return h >= 18 || h < 6; };
const streakDays = () => { try { return freeze.calc(days(), (prefs.goalMin || 15) * 60, vnDate()).days; } catch { return 0; } };

let greeted = '';
function greet() {
  const sum = K.summary(doc(), days(), vnDate());
  if (sum.start === vnDate() && sum.gift && !Object.keys(doc().built || {}).length && greeted !== sum.start) { greeted = sum.start; scene.float(240, 96, tr('Quà khai trương') + ' +' + sum.gift + ' ' + tr('Gạch'), 200); S.chime(); }
}

// ---------- truyện: bóng thoại ngắn, chào theo tình huống, mở cảnh ----------
let sayT = 0, taps = { n: 0, t: 0 };
function say(who, text, ms = 4500) {
  if (!ui) return;
  ui.say.innerHTML = `<b>${esc(NAMES[who] || who)}</b> ${esc(text).replace(/\*([^*]+)\*/g, "<i>$1</i>")}`; ui.say.hidden = false;
  clearTimeout(sayT); sayT = setTimeout(() => { if (ui) ui.say.hidden = true; }, ms);
}
const chat = who => {
  const list = chatsFor(who, top() > 1, top() > 2, top() > 3, top() > 4, top() > 5); if (!list.length) return;
  const line = list[Math.random() * list.length | 0], close = X.NICK[who] && P.lamps(P.bonds(doc())[who] || 0) >= 1; // đủ một đèn thì gọi riêng
  say(who, close ? `${X.NICK[who]} này. ${line}` : line);
};
// số ngày từ lần học gần nhất trước hôm nay
const awayDays = m => { const today = vnDate(), last = [...m.keys()].filter(d => d < today && K.raw(m.get(d))).sort().pop(); return last && !K.raw(m.get(today)) ? Math.round((Date.parse(today) - Date.parse(last)) / 864e5) : 0; };
function hello(m) {
  const d = doc();
  if (!d.seen?.c1) { ui.story.play("c1"); return; } // lần đầu: mở chương luôn
  const away = awayDays(m);
  if (away >= 3) { say("lame", "Lần trước ở cảng: " + RECAP[P.stageNow(d) - 1][0], 8000); return; }
  const list = P.situation({ hour: vnHour(), away, streak: streakDays(), met: P.met(d), clean: !dueCards() && (m.get(vnDate())?.c || 0) > 0, newland: Object.values(store.get('prefs', 'ap')?.open || {}).includes(vnDate()), lands3: ap.openedCount() >= 3, clock: !!d.built?.['ck-hands'], jack: !!d.seen?.r6, built3: Object.keys(d.built || {}).some(id => /^(cf|ph|gd|hc)-/.test(id) && Date.now() - d.built[id] < 864e5), built4: Object.keys(d.built || {}).some(id => /^(hv|nc|cd|cb)-/.test(id) && Date.now() - d.built[id] < 864e5) });
  const news = list.filter(s => s[1] === 'newland'), pick = news.length ? news : list; // vừa mở nước thì nói chuyện đó trước
  if (pick.length) { const [who, , text] = pick[Math.random() * pick.length | 0]; say(who, text); }
}
const waiting = () => P.pending(doc(), studyN(), vnDate());
function playNext(who) {
  const x = waiting().find(w => !who || w.scene.who === who);
  if (!x) return false;
  ui.say.hidden = true; ui.story.play(x.scene.id, { back: x.back });
  return true;
}

// ---------- cảnh sống ----------
const scene = {
  bg: null, ch: null, key: '', t: 0, motion: 1, parts: [], floats: [], build: null, flash: 0, jump: 0, sweep: 0, fly: 0, stop: 0, cast: [], marks: [],
  init() { this.key = ''; this.wave = this.t; this.fall = null; this.parts = []; this.floats = []; this.build = null; this.flash = 0; this.rebuild(); },
  rebuild() {
    const d = doc(), built = { ...(d.built || {}) }, night = isNight(), lit = streakDays();
    if (this.build) delete built[this.build.p.id];
    const rem = d.rem || 0, decor = P.decor(d), shut = !d.seen?.kho, ch = view(), shift = Object.keys(d.shiftDone || {}).length, words = ch === 3 ? newWords() : 0, car = !!d.seen?.r7, name = d.sign || '', uni = d.uni || 0, museum = d.museum || '', key = JSON.stringify([uni, museum, Object.keys(HELLO).filter(ap.isOpened).length, Object.keys(built).sort(), night, lit, rem, [...decor].sort(), shut, ch, shift, words, car, name, d.lv, X.PLANE.filter(x => ap.bought(x.key)).length]);
    if (key === this.key) return;
    this.key = key; this.night = night; this.built = built;
    if (this.chap && this.chap !== ch && this.motion) this.fade = performance.now();
    this.bg = this.bg || A.layer(A.W, A.H);
    const bg = this.bg.getContext('2d', { willReadFrequently: true });
    paintChapter(ch, bg, d, built, night);
    this.chap = ch;
    this.ch = A.sprites(night);
    this.people = Object.fromEntries(Object.keys(BODY_SIZE).map(w => { const c = body(w); if (night) A.tint(c); return [w, c]; }));
    this.poses = Object.fromEntries(Object.keys(BODY_SIZE).map(w => { const c = pose(w); if (night) A.tint(c); return [w, c]; }));
    const db = delivery();
    this.crate = !!db && ch === 1 && K.doneCount(d, K.BUILDINGS[0]) > 0;
  },
  float(x, y, s, life = 80) { this.floats.push({ x, y, s, life }); },
  burst(x, y, cols, n, up) { if (!this.motion) return; for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * up, life: 30 + Math.random() * 30, c: cols[i % cols.length], s: 1 + (Math.random() * 2 | 0) }); },
  pos() {
    const t = this.t, m = this.motion;
    return {
      lame: [[292, 8, 2, 338, 112, 100][this.chap - 1], [118, 118, 150, 122, 146, 128][this.chap - 1] - (this.jump > 0 ? Math.abs(Math.sin(this.jump / 7)) * 9 : (m && Math.floor(t / 28) % 2))],
      daisy: [this.chap === 2 || this.chap === 4 ? -90 : (this.chap === 6 ? 240 : this.chap === 5 ? 206 : this.chap === 3 ? 376 : 64) + (this.sweep > 0 ? Math.round(Math.sin(this.sweep / 5) * 4) : (m ? Math.round(Math.sin(t / 46) * 2) : 0)), this.chap === 3 || this.chap >= 5 ? 150 : 106],
      pip: (() => {
        const bx = [238, 440, 104, 258, 304, 70][this.chap - 1], by = [3, 70, 34, 40, 62, 12][this.chap - 1];
        if (this.fly > 0) { const k = 1 - this.fly / 110, a = k * Math.PI * 2; return [bx - Math.sin(a) * 80, by + Math.sin(k * Math.PI) * 60]; }
        return [bx, by - (m && Math.floor(t / 17) % 5 === 0 ? 1 : 0)];
      })(),
    };
  },
  // dáng phụ của Pip, Lame, Daisy: đậu vai, nghiêng đầu, mổ; ôm đầu hoảng; đọc thư
  acts(c, p, q) {
    const t = this.t, m = this.motion, k = m && !(this.fly > 0) ? t % 900 : -1, px = Math.round(q.pip[0]) - 1, py = Math.round(q.pip[1]) - 1, lx = Math.round(q.lame[0]), ly = Math.round(q.lame[1]);
    if (k >= 0 && k < 140) c.drawImage(this.ch.pip, lx + 38, ly + 6);
    else if ((k >= 420 && k < 480) || (k >= 640 && k < 700)) { const img = pipPose(this.ch.pip, k < 480 ? 'tilt' : 'peck', t); c.drawImage(img, px - 4, py - 4); }
    else c.drawImage(this.ch.pip, px, py);
    if (k >= 760 && k < 820) { const sk = this.night ? '#76688a' : '#f6cfa6', j = t % 4 < 2 ? 1 : -1; [12, 42].forEach(d => p.R(lx + d + j, ly + 10, 5, 6, sk)); p.R(lx + 48, ly + 4, 2, 5, '#8fd3ff'); }
    if (k >= 500 && k < 620) { const dx = Math.round(q.daisy[0]), dy = Math.round(q.daisy[1]); p.R(dx + 14, dy + 34, 14, 10, '#fbf3d9'); p.R(dx + 16, dy + 37, 10, 1, '#8d84a0'); p.R(dx + 16, dy + 40, 8, 1, '#8d84a0'); }
  },
  draw(c) {
    const p = A.pen(c), t = this.t, m = this.motion, night = this.night, b = this.built;
    if (m && t % 3 === 0 && ui?.panel && !ui.panel.hidden) paintGauges(ui.panel, t / 30);
    c.drawImage(this.bg, 0, 0);
    if (this.chap === 6) this.draw6(c, p);
    else if (this.chap === 5) this.draw5(c, p);
    else if (this.chap === 4) this.draw4(c, p);
    else if (this.chap === 3) this.draw3(c, p);
    else if (this.chap === 2) this.draw2(c, p);
    else if (m) { // mây xám trôi
      c.globalAlpha = night ? .18 : .75;
      for (const [x0, y, r, v] of [[40, 24, 22, .05], [210, 12, 16, .08], [360, 38, 26, .04]]) { const x = (x0 + t * v) % (A.W + 80) - 40 | 0; p.E(x, y, r, 4, '#dfe6ea'); p.E(x - (r >> 1), y + 2, r >> 1, 3, '#dfe6ea'); p.E(x + r / 3 | 0, y - 3, r >> 1, 4, '#eef2f4'); }
      c.globalAlpha = 1;
    }
    // ống gió phấp phới
    const one = this.chap === 1;
    if (one && b['rw-sock']) { const w = m ? Math.round(Math.sin(t / 14) * 2) : 0; for (let i = 0; i < 4; i++) p.P([[52 + i * 4, 121 + (w * i >> 2)], [56 + i * 4, 122 + (w * (i + 1) >> 2)], [56 + i * 4, 127 + (w * (i + 1) >> 2)], [52 + i * 4, 129 + (w * i >> 2) - i / 2]], i % 2 ? '#f4efdc' : '#d3503e'); }
    // cỏ lay theo gió: mép cỏ tiền cảnh, và cả đường băng khi chưa nhổ
    if (one && m) for (let i = 0; i < (b['rw-grass'] ? 10 : 34); i++) {
      const x = (i * 47 + 13) % 474, y = b['rw-grass'] ? 219 : 190 + (i * 11) % 28, s = Math.round(Math.sin(t / 22 + i) * 2);
      p.L(x, y, x + s, y - 7, i % 2 ? '#8ea866' : '#5f7a44');
    }
    const q = this.pos();
    c.drawImage(this.ch.daisy, Math.round(q.daisy[0]) - 1, Math.round(q.daisy[1]) - 1);
    c.drawImage(this.ch.lame, Math.round(q.lame[0]) - 1, Math.round(q.lame[1]) - 1);
    this.acts(c, p, q);
    this.cast.forEach(([who, x, y], i) => {
      const acting = m && (t + i * 137) % 700 < 150, img = acting ? this.poses[who] : this.people[who], o = acting ? PAD : 0;
      if (who === "ruby") c.drawImage(img, 0, 0, img.width, 28 + o, x - o, y - o, img.width, 28 + o); else c.drawImage(img, x - o, y - o); // Ruby đứng sau quầy
    });
    if (m && t % 190 < 7) { const lx = Math.round(q.lame[0]), ly = Math.round(q.lame[1]), sk = night ? '#76688a' : '#f6cfa6'; [16, 24].forEach(d => { p.R(lx + d, ly + 19, 2, 4, sk); p.R(lx + d - 1, ly + 21, 4, 1, '#241f33'); }); }
    if (m && this.fly > 0 && t % 10 < 5) { const x = Math.round(q.pip[0]), y = Math.round(q.pip[1]); p.P([[x + 8, y + 16], [x - 3, y + 8], [x + 12, y + 13]], '#2f6fb0'); }
    // con cò: thỉnh thoảng bay ngang rồi đứng một lúc bên đường băng
    if (one && m) {
      const k = t % 2400;
      if (k < 420) { const x = -30 + k * .9, y = 34 + Math.sin(k / 30) * 5; c.drawImage(this.ch.stork, x | 0, y | 0); if (k % 24 < 12) p.P([[x + 8, y + 11], [x - 2, y + 2], [x + 14, y + 10]], '#e4e8ec'); }
      else if (k > 1500) c.drawImage(this.ch.stork, 430, 180 + (k % 200 < 14 ? 1 : 0));
    }
    // kiện hàng đêm buộc dây dù giữa đường băng
    if (one && this.crate) {
      const y = 183 + (m ? Math.round(Math.sin(t / 30)) : 0);
      p.R(201, y - 1, 18, 15, '#241f33'); p.R(202, y, 16, 13, '#b08a62'); p.R(202, y, 16, 2, '#cba67c'); p.L(202, y, 217, y + 12, '#efe8d8'); p.L(217, y, 202, y + 12, '#efe8d8');
      p.P([[219, y + 10], [236, y + 6], [230, y + 13]], '#c9ced6'); p.L(218, y + 4, 228, y + 9, '#efe8d8');
      if (m && t % 40 < 20) { p.R(209, y - 9, 3, 5, '#ffc857'); p.R(209, y - 3, 3, 2, '#ffc857'); }
    }
    if (one && !b['st-roof'] && m) { // mưa dột nhỏ giọt vào xô
      const k = t % 46; if (k < 34) p.R(117, 78 + k * 2.2, 1, 4, '#cfe6f2'); else { p.R(114, 152 - (k - 34) / 4, 2, 1, '#cfe6f2'); p.R(121, 152 - (k - 34) / 4, 2, 1, '#cfe6f2'); }
    }
    if (one && m && b['wh-lamp']) for (let i = 0; i < 7; i++) { const x = 394 + (i * 13 + Math.sin(t / 50 + i) * 5 + 40) % 36, y = 114 + (i * 7 + t * (.05 + i % 3 * .02)) % 22; p.R(x, y, 1, 1, 'rgba(255,240,190,.75)'); } // bụi bay trong vệt đèn
    if (one && night && m && b['lp-bulb']) { const n = Math.min(40, streakCache); for (let i = 0; i < n; i += 5) if ((t + i * 13) % 70 < 6) { const [x, y] = A.bulbPos(i); A.glow(c, x + 1, y - 1, 12, 9, .1); } }
    if (one && night && m && b['lp-bulb']) { const lit = Math.floor((t - (this.wave || 0)) * 1.5); if (lit < 40) for (let i = Math.max(0, lit); i < Math.min(40, streakCache); i++) { const [x, y] = A.bulbPos(i); p.R(x - 1, y - 3, 5, 6, '#4a5068'); } } // đèn bật lan từng cây
    if (this.fall) this.collapse(p);
    // sương: chương 1 dày 100%, chương 2 lùi dần tới 60% theo số công trình đã dựng
    const three = this.chap === 3, four = this.chap === 4, aim = one ? 1 : this.chap === 6 ? (doc().seen?.j13 ? 0 : .2) : this.chap === 5 ? .2 : (four ? .4 : three ? .6 : 1) - (four ? .2 : three ? .2 : .4) * Object.keys(b).filter(id => (four ? /^(hv|nc|cd|cb)-/ : three ? /^(cf|ph|gd|hc)-/ : /^(ck|tw|rd|rn)-/).test(id)).length / 24;
    this.mist = m && this.mistChap === this.chap ? this.mist + (aim - this.mist) * .03 : aim; this.mistChap = this.chap; // sương lùi dần trong khoảng 2 giây
    const mist = this.mist;
    c.globalAlpha = (night ? .35 : .55) * mist * (one ? 1 : .6);
    for (let i = 0; i < 6; i++) {
      const v = m ? t * (.1 + (i % 3) * .06) * (i % 2 ? -1 : 1) : 0, x = (((i * 131 + v) % (A.W + 160)) + A.W + 160) % (A.W + 160) - 100 | 0;
      p.D(x, 144 + (i * 9) % 26, 100, 6, night ? '#8e9ccb' : '#eef4f2'); p.D(x + 20, 141 + (i * 9) % 26, 55, 3, night ? '#8e9ccb' : '#eef4f2');
    }
    c.globalAlpha = (night ? .1 : .13) * mist * (one ? 1 : .6); p.R(0, 56, A.W, 120, night ? '#8e9ccb' : '#dfe6ea'); c.globalAlpha = 1;
    for (const [x, y] of this.marks) { const j = m ? Math.round(Math.abs(Math.sin(t / 12)) * 3) : 0; p.R(x - 5, y - 14 - j, 11, 13, "#241f33"); p.R(x - 4, y - 13 - j, 9, 11, "#ffc857"); p.R(x - 1, y - 11 - j, 3, 5, "#241f33"); p.R(x - 1, y - 5 - j, 3, 2, "#241f33"); }
    // gạch bay vào công trình đang xây
    if (this.build) {
      const k = this.build.k++, to = this.build.to;
      for (let i = 0; i < 8; i++) { const u = (k - i * 4) / 22; if (u < 0 || u > 1) continue; const sx = 200 + i * 10, sy = 222, x = sx + (to[0] - sx) * u, y = sy + (to[1] - sy) * u - Math.sin(u * Math.PI) * 50; p.R(x, y, 7, 4, '#c4604a'); p.R(x, y, 7, 1, '#de7a5c'); p.R(x, y + 4, 7, 1, '#241f33'); }
      if (k > 54 || !m) this.finish();
    }
    this.parts = this.parts.filter(a => { a.x += a.vx; a.y += a.vy; a.vy += .09; a.life--; c.globalAlpha = Math.max(0, Math.min(1, a.life / 15)); p.R(a.x, a.y, a.s, a.s, a.c); c.globalAlpha = 1; return a.life > 0; });
    if (this.flash > 0) { c.globalAlpha = this.flash / 20; p.R(0, 0, A.W, A.H, '#fff'); c.globalAlpha = 1; this.flash--; }
    c.font = 'bold 9px system-ui'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#241f33';
    this.floats = this.floats.filter(f => { f.y -= m ? .15 : 0; f.life--; f.age = (f.age || 0) + 1; c.globalAlpha = Math.max(0, Math.min(1, f.life / 20, f.age / 10)); const w = c.measureText(f.s).width / 2 + 3, x = Math.max(w, Math.min(A.W - w, f.x)); c.strokeText(f.s, x, f.y); c.fillStyle = '#fff2b8'; c.fillText(f.s, x, f.y); c.globalAlpha = 1; return f.life > 0; });
    if (this.fade) { const a = 1 - (performance.now() - this.fade) / 350; if (a <= 0) this.fade = 0; else { c.globalAlpha = Math.min(1, a); p.R(0, 0, A.W, A.H, '#12141f'); c.globalAlpha = 1; } }
    if (this.fly > 0) this.fly--; if (this.jump > 0) this.jump--; if (this.sweep > 0) this.sweep--;
  },
  // công trình xong: giàn giáo đổ xuống, bụi tung (1,5 giây)
  collapse(p) {
    const f = this.fall, k = ++f.k, [x0, y0, x1, y1] = f.box;
    for (let i = 0; i < 9; i++) {
      const x = x0 + (x1 - x0) * i / 8, drop = Math.max(0, k - i * 2), tilt = Math.min(1.5, drop / 18) * (i % 2 ? 1 : -1), len = (y1 - y0) * .8, y = y1 + Math.min(0, -len + drop * drop / 22 + len);
      if (drop < 34) { p.L(x, y, x + Math.sin(tilt) * len, y - Math.cos(tilt) * len, '#8a6246', 2); if (i < 8) p.L(x, y - len / 2 + drop, x + (x1 - x0) / 8, y - len / 2 + drop * 1.4, '#c9955c', 2); }
      else if (k < 45) p.E(x, y1 - 4, 3 + (k - 34) / 2, 3, 'rgba(216,204,180,.7)');
    }
    if (k > 45) this.fall = null;
  },
  // phần động của chương 2: kim đồng hồ chạy giờ thật, đĩa radar quay, chuyến bay lượn quanh tháp, sóng đài
  draw2(c, p) {
    const t = this.t, m = this.motion, b = this.built;
    if (b['ck-hands']) { const [cx, cy] = A2.CLOCK, now = new Date(), min = now.getMinutes() + (m ? now.getSeconds() / 60 : 0), hand = (turn, len, w) => p.L(cx, cy, cx + Math.sin(turn * Math.PI * 2) * len, cy - Math.cos(turn * Math.PI * 2) * len, A.OUT, w); hand((now.getHours() % 12 + min / 60) / 12, 9, 2); hand(min / 60, 15, 1); p.R(cx - 1, cy - 1, 3, 3, '#b3262e'); }
    if (b['ck-pend']) { const sw = m ? Math.sin(t / 18) * 7 : 0; p.L(94, 118, 94 + sw, 142, '#c9a45c', 2); p.E(94 + sw, 145, 5, 5, '#e9c46a'); }
    if (b['rd-dish']) { const [cx, cy] = A2.DISH, w = Math.max(4, Math.abs(Math.round(Math.cos(m ? t / 40 : .5) * 26))); p.E(cx, cy, w + 1, 14, A.OUT); p.E(cx, cy, w, 13, '#c9ced6'); p.E(cx, cy, w >> 1, 8, '#9aa4bd'); p.L(cx, cy, cx + (Math.sin(m ? t / 40 : .5) * 12 | 0), cy - 16, '#5d6580', 2); }
    if (b['rd-screen']) { const a = m ? t / 22 : 0; p.L(323, 147, 323 + Math.cos(a) * 6, 147 + Math.sin(a) * 6, '#7fe0a8'); }
    if (b['tw-cab']) for (let i = 0; i < Math.min(6, flights.n); i++) { const a = (m ? t / 90 : 0) + i * 1.05, x = 187 + Math.cos(a) * (52 + i * 7), y = 34 + Math.sin(a) * (10 + i * 2); c.globalAlpha = i < flights.late ? .45 : 1; p.R(x - 4, y, 9, 2, '#e8ecff'); p.R(x - 1, y - 3, 3, 8, '#e8ecff'); if (!m || (t + i * 17) % 50 < 25) p.R(x + 4, y, 2, 2, '#ffd25e'); c.globalAlpha = 1; }
    if (b['rn-air'] && m) for (let i = 0; i < 3; i++) { const r = 8 + (t / 2 + i * 14) % 42; c.globalAlpha = 1 - r / 52; for (let a = -1; a <= 1; a += .14) { p.R(464 - Math.cos(a) * r, 14 + Math.sin(a) * r, 2, 2, '#ffd25e'); } c.globalAlpha = 1; }
  },
  // phần động của chương 3: hơi cà phê, khói bếp, nốt đàn, cờ và đèn hội chợ nhấp nháy
  draw3(c, p) {
    const t = this.t, m = this.motion, b = this.built;
    if (!m) return;
    const puff = (x, y, col, k) => { for (let j = 0; j < 14; j += 3) { c.globalAlpha = k * (1 - j / 16); p.R(x + Math.sin(j / 4 + t / 14) * 2, y - j, 2, 2, col); } c.globalAlpha = 1; };
    if (b['cf-machine']) puff(115, 119, '#fff', .8);
    if (b['cf-table']) { puff(49, 128, '#fff', .6); puff(60, 128, '#fff', .6); }
    if (b['ph-kitchen']) puff(190, 94, '#d9d3c4', .7);
    if (b['ph-music']) for (let i = 0; i < 2; i++) { const k = (t / 140 + i / 2) % 1; c.globalAlpha = 1 - k; const x = 252 + Math.sin(k * 8 + i) * 6, y = 140 - k * 34; p.E(x, y, 2, 1, '#fff2b8'); p.R(x + 1, y - 6, 1, 6, '#fff2b8'); c.globalAlpha = 1; }
    if (b['hc-lights'] && this.night) for (let x = 144; x < 478; x += 24) if ((t / 8 + x) % 11 < 4) A.glow(c, x + 2, 43 + Math.round(9 * Math.sin((x - 142) / 336 * Math.PI * 3) ** 2), 9, 8, .12);
  },
  // phần động của chương 4: ba đèn hiệu thay nhau nháy, cánh quạt quay, đèn đường băng chạy
  draw4(c, p) {
    const t = this.t, m = this.motion, b = this.built;
    if (!m) return;
    if (b['cd-lamps']) { const k = Math.floor(t / 20) % 8, i = k < 4 ? (k % 2 ? -1 : 0) : k === 5 ? 1 : k === 7 ? 2 : -1; if (i >= 0) A.glow(c, 309, 59 + i * 11, 30, 22, .2); }
    if (b['cb-prop']) { const h = Math.abs(Math.sin(t / 3)) * 18; p.R(459, 148 - h, 3, h * 2 + 1, 'rgba(230,235,240,.45)'); }
    if (b['cb-lights']) { const x = 338 + (Math.floor(t / 6) % 10) * 14; A.glow(c, x + 1, 189, 11, 9, .18); }
  },
  // phần động của chương 6: đèn ăng ten, sóng đài, nước phun; xong truyện thì đèn gác sáng ngày có học, nghỉ chỉ mờ đi
  draw6(c, p) {
    this.studied ??= ap.studiedToday();
    const t = this.t, m = this.motion, b = this.built;
    if (b['dg-lamp']) { const dim = doc().seen?.jz && !this.studied; if (dim) { c.globalAlpha = .55; p.R(409, 24, 34, 34, '#0d1028'); c.globalAlpha = 1; } else A.glow(c, 426, 36, 34 + (m ? Math.round(Math.sin(t / 11) * 3) : 0), 26, .22); }
    if (!m) return;
    if (b['dp-mast']) { if (t % 60 < 20) A.glow(c, 80, 35, 9, 9, .5); for (let i = 0; i < 3; i++) { const r = (t / 3 + i * 14) % 42; c.globalAlpha = (1 - r / 42) * .7; c.strokeStyle = '#7fe0a8'; c.lineWidth = 1; c.beginPath(); c.arc(80, 35, r + 4, -Math.PI * .85, -Math.PI * .15); c.stroke(); c.globalAlpha = 1; } }
    if (b['ds-fountain']) for (let i = 0; i < 4; i++) { const k = (t / 34 + i / 4) % 1; p.R(361 + (i % 2 ? 1 : -1) * k * 9, 151 + k * k * 16, 2, 2, '#dff2fa'); }
  },
  // phần động của chương 5: đèn bão lung linh, đèn bàn, nốt nhạc máy hát
  draw5(c, p) {
    const t = this.t, m = this.motion, b = this.built;
    if (!m) return;
    if (b['tl-pedestal']) A.glow(c, 426, 139, 20 + Math.round(Math.sin(t / 9) * 3), 17, .2);
    if (b['tl-gramo']) for (let i = 0; i < 2; i++) { const k = (t / 150 + i / 2) % 1; c.globalAlpha = 1 - k; const x = 462 + Math.sin(k * 7 + i) * 6, y = 140 - k * 36; p.E(x, y, 2, 1, '#fff2b8'); p.R(x + 1, y - 6, 1, 6, '#fff2b8'); c.globalAlpha = 1; }
    if (b['bt-case'] && t % 90 < 12) p.R(34 + (t % 90) * 3, 118, 2, 12, 'rgba(255,255,255,.7)');
  },
  start(part) { const bx = A.BOX[part.id] || A2.BOX[part.id] || A3.BOX[part.id] || A4.BOX[part.id] || A5.BOX[part.id] || A6.BOX[part.id]; this.build = { p: part, k: 0, to: [(bx[0] + bx[2]) >> 1, (bx[1] + bx[3]) >> 1] }; S.brick(); },
  finish() {
    const { p: part, to } = this.build; this.build = null; this.rebuild();
    this.burst(to[0], to[1], ['#e8dcc4', '#c9b99a', '#fff'], 24, 2.2); this.burst(to[0], to[1] - 6, ['#ffd25e', '#fff2b8'], 12, 2.8);
    if (this.motion) this.flash = 7;
    S.thud(); S.chime(); if (part.id === 'wh-door') S.creak();
    if (this.chap === 4 && P.met(doc()).includes('max')) say('max', SAYS.find(s => s[1] === 'built4')[2]);
    else if (this.chap === 3 && P.met(doc()).includes('ivy')) say('ivy', SAYS.find(s => s[1] === 'built3')[2]); else say("daisy", SAYS.find(s => s[1] === "built")[2]);
    this.float(to[0], to[1] - 14, '−' + part.cost + ' ' + tr('Gạch'), 70);
    const b = K.ALL.find(x => x.id === part.b), n = K.doneCount(doc(), b);
    const area = [A, A2, A3, A4, A5, A6].map(a => a.ZONE[b.id]).find(Boolean);
    if (n === b.parts.length && this.motion && area) this.fall = { k: 0, box: area };
    if (n === b.parts.length) { this.jump = 90; S.fanfare(); [90, 240, 390].forEach(x => this.burst(x, 70, ['#e8636f', '#ffd25e', '#6fc3df', '#78aa5c'], 26, 3)); this.float(240, 44, tr(b.name) + ': ' + tr('khánh thành!'), 180); }
    else if (n === 1) this.float(240, 44, tr(b.name) + ': ' + tr('đã mở chức năng'), 150);
    refresh();
  },
};
// chỗ đứng của người mới (góc trên trái); Lame, Daisy, Pip đã có chỗ riêng
const SPOT = { walter: [168, 119], ruby: [246, 101], henry: [201, 126], sunny: [104, 174], mia: [342, 124], felix: [398, 120], arthur: [440, 150] };
const SPOT2 = { walter: [124, 128], mia: [152, 150], tom: [36, 148], noah: [2, 150], nora: [388, 112], cole: [226, 150], hazel: [244, 112], stella: [168, 190], felix: [354, 150], henry: [440, 134], sunny: [300, 188] };
const SPOT3 = { rosie: [60, 150], jack: [96, 172], hugo: [136, 170], ivy: [184, 174], leo: [228, 172], lily: [268, 172], henry: [308, 156], mia: [340, 170], tom: [420, 174], black: [448, 150], noah: [8, 174], sunny: [190, 198], walter: [104, 150], ruby: [158, 150], nora: [286, 152] };
const SPOT4 = { clara: [34, 174], max: [158, 172], bella: [80, 176], cole: [252, 162], walter: [200, 172], arthur: [292, 174], nora: [120, 174], tom: [4, 172], hugo: [316, 174], henry: [358, 162], jack: [392, 172], black: [444, 142], leo: [216, 142], ivy: [300, 142], stella: [410, 190], rosie: [224, 174], sunny: [90, 198], mia: [432, 172] };
const SPOT5 = { grace: [28, 175], oliver: [64, 175], noah: [0, 175], max: [100, 175], mia: [132, 175], black: [164, 175], grant: [220, 175], walter: [252, 175], henry: [272, 154], jack: [304, 164], felix: [338, 175], sunny: [296, 198], lily: [370, 175], clara: [402, 175], bella: [432, 175], arthur: [448, 140], cole: [44, 134], hazel: [118, 134], hugo: [150, 134], rosie: [182, 134], ruby: [214, 134], nora: [416, 134] };
const SPOT6 = { nora: [2, 175], max: [34, 175], mia: [66, 175], grant: [98, 175], henry: [132, 134], leo: [262, 175], stella: [96, 134], hazel: [24, 134], bella: [56, 134], cole: [164, 134], walter: [232, 134], rosie: [196, 134], black: [296, 175], hugo: [328, 175], lily: [360, 175], ruby: [394, 175], arthur: [428, 175], tom: [448, 134], clara: [372, 134], jack: [164, 175], elias: [198, 175] };
// cảnh thoáng: tối đa 12 người, không đứng đè lên nhau; thứ tự đổi theo ngày để ai cũng có lượt ra đứng
export function uncrowd(list, must, day, taken = []) {
  const seed = [...day].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), rank = w => [...w].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, seed) % 9973;
  const near = (x, y, o) => Math.abs(o[0] - x) < 28 && Math.abs(o[1] - y) < 32, used = [...taken], keep = new Set();
  for (const [w, x, y] of [...list].sort((a, b) => must.has(b[0]) - must.has(a[0]) || rank(a[0]) - rank(b[0]))) if (must.has(w) || (keep.size < 12 && !used.some(o => near(x, y, o)))) { keep.add(w); used.push([x, y]); }
  return list.filter(([w]) => keep.has(w));
}
function cast() {
  const d = doc(), wait = waiting(), here = new Set([...P.met(d), ...wait.map(w => w.scene.who)]);
  const spot = [SPOT, SPOT2, SPOT3, SPOT4, SPOT5, SPOT6][view() - 1];
  const q = scene.pos();
  scene.cast = uncrowd(Object.entries(spot).filter(([w]) => here.has(w)).map(([w, [x, y]]) => [w, x, y]), new Set(wait.map(w => w.scene.who)), vnDate(), ['lame', 'daisy'].map(w => q[w]).filter(Boolean));
  scene.marks = [...new Set(wait.map(w => w.scene.who))].map(w => spot[w] ? [spot[w][0] + (BODY_SIZE[w][0] >> 1), spot[w][1]] : q[w] && q[w][0] >= 0 ? [q[w][0] + (w === 'pip' ? 12 : 24), Math.max(16, q[w][1])] : null).filter(Boolean);
  return wait;
}

let streakCache = 0, last = 0;
function loop(now = 0) {
  if (!dlg) return;
  raf = requestAnimationFrame(loop);
  const slow = reduced();
  scene.motion = slow ? 0 : 1;
  if (now - last < (slow ? 250 : 16.2)) return; // đều 60 khung/giây trên mọi màn hình: dồn phần lẻ sang khung sau
  last = slow || now - last > 100 ? now : last + 16.67;
  scene.t++;
  if (scene.t % 600 === 0) { scene.studied = null; scene.rebuild(); } // trời chuyển ngày / đêm
  scene.draw(ui.cv.getContext('2d'));
}

// ---------- bảng bên phải và thanh dưới ----------
const delivery = () => K.delivery(doc(), days(), vnDate(), addDays(vnDate(), -1), P.decor(doc()));
const studyN = () => P.studyDays(doc(), days(), vnDate());
const snipNow = () => P.snipNext(doc(), studyN(), vnDate(), todayRaw() > 0);
const hardCards = () => allCards().filter(c => (c.lang || 'zh') === getLang() && K.isLost(c));
const myCards = () => allCards().filter(c => (c.lang || 'zh') === getLang() && c.last);
const dueCards = () => { const now = Date.now(); return myCards().filter(c => c.due <= now).length; };
// chuyến bay đang lượn = thẻ đến hạn; trễ quá 3 ngày thì mờ hơn (không báo động)
let flights = { n: 0, late: 0, done: 0 };
const gauge = (kind, v) => `<p class="port-center"><canvas class="port-gauge" data-gauge="${kind}" data-v='${JSON.stringify(v)}' width="${SIZE[kind][0]}" height="${SIZE[kind][1]}"></canvas></p>`;
function paintGauges(root, t) { root.querySelectorAll('canvas[data-gauge]').forEach(cv => paintGauge(cv, cv.dataset.gauge, JSON.parse(cv.dataset.v), t)); }
// gắn chân dung, hình kỷ vật và các mặt đồng hồ vào bảng công trình
function decorate(el) {
  const put = (box, src) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); box.appendChild(c); };
  el.querySelectorAll('[data-face]').forEach(x => put(x, portrait(x.dataset.face)));
  el.querySelectorAll('[data-icon]').forEach(x => { if (hasIcon(x.dataset.icon)) put(x, icon(x.dataset.icon)); });
  paintGauges(el, 1);
}
const weekKey = () => { const d = new Date(vnDate() + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
// ca trực đêm: mỗi tuần một lần, ôn 10 thẻ trễ lâu nhất để nhận cờ treo tháp
function startShift() {
  const now = Date.now(), ids = myCards().filter(c => c.due <= now).sort((a, b) => a.due - b.due).slice(0, 10).map(c => c.id);
  if (ids.length) save({ shift: { [weekKey()]: { at: now, ids } } });
}
function shiftState() {
  const wk = weekKey(), d = doc(), s = d.shift?.[wk];
  if (d.shiftDone?.[wk]) return { done: true };
  if (!s) return null;
  const left = s.ids.filter(id => { const c = store.get('cards', id); return c && !c.deleted && !(c.last >= s.at); }).length;
  if (!left) { save({ shiftDone: { ...(d.shiftDone || {}), [wk]: 1 } }); return { done: true, fresh: true }; }
  return { left, total: s.ids.length };
}

function refresh() {
  if (!ui) return;
  startChapters();
  const d = doc(), sum = K.summary(d, days(), vnDate()), ch = view();
  const due = myCards().filter(c => c.due <= Date.now()), shiftNow = shiftState();
  flights = { n: due.length, late: due.filter(c => Date.now() - c.due > 3 * 864e5).length, done: myCards().filter(c => c.last >= Date.parse(vnDate() + 'T00:00:00+07:00')).length };
  if (shiftNow?.fresh) { S.fanfare(); scene.float(240, 90, tr('Xong ca trực đêm: tháp có thêm một lá cờ'), 200); }
  $('.port-chap', dlg).textContent = K.CH_NAMES[ch - 1];
  streakCache = streakDays();
  setOff(d.mute); setLevel(fxLevel(d)); ambient(!!d.amb, view(), isNight());
  // nhạc nền theo chương đang xem (js/music.js đọc hai thuộc tính này)
  document.body.dataset.pch = view(); if (d.mute) document.body.dataset.pmute = '1'; else delete document.body.dataset.pmute;
  $('[data-v="bal"]', dlg).textContent = sum.balance;
  $('[data-v="today"]', dlg).textContent = sum.today + '/' + K.CAP;
  const set = (a, ic, on) => { const b = $(`[data-a="${a}"]`, dlg); b.textContent = ic; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  set('mute', d.mute ? '🔇' : '🔊', !d.mute); set('amb', '🍃', !!d.amb); set('fxv', '🎚×' + fxLevel(d), fxLevel(d) !== 1); set('night', d.night === 'day' ? '☀' : d.night === 'night' ? '🌙' : '🌓', !!d.night);
  const swap = (to, label) => (to >= 1 && to <= top(d) ? `<button class="port-tab port-swap" data-swap="${to}" title="Đổi chương">${label}</button>` : '');
  ui.tabs.innerHTML = swap(ch - 1, `‹ Chương ${ch - 1}`) + K.ALL.map((b, i) => (Math.floor(i / 4) !== ch - 1 ? '' : `<button class="port-tab ${ui.sel === b.id ? 'on' : ''} ${K.unlocked(d, i) ? '' : 'lock'}" data-b="${b.id}">${i % 4 ? '<span class="port-arrow">▸</span>' : ''}<span class="port-tn">${K.unlocked(d, i) ? '' : '🔒 '}${b.name}</span><small>${K.doneCount(d, b)}/6</small></button>`)).join('') + swap(ch + 1, `Chương ${ch + 1} ›`);
  scene.rebuild();
  const wait = cast(), snip = snipNow(), side = P.sideDue(d, studyN()).length;
  const news = $('[data-a="news"]', dlg), count = wait.length + (snip ? 1 : 0) + side;
  news.hidden = !count; $('b', news).textContent = count;
  drawPanel(sum);
  drawNext(wait.length);
}

// dòng nhỏ trên cảnh: còn gì nữa thì tới chuyện kế. Mở đầy đủ vài giây rồi thu lại thành viên nhỏ, chạm thì mở ra.
let nextT = 0;
function nextText(x) {
  const days = x.days ? tr(`còn ${x.days} ngày học`) : '';
  if (x.need) {
    const name = (K.ALL.find(b => b.id === x.need) || K.PARTS[x.need]).name;
    return `${tr('Chuyện kế: cần xây xong')} ${tr(name)}${days ? ' · ' + days : ''}`;
  }
  if (x.ask) return tr('Chuyện kế: chờ người quen quay lại hỏi bạn');
  if (x.quiz) return `${tr('Chuyện kế: giải câu đố để đi tiếp ngay, hoặc')} ${days}`;
  return `${tr('Chuyện kế:')} ${days || tr('sắp tới rồi')}`;
}
function drawNext(ready) {
  const el = $('.port-next', dlg), x = ready || !doc().seen?.c1 ? null : P.nextStory(doc(), studyN());
  if (!x) { el.hidden = true; el.dataset.k = ''; return; }
  const text = nextText(x);
  $('i', el).dataset.n = x.days || '';
  el.setAttribute('aria-label', text); el.title = text;
  el.hidden = false;
  if (el.dataset.k !== text) { el.dataset.k = text; $('span', el).textContent = text; openNext(el); } // chỉ tự mở khi nội dung đổi
}
function openNext(el) {
  el.classList.add('open');
  clearTimeout(nextT); nextT = setTimeout(() => el.classList.remove('open'), 7000);
}

// vẽ cảnh của chương ch (không có người) vào bg; màn cảng và bản đồ dùng chung
function paintChapter(ch, bg, d, built, night) {
  const rem = d.rem || 0, decor = P.decor(d), car = !!d.seen?.r7, name = d.sign || '', uni = d.uni || 0, museum = d.museum || '';
  if (ch === 6) A6.paintStatic6(bg, built, { night, decor, flags: Object.keys(HELLO).filter(ap.isOpened).length }); else if (ch === 5) A5.paintStatic5(bg, built, { night, decor, name: museum }); else if (ch === 4) A4.paintStatic4(bg, built, { night, decor, uni }); else if (ch === 3) A3.paintStatic3(bg, built, { night, decor, car, words: newWords(), name }); else if (ch === 2) A2.paintStatic2(bg, built, { night, decor, shift: Object.keys(d.shiftDone || {}).length }); else A.paintStatic(bg, built, { night, lit: streakDays(), rem, decor, shut: !d.seen?.kho });
  if (ch === 4) X.paintPlane(bg, 398, 134, X.PLANE.filter(x => ap.bought(x.key)).length);
  ornaments(bg, ch, d);
}

// cấp công trình: cấp 2 thêm dây cờ đuôi nheo, cấp 3 thêm ngôi sao vàng trên nóc
function ornaments(g, ch, d) {
  const zones = [A, A2, A3, A4, A5, A6][ch - 1].ZONE, p = A.pen(g);
  K.ALL.forEach((b, i) => {
    const lv = K.levelOf(d, b), z = zones[b.id];
    if (Math.floor(i / 4) !== ch - 1 || lv < 2 || !z) return;
    const x = (z[0] + z[2]) >> 1, y = Math.max(10, z[1]);
    p.R(x - 18, y, 37, 1, '#c9ced6');
    ['#b3262e', '#ffd25e', '#4a74bd', '#4f8a6a', '#c4568a'].forEach((c, k) => p.P([[x - 17 + k * 7, y + 1], [x - 12 + k * 7, y + 1], [x - 15 + k * 7, y + 7]], c));
    if (lv >= 3) p.P([[x, y - 11], [x + 3, y - 6], [x + 8, y - 5], [x + 4, y - 2], [x + 5, y + 3], [x, y], [x - 5, y + 3], [x - 4, y - 2], [x - 8, y - 5], [x - 3, y - 6]], '#ffc857');
  });
}

// phần thêm dưới chức năng của từng công trình: bài lái, nâng máy bay, đèn các nước, chuyện hằng tuần, cấp công trình
function extraHtml(b, d, sum) {
  let h = '';
  if (b.id === 'hv') {
    const open = X.lessonsOpen(Math.max(0, P.dayOf(d, studyN(), 4)));
    h += `<h4>Bài lái</h4>${X.LESSONS.map(([name, who, text], i) => (i < open ? `<details class="port-lesson tp-u"><summary>${i + 1}. ${esc(name)}</summary><p><b>${esc(NAMES[who])}:</b> ${esc(text)}</p></details>` : `<div class="port-note">🔒 Bài ${i + 1}: cần ${i * 7} giờ bay.</div>`)).join('')}`;
  }
  if (b.id === 'nc') {
    const lv = X.PLANE.filter(x => ap.bought(x.key)).length, next = X.PLANE[lv];
    h += `<h4>Nâng máy bay</h4><div class="port-note">Đã nâng ${lv}/3. Bạn đang có ${ap.balance()} AP.</div>${next ? `<button class="port-btn go wide" data-a="plane" ${ap.balance() >= next.cost ? '' : 'disabled'}>${esc(next.name)} · ${next.cost} AP</button>` : '<div class="port-note">Máy bay đã đẹp hết cỡ.</div>'}`;
  }
  if (b.id === 'cf' || b.id === 'dg') {
    const n = X.weeklyOpen(d, vnDate());
    if (n) h += `<h4>Chuyện sau này</h4><div class="port-note">Mỗi tuần một người ngồi bàn cửa sổ.</div>${X.WEEKLY.slice(0, n).reverse().map(([who, text], i) => `<details class="port-lesson tp-u" ${i ? '' : 'open'}><summary>Tuần ${n - i} · ${esc(NAMES[who])}</summary><p>${esc(text)}</p></details>`).join('')}`;
  }
  if (K.doneCount(d, b) === b.parts.length) {
    const lv = K.levelOf(d, b);
    h += `<h4>Cấp công trình</h4><div class="port-note">Cấp ${lv}/3</div>${lv < 3 ? `<button class="port-btn go wide" data-a="level" ${K.canLevel(d, b, days(), vnDate()) ? '' : 'disabled'}>Nâng lên cấp ${lv + 1} · ${K.levelCost(b, lv + 1)} Gạch</button>` : ''}`;
  }
  return h;
}

function funcHtml(b, d) {
  if (!K.doneCount(d, b)) return `<div class="port-note">Xây xong công trình nhỏ đầu tiên để mở chức năng.</div>`;
  if (b.id === 'rw') {
    const dv = delivery(), got = P.decor(d);
    return `<h4>Chuyến hàng đêm</h4>
      ${dv ? '<button class="port-btn go wide" data-a="crate">📦 Mở kiện hàng đêm</button>' : `<div class="port-note">${d.dec?.[vnDate()] ? 'Đã nhận kiện đêm qua.' : got.size >= K.DECOR.length ? 'Bạn đã có đủ đồ trang trí chương này.' : 'Hôm nào có học thì sáng hôm sau có kiện hàng đáp.'}</div>`}
      <div class="port-decor">${K.DECOR.map(([id, ic, n]) => `<span class="${got.has(id) ? 'has' : ''}" title="${got.has(id) ? n : 'Chưa nhận'}">${got.has(id) ? ic : '?'}</span>`).join('')}</div>`;
  }
  if (b.id === 'st') {
    const list = K.tasks(days().get(vnDate()), dueCards(), vnDate());
    return `<h4>Việc hôm nay</h4>${list.map(t => `<div class="port-task ${t.done ? 'done' : ''}"><span class="port-grow"><b>${t.name}</b><small>${t.have}/${t.need} · +${t.gain} Gạch</small></span>${t.done ? '<span class="port-ok">✓</span>' : `<button class="port-btn go" data-go="${t.go}">Đi học</button>`}</div>`).join('')}`;
  }
  if (b.id === 'ck') return `<h4>Hẹn giờ tập trung</h4><div class="port-note">Đồng hồ ga chạy giờ thật. Vặn một nấc để tập trung học.</div><button class="port-btn go wide" data-go="pomo">Mở Pomodoro</button>`;
  if (b.id === 'tw') return `<h4>Chuyến đang chờ hạ cánh</h4>${flights.n ? `<div class="port-note">${flights.n} chuyến kẹt trong sương. Ôn một thẻ thì một chuyến hạ cánh; chưa ôn thì nó vẫn lượn chờ, không mất gì.</div><div class="port-tags">${'<span>✈</span>'.repeat(Math.min(24, flights.n))}</div><button class="port-btn go wide" data-go="cards">Cho hạ cánh</button>` : '<div class="port-note">Trời sạch, không chuyến nào phải chờ.</div>'}`;
  if (b.id === 'rd') {
    const start = Date.parse(vnDate() + 'T00:00:00+07:00'), week = Array.from({ length: 7 }, () => 0), s = shiftState();
    for (const c of myCards()) { const i = Math.floor((c.due - start) / 864e5); if (i >= 0 && i < 7) week[i]++; }
    const top = Math.max(1, ...week);
    return gauge('radar', flights) + `<h4>7 ngày tới</h4><div class="port-week">${week.map((v, i) => `<span><b>${v}</b><i style="height:${Math.round(v / top * 34) + 2}px"></i><small>${i ? '+' + i : 'Nay'}</small></span>`).join('')}</div>
      <h4>Ca trực đêm</h4>${s?.done ? '<div class="port-note">Tuần này trực xong rồi.</div>' : s ? `<div class="port-note">Còn ${s.left}/${s.total} thẻ trễ lâu nhất.</div><button class="port-btn go wide" data-go="cards">Đi trực</button>` : flights.n ? '<button class="port-btn go wide" data-a="shift">Nhận ca: 10 thẻ trễ lâu nhất</button>' : '<div class="port-note">Không có thẻ trễ để trực.</div>'}`;
  }
  if (b.id === 'rn') return `<h4>Nói và nhại câu</h4><div class="port-note">Mỗi câu bạn nói là một lượt phát trên đài đêm.</div><button class="port-btn go wide" data-go="video">Vào phòng đài</button>`;
  if (b.id === 'cf') return `<h4>Chủ đề hôm nay</h4><div class="port-note">Quay một chủ đề, tìm hiểu rồi kể lại bên tách cà phê.</div><button class="port-btn go wide" data-go="topics">Mở Topics</button>
    <h4>Bàn cửa sổ</h4>${snipNow() ? '<button class="port-btn go wide" data-a="snip">Ngồi nghe chuyện hôm nay</button>' : '<div class="port-note">Mỗi ngày có học thì có thêm một mẩu.</div>'}`;
  if (b.id === 'ph') return `<h4>Từ mới</h4><div class="port-note">Mỗi từ thêm vào Kho từ vựng là một ô đèn ở phố.</div><div class="port-note">Đã thắp ${Math.min(12, newWords())}/12 ô.</div><button class="port-btn go wide" data-go="vocab">Mở Kho từ vựng</button>`;
  if (b.id === 'gd') return `<h4>Đọc một bài</h4><div class="port-note">Ngồi ghế đá, đọc trọn một bài.</div><button class="port-btn go wide" data-go="read">Đi đọc</button>`;
  if (b.id === 'hc') return `<h4>Trò chơi ôn từ</h4><div class="port-note">Sạp trò chơi mở JETLAG.</div><button class="port-btn go wide" data-go="jetlag">Chơi JETLAG</button>`;
  if (b.id === 'hv') {
    const h = Math.max(0, P.dayOf(d, studyN(), 4)), n = Math.min(5, Math.floor(h / 7) + 1);
    return `<h4>Bài kiểm tra theo khóa</h4><button class="port-btn go wide" data-go="test">Làm bài kiểm tra</button><button class="port-btn go wide" data-go="course">Mở Khóa học</button>
      <h4>Giờ bay</h4>${gauge('hours', { h })}<div class="port-note">Mỗi ngày có học cộng một giờ bay. Nghỉ không bị trừ.</div><div class="port-note">Giờ bay: ${h}. Bài lái đã mở: ${n}/5.</div>`;
  }
  if (b.id === 'nc') return `<h4>Sửa câu sai</h4><div class="port-note">Những câu làm sai nằm trong Sổ lỗi. Làm lại đến khi đúng.</div><button class="port-btn go wide" data-go="wrong">Mở Sổ lỗi</button>`;
  if (b.id === 'cd') return `<h4>Nghe chép chính tả</h4><div class="port-note">Trong sương đài hay chết. Nghe kỹ từng câu.</div><button class="port-btn go wide" data-go="dict">Đi chép chính tả</button>`;
  if (b.id === 'cb') {
    const who = P.met(d).filter(w => !['lame', 'pip', 'daisy', 'black', 'cole', 'jack'].includes(w));
    return `<h4>Chọn đội bay</h4><div class="port-note">Giao việc cho những người bạn đã giúp. Kéo chân dung vào việc. Không có cách chọn sai.</div><div class="port-palette">${[...new Set([...CREW.map(c => c[2]), ...who])].map(w => `<div class="port-chip" data-chip="${w}" tabindex="0"><i data-face="${w}"></i><small class="tp-u">${esc(NAMES[w] || w)}</small></div>`).join('')}</div>${CREW.map(([k, job, def]) => `<label class="port-crew" data-job="${k}"><i class="port-mini" data-face="${d.crew?.[k] || def}"></i><span>${job}</span><select class="tp-u" data-crew="${k}">${[...new Set([def, ...who])].map(w => `<option value="${w}" ${(d.crew?.[k] || def) === w ? 'selected' : ''}>${esc(NAMES[w])}</option>`).join('')}</select></label>`).join('')}`;
  }
  if (b.id === 'bt') {
    const have = ITEMS.filter(i => P.hasItem(d, i.id)), beeps = Math.max(0, P.dayOf(d, studyN(), 5));
    const lost = ITEMS.filter(i => i.ch === 5), k = lost.findIndex(i => !P.hasItem(d, i.id)), next = lost[k], left = (k + 1) * 3 - beeps;
    return `<h4>Tủ trưng bày</h4><div class="port-note">Kéo kỷ vật vào ô.</div><div class="port-palette">${have.map(x => `<div class="port-chip" data-chip="${x.id}" tabindex="0"><i data-icon="${x.id}"></i><small class="tp-u">${esc(x.name)}</small></div>`).join('')}</div>${[0, 1, 2, 3, 4, 5].map(i => `<div class="port-case" data-cell="${i}"><i class="port-mini" data-icon="${d.case?.[i] || ''}"></i><select class="tp-u" data-case="${i}"><option value="">Ô trống</option>${have.map(x => `<option value="${x.id}" ${d.case?.[i] === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>${d.case?.[i] ? `<select class="tp-u" data-tag="${i}">${CASE_TAGS.map((s, j) => `<option value="${j}" ${(d.tag?.[i] || 0) === j ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}</div>`).join('')}
      <h4>Máy dò kỷ vật</h4>${gauge('beep', { left: Math.max(0, left), found: !next || left <= 0 })}<div class="port-note">Mỗi ngày có học máy bíp một lần. Nghỉ không bị mất.</div><div class="port-note">Đã bíp ${beeps} lần.</div>${!next ? '<div class="port-note">Đã tìm đủ kỷ vật của chương này.</div>' : left > 0 ? `<div class="port-note">Còn ${left} tiếng bíp nữa thì máy chỉ ra món tiếp theo.</div>` : `<div class="port-note">Món tiếp theo: <b class="tp-u">${esc(next.name)}</b></div>`}
      <button class="port-btn go wide" data-go="passport">Xem thẻ văn hóa</button>`;
  }
  if (b.id === 'hq') return `<h4>Thư và quà</h4><div class="port-note">Thư đến thì mở ở Hộp thư, thỉnh thoảng có kèm AP.</div><button class="port-btn go wide" data-go="mail">Mở Hộp thư</button>`;
  if (b.id === 'bd') return `<h4>Mở nước bằng AP</h4><div class="port-note">Mỗi nước mở ra là thêm một góc bản đồ.</div><button class="port-btn go wide" data-go="passport">Mở Passport</button>`;
  if (b.id === 'tl') return `<h4>Đêm triển lãm</h4><div class="port-note">Gian này dành cho đêm cả cảng xem đồ của chính mình. Chuyện diễn ra ở đây theo ngày học.</div>`;
  if (b.id === 'dp') {
    const names = P.met(d).filter(w => w !== 'elias'), days6 = Math.max(0, P.dayOf(d, studyN(), 6)), shown = names.slice(0, Math.min(names.length, days6));
    const hello = Object.entries(HELLO).filter(([cc]) => ap.isOpened(cc));
    return `<h4>Luyện phát âm</h4><button class="port-btn go wide" data-go="pron">Vào lộ trình phát âm</button>
      <h4>Sổ người gọi</h4><div class="port-note">Mỗi ngày có học thêm một giọng vào sổ. Nghỉ thì sổ đứng yên, không mất tên nào.</div>${shown.length ? `<div class="port-tags tp-u">${shown.map(w => `<span>${esc(NAMES[w] || w)}</span>`).join('')}</div><div class="port-note tp-u">Lame: ${esc(BOOK_SAY)}</div>` : '<div class="port-note">Sổ còn trống.</div>'}
      <h4>Giọng từ các cảng</h4>${hello.length ? hello.map(([cc, [name, say]]) => `<div class="port-task"><img class="port-lamp" alt="" src="${X.lampUrl(cc)}"><span class="port-grow"><b>${name}</b><small class="tp-u">${esc(say)}</small></span></div>`).join('') : '<div class="port-note">Mở nước trong Passport thì nước đó gửi một lời chào. Chưa mở vẫn xong chương.</div>'}`;
  }
  if (b.id === 'qt') return `<h4>Chuyến bay quốc tế</h4><div class="port-note">Bấm vào thì app chuyển sang tiếng đó.</div><button class="port-btn go wide" data-go="ja">Học tiếng Nhật</button><button class="port-btn go wide" data-go="ko">Học tiếng Hàn</button>`;
  if (b.id === 'ds') return `<h4>Viết chữ</h4><div class="port-note">Mỗi chữ viết là một dòng trên bảng giờ bay.</div><button class="port-btn go wide" data-go="write">Đi viết chữ</button>`;
  if (b.id === 'dg') return `<h4>Vé tuần</h4><div class="port-note">Ngồi dưới đèn, xem lại một tuần của mình.</div><button class="port-btn go wide" data-go="tix">Mở Vé tuần</button>${d.seen?.jz ? '<div class="port-note">Đèn gác sáng vào mỗi ngày bạn học. Ngày nghỉ đèn chỉ mờ đi.</div>' : ''}`;
  if (b.id === 'wh') {
    const lost = hardCards();
    return `<h4>Hành lý thất lạc</h4>${lost.length ? `<div class="port-note">${lost.length} món đang thất lạc. Nhớ đúng 3 lần liền thì tìm lại được.</div>
      <div class="port-tags">${lost.slice(0, 12).map(c => `<span class="gt">${esc(c.front)}</span>`).join('')}${lost.length > 12 ? `<span>+${lost.length - 12}</span>` : ''}</div><button class="port-btn go wide" data-go="hard">Đi tìm</button>`
      : '<div class="port-note">Không có từ khó nào bị thất lạc.</div>'}`;
  }
  const n = d.built?.['lp-bulb'] ? Math.min(40, streakCache) : 0;
  return `<h4>Chuỗi ngày</h4><div class="port-note">Chuỗi hiện tại: ${streakCache} ngày. ${d.built?.['lp-bulb'] ? `Đang sáng ${n}/40 đèn.` : 'Lắp bóng đèn thì mỗi ngày trong chuỗi thắp một đèn.'}</div>`;
}

function drawPanel(sum) {
  const el = ui.panel, i = K.ALL.findIndex(b => b.id === ui.sel);
  el.hidden = i < 0;
  ui.stage.classList.toggle('with-panel', i >= 0); // mở bảng thì cảnh thu lại, vẫn thấy đủ công trình
  layout();
  if (i < 0) return;
  const b = K.ALL[i], d = doc(), open = K.unlocked(d, i), y = el.scrollTop, same = el.dataset.b === b.id;
  el.dataset.b = b.id;
  el.innerHTML = `<div class="port-ph"><b>${b.name}</b><small>${K.doneCount(d, b)}/6 · ${K.total(b)} Gạch</small><button class="port-btn" data-a="shut" title="Đóng" aria-label="Đóng">✕</button></div>
    ${open ? '' : `<div class="port-note">Cần xây xong công trình trước đó.</div>`}
    <div class="port-func">${funcHtml(b, d)}${extraHtml(b, d, sum)}</div>
    <h4>Công trình nhỏ</h4>
    ${b.parts.map(p => d.built?.[p.id] ? `<div class="port-part done"><span class="port-grow">${p.name}</span><span class="port-ok">✓</span></div>`
      : `<div class="port-part"><span class="port-grow">${p.name}</span><button class="port-btn go" data-build="${p.id}" ${open && sum.balance >= p.cost && !scene.build ? '' : 'disabled'}>⛏ ${p.cost}</button></div>`).join('')}
    <button class="port-btn wide port-learn" data-go="${b.id === 'wh' ? 'hard' : 'cards'}">Đi học</button>`;
  decorate(el);
  el.scrollTop = same ? y : 0;
}

// bản đồ cảng (map.js): bấm vào công trình thì đổi sang chương đó và mở bảng của nó
// nhân vật đứng cạnh nhà của chương mình trên bản đồ nhìn từ trên; chưa gặp thì là bóng
function mapPeople(d, night) {
  const met = new Set(P.met(d)), own = A.sprites(night), [cx, cy] = M.center(1);
  // Lame, Daisy, Pip ở trước nhà ga
  const crew = ['lame', 'daisy', 'pip'].map((w, i) => ({ cv: own[w], x: Math.round(cx - 60 + i * 52), y: Math.round(cy + 56), met: true }));
  const list = [SPOT, SPOT2, SPOT3, SPOT4, SPOT5, SPOT6].flatMap((s, i) => Object.keys(s).map(w => [w, i + 1])).filter(([w], k, all) => all.findIndex(a => a[0] === w) === k && w in BODY_SIZE);
  return crew.concat(list.filter(([, ch]) => ch <= top(d)).slice(0, M.STAND.length).map(([w], k) => {
    const c = body(w); if (night) A.tint(c);
    return { cv: c, x: M.STAND[k][0], y: M.STAND[k][1], met: met.has(w) };
  }));
}
function closeMap() { const el = dlg && $('.port-map', dlg); if (el) { el.remove(); S.whoosh(); } }
// bảng giải thích Gạch: số liệu lấy từ core.js / cipher-core.js / tracker.js (bricks.js), vẽ kiểu pixel của cảng
function closeHelp() { const el = dlg && $('.port-help', dlg); if (el) { el.remove(); S.whoosh(); } }
async function openBricks() {
  if ($('.port-help', dlg)) return;
  const C = await import('../cipher-core.js');
  if (!dlg || $('.port-help', dlg)) return;
  const f = BR.facts({ passPct: tracker.PASS_PCT, cipher: C.BRICK_RANGE, doc: doc(), days: days(), today: vnDate() });
  const el = document.createElement('div');
  el.className = 'port-help'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tr('Gạch là gì?'));
  el.innerHTML = `<div class="port-top"><b class="port-title">${esc(tr('Gạch là gì?'))}</b><span class="port-grow"></span><button class="port-btn" data-h="x" title="${esc(tr('Đóng'))}" aria-label="${esc(tr('Đóng'))}">✕</button></div><div class="port-hbody">${BR.html(f, tr, esc)}</div>`;
  el.addEventListener('click', e => { if (e.target.closest('[data-h]') || e.target === el) closeHelp(); });
  ui.root.appendChild(el); S.whoosh();
  $('[data-h]', el).focus();
}
function openMap() {
  if ($('.port-map', dlg)) return;
  const d = doc(), night = isNight(), built = d.built || {}, el = document.createElement('div');
  el.className = 'port-map';
  el.innerHTML = `<div class="port-top"><b class="port-title">Bản đồ cảng</b><span class="port-grow"></span><button class="port-btn" data-m="out" title="Thu nhỏ" aria-label="Thu nhỏ">−</button><button class="port-btn" data-m="in" title="Phóng to" aria-label="Phóng to">＋</button><button class="port-btn" data-m="all">Xem cả cảng</button><button class="port-btn" data-m="x" title="Đóng" aria-label="Đóng">✕</button></div><div class="port-mapbox"><canvas></canvas></div>`;
  ui.root.appendChild(el);
  const cv = $('canvas', el), box = $('.port-mapbox', el), ended = !!d.seen?.jz;
  M.draw(cv, {
    top: top(d), night, lit: ended, fog: M.FOG(top(d), ended), people: mapPeople(d, night),
    states: Object.fromEntries(K.ALL.map(b => { const done = K.doneCount(d, b); return [b.id, { st: !done ? 0 : done < b.parts.length ? 1 : 2, lv: K.levelOf(d, b) }]; })),
    names: Object.fromEntries(K.ALL.map(b => [b.id, tr(b.name)])),
    labels: [1, 2, 3, 4, 5, 6].map(ch => `${tr('Chương')} ${ch}${ch > top(d) ? ' · ' + tr('chưa mở') : ''}`),
  });
  const v = M.viewer(box, cv, (x, y) => {
    const h = M.hit(x, y); if (!h || h.ch > top(doc())) { S.soft(); return; }
    closeMap(); ui.chap = h.ch; ui.sel = h.id; scene.key = ''; refresh();
  });
  el.addEventListener('click', e => {
    const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
    if (m === 'x') closeMap(); else if (m === 'all') v.all(); else v.zoom(m === 'in' ? 1.3 : 1 / 1.3);
  });
  v.focus(view()); S.whoosh();
}

function select(id) { ui.sel = id; refresh(); }

// mỗi người một việc: chọn người đang giữ việc khác thì hai bên đổi chỗ
function pickCrew(job, who) {
  const now = Object.fromEntries(CREW.map(([k, , def]) => [k, doc().crew?.[k] || def])), other = Object.keys(now).find(k => k !== job && now[k] === who);
  if (other) now[other] = now[job];
  save({ crew: { ...now, [job]: who } });
}

// tủ trưng bày: mỗi kỷ vật chỉ nằm một ô, đặt sang ô khác thì ô cũ trống
function fillCase(slot, id) {
  const next = { ...(doc().case || {}) };
  if (id) for (const k of Object.keys(next)) if (next[k] === id) next[k] = '';
  save({ case: { ...next, [slot]: id } });
}

function onClick(e) {
  const el = e.target.closest('button'); if (!el) return;
  const d = doc();
  if (el.dataset.b) { select(ui.sel === el.dataset.b ? null : el.dataset.b); return; }
  if (el.dataset.swap) { S.whoosh(); ui.chap = +el.dataset.swap; ui.sel = null; scene.key = ''; refresh(); return; }
  if (el.dataset.go) { goStudy(el.dataset.go); return; }
  if (el.dataset.build) {
    const p = K.PARTS[el.dataset.build];
    if (scene.build || !K.canBuild(d, days(), vnDate(), p.id)) return;
    scene.start(p);
    save({ built: { ...(d.built || {}), [p.id]: Date.now() } });
    keepHist();
    refresh();
    return;
  }
  const a = el.dataset.a;
  if (a === 'bag') { ui.story.bag(); return; }
  if (a === 'map') { openMap(); return; }
  if (a === 'bricks') { openBricks(); return; }
  if (a === 'shift') { startShift(); refresh(); return; }
  if (a === 'plane') { const next = X.PLANE.find(x => !ap.bought(x.key)); if (next && ap.spend(next.key, next.cost)) { S.fanfare(); refresh(); } return; }
  if (a === 'level') { const b = K.ALL.find(x => x.id === ui.sel); if (b && K.canLevel(d, b, days(), vnDate())) { save({ lv: { ...(d.lv || {}), [b.id]: K.levelOf(d, b) + 1 } }); S.fanfare(); refresh(); } return; }
  if (a === 'snip') { ui.story.snip(); return; }
  if (a === 'next') { const el = $('.port-next', dlg); if (el.classList.contains('open')) { clearTimeout(nextT); el.classList.remove('open'); } else openNext(el); return; }
  if (a === 'news') { if (!playNext()) ui.story.bag('story'); return; }
  if (a === 'exit') close();
  else if (a === 'shut') select(null);
  else if (a === 'mute') { save({ mute: !d.mute }); refresh(); }
  else if (a === 'amb') { save({ amb: !d.amb }); refresh(); }
  else if (a === 'fxv') { const i = FXV.indexOf(fxLevel(d)); save({ fxv: FXV[(i + 1) % FXV.length] }); refresh(); setLevel(FXV[(i + 1) % FXV.length]); S.chime(); }
  else if (a === 'night') { save({ night: !d.night ? 'day' : d.night === 'day' ? 'night' : '' }); refresh(); }
  else if (a === 'crate') {
    const dv = delivery(); if (!dv) return;
    save({ dec: { ...(d.dec || {}), [vnDate()]: dv[0] } });
    S.engine(); S.chime(); scene.crate = false; scene.burst(210, 188, ['#ffd25e', '#fff2b8', '#c9ced6'], 20, 2.6);
    scene.float(210, 170, dv[1] + ' ' + tr(dv[2]), 160); scene.key = '';
    refresh();
  }
}

function onTap(e) {
  if (!ui) return;
  const x = e.offsetX / ui.cv.clientWidth * A.W, y = e.offsetY / ui.cv.clientHeight * A.H; // offsetX đúng cả khi nội dung được xoay bằng CSS
  const hit = ([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d;
  const q = scene.pos(), d = doc();
  if (hit([q.pip[0], q.pip[1], q.pip[0] + 24, q.pip[1] + 28])) {
    scene.fly = 110; S.pip(); if (playNext("pip")) return;
    const now = Date.now(); taps = { n: now - taps.t < 2500 ? taps.n + 1 : 1, t: now };
    if (taps.n === 3) say("pip", SAYS.find(s => s[1] === "tap3")[2]); else chat("pip");
    return;
  }
  const person = scene.cast.find(([w, x, y]) => hit([x, y, x + BODY_SIZE[w][0], y + (w === "ruby" ? 28 : BODY_SIZE[w][1])]));
  if (person) { S.soft(); if (!playNext(person[0])) chat(person[0]); return; }
  if (hit([q.lame[0], q.lame[1], q.lame[0] + 52, q.lame[1] + 52])) { scene.jump = 30; S.hop(); if (!playNext("lame")) chat("lame"); return; }
  if (hit([q.daisy[0], q.daisy[1], q.daisy[0] + 40, q.daisy[1] + 58])) { scene.sweep = 70; S.sweep(); if (!playNext("daisy")) chat("daisy"); return; }
  if (scene.crate && hit([196, 172, 240, 200])) { S.soft(); select('rw'); return; }
  const G = boxes(), pid = Object.keys(G.BOX).find(k => hit(G.BOX[k]));
  if (pid) {
    const p = K.PARTS[pid], cx = (G.BOX[pid][0] + G.BOX[pid][2]) / 2, cy = Math.max(12, G.BOX[pid][1] - 3);
    S.soft(); scene.burst(cx, cy + 14, ['#ffd25e', '#fff'], 10, 1.8);
    scene.float(cx, cy, d.built?.[pid] ? tr(p.name) : tr(p.name) + ' · ' + p.cost + ' ' + tr('Gạch'), 90);
    select(p.b); return;
  }
  const z = Object.keys(G.ZONE).find(k => hit(G.ZONE[k]));
  if (z) { S.panel(); select(z); return; }
  scene.burst(x, y, ['#93a874', '#c9bfa6'], 6, 1.2);
  if (ui.sel) select(null);
}

// dữ liệu đổi (đồng bộ từ máy khác, học xong): vẽ lại
let sync = 0;
bus.on('store', c => { if (dlg && (c === 'prefs' || c === 'days' || c === 'cards' || c === '*')) { clearTimeout(sync); sync = setTimeout(refresh, 200); } });

export const _test = { settle, TRIP };
