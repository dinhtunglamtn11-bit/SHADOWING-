// Xong hết nhiệm vụ trong ngày: một đội máy bay giấy bay ngang màn hình, chiếc dẫn đầu kéo băng rôn chúc mừng.
// Chỉ bay MỘT lần mỗi ngày. Đang làm dở bài (bài tập, bài kiểm tra, video, game…) thì đợi đến khi làm xong và thoát ra ngoài.
// Không chặn thao tác: lớp hình nằm trên cùng nhưng không nhận chạm.
import { vnDate, toast } from './util.js';
import { busy } from './planes.js';
import * as sfx from './sfx.js';

const MSGS = ['MISSION COMPLETE!', 'Smooth landing, Captain!', "Today's flight: done ✓", "Sky's the limit!", 'Cleared for tomorrow!',
  'Another day, another flight', 'You flew it all today!', 'Little by little, we fly', 'Ready for the next takeoff', 'Well flown, pilot!', 'Nét đấy'];
const KEY = 'goalFly', NS = 'http://www.w3.org/2000/svg', N = '#1d2456';
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* bỏ qua */ } return null; };
let watch = 0, calm = 0;

// đang làm bài: thanh tiến độ câu hỏi (bài tập, ôn thẻ, câu hỏi, luyện viết) hoặc nút nộp bài làm một trang còn hiện trên màn hình
const inExercise = () => [...document.querySelectorAll('.qprog, #shSubmit')].some(el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
const ready = () => !busy() && !inExercise() && !document.querySelector('.bp-wrap');

// gọi mỗi khi số nhiệm vụ trong ngày thay đổi
export function check(allDone) {
  if (!allDone || watch || ls(KEY) === vnDate()) return;
  calm = 0;
  watch = setInterval(() => {
    if (ls(KEY) === vnDate()) { clearInterval(watch); watch = 0; return; }
    calm = ready() ? calm + 1 : 0;
    if (calm >= 2) { clearInterval(watch); watch = 0; fly(); } // rảnh liền ~2 giây (đã thoát hẳn khỏi bài) mới bay
  }, 1000);
}

function pickMsg() {
  const v = ls(KEY + 'Msg'), last = v == null || v === '' ? -1 : +v;
  let i = Math.floor(Math.random() * (MSGS.length - 1));
  if (i >= last && last >= 0) i++;
  ls(KEY + 'Msg', String(i));
  return MSGS[i];
}

// ---------- máy bay giấy dựng theo khối: mặt hứng sáng thì sáng ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], sub = (a, b) => add(a, mul(b, -1));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => mul(a, 1 / (Math.hypot(...a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ortho = (f, u) => norm(sub(u, mul(f, dot(u, f))));
const rot = (v, k, a) => add(add(mul(v, Math.cos(a)), mul(cross(k, v), Math.sin(a))), mul(k, dot(k, v) * (1 - Math.cos(a))));
const PTS = { n: [14, 0, 0], l: [-10, -11, 2.6], r: [-10, 11, 2.6], c: [-8, 0, 0], li: [-10, -2, 0.6], ri: [-10, 2, 0.6], k: [-9, 0, -5.5] };
const FACES = [['n', 'l', 'li'], ['n', 'ri', 'r'], ['n', 'li', 'c'], ['n', 'c', 'ri'], ['n', 'c', 'k']], LIGHT = norm([-0.45, -0.75, 0.5]);
function planeSvg(p, f, bank, size) {
  const up = rot(ortho(f, norm([0, -0.62, 0.78])), f, bank), rt = norm(cross(f, up));
  const faces = FACES.map((fc, i) => {
    const q = fc.map(v => { const m = PTS[v]; return add(p, mul(add(add(mul(f, m[0]), mul(rt, m[1])), mul(up, m[2])), size)); });
    let b = 0.25 + 0.75 * Math.abs(dot(norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))), LIGHT));
    if (i === 2 || i === 3) b *= 0.86;
    if (i === 4) b *= 0.68;
    b = Math.min(1, b);
    return { z: (q[0][2] + q[1][2] + q[2][2]) / 3 - (i === 4 ? 0.8 : 0), s: `<path d="M${q.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L')}Z" fill="rgb(${[112, 124, 176].map(v => Math.round(v + (255 - v) * b))})" stroke="${N}" stroke-width="${Math.max(1, size / 5).toFixed(1)}" stroke-linejoin="round"/>` };
  }).sort((a, b) => a.z - b.z).map(o => o.s).join('');
  const a = add(p, mul(f, 14 * size)), c = add(p, mul(f, -8 * size));
  return faces + `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}" stroke="#9aa6d6" stroke-width="1"/>`;
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// năm buổi giống màn chờ: sáng 4–11h, trưa 11–14h, chiều 14–18h, tối 18–22h, đêm 22–4h. Mỗi buổi một bộ màu và biểu tượng riêng
const THEMES = {
  morning: { fill: '#fff3df', band: '#ff9f6b', ink: '#7a3b1d', icon: 'sun' },
  noon: { fill: '#ffffff', band: '#4ba8f0', ink: '#0d3d73', icon: 'cloud' },
  afternoon: { fill: '#ffe2bd', band: '#b25c93', ink: '#5a2a6e', icon: 'sunset' },
  evening: { fill: '#2b2a63', band: '#ffd23f', ink: '#ffe27a', icon: 'star' },
  night: { fill: '#10163a', band: '#c3c9ea', ink: '#eef1ff', icon: 'moon' },
};
export const periodOf = h => (h >= 4 && h < 11 ? 'morning' : h >= 11 && h < 14 ? 'noon' : h >= 14 && h < 18 ? 'afternoon' : h >= 18 && h < 22 ? 'evening' : 'night');
const f1 = v => v.toFixed(1);
const iconSvg = (kind, x, y, r, T) => {
  if (kind === 'sun') return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.55)}" fill="#ffc93c" stroke="${N}" stroke-width="1.2"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="M${f1(x + Math.cos(a) * r * 0.72)} ${f1(y + Math.sin(a) * r * 0.72)}L${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)}" stroke="#ff9f43" stroke-width="2" stroke-linecap="round"/>`; }).join('');
  if (kind === 'cloud') return `<path transform="translate(${f1(x - r)} ${f1(y - r * 0.55)}) scale(${f1(r / 22)})" d="M6 22c-5 0-7-7-2-9 0-7 9-9 12-4 3-6 13-5 14 2 6 0 8 8 2 11z" fill="#eaf6ff" stroke="${T.band}" stroke-width="2.4"/>`;
  if (kind === 'sunset') return `<path d="M${f1(x - r)} ${f1(y + r * 0.2)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y + r * 0.2)}Z" fill="#ff8f56" stroke="${N}" stroke-width="1.2"/><path d="M${f1(x - r * 1.2)} ${f1(y + r * 0.45)}H${f1(x + r * 1.2)}M${f1(x - r * 0.8)} ${f1(y + r * 0.75)}H${f1(x + r * 0.8)}" stroke="${T.band}" stroke-width="2" stroke-linecap="round"/>`;
  if (kind === 'star') return `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; return f1(x + q * Math.cos(a)) + ' ' + f1(y + q * Math.sin(a)); }).join('L')}Z" fill="#ffd23f" stroke="${N}" stroke-width="1"/>`;
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.8)}" fill="#eef1ff"/><circle cx="${f1(x + r * 0.35)}" cy="${f1(y - r * 0.25)}" r="${f1(r * 0.7)}" fill="${T.fill}"/>`;
};

function fly(force, route) {
  ls(KEY, vnDate());
  const msg = pickMsg();
  const still = document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { toast('✈ ' + msg, 4000); return; }
  const T = THEMES[force || periodOf(new Date(Date.now() + 7 * 3600e3).getUTCHours())];
  const W = innerWidth, H = innerHeight, size = Math.max(4, Math.min(8, W / 115)), k = size / 7;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2147482000;pointer-events:none;overflow:visible';
  document.body.append(svg);
  // chữ: đo đúng bề rộng để băng rôn luôn đủ dài, không mất chữ
  const fs = Math.round(17 * k + 4), bh = Math.round(fs * 2.1), icon = bh * 0.9;
  const probe = document.createElementNS(NS, 'text');
  probe.setAttribute('font-size', fs); probe.setAttribute('font-weight', '700'); probe.setAttribute('font-family', "system-ui,'Segoe UI',sans-serif");
  probe.textContent = msg; svg.append(probe);
  const tw = probe.getComputedTextLength() || msg.length * fs * 0.6; probe.remove();
  const bw = tw + icon * 2 + bh * 1.2, rope = 70 * k;

  // ba kiểu đường bay, mỗi lần bốc ngẫu nhiên một kiểu (không trùng lần trước):
  // chéo lên góc phải · cung trăng võng xuống giữa · lướt ngang thật thấp, chậm rãi
  const bezOf = P => t => { const u = 1 - t; return [0, 1].map(j => u * u * u * P[0][j] + 3 * u * u * t * P[1][j] + 3 * u * t * t * P[2][j] + t * t * t * P[3][j]); };
  const ROUTES = [
    bezOf([[-60 * k, H * 0.66], [W * 0.28, H * 0.52], [W * 0.62, H * 0.24], [W + 60 * k, H * 0.14]]),
    bezOf([[-60 * k, H * 0.24], [W * 0.31, H * 0.86], [W * 0.69, H * 0.86], [W + 60 * k, H * 0.24]]),
    t => [-60 * k + t * (W + 120 * k), H * 0.72 + Math.sin(t * Math.PI * 2) * 12 * k],
  ];
  const lastRoute = +(ls(KEY + 'Route') ?? -1);
  let ri = route != null ? route : Math.floor(Math.random() * (ROUTES.length - (lastRoute >= 0 ? 1 : 0)));
  if (route == null && lastRoute >= 0 && ri >= lastRoute) ri++;
  if (route == null) ls(KEY + 'Route', String(ri));
  const path = ROUTES[ri];
  // nối thêm hai đoạn thẳng ngoài màn hình ở hai đầu để băng rôn có chỗ nằm khi vào và ra
  const pts = [], EXT = bw + rope + 140 * k; // vừa đủ để cả băng rôn bay khuất khỏi màn hình
  const a0 = path(0), a1 = path(0.01), e0 = path(0.99), e1 = path(1);
  const d0 = norm([a1[0] - a0[0], a1[1] - a0[1], 0]), d1 = norm([e1[0] - e0[0], e1[1] - e0[1], 0]);
  for (let i = 40; i > 0; i--) pts.push([a0[0] - d0[0] * EXT * i / 40, a0[1] - d0[1] * EXT * i / 40]);
  for (let i = 0; i <= 240; i++) pts.push(path(i / 240));
  for (let i = 1; i <= 40; i++) pts.push([e1[0] + d1[0] * EXT * i / 40, e1[1] + d1[1] * EXT * i / 40]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = s => { // điểm và hướng tại quãng đường s
    let a = 0, b = cum.length - 1;
    s = Math.max(0, Math.min(cum[b], s));
    while (b - a > 1) { const m = (a + b) >> 1; if (cum[m] < s) a = m; else b = m; }
    const u = (s - cum[a]) / ((cum[b] - cum[a]) || 1), dx = pts[b][0] - pts[a][0], dy = pts[b][1] - pts[a][1], l = Math.hypot(dx, dy) || 1;
    return { p: [pts[a][0] + dx * u, pts[a][1] + dy * u, 0], f: [dx / l, dy / l, 0] };
  };
  const sStart = cum[40] - 40 * k, sEnd = cum[cum.length - 1]; // máy bay dẫn đầu đi từ mép trái tới khi cả băng rôn khuất bên phải
  const ease = t => t * t * (3 - 2 * t) * 0.35 + t * 0.65; // gần đều, êm hai đầu
  const team = [[0, 0, 1], [-70, 105, 0.64], [-70, -100, 0.64], [-170, 165, 0.43], [-170, -160, 0.43]]; // [lùi, lệch sang bên, cỡ]
  // tốc độ theo bề rộng màn hình: chiếc dẫn đầu luôn mất khoảng 3,4 giây để bay ngang màn hình, điện thoại hay máy tính đều như nhau
  const DUR = Math.min(9500, Math.max(5000, 3400 * (sEnd - sStart) / W)), t0 = performance.now();
  sfx.fx('flyby', DUR / 1000 * 0.85); // gió thoảng kèm chuông gió nhỏ (âm B), kéo dài gần hết lượt bay
  const frame = now => {
    const t = (now - t0) / DUR;
    if (t >= 1 || !svg.isConnected) { svg.remove(); return; }
    const s = sStart + ease(t) * (sEnd - sStart), lead = at(s);
    // băng rôn nằm dọc theo đường bay, sau chiếc dẫn đầu một đoạn dây
    const sb1 = s - rope, sb0 = sb1 - bw, n = Math.max(12, Math.round(bw / 10)), wave = 3.5 * k, ph = now / 160;
    const C = [], TOP = [], BOT = [];
    for (let i = 0; i <= n; i++) {
      const q = at(sb0 + (bw * i) / n), nx = -q.f[1], ny = q.f[0], w = Math.sin(i * 0.55 - ph) * wave * (i / n);
      const c = [q.p[0] + nx * w, q.p[1] + ny * w];
      C.push(c); TOP.push([c[0] - nx * bh / 2, c[1] - ny * bh / 2]); BOT.push([c[0] + nx * bh / 2, c[1] + ny * bh / 2]);
    }
    const back = at(sb0), notch = [C[0][0] + back.f[0] * bh * 0.35, C[0][1] + back.f[1] * bh * 0.35]; // đuôi băng rôn xẻ chữ V
    const poly = [...TOP, ...BOT.slice().reverse(), notch].map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    const line = (arr, off) => { const q0 = at(sb0); return arr.map((c, i) => { const q = at(sb0 + (bw * i) / n), nx = -q.f[1], ny = q.f[0]; return f1(c[0] + nx * off) + ' ' + f1(c[1] + ny * off); }).join('L'); };
    const mid = C.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    const iconAt = j => { const c = C[Math.round(j * n)]; return iconSvg(T.icon, c[0], c[1], icon * 0.36, T); };
    let banner = `<path d="M${f1(lead.p[0] - lead.f[0] * 60 * k)} ${f1(lead.p[1] - lead.f[1] * 60 * k)}L${f1(C[n][0])} ${f1(C[n][1])}" stroke="#8a7a5a" stroke-width="1.5"/>` +
      `<path d="M${poly}Z" fill="${T.fill}" stroke="${N}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${line(C, -bh / 2 + 5 * k)}" fill="none" stroke="${T.band}" stroke-width="${f1(3 * k)}"/><path d="M${line(C, bh / 2 - 5 * k)}" fill="none" stroke="${T.band}" stroke-width="${f1(3 * k)}"/>` +
      iconAt((icon * 0.55) / bw) + iconAt(1 - (icon * 0.55 + bh * 0.2) / bw) +
      `<path id="gfMid" d="M${mid}" fill="none"/><text font-family="system-ui,'Segoe UI',sans-serif" font-size="${fs}" font-weight="700" fill="${T.ink}" dominant-baseline="central"><textPath href="#gfMid" startOffset="50%" text-anchor="middle">${esc(msg)}</textPath></text>`;
    // đội hình: chiếc sau vẽ trước, băng rôn đè lên chúng, chiếc dẫn đầu nằm trên cùng
    let out = '', top = '';
    for (let i = team.length - 1; i >= 0; i--) {
      const [dx, dy, sz] = team[i], q = at(s + dx * k), side = [-q.f[1], q.f[0], 0];
      const p = add(q.p, mul(side, (dy + Math.sin(t * 12 + i) * 3) * k));
      const h = Math.max(0, H - 20 - p[1]), sh = Math.max(0.15, 1 - h / (H * 1.1));
      out += `<ellipse cx="${f1(p[0] + h * 0.25)}" cy="${H - 18}" rx="${f1(size * sz * 13 * sh)}" ry="${f1(size * sz * 2.6 * sh)}" fill="${N}" opacity="${(0.18 * sh).toFixed(2)}"/>`;
      const body = planeSvg(p, q.f, Math.sin(t * 6 + i) * 0.2, size * sz);
      if (i) out += body; else top = body;
    }
    svg.innerHTML = out + banner + top;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export const _test = { fly, ready, MSGS };
