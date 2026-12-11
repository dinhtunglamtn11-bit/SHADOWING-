// Âm thanh của Cảng AVION, tạo bằng mã. Tắt theo nút “Tắt toàn bộ âm thanh” của app và nút riêng trong cảng.
// S.* là hiệu ứng (không phải nhạc nền). Cắt cảnh gom tiếng vào một nhánh riêng để bấm “Bỏ qua” là im ngay.
import * as sfx from '../sfx.js';
import { volOf } from '../prefs.js';

let ac = null, wind = null, gain = null, off = false, bus = null, noiseBuf = null, amb = null, ambCh = 1, ambNight = false;
const quiet = () => off || sfx.muted();
const vol = () => volOf('fx');
let lvl = 1; // hệ số riêng của cảng (nút 🎚): 0,5 đến 2,5 lần, chỉ nhân vào hiệu ứng
export const setLevel = v => { lvl = Math.max(.1, Math.min(3, +v || 1)); };
function audio() { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; }
const out = () => bus || ac.destination;
const can = () => !quiet() && !!vol();
// đường bao: lên trong attack giây rồi tắt dần
function env(g, s, d, v, attack) {
  const peak = v * vol() * lvl;
  if (attack) { g.gain.setValueAtTime(.001, s); g.gain.linearRampToValueAtTime(peak, s + attack); } else g.gain.setValueAtTime(peak, s);
  g.gain.exponentialRampToValueAtTime(.001, s + d);
}
function tone(f, d, type = 'square', v = .05, when = 0, to, attack) {
  if (!can()) return;
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain(), s = a.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    env(g, s, d, v, attack); o.connect(g).connect(out()); o.start(s); o.stop(s + d + .02);
  } catch { /* máy không cho phát tiếng */ }
}
// tiếng ồn đã lọc: giấy, gió, nước, chổi, đám đông…
function noise(d, { f = 1000, q = 1, type = 'bandpass', v = .1, when = 0, to, attack = 0 } = {}) {
  if (!can()) return;
  try {
    const a = audio();
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const x = noiseBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const o = a.createBufferSource(), flt = a.createBiquadFilter(), g = a.createGain(), s = a.currentTime + when;
    o.buffer = noiseBuf; o.loop = true; flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(f, s); if (to) flt.frequency.exponentialRampToValueAtTime(to, s + d);
    env(g, s, d, v, attack); o.connect(flt).connect(g).connect(out()); o.start(s, Math.random()); o.stop(s + d + .02);
  } catch { /* bỏ qua */ }
}
const many = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };
const rnd = (a, b) => a + Math.random() * (b - a);
const motor = (d, from, to, v, attack = .3) => { tone(from, d, 'sawtooth', v, 0, to, attack); tone(from * 1.51, d, 'sawtooth', v * .5, 0, to * 1.51, attack); noise(d, { type: 'lowpass', f: from * 4, to: to * 4, v: v * 2.2, attack }); };
const pluck = (f, when = 0, v = .12) => { tone(f, .9, 'triangle', v, when); tone(f * 2, .35, 'sine', v * .35, when); noise(.03, { f: f * 4, v: v * .6, when }); };
// bài ru chín nhịp của Elias
const LULL = [392, 440, 523, 440, 392, 330, 349, 330, 294];

export const S = {
  brick: () => many(8, i => { tone(320 + i * 45, .07, 'square', .04, i * .07); noise(.03, { f: 1800, v: .05, when: i * .07 }); }),
  thud: () => { tone(120, .25, 'triangle', .18, 0, 50); noise(.12, { type: 'lowpass', f: 400, v: .2 }); },
  chime: () => [660, 880, 1320].forEach((f, i) => tone(f, .28, 'triangle', .08, i * .09)),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'square', .05, i * .13)),
  pip: () => { tone(900, .1, 'sawtooth', .04, 0, 1600); tone(1300, .12, 'sawtooth', .04, .13, 700); },
  sweep: () => many(3, i => noise(.17, { f: 2200, to: 900, v: .09, when: i * .2, attack: .05 })),
  hop: () => tone(420, .12, 'square', .04, 0, 820),
  soft: () => tone(500, .07, 'triangle', .05),
  // kiểu D (người dùng chọn): gió ù phản lực, tăng dần rồi tắt
  engine: () => { noise(1.8, { f: 420, to: 1050, q: .8, v: .07, attack: .8 }); noise(1.8, { type: 'lowpass', f: 180, to: 450, q: .7, v: .085, attack: .8 }); tone(42, 1.8, 'sine', .065, 0, 105, .8); },
  creak: () => [0, .24].forEach((w, i) => { tone(170 + i * 40, .24, 'sawtooth', .03, w, 340 + i * 30); noise(.24, { f: 900 + i * 300, q: 8, v: .12, when: w }); }),

  // giao diện
  paper: () => many(4, i => noise(rnd(.04, .1), { f: rnd(2500, 5500), v: .09, when: i * .07 })),
  case: () => { tone(180, .08, 'square', .05); tone(1400, .04, 'square', .03, .09); noise(.18, { f: 700, v: .07, when: .1 }); },
  caseShut: () => { noise(.1, { type: 'lowpass', f: 600, v: .22 }); tone(1100, .04, 'square', .03, .1); },
  panel: () => { noise(.09, { f: 1500, to: 3000, v: .05 }); tone(620, .08, 'triangle', .04, .03); },
  whoosh: () => noise(.5, { f: 300, to: 2400, q: .8, v: .14, attack: .22 }),

  // cắt cảnh: xe, máy bay
  engineIdle: (d = 3) => motor(d, 55, 55, .035),
  engineAway: (d = 4) => motor(d, 80, 40, .045, .1),
  engineNear: (d = 4) => motor(d, 45, 95, .05, d * .75),
  choke: (d = 3) => many(Math.round(d * 4), i => { const w = i * .25 + rnd(0, .1); tone(rnd(50, 80), .12, 'sawtooth', .06, w, 35); noise(.08, { type: 'lowpass', f: 500, v: .1, when: w }); }),
  prop: (d = 3) => { motor(d, 90, 130, .03); many(Math.round(d * 11), i => noise(.05, { type: 'lowpass', f: 700, v: .09, when: i * .09 })); },
  brake: () => { tone(900, .6, 'sawtooth', .015, 0, 600); noise(.7, { f: 3500, v: .05 }); },
  door: () => { noise(.35, { f: 800, to: 2200, v: .1, attack: .1 }); tone(140, .12, 'square', .05, .35); },
  touchdown: () => many(2, i => { tone(90, .2, 'triangle', .15, i * .35, 45); noise(.25, { f: 1800, to: 700, v: .12, when: i * .35 }); }),

  // thiên nhiên
  wind: (d = 3) => { noise(d, { type: 'lowpass', f: 300, to: 650, v: .16, attack: d * .4 }); noise(d * .7, { f: 900, to: 500, q: 4, v: .04, when: d * .2, attack: d * .25 }); },
  water: (d = 3) => many(Math.ceil(d / .9), i => { const w = i * .9 + rnd(0, .2); noise(.8, { f: 500, to: 900, q: 1.5, v: .1, when: w, attack: .3 }); tone(rnd(300, 500), .07, 'sine', .03, w + .4, 900); }),
  crickets: (d = 3) => many(Math.floor(d / .55), i => many(4, k => tone(4300, .028, 'sine', .018, i * .55 + k * .045))),
  birds: () => many(3, i => tone(rnd(2600, 3400), .08, 'sine', .035, i * .13, rnd(3800, 4600))),
  steps: (n = 4) => many(n, i => noise(.07, { type: 'lowpass', f: 500, v: .16, when: i * .42 })),
  breath: () => noise(1.4, { f: 600, to: 1100, q: 2, v: .08, attack: .7 }),
  heart: () => [0, .22].forEach((w, i) => tone(68, .16, 'sine', i ? .13 : .2, w, 42)),

  // đồ vật
  broom: () => noise(.55, { f: 1600, to: 3200, v: .1, attack: .25 }),
  pencil: () => many(3, i => noise(.09, { f: 4200, q: 3, v: .08, when: i * .12 })),
  eraser: () => many(5, i => noise(.08, { f: 900, q: 2, v: .09, when: i * .11 })),
  scratch: () => many(6, i => noise(.03, { f: rnd(2800, 5200), q: 5, v: .07, when: i * .06 })),
  pour: () => { noise(1.1, { f: 900, to: 2000, q: 3, v: .08, attack: .15 }); many(5, i => tone(rnd(700, 1200), .04, 'sine', .02, .2 + i * .17)); },
  clink: () => { tone(2600, .18, 'sine', .05); tone(3900, .12, 'sine', .03, .01); },
  cup: () => { noise(.06, { type: 'lowpass', f: 900, v: .15 }); tone(1900, .1, 'sine', .035, .01); },
  clank: () => [310, 457, 742, 1130].forEach((f, i) => tone(f, .5 - i * .08, 'square', .022)),
  scissors: () => { noise(.04, { f: 5000, v: .14 }); noise(.05, { f: 3200, v: .14, when: .09 }); tone(2400, .05, 'square', .025, .09); },
  stamp: () => { noise(.05, { f: 2000, v: .18 }); tone(150, .2, 'square', .1, .02, 60); },
  match: () => { noise(.12, { f: 3500, to: 6000, v: .12 }); noise(.7, { type: 'highpass', f: 2500, v: .05, when: .12, attack: .1 }); },
  switch: () => { tone(1800, .02, 'square', .06); noise(.03, { f: 2600, v: .12, when: .02 }); },
  crank: () => many(6, i => { tone(rnd(230, 270), .05, 'square', .035, i * .1); noise(.04, { f: 1400, q: 6, v: .12, when: i * .1 }); }),
  powerOff: () => { tone(400, .9, 'sawtooth', .05, 0, 35); noise(.1, { f: 1500, v: .15 }); },
  lampOn: () => { tone(1500, .03, 'square', .025); tone(740, .5, 'sine', .05, .03, 1110, .12); },
  paperFall: () => many(9, i => noise(rnd(.05, .14), { f: rnd(1800, 4800), v: .07, when: i * .11 })),
  rattle: () => many(7, i => noise(.04, { f: 800, q: 3, v: .14, when: i * .09 })),
  windchime: () => [1568, 2093, 1760, 2637].forEach((f, i) => tone(f, 1.4, 'sine', .035, i * .16)),
  beeps: () => [0, .22].forEach(w => tone(1250, .09, 'square', .035, w)),

  // người
  applause: (d = 2) => many(Math.round(d * 28), () => { const w = rnd(0, d); noise(.04, { f: rnd(1000, 2600), q: 1.5, v: .09 * (1 - w / d * .75), when: w }); }),
  crowd: (d = 4) => { noise(d, { f: 450, q: .7, v: .07, attack: d * .3 }); many(Math.round(d * 5), () => { const f = rnd(160, 420); tone(f, .14, 'triangle', .012, rnd(0, d), f * rnd(.8, 1.3), .04); }); },
  whisper: (d = 4) => many(Math.round(d * 6), () => noise(rnd(.08, .22), { f: rnd(1500, 3500), q: 4, v: .05, when: rnd(0, d), attack: .04 })),
  voice: (base = 220) => many(5, i => tone(base * rnd(.85, 1.25), .17, 'triangle', .04, i * .15, base * rnd(.8, 1.2), .04)),
  parrot: () => [[190, 150, 0], [170, 110, .3]].forEach(([a, b, w]) => { tone(a, .42, 'sawtooth', .07, w, b, .05); noise(.4, { f: 700, q: 6, v: .06, when: w }); }),
  hum: (d = 5) => [440, 523, 494, 440, 392].forEach((f, i) => tone(f, d / 5 + .15, 'sine', .035, i * d / 5, f * 1.012, .18)),

  // đài và đàn
  radio: (d = 1.5) => { noise(d, { f: 2200, q: .8, v: .05, attack: .05 }); many(Math.round(d * 9), () => tone(rnd(300, 2200), .04, 'sawtooth', .008, rnd(0, d))); },
  tune: () => { tone(300, .7, 'sine', .04, 0, 1900); tone(1900, .4, 'sine', .04, .7, 820); noise(1.1, { f: 1200, to: 3000, v: .05 }); },
  rewind: () => { tone(250, 1, 'sawtooth', .025, 0, 1400); many(14, i => noise(.03, { f: 1000 + i * 220, v: .07, when: i * .07 })); },
  guitar: (f = 330) => pluck(f),
  lull: (i = 0) => { const f = LULL[i % LULL.length]; tone(f, .75, 'sine', .08, 0, 0, .03); tone(f * 2, .4, 'sine', .018); },
  tickv: (v = 1) => { tone(1500, .03, 'square', .03 * v); tone(900, .03, 'square', .025 * v, .09); },
};
export function setOff(v) { off = !!v; }

// cắt cảnh: mở nhánh tiếng riêng (tiếng môi trường lặng đi); end() tắt hẳn mọi tiếng đang kêu
S.begin = () => {
  S.end();
  if (!can()) return;
  try { const a = audio(); bus = a.createGain(); bus.connect(a.destination); if (gain) gain.gain.value = 0; } catch { bus = null; }
};
S.end = () => {
  if (!bus) return;
  const b = bus; bus = null;
  try { b.gain.setValueAtTime(1, ac.currentTime); b.gain.linearRampToValueAtTime(0, ac.currentTime + .25); setTimeout(() => b.disconnect(), 400); } catch { /* đã ngắt */ }
  if (gain && amb) gain.gain.value = .12 * vol();
};
S.hush = () => { if (bus) { S.end(); S.begin(); } };

// tiếng môi trường (mặc định tắt): gió nền, thỉnh thoảng thêm tiếng theo chương
const AROUND = {
  1: [() => S.wind(3), () => S.birds()],
  2: [() => S.crickets(2.5), () => S.radio(.6)],
  3: [() => S.clink(), () => S.crowd(2.5), () => S.birds(), () => S.pencil()],
  4: [() => motor(3, 50, 62, .012, 1.5), () => S.clank(), () => S.crank()],
  5: [() => S.paper(), () => S.tickv(.7), () => S.cup()],
  6: [() => S.water(3), () => motor(3, 60, 48, .012, 1.5), () => S.radio(.5)],
};
function around() {
  if (bus || !can() || document.hidden) return;
  const list = AROUND[ambCh] || AROUND[1];
  if (ambNight && Math.random() < .35) S.crickets(2);
  else list[Math.random() * list.length | 0]();
}
export function ambient(on, ch = 1, night = false) {
  ambCh = ch; ambNight = night;
  if (!on || quiet()) { if (gain) gain.gain.value = 0; clearInterval(amb); amb = null; return; }
  try {
    const a = audio();
    if (!wind) {
      const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
      wind = a.createBufferSource(); wind.buffer = buf; wind.loop = true;
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; gain = a.createGain(); wind.connect(f).connect(gain).connect(a.destination); wind.start();
    }
    gain.gain.value = bus ? 0 : .12 * vol();
    amb ||= setInterval(around, 4500);
  } catch { /* bỏ qua */ }
}
export function stop() {
  S.end(); clearInterval(amb); amb = null;
  try { wind?.stop(); } catch { /* đã dừng */ }
  wind = null; gain = null;
}
// chương 2: tích tắc đồng hồ, nhiễu đài, tiếng Morse (chấm ngắn, gạch dài)
S.tick = () => S.tickv(1);
S.static = () => { noise(.55, { f: 2000, q: .6, v: .06 }); many(14, i => tone(rnd(200, 2000), .05, 'sawtooth', .01, i * .04)); };
S.morse = code => { let at = 0; for (const c of code) { if (c === '.') { tone(720, .09, 'sine', .09, at); at += .18; } else if (c === '-') { tone(720, .27, 'sine', .09, at); at += .36; } else at += .22; } };
// chương 3: một nốt đàn của Leo
S.note = name => pluck({ 'Đô': 262, 'Rê': 294, 'Mi': 330, 'Fa': 349, 'Sol': 392, 'La': 440, 'Si': 494 }[name] || 392, 0, .14);
