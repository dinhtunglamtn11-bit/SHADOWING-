// Nhiệm vụ: hôm nay / tuần / tháng, bảng thành tựu (huy hiệu) và thống kê thói quen học (giờ Việt Nam).
import { $, esc, bus, toast, vnDate, addDays, whenNotTyping } from './util.js';
import * as freeze from './freeze.js';
import * as stamp from './stamp.js';
import * as stampbook from './stampbook.js';
import * as badgefx from './badgefx.js';
import * as goalfly from './goalfly.js';
import * as mail from './mail.js';
import * as cipher from './cipher.js';
import * as rewards from './rewards.js';
import * as gacha from './gacha.js';
import * as combo from './combo.js';
import { paint as paintStamps } from './stampart.js';
import { mount as mountScene } from './scenes.js';
import { mountFlame, openGallery, checkMilestone } from './streakfx.js';
import * as tracker from './tracker.js';
import { prefs, savePrefs } from './prefs.js';
import { pix, badge } from './pixicons.js';
import * as A from './achieve.js';
import * as bonus from './bonusq.js';
import * as heart from './hearts.js';
import * as sfx from './sfx.js';
import { habitHtml, habitSky } from './passport.js';
import { tr } from './i18n.js';
import * as store from './store.js';
import * as notes from './notes.js';
import * as calendar from './calendar.js';
import { getLang, uid } from './util.js';

let range = 14, tab = 'today';
let menu = false; // true: đang ở trang riêng của 5 mục (Hôm nay, Lịch…), mở bằng ô vuông trên banner
const openG = new Set(); // nhóm nhiệm vụ đang mở (mặc định thu gọn hết)
const xu = () => '🪙'; // sau con số dùng hình đồng xu thay cho chữ
let active = false;
export const levelOf = A.levelOf;

// chuỗi hiện tại và chuỗi dài nhất, có tính vé nghỉ (xem freeze.js)
const fz = m => freeze.calc(m, (prefs.goalMin || 15) * 60, vnDate());
const streak = m => fz(m).days;

// chuỗi dài nhất từng đạt (để mở lại cảnh các mốc cũ)
const longest = m => fz(m).best;

// dòng giải thích vé nghỉ (bấm vào ô vé)
function ticketInfo(f) {
  return `🎟 Vé nghỉ: ${f.tickets}/${freeze.MAX}. Nghỉ ngày nào vé tự dùng, chuỗi vẫn giữ. ` +
    (f.tickets >= freeze.MAX ? 'Đã đủ vé.' : `Đạt mục tiêu thêm ${f.toNext} ngày liên tiếp để được 1 vé.`);
}

// ghi nhận nhiệm vụ thêm vừa xong và báo số xu
function claimBonus(m) {
  const fresh = bonus.claim(m);
  if (!fresh.length) return;
  const sum = fresh.reduce((n, x) => n + x.coins, 0);
  toast(fresh.length === 1 && fresh[0].name ? `+${sum} 🪙 nhiệm vụ thêm: ${tr(fresh[0].name)}` : `+${sum} 🪙 từ ${fresh.length} phần thưởng nhiệm vụ thêm`, 4200);
}

export function updateBadge() {
  const m = tracker.byDate(), today = vnDate(), t = m.get(today) || A.blankDay(today);
  claimBonus(m);
  mail.deliver();
  const ds = A.dailyFor(today), done = ds.filter(q => A.isDone(q, t)).length;
  $('#qBadge').textContent = `${done}/${ds.length}`;
  $('#qBadge').classList.toggle('full', done === ds.length);
  goalfly.check(ds.length > 0 && done === ds.length); // xong hết nhiệm vụ ngày: đội máy bay giấy kéo băng rôn bay qua (một lần mỗi ngày)
  try { // báo một lần khi vé vừa cứu chuỗi
    if (fz(m).usedYesterday && localStorage.getItem('fzSeen') !== today) { localStorage.setItem('fzSeen', today); toast('🎟 Hôm qua đã dùng 1 vé nghỉ, chuỗi ngày vẫn giữ', 4500); }
  } catch { /* bỏ qua */ }
  const fresh = A.newlyUnlocked(A.computeAchievements(m));
  fresh.slice(0, 3).forEach(u => badgefx.queue({ tier: u.tier, glyph: u.def.glyph, name: u.def.name }));
}

// ---------- biểu đồ SVG ----------
function bars(vals, labels, { goal = 0, hiIndex = -1, todayIndex = -1, labelEvery = 1, unit = 'phút' } = {}) {
  const W = 640, H = 190, pl = 30, pr = 6, pt = 12, pb = 22;
  const max = Math.max(goal, ...vals, 1) * 1.15, n = vals.length, bw = (W - pl - pr) / n, ch = H - pt - pb;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">`;
  for (const f of [0, 0.5, 1]) {
    const y = pt + ch * (1 - f), v = Math.round(max / 1.15 * f);
    s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" class="grid"/><text x="${pl - 4}" y="${y + 3}" text-anchor="end">${v}</text>`;
  }
  vals.forEach((v, i) => {
    const h = ch * v / max, x = pl + i * bw + bw * 0.15;
    s += `<rect class="bar ${i === hiIndex ? 'hi' : ''} ${i === todayIndex ? 'today' : ''}" x="${x.toFixed(1)}" y="${(pt + ch - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${Math.max(h, v ? 1 : 0).toFixed(1)}" rx="2"><title>${labels[i]}: ${v} ${unit}</title></rect>`;
    if (i % labelEvery === 0) s += `<text x="${(x + bw * 0.35).toFixed(1)}" y="${H - 6}" text-anchor="middle">${labels[i]}</text>`;
  });
  if (goal) { const y = pt + ch * (1 - goal / max); s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" class="goal"/>`; }
  return s + '</svg>';
}

// ---------- lịch hoạt động: mỗi ô là một ngày, đậm hơn nếu học nhiều phút hơn ----------
function heatmap(m, today, goalMin, WEEKS = 20) {
  const dow =d => (new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7; // thứ Hai = 0
  const monday = addDays(today, -dow(today)), start = addDays(monday, -7 * (WEEKS - 1));
  let cells = '', months = '', lastMonth = '';
  for (let w = 0; w < WEEKS; w++) {
    const first = addDays(start, w * 7), mo = first.slice(5, 7);
    months += `<span style="grid-column:${w + 1}">${mo !== lastMonth ? mo + '/' : ''}</span>`; lastMonth = mo;
    for (let r = 0; r < 7; r++) {
      const d = addDays(first, r);
      if (d > today) { cells += '<i class="hm fut"></i>'; continue; }
      const x = m.get(d), min = Math.round((x?.sec || 0) / 60), qn = freeze.qDone(x);
      let l = !min ? 0 : min < goalMin * 0.5 ? 1 : min < goalMin ? 2 : min < goalMin * 2 ? 3 : 4;
      if (d >= freeze.START && qn) l = Math.max(l, freeze.reached(x, goalMin * 60) ? 3 : 1); // ngày chỉ làm bài, ôn thẻ cũng được tô
      cells += `<i class="hm l${l}${d === today ? ' today' : ''}" title="${d.slice(8)}/${d.slice(5, 7)}: ${min} phút${qn ? ` · ${qn} câu và thẻ` : ''}"></i>`;
    }
  }
  const total = [...m.values()].filter(x => x.date >= start && x.date <= today && freeze.studied(x)).length;
  return `<div class="heat"><div class="hmo" style="grid-template-columns:repeat(${WEEKS}, 1fr)">${months}</div>
    <div class="hmg" style="grid-template-columns:repeat(${WEEKS}, 1fr)">${cells}</div>
    <div class="hml dim"><span>Ít</span><i class="hm l0"></i><i class="hm l1"></i><i class="hm l2"></i><i class="hm l3"></i><i class="hm l4"></i><span>Nhiều</span><span class="grow"></span><span>${total} ngày có học trong ${WEEKS} tuần</span></div></div>`;
}

// một thẻ nhiệm vụ; claimed: đã ghi nhận trong sổ xu (giữ trạng thái xong dù dữ liệu gốc bị xóa sau đó)
const questCard = (q, agg, reward, claimed = false) => {
  const v = claimed ? q.goal : q.val(agg), p = Math.min(100, Math.round(100 * v / q.goal)), ok = v >= q.goal;
  return `<div class="quest ${ok ? 'done' : ''}"><span class="qi">${ok ? '✅' : q.icon}</span>
    <div class="qb"><b>${esc(q.name)}</b> <span class="rew">${reward}</span><div class="prog"><i style="width:${p}%"></i></div></div><span class="dim qv">${q.show(v)}</span></div>`;
};

// nhóm thu gọn: dòng đầu cho biết đã xong mấy việc, đã được bao nhiêu xu; bấm mới hiện từng thẻ
function group(id, title, done, total, got, max, inner) {
  return `<details class="qgroup" data-qg="${id}" ${openG.has(id) ? 'open' : ''}><summary>
      <span class="qg-t"><b>${title}</b><span class="qg-n">${done}/${total} đã xong</span><span class="rew">🪙 ${got}/${max}</span></span>
      <span class="prog"><i style="width:${total ? Math.round(100 * done / total) : 0}%"></i></span></summary>
    <div class="quests">${inner}</div></details>`;
}
const allRow = (ok, coins) => `<div class="qall ${ok ? 'done' : ''}"><span>🎁 Xong cả nhóm</span><span class="rew">+${coins} ${xu()}</span></div>`;

function extraGroup(m, kind, date) {
  const { start } = bonus.periodOf(kind, date), log = bonus.ledger(), defs = bonus.questsFor(kind, start), ctx = bonus.context(m, kind, start);
  const has = id => !!log[bonus.keyOf(kind, start, id)], isOk = d => has(d.id) || d.val(ctx) >= d.goal;
  const done = defs.filter(isOk).length, all = bonus.allBonus(kind);
  const max = defs.reduce((n, d) => n + d.coins, 0) + all, got = defs.filter(isOk).reduce((n, d) => n + d.coins, 0) + (done === defs.length ? all : 0);
  return group(`${kind}-more`, '✨ Nhiệm vụ thêm', done, defs.length, got, max,
    defs.map(d => questCard(d, ctx, `+${d.coins} ${xu()}`, has(d.id))).join('') + allRow(done === defs.length, all));
}

// ---------- khung “Giữ chuỗi hôm nay”: đủ một trong hai là được ----------
function keepBox(t, goalMin, f) {
  const lv = freeze.level(t, goalMin * 60), next = Math.min(lv, freeze.TOP - 1), qt = freeze.qTargets(); // thanh chạy tới đích của mức kế tiếp
  const line = (icon, label, v, goal, go, btn) => `<div class="keep-row"><span class="keep-l">${icon} <span>${label}</span> <b class="gt">${Math.min(v, goal)}/${goal}</b></span>
      <span class="prog"><i style="width:${Math.min(100, Math.round(100 * v / goal))}%"></i></span><button type="button" class="btn" data-keep="${go}">${btn}</button></div>`;
  return `<div class="keep ${lv ? 'done' : ''}"><div class="keep-head"><button type="button" class="keep-flame" data-fzinfo title="${esc(ticketInfo(f))}">🔥</button><b class="keep-date gt">${t.date.slice(8)}/${t.date.slice(5, 7)}</b></div>${stamp.html(lv, t.date)}
    ${line('⏱', 'Phút học', Math.floor((t.sec || 0) / 60), Math.round(freeze.secTargets(goalMin * 60)[next] / 60), 'video', '▶ Video')}
    ${qt ? line('🧩', 'Câu và thẻ', freeze.qDone(t), qt[next], 'quiz', '🧩 Làm bài') : ''}</div>`;
}
const stampNow = () => stamp.once(document.querySelector('#questBody .keep'), vnDate());
function keepGo(kind) {
  bus.emit('nav', kind === 'video' ? 'library' : 'review');
  setTimeout(() => document.querySelector(kind === 'video' ? '#libTabs button[data-t="video"]' : '#rvTabs button[data-t="quiz"]')?.click(), 60);
}

// ---------- thử thách tuần: bốc bằng máy capsule, mỗi tuần 4 lần ----------
const drawnCount = start => { const x = store.get('prefs', 'weekdraw'); return x?.week === start ? x.n || 0 : 0; };
function stampWeek(m, today, goalMin) {
  const start = rewards.weekStart(today), list = rewards.week(m, start, goalMin * 60), n = Math.min(list.length, drawnCount(start));
  const open = list.slice(0, n), done = open.filter(q => q.ok).length, got = open.reduce((a, q) => a + (q.ok ? q.coins : 0), 0);
  const cards = open.map(q => questCard({ icon: q.icon, name: q.name, goal: q.goal, val: () => q.v, show: v => `${v}/${q.goal}` }, null, `+${q.coins} ${xu()}`)).join('');
  const slots = list.slice(n).map(() => '<button type="button" class="gc-pick" data-draw><span>🎁</span><b>Bốc thử thách</b></button>').join('');
  return `<details class="qgroup wk-box" data-qg="week" ${openG.has('week') ? 'open' : ''}><summary>
      <span class="qg-t"><b>🏆 Thử thách tuần</b><span class="qg-n">${done}/${list.length} đã xong${n < list.length ? ` · còn ${list.length - n} lượt bốc` : ''}</span><span class="rew">🪙 ${got}</span></span>
      <span class="prog"><i style="width:${list.length ? Math.round(100 * done / list.length) : 0}%"></i></span></summary>
    ${cards ? `<div class="quests">${cards}</div>` : ''}${slots ? `<div class="gc-picks">${slots}</div>` : ''}</details>`;
}
let drawing = false;
async function drawChallenge() {
  if (drawing) return;
  drawing = true;
  try {
    for (let again = true; again;) {
      const today = vnDate(), start = rewards.weekStart(today), list = rewards.week(tracker.byDate(), start, (prefs.goalMin || 15) * 60), n = drawnCount(start);
      if (n >= list.length) break;
      ({ again } = await gacha.play(list[n], list.length - n - 1));
      store.put('prefs', 'weekdraw', { week: start, n: Math.max(drawnCount(start), n + 1) }); // ghi sau khi đóng: thẻ không lộ trước phía sau máy
      render();
    }
  } finally { drawing = false; }
}

// ---------- kỷ lục cá nhân ----------
function records(m) {
  const all = [...m.values()], goal = (prefs.goalMin || 15) * 60;
  const tile = (v, label) => `<div><b class="gt">${v}</b><span>${label}</span></div>`;
  return `<h3>🥇 Kỷ lục cá nhân</h3><div class="tiles rec-tiles">
      ${tile(freeze.calc(m, goal, vnDate()).best, 'chuỗi ngày dài nhất')}
      ${tile(Math.max(0, ...all.map(freeze.qDone)), 'câu và thẻ nhiều nhất một ngày')}
      ${tile(Math.max(0, ...all.map(x => Math.round((x.sec || 0) / 60))), 'phút học nhiều nhất một ngày')}
      ${tile(combo.best(), 'combo cao nhất')}
    </div>`;
}

// ---------- từng tab ----------
function todayTab(m, today) {
  const t = m.get(today) || A.blankDay(today), ds = A.dailyFor(today), done = ds.filter(q => A.isDone(q, t)).length, goalMin = prefs.goalMin || 15;
  return `<div class="qhead">
      <button type="button" class="streak stk-btn" id="stkBtn" title="Xem ngọn lửa và các mốc chuỗi ngày"><canvas id="stkFlame" width="28" height="36" aria-hidden="true"></canvas> <b>${streak(m)}</b><span class="sl">ngày liên tiếp<br><span class="dim">đạt mục tiêu ngày</span></span></button>
      ${cipher.buttonHtml()}
      <button type="button" class="mail-btn" data-mailbox title="Hộp thư">${mail.boxSvg(mail.unread() > 0)}<span class="mb-name">Hộp thư</span>${mail.unread() ? `<b class="mb-count gt">${mail.unread()}</b>` : ''}</button>
    </div>
    ${fz(m).usedYesterday ? '<div class="fz-used">🎟 Hôm qua đã dùng 1 vé nghỉ, chuỗi ngày vẫn giữ.</div>' : ''}
    ${keepBox(t, goalMin, fz(m))}
    ${calendar.todayHtml()}
    ${group('day-main', '🎯 Nhiệm vụ chính', done, ds.length, done * 8 + (done === ds.length ? 20 : 0), ds.length * 8 + 20, ds.map(q => questCard(q, t, `+8 ${xu()}`)).join('') + allRow(done === ds.length, 20))}
    ${extraGroup(m, 'day', today)}
    ${stampWeek(m, today, goalMin)}
    ${habitHtml()}
    ${done === ds.length ? '<div class="allDone">🎉 Hoàn thành hết nhiệm vụ hôm nay!</div>' : `<div class="dim" style="margin:6px 2px">Còn ${ds.length - done} nhiệm vụ nữa.</div>`}
    <div class="row"><label class="dim">Mục tiêu mỗi ngày <input id="goalMin" type="number" min="1" max="600" value="${goalMin}" style="width:64px"> phút</label>
      <label class="dim">hoặc làm đủ <input id="goalQ" type="number" min="0" max="999" value="${freeze.qGoal()}" style="width:64px" title="Số câu bài tập cộng thẻ ôn. 0 = chỉ tính phút"> câu và thẻ</label></div>`;
}

function periodTab(m, today, kind) {
  const week = kind === 'week', start = week ? A.weekStart(today) : A.monthStart(today), end = week ? addDays(start, 6) : A.monthEnd(start);
  const defs = week ? A.weeklyFor(start) : A.monthlyFor(start), agg = A.aggregate(m, start, end < today ? end : today);
  const done = defs.filter(q => A.isDone(q, agg)).length, left = Math.max(0, Math.round((new Date(end + 'T00:00:00Z') - new Date(today + 'T00:00:00Z')) / 864e5));
  const prevStart = week ? addDays(start, -7) : A.monthStart(addDays(start, -1)), prevEnd = week ? addDays(prevStart, 6) : A.monthEnd(prevStart);
  const prevDefs = week ? A.weeklyFor(prevStart) : A.monthlyFor(prevStart), prevAgg = A.aggregate(m, prevStart, prevEnd);
  const prevDone = prevDefs.filter(q => A.isDone(q, prevAgg)).length, reward = week ? A.WEEK_XP : A.MONTH_XP, coin = week ? 30 : 100;
  const fmt = d => d.slice(8) + '/' + d.slice(5, 7);
  return `<div class="qhead"><div><div class="dim">${week ? 'Nhiệm vụ tuần' : 'Nhiệm vụ tháng'} · ${fmt(start)} – ${fmt(end)}</div><h2>${week ? 'Tuần này' : 'Tháng này'}</h2></div>
      <div class="streak"><b>${left}</b><span class="sl">ngày còn lại<br><span class="dim">${done}/${defs.length} đã xong</span></span></div></div>
    <div class="dim" style="margin:2px">${week ? `Mỗi nhiệm vụ chính của tuần xong thưởng +30 🪙 và +${reward} XP. Bộ nhiệm vụ đổi vào thứ Hai đầu tuần.` : `Mỗi nhiệm vụ chính của tháng xong thưởng +100 🪙 và +${reward} XP. Bộ nhiệm vụ đổi vào đầu tháng.`}</div>
    ${group(`${kind}-main`, '🎯 Nhiệm vụ chính', done, defs.length, done * coin, defs.length * coin, defs.map(q => questCard(q, agg, `+${coin} ${xu()} · +${reward} XP`)).join(''))}
    ${extraGroup(m, kind, today)}
    ${done === defs.length ? `<div class="allDone">${week ? '🎉 Hoàn thành hết nhiệm vụ tuần này!' : '🎉 Hoàn thành hết nhiệm vụ tháng này!'}</div>` : ''}
    <div class="dim" style="margin:10px 2px">${week ? 'Tuần trước' : 'Tháng trước'}: hoàn thành ${prevDone}/${prevDefs.length} nhiệm vụ.</div>`;
}

function achTab(m) {
  const res = A.computeAchievements(m), recent = res.list.flatMap(x => x.when.map((w, i) => w && { w, def: x.def, tier: A.TIERS[i] }).filter(Boolean)).sort((a, b) => b.w.localeCompare(a.w)).slice(0, 4);
  const card = x => {
    const tier = x.got ? A.TIERS[x.got - 1] : 'locked', d = x.def, nextTxt = `${Math.floor(x.value)}/${x.next ?? d.tiers[d.tiers.length - 1]} ${d.unit}`;
    const pct = x.next != null ? Math.min(100, Math.round(100 * (x.value - x.prev) / (x.next - x.prev))) : 100;
    const pips = A.TIERS.map((t, i) => `<i class="pip ${t} ${x.when[i] ? 'on' : ''}" title="${tr(A.TIER_NAME[t])}: ${x.when[i] ? x.when[i].slice(8) + '/' + x.when[i].slice(5, 7) + '/' + x.when[i].slice(0, 4) : d.tiers[i] + ' ' + tr(d.unit)}"></i>`).join('');
    return `<div class="ach ${x.got ? 'got' : 'lock'} ${tier}" title="${esc(d.desc)}"><div class="abadge">${badge(tier, d.glyph)}</div><b>${esc(d.name)}</b>
      ${x.got ? '' : '<small class="dim">Chưa mở khóa</small>'}<div class="prog"><i style="width:${pct}%"></i></div><small class="ainfo">${nextTxt}</small><div class="pips">${pips}</div></div>`;
  };
  return `<div class="qhead"><div><div class="dim">Thành tựu dài hạn</div><h2>Huy hiệu ${res.got}/${res.total}</h2></div>
      <div class="streak">${pix('trophy')}<span class="sl">${res.list.filter(x => x.got === A.TIERS.length).length}<br><span class="dim">huy hiệu huyền thoại</span></span></div></div>
    ${records(m)}
    ${recent.length ? `<div class="row recent"><span class="dim">Mới mở khóa:</span>${recent.map(r => `<span class="chip">${badge(r.tier, r.def.glyph)} ${esc(r.def.name)}</span>`).join('')}</div>` : '<div class="dim" style="margin:4px 2px">Học đều mỗi ngày để mở khóa huy hiệu Đồng → Bạc → Vàng → Kim cương → Huyền thoại.</div>'}
    <h3>🏆 Thành tựu lớn</h3><div class="dim" style="margin:2px">Cột mốc tổng hợp, mỗi cái có 5 mức. Chỉ có một cách để mở: học đều đặn trong thời gian dài.</div>
    <div class="achs big">${res.list.filter(x => x.def.big).map(card).join('')}</div>
    <h3>🛂 Con dấu, thử thách và kỷ lục</h3>
    <div class="achs">${res.list.filter(x => x.def.grp === 'stamp').map(card).join('')}</div>
    <h3>Huy hiệu</h3>
    <div class="achs">${res.list.filter(x => !x.def.big && !x.def.grp).map(card).join('')}</div>`;
}

function statsTab(m, today) {
  const goalMin = prefs.goalMin || 15;
  const days = Array.from({ length: range }, (_, i) => addDays(today, i - range + 1));
  const mins = days.map(d => Math.round((m.get(d)?.sec || 0) / 60)), labels = days.map(d => d.slice(8) + '/' + d.slice(5, 7));
  const week = days.slice(-7).reduce((s, d) => s + (m.get(d)?.sec || 0), 0), total = days.reduce((s, d) => s + (m.get(d)?.sec || 0), 0);
  const activeDays = days.filter(d => freeze.studied(m.get(d))).length;
  const hours = Array(24).fill(0);
  for (const d of days) for (const k in (m.get(d)?.h || {})) hours[+k] += m.get(d).h[k];
  const hmin = hours.map(s => Math.round(s / 60)), best = hours.some(x => x > 0) ? hours.indexOf(Math.max(...hours)) : -1;
  return `<div class="tiles">
      <div><b>${Math.round(week / 60)}′</b><span>7 ngày qua</span></div>
      <div><b>${activeDays ? Math.round(total / 60 / activeDays) : 0}′</b><span>TB / ngày có học</span></div>
      <div><b>${activeDays}/${range}</b><span>ngày có học</span></div>
      <div><b>${best >= 0 ? best + 'h' : '–'}</b><span>giờ học nhiều nhất</span></div>
    </div>
    <h3>Lịch hoạt động</h3>
    ${heatmap(m, today, goalMin)}
    <div class="row between"><h3>Thời gian học mỗi ngày (phút)</h3>
      <div class="seg" id="rangeSeg">${[7, 14, 30].map(n => `<button data-r="${n}" class="${range === n ? 'on' : ''}">${n} ngày</button>`).join('')}</div></div>
    ${bars(mins, labels, { goal: goalMin, todayIndex: range - 1, labelEvery: range > 14 ? 5 : range > 7 ? 2 : 1 })}
    <div class="dim" style="margin-top:2px">Đường nét đứt là mục tiêu ${goalMin} phút.</div>
    <h3 style="margin-top:18px">Bạn học vào giờ nào? (giờ Việt Nam)</h3>
    ${bars(hmin, hours.map((_, i) => i + 'h'), { hiIndex: best, labelEvery: 3 })}
    <div class="dim" style="margin-top:2px">${best >= 0 ? `Thường học nhiều nhất lúc ${best}h–${(best + 1) % 24}h (trong ${range} ngày qua).` : 'Chưa có dữ liệu. Học vài buổi là biểu đồ sẽ hiện.'}</div>`;
}

// ---------- nhìn lại tuần ----------
let wkOff = 0; // 0 = tuần này, -1 = tuần trước…
const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
function reviewTab(m, today) {
  const goalMin = prefs.goalMin || 15, cur = A.weekStart(today), start = addDays(cur, 7 * wkOff), end = addDays(start, 6), upto = end < today ? end : today;
  const a = A.aggregate(m, start, upto), prev = A.aggregate(m, addDays(start, -7), addDays(start, -1));
  const inRange = ms => { const d = vnDate(ms || 0); return d >= start && d <= end; };
  const words = store.list('wwords').filter(w => inRange(w.created)).length + store.list('cards').filter(c => c.type !== 'sentence' && inRange(c.created)).length;
  const wrong = store.list('mistakes').filter(d => inRange(d.last)).sort((x, y) => (y.count || 0) - (x.count || 0)).slice(0, 3);
  const mins = Array.from({ length: 7 }, (_, i) => Math.round((m.get(addDays(start, i))?.sec || 0) / 60));
  const minsTot = Math.round(a.sec / 60), prevMin = Math.round(prev.sec / 60);
  const delta = prevMin ? Math.round(100 * (minsTot - prevMin) / prevMin) : null;
  const bestI = mins.some(x => x > 0) ? mins.indexOf(Math.max(...mins)) : -1;
  // một việc nên làm tuần sau: chọn theo điểm yếu rõ nhất của tuần này
  let tip;
  if (a.days < 3) tip = `Tuần sau thử học ít nhất 4 ngày, mỗi ngày chỉ cần ${goalMin} phút. Đều đặn quan trọng hơn học dồn.`;
  else if (wrong.length && (wrong[0].count || 0) >= 2) tip = 'Ôn lại những câu hay sai ở trên: làm lại đúng 1–2 lần là chúng thôi “quay lại” ngay.';
  else if (a.s < 40) tip = 'Tuần sau shadow nhiều hơn: đặt mục tiêu 10 câu mỗi ngày với một video bạn thích.';
  else if (a.c === 0) tip = 'Tuần này bạn chưa ôn thẻ nào. Tuần sau ôn 10 thẻ mỗi ngày để từ vựng không bị quên.';
  else if (a.n === 0) tip = 'Tuần sau đọc xong ít nhất 2 bài ở Thế giới của tôi để luyện đọc hiểu.';
  else if (delta !== null && delta < -30) tip = 'Thời gian học giảm so với tuần trước. Giữ nhịp bằng cách đặt một khung giờ cố định mỗi ngày.';
  else tip = `Bạn đang học rất đều. Thử nâng mục tiêu mỗi ngày thêm 5 phút (hiện ${goalMin} phút).`;
  const fmt = d => d.slice(8) + '/' + d.slice(5, 7);
  const sunday = wkOff === 0 && today === end;
  const tile = (n, label, extra = '') => `<div><b>${n}</b><span>${label}${extra}</span></div>`;
  return `<div class="qhead"><div><div class="dim">Nhìn lại tuần · ${fmt(start)} – ${fmt(end)}</div><h2>${wkOff === 0 ? 'Tuần này' : wkOff === -1 ? 'Tuần trước' : `${-wkOff} tuần trước`}</h2></div>
      <div class="row"><button class="btn" data-wk="-1">‹ Tuần trước</button><button class="btn" data-wk="1" ${wkOff === 0 ? 'disabled' : ''}>Tuần sau ›</button></div></div>
    ${sunday ? '<div class="allDone">📓 Hôm nay là Chủ nhật: xem lại cả tuần của bạn nhé!</div>' : ''}
    <div class="tiles">
      ${tile(minsTot + '′', 'phút học', delta === null ? '' : ` <small class="dim">(${delta >= 0 ? '+' : ''}${delta}% so với tuần trước)</small>`)}
      ${tile(`${a.days}/7`, 'ngày có học')}
      ${tile(a.s, 'câu shadowing')}
      ${tile(words, 'từ mới')}
      ${tile(a.c, 'lượt ôn thẻ')}
      ${tile(a.q ? `${a.qc}/${a.q}` : '–', 'câu bài tập đúng')}
    </div>
    <h3>Mỗi ngày trong tuần (phút)</h3>
    ${bars(mins, DOW, { goal: goalMin, todayIndex: wkOff === 0 ? (new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7 : -1, hiIndex: bestI })}
    <div class="dim" style="margin-top:2px"><span>${bestI >= 0 ? `Ngày học nhiều nhất: ${DOW[bestI]} (${mins[bestI]} phút).` : 'Tuần này chưa có dữ liệu học.'}</span> <span>Đường nét đứt là mục tiêu ${goalMin} phút.</span></div>
    <h3>Câu hay sai nhất</h3>
    ${wrong.length ? `<div class="rv-wrong">${wrong.map(d => `<div class="rv-row"><span class="gt grow">${esc(d.label || '')}</span><small class="dim">sai ${d.count || 1} lần</small></div>`).join('')}</div>` : '<div class="dim">Tuần này không ghi nhận câu sai nào.</div>'}
    <h3>Một việc nên làm tuần sau</h3>
    <div class="rv-tip"><span>💡</span> <span>${esc(tip)}</span></div>
    <h3 style="margin-top:18px">Bản đồ nhiệt 12 tuần</h3>
    ${heatmap(m, today, goalMin, 12)}`;
}

// ---------- nhật ký cuối ngày: mỗi ngày một ghi chú theo mẫu câu hỏi, gom thành dòng thời gian ----------
let jqOpen = false; // khung sửa câu hỏi đang mở
const DEFAULT_JQ =['Hôm nay mình học được gì?', 'Điều gì còn khó?', 'Ngày mai mình sẽ làm gì?'];
const jqs = () => (Array.isArray(prefs.journalQs) && prefs.journalQs.length ? prefs.journalQs : DEFAULT_JQ);
const journals = () => store.list('items').filter(i => i.type === 'note' && i.journal).sort((x, y) => y.journal.localeCompare(x.journal));
const fmtDay = d => { const w = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][new Date(d + 'T00:00:00Z').getUTCDay()]; return `${w} ${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`; };
function answersOf(body) { // “## câu hỏi” + câu trả lời bên dưới
  return String(body || '').split(/^## /m).slice(1).map(s => { const [q, ...r] = s.split('\n'); return { q: q.trim(), a: r.join(' ').replace(/\s+/g, ' ').trim() }; });
}
function journalTab(today) {
  const list = journals(), mine = list.find(j => j.journal === today), qs = jqs();
  const entry = j => `<div class="jr" data-jopen="${j.id}" role="button" tabindex="0"><b class="jrd">${fmtDay(j.journal)}</b>
    ${answersOf(j.body).map(x => `<div class="jrq"><small class="dim">${esc(x.q)}</small><div class="gt">${x.a ? esc(x.a.length > 140 ? x.a.slice(0, 140) + '…' : x.a) : '<span class="dim">–</span>'}</div></div>`).join('') || '<div class="dim">Nhật ký trống.</div>'}</div>`;
  return `<div class="qhead"><div><div class="dim">Cuối ngày, viết vài dòng</div><h2>📓 Nhật ký</h2></div>
      <button class="btn primary" data-jnew="1">${mine ? '📖 Mở nhật ký hôm nay' : '✍️ Viết nhật ký hôm nay'}</button></div>
    <details class="jqs" ${jqOpen ? 'open' : ''}><summary>⚙ Câu hỏi của nhật ký (${qs.length})</summary>
      <div class="dim" style="margin:4px 0">Mỗi ngày mới sẽ có các câu hỏi này làm mẫu. Sửa, thêm hoặc xóa tùy ý (nhật ký đã viết giữ nguyên).</div>
      ${qs.map((q, i) => `<div class="row"><input class="jq grow" data-jq="${i}" value="${esc(q)}"><button class="btn" data-jqdel="${i}" title="Xóa câu hỏi này">✕</button></div>`).join('')}
      <div class="row"><button class="btn" data-jqadd="1">＋ Thêm câu hỏi</button><button class="btn" data-jqreset="1">↺ Về mặc định</button></div></details>
    <h3>Dòng thời gian</h3>
    ${list.length ? `<div class="jtl">${list.map(entry).join('')}</div>` : '<div class="empty">Chưa có nhật ký nào. Bấm “Viết nhật ký hôm nay” để bắt đầu.</div>'}`;
}
function openJournal(today) {
  let j = journals().find(x => x.journal === today);
  if (!j) {
    const id = uid();
    store.put('items', id, { type: 'note', title: `Nhật ký ${today.slice(8)}/${today.slice(5, 7)}/${today.slice(0, 4)}`, lang: getLang(), folder: '', journal: today, body: jqs().filter(Boolean).map(q => `## ${q}\n\n`).join('\n'), created: Date.now() });
    notes.openNote(id, true);
    return;
  }
  notes.openNote(j.id);
}

const MAIL_TABS = [['ml-letters', '✉️ Thư'], ['ml-news', '📰 Bản tin']];
const isMail = () => tab.startsWith('ml-');
const typing = () => !!document.activeElement?.closest?.('#qMail') && document.activeElement.matches('input,textarea,select');
const TABS = [['cal', '📆 Lịch'], ['sum', '📈 Tổng kết'], ['journal', '📓 Nhật ký'], ['ach', '🏅 Thành tựu'], ['book', '📘 Sổ dấu'], ['tix', '🎫 Vé tuần'], ['pomo', '🍅 Pomodoro']]; // “Hôm nay” chính là trang Nhiệm vụ bên ngoài
const SUM = [['week', '📅 Tuần'], ['month', '🗓 Tháng'], ['review', '🔍 Nhìn lại'], ['stats', '📊 Thống kê']]; // gom trong “Tổng kết”
let sumLast = 'week';
function tabBar() {
  if (isMail()) return `<div id="qTabs"><div class="seg qtabs">${MAIL_TABS.map(([k, n]) => `<button data-qt="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  const inSum = SUM.some(([k]) => k === tab);
  if (inSum) sumLast = tab;
  const btn = ([k, n]) => (k === 'sum' ? `<button data-qsum class="${inSum ? 'on' : ''}">${n}</button>` : `<button data-qt="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`);
  // hàng con đứng TRƯỚC trong mã (để nút Back nhận đúng tab đang mở) nhưng hiện ở DƯỚI nhờ CSS
  return `<div id="qTabs"><div class="seg qtabs qsub"${inSum ? '' : ' hidden'}>${SUM.map(btn).join('')}</div><div class="seg qtabs">${TABS.map(btn).join('')}</div></div>`;
}

// đóng 5 mục: về trang hôm nay và bỏ các bước Back của chúng (nếu không nút Back còn sáng mà bấm không có gì)
function closeMenu() { menu = false; tab = 'today'; bus.emit('steps-reset', 'quest'); render(); $('#vQuest').scrollTop = 0; }
function openMenu() { menu = true; tab = 'cal'; render(); $('#vQuest').scrollTop = 0; }

const heartDays = (m, today) => heart.week(m, (prefs.goalMin || 15) * 60, today);
const dm = d => `${d.slice(8)}/${d.slice(5, 7)}`;
const heartText = (d, today) => `${d.date === today ? 'Hôm nay' : 'Ngày ' + dm(d.date)}: ${d.rest ? 'dùng vé nghỉ' : d.on ? 'đã học' : 'chưa học'}`;
// bấm vào tim: đủ 7/7 thì nhận quà, không thì cho biết ngày đó
function tapHeart(date) {
  const m = tracker.byDate(), today = vnDate(), days = heartDays(m, today), d = days.find(x => x.date === date);
  if (heart.claim(days, today)) {
    sfx.play('unlock'); render();
    toast(`🎁 Đủ 7 tim, bạn nhận ${heart.GIFT} xu`, 5000); return;
  }
  const next = heart.nextFrom(bonus.ledger()), all = days.every(x => x.on);
  if (d) toast(all && next > today ? `${heartText(d, today)} · quà tim tiếp theo mở từ ${dm(next)}` : heartText(d, today), 3000);
}

function render() {
  mail.deliver(); // mỗi ngày một lá
  const m = tracker.byDate(), today = vnDate();
  const all = [...m.values()], xp = all.reduce((s, d) => s + A.xpOf(d), 0) + A.bonusXp(m), lv = A.levelOf(xp);
  const lvPct = Math.round(100 * (xp - lv.base) / (lv.next - lv.base));
  const days = heartDays(m, today), weekDays = days.filter(d => d.on).length, gift = heart.ready(days, bonus.ledger(), today);
  const cups = all.filter(d => A.dailyFor(d.date).every(q => A.isDone(q, d))).length;
  const hearts = days.map(d => `<span class="hrt ${d.on ? '' : 'off'}" role="button" tabindex="0" data-heart="${d.date}" title="${heartText(d, today)}">❤</span>`).join('');
  if (menu && tab === 'today') tab = 'cal';
  const body = isMail() ? '<div id="qMail" class="mail-page"></div>' : tab === 'book' ? '<div id="qBook" class="sb-page sb-inline"></div>' : tab === 'pomo' ? '<div id="qPomo"></div>' : tab === 'tix' ? '<div id="qTix"></div>' : tab === 'cal' ? calendar.html() : tab === 'review' ? reviewTab(m, today) : tab === 'journal' ? journalTab(today) : tab === 'week' ? periodTab(m, today, 'week') : tab === 'month' ? periodTab(m, today, 'month') : tab === 'ach' ? achTab(m) : tab === 'stats' ? statsTab(m, today) : todayTab(m, today);
  $('#vQuest').toggleAttribute('data-sub', menu); // trang riêng: ẩn tranh và banner
  const head = menu ? `<div class="qpage-hd"><button type="button" class="btn" id="qMenuBack" data-qmback>← Về</button>${isMail() ? '<h2>📮 Hộp thư</h2></div>' : '<h2>👤 Hồ sơ</h2></div><canvas class="scn-art" id="qArt" width="320" height="40" aria-hidden="true"></canvas>'}${tabBar()}` : `
    <div class="hero">
      <button type="button" class="avatar" data-qmenu title="Lịch, tổng kết, nhật ký, thành tựu, sổ dấu">👤</button>
      <div class="hb">
        <div class="hname"><b>LV ${lv.L}</b><span class="grow"></span><span class="cups" title="Số ngày làm xong hết nhiệm vụ">🏆 ${cups}</span></div>
        <div class="xp" title="${xp} XP"><i style="width:${lvPct}%"></i></div>
        <div class="hmeta"><span>${xp - lv.base}/${lv.next - lv.base} XP</span><span class="grow"></span>${gift ? `<span class="hgift">🎁 +${heart.GIFT}</span>` : ''}<span class="hearts${gift ? ' gift' : ''}" title="${weekDays}/7 ngày có học trong 7 ngày gần nhất">${hearts}</span></div>
      </div>
    </div>`;
  $('#questBody').innerHTML = `${head}
    ${body}`;
  if (menu && !isMail()) mountScene($('#qArt'), 'profile');
  if (isMail()) mail.panel($('#qMail'), tab);
  if (tab === 'book') stampbook.panel($('#qBook'));
  if (tab === 'pomo') import('./pomo.js').then(m => m.panel($('#qPomo'))).catch(() => {});
  if (tab === 'tix') import('./recap.js').then(m => m.panel($('#qTix'))).catch(() => {});
  paintStamps($('#questBody'));
  const fl = $('#stkFlame');
  habitSky();
  if (fl) { const days = streak(m); mountFlame(fl, days); $('#stkBtn').onclick = () => openGallery(days, longest(m)); if (active) setTimeout(() => checkMilestone(days), 300); if (active) stampNow(); }
  updateBadge();
}

export function init() {
  $('#questBody').addEventListener('click', e => {
    const b = e.target.closest('[data-r]');
    if (b) { range = +b.dataset.r; render(); return; }
    const hr = e.target.closest('[data-heart]');
    if (hr) { tapHeart(hr.dataset.heart); return; }
    if (e.target.closest('[data-qmenu]')) { openMenu(); return; }
    if (e.target.closest('[data-qmback]')) { closeMenu(); return; }
    if (e.target.closest('[data-qsum]')) { if (!SUM.some(([k]) => k === tab)) { tab = sumLast; render(); } return; }
    const t = e.target.closest('[data-qt]');
    if (t) { tab = t.dataset.qt; if (tab !== 'today' && !menu) { menu = true; render(); $('#vQuest').scrollTop = 0; return; } render(); return; }
    const wk = e.target.closest('[data-wk]');
    if (wk) { wkOff = Math.min(0, wkOff + (+wk.dataset.wk)); render(); return; }
    const jo = e.target.closest('[data-jopen]');
    if (jo) { notes.openNote(jo.dataset.jopen); return; }
    if (e.target.closest('[data-jnew]')) { openJournal(vnDate()); return; }
    const jq = e.target.closest('[data-jqdel],[data-jqadd],[data-jqreset]');
    if (jq) {
      const d = jq.dataset, qs = [...jqs()];
      if (d.jqdel !== undefined) qs.splice(+d.jqdel, 1);
      else if (d.jqadd) qs.push('');
      else qs.splice(0, qs.length, ...DEFAULT_JQ);
      prefs.journalQs = qs.length ? qs : [...DEFAULT_JQ]; savePrefs(); jqOpen = true; render();
      if (d.jqadd) setTimeout(() => $('#questBody .jq:last-of-type')?.focus(), 0);
    }
  });
  $('#questBody').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-heart]')) { e.preventDefault(); tapHeart(e.target.dataset.heart); } });
  $('#questBody').addEventListener('toggle', e => {
    if (e.target.matches?.('.jqs')) jqOpen = e.target.open;
    if (e.target.matches?.('.qgroup')) openG[e.target.open ? 'add' : 'delete'](e.target.dataset.qg);
  }, true);
  $('#questBody').addEventListener('click', e => { if (e.target.closest('[data-draw]')) drawChallenge(); });
  $('#questBody').addEventListener('click', e => {
    if (e.target.closest('[data-fzinfo]')) { toast(ticketInfo(fz(tracker.byDate())), 6500); return; }
    const box = e.target.closest('[data-mailbox]');
    if (!box) return;
    const from = box.getBoundingClientRect(), fresh = mail.inbox().find(x => !x.openedAt);
    menu = true; tab = 'ml-letters'; render(); $('#vQuest').scrollTop = 0;
    if (fresh) { mail.openLetter(fresh.id, from); render(); } // phong bì bay ra từ hộp thư
  });
  $('#questBody').addEventListener('click', e => { const b = e.target.closest('[data-keep]'); if (b) keepGo(b.dataset.keep); const st = e.target.closest('[data-stamp]'); if (st) stampbook.open(); });
  $('#questBody').addEventListener('change', e => {
    if (e.target.matches('.jq')) { const qs = [...jqs()]; qs[+e.target.dataset.jq] = e.target.value.trim(); prefs.journalQs = qs.filter(Boolean).length ? qs.filter(Boolean) : [...DEFAULT_JQ]; savePrefs(); render(); return; }
    if (e.target.id === 'goalQ') { prefs.goalQ = Math.max(0, Math.min(999, Math.round(+e.target.value || 0))); savePrefs(); render(); return; }
    if (e.target.id === 'goalMin') { prefs.goalMin = Math.max(1, Math.min(600, +e.target.value || 15)); savePrefs(); render(); }
  });
  const drawLive = () => { if (active) render(); }; // vẽ lại ngầm: đang gõ mục tiêu, câu hỏi nhật ký… thì đợi, kẻo tắt bàn phím
  bus.on('show', v => { active = v === 'quest'; if (active) render(); });
  $('#nav').addEventListener('click', e => { if (menu && e.target.closest('[data-view="quest"]')) closeMenu(); }); // bấm mục Nhiệm vụ: về trang chính
  bus.on('calendar', () => { if (active && tab === 'cal') render(); });
  bus.on('quest-tab', t => { tab = t; menu = t !== 'today'; if (active) render(); });
  bus.on('cipher', () => { if (active) render(); }); // trả lời xong: bỏ chấm “?” ở nút Cipher
  bus.on('habits', () => { if (active) render(); }); // tick / thêm / sửa thói quen
  let claimT = 0; // việc đo cho nhiệm vụ thêm nằm ở nhiều nơi (thẻ, Topics, từ mới…): đợi một nhịp rồi xét
  const claimSoon = () => { clearTimeout(claimT); claimT = setTimeout(() => claimBonus(tracker.byDate()), 1200); };
  bus.on('store', c => { if (['topiclogs', 'cards', 'hwwords', 'posts', 'items', 'events', 'days', 'prefs', '*'].includes(c)) claimSoon(); });
  bus.on('habits', claimSoon);
  bus.on('store', c => { if (c === 'days' || c === 'prefs' || c === 'events' || c === 'mail' || c === 'cipher' || c === '*') { updateBadge(); if (active && !typing()) whenNotTyping(drawLive); } });
  let seen = ''; // chỉ vẽ lại khi số liệu hoặc phút hiện tại thật sự đổi: vẽ lại vô ích làm giật khi đang cuộn / bấm
  setInterval(() => {
    if (document.hidden) return;
    const now = Math.floor(Date.now() / 60000) + '|' + vnDate() + '|' + tab + '|' + JSON.stringify(tracker.byDate().get(vnDate()) || 0);
    if (now === seen) return;
    seen = now;
    updateBadge();
    if (active && !document.activeElement?.matches('input,textarea,select')) render();
  }, 15000);
  updateBadge();
}
