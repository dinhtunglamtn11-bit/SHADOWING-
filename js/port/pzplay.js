// Bàn nháp của màn câu đố: kéo xếp, đặt người vào ghế, cộng xăng trên đường bay, đánh dấu, xoay vải…
// Chỉ để người chơi thử; câu trả lời và số lượt vẫn do các nút đáp án quyết định.
import { esc } from '../util.js';
import { dragDrop, move } from './drag.js';

// loại bàn nháp của từng câu đố
export const KIND = {
  q3: 'sort', k3: 'sort', k5: 'sort', m5: 'sort', m6: 'words', h5: 'seats', m4: 'seats',
  k4: 'route', h4: 'judge', e5: 'cross', e4: 'weave', e2: 'mail', e3: 'flip', k2: 'tape',
};
const tag = s => /^\((\w)\)/.exec(s)?.[1] || '';
const mix = a => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; };
// sáu chữ khóa rời của câu cuối, đảo thứ tự
export const wordPieces = a => { const w = a.split(' '); return w.length <= 6 ? w : [w.slice(0, 2).join(' '), ...w.slice(2)]; };
export const legs = line => { // "Đường 1: Cảng, 1, Vũng Sâu, 1, …" → [[Cảng, Vũng Sâu, 1], …]
  const t = line.replace(/^[^:]*:\s*/, '').split(',').map(s => s.trim()), out = [];
  for (let i = 0; i + 2 < t.length; i += 2) out.push([t[i], t[i + 2], +t[i + 1]]);
  return out;
};
export const allLegs = frags => [...new Map(frags.flatMap(legs).map(l => [l[0] + '–' + l[1], l])).values()];
export const turnRow = (g, r) => g.map((v, i) => (i / 3 | 0) === r ? g[r * 3 + (i % 3 + 2) % 3] : v);
export const turnCol = (g, c) => g.map((v, i) => i % 3 === c ? g[((i / 3 | 0) + 2) % 3 * 3 + c] : v);
// phong bì: số tờ và tiền tem của mười lá
export const MAIL = Array.from({ length: 10 }, (_, i) => i === 0 ? [3, 4] : i === 4 ? [2, 2] : [1, 2]);

export function createState(id, z, names) {
  const k = KIND[id];
  if (k === 'sort') return { order: [...z.frags], cut: z.frags.length };
  if (k === 'words') return { order: mix(wordPieces(z.a)) };
  if (k === 'seats') { const who = z.a.split(', '); return { who: mix(who), seats: who.map(() => '') , names }; }
  if (k === 'route') return { on: [] };
  if (k === 'judge') return { mark: {} };
  if (k === 'cross') return { off: [] };
  if (k === 'weave') return { grid: z.code.replace(/\s/g, '').split('') };
  if (k === 'mail') return { open: -1 };
  if (k === 'flip') return { back: false };
  if (k === 'tape') return { dir: 0, at: 0 };
  return null;
}

const btn = (act, text, cls = '') => `<button type="button" class="port-btn ${cls}" data-p="${act}">${text}</button>`;
const piece = (i, html, cls = '') => `<div class="port-piece ${cls}" data-i="${i}" tabindex="0">${html}</div>`;

function html(id, z, s, T) {
  switch (KIND[id]) {
    case 'sort': {
      const used = s.order.slice(0, s.cut), line = used.map(tag).join('-');
      return `<small>Kéo để xếp. Mảnh thừa thì kéo xuống dưới vạch.</small>${s.order.map((x, i) => (i === s.cut ? '<div class="port-cut" data-cutline>✂ không dùng</div>' : '') + piece(i, esc(x), i >= s.cut ? 'off' : '')).join('')}${s.cut === s.order.length ? '<div class="port-cut" data-cutline>✂ không dùng (kéo mảnh thừa vào đây)</div>' : ''}<p class="port-note">Đang xếp: <b>${esc(line) || '—'}</b></p>`;
    }
    case 'words': return `<small>Kéo để ghép câu.</small><div class="port-wrap">${s.order.map((x, i) => piece(i, esc(x))).join('')}</div><p class="port-note"><b>${esc(s.order.join(' '))}</b></p>`;
    case 'seats': {
      const chip = (w, at) => `<div class="port-piece port-who2" data-w="${esc(w)}" data-at="${at}" tabindex="0">${esc(T.nameOf(w))}</div>`;
      return `<small>Kéo từng người vào chỗ.</small><div class="port-wrap port-pool" data-slot="-1">${s.who.filter(w => !s.seats.includes(w)).map(w => chip(w, -1)).join('') || '<small>Đã xếp hết.</small>'}</div><div class="port-seats">${s.seats.map((w, i) => `<div class="port-seat" data-slot="${i}"><small>${i + 1}</small>${w ? chip(w, i) : ''}</div>`).join('')}</div>`;
    }
    case 'route': {
      const all = allLegs(z.frags), sum = s.on.reduce((a, i) => a + all[i][2], 0);
      return `<small>Chạm từng chặng để cộng nháp.</small><div class="port-wrap">${all.map(([a, b, n], i) => btn('leg:' + i, `${esc(a)} → ${esc(b)} · ${n}`, s.on.includes(i) ? 'on' : '')).join('')}</div><p class="port-note">Đã cộng: <b>${sum}</b> phần</p>`;
    }
    case 'judge': return `<small>Chạm để đánh dấu thật hay dối (chỉ là nháp).</small><div class="port-wrap">${z.says.map(([w]) => btn('judge:' + w, `${esc(T.nameOf(w))}: ${['?', 'thật ✓', 'dối ✗'][s.mark[w] || 0]}`, s.mark[w] ? 'on' : '')).join('')}</div>`;
    case 'cross': return `<small>Chạm để gạch bỏ chỗ không thể.</small><div class="port-wrap">${z.opts.map((o, i) => btn('cross:' + i, esc(o), s.off.includes(i) ? 'struck' : '')).join('')}</div>`;
    case 'weave': return `<small>Xoay hàng, cột của tấm vải để đọc.</small><div class="port-weave">${[0, 1, 2].map(c => btn('col:' + c, '↕')).join('')}<i></i>${[0, 1, 2].map(r => s.grid.slice(r * 3, r * 3 + 3).map(x => `<span>${T.sym(x)}</span>`).join('') + btn('row:' + r, '↔')).join('')}</div>`;
    case 'mail': return `<small>Chạm từng lá để xem số tờ và tiền tem.</small><div class="port-wrap">${MAIL.map((_, i) => btn('mail:' + i, '✉ ' + (i + 1), s.open === i ? 'on' : '')).join('')}</div><p class="port-note">${s.open < 0 ? 'Chưa mở lá nào.' : `Lá ${s.open + 1}: <b>${MAIL[s.open][0]}</b> tờ, dán <b>${MAIL[s.open][1]}</b> hào`}</p>`;
    case 'flip': return `<div class="port-photo ${s.back ? 'back' : ''}">${s.back ? esc(z.frags[0]) : '👨‍🍼<br><small>Người đàn ông trẻ bế một đứa bé, ngồi ghế số 7.</small>'}</div>${btn('flip', '↻ Lật ảnh')}`;
    case 'tape': { const chars = [...z.code]; return `<div class="port-tape">${chars.map((c, i) => `<span class="${(s.dir > 0 && i < s.at) || (s.dir < 0 && i >= chars.length - s.at) ? 'lit' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</div><div class="port-wrap">${btn('tape:1', '▶ Nghe xuôi')}${btn('tape:-1', '◀ Nghe ngược')}</div>`; }
    default: return '';
  }
}

// gắn bàn nháp vào host; state sống ngoài để vẽ lại màn câu đố không mất công đang xếp
export function mountPlay(host, id, z, s, T) {
  if (!KIND[id] || !host) return;
  const draw = () => { host.innerHTML = html(id, z, s, T); };
  let timer = 0;
  if (!host.dataset.wired) {
    host.dataset.wired = '1';
    const kind = KIND[id];
    if (kind === 'sort') dragDrop(host, { item: '.port-piece', drop: '.port-piece, [data-cutline]', ghostIn: T.ghostIn, onDrop(a, b) {
      const i = +a.dataset.i, line = b.hasAttribute('data-cutline'), j = line ? s.order.length - 1 : +b.dataset.i;
      const wasUsed = i < s.cut, toUsed = !line && j < s.cut;
      s.order = move(s.order, i, j);
      s.cut += (toUsed ? 1 : 0) - (wasUsed ? 1 : 0);
      T.sound(); draw();
    } });
    if (kind === 'words') dragDrop(host, { item: '.port-piece', drop: '.port-piece', ghostIn: T.ghostIn, onDrop(a, b) { s.order = move(s.order, +a.dataset.i, +b.dataset.i); T.sound(); draw(); } });
    if (kind === 'seats') dragDrop(host, { item: '.port-who2', drop: '[data-slot]', ghostIn: T.ghostIn, onDrop(a, b) {
      const w = a.dataset.w, was = +a.dataset.at, to = +b.dataset.slot;
      if (was >= 0) s.seats[was] = '';
      if (to >= 0) { if (s.seats[to] && was >= 0) s.seats[was] = s.seats[to]; s.seats[to] = w; }
      T.sound(); draw();
    } });
    host.addEventListener('click', e => {
      const [act, arg] = e.target.closest('[data-p]')?.dataset.p.split(':') || []; if (!act) return;
      e.stopPropagation(); T.sound();
      const flip = (list, i) => list.includes(i) ? list.filter(x => x !== i) : [...list, i];
      if (act === 'leg') s.on = flip(s.on, +arg);
      if (act === 'cross') s.off = flip(s.off, +arg);
      if (act === 'judge') s.mark[arg] = ((s.mark[arg] || 0) + 1) % 3;
      if (act === 'row') s.grid = turnRow(s.grid, +arg);
      if (act === 'col') s.grid = turnCol(s.grid, +arg);
      if (act === 'mail') s.open = +arg;
      if (act === 'flip') s.back = !s.back;
      if (act === 'tape') {
        s.dir = +arg; s.at = 0; clearInterval(timer);
        timer = setInterval(() => { s.at++; if (!host.isConnected || s.at > [...z.code].length) { clearInterval(timer); return; } if (s.at % 2) T.sound(); draw(); }, 90);
      }
      draw();
    });
  }
  draw();
}
