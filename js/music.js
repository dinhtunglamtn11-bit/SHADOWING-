// Nhạc nền: hai danh sách riêng, mỗi danh sách tự trộn ngẫu nhiên và phát liên tục.
//   bg    = nhạc nền ở mọi mục NGOÀI Thế giới (Học, Thư viện, Ôn tập, Soạn, Nhiệm vụ)
//   world = nhạc riêng khi ĐỌC TOÀN MÀN HÌNH ở Thế giới (Article, Flash, Focus, Keyword); không bấm 📺 thì vẫn là nhạc nền, không bị ngắt (đổi được trong Cài đặt)
//   story = nhạc riêng khi đọc toàn màn hình ở Story (sách)
//   port1…port6 = nhạc Cảng AVION theo chương đang xem (body[data-pch]), port = nhạc chung của cảng
//   game = nhạc TEALAB, jetlag = nhạc khi mở JETLAG trong Ôn tập (body.jl-on do review.js bật)
// File lưu trong máy (IndexedDB, như video), không đồng bộ, không tốn dung lượng đám mây. Danh sách + cài đặt lưu riêng từng máy.
import { $, $$, esc, toast, bus, uid, pickFile, fmtMB, vnDate, addDays } from './util.js';
import * as tracker from './tracker.js';
import * as freeze from './freeze.js';
import { prefs, volOf } from './prefs.js';
import * as store from './store.js';
import { M } from './media.js';
import { muted, setMuted } from './sfx.js';
import { ask } from './ask.js';

const LKEY = 'musicLists', CKEY = 'musicCfg', PRE = 'mus_';
const PORT = ['port', 'port1', 'port2', 'port3', 'port4', 'port5', 'port6'];
const LISTS = ['bg', 'world', 'story', 'game', 'jetlag', 'aqua', 'combo', 'streak', 'stamp', ...PORT]; // combo, streak, stamp: bài mừng, phát một lần rồi quay về nhạc đang nghe
const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? d; } catch { return d; } };
let lists = (() => {
  const l = jget(LKEY, null);
  const all = o => Object.fromEntries(LISTS.map(k => [k, o[k] || []]));
  if (l) return all(l);
  const old = jget('musicList', []); // bản cũ chỉ có một danh sách: chuyển sang nhạc nền
  return all({ bg: Array.isArray(old) ? old : [] });
})();
let cfg = { bgOn: true, worldOn: true, storyOn: true, gameOn: true, jetlagOn: true, aquaOn: true, comboOn: true, streakOn: true, stampOn: true, ...Object.fromEntries(PORT.map(k => [k + 'On', true])), vol: 0.4, worldMode: 'full', fallback: 'bg', resume: true, fade: 0.6, duck: true, ...jget(CKEY, {}) };
const saveL = () => { try { localStorage.setItem(LKEY, JSON.stringify(lists)); } catch {} };
const saveC = () => { try { localStorage.setItem(CKEY, JSON.stringify(cfg)); } catch {} };

let aud = null, cur = null, curL = null, bags = Object.fromEntries(LISTS.map(k => [k, []])), forced = false, userPause = false, videoOn = false, hinted = false;
const pos = { bg: null, world: null, story: null, game: null, jetlag: null, aqua: null };
let special = null; // đang phát bài mừng: { l, ending } — trong lúc này không đổi sang danh sách khác
let hold = '', holdT = 0, queued = ''; // hold: đang chờ bài mừng nên chưa phát nhạc nền; queued: bài mừng xếp hàng sau bài đang phát // bài và vị trí đang nghe của từng danh sách, để quay lại đúng chỗ sau khi chuyển danh sách
let lastCtx = 'bg', rampT = 0, rampG = 0;
const tv = () => cfg.vol * volOf(curL || ctx()); // âm lượng chung × âm lượng riêng của danh sách đang phát (Cài đặt, đồng bộ qua prefs.vols)

// Danh sách nhạc theo chỗ bạn đang đứng. Mặc định chỉ khi ĐỌC TOÀN MÀN HÌNH (body.sp-reading, dùng chung cho Article / Flash / Focus / Keyword / Story)
// mới đổi sang nhạc Thế giới / Story; còn lại là nhạc nền, không bị ngắt. worldMode = 'enter' trả về cách cũ (vào Thế giới là đổi).
const reading = () => document.body.classList.contains('sp-reading');
const where = () => {
  if (document.body.dataset.aqua) return 'aqua'; // đang ở trong AQUA (trống thì dùng nhạc nền)
  if (document.body.dataset.pch) return 'port' + document.body.dataset.pch; // đang trong Cảng AVION
  if (document.body.dataset.view === 'tealab') return 'game'; // đang chơi TEALAB: nhạc riêng của game (trống thì dùng nhạc nền)
  if (document.body.dataset.view === 'review' && document.body.classList.contains('jl-on')) return 'jetlag'; // đang mở JETLAG trong Ôn tập: nhạc riêng (trống thì dùng nhạc nền)
  if (document.body.dataset.view !== 'world') return 'bg';
  if (cfg.worldMode !== 'enter' && !reading()) return 'bg';
  return document.body.dataset.wsec === 'story' ? 'story' : 'world';
};
const ctx = () => { // danh sách đọc trống hoặc đang tắt: giữ nhạc nền (hoặc im lặng nếu bạn chọn Tắt nhạc)
  const l = where();
  if (l.startsWith('port')) return [l, 'port'].find(k => lists[k]?.length && cfg[k + 'On']) || 'bg';
  const game = l === 'game' || l === 'jetlag' || l === 'aqua'; // game chưa có nhạc riêng (hoặc tắt): luôn dùng tạm nhạc nền; “Tắt nhạc” chỉ áp dụng cho nhạc đọc
  return l !== 'bg' && (game || cfg.fallback !== 'off') && (!lists[l].length || !cfg[l + 'On']) ? 'bg' : l;
};
const want = () => {
  const l = ctx();
  if (l.startsWith('port') && document.body.dataset.pmute) return false; // đã tắt tiếng trong cảng
  return !hold && !muted() && !videoOn && lists[l].length && (forced || (!userPause && cfg[l + 'On']));
};

function pick(l) { // túi trộn: mỗi bài phát một lượt rồi mới xáo lại
  const b = bags[l];
  if (!b.length) {
    bags[l] = lists[l].map(t => t.id).sort(() => Math.random() - 0.5);
    if (bags[l].length > 1 && bags[l][0] === cur) bags[l].push(bags[l].shift());
  }
  return bags[l].shift();
}
// Âm lượng tăng dần (chỉ khi bắt đầu nhạc mới / đổi danh sách). Dùng setInterval + một lần chốt cuối để tab chạy nền không bị kẹt ở âm lượng nhỏ.
function ramp(to, secs) {
  clearInterval(rampT); clearTimeout(rampG);
  if (!aud) return; if (!(secs > 0)) { aud.volume = to; return; }
  const from = aud.volume, t0 = performance.now();
  rampT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (secs * 1000)); aud.volume = from + (to - from) * k; if (k >= 1) clearInterval(rampT); }, 50);
  rampG = setTimeout(() => { clearInterval(rampT); aud.volume = to; }, secs * 1000 + 400);
}
async function play(id) {
  const l = ctx();
  if (!lists[l].length) return;
  clearTimeout(duckT);
  if (curL !== l || !lists[l].some(t => t.id === cur)) { cur = null; }
  const explicit = !!(id && lists[l].some(t => t.id === id)), rp = cfg.resume && pos[l] && lists[l].some(t => t.id === pos[l].id) ? pos[l] : null;
  id = explicit ? id : cur || (rp ? rp.id : pick(l));
  if (!id) return;
  let fadeIn = false;
  if (cur !== id || curL !== l || !aud.src) {
    const url = await store.assetURL(id);
    if (!url) { drop(l, id); return play(); }
    cur = id; curL = l; aud.src = url; aud.loop = lists[l].length === 1;
    if (rp && rp.id === id && !explicit && rp.t > 1) aud.addEventListener('loadedmetadata', () => { try { aud.currentTime = Math.min(rp.t, Math.max(0, (aud.duration || rp.t + 1) - 1)); } catch { /* bỏ qua */ } }, { once: true }); // quay lại đúng chỗ đang nghe
    fadeIn = cfg.fade > 0;
  }
  clearInterval(rampT); clearTimeout(rampG); aud.volume = fadeIn ? 0 : tv();
  try { await aud.play(); if (fadeIn) ramp(tv(), cfg.fade); } catch {
    aud.volume = tv();
    if (!hinted) { hinted = true; toast('Bấm 🎵 rồi “Phát” một lần để trình duyệt cho phép phát nhạc', 4000); }
  }
  draw();
}
function stop() { aud?.pause(); draw(); }
// ---------- nhạc nhường chỗ: vào mục học / ôn / bài tập thì nhạc nền nhỏ dần (0,6 giây) xuống 15%, lặng 0,6 giây, rồi to lại (1,8 giây) về đúng âm lượng đã cài ----------
// Chỉ khi đang nghe nhạc nền (ctx() === 'bg'); nhạc riêng của Thế giới, Story, game, JETLAG, cảng và bài mừng thì không đụng tới. Công tắc: cfg.duck.
let duckT = 0, lastDuck = 0;
function duck() {
  const now = performance.now();
  if (!cfg.duck || !aud || aud.paused || special || hold || curL !== 'bg' || ctx() !== 'bg' || now - lastDuck < 4000) return; // 4 giây: bấm liên tiếp không nhấp nháy
  lastDuck = now; clearTimeout(duckT);
  ramp(tv() * 0.15, 0.6);
  duckT = setTimeout(() => { if (aud && !aud.paused && !special && curL === 'bg') ramp(tv(), 1.8); }, 1200);
}
// danh sách nhạc cần dùng đã đổi (vào / thoát đọc toàn màn hình, đổi cài đặt): chuyển nhạc; không đổi thì không làm gì nên nhạc không bị ngắt
function recheck() {
  if (!aud || special) return; const c = ctx(); if (c === lastCtx) return;
  lastCtx = c; sync(); // giữ nguyên việc bạn đã chủ động dừng nhạc: bấm đọc toàn màn hình không tự bật nhạc lại
}
function next() { if (special) { endSpecial(); return; } if (want()) play(pick(ctx())); else { aud?.pause(); draw(); } }
const doorShut = () => window.__splashOn && !window.__splashOpened; // còn ở màn chờ, chưa chạm mở cửa: chưa phát gì
function sync() {
  if (doorShut()) return;
  if (special) { if (muted()) { queued = ''; endSpecial(); } return; }
  if (hold && !muted()) return;
  const l = ctx(); lastCtx = l;
  if (want()) { if (aud.paused || curL !== l) { if (curL !== l) { aud.pause(); cur = null; } play(); } }
  else if (!aud.paused) stop(); else draw();
}
// ---------- bài mừng (combo): nhạc đang nghe nhỏ dần, bài mừng vào dần, gần hết thì nhỏ dần rồi trả lại nhạc cũ ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
const ready = l => !!aud && !muted() && !videoOn && cfg[l + 'On'] && !!lists[l]?.length;
function release() { if (!hold) return; hold = ''; clearTimeout(holdT); sync(); }
export async function playSpecial(l) {
  if (hold === 'streak' && l !== 'streak') { if (l === 'stamp') queued = l; return false; } // bài mốc chuỗi đang đợi cú chạm đầu: không ai chen trước
  const swap = !!special && l === 'combo' && special.l === 'combo'; // mốc combo mới tới khi bài combo cũ còn phát: đổi sang bài khác ngay
  if (special && !swap) { if (l === 'stamp') queued = l; return false; } // dấu 4 / 5 sao: đợi bài trước xong rồi phát
  if (!ready(l)) { if (hold === l) release(); return false; }
  clearTimeout(duckT);
  const mine = (special = { l, ending: false, on: false, t0: performance.now(), tries: 3 });
  watchSpecial();
  return runSpecial(mine);
}
// Chọn bài và phát. Bài lỗi (không có file, không tải được) thì bỏ qua sang bài khác, tối đa 3 lần; hết lần thì trả nhạc cũ.
async function runSpecial(mine) {
  const l = mine.l, quick = l === 'combo'; // combo: nhạc cũ nhỏ dần chỉ ~0,3 giây
  let id = null, url = null;
  while (!url && mine.tries-- > 0 && lists[l].length) {
    id = pick(l); url = id && await store.assetURL(id);
    if (special !== mine) return false;
    if (!url && id) drop(l, id);
  }
  if (!url) { failSpecial(mine); return false; }
  if (!aud.paused) { const f = quick ? 0.3 : 1.4; ramp(0, f); await wait(f * 1000 + 50); }
  if (special !== mine) return false;
  aud.pause(); cur = id; curL = l; aud.src = url; aud.loop = false; mine.id = id;
  clearInterval(rampT); clearTimeout(rampG); aud.volume = 0;
  try { await aud.play(); } catch (e) { if (special !== mine) return false; if (e?.name === 'NotSupportedError') drop(l, id); if (mine.tries > 0 && lists[l].length > 1) return runSpecial(mine); failSpecial(mine); return false; }
  if (special !== mine) return false;
  mine.on = true; mine.seen = performance.now(); mine.ct = -1;
  ramp(tv(), quick ? 1 : 2.2);
  hold = ''; clearTimeout(holdT);
  draw();
  return true;
}
// Bài mừng không chạy được: thôi, trả lại nhạc cũ (không để biến special kẹt làm các mốc sau im luôn)
function failSpecial(mine) {
  if (special !== mine) return;
  if (hold !== 'streak') hold = ''; // mốc chuỗi đang đợi cú chạm thì giữ nguyên để thử lại
  endSpecial();
}
// Đồng hồ canh: mỗi 1,5 giây xem bài mừng còn sống không. Không bắt đầu được sau 12 giây, bị dừng (ai đó bấm Dừng), hết bài mà 'ended' không bắn,
// hoặc đứng yên 8 giây (mạng đứt, tải treo) thì kết thúc, để mốc sau phát được.
let swT = 0;
function watchSpecial() {
  clearInterval(swT);
  swT = setInterval(() => {
    const s = special;
    if (!s) { clearInterval(swT); return; }
    const now = performance.now();
    if (!s.on) { if (now - s.t0 > 12000) failSpecial(s); return; }
    if (aud.paused || aud.ended || (aud.duration && aud.currentTime >= aud.duration - 0.05)) { endSpecial(); return; }
    if (aud.currentTime !== s.ct) { s.ct = aud.currentTime; s.seen = now; } else if (now - s.seen > 8000) endSpecial();
  }, 1500);
}

function endSpecial() {
  if (!special) return;
  special = null; clearInterval(swT); aud.pause(); cur = null; curL = null;
  if (queued) { const l = queued; queued = ''; playSpecial(l).then(ok => { if (!ok) sync(); }); return; }
  const keep = cfg.fade; cfg.fade = Math.max(keep, 2); // nhạc cũ trở lại từ từ, không đột ngột
  sync();
  setTimeout(() => { cfg.fade = keep; }, 100);
}
function fadeTail() { // 2 giây cuối của bài mừng: nhỏ dần
  if (!special || special.ending || !aud.duration || aud.duration - aud.currentTime > 2.2) return;
  special.ending = true; ramp(0, Math.max(0.2, aud.duration - aud.currentTime - 0.1));
}
// ---------- dấu 4 / 5 sao: vào Nhiệm vụ thì nhạc nền nhỏ dần và tạm dừng, dấu đóng xong mới phát bài mừng ----------
function stampHold() {
  if (special || hold === 'streak' || !ready('stamp')) return;
  hold = 'stamp';
  if (!aud.paused) { ramp(0, 0.9); setTimeout(() => { if (hold === 'stamp' && !special) aud.pause(); }, 950); }
  clearTimeout(holdT); holdT = setTimeout(() => { if (hold === 'stamp' && !special) release(); }, 20000); // dấu không đóng được (rời trang…): trả nhạc nền
}
const stampSong = level => setTimeout(() => playSpecial('stamp'), level >= 5 ? 2600 : 1500); // đợi tiếng đóng dấu dứt

// ---------- mốc chuỗi 5, 10, 15…: sáng hôm sau khi đạt mốc, bài đầu tiên nghe trong ngày ----------
const SKEY = 'streakSong';
export function streakDue(today = vnDate()) {
  const m = tracker.byDate(), goal = (prefs.goalMin || 15) * 60, y = addDays(today, -1);
  if (!freeze.reached(m.get(y), goal)) return false;
  const days = freeze.calc(m, goal, y).days;
  return days > 0 && days % 5 === 0;
}
function streakSong() {
  let seen = '';
  try { seen = localStorage.getItem(SKEY) || ''; } catch { /* bỏ qua */ }
  const today = vnDate();
  if (seen === today || !ready('streak') || !streakDue(today)) return;
  hold = 'streak'; // nhạc nền đợi bài này xong
  const go = async () => {
    if (hold !== 'streak' || doorShut()) return;
    if (await playSpecial('streak')) { try { localStorage.setItem(SKEY, today); } catch { /* bỏ qua */ } done(); }
    else if (hold !== 'streak') done();
  };
  const done = () => { removeEventListener('splash-open', go); document.removeEventListener('click', go, true); };
  addEventListener('splash-open', go); // chạm mở cửa ở màn chờ sân bay là bắt đầu
  document.addEventListener('click', go, true); // trình duyệt chặn tự phát thì lần chạm kế tiếp
}

function drop(l, id) {
  lists[l] = lists[l].filter(t => t.id !== id); bags[l] = bags[l].filter(x => x !== id);
  if (cur === id) { cur = null; aud?.pause(); }
  saveL(); store.delAsset(id);
}

async function add(l) {
  const files = (await pickFile('audio/*,.mp3,.m4a,.ogg,.wav,.aac,.flac', true)).filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|ogg|wav|aac|flac|opus)$/i.test(f.name));
  if (!files.length) return;
  let n = 0;
  for (const f of files) {
    const id = PRE + uid();
    try { await store.putAsset(id, f, f.name); lists[l].push({ id, name: f.name.replace(/\.[^.]+$/, ''), size: f.size }); n++; }
    catch (e) { toast('Không lưu được ' + f.name + ': ' + (e.message || e), 4000); }
  }
  saveL();
  if (n) { bags[l] = []; toast(`Đã thêm ${n} bài nhạc`, 1800); sync(); }
  draw();
}

function draw() {
  const dlg = $('#musicBox'); if (!dlg) return;
  $('#muVol').value = Math.round(cfg.vol * 100);
  for (const [sel, key] of [['#muMode', 'worldMode'], ['#muFb', 'fallback']]) $$(`${sel} button[data-v]`, dlg).forEach(b => b.classList.toggle('on', b.dataset.v === cfg[key]));
  const rb = $('#muResume', dlg); if (rb) { rb.classList.toggle('on', !!cfg.resume); rb.textContent = cfg.resume ? '☑ Bật' : '☐ Tắt'; }
  const fd = $('#muFade', dlg); if (fd) fd.value = String(cfg.fade);
  const dk = $('#muDuck', dlg); if (dk) { dk.classList.toggle('on', !!cfg.duck); dk.textContent = cfg.duck ? '☑ Bật' : '☐ Tắt'; }
  const playing = !!aud && !aud.paused;
  $('#muPlay').textContent = playing ? '⏸ Dừng' : '▶ Phát';
  const t = playing && curL ? lists[curL].find(x => x.id === cur) : null;
  $('#muNow').innerHTML = t ? `${curL === 'world' ? '🌍' : curL === 'story' ? '📖' : curL === 'game' ? '🍵' : curL === 'jetlag' ? '✈️' : curL === 'aqua' ? '🐠' : curL === 'combo' ? '🔥' : curL === 'streak' ? '📅' : curL === 'stamp' ? '🏆' : curL.startsWith('port') ? '🛫' : '🎧'} Đang phát: <b class="gt mu-name">${esc(t.name)}</b>` : 'Đang dừng.';
  for (const l of LISTS) {
    const sec = $(`.mu-sec[data-l="${l}"]`, dlg), on = cfg[l + 'On'];
    const tg = $('[data-on]', sec); tg.classList.toggle('on', on); tg.textContent = on ? '☑ Bật' : '☐ Tắt';
    $('.mu-list', sec).innerHTML = lists[l].length
      ? lists[l].map(x => `<div class="mu-row ${playing && x.id === cur ? 'on' : ''}"><span class="mu-name grow">${esc(x.name)}</span><small class="dim">${fmtMB(x.size || 0)}</small><button class="btn" data-del="${x.id}" title="Xóa bài này">✕</button></div>`).join('')
      : '<div class="dim">Chưa có bài nào.</div>';
  }
}

export function init() {
  const dlg = $('#musicBox'); if (!dlg) return;
  aud = Object.assign(new Audio(), { preload: 'auto' });
  aud.addEventListener('ended', next);
  aud.addEventListener('timeupdate', () => { if (special) { fadeTail(); return; } if (cur && curL) pos[curL] = { id: cur, t: aud.currentTime }; });
  bus.on('combo-music', () => playSpecial('combo'));
  bus.on('stamp-hold', stampHold);
  bus.on('stamp-music', stampSong);
  streakSong();
  addEventListener('splash-open', () => { if (!hold && !special) sync(); }); // chạm mở cửa là nhạc nền chạy, không phải đợi đổi mục
  aud.addEventListener('error', () => {
    const s = special;
    if (s) { // bài mừng hỏng giữa chừng: bỏ bài đó, thử bài khác trong danh sách, không còn thì trả nhạc cũ
      if (!s.on) return; // chưa phát được: runSpecial tự xử lý khi play() báo lỗi
      drop(s.l, s.id); s.on = false; s.t0 = performance.now();
      if (s.tries > 0 && lists[s.l].length) runSpecial(s); else failSpecial(s);
      return;
    }
    if (cur && curL) { const id = cur, l = curL; toast('Không phát được một bài nhạc, đã bỏ qua', 2500); drop(l, id); next(); } });
  aud.addEventListener('pause', draw); aud.addEventListener('play', draw);
  dlg.addEventListener('click', async e => {
    const sec = e.target.closest('.mu-sec'); if (!sec) return;
    const l = sec.dataset.l, b = e.target.closest('button'); if (!b) return;
    if (b.matches('[data-on]')) { cfg[l + 'On'] = !cfg[l + 'On']; saveC(); userPause = false; forced = false; sync(); draw(); }
    else if (b.matches('[data-add]')) add(l);
    else if (b.matches('[data-clr]')) { if (lists[l].length && await ask('Xóa hết nhạc trong danh sách này?')) { [...lists[l]].forEach(t => drop(l, t.id)); forced = false; sync(); draw(); } }
    else if (b.dataset.del) { const was = cur === b.dataset.del; drop(l, b.dataset.del); if (was) next(); draw(); }
  });
  $('#muPlay').onclick = () => {
    if (!lists[ctx()].length) { toast('Danh sách này chưa có bài nào: bấm “＋ Thêm nhạc” bên dưới', 3000); return; }
    hold = ''; queued = ''; // người dùng tự bấm: bỏ mọi chờ đợi bài mừng
    if (!aud.paused) { forced = false; userPause = true; stop(); } else { if (muted()) setMuted(false); forced = true; userPause = false; videoOn = false; play(); }
  };
  $('#muNext').onclick = () => { if (!lists[ctx()].length) return; forced = forced || !userPause; userPause = false; play(pick(ctx())); };
  $('#muPrev').onclick = () => { aud.currentTime = 0; };
  $('#muVol').oninput = e => { cfg.vol = (+e.target.value || 0) / 100; clearInterval(rampT); clearTimeout(rampG); if (!special?.ending) aud.volume = tv(); };
  $('#muVol').onchange = saveC;
  // tùy chỉnh chuyển nhạc: lúc nào đổi sang nhạc Thế giới, danh sách trống thì sao, quay lại đúng bài, mờ dần
  const segs = { '#muMode': ['worldMode', ['full', 'enter']], '#muFb': ['fallback', ['bg', 'off']] };
  for (const [sel, [key]] of Object.entries(segs)) $(sel)?.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; cfg[key] = b.dataset.v; saveC(); recheck(); draw(); });
  $('#muResume')?.addEventListener('click', () => { cfg.resume = !cfg.resume; saveC(); draw(); });
  $('#muFade')?.addEventListener('change', e => { cfg.fade = +e.target.value || 0; saveC(); });
  $('#muDuck')?.addEventListener('click', () => { cfg.duck = !cfg.duck; saveC(); draw(); });
  bus.on('duck', duck); // phát từ ôn thẻ, bài tập, đề; vào mục Ôn tập thì tự gọi ở dưới
  // vào / thoát chế độ đọc toàn màn hình (class sp-reading trên body) hoặc đổi mục: đổi danh sách nhạc nếu cần
  new MutationObserver(m => (m.some(x => x.attributeName === 'data-pmute') ? aud && sync() : recheck())).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-view', 'data-wsec', 'data-pch', 'data-pmute', 'data-aqua'] });
  bus.on('mute', () => { sync(); draw(); }); // nút âm thanh chung ở đầu trang
  bus.on('settingsOpen', draw);
  bus.on('vols', k => { if (aud && k === curL && !special?.ending) { clearInterval(rampT); clearTimeout(rampG); aud.volume = tv(); } }); // kéo thanh âm lượng riêng của danh sách đang phát: nghe đổi ngay
  bus.on('wsec', () => { userPause = false; forced = false; sync(); }); // đổi giữa Article / Flash / Focus / Story trong Thế giới
  // đổi mục: vào Thế giới thì chuyển sang nhạc Thế giới, ra ngoài thì về nhạc nền
  bus.on('show', v => { userPause = false; forced = false; sync(); if (v === 'review') duck(); });
  // video / âm thanh bài học đang phát thì nhạc tạm nghỉ để không lẫn tiếng
  M.addEventListener('play', () => { videoOn = true; special = null; queued = ''; hold = ''; if (!aud.paused) aud.pause(); });
  M.addEventListener('pause', () => { videoOn = false; sync(); });
  M.addEventListener('ended', () => { videoOn = false; sync(); });
  draw();
}
