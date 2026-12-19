// Kho dữ liệu: lưu trong máy (IndexedDB) trước, đồng bộ lên Firestore khi đã đăng nhập.
// - Tài liệu (items, folders, days, prefs): đồng bộ, bản nào mới hơn (trường u) thì thắng.
// - File (video, PDF, âm thanh): chỉ lưu trong máy này, không đồng bộ.
import { bus, vnDate, addDays } from './util.js';
import { merge as mergeSky } from './sky-data.js';

const COLS = ['qsave', 'wsub', 'items', 'folders', 'days', 'prefs', 'cards', 'sets', 'hw', 'wsets', 'articles', 'wfolders', 'tests', 'mistakes', 'wwords', 'posts', 'stories', 'chapters', 'events', 'hwwords', 'topics', 'topiclogs', 'mail', 'visits', 'cipher'];
const mem = Object.fromEntries(COLS.map(c => [c, new Map()]));
let idb = null;
let sync = null;
let statusCb = () => {};
const urls = new Map();

const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const os = (name, mode = 'readonly') => idb.transaction(name, mode).objectStore(name);

export async function initStore() {
  try {
    idb = await new Promise((res, rej) => {
      const r = indexedDB.open('shadowing', 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore('docs', { keyPath: 'k' });
        r.result.createObjectStore('assets', { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const all = await req(os('docs').getAll());
    for (const r of all) {
      if (r.c === '_mark') marks = r.data;
      else if (r.c === '_dirty') unsent.add(r.id);
      else mem[r.c]?.set(r.id, r.data);
    }
  } catch (e) { console.warn('IndexedDB lỗi:', e); idb = null; }
  try { navigator.storage?.persist?.(); } catch {}
}

const saveLocal = (c, id, data) => { if (idb) os('docs', 'readwrite').put({ k: c + '/' + id, c, id, data }); };

// ---------- chỉ tải phần mới ----------
// Mỗi lần gửi, máy chủ đóng thêm giờ của nó vào trường _s. Máy nhớ đã nhận tới giờ nào (marks) và lần sau chỉ hỏi phần mới hơn,
// thay vì đọc lại toàn bộ (gói miễn phí chỉ cho 50.000 lượt ĐỌC mỗi ngày). Vì không còn so cả kho với máy chủ mỗi lần mở,
// mục nào sửa mà máy chủ chưa nhận thì được nhớ riêng (unsent) để gửi lại.
const FULL = new Set(['prefs', 'cipher']); // có phần gộp riêng cần thấy đủ bản trên mạng, và rất ít mục
const FULL_EVERY = 7 * 864e5, OVERLAP = 5 * 60000; // mỗi tuần vẫn tải đủ một lần, để nhận cả thay đổi từ máy chưa cập nhật app (không có _s)
let marks = { uid: '', c: {} };
const unsent = new Set();
const meta = (c, id, data) => { if (idb) { const s = os('docs', 'readwrite'); data === undefined ? s.delete(c + '/' + id) : s.put({ k: c + '/' + id, c, id, data }); } };
const saveMarks = () => meta('_mark', 'all', marks);
const keep = k => { if (!unsent.has(k)) { unsent.add(k); meta('_dirty', k, 1); } };
const sent = k => { if (unsent.delete(k)) meta('_dirty', k); };
const clean = d => { const { _s, ...r } = d; return r; }; // _s chỉ dùng để hỏi máy chủ, không lưu vào máy

// Gom thông báo “dữ liệu đổi”: nhập / xóa / khôi phục hàng trăm mục trong một vòng lặp chỉ vẽ lại màn hình MỘT lần
// (trước đây mỗi lần ghi là một lần vẽ lại: 360 video mất gần 2 giây).
const dirty = new Set();
let flushing = false;
function notify(c) {
  dirty.add(c);
  if (flushing) return;
  flushing = true;
  queueMicrotask(() => { flushing = false; const cs = [...dirty]; dirty.clear(); for (const x of cs) bus.emit('store', x); });
}

export const get = (c, id) => mem[c].get(id);
export const synced = c => !sync || sync.ready.has(c); // đã nhận bản của máy chủ (hoặc không đăng nhập)
export const list = c => [...mem[c]].filter(([, d]) => !d.deleted).map(([id, d]) => ({ id, ...d }));

// Ghi lại bản cũ của mọi tài liệu mà fn (đồng bộ) đổi, để “Hoàn tác” (js/ask.js) đưa về như trước.
let rec = null;
export function track(fn) {
  const prev = rec, mine = rec = new Map();
  try { const result = fn(); return { rec: mine, result }; } finally { rec = prev; if (prev) for (const [k, v] of mine) if (!prev.has(k)) prev.set(k, v); }
}
export function revert(r) {
  let n = 0;
  for (const [k, before] of r) {
    const i = k.indexOf('/'), c = k.slice(0, i), id = k.slice(i + 1), cur = mem[c].get(id);
    if (!before) { if (cur && !cur.deleted) { del(c, id); n++; } continue; }
    const patch = { ...before }; delete patch.u;
    for (const f of Object.keys(cur || {})) if (!(f in before) && f !== 'u') patch[f] = null;
    put(c, id, patch); n++;
  }
  return n;
}
const note = (c, id) => { if (rec) { const k = c + '/' + id; if (!rec.has(k)) rec.set(k, mem[c].has(id) ? { ...mem[c].get(id) } : null); } };

export function put(c, id, patch) {
  note(c, id);
  const next = { ...(mem[c].get(id) || {}), ...patch, u: Date.now() };
  mem[c].set(id, next);
  saveLocal(c, id, next);
  push(c, id, { ...patch, u: next.u }, true); // chỉ gửi phần thay đổi để nhẹ (vị trí phát lưu thường xuyên)
  notify(c);
  return next;
}
// Ghi một bản app tự sinh (ví dụ lá thư của hôm nay): chưa đồng bộ xong thì chỉ giữ trong máy và để u rất nhỏ,
// nên bản đã có trên mạng luôn thắng, không bị đè mất trạng thái đã đọc / đã thích.
export function seed(c, id, data) {
  const d = { ...data, u: 1 }; note(c, id);
  mem[c].set(id, d); saveLocal(c, id, d);
  if (sync?.ready.has(c)) push(c, id, d); else keep(c + '/' + id);
  notify(c);
}
// Xóa mềm: giữ lại 30 ngày trong "Thùng rác" rồi mới dọn (purge) phần nội dung
export const del = (c, id) => put(c, id, { deleted: true, deletedAt: Date.now(), purged: false });
export const undelete = (c, id) => put(c, id, { deleted: false, deletedAt: 0, purged: false });
export const TRASHABLE = ['qsave', 'wsub', 'mail', 'items', 'folders', 'cards', 'sets', 'wsets', 'articles', 'wfolders', 'tests', 'mistakes', 'wwords', 'posts', 'stories', 'chapters', 'events', 'hwwords', 'topics', 'topiclogs'];
export const listDeleted = c => [...mem[c]].filter(([, d]) => d.deleted && !d.purged).map(([id, d]) => ({ id, ...d }));
const BLANK = { cues: '', body: '', text: '', front: '', back: [], title: '', name: '', src: '', fileName: '', assetId: '', qtext: '', source: '', qj: '', label: '', word: '', pron: '', meaning: '', sentence: '', comments: [], note: '', place: '', content: '', sections: [], from: '', ids: [] };
export function purge(c, id) { // xóa hẳn: gửi bản rỗng lên mạng, trong máy chỉ giữ dấu “đã xóa” để giải phóng bộ nhớ
  if (!mem[c].has(id)) return;
  const d = put(c, id, { ...BLANK, deleted: true, purged: true }), slim = { deleted: true, purged: true, deletedAt: d.deletedAt || 0, u: d.u };
  mem[c].set(id, slim); saveLocal(c, id, slim);
}
export function purgeOld(days = 30, max = 300) {
  const lim = Date.now() - days * 864e5; let n = 0;
  for (const c of TRASHABLE) for (const [id, d] of [...mem[c]]) {
    if (d.deleted && !d.purged && (d.deletedAt || d.u || 0) < lim) { purge(c, id); if (++n >= max) return n; }
  }
  return n;
}

// Khôi phục một tài liệu giữ nguyên dấu thời gian; chỉ ghi nếu mới hơn bản đang có
export function restore(c, id, data) {
  if (!mem[c]) return false;
  const l = mem[c].get(id);
  if (l && (l.u || 0) >= (data.u || 0)) return false;
  const d = { ...data }; delete d.id;
  mem[c].set(id, d); saveLocal(c, id, d); push(c, id, d);
  notify(c);
  return true;
}
export const dump = () => Object.fromEntries(COLS.map(c => [c, [...mem[c]].map(([id, d]) => ({ id, ...d }))]));

// ---------- đồng bộ Firestore ----------
export const onStatus = cb => { statusCb = cb; };

// Tài liệu cài đặt dạng “bảng nhiều mục” (prefs/decks: d, prefs/cmeta: m): khi đồng bộ thì gộp theo từng mục thay vì cả gói.
// Mục chỉ có ở một bên thì giữ; mục có ở cả hai thì gộp trường, bên mới hơn thắng ở trường trùng.
const MERGE_MAP = { decks: 'd', cmeta: 'm', kocourse: 'd', jacourse: 'd', zhcourse: 'd' };
const same = (a, b) => { if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false; const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => same(a[k], b[k])); }; // so sánh không phụ thuộc thứ tự khóa
export function mergeMap(older = {}, newer = {}) {
  const out = { ...older };
  for (const [k, v] of Object.entries(newer)) {
    const o = older[k];
    if (!(v && typeof v === 'object' && o && typeof o === 'object')) { out[k] = v; continue; }
    out[k] = (o.ut || 0) > (v.ut || 0) ? { ...v, ...o } : { ...o, ...v }; // mục có ut (lúc sửa mục đó) lớn hơn thắng, kể cả khi nằm ở bản cũ hơn
  }
  return out;
}

// prefs/port (Cảng AVION): các bảng khóa theo ngày / mã. Gộp cả hai bản để máy này (ghi lúc mất mạng) không đè mất
// công trình đã xây hay Gạch ở máy kia; các cài đặt đơn lẻ (tiếng, ngày / đêm) thì bản mới hơn thắng.
export function mergePort(older = {}, newer = {}) {
  const out = { ...older, ...newer };
  for (const f of Object.keys(out)) { // mọi bảng (starts, built, seen, got, pz…) đều gộp theo khóa
    if (!out[f] || typeof out[f] !== 'object') continue;
    out[f] = { ...older[f], ...newer[f] };
    if (f === 'hist') for (const [k, v] of Object.entries(older[f] || {})) if (v > out[f][k]) out[f][k] = v;
  }
  return out;
}

// merge = true: chỉ cập nhật các trường đã đổi. Trước khi bộ sưu tập đồng bộ xong lần đầu thì luôn gửi cả tài liệu.
/* Gộp lần ghi: gói miễn phí của Firebase chỉ cho 20.000 lần GHI mỗi ngày (cho cả mọi máy). Trước đây mỗi lần bấm, mỗi câu trả lời, mỗi 15 giây học là một lần ghi.
   Nay các lần ghi cùng một tài liệu được gộp lại, tối đa mỗi tài liệu một lần ghi sau mỗi WINDOW giây (nhớ vị trí xem, số liệu học trong ngày, tiến độ…).
   Ẩn app / đóng trang / bấm Đồng bộ ngay thì ghi liền. Ghi thất bại (hết hạn mức, mất mạng) thì giữ lại và thử lại sau vài phút, không bỏ mất. */
/* Đếm lượt ghi / đọc của MÁY NÀY trong "ngày Firebase" (đổi ngày lúc nửa đêm giờ Thái Bình Dương = 15:00 giờ Việt Nam), để biết cái gì đang ngốn hạn mức miễn phí */
const dayKey = () => new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10);
let fbu = (() => { try { const o = JSON.parse(localStorage.getItem('fbuse') || 'null'); if (o?.d === dayKey()) return o; } catch {} return { d: dayKey(), w: {}, r: {} }; })();
let usageT = 0;
function use(kind, c, n = 1) {
  if (fbu.d !== dayKey()) fbu = { d: dayKey(), w: {}, r: {} };
  fbu[kind][c] = (fbu[kind][c] || 0) + n;
  if (!usageT) usageT = setTimeout(() => { usageT = 0; try { localStorage.setItem('fbuse', JSON.stringify(fbu)); } catch {} }, 3000);
}
export function usageToday() {
  if (fbu.d !== dayKey()) fbu = { d: dayKey(), w: {}, r: {} };
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n]) => `${c} ${n}`).join(', ');
  return { w: sum(fbu.w), r: sum(fbu.r), topW: top(fbu.w), topR: top(fbu.r) };
}

const WINDOW = 60000, RETRY = 5 * 60000;
const queue = new Map(); let queueT = 0;
function send(c, id, body, merge) {
  use('w', c);
  const { F, db, user } = sync, me = sync, ref = F.doc(db, 'users', user.uid, c, id);
  me.pending = (me.pending || 0) + 1;
  const stamp = { _s: F.serverTimestamp() };
  (merge && sync.ready.has(c) ? F.setDoc(ref, { ...body, ...stamp }, { merge: true }) : F.setDoc(ref, { ...(merge ? mem[c].get(id) : null), ...body, ...stamp }))
    .then(() => { if (!queue.has(c + '/' + id) && (mem[c].get(id)?.u || 0) <= (body.u || 0)) sent(c + '/' + id); me.pending--; clearError(); if (sync === me && !me.pending) statusCb('✓ đã đồng bộ'); }) /* ghi được tức là hết lỗi */ // setDoc chỉ xong khi máy chủ đã nhận: chữ ✓ chỉ hiện khi thật sự đã lên mạng
    .catch(e => {
      me.pending--; noteErr(c, e);
      if (sync === me && ['resource-exhausted', 'unavailable', 'deadline-exceeded', 'aborted'].includes(e?.code)) { // giữ lại để thử lại, trường mới hơn đang chờ thì không bị đè
        const k = c + '/' + id, w = queue.get(k); queue.set(k, { c, id, body: { ...body, ...(w ? w.body : {}) } });
        clearTimeout(queueT); queueT = setTimeout(flushPush, RETRY);
      }
    });
}
export function flushPush() {
  clearTimeout(queueT); queueT = 0;
  if (!sync) { queue.clear(); return; }
  const items = [...queue.values()]; queue.clear();
  for (const e of items) send(e.c, e.id, e.body, true);
}
function push(c, id, data, merge = false) {
  keep(c + '/' + id);
  if (!sync) return;
  const body = JSON.parse(JSON.stringify(data));
  if (!merge) { queue.delete(c + '/' + id); send(c, id, body, false); return; } // gửi cả tài liệu: gửi ngay
  const k = c + '/' + id, w = queue.get(k);
  queue.set(k, { c, id, body: { ...(w ? w.body : {}), ...body } });
  if (!queueT) queueT = setTimeout(flushPush, WINDOW);
}
const flushLater = () => Promise.resolve().then(flushPush); // chạy sau khi các nơi khác kịp ghi phần của họ trong cùng sự kiện
addEventListener('pagehide', flushLater);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushLater(); });
bus.on('flush', flushLater);

// Lỗi đồng bộ gần nhất (để hiện đúng nguyên nhân, không báo chung chung)
const errs = { last: '', code: '', col: '', at: 0 };
const ERR_VI = {
  'permission-denied': 'bị từ chối quyền: kiểm tra Rules trên Firebase hoặc đăng nhập lại',
  'resource-exhausted': 'hết hạn mức miễn phí trong ngày của Firebase (đọc hoặc ghi), sẽ chạy lại sau khi sang ngày mới',
  'unauthenticated': 'phiên đăng nhập hết hạn: hãy đăng xuất rồi đăng nhập lại',
  'unavailable': 'đang mất mạng hoặc không tới được Firebase',
  'deadline-exceeded': 'mạng quá chậm',
  'invalid-argument': 'dữ liệu có chỗ không hợp lệ (có thể quá lớn)',
  'failed-precondition': 'Firebase từ chối thao tác (thường do nhiều tab mở cùng lúc)',
};
function noteErr(c, e) {
  console.warn('sync', c, e);
  errs.code = e?.code || ''; errs.col = c; errs.at = Date.now();
  errs.last = `${c}: ${ERR_VI[errs.code] || errs.code || e?.message || 'lỗi không rõ'}`;
  statusCb('lỗi đồng bộ (' + errs.last + ')');
}
export const lastError = () => (errs.last ? { ...errs } : null);
export const clearError = () => { errs.last = ''; errs.code = ''; };

// Kiểm tra từng bộ sưu tập: máy này có bao nhiêu, trên mạng có bao nhiêu; nếu lệch thì kéo / đẩy cho khớp (chỉ bộ lệch, nên ít tốn lượt đọc)
export async function diagnose(cols = ['topics', 'topiclogs', 'wwords', 'cards', 'folders', 'items', 'prefs']) {
  if (!sync) return null;
  const { F, db, user } = sync, out = [];
  for (const c of cols) {
    const row = { c, local: mem[c].size, cloud: null, fixed: '' };
    try {
      const col = F.collection(db, 'users', user.uid, c);
      row.cloud = (await F.getCountFromServer(col)).data().count;
      if (row.cloud !== row.local) {
        const snap = await F.getDocs(col); use('r', c, snap.docs.length); let down = 0, up = 0; const seen = new Set();
        for (const d of snap.docs) {
          const id = d.id, r = clean(d.data()), l = mem[c].get(id); seen.add(id);
          if (c === 'prefs') { bus.emit('prefRemote', id, r); if (id === 'passport') bus.emit('passRemote', r); }
          if (!l || (r.u || 0) > (l.u || 0)) { if (c !== 'prefs' || !l) { mem[c].set(id, r); saveLocal(c, id, r); down++; } }
          else if ((l.u || 0) > (r.u || 0) && c !== 'prefs') { push(c, id, l); up++; }
        }
        for (const [id, l] of mem[c]) if (!seen.has(id)) { push(c, id, l); up++; }
        if (down) notify(c);
        row.fixed = `đã kéo ${down}, đẩy ${up}`;
      }
    } catch (e) { noteErr(c, e); row.cloud = 'lỗi'; row.fixed = ERR_VI[e?.code] || e?.code || ''; }
    out.push(row);
  }
  return out;
}

export const account = () => sync?.user?.email || sync?.user?.displayName || ''; // tài khoản đang đồng bộ (để so hai máy có cùng tài khoản không)
// Đồng bộ ngay (nút trong Sao lưu): đẩy hết phần đang chờ, rồi nghe lại từ đầu để tải bản mới nhất về và gộp
export function resync() {
  if (!sync) return false;
  const { F, db, user } = sync;
  bus.emit('flush'); clearError();
  marks.c = {}; saveMarks(); // bấm “Đồng bộ ngay” là tải đủ lại
  setUser(user, { F, db });
  return true;
}

export function setUser(user, fb) {
  if (sync) { flushPush(); sync.unsubs.forEach(f => f()); sync = null; }
  if (!user || !fb) { statusCb(''); return; }
  const { F, db } = fb;
  sync = { F, db, user, unsubs: [], ready: new Set(), pending: 0 }; clearError();
  statusCb('đang đồng bộ…');
  const cutoff = addDays(vnDate(), -120);
  if (marks.uid !== user.uid) { marks = { uid: user.uid, c: {} }; saveMarks(); }
  for (const c of COLS) {
    let q = F.collection(db, 'users', user.uid, c);
    const m = FULL.has(c) ? null : marks.c[c];
    const delta = !!m && mem[c].size > 0 && Date.now() - m.full < FULL_EVERY;
    if (delta) q = F.query(q, F.where('_s', '>', F.Timestamp.fromMillis(m.at - OVERLAP))); // không kèm lọc ngày: Firestore đòi chỉ mục riêng khi lọc hai trường
    else if (c === 'days') q = F.query(q, F.where('date', '>=', cutoff));
    let first = true;
    const remote = new Map();
    sync.unsubs.push(F.onSnapshot(q, { includeMetadataChanges: true }, snap => {
      let changed = false;
      snap.docChanges().forEach(ch => {
        if (ch.type === 'removed') return;
        if (!snap.metadata.fromCache && !ch.doc.metadata?.hasPendingWrites) use('r', c); // một lần đọc tính tiền: tài liệu máy chủ gửi về (không tính bản của chính mình vừa ghi)
        const id = ch.doc.id, r = clean(ch.doc.data());
        remote.set(id, r.u || 0);
        const l = mem[c].get(id), f = c === 'prefs' && MERGE_MAP[id];
        if (c === 'prefs') bus.emit('prefRemote', id, r); /* mọi tài liệu cài đặt: cho từng mục tự gộp bản trên mạng (kể cả khi bản máy này mới hơn) */
        if (c === 'prefs' && id === 'passport') bus.emit('passRemote', r); /* xu / thẻ đã mua: gộp bản trên mạng vào máy này bất kể bản nào mới hơn (đồng hồ hai máy lệch nhau không được làm mất thẻ vừa mua) */
        if (f && l && r[f] && l[f]) { // thư mục thẻ / màu, biểu tượng, khóa học, ghim: gộp hai bản theo từng mục, để thay đổi làm trên máy này lúc chưa đồng bộ không bị bản trên mạng đè mất
          const rNew = (r.u || 0) > (l.u || 0), win = rNew ? r : l, map = mergeMap(rNew ? l[f] : r[f], win[f]);
          if ((r.u || 0) !== (l.u || 0) && !same(map, win[f])) {
            const m = { ...win, [f]: map, u: Math.max(r.u || 0, l.u || 0) + 1 };
            mem[c].set(id, m); saveLocal(c, id, m); push(c, id, m); changed = true; return;
          }
        }
        if (c === 'prefs' && id.startsWith('sky_') && l) { // sổ vật thể lạ: gộp theo hợp, không để bản nào đè mất bản kia
          const m = mergeSky(l, r);
          if (!same(m, mergeSky(r))) { const d = { ...m, u: Math.max(r.u || 0, l.u || 0) + 1 }; mem[c].set(id, d); saveLocal(c, id, d); push(c, id, d); changed = true; }
          else if (!same(m, mergeSky(l))) { mem[c].set(id, r); saveLocal(c, id, r); changed = true; }
          return;
        }
        if (((c === 'prefs' && (id === 'port' || id === 'ap')) || (c === 'cipher' && id === 'state')) && l && (r.u || 0) !== (l.u || 0)) {
          const rNew = (r.u || 0) > (l.u || 0), win = rNew ? r : l, m = mergePort(rNew ? l : r, win);
          if (!same(m, win)) {
            m.u = Math.max(r.u || 0, l.u || 0) + 1;
            mem[c].set(id, m); saveLocal(c, id, m); push(c, id, m); changed = true; return;
          }
        }
        if (!l || (r.u || 0) > (l.u || 0)) { mem[c].set(id, r); saveLocal(c, id, r); changed = true; }
      });
      if (first && !snap.metadata.fromCache) { // chỉ so với bản của MÁY CHỦ (bản trong bộ nhớ đệm có thể cũ hoặc thiếu, so với nó sẽ ghi đè nhầm lên mạng)
        first = false; sync.ready.add(c);
        for (const [id, l] of mem[c]) {
          if (c === 'days' && l.date < cutoff) continue;
          if (c === 'prefs' && id === 'passport' && remote.has(id)) continue; /* đã có bản trên mạng: Passport tự gộp rồi mới đẩy, không ghi đè cả bản */
          if (!delta && (l.u || 0) > (remote.get(id) || 0)) push(c, id, l);
        }
        // phần máy chủ chưa nhận (sửa lúc mất mạng, chưa đăng nhập, app tắt giữa chừng)
        for (const k of [...unsent]) {
          if (!k.startsWith(c + '/')) continue;
          const id = k.slice(c.length + 1), l = mem[c].get(id);
          if (!l || (l.u || 0) <= (remote.get(id) || 0)) sent(k);
          else if (delta) push(c, id, l);
        }
        if (!delta && !FULL.has(c)) marks.c[c] = { at: Date.now() - 864e5, full: Date.now() };
      }
      // nhớ đã nhận tới giờ nào của máy chủ (chỉ tin bản máy chủ, không tin bộ nhớ đệm)
      const mk = !first && !snap.metadata.fromCache && marks.c[c];
      if (mk) {
        let top = 0;
        for (const d of snap.docs) if (!d.metadata?.hasPendingWrites) top = Math.max(top, d.data()._s?.toMillis() || 0);
        if (top && (top > mk.at || !mk.real)) { mk.at = top; mk.real = true; }
        saveMarks();
      }
      if (changed) bus.emit('store', c);
      if (snap.metadata.fromCache) statusCb('đang chờ mạng…'); // dữ liệu lấy từ bộ nhớ đệm, chưa hỏi được máy chủ
      else if (!errs.last && !sync?.pending) statusCb('✓ đã đồng bộ');
    }, err => { if (delta) { delete marks.c[c]; saveMarks(); } noteErr(c, err); }));
  }
}

// ---------- file lưu trong máy ----------
export async function putAsset(id, blob, name = '') {
  if (!idb) throw new Error('trình duyệt không cho lưu file');
  await req(os('assets', 'readwrite').put({ id, blob, name, type: blob.type, size: blob.size }));
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
}
export async function getAsset(id) { return idb && id ? req(os('assets').get(id)) : undefined; }
// Mã của MỌI file đang có trong máy, đọc một lần (hỏi từng file một với hàng trăm video là hàng trăm lần đọc IndexedDB nối tiếp, chậm nhất trên điện thoại)
export async function assetKeys() {
  if (!idb) return new Set();
  try { return new Set(await req(os('assets').getAllKeys())); } catch { return new Set(); }
}
export async function hasAsset(id) { return !!(idb && id && (await req(os('assets').getKey(id)))); }
export async function delAsset(id) {
  if (!idb || !id) return;
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
  await req(os('assets', 'readwrite').delete(id));
}
export async function assetURL(id) {
  if (urls.has(id)) return urls.get(id);
  const a = await getAsset(id);
  if (!a) return null;
  const u = URL.createObjectURL(a.blob);
  urls.set(id, u);
  return u;
}
export async function usage() {
  try { const e = await navigator.storage.estimate(); return { used: e.usage || 0, quota: e.quota || 0 }; } catch { return null; }
}

// Chỉ dùng cho trang kiểm tra tự động (tests/index.html): xóa sạch dữ liệu TRONG BỘ NHỚ giữa các phép thử.
// Trang kiểm tra không mở IndexedDB và không đăng nhập, nên dữ liệu thật trong máy và trên mạng không bị đụng tới.
export function _resetForTests() {
  if (idb || sync) throw new Error('_resetForTests chỉ chạy được ở trang kiểm tra (không mở kho trong máy, không đồng bộ)');
  for (const c of COLS) mem[c].clear();
  marks = { uid: '', c: {} }; unsent.clear(); queue.clear(); clearTimeout(queueT); queueT = 0;
}
