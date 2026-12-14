// 20 kiểu bay của vật thể lạ, mỗi món một kiểu hợp với nó. Chỉ là phép tính (không DOM).
// Mọi đường đều tính theo chiều trái → phải; bay ngược thì lật gương.
import { BY_ID } from './sky-data.js';

export const STYLES = {
  wave: ['Lượn sóng', 'Wave', 'sea10 sea12 space11 ride3 ride4 ride6 ride9 critter7 critter9 toy3'],
  hop: ['Nhảy vọt', 'Hop', 'sea2 myth3 myth8 myth10 ride2 stray9 stray12 critter1 critter3 critter15'],
  pulse: ['Bơi giật nhịp', 'Pulse', 'sea1 sea3 sea6'],
  glide: ['Lướt vòng cung', 'Glide', 'sea4 sea8 sea11 space10 space12 ride11 stray11 critter16 critter19 weather19'],
  flap: ['Vỗ cánh bổ nhào', 'Swoop', 'myth2 myth4 myth6 myth9 ride10 stray8 critter11 critter13 critter17'],
  serpent: ['Uốn khúc', 'Serpentine', 'myth1 myth7 myth12 ride12 weather14 garden10'],
  loop: ['Lộn vòng', 'Loop', 'myth11 space4 space7 ride1 weather12 critter6 toy2'],
  zigzag: ['Giật zíc zắc', 'Zigzag', 'myth5 space1 ride5 weather4 garden3'],
  drift: ['Trôi theo gió', 'Drift', 'sea5 sea9 space3 space9 ride7 ride8 stray1 stray4 stray6 garden6 garden11 weather13'],
  tumble: ['Lộn nhào không trọng lực', 'Tumble', 'sea7 space2 space5 space6 space8 stray2 stray3 stray5 stray7 stray10 toy5 food1 toy4'],
  spiral: ['Xoắn ốc', 'Spiral', 'toy1 toy10 weather9 garden12 food11 weather3'],
  eight: ['Lượn hình số 8', 'Figure eight', 'garden15 garden2 weather20 garden19 toy16 toy20'],
  bounce: ['Nảy tưng tưng', 'Bounce', 'toy6 food12 toy12 food2 critter5 toy7'],
  swing: ['Đu đưa', 'Swing', 'toy14 weather18 toy9 food13 garden18 critter4 critter10'],
  meteor: ['Lao xuống như sao băng', 'Meteor dive', 'weather7 food5 weather2 garden7 food6 weather17'],
  rise: ['Bay vút lên', 'Lift off', 'weather5 food19 garden13 toy19 weather10 food20 critter20'],
  peek: ['Dừng lại ngó nghiêng', 'Stop and peek', 'critter2 toy15 food7 food14 critter14 critter18 weather16 food18'],
  flutter: ['Chập chờn', 'Flutter', 'garden1 garden5 garden14 garden8 weather15 garden4 critter12'],
  stairs: ['Leo bậc thang', 'Stair climb', 'toy8 garden9 toy11 toy17 food3 food8 garden17 critter8 food10'],
  boomerang: ['Quay đầu vòng lại', 'Boomerang', 'toy13 toy18 food4 food9 food15 food16 food17 weather1 weather6 weather8 weather11 garden16 garden20'],
};
const OF = {};
for (const [s, [, , ids]] of Object.entries(STYLES)) for (const id of ids.split(' ')) OF[id] = s;
export const styleOf = k => (BY_ID[k] && OF[k]) || 'wave';

const { PI, sin, cos, atan, abs, min, max, floor, exp } = Math;
const ZIG = [0, -70, 40, -50, 60, -30, 0];
// u: 0 → 1. p = { top, H, x(q) đổi phần đường đã đi thành toạ độ }. Trả [x, y, góc quay]
const PATHS = {
  wave: (u, p) => [p.x(u), p.top + sin(u * PI * 3) * 28, cos(u * PI * 3) * 6],
  hop: (u, p) => { const a = (u * 4) % 1; return [p.x(u), p.top + 45 - sin(a * PI) * 95, u < 1 ? -cos(a * PI) * 14 : 0]; },
  pulse: (u, p) => {
    const i = floor(u * 6), a = u * 6 - i; // mỗi nhịp: đạp một cái vọt lên rồi từ từ chìm xuống
    return [p.x((i + a - sin(2 * PI * a) * 0.13) / 6), p.top + (a < 0.3 ? 30 - 200 * a : -30 + (a - 0.3) * 60 / 0.7), 0];
  },
  glide: (u, p) => [p.x(u), p.top - 60 + sin(u * PI) * 130, cos(u * PI) * 10],
  flap: (u, p) => { const z = (u - 0.5) / 0.14, d = exp(-z * z); return [p.x(u), p.top - 25 + d * 140 + sin(u * PI * 14) * 8, -z * d * 32]; },
  serpent: (u, p) => [p.x(u), p.top + sin(u * PI * 6) * 55, cos(u * PI * 6) * 18],
  // Lộn vòng: sà xuống lấy đà, vẽ một vòng tròn đều, rồi vút lên. Đi theo độ dài đường nên tốc độ đều, mũi luôn hướng theo đường bay.
  loop: (u, p) => {
    const R = min(110, p.H * 0.17, p.W * 0.2), y0 = min(p.H - p.h - 10, max(p.top + 40, 2 * R + 30));
    const start = p.x(0), span = p.x(1) - start, L1 = span * 0.45, L2 = span - L1, C = 2 * PI * R;
    const d = u * (span + C), deg = 180 / PI;
    if (d < L1) { const s = d / L1; return [start + d, y0 - 70 * (1 - s) ** 2, atan(140 * (1 - s) / L1) * deg]; }
    if (d < L1 + C) { const a = (d - L1) / R; return [start + L1 + sin(a) * R, y0 - (1 - cos(a)) * R, -a * deg]; }
    const s = (d - L1 - C) / L2;
    return [start + L1 + s * L2, y0 - 110 * s * s, -360 - atan(220 * s / L2) * deg];
  },
  zigzag: (u, p) => {
    const i = min(5, floor(u * 6)), a = min(1, (u * 6 - i) / 0.5), m = a * a * (3 - 2 * a); // lao tới rồi khựng lại
    return [p.x((i + m) / 6), p.top + ZIG[i] + (ZIG[i + 1] - ZIG[i]) * m, (ZIG[i + 1] > ZIG[i] ? 1 : -1) * sin(a * PI) * 12];
  },
  drift: (u, p) => [p.x(u) + sin(u * PI * 6) * 22, p.top - 50 + u * 100 + sin(u * PI * 4) * 16, sin(u * PI * 4 + 0.5) * 15],
  tumble: (u, p) => [p.x(u), p.top + sin(u * PI * 2) * 45, u * 540],
  spiral: (u, p) => [p.x(u) + sin(u * PI * 10) * 38, p.top + 25 - cos(u * PI * 10) * 38, 0],
  eight: (u, p) => [p.x(u) + sin(u * PI * 4) * 70, p.top + 20 + sin(u * PI * 8) * 42, cos(u * PI * 8) * 9],
  bounce: (u, p) => { const base = min(p.H - p.h - 10, p.top + 150), a = abs(sin(u * PI * 5)); return [p.x(u), base - a * (170 - u * 60), (a - 0.5) * 8]; },
  swing: (u, p) => { const a = sin(u * PI * 6); return [p.x(u) + a * 45, p.top - 10 + a * a * 65, -a * 28]; },
  meteor: (u, p) => [p.x(u), 8 + u * u * (p.top + 200), 8 + u * 20],
  rise: (u, p) => [p.x(u) + sin(u * PI * 6) * 14, p.top + 170 - u * (p.top + 150), -12 + sin(u * PI * 6) * 6],
  peek: (u, p) => { // bay vào giữa, dừng ngó trái ngó phải, rồi đi tiếp
    const ease = a => a * a * (3 - 2 * a), stop = u > 0.34 && u < 0.66;
    const q = u <= 0.34 ? ease(u / 0.34) / 2 : stop ? 0.5 : 0.5 + ease((u - 0.66) / 0.34) / 2;
    return [p.x(q), p.top + sin(u * PI * 8) * 9, stop ? sin((u - 0.34) / 0.32 * PI * 4) * 14 : 0];
  },
  flutter: (u, p) => [p.x(u) + sin(u * PI * 9) * 20, p.top + 10 + sin(u * PI * 14) * 22 + sin(u * PI * 5) * 34, sin(u * PI * 18) * 11],
  stairs: (u, p) => { const i = min(5, floor(u * 6)), a = min(1, (u * 6 - i) * 1.8), m = a * a * (3 - 2 * a); return [p.x((i + m) / 6), p.top + 100 - (i + m) * 26 - sin(a * PI) * 26, sin(a * PI) * -10]; },
  boomerang: (u, p) => [p.x(u + sin(u * PI * 2) * 0.22), p.top + 20 + sin(u * PI * 2) * 70, sin(u * PI * 4) * 22],
};

// các khung hình cho element.animate: bay từ ngoài mép này sang ngoài mép kia, luôn nằm trong chiều cao màn hình
export function frames(style, { W, H, w, h, top, rtl }, n = 160) {
  const path = PATHS[style] || PATHS.wave;
  const p = { top, W, H, h, x: q => -w + (W + w * 2) * q };
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y, r] = path(i / n, p);
    const X = Math.round(rtl ? W - w - x : x), Y = Math.round(max(0, min(H - h, y))), R = Math.round((rtl ? -r : r) * 10) / 10 || 0;
    return { transform: `translate(${X}px, ${Y}px) rotate(${R}deg)` };
  });
}
