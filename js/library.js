// Thư viện: chia theo ngôn ngữ, theo loại (video / tài liệu / ghi chú) và theo mục tự tạo.
import { $, $$, esc, fmtMB, fmtS, toast, bus, uid, pickFile, getLang, langInfo, LANGS, classifySrc, hostOf } from './util.js';
import * as fcl from './foldercolor.js';
import * as cm from './cmeta.js';
import * as store from './store.js';
import * as tracker from './tracker.js';
import { pickAndAdd, openItem, addByLink } from './player.js';
import * as notes from './notes.js';
// Luyện âm theo ngôn ngữ (Trung, Hàn, Nhật): mỗi mục nạp khi mở lần đầu và có khung riêng trong #pronBox
const LABS = {
  zh: { load: () => import('./pylab.js'), title: 'Luyện nghe, phân biệt và nói pinyin (Tiếng Trung): 1000 mục tập trung vào k·h, z·c·s, zh·ch·sh·r, j·q·x' },
  ko: { load: () => import('./kolab.js'), title: 'Luyện phát âm tiếng Hàn: bảng chữ Hangeul, nghe và gõ, phân biệt ba mức hơi, quy tắc biến âm' },
  ja: { load: () => import('./jalab.js'), title: 'Luyện phát âm tiếng Nhật: bảng hiragana, katakana, nghe và gõ, trường âm, っ, ん, mora và cao độ' },
};
function openLab(l, before) {
  const lab = LABS[l], host = $('#pronBox');
  let el = host.firstElementChild;
  if (el?.dataset.lab !== l) { el = document.createElement('div'); el.dataset.lab = l; host.replaceChildren(el); }
  const go = m => { lab.mod = m; if (tab === 'pron' && getLang() === l && el.isConnected) { before?.(m); m.render(el, { back: () => { tab = 'video'; render(); } }); } };
  if (lab.mod) go(lab.mod); else lab.load().then(go).catch(e => { console.error(e); toast('Không tải được mục Luyện âm: kiểm tra mạng rồi thử lại', 4000); });
}
// Khóa tiếng Hàn từ số 0 (chỉ khi đang học tiếng Hàn): nạp khi mở lần đầu, khung riêng #kocBox
let koc = null, labPreset = null;
function openKoc() {
  const go = m => { koc = m; if (tab === 'koc' && getLang() === 'ko') m.render($('#kocBox'), { back: () => { tab = 'video'; render(); }, openLab: p => { labPreset = p; tab = 'pron'; render(); } }); };
  if (koc) go(koc); else import('./kocourse/ui.js').then(go).catch(e => { console.error(e); toast('Không tải được khóa học: kiểm tra mạng rồi thử lại', 4000); });
}
// Khóa tiếng Nhật từ số 0: cùng nút ⭐ Từ số 0 (khi đang học tiếng Nhật), khung riêng #jacBox
let jac = null;
function openJac() {
  const go = m => { jac = m; if (tab === 'koc' && getLang() === 'ja') m.render($('#jacBox'), { back: () => { tab = 'video'; render(); }, openLab: p => { labPreset = p; tab = 'pron'; render(); } }); };
  if (jac) go(jac); else import('./jacourse/ui.js').then(go).catch(e => { console.error(e); toast('Không tải được khóa học: kiểm tra mạng rồi thử lại', 4000); });
}
// Khóa tiếng Trung từ số 0: cùng nút ⭐ Từ số 0 (khi đang học tiếng Trung), khung riêng #zhcBox
let zhc = null;
function openZhc() {
  const go = m => { zhc = m; if (tab === 'koc' && getLang() === 'zh') m.render($('#zhcBox'), { back: () => { tab = 'video'; render(); }, openLab: p => { labPreset = p; tab = 'pron'; render(); } }); };
  if (zhc) go(zhc); else import('./zhcourse/ui.js').then(go).catch(e => { console.error(e); toast('Không tải được khóa học: kiểm tra mạng rồi thử lại', 4000); });
}
import { plain } from './richtext.js';
import * as tree from './tree.js';
import { byOrder } from './order.js';
import * as lessons from './lessons.js';
import { ask } from './ask.js';

let tab = 'video', editId = null, linkFolder = null;
const SHOW = 3;                // mỗi thanh chỉ hiện 3 mục mới nhất, bấm vào thanh mới hiện thêm mục cũ hơn
const OPEN = new Set();        // các thanh đang mở rộng (tab + id thư mục)
const COLORS = ['#ff8f3a', '#5fd068', '#ff8fc0', '#7ec3ff', '#a98bff', '#ffd84d', '#ff7b88', '#4fd1c5'];
const colorOf = n => COLORS[[...String(n || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];
const lang = it => it.lang || 'zh';


function itemsOf(t) {
  return store.list('items').filter(i =>
    (t === 'pdf' ? (i.type === 'pdf' || i.type === 'text') : i.type === t) && lang(i) === getLang());
}
// thư mục lồng nhau hiện kèm đường dẫn: “HSK1 › HSK bài 1”
const foldersOf = l => tree.flatTree(l).map(f => ({ id: f.id, name: f.label }));

let rq = 0; // nhiều thay đổi liên tiếp (tick cả mục, nhập nhiều video…) chỉ vẽ lại MỘT lần ở khung hình kế tiếp
const renderSoon = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; render(); }); };

function render() {
  $$('#libTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  const lab = LABS[getLang()];
  $('#libPron').hidden = !lab; // “Luyện âm” chỉ có cho Tiếng Trung, Tiếng Hàn và Tiếng Nhật
  if (lab) $('#libPron').title = lab.title;
  if (tab === 'pron' && !lab) tab = 'video';
  const hasCourse = ['zh', 'ko', 'ja'].includes(getLang());
  $('#libKoc').hidden = !hasCourse;
  if (hasCourse) $('#libKoc').title = { zh: 'Khóa tiếng Trung cho người mới bắt đầu', ja: 'Khóa tiếng Nhật cho người mới bắt đầu', ko: 'Khóa tiếng Hàn cho người mới bắt đầu' }[getLang()];
  if (tab === 'koc' && !hasCourse) tab = 'video';
  const isKoc = tab === 'koc';
  $('#kocBox').hidden = !isKoc || getLang() !== 'ko';
  $('#jacBox').hidden = !isKoc || getLang() !== 'ja';
  $('#zhcBox').hidden = !isKoc || getLang() !== 'zh';
  if (!isKoc || getLang() !== 'zh') zhc?.leave();
  if (!isKoc || getLang() !== 'ko') koc?.leave();
  if (!isKoc || getLang() !== 'ja') jac?.leave();
  const isLesson = tab === 'lesson', isPron = tab === 'pron';
  $('#libMain').hidden = isLesson || isPron || isKoc; $('#lessonBox').hidden = !isLesson; $('#pronBox').hidden = !isPron;
  $$('#libTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  $('#libTabs').hidden = isPron || isKoc; // trong khu Luyện âm / khóa học tạm cất Bài học / Video / Tài liệu / Ghi chú
  if (isPron) { const p = labPreset; labPreset = null; openLab(getLang(), p && (m => m.goto?.(p))); scrollTo(0, 0); return; }
  Object.values(LABS).forEach(l => l.mod?.leave());
  if (isKoc) { ({ zh: openZhc, ko: openKoc, ja: openJac })[getLang()](); return; }
  if (isLesson) { lessons.render($('#lessonBox'), { openDoc, openEdit, addDocs, addLink: openLinkDialog }); return; }
  const crs = cm.filter(getLang()), all = itemsOf(tab), folders = foldersOf(getLang()).filter(f => !crs || cm.courseOf('folders', f.id, getLang()) === crs);
  const q = ($('#libSearch').value || '').trim().toLowerCase();
  const home = i => (folders.some(f => f.id === i.folder) ? i.folder : ''); // mục không còn thư mục thì về “Chưa phân mục”
  const group = list => { const m = new Map(); for (const i of list) { const k = home(i); (m.get(k) || m.set(k, []).get(k)).push(i); } return m; };
  const hit = group(all.filter(i => !q || (i.title || '').toLowerCase().includes(q) || (i.body || '').toLowerCase().includes(q)).sort(byOrder));
  const order = [...folders.map(f => [f.id, f.name]), ...(crs ? [] : [['', 'Chưa xếp thư mục']])]; // thứ chưa xếp luôn ở cuối
  const bars = order.filter(([id]) => hit.has(id)); // thư mục chưa có gì ở tab này thì không hiện (quản lý ở tab Bài học)

  const addLabel = { video: '＋ Thêm video', pdf: '＋ Thêm tài liệu (PDF, TXT)', note: '＋ Ghi chú mới' }[tab];
  $('#libAdd').textContent = addLabel;
  $('#libLink').hidden = tab !== 'video';
  $('#libCompose').hidden = tab !== 'note';
  // Thanh thư mục thu gọn: mặc định chỉ một dòng (mũi tên + tên + số mục); bấm vào dòng mới xổ ra các nút và danh sách bên trong
  const bar = ([id, name]) => {
    const list = hit.get(id), open = !!q || OPEN.has(tab + id);
    const tools = `<button class="btn" data-add="${id}" title="Thêm vào thư mục này">＋ Thêm</button>${tab === 'video' ? `<button class="btn" data-lnk="${id}" title="Thêm bằng link vào thư mục này">🔗 Link</button>` : ''}` +
      (id ? `<button class="btn" data-color="${id}" title="Màu, biểu tượng, ghim lên đầu">🎨 Màu, biểu tượng</button><button class="btn" data-ren="${id}" title="Đổi tên thư mục">✎ Đổi tên</button><button class="btn" data-del="${id}" title="Xóa thư mục (nội dung bên trong không bị xóa)">🗑 Xóa thư mục</button>` : '');
    return `<section class="lb ${open ? 'open' : ''}" data-lb="${esc(id)}" style="--cc:${id ? fcl.colorOf(id, store.get('folders', id)).ink : colorOf(name)}">
      <div class="lbh" data-tg="${esc(id)}" role="button" tabindex="0" aria-expanded="${open}"><span class="lbx">${open ? '▼' : '▶'}</span><span class="lba">${id ? cm.icon('folders', id, getLang()) : '📭'}</span><b class="lbn ${id ? 'gt' : ''}">${esc(name)}</b><small class="lbc">${list.length}</small></div>
      ${open ? `<div class="lbt">${tools}</div><div class="cards">${list.map(card).join('')}</div>` : ''}</section>`;
  };
  $('#libItems').innerHTML = cm.bar(getLang()) + (bars.length ? bars.map(bar).join('') :
    `<div class="empty">${q ? 'Không tìm thấy mục nào.' : `Chưa có mục nào cho ${esc(langInfo().name)}.<br>Bấm nút “${addLabel}” ở trên.`}</div>`);
  cm.wireBar($('#libItems'), getLang(), render);
  // trạng thái: có file trong máy / phát từ link / cần chọn lại file
  $$('#libItems .card[data-asset]').forEach(el => {
    const a = el.dataset.asset, hasSrc = el.dataset.src === '1', b = $('[data-loc]', el);
    const none = hasSrc ? '🔗 phát từ link' : '☁ chưa có file trên máy này';
    if (!a) { b.textContent = none; return; }
    store.hasAsset(a).then(ok => { b.textContent = ok ? '✓ có trên máy' : none; });
  });
}

function card(i) {
  const icon = i.type === 'video' ? (i.frame === 'portrait' ? '📱' : '🎬') : i.type === 'note' ? '📝' : i.type === 'pdf' ? '📄' : '📃';
  let meta = '';
  if (i.type === 'video') {
    const pct = i.duration ? Math.round(100 * (i.position || 0) / i.duration) + '% · ' : '';
    meta = `${i.cueCount || 0} câu · ${pct}${i.frame === 'portrait' ? 'khung dọc' : 'khung ngang'}${i.src ? ' · ' + hostOf(i.src) : ''}`;
  } else if (i.type === 'note') meta = (plain((i.body || '').replace(/\[\[(?:audio|video):[^|\]]*\|?([^\]]*)\]\]/g, '$1')).trim().slice(0, 60) || 'Ghi chú trống');
  else meta = (i.type === 'pdf' ? 'PDF' : 'Văn bản') + (i.size ? ' · ' + fmtMB(i.size) : '');
  const hasAsset = i.type !== 'note';
  return `<div class="card" data-id="${i.id}" data-type="${i.type}" ${hasAsset ? `data-asset="${i.assetId || ''}" data-src="${i.src ? 1 : 0}"` : ''}>
    <div class="thumb ${i.frame === 'portrait' ? 'p' : ''}">${icon}</div>
    <div class="ci"><b>${esc(i.title)}</b><span class="dim">${esc(meta)}</span>${hasAsset ? '<span class="badge" data-loc></span>' : ''}</div>
    <button class="btn more" data-edit="${i.id}" title="Sửa">⋯</button></div>`;
}

// ---------- tài liệu: xem PDF / văn bản ----------
let pdfjsP = null;
function loadPdfJs() {
  return pdfjsP ||= new Promise((res, rej) => {
    const B = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    const s = document.createElement('script');
    s.src = B + 'pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = B + 'pdf.worker.min.js'; res(window.pdfjsLib); };
    s.onerror = () => { pdfjsP = null; rej(new Error('Không tải được bộ đọc PDF (cần mạng ở lần đầu)')); };
    document.head.appendChild(s);
  });
}

async function renderPdf(blob, body) {
  const lib = await loadPdfJs();
  const pdf = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  body.innerHTML = '';
  const w = Math.min(body.clientWidth || 800, 900) - 8, dpr = Math.min(2, devicePixelRatio || 1);
  const first = await pdf.getPage(1), r = first.getViewport({ scale: 1 });
  const ratio = r.height / r.width;
  const io = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return;
    const d = e.target; io.unobserve(d);
    const page = await pdf.getPage(+d.dataset.n);
    const vp = page.getViewport({ scale: (w / page.getViewport({ scale: 1 }).width) * dpr });
    const c = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height; c.style.width = w + 'px'; c.style.height = (vp.height / dpr) + 'px';
    d.innerHTML = ''; d.style.minHeight = '0'; d.appendChild(c);
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  }), { rootMargin: '600px' });
  for (let n = 1; n <= pdf.numPages; n++) {
    const d = document.createElement('div');
    d.className = 'pdfpage'; d.dataset.n = n; d.style.width = w + 'px'; d.style.minHeight = (w * ratio) + 'px';
    body.appendChild(d); io.observe(d);
  }
}

export async function openDoc(id) {
  const it = store.get('items', id);
  if (!it || it.deleted) return;
  $('#docTitle').textContent = it.title;
  const body = $('#docBody');
  body.innerHTML = '<div class="empty">Đang mở…</div>';
  bus.emit('nav', 'doc');
  const a = await store.getAsset(it.assetId);
  if (!a) {
    body.innerHTML = `<div class="empty">File chưa có trên máy này.<br><button class="btn primary" id="docPick">📥 Chọn lại file ${esc(it.fileName || '')}</button></div>`;
    $('#docPick').onclick = () => pickFile('.pdf,.txt,.md,application/pdf,text/plain').then(async ([f]) => {
      if (!f) return;
      const aid = it.assetId || uid();
      await store.putAsset(aid, f, f.name);
      store.put('items', id, { assetId: aid, fileName: f.name, size: f.size });
      openDoc(id);
    });
    return;
  }
  tracker.read();
  try {
    if (it.type === 'text') body.innerHTML = `<pre class="txt" lang="${langInfo(lang(it)).bcp}">${esc(await a.blob.text())}</pre>`;
    else await renderPdf(a.blob, body);
  } catch (e) { body.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}

// ---------- sửa mục ----------
function fillFolders(l, sel) {
  $('#eFolder').innerHTML = tree.options(l, sel);
}
// thêm file PDF / văn bản vào thư mục (folderId '' = chưa phân mục)
export async function addDocs(folderId = '') {
  const fs = await pickFile('.pdf,.txt,.md,application/pdf,text/plain', true);
  for (const f of fs) {
    const isPdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf', assetId = uid();
    try { await store.putAsset(assetId, f, f.name); } catch (e) { toast('Không lưu được: ' + e.message); continue; }
    store.put('items', uid(), { type: isPdf ? 'pdf' : 'text', title: f.name.replace(/\.[^.]+$/, ''), lang: getLang(), folder: folderId, assetId, fileName: f.name, size: f.size, created: Date.now() });
  }
}
function openLinkDialog(folderId = null) { linkFolder = folderId; $('#lUrl').value = ''; $('#lTitle').value = ''; $('#linkDlg').showModal(); }

export function openEdit(id) {
  const it = store.get('items', id); if (!it) return;
  editId = id;
  $('#eTitle').value = it.title;
  $('#eLang').innerHTML = LANGS.map(l => `<option value="${l.id}" ${l.id === lang(it) ? 'selected' : ''}>${l.name}</option>`).join('');
  fillFolders(lang(it), it.folder || '');
  $('#eFrameRow').hidden = it.type !== 'video';
  $('#eSrcRow').hidden = it.type !== 'video';
  $('#eFrame').value = it.frame || 'landscape';
  $('#eSrc').value = it.src || '';
  $('#editDlg').showModal();
}

export function init() {
  $('#eExercises').onclick = () => { const id = editId; $('#editDlg').close(); bus.emit('nav', 'review'); document.dispatchEvent(new CustomEvent('exercises-for', { detail: id })); };
  $('#libTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; render(); } });
  // thanh thư mục: bấm vào thanh để mở / thu gọn; nút ＋ 🔗 ✎ 🗑 ở đầu mỗi thanh
  const addInto = (id, link) => {
    if (link) openLinkDialog(id);
    else if (tab === 'video') pickAndAdd(id).then(render);
    else if (tab === 'pdf') addDocs(id).then(render);
    else notes.newNote(id);
  };
  $('#libItems').addEventListener('click', async e => {
    const b = e.target.closest('[data-add],[data-lnk],[data-ren],[data-del],[data-color]');
    if (b) {
      e.stopPropagation();
      const d = b.dataset, id = d.add ?? d.lnk ?? d.ren ?? d.del ?? d.color, f = store.get('folders', id);
      if (d.color !== undefined) cm.edit('folders', id, getLang(), render, { name: f?.name });
      else if (d.add !== undefined) addInto(id, false);
      else if (d.lnk !== undefined) addInto(id, true);
      else if (d.ren !== undefined) { const name = (prompt('Tên mới:', f?.name) || '').trim(); if (name) { store.put('folders', id, { name }); render(); } }
      else if (await ask(`Xóa thư mục "${f?.name}"? Nội dung bên trong sẽ chuyển về “Chưa xếp thư mục” (thư mục con, nếu có, được giữ lại).`)) { tree.removeFolder(id, getLang(), false); render(); }
      return;
    }
    const t = e.target.closest('[data-tg]');
    if (t && !e.target.closest('.card')) { const k = tab + t.dataset.tg; OPEN.has(k) ? OPEN.delete(k) : OPEN.add(k); render(); }
  });
  $('#libItems').addEventListener('keydown', e => {
    const t = e.target.closest('.lbh[data-tg]');
    if (t && t === e.target && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); }
  });
  $('#libAdd').onclick = () => {
    if (tab === 'video') pickAndAdd('').then(render);
    else if (tab === 'pdf') addDocs('').then(render);
    else notes.newNote('');
  };
  $('#libSearch').addEventListener('input', render);
  $('#libCompose').onclick = () => bus.emit('nav', 'notes');
  bus.on('prefs', () => { if (document.body.dataset.view === 'library') renderSoon(); }); // đổi thứ tự sắp xếp trong Cài đặt
  $('#libLink').onclick = () => openLinkDialog(null);
  $('#lSave').onclick = async () => {
    const url = $('#lUrl').value.trim();
    if (!url) return;
    const k = classifySrc(url).kind;
    if (k === 'link' && !await ask('Link này không phát trực tiếp được trong app (chỉ mở sang tab mới).\nVẫn lưu vào thư viện?')) return;
    $('#lSave').disabled = true;
    const id = await addByLink(url, $('#lTitle').value.trim(), linkFolder ?? '');
    $('#lSave').disabled = false;
    if (!id) return;
    linkFolder = null;
    $('#linkDlg').close(); render();
    toast('Đã thêm vào thư viện');
  };
  $('#libItems').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]');
    if (ed) { openEdit(ed.dataset.edit); return; }
    const c = e.target.closest('.card'); if (!c) return;
    const t = c.dataset.type;
    if (t === 'video') openItem(c.dataset.id);
    else if (t === 'note') notes.openNote(c.dataset.id);
    else openDoc(c.dataset.id);
  });
  $('#eLang').onchange = () => fillFolders($('#eLang').value, '');
  $('#eClose').onclick = () => $('#editDlg').close();
  $('#eSave').onclick = () => {
    const it = store.get('items', editId);
    const patch = { title: $('#eTitle').value.trim() || it.title, lang: $('#eLang').value, folder: $('#eFolder').value };
    if (it.type === 'video') {
      patch.frame = $('#eFrame').value;
      const s = $('#eSrc').value.trim();
      if (s && ['bad', 'none'].includes(classifySrc(s).kind)) { toast('Link nguồn không hợp lệ (phải bắt đầu bằng http hoặc https)'); return; }
      patch.src = s;
    }
    store.put('items', editId, patch);
    $('#editDlg').close();
  };
  $('#eDel').onclick = async () => {
    const it = store.get('items', editId);
    if (!await ask(`Xóa "${it.title}"? (file trong máy này cũng bị xóa)`)) return;
    store.del('items', editId);
    if (it.assetId) store.delAsset(it.assetId);
    $('#editDlg').close();
  };
  $('#docBack').onclick = () => bus.emit('nav', 'library');
  bus.on('store', c => { if (document.body.dataset.view === 'library' && (c === 'items' || c === 'folders' || c === 'sets' || c === 'tests' || c === '*')) renderSoon(); });
  bus.on('lang', () => { OPEN.clear(); render(); });
  bus.on('show', v => { if (v === 'library') render(); });
  render();
}
// mở tab Bài học tại một thư mục (dùng ở màn Khóa học)
export function openLesson(id) { tab = 'lesson'; lessons.open(id); bus.emit('nav', 'library'); render(); }
