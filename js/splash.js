// Màn chờ sân bay khi mở app. Tự chứa (không import gì) để hiện ngay, trước khi phần còn lại của app nạp xong.
// Lần mở đầu trong ngày: xem hết hoạt cảnh rồi chạm mới vào app. Các lần sau trong ngày: chạm lúc nào vào lúc đó.
(() => {
  const root = document.getElementById('splash');
  if (!root) return;
  window.__splashLive = true;
  window.__splashOn = true;
  const ls = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const json = k => { try { return JSON.parse(ls(k) || '{}') || {}; } catch { return {}; } };
  const now = new Date(Date.now() + 7 * 3600e3), today = now.toISOString().slice(0, 10), hour = now.getUTCHours();
  const first = ls('splashSeen') !== today;
  const cfg = json('splashCfg'), ui = json('ui');
  const still = ui.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = innerWidth < 640;
  window.__splashFirst = first && !still; // lần đầu trong ngày: app đợi bảng giờ bay lật xong mới nạp, để hoạt cảnh không bị giật

  // ---------- câu cuối bảng: mỗi ngày một câu ----------
  const days = Math.max(0, +cfg.streak || 0);
  const LINES = [['THE WORLD IS WAITING FOR YOU', 'THE WORLD AWAITS'], ['LITTLE BY LITTLE, WE FLY', 'LITTLE BY LITTLE'], ["NO RUSH, JUST DON'T STOP", "JUST DON'T STOP"], ['YOUR SEAT IS READY', 'YOUR SEAT IS READY'],
    ['EVERY DAY IS A DEPARTURE', 'A NEW DEPARTURE'], ['WELCOME ABOARD AGAIN', 'WELCOME ABOARD AGAIN'], ['READY FOR TAKEOFF', 'READY FOR TAKEOFF']];
  if (days >= 2) LINES.push([`DAY ${days} OF YOUR JOURNEY`, `DAY ${days} OF JOURNEY`]);
  const line = LINES[Math.floor(Date.parse(today) / 864e5) % LINES.length][phone ? 1 : 0];
  // năm buổi: sáng 4–11h, trưa 11–14h, chiều 14–18h, tối 18–22h, đêm 22–4h — mỗi buổi một lời chào và một cảnh
  const period = hour >= 4 && hour < 11 ? 'morning' : hour >= 11 && hour < 14 ? 'noon' : hour >= 14 && hour < 18 ? 'afternoon' : hour >= 18 && hour < 22 ? 'evening' : 'night';
  const P = {
    morning: { hello: 'GOOD MORNING', sky: ['#6f9bd8', '#a9c4ee', '#ffd3c2', '#ffe3a8', '#ffe9bd'], town: ['#6b7bb0', '#5d6ba0'], win: '#fff3c4', lit: 5, ground: '#6c7390', ink: '#23305e', edge: '#fff', bird: '#34457a' },
    noon: { hello: 'GOOD DAY', sky: ['#2f8fe8', '#4ba8f0', '#74c2f5', '#a8dcfa', '#c4e8fc'], town: ['#4f7fb5', '#46709f'], win: '#cfeaff', lit: 3, ground: '#747c92', ink: '#0d2f57', edge: '#fff', bird: '#0d2f57' },
    afternoon: { hello: 'GOOD AFTERNOON', sky: ['#6a4a9c', '#8c559a', '#b25c93', '#ee7f6c', '#ffb45c'], town: ['#3c2656', '#33204b'], win: '#ffd86b', lit: 4, ground: '#4a3a52', ink: '#fff', edge: '#2a1840', bird: '#3a2150' },
    evening: { hello: 'GOOD EVENING', sky: ['#171b45', '#2b2a63', '#4d3a7d', '#8a4d83', '#d9766f'], town: ['#1a1c3c', '#161735'], win: '#ffd86b', lit: 2, ground: '#2a2c40', ink: '#fff', edge: '#000', bird: '#fff' },
    night: { hello: 'HELLO, NIGHT OWL', sky: ['#05071a', '#080b22', '#0a0e2a', '#10163a', '#1a2150'], town: ['#10122b', '#0c0e22'], win: '#ffd86b', lit: 11, ground: '#1c1e30', ink: '#fff', edge: '#000', bird: '#fff' },
  }[period];
  const hello = P.hello;

  // ---------- tiếng (trình duyệt thường chỉ cho kêu sau khi người dùng đã chạm vào app) ----------
  const quiet = ls('muteAll') === '1' || cfg.sfx === 0;
  const vol = cfg.vol == null ? 0.6 : +cfg.vol;
  let ac = null, out = null;
  // Bật bộ phát âm thanh tốn gần 100 ms, làm khựng hình nếu bật giữa hoạt cảnh. Trình duyệt cũng chỉ cho kêu sau khi
  // người dùng chạm: bật một lần trước khi hoạt cảnh chạy (xem cuối file), còn bị chặn thì bật lại lúc chạm.
  function makeAc() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (ac || !AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = Math.min(1, vol * 1.1); out.connect(ac.destination);
  }
  function audio(now) {
    if (quiet || !vol) return false;
    if (!window.AudioContext && !window.webkitAudioContext) return false;
    if (!ac) { if (now) makeAc(); else return false; }
    if (ac.state === 'suspended' && now) ac.resume().catch(() => {}); // bị chặn: chỉ thử mở lại lúc chạm, khỏi gọi mỗi tiếng lật chữ
    return ac.state === 'running';
  }
  // Tiếng ồn: tạo MỘT đoạn nhiễu trắng 2 giây rồi dùng lại, độ to lên xuống bằng đường cong âm lượng.
  // (Trước đây mỗi tiếng lật chữ / gió máy bay tính lại hàng trăm nghìn mẫu, làm khựng hình lúc mở intro và lúc mở cửa.)
  let base = null;
  const curve = (swell, v) => Float32Array.from({ length: 32 }, (_, i) => { const x = i / 31; return v * (swell ? Math.sin(Math.PI * x) : Math.pow(1 - x, 2)); });
  function noise(d, f, v, delay = 0, swell = false, to = 0, q = 1.2) {
    if (!audio()) return;
    if (!base) { const n = ac.sampleRate * 2; base = ac.createBuffer(1, n, ac.sampleRate); const x = base.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + delay, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = base; s.loop = true;
    fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d); fl.Q.value = q;
    g.gain.value = 0; g.gain.setValueCurveAtTime(curve(swell, v), t, Math.max(0.01, d));
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05);
  }
  function bell(f, delay, d, v) {
    if (!audio()) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d);
  }
  let lastClack = 0;
  const clack = () => { const t = performance.now(); if (t - lastClack < 36) return; lastClack = t; noise(0.022, 1700 + Math.random() * 1600, 0.2); };

  // ---------- hình ----------
  const style = document.createElement('style');
  style.textContent = `
#splash{--cw:15px;--chh:25px;--fs:14px;--g:9px;overflow:hidden;font-family:ui-monospace,Consolas,"Courier New",monospace;color:#fff;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#splash *{box-sizing:border-box;text-shadow:none}
.sp-sc{position:absolute;inset:0;display:flex;flex-direction:column;background:#171b45}
.sp-top{position:relative;flex:1 1 0;min-height:90px;overflow:hidden}
.sp-sky{position:absolute;inset:0;width:100%;height:100%;display:block}
.sp-big{position:absolute;left:0;right:0;top:14%;text-align:center;opacity:0;font-family:"Press Start 2P",ui-monospace,Consolas,monospace;font-size:clamp(13px,3.2vw,24px);line-height:1.6;letter-spacing:1px;color:${P.ink};text-shadow:2px 2px 0 ${P.edge}!important}
.sp-bob{animation:spBob 3.4s ease-in-out infinite}.sp-fw{transform-box:fill-box;transform-origin:center;animation:spFw 2.6s ease-out infinite backwards}.sp-sh{animation:spSh 4.5s linear infinite}.sp-blink{animation:spBl 3.2s steps(1) infinite}
@keyframes spBob{50%{transform:translateY(-6px)}}@keyframes spFw{0%{transform:scale(.1);opacity:0}15%{opacity:1}55%{transform:scale(1);opacity:1}80%,100%{transform:scale(1.15);opacity:0}}@keyframes spSh{0%{transform:translate(30px,-20px);opacity:0}8%{opacity:1}30%,100%{transform:translate(-90px,58px);opacity:0}}@keyframes spBl{92%{opacity:0}96%{opacity:1}}
.sp-pl{position:absolute;left:0;bottom:6%;transform:translateX(-180px);width:clamp(100px,18vw,170px)}
.sp-pl svg{display:block;width:100%}
.sp-mid{flex:none;position:relative;display:flex;justify-content:center;padding:0 8px 10px;background:${P.ground}}
.sp-board{background:#14152b;border:4px solid #3a3d66;border-radius:10px;padding:8px 12px 10px;display:flex;flex-direction:column;align-items:center;gap:4px;max-width:100%}
.sp-bh{width:100%;display:flex;justify-content:space-between;gap:12px;color:#f0b429;font-size:13px;letter-spacing:3px;border-bottom:2px solid #3a3d66;padding-bottom:5px}
.sp-row{display:flex;gap:var(--g);align-items:center}.sp-col{display:flex;gap:1px}
.sp-hdr{display:flex;gap:var(--g);font-size:9px;letter-spacing:1px;color:#6e73a8}
.sp-c{width:var(--cw);height:var(--chh);background:#222444;border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:var(--fs);position:relative;line-height:1}
.sp-c::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#0b0c18}
.sp-dot{width:8px;height:8px;flex:none;border-radius:50%;background:#f0b429;animation:spBk .5s steps(2) infinite}
.sp-dot.ok{background:#7ee8a8;animation:none;box-shadow:0 0 7px #7ee8a8}
.sp-msg{margin-top:5px;padding-top:7px;border-top:2px solid #3a3d66;width:100%;display:flex;justify-content:center}.sp-msg .sp-c{background:#1b2f2c}
.sp-floor{flex:none;position:relative;height:calc(70px + env(safe-area-inset-bottom,0px));background:#23254a;border-top:4px solid #3a3d66}
.sp-floor s{position:absolute;left:0;right:0;top:46px;height:6px;background:repeating-linear-gradient(90deg,#4a4e7a 0 18px,transparent 18px 30px)}
.sp-pg{position:absolute;left:0;top:46px;height:6px;width:0;background:#f0b429;box-shadow:0 0 8px #f0b429}
.sp-lm{position:absolute;left:0;top:-2px;width:56px;height:48px}
.sp-leg{animation:spLg .28s steps(2) infinite}.sp-leg2{animation:spLg .28s steps(2) infinite reverse}
.sp-f1{animation:spFa 58ms linear}.sp-f2{animation:spFb 58ms linear}@keyframes spFa{from{transform:scaleY(.12)}}@keyframes spFb{from{transform:scaleY(.12)}}
.sp-tw{animation:spBk 1.6s ease-in-out infinite}.sp-rl{animation:spBk .7s steps(2) infinite}
.sp-cl{animation:spDr 18s ease-in-out infinite alternate}
@keyframes spBk{50%{opacity:.15}}@keyframes spLg{50%{transform:translateY(-3px)}}@keyframes spDr{from{transform:translateX(-30px)}to{transform:translateX(90px)}}
.sp-door{position:absolute;inset:0;display:none}
.sp-door>i{position:absolute;top:0;bottom:0;width:50.5%;background:#1f4a8a;border:0 solid #f0b429}
.sp-door>i:first-child{left:0;border-right-width:5px}.sp-door>i:last-child{right:0;border-left-width:5px}
.sp-door u{position:absolute;inset:18px;border:2px solid rgba(255,255,255,.18);border-radius:8px}
.sp-flare{position:absolute;top:0;bottom:0;left:50%;width:6px;margin-left:-3px;background:#fff;opacity:0;box-shadow:0 0 60px 30px #fff3c4;pointer-events:none}
@media (max-width:639px){#splash{--cw:12.5px;--chh:23px;--fs:11.5px;--g:7px}.sp-t,.sp-f{display:none}}
@media (max-width:339px){#splash{--cw:11px;--g:5px}}
@media (max-height:560px){#splash{--chh:17px;--fs:11px}.sp-board{padding:4px 10px;gap:2px}.sp-top{min-height:50px}.sp-floor{height:44px}.sp-floor s,.sp-pg{top:32px}.sp-lm{top:-12px;transform-origin:bottom;scale:.75}.sp-mid{padding-bottom:4px}.sp-hdr{display:none}}
`;
  document.head.append(style);
  // app nạp phía sau màn chờ: chưa cần dàn trang (vốn tốn 100+ ms mỗi lần, làm hoạt cảnh khựng); bật lại lúc cửa đóng kín
  const cover = document.createElement('style');
  cover.textContent = 'body>:not(#splash):not(#bootBar):not(script){content-visibility:hidden}';
  document.head.append(cover);
  const uncover = () => cover.remove();

  const jet = '<svg viewBox="0 0 130 46"><path fill="#fff" d="M10 24h82c16 0 28-2 32-7 3 6-4 14-18 14H12z"/><path fill="#c9d0ee" d="M60 24 40 3h10l34 19zM62 29 46 44h10l30-14z"/><path fill="#e8667a" d="M10 24 3 5h9l16 18z"/><ellipse cx="66" cy="33" rx="9" ry="4" fill="#8a91bd"/><g fill="#1f4a8a"><circle cx="70" cy="26" r="1.7"/><circle cx="78" cy="26" r="1.7"/><circle cx="86" cy="26" r="1.7"/><circle cx="94" cy="26" r="1.7"/><circle cx="102" cy="26" r="1.7"/><path d="M112 21h8l4-2-3 6h-9z"/></g></svg>';
  const lame = '<svg viewBox="0 0 28 24" width="56" height="48" shape-rendering="crispEdges"><rect x="3" y="12" width="8" height="8" fill="#4f9f7b"/><rect x="5" y="9" width="1" height="3" fill="#c9d0ee"/><rect x="8" y="9" width="1" height="3" fill="#c9d0ee"/><rect x="5" y="9" width="4" height="1" fill="#c9d0ee"/><rect x="3" y="15" width="8" height="1" fill="#2f6b52"/><rect x="4" y="20" width="2" height="2" fill="#111"/><rect x="8" y="20" width="2" height="2" fill="#111"/><rect x="11" y="13" width="5" height="2" fill="#f2c9a0"/><rect x="16" y="2" width="8" height="3" fill="#6b4226"/><rect x="15" y="4" width="2" height="5" fill="#6b4226"/><rect x="17" y="5" width="7" height="6" fill="#f2c9a0"/><rect x="21" y="7" width="1" height="2" fill="#223"/><rect x="15" y="11" width="9" height="7" fill="#e8505b"/><rect class="sp-leg" x="16" y="18" width="3" height="5" fill="#2b3a82"/><rect class="sp-leg2" x="21" y="18" width="3" height="5" fill="#2b3a82"/></svg>';
  function sky() {
    const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
    const R = (x, y, w, h, c, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`;
    const cloud = (x, y, s, c, o) => `<g class="sp-cl" style="animation-duration:${14 + s * 6}s" opacity="${o}"><path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 14c0-6 7-9 12-6 2-8 16-9 19-1 7-3 14 2 12 7z"/></g>`;
    const bird = (x, y) => `<g class="sp-cl" style="animation-duration:9s"><path d="M${x} ${y}h3v2h3v2h2v-2h3v-2h3" fill="none" stroke="${P.bird}" stroke-width="2"/></g>`;
    const stars = n => rep(n, i => `<rect class="sp-tw" style="animation-delay:${(i % 9) * 0.19}s" x="${(i * 97 + 13) % 660}" y="${phone ? (i * 67) % 380 - 300 : (i * 37 + 5) % 100 - 20}" width="${i % 7 ? 1.5 : 2.5}" height="${i % 7 ? 1.5 : 2.5}" fill="#fff"/>`);
    const L = phone ? 190 : 175, Rt = phone ? 440 : 485, Y = phone ? -40 : 44; // chỗ đặt mặt trời / trăng bên trái, bên phải
    let art = '';
    if (period === 'morning') {
      art = `<circle cx="${L}" cy="102" r="30" fill="#fff2b0" opacity=".45"/><circle cx="${L}" cy="102" r="19" fill="#ffd75e"/>
        ${cloud(250, 52, 1.1, '#fff', 0.9)}${cloud(400, 78, 0.9, '#fff', 0.8)}${bird(255, Y + 30)}${bird(282, Y + 42)}
        <g class="sp-bob"><g transform="translate(${Rt - 12} ${Y - 14})"><ellipse cx="12" cy="14" rx="13" ry="15" fill="#e8667a"/><path d="M12 -1c-7 8-7 22 0 30 7-8 7-22 0-30z" fill="#ffd86b"/><path d="M4 26l6 12M20 26l-6 12" stroke="#5a4030"/>${R(8, 38, 8, 6, '#8a5a34')}</g></g>`;
    } else if (period === 'noon') {
      art = `<g transform="translate(${Rt} ${Y - 6})">${rep(8, i => `<rect x="-2" y="-30" width="4" height="11" fill="#ffe97a" transform="rotate(${i * 45})"/>`)}<circle r="15" fill="#ffdd33"/></g>
        ${cloud(165, Y + 8, 1.5, '#fff', 1)}${cloud(280, Y + 38, 0.9, '#fff', 0.95)}${cloud(390, Y + 24, 1.2, '#fff', 0.9)}${cloud(60, 60, 1.3, '#fff', 0.9)}${cloud(560, 80, 1, '#fff', 0.9)}`;
    } else if (period === 'afternoon') {
      art = `<circle cx="${Rt - 20}" cy="104" r="31" fill="#ffd27a" opacity=".4"/><circle cx="${Rt - 20}" cy="104" r="22" fill="#ffcf4a"/>${R(Rt - 50, 100, 60, 3, '#ee7f6c')}${R(Rt - 52, 109, 64, 4, '#ffb45c')}
        ${cloud(165, Y + 14, 1.4, '#ffc0a8', 0.8)}${cloud(330, Y - 6, 0.9, '#e79ac0', 0.8)}${bird(220, Y + 4)}${bird(240, Y + 16)}${bird(200, Y + 20)}`;
    } else if (period === 'evening') {
      const fire = [[L + 20, Y + 22, '#ffd86b', 0], [Rt - 55, Y + 32, '#7ee8a8', 0.9], [L + 75, Y + 48, '#ff9ac0', 1.7]];
      art = `${stars(40)}<circle cx="${Rt}" cy="${Y - 10}" r="16" fill="#fdf3c8"/><circle cx="${Rt - 6}" cy="${Y - 15}" r="14" fill="#171b45" opacity=".9"/>
        ${fire.map(([x, y, c, d]) => `<g class="sp-fw" style="animation-delay:${d}s">${rep(10, i => `<rect x="${x - 1}" y="${y - 18}" width="2.5" height="7" fill="${c}" transform="rotate(${i * 36} ${x} ${y})"/>`)}${R(x - 2, y - 2, 4, 4, '#fff')}</g>`).join('')}
        ${cloud(150, 40, 1.1, '#8f86c9', 0.45)}${cloud(450, 58, 1.3, '#8f86c9', 0.4)}`;
    } else { // đêm khuya
      art = `${stars(80)}<circle cx="${L}" cy="${Y - 4}" r="26" fill="#e8ecff" opacity=".18"/><circle cx="${L}" cy="${Y - 4}" r="18" fill="#eef1ff"/>${R(L - 8, Y - 12, 6, 6, '#c3c9ea')}${R(L + 5, Y - 1, 8, 8, '#c3c9ea')}${R(L - 6, Y + 4, 4, 4, '#c3c9ea')}
        <g class="sp-sh"><path d="M${Rt + 30} ${Y - 30}L${Rt - 20} ${Y + 2}" stroke="#fff" stroke-width="1.5" opacity=".6"/>${R(Rt - 22, Y, 4, 4, '#fff')}</g>
        ${cloud(450, 58, 1.2, '#3a416e', 0.5)}`;
    }
    const city = [34, 20, 48, 28, 60, 24, 40, 52, 26, 36, 44, 22, 50, 30].map((h, i) => R(i * 48, 152 - h, 40, h, P.town[i % 2]) + rep(6, j => ((i * 3 + j) % P.lit ? '' : `<rect class="${(i + j) % 5 || period === 'noon' ? '' : 'sp-tw'}" x="${i * 48 + 6 + (j % 3) * 11}" y="${158 - h + Math.floor(j / 3) * 9}" width="4" height="4" fill="${P.win}" opacity=".85"/>`))).join('');
    // cú đậu trên nóc nhà lúc đêm khuya
    const owl = period === 'night' ? `<g transform="translate(345 80)">${R(4, 4, 14, 16, '#b58a5a')}${R(4, 0, 4, 5, '#b58a5a')}${R(14, 0, 4, 5, '#b58a5a')}<g class="sp-blink">${R(6, 7, 4, 4, '#fff3a0')}${R(12, 7, 4, 4, '#fff3a0')}</g>${R(10, 12, 2, 3, '#f08a24')}</g>` : '';
    // người vẫy gậy và xe hành lý đứng trong phần giữa để màn hẹp vẫn thấy
    const man = '<g transform="translate(430 168)"><rect x="6" y="0" width="7" height="7" fill="#f2c9a0"/><rect x="4" y="7" width="11" height="12" fill="#f08a24"/><rect x="5" y="19" width="3" height="9" fill="#223"/><rect x="11" y="19" width="3" height="9" fill="#223"/><rect x="-3" y="2" width="3" height="12" fill="#7ee8a8"><animateTransform attributeName="transform" type="rotate" values="-35 -1 14;35 -1 14;-35 -1 14" dur=".9s" repeatCount="indefinite"/></rect><rect x="19" y="2" width="3" height="12" fill="#7ee8a8"><animateTransform attributeName="transform" type="rotate" values="35 20 14;-35 20 14;35 20 14" dur=".9s" repeatCount="indefinite"/></rect></g>';
    const cart = `<g class="sp-cart" transform="translate(-80 0)"><rect x="0" y="186" width="18" height="10" fill="#f0b429"/><rect x="3" y="180" width="8" height="6" fill="#8ad8ff"/><rect x="22" y="189" width="14" height="7" fill="#6b6f99"/><rect x="24" y="182" width="10" height="7" fill="#c9556a"/><rect x="40" y="189" width="14" height="7" fill="#6b6f99"/><rect x="42" y="183" width="10" height="6" fill="#4f9f7b"/>${[4, 14, 25, 33, 43, 51].map(x => `<circle cx="${x}" cy="198" r="2.6" fill="#111"/>`).join('')}</g>`;
    const [c0, c1, c2, c3, c4] = P.sky;
    return `<svg class="sp-sky" viewBox="${phone ? '150 0 360 205' : '0 0 660 205'}" preserveAspectRatio="xMidYMax ${phone ? 'meet' : 'slice'}">
      ${R(0, -900, 660, 970, c0)}${R(0, 70, 660, 34, c1)}${R(0, 104, 660, 22, c2)}${R(0, 126, 660, 14, c3)}${R(0, 140, 660, 12, c4)}
      ${art}
      <g class="sp-far" transform="translate(-20 62)"><path d="M0 0h14l-4 3H0z" fill="#fff"/><rect class="sp-rl" x="-3" y="0" width="3" height="3" fill="#ff5a5a"/></g>
      ${city}${owl}
      <g transform="translate(${phone ? -75 : 0} 0)"><rect x="543" y="58" width="14" height="96" fill="#34376e"/><path d="M528 58h44l-7-16h-30z" fill="#4a4e8c"/><rect x="535" y="45" width="30" height="9" fill="#8ad8ff"/><rect x="549" y="26" width="2" height="16" fill="#9aa0cc"/><circle class="sp-rl" cx="550" cy="26" r="3" fill="#ff5a5a"/></g>
      ${R(0, 152, 660, 53, P.ground)}${R(0, 152, 660, 3, '#4a4e6a')}
      <g class="sp-dash" fill="#e8e4c8">${rep(24, i => `<rect x="${i * 36}" y="177" width="20" height="3"/>`)}</g>
      ${rep(34, i => `<circle class="sp-rl" style="animation-delay:${(i % 6) * 0.12}s" cx="${i * 20 + 6}" cy="165" r="1.8" fill="#7ec3ff"/><circle class="sp-rl" style="animation-delay:${(i % 6) * 0.12}s" cx="${i * 20 + 16}" cy="193" r="1.8" fill="#ffc93c"/>`)}
      ${man}${cart}</svg>`;
  }

  root.className = 'gt';
  root.innerHTML = `<div class="sp-sc"><div class="sp-top">${sky()}<div class="sp-big">${hello}</div><div class="sp-pl">${jet}</div></div>
      <div class="sp-mid"><div class="sp-board"><div class="sp-bh"><span>DEPARTURES</span><span class="sp-clk"></span></div></div></div>
      <div class="sp-floor"><s></s><div class="sp-pg"></div><div class="sp-lm">${lame}</div></div></div>
    <div class="sp-door"><i><u></u></i><i><u></u></i></div><div class="sp-flare"></div>`;
  splitSky();

  // Cảnh nền tĩnh (trời, mặt trời / trăng, thành phố, tháp, đường băng) vẽ MỘT lần thành ảnh. Chỉ những thứ chuyển động
  // (sao, đèn, mây, xe, máy bay xa, người vẫy) nằm ở lớp SVG mỏng phía trên, gom sao và đèn nhấp nháy thành vài nhóm:
  // máy yếu không phải vẽ lại cả cảnh mấy trăm hình mỗi khung hình.
  function splitSky() {
    const live = root.querySelector('svg.sp-sky');
    if (!live || !window.XMLSerializer) return;
    try {
      const MOVING = '.sp-tw,.sp-rl,.sp-cl,.sp-bob,.sp-fw,.sp-sh,.sp-blink,.sp-far,.sp-cart,.sp-dash';
      const isMoving = n => n.matches?.(MOVING) || !!n.querySelector?.('animateTransform');
      const roots = [];
      const walk = (n, tf) => {
        for (const c of [...n.children]) {
          if (isMoving(c) && (c.matches(MOVING) || c.tagName === 'g')) roots.push({ n: c, tf });
          else walk(c, c.getAttribute('transform') ? [...tf, c.getAttribute('transform')] : tf);
        }
      };
      walk(live, []);
      // bản tĩnh: đánh dấu mọi thứ chuyển động TRƯỚC khi sao chép, rồi xóa chúng trên bản sao
      roots.forEach((r, i) => r.n.setAttribute('data-mv', i));
      const stat = live.cloneNode(true);
      stat.querySelectorAll('[data-mv]').forEach(n => n.remove());
      stat.removeAttribute('class');
      // lớp chuyển động: giữ thứ tự, bọc lại phép dời của nhóm cha (tháp, cú mèo…)
      const NS = 'http://www.w3.org/2000/svg', frag = document.createDocumentFragment();
      const tw = [0, 1, 2].map(k => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'sp-tw'); g.style.animationDelay = (k * 0.55) + 's'; return g; });
      const rl = [0, 1].map(k => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'sp-rl'); g.style.animationDelay = (k * 0.35) + 's'; return g; });
      roots.forEach(({ n, tf }) => {
        n.removeAttribute('data-mv');
        const simple = !tf.length && !n.children.length; // một chấm sao / ô cửa / bóng đèn: gom vào nhóm nhấp nháy chung
        if (simple && n.classList.contains('sp-tw')) { const k = Math.round(parseFloat(n.style.animationDelay || 0) / 0.55) % 3; n.removeAttribute('class'); n.removeAttribute('style'); tw[k].append(n); return; }
        if (simple && n.classList.contains('sp-rl') && n.tagName === 'circle') { const k = Math.round(parseFloat(n.style.animationDelay || 0) / 0.12) % 2; n.removeAttribute('class'); n.removeAttribute('style'); rl[k].append(n); return; }
        if (tf.length) { const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', tf.join(' ')); g.append(n); frag.append(g); } else frag.append(n);
      });
      const img = new Image();
      img.className = 'sp-sky'; img.alt = ''; img.decoding = 'sync';
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(stat));
      live.replaceChildren(...tw, ...rl, frag);
      live.before(img);
    } catch (err) { /* lỗi thì giữ nguyên cảnh SVG đầy đủ như cũ */ }
  }

  const q = s => root.querySelector(s), board = q('.sp-board');
  const timers = [], at = (ms, f) => timers.push(setTimeout(f, ms));
  const anim = (el, frames, opt) => el.animate(frames, opt);
  let complete = false, ready = !!window.__appReady, wanted = false, leaving = false;
  const hm = min => new Date(now.getTime() + min * 60e3).toISOString().slice(11, 16);
  q('.sp-clk').textContent = hm(0);

  const TIMES = ['07:00', '09:30', '12:15', '15:40', '19:20']; // giờ bay cố định cho 5 chuyến (vẫn lật như cũ)
  const put = (list, text, color) => { const ch = [...text.toUpperCase().padEnd(list.length).slice(0, list.length)]; list.forEach((c, i) => { c.textContent = ch[i].trim(); c.style.color = color; }); };
  const cells = (cls, n) => `<span class="sp-col ${cls}">${'<span class="sp-c"></span>'.repeat(n)}</span>`;
  const colsOf = (row, k) => [...row.querySelector('.' + k).children];
  function set(list, text, color, delay, spin = 4, silent = false) {
    const ch = [...text.toUpperCase().padEnd(list.length).slice(0, list.length)];
    if (still) { list.forEach((c, i) => { c.textContent = ch[i].trim(); c.style.color = color; }); return; }
    const t0 = performance.now() + delay;
    flips.splice(0, fp); fp = 0;
    list.forEach((c, i) => {
      const n = spin + (i % 3);
      for (let k = 0; k <= n; k++) flips.push({ t: t0 + i * 34 + k * 60, c, ch: k === n ? ch[i].trim() : null, col: k === n ? color : '#8f93c8', silent });
    });
    flips.sort((a, b) => a.t - b.t);
    if (!flipRaf) flipRaf = requestAnimationFrame(flipTick);
  }
  // Mọi ô lật chung MỘT vòng vẽ theo khung hình (trước đây mỗi lần lật một hẹn giờ + một hiệu ứng riêng: hơn 1.200 cái).
  // Máy chậm bị lỡ khung thì mỗi ô chỉ vẽ lần lật mới nhất, không dồn việc.
  const flips = []; let fp = 0, flipRaf = 0;
  function flipTick(now) {
    flipRaf = 0;
    if (leaving) { flips.length = 0; fp = 0; return; }
    const due = new Map(); let sound = false;
    while (fp < flips.length && flips[fp].t <= now) { const f = flips[fp++]; due.set(f.c, f); if (!f.silent) sound = true; }
    due.forEach(f => {
      f.c.textContent = f.ch ?? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[(Math.random() * 36) | 0];
      f.c.style.color = f.col;
      const a = f.c.classList.contains('sp-f1'); f.c.classList.toggle('sp-f1', !a); f.c.classList.toggle('sp-f2', a); // đổi qua lại hai lớp để hiệu ứng lật chạy lại
    });
    if (sound) clack();
    if (fp < flips.length) flipRaf = requestAnimationFrame(flipTick); else { flips.length = 0; fp = 0; }
  }

  const hdr = document.createElement('div'); hdr.className = 'sp-hdr';
  hdr.innerHTML = [['sp-t', 'TIME', 5], ['sp-f', 'FLIGHT', 5], ['', 'DESTINATION', 10], ['', 'STATUS', 7]].map(([c, n, len]) => `<span class="${c}" style="width:calc(var(--cw)*${len} + ${len - 1}px);overflow:hidden">${n}</span>`).join('') + '<span style="width:8px"></span>';
  board.append(hdr);
  const rows = ['VIETNAM', 'CHINA', 'ENGLAND', 'JAPAN', 'KOREA'].map((name, i) => {
    const r = document.createElement('div'); r.className = 'sp-row';
    r.innerHTML = cells('sp-t', 5) + cells('sp-f', 5) + cells('sp-d', 10) + cells('sp-s', 7) + '<span class="sp-dot"></span>';
    r.dataset.name = name; board.append(r);
    return r;
  });
  const msg = document.createElement('div'); msg.className = 'sp-msg'; msg.innerHTML = cells('sp-m', phone ? 20 : 28); board.append(msg);

  const rowReady = (r, i) => { set(colsOf(r, 'sp-s'), 'Ready', '#7ee8a8', 0, 3); at(still ? 0 : 500, () => { r.querySelector('.sp-dot').classList.add('ok'); if (!still) bell(1320 + i * 110, 0, 0.18, 0.07); }); };
  let lastRowDue = false, lastRowDone = false;
  const lastRow = () => { if (lastRowDone || !lastRowDue || !ready) return; lastRowDone = true; rowReady(rows[4], 4); }; // dòng cuối chỉ READY khi app đã nạp xong thật
  function showLine() {
    const list = colsOf(msg, 'sp-m'), pad = Math.max(0, Math.floor((list.length - line.length) / 2));
    set(list, ' '.repeat(pad) + line, '#ffd86b', 0, 4, true); // dòng cuối lật im lặng
  }

  function play() {
    const W = root.clientWidth || innerWidth;
    for (const el of [board]) anim(el, [{ transform: 'translateY(-110vh)' }, { transform: 'translateY(12px)', offset: 0.68 }, { transform: 'translateY(-6px)', offset: 0.85 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.3,.2,.3,1)', fill: 'backwards' });
    noise(0.5, 180, 0.26, 0, true, 500); noise(0.12, 420, 0.4, 0.5); noise(6, 320, 0.04, 0, true, 360, 0.4);
    rows.forEach((r, i) => {
      const d = 700 + i * 240;
      if (phone) put(colsOf(r, 'sp-t'), TIMES[i], '#fff'); else set(colsOf(r, 'sp-t'), TIMES[i], '#fff', d); // 5 giờ cố định, vẫn lật
      if (phone) put(colsOf(r, 'sp-f'), 'LM' + (i + 1) + '0' + (i + 1), '#8ad8ff'); // điện thoại ẩn cột giờ + số hiệu: khỏi lật ngầm
      else set(colsOf(r, 'sp-f'), 'LM' + (i + 1) + '0' + (i + 1), '#8ad8ff', d + 50);
      set(colsOf(r, 'sp-d'), r.dataset.name, '#fff', d + 110, 5); set(colsOf(r, 'sp-s'), 'Loading', '#f0b429', d + 180);
      if (i < 4) at(3200 + i * 430, () => rowReady(r, i)); else at(3200 + i * 430, () => { lastRowDue = true; lastRow(); });
    });
    const stops = [{ k: 0, x: -60 }, { k: 0.2, x: W * 0.2 }, { k: 0.42, x: W * 0.4 }, { k: 0.68, x: W * 0.72 }, { k: 1, x: W - 66 }];
    anim(q('.sp-pg'), [{ width: '0%', offset: 0 }, { width: '22%', offset: 0.2 }, { width: '44%', offset: 0.42 }, { width: '77%', offset: 0.68 }, { width: '100%', offset: 1 }], { duration: 5600, delay: 500, fill: 'forwards', easing: 'ease-in-out' });
    anim(q('.sp-lm'), stops.map(s => ({ transform: `translateX(${s.x}px)`, offset: s.k })), { duration: 5600, delay: 500, fill: 'both', easing: 'ease-in-out' });
    at(6200, () => { // tới nơi: Lame đứng nhảy mừng
      root.querySelectorAll('.sp-leg,.sp-leg2').forEach(x => (x.style.animation = 'none'));
      anim(q('.sp-lm svg'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)', offset: 0.12 }, { transform: 'translateY(0)', offset: 0.24 }, { transform: 'translateY(0)' }], { duration: 2600, iterations: Infinity });
    });
    // đường băng, xe hành lý, máy bay xa: chạy mãi trong lúc chờ chạm
    anim(q('.sp-dash'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-36px)' }], { duration: 420, iterations: Infinity });
    anim(q('.sp-cart'), [{ transform: 'translateX(680px)' }, { transform: 'translateX(-80px)' }], { duration: 9000, iterations: Infinity });
    anim(q('.sp-far'), [{ transform: 'translate(-20px,62px)' }, { transform: 'translate(690px,30px)' }], { duration: 11000, iterations: Infinity });
    const plane = q('.sp-pl'), top = q('.sp-top');
    at(1900, () => {
      const H = top.clientHeight;
      noise(1.4, 90, 0.24, 0, true, 240); noise(3.6, 160, 0.32, 0.9, true, 1100, 0.6);
      anim(plane, [{ transform: 'translate(-180px,0) rotate(0)' }, { transform: `translate(${W * 0.12}px,0) rotate(0)`, offset: 0.3 }, { transform: `translate(${W * 0.46}px,0) rotate(-3deg)`, offset: 0.55 }, { transform: `translate(${W * 0.68}px,${-H * 0.3}px) rotate(-15deg)`, offset: 0.72 }, { transform: `translate(${W + 90}px,${-H * 1.05}px) rotate(-17deg) scale(.62)` }], { duration: 4200, easing: 'cubic-bezier(.5,.1,.75,.65)', fill: 'forwards' });
      for (let i = 0; i < 24; i++) at(i * 110, () => { // khói sau đuôi
        const r = plane.getBoundingClientRect(), s = top.getBoundingClientRect(), p = document.createElement('i'), sz = 6 + Math.random() * 10;
        p.style.cssText = `position:absolute;left:${r.left - s.left + 6}px;top:${r.bottom - s.top - 16}px;width:${sz}px;height:${sz}px;border-radius:50%;background:#c9c4e0;opacity:.55;pointer-events:none`;
        top.append(p);
        anim(p, [{ transform: 'none', opacity: 0.55 }, { transform: `translate(${-20 - Math.random() * 40}px,${-6 + Math.random() * 14}px) scale(2.2)`, opacity: 0 }], { duration: 900, fill: 'forwards' }).onfinish = () => p.remove();
      });
    });
    at(5900, () => {
      showLine(); bell(784, 0, 0.8, 0.2); bell(622, 0.36, 1.1, 0.2);
      anim(q('.sp-big'), [{ opacity: 0, transform: 'translateY(14px)', letterSpacing: '6px' }, { opacity: 1, transform: 'none', letterSpacing: '1px' }], { duration: 700, fill: 'forwards', easing: 'ease-out' });
    });
    for (let i = 1; i < 8; i++) at(i * 1200, () => { q('.sp-clk').textContent = hm(i > 4 ? 1 : 0); });
    at(7400, () => { complete = true; });
  }

  function remove() {
    window.__splashOn = false; uncover();
    document.removeEventListener('keydown', onKey, true);
    root.remove(); style.remove();
    if (ac) setTimeout(() => ac.close().catch(() => {}), 1200);
    dispatchEvent(new Event('splash-done'));
  }
  function open() {
    if (leaving) return;
    leaving = true;
    if (first) { try { localStorage.setItem('splashSeen', today); } catch { /* bỏ qua */ } }
    timers.forEach(clearTimeout);
    window.__splashOpened = true; dispatchEvent(new Event('splash-open')); // vừa chạm mở cửa: nhạc nền bắt đầu từ đây
    if (still) { remove(); return; }
    const sc = q('.sp-sc'), door = q('.sp-door'), [l, r] = door.children, flare = q('.sp-flare');
    door.style.display = 'block';
    setTimeout(() => { audio(true); noise(0.4, 260, 0.28, 0, true, 700); }, 0);
    const shut = { duration: 340, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' };
    anim(l, [{ transform: 'translateX(-101%)' }, { transform: 'none' }], shut); anim(r, [{ transform: 'translateX(101%)' }, { transform: 'none' }], shut);
    // dùng hẹn giờ riêng: các hẹn giờ của hoạt cảnh đã bị hủy
    setTimeout(() => { noise(0.09, 300, 0.5); uncover(); }, 340); // cửa vừa đóng kín: dàn trang app lúc này, không ai thấy
    setTimeout(() => {
      sc.style.display = 'none'; root.style.background = 'transparent'; root.style.pointerEvents = 'none';
      noise(0.75, 500, 0.24, 0, true, 2600); bell(1046, 0.12, 0.7, 0.14); bell(1568, 0.22, 0.8, 0.1);
      anim(flare, [{ opacity: 0, transform: 'scaleX(1)' }, { opacity: 0.9, transform: 'scaleX(6)', offset: 0.3 }, { opacity: 0, transform: 'scaleX(24)' }], { duration: 600 });
      const part = { duration: 640, easing: 'cubic-bezier(.65,0,.3,1)', fill: 'forwards' };
      anim(l, [{ transform: 'none' }, { transform: 'translateX(-101%)' }], part); anim(r, [{ transform: 'none' }, { transform: 'translateX(101%)' }], part);
      setTimeout(remove, 680);
    }, 620);
  }
  function tap() {
    if (first && !complete) { audio(true); return; } // lần đầu trong ngày: xem hết đã (chạm sớm thì bật sẵn âm thanh)
    if (!ready) { audio(true); wanted = true; return; }
    open(); // cửa đóng ngay, âm thanh bật ngay sau đó để hình không phải chờ
  }
  function onKey(e) {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); tap(); }
  }
  const gotReady = () => { if (ready && lastRowDone) return; ready = true; lastRow(); if (wanted) { wanted = false; tap(); } };
  addEventListener('app-ready', gotReady);
  setTimeout(gotReady, 10000); // app trục trặc cũng không được kẹt ở màn chờ
  root.addEventListener('click', tap);
  document.addEventListener('keydown', onKey, true);

  if (still) { // tắt chuyển động: bảng hiện sẵn, chạm là vào
    rows.forEach((r, i) => { put(colsOf(r, 'sp-t'), TIMES[i], '#fff'); set(colsOf(r, 'sp-f'), 'LM' + (i + 1) + '0' + (i + 1), '#8ad8ff', 0); set(colsOf(r, 'sp-d'), r.dataset.name, '#fff', 0); rowReady(r, i); });
    lastRowDone = true; showLine(); q('.sp-big').style.opacity = 1; q('.sp-pl').style.display = 'none'; complete = true;
    return;
  }
  // Thử bật âm thanh NGAY TỪ ĐẦU, trước khi hoạt cảnh chạy (bật giữa chừng mới làm khựng hình). App cài trên máy hoặc trang
  // hay mở thường được trình duyệt cho kêu luôn, nên tiếng lật bảng / chuông / gió có ngay; trình duyệt còn chặn thì vẫn im
  // tới lần chạm đầu (tap() gọi audio(true) để mở lại). Trình duyệt báo chắc chắn bị chặn thì khỏi bật sớm.
  let early = true;
  try { early = navigator.getAutoplayPolicy?.('audiocontext') !== 'disallowed'; } catch { /* trình duyệt không hỗ trợ hàm này */ }
  if (early) audio(true);
  play();
})();
