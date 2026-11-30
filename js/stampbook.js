// Sổ dấu nhập cảnh: mỗi tháng một trang, mỗi ngày một dấu theo mức cao nhất; ngày dùng vé nghỉ có dấu riêng.
// Không lưu gì thêm: tính lại từ nhật ký học theo mục tiêu hiện tại (giống freeze.js).
import { vnDate, addDays } from './util.js';
import * as tracker from './tracker.js';
import { prefs } from './prefs.js';
import * as freeze from './freeze.js';
import * as stamp from './stamp.js';
import { paint as paintStamps } from './stampart.js';
import { mount as mountScene } from './scenes.js';

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
let month = '', picked = '';

const shift = (ym, k) => { const d = new Date(ym + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + k); return d.toISOString().slice(0, 7); };

function dialog() {
  let d = document.getElementById('stampDlg');
  if (d) return d;
  d = document.createElement('dialog'); d.id = 'stampDlg'; document.body.appendChild(d);
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-x]')) { d.close(); return; }
    const m = e.target.closest('[data-m]'), day = e.target.closest('[data-day]');
    if (m) { month = shift(month, +m.dataset.m); picked = ''; render(); }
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

function render() {
  const d = dialog(), map = tracker.byDate(), today = vnDate(), goal = (prefs.goalMin || 15) * 60;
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
    info = `<b class="gt">${picked.slice(8)}/${picked.slice(5, 7)}</b> · <span>${state}</span> · <span>${Math.floor((x?.sec || 0) / 60)} phút</span> · <span>${freeze.qDone(x)} câu và thẻ</span>`;
  }
  d.innerHTML = `<div class="hd"><span>Sổ dấu nhập cảnh</span><span class="grow"></span><button type="button" class="btn" data-x aria-label="Đóng">✕</button></div>
    <div class="bd sb-page">
      <canvas class="scn-art" width="320" height="40" aria-hidden="true"></canvas>
      <div class="sb-nav"><button type="button" class="btn" data-m="-1" aria-label="Tháng trước">‹</button><b>Tháng ${+month.slice(5)}/${month.slice(0, 4)}</b><button type="button" class="btn" data-m="1" aria-label="Tháng sau" ${month >= today.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="sb-grid">${DOW.map(x => `<em>${x}</em>`).join('')}${cells}</div>
      <div class="sb-info">${info}</div>
      <div class="sb-sum">${[1, 2, 3, 4, 5].map(k => `<span class="st-lv${k}" title="Mức ${k}/5"><span class="gt">★</span> <b class="gt">${count[k]}</b></span>`).join('')}<span>🎟 <b class="gt">${tickets}</b></span></div>
    </div>`;
  mountScene(d.querySelector('.scn-art'), 'stampbook');
  paintStamps(d, true); // ô nhỏ trong sổ: vé đứng yên
}

export function open() {
  month = vnDate().slice(0, 7); picked = '';
  render();
  if (!dialog().open) dialog().showModal();
}
