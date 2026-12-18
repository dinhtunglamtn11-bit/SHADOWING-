// Phần cửa hàng của đồ hồ sơ và đồ mới của Lame: ô thẻ, hình xem trước chuyển động, danh sách điều kiện.
import { BY_ID, CATS, HOME_FR, HOME_BG, check } from './data.js';
import { LABEL } from '../rare/data.js';
import { addView } from '../rare/stage.js';
import { rfxOn } from '../rare/live.js';
import { uiLang } from '../i18n.js';
import { lameGrid } from '../pass-lame.js';
import { avatar, FRAME, BACK } from './art-profile.js';
import { AURA, IDLE, SAY } from './art-lame.js';

const t = (vi, en) => (uiLang === 'vi' ? vi : en);
const fmt = n => Math.floor(n).toLocaleString(uiLang === 'vi' ? 'vi-VN' : 'en-US');
const PLAY_ICON = { pat: '🖐️', highfive: '✋', tickle: '🤭', feed: '🧁', catch: '🎈', drag: '✊', umbrella: '☂️', photo: '📸', rps: '✌️', hide: '🌳', drum: '🥁', fortune: '🔮', fly: '⭐', duet: '🎹' };

let bare = null;
const lameImg = items => { if (!bare) { const g = lameGrid({}, items); bare = document.createElement('canvas'); bare.width = 16; bare.height = 26; const k = bare.getContext('2d'); g.forEach((row, y) => row.forEach((col, x) => { if (col) { k.fillStyle = col; k.fillRect(x, y, 1, 1); } })); } return bare; };

// cỡ canvas của từng loại (điểm ảnh CSS)
const SIZE = { av: [96, 96], fr: [200, 86], bg: [200, 86], idle: [104, 104], aura: [104, 104], play: [104, 104], say: [150, 66] };
function paint(c, it, w, h, time, items) {
  if (it.cat === 'av') { c.scale(w / 100, h / 100); c.translate(4, 4); c.scale(0.92, 0.92); avatar(c, it.key, time, false, items); }
  else if (it.cat === 'bg' || it.cat === 'fr') {
    const W = 300, H = 128; c.scale(w / W, h / H);
    if (it.cat === 'bg') { c.beginPath(); c.roundRect(0, 0, W, H, 16); c.clip(); BACK[it.key](c, W, H, time, false); }
    else { c.beginPath(); c.roundRect(8, 8, W - 16, H - 16, 14); c.fillStyle = '#4a4266'; c.fill(); FRAME[it.key](c, W, H, time, false); }
  } else if (it.cat === 'say') {
    SAY[it.key].draw(c, w, h, time); c.fillStyle = SAY[it.key].ink; c.font = '700 15px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t('Xin chào!', 'Hello!'), w / 2, h / 2);
  } else {
    const u = w / (it.cat === 'play' ? 30 : 40); c.scale(u, u); c.translate((w / u - 16) / 2, it.cat === 'play' ? 3 : 11);
    c.imageSmoothingEnabled = false; c.drawImage(lameImg(items), 0, 0);
    if (it.cat === 'aura') AURA[it.key](c, time, 0);
    else if (it.cat === 'idle') { const a = IDLE[it.key]; a.draw(c, time, (time * 1000 / a.ms) % 1, { step: Math.floor(time / 3) }); }
    else { c.font = '7px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(PLAY_ICON[it.key], 18, 4 + Math.sin(time * 3)); }
  }
}
export function art(id, items, { big = false, locked = false, anim = true } = {}) {
  const it = BY_ID[id], [w0, h0] = SIZE[it.cat], k = big ? Math.min(2, Math.floor(Math.min(320, innerWidth - 80) / w0 * 10) / 10) : 1, w = w0 * k, h = h0 * k;
  const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1);
  cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.className = `st-art st-${it.cat}${locked ? ' locked' : ''}`;
  const draw = time => { const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.save(); paint(c, it, w, h, time, items); c.restore(); };
  draw(1.6);
  if (anim && rfxOn()) addView({ el: cv, draw, auto: true });
  return cv;
}

export const rows = (id, st, subOf) => check(BY_ID[id], st, subOf);
export const eligible = (id, st, subOf) => rows(id, st, subOf).every(r => r.ok);
export const tierName = id => ({ c: t('Thường', 'Common'), h: t('Hiếm', 'Rare'), t: t('Huyền thoại', 'Legendary') })[BY_ID[id].tier];
export const homeNote = id => { const it = BY_ID[id], v = it.cat === 'fr' ? HOME_FR[it.key] : it.cat === 'bg' ? HOME_BG[it.key] : ''; return v ? t(`HOME có thêm: ${v}.`, `HOME gains: ${v}.`) : ''; };
export function note(id) {
  const c = BY_ID[id].cat;
  const base = { av: t('Ảnh đại diện trên thẻ LV ở mục Nhiệm vụ.', 'Your avatar on the LV card.'), fr: t('Khung quanh thẻ LV.', 'A frame around your LV card.'), bg: t('Nền của thẻ LV.', 'A background for your LV card.'),
    idle: t('Lúc bạn không chạm, thỉnh thoảng Lame tự làm trò này.', 'Lame does this now and then while idle.'), aura: t('Hiệu ứng đi theo Lame ở góc màn hình. Mỗi lúc dùng một hiệu ứng.', 'An effect that follows Lame. One at a time.'),
    play: t('Giữ tay trên Lame để mở bảng trò chơi. Chơi cho vui, không thưởng xu.', 'Press and hold Lame to open the games. Just for fun.'), say: t('Kiểu bong bóng khi Lame nói.', 'The look of Lame’s speech bubble.') }[c];
  return [base, homeNote(id)].filter(Boolean).join(' ');
}
const label = (r, nameOf) => (r.k === 'item' ? t('Đã có món: ', 'Owns: ') + nameOf(r.id) : r.k === 'common' ? `${t('Đồ thường ngăn', 'Common items in')} ${r.sub} (${r.pct}%)` : LABEL[r.k][uiLang === 'vi' ? 0 : 1]);
export const condHtml = (id, st, subOf, nameOf, esc) => `<ul class="rr-cond">${rows(id, st, subOf).map(r => `<li class="${r.ok ? 'ok' : ''}"><span>${r.ok ? '✓' : '○'} ${esc(label(r, nameOf))}</span><b>${fmt(Math.min(r.have, r.need))}/${fmt(r.need)}</b><i class="rr-bar"><b style="width:${Math.round(Math.min(1, r.need ? r.have / r.need : 1) * 100)}%"></b></i></li>`).join('')}</ul>`;

export function card(i, st, subOf, { own, used, price, name, esc }) {
  const list = rows(i.id, st, subOf), done = list.filter(r => r.ok).length, open = done === list.length;
  const pct = Math.round(list.reduce((n, r) => n + Math.min(1, r.need ? r.have / r.need : 1), 0) / list.length * 100);
  const foot = own ? (used ? '★ ' + t('Đang dùng', 'In use') : '✓') : open ? '🪙 ' + fmt(price) : `🔒 ${done}/${list.length}<i class="rr-bar"><b style="width:${pct}%"></b></i>`;
  return `<button class="pp-card rr st st-c-${BY_ID[i.id].cat}${BY_ID[i.id].tier === 'c' ? '' : ' rr-' + BY_ID[i.id].tier}${own ? ' own' : open ? ' open' : ' locked'}${used ? ' used' : ''}" data-id="${i.id}"><span class="cv"></span><span class="nm gt">${esc(name)}</span><span class="pr">${foot}</span></button>`;
}
export function section(tier, inner, n, total) {
  const title = tier === 'c' ? t('Thường', 'Common') : `✦ ${tier === 't' ? t('Huyền thoại', 'Legendary') : t('Hiếm', 'Rare')}`;
  return `<h4 class="rr-h rr-${tier}">${title} <small>${n}/${total}</small></h4><div class="pp-grid rr-grid st-grid">${inner}</div>`;
}
export function mount(root, items) {
  for (const b of root.querySelectorAll('.pp-card.st')) { const slot = b.querySelector('span.cv'); if (slot) slot.replaceWith(art(b.dataset.id, items, { locked: b.classList.contains('locked') })); }
  root.querySelectorAll('.pp-card.st canvas').forEach(c => c.classList.add('cv'));
}
export const catNote = sub => { const k = Object.keys(CATS).find(c => CATS[c].sub === sub); return k ? note(Object.values(BY_ID).find(x => x.cat === k).id).split(' HOME')[0] : ''; };
