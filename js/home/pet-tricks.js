// Trò diễn của thú cưng. Lớn tới mức 2 biết bắt tay, mức 3/4/5 mỗi giống mở một trò riêng.
// Cùng một hàm vẽ dùng cho ô xem lớn và cho lúc thú tự diễn trong nhà. Chỉ cho vui, không thưởng xu.
import { g, use, P, px, poly, line, face, ell, oval, petDraw, makePet } from './art.js';

export const TRICK_NAMES = {
  muop: ['Ngáp lây', 'Ngủ lơ lửng', 'Đếm xu'], tamthe: ['Quay mặt dỗi', 'Đeo kính râm', 'Đi catwalk'],
  xiem: ['Hát micro', 'Cãi với bóng', 'Họp báo'], xam: ['Ôm gối lăn', 'Thiền bay', 'Pha trà'],
  vang: ['Đuổi đuôi', 'Đội mũ đi tuần', 'Khoác áo choàng'], shiba: ['Lắc đầu từ chối', 'Đào ra tivi', 'Độn thổ'],
  corgi: ['Lắc mông', 'Trượt ván', 'Mông khí cầu'], husky: ['Hú theo nhạc', 'Kéo xe trượt', 'Cãi lại bạn'],
};
export const TRICK_FRAMES = 64;
// các trò bé đã biết: [mã, tên]
export const tricksOf = (breed, stage) => [...(stage >= 2 ? [['hand', 'Bắt tay']] : []), ...(TRICK_NAMES[breed] || []).map((n, i) => [String(i), n]).filter((_, i) => stage >= 3 + i)];
export const nextTrick = (breed, stage) => stage < 2 ? [2, 'Bắt tay'] : stage < 5 ? [stage + 1, TRICK_NAMES[breed][stage - 2]] : null;

const PI = Math.PI, INK = '#241f33';
const sin = Math.sin, cos = Math.cos;
const bump = k => sin(Math.min(1, Math.max(0, k)) * PI);
const ramp = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
function txt(s, x, y, size = 12, c = INK) { g.font = `bold ${size}px monospace`; g.textAlign = 'center'; g.fillStyle = '#fff'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(s, x + dx, y + dy); g.fillStyle = c; g.fillText(s, x, y); }
function bubble(s, x, y, size = 12) {
  g.font = `bold ${size}px monospace`;
  const w = g.measureText(s).width + 14, h = size + 10, l = Math.round(x - w / 2), t = Math.round(y - h / 2);
  px(l - 2, t - 2, w + 4, h + 4, INK); px(l, t, w, h, '#ffffff'); px(x - 3, t + h + 2, 6, 4, INK); px(x - 1, t + h, 2, 4, '#ffffff');
  g.textAlign = 'center'; g.fillStyle = INK; g.fillText(s, x, t + h - 6);
}
const note = (x, y, c) => { px(x, y - 10, 2, 10, c); px(x - 4, y - 2, 5, 4, c); px(x + 2, y - 10, 4, 3, c); };
const flash = (x, y, r) => { px(x - 1, y - r, 2, r * 2, '#ffffff'); px(x - r, y - 1, r * 2, 2, '#ffffff'); px(x - 3, y - 3, 6, 6, '#fff6a0'); };

// a: thú (vị trí, hướng), key: mã trò, k: 0..1, f: số khung đã chạy
export function drawTrick(a, key, k, f) {
  const s = a.K, t = f * .09, id = a.id;
  const who = key === 'hand' ? 'hand' : id + key;
  // đầu và một điểm trên sàn tính theo hướng mặt
  const at = (fwd, side, z, b = a) => P(b.x + (cos(b.yaw) * fwd - sin(b.yaw) * side) * s, b.y + (sin(b.yaw) * fwd + cos(b.yaw) * side) * s, z * s);
  const draw = (over = {}, extra = {}) => { const b = { ...a, pose: 'stand', t, ...over }; petDraw(b, extra); return b; };
  const above = (b, z = 38) => P(b.x, b.y, z * s);
  const walk = (over, dist) => draw({ pose: 'walk', dist: dist * s, ...over });
  switch (who) {
    case 'hand': {
      const b = draw({ pose: 'sit' });
      const up = bump(ramp(k, .1, .9)), shake = sin(t * 14) * 2 * up;
      const [hx, hy] = at(12, 3, 8 + up * 6 + shake, b), [sx, sy] = at(6, 3, 8, b);
      line([sx, sy], [hx, hy], INK); ell(hx, hy, 6 * s / 1.6, 5 * s / 1.6, INK); ell(hx, hy - 1, 5 * s / 1.6, 4 * s / 1.6, '#fff4e4');
      const in_ = ramp(k, 0, .25) - ramp(k, .85, 1);
      if (in_ > 0) { const x = hx + (1 - in_) * 90 + 8, y = hy + shake; px(x - 2, y - 1, 16 * s, 8 * s, '#e8b890'); px(x + 16 * s - 4, y - 3, 40, 12 * s, '#5a8ad0'); px(x - 2, y - 4, 6, 4, '#e8b890'); }
      if (k > .5) bubble('Chào bạn!', ...above(b, 44));
      break;
    }
    case 'muop0': {
      const open = bump(ramp(k, .05, .55)), b = draw({ pose: 'sit' }, { blink: open > .25 });
      const [mx, my] = at(16, 0, 17, b);
      if (open > .1) { ell(mx, my, 5 * s * open, 6 * s * open, INK); ell(mx, my + 2, 3 * s * open, 3 * s * open, '#ff6a86'); }
      const n = Math.floor(ramp(k, .3, 1) * 12);
      for (let i = 0; i < n; i++) { const q = i * 2.39, r = 20 + i * 8; txt(i % 3 ? 'oáp' : 'OÁP~', above(b, 30)[0] + cos(q) * r * s * .8, above(b, 30)[1] + sin(q) * r * s * .45, 9 + i); }
      break;
    }
    case 'muop1': {
      const h = bump(k) * 26, [sx, sy] = P(a.x, a.y);
      ell(sx, sy, (16 - h / 4) * s, (6 - h / 10) * s, 'rgba(0,0,0,.18)');
      const b = draw({ pose: 'lie' }, { blink: true, air: h + sin(t * 3) * 2 });
      for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1, [x, y] = above(b, 20 + h); txt('z', x + 10 * s + q * 18, y - q * 26, 9 + q * 9); }
      break;
    }
    case 'muop2': {
      const b = draw({ pose: 'sit' });
      const show = ramp(k, 0, .15) - ramp(k, .86, 1), [wx, wy] = at(17, 0, 3, b);
      if (show > 0) {
        px(wx - 11 * s, wy - 4 * s * show, 22 * s, 8 * s * show, INK); px(wx - 10 * s, wy - 3 * s * show, 20 * s, 6 * s * show, '#8a5a36');
        const n = Math.floor(ramp(k, .18, .8) * 7);
        for (let i = 0; i < n; i++) ell(wx + 16 * s, wy - i * 3 * s, 5 * s, 2 * s, i % 2 ? '#ffd04a' : '#e8a820');
        if (n && k < .84) { const q = (k * 14) % 1; ell(wx + q * 16 * s, wy - bump(q) * 14 * s - q * n * 3 * s, 4 * s, 3 * s, '#ffe890'); txt(n + ' xu', ...above(b, 40)); }
      } else if (k > .86) bubble('Đủ rồi.', ...above(b, 40));
      break;
    }
    case 'tamthe0': {
      const turn = ramp(k, .1, .3) - ramp(k, .82, 1);
      const b = draw({ pose: 'sit', yaw: a.yaw + turn * 2.9 }, { blink: turn > .5 });
      if (turn > .8) { const [x, y] = above(b, 40); bubble('Hứ!', x, y - bump((k * 4) % 1) * 4); for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) px(x + 22 + dx, y - 12 + dy, 3, 3, '#e8485a'); }
      break;
    }
    case 'tamthe1': {
      const b = draw({ pose: 'sit', yaw: .8 }, { blink: false });
      const drop = 1 - ramp(k, .08, .4), z = 25 + drop * 45;
      for (const side of [-3.2, 3.2]) { const [x, y] = at(15.6, side, z, b); px(x - 3 * s, y - 2 * s, 6 * s, 4 * s, '#14101c'); px(x - 2 * s, y - 1 * s, 2 * s, s, '#8ad0ff'); }
      line(at(15.8, -3, z + 1, b), at(15.8, 3, z + 1, b), '#14101c');
      if (k > .45) { flash(...at(20, -9, 34, b), 5 + sin(t * 12) * 3); bubble('Ngầu chưa?', ...above(b, 48)); }
      break;
    }
    case 'tamthe2': {
      face([P(a.x - 46 * s, a.y - 9 * s), P(a.x + 46 * s, a.y - 9 * s), P(a.x + 46 * s, a.y + 9 * s), P(a.x - 46 * s, a.y + 9 * s)], '#c8283a');
      const q = (k * 2) % 1, out = k < .5, x = a.x + (out ? -30 + q * 60 : 30 - q * 60) * s;
      const b = walk({ x, yaw: out ? 0 : PI }, q * 60);
      for (let i = 0; i < 3; i++) if ((f + i * 3) % 9 < 2) flash(...P(a.x + (i - 1) * 34 * s, a.y - 26 * s, (20 + i * 9) * s), 7);
      if (k > .7) txt('✦ siêu mẫu ✦', ...above(b, 44), 12, '#c8283a');
      break;
    }
    case 'xiem0': {
      const b = draw({ pose: 'sit' }, { bark: f % 6 < 3, air: f % 8 < 4 ? 1 : 0 });
      const [mx, my] = at(20, 0, 16, b), [fx, fy] = at(24, 0, 0, b);
      line([fx, fy], [mx, my], '#6a6a7a'); ell(mx, my, 3 * s, 3 * s, INK); ell(mx, my - 1, 2 * s, 2 * s, '#a0a0b8');
      for (let i = 0; i < 4; i++) { const q = (t * .6 + i / 4) % 1, [x, y] = above(b, 28); note(x + (i % 2 ? 1 : -1) * (8 + q * 26) * s, y - q * 28 * s, ['#e8485a', '#5a8ad0', '#3a9a5a', '#a05ad0'][i]); }
      if (k > .75) bubble('Meo-o-o~', ...above(b, 48));
      break;
    }
    case 'xiem1': {
      const me = f % 12 < 6, [sx, sy] = P(a.x + 24 * s, a.y - 24 * s);
      g.save(); g.globalAlpha = .45; g.filter = 'brightness(0)'; const sh = draw({ x: a.x + 24 * s, y: a.y - 24 * s, pose: 'sit' }, { bark: !me }); g.restore();
      ell(sx, sy, 14 * s, 5 * s, 'rgba(0,0,0,.2)');
      const b = draw({ pose: 'sit' }, { bark: me });
      const lines = ['Meo!', 'Meo meo?!', 'MEOOO!'];
      if (me) bubble(lines[Math.floor(f / 12) % 3], ...above(b, 42)); else bubble('…meo.', ...above(sh, 42));
      break;
    }
    case 'xiem2': {
      const b = draw({ pose: 'sit', yaw: .8 }, { bark: f % 8 < 3 });
      const [x, y] = at(24, 0, 0, b);
      px(x - 15 * s, y - 9 * s, 30 * s, 15 * s, INK); px(x - 14 * s, y - 8 * s, 28 * s, 13 * s, '#8a5a36'); px(x - 7 * s, y - 4 * s, 14 * s, 4 * s, '#f4e4c0');
      for (const d of [-9, 0, 9]) { line([x + d * s, y - 9 * s], [x + d * .5 * s, y - 14 * s], INK); ell(x + d * .5 * s, y - 15 * s, 2.5 * s, 2.5 * s, '#3a3448'); }
      if (f % 11 < 2) flash(x - 40 * s, y - 24 * s, 8); if (f % 13 < 2) flash(x + 40 * s, y - 30 * s, 8);
      bubble(k < .35 ? 'Meo.' : k < .7 ? 'Meo meo meo.' : 'Không bình luận.', ...above(b, 46));
      break;
    }
    case 'xam0': {
      const roll = ramp(k, .15, .85), x = a.x + sin(roll * PI * 4) * 16 * s;
      const b = draw({ x, yaw: a.yaw + sin(roll * PI * 4) * 1.4, pose: 'lie' }, { blink: true, air: Math.abs(sin(roll * PI * 8)) * 4 });
      const q = at(13, 0, 4 + Math.abs(sin(roll * PI * 8)) * 6, b);
      ell(q[0], q[1], 11 * s, 7 * s, INK); ell(q[0], q[1] - 1, 10 * s, 6 * s, '#ffd0e0'); px(q[0] - 3 * s, q[1] - 2 * s, 6 * s, s, '#ff8ab0');
      break;
    }
    case 'xam1': {
      const h = bump(k) * 22, [sx, sy] = P(a.x, a.y);
      ell(sx, sy, (15 - h / 4) * s, (6 - h / 10) * s, 'rgba(0,0,0,.18)');
      const b = draw({ pose: 'sit' }, { blink: true, air: h + sin(t * 2.4) * 1.5 });
      const [hx, hy] = at(10, 0, 38 + h, b);
      g.strokeStyle = '#ffd04a'; g.lineWidth = 3; g.beginPath(); g.ellipse(hx, hy, 11 * s, 4 * s, 0, 0, PI * 2); g.stroke();
      for (let i = 0; i < 5; i++) { const q = t + i * 1.26, [x, y] = above(b, 18 + h); px(x + cos(q) * 26 * s, y + sin(q) * 11 * s, 3, 3, '#fff6a0'); }
      if (k > .55) txt('ommm…', ...above(b, 52 + h));
      break;
    }
    case 'xam2': {
      const lift = ramp(k, .55, .72) - ramp(k, .86, 1), b = draw({ pose: 'sit' }, { blink: lift > .6 });
      const [cx, cy] = at(18, 0, 2 + lift * 14, b), [px_, py_] = at(20, -13, 0, b);
      ell(px_, py_ - 6 * s, 8 * s, 6 * s, INK); ell(px_, py_ - 6 * s, 7 * s, 5 * s, '#5a9a8a'); px(px_ - 2 * s, py_ - 14 * s, 4 * s, 3 * s, INK);
      px(cx - 5 * s, cy - 7 * s, 10 * s, 8 * s, INK); px(cx - 4 * s, cy - 6 * s, 8 * s, 6 * s, '#f4f0e0'); px(cx - 4 * s, cy - 6 * s, 8 * s, 2 * s, '#8ab04a');
      if (k < .45) { line([px_ + 7 * s, py_ - 9 * s], [cx, cy - 12 * s], '#5a9a8a'); line([cx, cy - 12 * s], [cx, cy - 6 * s], '#8ab04a'); }
      for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; px(cx - 3 * s + i * 3 * s + sin(q * 9) * 3, cy - 9 * s - q * 16 * s, 2, 4, '#e8f4ff'); }
      if (k > .72) bubble('Hừm… trà ngon.', ...above(b, 46));
      break;
    }
    case 'vang0': {
      const spin = ramp(k, .05, .8) * PI * 8;
      const b = k < .8 ? walk({ yaw: a.yaw + spin, pose: 'trot' }, spin * 9) : draw({ pose: 'sit' }, { blink: false });
      if (k >= .8) { for (let i = 0; i < 3; i++) { const q = t * 4 + i * 2.1, [x, y] = at(10, 0, 40, b); flash(x + cos(q) * 12 * s, y + sin(q) * 4 * s, 3); } txt('chóng mặt…', ...above(b, 52)); }
      break;
    }
    case 'vang1': {
      const q = (k * 2) % 1, out = k < .5, x = a.x + (out ? -22 + q * 44 : 22 - q * 44) * s;
      const b = walk({ x, yaw: out ? 0 : PI }, q * 44);
      const [hx, hy] = at(10, 0, 28, b);
      ell(hx, hy, 9 * s, 3 * s, INK); ell(hx, hy - 1, 8 * s, 2 * s, '#4a7a3a'); ell(hx, hy - 4 * s, 6 * s, 4 * s, INK); ell(hx, hy - 4 * s, 5 * s, 3 * s, '#5a8a4a'); px(hx - s, hy - 6 * s, 2 * s, 2 * s, '#ffd04a');
      if (k > .1) bubble(k < .5 ? 'Tuần tra!' : 'Không có trộm.', ...above(b, 46));
      break;
    }
    case 'vang2': {
      const wear = k > .22 && k < .76;
      const [bx, by] = P(a.x - 30 * s, a.y + 24 * s);
      px(bx - 10 * s, by - 9 * s, 20 * s, 11 * s, INK); px(bx - 9 * s, by - 8 * s, 18 * s, 9 * s, '#c89858'); px(bx - 9 * s, by - 8 * s, 18 * s, 3 * s, '#a87838');
      const b0 = { ...a, pose: 'stand' };
      if (wear) {
        const wave = sin(t * 6) * 3, cape = [at(6, -8, 24, b0), at(6, 8, 24, b0), at(-20, 19 + wave, 1, b0), at(-28, 0, 7 + wave, b0), at(-20, -19 + wave, 1, b0)];
        poly(cape, '#c8283a'); for (let i = 0; i < 5; i++) line(cape[i], cape[(i + 1) % 5], INK);
      }
      const b = draw(wear ? { pose: k > .45 && k < .66 ? 'sit' : 'stand', yaw: a.yaw + (k > .45 && k < .66 ? .5 : 0) } : { yaw: a.yaw + (k < .22 ? bump(ramp(k, 0, .22)) * 2.4 : -bump(ramp(k, .76, 1)) * 2.4) });
      if (wear) { line(at(8, -4, 16, b), at(8, 4, 16, b), '#ffd04a'); if (k > .45 && k < .66) { flash(...at(8, -16, 40, b), 6); flash(...at(2, 17, 32, b), 4); bubble('Ta đây!', ...above(b, 48)); } }
      else { const q = k < .22 ? ramp(k, .08, .22) : 1 - ramp(k, .76, .9), [mx, my] = at(16, 0, 12, b); if (q > 0 && q < 1) { const x = bx + (mx - bx) * q, y = by - 8 * s + (my - by + 8 * s) * q - bump(q) * 20; px(x - 6 * s, y - 3 * s, 12 * s, 7 * s, INK); px(x - 5 * s, y - 2 * s, 10 * s, 5 * s, '#c8283a'); } }
      if (k > .92) bubble('Cất gọn rồi.', ...above(b, 44));
      break;
    }
    case 'shiba0': {
      const no = k > .15 && k < .85, b = draw({ pose: 'sit', yaw: a.yaw + (no ? sin(t * 11) * .6 : 0) }, { blink: no });
      if (k < .2) bubble('Đi tắm nhé?', ...above(b, 48)); else if (no) bubble(k < .55 ? 'Không.' : 'KHÔNG.', ...above(b, 44), k < .55 ? 12 : 16);
      break;
    }
    case 'shiba1': {
      const rise = ramp(k, .4, .65) - ramp(k, .9, 1), [tx, ty] = P(a.x + 30 * s, a.y - 14 * s);
      ell(tx, ty, 17 * s * ramp(k, .05, .3), 6 * s * ramp(k, .05, .3), '#6a4a2a');
      if (rise > 0) {
        const h = 24 * s * rise, l = tx - 14 * s;
        px(l, ty - h, 28 * s, h, INK); px(l + 2, ty - h + 2, 24 * s, Math.max(0, h - 4), '#8a5a36');
        if (rise > .8) { px(l + 4 * s, ty - 20 * s, 17 * s, 14 * s, f % 4 < 2 ? '#bfe4ff' : '#9ac8f0'); px(l + 6 * s, ty - 14 * s + (f % 3) * 2, 12 * s, 2, '#ffffff'); line([tx, ty - h], [tx - 9 * s, ty - h - 9 * s], INK); line([tx, ty - h], [tx + 9 * s, ty - h - 9 * s], INK); }
      }
      const b = draw(k < .4 ? { pose: 'sniff', yaw: -.45 } : { pose: 'sit' });
      if (k < .4) for (let i = 0; i < 6; i++) { const q = (t * 1.7 + i / 6) % 1, [x, y] = at(19, 0, 0, b); px(x - (i - 3) * 5 * q * s, y - bump(q) * 16 * s, 3 * s / 1.4, 3 * s / 1.4, '#8a6a4a'); }
      if (k > .68 && k < .9) bubble('Đồ cổ!', ...above(b, 46));
      break;
    }
    case 'shiba2': {
      const down = ramp(k, .12, .34), up = ramp(k, .6, .8), there = k >= .5;
      const x = there ? a.x + 26 * s : a.x, y = there ? a.y - 26 * s : a.y, depth = there ? 1 - up : down;
      const back = ramp(k, .9, 1);
      const [hx, hy] = P(x, y);
      const open = back > 0 ? 1 - back : 1;
      ell(hx, hy, 19 * s * open, 8 * s * open, INK); ell(hx, hy + 1, 16 * s * open, 6 * s * open, '#4a3018');
      g.save(); g.beginPath(); g.rect(0, 0, g.canvas.width, hy + (depth > .02 ? 5 * s : 40 * s)); g.clip();
      const b = draw({ x, y, pose: 'stand' }, { air: -depth * 34 });
      g.restore();
      if (k > .34 && k < .6) txt('?', hx, hy - 20 * s, 18);
      if (k > .8 && k < .92) bubble('Đây nè!', ...above(b, 44));
      break;
    }
    case 'corgi0': {
      const q = k > .1 && k < .9 ? sin(t * 12) : 0, b = draw({ yaw: a.yaw + PI + q * .45 }, { air: Math.abs(q) * 1.5 });
      if (q) { const [x, y] = above(b, 30); note(x - 24 * s, y - q * 5, '#e8485a'); note(x + 22 * s, y + q * 5, '#5a8ad0'); txt('lắc lắc', x, y - 16 * s, 12); }
      break;
    }
    case 'corgi1': {
      const q = (k * 2) % 1, out = k < .5, x = a.x + (out ? -28 + q * 56 : 28 - q * 56) * s, hop = bump(ramp(q, .35, .65)) * 16;
      const b = { ...a, x, yaw: out ? 0 : PI, pose: 'stand' };
      const deck = [at(-14, -6, 3 + hop, b), at(14, -6, 3 + hop, b), at(14, 6, 3 + hop, b), at(-14, 6, 3 + hop, b)];
      for (const [u, v] of [[-9, -6], [9, -6], [-9, 6], [9, 6]]) { const [wx, wy] = at(u, v, 1 + hop, b); ell(wx, wy, 2.5 * s, 2.5 * s, INK); }
      poly(deck, '#e8485a'); for (let i = 0; i < 4; i++) line(deck[i], deck[(i + 1) % 4], INK);
      draw({ x, yaw: b.yaw }, { air: 4 + hop });
      if (hop > 8) txt('Yeah!', ...above(b, 52), 14);
      for (let i = 1; i < 4; i++) { const [mx, my] = at(-20 - i * 7, 0, 4, b); px(mx, my, 6, 2, '#ffffff'); }
      break;
    }
    case 'corgi2': {
      const puff = ramp(k, .08, .35) - ramp(k, .8, .95), fly = ramp(k, .3, .42) - ramp(k, .75, .88);
      const r = fly * 22 * s, q = ramp(k, .35, .8) * PI * 2;
      const x = a.x + sin(q) * r * .9, y = a.y + (cos(q) - 1) * r * .5;
      const [sx, sy] = P(x, y); ell(sx, sy, (15 - fly * 6) * s, (6 - fly * 3) * s, 'rgba(0,0,0,.18)');
      const b = { ...a, x, y, pose: 'stand' }, air = fly * 30 + sin(t * 3) * 2 * fly;
      const [bx, by] = at(-12, 0, 16 + air + puff * 9, b);
      if (puff > 0) { const R = (5 + puff * 11) * s; ell(bx, by, R, R, INK); ell(bx, by - 1, R - 2, R - 2, '#ffd8a8'); ell(bx - R / 3, by - R / 3, R / 5, R / 6, '#ffffff'); }
      draw({ x, y }, { air });
      if (k > .42 && k < .75) txt('phù phù~', ...above(b, 58), 12);
      if (k > .9) bubble('Xì hơi rồi.', ...above(b, 42));
      break;
    }
    case 'husky0': {
      const [mx, my] = P(a.x - 30 * s, a.y - 30 * s, 46 * s);
      ell(mx, my, 11 * s, 11 * s, '#fff0a0'); ell(mx + 4 * s, my - 3 * s, 9 * s, 9 * s, 'rgba(36,31,51,.25)');
      const b = draw({ pose: 'sit' }, { bark: k > .15, air: k > .15 ? Math.abs(sin(t * 3)) * 1.5 : 0, blink: k > .15 });
      if (k > .15) { for (let i = 0; i < 4; i++) { const q = (t * .5 + i / 4) % 1, [x, y] = above(b, 30); note(x + (10 + q * 30) * s, y - q * 30 * s + sin(q * 12) * 4, '#5a8ad0'); } bubble('AÚ' + 'U'.repeat(1 + Math.floor(k * 6)) + '~', ...above(b, 50)); }
      break;
    }
    case 'husky1': {
      const q = ramp(k, .05, .92) * PI * 2, R = 20 * s;
      const x = a.x + cos(q) * R - R, y = a.y + sin(q) * R, yaw = q + PI / 2;
      const b = { ...a, x, y, yaw, pose: 'stand' };
      const sled = [at(-34, -8, 4, b), at(-18, -8, 4, b), at(-18, 8, 4, b), at(-34, 8, 4, b)];
      for (const v of [-8, 8]) line(at(-36, v, 0, b), at(-15, v, 1, b), INK);
      poly(sled, '#c87a3a'); for (let i = 0; i < 4; i++) line(sled[i], sled[(i + 1) % 4], INK);
      const [gx, gy] = at(-26, 0, 9, b); px(gx - 5 * s, gy - 6 * s, 10 * s, 10 * s, INK); px(gx - 4 * s, gy - 5 * s, 8 * s, 8 * s, '#e8485a'); px(gx - s, gy - 5 * s, 2 * s, 8 * s, '#ffd04a');
      line(at(-18, -5, 6, b), at(2, -5, 12, b), '#6a4a2a'); line(at(-18, 5, 6, b), at(2, 5, 12, b), '#6a4a2a');
      walk({ x, y, yaw, pose: 'trot' }, q * R / s);
      for (let i = 0; i < 6; i++) { const [fx, fy] = at(-40 - i * 4, (i % 3 - 1) * 7, 2 + (i % 2) * 4, b); px(fx, fy, 3, 3, '#ffffff'); }
      break;
    }
    case 'husky2': {
      const sulk = k > .8, b = draw({ pose: 'sit', yaw: sulk ? a.yaw + 2.9 : a.yaw }, { bark: !sulk && f % 5 < 3 });
      const talk = ['Gâu?', 'Gâu gâu ÚU!', 'Á ú ù GRỪ GÂU!!', 'ÚU GÂU AU ÁU GRỪỪ!!!'];
      const i = Math.min(3, Math.floor(k / .2)), [x, y] = above(b, 48);
      if (!sulk) bubble(talk[i], x + (i > 1 ? sin(t * 20) * 2 : 0), y - i * 3, 11 + i); else bubble('…Hứ.', x, y);
      break;
    }
    default: draw();
  }
}

// ô xem lớn: cv 360x380
export function mount({ cv, say, id, stage, trick, onDone }) {
  const a = makePet(id, null, -6, -2, 2 * (.7 + stage * .08) * .9, stage); a.yaw = .25;
  let f = 0, stopped = false;
  const name = tricksOf(id, stage).find(x => x[0] === trick)?.[1] || '';
  say.textContent = name ? `Xem nè: ${name}!` : '';
  function step() {
    if (stopped) return;
    f++;
    use(cv.getContext('2d'), 180, 225); g.globalAlpha = 1;
    px(0, 0, 360, 380, '#f4d8a8');
    for (let i = 0; i < 9; i++) px(0, i * 16, 360, 2, '#e8c890');
    face([P(-95, -95), P(95, -95), P(95, 95), P(-95, 95)], '#c99a6a');
    for (let v = -76; v < 95; v += 19) line(P(v, -95), P(v, 95), '#b0845a');
    const k = Math.min(1, f / (TRICK_FRAMES + 14));
    if (!['muop1', 'xam1', 'corgi2', 'shiba2'].includes(id + trick)) oval(a.x, a.y, 0, 18, '#a87c50');
    drawTrick(a, trick, k, f);
    if (k >= 1) { stopped = true; clearInterval(timer); onDone(); }
  }
  const timer = setInterval(step, 90);
  step();
  return { stop() { stopped = true; clearInterval(timer); } };
}
