// AQUA: luật đua (mô phỏng theo từng nhịp), tách khỏi phần vẽ.
import { BY_ID, SPECIES } from './species.js';
import * as C from './catalog.js';
import * as R from './rules.js';

export const DIST = 1000;
export const REVEAL = 150; // chướng ngại chỉ hiện khi cá của bạn đến gần (Kính dò đường thấy từ đầu)
// đối thủ "to": trùm, cá dữ, hoặc hạng cao hơn cá của bạn
export const isBig = (me, o) => !!o.boss || !!BY_ID[o.sp].pred || 'CUREL'.indexOf(BY_ID[o.sp].rank) > 'CUREL'.indexOf(BY_ID[me.sp].rank);

export const leagueOpen = (S, lg) => R.maxTankLv(S) >= lg.lv && (!lg.medal || !!S.medals[lg.medal]);
export const trackOpen = (S, t) => !t.medal || !!S.medals[t.medal];
export const leagueState = (S, id) => (S.leagues[id] ||= { step: 0, wins: 0, total: 0 });
export const isBoss = (S, id) => leagueState(S, id).wins === 9;
export function eligible(S, lg, id) {
  const f = S.fish[id];
  return !!f && R.inTank(f) && lg.ranks.includes(BY_ID[f.sp].rank) && !(f.rest >= f.staDay); // vừa sinh: nghỉ hết ngày mai
}
// vì sao một con cá chưa đua được ở giải này (chuỗi rỗng = đua được)
export function whyNot(S, lg, id) {
  const f = S.fish[id];
  if (!f) return 'không còn';
  if (f.tank === 'pond') return 'đang ở ao';
  if (f.tank === 'album') return 'đã vào sưu tầm';
  const r = BY_ID[f.sp].rank;
  if (!lg.ranks.includes(r)) { const l = C.LEAGUES.find(x => x.ranks.includes(r) && !x.relay) || C.LEAGUES.find(x => x.ranks.includes(r)); return l ? 'cần giải ' + l.name.split(' (')[0] : 'sai hạng'; }
  if (f.rest >= f.staDay) return 'đang nghỉ đến mai';
  return '';
}
export const teamPoints = (S, ids) => ids.reduce((n, id) => n + C.RACE_POINTS[BY_ID[S.fish[id].sp].rank], 0);

// đường đua và đối thủ cho một trận: xem trước rồi mới chọn cá
export function makeMatch(S, E, leagueId, trackId) {
  const lg = C.LEAGUES.find(l => l.id === leagueId), st = leagueState(S, leagueId), boss = isBoss(S, leagueId);
  const track = C.TRACK[trackId], hard = R.maxTankLv(S) >= 17 ? 1.04 : 1;
  const rank = lg.ranks[lg.ranks.length - 1], cap = lg.relay ? 72 : C.RANK_CAP[rank === 'L' ? 'E' : rank];
  const level = [.46, .62, .78][st.step] * hard * (boss ? 1.12 : 1);
  const pool = SPECIES.filter(s => (lg.relay ? 'CUR'.includes(s.rank) : lg.ranks.includes(s.rank)));
  const foes = [];
  for (let i = 0; i < 3; i++) {
    const sp = pool[Math.floor(E.rand() * pool.length)];
    foes.push({ sp: sp.id, stats: [0, 1, 2, 3].map(() => Math.round(cap * level * (.88 + E.rand() * .24))), name: boss && i === 0 ? 'Trùm ' + sp.name : sp.name, boss: boss && i === 0 });
  }
  const n = track.id === 'weeds' ? 6 : track.id === 'counter' ? 3 : 2;
  const obstacles = Array.from({ length: n }, (_, i) => Math.round(DIST * (.18 + .7 * (i + E.rand() * .6) / n)));
  return { league: leagueId, track: trackId, foes, boss, obstacles, len: DIST * lg.len };
}

function runner(o) {
  return { x: 0, e: o.e, boost: 0, slump: 0, stun: 0, slow: 0, ink: 0, done: 0, hit: 0, flags: {}, ...o };
}
export function makeRace(S, E, match, ids, tactic, aid) {
  const lg = C.LEAGUES.find(l => l.id === match.league);
  const legs = ids.map(id => {
    R.refreshSta(S, id, E);
    const f = S.fish[id], stats = R.statsOf(S, id);
    let bonus = R.fxValue(S, f.tank, 'race') + (f.hearts >= 10 ? 3 : 0) + (R.jobsIn(S, f.tank).cheer ? 2 : 0) - (R.hasBuff(f, 'lucky') ? 3 : 0) + (R.legOf(S, f.tank) === 'oldlighthouse' ? 15 : 0);
    const st = stats.map(v => v + bonus);
    if (R.hasBuff(f, 'eyes')) st[0] -= 6;
    if (R.hasBuff(f, 'reckless')) st[2] += 14;
    return { id, sp: f.sp, name: R.fishName(f), stats: st, tricks: f.tricks, buffs: f.buffs, nature: f.nature, hearts: f.hearts, sta: f.sta, color: f.color };
  });
  const me = runner({ me: true, leg: 0, legs, ...legs[0], e: Math.min(120, legs[0].sta + (aid === 'weed' ? 20 : 0)), tactic, aid,
    jets: 2 + (aid === 'jet' ? 1 : 0), glass: aid === 'glass', shield: aid === 'float' });
  const foes = match.foes.map(f => runner({ ...f, tricks: [], buffs: [], e: 80 + E.rand() * 20, tactic: ['lead', 'draft', 'late'][Math.floor(E.rand() * 3)], jets: 1 }));
  if (aid === 'lure') foes[Math.floor(E.rand() * foes.length)].slow = 4;
  return { match, lg, me, all: [me, ...foes], t: 0, rand: E.rand, finish: [], events: [] };
}
const has = (r, buff) => r.buffs?.some(b => b?.k === 'special' && b.id === buff);
const trick = (r, id) => r.tricks?.includes(id);

export function boost(race) { // chạm để bứt tốc; bấm sớm quá thì hụt hơi
  const r = race.me;
  if (r.done || r.boost > 0 || r.jets <= 0 || r.e < 10) return false;
  r.jets--; r.boost = 1.6; r.e -= 10;
  if (r.x < race.match.len * .5) {
    if (r.glass) { r.glass = false; race.events.push('glass'); }
    else r.flags.early = true;
  }
  if (r.nature === 'clingy' || r.hearts >= 8) r.boost += .3; // nghe lệnh tốt: bứt lâu hơn
  return true;
}
export function dodge(race) { // đổi làn (trò Bơi theo ngón tay)
  const r = race.me;
  if (!trick(r, 'finger') || r.done) return false;
  const next = race.match.obstacles.find(o => o > r.x && o - r.x < 140);
  if (next == null) return false;
  r.flags['o' + next] = 'dodged';
  return true;
}

function speedOf(race, r) {
  const { match } = race, tr = C.TRACK[match.track], p = r.x / match.len, w = tr.w, sum = w.reduce((a, b) => a + b, 0);
  const power = r.stats.reduce((n, v, i) => n + v * w[i], 0) / sum;
  let v = 46 + power * .62, drain = 1.6 * match.len / DIST;
  if (r.tactic === 'lead') { v *= p < .45 ? 1.09 : .99; drain *= 1.35; }
  else if (r.tactic === 'draft') { const ahead = race.all.some(o => o !== r && o.x > r.x && o.x - r.x < 90); v *= ahead ? 1.035 : .995; drain *= ahead ? (trick(r, 'lead') ? .55 : .75) : 1; }
  else if (r.tactic === 'late') { v *= p < .6 ? .94 : 1.14; drain *= p < .6 ? .8 : 1.5; }
  if (r.nature === 'lazy') { drain *= .8; if (p < .15) v *= .9; }
  if (r.nature === 'hyper') { v *= 1.03; drain *= 1.15; }
  if (r.nature === 'glutton') v *= .99;
  if (p < .18) {
    if (trick(r, 'knock')) v *= 1.1;
    if (r.aid === 'bell') v *= 1.15;
    if (has(r, 'thunder')) v *= 1.3;
    if (has(r, 'calm')) v *= .9;
  }
  if (p > .75) {
    if (trick(r, 'flip')) v *= 1.1;
    if (has(r, 'thunder')) v *= .93;
    if (has(r, 'dash')) v *= 1.22;
    if (r.hearts >= 5) drain *= .9;
  }
  if (has(r, 'dash') && p < .5) v *= .95;
  const rankNow = race.all.filter(o => o.x > r.x).length;
  if (has(r, 'comeback')) v *= rankNow === race.all.length - 1 ? 1.18 : rankNow === 0 ? .94 : 1;
  if (r.aid === 'turn' && !r.flags.turned && p > .65 && rankNow === race.all.length - 1) { r.flags.turned = true; r.x += match.len * .05; race.events.push('turn'); }
  if (match.track === 'cold') { if (!(has(r, 'cold') || r.aid === 'coat')) v *= .86; }
  else if (has(r, 'cold')) v *= .96;
  if (match.track === 'counter') { if (!has(r, 'current')) { v *= .9; drain *= r.aid === 'slick' ? 1.05 : 1.35; } }
  else if (has(r, 'current') && match.track === 'straight') v *= .96;
  if (has(r, 'tireless')) drain *= .6;
  if (r.boost > 0) v *= 1.45;
  if (r.slump > 0) v *= .7;
  if (r.slow > 0) v *= .72;
  if (r.ink > 0 && !has(r, 'calm')) v *= .9;
  if (r.e <= 0) v *= .74;
  if (r.me && r.nature === 'shy' && !has(r, 'calm') && race.all.some(o => o !== r && Math.abs(o.x - r.x) < 90 && isBig(r, o))) {
    v *= .93;
    if (!r.flags.scared) { r.flags.scared = true; race.events.push('shy'); }
  }
  return { v, drain };
}

export function step(race, dt) {
  const { match } = race;
  race.t += dt;
  for (const r of race.all) {
    if (r.done) continue;
    if (r.stun > 0) { r.stun -= dt; continue; }
    const { v, drain } = speedOf(race, r), before = r.x;
    r.x += v * dt;
    r.e -= drain * dt;
    if (r.boost > 0) { r.boost -= dt; if (r.boost <= 0 && r.flags.early) { r.flags.early = false; r.slump = r.hearts >= 5 ? 1.5 : 2.2; if (r.me) race.events.push('slump'); } }
    if (r.slump > 0) r.slump -= dt;
    if (r.slow > 0) r.slow -= dt;
    if (r.ink > 0) r.ink -= dt;
    for (const o of match.obstacles) {
      if (before >= o || r.x < o || r.flags['o' + o]) continue;
      r.flags['o' + o] = 'seen';
      if (match.track === 'weeds' && (r.aid === 'goggle' || has(r, 'eyes') || trick(r, 'jump'))) continue;
      let p = .55 - r.stats[3] / 220 - (trick(r, 'spin') ? .15 : 0) - (r.nature === 'shy' ? .08 : 0) - (r.aid === 'scope' ? .15 : 0) + (has(r, 'reckless') ? .2 : 0);
      if (race.rand() < p) {
        if (r.shield) { r.shield = false; if (r.me) race.events.push('shield'); }
        else { r.stun = .55; r.hit++; race.events.push(r.me ? 'bump' : 'foebump'); }
      }
    }
    // trò và đồ che mắt đối thủ bám sau
    if (!r.flags.ink && r.x > match.len * .5 && (trick(r, 'bubble') || r.aid === 'ink')) {
      r.flags.ink = true;
      for (const o of race.all) if (o !== r && o.x < r.x && r.x - o.x < 220) o.ink = 2;
      if (r.me) race.events.push('ink');
    }
    if (trick(r, 'sleep') && !r.flags.nap && r.x > match.len * .5) { r.flags.nap = true; r.e += 15; }
    // đối thủ thỉnh thoảng tự bứt
    if (!r.me && r.jets > 0 && r.x > match.len * .7 && race.rand() < dt * .6) { r.jets--; r.boost = 1.4; }
    // tiếp sức: hết chặng thì con sau vào
    if (r.me && r.legs.length > 1) {
      const leg = Math.min(r.legs.length - 1, Math.floor(r.x / (match.len / r.legs.length)));
      if (leg > r.leg) {
        r.leg = leg;
        const next = r.legs[leg];
        Object.assign(r, next, { e: Math.min(100, next.sta), leg, legs: r.legs, stats: r.aid === 'horn' ? next.stats.map((v, i) => (i === 0 ? v + 8 : v)) : next.stats });
        race.events.push('relay');
      }
    }
    if (r.x >= match.len) { r.x = match.len; r.done = race.t; race.finish.push(r); }
  }
  // đội đối thủ trong tiếp sức có chỉ số trung bình nên không cần đổi chặng
  return race.me.done > 0 || race.finish.length >= race.all.length;
}
export const place = race => (race.me.done ? race.finish.indexOf(race.me) + 1 : race.all.filter(o => o.x > race.me.x || o.done).length + 1);

// chạy thẳng tới đích (dùng cho kiểm tra và khi rời màn giữa trận)
export function runAll(race) { for (let i = 0; i < 4000 && !step(race, .05); i++); return place(race); }

// kết quả: trừ thể lực, phát thưởng, kinh nghiệm, bậc giải
export function settle(S, E, race) {
  const { match, lg, me } = race, won = place(race) === 1, st = leagueState(S, lg.id);
  const ids = me.legs.map(l => l.id), lost = [];
  const aid = me.aid, out = { won, place: place(race), shell: 0, xp: won ? 30 : 10, ups: [], lost };
  const lead = S.fish[ids[0]];
  for (const id of ids) {
    const f = S.fish[id];
    if (!f) continue;
    R.refreshSta(S, id, E);
    const cost = !won && aid === 'milk' ? 0 : (R.hasBuff(f, 'tireless') ? 8 : 15) + (!won && R.hasBuff(f, 'double') ? 10 : 0);
    const dry = f.sta <= 0;
    f.sta = Math.max(0, f.sta - cost);
    if (R.gainXp(S, E, id, out.xp)) out.ups.push(id);
    if (dry) { const name = R.fishName(f); if (R.loseHeart(S, E, id, 'ép đua khi cạn sức')) lost.push(name); }
  }
  let pay = lg.pay * (won ? 1 : .2);
  if (lead) {
    pay *= 1 + R.fxValue(S, lead.tank, 'shell') / 100;
    if (R.legOf(S, lead.tank) === 'dragonpalace') pay *= 1.5;
    if (won && R.hasBuff(lead, 'double')) pay *= 2;
  }
  if (won && aid === 'charm') pay *= 1.5;
  out.shell = Math.round(pay);
  S.shell += out.shell;
  if (aid && S.aids[aid] > 0) { S.aids[aid]--; R.bump(S, E, 'aid'); }
  R.bump(S, E, 'race');
  if (won) {
    st.total++; st.wins++; S.stats.wins++; S.stats.streak++;
    R.bump(S, E, 'win'); R.bump(S, E, 'win_' + match.track);
    if (me.tactic === 'late') R.bump(S, E, 'win_late');
    if (lg.relay) R.bump(S, E, 'win_relay');
    if (match.boss) R.bump(S, E, 'win_boss');
    const ranks = Object.values(S.fish).filter(R.inTank).map(f => 'CUREL'.indexOf(BY_ID[f.sp].rank));
    if (lead && 'CUREL'.indexOf(BY_ID[lead.sp].rank) <= Math.min(...ranks)) R.bump(S, E, 'win_low');
    if (S.stats.streak === 3) R.bump(S, E, 'streak', 3);
    if (lg.id === 'abyss') { S.cups++; out.cup = true; }
    if (st.wins >= 10) { st.wins = 0; if (st.step < 2) { st.step++; out.stepUp = C.STEPS[st.step]; } }
  } else S.stats.streak = 0;
  R.checkMedals(S, E);
  return out;
}
