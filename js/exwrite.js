// Dạng câu VN (viết chữ theo nét) trong bộ bài tập: dùng ở exrun.js (làm từng câu) và exsheet.js (làm cả trang).
//  - Một câu có thể gồm nhiều chữ (một từ hoặc một câu ngắn): mỗi chữ Hán / kana một ô, dấu câu giữ nguyên, không phải viết.
//  - Chữ bị ẩn: người học chỉ thấy nghĩa và phiên âm. 💡 Gợi ý hiện nét kế tiếp của ô đang viết (trừ điểm chữ đó),
//    🎬 Xem nét chạy lại cả chữ trong ô (chữ đó tối đa XEM điểm).
//  - Viết xong mới chấm (gradeDrawing trong strokes.js): đúng thứ tự, đúng hướng, đúng vị trí từng nét; điểm câu = trung bình các chữ.
// Nét người viết được lưu theo khung 109×109 (giống dữ liệu nét) nên vẽ lại ở cỡ ô nào cũng đúng.
import * as am from './altmean.js';
import { $, $$, esc, toast, langInfo } from './util.js';
import * as store from './store.js';
import * as tracker from './tracker.js';
import { prefs, zhText } from './prefs.js';
import { loadStrokesFor, gradeDrawing } from './strokes.js';
import { boxSize } from './writeset.js';
import { WRITABLE } from './exparse.js';

export const PASS = 70;       // câu đạt từ 70 điểm
const HINT = 15, XEM = 40;    // mỗi lần gợi ý trừ 15 điểm chữ đó; đã xem nét thì chữ đó tối đa 40 điểm
const COLOR = { ok: '#6fcf7f', rev: '#ffd166', order: '#ffb84d', missing: '#ff7b72' };
const level = () => (['easy', 'mid', 'hard'].includes(prefs.hwLevel) ? prefs.hwLevel : 'mid');

export const textOf = (q, lang) => zhText(q.text, lang);
const cellsOf = text => [...text].filter(c => !/\s/.test(c)).map(ch => ({ ch, w: WRITABLE.test(ch) }));
const charsOf = text => cellsOf(text).filter(c => c.w).map(c => c.ch);

export const newState = (q, lang) => { const n = charsOf(textOf(q, lang)).length; return { boxes: Array.from({ length: n }, () => []), hints: new Array(n).fill(0), watched: new Array(n).fill(false), active: 0 }; };
export const written = st => st.boxes.some(b => b.length);
export const emptyCount = st => st.boxes.filter(b => !b.length).length;

const dataOf = (ch, lang) => loadStrokesFor(ch, lang).catch(() => null);

// Chấm cả câu. Trả về { ok, score, each:[{ ch, score, msg, g, exp, nodata }] }
export async function gradeWrite(q, lang, st) {
  const chars = charsOf(textOf(q, lang)), data = await Promise.all(chars.map(ch => dataOf(ch, lang)));
  const each = chars.map((ch, i) => {
    const exp = data[i], u = st.boxes[i] || [];
    if (!exp) return { ch, score: null, nodata: true, msg: 'Chưa tải được dữ liệu nét (cần mạng) nên không chấm chữ này' };
    if (!u.length) return { ch, score: 0, exp, msg: 'Ô này chưa viết gì', g: { status: exp.map(() => 'missing'), aligned: [] } };
    const g = gradeDrawing(u, exp, level());
    let score = g.score, msg = g.msg;
    if (st.hints[i]) { score = Math.max(0, score - HINT * st.hints[i]); msg += ` · gợi ý ${st.hints[i]} lần (−${HINT * st.hints[i]})`; }
    if (st.watched[i]) { score = Math.min(score, XEM); msg += ` · đã xem nét (tối đa ${XEM})`; }
    return { ch, score, msg, g, exp };
  });
  const graded = each.filter(e => e.score != null);
  const score = graded.length ? Math.round(graded.reduce((s, e) => s + e.score, 0) / graded.length) : 0;
  return { ok: graded.length > 0 && score >= PASS, score, each };
}

// Ghi điểm từng chữ vào mục Viết chữ (giống Bộ viết) và đếm số chữ đã viết
export function recordWrite(lang, st, wr) {
  wr.each.forEach((e, i) => {
    if (e.score == null || !st.boxes[i]?.length) return;
    const id = `${lang}:${e.ch}`, old = store.get('hw', id) || {};
    store.put('hw', id, { lang, char: e.ch, best: Math.max(old.best ?? 0, e.score), last: e.score, tries: (old.tries || 0) + 1, at: Date.now(), deleted: false });
    tracker.hw();
  });
}

// ---------- bạn tự quyết đúng / sai (ghi đè kết quả app chấm) ----------
// pick: 'ok' | 'bad' | null. Hai ô vuông, ô đã chọn sáng lên; bấm ô kia để đổi ý, không bấm gì thì giữ kết quả của app.
export const overrideHtml = pick => `<div class="ovbar" role="group" aria-label="Bạn tự quyết"><span class="dim">App chấm sai nét? Bạn quyết:</span>` +
  `<button type="button" class="btn ovb ovy ${pick === 'ok' ? 'on' : ''}" data-ov="ok" aria-pressed="${pick === 'ok'}" title="Tôi đúng" aria-label="Tôi đúng">✓</button>` +
  `<button type="button" class="btn ovb ovn ${pick === 'bad' ? 'on' : ''}" data-ov="bad" aria-pressed="${pick === 'bad'}" title="Tôi sai" aria-label="Tôi sai">✗</button></div>`;
// Gắn hai ô vào khung: fn(nowOk, pick) chạy mỗi lần bấm
export const wireOverride = (host, fn) => $$('[data-ov]', host).forEach(b => b.addEventListener('click', () => fn(b.dataset.ov === 'ok', b.dataset.ov)));
// Phần dùng chung khi kết quả đổi (chỉ gọi khi nowOk khác kết quả đang tính): xu = “Trả lời đúng” trong sổ ngày, cộng / trừ đúng một lần.
// base: app chấm đúng hay sai ban đầu; cờ ov ghi lên điểm từng chữ để thống kê biết đây là kết quả bạn tự quyết
export function reviseWrite(lang, st, wr, nowOk, base) {
  tracker[nowOk ? 'forced' : 'unforced']();
  wr?.each?.forEach((e, i) => {
    if (e.score == null || !st.boxes[i]?.length) return;
    const id = `${lang}:${e.ch}`;
    if (store.get('hw', id)) store.put('hw', id, { ov: nowOk === base ? false : nowOk ? 'ok' : 'bad' });
  });
}

const line = (ctx, pts, color, width, k) => {
  if (!pts?.length) return;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (pts.length === 1) { ctx.beginPath(); ctx.arc(pts[0].x * k, pts[0].y * k, width / 2, 0, 7); ctx.fill(); return; }
  ctx.beginPath(); ctx.moveTo(pts[0].x * k, pts[0].y * k); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * k, pts[i].y * k); ctx.stroke();
};
const part = (pts, f) => pts.slice(0, Math.max(2, Math.round(pts.length * f)));
export const scoreCls = s => (s >= 85 ? 'ok' : s >= 60 ? 'miss' : 'bad');

// Vẽ câu hỏi vào host. o: { q, lang, st, result (kết quả gradeWrite, có thì hiện bài đã chấm), onInput(), submit: { label, fn } }
// Trả về { ready: Promise (đã tải xong dữ liệu nét) }
export function mountWrite(host, o) {
  const { q, lang, st } = o, r = o.result, bcp = langInfo(lang).bcp;
  const text = textOf(q, lang), cells = cellsOf(text), chars = charsOf(text), N = chars.length;
  host.innerHTML = `<div class="qlabel">Viết chữ theo đúng thứ tự nét</div>
    <div class="wmeaning">${esc(am.mainMean({ meaning: q.meaning }) || q.meaning || '')}${am.icon(lang, text, am.mainMean({ meaning: q.meaning }))}</div>
    ${q.pron ? `<div class="dim wpron vnpron">${esc(q.pron)}</div>` : ''}
    <div class="wrow vnrow" lang="${bcp}"></div>
    ${r ? resultHtml() : `<div class="dim wnote vnnote">Viết ${N} chữ, mỗi ô một chữ. Gợi ý trừ ${HINT} điểm; xem nét thì chữ đó tối đa ${XEM} điểm.</div>
    <div class="row c vnbtns"><button class="btn" data-v="undo">↶ Xóa nét</button><button class="btn" data-v="clear">🧹 Xóa hết</button><button class="btn" data-v="hint">💡 Gợi ý</button><button class="btn" data-v="watch">🎬 Xem nét</button>${o.submit ? `<button class="btn primary" data-v="submit">${esc(o.submit.label)}</button>` : ''}</div>`}`;
  const punc = cells.length - N; // dấu câu chiếm một chỗ hẹp (22px + khoảng cách) trên hàng
  const row = $('.vnrow', host), size = boxSize(row.clientWidth - punc * 30 - 14, N, 150), dpr = Math.min(2, devicePixelRatio || 1), k = size / 109;
  const lw = Math.max(4, size * 0.035), boxes = [], data = new Array(N).fill(null);
  let anim = null, flash = null, raf = 0, ft = 0;

  let bi = 0;
  for (const c of cells) {
    if (!c.w) { const s = document.createElement('span'); s.className = 'vnpunc'; s.textContent = c.ch; row.appendChild(s); continue; }
    const i = bi++, wrap = document.createElement('div');
    wrap.className = 'wbox'; wrap.style.width = size + 'px'; wrap.style.height = size + 'px';
    const cv = document.createElement('canvas');
    cv.width = size * dpr; cv.height = size * dpr; cv.style.width = size + 'px'; cv.style.height = size + 'px'; cv.className = 'hwpad';
    wrap.appendChild(cv); row.appendChild(wrap);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const b = { wrap, cv, ctx, cur: null };
    boxes.push(b);
    if (!r) {
      const pos = e => { const rc = cv.getBoundingClientRect(); return { x: (e.clientX - rc.left) * (109 / rc.width), y: (e.clientY - rc.top) * (109 / rc.height) }; };
      cv.addEventListener('pointerdown', e => {
        if (anim) stopAnim();
        try { cv.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
        setActive(i); flash = null;
        b.cur = [pos(e)]; st.boxes[i].push(b.cur); redraw(i); e.preventDefault();
      });
      cv.addEventListener('pointermove', e => { if (b.cur) { b.cur.push(pos(e)); redraw(i); } });
      const up = () => { if (!b.cur) return; b.cur = null; o.onInput?.(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    }
  }

  function setActive(i) { st.active = i; boxes.forEach((b, j) => b.wrap.classList.toggle('vnact', !r && j === i && N > 1)); }
  function redraw(i) {
    const { ctx } = boxes[i];
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = '#2c313a'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size); ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2); ctx.stroke(); ctx.setLineDash([]);
    const e = r?.each[i];
    if (e) {
      if (e.exp) e.exp.forEach((s, j) => line(ctx, s, COLOR[e.g.status[j]] + 'aa', Math.max(6, size * 0.055), k)); // nét mẫu tô màu theo kết quả
      if (e.g?.aligned?.length) e.g.aligned.forEach(s => line(ctx, s, 'rgba(255,255,255,.85)', Math.max(2, size * 0.018), k)); // nét bạn viết (đã căn)
      else if (e.nodata) st.boxes[i].forEach(s => line(ctx, s, '#e8eaed', lw, k));
      return;
    }
    if (anim && anim.i === i) { // đang chạy nét mẫu
      const exp = data[i];
      exp.forEach((s, j) => { if (j < anim.j) line(ctx, s, 'rgba(124,196,255,.55)', lw + 1, k); else if (j === anim.j) line(ctx, part(s, anim.f), '#7cc4ff', lw + 1, k); });
      return;
    }
    if (flash && flash.i === i) { // gợi ý: nét kế tiếp, chấm xanh ở chỗ bắt đầu nét
      line(ctx, flash.pts, 'rgba(124,196,255,.75)', lw + 2, k);
      ctx.fillStyle = '#6fcf7f'; ctx.beginPath(); ctx.arc(flash.pts[0].x * k, flash.pts[0].y * k, lw * 0.9, 0, 7); ctx.fill();
    }
    st.boxes[i].forEach(s => line(ctx, s, '#e8eaed', lw, k));
  }
  function stopAnim() { cancelAnimationFrame(raf); const i = anim?.i; anim = null; if (i != null) redraw(i); }
  // ô sẽ gợi ý / chạy nét: ô vừa viết; ô đó đủ nét rồi thì sang ô đầu tiên còn thiếu
  function target() {
    let i = Math.min(st.active || 0, N - 1);
    if (data[i] && st.boxes[i].length >= data[i].length) { const j = st.boxes.findIndex((b, x) => data[x] && b.length < data[x].length); if (j >= 0) i = j; }
    return i;
  }

  const ready = Promise.all(chars.map((ch, i) => dataOf(ch, lang).then(d => { data[i] = d; }))).then(() => data);
  boxes.forEach((_, i) => redraw(i));
  if (!r) setActive(Math.min(st.active || 0, N - 1));

  if (!r) {
    $$('[data-v]', host).forEach(btn => btn.onclick = async () => {
      const a = btn.dataset.v;
      if (a === 'submit') { if (anim) stopAnim(); o.submit.fn(); return; }
      if (a === 'undo') {
        const i = st.boxes[st.active]?.length ? st.active : st.boxes.findLastIndex(b => b.length);
        if (i >= 0) { st.boxes[i].pop(); redraw(i); o.onInput?.(); }
      } else if (a === 'clear') {
        if (anim) stopAnim();
        st.boxes.forEach(b => { b.length = 0; }); flash = null; boxes.forEach((_, i) => redraw(i)); setActive(0); o.onInput?.();
      } else if (a === 'hint' || a === 'watch') {
        await ready;
        if (!host.isConnected) return;
        const i = target();
        if (!data[i]) { toast('Chưa tải được dữ liệu nét (cần mạng)'); return; }
        setActive(i);
        if (a === 'hint') {
          if (anim) stopAnim();
          st.hints[i]++;
          clearTimeout(ft);
          flash = { i, pts: data[i][Math.min(st.boxes[i].length, data[i].length - 1)] }; redraw(i);
          ft = setTimeout(() => { if (flash?.i === i) { flash = null; redraw(i); } }, 1600);
        } else {
          if (anim) { stopAnim(); return; }
          st.watched[i] = true;
          const exp = data[i], per = 520, gap = 160, t0 = performance.now(), total = exp.length * (per + gap) + 700;
          const tick = now => {
            if (!boxes[i].cv.isConnected) return; // đã rời câu này: dừng, không chạy ngầm
            const t = now - t0;
            if (t >= total) { anim = null; redraw(i); return; }
            const j = Math.min(exp.length, Math.floor(t / (per + gap)));
            anim = { i, j, f: Math.min(1, (t - j * (per + gap)) / per) };
            redraw(i); raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        }
      }
    });
  }

  function resultHtml() {
    return `<div class="score ${scoreCls(r.score)}">${r.score}%${r.score >= 95 ? ' 🎉' : ''}</div>` +
      r.each.map(e => `<div class="wd"><b lang="${bcp}">${esc(e.ch)}</b> ${e.score == null ? '' : `<span class="${scoreCls(e.score)}">${e.score}%</span> `}<span class="dim">${esc(e.msg)}</span></div>`).join('') +
      '<div class="dim wlegend"><span class="ok">■</span> nét đúng · <span class="miss">■</span> đúng hình nhưng sai thứ tự · <span class="bad">■</span> thiếu hoặc sai · nét trắng là chữ bạn viết (đã căn lại)</div>';
  }

  return { ready };
}
