// Sổ bầu trời: 10 ngăn, 160 ô. Chưa gặp hiện “?”, gặp mà lỡ hiện bóng đen; chạm món đã có để xem, bán bản thừa, ghép 3 → 1.
import * as sky from './sky.js';
import * as D from './sky-data.js';
import { paint, FRAMES } from './sky-art.js';
import { bus, esc, toast } from './util.js';
import { ask } from './ask.js';
import * as sfx from './sfx.js';
import { uiLang } from './i18n.js';

const t = (vi, en) => (uiLang === 'vi' ? vi : en);
const name = it => t(it.vi, it.en);
const tierName = i => t(...D.TIERS[i]);
let group = 'sea', box = null, dlg = null, shown = '', spin = 0;
const when = ms => new Date(ms).toLocaleString(uiLang === 'vi' ? 'vi-VN' : 'en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// dòng tóm tắt ở thẻ Bộ sưu tập: số đã có /60, chấm đỏ khi có món mới
export const entryHtml = () => `<button class="sky-entry" data-sky="book" aria-expanded="${open}"><span class="sky-eico">🌌</span><span class="grow"><b>${t('Sổ bầu trời', 'Sky log')}</b><small class="dim">${t('Vật thể lạ bay ngang khi bạn đang dùng app: chạm để bắt.', 'Strange objects fly by while you use the app: tap to catch.')}</small></span><b class="sky-num">${sky.count()}/${D.ITEMS.length}</b>${sky.newKinds().length ? '<i class="sky-red" aria-label="' + t('Có món mới', 'New') + '"></i>' : ''}<span class="sky-arrow">${open ? '▴' : '▾'}</span></button>`;
let open = false;
export const isOpen = () => open;
export function setOpen(v) { open = !!v; }

export function mount(el) { box = el; draw(); }
function draw() {
  if (!box?.isConnected) return;
  const v = sky.view(), fresh = sky.newKinds(), spare = sky.spareList(), worth = spare.reduce((n, c) => n + D.priceOf(c.k, c.s), 0);
  const gstat = g => D.ITEMS.filter(i => i.g === g && v.owned[i.id]).length;
  box.innerHTML = `${entryHtml()}${open ? `<div class="sky-book">
    <div class="sky-tabs">${D.GROUPS.map(([g, vi, en, ic]) => `<button class="sky-tab${g === group ? ' on' : ''}" data-sky="g" data-g="${g}">${ic} ${t(vi, en)} <small>${gstat(g)}/${D.ITEMS.filter(i => i.g === g).length}</small>${fresh.some(k => D.BY_ID[k]?.g === g) ? '<i class="sky-red"></i>' : ''}</button>`).join('')}</div>
    <div class="sky-grid">${D.ITEMS.filter(i => i.g === group).map(i => {
      const l = v.owned[i.id], seen = l || sky.missed(i.id);
      return `<button class="sky-cell t${i.tier}${l ? ' own' : ''}" data-sky="item" data-k="${i.id}" ${l ? '' : 'aria-disabled="true"'}>${seen ? '<canvas></canvas>' : '<span class="sky-q">?</span>'}<span class="nm gt">${l ? esc(name(i)) : seen ? t('Đã lỡ', 'Missed') : '???'}</span><span class="st">${l ? sky.stars(l[0].s) : ''}${l && l.length > 1 ? ` ×${l.length}` : ''}</span>${fresh.includes(i.id) ? '<i class="sky-red"></i>' : ''}</button>`;
    }).join('')}</div>
    <div class="sky-foot"><small class="dim">${t(`Đã nhận ${sky.coins()} 🪙 từ bán. Sổ luôn giữ bản cao sao nhất của mỗi món.`, `${sky.coins()} 🪙 earned from sales. The log always keeps your best copy.`)}</small><button class="btn" data-sky="sellall" ${spare.length ? '' : 'disabled'}>${t(`Bán hết bản trùng (${spare.length}) · +${worth} 🪙`, `Sell all duplicates (${spare.length}) · +${worth} 🪙`)}</button></div>
  </div>` : ''}`;
  box.querySelectorAll('.sky-cell canvas').forEach(cv => { const k = cv.closest('button').dataset.k; paint(cv, k, 0, { shadow: !v.owned[k] }); });
}

export function openItem(k) {
  const it = D.BY_ID[k], list = sky.view().owned[k]; if (!it || !list) return;
  sky.markSeen(k); shown = k;
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'skyDlg'; document.body.append(dlg);
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); else click(e); });
    dlg.addEventListener('close', () => { clearInterval(spin); shown = ''; draw(); });
  }
  body();
  if (!dlg.open) dlg.showModal();
  clearInterval(spin);
  let f = 0;
  spin = setInterval(() => { const cv = dlg.querySelector('.sky-big'); if (!cv || document.hidden || document.documentElement.dataset.motion === 'off') return; paint(cv, shown, ++f % FRAMES); }, 110);
}
function body() {
  const it = D.BY_ID[shown], list = sky.view().owned[shown]; if (!list) { dlg.close(); return; }
  const rows = [3, 2, 1].map(s => {
    const all = list.filter(c => c.s === s); if (!all.length) return '';
    const extra = D.spares(list).filter(c => c.s === s);
    return `<div class="sky-row"><span class="sky-st">${sky.stars(s)}</span><span class="grow"><b>×${all.length}</b><small class="dim">${all.slice(0, 3).map(c => when(c.t)).join(' · ')}${all.length > 3 ? ' …' : ''}</small></span>
      ${extra.length ? `<button class="btn" data-sky="sell" data-s="${s}">${t('Bán 1', 'Sell 1')} · +${D.priceOf(shown, s)} 🪙</button>` : ''}${D.fusable(list, s) ? `<button class="btn primary" data-sky="fuse" data-s="${s}">${t(`Ghép 3 → 1 ★`, `Fuse 3 → 1 ★`)}${'★'.repeat(s)}</button>` : ''}</div>`;
  }).join('');
  dlg.innerHTML = `<div class="sky-d t${it.tier}"><div class="sky-stage"><canvas class="sky-big"></canvas></div><h3 class="gt">${esc(name(it))}</h3><div class="sky-meta"><span class="sky-tier">${tierName(it.tier)}</span><span class="sky-st">${sky.stars(list[0].s)}</span><span class="dim">${t(`${list.length} bản`, `${list.length} cop${list.length > 1 ? 'ies' : 'y'}`)}</span></div>${rows}<div class="sky-dfoot"><small class="dim">${t('Ba bản cùng số sao ghép thành một bản cao hơn một sao.', 'Three copies with the same stars fuse into one with a star more.')}</small><button class="btn" data-sky="close">${t('Đóng', 'Close')}</button></div></div>`;
  paint(dlg.querySelector('.sky-big'), shown);
}

async function click(e) {
  const b = e.target.closest('[data-sky]'); if (!b) return;
  const a = b.dataset.sky, s = +b.dataset.s;
  if (a === 'close') { dlg.close(); return; }
  if (a === 'sell') {
    const k = shown, extra = D.spares(sky.view().owned[k]).filter(c => c.s === s).pop(); if (!extra) return;
    if (!await ask(t(`Bán 1 ${D.BY_ID[k].vi} ${s} sao lấy ${D.priceOf(k, s)} 🪙?`, `Sell one ${D.BY_ID[k].en} (${s}★) for ${D.priceOf(k, s)} 🪙?`))) return;
    const got = sky.sell([extra.id]); if (got) { sfx.play('reward'); toast(`+${got} 🪙`); }
    body(); draw();
  } else if (a === 'fuse') {
    const k = shown;
    if (!await ask(t(`Ghép 3 bản ${s} sao thành 1 bản ${s + 1} sao?`, `Fuse three ${s}★ copies into one ${s + 1}★?`))) return;
    if (sky.fuse(k, s)) { sfx.play('unlock'); toast(t(`✨ Ghép được bản ${s + 1} sao`, `✨ Fused a ${s + 1}★ copy`)); }
    body(); draw();
  }
}
// bấm trong khung sổ ở Passport (passport.js gọi khi nút có data-sky); trả true nếu đã xử lý
export async function tap(b) {
  const a = b.dataset.sky;
  if (a === 'book') { open = !open; draw(); }
  else if (a === 'g') { group = b.dataset.g; draw(); }
  else if (a === 'item') { if (b.getAttribute('aria-disabled')) toast(sky.missed(b.dataset.k) ? t('Bạn đã lỡ món này, lần sau nhé.', 'You missed this one. Next time!') : t('Chưa gặp món này.', 'Not seen yet.')); else openItem(b.dataset.k); }
  else if (a === 'sellall') {
    const spare = sky.spareList(), worth = spare.reduce((n, c) => n + D.priceOf(c.k, c.s), 0); if (!spare.length) return;
    if (!await ask(t(`Bán hết ${spare.length} bản trùng lấy ${worth} 🪙? Bản cao sao nhất của mỗi món được giữ lại.`, `Sell all ${spare.length} duplicates for ${worth} 🪙? Your best copy of each is kept.`))) return;
    const got = sky.sell(spare.map(c => c.id)); if (got) { sfx.play('reward'); toast(`+${got} 🪙`); }
    draw();
  }
}
export function show(k) { open = true; if (D.BY_ID[k]) group = D.BY_ID[k].g; draw(); openItem(k); }
bus.on('skychange', () => { draw(); if (dlg?.open) body(); });
