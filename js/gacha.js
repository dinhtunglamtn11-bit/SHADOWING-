// Máy capsule bốc thử thách tuần: máy bật lên → thả xu → vặn núm, viên trong lồng nhảy → capsule lăn ra → rung, tách đôi → hiện thẻ.
// Chỉ lo phần hình; thử thách nào ra do rewards.js quyết định sẵn theo tuần.
import * as sfx from './sfx.js';

const TIER = { easy: ['Dễ', '#5fd068'], mid: ['Vừa', '#5ab4ff'], hard: ['Khó', '#ffd84d'] };
const BALLS = ['#5fd068', '#5ab4ff', '#ffd84d', '#ff8fc0', '#a98bff', '#ff9a3c'];
const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

const BALL_AT = [[14, 92], [48, 98], [84, 94], [116, 90], [30, 70], [66, 74], [100, 68], [20, 48], [54, 50], [90, 46], [124, 60], [70, 28]];
// q có thể là một thử thách ({tier, icon, name, coins}) hoặc phần thưởng khác: tag, color, art (hình canvas), value (dòng dưới tên)
const look = q => [q.tag || TIER[q.tier][0], q.color || TIER[q.tier][1]];
const html = q => `<div class="gc-stage">
  <div class="gc-machine">
    <div class="gc-top"></div>
    <div class="gc-globe">${BALL_AT.map(([x, y], i) => `<i class="gc-ball" style="left:${x}px;top:${y}px;--c:${BALLS[i % BALLS.length]}"></i>`).join('')}<u class="gc-shine"></u></div>
    <div class="gc-body"><div class="gc-slot"></div><div class="gc-knob"><b></b></div><div class="gc-mouth"></div></div>
    <div class="gc-foot"></div>
  </div>
  <i class="gc-coin gt">★</i>
  <div class="gc-cap" style="--c:${look(q)[1]}"><i class="gc-half a"></i><i class="gc-half b"></i></div>
  <div class="gc-card" hidden style="--c:${look(q)[1]}">
    <span class="gc-tag">${look(q)[0]}</span><div class="gc-ico">${q.icon || ''}</div><b class="gc-name">${q.name}</b><span class="gc-coins">${q.value ?? `+${q.coins} 🪙`}</span><div class="gc-acts"></div>
  </div>
  <div class="gc-hint">Chạm để bỏ qua</div>
</div>`;

function burst(stage, x, y, color, n, spread) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = rnd(0, 6.283), r = rnd(spread * 0.4, spread), s = rnd(5, 11);
    p.className = 'gc-bit';
    p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${[color, '#fff', color, '#fff7b0'][i % 4]}`;
    stage.append(p);
    p.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r - s / 2}px, ${Math.sin(a) * r - s / 2}px) rotate(${rnd(90, 400)}deg) scale(1)`, opacity: 1, offset: 0.55 }, { transform: `translate(${Math.cos(a) * r * 1.15}px, ${Math.sin(a) * r + rnd(40, 100)}px) rotate(500deg) scale(.5)`, opacity: 0 }],
      { duration: rnd(800, 1300), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
}

// q: thử thách sắp lộ; left: số ô còn lại sau lần này. Trả về { again: true } nếu người dùng bấm “Bốc tiếp”.
export function play(q, left) {
  document.getElementById('gachaDlg')?.remove();
  const d = document.createElement('dialog');
  d.id = 'gachaDlg'; d.setAttribute('aria-label', 'Máy bốc thử thách'); d.innerHTML = html(q);
  document.body.append(d);
  if (q.art) d.querySelector('.gc-ico').replaceChildren(q.art);
  const $ = s => d.querySelector(s), stage = $('.gc-stage'), machine = $('.gc-machine'), coin = $('.gc-coin'), knob = $('.gc-knob'), cap = $('.gc-cap'), card = $('.gc-card'), hint = $('.gc-hint');
  const timers = [], wait = (ms, f) => timers.push(setTimeout(f, ms));
  let shown = false, again = false;
  d.showModal();
  d.style.setProperty('--gc-scale', Math.min(1, (innerWidth - 24) / 280, (innerHeight - 24) / 400).toFixed(3));

  function reveal() {
    if (shown) return;
    shown = true;
    timers.forEach(clearTimeout);
    d.getAnimations({ subtree: true }).forEach(a => { try { a.finish(); } catch { a.cancel(); } });
    cap.style.display = 'none'; hint.hidden = true; machine.classList.add('back');
    card.hidden = false;
    $('.gc-acts').innerHTML = `${left > 0 ? `<button type="button" class="btn primary" data-again>Bốc tiếp (còn ${left})</button>` : ''}<button type="button" class="btn${left > 0 ? '' : ' primary'}" data-ok>Nhận</button>`;
    sfx.fx('cap_prize', q.tier === 'hard');
    if (off()) return;
    card.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(3deg)', opacity: 1, offset: 0.62 }, { transform: 'translate(-50%,-50%) scale(.96) rotate(-1deg)', offset: 0.82 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 }], { duration: 560, easing: 'ease-out' });
    burst(stage, 130, 175, look(q)[1], q.tier === 'hard' ? 56 : q.tier === 'mid' ? 34 : 24, q.tier === 'hard' ? 190 : 140);
  }

  d.addEventListener('click', e => {
    if (e.target.closest('[data-again]')) { again = true; d.close(); }
    else if (e.target.closest('[data-ok]')) d.close();
    else if (!shown) reveal();
    else if (e.target === d) d.close();
  });
  const done = new Promise(res => d.addEventListener('close', () => { timers.forEach(clearTimeout); d.remove(); res({ again }); }, { once: true }));
  if (off()) { reveal(); return done; }

  // 1. máy bật lên
  machine.animate([{ transform: 'translateY(160px) scale(.5)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.05)', opacity: 1, offset: 0.7 }, { transform: 'translateY(5px) scale(.98)', offset: 0.86 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' });
  // 2. thả xu vào khe
  coin.animate([{ transform: 'translate(70px,-60px) rotateY(0) scale(1.3)', opacity: 0 }, { transform: 'translate(26px,-34px) rotateY(540deg) scale(1.1)', opacity: 1, offset: 0.55 }, { transform: 'translate(0,0) rotateY(900deg) scale(.7)', opacity: 1, offset: 0.9 }, { transform: 'translate(0,10px) rotateY(900deg) scale(.1)', opacity: 0 }], { duration: 620, delay: 430, easing: 'ease-in', fill: 'both' });
  sfx.fx('cap_start');
  // 3. vặn núm, viên trong lồng nhảy, máy lắc
  wait(1080, () => {
    knob.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-35deg)', offset: 0.12 }, { transform: 'rotate(760deg)', offset: 0.9 }, { transform: 'rotate(720deg)' }], { duration: 1050, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    d.querySelectorAll('.gc-ball').forEach(b => {
      b.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${rnd(-24, 24)}px, ${rnd(-50, -10)}px) rotate(${rnd(-200, 200)}deg)`, offset: 0.22 }, { transform: `translate(${rnd(-16, 16)}px, ${rnd(-8, 8)}px) rotate(${rnd(-300, 300)}deg)`, offset: 0.42 }, { transform: `translate(${rnd(-24, 24)}px, ${rnd(-44, -8)}px) rotate(${rnd(-300, 300)}deg)`, offset: 0.64 }, { transform: `translate(${rnd(-8, 8)}px, 2px)`, offset: 0.84 }, { transform: 'translate(0,0) rotate(0)' }], { duration: rnd(950, 1200), easing: 'ease-in-out' });
    });
    machine.animate([0, -4, 4, -4, 4, -3, 3, -1, 0].map(x => ({ transform: `translateX(${x}px) rotate(${x / 4}deg)` })), { duration: 1000 });
    sfx.fx('cap_knob');
  });
  // 4. capsule rơi ra khỏi miệng máy, nảy ba lần, lăn vào giữa
  wait(2150, () => {
    sfx.fx('cap_drop');
    cap.animate([
      { transform: 'translate(0,0) scale(.45) rotate(0)', opacity: 0, offset: 0 }, { transform: 'translate(0,6px) scale(.8) rotate(20deg)', opacity: 1, offset: 0.08 },
      { transform: 'translate(16px,46px) scale(1) rotate(90deg)', offset: 0.28 }, { transform: 'translate(30px,10px) scale(1) rotate(170deg)', offset: 0.42 },
      { transform: 'translate(40px,46px) scale(1) rotate(250deg)', offset: 0.55 }, { transform: 'translate(34px,26px) scale(1.05) rotate(300deg)', offset: 0.65 },
      { transform: 'translate(24px,46px) scale(1.05) rotate(330deg)', offset: 0.74 }, { transform: 'translate(0,-92px) scale(2.5) rotate(360deg)', opacity: 1, offset: 1 },
    ], { duration: 1050, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'forwards' });
    wait(780, () => machine.classList.add('back'));
  });
  // 5. rung dồn rồi tách đôi
  wait(3220, () => {
    sfx.fx('cap_shake', q.tier === 'hard');
    const at = 'translate(0,-92px) scale(2.5)';
    cap.animate([0, -9, 9, -12, 12, -15, 15, -8, 0].map(a => ({ transform: `${at} rotate(${360 + a}deg)` })), { duration: q.tier === 'hard' ? 900 : 520, easing: 'ease-in', fill: 'forwards' });
  });
  const split = 3220 + (q.tier === 'hard' ? 910 : 530);
  wait(split, () => {
    sfx.fx('cap_open');
    $('.gc-half.a').animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translate(-34px,-52px) rotate(-70deg)', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
    $('.gc-half.b').animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translate(34px,46px) rotate(70deg)', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
    const f = document.createElement('i'); f.className = 'gc-flash'; f.style.setProperty('--c', look(q)[1]); stage.append(f);
    f.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).onfinish = () => f.remove();
  });
  wait(split + 240, reveal);
  return done;
}
