// Vé máy bay cuối ngày: lần đầu mở app của ngày mới, máy in in vé của ngày học trước; người xem tự kéo cuống để xé;
// bấm “Bắt đầu ngày mới” thì vé cất cánh. Chuyến bay đi từ giờ mở app lần đầu đến giờ dùng app lần cuối của ngày đó.
// Giờ vào / ra lưu ở collection 'visits' (mỗi máy một dòng mỗi ngày). Vé cũ xem lại trong Sổ dấu.
import { vnDate, addDays, deviceId } from './util.js';
import * as store from './store.js';
import * as tracker from './tracker.js';
import * as sfx from './sfx.js';
import * as freeze from './freeze.js';
import * as stamp from './stamp.js';
import * as passport from './passport.js';
import { paint } from './stampart.js';
import { prefs } from './prefs.js';
import { busy } from './planes.js';

const VN = 7 * 3600e3, LOOK_BACK = 7, IDLE = 10 * 60e3;
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const hm = ms => (ms ? new Date(ms + VN).toISOString().slice(11, 16) : '--:--');
// giờ đi / giờ đến: ưu tiên giờ ghi được; ngày chưa ghi (trước khi có vé) thì ước theo giờ có học, đánh dấu “≈”
const at = (ms, h) => (ms ? hm(ms) : h == null ? '--:--' : `≈${String(h).padStart(2, '0')}:00`);
const dm = d => `${d.slice(8)}/${d.slice(5, 7)}`;

// ---------- giờ vào, giờ ra ----------
let touched = Date.now();
export function mark(now = Date.now(), force = false) {
  const date = vnDate(now), id = date + '_' + deviceId(), d = store.get('visits', id);
  if (!force && d?.e && now - d.e < 60e3) return;
  store.put('visits', id, { date, o: d?.o || now, e: now });
}
const rows = date => store.list('visits').filter(x => x.date === date);

export function summary(date) {
  const m = tracker.byDate(), x = m.get(date), v = rows(date), goal = (prefs.goalMin || 15) * 60;
  const outs = v.map(r => r.e).filter(Boolean), ins = v.map(r => r.o).filter(Boolean);
  const fz = freeze.calc(m, goal, date);
  const hours = Object.keys(x?.h || {}).map(Number);
  return {
    date, from: ins.length ? Math.min(...ins) : 0, to: outs.length ? Math.max(...outs) : 0,
    fromH: hours.length ? Math.min(...hours) : null, toH: hours.length ? Math.max(...hours) : null,
    min: Math.floor((x?.sec || 0) / 60), done: freeze.qDone(x), ok: x?.qc || 0, asked: x?.q || 0,
    streak: fz.days, rest: fz.frozen.has(date), level: freeze.level(x, goal), coins: passport.dayCoins(date),
    studied: freeze.studied(x),
  };
}

// ngày gần nhất trước hôm nay có mở app hoặc có học mà chưa in vé
export function due(today = vnDate()) {
  const m = tracker.byDate();
  for (let k = 1; k <= LOOK_BACK; k++) {
    const date = addDays(today, -k), v = rows(date);
    if (v.some(r => r.seen)) return '';
    if (v.some(r => r.o) || freeze.studied(m.get(date))) return date;
  }
  return '';
}
const seen = date => store.put('visits', date + '_' + deviceId(), { date, seen: 1 });

// ---------- vẽ vé ----------
function bars(text) { // mã vạch sinh từ ngày: mỗi ngày một mã
  let h = 2166136261, x = 0, out = '';
  for (let i = 0; x < 118; i++) {
    h = Math.imul(h ^ text.charCodeAt(i % text.length), 16777619) >>> 0;
    const w = 1 + (h % 3);
    out += `<rect x="${x}" y="0" width="${w}" height="30"/>`; x += w + 1 + ((h >>> 5) % 2);
  }
  return `<svg class="bp-bars" viewBox="0 0 118 30" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`;
}
const PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12c0-1-1-1.6-2.4-1.6H15L9.5 2H7.4l2.8 8.4H5.4L3.6 8H2l1.1 4L2 16h1.6l1.8-2.4h4.8L7.4 22h2.1l5.5-8.4h4.6C21 13.6 22 13 22 12z"/></svg>';
const cell = (k, v) => `<div class="bp-f"><small>${k}</small><b class="gt">${v}</b></div>`;

// ---------- mỗi hạng một bộ vé ----------
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ROCKET = ico('<path d="M22 12c-3-3-8-5-13-4L5 4H3l2 6-2 2 2 2-2 6h2l4-4c5 1 10-1 13-4zm-7 1.8a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6z"/>');
const PROP = ico('<path transform="matrix(-1 0 0 1 23.5 0)" d="M3 10h5l3-6h2l-1 6h6l2-3h1.5L21 12l.5 5H20l-2-3h-6l1 6h-2l-3-6H3c-2 0-2-4 0-4z"/><path d="M22.6 8h1.2v8h-1.2z"/>'); // mũi và cánh quạt ở bên phải: bay từ trái sang phải
const UMB = ico('<path d="M12 3C6.5 3 2.5 7 2 12h4c.4-1 1.4-1 2 0h3v6c0 2-3 2-3 0H6c0 4.5 7 4.5 7 0v-6h3c.6-1 1.6-1 2 0h4c-.5-5-4.5-9-10-9z"/>');
const SAND = ico('<path d="M6 2h12v2h-1c0 4-2 6-4 8 2 2 4 4 4 8h1v2H6v-2h1c0-4 2-6 4-8-2-2-4-4-4-8H6zm3 2c0 3 1.5 4.5 3 6 1.5-1.5 3-3 3-6z"/>');
const BOLT = ico('<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>');
const CUP = ico('<path d="M4 8h13v3h1a3 3 0 0 1 0 6h-1.5A6 6 0 0 1 11 20H10a6 6 0 0 1-6-6zm13 5v2h1a1 1 0 0 0 0-2zM8 2h1.5v4H8zm4 0h1.5v4H12zM3 21h16v1.5H3z"/>');
const CROWN = ico('<path d="M3 7l5 4 4-7 4 7 5-4-2 11H5zm2 13h14v2H5z"/>');
const KINDS = {
  rest: { name: 'Nghỉ phép', tag: 'Đã dùng vé nghỉ', route: UMB, badge: UMB, seat: 'Võng' },
  wait: { name: 'Bay chờ', tag: 'Standby', route: PROP, badge: SAND, seat: '--' },
  l1: { name: 'Phổ thông', tag: 'Economy', route: PROP, badge: PROP, seat: '32C' },
  l2: { name: 'Ưu tiên', tag: 'Priority', route: PLANE, badge: BOLT, seat: '14A' },
  l3: { name: 'Thương gia', tag: 'Business', route: PLANE, badge: CUP, seat: '3A' },
  l4: { name: 'Hạng nhất', tag: 'First class', route: PLANE, badge: CROWN, seat: '1A' },
  l5: { name: 'Du hành vũ trụ', tag: 'Space flight', route: ROCKET, badge: ROCKET, seat: 'Buồng lái' },
};
export const kindOf = s => (s.level ? 'l' + s.level : s.rest ? 'rest' : 'wait');
// dòng quyền lợi cuối vé: mỗi loại 15 câu, đổi theo ngày (cùng một vé xem lại vẫn ra đúng câu cũ)
export const PERKS = {
  l1: [
    'Hành lý xách tay: một nụ cười.',
    'Ghế cạnh cửa sổ đã để dành.',
    'Suất ăn nhẹ: một mẩu kiến thức.',
    'Chuyến bay êm, đáp đúng giờ.',
    'Hôm nay bạn đã lên được máy bay.',
    'Phi công khen: lên đúng chuyến.',
    'Một cốc nước lọc, một ngày trọn.',
    'Gối cổ cho mượn, trả mai.',
    'Đủ nhiên liệu cho ngày mai.',
    'Tai nghe miễn phí, nhớ luyện nghe.',
    'Khăn ấm trước khi hạ cánh.',
    'Ngoài cửa sổ có mây đẹp.',
    'Bước nhỏ cũng là đã đi.',
    'Dây an toàn thắt chặt, thói quen cũng vậy.',
    'Vé giá thường, công sức không thường.',
  ],
  l2: [
    'Được đi lối ưu tiên.',
    'Lên máy bay trước, khỏi chen.',
    'Hành lý ra băng chuyền đầu tiên.',
    'Ghế duỗi chân thoải mái.',
    'Đổi suất ăn theo ý thích.',
    'Cửa an ninh mở riêng cho bạn.',
    'Tiếp viên nhớ mặt người chăm.',
    'Thêm một chiếc bánh quy.',
    'Wifi trên trời, mạnh bất ngờ.',
    'Chỗ để hành lý luôn còn trống.',
    'Hôm nay bạn đi nhanh hơn kế hoạch.',
    'Được chọn ghế trước mọi người.',
    'Loa gọi tên: xin mời đi trước.',
    'Gió xuôi, đến sớm mười phút.',
    'Dặm thưởng cộng gấp rưỡi.',
  ],
  l3: [
    'Phòng chờ riêng, có trà nóng.',
    'Ghế ngả sâu, chợp mắt một lát.',
    'Thực đơn ba món, chọn thoải mái.',
    'Khăn thơm, nước ép tươi.',
    'Bàn làm việc rộng giữa tầng mây.',
    'Cà phê mang tận ghế.',
    'Bộ chăn gối mới tinh.',
    'Phòng tắm ở sân bay đã giữ chỗ.',
    'Đèn đọc sách sáng vừa đủ.',
    'Món tráng miệng hôm nay: tự hào.',
    'Cơ trưởng gửi lời chào riêng.',
    'Xe điện đưa ra tận cổng.',
    'Tai nghe chống ồn, tập trung hết mức.',
    'Chỗ ngồi này phải học mới có.',
    'Áo khoác được treo giúp.',
  ],
  l4: [
    'Thảm đỏ đón tận cửa máy bay.',
    'Khoang riêng, cửa trượt đóng êm.',
    'Giường phẳng, chăn lông mềm.',
    'Đầu bếp nấu riêng một món.',
    'Xe đón đợi sẵn dưới cầu thang.',
    'Hoa tươi đặt trên bàn.',
    'Phi hành đoàn xếp hàng chào.',
    'Đồ ngủ thêu tên bạn.',
    'Bồn tắm trên độ cao mười cây số.',
    'Cả khoang chỉ có tiếng lật sách.',
    'Quản gia hỏi: mai bay mấy giờ?',
    'Pháo giấy vàng ở cửa đến.',
    'Chiếc cúp nhỏ đặt cạnh ghế.',
    'Đường băng thắp đèn riêng cho bạn.',
    'Hạng này không bán, chỉ đổi bằng công sức.',
  ],
  l5: [
    'Điểm đến: Mặt Trăng.',
    'Quá cảnh một vòng Sao Thổ.',
    'Phi hành gia mới, hạ cánh hoàn hảo.',
    'Trái Đất vẫy tay từ xa.',
    'Không trọng lực: mệt mỏi tự bay đi.',
    'Một ngôi sao mang tên bạn.',
    'Đài chỉ huy: không ai đuổi kịp.',
    'Vận tốc thoát ly đã đạt.',
    'Cắm cờ trên miệng hố số bảy.',
    'Bữa tối: kem phi hành gia.',
    'Sao băng xin được đi nhờ.',
    'Quỹ đạo đẹp, giữ nguyên hướng.',
    'Ngân Hà mở đường, mời đi.',
    'Hôm nay bạn vượt tầng khí quyển.',
    'Tín hiệu từ xa: làm tốt lắm.',
  ],
  rest: [
    'Hôm ấy bạn nghỉ, chuỗi vẫn được giữ.',
    'Máy bay đỗ, phi công đi ngủ.',
    'Vé nghỉ đã dùng, không mất chuỗi.',
    'Nằm võng nghe sóng một hôm.',
    'Sạc pin cho chuyến sau.',
    'Nghỉ đúng lúc cũng là giỏi.',
    'Hôm nay chỉ cần thở thôi.',
    'Hành lý để yên, người cũng vậy.',
    'Chuỗi ngày được ai đó trông hộ.',
    'Một ngày không báo thức.',
    'Trời đẹp, hợp để không làm gì.',
    'Đường băng tạm đóng để bảo dưỡng.',
    'Ghế bãi biển số 12 đã giữ chỗ.',
    'Sách gấp lại, mai mở tiếp.',
    'Nghỉ ngơi có phép, không ai trách.',
  ],
  wait: [
    'Chuyến sau cất cánh nhé.',
    'Cửa ra máy bay vẫn mở ngày mai.',
    'Lỡ một chuyến, còn nhiều chuyến.',
    'Phòng chờ hơi đông, mai đi sớm.',
    'Hôm nay mới chỉ làm thủ tục.',
    'Thêm vài câu nữa là bay được.',
    'Máy bay đợi, nhưng không đợi mãi.',
    'Hành lý đã gói, người chưa đi.',
    'Bảng điện tử ghi: hoãn đến mai.',
    'Chỗ của bạn vẫn còn trống.',
    'Mười câu thôi là có vé thật.',
    'Đường băng vẫn sáng đèn chờ bạn.',
    'Không sao, mai là ngày mới.',
    'Cà phê sân bay đắng, học cho tỉnh.',
    'Vé chờ không hết hạn quyết tâm.',
  ],
};
// đi lần lượt qua cả danh sách theo bước 7 nên hai ngày liền nhau không trùng câu, 15 ngày mới lặp
export function perkOf(kind, date) {
  const list = PERKS[kind], day = Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5);
  return list[(day * 7 + kind.charCodeAt(kind.length - 1) * 3) % list.length];
}
// mã vuông (vé thương gia): ô sinh từ ngày, ba góc có ô định vị
function qr(text) {
  let h = 2166136261, out = '';
  const eye = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    h = Math.imul(h ^ (text.charCodeAt((x * 7 + y) % text.length) + x + y * 31), 16777619) >>> 0;
    if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
    if ((h >>> 7) & 1) out += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg class="bp-qr" viewBox="0 0 21 21" shape-rendering="crispEdges" aria-hidden="true">${eye(0, 0)}${eye(14, 0)}${eye(0, 14)}${out}</svg>`;
}
function deco(k) { // hoa văn riêng nằm dưới chữ
  if (k === 'l5') return `<span class="bp-deco">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 97}%;top:${(i * 53) % 91}%;animation-delay:${(i % 9) * 0.23}s"></i>`).join('')}<b></b></span>`;
  if (k === 'l4') return '<span class="bp-deco"><i></i><i></i><i></i><i></i></span>';
  if (k === 'rest') return `<span class="bp-deco">${UMB}</span>`;
  if (k === 'wait') return '<span class="bp-deco"><b class="gt">STANDBY</b></span>';
  return '<span class="bp-deco"></span>';
}

export function ticketHtml(s) {
  const flight = 'LM' + s.date.slice(5, 7) + s.date.slice(8), day = `${dm(s.date)}/${s.date.slice(0, 4)}`;
  const k = kindOf(s), K = KINDS[k];
  const code = k === 'l3' ? qr(s.date) : k === 'l4' ? '<span class="bp-wax gt">L</span>' + bars(s.date + 'LAME') : bars(s.date + 'LAME');
  return `<div class="bp-main">${deco(k)}
      <div class="bp-head"><span class="bp-brand">${PLANE}<span class="gt">AVION</span></span><span class="bp-tag">${K.badge}<span class="gt">${K.tag}</span></span></div>
      <div class="bp-body">
        <div class="bp-route">
          <div class="bp-end"><b class="gt">${at(s.from, s.fromH)}</b><small>Mở app lần đầu</small></div>
          <div class="bp-way"><i></i><span class="bp-fly">${K.route}</span></div>
          <div class="bp-end"><b class="gt">${at(s.to, s.toH)}</b><small>Lần cuối trong ngày</small></div>
        </div>
        <div class="bp-grid">${cell('Chuyến', flight)}${cell('Ngày', day)}${cell('Hạng', `<span>${K.name}</span>`)}${cell('Ghế', `<span>${K.seat}</span>`)}${cell('Chuỗi', s.streak)}</div>
        <div class="bp-grid big">${cell('Phút học', s.min)}${cell('Câu và thẻ', s.done)}${cell('Trả lời đúng', s.asked ? `${s.ok}/${s.asked}` : '–')}${cell('Xu trong ngày', '+' + s.coins)}</div>
        <div class="bp-perk">${K.badge}<span class="gt">${perkOf(k, s.date)}</span></div>
      </div>
      <div class="bp-stamp"></div>
    </div>
    <div class="bp-stub">
      <div class="bp-head"><span class="gt">${flight}</span></div>
      <div class="bp-body">
        <div class="bp-when gt">${at(s.from, s.fromH)} → ${at(s.to, s.toH)}</div>
        <div class="bp-grid">${cell('Ngày', dm(s.date))}${cell('Xu', '+' + s.coins)}</div>
        ${code}
      </div>
    </div>`;
}

// đường xé lởm chởm: trả hai hình cắt khớp nhau cho thân vé và cuống
function jag(vertical) {
  const n = 18, pts = Array.from({ length: n + 1 }, (_, i) => [i / n * 100, i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * (2 + Math.random() * 3)]);
  const main = vertical
    ? `polygon(0 0, 100% 0, ${pts.map(([p, d]) => `calc(100% + ${(d - 3).toFixed(1)}px) ${p.toFixed(1)}%`).join(', ')}, 0 100%)`
    : `polygon(0 0, 100% 0, ${pts.slice().reverse().map(([p, d]) => `${p.toFixed(1)}% calc(100% + ${(d - 3).toFixed(1)}px)`).join(', ')})`;
  const stub = vertical
    ? `polygon(${pts.map(([p, d]) => `${(d + 3).toFixed(1)}px ${p.toFixed(1)}%`).join(', ')}, 100% 100%, 100% 0)`
    : `polygon(${pts.map(([p, d]) => `${p.toFixed(1)}% ${(d + 3).toFixed(1)}px`).join(', ')}, 100% 100%, 0 100%)`;
  return [main, stub];
}
function scraps(layer, rect, vertical, n = 22) { // vụn giấy bay ra lúc xé
  for (let i = 0; i < n; i++) {
    const bit = document.createElement('i'); bit.className = 'bp-scrap';
    bit.style.left = (vertical ? rect.left : rect.left + Math.random() * rect.width) + 'px';
    bit.style.top = (vertical ? rect.top + Math.random() * rect.height : rect.top) + 'px';
    layer.append(bit);
    const dx = (Math.random() - 0.5) * 90, dy = 20 + Math.random() * 90;
    bit.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 500 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.6,1)', fill: 'forwards' }).onfinish = () => bit.remove();
  }
}

// đom đóm ánh kim bay ra từ con dấu (hạng thương gia trở lên)
function sparkle(layer, rect, n, color) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'bp-spark';
    p.style.cssText = `left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px;background:${color[i % color.length]}`;
    layer.append(p);
    const a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 110;
    p.animate([{ transform: 'translate(0,0) scale(1.4) rotate(45deg)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r + 30}px) scale(0) rotate(225deg)`, opacity: 0 }], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
}
const SPARK = { l3: [22, ['#f0b429', '#ffe08a', '#ffffff']], l4: [34, ['#ffd86b', '#7ee8b8', '#ffffff']], l5: [48, ['#ff8ad8', '#8ad8ff', '#fff27a', '#ffffff']] };

// replay: xem lại từ Sổ dấu
export function show(date, { replay = false } = {}) {
  const s = summary(date), d = document.createElement('dialog');
  d.className = 'bp-dlg';
  d.innerHTML = `<div class="bp-wrap">
      <div class="bp-slot" aria-hidden="true"><i></i></div>
      <div class="bp-feed"><div class="bp-ticket bp-k-${kindOf(s)}">${ticketHtml(s)}</div></div>
      <button type="button" class="btn primary big bp-go" data-x>${replay ? 'Đóng' : '🛫 Bắt đầu ngày mới'}</button>
    </div>`;
  document.body.append(d); d.showModal();
  const q = x => d.querySelector(x), ticket = q('.bp-ticket'), main = q('.bp-main'), stub = q('.bp-stub'), go = q('.bp-go'), feed = q('.bp-feed'), slot = q('.bp-slot');
  const timers = [], wait = (ms, f) => timers.push(setTimeout(f, ms));
  let done = false, torn = false, leaving = false, armed = false;
  const vertical = matchMedia('(min-width: 640px)').matches; // màn rộng: cuống nằm bên phải, xé theo đường dọc
  const stampIt = quiet => {
    const box = q('.bp-stamp');
    if (box.childElementCount || (!s.level && !s.rest)) return;
    box.innerHTML = s.level ? `<span class="stamp on gt st-lv${s.level}">${stamp.svg(s.level, s.date)}</span>` : '<span class="bp-rest">🎟</span>';
    paint(box, true);
    if (quiet || off()) return;
    if (s.level) sfx.play('stamp' + s.level);
    box.firstElementChild.animate([{ transform: 'scale(2.8) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.92) rotate(-12deg)', opacity: 1, offset: 0.75 }, { transform: 'scale(1) rotate(-12deg)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.6,0,1,1)' });
    main.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0)' }], { duration: 160, delay: 250 });
    const sp = SPARK[kindOf(s)];
    if (sp) wait(260, () => { sparkle(d, box.getBoundingClientRect(), ...sp); sfx.fx(s.level === 5 ? 'reveal' : 'chime'); const shine = document.createElement('i'); shine.className = 'bp-shine'; main.append(shine); shine.animate([{ transform: 'translateX(-160%) skewX(-18deg)' }, { transform: 'translateX(520%) skewX(-18deg)' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => shine.remove(); });
  };
  // ---------- xé cuống bằng tay: kéo cuống theo chiều nào cũng được, giấy rách dần theo tay ----------
  // rev: kéo lên (vé ngang) hoặc sang trái (vé dọc) thì đường rách chạy từ đầu bên kia
  const hinge = rev => (vertical ? (rev ? '0 0' : '0 100%') : (rev ? '100% 0' : '0 0'));
  const endPose = vertical ? 'translate(18px, 14px) rotate(6deg)' : 'translate(6px, 16px) rotate(3deg)';
  const pose = (p, rev) => { const k = rev ? -1 : 1; return vertical ? `translate(${p * 12}px, 0) rotate(${k * p * 10}deg)` : `translate(0, ${p * 12}px) rotate(${k * p * 7}deg)`; };
  let cut = null;
  const edges = on => { // mép răng cưa của hai phần (chỉ hiện khi đang rách)
    cut ||= jag(vertical);
    main.style.clipPath = on ? cut[0] : ''; stub.style.clipPath = on ? cut[1] : ''; ticket.classList.toggle('torn', on);
  };
  const tornNow = () => { torn = true; stub.classList.remove('grab'); edges(true); stub.style.transform = endPose; };
  const after = () => { done = true; if (!off()) { wait(650, () => stampIt(false)); wait(1150, ready); } else { stampIt(true); ready(); } };
  const rip = (from, rev) => { // đã kéo đủ: cuống đứt hẳn
    if (torn) return;
    const rect = stub.getBoundingClientRect();
    stub.style.transformOrigin = hinge(rev);
    tornNow(); sfx.fx('tear');
    if (!off()) {
      scraps(d, rect, vertical);
      stub.animate([{ transform: pose(from, rev) }, { transform: pose(1.15, rev), offset: 0.55 }, { transform: endPose }], { duration: 460, easing: 'cubic-bezier(.4,0,.3,1.3)' });
    }
    after();
  };
  const arm = () => { // vé in xong: chờ người xem tự xé
    if (torn || armed) return;
    armed = true; stub.classList.add('grab');
    stub.onpointerdown = e => {
      if (torn || e.button > 0) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, span = vertical ? 150 : 130;
      let p = 0, step = 0, rev = null;
      stub.setPointerCapture?.(e.pointerId);
      const move = ev => {
        if (torn) return;
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        p = Math.min(1, Math.hypot(dx, dy) / span);
        if (rev === null && Math.hypot(dx, dy) > 8) rev = vertical ? dy < -Math.abs(dx) : dx < -Math.abs(dy);
        if (p > 0.03) { stub.style.transformOrigin = hinge(rev); edges(true); stub.style.transform = pose(p, rev); }
        if (p - step >= 0.12) { // mỗi nấc rách một tiếng, vài mẩu vụn ở đúng chỗ đang rách
          step = p; sfx.fx('rip');
          const r = stub.getBoundingClientRect();
          const at = rev ? 1 - p : p;
          if (!off()) scraps(d, { left: vertical ? r.left : r.left + r.width * at, top: vertical ? r.top + r.height * at : r.top, width: 8, height: 8 }, vertical, 3);
        }
        if (p >= 1) { up(); }
      };
      const up = () => {
        stub.removeEventListener('pointermove', move); stub.removeEventListener('pointerup', up); stub.removeEventListener('pointercancel', up);
        if (torn) return;
        if (p >= 0.55) { rip(p, rev); return; }
        if (p <= 0.03) { if (!off()) stub.animate([0, 2.5, -1, 1.5, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duration: 320 }); return; } // chỉ chạm: lắc nhẹ gợi ý
        if (!off()) stub.animate([{ transform: pose(p, rev) }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
        stub.style.transform = ''; edges(false); step = 0; p = 0; // thả sớm: giấy liền lại
      };
      stub.addEventListener('pointermove', move); stub.addEventListener('pointerup', up); stub.addEventListener('pointercancel', up);
    };
  };
  const ready = () => { go.style.visibility = ''; if (!replay) seen(date); };
  const finish = () => { // chạm vào lúc đang in: bỏ qua đến lúc chờ xé
    if (armed) return;
    timers.forEach(clearTimeout);
    ticket.getAnimations({ subtree: true }).forEach(a => a.finish());
    feed.classList.add('out'); slot.classList.remove('on'); q('.bp-fly').style.left = '100%';
    arm();
  };
  d.addEventListener('close', () => { timers.forEach(clearTimeout); d.remove(); if (!replay) seen(date); }, { once: true });
  d.onclick = e => {
    if (!armed) { finish(); return; }
    if (!done || !e.target.closest('[data-x]') || leaving) return;
    if (replay || off()) { d.close(); return; }
    leaving = true; go.style.visibility = 'hidden';
    if (s.level === 5) { // phóng tên lửa: rung bệ rồi vọt thẳng lên, để lại lửa
      sfx.fx('rocket');
      const wrap = q('.bp-wrap'), flame = document.createElement('i'); flame.className = 'bp-flame'; wrap.append(flame);
      wrap.animate([...[0, -4, 4, -5, 5, -4, 3, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 2 : 0}px)`, offset: i * 0.05 })), { transform: 'translate(0, -135vh) scale(.7)', offset: 1 }], { duration: 1500, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' });
      wait(1520, () => d.close()); return;
    }
    sfx.fx('plane');
    q('.bp-wrap').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-30px, 16px) rotate(-4deg)', opacity: 1, offset: 0.25 }, { transform: 'translate(110vw, -70vh) rotate(-22deg) scale(.4)', opacity: 0 }], { duration: 720, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
    wait(740, () => d.close());
  };
  go.style.visibility = 'hidden';
  if (off()) { feed.classList.add('out'); q('.bp-fly').style.left = '100%'; arm(); return d; }

  slot.classList.add('on');
  sfx.fx('printer');
  // giấy ra từng nấc như máy in nhiệt
  const N = 30, h = ticket.offsetHeight + 20;
  ticket.animate(Array.from({ length: N + 1 }, (_, i) => ({ transform: `translateY(${-h + h * i / N}px)`, offset: i / N, easing: 'steps(1, end)' })), { duration: 2700, fill: 'backwards' });
  wait(2750, () => {
    feed.classList.add('out'); slot.classList.remove('on');
    ticket.animate([{ transform: 'translateY(-10px)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(0)' }], { duration: 300 });
    d.querySelector('.bp-fly').animate([{ left: '0%' }, { left: '100%' }], { duration: 900, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' });
  });
  wait(3750, arm);
  return d;
}

// ---------- tự in khi sang ngày mới ----------
let day = '';
function check() {
  const today = vnDate();
  const date = due(today);
  if (!date) { day = today; return; }
  if (window.__splashOn) { addEventListener('splash-done', () => setTimeout(check, 700), { once: true }); return; } // màn chờ sân bay xong mới in vé
  if (busy() || document.querySelector('.pplane')) { setTimeout(check, 30e3); return; }
  day = today;
  show(date);
}

export function init() {
  day = '';
  const input = () => { touched = Date.now(); };
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, input, { passive: true });
  // chờ đồng bộ một lát rồi mới xét, để máy này biết máy kia đã in vé hay chưa
  mark();
  setTimeout(check, 3500);
  document.addEventListener('visibilitychange', () => {
    mark(Date.now(), document.hidden);
    if (!document.hidden) { touched = Date.now(); if (day && day !== vnDate()) check(); }
  });
  addEventListener('pagehide', () => mark(Date.now(), true));
  setInterval(() => {
    if (document.hidden || Date.now() - touched > IDLE) return; // để quên app qua đêm không tính là còn dùng
    mark();
    if (day && day !== vnDate()) check();
  }, 5 * 60e3);
}
