// AQUA: các bảng (cửa hàng, cá và ao, thẻ cá, khách đặt và chợ, nhiệm vụ, sổ). Mỗi bảng trả về HTML;
// bấm nút có data-a thì ACTIONS[data-a] chạy, xong bảng tự vẽ lại.
import { WAY } from './doit.js';
import { esc } from '../util.js';
import { ask } from '../ask.js';
import { BY_ID, SPECIES, RANKS, RANK_NAME, RANK_COLOR, STAT_NAME } from './species.js';
import { DECOR, DECOR_ID, SIZE, FX, decorArt, effectText, TIER_NAME } from './decor.js';
import { TANK_CONDS, TRAIL_CONDS } from './cond.js';
import * as C from './catalog.js';
import * as R from './rules.js';
import { fishThumb } from './art.js';
import { sfx, decorSound } from './sound.js';
import { sfBar, sfApply, sfState, EMPTY } from './sf.js';

export const h = (strings, ...v) => strings.reduce((out, s, i) => out + s + (i < v.length ? (Array.isArray(v[i]) ? v[i].join('') : v[i] ?? '') : ''), '');
const thumbs = new Map();
// ảnh nhỏ: ghi ra data URL một lần rồi dùng lại. Chưa có thì để trống, điền dần cho bảng mở ngay.
const picTag = k => `<img class="aq-pic" ${thumbs.has(k) ? `src="${thumbs.get(k)}"` : `data-thumb="${k}"`} alt="">`;
export const pic = (sp, color = 0, dim = false) => picTag(sp + '|' + (color ? 1 : 0) + (dim ? 'd' : ''));
export const decorPic = id => picTag('d:' + id);
function makeThumb(k) {
  if (k.startsWith('d:')) return decorArt(k.slice(2), 0).toDataURL();
  const [sp, f] = k.split('|');
  return fishThumb(sp, +f[0], f.endsWith('d')).toDataURL();
}
let filling = false;
export function fillThumbs(root) {
  if (filling) return;
  filling = true;
  const step = () => {
    const t0 = performance.now();
    for (const img of root.querySelectorAll('img[data-thumb]')) {
      const k = img.dataset.thumb;
      if (!thumbs.has(k)) { if (performance.now() - t0 > 10) return void setTimeout(step, 16); thumbs.set(k, makeThumb(k)); }
      img.src = thumbs.get(k); img.removeAttribute('data-thumb');
    }
    filling = false;
  };
  setTimeout(step, 0);
}
export const rankTag = r => `<i class="aq-rank" style="--c:${RANK_COLOR[r]}">${RANK_NAME[r]}</i>`;
const btn = (a, label, x = {}, cls = '', off = false) => `<button class="btn ${cls}" data-a="${a}" ${Object.entries(x).map(([k, v]) => `data-${k}="${esc(String(v))}"`).join(' ')}${off ? ` disabled title="${esc(typeof off === 'string' ? off : '')}"` : ''}>${label}</button>${typeof off === 'string' && off ? `<small class="aq-why">${esc(off)}</small>` : ''}`;
// luật chung: nút chỉ sáng khi bấm có tác dụng; không thì xám (disabled) kèm lý do nhỏ. off = false | true | chữ lý do
const lack = (have, cost, unit = 'vỏ') => (have >= cost ? false : `Thiếu ${cost - have} ${unit}`);
const tabs = (key, cur, list) => `<div class="aq-tabs">${list.map(([v, label]) => btn('ui', label, { k: key, v }, String(cur) === String(v) ? 'primary' : '')).join('')}</div>`;
// danh sách điều kiện của một món (nút mở / đóng bằng ui.cOpen)
const condRows = list => `<div class="aq-conds">${list.map(c => (c.ok ? `<small class="ok">✓ ${esc(c.text)}</small>` : c.go ? btn('go', '✗ ' + esc(c.text) + ' ›', { to: c.go, id: c.id || '', cc: c.cc || '' }, 'aq-link') : `<small class="no">✗ ${esc(c.text)}</small>`)).join('')}</div>`;
function gate(G, key, name, conds) { // { tri, rows, miss }: nút tam giác, danh sách khi mở, số điều kiện còn thiếu
  if (!conds.length) return { tri: '', rows: '', miss: 0 };
  const miss = conds.filter(c => !c.ok).length, open = !!G.ui.cOpen?.[key];
  return { miss, rows: open ? condRows(conds) : '', tri: `<button type="button" class="btn aq-tri ${miss ? 'miss' : 'ok'}${open ? ' open' : ''}" data-a="condOpen" data-id="${key}" aria-expanded="${open}" aria-label="Điều kiện mua ${esc(name)}: ${miss ? 'còn thiếu' : 'đủ'}" title="${miss ? 'Còn thiếu điều kiện' : 'Đủ điều kiện'}">${open ? '▴' : '▾'}</button>` };
}
const buyRow = (tri, buttons) => `<div class="aq-buyrow">${tri}${buttons}</div>`;
const bar = (v, max, color) => `<span class="aq-meter"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%;background:${color}"></i></span>`;
export const heartsHtml = n => `<span class="aq-hearts${n <= 1 ? ' low' : n >= 10 ? ' max' : ''}">${'♥'.repeat(Math.max(0, n))}<s>${'♥'.repeat(Math.max(0, 10 - n))}</s></span>`;
const where = f => (f.tank === 'pond' ? 'Ao dự trữ' : f.tank === 'album' ? 'Bộ sưu tầm' : 'Bể ' + C.TANK[f.tank].name);
const STARS = g => '★'.repeat(g) + '☆'.repeat(5 - g);

// kiểu sắp xếp và bộ lọc hợp với từng danh sách
const SF = {
  buy: { sorts: ['name', 'low', 'high'], filters: ['buy', 'own', 'fit'], ownLabel: 'Đã từng nuôi' },
  decor: { sorts: ['name', 'low', 'high'], filters: ['buy', 'own'] },
  mine: { sorts: ['name', 'rank', 'stat', 'days'], filters: ['fit'], rank: true },
  book: { sorts: ['name'], filters: ['own'], ownLabel: 'Đã gặp' },
  race: { sorts: ['name', 'rank', 'stat'], filters: [], rank: true },
};
export { SF };
// ---------- cửa hàng ----------
function shop(G) {
  const { S, ui } = G, E = G.env(), tid = S.cur, t = S.tanks[tid];
  const tab = ui.shop || 'fish';
  let body = '';
  if (tab === 'fish') {
    const r = ui.rank || 'C';
    const list = SPECIES.filter(s => s.rank === r);
    const cmemo = {}, cond = s => (cmemo[s.id] ||= R.conditions(S, E, s.id, tid));
    const shown = sfApply(G, 'buy', list, { name: s => s.name, price: s => s.price, buy: s => cond(s).every(c => c.ok), own: s => !!S.book[s.id], fit: s => s.env.includes(C.TANK[tid].env) }, SF.buy);
    body = tabs('rank', r, RANKS.map(x => [x, RANK_NAME[x]])) + (r === 'E' || r === 'L'
      ? `<p class="aq-note">Cá ${RANK_NAME[r]} không bán: chúng tự ghé thăm bể. Gặp thì chụp ảnh rồi kết thân.</p><div class="aq-grid">${list.map(s => `<div class="aq-card">${pic(s.id, 0, !S.guests[s.id])}<b>${S.guests[s.id] ? s.name : '???'}</b></div>`).join('')}</div>`
      : `<p class="aq-note">Cá mua về vào bể ${C.TANK[tid].name}; bể đầy thì vào ao dự trữ.</p>${sfBar(G, 'buy', SF.buy)}<div class="aq-grid">${shown.map(s => {
        const conds = cond(s), miss = conds.filter(c => !c.ok), own = !!S.book[s.id];
        const need = conds.filter(c => c.t !== 'coin'), open = !!ui.cOpen?.[s.id], allOk = need.every(c => c.ok);
        const tri = need.length ? `<button type="button" class="btn aq-tri ${allOk ? 'ok' : 'miss'}${open ? ' open' : ''}" data-a="condOpen" data-id="${s.id}" aria-expanded="${open}" aria-label="Điều kiện mua ${esc(s.name)}: ${allOk ? 'đủ' : 'còn thiếu'}" title="${allOk ? 'Đủ điều kiện' : 'Còn thiếu điều kiện'}">${open ? '▴' : '▾'}</button>` : '';
        return `<div class="aq-card aq-fishcard${miss.length ? ' locked' : ''}" data-hl="${s.id}">${pic(s.id, 0, miss.some(c => c.t !== 'coin') && !own)}<b>${s.name}</b><div class="aq-pricerow"><small>${s.price} xu${own ? ' · đã từng nuôi' : ''}</small></div>
          ${open ? `<div class="aq-conds">${need.map(c => (c.ok ? `<small class="ok">✓ ${esc(c.text)}</small>` : c.go ? btn('go', '✗ ' + esc(c.text) + ' ›', { to: c.go, id: c.id || '', cc: c.cc || '' }, 'aq-link') : `<small class="no">✗ ${esc(c.text)}</small>`)).join('')}</div>` : ''}
          ${buyRow(tri, btn('buyFish', 'Mua', { sp: s.id }, 'primary', miss.length ? (miss[0].t === 'coin' ? lack(E.coins(), s.price, 'xu') : 'Chưa đủ điều kiện') : false))}</div>`;
      }).join('') || EMPTY(G, 'buy')}</div>`);
  } else if (tab === 'decor') {
    const f = ui.fx || 'all';
    const list = sfApply(G, 'decor', DECOR.filter(d => f === 'all' || (f === 'pretty' ? d.pretty : f === 'mine' ? S.decor[d.id] : d.fx === f)), { name: d => d.name, price: d => d.price, buy: d => !S.decor[d.id] && (d.shell ? S.shell : E.coins()) >= d.price && !R.missing(S, E, d.conds, tid).length, own: d => !!S.decor[d.id] }, SF.decor);
    body = `<div class="aq-row"><select data-sel="fx"><option value="all">Tất cả</option><option value="mine">Đồ đang có</option><option value="pretty">Chỉ để đẹp</option>${Object.entries(FX).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select>
      <small>Bể này: ${R.effectCount(S, tid)}/${C.decorSlots(t.lv)} ô tác dụng</small></div>
      <p class="aq-note">${Object.keys(R.fxPoints(S, tid).pts).map(k => `${FX[k][0]}: cấp ${R.fxLevel(S, tid, k)}`).join(' · ') || 'Chưa bật. Điểm cùng loại: 2 → cấp 1, 6 → cấp 2, 14 (có món Xịn) → cấp 3.'}</p>
      ${sfBar(G, 'decor', SF.decor)}<div class="aq-grid">${list.map(d => {
        const mine = S.decor[d.id], here = mine?.tank === tid;
        const g = gate(G, 'decor-' + d.id, d.name, mine ? [] : d.conds.map(c => R.checkCond(S, E, c, tid)));
        const lacks = g.miss ? 'Chưa đủ điều kiện' : d.shell ? lack(S.shell, d.price) : lack(E.coins(), d.price, 'xu');
        return `<div class="aq-card${g.miss ? ' locked' : ''}" data-hl="${d.id}">${btn('tryDecor', decorPic(d.id), { id: d.id }, 'aq-picbtn')}<b>${d.name}</b><div class="aq-pricerow"><small>${TIER_NAME[d.tier]} · ${effectText(d)}${d.fx ? ` · ${SIZE[d.size].pts}đ` : ''}</small></div>${g.rows}
        ${buyRow(g.tri, !mine ? btn('buyDecor', `Mua ${d.price} ${d.shell ? 'vỏ sò' : 'xu'}`, { id: d.id }, 'primary', lacks) : here ? btn('delDecor', 'Cất đi', { id: d.id }) : btn('putDecor', mine.tank ? 'Chuyển sang bể này' : 'Đặt vào bể', { id: d.id }, 'primary'))}</div>`;
      }).join('') || EMPTY(G, 'decor')}</div>`;
  } else if (tab === 'tank') {
    const look = (kind, names, prices, label) => {
      const next = names.findIndex((_, i) => !t[kind + 's'].includes(i) && !R.lookNeed(E, kind, i).ok), n = next < 0 ? null : R.lookNeed(E, kind, next);
      return `<h4>${label}</h4><div class="aq-row wrap">${names.map((name, i) => { const own = t[kind + 's'].includes(i), q = R.lookNeed(E, kind, i);
        return btn('look', `${name}${own ? '' : ` · ${prices[i]} vỏ`}`, { kind, i }, t[kind] === i ? 'primary' : '', own ? false : !q.ok ? `Cần ${q.want} món ${q.sub}` : lack(S.shell, prices[i])); }).join('')}</div>${n ? `<p class="aq-note">Mẫu “${names[next]}” cần ${n.want} món thường ở ngăn ${n.sub} của cửa hàng (đang có ${n.own}).</p>` : ''}`;
    };
    const tk = C.TANK[tid];
    body = `<h4>Các bể</h4><div class="aq-grid">${C.TANKS.map(x => `<div class="aq-card"><span class="aq-swatch" style="background:linear-gradient(${x.water[0]},${x.water[1]})"></span><b>${x.name}</b><small>${x.perk}</small>${S.tanks[x.id] ? btn('tank', x.id === tid ? 'Đang xem' : 'Xem bể', { id: x.id }, '', x.id === tid) : (() => { const g = gate(G, 'tank-' + x.id, x.name, (TANK_CONDS[x.id] || []).map(c => R.checkCond(S, E, c, tid))); return `<div class="aq-pricerow"><small>${x.price} xu</small></div>${g.rows}` + buyRow(g.tri, btn('buyTank', 'Mở bể', { id: x.id }, 'primary', g.miss ? 'Chưa đủ điều kiện' : lack(E.coins(), x.price, 'xu'))); })()}</div>`).join('')}</div>
      <h4>Sức chứa bể ${tk.name}: ${C.CAPS[t.cap]} con</h4>${t.cap < C.CAPS.length - 1 ? btn('upgrade', `Nới lên ${C.CAPS[t.cap + 1]} con · ${C.CAP_PRICE[t.cap + 1]} vỏ`, {}, 'primary', lack(S.shell, C.CAP_PRICE[t.cap + 1])) : '<small>Đã rộng nhất.</small>'}
      ${look('bg', tk.bg, C.BG_PRICE, 'Nền bể')}${look('sub', tk.sub, C.SUB_PRICE, 'Đáy bể')}${look('frame', tk.frame, C.FRAME_PRICE, 'Khung bể')}${t.lv >= 20 ? '<p class="aq-note">Bể cấp 20: khung vàng.</p>' : ''}`;
  } else if (tab === 'aid') {
    body = `<p class="aq-note">Đồ đua dùng một lần. Vé quay: thường ${S.tickets}, vé Ao làng ${S.common}.</p><div class="aq-grid">${C.AIDS.map(a => `<div class="aq-card"><b>${a.name}</b><small>${a.note}</small><small>đang có ${S.aids[a.id] || 0}</small>${btn('buyAid', `${a.price} vỏ`, { id: a.id }, 'primary', lack(S.shell, a.price))}</div>`).join('')}
      <div class="aq-card"><b>Vé quay Ao làng</b><small>quay buff cho cá Thường</small><small>đang có ${S.common}</small>${btn('buyTicket', `${C.POND_TICKET} vỏ`, {}, 'primary', lack(S.shell, C.POND_TICKET))}</div></div>`;
  } else {
    body = `<p class="aq-note">Gắn đuôi ở thẻ cá. Bể này hiện ${C.trailSlots(t.lv)} con.</p><div class="aq-grid">${C.TRAILS.map(x => { const g = gate(G, 'trail-' + x.id, x.name, S.trails[x.id] ? [] : (TRAIL_CONDS[x.id] || []).map(c => R.checkCond(S, E, c, tid))); return `<div class="aq-card"><span class="aq-swatch" style="background:${x.color}"></span><b>${x.name}</b>${S.trails[x.id] ? '<small class="ok">✓ đã có</small>' : `<div class="aq-pricerow"><small>${x.price} vỏ</small></div>${g.rows}` + buyRow(g.tri, btn('buyTrail', 'Mua', { id: x.id }, 'primary', g.miss ? 'Chưa đủ điều kiện' : lack(S.shell, x.price)))}</div>`; }).join('')}</div>`;
  }
  return tabs('shop', tab, [['fish', 'Cá'], ['decor', 'Trang trí'], ['tank', 'Bể'], ['aid', 'Đồ đua'], ['trail', 'Đuôi']]) + body;
}

// ---------- cá và ao ----------
function fishList(G) {
  const { S, ui } = G, tab = ui.list || 'tank';
  const place = tab === 'tank' ? S.cur : tab;
  const all = R.fishList(S, place), E = G.env();
  const list = sfApply(G, 'mine', all, { name: f => R.fishName(f), rank: f => RANKS.indexOf(BY_ID[f.sp].rank), rankId: f => BY_ID[f.sp].rank, stat: f => Math.max(...R.statsOf(S, f.id)), days: f => f.days || 0, fit: f => BY_ID[f.sp].env.includes(C.TANK[f.tank === 'pond' || f.tank === 'album' ? S.cur : f.tank].env) }, SF.mine);
  const t = S.tanks[S.cur];
  return tabs('list', tab, [['tank', `Bể ${C.TANK[S.cur].name}`], ['pond', `Ao (${R.fishList(S, 'pond').length})`], ['album', `Sưu tầm (${R.fishList(S, 'album').length})`]])
    + (tab === 'tank' ? `<p class="aq-note">${all.length}/${C.CAPS[t.cap]} con · đi làm ${t.workers.length}/${C.WORKERS[t.cap]}</p>` : `<p class="aq-note">${tab === 'pond' ? 'Trong ao: không đói, không lên cấp.' : 'Cá nuôi đủ ngày, ở đây mãi.'}</p>`)
    + sfBar(G, 'mine', SF.mine) + `<div class="aq-grid">${list.map(f => `<div class="aq-card">${btn('fish', pic(f.sp, f.color), { id: f.id }, 'aq-picbtn')}<b>${esc(R.fishName(f))}</b><small>cấp ${f.lv} · ${f.hearts <= 1 && R.inTank(f) ? '<span class="no">♥ 1!</span>' : '♥ ' + f.hearts} · ${f.days || 0} ngày</small></div>`).join('') || (all.length ? EMPTY(G, 'mine') : '<p class="aq-note">Chưa có cá. Vào Mua.</p>')}</div>`;
}

function fishCard(G) {
  const { S, ui } = G, E = G.env(), id = ui.fish, f = S.fish[id];
  if (!f) return '<p class="aq-note">Con cá này không còn ở đây.</p>';
  if (R.inTank(f)) R.refreshSta(S, id, E);
  const s = BY_ID[f.sp], in_ = R.inTank(f), stats = R.statsOf(S, id), job = C.jobOf(s), t = S.tanks[f.tank];
  const price = R.marketPrice(S, f, E.day), mates = R.fishList(S, f.tank).filter(m => m.sp === f.sp && m.id !== id);
  const places = Object.keys(S.tanks).filter(x => x !== f.tank); // đã vào bể thì không quay lại ao
  const next = ui.roll?.id === id ? ui.roll.next : null;
  return h`<div class="aq-hero">${pic(f.sp, f.color)}<div><h3>${esc(R.fishName(f))} ${rankTag(s.rank)}</h3>
    <small>${s.name}${f.color ? ' · màu đột biến' : ''} · ${where(f)} · ${C.NATURES[f.nature].name} (${C.NATURES[f.nature].note})</small>
    ${heartsHtml(f.hearts)}</div></div>
  <div class="aq-row"><input class="aq-name" maxlength="16" placeholder="Đặt tên" value="${esc(f.name)}">${btn('rename', `Đổi tên${C.NAME_PRICE(f.named) ? ` · ${C.NAME_PRICE(f.named)} vỏ` : ''}`, { id }, '', lack(S.shell, C.NAME_PRICE(f.named) || 0))}${in_ ? btn('callName', 'Gọi ra', { id }) : ''}</div>
  <div class="aq-stats">
    <span>Cấp ${f.lv}/${R.maxLv(f)} (${R.STAGE_NAME[R.stage(f)]})</span>${R.atMax(f) ? bar(1, 1, '#ffd84d') : bar(f.xp, R.xpNeed(f), '#6ab8ff')}
    <span>Thể lực ${Math.round(f.sta)}</span>${bar(f.sta, 100, f.sta < 30 ? '#e8424a' : '#5fbf6a')}
    ${stats.map((v, i) => `<span>${STAT_NAME[i]} ${v} <em>${STARS(f.gene[i])}</em></span>${bar(v, 140, '#c8a8ff')}`)}
  </div>
  <p class="aq-note">Đã nuôi ${f.days}/${C.DAYS_NEED[s.rank]} ngày để vào bộ sưu tầm.${f.born ? ' Cá đẻ ra: bán nửa giá.' : ''}</p>
  <h4>Buff</h4>
  <div class="aq-row wrap">${f.buffs.map((b, i) => `<span class="aq-chip">${R.buffText(b)}${b?.k === 'special' ? `<small>${C.BUFF[b.id].good}; ${C.BUFF[b.id].bad}</small>` : ''}</span>`)}</div>
  ${!R.atMax(f) ? '<small class="aq-note">Cấp tối đa mới quay buff.</small>' : next ? `<div class="aq-box"><b>Kết quả mới:</b><div class="aq-row wrap">${next.map(b => `<span class="aq-chip new">${R.buffText(b)}${b.k === 'special' ? `<small>${C.BUFF[b.id].good}; ${C.BUFF[b.id].bad}</small>` : ''}</span>`).join('')}</div>${btn('keepRoll', 'Lấy bộ mới', {}, 'primary')}${btn('dropRoll', 'Giữ bộ cũ')}</div>`
    : `<div class="aq-row wrap">Khóa ô: <select data-sel="lock"><option value="-1">không</option>${[0, 1, 2].filter(i => f.buffs[i]).map(i => `<option value="${i}">ô ${i + 1} (+${C.LOCK_BUFF} vỏ)</option>`).join('')}</select>
      ${btn('roll', `Quay · ${C.ROLL_PRICE[s.rank]} vỏ`, { id, pay: 'shell' }, 'primary', lack(S.shell, C.ROLL_PRICE[s.rank]))}${S.tickets ? btn('roll', `Dùng vé (${S.tickets})`, { id, pay: 'ticket' }) : ''}${s.rank === 'C' && S.common ? btn('roll', `Vé Ao làng (${S.common})`, { id, pay: 'common' }) : ''}</div>`}
  ${in_ ? h`<h4>Trò (${f.tricks.length}/3)</h4>
    <div class="aq-row wrap">${f.tricks.map(x => `<span class="aq-chip">${C.TRICK[x].name} ${btn('perform', 'Diễn', { id, t: x })}${btn('forget', 'Quên', { id, t: x })}</span>`) || ''}</div>
    <div class="aq-row wrap"><select data-sel="trick">${C.TRICKS.filter(x => !f.tricks.includes(x.id)).map(x => `<option value="${x.id}" ${ui.trick === x.id ? 'selected' : ''}>${x.name} · ♥${x.hearts} · ${C.trickFee(x)} vỏ</option>`)}</select>${btn('teach', 'Dạy trò', { id }, '', (tr => (tr ? R.canTeach(S, id, tr) : 'Đã biết hết trò'))(ui.trick && !f.tricks.includes(ui.trick) ? ui.trick : C.TRICKS.find(x => !f.tricks.includes(x.id))?.id) || false)}${btn('train', 'Luyện tập (−10 thể lực)', { id }, '', f.sta < 10 ? 'Cá mệt, cho ăn đã' : false)}</div>
    <small class="aq-note">${C.TRICK[ui.trick || C.TRICKS.find(x => !f.tricks.includes(x.id))?.id] ? (x => `Khi đua: ${x.race}. Trong bể: ${x.other}.`)(C.TRICK[ui.trick || C.TRICKS.find(x => !f.tricks.includes(x.id)).id]) : ''}</small>
    <h4>Hiệu ứng đuôi</h4>
    <div class="aq-row wrap">${btn('setTrail', 'Không', { id, t: '' }, f.trail ? '' : 'primary')}${C.TRAILS.filter(x => S.trails[x.id]).map(x => btn('setTrail', x.name, { id, t: x.id }, f.trail === x.id ? 'primary' : ''))}${Object.keys(S.trails).length ? '' : '<small>Chưa có (Mua → Đuôi).</small>'}</div>
    ${job ? `<h4>Nghề: ${C.JOBS[job][0]}</h4><div class="aq-row"><small>${C.JOBS[job][1]}</small>${btn('work', t.workers.includes(id) ? 'Cho nghỉ việc' : 'Cho đi làm', { id }, t.workers.includes(id) ? '' : 'primary')}</div>` : ''}
    <h4>Sinh sản</h4>
    ${mates.length ? `<div class="aq-row wrap"><select data-sel="mate">${mates.map(m => `<option value="${m.id}" ${ui.mate === m.id ? 'selected' : ''}>${esc(R.fishName(m))} (cấp ${m.lv})</option>`).join('')}</select>
      ${S.genes ? `<label><input type="checkbox" data-sel="sure" ${ui.sure ? 'checked' : ''}> dùng gen hiếm (${S.genes}): chắc ra đột biến</label>` : ''}
      <select data-sel="lockg"><option value="">Không khóa gen</option>${[0, 1, 2, 3].map(i => `<option value="gene:${i}" ${ui.lockg === 'gene:' + i ? 'selected' : ''}>Giữ ${STAT_NAME[i]} của con này</option>`).join('')}<option value="color:0" ${ui.lockg === 'color:0' ? 'selected' : ''}>Giữ màu của con này</option>${[0, 1, 2].filter(i => f.buffs[i]).map(i => `<option value="buff:${i}" ${ui.lockg === 'buff:' + i ? 'selected' : ''}>Truyền buff ô ${i + 1}</option>`).join('')}</select>
      ${btn('breed', 'Ghép đôi', { id }, 'primary')}</div>` : `<small class="aq-note">Cần thêm một ${s.name} nữa trong cùng bể.</small>`}` : ''}
  <h4>Chuyển chỗ</h4>
  <div class="aq-row wrap">${places.map(x => btn('move', `${C.TANK[x].name}${R.moveFee(f, x) ? ` · ${R.moveFee(f, x)} vỏ` : ''}`, { id, to: x }, '', lack(S.shell, R.moveFee(f, x) || 0)))}${R.canAlbum(f) ? btn('album', 'Vào bộ sưu tầm', { id }, 'primary') : ''}</div>
  ${R.sellable(f) ? `<h4>Bán ở chợ: ${price} vỏ sò</h4><div class="aq-scores">${R.marketScore(S, f).rows.map(([n, v, max]) => `<span>${n}</span><span>${v}/${max}</span>`).join('')}</div>${btn('sell', `Bán · ${price} vỏ`, { id })}` : ''}`;
}

// ---------- khách đặt, chợ ----------
function orders(G) {
  const { S, ui } = G, E = G.env(), tab = ui.trade || 'order', lv = R.maxTankLv(S);
  let body = '';
  if (tab === 'order') {
    if (lv < C.NEED.order) body = `<p class="aq-note">Khách đặt mở ở bể cấp ${C.NEED.order}.</p>`;
    else {
      R.ensureOrders(S, E);
      body = `<p class="aq-note">Đã giao ${S.stats.delivered} đơn.</p>` + S.orders.map(o => {
        if (o.wait) return `<div class="aq-box dim">Đang chờ khách mới (${Math.max(1, Math.ceil((o.wait - E.now) / 60000))} phút).</div>`;
        const fit = R.fishList(S).filter(f => R.fitsOrder(S, o, f.id));
        return `<div class="aq-box"><b>${o.who}</b> cần ${R.orderText(o)} · trả <b>${o.pay} vỏ sò</b>
          <div class="aq-row wrap">${fit.length ? `<select data-sel="o_${o.id}">${fit.map(f => `<option value="${f.id}">${esc(R.fishName(f))} · cấp ${f.lv} · ${R.orderPay(S, o, f.id)} vỏ</option>`).join('')}</select>${btn('deliver', 'Giao', { o: o.id }, 'primary')}` : '<small>Chưa có con hợp.</small>'}
          ${o.haggled ? '' : btn('haggle', 'Ra giá lại', { o: o.id })}${btn('reject', 'Từ chối', { o: o.id })}${btn('swap', 'Đổi đơn · 30 vỏ', { o: o.id }, '', lack(S.shell, 30))}</div></div>`;
      }).join('');
    }
  } else {
    if (lv < C.NEED.market) body = `<p class="aq-note">Chợ cá mở ở bể cấp ${C.NEED.market}.</p>`;
    else {
      const seer = Object.keys(S.tanks).some(t => R.jobsIn(S, t).seer);
      const days = Array.from({ length: 7 }, (_, i) => R.addDay(E.day, i - 6)).concat(seer ? [R.addDay(E.day, 1)] : []);
      const line = r => `<div class="aq-chart"><b>${RANK_NAME[r]}</b>${days.map(d => { const v = R.dayFactor(d, r); return `<i style="height:${Math.round((v - .8) * 100)}px" class="${d === E.day ? 'now' : d > E.day ? 'next' : ''}" title="${Math.round(v * 100)}%"></i>`; }).join('')}<small>${Math.round(R.dayFactor(E.day, r) * 100)}%</small></div>`;
      const list = R.fishList(S).filter(f => R.sellable(f));
      body = `<p class="aq-note">Giá 7 ngày qua${seer ? ' (cột nhạt: ngày mai)' : ''}. Đã bán hôm nay ${S.sold.d === E.day ? S.sold.n : 0}/5.</p>${['C', 'U', 'R'].map(line).join('')}
        <div class="aq-grid">${list.map(f => `<div class="aq-card">${btn('fish', pic(f.sp, f.color), { id: f.id }, 'aq-picbtn')}<b>${esc(R.fishName(f))}</b><small>${where(f)}</small>${btn('sell', `${R.marketPrice(S, f, E.day)} vỏ`, { id: f.id }, 'primary')}</div>`).join('') || '<p class="aq-note">Chưa có cá để bán.</p>'}</div>`;
    }
  }
  return tabs('trade', tab, [['order', 'Khách đặt'], ['market', 'Chợ cá']]) + body;
}

// ---------- nhiệm vụ ----------
function quests(G) {
  const { S } = G, E = G.env();
  R.ensureQuests(S, E);
  const lv = R.maxTankLv(S), t = S.tanks[S.cur];
  const row = (q, i, kind) => {
    const d = R.questDef(q.id), done = q.p >= d.n;
    const act = q.got ? '<b class="ok">✓</b>' : done ? btn('claim', 'Nhận', { k: kind, i }, 'primary') : WAY[d.ev] ? btn('doit', 'Làm', { ev: d.ev }) : '<i></i>';
    return `<div class="aq-quest${q.got ? ' got' : ''}"><span>${d.text}</span>${bar(q.p, d.n, done ? '#5fbf6a' : '#6ab8ff')}<small>${q.p}/${d.n}</small>${act}</div>`;
  };
  const bonds = Object.entries(S.bonds);
  return h`<p class="aq-note">Bể ${C.TANK[S.cur].name} cấp ${t.lv}${t.lv < 20 ? ` · còn ${t.lv * 2 - t.qp} nhiệm vụ nữa lên cấp` : ' (tối đa)'}</p>
  ${R.claimable(S) > 1 ? `<div class="aq-row">${btn('claimAll', `Nhận hết (${R.claimable(S)})`, {}, 'primary')}</div>` : ''}
  <h4>Việc hôm nay: làm hết ${S.daily.list.length} việc · mỗi việc ${S.daily.pay} vỏ</h4>${S.daily.list.map((q, i) => row(q, i, 'daily'))}
  <small class="aq-note">Đủ ${S.daily.choose} việc được rương ${S.daily.pay * 2} vỏ${S.daily.choose >= 5 ? ' và 1 vé quay' : ''}. ${S.daily.chest ? '✓ đã mở' : ''} Làm thêm vẫn nhận vỏ, nhưng chỉ ${S.daily.choose} việc đầu mỗi ngày tính lên cấp bể.</small>
  <h4>Việc tuần · 200 vỏ</h4>${S.weekly.list.map((q, i) => row(q, i, 'weekly'))}
  <h4>Việc nhanh · 10 vỏ</h4>${R.quickResting(S, { now: Date.now() }) ? `<small class="aq-note">Xong rồi. Việc mới sau ${Math.ceil((S.quick.at - Date.now()) / 60000)} phút.</small>` : S.quick ? (d => `<div class="aq-quest"><span>${d.text}</span>${bar(S.quick.p, d.n, '#ffb02e')}<small>${S.quick.p}/${d.n}</small>${WAY[d.ev] ? btn('doit', 'Làm', { ev: d.ev }) : '<i></i>'}</div>`)(R.questDef(S.quick.id)) : '<small class="aq-note">Mở ở bể cấp 2.</small>'}
  ${bonds.length ? `<h4>Kết thân</h4>${bonds.map(([sp, b]) => { const st = b.steps[b.i]; return st ? `<div class="aq-quest">${pic(sp)}<span>${BY_ID[sp].name}: ${st[2]} (bước ${b.i + 1}/${b.steps.length})</span>${bar(b.n, st[1], '#ff5c8a')}<small>${b.n}/${st[1]}</small></div>` : ''; }).join('')}` : ''}
  <h4>Mở khóa theo cấp bể</h4><ul class="aq-unlock">${C.TANK_UNLOCK.map(([n, what]) => `<li class="${lv >= n ? 'ok' : ''}">Cấp ${n}: ${what}</li>`)}</ul>`;
}

// ---------- sổ ----------
function book(G) {
  const { S, ui } = G, tab = ui.book || 'fish';
  let body = '';
  if (tab === 'fish') {
    const r = ui.rank || 'C';
    body = `<p class="aq-note">${Object.keys(S.book).length}/${SPECIES.length} loài. Cứ đủ 10 loài mở một nền bể.</p>` + tabs('rank', r, RANKS.map(x => [x, RANK_NAME[x]]))
      + sfBar(G, 'book', SF.book) + `<div class="aq-grid">${sfApply(G, 'book', SPECIES.filter(s => s.rank === r), { name: s => s.name, own: s => !!S.book[s.id] }, SF.book).map(s => `<div class="aq-card">${pic(s.id, 0, !S.book[s.id])}<b>${S.book[s.id] ? s.name : '???'}</b><small>${S.book[s.id] ? S.book[s.id].split('-').reverse().join('/') : ''}</small></div>`).join('')}</div>`;
  } else if (tab === 'guest') {
    const rare = SPECIES.filter(s => s.rank === 'E' || s.rank === 'L');
    body = `<p class="aq-note">Sổ ghé thăm ${Object.keys(S.guests).length}/30. Chọn “Tìm bạn đời” cho loài đã thu nạp: nó có thể ghé để làm bạn.</p><div class="aq-grid">${rare.map(s => `<div class="aq-card">${pic(s.id, 0, !S.guests[s.id])}<b>${S.guests[s.id] || S.bonds[s.id] ? s.name : '???'}</b>${rankTag(s.rank)}<small>Thích: ${R.guestLikes(s.id)}</small>${S.guests[s.id] ? btn('seek', S.seek[s.rank] === s.id ? '✓ Đang tìm bạn đời' : 'Tìm bạn đời', { sp: s.id }, S.seek[s.rank] === s.id ? 'primary' : '') : ''}</div>`).join('')}</div>`;
  } else if (tab === 'medal') {
    body = `<p class="aq-note">Cúp Đại dương: ${S.cups} · Trận thắng: ${S.stats.wins}</p><div class="aq-grid">${C.MEDALS.map(m => `<div class="aq-card${S.medals[m.id] ? '' : ' locked'}"><b>🏅 ${m.name}</b><small>${m.how}</small><small>Mở: ${m.gives}</small><small>${S.medals[m.id] ? '✓ ' + S.medals[m.id].split('-').reverse().join('/') : 'chưa đạt'}</small></div>`).join('')}</div>`;
  } else {
    body = S.log.map(l => `<div class="aq-log"><small>${l.d.split('-').reverse().slice(0, 2).join('/')}</small> ${esc(l.text)}</div>`).join('') || '<p class="aq-note">Chưa có gì.</p>';
  }
  return tabs('book', tab, [['fish', 'Sổ cá'], ['guest', 'Ghé thăm'], ['medal', 'Huy chương'], ['log', 'Nhật ký']]) + body;
}

// ---------- thức ăn, đồ chơi ----------
function food(G) {
  const { S } = G, E = G.env(), tid = S.cur;
  return `<div class="aq-grid">${C.FOODS.map(f => {
    const cost = R.foodCost(S, tid, f.id), left = R.flakeLeft(S, E, tid), locked = f.id === 'bait' && R.maxTankLv(S) < C.NEED.food_bait;
    return `<div class="aq-card"><b>${f.name}</b><small>${f.note}</small><small>+${f.sta} thể lực${f.id === 'flake' ? ` · còn ${Math.max(0, left)} lượt` : ''}</small>
      ${f.id === 'bait' ? `<select data-sel="bait"><option value="f">Nước ngọt</option><option value="r">San hô</option><option value="d">Biển sâu</option><option value="i">Băng giá</option><option value="o">Đại dương</option><option value="m">Ngập mặn</option></select>` : ''}
      ${btn('feed', locked ? 'Cấp 15' : cost ? `${cost} xu` : 'Miễn phí', { food: f.id }, 'primary', locked ? 'Bể cấp 15 mới mở' : f.id === 'flake' && left <= 0 ? 'Hết lượt hôm nay' : (cost && E.coins() < cost ? lack(E.coins(), cost, 'xu') : false))}</div>`;
  }).join('')}</div><p class="aq-note">Bữa đầu trong ngày: +10 kinh nghiệm, +1 tim. Đói 3 ngày: −1 tim.</p>`;
}
const TOOLS = [
  ['', '🖐 Tay', 'chạm, gõ, vẽ'], ['hand', '🍤 Đút ăn', 'đút tận miệng'], ['torch', '🔦 Đèn pin', 'soi cá đang ngủ'], ['ball', '⚽ Bóng', 'cá húc bóng'], ['ring', '⭕ Vòng', 'dụ cá nhảy qua'],
  ['mirror', '🪞 Gương', 'cá chọi xòe vây'], ['feather', '🪶 Lông vũ', 'kéo cho cá đuổi'], ['magnify', '🔍 Theo dõi', 'phóng to một con'], ['hat', '🎩 Đội mũ', 'đổi mũ, kính'], ['net', '🥅 Vợt', 'chuyển chỗ cá'],
];
function toys(G) {
  const { S } = G, tool = G.tank.view.tool;
  return `<div class="aq-grid">${TOOLS.map(([id, name, note]) => `<div class="aq-card"><b>${name}</b><small>${note}</small>${btn('tool', tool === id ? 'Đang cầm' : 'Cầm', { id }, tool === id ? 'primary' : '')}</div>`).join('')}
    <div class="aq-card"><b>😗 Huýt sáo</b><small>cả đàn bơi lại</small>${btn('whistle', 'Huýt', {}, 'primary')}</div></div>
    <h4>Bể</h4><div class="aq-row wrap">${btn('arrange', '🧱 Sắp xếp', {}, 'primary')}${btn('photo', '📷 Chụp ảnh')}${btn('full', '⛶ Ngắm bể')}<button class="btn" type="button" data-pop="focus">🎯 Tập trung</button>${btn('trails', S.opt.trails === false ? '✨ Bật đuôi' : '✨ Tắt đuôi')}${S.cups ? btn('cup', S.tanks[S.cur].cup ? '🏆 Cất cúp' : '🏆 Bày cúp') : ''}</div>`;
}

export const PANELS = { food: ['Cho ăn', food], toys: ['Đồ chơi', toys], shop: ['Cửa hàng', shop], fishes: ['Cá và ao', fishList], fish: ['Thẻ cá', fishCard], trade: ['Khách và chợ', orders], quests: ['Nhiệm vụ', quests], book: ['Sổ', book] };

// ---------- việc khi bấm ----------
// mỗi hàm nhận (G, dữ liệu nút). Trả về chuỗi lỗi để báo, hoặc không trả gì.
const ok = (G, err, sound = 'coin') => { if (err) return err; sfx(sound); };
export const ACTIONS = {
  ui(G, d) { G.ui[d.k] = d.v; },
  go(G, d) { G.goto(d.to, d); },
  condOpen(G, d) { const o = (G.ui.cOpen ||= {}); o[d.id] = !o[d.id]; sfx('bubble'); },
  buyFish(G, d) {
    const r = R.buyFish(G.S, G.env(), d.sp, G.S.cur);
    if (r.err) return r.err;
    sfx('coin'); setTimeout(() => sfx('plop'), 200);
    G.say(r.where === 'pond' ? `Bể đầy: ${BY_ID[d.sp].name} vào ao dự trữ.` : `${BY_ID[d.sp].name} đã vào bể!`);
  },
  buyDecor(G, d) { const err = R.buyDecor(G.S, G.env(), d.id); if (err) return err; sfx('coin'); decorSound(DECOR_ID[d.id]); R.placeDecor(G.S, G.env(), d.id, G.S.cur); },
  putDecor(G, d) { return ok(G, R.placeDecor(G.S, G.env(), d.id, G.S.cur), 'place'); },
  delDecor(G, d) { R.removeDecor(G.S, d.id); sfx('place'); },
  tryDecor(G, d) { decorSound(DECOR_ID[d.id]); return false; },
  buyTank(G, d) { const err = R.buyTank(G.S, G.env(), d.id); if (err) return err; G.switchTank(d.id); sfx('open'); G.close(); },
  tank(G, d) { G.switchTank(d.id); G.close(); },
  upgrade(G) { return ok(G, R.upgradeTank(G.S, G.S.cur), 'open'); },
  look(G, d) { return ok(G, R.setLook(G.S, G.S.cur, d.kind, +d.i, G.env()), 'scene'); },
  buyAid(G, d) { return ok(G, R.buyAid(G.S, d.id)); },
  buyTicket(G) { if (!R.payShell(G.S, C.POND_TICKET)) return 'Chưa đủ vỏ sò'; G.S.common++; sfx('coin'); },
  buyTrail(G, d) { return ok(G, R.buyTrail(G.S, d.id, G.env())); },
  fish(G, d) { G.ui.fish = d.id; G.ui.roll = null; G.ui.mate = G.ui.lockg = ''; G.show('fish'); },
  rename(G, d) { const err = R.rename(G.S, G.env(), d.id, G.field('.aq-name')); return ok(G, err, 'happy'); },
  callName(G, d) { const f = G.S.fish[d.id]; if (f.tank !== G.S.cur) G.switchTank(f.tank); G.close(); setTimeout(() => G.tank.callName(d.id), 200); },
  roll(G, d) { const r = R.roll(G.S, G.env(), d.id, +(G.ui.lock ?? -1), d.pay); if (r.err) return r.err; G.ui.roll = { id: d.id, next: r.next }; G.ui.lock = -1; sfx('trick'); },
  keepRoll(G) { R.keepRoll(G.S, G.ui.roll.id, G.ui.roll.next); R.checkMedals(G.S, G.env()); G.ui.roll = null; sfx('levelup'); },
  dropRoll(G) { G.ui.roll = null; sfx('bubble'); },
  teach(G, d) {
    const f = G.S.fish[d.id], trick = G.ui.trick && !f.tricks.includes(G.ui.trick) ? G.ui.trick : C.TRICKS.find(x => !f.tricks.includes(x.id))?.id;
    const err = R.canTeach(G.S, d.id, trick);
    if (err) return err;
    G.lesson(d.id, trick);
    return false;
  },
  train(G, d) { const err = R.canTeach(G.S, d.id, 'spin') === 'Cá phải đang ở trong bể' ? 'Cá phải đang ở trong bể' : ''; if (err) return err; R.refreshSta(G.S, d.id, G.env()); if (G.S.fish[d.id].sta < 10) return 'Cá mệt, cho ăn đã.'; G.lesson(d.id, ''); return false; },
  forget: async (G, d) => { if (!(await ask(`Cho cá quên trò “${C.TRICK[d.t].name}”? Học lại phải trả phí lần nữa.`))) return false; R.forget(G.S, d.id, d.t); sfx('sulk'); },
  perform(G, d) { const f = G.S.fish[d.id]; if (f.tank !== G.S.cur) G.switchTank(f.tank); G.close(); setTimeout(() => G.tank.showTrick(d.id, d.t), 200); },
  setTrail(G, d) { return ok(G, R.setTrail(G.S, d.id, d.t), 'shell'); },
  work(G, d) { return ok(G, R.toggleWork(G.S, G.env(), d.id), 'happy'); },
  breed(G, d) {
    const f = G.S.fish[d.id], mates = R.fishList(G.S, f.tank).filter(m => m.sp === f.sp && m.id !== d.id);
    const mate = mates.find(m => m.id === G.ui.mate) || mates[0];
    const [k, i] = (G.ui.lockg || '').split(':');
    const r = R.breed(G.S, G.env(), d.id, mate?.id, { sure: !!G.ui.sure, locks: k ? [{ k, i: +i, from: 'a' }] : [] });
    if (r.err) return r.err;
    sfx('happy'); G.say(`Có ${r.n} trứng, nở sau ${r.days} ngày.`); G.close();
    setTimeout(() => G.tank.celebrate([d.id, mate.id]), 200);
  },
  async move(G, d) {
    const f = G.S.fish[d.id], fee = R.moveFee(f, d.to);
    if (fee && !(await ask(`Chuyển sang bể ${C.TANK[d.to].name} tốn ${fee} vỏ sò. Chuyển nhé?`))) return false;
    return ok(G, R.moveTo(G.S, G.env(), d.id, d.to), 'plop');
  },
  async album(G, d) {
    const f = G.S.fish[d.id];
    if (!(await ask(`Đưa ${R.fishName(f)} vào bộ sưu tầm? Cá nghỉ ngơi trong đó, muốn thả lại vào bể lúc nào cũng được.`))) return false;
    const err = R.toAlbum(G.S, d.id);
    if (err) return err;
    sfx('album'); G.album(d.id);
  },
  async sell(G, d) {
    const f = G.S.fish[d.id], price = R.marketPrice(G.S, f, G.env().day);
    if (!(await ask(`Bán ${R.fishName(f)} lấy ${price} vỏ sò? Bán rồi không lấy lại được.`))) return false;
    const r = R.sell(G.S, G.env(), d.id);
    if (r.err) return r.err;
    sfx('deliver'); G.say(`+${r.price} vỏ sò`); if (G.ui.panel === 'fish') G.show('fishes');
  },
  async deliver(G, d) {
    const id = G.ui['o_' + d.o] || G.root.querySelector(`[data-sel="o_${d.o}"]`)?.value, f = G.S.fish[id];
    if (!f || !(await ask(`Giao ${R.fishName(f)} cho khách? Cá sẽ đi luôn.`))) return false;
    const r = R.deliver(G.S, G.env(), d.o, id);
    if (r.err) return r.err;
    sfx('deliver'); G.say(`+${r.pay} vỏ sò`);
  },
  haggle(G, d) { const r = R.haggle(G.S, G.env(), d.o); if (r.err) return r.err; sfx(r.ok ? 'happy' : 'sulk'); G.say(r.ok ? 'Khách chịu trả thêm 20%!' : 'Khách bỏ đi, 30 phút nữa có khách.'); },
  reject(G, d) { R.rejectOrder(G.S, G.env(), d.o); sfx('sulk'); },
  swap(G, d) { return ok(G, R.swapOrder(G.S, G.env(), d.o), 'shell'); },
  claim(G, d) { const r = R.claim(G.S, G.env(), d.k, +d.i); if (r.err) return r.err; sfx('shell'); if (r.chest) { sfx('d_chest'); G.say(`Mở rương: +${r.chest} vỏ sò!`); } else G.say(`+${r.pay} vỏ sò`); },
  claimAll(G) { const r = R.claimAll(G.S, G.env()); if (r.err) return r.err; sfx(r.chest ? 'd_chest' : 'shell'); G.say(`+${r.pay} vỏ sò${r.chest ? ` và rương +${r.chest}` : ''}`, 3500); },
  doit(G, d) {
    const [kind, to, text, ui] = WAY[d.ev];
    if (kind === 'panel' && to === 'food') { const at = R.tankFor(G.S, G.env(), d.ev); if (at !== G.S.cur) G.switchTank(at); }
    if (kind === 'panel') { Object.assign(G.ui, ui); G.show(to); if (text) G.say(text, 3500); return false; }
    G.close();
    const at = R.tankFor(G.S, G.env(), d.ev);
    if (at !== G.S.cur) G.switchTank(at);
    if (kind === 'tool') { if (G.tank.view.tool !== to) G.tank.setTool(to); G.toolHint(to); } // setTool cùng món là cất đi
    else if (kind === 'note') G.note(text);
    else if (kind === 'whistle') G.tank.whistle();
    else if (kind === 'arrange') G.arrange(true);
    else G.photo();
    return false;
  },
  seek(G, d) { const r = BY_ID[d.sp].rank; if (G.S.seek[r] === d.sp) delete G.S.seek[r]; else G.S.seek[r] = d.sp; sfx('shell'); },
  feed(G, d) { G.feed(d.food, G.ui.bait || 'f'); return false; },
  tool(G, d) { const cur = G.tank.view.tool; if (cur !== d.id) G.tank.setTool(d.id); G.close(); G.toolHint(d.id); return false; },
  whistle(G) { G.close(); G.tank.whistle(); return false; },
  arrange(G) { G.close(); G.arrange(true); return false; },
  photo(G) { G.close(); G.photo(); return false; },
  full(G) { G.close(); G.full(true); return false; },
  cup(G) { const t = G.S.tanks[G.S.cur]; t.cup = !t.cup; sfx('place'); },
  trails(G) {G.S.opt.trails = G.S.opt.trails === false; sfx('bubble'); },
};
