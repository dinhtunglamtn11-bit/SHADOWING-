// AQUA: cửa vào của game. Dựng khung, nối cảnh bể (tank.js) với luật (rules.js) và các bảng (panels.js).
import { bus, toast, esc } from '../util.js';
import { BY_ID, RANK_NAME } from './species.js';
import * as C from './catalog.js';
import * as R from './rules.js';
import { createTank } from './tank.js';
import { PANELS, ACTIONS, pic, heartsHtml, rankTag, fillThumbs } from './panels.js';
import { racePanel, RACE_ACTIONS, raceFrame, raceAbandon, racing } from './race-ui.js';
import * as state from './state.js';
import { startFocus, stopFocus, nextTime, focusing } from './focus.js';
import { sfx, ambient, stopAmbient } from './sound.js';
import { SF_ACTIONS, sfChange } from './sf.js';

const panels = { ...PANELS, race: ['Đua cá', racePanel] };
const actions = { ...ACTIONS, ...RACE_ACTIONS, ...SF_ACTIONS };
const MUST_CHANGE = new Set(['buyFish', 'buyDecor', 'putDecor', 'delDecor', 'buyTank', 'upgrade', 'look', 'buyAid', 'buyTicket', 'buyTrail', 'rename', 'roll', 'keepRoll', 'work', 'breed', 'move', 'album', 'sell', 'deliver', 'haggle', 'reject', 'swap', 'claim', 'claimAll', 'setTrail']);
const BAR = [['food', '🍤', 'Ăn'], ['toys', '🧸', 'Chơi'], ['shop', '🛒', 'Mua'], ['fishes', '🐟', 'Cá'], ['race', '🏁', 'Đua'], ['trade', '📦', 'Khách'], ['quests', '📋', 'Việc'], ['book', '📖', 'Sổ']];

let root = null, tank = null, timer = 0, raf = 0, opening = false, popQ = [], tagT = 0, hintT = 0;
const $ = s => root.querySelector(s);

const G = {
  ui: { panel: '' },
  get S() { return state.S; },
  get root() { return root; },
  get tank() { return tank; },
  env: () => state.env(),
  field: s => root.querySelector(s)?.value || '',
  say: (text, ms = 2600) => { if (!focusing()) toast(text, ms); },
  commit() { R.ensureQuests(state.S, G.env()); state.save(); header(); news(); fullDays(); },
  close: () => closeSheet(),
  show(panel) { openSheet(panel); },
  goto(to, d) {
    if (to === 'fish') { G.ui.shop = 'fish'; G.ui.rank = BY_ID[d.id]?.rank || 'C'; G.ui.hl = d.id; return; }
    if (to === 'decor') { G.ui.shop = 'decor'; G.ui.fx = 'all'; G.ui.hl = d.id; return; }
    const back = { panel: G.ui.panel, shop: G.ui.shop, rank: G.ui.rank, fx: G.ui.fx };
    close();
    backBar(back);
    import('../passport.js').then(m => (d.cc ? m.showCountry(d.cc) : d.id.startsWith('sub:') ? m.shopAt(d.id.slice(4)) : m.showItem(d.id)));
  },
  switchTank(id) {
    if (!state.S.tanks[id]) return;
    state.S.cur = id; tank.setTank(state.S, id); sfx('scene'); ambient(id); G.commit();
  },
  feed(food, bait) {
    const S = state.S, E = G.env(), before = JSON.stringify(S);
    const r = R.feed(S, E, S.cur, food, { env: bait, rank: 'E' });
    if (r.err) return void G.say(r.err);
    closeSheet();
    tank.feed(food);
    if (JSON.stringify(S) !== before) G.commit();
    tank.refresh(S);
    if (r.ups.length) setTimeout(() => { sfx('levelup'); tank.celebrate(r.ups); }, 2200);
    if (r.hearts.length) setTimeout(() => { for (const id of r.hearts.slice(0, 8)) { const a = tank.byId(id); if (a) tank.hearts(a.x, a.y - a.hh, 1); } }, 1500);
  },
  note: text => hint(text),
  lesson: (id, trick) => lesson(id, trick),
  toolHint(id) {
    const T = { hand: 'Giữ, đưa mồi tới miệng cá', torch: 'Giữ và rê đèn để soi', ball: 'Rê bóng cho cá húc', ring: 'Chờ cá nhảy qua vòng', mirror: 'Đặt gương trước mặt cá', feather: 'Kéo lông vũ cho cá đuổi', magnify: 'Chạm một con để đi theo nó', hat: 'Chạm cá để đổi mũ, kính', net: 'Chạm con muốn chuyển chỗ' };
    hint(tank.view.tool ? T[id] || '' : '', true);
  },
  arrange(on) {
    tank.setArrange(on); sfx('place');
    $('.aq-arrange').hidden = !on; $('.aq-arrange').dataset.id = '';
    hint(on ? 'Kéo để dời. Chạm để lật, cất.' : '', true);
  },
  full(on) { root.classList.toggle('full', on); sfx('open'); },
  photo() {
    popup(`<h3>📷 Chọn khung ảnh</h3><div class="aq-row wrap">${[['polaroid', 'Ảnh lấy liền'], ['gold', 'Khung vàng'], ['sea', 'Khung biển'], ['none', 'Không khung']].map(([v, n]) => `<button class="btn" data-pop="shot" data-v="${v}">${n}</button>`).join('')}</div><button class="btn" data-pop="close">Thôi</button>`);
  },
  album(id) { tank.refresh(state.S); popQ.push({ k: 'album', id }); nextPop(); },
};

// đủ ngày nuôi đúng hôm nay (cho ăn bằng bảng, đút tay hay rắc mồi): khoe một lần
function fullDays() {
  const S = state.S, E = G.env();
  for (const [id, f] of Object.entries(S.fish)) if (R.inTank(f) && f.fedDay === E.day && f.ripe === E.day && f.flashed !== E.day) { f.flashed = E.day; popQ.push({ k: 'days', id }); state.save(true); }
  nextPop();
}

// chạy một việc; có đổi gì thì mới lưu
async function act(fn) {
  const before = JSON.stringify(state.S);
  const res = await fn();
  if (typeof res === 'string' && res) G.say(res);
  if (!root) return res;
  if (JSON.stringify(state.S) !== before) { G.commit(); tank.refresh(state.S); }
  return res;
}
const quest = (ev, n = 1) => act(() => { R.bump(state.S, G.env(), ev, n, state.S.cur); });

// ---------- việc người chơi làm trong bể ----------
const host = {
  env: () => state.env(),
  on(ev, x, y) {
    const S = state.S, E = G.env();
    if (ev === 'moss') act(() => { R.cleanMoss(S, E, S.cur); });
    else if (ev === 'collect') act(() => { const d = R.collect(S, E, S.cur, x); if (!d) return; G.say(d.k === 'shell' || d.k === 'pick' ? `+${d.n} vỏ sò` : d.k === 'food' ? `Cả bể ăn vặt: +${d.n} thể lực` : d.k === 'gene' ? 'Nhặt được gen hiếm!' : d.k === 'aid' ? `Được ${C.AID[d.id].name}` : 'Được một món trang trí!', 1400); });
    else if (ev === 'pet' || ev === 'flip') { if (x && x !== 'visit') act(() => { R.play(S, E, x, ev); }); else quest(ev); }
    else if (ev === 'card') { nameTag(x); quest('card'); }
    else if (ev === 'card_peek') nameTag(x);
    else if (ev === 'hand') act(() => { R.play(S, E, x, 'hand'); if (R.flakeLeft(S, E, S.cur) > 0 && S.fish[x]?.fedDay !== E.day) R.feed(S, E, S.cur, 'flake'); });
    else if (ev === 'scatter') { if (R.flakeLeft(S, E, S.cur) > 0) act(() => { const r = R.feed(S, E, S.cur, 'flake'); if (!r.err) G.say('Đã rắc vảy cho bể.', 1400); }); }
    else if (ev === 'follow') quest('follow');
    else if (ev === 'dig') act(() => { const r = R.dig(S, E, x); if (r) { sfx('shell'); G.say(r.k === 'shell' ? `Đào được ${r.n} vỏ sò!` : r.k === 'gene' ? 'Đào được gen hiếm!' : `Đào được “${r.name}”!`); } });
    else if (ev === 'decoPlay') quest('decoPlay');
    else if (ev === 'net') netMenu(x);
    else if (ev === 'select') { const bar = $('.aq-arrange'); bar.dataset.id = x; bar.querySelectorAll('[data-arr="flip"],[data-arr="del"]').forEach(b => { b.disabled = !x; }); }
    else if (ev === 'moveDecor') act(() => { R.placeDecor(S, E, x, S.cur, y); });
    else quest(ev);
  },
};

function netMenu(id) {
  const S = state.S, f = S.fish[id];
  if (!f) return;
  const to = Object.keys(S.tanks).filter(t => t !== f.tank);
  popup(`<h3>🥅 Vớt ${esc(R.fishName(f))}</h3><div class="aq-row wrap">${to.map(t => `<button class="btn" data-pop="net" data-id="${id}" data-v="${t}">${'Bể ' + C.TANK[t].name}${R.moveFee(f, t) ? ` · ${R.moveFee(f, t)} vỏ` : ''}</button>`).join('')}</div><button class="btn" data-pop="close">Thôi</button>`);
}
function nameTag(id) {
  const f = state.S.fish[id], el = $('.aq-tag');
  if (!f) return;
  el.innerHTML = `${pic(f.sp, f.color)}<span><b>${esc(R.fishName(f))}</b> ${rankTag(BY_ID[f.sp].rank)}<small>cấp ${f.lv} · thể lực ${Math.round(f.sta)}</small>${heartsHtml(f.hearts)}</span><button class="btn primary" data-pop="card" data-id="${id}">Xem</button>`;
  el.hidden = false;
  clearTimeout(tagT); tagT = setTimeout(() => { el.hidden = true; }, 4500);
}
function hint(text, keep) {
  const el = $('.aq-hint');
  el.textContent = text; el.hidden = !text;
  clearTimeout(hintT); if (text && !keep) hintT = setTimeout(() => { el.hidden = true; }, 3500);
}

// ---------- đầu màn, bảng ----------
const unfed = (id, E) => R.fishList(state.S, id).filter(f => f.fedDay !== E.day).length;
function tankMenu() {
  const S = state.S, E = G.env(), more = Object.keys(S.tanks).length < Object.keys(C.TANK).length;
  popup(`<h3>Chọn bể</h3><div class="aq-tanklist">${Object.keys(S.tanks).map(id => { const n = unfed(id, E); return `<button class="btn${id === S.cur ? ' primary' : ''}" data-pop="tank" data-v="${id}"><b>${C.TANK[id].name}</b><small>Lv ${S.tanks[id].lv} · ${n ? `🍤 ${n} con chưa ăn` : R.fishList(S, id).length ? '✓ đã cho ăn' : 'trống'}</small></button>`; }).join('')}</div><div class="aq-row wrap">${more ? '<button class="btn" data-pop="newtank">＋ Mua thêm bể</button>' : ''}<button class="btn" data-pop="close">Đóng</button></div>`);
}
function header() {
  if (!root) return;
  const S = state.S, E = G.env();
  $('.aq-tanks').innerHTML = Object.keys(S.tanks).map(id => `<button class="btn${id === S.cur ? ' primary' : ''}" data-pop="tank" data-v="${id}">${C.TANK[id].name}<small>Lv ${S.tanks[id].lv}</small></button>`).join('') + (Object.keys(S.tanks).length < C.TANKS.length ? '<button class="btn" data-pop="newtank" title="Mở thêm bể">＋</button>' : '');
  const others = Object.keys(S.tanks).some(id => id !== S.cur && unfed(id, E));
  $('.aq-tanks').insertAdjacentHTML('beforeend', `<button class="btn primary aq-pick${others ? ' dot' : ''}" data-pop="tanks">${C.TANK[S.cur].name} ▾<small>Lv ${S.tanks[S.cur].lv}</small></button>`);
  $('.aq-money').innerHTML = `<span title="Xu chung của app">🪙 ${E.coins()}</span><span title="Vỏ sò, chỉ tiêu trong AQUA">🐚 ${S.shell}</span>`;
  const q = S.quick && !R.quickResting(S, G.env()) && R.questDef(S.quick.id);
  const zap = $('.aq-quick');
  zap.hidden = !q; if (q) zap.innerHTML = `⚡<em> ${q.text} · 10 vỏ</em><small>${S.quick.p}/${q.n}</small>`;
  const list = R.fishList(S, S.cur), hungry = list.filter(f => f.fedDay !== E.day).length, low = list.filter(f => f.hearts <= 1).length;
  $('[data-bar="food"]').classList.toggle('dot', hungry > 0);
  $('[data-bar="fishes"]').classList.toggle('dot', low > 0);
  $('[data-bar="quests"]').classList.toggle('dot', (S.daily?.list || []).some(x => !x.got && x.p >= R.questDef(x.id).n));
  $('.aq-empty').hidden = list.length > 0;
}
function renderSheet() {
  const p = G.ui.panel;
  if (!p) return;
  const [title, draw] = panels[p], body = $('.aq-body'), top = body.scrollTop, had = body.dataset.p === p;
  $('.aq-sheet').classList.toggle('low', p === 'food' || p === 'toys'); // bảng thấp, còn nhìn thấy cá
  $('.aq-head b').textContent = title;
  body.innerHTML = draw(G);
  body.dataset.p = p;
  body.scrollTop = had ? top : 0;
  if (G.ui.hl) { const el = body.querySelector(`[data-hl="${G.ui.hl}"]`); G.ui.hl = ''; if (el) { el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); setTimeout(() => el.classList.remove('hl'), 3200); } }
  const fx = body.querySelector('[data-sel="fx"]'); if (fx) fx.value = G.ui.fx || 'all';
  const bait = body.querySelector('[data-sel="bait"]'); if (bait) bait.value = G.ui.bait || 'f';
}
function openSheet(p) {
  if (G.ui.panel === 'race' && p !== 'race') raceAbandon();
  G.ui.panel = p; $('.aq-sheet').hidden = false; $('.aq-tag').hidden = true;
  renderSheet(); sfx('bubble');
}
function closeSheet() {
  if (!root) return;
  if (racing()) { raceAbandon(); tank.refresh(state.S); }
  G.ui.panel = ''; $('.aq-sheet').hidden = true;
}

// ---------- hộp nổi: tin mới, khách, đặt tên ----------
function popup(html, cls = '') { const p = $('.aq-pop'); p.innerHTML = `<div class="aq-card pop ${cls}">${html}</div>`; p.hidden = false; }
function closePop() { if (!root) return; $('.aq-pop').hidden = true; nextPop(); }
function news() {
  const S = state.S;
  if (!S.news.length || focusing()) return; // đang tập trung: để dành tin, thoát ra rồi báo
  const list = S.news.splice(0);
  state.save(true);
  for (const n of list) {
    if (n.k === 'quick') { toast(`⚡ Xong việc nhanh: ${n.text} · +10 vỏ`, 2200); sfx('shell'); }
    else if (n.k === 'bond') { toast(`💞 Kết thân với ${BY_ID[n.sp].name}: xong một bước`, 2600); sfx('happy'); }
    else if (n.k === 'bg') { toast(`🖼 Mở nền bể mới: ${n.name}`, 3000); sfx('scene'); }
    else popQ.push(n);
  }
  nextPop();
}
function nextPop() {
  if (!root || !$('.aq-pop').hidden || !popQ.length || racing()) return;
  const n = popQ.shift(), S = state.S, f = n.id && S.fish[n.id];
  const ok = '<button class="btn primary" data-pop="close">Tuyệt!</button>';
  if (n.k === 'born' && f) { sfx('crack'); setTimeout(() => sfx('born'), 650); popup(`<h3>🐣 Cá con chào đời!</h3><div class="aq-born hatch"><i class="aq-egg"></i><i class="aq-egg low"></i>${pic(f.sp, f.color)}</div><p>${BY_ID[f.sp].name}${f.color ? ' · màu đột biến!' : ''} · ${f.gene.map(g => '★' + g).join(' ')}</p><input class="aq-babyname" maxlength="16" placeholder="Đặt tên cho bé"><div class="aq-row"><button class="btn primary" data-pop="name" data-id="${n.id}">Đặt tên</button><button class="btn" data-pop="close">Để sau</button></div>`); }
  else if (n.k === 'join' && f) { sfx('legend'); tank.celebrateAll(); popup(`<h3>🤝 ${BY_ID[f.sp].name} ở lại với bạn!</h3><div class="aq-born big">${pic(f.sp)}</div><p>${f.tank === 'pond' ? 'Bể đầy, đang chờ ở ao.' : 'Bạn ấy đã vào bể.'}</p>${ok}`, 'epic'); }
  else if (n.k === 'lost') { sfx('sulk'); popup(`<h3>💔 Bạn mất ${esc(n.name)}</h3><div class="aq-born dim">${pic(n.sp)}</div><p>Nhớ cho ăn và lau rêu.</p><button class="btn" data-pop="close">Đã rõ</button>`); }
  else if (n.k === 'tanklv') { sfx('levelup'); tank.celebrateAll(); const u = C.TANK_UNLOCK.find(x => x[0] === n.lv); popup(`<h3>🫙 Bể ${C.TANK[n.tank].name} lên cấp ${n.lv}!</h3>${u ? `<p>Mở: ${u[1]}</p>` : ''}${ok}`); }
  else if (n.k === 'medal') { const m = C.MEDALS.find(x => x.id === n.id); sfx('win'); tank.celebrateAll(); popup(`<h3>🏅 ${m.name}</h3><p>${m.how} · mở: ${m.gives}</p>${ok}`); }
  else if (n.k === 'days' && f) { sfx('album'); tank.celebrateAll(); popup(`<h3>✨ ${esc(R.fishName(f))} đã đủ ngày!</h3><div class="aq-born">${pic(f.sp, f.color)}</div><p>Đưa vào sưu tầm được.</p>${ok}`); }
  else if (n.k === 'album' && f) { tank.celebrateAll(); popup(`<h3>🖼 Vào bộ sưu tầm</h3><div class="aq-born big">${pic(f.sp, f.color)}</div><p>${esc(R.fishName(f))} ở đây với bạn mãi.</p>${ok}`, 'epic'); }
  else nextPop();
}
function popAction(b) {
  const d = b.dataset, S = state.S;
  if (d.pop === 'close') { sfx('bubble'); closePop(); }
  else if (d.pop === 'card') { $('.aq-tag').hidden = true; G.ui.fish = d.id; G.ui.roll = null; openSheet('fish'); }
  else if (d.pop === 'tanks') { sfx('bubble'); tankMenu(); }
  else if (d.pop === 'tank') { closePop(); if (d.v !== S.cur) { closeSheet(); G.switchTank(d.v); } }
  else if (d.pop === 'newtank') { closePop(); G.ui.shop = 'tank'; openSheet('shop'); }
  else if (d.pop === 'name') { const v = $('.aq-babyname').value.trim(); if (v) act(() => R.rename(S, G.env(), d.id, v)); sfx('happy'); closePop(); }
  else if (d.pop === 'net') { closePop(); act(() => { const err = R.moveTo(S, G.env(), d.id, d.v); if (err) return err; sfx('d_splash'); }); }
  else if (d.pop === 'shot') {
    closePop(); sfx('shutter'); tank.flashNow();
    setTimeout(() => {
      const cv = tank.snapshot(d.v);
      popup(`<img class="aq-shot" src="${cv.toDataURL('image/png')}" alt="Ảnh bể"><div class="aq-row"><a class="btn primary" download="aqua-${G.env().day}.png" href="${cv.toDataURL('image/png')}">⬇ Tải ảnh</a><button class="btn" data-pop="close">Đóng</button></div>`);
      quest('photo');
    }, 60);
  }
  else if (d.pop === 'visit') {
    act(() => {
      const r = R.photoGuest(S, G.env());
      if (!r) return;
      sfx('shutter'); tank.flashNow();
      G.say(r.joined ? 'Bạn đời tới ở! +1 vé quay' : 'Chụp được! +1 vé quay', 4000);
    });
    visitor();
  }
  else if (d.pop === 'unfull') G.full(false);
  else if (d.pop === 'focus') { closeSheet(); closePop(); if (!$('.aq-arrange').hidden) { G.arrange(false); } $('.aq-tag').hidden = true; startFocus(root, () => { sfx('bubble'); news(); nextPop(); }); }
  else if (d.pop === 'quick') { sfx('bubble'); b.classList.toggle('open'); clearTimeout(zapT); if (b.classList.contains('open')) zapT = setTimeout(() => b.classList.remove('open'), 4000); }
  else if (d.pop === 'ftime') nextTime();
  else if (d.pop === 'fstop') stopFocus();
  else if (d.pop === 'sheetx') { sfx('bubble'); closeSheet(); tank.refresh(S); nextPop(); }
  else if (d.pop === 'x') close();
}

// ---------- khách ghé thăm ----------
let zapT = 0;
let visitOn = '';
function visitor() {
  if (!root) return;
  const v = state.S.visit, el = $('.aq-visit'), left = v && !v.shot && v.tank === state.S.cur ? Math.ceil((v.until - Date.now()) / 1000) : 0;
  if (left <= 0) {
    el.hidden = true;
    if (visitOn) { if (v && !v.shot && Date.now() >= v.until) { toast('🌑 Khách đi mất rồi.', 3500); sfx('sulk'); } visitOn = ''; tank.refresh(state.S); }
    return;
  }
  const key = v.sp + v.until;
  if (visitOn !== key) {
    visitOn = key; tank.refresh(state.S);
    const s = BY_ID[v.sp];
    sfx(s.rank === 'L' ? 'legend' : 'epic');
    el.className = 'aq-visit ' + (s.rank === 'L' ? 'legend' : 'epic');
    el.innerHTML = `<span><b>${s.name}</b> ghé thăm! <small>${RANK_NAME[s.rank]}</small></span><em></em><button class="btn primary" data-pop="visit">📷 Chụp ảnh</button>`;
    if (s.rank === 'L') { tank.celebrateAll(); tank.flashNow(); }
  }
  el.hidden = false;
  el.querySelector('em').textContent = left + 's';
}

// ---------- dạy trò, luyện tập: vòng nhịp ----------
function lesson(id, trick) {
  closeSheet();
  const f = state.S.fish[id];
  if (!f) return;
  if (f.tank !== state.S.cur) G.switchTank(f.tank);
  let round = 0, hits = 0, t0 = performance.now(), busy = true;
  popup(`<h3>${trick ? '🎓 Dạy “' + C.TRICK[trick].name + '”' : '💪 Luyện tập'}</h3><p>Bấm khi hai vòng khít nhau.${trick ? ` Trúng 2/3 nhịp là học được. Phí ${C.trickFee(C.TRICK[trick])} vỏ.` : ''}</p><div class="aq-ring"><i></i><b></b>${pic(f.sp, f.color)}</div><p class="aq-beat">Nhịp 1/3</p><button class="btn primary big" data-beat>Bấm!</button><button class="btn" data-pop="close">Thôi</button>`);
  const ring = $('.aq-ring i'), label = $('.aq-beat');
  const size = () => 1.9 - ((performance.now() - t0) % 1500) / 1500 * 1.4;
  const spin = () => { if (!ring.isConnected || !busy) return; ring.style.transform = `scale(${Math.max(.5, size())})`; requestAnimationFrame(spin); };
  spin();
  $('[data-beat]').onpointerdown = () => {
    if (!busy) return;
    const good = Math.abs(size() - 1) < .18;
    hits += good ? 1 : 0; round++;
    sfx(good ? 'happy' : 'sulk');
    label.textContent = `${good ? 'Trúng!' : 'Hụt'} · ${round < 3 ? `nhịp ${round + 1}/3` : `được ${hits}/3`}`;
    t0 = performance.now();
    if (round < 3) return;
    busy = false;
    setTimeout(() => {
      if (!root) return;
      closePop();
      act(() => {
        if (trick) {
          const win = hits >= 2, err = R.teach(state.S, G.env(), id, trick, win);
          if (err) return err;
          if (win) { sfx('trick'); setTimeout(() => tank?.showTrick(id, trick), 200); G.say('Học được trò mới!'); } else G.say('Chưa học được, thử lại nhé.');
        } else {
          const r = R.train(state.S, G.env(), id, hits);
          if (r.err) return r.err;
          if (r.up) { sfx('levelup'); tank.celebrate([id]); }
          G.say(`+${r.xp} kinh nghiệm`);
        }
      });
    }, 700);
  };
}

// ---------- mở, đóng ----------
function build() {
  if (!document.getElementById('aqCss')) { const l = document.createElement('link'); l.id = 'aqCss'; l.rel = 'stylesheet'; l.href = new URL('./aqua.css', import.meta.url).href; document.head.append(l); }
  root = document.createElement('div');
  root.id = 'aqua'; root.className = 'aq-root';
  root.innerHTML = `<header class="aq-top"><button class="btn" data-pop="x" title="Rời AQUA">←</button><div class="aq-tanks"></div><div class="aq-money"></div></header>
    <div class="aq-stage"><canvas></canvas>
      <button class="btn aq-quick" data-pop="quick" title="Việc nhanh" hidden></button><div class="aq-hint" hidden></div><div class="aq-tag" hidden></div><div class="aq-visit" hidden></div>
      <div class="aq-empty" hidden>Bể đang trống. Vào <b>Mua</b> để mua cá.</div>
      <div class="aq-arrange" hidden><button class="btn" data-arr="flip" disabled>⇋ Lật</button><button class="btn" data-arr="del" disabled>Cất</button><button class="btn primary" data-arr="done">✓ Xong</button></div>
      <button class="btn aq-unfull" data-pop="unfull">✕</button>
      <div class="aq-focus" hidden><button class="btn aq-ftime" data-pop="ftime" title="Đổi số phút hẹn"></button><button class="btn aq-fx" data-pop="fstop" title="Thoát tập trung">✕</button><div class="aq-fmsg" hidden></div></div>
    </div>
    <nav class="aq-bar">${BAR.map(([id, ic, name]) => `<button class="btn" data-bar="${id}"><span>${ic}</span><small>${name}</small></button>`).join('')}</nav>
    <div class="aq-sheet" hidden><div class="aq-head"><b></b><button class="btn" data-pop="sheetx">✕</button></div><div class="aq-body"></div></div>
    <div class="aq-pop" hidden></div>`;
  document.body.append(root);
  new MutationObserver(() => fillThumbs(root)).observe(root, { childList: true, subtree: true });
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.a) {
      const d = { ...b.dataset };
      const before = MUST_CHANGE.has(d.a) ? JSON.stringify(state.S) : null; // việc cần đổi gì đó: im lặng không đổi nghĩa là thất bại, phải báo
      act(() => actions[d.a]?.(G, d)).then(res => { if (before && res === undefined && root && JSON.stringify(state.S) === before) G.say('Chưa làm được việc này.'); if (res !== false && root && G.ui.panel) renderSheet(); });
    } else if (b.dataset.bar) { const p = b.dataset.bar; if (G.ui.panel === p) { closeSheet(); tank.refresh(state.S); } else openSheet(p); }
    else if (b.dataset.pop) popAction(b);
    else if (b.dataset.arr) {
      const id = $('.aq-arrange').dataset.id;
      if (b.dataset.arr === 'done') { G.arrange(false); $('.aq-arrange').hidden = true; }
      else if (b.dataset.arr === 'flip') act(() => { const p = state.S.tanks[state.S.cur].decor.find(x => x.id === id); if (p) { p.flip = p.flip ? 0 : 1; sfx('place'); } });
      else act(() => { R.removeDecor(state.S, id); sfx('place'); });
    }
  });
  root.addEventListener('change', e => {
    const el = e.target, k = el.dataset.sel;
    if (sfChange(G, el)) { sfx('bubble'); renderSheet(); return; }
    if (!k) return;
    G.ui[k] = el.type === 'checkbox' ? el.checked : el.value;
    if (k === 'fx' || k === 'trick') renderSheet();
  });
}

function loop(ms) { raf = requestAnimationFrame(loop); if (root && G.ui.panel === 'race') raceFrame($('.aq-body'), ms); }
function every() {
  if (!root || document.hidden) return;
  if (G.env().day !== state.S.day) { state.tick(); tank.refresh(state.S); header(); news(); }
  if (state.S.quick && $('.aq-quick').hidden && !R.quickResting(state.S, G.env())) header(); // hết giờ nghỉ: hiện việc nhanh mới
  visitor();
}
function key(e) {
  if (e.key !== 'Escape' || !root) return;
  if (focusing()) stopFocus(); else if (!$('.aq-pop').hidden) closePop(); else if (G.ui.panel) closeSheet(); else if (root.classList.contains('full')) G.full(false); else close();
}

// nút nổi “Về AQUA”: hiện khi bạn bấm một điều kiện dẫn sang tab khác (Passport...), bấm là quay lại đúng bảng cũ
function backBar(back) {
  document.getElementById('aqBack')?.remove();
  const el = document.createElement('div'); el.id = 'aqBack'; el.className = 'aq-back';
  el.innerHTML = '<button type="button" class="btn primary" data-b="go">↩ Về AQUA</button><button type="button" class="btn" data-b="x" aria-label="Đóng">✕</button>';
  el.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    el.remove();
    if (b.dataset.b !== 'go') return;
    await open();
    if (back.shop) { G.ui.shop = back.shop; G.ui.rank = back.rank; G.ui.fx = back.fx; openSheet(back.panel || 'shop'); }
  };
  document.body.append(el);
}
export async function open() {
  document.getElementById('aqBack')?.remove();
  if (root || opening) return;
  opening = true;
  try {
    await state.load();
    build();
    document.body.dataset.aqua = '1';
    document.dispatchEvent(new Event('close')); // báo nút Back: có thêm một lớp để lùi (mở game có thể mất vài giây)
    tank = createTank($('canvas'), host);
    const first = state.tick();
    tank.setTank(state.S, state.S.cur);
    const E = G.env();
    if (state.S.visitDay !== E.day && Object.keys(state.S.fish).length) { R.rollVisit(state.S, E, state.S.cur); state.save(true); }
    header(); news(); visitor();
    sfx('open'); ambient(state.S.cur);
    setTimeout(() => tank?.greet(), 600);
    state.watch(() => { if (!root) return; tank.refresh(state.S); header(); if (G.ui.panel && !racing()) renderSheet(); });
    timer = setInterval(every, 1000); raf = requestAnimationFrame(loop);
    addEventListener('keydown', key);
    const fest = R.SEASONS[R.seasonOf(E.day)];
    if (first) hint((fest ? fest + '. ' : '') + 'Chạm, vuốt, vẽ vòng thử xem!');
  } finally { opening = false; }
}
export function close() {
  if (!root) return;
  stopFocus();
  raceAbandon();
  clearInterval(timer); cancelAnimationFrame(raf); clearTimeout(tagT); clearTimeout(hintT);
  removeEventListener('keydown', key);
  stopAmbient(); tank.destroy(); state.flush();
  root.remove(); root = tank = null; popQ = []; visitOn = ''; G.ui = { panel: '' };
  delete document.body.dataset.aqua;
}
bus.on('show', () => close());
