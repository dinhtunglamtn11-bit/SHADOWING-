// Cảng AVION: lớp truyện phủ lên cảnh (thoại, câu đố, cắt cảnh, Va li kỷ vật, sổ manh mối).
// Chữ truyện để trong lớp .tp-u nên bộ dịch giao diện không đụng tới (truyện chỉ có tiếng Việt).
import { esc } from '../util.js';
import { tr } from '../i18n.js';
import * as T from './story.js';
import * as P from './plot.js';
import * as X from './extra.js';
import * as K from './core.js';
import { portrait, icon, iconBig, shadow, hasIcon, BODY_SIZE } from './people.js';
import { CUTS } from './cuts.js';
import { CUTINTRO } from './cutintro.js';
import { CUTS2 } from './cuts2.js';
import { CUTS3 } from './cuts3.js';
import { CUTS4 } from './cuts4.js';
import { CUTS5 } from './cuts5.js';
import { CUTS6 } from './cuts6.js';
import { sfxFor } from './cutsfx.js';
import { moodOf } from './moods.js';
import { paintBg, SCENE_BG, CHAPTERS, cutScenesOf } from './bg.js';
import { paintProp, withSyms, symSvg, SYMBOLS, PROP_H } from './props.js';
import { mountPlay, createState, KIND } from './pzplay.js';
import { W, H, pen } from './art.js';

const STOP = Symbol('stop');
const md = s => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<b class="port-code">$1</b>');
const shuffle = a => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; };
const STAGE_END = { c3: 0, c7: 1, kho: 2, c11: 3, d3: 4, d6b: 5, d9: 6, d11: 7, r3: 8, r6b: 9, r9: 10, r12: 11, f3: 12, f6: 13, f9: 14, f12: 15, g3: 16, g6: 17, g9: 18, g12: 19, j3: 20, j6: 21, j9: 22 };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MORSE = '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' ');
const chang = stage => (stage - 1) % 4 + 1;
const NATO = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey Xray Yankee Zulu'.split(' ');

export function createStory(env) {
  const { root, doc, n, today, save, S } = env;
  const box = document.createElement('div');
  box.className = 'port-story'; box.hidden = true;
  root.appendChild(box);
  let run = null; // phiên đang mở: { stop(), timers }
  box.addEventListener('click', e => { e.stopPropagation(); run?.click?.(e); });

  function open() {
    end();
    box.hidden = false; box.innerHTML = '';
    const me = run = { raf: 0, timer: 0, click: null, abort: null, dead: false };
    return me;
  }
  function end() {
    if (!run) return;
    const r = run; run = null; r.dead = true;
    cancelAnimationFrame(r.raf); clearInterval(r.timer); clearInterval(r.bgTimer); r.abort?.(); S.end();
    box.hidden = true; box.innerHTML = ''; box.className = 'port-story';
    env.changed();
  }
  // một lời hứa bị hủy khi người chơi đóng lớp truyện
  const wait = (me, fn) => new Promise((res, rej) => { if (me.dead) { rej(STOP); return; } me.abort = () => rej(STOP); fn(v => { me.abort = null; res(v); }); });

  // ---------- thoại ----------
  function stageHtml() {
    box.className = 'port-story talk';
    box.innerHTML = `<canvas class="port-bg" width="320" height="220" aria-hidden="true"></canvas>
      <button class="port-btn port-x" data-x="1" title="Đóng" aria-label="Đóng">✕</button>
      <button class="port-btn port-skip" data-skip="1">Bỏ qua ⏭</button>
      <div class="port-dialog"><div class="port-face"></div><div class="port-say"><b class="port-who tp-u"></b><div class="port-line tp-u"></div><div class="port-choices"></div></div></div>`;
    paintBack();
  }
  function paintBack() {
    const pr = box.querySelector('canvas.port-prop'); if (pr) paintProp(pr, pr.dataset.id, env.motion() ? performance.now() / 1000 : 1);
    const cv = box.querySelector('canvas.port-bg'); if (!cv) return;
    if (!run?.bg) { cv.hidden = true; return; }
    paintBg(cv.getContext('2d'), run.bg, env.motion() ? performance.now() / 1000 : 1);
  }
  // bìa chương: hiện một lần khi mở cảnh đầu của chương
  async function cover(me, ch) {
    box.className = 'port-story cine';
    box.innerHTML = `<canvas width="320" height="220"></canvas><div class="port-cap ch tp-u"><b>Chương ${ch}</b><br>${esc(CHAPTERS[ch - 1][0])}</div><div class="port-cutbar"><span></span><button class="port-btn" data-next="1">${tr('Tiếp')}</button></div>`;
    paintBg(box.querySelector('canvas').getContext('2d'), CHAPTERS[ch - 1][1], 1); S.fanfare();
    await wait(me, done => { me.click = e => { if (e.target.closest('[data-next]')) { me.click = null; done(); } }; });
    stageHtml();
  }
  function paintFace(who, mood) {
    const f = box.querySelector('.port-face');
    f.innerHTML = '';
    f.hidden = !who;
    if (who) { const src = portrait(who, mood), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); f.appendChild(c); }
    box.querySelector('.port-who').textContent = who ? T.NAMES[who] : '';
  }
  async function line(me, [kind, text, mood]) {
    if (kind === 'cut') { await cut(me, text); me.skip = false; return; }
    if (kind === 'letter') { await letter(me, text); return; }
    if (kind === 'if') { const [key, val, who, say] = text; if (doc()[key] === val) await line(me, [who, say]); return; }
    // chương 4: người giữ việc trên chuyến bay nói một câu; Lame nhắc lại câu bạn đã chọn trên cánh máy bay
    if (kind === 'crew') { for (const [k, job, def, say] of T.CREW) { const w = doc().crew?.[k] || def; await line(me, ['', `*${job}: ${T.NAMES[w]}.*`]); await line(me, ['@' + w, say]); } return; }
    if (kind === 'answer') { await line(me, ['', `Elias: "${text[doc().msg ?? 0]}"`]); return; } // hồi âm đúng lời nhắn đã cất từ chương 1
    if (kind === 'guessed') { if (doc().board?.ok6) await line(me, ['@lame', text]); return; }
    if (kind === 'beside') { await beside(me); return; }
    if (kind === 'vow') { await line(me, ['@lame', P.scene('f9').asks[doc().vow ?? 2][0]]); return; }
    const who = kind ? kind.slice(1) : '';
    if (!box.querySelector('.port-dialog')) stageHtml();
    paintFace(who, mood || moodOf(who, text));
    const el = box.querySelector('.port-line');
    box.querySelector('.port-choices').innerHTML = '';
    el.classList.toggle('narr', !who);
    el.innerHTML = md(text);
    if (me.skip) return;
    const full = el.innerHTML, plain = el.textContent.length;
    let typed = env.motion() ? 0 : plain;
    const type = () => { // gõ từng chữ, giữ nguyên thẻ nghiêng
      let left = typed;
      el.innerHTML = full;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) { const L = t.nodeValue.length; if (left < L) t.nodeValue = t.nodeValue.slice(0, Math.max(0, left)); left -= L; }
    };
    type();
    me.timer = setInterval(() => { if (typed >= plain) { clearInterval(me.timer); return; } typed += 2; if (typed % 8 === 0) S.soft(); type(); }, 30);
    await wait(me, done => {
      me.click = e => {
        if (e.target.closest('[data-x]')) { end(); return; }
        if (e.target.closest('[data-skip]')) me.skip = true;
        else if (typed < plain) { typed = plain; type(); return; }
        clearInterval(me.timer); me.click = null; done();
      };
    });
  }
  // đêm gọi: người đủ ba đèn có thể đứng cạnh bạn, tối đa ba người tự chọn; chưa ai đủ thì thôi (Lame vẫn đứng đó)
  async function beside(me) {
    const left = P.nightReady(doc());
    for (let k = 0; k < 3 && left.length; k++) {
      if (!k) await line(me, ['', '*Chọn người đứng cạnh bạn.*']);
      const i = await choose(me, [...left.map(w => T.NAMES[w]), tr('→ Đi tiếp')]);
      if (i >= left.length) break;
      const w = left.splice(i, 1)[0];
      await line(me, ['@' + w, T.NIGHT[w]]);
    }
  }
  const lines = async (me, list) => { for (const l of list || []) await line(me, l); };
  async function choose(me, opts) {
    me.skip = false;
    if (!box.querySelector('.port-dialog')) stageHtml();
    const el = box.querySelector('.port-choices');
    el.innerHTML = opts.map((o, i) => `<button class="port-btn port-opt tp-u" data-i="${i}">${md(o)}</button>`).join('');
    return wait(me, done => {
      me.click = e => {
        if (e.target.closest('[data-x]')) { end(); return; }
        const b = e.target.closest('[data-i]'); if (!b) return;
        me.click = null; el.innerHTML = ''; done(+b.dataset.i);
      };
    });
  }
  async function letter(me, id) {
    const l = T.LETTERS[id];
    box.className = 'port-story sheet';
    box.innerHTML = `<button class="port-btn port-x" data-x="1" title="Đóng" aria-label="Đóng">✕</button>
      <div class="port-paper unfold tp-u"><b>${esc(l.title)}</b>${l.lines.map(x => `<p>${esc(x)}</p>`).join('')}</div><button class="port-btn go port-next" data-next="1">Tiếp</button>`;
    S.soft();
    await wait(me, done => { me.click = e => { if (e.target.closest('[data-x]')) end(); else if (e.target.closest('[data-next]')) { me.click = null; done(); } }; });
    stageHtml();
  }
  async function cardPick(me) {
    const pick = [null, null];
    box.className = 'port-story sheet';
    const draw = () => {
      box.innerHTML = `<button class="port-btn port-x" data-x="1" title="Đóng" aria-label="Đóng">✕</button>
        <div class="port-paper tp-u"><p>${esc(T.CARD.text).split('▒▒▒').reduce((a, part, i) => a + `<span class="port-blur">${pick[i - 1] ? esc(pick[i - 1]) : '▒▒▒'}</span>` + part)}</p></div>
        ${words.map((b, i) => `<div class="port-row"><span>Chỗ nhòe ${i + 1}</span>${b.map(w => `<button class="port-btn tp-u ${pick[i] === w ? 'on' : ''}" data-w="${i}|${esc(w)}">${esc(w)}</button>`).join('')}</div>`).join('')}
        <button class="port-btn go port-next" data-next="1" ${pick[0] && pick[1] ? '' : 'disabled'}>Đọc cho ông nghe</button>`;
    };
    const words = T.CARD.blanks.map(shuffle);
    draw();
    await wait(me, done => {
      me.click = e => {
        if (e.target.closest('[data-x]')) { end(); return; }
        const w = e.target.closest('[data-w]');
        if (w) { const [i, v] = w.dataset.w.split('|'); pick[+i] = v; S.soft(); draw(); return; }
        if (e.target.closest('[data-next]:not([disabled])')) { me.click = null; done(); }
      };
    });
    stageHtml();
    return T.CARD.answer.every((a, i) => pick[i] === a);
  }

  // ---------- cắt cảnh ----------
  async function cut(me, id) {
    const c = CUTS[id] || CUTINTRO[id] || CUTS2[id] || CUTS3[id] || CUTS4[id] || CUTS5[id] || CUTS6[id]; if (!c) return;
    box.className = 'port-story cine';
    box.innerHTML = `<canvas width="${W * 2}" height="${H * 2}"></canvas><div class="port-cap tp-u"></div><div class="port-cutbar"><span class="tp-u">${esc(c.name)}</span><button class="port-btn" data-next="1">${c.loop ? 'Tiếp' : 'Bỏ qua ⏭'}</button></div>`;
    const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), p = pen(ctx), cap = box.querySelector('.port-cap');
    ctx.imageSmoothingEnabled = false;
    ctx.fine = 2;
    const still = !env.motion();
    const locked = !still && c.lockUntil && !doc().seen?.[c.lockUntil]; // cú lật: lần đầu không cho tua
    box.querySelector('[data-next]').hidden = !!locked;
    let t0 = 0, next = 0;
    const plan = sfxFor(id, c.sfx), sfx = [...plan];
    if (!still) S.begin();
    await wait(me, done => {
      const finish = () => { cancelAnimationFrame(me.raf); me.click = null; S.end(); done(); };
      const frame = now => {
        t0 ||= now;
        let t = still ? (c.loop ? 1 : c.secs * .72) : (now - t0) / 1000;
        if (c.loop) { const lap = Math.floor(t / c.secs); if (lap > next) { next = lap; sfx.push(...plan.map(([s, k, a]) => [s + lap * c.secs, k, a])); } }
        while (!still && sfx.length && sfx[0][0] <= t) { const [, k, a] = sfx.shift(); S[k]?.(a); }
        const tt = c.loop ? t % c.secs : Math.min(t, c.secs);
        ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, W, H); c.draw(p, ctx, tt);
        const say = still && c.stillText ? c.stillText : c.caption?.(tt) || '';
        if (say !== cap.textContent) {
          cap.textContent = say; cap.classList.toggle('long', !!c.story && say.length > 20);
          if (!still && say) cap.animate([{ opacity: 0 }, { opacity: 1 }], 450);
        }
        if (locked && t >= c.secs) box.querySelector('[data-next]').hidden = false;
        if (!still && !c.loop && t >= c.secs + 1) { finish(); return; }
        me.raf = requestAnimationFrame(frame);
      };
      me.raf = requestAnimationFrame(frame);
      me.click = e => { if (e.target.closest('[data-next]')) finish(); };
    });
    stageHtml();
  }
  const watch = id => { const me = open(); cut(me, id).then(() => end()).catch(quiet); };
  const quiet = e => { if (e !== STOP) { console.error(e); end(); } };

  // lưới cắt cảnh (UI-12): đủ 46, cảnh chưa tới thì khóa
  const allCuts = () => ({ ...CUTINTRO, ...CUTS, ...CUTS2, ...CUTS3, ...CUTS4, ...CUTS5, ...CUTS6 });
  function cutGrid() {
    const where = cutScenesOf(T.SCENES), d = doc(), list = Object.entries(allCuts()).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
    return `<h4>Cắt cảnh <small>${list.filter(([id]) => d.seen?.[where[id]]).length}/${list.length}</small></h4><div class="port-grid">${list.map(([id, c]) => d.seen?.[where[id]]
      ? `<button class="port-item" data-cut="${id}"><canvas class="port-thumb" data-thumb="${id}" width="${W}" height="${H}"></canvas><small class="tp-u">${esc(c.name)}</small></button>`
      : `<div class="port-item port-none"><span class="port-lock">🔒</span><small>${id}</small></div>`).join('')}</div>`;
  }
  function paintThumbs() {
    const all = allCuts();
    box.querySelectorAll('canvas[data-thumb]').forEach(cv => { const c = all[cv.dataset.thumb], g = cv.getContext('2d'); g.imageSmoothingEnabled = false; c.draw(pen(g), g, c.loop ? 1 : c.secs * .72); });
  }

  // ---------- diễn một cảnh ----------
  async function scenePlay(me, id, { back = false, replay = false } = {}) {
    const s = P.scene(id), before = Object.keys(T.PUZZLES).filter(k => P.puzzleOpen(doc(), n(), k));
    const hadItems = T.ITEMS.filter(i => P.hasItem(doc(), i.id)).map(i => i.id);
    me.bg = SCENE_BG[id];
    if (env.motion()) me.bgTimer ||= setInterval(paintBack, 33);
    stageHtml();
    const ch = CHAPTERS.findIndex(c => c[2] === id) + 1;
    if (ch && !back && !replay) await cover(me, ch);
    const tries = doc().try?.[id]?.n || 0;
    if (!back) {
      if (s.cut && !s.message) await cut(me, s.cut);
      if (s.intro) await cut(me, s.intro);
      me.skip = false;
      if (id === 'c1') await lines(me, T.OPENING.map(x => ['', x]));
      await lines(me, s.open);
    } else await lines(me, s.clue.back);
    if (s.asks && !back) {
      const left = [...s.asks];
      while (left.length) {
        const more = left.length < s.asks.length;
        const i = await choose(me, [...left.map(a => a[0]), ...(more ? [tr('→ Đi tiếp')] : [])]);
        if (i >= left.length) break;
        if (s.remember && !replay) save({ [s.remember]: s.asks.indexOf(left[i]) });
        await lines(me, left[i][1]);
        left.splice(i, 1);
        if (s.once) break;
      }
    }
    if (s.clue) {
      let right = false;
      if (replay) {
        if (doc().got?.[id] != null) { right = true; await lines(me, s.clue.card ? s.clue.right : s.clue.picks.find(c => c[2])[1]); }
      } else {
        save({ try: { ...(doc().try || {}), [id]: { n: tries + 1, day: n(), date: today() } } });
        if (s.clue.card) { right = await cardPick(me); S[right ? 'chime' : 'thud'](); await lines(me, right ? s.clue.right : s.clue.wrong); }
        else {
          const opts = shuffle(P.choicesAt(s.clue.picks, tries));
          const i = await choose(me, opts.map(o => o[0]));
          right = !!opts[i][2];
          if (right) S.chime();
          await lines(me, opts[i][1]);
        }
        if (right) save({ got: { ...(doc().got || {}), [id]: n() } });
        if (right) { const k = document.createElement('b'); k.className = 'port-key tp-u'; k.textContent = '✦ ' + T.NAMES[s.who]; box.appendChild(k); setTimeout(() => k.remove(), 1300); }
      }
      if (right) await lines(me, s.clue.got);
    }
    if (s.message) {
      if (!replay) { const i = await choose(me, s.message); save({ msg: i }); S.chime(); }
      if (s.cut) await cut(me, s.cut);
      me.skip = false;
    }
    await lines(me, s.end);
    await lines(me, s.after);
    if (replay) return;
    if (!back) save({ seen: { ...(doc().seen || {}), [id]: today() } });
    const items = T.ITEMS.filter(i => P.hasItem(doc(), i.id) && !hadItems.includes(i.id));
    if (items.length) { S.fanfare(); await reward(me, items); }
    if (!back && id in STAGE_END) { me.skip = false; await line(me, ['', '*' + T.RECAP[STAGE_END[id]][1] + '*']); }
    const fresh = Object.keys(T.PUZZLES).filter(k => P.puzzleOpen(doc(), n(), k) && !before.includes(k) && !doc().pz?.[k]);
    if (fresh.length) {
      if (!box.querySelector('.port-dialog')) stageHtml();
      paintFace('', 'normal');
      box.querySelector('.port-line').innerHTML = `<i>${tr(`Có câu đố mới: câu ${T.PUZZLES[fresh[0]].n}.`)}</i>`;
      if (await choose(me, [tr('Giải ngay'), tr('Để sau')]) === 0) await puzzleRun(me, fresh[0]);
    }
  }
  async function reward(me, items) {
    box.className = 'port-story sheet';
    box.innerHTML = `<div class="port-title2">Vào Va li kỷ vật</div><div class="port-grid got">${items.map(i => `<div class="port-item"><span data-icon="${i.id}"></span><small class="tp-u">${esc(i.name)}</small></div>`).join('')}</div><button class="port-btn go port-next" data-next="1">Tiếp</button>`;
    paintIcons();
    await wait(me, done => { me.click = e => { if (e.target.closest('[data-next]')) { me.click = null; done(); } }; });
    stageHtml();
  }
  const play = (id, o) => { const me = open(); scenePlay(me, id, o).then(() => { if (run === me) end(); }).catch(quiet); };

  function paintIcons() {
    box.querySelectorAll('[data-icon]').forEach(el => {
      const id = el.dataset.icon; if (!hasIcon(id) || el.firstChild) return;
      const src = el.classList.contains('port-bigicon') ? iconBig(id) : icon(id), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); el.appendChild(c);
    });
    box.querySelectorAll('[data-face]').forEach(el => {
      if (el.firstChild) return;
      const src = (el.dataset.shadow ? shadow : portrait)(el.dataset.face), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); el.appendChild(c);
    });
  }
  const head = t => `<div class="port-title2">${t}</div><button class="port-btn port-x" data-x="1" title="Đóng" aria-label="Đóng">✕</button>`;

  // đồng hồ đeo tay nhìn trong cửa kính: ảnh lật của 4:25 (kim đúng vạch, không ghi số)
  function paintMirror(cv) {
    const c = cv.getContext('2d'), line = (turn, len, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(60, 60); c.lineTo(60 - Math.sin(turn * Math.PI * 2) * len, 60 - Math.cos(turn * Math.PI * 2) * len); c.stroke(); };
    c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(60, 60, 56, 0, 7); c.fill(); c.fillStyle = '#f4efdc'; c.beginPath(); c.arc(60, 60, 49, 0, 7); c.fill();
    c.strokeStyle = '#241f33'; c.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 45 : 40; c.lineWidth = i % 5 ? 1 : 3; c.beginPath(); c.moveTo(60 + Math.sin(a) * r, 60 - Math.cos(a) * r); c.lineTo(60 + Math.sin(a) * 47, 60 - Math.cos(a) * 47); c.stroke(); }
    line((4 + 25 / 60) / 12, 26, 6); line(25 / 60, 40, 3);
  }
  function paintGraph(cv) { // đồ thị sương, không chú thích
    const c = cv.getContext('2d'); c.strokeStyle = '#b3262e'; c.lineWidth = 2; c.beginPath();
    [52, 50, 44, 47, 30, 34, 22, 40, 38, 8, 6, 14, 28, 46, 55].forEach((y, i) => c[i ? 'lineTo' : 'moveTo'](8 + i * 16, y)); c.stroke();
  }

  function paintFlowers(cv) { // bó dưới đồng hồ: hướng dương cao nhất, cúc gục đầu ở giữa, hồng trắng thấp nhất
    const c = cv.getContext('2d'), line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); }, dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    line([[74, 108], [58, 30]], '#5f8f4a', 4); line([[80, 108], [84, 56], [96, 54], [104, 70]], '#5f8f4a', 3); line([[86, 108], [112, 92]], '#5f8f4a', 3);
    for (let i = 0; i < 10; i++) dot(58 + Math.cos(i * .63) * 15, 28 + Math.sin(i * .63) * 15, 7, '#f2c23a'); dot(58, 28, 10, '#6a4330');
    for (let i = 0; i < 8; i++) dot(106 + Math.cos(i * .79) * 9, 76 + Math.sin(i * .79) * 6, 4, '#d9d3c4'); dot(106, 76, 5, '#a98a3a');
    dot(116, 90, 11, '#fbf9ee'); dot(116, 90, 6, '#e4ded0'); dot(116, 90, 2, '#cfc8b8');
    c.fillStyle = '#d9a86c'; c.beginPath(); [[62, 96], [100, 96], [90, 126], [72, 126]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.fill();
  }

  // ---------- câu đố ----------
  async function puzzleRun(me, id) {
    const z = T.PUZZLES[id], opts = shuffle(z.opts);
    let hint = 0, wrong = '';
    const scratch = createState(id, z);
    const nameOf = w => T.NAMES[w] || T.NAMES[w.toLowerCase()] || w;
    const extra = () => [
      z.q ? `<p>${esc(z.q)}</p>` : '',
      z.code ? `<p class="port-big">${esc(z.code)}</p>` : '',
      z.rows ? `<p class="port-big port-zig"><span>${esc(z.rows[0])}</span><span>${esc(z.rows[1])}</span></p>` : '',
      z.poem ? `<p><i>“${esc(z.poem)}”</i></p>` : '',
      z.notes ? `<div class="port-alpha">${z.notes.map(([k, v]) => `<button class="port-btn" data-note="${k}"><b>${k}</b> = ${v}</button>`).join('')}</div>` : '',
      z.flowers ? '<p class="port-center"><canvas class="port-flowers" width="160" height="130"></canvas></p><div class="port-legend"><span><b>Hồng trắng</b><small>xin lỗi</small></span><span><b>Cúc</b><small>tôi chờ</small></span><span><b>Hướng dương</b><small>tôi thấy bạn</small></span><span><b>Oải hương</b><small>đừng chờ</small></span></div>' : '',
      z.envs ? `<div class="port-legend">${z.envs.map(([w, k], i) => `<span><b>✉ ${i + 1}</b><small>${w} · tem ${k}</small></span>`).join('')}</div>` : '',
      z.says ? z.says.map(([w, x]) => `<div class="port-hint"><span data-face="${w}"></span><div><b>${T.NAMES[w]}</b><p>${esc(x)}</p></div></div>`).join('') : '',
      z.letter ? T.LETTERS[z.letter].lines.map(x => `<p class="${z.cipher ? 'port-big' : ''}">${esc(x)}</p>`).join('') : '',
      z.mirror ? '<p class="port-center"><canvas class="port-mirror" width="120" height="120"></canvas></p>' : '',
      z.nato ? `<div class="port-alpha">${NATO.map(w => `<span><b>${w[0]}</b><small>${w}</small></span>`).join('')}</div>` : '',
      z.morse ? `<div class="port-alpha">${[...ABC].map((c, i) => `<span><b>${c}</b><small>${MORSE[i]}</small></span>`).join('')}</div>` : '',
      z.frags ? z.frags.map(x => `<p class="port-frag">${esc(x)}</p>`).join('') : '',
      z.cipher ? `<div class="port-alpha">${z.cipher.map(([s, c]) => `<span><b>${s}</b><small>${c}</small></span>`).join('')}</div>` : '',
      z.graph ? '<p class="port-center"><canvas class="port-graph" width="240" height="70"></canvas></p>' : '',
      z.alpha ? `<div class="port-alpha">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => `<span><b>${c}</b><small>${i + 1}</small></span>`).join('')}</div>` : '',
      z.join ? `<div class="port-three">${z.join.map(k => `<span><small>câu ${T.PUZZLES[k].n}</small><b>${doc().pz?.[k] ? esc(T.PUZZLES[k].a) : esc(T.PUZZLES[k].code || T.PUZZLES[k].rows.join(' / '))}</b></span>`).join('')}</div>` : '',
    ].join('');
    const draw = () => {
      const solved = doc().pz?.[id], left = P.triesLeft(doc(), id, today());
      box.className = 'port-story sheet';
      box.innerHTML = `${head(`Câu đố ${z.n}${T.chOfPuzzle(id) > 1 ? ` · chương ${T.chOfPuzzle(id)}` : ''} · <span class="tp-u">${esc(z.kind)}</span>`)}
        <p class="port-center"><canvas class="port-prop" data-id="${id}" width="320" height="${PROP_H}"></canvas></p>
        <div class="port-paper tp-u">${extra()}</div>
        ${z.morse ? '<button class="port-btn" data-listen="1">🔊 Nghe tín hiệu</button>' : ''}
        ${KIND[id] ? '<div class="port-play tp-u"></div>' : ''}
        <div class="port-opts">${opts.map(o => `<button class="port-btn tp-u ${solved && o === z.a ? 'right' : ''} ${wrong === o ? 'wrong' : ''}" data-o="${esc(o)}" ${solved || !left ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
        <div class="port-note">${solved ? '✓ Đã giải' : left ? `Còn ${left} lượt hôm nay` : 'Hết lượt hôm nay, mai thử lại'}</div>
        ${solved ? '' : `<button class="port-btn" data-hint="1" ${hint >= 3 ? 'disabled' : ''}>💡 Hỏi Lame (${hint}/3)</button>`}
        ${hint ? `<div class="port-hint"><span data-face="${z.by?.[hint - 1] || 'lame'}"></span><div class="tp-u">${z.hints.slice(0, hint).map(h => `<p>${esc(h)}</p>`).join('')}</div></div>` : ''}
        ${solved && id === 'p3' ? '<div class="port-note tp-u"><i>Mia đưa chìa kho.</i></div>' : ''}
        ${solved && z.done ? z.done.map(([w, x]) => `<div class="port-hint"><span data-face="${w}"></span><div class="tp-u"><b>${T.NAMES[w]}</b><p>${md(x)}</p></div></div>`).join('') : ''}`;
      if (!paintProp(box.querySelector('.port-prop'), id)) box.querySelector('.port-prop').parentElement.remove();
      else if (env.motion()) me.bgTimer ||= setInterval(paintBack, 33);
      const sheet = box.querySelector('.port-paper'); sheet.innerHTML = withSyms(sheet.innerHTML);
      mountPlay(box.querySelector('.port-play'), id, z, scratch, { nameOf, sound: () => S.soft(), ghostIn: root.closest('dialog') || root, sym: c => SYMBOLS.includes(c) ? symSvg(c) : esc(c) });
      box.querySelector('canvas.port-prop')?.addEventListener('click', e => e.currentTarget.classList.toggle('zoom'));
      if (z.mirror) paintMirror(box.querySelector('.port-mirror'));
      if (z.graph) paintGraph(box.querySelector('.port-graph'));
      if (z.flowers) paintFlowers(box.querySelector('.port-flowers'));
      paintIcons();
    };
    draw();
    await wait(me, done => {
      me.click = e => {
        if (e.target.closest('[data-x]')) { me.click = null; done(); return; }
        if (e.target.closest('[data-hint]')) { hint++; S.soft(); draw(); return; }
        if (e.target.closest('[data-listen]')) { S.morse(z.code); return; }
        const nt = e.target.closest('[data-note]'); if (nt) { S.note(nt.dataset.note); return; }
        const b = e.target.closest('[data-o]:not([disabled])'); if (!b) return;
        const o = b.dataset.o, k = id + '@' + today();
        if (o === z.a) { save({ pz: { ...(doc().pz || {}), [id]: today() } }); wrong = ''; S.fanfare(); }
        else { save({ pzt: { ...(doc().pzt || {}), [k]: (doc().pzt?.[k] || 0) + 1 } }); wrong = o; S.thud(); }
        draw();
      };
    });
  }
  const puzzle = id => { const me = open(); puzzleRun(me, id).then(() => { if (run === me) end(); }).catch(quiet); };

  function voice(id) {
    const me = open(), v = T.VOICES.find(x => x.id === id), opts = shuffle(v.opts);
    let hint = false, wrong = '';
    const draw = () => {
      const solved = doc().pz?.[id], used = doc().pzt?.[id + '@' + today()];
      box.className = 'port-story sheet';
      box.innerHTML = `${head('Đoán giọng')}
        <i class="port-static" aria-hidden="true"></i>
        <div class="port-paper tp-u"><p>${esc(v.q)}</p><p><i>“${esc(v.note)}”</i></p>${v.tail ? `<p>${esc(v.tail)}</p>` : ''}</div>
        <div class="port-opts">${opts.map(o => `<button class="port-btn tp-u ${solved && o === v.a ? 'right' : ''} ${wrong === o ? 'wrong' : ''}" data-o="${esc(o)}" ${solved || used ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
        <div class="port-note">${solved ? '✓ Đoán đúng' : used ? 'Hết lượt hôm nay, mai thử lại' : 'Còn 1 lượt hôm nay'}</div>
        ${solved ? '' : `<button class="port-btn" data-hint="1" ${hint ? 'disabled' : ''}>💡 Hỏi Lame</button>`}
        ${hint ? `<div class="port-hint"><span data-face="lame"></span><div class="tp-u"><p>${esc(v.hint)}</p></div></div>` : ''}`;
      paintIcons();
    };
    draw();
    me.click = e => {
      if (e.target.closest('[data-x]')) { end(); return; }
      if (e.target.closest('[data-hint]')) { hint = true; S.soft(); draw(); return; }
      const b = e.target.closest('[data-o]:not([disabled])'); if (!b) return;
      const o = b.dataset.o;
      if (o === v.a) { save({ pz: { ...(doc().pz || {}), [id]: today() } }); S.fanfare(); }
      else { save({ pzt: { ...(doc().pzt || {}), [id + '@' + today()]: 1 } }); wrong = o; S.thud(); }
      draw();
    };
  }

  // ---------- chuyện nhỏ, mẩu hằng ngày ----------
  function side(id) {
    const me = open(), s = T.SIDES.find(x => x.id === id), spot = Math.random() * 3 | 0;
    let msg = '';
    const draw = () => {
      const done = doc().side?.[id];
      box.className = 'port-story sheet';
      box.innerHTML = `${head('Chuyện nhỏ')}
        <div class="port-hint"><span data-face="${s.who}"></span><div class="tp-u"><p>${esc(s.text)}</p></div></div>
        ${done ? `<div class="port-note">✓ Nhận: <span class="tp-u">${esc(s.prize)}</span></div>`
          : s.kind === 'uni' ? `<div class="port-row">${['#3f6a9a', '#8f2f45', '#4f7a4a'].map((c, i) => `<button class="port-btn port-swatch" style="background:${c}" data-uni="${i}" aria-label="Màu ${i + 1}" title="Màu ${i + 1}"></button>`).join('')}</div>`
          : s.kind === 'name' || s.kind === 'museum' ? `<div class="port-row"><input class="port-name tp-u" maxlength="12" placeholder="${s.kind === 'name' ? 'Tên quán' : 'Tên bảo tàng'}"><button class="port-btn go" data-sign="1">Treo biển</button></div>`
          : s.kind === 'find' ? `<div class="port-row">${[0, 1, 2].map(i => `<button class="port-btn" data-spot="${i}">Chỗ ${i + 1}</button>`).join('')}</div>`
            : s.kind === 'color' ? `<div class="port-row">${['#bd4a59', '#4a74bd', '#4f8a5c'].map((c, i) => `<button class="port-btn port-swatch" style="background:${c}" data-color="${i}" aria-label="Màu ${i + 1}" title="Màu ${i + 1}"></button>`).join('')}</div>`
              : '<button class="port-btn go port-next" data-take="1">Nhận</button>'}
        <div class="port-note">${msg}</div>`;
      paintIcons();
    };
    const take = more => { save({ side: { ...(doc().side || {}), [id]: today() }, ...more }); S.fanfare(); draw(); };
    draw();
    me.click = e => {
      if (e.target.closest('[data-x]')) { end(); return; }
      const sp = e.target.closest('[data-spot]');
      if (sp) { if (+sp.dataset.spot === spot) { msg = ''; take(); } else { msg = 'Không có ở đây.'; sp.disabled = true; S.sweep(); box.querySelector('.port-note:last-child').textContent = msg; } return; }
      if (e.target.closest('[data-sign]')) { const v = box.querySelector('.port-name').value.trim(); if (v) take({ [s.kind === 'museum' ? 'museum' : 'sign']: v }); return; }
      const u = e.target.closest('[data-uni]'); if (u) { take({ uni: +u.dataset.uni }); return; }
      const col = e.target.closest('[data-color]');
      if (col) take({ rem: +col.dataset.color });
      else if (e.target.closest('[data-take]')) take();
    };
  }
  function snip() {
    const s = env.snip(); if (!s) return;
    const me = open();
    save({ snip: { ...(doc().snip || {}), [s.i]: today() } });
    box.className = 'port-story sheet';
    box.innerHTML = `${head('Chuyện ở ghế chờ')}<div class="port-hint"><span data-face="${s.who}"></span><div class="tp-u"><b>${T.NAMES[s.who]}</b><p>${md(s.text)}</p></div></div><button class="port-btn go port-next" data-x="1">Đóng</button>`;
    paintIcons(); S.paper();
    me.click = e => { if (e.target.closest('[data-x]')) end(); };
  }

  // ---------- Va li kỷ vật, sổ manh mối ----------
  function bag(tab = 'items') {
    const me = open(); S.case();
    let sel = null, shuffled = {}, picked = {};
    const sceneName = id => { const s = P.scene(id); return `${s.ch ? `Chương ${s.ch} · ` : ''}${s.n} · ${s.title}`; };
    const itemsTab = () => {
      if (sel) {
        const it = T.ITEMS.find(i => i.id === sel), letterOf = T.LETTERS[it.id];
        return `<button class="port-btn" data-sel="">← Cả va li</button><div class="port-detail"><span class="port-bigicon" data-icon="${it.id}"></span>
          <div class="tp-u"><b>${esc(it.name)}</b>${it.from ? `<p>${tr('Người đưa:')} ${esc(it.from)}</p>` : ''}<p>${tr('Lấy ở:')} ${esc(sceneName(it.at))}</p>${it.note ? `<p><i>“${esc(it.note)}”</i></p>` : ''}</div></div>
          ${letterOf ? `<div class="port-paper tp-u">${letterOf.lines.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
          ${it.id === 'postcard' ? `<div class="port-paper tp-u"><p>${esc(doc().got?.c6 != null ? T.CARD.text.replace('▒▒▒', T.CARD.answer[0]).replace('▒▒▒', T.CARD.answer[1]) : T.CARD.text)}</p></div>` : ''}
          ${it.id === 'stub' ? '<p class="port-big">27 · 15 · 28</p>' : ''}${it.id === 'vdpil' ? '<p class="port-big">VD PIL</p>' : ''}`;
      }
      return `<div class="port-grid">${T.ITEMS.filter(i => P.chapterOpen(doc(), i.ch)).map(i => P.hasItem(doc(), i.id)
        ? `<button class="port-item" data-sel="${i.id}"><span data-icon="${i.id}"></span><small class="tp-u">${esc(i.name)}</small></button>`
        : `<div class="port-item port-none"><span data-icon="${i.id}"></span><small>?</small></div>`).join('')}</div>`;
    };
    const clueTab = () => {
      const d = doc(), open = Object.keys(T.PUZZLES).filter(k => P.puzzleOpen(d, n(), k)), vs = P.voiceOpen(d);
      const clues = T.SCENES.filter(s => s.clue && d.seen?.[s.id]);
      let html = '<h4>Manh mối</h4>' + (clues.length ? clues.map(s => `<div class="port-task ${d.got?.[s.id] != null ? 'done' : ''}"><span class="port-grow tp-u"><b>${T.NAMES[s.who]}</b><small>${d.got?.[s.id] != null ? esc(s.clue.card ? '"hãy trả lời tôi"' : s.clue.picks.find(c => c[2])[0]) : tr('chưa lấy được, người này sẽ quay lại')}</small></span>${d.got?.[s.id] != null ? '<span class="port-ok">✓</span>' : ''}</div>`).join('') : '<div class="port-note">Chưa có manh mối nào.</div>');
      html += '<h4>Câu đố</h4>' + (open.length ? open.map(k => `<div class="port-task ${d.pz?.[k] ? 'done' : ''}"><span class="port-grow"><b>Câu đố ${T.PUZZLES[k].n}${T.chOfPuzzle(k) > 1 ? ` · chương ${T.chOfPuzzle(k)}` : ''}</b><small class="tp-u">${esc(T.PUZZLES[k].kind)}${d.pz?.[k] ? ' · ' + esc(T.PUZZLES[k].a) : ''}</small></span><button class="port-btn go" data-pz="${k}">${d.pz?.[k] ? 'Xem' : 'Giải'}</button></div>`).join('') : '<div class="port-note">Chưa mở câu nào.</div>');
      if (d.seen?.c1) html += '<h4>Đoán giọng</h4>' + vs.map(v => `<div class="port-task ${d.pz?.[v.id] ? 'done' : ''}"><span class="port-grow"><b>Chặng ${chang(v.stage)}${v.stage > 4 ? ` · chương ${Math.ceil(v.stage / 4)}` : ''}</b></span><button class="port-btn go" data-voice="${v.id}">${d.pz?.[v.id] ? 'Xem' : 'Đoán'}</button></div>`).join('');
      for (const b of T.BOARDS) {
        if (b.ch > 1 && !P.chapterOpen(d, b.ch)) continue;
        html += `<h4>Bảng manh mối · chương ${b.ch}</h4>`;
        if (!P.boardOpenAt(d, b)) { html += `<div class="port-note">${b.ch === 1 ? 'Bảng mở khi bạn đã gặp đủ sáu mảnh chuyện.' : 'Bảng này chưa mở, đi tiếp truyện đã.'}</div>`; continue; }
        if (d.board?.[P.boardKey(b.ch)]) { html += `<div class="port-paper tp-u"><p><b>${esc(b.q)}</b></p><p>${esc(b.answer)}</p></div><div class="port-note">⭐ Đoán trước</div><div class="port-hint"><span data-face="${X.BOARD_EXTRA[b.ch][0]}"></span><div class="tp-u"><b>${T.NAMES[X.BOARD_EXTRA[b.ch][0]]}</b><p>${esc(X.BOARD_EXTRA[b.ch][1])}</p></div></div>`; continue; }
        const s = shuffled[b.ch] ||= { c: shuffle([...b.right, ...b.noise]), a: shuffle([b.answer, ...b.wrong]) }, pk = picked[b.ch] ||= { cards: [], answer: '' };
        const used = d.board?.[P.boardTried(b.ch, today())];
        html += `<div class="port-note tp-u"><b>${esc(b.q)}</b></div><div class="port-note">Chọn 3 thẻ, rồi chọn 1 kết luận.</div>
          <div class="port-opts">${s.c.map(c => `<button class="port-btn tp-u ${pk.cards.includes(c) ? 'on' : ''}" data-card="${esc(c)}" data-ch="${b.ch}">${esc(c)}</button>`).join('')}</div>
          <div class="port-opts">${s.a.map(a => `<button class="port-btn tp-u ${pk.answer === a ? 'on' : ''}" data-ans="${esc(a)}" data-ch="${b.ch}">${esc(a)}</button>`).join('')}</div>
          <button class="port-btn go wide" data-board="${b.ch}" ${pk.cards.length === 3 && pk.answer && !used ? '' : 'disabled'}>Chốt</button>${used ? '<div class="port-note">Chưa đúng. Mai thử lại.</div>' : ''}`;
      }
      return html;
    };
    const storyTab = () => {
      const d = doc(), due = P.sideDue(d, n()), done = T.SIDES.filter(s => d.side?.[s.id]), s = env.snip();
      const read = Object.keys(d.snip || {}).map(Number).sort((a, b) => b - a);
      return `<h4>Chuyện nhỏ</h4>${[...due, ...done].map(x => `<div class="port-task ${d.side?.[x.id] ? 'done' : ''}"><span class="port-grow tp-u"><b>${esc(x.text)}</b><small>${esc(x.prize)}</small></span><button class="port-btn go" data-side="${x.id}">Xem</button></div>`).join('') || '<div class="port-note">Cứ khoảng bốn ngày học thì có một chuyện.</div>'}
        <h4>Chuyện ở ghế chờ</h4>${s ? '<button class="port-btn go wide" data-snip="1">Nghe chuyện mới</button>' : '<div class="port-note">Mỗi ngày có học thì có thêm một mẩu.</div>'}
        ${read.map(i => `<div class="port-task"><span class="port-grow tp-u"><b>${T.NAMES[T.SNIPS[i][1]]}</b><small>${md(T.SNIPS[i][2])}</small></span></div>`).join('')}`;
    };
    const cutTab = () => {
      const seen = T.SCENES.filter(s => doc().seen?.[s.id]);
      return cutGrid() + (seen.length ? seen.map(s => `<div class="port-task"><span class="port-grow tp-u"><b>${esc(sceneName(s.id))}</b></span>${s.cut ? `<button class="port-btn" data-cut="${s.cut}">🎬</button>` : ''}<button class="port-btn go" data-again="${s.id}">Xem lại</button></div>`).join('') : '<div class="port-note">Chưa có cảnh nào.</div>');
    };
    const decorName = id => T.SIDES.find(s => s.dec === id)?.prize || K.DECOR.find(x => x[0] === id)?.[2] || id;
    // đủ ba mươi người; ai chưa gặp chỉ hiện cái bóng
    const people = d => {
      const met = new Set(P.met(d)), all = ['lame', 'pip', 'daisy', ...Object.keys(BODY_SIZE)];
      return `<h4>Người ở cảng</h4><div class="port-note">Đã gặp ${all.filter(w => met.has(w)).length}/${all.length}</div><div class="port-people">${all.map(w => (met.has(w)
        ? `<div class="port-person"><span data-face="${w}"></span><small class="tp-u">${esc(T.NAMES[w])}</small></div>`
        : `<div class="port-person none"><span data-face="${w}" data-shadow="1"></span><small>?</small></div>`)).join('')}</div>`;
    };
    const bondTab = () => {
      const d = doc(), pts = P.bonds(d), who = Object.keys(pts).filter(w => T.PRIVATE[w]).sort((a, b) => pts[b] - pts[a]);
      const free = [...P.decor(d)].filter(id => !Object.values(d.gifts || {}).includes(id));
      const gift = w => (d.gifts?.[w] ? `<small><b>Đã tặng</b> <span class="tp-u">${esc(decorName(d.gifts[w]))}</span></small>`
        : d.gtry?.[w] === today() ? '<small>Món vừa rồi chưa hợp. Mai thử món khác.</small>'
          : free.length ? `<select class="port-gift tp-u" data-gift="${w}"><option value="">Tặng một món…</option>${free.map(id => `<option value="${id}">${esc(decorName(id))}</option>`).join('')}</select>` : '');
      return `<div class="port-note">Đọc mẩu ở ghế chờ, chọn câu trong cảnh thì đèn sáng thêm. Tặng đồ trang trí hợp ý được thêm 2 điểm. Đèn không bao giờ tắt.</div>` + (who.length ? who.map(w => { const k = P.lamps(pts[w]); return `<div class="port-task"><span data-face="${w}"></span><span class="port-grow"><b class="tp-u">${T.NAMES[w]}</b><small>${pts[w]} điểm</small>${k >= 1 && X.NICK[w] ? `<small><b>Gọi bạn</b> <span class="tp-u">${esc(X.NICK[w])}</span></small>` : ''}${k >= 2 ? `<small><b>Chuyện riêng</b> <span class="tp-u">${esc(T.PRIVATE[w])}</span></small>` : ''}${gift(w)}</span><span class="port-lamps">${[0, 1, 2].map(i => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span></div>`; }).join('') : '<div class="port-note">Chưa có cảnh nào.</div>') + people(d);
    };
    const TABS = [['items', 'Va li', itemsTab], ['bond', 'Thân thiết', bondTab], ['clue', 'Manh mối', clueTab], ['story', 'Chuyện', storyTab], ['cut', 'Cảnh đã xem', cutTab]];
    const draw = () => {
      const y = box.querySelector('.port-body')?.scrollTop || 0;
      box.className = 'port-story sheet';
      box.innerHTML = `${head('Va li kỷ vật')}<div class="port-bagtabs">${TABS.map(t => `<button class="port-btn ${t[0] === tab ? 'on' : ''}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div><div class="port-body">${TABS.find(t => t[0] === tab)[2]()}</div>`;
      paintThumbs();
      paintIcons();
      box.querySelector('.port-body').scrollTop = y;
    };
    box.onchange = e => {
      const who = e.target.dataset?.gift; if (!who || !e.target.value) return;
      const r = X.give(doc(), who, e.target.value, today()); if (!r) return;
      save(r.patch); S[r.ok ? 'chime' : 'thud'](); draw();
    };
    draw();
    me.click = e => {
      const q = s => e.target.closest(s);
      let b;
      if (q('[data-x]')) { S.caseShut(); end(); }
      else if ((b = q('[data-tab]'))) { tab = b.dataset.tab; sel = null; S.paper(); draw(); }
      else if ((b = q('[data-sel]'))) { sel = b.dataset.sel || null; S.soft(); draw(); }
      else if ((b = q('[data-pz]'))) puzzle(b.dataset.pz);
      else if ((b = q('[data-voice]'))) voice(b.dataset.voice);
      else if ((b = q('[data-side]'))) side(b.dataset.side);
      else if (q('[data-snip]')) snip();
      else if ((b = q('[data-cut]'))) watch(b.dataset.cut);
      else if ((b = q('[data-again]'))) play(b.dataset.again, { replay: true });
      else if ((b = q('[data-card]'))) { const c = b.dataset.card, pk = picked[b.dataset.ch]; pk.cards = pk.cards.includes(c) ? pk.cards.filter(x => x !== c) : [...pk.cards, c].slice(-3); draw(); }
      else if ((b = q('[data-ans]'))) { picked[b.dataset.ch].answer = b.dataset.ans; draw(); }
      else if ((b = q('[data-board]:not([disabled])'))) {
        const bd = T.BOARDS.find(x => x.ch === +b.dataset.board), pk = picked[bd.ch], ok = P.boardRight(bd, pk.cards, pk.answer);
        save({ board: { ...(doc().board || {}), ...(ok ? { [P.boardKey(bd.ch)]: today() } : { [P.boardTried(bd.ch, today())]: 1 }) } });
        S[ok ? 'fanfare' : 'thud'](); draw();
      }
    };
  }

  return { play, puzzle, voice, side, snip, bag, watch, close: end, busy: () => !!run, destroy: () => { end(); box.remove(); } };
}
