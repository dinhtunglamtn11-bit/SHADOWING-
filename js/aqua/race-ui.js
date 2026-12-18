// AQUA: màn đua. Chọn giải và đường → xem trước đường, đối thủ → chọn cá, chiến thuật, đồ hỗ trợ → đua.
import { crawls } from './swim.js';
import { esc } from '../util.js';
import { ask } from '../ask.js';
import { BY_ID, STAT_NAME, RANKS } from './species.js';
import * as C from './catalog.js';
import * as R from './rules.js';
import * as race from './race.js';
import { fishSprite, SCALE, DW, DH } from './art.js';
import { sfx } from './sound.js';
import { pic, SF } from './panels.js';
import { sfBar, sfApply, EMPTY } from './sf.js';

// off: false = bấm được · true = xám · chữ = xám kèm lý do nhỏ bên dưới (luật chung của mọi nút AQUA)
const b = (a, label, x = '', cls = '', off = false) => `<button class="btn ${cls}" data-a="${a}" ${x}${off ? ` disabled title="${esc(typeof off === 'string' ? off : '')}"` : ''}>${label}</button>${typeof off === 'string' && off ? `<small class="aq-why">${esc(off)}</small>` : ''}`;
let live = null; // trận đang chạy

export function racePanel(G) {
  const { S, ui } = G, E = G.env();
  if (live) return '<div class="aq-race"><canvas class="aq-track" width="640" height="300"></canvas><div class="aq-row race-btns"></div><div class="aq-result"></div></div>';
  if (R.maxTankLv(S) < C.NEED.race) return `<p class="aq-note">Đua mở ở bể cấp ${C.NEED.race}. Làm nhiệm vụ để bể lên cấp.</p>`;
  const lid = ui.league || 'pond', lg = C.LEAGUES.find(x => x.id === lid), st = race.leagueState(S, lid);
  const tr = ui.track || 'straight';
  let html = `<h4>Giải</h4><div class="aq-row wrap">${C.LEAGUES.map(l => b('ui', `${l.name}${race.leagueOpen(S, l) ? '' : ' 🔒'}`, `data-k="league" data-v="${l.id}"`, l.id === lid ? 'primary' : '', race.leagueOpen(S, l) ? false : R.maxTankLv(S) < l.lv ? `Bể cấp ${l.lv}` : 'Cần huy chương')).join('')}</div>
    <p class="aq-note">Bậc ${C.STEPS[st.step]} · thắng ${st.wins}/10${race.isBoss(S, lid) ? ' · trận tới gặp TRÙM' : ''} · thắng được ${lg.pay} vỏ</p>
    <h4>Đường đua</h4><div class="aq-row wrap">${C.TRACKS.map(t => b('ui', t.name + (race.trackOpen(S, t) ? '' : ' 🔒'), `data-k="track" data-v="${t.id}"`, t.id === tr ? 'primary' : '', race.trackOpen(S, t) ? false : 'Cần huy chương')).join('')}</div>
    <p class="aq-note">${C.TRACK[tr].note}</p>`;
  if (!race.leagueOpen(S, lg)) return html + `<p class="aq-note">Giải này mở ở bể cấp ${lg.lv}${lg.medal ? ' và cần huy chương Người kết thân' : ''}.</p>`;
  const key = lid + tr;
  if (ui.matchKey !== key) { ui.match = race.makeMatch(S, E, lid, tr); ui.matchKey = key; }
  const m = ui.match;
  html += `<h4>Đối thủ</h4><div class="aq-grid">${m.foes.map(f => `<div class="aq-card">${pic(f.sp)}<b>${f.name}</b><small>${f.stats.map((v, i) => `${STAT_NAME[i]} ${v}`).join(' · ')}</small></div>`).join('')}</div>`;
  const every = R.fishList(S), mine = every.filter(f => race.eligible(S, lg, f.id));
  for (const f of mine) R.refreshSta(S, f.id, E);
  const n = lg.relay ? 3 : 1;
  const picked = (ui.team || []).filter(id => mine.some(f => f.id === id)).slice(0, n);
  ui.team = picked;
  const rows = sfApply(G, 'race', every, { name: f => R.fishName(f), rank: f => RANKS.indexOf(BY_ID[f.sp].rank), rankId: f => BY_ID[f.sp].rank, stat: f => Math.max(...R.statsOf(S, f.id)) }, SF.race);
  rows.sort((x, y) => (race.whyNot(S, lg, x.id) ? 1 : 0) - (race.whyNot(S, lg, y.id) ? 1 : 0)); // cá đua được lên trước; cá chưa đủ điều kiện xếp sau, tô xám kèm lý do
  const card = f => {
    const why = race.whyNot(S, lg, f.id), at = picked.indexOf(f.id), st = S.fish[f.id], s = R.statsOf(S, f.id);
    const inner = `${pic(f.sp, f.color)}<b>${n > 1 && at >= 0 ? at + 1 + '. ' : ''}${esc(R.fishName(f))}</b>${why ? `<small class="aq-why">${esc(why)}</small>` : `<small>thể lực ${Math.round(st.sta)} · ${s.map((v, i) => STAT_NAME[i][0] + v).join(' ')}</small>`}`;
    return `<button type="button" class="btn aq-card aq-racer${at >= 0 ? ' on' : ''}${why ? ' off' : ''}" data-a="pickRacer" data-id="${f.id}"${why ? ` disabled title="${esc(why)}"` : ''}>${inner}</button>`;
  };
  html += `<h4>Chọn ${n} con${lg.relay ? ` · đội ${race.teamPoints(S, picked)}/9 điểm` : ''}</h4>${lg.relay ? '<p class="aq-note">Điểm: Thường 1, Lạ 2, Hiếm 3, Sử thi 5, Huyền thoại 7.</p>' : ''}${mine.length ? '' : `<p class="aq-note">Chưa có cá đua được ở ${lg.name}. Cá xám bên dưới ghi lý do.</p>`}${sfBar(G, 'race', SF.race)}<div class="aq-grid">${rows.map(card).join('') || (every.length ? EMPTY(G, 'race') : '<p class="aq-note">Chưa có cá nào.</p>')}</div>
    <h4>Chiến thuật</h4><div class="aq-row wrap">${C.TACTICS.map(t => b('ui', t.name, `data-k="tactic" data-v="${t.id}" title="${t.note}"`, (ui.tactic || 'draft') === t.id ? 'primary' : '')).join('')}<small>${C.TACTICS.find(t => t.id === (ui.tactic || 'draft')).note}</small></div>
    <h4>Đồ hỗ trợ</h4><div class="aq-row"><select data-sel="aid"><option value="">Không dùng</option>${C.AIDS.filter(a => S.aids[a.id]).map(a => `<option value="${a.id}" ${ui.aid === a.id ? 'selected' : ''}>${a.name} (${S.aids[a.id]}) · ${a.note}</option>`).join('')}</select></div>
    <div class="aq-row">${b('startRace', '🏁 Xuất phát', '', 'primary big', picked.length < n ? (n > 1 ? 'Chọn đủ ' + n + ' con' : 'Chọn một con cá') : false)}</div>`;
  return html;
}

export const RACE_ACTIONS = {
  pickRacer(G, d) {
    const n = C.LEAGUES.find(x => x.id === (G.ui.league || 'pond')).relay ? 3 : 1;
    let team = G.ui.team || [];
    team = team.includes(d.id) ? team.filter(x => x !== d.id) : n === 1 ? [d.id] : [...team, d.id].slice(-n);
    if (n > 1 && race.teamPoints(G.S, team.filter(id => G.S.fish[id])) > 9) return 'Đội tiếp sức tối đa 9 điểm';
    G.ui.team = team; sfx('bubble');
  },
  async startRace(G) {
    const { S, ui } = G, E = G.env(), ids = ui.team || [];
    if (!ids.length || !ui.match) return false;
    if (ids.some(id => S.fish[id].sta <= 0) && !(await ask('Có cá đã cạn thể lực. Ép đua sẽ làm cá mất 1 tim. Vẫn đua?'))) return false;
    const aid = ui.aid && S.aids[ui.aid] > 0 ? ui.aid : '';
    live = { G, race: race.makeRace(S, E, ui.match, ids, ui.tactic || 'draft', aid), wait: 1.3, done: false, last: 0 };
    sfx('start');
  },
  boost() { if (live && !live.done && live.wait <= 0 && race.boost(live.race)) sfx('dash'); return false; },
  dodge() { if (live && race.dodge(live.race)) sfx('tail'); return false; },
  raceEnd(G) { live = null; G.ui.matchKey = ''; },
  praise(G) { // xoa đầu khen sau khi đua
    if (!live?.done || live.praised) return false;
    live.praised = true;
    R.play(G.S, G.env(), live.race.me.legs[0].id, 'pet');
    sfx('purr'); G.say('♥ Cá vui lắm');
    return false;
  },
};

const EV = { bump: ['bump', 'Va rồi!'], foebump: ['', ''], slump: ['sulk', 'Hụt hơi!'], shield: ['d_clank', 'Phao chắn đỡ!'], ink: ['d_squish', 'Che mắt đối thủ'], shy: ['sulk', 'Run rồi!'], turn: ['d_whoosh', 'Phao đổi vận!'], glass: ['d_ding', 'Đồng hồ cát!'], relay: ['happy', 'Đổi người!'] };

function draw(cv) {
  if (cv.clientWidth && cv.clientWidth < 500 && cv.width !== 400) { cv.width = 400; cv.height = 340; } // điện thoại: ít điểm ảnh hơn để cá và chữ đủ to
  const { race: r } = live, c = cv.getContext('2d'), W = cv.width, H = cv.height, m = r.match, tr = C.TRACK[m.track], now = performance.now() / 1000;
  c.imageSmoothingEnabled = false;
  c.fillStyle = tr.color; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,40,.25)'; c.fillRect(0, H * .5, W, H * .5);
  const lane = H / 4, x0 = 60, span = W - 120;
  const camX = x => x0 + x / m.len * span;
  c.fillStyle = 'rgba(255,255,255,.18)';
  for (let i = 1; i < 4; i++) for (let x = (-now * 60) % 30; x < W; x += 30) c.fillRect(x, i * lane, 16, 2);
  for (let i = 0; i < 24; i++) { const x = ((i * 97 - now * (30 + i % 3 * 20)) % (W + 20) + W + 20) % (W + 20); c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x, (i * 53) % H, 1.5 + i % 3, 0, 7); c.stroke(); }
  for (let y = 0; y < H; y += 10) { c.fillStyle = (y / 10) % 2 ? '#fff' : '#241f33'; c.fillRect(camX(m.len) + 18, y, 7, 10); c.fillStyle = (y / 10) % 2 ? '#241f33' : '#fff'; c.fillRect(camX(m.len) + 25, y, 7, 10); }
  for (const o of m.obstacles) { if (r.me.aid !== 'scope' && o - r.me.x > race.REVEAL) continue; const x = camX(o); if (m.track === 'weeds') { c.fillStyle = '#1f6a3a'; for (let k = 0; k < H; k += 6) c.fillRect(x + Math.sin(k / 9 + now * 2) * 4, k, 5, 6); } else { for (let i = 0; i < 4; i++) { c.fillStyle = '#241f33'; c.beginPath(); c.arc(x, i * lane + lane * .7, 9, 0, 7); c.fill(); c.fillStyle = '#8a7a6a'; c.beginPath(); c.arc(x, i * lane + lane * .7, 7, 0, 7); c.fill(); } } }
  r.all.forEach((o, i) => {
    const sp = o.sp, k = SCALE[BY_ID[sp].rank], scale = Math.min(1.1, (lane - 6) / (DH * k)), w = DW * k * scale, hh = DH * k * scale;
    const img = fishSprite(sp, { color: o.color, phase: Math.floor(now * (o.boost > 0 ? 24 : 10) + i * 2), blink: o.stun > 0, puff: o.stun > 0 });
    const x = camX(o.x), y = i * lane + lane / 2 + (crawls(o.sp) ? lane * .22 : Math.sin(now * 4 + i) * 2);
    if (o.boost > 0) { c.fillStyle = 'rgba(255,255,255,.7)'; for (let t = 1; t < 5; t++) c.fillRect(x - w / 2 - t * 12, y - 6 + (t % 3) * 6, 8, 2); }
    if (o.ink > 0) { c.fillStyle = 'rgba(20,10,40,.5)'; c.beginPath(); c.arc(x + w * .3, y, 14, 0, 7); c.fill(); }
    const trail = o === r.me && live.G.S.fish[o.id]?.trail; // lúc đua, hiệu ứng đuôi luôn hiện
    if (trail && live.G.S.opt.trails !== false) { c.fillStyle = C.TRAIL[trail].color; for (let t = 1; t < 7; t++) c.fillRect(x - w / 2 - t * 9, y + Math.sin(now * 9 + t) * 6, 5 - t / 2, 5 - t / 2); }
    c.drawImage(img, x - w / 2, y - hh / 2, w, hh);
    if (o.stun > 0) { c.fillStyle = '#ffd84d'; c.font = 'bold 14px system-ui'; c.fillText('✶', x + Math.sin(now * 14) * 8, y - hh / 2); }
    c.fillStyle = o === r.me ? '#ffd84d' : '#fff'; c.font = 'bold 11px system-ui'; c.textAlign = 'left'; c.strokeStyle = '#241f33'; c.lineWidth = 3;
    const name = o === r.me ? '▶ ' + o.name : o.name; c.strokeText(name, 6, i * lane + 13); c.fillText(name, 6, i * lane + 13);
  });
  // thanh sức
  c.fillStyle = '#241f33'; c.fillRect(W - 112, 6, 104, 10); c.fillStyle = r.me.e < 25 ? '#e8424a' : '#5fbf6a'; c.fillRect(W - 110, 8, Math.max(0, Math.min(100, r.me.e)), 6);
  if (live.wait > 0) { c.font = 'bold 60px system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#241f33'; c.lineWidth = 6; const s = String(Math.ceil(live.wait / .43)); c.strokeText(s, W / 2, H / 2 + 20); c.fillText(s, W / 2, H / 2 + 20); c.textAlign = 'left'; }
  if (live.note && live.noteT > 0) { c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#241f33'; c.strokeText(live.note, W / 2, 28); c.fillStyle = '#fff'; c.fillText(live.note, W / 2, 28); c.textAlign = 'left'; }
}

function finish() {
  const { G, race: r } = live;
  live.done = true;
  live.result = race.settle(G.S, G.env(), r);
  G.commit();
  const o = live.result;
  sfx(o.won ? 'win' : 'lose'); if (o.up) sfx('levelup');
  return o;
}
const resultHtml = o => `<div class="aq-box"><h3>${o.won ? '🏆 Về nhất!' : `Về thứ ${o.place}`}</h3><p>+${o.shell} vỏ sò · +${o.xp} kinh nghiệm${o.ups.length ? ' · lên cấp!' : ''}${o.stepUp ? ` · thăng bậc ${o.stepUp}!` : ''}${o.cup ? ' · nhận cúp Đại dương!' : ''}${o.lost.length ? ` · mất ${o.lost.map(esc).join(', ')}` : ''}</p><div class="aq-row">${b('praise', '🤚 Khen')}${b('raceEnd', 'Đua tiếp', '', 'primary')}</div></div>`;

// gọi mỗi khung khi màn đua đang mở
export function raceFrame(body, ms) {
  if (!live) return;
  const cv = body.querySelector('.aq-track');
  if (!cv) return;
  const dt = Math.min(.05, live.last ? (ms - live.last) / 1000 : .016); live.last = ms;
  const r = live.race;
  if (live.wait > 0) live.wait -= dt;
  else if (!live.done) {
    const over = race.step(r, dt);
    while (r.events.length) { const [snd, text] = EV[r.events.shift()] || []; if (snd) sfx(snd); if (text) { live.note = text; live.noteT = 1.4; } }
    if (over) { sfx('finish'); finish(); }
  }
  live.noteT -= dt;
  draw(cv);
  const btns = body.querySelector('.race-btns'), sig = live.done ? 'done' : `${r.me.jets}|${r.me.tricks?.includes('finger')}`;
  if (btns && btns.dataset.sig !== sig) {
    btns.dataset.sig = sig;
    btns.innerHTML = live.done ? '' : b('boost', `⚡ Bứt tốc (${r.me.jets})`, '', 'primary big', r.me.jets <= 0) + (r.me.tricks?.includes('finger') ? b('dodge', '↕ Đổi làn', '', 'big') : '');
    body.querySelector('.aq-result').innerHTML = live.done ? resultHtml(live.result) : '';
  }
}
// rời màn giữa trận: chạy thẳng tới đích rồi tính kết quả, không cho “thoát để làm lại”
export function raceAbandon() {
  if (!live) return;
  if (!live.done) { race.runAll(live.race); finish(); }
  live = null;
}
export const racing = () => !!live;
