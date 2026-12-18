// HOME: bộ tiếng riêng (máy tự tổng hợp, không có file). Âm lượng loại 'hm', công tắc prefs.hmSfx và prefs.hmAmb.
import * as sfx from '../sfx.js';

const SQ = [[1, 1, 'square'], [2, 0.15, 'sine']], SAW = [[1, 1, 'sawtooth']];

sfx.addFx({
  // đi lại, mở bảng
  hm_door({ g, n }) { g({ f: 150, to: 90, d: 0.16, v: 0.28 }); n({ d: 0.05, f: 900, v: 0.3 }); g({ f: 659, t: 0.16, d: 0.18, v: 0.12 }); g({ f: 988, t: 0.25, d: 0.3, v: 0.12 }); },
  hm_move({ n, g }) { n({ d: 0.16, f: 500, to: 1800, v: 0.16, q: 1, swell: true }); g({ f: 440, to: 660, t: 0.02, d: 0.09, v: 0.07 }); },
  hm_step({ n }) { n({ d: 0.05, f: 320, v: 0.3, q: 1.6, type: 'lowpass' }); },
  hm_page({ n }) { n({ d: 0.09, f: 2600, to: 1400, v: 0.14, q: 0.9 }); },
  hm_tick({ g }) { g({ f: 1480, d: 0.04, v: 0.1 }); },
  hm_no({ g }) { g({ f: 220, d: 0.09, v: 0.2, p: SQ }); g({ f: 175, t: 0.1, d: 0.16, v: 0.2, p: SQ }); },
  // xu, giọt, mua bán
  hm_coin({ g, BELL }) { [1319, 1760, 2093].forEach((f, i) => g({ f, t: i * 0.055, d: 0.22, v: 0.14, p: BELL })); },
  hm_spend({ g, n, BELL }) { n({ d: 0.04, f: 1500, v: 0.25 }); g({ f: 1175, t: 0.03, d: 0.12, v: 0.13, p: BELL }); g({ f: 880, t: 0.11, d: 0.2, v: 0.12, p: BELL }); },
  hm_drop({ g }) { g({ f: 600, to: 1500, d: 0.11, v: 0.2 }); g({ f: 900, to: 2000, t: 0.09, d: 0.09, v: 0.12 }); },
  hm_heart({ g, BELL }) { [784, 1047, 1319, 1568].forEach((f, i) => g({ f, t: i * 0.08, d: 0.4, v: 0.13, p: BELL })); },
  hm_cup({ g, chime }) { [523, 523, 659, 784, 1047].forEach((f, i) => g({ f, t: [0, 0.14, 0.28, 0.42, 0.62][i], d: i === 4 ? 0.9 : 0.14, v: 0.2 })); chime(0.75, [1568, 2093], 0.12); },
  hm_bell({ g, BELL }) { g({ f: 1568, d: 0.5, v: 0.18, p: BELL }); g({ f: 2093, t: 0.13, d: 0.7, v: 0.15, p: BELL }); },
  // vườn
  hm_soil({ n }) { n({ d: 0.12, f: 420, v: 0.45, q: 0.8, type: 'lowpass' }); n({ t: 0.05, d: 0.05, f: 1800, v: 0.14 }); },
  hm_plant({ g, n, chime }) { n({ d: 0.14, f: 400, v: 0.4, type: 'lowpass' }); g({ f: 330, to: 660, t: 0.12, d: 0.14, v: 0.2 }); chime(0.26, [784, 1047], 0.12); },
  hm_snip({ n }) { n({ d: 0.025, f: 4200, v: 0.35, q: 3 }); n({ t: 0.06, d: 0.025, f: 3400, v: 0.3, q: 3 }); },
  hm_pop({ g }) { g({ f: 420, to: 900, d: 0.07, v: 0.24 }); },
  hm_harvest({ n, g, chime }) { n({ d: 0.3, f: 1800, to: 3600, v: 0.18, swell: true }); [392, 523, 659].forEach((f, i) => g({ f, t: i * 0.06, d: 0.12, v: 0.18 })); chime(0.2, [1047, 1319, 1568], 0.13); },
  // bếp
  hm_chop({ n, thock }) { thock(0, 520, 0.22); n({ d: 0.03, f: 3000, v: 0.18 }); },
  hm_plop({ g }) { g({ f: 300, to: 130, d: 0.12, v: 0.26 }); g({ f: 500, to: 900, t: 0.08, d: 0.07, v: 0.1 }); },
  hm_sizzle({ n }) { n({ d: 0.35, f: 4800, v: 0.16, q: 0.6 }); for (let i = 0; i < 6; i++) n({ t: Math.random() * 0.3, d: 0.02, f: 3000 + Math.random() * 3000, v: 0.2, q: 3 }); },
  hm_swish({ n }) { n({ d: 0.18, f: 900, to: 2400, v: 0.18, q: 0.8, swell: true }); },
  hm_steam({ n }) { n({ d: 0.3, f: 5200, to: 2600, v: 0.16, q: 0.8 }); },
  hm_clink({ g, BELL }) { g({ f: 2350, d: 0.14, v: 0.1, p: BELL }); },
  hm_blend({ g, n }) { g({ f: 110, to: 190, d: 0.25, v: 0.12, p: SAW }); n({ d: 0.25, f: 1400, v: 0.14, q: 0.8 }); },
  hm_dish({ g, chime }) { g({ f: 1047, d: 0.18, v: 0.16 }); chime(0.14, [1319, 1568, 2093], 0.15); },
  hm_burnt({ n, g }) { n({ d: 0.5, f: 2000, to: 300, v: 0.25, q: 0.7 }); g({ f: 260, to: 110, t: 0.1, d: 0.4, v: 0.2, p: SAW }); },
  // thú
  hm_meow({ g }) { const p = [[1, 1, 'triangle'], [2, 0.3, 'sine']]; g({ f: 620, to: 900, d: 0.16, v: 0.24, p }); g({ f: 900, to: 480, t: 0.15, d: 0.3, v: 0.22, p }); },
  hm_woof({ g, n }) { for (const t of [0, 0.19]) { g({ f: 420, to: 180, t, d: 0.11, v: 0.3, p: [[1, 1, 'sawtooth'], [0.5, 0.5, 'square']] }); n({ t, d: 0.08, f: 700, v: 0.3, q: 1 }); } },
  hm_munch({ n }) { for (let i = 0; i < 3; i++) n({ t: i * 0.09, d: 0.05, f: 1100 + i * 200, v: 0.3, q: 2 }); },
  hm_purr({ g }) { for (let i = 0; i < 7; i++) g({ f: 85, t: i * 0.055, d: 0.045, v: 0.22, p: SAW }); },
  hm_bubble({ g }) { for (let i = 0; i < 4; i++) g({ f: 500 + Math.random() * 500, to: 1500 + Math.random() * 600, t: i * 0.06, d: 0.07, v: 0.09 }); },
  hm_boing({ g }) { g({ f: 200, to: 620, d: 0.14, v: 0.24 }); g({ f: 620, to: 320, t: 0.13, d: 0.18, v: 0.16 }); },
  // nhà
  hm_switch({ n, g }) { n({ d: 0.025, f: 2200, v: 0.4, q: 2 }); g({ f: 1800, t: 0.01, d: 0.03, v: 0.08 }); },
  hm_fire({ n }) { n({ d: 0.5, f: 200, to: 900, v: 0.22, swell: true, type: 'lowpass' }); for (let i = 0; i < 7; i++) n({ t: 0.1 + Math.random() * 0.45, d: 0.02, f: 2000 + Math.random() * 2000, v: 0.2, q: 3 }); },
  hm_splash({ n, g }) { n({ d: 0.35, f: 2600, to: 700, v: 0.3, q: 0.7 }); g({ f: 500, to: 1200, t: 0.12, d: 0.08, v: 0.08 }); },
  hm_place({ thock }) { thock(0, 240, 0.34); },
  hm_cloth({ n }) { n({ d: 0.2, f: 1500, to: 3200, v: 0.2, q: 0.6, swell: true }); },
  hm_knock({ thock }) { thock(0, 300, 0.3); thock(0.17, 300, 0.3); },
  hm_hi({ g }) { g({ f: 660, to: 880, d: 0.09, v: 0.17 }); g({ f: 990, to: 1320, t: 0.11, d: 0.11, v: 0.14 }); },
  hm_gift({ n, chime }) { n({ d: 0.18, f: 1200, to: 3000, v: 0.2, swell: true }); chime(0.14, [988, 1319, 1661], 0.15); },
  hm_camera({ n }) { n({ d: 0.03, f: 3200, v: 0.5, q: 2 }); n({ t: 0.09, d: 0.05, f: 1600, v: 0.4, q: 2 }); },
  // tiếng nền theo khu (rất nhỏ)
  hm_amb_bird({ g }) { const b = 2200 + Math.random() * 900; for (let i = 0; i < 3; i++) g({ f: b, to: b * 1.35, t: i * 0.13, d: 0.07, v: 0.045 }); },
  hm_amb_night({ g }) { for (let i = 0; i < 6; i++) g({ f: 4200, t: i * 0.06, d: 0.03, v: 0.025 }); },
  hm_amb_rain({ n }) { for (let i = 0; i < 14; i++) n({ t: Math.random() * 1.6, d: 0.03, f: 2000 + Math.random() * 4000, v: 0.05, q: 2 }); n({ d: 1.8, f: 1400, v: 0.04, q: 0.4, swell: true }); },
  hm_amb_fire({ n }) { for (let i = 0; i < 5; i++) n({ t: Math.random() * 0.8, d: 0.02, f: 1500 + Math.random() * 2500, v: 0.08, q: 3 }); },
  hm_amb_water({ g }) { for (let i = 0; i < 3; i++) g({ f: 400 + Math.random() * 400, to: 1100, t: i * 0.22, d: 0.08, v: 0.04 }); },
  hm_amb_clock({ n }) { n({ d: 0.02, f: 2600, v: 0.08, q: 6 }); n({ t: 0.5, d: 0.02, f: 2000, v: 0.08, q: 6 }); },
  hm_amb_bell({ g, BELL }) { g({ f: 1760, d: 0.4, v: 0.04, p: BELL }); g({ f: 1760, t: 0.16, d: 0.5, v: 0.035, p: BELL }); },
  hm_amb_market({ g, BELL }) { g({ f: 1047, d: 0.3, v: 0.045, p: BELL }); g({ f: 784, t: 0.2, d: 0.5, v: 0.045, p: BELL }); },
});

let lastAt = {};
export function snd(name, gap = 0) {
  if (gap) { const now = performance.now(); if (now - (lastAt[name] || 0) < gap) return; lastAt[name] = now; }
  sfx.fx('hm_' + name);
}
// tiếng nền: chọn theo khu, giờ và thời tiết
export function ambient(area, { night, rain, fire }) {
  const list = rain && (area === 3 || area === 4) ? ['rain']
    : [['clock'], fire ? ['fire', 'water'] : ['water'], ['clock'], night ? ['night'] : ['bird'], night ? ['night'] : ['bird', 'bell'], ['market'], []][area];
  if (list?.length) snd('amb_' + list[Math.floor(Math.random() * list.length)]);
}
// nghe thử trong Cài đặt (phát dù đang tắt)
export function preview() {
  sfx.fx('hm_door', null, true);
  setTimeout(() => sfx.fx('hm_coin', null, true), 500);
  setTimeout(() => sfx.fx('hm_meow', null, true), 900);
}
