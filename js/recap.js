// Vé tuần: mỗi tuần một tấm vé máy bay (ảnh) tổng kết việc học. Sáng thứ Hai (hoặc lần đầu mở app trong tuần mới)
// máy bay giấy màu xanh vàng mang thư tới (planes.js); mở thư thì phong bì bung ra, vé trượt lên, đóng dấu BOARDED.
// Xem lại mọi vé ở Hồ sơ → 🎫 Vé tuần. Chỉ có nút Lưu ảnh (PNG), không chia sẻ.
// Nền: 30 cảnh (20 cảnh Pomodoro + 10 địa danh ở recap-bg.js), chọn ngẫu nhiên và giữ cố định cho từng tuần.
// Lame mặc bộ đồ lúc mở thư (bộ gần nhất), lưu lại cùng vé. Lưu ở localStorage 'recap:v1' (có trong sao lưu).
import { esc, addDays, vnDate, getLang, toast } from './util.js';
import { uiLang } from './i18n.js';
import * as tracker from './tracker.js';
import * as A from './achieve.js';
import * as freeze from './freeze.js';
import { prefs } from './prefs.js';
import * as passport from './passport.js';
import * as sfx from './sfx.js';
import { loadArt, drawLayer, paintGrid, hasRare } from './rare/stage.js';

export const TOTAL = 30, POMO_N = 20;
const KEY = 'recap:v1';
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

let L = null, items = null, Art = null, Bg = null;
async function load() {
  if (!L) { const [lame, K, art, bg] = await Promise.all([import('./pass-lame.js'), passport.items(), import('./pomo-art.js'), import('./recap-bg.js')]); L = lame; items = K.byId; Art = art; Bg = bg; }
  try { await document.fonts.ready; } catch { /* bỏ qua */ }
}

// ---------- vé đã phát của từng tuần ----------
const db = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const put = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* bỏ qua */ } };
function record(from) { // nền + chặng cảnh chọn một lần rồi giữ nguyên
  const o = db(); o.w ??= {};
  if (o.w[from]?.th == null) { o.w[from] = { ...(o.w[from] || {}), th: Math.floor(Math.random() * TOTAL), st: 2 + Math.floor(Math.random() * 3) }; put(o); }
  return o.w[from];
}
function patch(from, v) { const o = db(); o.w ??= {}; o.w[from] = { ...(o.w[from] || {}), ...v }; put(o); }

const thisWeek = (today = vnDate()) => A.weekStart(today);
const studiedIn = (m, from) => { for (let i = 0; i < 7; i++) if (freeze.studied(m.get(addDays(from, i)))) return true; return false; };
// tuần trước có học và chưa mở thư → trả về ngày thứ Hai của tuần đó (máy bay sẽ mang thư tới)
export function due(today = vnDate()) {
  const prev = addDays(thisWeek(today), -7), r = db().w?.[prev];
  if (r?.seen) return null;
  return studiedIn(tracker.byDate(), prev) ? prev : null;
}
// các tuần có học, mới nhất trước (kể cả tuần này)
export function weeks(today = vnDate()) {
  const m = tracker.byDate(), days = [...m.keys()].filter(d => freeze.studied(m.get(d))).sort();
  if (!days.length) return [];
  const out = []; for (let w = thisWeek(today); w >= A.weekStart(days[0]); w = addDays(w, -7)) if (studiedIn(m, w)) out.push(w);
  return out;
}

// ---------- số liệu tuần (thứ Hai → Chủ nhật; tuần đang chạy thì tính tới hôm nay) ----------
export function weekData(from, today = vnDate()) {
  const m = tracker.byDate(), to = addDays(from, 6), upto = to < today ? to : today;
  const agg = A.aggregate(m, from, upto), goal = (prefs.goalMin || 15) * 60;
  const fz = freeze.calc(m, goal, upto);
  // hạng: mốc trong ngày (0–5) xuất hiện nhiều ngày nhất, bằng nhau thì lấy mốc cao; ngày chưa tới không tính
  const cnt = [0, 0, 0, 0, 0, 0];
  for (let d = from; d <= upto; d = addDays(d, 1)) cnt[freeze.level(m.get(d), goal)]++;
  const rank = cnt.reduce((b, n, i) => (n >= cnt[b] ? i : b), 0);
  // ngôn ngữ đã học (theo giây học), nhiều nhất đứng đầu; bỏ mục tiếng Việt và lượt dưới 1 phút
  const sec = {}; for (let d = from; d <= upto; d = addDays(d, 1)) for (const [k, v] of Object.entries(m.get(d)?.l || {})) sec[k] = (sec[k] || 0) + v;
  const langs = Object.keys(sec).filter(k => k !== 'vi' && sec[k] >= 60).sort((a, b) => sec[b] - sec[a]);
  return { rank, langs, lang: getLang(), from, to, live: to >= today, mins: Math.round(agg.sec / 60), days: agg.days, streak: fz.days,
    sent: agg.s, cards: agg.c, quiz: agg.q, chars: agg.x, speak: agg.k, tests: agg.t, read: agg.r + agg.n + agg.st };
}

// ---------- vẽ ----------
const pf = () => (getComputedStyle(document.documentElement).getPropertyValue('--pf') || 'monospace').trim();
function scene(i, st) { // 0–19: cảnh Pomodoro (không hiện đồng hồ), 20–29: địa danh
  if (i >= POMO_N) return Bg.draw(i - POMO_N);
  const c = document.createElement('canvas'); c.width = Art.W; c.height = Art.H;
  Art.use(c); Art.resetFx(); for (let k = 0; k < 8; k++) Art.frame(i, st, 200 + k * 0.12, 0.12, null, (st + 1) / 5);
  return c;
}
function lameCanvas(eq) {
  const g = L.lameGrid(eq, items), c = document.createElement('canvas'); c.width = g[0].length; c.height = g.length;
  const x = c.getContext('2d'); g.forEach((row, y) => row.forEach((col, X) => { if (col) { x.fillStyle = col; x.fillRect(X, y, 1, 1); } }));
  if (hasRare(eq)) c.rare = { eq, grid: g, padL: eq.pet ? 10 : 0 }; // đồ Hiếm không có trong lưới pixel: vẽ thêm bằng nét mượt
  return c;
}
const px = (ctx, img, x, y, s) => { ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, img.width * s, img.height * s); };
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function shadowLame(ctx, lame, cx, footY, s) {
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(cx, footY, lame.width * s * 0.42, s * 2.2, 0, 0, 7); ctx.fill();
  const lift = lame.rare?.eq.ride ? 6 * s : 0; // phương tiện nằm dưới chân: nhấc Lame lên, bóng ở nguyên mặt đất
  const x = Math.round(cx - lame.width * s / 2), y = Math.round(footY - lame.height * s - lift);
  if (!lame.rare) { px(ctx, lame, x, y, s); return; }
  const { eq, grid, padL } = lame.rare, k = { t: 1.6, fx: true }; // vé là ảnh tĩnh: một khoảnh khắc cố định
  ctx.save(); ctx.translate(x + padL * s, y); ctx.scale(s, s);
  drawLayer(ctx, eq, k, false); paintGrid(ctx, grid, -padL, 0); drawLayer(ctx, eq, k, true);
  ctx.restore();
}
const lines = D => [['🗣', 'sentences', D.sent + D.speak], ['🃏', 'cards', D.cards], ['✏️', 'exercises', D.quiz], ['🖌', 'characters', D.chars], ['📖', 'readings', D.read], ['📝', 'tests', D.tests]].filter(r => r[2] > 0);
const DEST = { zh: ['CHN', 'China'], ja: ['JPN', 'Japan'], ko: ['KOR', 'Korea'], en: ['GBR', 'United Kingdom'] }; // điểm đến là nước của ngôn ngữ
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], dmEn = d => d.slice(8) + ' ' + MON[+d.slice(5, 7) - 1];
const hmEn = min => (min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : `${min}m`);
const weekNo = d => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + 3 - (t.getUTCDay() + 6) % 7); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - y) / 864e5 - 3 + (y.getUTCDay() + 6) % 7) / 7); };
// hạng vé theo mốc trong ngày xuất hiện nhiều nhất của tuần (0 = chưa đạt mốc nào)
export const RANKS = [
  { vi: 'STANDBY', seat: '—', c: ['#8d8d9a', '#a9a9b6'] },
  { vi: 'ECONOMY', seat: '28F', c: ['#4f74b0', '#6f93cc'] },
  { vi: 'PREMIUM ECONOMY', seat: '12C', c: ['#2f8c80', '#4fb3a0'] },
  { vi: 'BUSINESS', seat: '5A', c: ['#a8700e', '#d9a43a'] },
  { vi: 'FIRST CLASS', seat: '2A', c: ['#7a34a8', '#b05ad0'] },
  { vi: 'PRIVATE JET', seat: '1A', c: ['#b8283f', '#e8a23a'] },
];
export const VW = 1600, VH = 900;
function ticket(ctx, D, sc, lame, f) {
  const W = VW, H = VH, X = 60, Y = 70, TW = 1480, TH = 760, CUT = 1070, HB = 112;
  const NAVY = '#1f3a6e', INK = '#24203a', MUTE = '#8f8670', PAPER = '#fffaf0', GOLD = '#f2b53a';
  // nền ngoài vé: trời đêm xanh tím, chấm sao nhỏ
  const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1c2a52'); bg.addColorStop(1, '#3b2858'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) { const s = (i * 7919) % 1000 / 1000, x = (i * 2654435761 % W + W) % W, y = (i * 40503 % H + H) % H; ctx.fillStyle = `rgba(255,255,255,${0.15 + s * 0.45})`; ctx.fillRect(x, y, s > 0.8 ? 4 : 2, s > 0.8 ? 4 : 2); }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rr(ctx, X, Y, TW, TH, 34); ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
  // cảnh bên trái
  ctx.save(); rr(ctx, X, Y, CUT - X, TH, [34, 0, 0, 34]); ctx.clip();
  const s = 4.75, sw = sc.width * s; px(ctx, sc, X + (CUT - X - sw) / 2, Y + HB - 40, s);
  const vg = ctx.createLinearGradient(0, Y + TH - 170, 0, Y + TH); vg.addColorStop(0, 'rgba(10,10,30,0)'); vg.addColorStop(1, 'rgba(10,10,30,.55)'); ctx.fillStyle = vg; ctx.fillRect(X, Y + TH - 170, CUT - X, 170);
  shadowLame(ctx, lame, (X + CUT) / 2, Y + TH - 70, 10);
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = `30px ${f}`; ctx.fillText(`FLIGHT AV-${String(weekNo(D.from)).padStart(2, '0')}  ·  ${dmEn(D.from)} – ${dmEn(D.to)}`, X + 40, Y + TH - 24);
  ctx.restore();
  // dải đầu vé
  ctx.fillStyle = NAVY; rr(ctx, X, Y, TW, HB, [34, 34, 0, 0]); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(X, Y + HB - 8, TW, 8);
  ctx.fillStyle = '#fff'; ctx.font = `54px ${f}`; ctx.fillText('✈ AVION AIRLINES', X + 40, Y + 74);
  ctx.font = `30px ${f}`; ctx.fillStyle = '#c9d6f5'; ctx.textAlign = 'right'; ctx.fillText(D.live ? 'IN FLIGHT' : 'BOARDING PASS', X + TW - 40, Y + 70); ctx.textAlign = 'left';
  // đường xé: nét đứt và hai khuyết tròn
  ctx.setLineDash([12, 12]); ctx.strokeStyle = '#cfc4a8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CUT, Y + HB + 14); ctx.lineTo(CUT, Y + TH - 20); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; for (const y of [Y, Y + TH]) { ctx.beginPath(); ctx.arc(CUT, y, 28, 0, 7); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.restore();
  // cuống vé
  const L0 = CUT + 44, R0 = X + TW - 44, mid = (L0 + R0) / 2, legs = (D.langs?.length ? D.langs : [D.lang]).filter(l => DEST[l]), dest = DEST[legs[0]] || DEST.zh;
  const lab = (t, x, y, al = 'left') => { ctx.textAlign = al; ctx.fillStyle = MUTE; ctx.font = `24px ${f}`; ctx.fillText(t, x, y); ctx.textAlign = 'left'; };
  const val = (t, x, y, sz = 42, c = INK, al = 'left') => { ctx.textAlign = al; ctx.fillStyle = c; ctx.font = `${sz}px ${f}`; ctx.fillText(t, x, y); ctx.textAlign = 'left'; };
  val('VIE', L0, Y + 214, 84, NAVY); lab('Vietnam', L0, Y + 250);
  val(dest[0], R0, Y + 214, 84, NAVY, 'right'); lab(dest[1], R0, Y + 250, 'right');
  if (legs.length > 1) { // tuần học thêm ngôn ngữ khác: ghi như chặng nối chuyến, chữ VIA vàng, mã nước xanh
    const via = 'VIA ', codes = legs.slice(1).map(l => DEST[l][0]).join(' · ');
    ctx.font = `22px ${f}`; const w1 = ctx.measureText(via).width, w2 = ctx.measureText(codes).width, x0 = mid - (w1 + w2) / 2;
    ctx.fillStyle = '#c8891a'; ctx.fillText(via, x0, Y + 250); ctx.fillStyle = NAVY; ctx.fillText(codes, x0 + w1, Y + 250);
  }
  ctx.strokeStyle = '#d8cfb6'; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(L0 + 150, Y + 184); ctx.lineTo(R0 - 150, Y + 184); ctx.stroke(); ctx.setLineDash([]);
  val('✈', mid, Y + 198, 44, GOLD, 'center');
  ctx.fillStyle = '#e6dcc2'; ctx.fillRect(L0, Y + 276, R0 - L0, 2);
  const rk = RANKS[D.rank || 0];
  lab('PASSENGER', L0, Y + 320); val('LAME', L0, Y + 364);
  lab('SEAT', R0, Y + 320, 'right'); val(rk.seat, R0, Y + 364, 42, INK, 'right');
  const gr = ctx.createLinearGradient(L0, 0, R0, 0); gr.addColorStop(0, rk.c[0]); gr.addColorStop(1, rk.c[1]);
  rr(ctx, L0, Y + 392, R0 - L0, 74, 14); ctx.fillStyle = gr; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = `22px ${f}`; ctx.fillText('CLASS', L0 + 18, Y + 422);
  ctx.fillStyle = '#fff'; ctx.font = `36px ${f}`; ctx.fillText(rk.vi, L0 + 18, Y + 456, R0 - L0 - 175);
  ctx.textAlign = 'right'; ctx.font = `22px ${f}`; ctx.fillStyle = '#fff6c8'; ctx.fillText('★'.repeat(D.rank || 0) + '☆'.repeat(5 - (D.rank || 0)), R0 - 16, Y + 446); ctx.textAlign = 'left';
  lab('FLIGHT TIME', L0, Y + 514); val(hmEn(D.mins), L0, Y + 558, 40, NAVY);
  lab('STREAK', R0, Y + 514, 'right'); val(`🔥 ${D.streak} ${D.streak === 1 ? 'day' : 'days'}`, R0, Y + 558, 38, INK, 'right');
  // số liệu chi tiết: thẻ nhỏ hai cột (ô đầu là số ngày có học); chữ dài thì thu nhỏ cho vừa ô
  const LS = [['📅', 'days', `${D.days}/7`], ...lines(D)].slice(0, 4);
  LS.forEach(([ic, l, v], i) => { const cx = L0 + (i % 2) * ((R0 - L0) / 2 + 6), cy = Y + 592 + (i >> 1) * 50, cw = (R0 - L0) / 2 - 6, tx = `${v} ${l}`;
    rr(ctx, cx, cy, cw, 42, 10); ctx.fillStyle = '#f3ead3'; ctx.fill();
    ctx.fillStyle = INK; ctx.font = `22px ${f}`; ctx.fillText(ic, cx + 12, cy + 29);
    let fs = 24; ctx.font = `${fs}px ${f}`; while (fs > 14 && ctx.measureText(tx).width > cw - 64) { fs--; ctx.font = `${fs}px ${f}`; }
    ctx.fillText(tx, cx + 50, cy + 29); });
  let bx = L0, k = D.mins * 31 + D.streak * 7 + weekNo(D.from); const by = Y + TH - 50; // mã vạch, mỗi tuần một kiểu
  while (bx < R0) { k = (k * 1103515245 + 12345) % 2147483648; const w = 2 + (k >> 8) % 4; ctx.fillStyle = INK; ctx.fillRect(bx, by, w, 34); bx += w + 3 + (k >> 12) % 4; }
}

// vẽ vé của tuần bắt đầu từ `from`; data / eq / th để thử
export async function render(from = thisWeek(), o = {}) {
  await load();
  const D = { ...weekData(from), ...(o.data || {}) }, r = o.th != null ? { th: o.th, st: 3 } : record(from);
  const eq = o.eq || r.eq || passport.getEq();
  if (hasRare(eq)) await loadArt().catch(() => {}); // không nạp được thì vé vẫn in, chỉ thiếu đồ Hiếm
  const c = document.createElement('canvas'); c.width = VW; c.height = VH;
  ticket(c.getContext('2d'), D, scene(r.th, r.st), lameCanvas(eq), pf());
  return c;
}
export function save(c, from) {
  const a = document.createElement('a'); a.download = `avion-ticket-${from}.png`;
  c.toBlob(b => { if (!b) return; a.href = URL.createObjectURL(b); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
}
const wk = (vi, en, zh) => (uiLang === 'vi' ? vi : uiLang === 'zh' ? zh : en); // chữ ghép số ngày: từ điển dịch không bắt được nên tự chọn theo ngôn ngữ giao diện
const vnRange = from => { const to = addDays(from, 6); return `${from.slice(8)}/${from.slice(5, 7)} – ${to.slice(8)}/${to.slice(5, 7)}`; };

// ---------- hộp xem vé ----------
function dialog(cls) {
  const d = document.createElement('dialog'); d.className = 'rc-dlg ' + cls; document.body.append(d);
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.showModal(); return d;
}
function actions(d, c, from) {
  const bar = document.createElement('div'); bar.className = 'rc-act';
  bar.innerHTML = '<button type="button" class="btn primary" data-save>💾 Lưu ảnh</button><button type="button" class="btn" data-x>Đóng</button>';
  bar.querySelector('[data-save]').onclick = () => { save(c, from); toast('Đã lưu ảnh vé', 2200); };
  bar.querySelector('[data-x]').onclick = () => d.close();
  return bar;
}
// xem lại từ Hồ sơ: hiện thẳng, không hiệu ứng
export async function view(from) {
  const d = dialog('rc-view'); d.innerHTML = '<div class="rc-load dim">Đang in vé…</div>';
  const c = await render(from); c.className = 'rc-cv'; d.innerHTML = ''; d.append(c, actions(d, c, from));
}

// mở thư vé tuần (máy bay mang tới): phong bì rơi xuống, nắp mở, vé trượt lên, dấu BOARDED đập xuống, kim tuyến bay
export async function open(from, rect) {
  if (!db().w?.[from]?.eq) patch(from, { eq: passport.getEq() }); // bộ đồ lúc mở thư = bộ gần nhất
  patch(from, { seen: Date.now() });
  const c = await render(from); c.className = 'rc-cv';
  const d = dialog('rc-open');
  if (off()) { d.append(c, actions(d, c, from)); return; }
  d.innerHTML = `<div class="rc-stage"><div class="rc-env"><div class="rc-back"></div><div class="rc-slot"></div><div class="rc-front"></div><div class="rc-flap"></div><div class="rc-seal">✈</div></div><div class="rc-caption">${wk("Vé tuần", "Weekly ticket", "每周机票")} ${esc(vnRange(from))}</div></div>`;
  const stage = d.querySelector('.rc-stage'), env = d.querySelector('.rc-env'), slot = d.querySelector('.rc-slot'), flap = d.querySelector('.rc-flap'), seal = d.querySelector('.rc-seal');
  slot.append(c);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const dx = rect ? rect.left + rect.width / 2 - innerWidth / 2 : 0, dy = rect ? rect.top + rect.height / 2 - innerHeight / 2 : -innerHeight * 0.6;
  sfx.fx('page');
  await env.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(-25deg)`, opacity: 0 }, { transform: 'translate(0, -14px) scale(1.04) rotate(3deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }).finished; if (!d.isConnected) return; // đóng giữa chừng thì thôi
  await wait(250); if (!d.isConnected) return; // đóng giữa chừng thì thôi
  seal.animate([{ transform: 'translate(-50%, -50%) scale(1)' }, { transform: 'translate(-50%, -50%) scale(1.4)', opacity: 1 }, { transform: 'translate(-50%, -50%) scale(.2)', opacity: 0 }], { duration: 380, fill: 'both' });
  sfx.fx('tear');
  await flap.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg)' }], { duration: 520, easing: 'ease-in-out', fill: 'both' }).finished; if (!d.isConnected) return; // đóng giữa chừng thì thôi
  flap.style.zIndex = 0;
  sfx.fx('page');
  await slot.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-78%)' }], { duration: 800, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }).finished; if (!d.isConnected) return; // đóng giữa chừng thì thôi
  // vé tách khỏi phong bì, phóng ra giữa màn hình; phong bì rơi xuống
  const r0 = c.getBoundingClientRect(); const hold = document.createElement('div'); hold.className = 'rc-hold'; stage.append(hold); hold.append(c);
  const r1 = c.getBoundingClientRect();
  env.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(60%) rotate(8deg)', opacity: 0 }], { duration: 500, easing: 'ease-in', fill: 'both' });
  d.querySelector('.rc-caption').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'both' });
  await hold.animate([{ transform: `translate(${r0.left - r1.left}px, ${r0.top - r1.top}px) scale(${r0.width / r1.width})`, transformOrigin: 'top left' }, { transform: 'translate(0,0) scale(1.03)', transformOrigin: 'top left', offset: 0.8 }, { transform: 'none', transformOrigin: 'top left' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }).finished; if (!d.isConnected) return; // đóng giữa chừng thì thôi
  // vệt sáng lướt qua vé
  const shine = document.createElement('i'); shine.className = 'rc-shine'; hold.append(shine);
  shine.animate([{ transform: 'translateX(-120%) skewX(-20deg)' }, { transform: 'translateX(560%) skewX(-20deg)' }], { duration: 900, easing: 'ease-in-out' }).onfinish = () => shine.remove();
  await wait(700); if (!d.isConnected) return; // đóng giữa chừng thì thôi
  // dấu BOARDED đập xuống, vé rung nhẹ, kim tuyến vàng bay ra
  const stamp = document.createElement('div'); stamp.className = 'rc-stamp'; stamp.innerHTML = '<b>BOARDED</b><small>AVION · ' + esc(vnRange(from)) + '</small>'; hold.append(stamp);
  sfx.play('stamp1', false);
  stamp.animate([{ transform: 'rotate(-14deg) scale(2.6)', opacity: 0 }, { transform: 'rotate(-14deg) scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-14deg) scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'both' });
  await wait(300); if (!d.isConnected) return; // đóng giữa chừng thì thôi
  hold.animate([{ transform: 'none' }, { transform: 'translate(4px, 3px)' }, { transform: 'translate(-3px, -2px)' }, { transform: 'none' }], { duration: 260 });
  burst(stage);
  sfx.fx('reveal');
  await wait(500); if (!d.isConnected) return; // đóng giữa chừng thì thôi
  const bar = actions(d, c, from); d.append(bar); bar.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, fill: 'both' });
}
function burst(host) { // kim tuyến vàng, trắng, xanh văng ra từ giữa rồi rơi
  const cols = ['#ffd84d', '#f2b53a', '#ffffff', '#8ec5ff', '#ffb0c8'];
  for (let i = 0; i < 34; i++) {
    const p = document.createElement('i'); p.className = 'rc-bit'; p.style.background = cols[i % cols.length]; host.append(p);
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260, x = Math.cos(a) * v, y = Math.sin(a) * v * 0.7 - 60;
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${x * 1.15}px, ${y + 220}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }).onfinish = () => p.remove();
  }
}

// ---------- trang Hồ sơ → 🎫 Vé tuần ----------
const PAGE = 8;
export function panel(el) {
  if (!el) return;
  const list = weeks(), cur = thisWeek(); let fresh = null;
  let shown = PAGE;
  const draw = () => {
    fresh = due();
    el.innerHTML = `<div class="rc-page"><div class="dim" style="margin:2px 2px 8px">Mỗi tuần một tấm vé tổng kết. Sáng thứ Hai máy bay giấy sẽ mang vé của tuần trước tới. Bấm vào vé để xem to và lưu ảnh.</div>
      ${list.length ? `<div class="rc-grid">${list.slice(0, shown).map(w => `<button type="button" class="rc-card" data-w="${w}"><canvas width="400" height="225"></canvas><span>${w === cur ? '✈ Tuần này (đang bay)' : wk("Tuần ", "Week ", "周 ") + vnRange(w)}${w === fresh ? ' <b class="rc-new">mới</b>' : ''}</span></button>`).join('')}</div>
        ${list.length > shown ? '<button type="button" class="btn" data-more style="margin-top:10px">Xem thêm vé cũ</button>' : ''}` : '<div class="dim">Chưa có vé nào. Học ít nhất một ngày là có vé của tuần.</div>'}</div>`;
    el.querySelector('[data-more]')?.addEventListener('click', () => { shown += PAGE; draw(); });
    el.querySelectorAll('.rc-card').forEach(b => b.addEventListener('click', () => { if (b.dataset.w !== cur && !db().w?.[b.dataset.w]?.eq) patch(b.dataset.w, { eq: passport.getEq() }); if (b.dataset.w === fresh) { open(b.dataset.w, b.getBoundingClientRect()).then(draw); } else view(b.dataset.w); })); // vé chưa nhận thì mở như thư
    paint([...el.querySelectorAll('.rc-card')]);
  };
  draw();
}
async function paint(cards) { // vẽ ảnh nhỏ lần lượt để trang không khựng
  for (const b of cards) {
    if (!b.isConnected) return;
    const c = await render(b.dataset.w), t = b.querySelector('canvas');
    t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
    await new Promise(r => setTimeout(r, 0));
  }
}
