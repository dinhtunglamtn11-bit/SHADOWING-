// Hộp xác nhận và thanh “Hoàn tác” theo style của app (thay cho confirm của trình duyệt).
//   if (!await ask('Xóa thẻ này?')) return;                       → true khi bấm nút đồng ý
//   await ask(msg, { ok: 'Bỏ khỏi chỗ này', cancel: 'Hỏi tiếp' })  → nhãn nút tự đặt
//   undoable('Đã chuyển 40 thẻ', () => { …ghi store… })             → chạy ngay, hiện thanh “↩ Hoàn tác” vài chục giây
import { esc } from './util.js';
import * as store from './store.js';
import { tr, trLines } from './i18n.js';
const T = s => { const a = tr(s); return a !== s ? a : trLines(s); }; /* cả câu trước (khóa nhiều dòng cũ của confirm), không khớp thì dịch từng dòng */

const DANGER = /^(Xóa|Bỏ |Huỷ|Hủy|Cho nhân viên|Thay |Đăng xuất)|không thể|Không thể/;
// kiểm tra tự động đặt ask.answer = () => true / false để khỏi hiện hộp
export async function ask(msg, o = {}) {
  if (typeof ask.answer === 'function') return !!ask.answer(msg, o);
  msg = String(msg);
  const danger = o.danger ?? DANGER.test(msg);
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.className = 'fcl-dlg dup-dlg ask-dlg' + (danger ? ' ask-danger' : '');
    d.setAttribute('role', 'alertdialog');
    const lines = T(msg).split('\n'), head = lines.shift();
    d.innerHTML = `<div class="hd"><span class="grow">${danger ? '⚠ ' : '❓ '}${esc(trLines(o.title || (danger ? 'Cẩn thận' : 'Xác nhận')))}</span></div>
      <div class="bd"><div class="ask-msg"><b>${esc(head)}</b>${lines.length ? '\n' + esc(lines.join('\n')) : ''}</div>
        <div class="row ask-btns"><button class="btn" data-no>${esc(trLines(o.cancel || 'Hủy'))}</button><button class="btn primary ${danger ? 'ask-warn' : ''}" data-yes>${esc(trLines(o.ok || (danger ? 'Đồng ý, làm đi' : 'Đồng ý')))}</button></div></div>`;
    document.body.appendChild(d); d.showModal();
    const end = v => { d.close(); d.remove(); res(v); };
    d.addEventListener('click', e => { if (e.target.closest('[data-yes]')) end(true); else if (e.target === d || e.target.closest('[data-no]')) end(false); });
    d.addEventListener('cancel', e => { e.preventDefault(); end(false); });
    (danger ? d.querySelector('[data-no]') : d.querySelector('[data-yes]')).focus(); /* việc nguy hiểm: mặc định nút Hủy, bấm Enter nhầm cũng không mất gì */
  });
}

// ---------- thanh Hoàn tác ----------
let bar = null, tm = 0, lastFn = null;
export function undoBar(msg, onUndo, ms = 12000) {
  if (!bar) { bar = document.createElement('div'); bar.id = 'undoBar'; bar.setAttribute('role', 'status'); document.body.appendChild(bar); bar.addEventListener('click', e => { if (e.target.closest('[data-u]')) { const f = lastFn; hide(); try { f?.(); } catch (er) { console.warn(er); } } else if (e.target.closest('[data-c]')) hide(); }); }
  lastFn = onUndo;
  bar.innerHTML = `<span class="ub-t">${esc(trLines(msg))}</span><button class="btn primary" data-u>↩ ${esc(trLines('Hoàn tác'))}</button><button class="btn" data-c aria-label="${esc(trLines('Đóng'))}">✕</button>`;
  bar.classList.add('show'); clearTimeout(tm); tm = setTimeout(hide, ms);
}
function hide() { clearTimeout(tm); lastFn = null; bar?.classList.remove('show'); }
export const undoBarOpen = () => !!bar?.classList.contains('show');
export const closeUndoBar = hide;

// Chạy fn (ghi store đồng bộ) và hiện thanh Hoàn tác: bấm thì mọi bản ghi fn đã đổi quay về như trước.
// after: gọi sau khi hoàn tác (để vẽ lại màn). Trả về kết quả của fn.
export function undoable(msg, fn, after, ms) {
  const { rec, result } = store.track(fn);
  if (rec.size) undoBar(msg, () => { const n = store.revert(rec); after?.(n); }, ms);
  return result;
}
