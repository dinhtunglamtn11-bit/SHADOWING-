// Hộp thư ở mục Nhiệm vụ: “Thư” (mỗi ngày một lá, thư hẹn giờ tự viết cho mình, lưu và đánh dấu yêu thích),
// “Bản tin” (bài bạn nhập, đọc như một tờ báo) và “Nhập bài” (dán theo cú pháp, có prompt mẫu).
// Dữ liệu đồng bộ ở collection 'mail': kind 'letter' (đã phát), 'queue' (chờ phát), 'self' (hẹn giờ), 'news'.
import { esc, uid, vnDate, addDays, toast, bus } from './util.js';
import * as store from './store.js';
import * as sfx from './sfx.js';
import { STARTERS, CATS, LETTER_TYPES, LETTER_PROMPT, newsPrompt } from './mail-data.js';
import { drawArt, catIcon } from './mail-art.js';
import { ask } from './ask.js';
import * as ap from './ap.js';

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
// bộ giấy của lá thư: thư tự hẹn dùng giấy riêng, loại lạ thì coi như lời nhắn
const styleOf = x => LETTER_TYPES[x.kind === 'self' ? 'self' : x.type] || LETTER_TYPES.msg;
function dress(el, st) { // gắn màu và họa tiết cho tờ thư hoặc phong bì
  const v = { paper: st.paper, ink: st.ink, band: st.band, line: st.line, tile: st.tile, 'env-back': st.env[0], 'env-front': st.env[1], 'env-flap': st.env[2], seal: st.seal[0], 'seal-d': st.seal[1] };
  for (const k in v) el.style.setProperty('--' + k, v[k]);
}
const dmy = d => `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const longDate = d => `${['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][new Date(d + 'T00:00:00Z').getUTCDay()]}, ngày ${+d.slice(8)} tháng ${+d.slice(5, 7)} năm ${d.slice(0, 4)}`;
const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

// ---------- dữ liệu ----------
const all = () => store.list('mail');
export const inbox = () => {
  const today = vnDate();
  return all().filter(x => x.kind === 'letter' || (x.kind === 'self' && x.deliverOn <= today))
    .map(x => ({ ...x, from: x.from === 'Cụ Mèo' ? 'Cụ Rùa' : x.from, date: x.kind === 'self' ? x.deliverOn : x.day })) // Cụ Mèo đã đổi tên thành Cụ Rùa, áp cả cho thư cũ
    .map(x => (x.from === 'Mèo mướp' && x.title === 'Meo' ? { ...x, title: STARTERS.find(s => s[2] === 'Nhắc nhỏ')[2], body: STARTERS.find(s => s[2] === 'Nhắc nhỏ')[3] } : x)) // bản cũ có chữ “meo meo”
    .sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));
};
export const unread = () => inbox().filter(x => !x.openedAt).length;
const queued = () => { const held = new Set(all().filter(x => x.qid).map(x => x.qid)); return all().filter(x => x.kind === 'queue' && !x.usedOn && !held.has(x.id)); };
const waiting = () => all().filter(x => x.kind === 'self' && x.deliverOn > vnDate()).length;
// báo nhập hôm nay thì từ ngày mai mới đọc được; cùng một ngày: báo sáng đứng trước báo tối
const edRank = x => (x.edition === 'sáng' ? 0 : x.edition === 'tối' ? 1 : 2);
export const weekendName = date => ['Chủ Nhật', '', '', '', '', '', 'Thứ Bảy'][new Date(date + 'T00:00:00Z').getUTCDay()] || '';
// báo sáng: mặt trời, giấy ấm; báo tối: trăng sao, giấy xanh; thứ Bảy, Chủ Nhật thêm họa tiết ấn bản cuối tuần
const edClass = x => (x.edition === 'sáng' ? ' np-sang' : x.edition === 'tối' ? ' np-toi' : '') + (weekendName(x.date) ? ' np-wk' : '') + (weekendName(x.date) === 'Chủ Nhật' ? ' np-cn' : '');
const newsAll = () => all().filter(x => x.kind === 'news');
export const newsList = () => newsAll().filter(x => x.date <= vnDate()).sort((a, b) => b.date.localeCompare(a.date) || edRank(a) - edRank(b) || (b.created || 0) - (a.created || 0));
const newsWaiting = () => newsAll().filter(x => x.date > vnDate()).length;
// ngày phát hành sớm nhất là ngày mai; chưa ghi buổi thì xếp sáng trước, tối sau
export function schedule(list, have, today = vnDate()) {
  const next = addDays(today, 1), taken = have.map(x => `${x.date}|${x.edition || ''}`);
  return list.map(x => {
    const date = x.date > next ? x.date : next, edition = x.edition || (taken.includes(`${date}|sáng`) ? 'tối' : 'sáng');
    taken.push(`${date}|${edition}`);
    return { ...x, date, edition };
  });
}
export const PAY = 50, PAY_DAY = 100, MIN_QS = 3; // đúng hết một tờ (ít nhất 3 câu): 50 xu, mỗi ngày tối đa 100
export const questionsOf = x => (x.sections || []).flatMap(s => s.qs || []);
// ans: 'T' | 'F' | 'N' theo thứ tự câu; paidToday: xu báo đã nhận hôm nay
export function gradeNews(qs, ans, paidToday = 0) {
  const right = qs.filter((q, i) => ans[i] === q.a).length, all = qs.length > 0 && right === qs.length;
  return { right, total: qs.length, coins: all && qs.length >= MIN_QS && paidToday + PAY <= PAY_DAY ? PAY : 0 };
}
const ANS = { t: 'T', true: 'T', 'đúng': 'T', f: 'F', false: 'F', sai: 'F', n: 'N', ng: 'N', 'not given': 'N', notgiven: 'N', 'không có': 'N', 'không đề cập': 'N' };
export const ANS_NAME = { T: 'TRUE', F: 'FALSE', N: 'NOT GIVEN' };
// dòng “? câu khẳng định | TRUE | giải thích” là câu hỏi; dòng viết sai đáp án thì giữ nguyên trong bài để còn nhìn thấy
export function splitQuestions(text) {
  const qs = [], rest = [];
  for (const line of String(text).split('\n')) {
    const m = line.match(/^\s*[?？]\s*(?:\d+\s*[.)]\s*)?([^|｜]+)[|｜]\s*([^|｜]+?)\s*(?:[|｜]\s*(.*))?$/);
    const a = m && ANS[m[2].trim().toLowerCase().replace(/^[*_\s]+|[*_.\s]+$/g, '').replace(/\s+/g, ' ')];
    if (a) qs.push({ s: m[1].trim(), a, why: (m[3] || '').trim() });
    else if (!/^\s*(\?{3}|câu hỏi\s*:?)\s*$/i.test(line)) rest.push(line);
  }
  return { qs, text: rest.join('\n').trim() };
}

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
const KINDS = [[/chúc|wish/i, 'wish'], [/động viên|cổ vũ|encourag/i, 'cheer'], [/bài học|mẹo|lesson|tip/i, 'lesson'], [/suy ngẫm|suy nghĩ|câu hỏi|reflect/i, 'think'], [/thơ|poem/i, 'poem'], [/truyện|chuyện|story/i, 'story'], [/ngôn|ngữ|proverb|quote/i, 'proverb']];
const TYPE_OF = t => (KINDS.find(([re]) => re.test(t)) || [0, 'msg'])[1];
export function parseLetters(text) {
  const chunks = String(text).normalize('NFC').replace(/\r/g, '').replace(/^\s*```.*$/gm, '')
    .split(/^\s*={2,}\s*(?:THƯ|HẾT)\s*={2,}\s*$/im)
    .flatMap(c => ((c.match(/^\s*Nội dung\s*:/gim) || []).length > 1 ? c.split(/(?=^[ \t]*Loại\s*:)/im) : [c]));
  return chunks.map(b => {
    const at = b.search(/^\s*Nội dung\s*:/im);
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
      const body = splitQuestions(rest.join('\n'));
      return { cat: CATS[cat] ? cat : 'khác', title: (m ? m[2] : line).trim(), text: body.text, ...(body.qs.length ? { qs: body.qs } : {}) };
    }).filter(s => s.title || s.text);
    const ed = field('Buổi').toLowerCase(), edition = /sáng|morning/.test(ed) ? 'sáng' : /tối|evening|night/.test(ed) ? 'tối' : '';
    const d = field('Ngày'), iso = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.test(d) ? d.replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, (_, a, m, y) => `${y}-${m.padStart(2, '0')}-${a.padStart(2, '0')}`) : vnDate();
    const real = !isNaN(Date.parse(iso + 'T00:00:00Z')) && new Date(iso + 'T00:00:00Z').toISOString().startsWith(iso);
    return sections.length ? { name: field('Tên báo') || 'Nhật Báo Lame', date: real ? iso : vnDate(), ...(edition ? { edition } : {}), sections } : null;
  }).filter(Boolean);
}

// dán nhiều khối cùng ngày cùng buổi thì gộp các mục vào một tờ; khác buổi thì là hai tờ
export function oneNews(list) {
  const by = new Map();
  for (const x of list) { const k = `${x.date}|${x.edition || ''}`, o = by.get(k); if (o) o.sections = [...o.sections, ...x.sections]; else by.set(k, { ...x }); }
  return [...by.values()];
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

// ---------- hoạt cảnh mở thư ----------
function dialog(cls) {
  const d = document.createElement('dialog'); d.className = 'mail-dlg ' + cls; document.body.append(d); d.showModal();
  d.addEventListener('close', () => d.remove(), { once: true });
  return d;
}
function letterView(d, id) {
  const x = inbox().find(l => l.id === id);
  if (!x) { d.close(); return; }
  const st = styleOf(x);
  d.className = 'mail-dlg read';
  const gday = x.kind === 'letter' && ap.mailGift(x.date) ? x.date : '', got = gday && ap.claimed('m@' + gday);
  const gift = !gday ? '' : got ? `<div class="ml-gift">${ap.icon()} <span>Đã nhận quà kèm thư:</span> <b>+${got} AP</b></div>`
    : gday !== vnDate() ? '' : ap.studiedToday() ? `<div class="ml-gift">${ap.icon()} <button type="button" class="btn primary" data-gift>Nhận quà AP</button></div>`
      : `<div class="ml-gift">${ap.icon()} <span>Thư này có quà AP. Học xong hôm nay rồi mở lại để nhận.</span></div>`;
  d.innerHTML = `<article class="ml-paper">
      <div class="ml-meta"><span>${st.icon} <span>${st.name}</span></span><span class="gt">${dmy(x.date)}</span></div>
      <h3 class="gt">${esc(x.title)}</h3>
      <div class="ml-body gt">${esc(x.body)}</div>
      <div class="ml-sign gt">— ${esc(x.kind === 'self' ? 'Chính bạn, ' + dmy(vnDate(x.created)) : x.from)}</div>
      ${gift}
      <div class="ml-acts"><button type="button" class="btn" data-fav>${x.fav ? '★ Đã thích' : '☆ Yêu thích'}</button><button type="button" class="btn" data-del>🗑 Xóa</button><button type="button" class="btn primary" data-x>Đóng</button></div>
    </article>`;
  dress(d.querySelector('.ml-paper'), st);
  d.onclick = async e => {
    if (e.target === d || e.target.closest('[data-x]')) d.close();
    else if (e.target.closest('[data-gift]')) { if (ap.claimMail(gday)) sfx.fx('chime'); letterView(d, id); }
    else if (e.target.closest('[data-fav]')) { store.put('mail', id, { fav: !store.get('mail', id).fav }); sfx.fx('chime'); letterView(d, id); }
    else if (e.target.closest('[data-del]') && await ask('Chuyển lá thư này vào Thùng rác?')) { store.del('mail', id); d.close(); }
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
  dress(d.querySelector('.ml-env'), styleOf(x)); // phong bì cùng màu với giấy bên trong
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
  const seen = {}, arts = x.sections.map(s => { const a = CATS[s.cat].art, n = (seen[s.cat] = (seen[s.cat] ?? -1) + 1); return a[(hash(id + s.cat) + n) % a.length]; });
  const d = dialog('paper');
  const qs = questionsOf(x), KEY = 'news:ans:' + id;
  let ans = x.done ? [...(x.ans || [])] : []; const open = new Set();
  if (!x.done) try { ans = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { /* bỏ qua */ }
  let at = 0;
  const qHtml = (q, k) => {
    const done = !!store.get('mail', id).done, pick = ans[k], ok = pick === q.a, show = open.has(k);
    return `<div class="np-q${done ? (ok ? ' ok' : ' bad') : ''}${show ? ' open' : ''}" data-qbox="${k}">
      <button type="button" class="np-qs" data-q="${k}" aria-expanded="${show}"><i>${k + 1}</i><span class="gt">${esc(q.s)}</span>${pick ? `<b class="gt">${ANS_NAME[pick]}</b>` : ''}</button>
      <div class="np-qo" ${show ? '' : 'hidden'}>${Object.entries(ANS_NAME).map(([v, n]) => `<button type="button" class="np-o${pick === v ? ' on' : ''}${done && q.a === v ? ' key' : ''}" data-a="${v}" data-k="${k}" ${done ? 'disabled' : ''}><span class="gt">${n}</span></button>`).join('')}
        ${done ? `<p class="np-why"><span>${ok ? '✓ Đúng' : `✗ Đáp án: ${ANS_NAME[q.a]}`}</span>${q.why ? ` · <span class="gt">${esc(q.why)}</span>` : ''}</p>` : ''}</div></div>`;
  };
  const secQs = s => (s.qs?.length ? `<div class="np-quiz"><div class="np-qh gt">Question${s.qs.length > 1 ? 's' : ''} ${at + 1}${s.qs.length > 1 ? `–${at + s.qs.length}` : ''}</div>${s.qs.map(q => qHtml(q, at++)).join('')}</div>` : '');
  const footHtml = () => {
    const y = store.get('mail', id);
    if (!qs.length) return '';
    if (!y.done) return '<button type="button" class="btn primary" data-done>✔ Đọc xong</button>';
    return `<p class="np-score"><b>Đúng ${y.right}/${qs.length} câu</b>${y.coins ? ` · +${y.coins} 🪙` : y.right === qs.length ? (qs.length < MIN_QS ? ` · tờ dưới ${MIN_QS} câu không tính xu` : ' · hôm nay đã nhận đủ xu báo') : ' · đúng hết cả tờ mới được xu'}</p>`;
  };
  const sec = (s, i) => `<section class="np-sec${i === 0 ? ' lead' : ''}">
      <div class="np-cat">${catIcon(s.cat)}<span class="gt">${s.cat}</span></div>
      <h3 class="gt">${esc(s.title)}</h3>
      <canvas class="np-art" width="96" height="56" data-art="${arts[i]}" aria-hidden="true"></canvas>
      <div class="np-text gt">${s.text.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
      ${secQs(s)}
    </section>`;
  d.innerHTML = `<article class="np${edClass(x)}">
      <div class="np-top"><span class="gt">${esc(longDate(x.date))}${x.edition ? ` · Báo ${x.edition}` : ''}</span><button type="button" class="btn" data-x aria-label="Đóng">✕</button></div>
      ${weekendName(x.date) ? `<div class="np-wkend"><span class="gt">Ấn bản ${weekendName(x.date)}</span></div>` : ''}
      <h1 class="gt">${esc(x.name)}</h1>
      <div class="np-rule"><span class="gt">${dmy(x.date)}</span><span class="np-index">${x.sections.map(s => catIcon(s.cat)).join('')}</span><span>${x.sections.length} mục</span></div>
      <div class="np-cols" style="--cols:${Math.max(1, Math.min(3, x.sections.length - 1))}">${x.sections.map(sec).join('')}</div>
      <div class="np-foot">${footHtml()}</div>
      <div class="ml-acts"><button type="button" class="btn" data-fav>${x.fav ? '★ Đã thích' : '☆ Yêu thích'}</button><button type="button" class="btn" data-del>🗑 Xóa</button><button type="button" class="btn primary" data-x>Đóng</button></div>
    </article>`;
  d.querySelectorAll('canvas[data-art]').forEach(cv => drawArt(cv, cv.dataset.art));
  const redrawQ = k => { const box = d.querySelector(`[data-qbox="${k}"]`); box.outerHTML = qHtml(qs[k], k); };
  const finishRead = () => {
    if (store.get('mail', id).done) return;
    const miss = qs.findIndex((q, k) => !ans[k]);
    if (miss >= 0) { toast(`Còn ${qs.length - qs.filter((q, k) => ans[k]).length} câu chưa chọn`); open.add(miss); redrawQ(miss); d.querySelector(`[data-qbox="${miss}"]`).scrollIntoView({ block: 'center' }); return; }
    const today = vnDate(), paid = [...newsAll(), ...store.listDeleted('mail')].filter(n => n.coinDay === today).reduce((a, n) => a + (n.coins || 0), 0), g = gradeNews(qs, ans, paid);
    store.put('mail', id, { done: Date.now(), ans: [...ans], right: g.right, coins: g.coins, ...(g.coins ? { coinDay: today } : {}) });
    try { localStorage.removeItem(KEY); } catch { /* bỏ qua */ }
    if (g.coins) { bus.emit('newscoins', g.coins); sfx.fx('chime'); toast(`📰 Đúng hết! +${g.coins} 🪙`, 3500); } else sfx.fx('page');
    qs.forEach((q, k) => { open.add(k); redrawQ(k); });
    d.querySelector('.np-foot').innerHTML = footHtml();
  };
  d.onclick = async e => {
    const qb = e.target.closest('[data-q]'), ab = e.target.closest('[data-a]');
    if (e.target === d || e.target.closest('[data-x]')) d.close();
    else if (qb) { const k = +qb.dataset.q; open.has(k) ? open.delete(k) : open.add(k); redrawQ(k); }
    else if (ab) { const k = +ab.dataset.k; ans[k] = ab.dataset.a; try { localStorage.setItem(KEY, JSON.stringify(ans)); } catch { /* bỏ qua */ } redrawQ(k); sfx.fx('page'); }
    else if (e.target.closest('[data-done]')) finishRead();
    else if (e.target.closest('[data-fav]')) { const f = !store.get('mail', id).fav; store.put('mail', id, { fav: f }); sfx.fx('chime'); e.target.closest('[data-fav]').textContent = f ? '★ Đã thích' : '☆ Yêu thích'; }
    else if (e.target.closest('[data-del]') && await ask('Chuyển tờ báo này vào Thùng rác?')) { store.del('mail', id); d.close(); }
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
    const st = styleOf(x);
    return `<button type="button" class="ml-row${x.openedAt ? '' : ' new'}" data-letter="${x.id}" style="--band:${st.band};--paper:${st.paper}">
      <span class="ml-ico">${x.openedAt ? st.icon : '✉️'}</span>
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
  const list = newsList(), w = newsWaiting();
  const note = w ? `<div class="dim ml-note">🗞 ${w} tờ đang in, ngày mai đọc được.</div>` : '';
  return note + (list.length ? `<div class="np-grid">${list.map(x => `<button type="button" class="np-card${edClass(x)}${x.readAt ? '' : ' new'}" data-news="${x.id}">
      <b class="gt">${esc(x.name)}</b><small class="gt">${dmy(x.date)}${x.edition ? ` · ${x.edition}` : ''}${x.done ? ` · ✓ ${x.right}/${questionsOf(x).length}` : ''}</small>
      <span class="np-line gt">${esc(x.sections[0].title)}</span>
      <span class="np-icons">${x.sections.slice(0, 6).map(s => catIcon(s.cat)).join('')}${x.fav ? '<b class="gt">★</b>' : ''}</span></button>`).join('')}</div>`
    : `<div class="ml-empty">${w ? 'Chưa có tờ nào tới ngày đọc.' : 'Chưa có tờ báo nào. Dán số đầu tiên ở Cài đặt → Nhập bài Mail.'}</div>`);
}
function importHtml() {
  const block = (k, title, help, ph) => `<section class="ml-imp"><h4>${title}</h4><div class="dim">${help}</div>
      <textarea data-d="${k}" rows="7" placeholder="${ph}">${esc(draft[k])}</textarea>
      <div class="row">${k === 'news' ? '<button type="button" class="btn" data-prompt="news" data-ed="sáng">📤 Prompt báo sáng</button><button type="button" class="btn" data-prompt="news" data-ed="tối">📤 Prompt báo tối</button>' : `<button type="button" class="btn" data-prompt="${k}">📤 Chép prompt</button>`}<button type="button" class="btn primary" data-add="${k}">＋ Thêm vào</button></div></section>`;
  return block('letters', '✉️ Nhập thư', 'Chép prompt, đưa cho AI, rồi dán kết quả vào đây. Thư vào hàng đợi và được phát mỗi ngày một lá.', '===THƯ===')
    + block('news', '📰 Nhập bản tin', 'Chép prompt của buổi cần làm, dán nội dung vào cuối prompt, đưa cho AI, rồi dán kết quả vào đây. Báo nhập hôm nay thì ngày mai mới đọc được.', '===BÁO===')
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
    if (hit('[data-prompt]')) { copy(el, hit('[data-prompt]').dataset.prompt === 'news' ? newsPrompt(addDays(vnDate(), 1), hit('[data-prompt]').dataset.ed) : LETTER_PROMPT); return; }
    if (hit('[data-add]')) {
      const k = hit('[data-add]').dataset.add, items = k === 'news' ? schedule(oneNews(parseNews(draft.news)), newsAll()) : parseLetters(draft.letters);
      if (!items.length) { say(el, k === 'news' ? 'Chưa đọc được tờ báo nào: kiểm tra dòng ===BÁO=== và ##[chuyên mục]' : 'Chưa đọc được lá nào: kiểm tra dòng ===THƯ=== và “Nội dung:”', 4500); return; }
      items.forEach((it, i) => store.put('mail', (k === 'news' ? 'news-' : 'q-') + uid() + i, { kind: k === 'news' ? 'news' : 'queue', ...it, created: Date.now() + i, deleted: false, ...(k === 'news' ? { readAt: 0, fav: false } : { usedOn: '' }) }));
      draft[k] = ''; sfx.fx('page'); draw(); say(el, k === 'news' ? `Đã thêm ${items.length} tờ báo (${items.reduce((n, x) => n + questionsOf(x).length, 0)} câu hỏi), đọc được từ ngày ${dmy(items[0].date)}` : `Đã thêm ${items.length} lá vào hàng đợi`);
    }
  };
  draw();
}

// khung nhập bài nằm trong Cài đặt
export function init() { panel(document.getElementById('mailImport'), 'ml-import'); }
