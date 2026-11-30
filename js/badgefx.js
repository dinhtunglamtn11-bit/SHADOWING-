// Mở huy hiệu: huy chương rơi xuống, xoay nhiều vòng rồi dừng ở mặt trước. Trong lúc xoay, màu đi từ đồng lên mức vừa đạt.
// Có mặt trước (hình huy hiệu) và mặt sau (đĩa trơn khắc tên mức). Chỉ đổi màu một mặt khi mặt đó đang khuất, nên không bị giật.
import { badge } from './pixicons.js';
import * as sfx from './sfx.js';

const off = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const TIERS = ['bronze', 'silver', 'gold', 'diamond', 'master'];
const NAME = { bronze: 'Đồng', silver: 'Bạc', gold: 'Vàng', diamond: 'Kim cương', master: 'Huyền thoại' };
const GLOW = { bronze: '#e3a066', silver: '#d8deec', gold: '#ffd84d', diamond: '#8fe8ff', master: '#e0a8ff' };

// trả về Promise, xong khi lớp phủ đã đóng
export function play({ tier, glyph, name }) {
  const got = Math.max(0, TIERS.indexOf(tier));
  const wrap = document.createElement('div');
  wrap.className = 'bdg-wrap'; wrap.setAttribute('role', 'status');
  wrap.innerHTML = `<div class="bdg-card">
    <div class="bdg-stage"><i class="bdg-rays"></i><div class="bdg-drop"><div class="bdg-coin"><div class="bdg-face front"></div><div class="bdg-face back"></div></div></div><i class="bdg-shadow"></i></div>
    <div class="bdg-text"><b>🏅 Thành tựu mới</b><span class="bdg-name">${name}</span><span class="bdg-tier"></span></div>
  </div>`;
  document.body.append(wrap);
  const $ = s => wrap.querySelector(s), coin = $('.bdg-coin'), front = $('.bdg-face.front'), back = $('.bdg-face.back'), label = $('.bdg-tier');
  const paintFront = k => { front.innerHTML = badge(TIERS[k], glyph); };
  const paintBack = k => { back.innerHTML = `${badge(TIERS[k], 'blank')}<span>${NAME[TIERS[k]]}</span>`; };
  const setTier = k => { label.textContent = NAME[TIERS[k]]; wrap.style.setProperty('--glow', GLOW[TIERS[k]]); };
  let closed = false, raf = 0;
  const done = new Promise(res => {
    const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); wrap.classList.add('out'); setTimeout(() => { wrap.remove(); res(); }, 260); };
    wrap.addEventListener('click', close);
    setTimeout(close, off() ? 2600 : 5600);
  });

  if (off()) { paintFront(got); paintBack(got); setTier(got); wrap.classList.add('landed'); return done; }

  // số nửa vòng luôn chẵn để dừng ở mặt trước; đạt mức càng cao thì xoay càng nhiều
  const halves = 2 * Math.ceil((got + 4) / 2), tierAt = k => (k >= halves ? got : Math.min(got, Math.floor(k * (got + 1) / halves)));
  paintFront(0); paintBack(tierAt(1)); setTier(0);
  $('.bdg-drop').animate([
    { transform: 'translateY(-230px) scale(.7)', opacity: 0 }, { transform: 'translateY(0) scale(1.12)', opacity: 1, offset: 0.55 },
    { transform: 'translateY(-34px) scale(1.05)', offset: 0.72 }, { transform: 'translateY(0) scale(1.03)', offset: 0.87 },
    { transform: 'translateY(-8px) scale(1)', offset: 0.94 }, { transform: 'translateY(0) scale(1)', opacity: 1 },
  ], { duration: 900, easing: 'cubic-bezier(.3,.1,.4,1)' });

  sfx.fx('medal_fall');
  const total = 400 * halves + 500, t0 = performance.now();
  let shown = 0; // chỉ số nửa vòng đang nhìn thấy
  const frame = now => {
    const p = Math.min(1, (now - t0) / total), a = halves * 180 * (1 - (1 - p) ** 1.8); // chậm dần đều: kịp thấy từng màu rồi mới dừng
    coin.style.transform = `rotateY(${a}deg) rotateZ(${Math.sin(p * 9) * 4 * (1 - p)}deg)`;
    const k = Math.floor((a + 90) / 180); // mặt đang hướng ra: chẵn = trước, lẻ = sau
    if (k !== shown) { // vừa qua cạnh: mặt kia (đang khuất) được sơn sẵn cho lần quay tới
      shown = k; setTier(tierAt(k));
      if (k % 2) paintFront(tierAt(k + 1)); else paintBack(tierAt(k + 1));
      if (k < halves) sfx.fx('spin');
    }
    if (p < 1) { raf = requestAnimationFrame(frame); return; }
    coin.style.transform = 'rotateY(0deg)'; paintFront(got); setTier(got);
    wrap.classList.add('landed'); sfx.fx('chime');
    for (let i = 0; i < 22; i++) {
      const s = document.createElement('i'), ang = i / 22 * 6.283, r = 70 + Math.random() * 60, sz = 5 + Math.random() * 6;
      s.className = 'bdg-bit'; s.style.cssText = `width:${sz}px;height:${sz}px;background:${i % 3 ? GLOW[tier] : '#fff'}`;
      $('.bdg-stage').append(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * r}px, ${Math.sin(ang) * r}px) rotate(220deg)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => s.remove();
    }
    $('.bdg-coin').animate([{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(0) scale(1.18)' }, { transform: 'rotateY(0) scale(1)' }], { duration: 360, easing: 'ease-out' });
  };
  setTimeout(() => { raf = requestAnimationFrame(frame); }, 250);
  return done;
}

// xếp hàng: nhiều huy hiệu mở cùng lúc thì diễn lần lượt (tối đa 3)
let chain = Promise.resolve(), waiting = 0;
export function queue(item) {
  if (waiting >= 3) return false;
  waiting++;
  chain = chain.then(() => new Promise(res => {
    const go = () => { if (document.querySelector('dialog[open]') || document.querySelector('.stamp-layer') || document.hidden) { setTimeout(go, 700); return; } play(item).then(() => { waiting--; res(); }); };
    go();
  }));
  return true;
}
