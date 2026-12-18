// AQUA: thanh Sắp xếp + Lọc dùng chung cho Mua cá, Mua trang trí, Cá của tôi, Sổ và Đua.
// Mỗi danh sách tự nói nó có kiểu sắp xếp / bộ lọc nào; trạng thái nhớ trong G.ui.sf[khóa] (không lưu lên máy chủ).
import { RANKS, RANK_NAME } from './species.js';
import { esc } from '../util.js';

export const SORT_NAME = { name: 'Tên A–Z', low: 'Giá thấp → cao', high: 'Giá cao → thấp', rank: 'Hạng', stat: 'Chỉ số mạnh nhất', days: 'Số ngày nuôi' };
export const FILTER_NAME = { buy: 'Mua được ngay', own: 'Đã có', fit: 'Hợp bể này' };

export const sfState = (G, key) => ((G.ui.sf ||= {})[key] ||= { sort: '', rank: '', buy: false, own: false, fit: false });
export const sfActive = (G, key) => { const s = sfState(G, key); return !!(s.sort || s.rank || s.buy || s.own || s.fit); };

// opts: sorts (mảng khóa), filters (mảng: 'buy' | 'own' | 'fit'), rank (true: có lọc theo hạng), ownLabel (đổi chữ “Đã có”)
export function sfBar(G, key, opts = {}) {
  const { sorts = [], filters = [], rank = false, ownLabel } = opts, st = sfState(G, key);
  const sort = sorts.length ? `<label class="aq-sfl">Xếp <select data-sf="sort" data-key="${key}" aria-label="Sắp xếp"><option value="">Mặc định</option>${sorts.map(k => `<option value="${k}"${st.sort === k ? ' selected' : ''}>${SORT_NAME[k]}</option>`).join('')}</select></label>` : '';
  const rk = rank ? `<label class="aq-sfl">Hạng <select data-sf="rank" data-key="${key}" aria-label="Lọc theo hạng"><option value="">Mọi hạng</option>${RANKS.map(r => `<option value="${r}"${st.rank === r ? ' selected' : ''}>${RANK_NAME[r]}</option>`).join('')}</select></label>` : '';
  const chips = filters.map(k => `<button type="button" class="btn aq-chip${st[k] ? ' primary' : ''}" data-a="sf" data-key="${key}" data-k="${k}" aria-pressed="${!!st[k]}">${esc(k === 'own' && ownLabel ? ownLabel : FILTER_NAME[k])}</button>`).join('');
  return `<div class="aq-sf">${sort}${rk}${chips}</div>`;
}

// items: mảng bất kỳ; get: { name, price, rank (số), stat (số), days (số), buy (bool), own (bool), fit (bool), rankId (mã hạng) }
export function sfApply(G, key, items, get, opts = {}) {
  const st = sfState(G, key), { sorts = [], filters = [], rank = false } = opts;
  let list = items.slice();
  if (rank && st.rank) list = list.filter(x => get.rankId(x) === st.rank);
  for (const k of filters) if (st[k]) list = list.filter(x => get[k](x));
  const by = {
    name: (a, b) => get.name(a).localeCompare(get.name(b), 'vi'),
    low: (a, b) => get.price(a) - get.price(b) || get.name(a).localeCompare(get.name(b), 'vi'),
    high: (a, b) => get.price(b) - get.price(a) || get.name(a).localeCompare(get.name(b), 'vi'),
    rank: (a, b) => get.rank(b) - get.rank(a) || get.name(a).localeCompare(get.name(b), 'vi'),
    stat: (a, b) => get.stat(b) - get.stat(a),
    days: (a, b) => get.days(b) - get.days(a),
  };
  if (st.sort && sorts.includes(st.sort) && by[st.sort]) list.sort(by[st.sort]);
  return list;
}

// nút lọc bật/tắt (đi qua ACTIONS)
export const SF_ACTIONS = {
  sf(G, d) { const st = sfState(G, d.key); st[d.k] = !st[d.k]; },
};
// ô chọn: gắn trong aqua.js (sự kiện change); trả về true nếu đã xử lý
export function sfChange(G, el) {
  if (!el.dataset.sf) return false;
  sfState(G, el.dataset.key)[el.dataset.sf] = el.value;
  return true;
}

export const EMPTY = (G, key) => `<p class="aq-note">Không có gì hợp bộ lọc. <button type="button" class="btn" data-a="sfReset" data-key="${key}">Bỏ lọc</button></p>`;
SF_ACTIONS.sfReset = (G, d) => { G.ui.sf[d.key] = { sort: '', rank: '', buy: false, own: false, fit: false }; };
