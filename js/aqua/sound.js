// AQUA: mọi tiếng tự tổng hợp bằng WebAudio (không file). Mỗi tiếng hơi khác nhau mỗi lần cho đỡ lặp.
// Âm lượng: thanh “Tiếng AQUA” (loại 'aq') nhân với âm lượng chung; theo nút tắt tiếng.
import { aquaBus } from '../sfx.js';

let ac = null, out = null, nbuf = null, force = false;
const R = (a, b) => a + Math.random() * (b - a);

function ready() {
  const b = aquaBus(force);
  if (!b) return false;
  if (ac !== b.ac) {
    ac = b.ac; out = ac.createGain(); out.connect(b.out);
    const n = ac.sampleRate * 2; nbuf = ac.createBuffer(1, n, ac.sampleRate);
    const d = nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  out.gain.value = b.level;
  return true;
}
function tone(f, d = .12, v = .2, { t = 0, to, type = 'sine', a = .006 } = {}) {
  const t0 = ac.currentTime + t + .003, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + d * .85);
  g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + .05);
}
function noise(d = .1, f = 1000, v = .2, { t = 0, to, q = 1.2, type = 'bandpass', swell = false } = {}) {
  const t0 = ac.currentTime + t + .003, s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nbuf; flt.type = type; flt.Q.value = q; flt.frequency.setValueAtTime(f, t0);
  if (to) flt.frequency.exponentialRampToValueAtTime(to, t0 + d);
  g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (swell ? d * .6 : .008)); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  s.connect(flt); flt.connect(g); g.connect(out); s.start(t0, Math.random()); s.stop(t0 + d + .05);
}
const chime = (notes, { step = .09, v = .16, d = .5, t = 0, type = 'sine' } = {}) => notes.forEach((f, i) => { tone(f, d, v, { t: t + i * step, type }); tone(f * 2.76, d * .4, v * .18, { t: t + i * step }); });
const blub = (t = 0, f = R(260, 520), v = .16) => tone(f, R(.07, .13), v, { t, to: f * R(1.8, 2.4) });

const SOUNDS = {
  bubble() { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) blub(i * R(.04, .09)); },
  knock() { const f = R(180, 240); tone(f, .09, .32, { to: f * .6 }); noise(.035, R(900, 1300), .16); },
  tail() { noise(R(.12, .2), R(500, 800), .09, { to: 250, type: 'lowpass' }); },
  chomp() { const f = R(280, 380); tone(f, .06, .2, { to: f * .5, type: 'triangle' }); noise(.03, 1800, .09); },
  plop() { const f = R(500, 800); tone(f, .1, .16, { to: f * .45 }); noise(.05, 2200, .05, { t: .02 }); },
  happy() { const f = R(620, 700); tone(f, .09, .17, { to: f * 1.4 }); tone(f * 1.5, .12, .15, { t: .09, to: f * 1.9 }); blub(.18); },
  sulk() { tone(R(300, 340), .18, .17, { to: 190, type: 'triangle' }); tone(230, .24, .14, { t: .16, to: 150, type: 'triangle' }); },
  levelup() { chime([523, 659, 784, 1047], { step: .08 }); },
  trick() { chime([659, 880, 988, 1319], { step: .11, type: 'triangle', v: .13 }); blub(.45); },
  crack() { for (let i = 0; i < 4; i++) noise(.025, R(2200, 3600), .22, { t: i * R(.06, .1), q: 4 }); },
  born() { SOUNDS.crack(); chime([784, 988, 1175, 1568], { t: .35, step: .08, v: .12 }); },
  open() { noise(.5, 250, .16, { to: 1400, type: 'lowpass', swell: true }); for (let i = 0; i < 5; i++) blub(.1 + i * .08, R(300, 700), .08); },
  scene() { noise(.45, 600, .14, { to: 2400, swell: true }); chime([523, 784], { t: .25, v: .1 }); },
  place() { tone(R(130, 160), .14, .3, { to: 80 }); noise(.12, 500, .13, { type: 'lowpass' }); blub(.1); },
  squeak() { const f = R(1300, 1700); tone(f, .07, .09, { to: f * 1.35, type: 'triangle' }); noise(.06, f, .05, { q: 8 }); },
  shell() { chime([R(1400, 1600), R(1900, 2100)], { step: .06, v: .12, d: .25 }); noise(.02, 3000, .08); },
  coin() { tone(1976, .08, .11, { type: 'square' }); tone(2637, .3, .1, { t: .07, type: 'square' }); },
  deliver() { SOUNDS.place(); chime([659, 784, 1047], { t: .12, step: .08 }); SOUNDS.shell(); },
  start() { [0, .3, .6].forEach(t => tone(660, .14, .2, { t, type: 'square' })); tone(990, .4, .22, { t: .9, type: 'square' }); noise(.4, 400, .14, { t: .9, to: 1800, swell: true }); },
  dash() { noise(.35, 500, .2, { to: 2600, swell: true }); },
  bump() { tone(150, .16, .3, { to: 70 }); noise(.1, 700, .18); },
  finish() { chime([784, 784, 1047], { step: .12, type: 'triangle' }); },
  win() { chime([523, 659, 784, 1047, 784, 1319], { step: .11, type: 'triangle', v: .15 }); for (let i = 0; i < 6; i++) blub(.6 + i * .07); },
  lose() { tone(392, .2, .14, { type: 'triangle' }); tone(330, .2, .14, { t: .18, type: 'triangle' }); tone(262, .5, .14, { t: .36, type: 'triangle' }); },
  epic() { noise(1.2, 300, .1, { to: 2500, swell: true }); chime([440, 554, 659, 880, 1109], { step: .16, d: .9, v: .14 }); },
  legend() { tone(110, 2.4, .2, { type: 'triangle', a: .5 }); noise(2, 200, .13, { to: 3000, swell: true }); chime([523, 659, 784, 1047, 1319, 1568, 2093], { step: .2, d: 1.2, v: .14, t: .3 }); chime([392, 523, 659], { t: 1.8, step: .02, d: 1.6, v: .1 }); },
  album() { chime([1047, 1319, 1568, 2093], { step: .13, d: .8, v: .13 }); SOUNDS.bubble(); },
  shutter() { noise(.03, 2500, .25, { q: 3 }); noise(.04, 1400, .2, { t: .08, q: 3 }); },
  clap() { [0, .1, .2].forEach(t => noise(.05, R(1100, 1500), .24, { t, q: .8 })); },
  whistle() { tone(1500, .18, .12, { to: 2200 }); tone(2000, .25, .12, { t: .2, to: 1400 }); },
  hiccup() { tone(380, .06, .2, { to: 700 }); blub(.16); },
  sneeze() { noise(.09, 1200, .1, { swell: true }); noise(.16, 2400, .24, { t: .12, q: .7 }); },
  burp() { tone(120, .25, .25, { to: 90, type: 'sawtooth' }); blub(.22, 240, .2); },
  huh() { tone(330, .1, .15, { type: 'triangle' }); tone(440, .16, .15, { t: .11, to: 560, type: 'triangle' }); },
  boing() { tone(200, .25, .2, { to: 620, type: 'triangle' }); tone(620, .2, .12, { t: .2, to: 300, type: 'triangle' }); },
  yawn() { tone(300, .5, .11, { to: 520, a: .2, type: 'triangle' }); tone(520, .5, .1, { t: .45, to: 220, type: 'triangle' }); },
  purr() { for (let i = 0; i < 6; i++) tone(R(150, 175), .07, .12, { t: i * .065, type: 'triangle' }); },
  slide() { tone(900, .35, .09, { to: 200 }); noise(.3, 900, .05, { to: 300 }); },
  // ---- tiếng riêng của đồ trang trí; p = hệ số cao độ theo từng món ----
  d_ding(p) { chime([1319 * p], { d: .7 }); }, d_chime(p) { chime([988 * p, 1319 * p, 1760 * p], { step: .1 }); }, d_crystal(p) { chime([1568 * p, 2093 * p, 2637 * p], { step: .05, d: .9, v: .1 }); },
  d_gong(p) { tone(130 * p, 1.6, .3); tone(196 * p, 1.2, .14); tone(331 * p, .8, .07); noise(.08, 500, .12); }, d_deep(p) { tone(70 * p, 1.4, .34, { a: .2 }); tone(105 * p, 1.1, .12, { t: .15 }); },
  d_drum(p) { [0, .18, .3].forEach(t => { tone(120 * p, .22, .34, { t, to: 70 * p }); noise(.04, 300, .14, { t }); }); }, d_horn(p) { tone(220 * p, .7, .14, { type: 'sawtooth', a: .08 }); tone(277 * p, .7, .09, { type: 'sawtooth', a: .08 }); },
  d_clam(p) { noise(.05, 900 * p, .2); tone(520 * p, .18, .15, { t: .05, to: 900 * p }); blub(.2); }, d_clay(p) { tone(240 * p, .2, .24, { to: 180 * p }); tone(610 * p, .12, .09); },
  d_boom(p) { tone(80 * p, .5, .4, { to: 40 }); noise(.45, 300, .26, { type: 'lowpass' }); for (let i = 0; i < 4; i++) blub(.3 + i * .08); }, d_chest(p) { noise(.3, 300 * p, .12, { to: 900 * p, q: 6 }); chime([1047 * p, 1568 * p], { t: .28, v: .1 }); blub(.3); },
  d_wood(p) { tone(300 * p, .1, .28, { to: 220 * p }); tone(720 * p, .05, .1, { type: 'triangle' }); }, d_clank(p) { chime([420 * p, 633 * p], { step: .02, d: .4, v: .14 }); noise(.05, 3000, .12, { q: 6 }); },
  d_creak(p) { for (let i = 0; i < 7; i++) tone(180 * p + i * 14, .06, .1, { t: i * .055, type: 'sawtooth' }); }, d_coin(p) { chime([1760 * p, 2349 * p, 2794 * p], { step: .07, d: .3, v: .1 }); },
  d_leaf(p) { noise(.25, 3000 * p, .1, { to: 1200, q: .6 }); noise(.18, 2400 * p, .07, { t: .14, q: .6 }); }, d_pluck(p) { tone(440 * p, .3, .2, { type: 'triangle' }); tone(880 * p, .15, .08); },
  d_pop(p) { tone(400 * p, .07, .26, { to: 1100 * p }); noise(.02, 2000, .1); }, d_drop(p) { tone(900 * p, .11, .18, { to: 420 * p }); tone(1400 * p, .09, .1, { t: .14, to: 800 }); },
  d_squish(p) { tone(260 * p, .18, .2, { to: 120 * p }); noise(.14, 600, .12, { type: 'lowpass' }); }, d_echo(p) { [0, .22, .44, .66].forEach((t, i) => tone(500 * p, .14, .2 / (i + 1), { t })); },
  d_bell(p) { [1, 2.0, 2.76, 5.4].forEach((m, i) => tone(523 * p * m, 1.4 - i * .25, .2 / (i + 1))); }, d_splash(p) { noise(.4, 1600 * p, .2, { to: 400 }); blub(.1); blub(.18); },
  d_stone(p) { noise(.06, 500 * p, .3); tone(160 * p, .09, .2, { to: 120 }); }, d_bubble(p) { for (let i = 0; i < 7; i++) blub(i * .055, R(250, 600) * p, .11); },
  d_radio(p) { noise(.2, 1800, .07, { q: 3 }); [659, 784, 659, 880, 784].forEach((f, i) => tone(f * p, .13, .09, { t: .2 + i * .14, type: 'square' })); },
  d_giggle(p) { [0, .09, .18, .27].forEach((t, i) => tone((700 + i % 2 * 180) * p, .08, .15, { t, to: 950 * p, type: 'triangle' })); },
  d_bamboo(p) { tone(620 * p, .12, .26, { to: 540 * p }); tone(830 * p, .1, .18, { t: .16, to: 720 * p }); }, d_whoosh(p) { noise(.6, 300 * p, .18, { to: 1800 * p, swell: true }); },
};

export function sfx(name, pitch = 1) {
  try { if (SOUNDS[name] && ready()) SOUNDS[name](pitch); } catch { /* âm thanh lỗi không được làm hỏng game */ }
}
// mỗi món trang trí một giọng riêng: cùng họ tiếng nhưng cao độ lệch theo mã món
export function decorSound(d) {
  let h = 0; for (const c of d.id) h = (h * 31 + c.charCodeAt(0)) % 997;
  sfx('d_' + d.sound, .84 + (h % 17) / 50);
}
export function preview() { force = true; sfx('bubble'); sfx('happy'); force = false; }

// ---------- tiếng nước nền riêng từng bể ----------
let amb = null;
const AMB = {
  fresh: { f: 900, v: .022, lfo: .35, every: [2.5, 6], ev: () => blub(0, R(500, 900), .035) }, // suối róc rách
  mangrove: { f: 520, v: .022, lfo: .2, every: [2, 5], ev: () => (Math.random() < .5 ? [0, .14].forEach(t => tone(R(170, 210), .1, .045, { t, type: 'square' })) : [0, .08, .16].forEach(t => tone(R(3600, 4200), .04, .02, { t }))) }, // ếch, côn trùng
  reef: { f: 700, v: .03, lfo: .12, every: [3, 7], ev: () => noise(1.8, 400, .05, { to: 1300, swell: true }) }, // sóng rạn
  deep: { f: 160, v: .06, lfo: .07, every: [5, 11], ev: () => [0, .5, 1].forEach((t, i) => tone(R(330, 360), .5, .05 / (i + 1), { t })) }, // vực sâu vang
  ice: { f: 1500, v: .014, lfo: .15, every: [3, 8], ev: () => (Math.random() < .5 ? noise(2.2, R(600, 900), .05, { to: 1600, q: 6, swell: true }) : chime([R(2600, 3200)], { v: .025, d: 1 })) }, // gió băng
  ocean: { f: 420, v: .034, lfo: .09, every: [4, 9], ev: () => (Math.random() < .5 ? noise(2.6, 250, .06, { to: 900, swell: true }) : chime([R(1800, 2400)], { v: .018, d: 1.4 })) }, // biển đêm
};
export function ambient(tank) {
  stopAmbient();
  const a = AMB[tank];
  if (!a) return;
  amb = { tank };
  const start = () => {
    if (amb?.tank !== tank) return;
    if (!amb.src && !document.hidden && ready()) {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      s.buffer = nbuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = a.f; g.gain.value = a.v;
      l.frequency.value = a.lfo; lg.gain.value = a.v * .6; l.connect(lg); lg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(out); s.start(); l.start();
      Object.assign(amb, { src: s, lfo: l });
    } else if (amb.src && (document.hidden || !ready())) { quiet(); }
    else if (amb.src) a.ev();
    amb.t = setTimeout(start, R(...a.every) * 1000);
  };
  start();
}
function quiet() { for (const n of [amb?.src, amb?.lfo]) { try { n?.stop(); } catch { /* bỏ qua */ } } if (amb) amb.src = amb.lfo = null; }
export function stopAmbient() { if (!amb) return; clearTimeout(amb.t); quiet(); amb = null; }
