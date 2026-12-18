// Phần cửa hàng của hàng Hiếm / Huyền thoại: đo điều kiện, ô thẻ (khóa = bóng đen + còn thiếu gì), hình chuyển động, hộp chi tiết.
import { BY_ID, LABEL, check, isRare } from './data.js';
import { metrics, DAY_KEYS } from './stats.js';
import { loadArt, paintPreview, addView, ART } from './stage.js';
import { rfxOn } from './live.js';
import { uiLang } from '../i18n.js';
import { lameGrid } from '../pass-lame.js';

const t = (vi, en) => (uiLang === 'vi' ? vi : en);
const vi = () => (uiLang === 'vi' ? 0 : 1);
const fmt = n => Math.floor(n).toLocaleString(uiLang === 'vi' ? 'vi-VN' : 'en-US');
let DECO = null; // hình xem trước của nền, khung, danh hiệu, hiệu ứng mua, giao diện
export const ready = () => Promise.all([loadArt(), import('./deco.js').then(m => { DECO = m; })]);

// items: mọi món cửa hàng; own(id); cards: số nước đã có thẻ; P: dữ liệu Passport. Trả về { st, grew } (grew: mức cao nhất có tăng, cần lưu)
export function state({ items, own, countries, P }) {
  const st = metrics(P.rs || {});
  let grew = false;
  for (const k of DAY_KEYS) if (st[k] > (P.rs?.[k] || 0)) { (P.rs ||= {})[k] = st[k]; grew = true; }
  const com = {}, hiem = {}; let shop = 0, rideRare = 0;
  for (const i of items) {
    if (!i.shop) continue;
    const has = own(i.id), r = BY_ID[i.id];
    if (has) shop++;
    if (!r && !i.sty) { const c = (com[i.sub] ||= [0, 0]); c[1]++; if (has) c[0]++; }
    else if (has && r?.tier === 'h') { hiem[r.g] = (hiem[r.g] || 0) + 1; if (r.g === 'ride') rideRare++; }
  }
  Object.assign(st, { ccs: countries, com, hiem, rideRare, shop, has: own });
  return { st, grew };
}
export const rows = (id, st) => check(BY_ID[id], st);
export const eligible = (id, st) => rows(id, st).every(r => r.ok);
const ratio = r => (r.need ? Math.min(1, r.have / r.need) : 1);
const label = r => (r.k === 'prev' ? `${LABEL.prev[vi()]}: ${BY_ID[r.id][uiLang === 'vi' ? 'vi' : 'en']}` : LABEL[r.k][vi()]) + (r.k === 'common' ? ` (${r.pct}%)` : '');
export const tierName = id => (BY_ID[id].tier === 't' ? t('Huyền thoại', 'Legendary') : t('Hiếm', 'Rare'));

// món còn khóa: tô đen mọi nét đã vẽ (bóng đen)
function shade(cv) {
  const c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = '#120c28'; c.fillRect(0, 0, cv.width, cv.height); c.restore();
}

// hình của một món: canvas size×size, chuyển động khi đang nằm trong màn hình; locked = chỉ thấy bóng đen
export function art(id, size, { locked = false, anim = true } = {}) {
  const it = BY_ID[id], cv = document.createElement('canvas');
  cv.className = 'rr-art' + (locked ? ' locked' : '');
  const draw = time => {
    if (DECO?.PREVIEW[it.key]) DECO.preview(cv, it, time, size, rfxOn());
    else if (ART || it.act) paintPreview(cv, it, lameGrid, time, size, rfxOn());
    if (locked) shade(cv);
  };
  cv.style.width = cv.style.height = size + 'px';
  const still = it.act ? 1.1 : 1.6;
  ready().then(() => { draw(still); if (anim && !locked && rfxOn()) addView({ el: cv, draw, auto: true }); }).catch(() => {});
  return cv;
}

export function card(i, st, { own, used, price, name, esc }) {
  const list = rows(i.id, st), done = list.filter(r => r.ok).length, open = done === list.length, has = own;
  const pct = Math.round(list.reduce((n, r) => n + ratio(r), 0) / list.length * 100);
  const foot = has ? (used ? '★ ' + t('Đang dùng', 'In use') : '✓') : open ? '🪙 ' + fmt(price) : `🔒 ${done}/${list.length}<i class="rr-bar"><b style="width:${pct}%"></b></i>`;
  return `<button class="pp-card rr rr-${i.rare}${has ? ' own' : open ? ' open' : ' locked'}${used ? ' used' : ''}" data-id="${i.id}"><span class="cv"></span><span class="nm gt">${esc(name)}</span><span class="pr">${foot}</span></button>`;
}
export function section(tier, inner, n, total) {
  return `<h4 class="rr-h rr-${tier}">✦ ${tier === 't' ? t('Huyền thoại', 'Legendary') : t('Hiếm', 'Rare')} <small>${n}/${total}</small></h4><div class="pp-grid rr-grid">${inner}</div>`;
}
export function mount(root) {
  for (const b of root.querySelectorAll('.pp-card.rr:not(.st)')) b.querySelector('.cv').replaceWith(Object.assign(art(b.dataset.id, 104, { locked: b.classList.contains('locked') }), { id: '' }));
  root.querySelectorAll('.pp-card.rr:not(.st) canvas').forEach(c => c.classList.add('cv'));
}
// danh sách điều kiện trong hộp chi tiết
export function condHtml(id, st, esc) {
  return `<ul class="rr-cond">${rows(id, st).map(r => `<li class="${r.ok ? 'ok' : ''}"><span>${r.ok ? '✓' : '○'} ${esc(label(r))}</span><b>${fmt(Math.min(r.have, r.need))}/${fmt(r.need)}${r.k === 'course' ? '%' : ''}</b><i class="rr-bar"><b style="width:${Math.round(ratio(r) * 100)}%"></b></i></li>`).join('')}</ul>`;
}
export { isRare };
