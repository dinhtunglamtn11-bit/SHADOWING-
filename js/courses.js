// Màn “Khóa học”: mọi thứ của một khóa (thư mục bài học ngoài cùng, ví dụ HSK1) xếp theo từng bài.
// Ghép theo TÊN: thư mục con “Bài 1” ở Thư viện, nhóm “Bài 1” trong Kho, nhóm con thẻ “Bài 1”, chương “Bài 1” ở Viết chữ
// được coi là cùng một bài. Tên có tiền tố tên khóa (“HSK1 – Bài 1”) cũng ghép được.
// Kèm bảng “Gán khóa học” để gán khóa cho nhiều mục lớn / thư mục thẻ / cấp / chuyên mục một lần.
// Chỉ nạp khi mở (nút 🗺 Cả khóa ở ô chọn khóa học, hoặc Cài đặt → Dữ liệu → 🎓 Gán khóa học).
import { esc, toast, getLang } from './util.js';
import * as store from './store.js';
import * as tree from './tree.js';
import * as decks from './decks.js';
import * as cards from './cards.js';
import * as cm from './cmeta.js';
import * as wp from './wplace.js';

const lgOf = x => x.lang || 'zh';
const low = s => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
const nat = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
// tên bài: bỏ tiền tố tên khóa (“HSK1 – Bài 1” → “Bài 1”), giữ chữ hoa / thường; đúng bằng tên khóa → ''
// tên bắt đầu bằng tên khóa, ngay sau đó không còn chữ / số (“HSK1 – Bài 1” có, “HSK10” thì không thuộc “HSK1”)
const hasPre = (s, c) => { s = low(s); c = low(c); return !!c && s.startsWith(c) && !/[\p{L}\p{N}]/u.test(s.charAt(c.length)); };
function lname(name, cname) {
  let s = String(name || '').replace(/\s+/g, ' ').trim(); const c = String(cname || '').replace(/\s+/g, ' ').trim();
  if (hasPre(s, c)) s = s.slice(c.length).replace(/^[\s\-–—›>:/|·.,_]+/, '');
  return s;
}
// khóa để ghép bài: “HSK1 – Bài 1” trong khóa HSK1 → “bai 1”; '' = thuộc cả khóa, chưa chia bài.
// Không phân biệt dấu và hoa / thường; “Bài 1”, “Bai 01”, “Lesson 1”, “Unit 1”, “第1课” (không nhận “B1”: dễ nhầm cấp độ B1, B2) đều là bài 1.
const unsign = s => cm.lessonKey(s); // bỏ dấu, chữ thường (và chuẩn hóa tên bài)
const lkey = (name, cname) => cm.lessonKey(lname(name, cname));

function gather(lang, crs) {
  const cname = cm.courseName(crs), L = new Map(); let ord = 0;
  const row = (k, name) => { if (!L.has(k)) L.set(k, { k, name: k ? lname(name, cname) : '', ord: 1e6, folder: '', items: 0, sets: 0, tests: 0, kho: new Map(), deck: new Map(), hw: new Map(), cards: new Map(), weak: 0 }); return L.get(k); };
  const putCards = (r, list) => { for (const c of list) r.cards.set(c.id, c); return list.length; }; // thẻ của bài (để tính tiến độ, không đếm trùng)
  const add = (m, key, val, n = 1) => { const x = m.get(key) || { ...val, n: 0 }; x.n += n; m.set(key, x); };
  // 1. thư mục con của khóa ở Thư viện
  const items = store.list('items').filter(x => lgOf(x) === lang), sets = store.list('sets'), tests = store.list('tests');
  const cnt = (ids, list) => list.filter(x => ids.has(x.folder)).length;
  for (const f of tree.childrenOf(crs, lang)) {
    const r = row(lkey(f.name, cname), f.name), ids = new Set(tree.subtreeIds(f.id, lang));
    r.ord = Math.min(r.ord, ord++); r.folder = r.folder || f.id; r.name = r.name || f.name;
    r.items += cnt(ids, items); r.sets += cnt(ids, sets); r.tests += cnt(ids, tests);
  }
  const root = row('', ''); root.folder = crs; root.items += items.filter(x => x.folder === crs).length; root.sets += sets.filter(x => x.folder === crs).length; root.tests += tests.filter(x => x.folder === crs).length;
  // 2. Kho từ vựng: mục lớn thuộc khóa; mục lớn trùng tên khóa thì chia bài theo nhóm
  for (const w of wp.views(store.list('wwords'))) { // từ ở nhiều chỗ: có mặt ở mọi mục / nhóm (bài) của nó
    if (lgOf(w) !== lang || !w.cat || cm.courseOf('vcat', w.cat, lang) !== crs) continue;
    const ck = lkey(w.cat, cname), g = ck ? '' : (w.group || ''), k = ck || lkey(g, cname);
    const r = row(k, ck ? w.cat : g); add(r.kho, w.cat + '\u0001' + g, { cat: w.cat, group: g, label: g ? `${w.cat} › ${g}` : w.cat });
    if ((w.bad || 0) > 0 && (w.bad || 0) * 2 >= (w.ok || 0)) r.weak++; // “từ hay sai”: cùng cách tính với Kho từ vựng
  }
  // 3. Sổ thẻ: thư mục thẻ thuộc khóa; thư mục trùng tên khóa thì chia bài theo nhóm con
  const cs = cards.allCards(lang);
  for (const t of decks.list(lang).filter(d => !d.depth && cm.courseOf('deck', d.id, lang) === crs)) {
    const tk = lkey(t.n, cname);
    if (tk) { const r = row(tk, t.n); add(r.deck, t.id, { id: t.id, label: t.n }, putCards(r, cs.filter(c => decks.matches(c, t.id)))); continue; }
    const own = cs.filter(c => c.deck === t.id); if (own.length) add(root.deck, t.id + ':own', { id: t.id, label: t.n }, putCards(root, own));
    for (const s of decks.list(lang).filter(d => d.depth && d.p === t.id)) { const r = row(lkey(s.n, cname), s.n); add(r.deck, s.id, { id: s.id, label: `${t.n} › ${s.n}` }, putCards(r, cs.filter(c => c.deck === s.id))); }
  }
  // 4. Viết chữ: cấp thuộc khóa; cấp trùng tên khóa thì chia bài theo chương
  for (const h of store.list('hwwords')) {
    if (lgOf(h) !== lang || !h.level || cm.courseOf('hwl', h.level, lang) !== crs) continue;
    const lk = lkey(h.level, cname), ch = lk ? '' : (h.chapter || ''), k = lk || lkey(ch, cname);
    add(row(k, lk ? h.level : ch).hw, h.level + '\u0001' + ch, { level: h.level, chapter: ch, label: ch ? `${h.level} › ${ch}` : h.level });
  }
  // 5. Thế giới: chuyên mục thuộc khóa
  const arts = store.list('articles');
  const world = store.list('wfolders').filter(f => lgOf(f) === lang && cm.courseOf('wfolders', f.id, lang) === crs).map(f => ({ id: f.id, name: f.name, n: arts.filter(a => a.folder === f.id).length }));
  const rows = [...L.values()].filter(r => r.k === '' ? r.items + r.sets + r.tests + r.kho.size + r.deck.size + r.hw.size : true)
    .sort((a, b) => (a.k === '' ? -1 : b.k === '' ? 1 : 0) || a.ord - b.ord || nat(a.name, b.name));
  return { cname, rows, world };
}

const chip = (go, ic, text, title = '') => `<button type="button" class="btn crs-chip" data-go="${esc(go)}" title="${esc(title)}">${ic} ${text}</button>`;
// một bài có nhiều ô cùng loại (ví dụ nhóm “Bai 1” và “Lesson 1”): ghi kèm tên để phân biệt
const tag = (list, x) => (list.length > 1 ? ` <span class="dim">(<span class="gt">${esc(x.label.split(' › ').pop())}</span>)</span>` : '');
// tiến độ: thẻ nhớ được từ 21 ngày trở lên coi là “đã thuộc”; thẻ đã học mà tới hạn là “đến hạn ôn”
const KNOWN = 21;
function prog(cs, weak, big = false) {
  const n = cs.length; if (!n && !weak) return '';
  const now = Date.now(), known = cs.filter(c => (c.interval || 0) >= KNOWN).length, due = cs.filter(c => c.last && c.due <= now).length, fresh = cs.filter(c => !c.last).length, pct = n ? Math.round(known * 100 / n) : 0;
  const parts = [n ? `<span>${known}/${n} thẻ đã thuộc</span>` : '', due ? `<b class="crs-warn">${due} thẻ đến hạn ôn</b>` : '', fresh ? `<span>${fresh} thẻ chưa học</span>` : '', weak ? `<b class="crs-warn">${weak} từ hay sai</b>` : ''].filter(Boolean);
  return `<div class="crs-prog ${big ? 'big' : ''}">${n ? `<span class="crs-pbar" title="${pct}%"><i style="width:${pct}%"></i></span>` : ''}<span class="dim">${parts.join(' · ')}</span></div>`;
}
const miss = (ic, text) => `<span class="crs-miss" title="${esc(text)}">${ic} —</span>`;
// các ô của một bài: thư mục bài học (lesson = false: bỏ, khi đang đứng trong chính thư mục đó), Kho, Sổ thẻ, Viết chữ
function chipsOf(r, lesson = true) {
  const kho = [...r.kho.values()], dk = [...r.deck.values()], hw = [...r.hw.values()], khoN = kho.reduce((s, x) => s + x.n, 0), nl = r.items + r.sets + r.tests;
  return [
    !lesson ? '' : r.folder && (nl || r.k) ? chip('lesson|' + r.folder, '📁', [r.items && `${r.items} bài`, r.sets && `${r.sets} bộ bài tập`, r.tests && `${r.tests} kiểm tra`].filter(Boolean).join(' · ') || 'thư mục trống', 'Mở thư mục bài học') : r.k ? miss('📁', 'Chưa có thư mục bài học cùng tên trong Thư viện') : '',
    kho.length ? kho.map(x => chip(`bank|${encodeURIComponent(x.cat)}|${encodeURIComponent(x.group)}`, '🔠', `${x.n} từ` + tag(kho, x), 'Kho từ vựng: ' + x.label)).join('') : r.k ? miss('🔠', 'Chưa có từ trong Kho cho bài này') : '',
    dk.length ? dk.map(x => chip('deck|' + x.id, '📒', `${x.n} thẻ` + tag(dk, x), 'Sổ thẻ: ' + x.label)).join('') : khoN ? `<button type="button" class="btn crs-chip crs-make" data-mk="${esc(r.k)}" title="Tạo thẻ cho các từ của bài này, xếp theo mục lớn / nhóm">📒 Làm thẻ cho ${khoN} từ</button>` : r.k ? miss('📒', 'Chưa có thư mục thẻ cho bài này') : '',
    hw.length ? hw.map(x => chip(`hw|${encodeURIComponent(x.level)}|${encodeURIComponent(x.chapter)}`, '🖊', `${x.n} chữ` + tag(hw, x), 'Viết chữ: ' + x.label)).join('') : r.k ? miss('🖊', 'Chưa có từ Viết chữ cho bài này') : '',
  ].join('');
}
// bấm một ô: mở đúng chỗ (before: việc làm trước khi chuyển màn, ví dụ đóng hộp); trả về true nếu đã xử lý
async function act(e, lang, crs, redraw, before = () => {}) {
  const mk = e.target.closest('[data-mk]');
  if (mk) {
    const k = mk.dataset.mk, cname = cm.courseName(crs);
    const ws = wp.uniqById(wp.views(store.list('wwords')).filter(w => lgOf(w) === lang && w.cat && cm.courseOf('vcat', w.cat, lang) === crs && (lkey(w.cat, cname) || lkey(w.group || '', cname)) === k));
    (await import('./cardadd.js')).toDeckDialog(lang, ws, redraw); return true;
  }
  const b = e.target.closest('[data-go]'); if (!b) return false;
  const [kind, a = '', c = ''] = b.dataset.go.split('|').map(decodeURIComponent); before();
  if (cm.filter(lang) && cm.filter(lang) !== crs) cm.setFilter(lang, crs); // đang lọc khóa khác thì chỗ mở ra sẽ ẩn mất mục này: chuyển bộ lọc sang khóa này
  if (kind === 'lesson') (await import('./library.js')).openLesson(a);
  else if (kind === 'world') (await import('./world.js')).openFolder(a);
  else {
    const rv = await import('./review.js');
    if (kind === 'bank') rv.openBank(a, c); else if (kind === 'deck') rv.openDeck(a); else if (kind === 'hw') rv.openWords(a, c || '*');
  }
  return true;
}

// ---------- khung “Trong khóa / bài này” ở thư mục Thư viện → Bài học ----------
// Thư mục khóa (ngoài cùng): mọi mục lớn Kho, thư mục thẻ, cấp Viết chữ, chuyên mục Thế giới đã gán khóa + tiến độ.
// Thư mục bài (bên trong): các ô của đúng bài đó (ghép theo tên, như màn Khóa học) + tiến độ.
export function folderPanel(lang, fid) {
  const crs = cm.courseOf('folders', fid, lang); if (!crs) return '';
  const g = gather(lang, crs), cname = g.cname, f = store.get('folders', fid) || {};
  const foot = `<div class="row crs-here-ft"><button type="button" class="btn" data-course>🗺 Cả khóa theo từng bài</button><button type="button" class="btn" data-assign>🎓 Gán khóa học…</button></div>`;
  if (crs === fid) {
    const all = new Map(); let wk = 0; g.rows.forEach(r => { r.cards.forEach((c, id) => all.set(id, c)); wk += r.weak; });
    const cnt = (list, key) => { const m = new Map(); for (const x of list) { const k = key(x); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => nat(a[0], b[0])); };
    const ws = wp.catViews(store.list('wwords')).filter(w => lgOf(w) === lang && w.cat && cm.courseOf('vcat', w.cat, lang) === crs);
    const hws = store.list('hwwords').filter(h => lgOf(h) === lang && h.level && cm.courseOf('hwl', h.level, lang) === crs);
    const cs = cards.allCards(lang), dks = decks.list(lang).filter(d => !d.depth && cm.courseOf('deck', d.id, lang) === crs);
    const chips = [
      ...cnt(ws, w => w.cat).map(([c, n]) => chip(`bank|${encodeURIComponent(c)}|`, '🔠', `<span class="gt">${esc(c)}</span> · ${n} từ`, 'Mở mục lớn trong Kho từ vựng')),
      ...dks.map(d => chip('deck|' + d.id, '📒', `<span class="gt">${esc(d.n)}</span> · ${cs.filter(c => decks.matches(c, d.id)).length} thẻ`, 'Mở thư mục thẻ trong Sổ thẻ')),
      ...cnt(hws, h => h.level).map(([lv, n]) => chip(`hw|${encodeURIComponent(lv)}|`, '🖊', `<span class="gt">${esc(lv)}</span> · ${n} chữ`, 'Mở cấp trong Viết chữ')),
      ...g.world.map(w => chip('world|' + w.id, '🗞', `<span class="gt">${esc(w.name)}</span> · ${w.n} bài`, 'Mở chuyên mục Thế giới')),
    ];
    return `<div class="qcard crs-here" data-crs="${esc(crs)}"><b>🎓 Đã gắn vào khóa <span class="gt">${esc(cname)}</span></b>${prog([...all.values()], wk, true)}
      ${chips.length ? `<div class="crs-chips">${chips.join('')}</div>` : `<div class="dim">Chưa có từ, thẻ hay chữ nào gắn vào khóa này. Gán khóa cho mục lớn Kho, thư mục thẻ, cấp Viết chữ (nút “Gán khóa học…” bên dưới), hoặc chọn khóa ở ô Khóa học rồi mới tạo mục: mục mới tự thuộc khóa.</div>`}${foot}</div>`;
  }
  const k = lkey(f.name, cname), r = g.rows.find(x => x.k && x.folder === fid) || (k && g.rows.find(x => x.k === k));
  const stub = { k: k || '?', kho: new Map(), deck: new Map(), hw: new Map(), items: 0, sets: 0, tests: 0 };
  return `<div class="qcard crs-here" data-crs="${esc(crs)}"><b>📑 Từ và chữ của bài này</b> <span class="dim">🎓 <span class="gt">${esc(cname)}</span></span>${r ? prog([...r.cards.values()], r.weak) : ''}
    <div class="crs-chips">${chipsOf(r || stub, false)}</div>
    ${r && (r.kho.size || r.deck.size || r.hw.size) ? '' : `<div class="dim">Chưa có gì cho bài này. Đặt tên nhóm trong Kho, nhóm con thẻ và chương Viết chữ trùng tên thư mục này (mục lớn, thư mục thẻ, cấp đó phải thuộc khóa này) thì sẽ hiện ở đây.</div><div class="dim">Tên cần đặt: <b class="gt">${esc(/^bai \d+$/.test(k) ? 'Bài ' + k.slice(4) : lname(f.name, cname))}</b></div>`}${foot}</div>`;
}
export function wirePanel(box, lang, redraw) {
  box.querySelectorAll('.crs-here').forEach(p => p.addEventListener('click', async e => {
    const crs = p.dataset.crs;
    if (e.target.closest('[data-course]')) { openCourse(lang, crs); return; }
    if (e.target.closest('[data-assign]')) { openAssign(lang, redraw); return; }
    await act(e, lang, crs, redraw);
  }));
}
let dlg = null;
export function openCourse(lang = getLang(), crs = '') {
  const cs = cm.courses(lang); crs = cs.some(c => c.id === crs) ? crs : cm.filter(lang) || cs[0]?.id || '';
  dlg?.remove(); const d = dlg = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg crs-dlg';
  const draw = () => {
    const g = crs ? gather(lang, crs) : null;
    const body = !crs ? `<div class="dim">Chưa có khóa học. Vào Thư viện → 🎓 Bài học, tạo một thư mục ở ngoài cùng (ví dụ “HSK1”): mỗi thư mục ngoài cùng là một khóa học. Trong đó tạo thư mục con cho từng bài (“Bài 1”, “Bài 2”…).</div>`
      : `<div class="dim">Mỗi dòng là một bài. App ghép theo tên: thư mục “Bài 1” ở Thư viện, nhóm “Bài 1” trong Kho, nhóm con thẻ “Bài 1” và chương “Bài 1” ở Viết chữ là cùng một bài. Chạm một ô để mở đúng chỗ đó; ô “—” là phần bài này chưa có.</div>
        ${(() => { const all = new Map(); let wk = 0; g.rows.forEach(r => { r.cards.forEach((c, id) => all.set(id, c)); wk += r.weak; }); const p = prog([...all.values()], wk, true); return p ? `<div class="row crs-sum"><b>📈 Cả khóa</b>${p}</div>` : ''; })()}
        ${g.rows.length ? g.rows.map(r => `<div class="dup-row crs-row"><b>${r.k ? `📑 <span class="gt">${esc(r.name)}</span>` : `🎓 Chung của khóa <span class="gt">${esc(g.cname)}</span>`}</b>${prog([...r.cards.values()], r.weak)}<div class="crs-chips">${chipsOf(r)}</div></div>`).join('') : '<div class="dim">Khóa này chưa có gì. Hãy gán khóa cho mục lớn, thư mục thẻ, cấp Viết chữ (nút 🎓 Gán khóa học bên dưới) hoặc tạo thư mục con trong Thư viện.</div>'}
        ${g.world.length ? `<div class="dup-row"><b>🗞 Thế giới</b><div class="crs-chips">${g.world.map(w => chip('world|' + w.id, '🗞', `<span class="gt">${esc(w.name)}</span> · ${w.n} bài`, 'Mở chuyên mục')).join('')}</div></div>` : ''}`;
    d.innerHTML = `<div class="hd"><span class="grow">🗺 Khóa học</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd">${cs.length ? `<label class="dim">🎓 Khóa<select id="crsSel">${cs.map(c => `<option class="cal-u" value="${esc(c.id)}" ${c.id === crs ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>` : ''}
        ${body}
        <div class="row"><button class="btn" data-assign>🎓 Gán khóa học…</button><span class="grow"></span><button class="btn" data-x>Đóng</button></div></div>`;
    d.querySelector('#crsSel')?.addEventListener('change', e => { crs = e.target.value; draw(); });
  };
  draw();
  document.body.appendChild(d); d.showModal();
  const close = () => { d.close(); d.remove(); if (dlg === d) dlg = null; };
  d.addEventListener('click', async e => {
    if (e.target === d || e.target.closest('[data-x]')) { close(); return; }
    if (e.target.closest('[data-assign]')) { close(); openAssign(lang, () => openCourse(lang, crs)); return; }
    await act(e, lang, crs, draw, close);
  });
}

// ---------- gán khóa học hàng loạt ----------
function containers(lang) {
  const ws = store.list('wwords').filter(w => lgOf(w) === lang), hw = store.list('hwwords').filter(h => lgOf(h) === lang), cs = cards.allCards(lang), arts = store.list('articles');
  const by = (list, f) => { const m = new Map(); for (const x of list) { const k = f(x); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => nat(a[0], b[0])); };
  return [
    ['vcat', '🗃 Mục lớn (Kho từ vựng)', 'từ', by(wp.catViews(ws), w => w.cat).map(([id, n]) => ({ id, name: id, n }))],
    ['deck', '📇 Thư mục thẻ (Sổ thẻ)', 'thẻ', decks.list(lang).filter(d => !d.depth).map(d => ({ id: d.id, name: d.n, n: cs.filter(c => decks.matches(c, d.id)).length }))],
    ['hwl', '🪜 Cấp (Viết chữ)', 'chữ', by(hw, h => h.level).map(([id, n]) => ({ id, name: id, n }))],
    ['wfolders', '🗞 Chuyên mục (Thế giới)', 'bài', store.list('wfolders').filter(f => lgOf(f) === lang).map(f => ({ id: f.id, name: f.name, n: arts.filter(a => a.folder === f.id).length }))],
  ];
}
// gợi ý khóa theo tên: tên bắt đầu bằng tên khóa (“HSK1”, “HSK1 – Bài 1”), hoặc trùng tên đúng một thư mục con của một khóa
function guess(lang, name) {
  const cs = cm.courses(lang), n = low(name);
  const pre = cs.filter(c => hasPre(n, c.name) || hasPre(unsign(n), unsign(c.name))).sort((a, b) => b.name.length - a.name.length)[0]; if (pre) return pre.id;
  const sub = cs.filter(c => tree.childrenOf(c.id, lang).some(f => lkey(f.name, c.name) === lkey(name, c.name))); return sub.length === 1 ? sub[0].id : '';
}
export function openAssign(lang = getLang(), done) {
  const cs = cm.courses(lang), d = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg crs-dlg';
  let onlyNone = false;
  const draw = () => {
    const groups = containers(lang), cur = (k, id) => cm.courseOf(k, id, lang);
    const nNone = groups.reduce((s, [k, , , list]) => s + list.filter(x => !cur(k, x.id)).length, 0);
    const nGuess = groups.reduce((s, [k, , , list]) => s + list.filter(x => !cur(k, x.id) && guess(lang, x.name)).length, 0);
    d.innerHTML = `<div class="hd"><span class="grow">🎓 Gán khóa học</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd">${!cs.length ? '<div class="dim">Chưa có khóa học. Vào Thư viện → 🎓 Bài học, tạo thư mục ở ngoài cùng (ví dụ “HSK1”): mỗi thư mục ngoài cùng là một khóa học.</div>' : `
        <div class="dim">Chọn khóa cho từng mục. Khi lọc theo một khóa (ô 🎓 ở đầu Kho, Sổ thẻ, Viết chữ, Thế giới…), chỉ những mục thuộc khóa đó hiện ra. Đổi ở đây là lưu ngay.</div>
        <div class="row trash-top"><label class="row" style="gap:6px;align-items:center"><input type="checkbox" id="asNone" ${onlyNone ? 'checked' : ''}> <span>Chỉ hiện mục chưa có khóa (${nNone})</span></label><span class="grow"></span>
          <button class="btn primary" id="asAuto" ${nGuess ? '' : 'disabled'} title="Mục chưa có khóa mà tên bắt đầu bằng tên khóa (HSK1, HSK1 – Bài 1…) hoặc trùng tên một bài của khóa">✨ Tự gán theo tên (${nGuess})</button></div>
        ${groups.map(([k, title, unit, list]) => { const shown = list.filter(x => !onlyNone || !cur(k, x.id)); return shown.length ? `<div class="dup-row"><b>${title}</b>${shown.map(x => `<div class="row as-row"><span class="grow"><span class="gt">${esc(x.name)}</span> <span class="dim">(${x.n} ${unit})</span></span><select data-k="${k}" data-id="${esc(x.id)}"><option value="">— Không thuộc khóa nào</option>${cs.map(c => `<option class="cal-u" value="${esc(c.id)}" ${c.id === cur(k, x.id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>`).join('')}</div>` : ''; }).join('') || '<div class="dim">Không còn mục nào chưa có khóa ✓</div>'}`}
        <div class="row"><button class="btn" id="asCheck" title="Xem từ nào chưa có thẻ, thẻ nào nằm lệch thư mục, theo từng khóa học">🔍 Đối chiếu Kho ↔ Sổ thẻ</button><span class="grow"></span><button class="btn" data-x>Xong</button></div></div>`;
  };
  draw();
  document.body.appendChild(d); d.showModal();
  const close = () => { d.close(); d.remove(); done?.(); };
  d.addEventListener('click', async e => { if (e.target.closest('#asCheck')) (await import('./kcheck.js')).openCheck(lang, draw); });
  d.addEventListener('change', e => {
    if (e.target.id === 'asNone') { onlyNone = e.target.checked; draw(); return; }
    const s = e.target.closest('select[data-k]'); if (!s) return;
    cm.set(s.dataset.k, s.dataset.id, lang, { course: s.value }); toast('Đã lưu ✓', 1200);
  });
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-x]')) { close(); return; }
    if (e.target.closest('#asAuto')) {
      let n = 0;
      for (const [k, , , list] of containers(lang)) for (const x of list) { if (cm.courseOf(k, x.id, lang)) continue; const c = guess(lang, x.name); if (c) { cm.set(k, x.id, lang, { course: c }); n++; } }
      toast(`Đã gán khóa cho ${n} mục`); draw();
    }
  });
}
