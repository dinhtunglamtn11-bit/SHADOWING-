// Thẻ LV ở mục Nhiệm vụ: ảnh đại diện, khung và nền đang dùng. Chưa chọn gì thì thẻ giữ nguyên như cũ.
import * as passport from '../passport.js';
import { BY_ID } from './data.js';
import { rfxOn } from '../rare/live.js';

export const chosen = () => Object.fromEntries(['av', 'pfr', 'pbg'].map(k => [k, BY_ID[passport.decoId(k)]?.key || '']));

export async function mount(hero) {
  if (!hero) return;
  const pick = chosen(); if (!pick.av && !pick.pfr && !pick.pbg) return;
  const [art, stage, K] = await Promise.all([import('./art-profile.js'), import('../rare/stage.js'), passport.items('sh')]);
  if (!hero.isConnected) return;
  const d = Math.min(2, devicePixelRatio || 1); let hitAt = -9;
  const layer = (cls, parent) => { const cv = document.createElement('canvas'); cv.className = cls; cv.setAttribute('aria-hidden', 'true'); parent.append(cv); return cv; };
  const bg = pick.pbg && layer('st-hbg', hero), fr = pick.pfr && layer('st-hfr', hero);
  const btn = hero.querySelector('.avatar'), av = pick.av && btn && layer('st-hav', btn);
  hero.classList.toggle('st-bg', !!bg); hero.classList.toggle('st-fr', !!fr); btn?.classList.toggle('st-av', !!av);
  const size = (cv, w, h) => { if (cv.width !== w * d || cv.height !== h * d) { cv.width = w * d; cv.height = h * d; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; };
  const draw = time => {
    const t = performance.now() / 1000, hit = t - hitAt < 3, W = hero.clientWidth, H = hero.clientHeight; if (!W) return;
    if (bg) { const c = size(bg, W, H); c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 14); c.clip(); art.BACK[pick.pbg](c, W, H, time, hit); c.restore(); }
    if (fr) art.FRAME[pick.pfr](size(fr, W, H), W, H, time, hit);
    if (av) { const s = btn.clientWidth, c = size(av, s, s); c.scale(s / 100, s / 100); c.translate(4, 4); c.scale(0.92, 0.92); art.avatar(c, pick.av, time, hit, K.byId); }
  };
  hero.addEventListener('pointerdown', () => { hitAt = performance.now() / 1000; });
  requestAnimationFrame(() => { draw(1.6); if (rfxOn()) stage.addView({ el: hero, draw, auto: true }); });
}
