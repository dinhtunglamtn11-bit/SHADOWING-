// Cipher: khinh khí cầu treo chiếc hộp mang câu hỏi suy luận của ngày, màn trả lời, “Hồ sơ đã đóng”
// và khung nhập câu trong Cài đặt. Luật và dữ liệu ở cipher-core.js.
import * as C from './cipher-core.js';
import * as sfx from './sfx.js';
import * as planes from './planes.js';
import * as ap from './ap.js';
import { ask } from './ask.js';
import { bus, esc, toast, vnDate } from './util.js';

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const dmy = d => `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const TYPE = { tfng: 'Đúng, sai hay không đề cập', multi: 'Chọn tất cả đáp án đúng', one: 'Chọn một đáp án' };
const options = x => (x.t === 'tfng' ? C.TFNG : x.o);
const mark = (x, i) => (x.t === 'tfng' ? '' : 'ABCDEFGH'[i] + '. ');
const rewardText = r => (r.kind === 'coin' ? `+${r.n} 🪙` : r.kind === 'ap' ? `+${r.n} AP` : `+${r.n} Gạch`);

// ---------- hình ----------
let gid = 0;
export function balloonSvg(cls = 'cph-svg') {
  const g = 'cphg' + ++gid;
  return `<svg class="${cls}" viewBox="0 0 100 160" aria-hidden="true">
    <defs>
      <radialGradient id="${g}" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd1a8"/><stop offset=".45" stop-color="#f2735f"/><stop offset="1" stop-color="#a8324f"/></radialGradient>
      <linearGradient id="${g}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2b071"/><stop offset="1" stop-color="#96622f"/></linearGradient>
    </defs>
    <path d="M50 3C22 3 6 23 6 47c0 26 25 39 34 55h20c9-16 34-29 34-55C94 23 78 3 50 3Z" fill="url(#${g})" stroke="#2d1f47" stroke-width="2.4"/>
    <path d="M50 3C36 10 28 27 28 48c0 24 11 40 17 54h10c6-14 17-30 17-54C72 27 64 10 50 3Z" fill="#fff0cf" opacity=".9"/>
    <path d="M50 3c-6 9-9 25-9 45 0 23 4 40 6 54h6c2-14 6-31 6-54 0-20-3-36-9-45Z" fill="#3f7fc4"/>
    <path d="M17 26c5-9 12-15 21-18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    <path d="M40 102h20l-3 7H43Z" fill="#2d1f47"/>
    <path class="cph-flame" d="M50 110c-4 3-4 7 0 9 4-2 4-6 0-9Z" fill="#ffc233"/>
    <path d="M42 108C39 116 34 122 31 130M58 108c3 8 8 14 11 22M46 109c-1 9-3 15-3 21M54 109c1 9 3 15 3 21" fill="none" stroke="#2d1f47" stroke-width="1.4" stroke-linecap="round"/>
    <g class="cph-box">
      <rect x="28" y="132" width="44" height="26" rx="5" fill="url(#${g}w)" stroke="#2d1f47" stroke-width="2.4"/>
      <rect class="cph-lid" x="25" y="128" width="50" height="9" rx="3.5" fill="#c99255" stroke="#2d1f47" stroke-width="2.4"/>
      <circle cx="50" cy="147" r="8.5" fill="#fff0cf" stroke="#2d1f47" stroke-width="2"/>
      <path d="M47 144.500c0-4 6.500-4 6.500-.5 0 2.500-3.500 2.500-3.500 5" fill="none" stroke="#a8324f" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="50" cy="152.200" r="1.4" fill="#a8324f"/>
    </g></svg>`;
}

// ---------- ba đường bay (mỗi ngày một đường) ----------
export const PATHS = ['drift', 'moor', 'descend']; // trôi ngang lượn sóng; bay lên rồi neo ở góc; hạ xuống, chờ, rồi bay đi
export const pathOf = date => PATHS[C.hash('cipher-fly:' + date) % PATHS.length];
const smooth = u => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;
export function flight(kind, W, H, bw, bh, rtl = false) {
  const top = Math.min(96, H * 0.14), mid = Math.max(top, H * 0.34 - bh / 2), N = 160;
  const duration = kind === 'drift' ? Math.max(24000, Math.min(38000, (W + bw) * 26)) : kind === 'moor' ? 9000 : 28000;
  const rest = [Math.max(8, W - bw - 18), top + 14]; // chỗ neo ở góc phải
  const at = t => {
    if (kind === 'drift') {
      const x = lerp(-bw, W, t);
      return [rtl ? W - bw - x : x, mid + Math.sin(t * Math.PI * 5) * Math.min(46, H * 0.07)];
    }
    if (kind === 'moor') {
      const u = smooth(t);
      return [lerp(W * 0.3, rest[0], u) + Math.sin(t * Math.PI * 2) * W * 0.05 * (1 - t), lerp(H + 10, rest[1], u)];
    }
    const cx = W * (rtl ? 0.66 : 0.34) - bw / 2;
    if (t < 0.3) { const u = smooth(t / 0.3); return [cx + Math.sin(u * Math.PI * 2) * 22, lerp(-bh - 10, mid, u)]; }
    if (t < 0.74) { const u = (t - 0.3) / 0.44; return [cx + Math.sin(u * Math.PI * 4) * 10, mid + Math.sin(u * Math.PI * 6) * 9]; }
    const u = (t - 0.74) / 0.26, v = u * u;
    return [cx + (rtl ? -1 : 1) * v * W * 0.45, lerp(mid, -bh - 20, v)];
  };
  const frames = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, [x, y] = at(t), [nx] = at(Math.min(1, t + 0.005)), [px] = at(Math.max(0, t - 0.005));
    const tilt = Math.max(-7, Math.min(7, (nx - px) / Math.max(1, W) * 260)); // nghiêng nhẹ theo hướng trôi
    return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)` };
  });
  return { frames, duration, rest };
}

// ---------- khí cầu và nhãn nhỏ ở góc ----------
let balloon = null, chip = null, flownOn = '', timer = 0;
const waiting = () => { const t = C.todayQ(); return t.item && !t.done ? t : null; };
// khí cầu và nhãn góc chỉ để báo: đã mở thư một lần trong ngày thì thôi, câu trả lời làm sau trong mục Cipher
const pending = () => { const t = waiting(); return t && !C.opened(t.date) ? t : null; };
function clear() { balloon?.remove(); balloon = null; chip?.remove(); chip = null; }
function showChip() {
  if (chip || !pending()) return;
  chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'cph-chip'; chip.dataset.cipher = ''; chip.title = 'Cipher: câu hỏi hôm nay đang chờ';
  chip.setAttribute('aria-label', chip.title); chip.innerHTML = balloonSvg();
  document.body.append(chip);
}
export function fly(kind = pathOf(vnDate()), t = pending()) {
  if (!t) return null;
  clear(); flownOn = t.date;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cph-balloon'; b.dataset.nosfx = ''; b.dataset.path = kind; b.title = 'Cipher: câu hỏi hôm nay';
  b.setAttribute('aria-label', b.title); b.innerHTML = `<span class="cph-sway">${balloonSvg()}</span>`;
  document.body.append(b); balloon = b;
  b.onclick = () => {
    if (b.classList.contains('pop')) return;
    const go = () => { if (balloon === b) { balloon = null; b.remove(); } openCipher(); };
    if (off()) { go(); return; }
    b.getAnimations().forEach(a => a.pause()); b.classList.add('pop'); sfx.fx('cap_open');
    setTimeout(go, 420);
  };
  const bw = b.offsetWidth || 42, bh = b.offsetHeight || 67, f = flight(kind, innerWidth, innerHeight, bw, bh, C.hash('cipher-side:' + t.date) % 2 === 1);
  const park = () => { b.style.transform = `translate(${f.rest[0]}px, ${f.rest[1]}px)`; b.classList.add('moored'); };
  sfx.fx('flyby');
  if (off()) { park(); return b; } // tắt chuyển động: khí cầu đậu yên ở góc
  const anim = b.animate(f.frames, { duration: f.duration, easing: 'linear', fill: 'both' });
  anim.onfinish = () => {
    if (kind === 'moor') { park(); anim.cancel(); return; }
    b.remove(); if (balloon === b) balloon = null; showChip(); // bay mất rồi vẫn mở được bằng nhãn ở góc
  };
  // rê chuột thì đứng chờ; đã neo rồi thì thôi (gọi pause/play lên đường bay đã hủy sẽ làm nó bay lại từ đầu)
  b.onpointerenter = e => { if (e.pointerType === 'mouse' && !b.classList.contains('moored')) anim.pause(); };
  b.onpointerleave = () => { if (!b.classList.contains('moored') && !b.classList.contains('pop')) anim.play(); };
  return b;
}
function tick() {
  clearTimeout(timer);
  const t = pending();
  if (!t) { clear(); nag(); }
  else if (flownOn !== t.date) {
    if (balloon || chip) clear(); // còn sót của hôm trước
    if (planes.busy() || document.querySelector('.pplane')) { timer = setTimeout(tick, 15000); return; }
    fly(undefined, t);
  }
  timer = setTimeout(tick, 60000);
}
// hết kho: nhắc một lần mỗi ngày (chỉ khi đã từng nhập câu)
function nag() {
  const t = C.todayQ();
  if (t.done || t.item || !C.allItems().length || planes.busy()) return;
  try { if (localStorage.getItem('cipherNag') === t.date) return; localStorage.setItem('cipherNag', t.date); } catch { return; }
  toast('🎈 Cipher đã hết câu hỏi. Vào Cài đặt → Nhập câu Cipher để thêm.', 6000);
}

// ---------- màn câu hỏi ----------
let dlg = null;
function dialog() {
  if (dlg?.open) return dlg;
  dlg = document.createElement('dialog'); dlg.className = 'cph-dlg'; document.body.append(dlg); dlg.showModal();
  const d = dlg;
  d.addEventListener('close', () => { d.remove(); if (dlg === d) dlg = null; if (!balloon) showChip(); });
  return d;
}
const head = (title, sub = '', back = false) => `<div class="cph-hd">${back ? '<button type="button" class="btn" data-back aria-label="Quay lại">←</button>' : ''}<b>${title}</b>${sub ? `<span class="gt">${sub}</span>` : ''}<span class="grow"></span><button type="button" class="btn" data-x aria-label="Đóng">✕</button></div>`;
const archiveBtn = () => { const n = C.closed().length; return `<button type="button" class="btn" data-archive><span>📁 Hồ sơ đã đóng</span> <b class="gt">${n}</b></button>`; };
// ans: {pick, ok} khi đã trả lời (chỉ xem); chưa có thì cho chọn
function sheet(item, ans) {
  const opts = options(item).map((o, i) => {
    if (!ans) return `<label class="cph-opt"><input type="${item.t === 'multi' ? 'checkbox' : 'radio'}" name="cph" value="${i}"><span class="gt">${mark(item, i)}${esc(o)}</span></label>`;
    const right = item.a.includes(i), mine = ans.pick.includes(i);
    return `<div class="cph-opt${right ? ' right' : mine ? ' wrong' : ''}"><i>${right ? '✓' : mine ? '✗' : ''}</i><span class="gt">${mark(item, i)}${esc(o)}</span>${mine ? '<em>Bạn chọn</em>' : ''}</div>`;
  }).join('');
  return `<div class="cph-type">${TYPE[item.t]}</div>
    ${item.p ? `<div class="cph-passage gt">${esc(item.p)}</div>` : ''}
    <div class="cph-q gt">${esc(item.q)}</div>
    <div class="cph-opts">${opts}</div>
    ${ans ? `<div class="cph-exp"><b>Giải thích</b><div class="gt">${item.e ? esc(item.e) : '—'}</div></div>` : ''}`;
}
const verdict = (ok, reward) => `<div class="cph-verdict ${ok ? 'ok' : 'no'}"><b>${ok ? '✓ Bạn đã trả lời đúng' : '✗ Bạn đã trả lời sai'}</b>${reward ? `<span class="cph-got">${reward.kind === 'ap' ? ap.icon() : ''}<span>${rewardText(reward)}</span></span>` : ''}</div>`;

function todayView() {
  const d = dialog(), t = C.todayQ();
  chip?.remove(); chip = null;
  const wrap = (body, sub) => { d.innerHTML = `<article class="cph-card">${head('Cipher', sub)}<div class="cph-bd">${body}</div><div class="cph-ft">${archiveBtn()}</div></article>`; };
  if (!t.item && !t.done) {
    wrap('<div class="cph-empty">' + balloonSvg('cph-mini') + '<p>Kho câu hỏi đang trống.</p><p class="dim">Vào Cài đặt → Nhập câu Cipher để thêm câu mới.</p></div>');
    return;
  }
  if (t.done) {
    wrap(t.item ? verdict(t.done.ok, t.done.ok ? C.rewardOf(t.date) : null) + sheet(t.item, t.done) + '<p class="dim">Mai sẽ có câu mới.</p>'
      : '<p>Bạn đã trả lời câu hôm nay. Mai sẽ có câu mới.</p>', dmy(t.date));
    return;
  }
  C.markOpen(t.date, t.item.id);
  wrap(`<div class="cph-prize"><span>Phần thưởng nếu đúng</span><b class="gt">?</b></div>${sheet(t.item)}<button type="button" class="btn primary cph-send" data-send="${t.date}|${t.item.id}" disabled>Trả lời</button>`, dmy(t.date));
}
function archiveView() {
  const d = dialog(), list = C.closed();
  d.innerHTML = `<article class="cph-card">${head('📁 Hồ sơ đã đóng', '', true)}<div class="cph-bd">${list.length
    ? list.map(x => `<button type="button" class="cph-row ${x.ok ? 'ok' : 'no'}" data-case="${x.q}"><i>${x.ok ? '✓' : '✗'}</i><span class="gt">${esc(x.item.q)}</span><small class="gt">${dmy(x.date)}</small></button>`).join('')
    : '<p class="cph-empty">Chưa có hồ sơ nào.</p>'}</div></article>`;
}
function caseView(id) {
  const d = dialog(), x = C.closed().find(c => c.q === id);
  if (!x) { archiveView(); return; }
  d.innerHTML = `<article class="cph-card">${head('Chi tiết hồ sơ', dmy(x.date), true).replace('data-back', 'data-archive')}<div class="cph-bd">${verdict(x.ok)}${sheet(x.item, x)}</div>
    <div class="cph-ft"><button type="button" class="btn danger" data-del="${x.q}">🗑 Xóa hồ sơ</button></div></article>`;
}
export function openCipher() {
  balloon?.remove(); balloon = null;
  const d = dialog();
  todayView();
  d.onchange = () => { const b = d.querySelector('[data-send]'); if (b) b.disabled = !d.querySelector('.cph-opts input:checked'); };
  d.onclick = async e => {
    const hit = s => e.target.closest(s);
    if (e.target === d || hit('[data-x]')) { d.close(); return; }
    if (hit('[data-archive]')) { archiveView(); return; }
    if (hit('[data-back]')) { todayView(); return; }
    if (hit('[data-case]')) { caseView(hit('[data-case]').dataset.case); return; }
    if (hit('[data-del]')) { const id = hit('[data-del]').dataset.del; if (await ask('Xóa hồ sơ này? Câu hỏi sẽ không quay lại nữa.')) { C.remove(id); archiveView(); } return; }
    const send = hit('[data-send]');
    if (send) {
      const [date, id] = send.dataset.send.split('|'), pick = [...d.querySelectorAll('.cph-opts input:checked')].map(i => +i.value);
      if (!pick.length) return;
      const res = C.answer(date, id, pick);
      if (!res) toast('Lượt này đã khép lại'); else { sfx.fx(res.ok ? 'reward' : 'bad'); clear(); }
      todayView(); d.querySelector('.cph-bd').scrollTop = 0;
      bus.emit('cipher');
    }
  };
}

// nút trên trang Nhiệm vụ: luôn vào được câu hôm nay, kể cả khi khí cầu đã bay đi
export function buttonHtml() {
  return `<button type="button" class="cph-btn" data-cipher title="Cipher: câu hỏi suy luận hằng ngày">${balloonSvg('cph-ico')}<span class="mb-name gt">Cipher</span>${waiting() ? '<b class="cph-dot gt">?</b>' : ''}</button>`;
}

// ---------- nhập câu (Cài đặt) ----------
let draft = '', preview = null;
function answersText(x) { return x.a.map(i => (x.t === 'tfng' ? C.TFNG[i] : 'ABCDEFGH'[i])).join(', '); }
function previewHtml() {
  const rows = preview.items.map((x, i) => {
    const dup = preview.dupes[i];
    return `<div class="cph-pv${dup ? ' dup' : ''}"><label><input type="checkbox" data-pick="${i}"${preview.on[i] ? ' checked' : ''}><span class="gt">${esc(x.q)}</span></label>
      <details><summary>${dup ? (dup.inBank ? '⚠ Trùng với câu đã có' : '⚠ Trùng trong đợt dán') : 'Xem câu'}</summary>
      <div class="cph-cmp">${[[dup ? 'Câu mới' : '', x], ...(dup ? [['Câu kia', dup.item]] : [])].map(([name, y]) => `<div>${name ? `<b>${name}</b>` : ''}
        <div class="gt">${esc([y.p, y.q, ...y.o.map((o, k) => mark(y, k) + o)].filter(Boolean).join('\n'))}</div><div><span>Đáp án:</span> <span class="gt">${answersText(y)}</span></div></div>`).join('')}</div></details></div>`;
  }).join('');
  const bad = preview.bad.map(b => `<li><span class="gt">#${b.n} ${esc(b.head)}</span>: <span>${b.why}</span></li>`).join('');
  const n = preview.on.filter(Boolean).length;
  return `${bad ? `<div class="cph-bad"><b>Các khối chưa đọc được (chưa thêm):</b><ul>${bad}</ul></div>` : ''}${rows}
    <div class="row">${preview.dupes.some(Boolean) ? '<button type="button" class="btn" data-nodup>Bỏ tích câu trùng</button>' : ''}<button type="button" class="btn" data-cancel>Hủy</button>
    <button type="button" class="btn primary" data-confirm${n ? '' : ' disabled'}>＋ Thêm ${n} câu đã chọn</button></div>`;
}
export function panel(el) {
  if (!el) return;
  const draw = () => {
    el.innerHTML = `<div class="ml-imp"><div class="dim">Chép prompt, đưa cho AI, rồi dán kết quả vào đây. Mỗi ngày Cipher lấy ngẫu nhiên một câu trong kho.</div>
      <div><span>Còn ${C.pool().length} câu trong kho</span></div>
      ${preview ? previewHtml() : `<textarea data-d rows="7" placeholder="===CÂU===">${esc(draft)}</textarea>
      <div class="row"><button type="button" class="btn" data-prompt>📤 Chép prompt</button><button type="button" class="btn primary" data-add>＋ Thêm vào</button><button type="button" class="btn" data-open>📁 Hồ sơ đã đóng</button></div>`}</div>`;
  };
  const commit = items => { C.add(items); sfx.fx('page'); toast(`Đã thêm ${items.length} câu vào kho`); if (!preview?.bad.length) draft = ''; preview = null; draw(); tick(); };
  el.oninput = e => {
    if (e.target.matches('[data-d]')) draft = e.target.value;
    if (e.target.matches('[data-pick]')) {
      preview.on[+e.target.dataset.pick] = e.target.checked;
      const b = el.querySelector('[data-confirm]'), n = preview.on.filter(Boolean).length;
      b.textContent = `＋ Thêm ${n} câu đã chọn`; b.disabled = !n;
    }
  };
  el.onclick = async e => {
    const hit = s => e.target.closest(s);
    if (hit('[data-prompt]')) {
      try { await navigator.clipboard.writeText(C.PROMPT); toast('Đã chép prompt'); }
      catch { draft = C.PROMPT; draw(); el.querySelector('[data-d]').select(); toast('Hãy chép đoạn đang được bôi đen'); }
    } else if (hit('[data-add]')) {
      const { items, bad } = C.parse(draft);
      if (!items.length && !bad.length) { toast('Chưa đọc được câu nào: kiểm tra dòng ===CÂU===, “Câu hỏi:” và “Đáp án:”', 4500); return; }
      const dupes = C.findDupes(items);
      preview = { items, bad, dupes, on: items.map(() => true) };
      if (!bad.length && !dupes.some(Boolean)) commit(items); else draw();
    } else if (hit('[data-nodup]')) { preview.on = preview.on.map((v, i) => v && !preview.dupes[i]); draw(); }
    else if (hit('[data-cancel]')) { preview = null; draw(); }
    else if (hit('[data-confirm]')) commit(preview.items.filter((x, i) => preview.on[i]));
    else if (hit('[data-open]')) { openCipher(); archiveView(); }
  };
  draw();
  bus.on('store', c => { if ((c === 'cipher' || c === '*') && !preview && !el.contains(document.activeElement)) draw(); });
}

export function init() {
  document.addEventListener('click', e => { if (e.target.closest('[data-cipher]')) openCipher(); });
  panel(document.getElementById('cipherImport'));
  bus.on('store', c => { if (c === 'cipher' || c === '*') { if (!pending()) clear(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clearTimeout(timer); timer = setTimeout(tick, 4000); } });
  timer = setTimeout(tick, 12000 + Math.random() * 18000);
}
