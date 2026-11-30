// Sổ dấu nhập cảnh: mỗi tháng một trang, mỗi ngày một dấu theo mức cao nhất; ngày dùng vé nghỉ có dấu riêng.
// Không lưu gì thêm: tính lại từ nhật ký học theo mục tiêu hiện tại (giống freeze.js).
import { vnDate, addDays } from './util.js';
import * as tracker from './tracker.js';
import { prefs } from './prefs.js';
import * as freeze from './freeze.js';
import * as stamp from './stamp.js';
import * as rewards from './rewards.js';
import { paint as paintStamps } from './stampart.js';
import { mount as mountScene } from './scenes.js';
import * as sfx from './sfx.js';
import * as boarding from './boarding.js';

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
let month = '', picked = '';

const shift = (ym, k) => { const d = new Date(ym + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + k); return d.toISOString().slice(0, 7); };

function dialog() {
  let d = document.getElementById('stampDlg');
  if (d) return d;
  d = document.createElement('dialog'); d.id = 'stampDlg'; document.body.appendChild(d);
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-x]')) { d.close(); return; }
    const m = e.target.closest('[data-m]'), day = e.target.closest('[data-day]'), tk = e.target.closest('[data-ticket]');
    if (tk) boarding.show(tk.dataset.ticket, { replay: true });
    else if (m) turnPage(d, +m.dataset.m, () => { month = shift(month, +m.dataset.m); picked = ''; render(); });
    else if (day) { picked = day.dataset.day; render(); }
  });
  return d;
}

// mỗi ngày một kiểu “đóng tay” riêng, tính từ ngày tháng nên lần nào mở cũng giống nhau:
// nghiêng, lệch khỏi tâm ô, to nhỏ, đậm nhạt; thỉnh thoảng đóng chồng bóng, mực loang một bên hoặc văng vài giọt
function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return (a, b) => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return a + (h / 4294967296) * (b - a); };
}
export function mark(lv, day) {
  const r = seeded(day), art = stamp.svg(lv, day);
  const tilt = r(0, 1) < 0.14 ? (r(0, 1) < 0.5 ? -1 : 1) * r(28, 44) : r(-22, 22); // đôi khi đóng lệch hẳn
  const style = `transform:translate(${r(-11, 11).toFixed(1)}%,${r(-7, 11).toFixed(1)}%) rotate(${tilt.toFixed(0)}deg) scale(${r(0.9, 1.1).toFixed(2)});opacity:${r(0.8, 1).toFixed(2)}`;
  const kind = r(0, 1);
  let extra = '', cls = '';
  if (kind < 0.16) extra = `<span class="sb-ghost" style="transform:translate(${r(-9, 9).toFixed(1)}%,${r(-9, 9).toFixed(1)}%) rotate(${r(-9, 9).toFixed(0)}deg)">${art}</span>`; // đóng chồng bóng
  else if (kind < 0.4) cls = ' sb-fade'; // mực nhạt một bên
  else if (kind < 0.54) { // giọt mực văng
    for (let i = 0; i < 4; i++) { const a = r(0, 6.28), d = r(46, 56), s = r(2, 5); extra += `<i class="sb-drop" style="left:${(50 + Math.cos(a) * d).toFixed(0)}%;top:${(50 + Math.sin(a) * d).toFixed(0)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px"></i>`; }
  }
  const mask = cls ? `;--sb-angle:${r(0, 360).toFixed(0)}deg` : '';
  return `<span class="sb-mark gt st-lv${lv}${cls}" style="${style}${mask}">${extra}${art}</span>`;
}

// lật trang như sổ giấy: sang tháng sau thì trang cũ lật qua trái; về tháng trước thì trang lật ngược lại
const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
function copyPage(grid) { // bản chụp trang lưới (khung vẽ phải chép lại hình)
  const c = grid.cloneNode(true), from = grid.querySelectorAll('canvas'), to = c.querySelectorAll('canvas');
  to.forEach((cv, i) => cv.getContext('2d').drawImage(from[i], 0, 0));
  return c;
}
function turnPage(root, dir, redraw) {
  const before = root.querySelector('.sb-grid');
  if (!before || still()) { redraw(); return; }
  const old = copyPage(before), h0 = before.offsetHeight;
  redraw();
  const grid = root.querySelector('.sb-grid');
  if (!grid) return;
  const box = document.createElement('div'); box.className = 'sb-leafbox';
  grid.before(box); box.append(grid);
  box.style.minHeight = Math.max(h0, grid.offsetHeight) + 'px';
  sfx.fx('page');
  const leaf = document.createElement('div'); leaf.className = 'sb-leaf';
  const front = document.createElement('div'); front.className = 'sb-side front';
  const back = document.createElement('div'); back.className = 'sb-side back';
  const shade = document.createElement('i'); shade.className = 'sb-shade';
  front.append(dir > 0 ? old : copyPage(grid), shade); leaf.append(front, back);
  if (dir < 0) box.append(Object.assign(old, { className: old.className + ' sb-under' })); // trang cũ nằm dưới cho tới khi trang kia đậy lên
  box.append(leaf);
  const frames = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
  const a = leaf.animate(dir > 0 ? frames : frames.reverse(), { duration: 720, easing: 'cubic-bezier(.5,.05,.3,1)', fill: 'forwards' });
  shade.animate([{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0 }], { duration: 720 });
  let ended = false;
  const end = () => { if (ended) return; ended = true; leaf.remove(); box.querySelector('.sb-under')?.remove(); if (box.isConnected) { box.before(grid); box.remove(); } };
  a.onfinish = end; setTimeout(end, 900);
}

// “dấu tháng”: tiến độ, tỉ lệ từng mức và xu thưởng của tháng đang xem
function seal(map, goal, today) {
  const r = rewards.month(map, month, goal), mm = `${+month.slice(5)}/${month.slice(0, 4)}`;
  if (!r.on) return `<div class="sb-seal"><div><b>🏵 Dấu tháng</b><div class="dim">Thưởng tháng bắt đầu từ tháng ${+rewards.MONTH_FROM.slice(5)}/${rewards.MONTH_FROM.slice(0, 4)}.</div></div></div>`;
  const over = month < today.slice(0, 7);
  const mark = `<svg class="sb-rosette ${r.ready ? (r.full ? 'full' : 'on') : ''}" viewBox="0 0 100 100" aria-hidden="true">
      <path d="${Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 6.2832, x = (50 + 43 * Math.cos(a)).toFixed(1), y = (50 + 43 * Math.sin(a)).toFixed(1); return i ? `A6.5 6.5 0 0 1 ${x} ${y}` : `M${x} ${y}`; }).join('')}Z" fill="none" stroke="currentColor" stroke-width="4"/>
      <circle cx="50" cy="50" r="33" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="50" y="49" text-anchor="middle" font-size="22" font-weight="900" fill="currentColor">${mm.split('/')[0]}</text>
      <text x="50" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${mm.split('/')[1]}</text></svg>`;
  const mix = r.stamps ? [1, 2, 3, 4, 5].filter(k => r.count[k]).map(k => `<span class="st-lv${k}"><span class="gt">★ ${r.pct[k]}%</span></span>`).join(' ') : '';
  const line = !r.ready ? (over ? 'Chưa đủ số ngày để nhận thưởng.' : `Đủ ${rewards.MONTH_MIN} ngày có dấu để nhận thưởng.`)
    : over ? `Đã nhận +${r.coins} 🪙` : `Dự kiến +${r.coins} 🪙, nhận khi hết tháng.`;
  return `<div class="sb-seal">${mark}<div><b>🏵 Dấu tháng</b> <span class="gt">${r.stamps}/${rewards.MONTH_MIN}</span>
      <div class="prog"><i style="width:${Math.min(100, Math.round(100 * r.stamps / rewards.MONTH_MIN))}%"></i></div>
      <div class="sb-mix">${mix}</div><div>${line}</div>${r.full ? '<div class="dim">Trọn tháng: thưởng nhân 1,5.</div>' : ''}</div></div>`;
}

// thân sổ (chuyển tháng, lưới ngày, chi tiết, tổng kết)
function body() {
  month ||= vnDate().slice(0, 7);
  const map = tracker.byDate(), today = vnDate(), goal = (prefs.goalMin || 15) * 60;
  const frozen = freeze.calc(map, goal, today).frozen, first = month + '-01';
  const lead = (new Date(first + 'T00:00:00Z').getUTCDay() + 6) % 7; // thứ Hai = 0
  const count = Array(freeze.TOP + 1).fill(0);
  let cells = '<i></i>'.repeat(lead), tickets = 0;
  for (let day = first; day.startsWith(month); day = addDays(day, 1)) {
    const lv = day <= today ? freeze.level(map.get(day), goal) : 0, rest = !lv && frozen.has(day), n = +day.slice(8);
    count[lv]++; if (rest) tickets++;
    const inked = lv ? mark(lv, day) : rest ? `<span class="sb-mark sb-rest" style="transform:rotate(${(n * 23) % 31 - 15}deg)">🎟</span>` : '';
    cells += `<button type="button" class="sb-day${day === today ? ' today' : ''}${day === picked ? ' sel' : ''}${day > today ? ' fut' : ''}" data-day="${day}" ${day > today ? 'disabled' : ''}><small class="gt">${n}</small>${inked}</button>`;
  }
  let info = '<span>Bấm vào một ngày để xem chi tiết.</span>';
  if (picked) {
    const x = map.get(picked), lv = freeze.level(x, goal);
    const state = lv ? `Mức ${lv}/5` : frozen.has(picked) ? 'Nghỉ, dùng vé' : 'Chưa đạt';
    info = `<b class="gt">${picked.slice(8)}/${picked.slice(5, 7)}</b> · <span>${state}</span> · <span>${Math.floor((x?.sec || 0) / 60)} phút</span> · <span>${freeze.qDone(x)} câu và thẻ</span>${picked < today && (lv || x) ? ` <button type="button" class="btn sb-ticket" data-ticket="${picked}">🎫 Xem vé</button>` : ''}`;
  }
  return `<div class="sb-nav"><button type="button" class="btn" data-m="-1" aria-label="Tháng trước">‹</button><b>Tháng ${+month.slice(5)}/${month.slice(0, 4)}</b><button type="button" class="btn" data-m="1" aria-label="Tháng sau" ${month >= today.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="sb-grid">${DOW.map(x => `<em>${x}</em>`).join('')}${cells}</div>
      <div class="sb-info">${info}</div>
      <div class="sb-sum">${[1, 2, 3, 4, 5].map(k => `<span class="st-lv${k}" title="Mức ${k}/5"><span class="gt">★</span> <b class="gt">${count[k]}</b></span>`).join('')}<span>🎟 <b class="gt">${tickets}</b></span></div>${seal(map, goal, today)}`;
}

function render() {
  const d = dialog();
  d.innerHTML = `<div class="hd"><span>Sổ dấu nhập cảnh</span><span class="grow"></span><button type="button" class="btn" data-x aria-label="Đóng">✕</button></div>
    <div class="bd sb-page"><canvas class="scn-art" width="320" height="40" aria-hidden="true"></canvas>${body()}</div>`;
  mountScene(d.querySelector('.scn-art'), 'stampbook');
  paintStamps(d, true); // ô nhỏ trong sổ: vé đứng yên
}

// sổ nằm ngay trong trang (mục “Sổ dấu” ở Hồ sơ)
export function panel(el) {
  if (!el) return;
  const draw = () => { el.innerHTML = body(); paintStamps(el, true); };
  el.onclick = e => {
    const m = e.target.closest('[data-m]'), day = e.target.closest('[data-day]'), tk = e.target.closest('[data-ticket]');
    if (tk) boarding.show(tk.dataset.ticket, { replay: true });
    else if (m) turnPage(el, +m.dataset.m, () => { month = shift(month, +m.dataset.m); picked = ''; draw(); });
    else if (day) { picked = day.dataset.day; draw(); }
  };
  draw();
}

export function open() {
  month = vnDate().slice(0, 7); picked = '';
  render();
  if (!dialog().open) dialog().showModal();
}
