// Hộp thư ở mục Nhiệm vụ: “Thư” (mỗi ngày một lá, thư hẹn giờ tự viết cho mình, lưu và đánh dấu yêu thích),
// “Bản tin” (bài bạn nhập, đọc như một tờ báo) và “Nhập bài” (dán theo cú pháp, có prompt mẫu).
// Dữ liệu đồng bộ ở collection 'mail': kind 'letter' (đã phát), 'queue' (chờ phát), 'self' (hẹn giờ), 'news'.
import { esc, uid, vnDate, addDays, toast } from './util.js';
import * as store from './store.js';
import * as sfx from './sfx.js';
import { STARTERS, CATS, LETTER_PROMPT, NEWS_PROMPT } from './mail-data.js';

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const TYPE = { story: ['📖', 'Câu chuyện'], msg: ['💌', 'Lời nhắn'], proverb: ['🪷', 'Châm ngôn'], self: ['⏳', 'Thư mình gửi'] };
const dmy = d => `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const longDate = d => `${['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][new Date(d + 'T00:00:00Z').getUTCDay()]}, ngày ${+d.slice(8)} tháng ${+d.slice(5, 7)} năm ${d.slice(0, 4)}`;
const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

// ---------- dữ liệu ----------
const all = () => store.list('mail');
export const inbox = () => {
  const today = vnDate();
  return all().filter(x => x.kind === 'letter' || (x.kind === 'self' && x.deliverOn <= today))
    .map(x => ({ ...x, date: x.kind === 'self' ? x.deliverOn : x.day }))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));
};
export const unread = () => inbox().filter(x => !x.openedAt).length;
const queued = () => { const held = new Set(all().filter(x => x.qid).map(x => x.qid)); return all().filter(x => x.kind === 'queue' && !x.usedOn && !held.has(x.id)); };
const waiting = () => all().filter(x => x.kind === 'self' && x.deliverOn > vnDate()).length;
export const newsList = () => all().filter(x => x.kind === 'news').sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));

// mỗi ngày phát đúng một lá (mã theo ngày nên nhiều máy không phát trùng). Nghỉ vài ngày không dồn thư.
export function deliver() {
  const today = vnDate(), id = 'day-' + today;
  const had = store.get('mail', id), q = queued();
  const swap = had && !had.deleted && !had.openedAt && !had.qid && q.length; // vừa nhập thư mà lá soạn sẵn hôm nay chưa mở
  if (had && !swap) return false;
  let letter;
  if (q.length) {
    const pick = q.sort((a, b) => a.id.localeCompare(b.id))[hash(today) % q.length];
    letter = { type: pick.type, from: pick.from, title: pick.title, body: pick.body, qid: pick.id };
  } else { // hết hàng đợi: lấy thư soạn sẵn, tránh lá vừa dùng gần đây
    const recent = new Set(inbox().slice(0, STARTERS.length - 1).map(x => x.title));
    const pool = STARTERS.filter(s => !recent.has(s[2])), s = (pool.length ? pool : STARTERS)[hash(today) % (pool.length || STARTERS.length)];
    letter = { type: s[0], from: s[1], title: s[2], body: s[3] };
  }
  (swap ? store.put : store.seed)('mail', id, { kind: 'letter', day: today, ...letter, created: Date.now(), openedAt: 0, fav: false, deleted: false });
  return true;
}

// ---------- đọc cú pháp nhập ----------
const TYPE_OF = t => (/truyện|chuyện|story/i.test(t) ? 'story' : /ngôn|ngữ|proverb|quote/i.test(t) ? 'proverb' : 'msg');
export function parseLetters(text) {
  return String(text).normalize('NFC').replace(/\r/g, '').split(/^\s*={2,}\s*THƯ\s*={2,}\s*$/im).slice(1).map(block => {
    const b = block.split(/^\s*={2,}\s*HẾT\s*={2,}\s*$/im)[0], at = b.search(/^\s*Nội dung\s*:/im);
    if (at < 0) return null;
    const head = b.slice(0, at), body = b.slice(at).replace(/^\s*Nội dung\s*:[ \t]*\n?/i, '').trim();
    const field = n => (head.match(new RegExp('^\\s*' + n + '\\s*:\\s*(.+)$', 'im')) || [])[1]?.trim() || '';
    return body ? { type: TYPE_OF(field('Loại')), from: field('Người gửi') || 'Lame', title: field('Tiêu đề') || body.split('\n')[0].slice(0, 40), body } : null;
  }).filter(Boolean);
}
export function parseNews(text) {
  return String(text).normalize('NFC').replace(/\r/g, '').split(/^\s*={2,}\s*BÁO\s*={2,}\s*$/im).slice(1).map(block => {
    const b = block.split(/^\s*={2,}\s*HẾT\s*={2,}\s*$/im)[0], parts = b.split(/^\s*##\s*/m);
    const head = parts.shift(), field = n => (head.match(new RegExp('^\\s*' + n + '\\s*:\\s*(.+)$', 'im')) || [])[1]?.trim() || '';
    const sections = parts.map(p => {
      const [line, ...rest] = p.split('\n'), m = line.match(/^\[([^\]]*)\]\s*(.*)$/);
      const cat = m ? m[1].trim().toLowerCase() : 'khác';
      return { cat: CATS[cat] ? cat : 'khác', title: (m ? m[2] : line).trim(), text: rest.join('\n').trim() };
    }).filter(s => s.title || s.text);
    const d = field('Ngày'), iso = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.test(d) ? d.replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, (_, a, m, y) => `${y}-${m.padStart(2, '0')}-${a.padStart(2, '0')}`) : vnDate();
    const real = !isNaN(Date.parse(iso + 'T00:00:00Z')) && new Date(iso + 'T00:00:00Z').toISOString().startsWith(iso);
    return sections.length ? { name: field('Tên báo') || 'Nhật Báo Lame', date: real ? iso : vnDate(), sections } : null;
  }).filter(Boolean);
}

// ---------- hình ----------
// hộp thư pixel: có thư mới thì cờ đỏ dựng lên
export function boxSvg(up) {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const flag = up ? r(25, 3, 2, 14, '#2d1f47') + r(27, 3, 8, 7, '#e8454d') + r(27, 3, 8, 2, '#ff8a8f') : r(25, 15, 11, 3, '#9aa0a8') + r(34, 15, 4, 7, '#9aa0a8');
  return `<svg class="mailsvg${up ? ' up' : ''}" viewBox="0 0 40 36" shape-rendering="crispEdges" aria-hidden="true">
    ${r(16, 25, 5, 11, '#6b4226')}${r(11, 34, 15, 2, '#5b3a22')}
    ${r(5, 9, 24, 17, '#2d1f47')}${r(7, 7, 20, 2, '#2d1f47')}${r(7, 9, 20, 15, '#3f8fd1')}${r(7, 9, 20, 3, '#7ec3ff')}${r(6, 11, 22, 13, '#3f8fd1')}${r(6, 11, 22, 2, '#7ec3ff')}
    ${r(10, 16, 12, 2, '#2d1f47')}${up ? r(11, 18, 10, 5, '#fff6dc') + r(11, 18, 2, 2, '#d9c9a0') + r(19, 18, 2, 2, '#d9c9a0') + r(15, 20, 2, 2, '#e8454d') : ''}
    <g class="mflag">${flag}</g></svg>`;
}
const INK = '#3a2f22';
function drawArt(cv, kind) { // tranh khắc đơn sắc kiểu báo in cho từng chuyên mục
  const g = cv.getContext('2d'), R = (x, y, w, h, c = INK) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, MID = '#8a7a62', L = '#cbbd9d';
  const circle = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const h = Math.floor(Math.sqrt(r * r - y * y)); R(cx - h, cy + y, h * 2 + 1, 1, c); } };
  g.clearRect(0, 0, 96, 56);
  for (let y = 0; y < 56; y += 3) for (let x = (y % 2) * 2; x < 96; x += 4) R(x, y, 1, 1, L); // nền chấm in
  R(2, 50, 92, 2);
  if (kind === 'city') { [[8, 30], [22, 18], [38, 36], [52, 24], [68, 12], [82, 32]].forEach(([x, y], i) => { R(x, y, 11, 50 - y, i % 2 ? MID : INK); for (let k = y + 3; k < 46; k += 5) { R(x + 2, k, 2, 2, L); R(x + 7, k, 2, 2, L); } }); }
  else if (kind === 'globe') { circle(48, 26, 22, INK); circle(48, 26, 20, L); R(34, 14, 14, 9, MID); R(46, 28, 16, 11, MID); R(28, 30, 8, 6, MID); for (const y of [16, 26, 36]) R(28, y, 40, 1); R(48, 6, 1, 40); }
  else if (kind === 'chart') { [[14, 36], [30, 28], [46, 32], [62, 18], [78, 8]].forEach(([x, y]) => R(x, y, 10, 50 - y, MID)); for (let i = 0; i < 70; i++) R(14 + i, 40 - Math.round(i * 0.5) + (i % 14 < 7 ? 0 : 3), 2, 2); R(82, 6, 8, 2); R(88, 6, 2, 8); }
  else if (kind === 'flask') { R(40, 6, 16, 4); R(44, 10, 8, 14); for (let i = 0; i < 22; i++) R(44 - i, 24 + i, 8 + i * 2, 1, i > 9 ? MID : L); R(22, 46, 52, 4); for (const [x, y] of [[46, 34], [54, 40], [38, 42], [50, 16]]) R(x, y, 3, 3); }
  else if (kind === 'screen') { R(20, 8, 56, 32); R(24, 12, 48, 24, L); for (let i = 0; i < 4; i++) R(28, 15 + i * 5, 14 + (i * 11) % 22, 2, MID); R(44, 40, 8, 6); R(32, 46, 32, 3); }
  else if (kind === 'temple') { for (let i = 0; i < 3; i++) { const y = 8 + i * 12; R(30 - i * 6, y + 4, 36 + i * 12, 3); R(34 - i * 6, y + 1, 28 + i * 12, 3, MID); R(36 - i * 4, y + 7, 24 + i * 8, 6, L); R(40 - i * 4, y + 7, 3, 6); R(53 + i * 4, y + 7, 3, 6); } R(46, 4, 4, 5); }
  else if (kind === 'ball') { circle(48, 28, 20, INK); circle(48, 28, 18, L); R(43, 23, 11, 10); R(46, 10, 5, 6); R(30, 24, 6, 7); R(60, 24, 6, 7); R(38, 40, 6, 5); R(55, 40, 6, 5); }
  else if (kind === 'book') { R(16, 14, 31, 34); R(49, 14, 31, 34); R(19, 17, 26, 28, L); R(51, 17, 26, 28, L); for (let i = 0; i < 5; i++) { R(22, 21 + i * 5, 20, 1); R(54, 21 + i * 5, 20, 1); } R(47, 12, 2, 38, MID); }
  else if (kind === 'heart') { circle(38, 22, 11, INK); circle(58, 22, 11, INK); for (let i = 0; i < 20; i++) R(28 + i, 26 + i, 41 - i * 2, 1); R(26, 28, 14, 2, L); R(40, 22, 3, 14, L); R(43, 30, 3, 10, L); R(46, 28, 24, 2, L); }
  else if (kind === 'plane') { // thân ngang, cánh và đuôi xuôi về sau
    R(18, 27, 56, 7); R(74, 28, 5, 5); R(79, 29, 3, 3); for (let x = 62; x < 72; x += 4) R(x, 29, 2, 2, L);
    for (let i = 0; i < 18; i++) { R(48 - i, 26 - i, 13 - Math.floor(i / 3), 1, MID); R(48 - i, 34 + Math.min(i, 14), 13 - Math.floor(i / 3), 1, MID); }
    for (let i = 0; i < 11; i++) R(24 - i, 27 - i, 7, 1); for (let i = 0; i < 4; i++) R(3 + i * 4, 30, 2, 2);
  }
  else if (kind === 'music') { R(28, 12, 4, 30); R(62, 6, 4, 30); R(32, 10, 30, 5, MID); circle(24, 42, 7, INK); circle(58, 36, 7, INK); for (const [x, y] of [[78, 14], [12, 18], [82, 36]]) { R(x, y - 3, 1, 7); R(x - 3, y, 7, 1); } }
  else if (kind === 'tree') { R(45, 30, 7, 20); circle(48, 20, 15, INK); circle(36, 26, 9, MID); circle(60, 26, 9, MID); for (const [x, y] of [[44, 14], [54, 22], [36, 24], [60, 28]]) R(x, y, 3, 3, L); R(20, 46, 4, 4, MID); R(70, 44, 3, 6, MID); }
  else if (kind === 'house') { for (let i = 0; i < 18; i++) R(48 - i * 2, 8 + i, 1 + i * 4, 1); R(20, 26, 57, 24, MID); R(42, 34, 13, 16); R(26, 31, 10, 9, L); R(61, 31, 10, 9, L); R(64, 8, 6, 12); }
  else { circle(48, 20, 14, INK); circle(48, 20, 6, L); for (let i = 0; i < 16; i++) R(41 + i / 2, 32 + i, 15 - i, 1); }
}

// ---------- hoạt cảnh mở thư ----------
function dialog(cls) {
  const d = document.createElement('dialog'); d.className = 'mail-dlg ' + cls; document.body.append(d); d.showModal();
  d.addEventListener('close', () => d.remove(), { once: true });
  return d;
}
function letterView(d, id) {
  const x = inbox().find(l => l.id === id);
  if (!x) { d.close(); return; }
  const [icon, label] = TYPE[x.kind === 'self' ? 'self' : x.type] || TYPE.msg;
  d.className = 'mail-dlg read';
  d.innerHTML = `<article class="ml-paper">
      <div class="ml-meta"><span>${icon} <span>${label}</span></span><span class="gt">${dmy(x.date)}</span></div>
      <h3 class="gt">${esc(x.title)}</h3>
      <div class="ml-body gt">${esc(x.body)}</div>
      <div class="ml-sign gt">— ${esc(x.kind === 'self' ? 'Chính bạn, ' + dmy(vnDate(x.created)) : x.from)}</div>
      <div class="ml-acts"><button type="button" class="btn" data-fav>${x.fav ? '★ Đã thích' : '☆ Yêu thích'}</button><button type="button" class="btn" data-del>🗑 Xóa</button><button type="button" class="btn primary" data-x>Đóng</button></div>
    </article>`;
  d.onclick = e => {
    if (e.target === d || e.target.closest('[data-x]')) d.close();
    else if (e.target.closest('[data-fav]')) { store.put('mail', id, { fav: !store.get('mail', id).fav }); sfx.fx('chime'); letterView(d, id); }
    else if (e.target.closest('[data-del]') && confirm('Chuyển lá thư này vào Thùng rác?')) { store.del('mail', id); d.close(); }
  };
}
// from: khung hộp thư trên màn hình (phong bì bay ra từ đó)
export function openLetter(id, from) {
  const x = inbox().find(l => l.id === id);
  if (!x) return;
  const first = !x.openedAt;
  if (first) store.put('mail', id, { openedAt: Date.now() });
  if (first && x.qid && store.get('mail', x.qid)) store.put('mail', x.qid, { usedOn: x.day });
  const d = dialog(first && !off() ? 'anim' : 'read');
  if (!first || off()) { sfx.fx('page'); letterView(d, id); return; }
  d.innerHTML = `<div class="ml-stage"><div class="ml-env">
      <div class="ml-back"></div><div class="ml-sheet"><i></i><i></i><i></i><i></i></div><div class="ml-front"></div><div class="ml-flap"></div>
      <div class="ml-seal"><i class="a"></i><i class="b"></i></div></div></div>`;
  const q = s => d.querySelector(s), env = q('.ml-env'), timers = [], wait = (ms, f) => timers.push(setTimeout(f, ms));
  let done = false;
  const finish = skipped => { if (done) return; done = true; timers.forEach(clearTimeout); if (skipped) sfx.fx('page'); letterView(d, id); };
  d.onclick = () => finish(true); // chạm là bỏ qua hoạt cảnh
  d.addEventListener('close', () => timers.forEach(clearTimeout), { once: true });
  const r = env.getBoundingClientRect();
  const dx = from ? from.left + from.width / 2 - (r.left + r.width / 2) : 0, dy = from ? from.top + from.height / 2 - (r.top + r.height / 2) : 260;
  sfx.fx('toss');
  env.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(-35deg)`, opacity: 0 }, { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 90}px) scale(.7) rotate(14deg)`, opacity: 1, offset: 0.55 }, { transform: 'translate(0, 8px) scale(1.06) rotate(-4deg)', offset: 0.84 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,.1,.3,1)' });
  wait(900, () => { q('.ml-seal').animate([0, -9, 9, -7, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 280 }); });
  wait(1190, () => { // xé niêm phong
    sfx.fx('cap_open');
    q('.ml-seal .a').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-46px, 38px) rotate(-120deg)', opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
    q('.ml-seal .b').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(50px, 46px) rotate(140deg)', opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
  });
  wait(1450, () => q('.ml-flap').animate([{ transform: 'rotateX(0)', zIndex: 4 }, { transform: 'rotateX(90deg)', zIndex: 4, offset: 0.5 }, { transform: 'rotateX(180deg)', zIndex: 1 }], { duration: 440, easing: 'ease-in-out', fill: 'forwards' }));
  wait(1900, () => { sfx.fx('page'); q('.ml-sheet').animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-130px) scale(1)', offset: 0.55 }, { transform: 'translateY(-60px) scale(1.08, 2.4)' }], { duration: 760, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); wait(300, () => { for (const s of ['.ml-front', '.ml-back', '.ml-flap']) q(s).animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(120px)' + (s === '.ml-flap' ? ' rotateX(180deg)' : '') }], { duration: 440, fill: 'forwards' }); }); });
  wait(2720, () => finish(false));
}

// ---------- tờ báo ----------
export function openNews(id) {
  const x = store.get('mail', id);
  if (!x || x.deleted) return;
  if (!x.readAt) store.put('mail', id, { readAt: Date.now() });
  const d = dialog('paper');
  const sec = (s, i) => `<section class="np-sec${i === 0 ? ' lead' : ''}">
      <div class="np-cat"><span>${CATS[s.cat].icon}</span> <span class="gt">${s.cat}</span></div>
      <h3 class="gt">${esc(s.title)}</h3>
      <canvas class="np-art" width="96" height="56" data-art="${CATS[s.cat].art}" aria-hidden="true"></canvas>
      <div class="np-text gt">${s.text.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
    </section>`;
  d.innerHTML = `<article class="np">
      <div class="np-top"><span class="gt">${esc(longDate(x.date))}</span><button type="button" class="btn" data-x aria-label="Đóng">✕</button></div>
      <h1 class="gt">${esc(x.name)}</h1>
      <div class="np-rule"><span class="gt">${dmy(x.date)}</span><span class="gt">${x.sections.map(s => CATS[s.cat].icon).join(' ')}</span><span>${x.sections.length} mục</span></div>
      <div class="np-cols" style="--cols:${Math.max(1, Math.min(3, x.sections.length - 1))}">${x.sections.map(sec).join('')}</div>
      <div class="ml-acts"><button type="button" class="btn" data-fav>${x.fav ? '★ Đã thích' : '☆ Yêu thích'}</button><button type="button" class="btn" data-del>🗑 Xóa</button><button type="button" class="btn primary" data-x>Đóng</button></div>
    </article>`;
  d.querySelectorAll('canvas[data-art]').forEach(cv => drawArt(cv, cv.dataset.art));
  d.onclick = e => {
    if (e.target === d || e.target.closest('[data-x]')) d.close();
    else if (e.target.closest('[data-fav]')) { const f = !store.get('mail', id).fav; store.put('mail', id, { fav: f }); sfx.fx('chime'); e.target.closest('[data-fav]').textContent = f ? '★ Đã thích' : '☆ Yêu thích'; }
    else if (e.target.closest('[data-del]') && confirm('Chuyển tờ báo này vào Thùng rác?')) { store.del('mail', id); d.close(); }
  };
  if (off()) return;
  // “số mới đây!”: tờ báo xoay vút tới rồi đập xuống bàn
  sfx.fx('toss');
  const paper = d.querySelector('.np');
  paper.animate([{ transform: 'scale(.05) rotate(-900deg)', opacity: 0 }, { transform: 'scale(.7) rotate(-180deg)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.05) rotate(5deg)', offset: 0.84 }, { transform: 'scale(.99) rotate(-1deg)', offset: 0.93 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.25,.1,.3,1)' });
  const slap = setTimeout(() => sfx.fx('page'), 700);
  d.addEventListener('close', () => clearTimeout(slap), { once: true });
}

// ---------- ba mục trong Hộp thư ----------
let favOnly = false, writing = false;
const draft = { title: '', body: '', after: '30', letters: '', news: '' };

function lettersHtml() {
  const list = inbox().filter(x => !favOnly || x.fav);
  const row = x => {
    const [icon] = TYPE[x.kind === 'self' ? 'self' : x.type] || TYPE.msg;
    return `<button type="button" class="ml-row${x.openedAt ? '' : ' new'}" data-letter="${x.id}">
      <span class="ml-ico">${x.openedAt ? icon : '✉️'}</span>
      <span class="ml-info"><b class="gt">${x.openedAt ? esc(x.title) : 'Thư chưa mở'}</b><small><span class="gt">${esc(x.kind === 'self' ? 'Bạn' : x.from)}</span> · <span class="gt">${dmy(x.date)}</span></small></span>
      <span class="ml-star">${x.fav ? '★' : ''}</span></button>`;
  };
  const form = writing ? `<div class="ml-form">
      <input data-d="title" placeholder="Tiêu đề" value="${esc(draft.title)}">
      <textarea data-d="body" rows="5" placeholder="Bạn muốn nhắn gì cho mình sau này?">${esc(draft.body)}</textarea>
      <div class="row"><label>Gửi sau <select data-d="after">${[['1', '1 ngày'], ['7', '1 tuần'], ['30', '1 tháng'], ['90', '3 tháng'], ['180', '6 tháng'], ['365', '1 năm']].map(([v, n]) => `<option value="${v}"${draft.after === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <button type="button" class="btn primary" data-send>📮 Hẹn gửi</button><button type="button" class="btn" data-cancel>Hủy</button></div></div>` : '';
  const w = waiting(), q = queued().length;
  return `<div class="row ml-bar"><button type="button" class="btn primary" data-write>✍️ Viết cho tương lai</button>
      <button type="button" class="btn${favOnly ? ' primary' : ''}" data-favonly>★ Yêu thích</button></div>${form}
    <div class="dim ml-note">${w ? `<span>⏳ ${w} lá hẹn giờ đang trên đường.</span> ` : ''}<span>📥 ${q} lá chờ phát trong hàng đợi.</span></div>
    <div class="ml-list">${list.length ? list.map(row).join('') : `<div class="ml-empty">${favOnly ? 'Chưa có lá nào được đánh dấu yêu thích.' : 'Hộp thư đang trống.'}</div>`}</div>`;
}
function newsHtml() {
  const list = newsList();
  return list.length ? `<div class="np-grid">${list.map(x => `<button type="button" class="np-card${x.readAt ? '' : ' new'}" data-news="${x.id}">
      <b class="gt">${esc(x.name)}</b><small class="gt">${dmy(x.date)}</small>
      <span class="np-line gt">${esc(x.sections[0].title)}</span>
      <span class="np-icons gt">${x.sections.map(s => CATS[s.cat].icon).slice(0, 6).join(' ')}${x.fav ? ' ★' : ''}</span></button>`).join('')}</div>`
    : '<div class="ml-empty">Chưa có tờ báo nào. Dán số đầu tiên ở Cài đặt → Nhập bài Mail.</div>';
}
function importHtml() {
  const block = (k, title, help, ph) => `<section class="ml-imp"><h4>${title}</h4><div class="dim">${help}</div>
      <textarea data-d="${k}" rows="7" placeholder="${ph}">${esc(draft[k])}</textarea>
      <div class="row"><button type="button" class="btn" data-prompt="${k}">📋 Chép prompt</button><button type="button" class="btn primary" data-add="${k}">＋ Thêm vào</button></div></section>`;
  return block('letters', '✉️ Nhập thư', 'Chép prompt, đưa cho AI, rồi dán kết quả vào đây. Thư vào hàng đợi và được phát mỗi ngày một lá.', '===THƯ===')
    + block('news', '📰 Nhập bản tin', 'Chép prompt, dán nội dung của bạn vào cuối prompt, đưa cho AI, rồi dán kết quả vào đây.', '===BÁO===')
    + '<div class="ml-say" role="status"></div>';
}

function say(el, msg, ms = 3000) {
  const s = el.querySelector('.ml-say');
  if (!s) { toast(msg, ms); return; }
  s.textContent = msg; clearTimeout(say.t); say.t = setTimeout(() => { s.textContent = ''; }, ms + 1500);
}
async function copy(el, text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement('textarea'); t.value = text; el.append(t); t.select(); document.execCommand('copy'); t.remove(); }
  say(el, 'Đã chép prompt');
}
// vẽ một mục vào khung el; bản nháp giữ trong bộ nhớ nên trang vẽ lại không mất chữ đang gõ
export function panel(el, tab) {
  if (!el) return;
  const draw = () => { el.innerHTML = tab === 'ml-news' ? newsHtml() : tab === 'ml-import' ? importHtml() : lettersHtml(); };
  el.oninput = e => { const k = e.target.dataset.d; if (k) draft[k] = e.target.value; };
  el.onclick = e => {
    const hit = s => e.target.closest(s);
    if (hit('[data-letter]')) { openLetter(hit('[data-letter]').dataset.letter, hit('[data-letter]').getBoundingClientRect()); draw(); return; }
    if (hit('[data-news]')) { openNews(hit('[data-news]').dataset.news); return; }
    if (hit('[data-write]')) { writing = !writing; draw(); return; }
    if (hit('[data-cancel]')) { writing = false; draw(); return; }
    if (hit('[data-favonly]')) { favOnly = !favOnly; draw(); return; }
    if (hit('[data-send]')) {
      if (!draft.body.trim()) { toast('Hãy viết vài dòng đã'); return; }
      const on = addDays(vnDate(), +draft.after || 30);
      store.put('mail', 'self-' + uid(), { kind: 'self', title: draft.title.trim() || 'Gửi mình của sau này', body: draft.body.trim(), from: 'Bạn', created: Date.now(), deliverOn: on, openedAt: 0, fav: false, deleted: false });
      draft.title = draft.body = ''; writing = false; sfx.fx('toss'); toast(`📮 Thư sẽ tới ngày ${dmy(on)}`, 3500); draw(); return;
    }
    if (hit('[data-prompt]')) { copy(el, hit('[data-prompt]').dataset.prompt === 'news' ? NEWS_PROMPT : LETTER_PROMPT); return; }
    if (hit('[data-add]')) {
      const k = hit('[data-add]').dataset.add, items = k === 'news' ? parseNews(draft.news) : parseLetters(draft.letters);
      if (!items.length) { say(el, k === 'news' ? 'Chưa đọc được tờ báo nào: kiểm tra dòng ===BÁO=== và ##[chuyên mục]' : 'Chưa đọc được lá nào: kiểm tra dòng ===THƯ=== và “Nội dung:”', 4500); return; }
      items.forEach((it, i) => store.put('mail', (k === 'news' ? 'news-' : 'q-') + uid() + i, { kind: k === 'news' ? 'news' : 'queue', ...it, created: Date.now() + i, deleted: false, ...(k === 'news' ? { readAt: 0, fav: false } : { usedOn: '' }) }));
      draft[k] = ''; sfx.fx('page'); draw(); say(el, k === 'news' ? `Đã thêm ${items.length} tờ báo` : `Đã thêm ${items.length} lá vào hàng đợi`);
    }
  };
  draw();
}

// khung nhập bài nằm trong Cài đặt
export function init() { panel(document.getElementById('mailImport'), 'ml-import'); }
