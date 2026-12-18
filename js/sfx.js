// Âm thanh nút bấm kiểu pixel nhưng mịn: máy tự tạo bằng WebAudio (không có file âm thanh nên cập nhật cùng app).
// Sóng vuông / tam giác như máy game cổ, nhưng vào âm mềm, lọc bớt chói và trượt nhẹ cao độ để nghe êm tai.
// Bật / tắt, âm lượng, kiểu âm nằm trong prefs (đồng bộ giữa các máy khi đã đăng nhập).
import { prefs, volOf } from './prefs.js';
import { bus } from './util.js';

// Nút âm thanh chung ở đầu trang: tắt / bật cả tiếng nút bấm lẫn nhạc nền (lưu riêng từng máy)
export const muted = () => { try { return localStorage.getItem('muteAll') === '1'; } catch { return false; } };
export function setMuted(on) { try { localStorage.setItem('muteAll', on ? '1' : '0'); } catch { /* bỏ qua */ } bus.emit('mute', on); }

// [kiểu sóng, bội tần, độ to] cho từng kiểu âm; lp = tần số cắt của bộ lọc, gain = độ to chung
const KINDS = {
  soft: { waves: [['triangle', 1, 1], ['square', 2, 0.16]], lp: 2800, gain: 0.9 },   // Pixel mịn
  chip: { waves: [['square', 1, 1]], lp: 7000, gain: 0.45 },                          // Pixel cổ điển
  bubble: { waves: [['sine', 1, 1]], lp: 4200, gain: 1.1 },                           // Nhẹ nhàng
  glass: { glass: true },                                                             // Thủy tinh (âm mới: trong, ngắn, ít vang)
};
// Mỗi âm là vài nốt: f = tần số (Hz), to = trượt tới, d = độ dài (giây), at = trễ (giây), v = độ to
const NOTES = {
  tap: [{ f: 660, to: 880, d: 0.07 }],
  primary: [{ f: 523, d: 0.06 }, { f: 784, d: 0.09, at: 0.055 }],
  tab: [{ f: 440, to: 540, d: 0.06, v: 0.9 }],
  back: [{ f: 600, to: 420, d: 0.08 }],
  del: [{ f: 320, to: 190, d: 0.12 }],
  toggle: [{ f: 880, d: 0.04 }, { f: 1175, d: 0.05, at: 0.04 }],
  ok: [{ f: 523, d: 0.08 }, { f: 659, d: 0.08, at: 0.07 }, { f: 784, d: 0.16, at: 0.14 }],
  bad: [{ f: 262, d: 0.12 }, { f: 196, d: 0.2, at: 0.1 }],
  reward: [{ f: 523, d: 0.08 }, { f: 659, d: 0.08, at: 0.07 }, { f: 784, d: 0.1, at: 0.14 }, { f: 1047, d: 0.3, at: 0.22 }],
  unlock: [{ f: 170, to: 85, d: 0.15 }, { f: 392, d: 0.5, at: 0.28 }, { f: 587, d: 0.5, at: 0.34 }, { f: 784, d: 0.6, at: 0.4 }],
};

let ac = null, master = null, last = 0;

function ctx() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ac = new AC();
  master = ac.createGain();
  const comp = ac.createDynamicsCompressor(); // tránh vỡ tiếng khi nhiều âm chồng nhau
  master.connect(comp); comp.connect(ac.destination);
  return ac;
}

function tone(n, k, out = master) {
  const t0 = ac.currentTime + (n.at || 0) + 0.004;
  const g = ac.createGain(), f = ac.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = k.lp; f.Q.value = 0.6;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(k.gain * (n.v ?? 1), t0 + 0.008); // vào âm mềm, không bị tiếng “tách”
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.d);
  f.connect(g); g.connect(out);
  for (const [type, mul, vol] of k.waves) {
    const o = ac.createOscillator(), og = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(n.f * mul, t0);
    if (n.to) o.frequency.exponentialRampToValueAtTime(n.to * mul, t0 + n.d * 0.8);
    og.gain.value = vol;
    o.connect(og); og.connect(f);
    o.start(t0); o.stop(t0 + n.d + 0.03);
  }
}

// Âm lượng riêng từng loại tiếng (Cài đặt → Âm lượng từng mục): mỗi lần phát một nút gain riêng, nhân với âm lượng chung ở master
const catOf = kind => (kind === 'right' || kind === 'wrong' ? 'ans' : /^stamp\d$/.test(kind) || kind === 'reward' || kind === 'unlock' ? 'fx' : 'ui'); // tiếng thưởng / mở khóa là hiệu ứng, không phải nút bấm
function catNode(k, dest, life = 6000) {
  const g = ac.createGain(); g.gain.value = Math.pow(volOf(k), 1.5); g.connect(dest);
  setTimeout(() => { try { g.disconnect(); } catch { /* bỏ qua */ } }, life);
  return g;
}

// force: phát dù đang tắt (nút “Thử âm” trong Cài đặt)
// tap: tiếng chạm chung (do onClick phát) — đi qua một cổng riêng để tiếng riêng của nút (đúng/sai/thưởng…) tới ngay sau cắt được nó
let lastTap = null;
export function play(kind = 'tap', force = false, tap = false) {
  // tiếng đúng / sai có công tắc riêng, không phụ thuộc tiếng nút bấm; nút loa (tắt tất cả) vẫn tắt được
  const ans = kind === 'right' || kind === 'wrong';
  if (!force && (muted() || (ans ? prefs.ansSfx === 0 : !prefs.sfx))) return;
  const now = performance.now();
  if (!tap && lastTap && now - lastTap.t < 60) { try { lastTap.gate.gain.setTargetAtTime(0, ac.currentTime, 0.004); } catch { /* bỏ qua */ } lastTap = null; } // tiếng riêng của nút thắng tiếng chạm chung
  else if (now - last < 40 && !force) return; // một lần bấm không kêu hai lần
  last = now;
  const a = ctx();
  if (!a) return;
  if (a.state === 'suspended') a.resume();
  const vol = Math.max(0, Math.min(1, +prefs.sfxVol));
  const cat = catOf(kind);
  if (!vol || !volOf(cat)) return;
  master.gain.value = 0.5 * Math.pow(vol, 1.5);
  if (/^stamp\d$/.test(kind)) { stampPlay(+kind.slice(5), catNode(cat, glassBus().input)); return; }
  if (kind === 'right' || kind === 'wrong') { answerPlay(kind === 'right', catNode(cat, glassBus().input)); return; }
  const k = KINDS[prefs.sfxKind] || KINDS.glass;
  const out = catNode(cat, k.glass ? glassBus().input : master, 3000);
  let gate = null;
  if (tap) { const g = gate = a.createGain(); g.connect(out); lastTap = { gate: g, t: now }; setTimeout(() => g.disconnect(), 1500); }
  if (k.glass) { glassPlay(kind, gate || out); return; }
  for (const n of NOTES[kind] || NOTES.tap) tone(n, k, gate || out);
}

// Chạm vào đâu thì kêu: nút, thẻ, tab, ô chọn. Thanh phát video và khung luyện nói im lặng để không lẫn vào tiếng đang nghe / ghi âm.
const HIT = 'button, .btn, .chip, [role=button], [role=tab], summary, .card, .nw-card, .wf, .qopt, .wchip, input[type=checkbox], input[type=radio]';
const QUIET = '#bar, #recBar, #speakPanel, #stage, .rb, [data-nosfx]';
const SELF = '#btnSound, .uiseg[data-k=mute], .uiseg[data-k=sfx], .uiseg[data-k=sfxKind]';
function kindOf(el) {
  if (el.matches('input')) return 'toggle';
  if (el.closest('#nav, .seg, [role=tab]')) return 'tab';
  const t = (el.textContent || '').trim(), hint = `${el.id} ${el.getAttribute('title') || ''} ${[...el.attributes].map(a => a.name).join(' ')}`;
  if (/^[←‹]/.test(t) || /back|quay lại/i.test(`${t} ${hint}`)) return 'back';
  if (/^🗑|data-del|delete|xóa/i.test(`${t} ${hint}`) || el.dataset.a === 'del') return 'del';
  if (el.classList.contains('primary')) return 'primary';
  return 'tap';
}
function onClick(e) {
  if (!e.isTrusted || !prefs.sfx || muted()) return; // chỉ tiếng bấm thật của người dùng, không phải click do mã tự gọi
  const el = e.target.closest?.(HIT);
  if (!el || el.disabled || el.closest('[disabled],[aria-disabled=true]') || el.closest(QUIET)) return;
  const k = kindOf(el);
  // nút chỉnh chính âm thanh (🔊, bật/tắt, kiểu âm): đợi lệnh bấm đổi xong rồi mới kêu theo cài đặt mới (tắt thì im, bật thì kêu)
  if (el.closest(SELF)) { setTimeout(() => play(k, false, true), 0); return; }
  play(k, false, true); // còn lại phát ngay: chỉ hẹn lịch cho luồng âm thanh (~1 ms), nếu đợi lệnh bấm chạy xong thì trang nặng làm tiếng kêu trễ
}

export function init() {
  document.addEventListener('click', onClick, true);
  // ngón tay vừa chạm xuống: đánh thức / dựng sẵn bộ âm thanh, để lúc nhả tay (click) tiếng kêu ngay, không đợi khởi động
  const warm = () => {
    if (muted() || !prefs.sfx) return;
    const a = ctx(); if (!a) return;
    if (a.state !== 'running') a.resume().catch(() => {});
    if ((KINDS[prefs.sfxKind] || KINDS.glass).glass) glassBus();
  };
  document.addEventListener('pointerdown', warm, { capture: true, passive: true });
  document.addEventListener('keydown', warm, true);
}

// ---------- âm thanh kiểu “thủy tinh”: sin / tam giác mềm, vang rất nhẹ ----------
// bấm = một tiếng “tinh” ngắn; nhận thưởng = bốn nốt chuông đi lên; mở khóa = hai tiếng “cạch” rồi hợp âm sáng.
let gbus = null;
function glassBus() {
  if (gbus) return gbus;
  const dry = ac.createGain(), wet = ac.createGain(), conv = ac.createConvolver(), lp = ac.createBiquadFilter(), input = ac.createGain();
  const n = Math.floor(ac.sampleRate * 0.95), b = ac.createBuffer(2, n, ac.sampleRate); let s = 11;
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; y += (((s / 2147483647) * 2 - 1) * Math.pow(1 - i / n, 3.2) - y) * 0.32; d[i] = y; } }
  conv.buffer = b; lp.type = 'lowpass'; lp.frequency.value = 4500; lp.Q.value = 0.5; wet.gain.value = 0.2;
  input.connect(lp); lp.connect(dry); lp.connect(conv); conv.connect(wet); dry.connect(master); wet.connect(master);
  return (gbus = { input, wet });
}
function gv(o, out, scale) { // một nốt: nhiều họa âm cộng lại, vào mềm và tắt dần
  const t0 = ac.currentTime + (o.t || 0) + 0.004, g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(o.v * scale, t0 + (o.a ?? 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d); g.connect(out);
  for (const [r, vol, type] of (o.p || [[1, 1, 'sine']])) {
    const os = ac.createOscillator(), og = ac.createGain();
    os.type = type || 'sine'; os.frequency.setValueAtTime(o.f * r, t0); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to * r, t0 + o.d * 0.8);
    og.gain.value = vol; os.connect(og); og.connect(g); os.start(t0); os.stop(t0 + o.d + 0.05);
  }
}
function gtick(o, out, scale) { // tiếng “cạch” của chốt khóa: nhiễu ngắn qua bộ lọc dải
  const n = Math.floor(ac.sampleRate * o.d), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let s = 5;
  for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = ((s / 2147483647) * 2 - 1) * Math.pow(1 - i / n, 2.5); }
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = b; f.type = 'bandpass'; f.frequency.value = o.f; f.Q.value = 1.2; g.gain.value = o.v * scale; src.connect(f); f.connect(g); g.connect(out); src.start(ac.currentTime + (o.t || 0));
}
const BELL = [[1, 1, 'sine'], [2, 0.26, 'sine'], [3, 0.09, 'sine']];
function glassPlay(kind, gate) {
  const bus = glassBus(), out = gate || bus.input;
  const click = (m = 1, sc = 2.7) => gv({ f: 1760 * m, d: 0.24, v: 0.42, a: 0.003, p: [[1, 1, 'sine'], [2.76, 0.15, 'sine'], [5.4, 0.04, 'sine']] }, out, sc);
  bus.wet.gain.value = kind === 'reward' || kind === 'unlock' ? 0.2 : 0.006; // bấm gần như khô, thưởng và mở khóa vang nhẹ
  if (kind === 'ok') { gv({ f: 988, d: 0.07, v: 0.3, a: 0.004, p: [[1, 1, 'sine'], [2, 0.12, 'sine']] }, out, 1.17); gv({ f: 1480, t: 0.045, d: 0.22, v: 0.4, a: 0.004, p: [[1, 1, 'sine'], [2, 0.14, 'sine']] }, out, 1.17); }
  else if (kind === 'bad') { gv({ f: 330, to: 220, d: 0.2, v: 0.35, p: [[1, 1, 'sine'], [2, 0.15, 'triangle']] }, out, 1); }
  else if (kind === 'reward') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => gv({ f, t: [0, 0.075, 0.15, 0.235][i], d: i === 3 ? 0.95 : 0.38, v: i === 3 ? 0.4 : 0.3, p: BELL }, out, 1.02));
    [2093, 2637, 3136].forEach((f, i) => gv({ f, t: 0.36 + i * 0.07, d: 0.2, v: 0.045 }, out, 1.02));
  } else if (kind === 'unlock') {
    gtick({ t: 0, d: 0.035, f: 1500, v: 0.4 }, out, 1.24); gv({ f: 170, to: 85, d: 0.15, v: 0.6, p: [[1, 1, 'sine'], [2, 0.2, 'triangle']] }, out, 1.24);
    gtick({ t: 0.11, d: 0.03, f: 2000, v: 0.28 }, out, 1.24); gv({ f: 230, to: 125, t: 0.11, d: 0.11, v: 0.4, p: [[1, 1, 'sine'], [2, 0.2, 'triangle']] }, out, 1.24);
    [392, 587.33, 783.99, 987.77].forEach((f, i) => gv({ f, t: 0.3 + i * 0.055, a: 0.05, d: 1.15, v: 0.22, p: [[1, 1, 'triangle'], [2, 0.2, 'sine']] }, out, 1.24));
    gv({ f: 1175, to: 1568, t: 0.55, a: 0.08, d: 0.5, v: 0.06 }, out, 1.24);
  } else click(kind === 'back' ? 0.85 : kind === 'del' ? 0.7 : kind === 'toggle' ? 1.2 : 1);
}

// ---------- tiếng đóng dấu, mỗi mức một kiểu (không phụ thuộc kiểu tiếng nút bấm đã chọn) ----------
// Mức 4, 5 có phần xoáy / vút phát trước, tiếng đập rơi đúng lúc dấu chạm khung (0,56 s và 0,88 s, khớp stampfx.js).
function nz(o, out) { // tiếng nhiễu qua bộ lọc: tắt nhanh, hoặc phồng lên rồi xuống (swell); to: lọc trượt tới
  const t0 = ac.currentTime + (o.t || 0) + 0.02, n = Math.floor(ac.sampleRate * o.d), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (o.swell ? Math.sin(Math.PI * i / n) : Math.pow(1 - i / n, 2.5));
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = b; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f, t0);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + o.d);
  f.Q.value = o.q || 1.2; g.gain.value = o.v; src.connect(f); f.connect(g); g.connect(out); src.start(t0);
}
function stampPlay(level, to) {
  const bus = glassBus(), out = to || bus.input;
  bus.wet.gain.value = 0.18;
  const n = o => gv(o, out, 1.2), z = o => nz(o, out);
  const thud = (t = 0, v = 0.5, deep = 1) => { n({ f: 150 / deep, to: 82 / deep, d: 0.17 * deep, v, t, p: [[1, 1, 'sine'], [2, 0.12, 'sine']] }); z({ t, d: 0.03, f: 520, v: 0.19 }); };
  const bell = (f, t, d, v) => n({ f, t, d, v, p: BELL });
  if (level === 1) { thud(); bell(988, 0.1, 0.3, 0.24); bell(784, 0.22, 0.5, 0.24); } // cộp, “ting-tong”
  else if (level === 2) { // cộp, “ăn xu”
    const sq = [[1, 1, 'square']];
    thud(0, 0.5);
    n({ f: 987.77, t: 0.12, d: 0.08, v: 0.09, p: sq }); n({ f: 1318.5, t: 0.2, d: 0.42, v: 0.09, p: sq }); n({ f: 1975.5, t: 0.34, d: 0.2, v: 0.05, p: sq });
    [2637, 3136, 3951].forEach((f, i) => n({ f, t: 0.42 + i * 0.06, d: 0.2, v: 0.055 }));
  } else if (level === 3) { thud(); [659.25, 783.99, 1046.5].forEach((f, i) => bell(f, 0.12 + i * 0.09, i === 2 ? 0.8 : 0.35, 0.27)); }
  else if (level === 4) { // xoáy, cộp trầm, pha lê
    z({ d: 0.56, f: 350, to: 2600, v: 0.3, q: 3, swell: true }); n({ f: 220, to: 660, d: 0.55, a: 0.3, v: 0.1 }); thud(0.56, 0.5, 1.35);
    [2093, 2637, 3136, 2349, 3520, 2794, 4186, 3136, 2637].forEach((f, i) => n({ f, t: 0.62 + i * 0.065, d: 0.28, v: 0.085 }));
    [523.25, 783.99, 987.77, 1318.5].forEach((f, i) => n({ f, t: 0.66 + i * 0.03, a: 0.03, d: 1.1, v: 0.14, p: BELL }));
  } else { // vút, bùm, nhạc thắng, pháo hoa
    z({ d: 0.9, f: 250, to: 3400, v: 0.34, q: 2.5, swell: true }); n({ f: 180, to: 880, d: 0.88, a: 0.6, v: 0.12 });
    n({ f: 90, to: 38, t: 0.88, d: 0.6, v: 0.75, p: [[1, 1, 'sine'], [2, 0.25, 'triangle']] }); z({ t: 0.88, d: 0.35, f: 300, type: 'lowpass', v: 0.45 });
    [[523.25, 0], [659.25, 0.11], [783.99, 0.22], [1046.5, 0.33], [783.99, 0.5], [1046.5, 0.61]].forEach(([f, t], i) => bell(f, 1.02 + t, i === 5 ? 1.2 : 0.22, 0.27));
    [523.25, 659.25, 783.99, 1046.5].forEach(f => n({ f, t: 1.63, a: 0.05, d: 1.4, v: 0.1, p: [[1, 1, 'triangle'], [2, 0.2, 'sine']] }));
    [1.13, 1.4, 1.66, 1.88, 2.13].forEach((t, k) => { z({ t, d: 0.12, f: 1100 + k * 220, v: 0.3, q: 0.8 }); for (let i = 0; i < 7; i++) z({ t: t + 0.08 + Math.random() * 0.28, d: 0.018, f: 3500 + Math.random() * 3000, v: 0.14, q: 2 }); });
  }
}

// ---------- trả lời đúng / sai từng câu (không phụ thuộc kiểu tiếng nút bấm) ----------
// Gọi sau combo.hit: tới mốc combo thì tiếng thưởng kêu trước, tiếng đúng tự nhường (chống chồng 40 ms trong play).
export const answer = ok => play(ok ? 'right' : 'wrong');
const ANS_VOL = 0.75; // độ to riêng của tiếng đúng / sai (người dùng muốn nhỏ hơn các tiếng khác)
function answerPlay(ok, to) {
  const bus = glassBus(), out = to || bus.input;
  bus.wet.gain.value = 0.006;
  if (ok) { // “ting-ting” đi lên
    const bell = [[1, 1, 'sine'], [2, 0.24, 'sine'], [3, 0.08, 'sine']];
    gv({ f: 880, d: 0.12, v: 0.3, p: bell }, out, ANS_VOL); gv({ f: 1318.5, t: 0.08, d: 0.3, v: 0.34, p: bell }, out, ANS_VOL);
  } else { // hai nốt trầm đi xuống
    const soft = [[1, 1, 'sine'], [2, 0.15, 'triangle']];
    gv({ f: 330, d: 0.14, v: 0.32, p: soft }, out, ANS_VOL); gv({ f: 247, t: 0.12, d: 0.26, v: 0.34, p: soft }, out, ANS_VOL);
  }
}

// ---------- tiếng cho hiệu ứng động: máy capsule (bộ “máy cơ thật”) và các tiếng dùng chung ----------
// Mỗi tên là một đoạn ngắn, thời điểm tính từ lúc gọi (khớp nhịp hoạt cảnh gọi nó). Theo công tắc và âm lượng tiếng nút bấm.
const FX_GAIN = 1.35;
function fxKit(to) {
  const bus = glassBus(), out = to || bus.input;
  bus.wet.gain.value = 0.12;
  const g = o => gv(o, out, FX_GAIN), n = o => nz({ q: 1.4, ...o, v: o.v * FX_GAIN }, out);
  const BELL = [[1, 1, 'sine'], [2.76, 0.22, 'sine'], [5.4, 0.07, 'sine']], WOOD = [[1, 1, 'sine'], [2.4, 0.3, 'triangle']], TRI = [[1, 1, 'triangle']];
  const thock = (t, f, v) => { g({ f, to: f * 0.55, t, d: 0.11, v, p: WOOD }); n({ t, d: 0.03, f: 700, v: v * 0.85 }); }; // “cộc” của vật nhỏ nảy
  const chime = (t, notes, v = 0.24) => notes.forEach((f, i) => g({ f, t: t + i * 0.09, d: i === notes.length - 1 ? 0.7 : 0.3, v, p: BELL }));
  return { g, n, thock, chime, BELL, TRI };
}
const FX = {
  cap_start({ g, n, BELL }) { // máy bật lên, đồng xu rơi “keng”
    n({ d: 0.3, f: 300, to: 1400, v: 0.22, q: 2, swell: true }); g({ f: 120, to: 80, t: 0.34, d: 0.14, v: 0.3 });
    g({ f: 2637, t: 0.96, d: 0.45, v: 0.2, p: BELL }); g({ f: 3520, t: 1.03, d: 0.3, v: 0.12, p: BELL }); n({ t: 1.0, d: 0.05, f: 1200, v: 0.25 });
  },
  cap_knob({ g, n, TRI }) { // núm vặn “cạch cạch”, viên trong lồng lạo xạo
    [0.04, 0.22, 0.39, 0.54, 0.68, 0.82, 0.94, 1.04].forEach(t => { n({ t, d: 0.035, f: 1900, v: 0.5, q: 3 }); g({ f: 210, to: 140, t, d: 0.05, v: 0.22, p: TRI }); });
    for (let i = 0; i < 26; i++) n({ t: 0.07 + Math.random() * 0.95, d: 0.025, f: 900 + Math.random() * 2200, v: 0.16 + Math.random() * 0.14, q: 4 });
  },
  cap_drop({ thock }) { thock(0.29, 360, 0.34); thock(0.58, 320, 0.27); thock(0.78, 280, 0.2); },
  cap_shake({ n }, hard) {
    const k = hard ? 12 : 7, step = hard ? 0.07 : 0.065;
    for (let i = 0; i < k; i++) n({ t: 0.02 + i * step, d: 0.04, f: 1300 + i * 90, v: 0.14 + i * 0.015, q: 3 });
    n({ d: hard ? 0.9 : 0.5, f: 250, to: 1600, v: 0.2, q: 3, swell: true });
  },
  cap_open({ g, n }) { n({ d: 0.06, f: 2400, v: 0.6, q: 0.8 }); g({ f: 300, to: 1100, d: 0.1, v: 0.4 }); },
  cap_prize({ g, chime, BELL, TRI }, hard) {
    if (!hard) { chime(0.02, [784, 1046.5, 1318.5]); return; }
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => g({ f, t: [0, 0.1, 0.2, 0.3, 0.46, 0.56][i], d: i === 5 ? 1.1 : 0.2, v: 0.24, p: BELL }));
    [523.25, 659.25, 783.99].forEach(f => g({ f, t: 0.56, a: 0.05, d: 1.2, v: 0.1, p: TRI }));
    for (let i = 0; i < 16; i++) g({ f: 2000 + Math.random() * 2500, t: 0.6 + i * 0.06, d: 0.2, v: 0.05 });
  },
  chime({ chime }) { chime(0, [784, 1046.5, 1318.5]); },
  meow({ g, TRI }) { for (const t of [0, 0.5]) { g({ f: 520, to: 920, t, a: 0.04, d: 0.16, v: 0.2, p: TRI }); g({ f: 900, to: 480, t: t + 0.15, d: 0.24, v: 0.18, p: TRI }); } }, // 
  medal_fall({ thock, n }) { n({ d: 0.45, f: 2200, to: 500, v: 0.14, q: 2, swell: true }); thock(0.49, 420, 0.34); thock(0.78, 400, 0.18); thock(0.9, 390, 0.1); }, // rơi vút rồi nảy
  spin({ g, n }) { n({ d: 0.12, f: 900, to: 2600, v: 0.4, q: 2, swell: true }); g({ f: 2350, d: 0.07, v: 0.11 }); }, // nửa vòng xoay: “vụt” kèm ánh kim
  reveal({ g, n, chime }) { // tô màu thẻ: chuỗi chuông leo dần, vệt sáng quét “vút”, rồi hợp âm
    [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5].forEach((f, i) => g({ f, t: 0.4 + i * 0.13, d: 0.24, v: 0.09 + i * 0.008 }));
    n({ t: 1.54, d: 0.55, f: 1200, to: 5200, v: 0.24, q: 2, swell: true });
    chime(1.62, [1046.5, 1318.5, 1568]);
  },
  page({ n, thock }) { // giấy sột soạt khi lật, chạm xuống khẽ
    n({ d: 0.42, f: 1700, to: 4200, v: 0.3, q: 0.7, swell: true });
    for (let i = 0; i < 9; i++) n({ t: 0.05 + i * 0.045, d: 0.022, f: 2600 + Math.random() * 2600, v: 0.1 + Math.random() * 0.1, q: 1.2 });
    thock(0.62, 190, 0.14);
  },
  flyby({ g, n, BELL }, dur = 5.5) { // đội máy bay giấy chúc mừng: gió thoảng suốt lượt bay, giữa chừng vài tiếng chuông gió nhỏ
    n({ d: dur, f: 420, to: 850, v: 0.11, q: 0.7, swell: true });
    [1318.5, 1568, 1760, 2093, 1568].forEach((f, i) => g({ f, t: dur * 0.36 + i * 0.32 + Math.random() * 0.08, d: 1.6, v: 0.045, p: BELL }));
  },
  plane({ g, n, BELL }) { // máy bay giấy lướt tới: gió nhẹ rồi hai tiếng “ting”
    n({ d: 0.9, f: 500, to: 1900, v: 0.16, q: 1.6, swell: true });
    g({ f: 1568, t: 0.5, d: 0.35, v: 0.1, p: BELL }); g({ f: 2093, t: 0.64, d: 0.5, v: 0.09, p: BELL });
  },
  printer({ g, n }) { // máy in nhiệt: mô-tơ rè rè, kim in gõ từng nấc, “tít” khi xong
    for (let i = 0; i < 30; i++) { const t = 0.02 + i * 0.09; n({ t, d: 0.055, f: 2300 + (i % 3) * 320, v: 0.2, q: 2.5 }); g({ f: 190, to: 175, t, d: 0.06, v: 0.07 }); }
    g({ f: 1760, t: 2.78, d: 0.12, v: 0.2 }); g({ f: 2350, t: 2.92, d: 0.22, v: 0.18 });
  },
  tear({ n, thock }) { // xé giấy “xoẹt”: một dải tiếng ráp đi lên, rồi cuống vé chạm xuống
    for (let i = 0; i < 22; i++) n({ t: i * 0.017 + Math.random() * 0.006, d: 0.035, f: 1300 + i * 190, v: 0.22 + Math.random() * 0.2, q: 1.1 });
    n({ t: 0, d: 0.42, f: 1800, to: 5600, v: 0.22, q: 0.8, swell: true });
    thock(0.56, 160, 0.12);
  },
  rocket({ g, n }) { // phóng tên lửa: đếm hai tiếng, gầm to dần rồi vút xa
    g({ f: 880, d: 0.09, v: 0.16 }); g({ f: 880, t: 0.18, d: 0.09, v: 0.16 });
    n({ t: 0.3, d: 1.4, f: 160, to: 900, v: 0.55, q: 0.5, swell: true }); n({ t: 0.35, d: 1.3, f: 500, to: 3200, v: 0.22, q: 0.7, swell: true }); g({ f: 55, to: 190, t: 0.3, d: 1.3, v: 0.3 });
  },
  rip({ n }) { // một nấc giấy rách khi đang kéo cuống vé
    for (let i = 0; i < 4; i++) n({ t: i * 0.016, d: 0.03, f: 2100 + Math.random() * 2200, v: 0.2 + Math.random() * 0.16, q: 1.2 });
  },
  habsky({ g, n, BELL }) { // xong hết thói quen: sáu nốt đi lên rồi ba tiếng pháo nhỏ
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => g({ f, t: i * 0.1, d: i === 5 ? 1.2 : 0.5, v: 0.14, p: BELL }));
    [0.2, 0.95, 1.7].forEach(t => n({ t, d: 0.25, f: 2600, to: 900, v: 0.22, q: 0.7 }));
  },
  boing({ g }) { g({ f: 180, to: 520, d: 0.16, v: 0.24 }); g({ f: 520, to: 300, t: 0.14, d: 0.22, v: 0.18 }); }, // nhún nhảy
  toss({ n, thock }) { n({ d: 0.35, f: 600, to: 2200, v: 0.18, q: 2, swell: true }); thock(0.62, 300, 0.16); }, // tung đồ lên rồi chụp lại
  // ---- 11 hành động Huyền thoại khi chạm Lame (thời điểm khớp js/rare/actions.js) ----
  act_read({ g, n, BELL }) { [0.15, 0.55, 0.95, 1.35].forEach(t => n({ t, d: 0.2, f: 1800, to: 4600, v: 0.22, q: 0.8, swell: true })); [659.25, 880, 987.77, 1318.5].forEach((f, i) => g({ f, t: 0.25 + i * 0.36, d: 0.55, v: 0.11, p: BELL })); },
  act_magic({ g, n, BELL, TRI }) { for (let i = 0; i < 9; i++) n({ t: 0.04 + i * 0.075, d: 0.04, f: 900 + i * 200, v: 0.16 + i * 0.012, q: 3 }); g({ f: 280, to: 1250, t: 0.76, d: 0.2, v: 0.3, p: TRI }); n({ t: 0.76, d: 0.08, f: 2600, v: 0.4, q: 0.8 }); [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => g({ f, t: 0.9 + i * 0.09, d: 0.6, v: 0.12, p: BELL })); },
  act_salute({ g, thock, TRI }) { thock(0.62, 130, 0.42); thock(0.92, 120, 0.46); [[392, 1.12, 0.12], [523.25, 1.26, 0.12], [659.25, 1.4, 0.6]].forEach(([f, t, d]) => { g({ f, t, d, v: 0.19, p: [[1, 1, 'sawtooth'], [2, 0.3, 'triangle']] }); g({ f: f * 1.5, t, d, v: 0.08, p: TRI }); }); },
  act_guitar({ g, n }) { const pl = [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.14, 'sine']]; [[196, 246.94, 293.66, 392], [220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [196, 246.94, 293.66, 392]].forEach((ch, j) => { const t0 = 0.22 + j * 0.4; n({ t: t0, d: 0.05, f: 2600, v: 0.1, q: 1 }); ch.forEach((f, i) => g({ f: f * 1.5, t: t0 + i * 0.028, d: j === 3 ? 0.9 : 0.42, v: 0.13, p: pl })); }); },
  act_tea({ g, n, BELL }) { n({ t: 0.25, d: 0.85, f: 700, to: 1900, v: 0.2, q: 4, swell: true }); for (let i = 0; i < 12; i++) g({ f: 500 + i * 55 + Math.random() * 180, to: 900 + i * 60, t: 0.28 + i * 0.065, d: 0.045, v: 0.07 }); [1174.66, 1568, 1760].forEach((f, i) => g({ f, t: 1.25 + i * 0.28, d: 0.9, v: 0.1, p: BELL })); },
  act_doze({ g, TRI, thock }) { [0.15, 0.85].forEach(t => { g({ f: 130, to: 105, t, a: 0.2, d: 0.5, v: 0.2, p: TRI }); g({ f: 210, to: 160, t: t + 0.42, a: 0.1, d: 0.25, v: 0.07 }); }); g({ f: 260, to: 1150, t: 1.6, d: 0.16, v: 0.3, p: TRI }); g({ f: 900, to: 420, t: 1.76, d: 0.22, v: 0.18 }); thock(2.12, 160, 0.3); },
  act_party({ g, n, chime, thock }) { g({ f: 220, to: 660, t: 0.35, d: 0.2, v: 0.24 }); n({ t: 0.42, d: 0.1, f: 2400, v: 0.5, q: 0.7 }); n({ t: 0.5, d: 0.08, f: 3200, v: 0.34, q: 0.8 }); chime(0.5, [783.99, 987.77, 1174.66, 1568], 0.18); for (let i = 0; i < 14; i++) g({ f: 2200 + Math.random() * 2400, t: 0.6 + i * 0.07, d: 0.14, v: 0.045 }); thock(1.36, 180, 0.3); thock(1.95, 220, 0.18); },
  act_wave({ g, BELL }) { [[880, 0.1], [1108.73, 0.26], [1318.5, 0.42], [1108.73, 0.78], [1318.5, 0.94], [1760, 1.1]].forEach(([f, t], i) => g({ f, t, d: i === 5 ? 0.7 : 0.24, v: 0.14, p: BELL })); g({ f: 500, to: 950, t: 0.1, d: 0.18, v: 0.1 }); },
  act_aurora({ g, n, BELL }) { [261.63, 392, 523.25, 659.25, 987.77].forEach((f, i) => g({ f, t: i * 0.14, a: 0.45, d: 1.7, v: 0.07 })); n({ d: 2.2, f: 500, to: 2600, v: 0.08, q: 3, swell: true }); [1975.5, 2349, 2637, 3135].forEach((f, i) => g({ f, t: 0.7 + i * 0.3, d: 0.9, v: 0.045, p: BELL })); },
  act_rain({ g, BELL }) { [1568, 1318.5, 1760, 1174.66, 2093, 1568, 1318.5, 2349, 1760, 2637].forEach((f, i) => g({ f, to: f * 0.94, t: 0.12 + i * 0.15 + Math.random() * 0.05, d: 0.2, v: 0.09, p: BELL })); g({ f: 784, t: 1.8, d: 0.6, v: 0.12, p: BELL }); g({ f: 1046.5, t: 1.88, d: 0.6, v: 0.12, p: BELL }); },
  act_warp({ g, n, BELL }) { n({ t: 0.15, d: 0.75, f: 300, to: 6000, v: 0.3, q: 5, swell: true }); g({ f: 180, to: 2200, t: 0.18, a: 0.3, d: 0.6, v: 0.1 }); n({ t: 1.15, d: 0.7, f: 6000, to: 500, v: 0.26, q: 5, swell: true }); g({ f: 2200, to: 330, t: 1.15, d: 0.55, v: 0.1 }); [1318.5, 1975.5, 2637].forEach((f, i) => g({ f, t: 1.52 + i * 0.05, d: 0.7, v: 0.11, p: BELL })); },
  skin_chime({ g, BELL }) { [784, 1046.5, 1318.5, 1568, 2093].forEach((f, i) => g({ f, t: 0.05 + i * 0.22, d: 1.1, v: 0.11, p: BELL })); }, // giao diện Cung điện mây
  // ---- JETLAG ----
  jl_takeoff({ g, n }) { // động cơ phản lực gầm lên, máy bay rời đường băng rồi vút xa
    n({ d: 2.2, f: 140, to: 520, v: 0.5, q: 0.6, swell: true, type: 'lowpass' }); n({ t: 0.2, d: 2, f: 900, to: 3800, v: 0.16, q: 1.2, swell: true });
    g({ f: 70, to: 140, d: 2, v: 0.12, a: 0.6, p: [[1, 1, 'sawtooth']] });
  },
  jl_land({ n, thock }) { // hạ độ cao, bánh chạm đường băng “két” hai lần, phanh gió
    n({ d: 1.3, f: 2400, to: 500, v: 0.18, q: 1, swell: true }); n({ t: 1.05, d: 0.12, f: 3200, v: 0.3, q: 6 }); thock(1.08, 120, 0.3);
    n({ t: 1.25, d: 0.1, f: 2900, v: 0.22, q: 6 }); n({ t: 1.3, d: 1, f: 380, to: 160, v: 0.35, q: 0.7, swell: true, type: 'lowpass' });
  },
  combo_200({ g, n, BELL }) { // lửa trắng xanh: gió vút, tia lửa lách tách, chuông ngân dài
    n({ d: 0.9, f: 400, to: 3600, v: 0.26, q: 2.2, swell: true });
    for (let i = 0; i < 14; i++) n({ t: 0.15 + i * 0.1 + (i % 3) * 0.02, d: 0.03, f: 3200 + (i % 5) * 700, v: 0.2, q: 4 });
    [[784, 0.1], [1046.5, 0.2], [1318.5, 0.3], [1568, 0.4]].forEach(([f, t], i) => g({ f, t, d: i === 3 ? 2.6 : 0.9, v: i === 3 ? 0.26 : 0.2, p: BELL }));
    g({ f: 392, t: 0.1, a: 0.12, d: 2.4, v: 0.1, p: [[1, 1, 'triangle'], [2, 0.2, 'sine']] });
  },
  combo_500({ g, n, BELL }) { // dải ngân hà: trầm vang, vút lên, chuông rải như sao, hợp âm ngân rất dài
    g({ f: 80, to: 36, d: 0.9, v: 0.5, p: [[1, 1, 'sine'], [2, 0.25, 'triangle']] }); n({ d: 0.4, f: 260, type: 'lowpass', v: 0.4 });
    n({ t: 0.1, d: 1.3, f: 250, to: 4200, v: 0.24, q: 2.5, swell: true });
    [523.25, 659.25, 783.99, 987.77, 1318.5, 1568, 1975.5, 2349.3].forEach((f, i) => g({ f, t: 0.5 + i * 0.12, d: i === 7 ? 3.2 : 0.8, v: 0.18, p: BELL }));
    [261.63, 392, 523.25, 659.25].forEach(f => g({ f, t: 0.9, a: 0.4, d: 3.6, v: 0.11, p: [[1, 1, 'triangle'], [2, 0.2, 'sine']] }));
    for (let i = 0; i < 18; i++) g({ f: 2200 + ((i * 397) % 2400), t: 1.2 + i * 0.13, d: 0.3, v: 0.05 });
  },
  jl_ding({ g, BELL }) { g({ f: 1046.5, d: 0.9, v: 0.2, p: BELL }); g({ f: 784, t: 0.42, d: 1.2, v: 0.2, p: BELL }); }, // chuông loa trên máy bay “ding-dong”
  jl_beep({ g }, hi) { g({ f: hi ? 1318.5 : 659.25, d: hi ? 0.45 : 0.16, v: 0.2, p: [[1, 1, 'square'], [2, 0.2, 'sine']] }); },
  jl_tick({ g, n }) { n({ d: 0.03, f: 3800, v: 0.35, q: 4 }); g({ f: 2000, d: 0.04, v: 0.05 }); },
  jl_gold({ g, BELL }) { [1568, 2093, 2637].forEach((f, i) => g({ f, t: i * 0.06, d: 0.35, v: 0.14, p: BELL })); },
  jl_streak({ g, TRI }, lv = 1) { const base = 523.25 * Math.pow(2, Math.min(lv, 4) / 6); [1, 1.25, 1.5, 2].forEach((r, i) => g({ f: base * r, t: i * 0.07, d: i === 3 ? 0.5 : 0.18, v: 0.16, p: TRI })); },
  jl_ice({ n, g }) { n({ d: 0.07, f: 5200, v: 0.45, q: 3 }); n({ t: 0.05, d: 0.3, f: 2600, to: 7000, v: 0.2, q: 2 }); g({ f: 2637, t: 0.04, d: 0.25, v: 0.06 }); },
  jl_turb({ n }) { for (let i = 0; i < 5; i++) n({ t: i * 0.09, d: 0.12, f: 110 + i * 15, v: 0.42, q: 0.8, type: 'lowpass' }); n({ d: 0.6, f: 300, v: 0.15, q: 0.6, swell: true }); },
  jl_alarm({ g }) { for (let i = 0; i < 3; i++) { g({ f: 880, t: i * 0.36, d: 0.16, v: 0.13, p: [[1, 1, 'square']] }); g({ f: 660, t: i * 0.36 + 0.17, d: 0.16, v: 0.13, p: [[1, 1, 'square']] }); } },
};
// bộ tiếng của một mục nằm ở file riêng (HOME: js/home/sound.js) thì đăng ký vào đây
export function addFx(map) { Object.assign(FX, map); }
export function fx(name, opt, force = false) {
  // tiếng HOME (hm_) có công tắc riêng, không theo tiếng nút bấm; tiếng nền (hm_amb_) thêm một công tắc nữa
  const on = name.startsWith('hm_') ? prefs.hmSfx !== 0 && !(name.startsWith('hm_amb_') && prefs.hmAmb === 0) : !!prefs.sfx;
  if ((!force && (muted() || !on)) || !FX[name] || !ctx()) return;
  if (ac.state === 'suspended') ac.resume();
  const vol = Math.max(0, Math.min(1, +prefs.sfxVol)), cat = name.startsWith('jl_') ? 'jl' : name.startsWith('hm_') ? 'hm' : 'fx';
  if (!vol || !volOf(cat)) return;
  master.gain.value = 0.5 * Math.pow(vol, 1.5);
  FX[name](fxKit(catNode(cat, glassBus().input)), opt);
}
// nút ▶ nghe thử cạnh thanh âm lượng từng loại tiếng (phát dù đang tắt, như nút Thử âm)
export function test(k) {
  if (k === 'ui') { play('tap', true); setTimeout(() => play('ok', true), 220); }
  else if (k === 'ans') { play('right', true); setTimeout(() => play('wrong', true), 600); }
  else if (k === 'fx') play('stamp1', true);
  else if (k === 'jl') fx('jl_ding', null, true);
  else if (k === 'hm') import('./home/sound.js').then(m => m.preview());
  else if (k === 'aq') import('./aqua/sound.js').then(m => m.preview());
}
// Đầu ra cho tiếng AQUA (js/aqua/sound.js tự tổng hợp tiếng nước, tiếng cá): âm lượng loại 'aq', theo công tắc tiếng
export function aquaBus(force = false) {
  if ((!force && (muted() || !prefs.sfx)) || !ctx()) return null;
  if (ac.state === 'suspended') ac.resume();
  const vol = Math.max(0, Math.min(1, +prefs.sfxVol));
  if (!vol || !volOf('aq')) return null;
  master.gain.value = 0.5 * Math.pow(vol, 1.5);
  return { ac, out: master, level: Math.pow(volOf('aq'), 1.5) };
}
