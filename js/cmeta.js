// Thông tin chung của mọi “vật chứa”: khóa học, màu, biểu tượng, ghim lên đầu.
// kind: 'folders' (thư mục bài học) · 'wfolders' (chuyên mục Thế giới) · 'deck' (thư mục thẻ)
//       'vcat' (mục lớn Kho từ vựng) · 'vgrp' (nhóm Kho, id = pairKey) · 'hwl' (cấp Viết chữ)
// Khóa học = một thư mục bài học cấp cao nhất. Thư mục bài học thuộc khóa học của gốc cây; các vật chứa khác chọn khóa học (không bắt buộc).
// Lưu: thư mục / chuyên mục lưu thẳng trong tài liệu; thư mục thẻ trong prefs/decks (c = khóa học); còn lại trong prefs/cmeta.
import * as store from './store.js';
import * as tree from './tree.js';
import * as wp from './wplace.js';
import { esc } from './util.js';
import { pix } from './pixicons.js';
import { COLORS, colorOf, vars as fvars } from './foldercolor.js';

const PREF = 'cmeta';
const metaAll = () => store.get('prefs', PREF)?.m || {};
const mkey = (kind, lang, id) => kind + ':' + lang + ':' + id;
const deckAll = () => store.get('prefs', 'decks')?.d || {};
const DOC = { folders: 1, wfolders: 1 };

export function get(kind, id, lang) {
  if (DOC[kind]) { const d = store.get(kind, id); return d && !d.deleted ? d : {}; }
  if (kind === 'deck') { const d = deckAll()[id]; return d ? { ...d, course: d.c || '' } : {}; }
  return metaAll()[mkey(kind, lang, id)] || {};
}
export function set(kind, id, lang, patch) {
  if (DOC[kind]) { if (store.get(kind, id)) store.put(kind, id, patch); return; }
  if (kind === 'deck') {
    const all = deckAll(); if (!all[id]) return;
    const p = { ...patch }; if ('course' in p) { p.c = p.course; delete p.course; }
    store.put('prefs', 'decks', { d: { ...all, [id]: { ...all[id], ...p, ut: Date.now() } } }); return;
  }
  const k = mkey(kind, lang, id), all = metaAll();
  store.put('prefs', PREF, { m: { ...all, [k]: { ...all[k], ...patch, ut: Date.now() } } }); // ut: lúc sửa mục này, để khi gộp hai máy thì mục sửa sau thắng
}
// đổi tên mục lớn / nhóm / cấp: mang theo màu, biểu tượng, khóa học, ghim
export function rename(kind, lang, from, to) {
  if (DOC[kind] || kind === 'deck' || from === to) return;
  const all = metaAll(), a = all[mkey(kind, lang, from)]; if (!a) return;
  // tên cũ: không xóa hẳn mà để trống các trường (kèm thời điểm), để máy khác chưa đồng bộ không làm tên cũ hiện lại màu / khóa
  const blank = Object.fromEntries(Object.keys(a).map(f => [f, typeof a[f] === 'number' ? 0 : typeof a[f] === 'boolean' ? false : ''])), now = Date.now();
  const m = { ...all, [mkey(kind, lang, to)]: { ...a, ...all[mkey(kind, lang, to)], ut: now }, [mkey(kind, lang, from)]: { ...blank, ut: now } };
  store.put('prefs', PREF, { m });
}

// ---------- khóa học ----------
const live = f => f && !f.deleted;
export const courses = lang => tree.childrenOf('', lang);
export const courseName = id => (live(store.get('folders', id)) ? store.get('folders', id).name : '');
export function courseOf(kind, id, lang) {
  if (!id) return '';
  if (kind === 'folders') { // gốc của cây thư mục
    const m = new Map(tree.allFolders(lang).map(f => [f.id, f])); let f = m.get(id), g = 0;
    while (f && f.parent && m.has(f.parent) && f.parent !== f.id && g++ < 30) f = m.get(f.parent);
    return f ? f.id : '';
  }
  let c = get(kind, id, lang).course || '';
  if (!c && kind === 'deck') { const p = deckAll()[id]?.p; if (p) c = deckAll()[p]?.c || ''; } // nhóm con theo thư mục thẻ cha
  if (!c && kind === 'vgrp') c = get('vcat', decodeURIComponent(String(id).split('/')[0] || ''), lang).course || ''; // nhóm theo mục lớn
  const f = c && store.get('folders', c);
  return live(f) && (f.lang || 'zh') === lang ? c : '';
}
// bộ lọc khóa học dùng chung cho mọi màn (nhớ theo ngôn ngữ, chỉ trong máy)
const FK = l => 'crs:' + l;
export function filter(lang) { const v = localStorage.getItem(FK(lang)) || ''; return v && courses(lang).some(c => c.id === v) ? v : ''; }
export const setFilter = (lang, v) => { try { localStorage.setItem(FK(lang), v || ''); } catch { /* bộ nhớ đầy: bỏ qua */ } };
export const pass = (kind, id, lang) => { const f = filter(lang); return !f || courseOf(kind, id, lang) === f; };
export function bar(lang) {
  const cs = courses(lang); if (!cs.length) return '';
  const f = filter(lang);
  return `<label class="dim crs-bar">🎓 Khóa học<select class="crs-sel"><option value="">Tất cả khóa học</option>${cs.map(c => `<option class="cal-u" value="${esc(c.id)}" ${c.id === f ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><button type="button" class="btn crs-go" title="Xem mọi thứ của khóa học theo từng bài: thư mục, từ, thẻ, chữ viết">🗺 Cả khóa</button></label>`;
}
export function wireBar(root, lang, redraw) {
  root.querySelectorAll('.crs-sel').forEach(s => { s.onchange = () => { setFilter(lang, s.value); redraw(); }; });
  root.querySelectorAll('.crs-go').forEach(b => { b.onclick = e => { e.preventDefault(); import('./courses.js').then(m => m.openCourse(lang, filter(lang))); }; });
}

// ---------- ghim, biểu tượng, màu ----------
export const pinned = (kind, id, lang) => !!get(kind, id, lang).pin;
// xếp tên (mục lớn, nhóm, cấp): mục ghim lên đầu, giữ thứ tự cũ cho phần còn lại
export const pinSort = (kind, lang, key = x => x) => (a, b) => pinned(kind, key(b), lang) - pinned(kind, key(a), lang);
export const ICONS = ['folder', 'cabinet', 'cardindex', 'paperroll', 'bookmark', 'ladder', 'star', 'heart', 'gem', 'bulb', 'trophy', 'sparkle'];
const DEF = { folders: 'folder', wfolders: 'paperroll', deck: 'cardindex', vcat: 'cabinet', vgrp: 'bookmark', hwl: 'ladder' };
export const iconName = (kind, id, lang) => { const i = get(kind, id, lang).icon; return ICONS.includes(i) ? i : DEF[kind]; };
// biến màu: thư mục / chuyên mục luôn có màu (tự chia theo mã); vật chứa khác chỉ có màu khi đã chọn
export function colorVars(kind, id, lang) { const m = get(kind, id, lang); return DOC[kind] || m.color ? fvars(id, m) : ''; }
// biểu tượng có màu; thư mục vàng thì đổi sắc bằng bộ lọc, biểu tượng khác thì đặt trên nền màu nhạt
export function icon(kind, id, lang) {
  const n = iconName(kind, id, lang), v = colorVars(kind, id, lang), pin = pinned(kind, id, lang) ? '<span class="cm-pin">📌</span>' : '';
  return (n === 'folder' ? `<span class="fclr fcl-ic" style="${v}">${pix(n)}</span>` : `<span class="cm-ic ${v ? 'cm-bg' : ''}" style="${v}">${pix(n)}</span>`) + pin;
}

// ---------- hộp sửa: màu, biểu tượng, khóa học, ghim ----------
const TITLE = { folders: 'Thư mục', wfolders: 'Chuyên mục', deck: 'Thư mục thẻ', vcat: 'Mục lớn', vgrp: 'Nhóm', hwl: 'Cấp' };
export function edit(kind, id, lang, done, { name = '' } = {}) {
  const d = document.createElement('dialog'), canCourse = !['folders', 'vgrp'].includes(kind);
  d.className = 'fcl-dlg cm-dlg';
  const draw = () => {
    const m = get(kind, id, lang), cur = DOC[kind] || m.color ? colorOf(id, m).k : '', ic = iconName(kind, id, lang), cs = courses(lang), c = get(kind, id, lang).course || '';
    d.innerHTML = `<div class="hd"><span class="grow">🎨 <span>${TITLE[kind]}</span>${name ? ` <b class="gt">${esc(name)}</b>` : ''}</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd form">
        <div class="dim">Màu</div><div class="fcl-grid">${DOC[kind] ? '' : `<button type="button" class="fcl${cur ? '' : ' on'}" data-c="" style="--fc:transparent;--fi:#8b8fa8"><i></i><span>Không màu</span></button>`}${COLORS.map(x => `<button type="button" class="fcl${x.k === cur ? ' on' : ''}" data-c="${x.k}" style="--fc:${x.bg};--fi:${x.ink}" title="${esc(x.name)}"><i></i><span>${x.name}</span></button>`).join('')}</div>
        <div class="dim">Biểu tượng</div><div class="cm-icons">${ICONS.map(n => `<button type="button" class="cm-icb${n === ic ? ' on' : ''}" data-i="${n}">${pix(n)}</button>`).join('')}</div>
        ${canCourse ? `<label class="dim">🎓 Thuộc khóa học<select id="cmCourse"><option value="">Không thuộc khóa học nào</option>${cs.map(x => `<option class="cal-u" value="${esc(x.id)}" ${x.id === c ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
          ${cs.length ? '' : '<div class="dim">Chưa có khóa học: mỗi thư mục bài học ở cấp ngoài cùng (Thư viện → Bài học) là một khóa học.</div>'}` : kind === 'folders' ? '<div class="dim">Thư mục ở cấp ngoài cùng là một khóa học: Kho từ vựng, thư mục thẻ, chuyên mục và cấp Viết chữ có thể chọn thuộc khóa học này.</div>' : ''}
        <label class="row cm-pinrow"><input type="checkbox" id="cmPin" ${m.pin ? 'checked' : ''}> <span>📌 Ghim lên đầu danh sách</span></label>
        <div class="row"><button class="btn primary" data-x>✔ Xong</button></div>
      </div>`;
    const sel = d.querySelector('#cmCourse'); if (sel) sel.onchange = () => set(kind, id, lang, { course: sel.value });
    d.querySelector('#cmPin').onchange = e => set(kind, id, lang, { pin: e.target.checked });
  };
  draw();
  document.body.appendChild(d);
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-c],[data-i]');
    if (b?.dataset.c != null) { set(kind, id, lang, { color: b.dataset.c }); draw(); }
    else if (b?.dataset.i) { set(kind, id, lang, { icon: b.dataset.i }); draw(); }
    else if (e.target === d || e.target.closest('[data-x]')) d.close();
  });
  d.addEventListener('close', () => { d.remove(); done?.(); }, { once: true });
  d.showModal();
}

// ---------- gợi ý tên đồng nhất ----------
// Quy ước cho cả app: cấp ngoài = KHÓA (ví dụ “HSK1”): mục lớn Kho, thư mục thẻ, cấp Viết chữ.
//                    cấp trong = BÀI (ví dụ “Bài 1”): nhóm Kho, nhóm con thẻ, chương Viết chữ, thư mục con ở Thư viện.
// Cùng tên ở mọi nơi thì màn Khóa học ghép được chúng vào đúng một bài.
const uniq = a => [...new Set(a.map(x => String(x || '').trim()).filter(Boolean))];
// khóa so bài: không phân biệt dấu, hoa / thường; “Bài 1”, “Bai 01”, “Lesson 1”, “Unit 1”, “第1课” (không nhận “B1”: dễ nhầm cấp độ B1, B2) đều là “bai 1”
export function lessonKey(name) {
  const s = String(name || '').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
  // phần tên phía sau số bài không tính: “Bài 1: Chào hỏi”, “Bài 1 – Gia đình”, “Lesson 1 Greetings” cũng là bài 1 (“Bài 1.5” thì không)
  const m = /^(?:bai|lesson|unit|lec|lecture)\s*[.:#-]?\s*0*(\d+)(?:\s*[:\-–—|,(]\s*.*|\.\s+.*|\s+\D.*)?$/.exec(s) || /^第\s*0*(\d+)\s*[课課](?:.*)$/.exec(s);
  return m ? 'bai ' + m[1] : s;
}
const uniqLesson = a => { const seen = new Set(); return uniq(a).filter(x => { const k = lessonKey(x); if (seen.has(k)) return false; seen.add(k); return true; }); }; // mỗi bài một tên (tên gặp trước được giữ)
const nat = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
export function names(lang, level) {
  const lg = x => (x.lang || x.l || 'zh') === lang, ws = wp.views(store.list('wwords').filter(lg)), hw = store.list('hwwords').filter(lg);
  const dk = Object.values(store.get('prefs', 'decks')?.d || {}).filter(x => !x.del && x.l === lang), top = courses(lang);
  if (level === 'top') return uniq([...top.map(c => c.name), ...ws.map(w => w.cat), ...dk.filter(x => !x.p).map(x => x.n), ...hw.map(h => h.level)]).slice(0, 60);
  const f = filter(lang), lessons = (f ? [f] : top.map(c => c.id)).flatMap(id => tree.childrenOf(id, lang).map(x => x.name));
  const rest = uniq([...ws.map(w => w.group), ...dk.filter(x => x.p).map(x => x.n), ...hw.map(h => h.chapter)]).sort(nat);
  const all = uniqLesson([...lessons, ...rest]), m = all.map(s => /^(.*?)(\d+)\s*$/.exec(s)).filter(Boolean);
  const best = m.sort((a, b) => b[2] - a[2])[0], next = best ? best[1] + (+best[2] + 1) : 'Bài 1'; // “Bài 7” → gợi ý “Bài 8”
  return uniqLesson([next, ...all]).slice(0, 60);
}
const HINT = { top: 'Đặt theo tên khóa (ví dụ HSK1), giống nhau ở mục lớn Kho, thư mục thẻ và cấp Viết chữ.', sub: 'Đặt theo tên bài trong Thư viện (ví dụ Bài 1), giống nhau ở nhóm Kho, nhóm con thẻ và chương Viết chữ.' };
export const datalist = (id, lang, level, extra = []) => `<datalist id="${id}">${uniq([...extra, ...names(lang, level)]).map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
// hộp đặt tên có gợi ý (thay cho prompt): trả về Promise tên đã gõ, '' khi hủy
export function askName(title, { lang, level = 'top', value = '' } = {}) {
  return new Promise(res => {
    const d = document.createElement('dialog'), sug = names(lang, level).slice(0, 10);
    d.className = 'fcl-dlg dup-dlg';
    d.innerHTML = `<div class="hd"><span class="grow">${esc(title)}</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd form"><input id="anName" type="text" maxlength="60" list="anList" value="${esc(value)}">${datalist('anList', lang, level)}
        ${sug.length ? `<div class="dim">Gợi ý (chạm để chọn):</div><div class="row an-sug">${sug.map(s => `<button type="button" class="btn" data-s="${esc(s)}"><span class="gt">${esc(s)}</span></button>`).join('')}</div>` : ''}
        <div class="dim">💡 ${HINT[level] || ''}</div>
        <div class="row"><button class="btn primary" data-ok>✔ Tạo</button><button class="btn" data-x>Hủy</button></div></div>`;
    document.body.appendChild(d); d.showModal();
    const inp = d.querySelector('#anName'); inp.focus();
    const end = v => { d.close(); d.remove(); res(String(v || '').trim()); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); end(inp.value); } });
    d.addEventListener('click', e => {
      const s = e.target.closest('[data-s]'); if (s) { inp.value = s.dataset.s; inp.focus(); return; }
      if (e.target.closest('[data-ok]')) end(inp.value); else if (e.target === d || e.target.closest('[data-x]')) end('');
    });
    d.addEventListener('cancel', e => { e.preventDefault(); end(''); });
  });
}
