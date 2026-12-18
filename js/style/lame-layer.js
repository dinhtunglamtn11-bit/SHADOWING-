// Lame với đồ mới: hiệu ứng quanh người, hoạt ảnh lúc rảnh, khung câu thoại và các trò tương tác (giữ tay trên Lame để mở).
// Chỉ vẽ khi Lame đang hiện; tắt chuyển động trong Cài đặt (hoặc của máy) thì không có hiệu ứng và hoạt ảnh.
import { uiLang } from '../i18n.js';
import { bus } from '../util.js';
import { getUi } from '../settings.js';
import * as store from '../store.js';
import * as sfx from '../sfx.js';
import { prefs, volOf } from '../prefs.js';
import { BY_ID, ownedOf } from './data.js';
import { AURA, IDLE, SAY, setWords } from './art-lame.js';

const t = (vi, en) => (uiLang === 'vi' ? vi : en);
const UX = -18, UY = -18, UW = 52, UH = 48; // khung lớp phủ, tính bằng ô của Lame
const DPR = () => Math.min(2, devicePixelRatio || 1);
const moving = () => getUi().motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden;
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
let H = null; // { edge, rect, eq, owned, deco, face, say }
let cv = null, raf = 0, last = 0, idle = null, nextIdle = 0, lastPos = null, moved = 0, scene = null, lastTouch = Date.now();

const shown = () => H && H.edge && !H.edge.hidden && H.edge.getClientRects().length > 0 && getUi().lame !== 'off';
const aura = () => { const it = BY_ID[H.deco('aura')]; return it && it.cat === 'aura' ? it.key : ''; };
// chỗ thân Lame trên màn hình: gốc (ô 0,0 của thân) và cỡ một ô
function geo() {
  const r = H.rect(), eq = H.eq(), cols = 16 + (eq.pet ? 10 : 0) + (eq.hold ? 10 : 0), u = r.width / cols;
  return { u, x: r.left + (eq.pet ? 10 : 0) * u, y: r.top + r.height - 26 * u };
}
function canvas() {
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'lameFx'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); }
  return cv;
}
function frame(now) {
  raf = 0;
  if (!shown() || !moving()) { stopIdle(); cv?.remove(); cv = null; return; }
  const key = aura();
  if (!key && !idle) { cv?.remove(); cv = null; return; }
  raf = requestAnimationFrame(frame);
  if (now - last < 32) return; // ~30 khung/giây là đủ
  last = now;
  const g = geo(), c0 = canvas(), w = Math.round(UW * g.u), h = Math.round(UH * g.u), d = DPR();
  if (c0.width !== w * d || c0.height !== h * d) { c0.width = w * d; c0.height = h * d; c0.style.width = w + 'px'; c0.style.height = h + 'px'; }
  c0.style.left = Math.round(g.x + UX * g.u) + 'px'; c0.style.top = Math.round(g.y + UY * g.u) + 'px';
  const c = c0.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c0.width, c0.height);
  c.setTransform(g.u * d, 0, 0, g.u * d, -UX * g.u * d, -UY * g.u * d);
  moved = Math.max(moved * 0.92, lastPos ? Math.hypot(g.x - lastPos.x, g.y - lastPos.y) / 4 : 0); lastPos = g;
  const tt = now / 1000;
  if (key) AURA[key](c, tt, moved);
  if (idle) {
    const a = IDLE[idle.key], u = (now - idle.t0) / a.ms;
    if (u >= 1) stopIdle();
    else {
      const p = a.pose?.(u, tt) || {}; // nhún / nghiêng thân Lame bằng thuộc tính riêng nên không đè lên động tác sẵn có
      H.edge.style.translate = p.dy ? `0 ${p.dy * g.u}px` : ''; H.edge.style.scale = p.sy ? `1 ${p.sy}` : ''; H.edge.style.rotate = p.rot ? `${p.rot}deg` : '';
      a.draw(c, tt, u, idle);
    }
  }
}
export function kick() { if (!raf && H && shown() && moving() && (aura() || idle)) raf = requestAnimationFrame(frame); }
function stopIdle() {
  if (!idle) return; idle = null; nextIdle = Date.now() + 25000 + rnd(20000);
  if (H?.edge) H.edge.style.translate = H.edge.style.scale = H.edge.style.rotate = '';
}
export function playIdle(key) { if (!IDLE[key] || !shown() || !moving() || scene) return false; stopIdle(); idle = { key, t0: performance.now(), step: 0 }; kick(); return true; }
function tick() {
  if (!shown() || document.hidden) return;
  kick();
  if (idle || scene || Date.now() < nextIdle || Date.now() - lastTouch < 12000) return;
  const keys = ownedOf(H.owned(), 'idle');
  if (keys.length) playIdle(pick(keys)); else nextIdle = Date.now() + 30000;
}

// ---------- khung câu thoại ----------
export function dress(b) {
  const it = BY_ID[H?.deco('say')]; const s = it && SAY[it.key]; if (!s) return;
  b.classList.add('st-say'); b.style.color = s.ink;
  const d = DPR(), c0 = document.createElement('canvas'), c = c0.getContext('2d');
  c0.width = c0.height = 0; b.append(c0);
  let W = 0, Hh = 0;
  // đo lại mỗi khung: bong bóng còn được xếp chỗ (và có thể xuống dòng) sau khi gọi hàm này
  const draw = now => {
    if (!b.isConnected) return;
    const w = b.offsetWidth + 16, h = b.offsetHeight + 16;
    if (w !== W || h !== Hh) { W = w; Hh = h; c0.width = W * d; c0.height = Hh * d; c0.style.width = W + 'px'; c0.style.height = Hh + 'px'; }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, Hh); s.draw(c, W, Hh, now / 1000);
    if (moving()) requestAnimationFrame(draw);
  };
  queueMicrotask(() => draw(performance.now()));
}

// ---------- trò tương tác ----------
// mỗi trò dựng trên một lớp phủ toàn màn hình; đóng lớp là trả Lame về như cũ
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function open(ms) {
  close(); stopIdle();
  const root = el('div', 'st-scene'), timers = [];
  document.body.append(root);
  scene = { root, timers, off: [] , at: (f, d) => timers.push(setTimeout(f, d)), every: (f, d) => timers.push(setInterval(f, d)) };
  if (ms) scene.at(close, ms);
  return scene;
}
export function close() {
  if (!scene) return; const s = scene; scene = null;
  s.timers.forEach(x => { clearTimeout(x); clearInterval(x); }); s.off.forEach(f => f()); s.root.remove();
  if (H?.edge) { H.edge.style.translate = H.edge.style.scale = H.edge.style.rotate = H.edge.style.opacity = ''; }
  nextIdle = Date.now() + 25000;
}
const spot = (dx = 8, dy = 8) => { const g = geo(); return { x: g.x + dx * g.u, y: g.y + dy * g.u, u: g.u }; };
const place = (e, x, y) => { e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(y) + 'px'; return e; };
function pop(s, ch, x, y, size = 26) { const e = place(el('span', 'st-pop', ch), x + rnd(30) - 15, y); e.style.fontSize = size + 'px'; s.root.append(e); e.addEventListener('animationend', () => e.remove()); }
const body = (frames, ms) => moving() && H.edge.animate(frames, { duration: ms, easing: 'ease-in-out', composite: 'add' });
const hop = (h = 18) => body([{ transform: 'translateY(0)' }, { transform: `translateY(${-h}px)` }, { transform: 'translateY(0)' }], 420);
const panel = (s, title) => { const p = el('div', 'st-panel'); const head = el('div', 'st-head'); head.append(el('b', '', title)); const x = el('button', 'st-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', t('Đóng', 'Close')); x.onclick = close; head.append(x); p.append(head); s.root.append(p); return p; };
const btn = (text, fn, cls = 'btn') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659];
let ac = null;
function tone(f, len = 0.35) {
  // theo cả thanh âm lượng chung và mục “Hiệu ứng” (mặc định chung 60% → 0.12)
  const vol = 0.2 * prefs.sfxVol * volOf('fx');
  if (sfx.muted() || !prefs.sfx || !(vol > 0.001)) return;
  try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + len); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + len); } catch { /* máy không phát được thì thôi */ }
}

const GAMES = {
  pat() { const s = open(6000), p = spot(8, 3), hand = place(el('span', 'st-hand', '🖐️'), p.x, p.y); s.root.append(hand); H.face('happy', 5500); for (let i = 0; i < 6; i++) s.at(() => { pop(s, '💕', p.x, p.y - 10); body([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.93)' }, { transform: 'scaleY(1)' }], 380); }, 500 + i * 700); },
  highfive() { const s = open(9000), p = spot(19, 14), hand = place(btn('✋', () => { sfx.play('right'); H.face('happy', 1500); hop(); for (let i = 0; i < 6; i++) pop(s, pick(['✨', '👏', '⭐']), p.x, p.y - rnd(20)); hand.remove(); s.at(close, 1300); }, 'st-touch'), p.x, p.y); s.root.append(hand); H.say(t('Đập tay nào!', 'High five!')); },
  tickle() { const s = open(5000), p = spot(8, 16); H.face('happy', 4500); H.say(t('Á nhột! Ha ha ha', 'That tickles!')); for (let i = 0; i < 8; i++) s.at(() => { pop(s, i % 2 ? '😆' : 'ha', p.x, p.y - 30, 20); body([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(0)' }], 360); }, i * 450); },
  feed() { const s = open(7000), to = spot(8, 12.5), cake = place(el('span', 'st-fly', '🧁'), to.x < innerWidth / 2 ? to.x + 140 : to.x - 140, to.y - 120); s.root.append(cake); s.at(() => place(cake, to.x, to.y), 60); s.at(() => { cake.remove(); H.face('love', 2500); hop(10); for (let i = 0; i < 5; i++) pop(s, pick(['😋', '💗', '✨']), to.x, to.y - 30); H.say(t('Ngon quá!', 'Yummy!')); s.at(close, 1800); }, 1000); },
  catch() {
    const s = open(), p = panel(s, t('Ném bóng cho Lame đỡ', 'Play catch')), info = el('div', 'st-info', t('Chạm bóng để ném về Lame. Lượt: 0', 'Tap the ball to throw it back. Rally: 0')); p.append(info);
    const ball = btn('🎈', null, 'st-touch st-ball'); s.root.append(ball); let n = 0, timer = 0;
    const toLame = () => { const q = spot(8, 8); ball.disabled = true; place(ball, q.x, q.y); s.at(() => { hop(14); H.face('happy', 700); sfx.play('tap'); toYou(); }, 620); };
    const toYou = () => { ball.disabled = false; place(ball, 40 + rnd(Math.max(60, innerWidth - 100)), innerHeight * 0.3 + rnd(innerHeight * 0.3)); clearTimeout(timer); timer = setTimeout(() => { info.textContent = t(`Rơi mất rồi! Bạn và Lame chuyền được ${n} lượt.`, `Dropped! You rallied ${n} times.`); ball.remove(); H.face('sad', 1500); s.at(close, 2500); }, Math.max(1100, 2600 - n * 90)); s.timers.push(timer); };
    ball.onclick = () => { clearTimeout(timer); n++; info.textContent = t(`Lượt: ${n}`, `Rally: ${n}`); toLame(); };
    const q = spot(8, 8); place(ball, q.x, q.y); s.at(toYou, 100);
  },
  drag() {
    const s = open(), p = panel(s, t('Bế Lame đi chỗ khác', 'Carry Lame')); p.append(el('div', 'st-info', t('Kéo nắm tay bên dưới, Lame đi theo. Đóng bảng thì Lame tự chạy về.', 'Drag the hand; Lame follows. Close to send Lame back.')));
    const q = spot(8, -3), hand = place(btn('✊', null, 'st-touch'), q.x, q.y); s.root.append(hand); let dx = 0, dy = 0, from = null;
    hand.onpointerdown = e => { from = { x: e.clientX - dx, y: e.clientY - dy }; hand.setPointerCapture(e.pointerId); H.face('wow', 0); };
    hand.onpointermove = e => { if (!from) return; dx = e.clientX - from.x; dy = e.clientY - from.y; H.edge.style.translate = `${dx}px ${dy}px`; place(hand, q.x + dx, q.y + dy); };
    hand.onpointerup = () => { from = null; H.face('happy', 1500); hop(12); };
    s.off.push(() => H.face('normal', 1));
  },
  umbrella() { const s = open(8000), p = spot(8, -2), um = place(el('span', 'st-um', '☂️'), p.x, p.y); um.style.fontSize = Math.max(34, p.u * 17) + 'px'; for (let i = 0; i < 46; i++) { const d = el('i', 'st-rain'); d.style.left = p.x - 120 + rnd(240) + 'px'; d.style.top = p.y - 110 + 'px'; d.style.animationDelay = Math.random() + 's'; s.root.append(d); } s.root.append(um); H.face('happy', 7000); H.say(t('Không ướt nữa rồi!', 'Nice and dry!')); },
  photo() {
    const s = open(9000); H.say(t('Cười lên nào!', 'Say cheese!')); hop(8); H.face('wink', 1600);
    s.at(() => { s.root.append(el('div', 'st-flash')); sfx.play('unlock'); const card = el('figure', 'st-polaroid'), im = el('canvas'); im.width = H.edge.width; im.height = H.edge.height; im.getContext('2d').drawImage(H.edge, 0, 0); card.append(im, el('figcaption', '', new Date().toLocaleDateString(uiLang === 'vi' ? 'vi-VN' : 'en-US'))); card.onclick = close; s.root.append(card); }, 900);
  },
  rps() {
    const s = open(), p = panel(s, t('Oẳn tù tì', 'Rock paper scissors')), info = el('div', 'st-info', t('Bạn ra gì?', 'Your move?')), row = el('div', 'st-row'); p.append(info, row);
    const hands = ['✊', '✋', '✌️']; let me = 0, lame = 0;
    hands.forEach((h, i) => row.append(btn(h, () => { const k = rnd(3), r = (i - k + 3) % 3; if (r === 1) me++; else if (r === 2) lame++; info.textContent = `${t('Bạn', 'You')} ${h}  ·  Lame ${hands[k]} → ${r === 0 ? t('Hòa', 'Draw') : r === 1 ? t('Bạn thắng!', 'You win!') : t('Lame thắng!', 'Lame wins!')}  (${me}–${lame})`; H.face(r === 1 ? 'sad' : 'happy', 1200); hop(10); }, 'btn st-big')));
  },
  hide() {
    const s = open(), p = panel(s, t('Trốn tìm', 'Hide and seek')), info = el('div', 'st-info', t('Lame đã trốn sau một bụi cây. Bạn đoán bụi nào?', 'Lame is behind one bush. Which one?')); p.append(info);
    H.edge.style.opacity = '0'; const at = rnd(3); let tries = 0;
    for (let i = 0; i < 3; i++) { const b = btn('🌳', () => { tries++; if (i === at) { b.textContent = '🙋'; H.edge.style.opacity = ''; hop(); sfx.play('reward'); info.textContent = t(`Tìm ra rồi sau ${tries} lần!`, `Found in ${tries} tries!`); s.at(close, 2200); } else { b.textContent = '🍃'; b.disabled = true; sfx.play('wrong'); } }, 'st-touch st-bush'); place(b, innerWidth * (0.2 + i * 0.3), innerHeight * (0.4 + rnd(20) / 100)); s.root.append(b); }
  },
  drum() {
    const s = open(), p = panel(s, t('Đánh trống theo nhịp', 'Drum beat')), info = el('div', 'st-info', t('Gõ 8 nhịp thật đều, Lame nhảy theo.', 'Tap 8 even beats.')); p.append(info);
    let beats = [];
    p.append(btn('🥁', () => { beats.push(performance.now()); tone(beats.length % 2 ? 110 : 150, 0.18); hop(12); if (beats.length < 8) { info.textContent = `${beats.length}/8`; return; } const gap = beats.slice(1).map((v, i) => v - beats[i]), avg = gap.reduce((a, b) => a + b, 0) / gap.length, off = gap.reduce((a, b) => a + Math.abs(b - avg), 0) / gap.length / avg; info.textContent = off < 0.1 ? t('Đều tăm tắp! Lame phục lăn.', 'Perfect rhythm!') : off < 0.22 ? t('Khá đều đấy!', 'Pretty steady!') : t('Hơi loạn nhịp, gõ lại nhé.', 'A bit off, try again.'); H.face(off < 0.22 ? 'happy' : 'wow', 1500); beats = []; }, 'btn st-big'));
  },
  fortune() {
    const s = open(), p = panel(s, t('Bói bài vui', 'Daily fortune')), info = el('div', 'st-info', t('Chọn một lá (mỗi ngày một quẻ).', 'Pick a card.')), row = el('div', 'st-row'); p.append(info, row);
    const F = [['Hôm nay học một từ là nhớ luôn.', 'Words will stick today.'], ['Có một câu khó đang chờ bạn, và bạn sẽ thắng nó.', 'You will beat a hard sentence.'], ['Nghe lại một đoạn cũ, bạn sẽ thấy mình tiến bộ.', 'Replay something old; you have grown.'], ['Nói to lên, giọng bạn hôm nay rất ổn.', 'Speak up, you sound good today.'], ['Uống miếng nước rồi ôn tiếp nhé.', 'Sip some water, then review.'], ['Chuỗi ngày đang đẹp, đừng bỏ.', 'Keep the streak going.'], ['Một trang đọc ngắn sẽ mang lại điều hay.', 'A short read brings luck.'], ['Ôn thẻ sớm thì tối ngủ ngon.', 'Review early, sleep well.']];
    const today = new Date(), seed = today.getDate() * 7 + today.getMonth() * 31;
    for (let i = 0; i < 3; i++) row.append(btn('🂠', e => { const f = F[(seed + i * 3) % F.length]; e.currentTarget.textContent = '🌟'; info.textContent = t(f[0], f[1]); row.querySelectorAll('button').forEach(b => { b.disabled = true; }); H.face('wink', 1500); hop(8); }, 'btn st-big'));
  },
  fly() {
    const s = open(20000), p = panel(s, t('Cưỡi Lame bay', 'Fly with Lame')), info = el('div', 'st-info', t('Giữ và kéo trên màn hình để lái, gom sao (20 giây).', 'Drag anywhere to steer and collect stars.')); p.append(info);
    s.root.classList.add('catchall'); const r = H.rect(), home = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; let got = 0, down = false;
    const stars = Array.from({ length: 6 }, () => { const e = el('span', 'st-star', '⭐'); s.root.append(e); return e; });
    const scatter = e => place(e, 30 + rnd(innerWidth - 60), 110 + rnd(innerHeight - 220));
    stars.forEach(scatter);
    const move = e => { if (!down) return; H.edge.style.translate = `${e.clientX - home.x}px ${e.clientY - home.y}px`; H.edge.style.rotate = `${Math.max(-18, Math.min(18, e.movementX * 2))}deg`; for (const st of stars) { const b = st.getBoundingClientRect(); if (Math.hypot(b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY) < 44) { got++; tone(NOTES[got % 8]); scatter(st); info.textContent = t(`Đã gom ${got} sao`, `${got} stars`); } } };
    s.root.onpointerdown = e => { if (e.target.closest('.st-panel')) return; down = true; s.root.setPointerCapture(e.pointerId); move(e); };
    s.root.onpointermove = move; s.root.onpointerup = () => { down = false; };
  },
  duet() {
    const s = open(), p = panel(s, t('Song ca cùng Lame', 'Duet with Lame')), row = el('div', 'st-row st-keys'); p.append(el('div', 'st-info', t('Bạn đàn, Lame hát theo.', 'Play, and Lame sings.')), row);
    ['♪ Đô', 'Rê', 'Mi', 'Son', 'La', 'Đố', 'Rế', 'Mí'].forEach((n, i) => row.append(btn(n, () => { tone(NOTES[i]); const q = spot(8, 6); pop(s, pick(['🎵', '🎶']), q.x, q.y - 20); s.at(() => tone(NOTES[i] / 2, 0.3), 160); H.face('happy', 500); hop(5 + i); }, 'btn st-key')));
    s.root.classList.add('stage');
  },
};
export const playGame = key => { if (GAMES[key] && shown()) { lastTouch = Date.now(); GAMES[key](); } };
// bảng chọn trò, hiện khi giữ tay trên Lame
export function menu() {
  const keys = ownedOf(H.owned(), 'play'); if (!keys.length) return false;
  const s = open(), p = panel(s, t('Chơi với Lame', 'Play with Lame')), row = el('div', 'st-menu'); p.append(row);
  for (const k of keys) { const it = Object.values(BY_ID).find(x => x.cat === 'play' && x.key === k); row.append(btn(uiLang === 'vi' ? it.vi : it.en, () => playGame(k))); }
  s.root.onclick = e => { if (e.target === s.root) close(); };
  return true;
}

// chữ cho hiệu ứng "đom đóm xếp chữ": vài từ vừa ôn gần đây
function recentWords() {
  try { setWords(store.list('cards').filter(c => c.front && [...String(c.front)].length <= 4).sort((a, b) => (b.u || 0) - (a.u || 0)).slice(0, 12).map(c => String(c.front))); } catch { /* chưa có thẻ */ }
}

export function init(host) {
  H = host; nextIdle = Date.now() + 20000;
  recentWords();
  // giữ tay 0,55 giây trên Lame → bảng trò chơi; lần bấm sau đó bị nuốt để Lame không diễn động tác chạm
  let hold = 0, held = false, start = null;
  const onLame = e => e.target?.closest?.('#lameEdge, #lameHit');
  addEventListener('pointerdown', e => { lastTouch = Date.now(); if (!onLame(e)) return; if (idle && IDLE[idle.key].tapKeys) idle.step++; held = false; start = { x: e.clientX, y: e.clientY }; clearTimeout(hold); hold = setTimeout(() => { held = menu(); }, 550); }, true);
  addEventListener('pointermove', e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) clearTimeout(hold); }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { clearTimeout(hold); start = null; }, true);
  addEventListener('click', e => { if (held && onLame(e)) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('contextmenu', e => { if (onLame(e)) e.preventDefault(); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  bus.on('show', () => { close(); kick(); });
  bus.on('lame', () => { recentWords(); kick(); });
  setInterval(tick, 1500);
  kick();
}
