// Hình của các trò hằng ngày: màn radar chấm bay, thanh sóng máy dò, đồng hồ giờ bay.
import { pen } from './art.js';

export const SIZE = { radar: [140, 140], beep: [200, 44], hours: [90, 90] };
const OUT = '#241f33';

// ba trạng thái chấm máy bay: đang lượn, hạ cánh, trễ lâu (mờ hơn, không đỏ báo động)
export function blips({ n = 0, late = 0, done = 0 }) {
  const list = [];
  for (let i = 0; i < Math.min(14, n); i++) list.push({ i, kind: i < late ? 'late' : 'wait' });
  for (let i = 0; i < Math.min(5, done); i++) list.push({ i, kind: 'land' });
  return list;
}
export function paintGauge(cv, kind, v = {}, t = 0) {
  const c = cv.getContext('2d'), p = pen(c), [w, h] = SIZE[kind];
  c.clearRect(0, 0, w, h); c.globalAlpha = 1;
  if (kind === 'radar') {
    p.E(70, 70, 68, 68, '#8d97a8'); p.E(70, 70, 63, 63, '#123025');
    [21, 42].forEach(r => { for (let a = 0; a < 6.283; a += .07) p.R(70 + Math.cos(a) * r, 70 + Math.sin(a) * r, 1, 1, '#3f8a62'); });
    p.L(8, 70, 132, 70, '#2c6046'); p.L(70, 8, 70, 132, '#2c6046');
    const sweep = t * 1.6;
    for (let k = 0; k < 5; k++) { c.globalAlpha = .8 - k * .16; p.L(70, 70, 70 + Math.cos(sweep - k * .1) * 61, 70 + Math.sin(sweep - k * .1) * 61, '#7fe0a0'); }
    for (const b of blips(v)) {
      const base = b.i * 2.4, r = b.kind === 'land' ? 40 * (1 - (t * .18 + b.i * .21) % 1) + 4 : 22 + (b.i * 17) % 36;
      const a = base + (b.kind === 'wait' ? t * .25 : b.kind === 'late' ? t * .07 : 0);
      c.globalAlpha = b.kind === 'late' ? .4 : 1;
      p.R(68 + Math.cos(a) * r, 68 + Math.sin(a) * r, 4, 4, b.kind === 'land' ? '#fff2b8' : '#bfffd0');
    }
    c.globalAlpha = 1;
  } else if (kind === 'beep') {
    p.R(0, 0, w, h, OUT); p.R(2, 2, w - 4, h - 4, '#123025');
    const strong = v.found ? 18 : Math.max(3, 16 - (v.left || 0) * 2), ping = (t % 1.6) < .5;
    for (let x = 6; x < w - 6; x += 3) { const y = 22 + Math.sin(x / 7 + t * 6) * (ping ? strong : strong * .3) * Math.sin((x - 6) / (w - 12) * Math.PI); p.R(x, y, 2, 2, '#7fe0a0'); }
    p.E(w - 12, 10, 4, 4, ping ? '#ffd25e' : '#2c6046');
  } else {
    p.E(45, 45, 43, 43, '#c9a45c'); p.E(45, 45, 37, 37, '#f4efdc');
    const part = ((v.h || 0) % 7) / 7; // mỗi vòng đầy là mở thêm một bài lái
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 - 1.571; p.E(45 + Math.cos(a) * 29, 45 + Math.sin(a) * 29, 3, 3, i < part * 7 ? '#4f8a6a' : '#c9bd98'); }
    p.L(45, 45, 45 + Math.sin(part * 6.283) * 22, 45 - Math.cos(part * 6.283) * 22, OUT, 3); p.E(45, 45, 3, 3, OUT);
    c.fillStyle = OUT; c.font = 'bold 13px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(`${v.h || 0}h`, 45, 62);
  }
}
