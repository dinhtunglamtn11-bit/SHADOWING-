// Cài đặt → Dữ liệu → 🔍 Kiểm tra từ trùng: quét từ vựng của ngôn ngữ đang học, chia 4 nhóm:
//  1. card: thẻ trùng chữ trong Sổ thẻ → giữ một thẻ (thẻ đã ôn nhiều nhất), thẻ còn lại vào Thùng rác
//  2. mean: cùng một từ nhưng nghĩa khác nhau giữa Kho / thẻ / Viết chữ → chọn hoặc gõ nghĩa chốt, áp dụng cho mọi bản
//  3. kho: từ gần trùng trong Kho (hoa / thường, khoảng trắng, dấu câu, phồn / giản) → gộp vào một từ
//  4. hw: Viết chữ có cùng một từ ở nhiều cấp / chương → chỉ báo, mặc định giữ cả
// “Giữ cả” lưu vào prefs/dupig để lần quét sau không hỏi lại (hỏi lại nếu nhóm đó đổi). Bản bị bỏ vào Thùng rác 30 ngày.
import { esc, toast, getLang, langInfo, loadSimplifier, simp } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as decks from './decks.js';
import * as vp from './vpool.js';
import * as wl from './wordlink.js';
import * as wp from './wplace.js';
import * as am from './altmean.js';
import { fold, bestCard, mergeCards } from './cardadd.js';
import { ask, undoBar } from './ask.js';

const fm = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase().replace(/[.。!！?？;；,，]+$/u, '');
const igAll = () => store.get('prefs', 'dupig')?.m || {};
const ignore = key => store.put('prefs', 'dupig', { m: { ...igAll(), [key]: 1 } });
const groupBy = (xs, k) => { const m = new Map(); for (const x of xs) { const key = k(x); if (key) (m.get(key) || m.set(key, []).get(key)).push(x); } return m; };

// ---------- quét ----------
export function scan(lang, conv = null) {
  const F = s => fold(s, conv), ig = igAll(), out = { card: [], mean: [], kho: [], hw: [] };
  const cs = cards.allCards(lang), ws = store.list('wwords').filter(w => (w.lang || 'zh') === lang), hs = store.list('hwwords').filter(h => (h.lang || 'zh') === lang);
  // 1. thẻ trùng
  for (const [k, g] of groupBy(cs, c => F(c.front))) if (g.length > 1) { const key = `card:${lang}:${k}:${g.length}`; if (!ig[key]) out.card.push({ key, word: g[0].front, items: g, keep: bestCard(g).id }); }
  // 3. Kho gần trùng
  const kscore = w => (w.ok || 0) + (w.bad || 0);
  for (const [k, g] of groupBy(ws, w => F(w.word))) if (g.length > 1) { const key = `kho:${lang}:${k}:${g.length}`; const keep = g.slice().sort((a, b) => kscore(b) - kscore(a) || (a.created || 0) - (b.created || 0))[0]; if (!ig[key]) out.kho.push({ key, word: keep.word, items: g, keep: keep.id }); }
  // 4. Viết chữ nhiều cấp
  for (const [k, g] of groupBy(hs, h => F(h.word))) if (g.length > 1) { const key = `hw:${lang}:${k}:${g.length}`; if (!ig[key]) out.hw.push({ key, word: g[0].word, items: g, keep: g[0].id }); }
  // 2. lệch nghĩa giữa Kho / thẻ / Viết chữ
  const cm = new Map(vp.cardWords(lang).map(w => [w.ref, w.meaning]));
  const vers = [
    ...ws.filter(w => w.meaning).map(w => ({ src: 'w', id: w.id, word: w.word, meaning: w.meaning, d: w })),
    ...cs.filter(c => cm.has(c.id)).map(c => ({ src: 'c', id: c.id, word: c.front, meaning: cm.get(c.id), d: c })),
    ...hs.filter(h => h.meaning).map(h => ({ src: 'h', id: h.id, word: h.word, meaning: h.meaning, d: h })),
  ];
  for (const [k, g] of groupBy(vers, v => F(v.word))) {
    const ms = [...new Set(g.map(v => fm(v.meaning)))]; if (ms.length < 2) continue;
    const key = `mean:${lang}:${k}:${ms.sort().join('|')}`; if (ig[key]) continue;
    const cnt = new Map(); g.forEach(v => cnt.set(fm(v.meaning), (cnt.get(fm(v.meaning)) || 0) + 1));
    const kho = g.find(v => v.src === 'w'), top = kho || g.slice().sort((a, b) => cnt.get(fm(b.meaning)) - cnt.get(fm(a.meaning)))[0];
    out.mean.push({ key, word: (kho || g[0]).word, items: g, keep: top.src + ':' + top.id, chot: top.meaning });
  }
  for (const k of Object.keys(out)) out[k].sort((a, b) => String(a.word).localeCompare(String(b.word)));
  return out;
}

// ---------- xử lý ----------
function keepCard(g, id) { const keep = g.items.find(c => c.id === id) || bestCard(g.items); return mergeCards(keep, g.items.filter(c => c !== keep)); }
function keepKho(g, id) {
  const keep = g.items.find(w => w.id === id) || g.items[0], others = g.items.filter(w => w !== keep), p = {};
  for (const o of others) {
    for (const f of ['pron', 'meaning', 'sentence', 'sentMean', 'note']) if (!keep[f] && !p[f] && o[f]) p[f] = o[f]; // mục / nhóm: gộp chỗ bên dưới
    p.ok = (p.ok ?? keep.ok ?? 0) + (o.ok || 0); p.bad = (p.bad ?? keep.bad ?? 0) + (o.bad || 0); p.seen = Math.max(p.seen ?? keep.seen ?? 0, o.seen || 0);
    for (const c of store.list('cards')) if (c.wref === o.id) store.put('cards', c.id, { wref: keep.id }); // thẻ / từ Viết chữ đang trỏ về bản bỏ: chuyển sang bản giữ
    for (const h of store.list('hwwords')) if (h.wref === o.id) store.put('hwwords', h.id, { wref: keep.id });
    store.del('wwords', o.id);
  }
  if (Object.keys(p).length) store.put('wwords', keep.id, p);
  for (const o of others) for (const pl of wp.placesOf(o)) if (pl.cat) wp.addPlace(keep.id, pl.cat, pl.group); // bản bỏ đang ở mục nào thì bản giữ cũng ở đó (một từ ở nhiều chỗ)
  return others.length;
}
function keepHw(g, id) { const others = g.items.filter(h => h.id !== id); others.forEach(h => store.del('hwwords', h.id)); return others.length; }
// nghĩa chốt: ghi vào Kho (chưa có thì tạo), thay đúng ô nghĩa của từng thẻ, nghĩa của từ Viết chữ; nối tất cả về từ trong Kho
function applyMeaning(g, lang, chot) {
  chot = String(chot || '').trim(); if (!chot) return 0;
  const kho = g.items.find(v => v.src === 'w');
  const wid = kho ? kho.id : wl.ensure(lang, { word: g.word, meaning: chot });
  if (kho && kho.meaning !== chot) store.put('wwords', wid, { meaning: chot, pm: am.pmPrune({ meaning: chot, pm: kho.d.pm }) });
  let n = 0;
  for (const v of g.items) {
    if (v.src === 'c') { const back = (v.d.back || []).map(s => (s === v.meaning ? chot : s)); store.put('cards', v.id, { back, wref: v.d.wref || wid }); n++; }
    else if (v.src === 'h') { store.put('hwwords', v.id, { meaning: chot, wref: v.d.wref || wid }); n++; }
  }
  return n + 1;
}

// ---------- giao diện ----------
const SEC = [
  ['card', '📒 Thẻ trùng trong Sổ thẻ', 'Cùng một chữ có nhiều thẻ nên phải ôn nhiều lần. Chọn thẻ giữ lại (gợi ý: thẻ đã ôn nhiều nhất), thẻ còn lại vào Thùng rác.'],
  ['mean', '⚠ Cùng từ nhưng nghĩa khác nhau', 'Kho, thẻ và Viết chữ ghi nghĩa khác nhau. Chọn một nghĩa hoặc gõ nghĩa chốt, áp dụng cho mọi bản.'],
  ['kho', '🔠 Từ gần trùng trong Kho', 'Khác hoa / thường, khoảng trắng, dấu câu hoặc phồn / giản thể. Gộp vào một từ: ô trống được bổ sung, số lần đúng / sai được cộng.'],
  ['hw', '🖊 Viết chữ: cùng từ ở nhiều cấp', 'Có thể bạn cố ý để như vậy. Mặc định giữ cả; chọn một bản nếu muốn bỏ các bản còn lại.'],
];
const PAGE = 30;
export async function openScanner() {
  const lang = getLang(), conv = lang === 'zh' ? await loadSimplifier().then(c => (c ? simp : null)) : null;
  let R = scan(lang, conv); const shown = { card: PAGE, mean: PAGE, kho: PAGE, hw: PAGE };
  const d = document.createElement('dialog'); d.className = 'fcl-dlg dup-dlg dup-scan';
  const pls = w => wp.placesOf(w).filter(p => p.cat || p.group).map(p => ' · 🗃 ' + esc(wp.label(p))).join('');
  const where = v => v.src === 'w' ? `🔠 Kho từ vựng${pls(v.d)}`
    : v.src === 'c' ? `📒 Thẻ${decks.nameOf(v.d.deck) ? ' · 📇 ' + esc(decks.nameOf(v.d.deck)) : ''}` : `🖊 Viết chữ · 🪜 ${esc(v.d.level || 'Không cấp')}${v.d.chapter ? ' · 📑 ' + esc(v.d.chapter) : ''}`;
  const item = (k, g, x) => {
    if (k === 'card') return { id: x.id, html: `<span class="gt">${esc((x.back || []).filter(Boolean).join(' · ')) || '—'}</span> <span class="dim">· ${decks.nameOf(x.deck) ? '📇 ' + esc(decks.nameOf(x.deck)) + ' · ' : ''}ôn ${x.reps || 0} lần${x.wref ? ' · 🔗 Kho' : ''}</span>` };
    if (k === 'kho') return { id: x.id, html: `<b class="gt">${esc(x.word)}</b> <span class="gt">${esc(x.meaning || '—')}</span> <span class="dim">· ✓ ${x.ok || 0} ✗ ${x.bad || 0}${pls(x)}</span>` };
    if (k === 'hw') return { id: x.id, html: `<span class="dim">🪜 ${esc(x.level || 'Không cấp')} · 📑 ${esc(x.chapter || 'Không chương')} ·</span> <span class="gt">${esc(x.meaning || '—')}</span>` };
    return { id: x.src + ':' + x.id, html: `<span class="dim">${where(x)}:</span> <span class="gt">${esc(x.meaning)}</span>`, mean: x.meaning };
  };
  const grp = (k, g, i) => `<div class="dup-row" data-k="${k}" data-i="${i}"><b class="gt">${esc(g.word)}</b> <span class="dim">(${g.items.length} bản)</span>
      ${g.items.map(x => { const it = item(k, g, x); return `<label class="dup-v"><input type="radio" name="dg-${k}-${i}" value="${esc(it.id)}" ${it.id === (k === 'mean' ? g.keep : g.keep) ? 'checked' : ''} ${it.mean != null ? `data-mean="${esc(it.mean)}"` : ''}> ${it.html}</label>`; }).join('')}
      ${k === 'mean' ? `<label class="dim">Nghĩa chốt<input type="text" class="dup-chot" value="${esc(g.chot)}"></label>` : ''}
      <div class="row"><button type="button" class="btn primary" data-act="keep">${k === 'mean' ? '✔ Áp dụng nghĩa chốt' : '✔ Giữ bản đã chọn'}</button><button type="button" class="btn" data-act="both">Giữ cả</button></div></div>`;
  const draw = () => {
    const total = SEC.reduce((n, [k]) => n + R[k].length, 0), auto = R.card.length + R.mean.length + R.kho.length;
    d.innerHTML = `<div class="hd"><span class="grow">🔍 <span>Kiểm tra từ trùng</span> · ${esc(langInfo(lang).name)}</span><button class="btn" data-x aria-label="Đóng">✕</button></div>
      <div class="bd form">${total ? `<div class="dim">Tìm thấy ${total} nhóm cần xem. Bản bị bỏ vào Thùng rác (giữ 30 ngày, khôi phục được).</div>
        ${auto ? `<div class="row"><button type="button" class="btn" id="dupAuto" title="Thẻ: giữ thẻ đã ôn nhiều nhất · Kho: giữ từ có nhiều kết quả nhất · Nghĩa: lấy nghĩa trong Kho (không có thì nghĩa xuất hiện nhiều nhất) · Viết chữ: giữ cả">⚡ Tự gộp hết theo gợi ý (${auto} nhóm)</button></div>` : ''}
        ${SEC.filter(([k]) => R[k].length).map(([k, t, h]) => `<div class="nw-sec">${t} (${R[k].length})</div><div class="dim">${h}</div>
          <div class="dup-list">${R[k].slice(0, shown[k]).map((g, i) => grp(k, g, i)).join('')}</div>
          ${R[k].length > shown[k] ? `<div class="row c"><button type="button" class="btn" data-more="${k}">▼ Hiện thêm (còn ${R[k].length - shown[k]})</button></div>` : ''}`).join('')}`
        : '<div class="empty">✓ Không có từ trùng nào. Kho, Sổ thẻ và Viết chữ đang khớp nhau.</div>'}
        <div class="row"><button type="button" class="btn" data-x>Đóng</button></div></div>`;
  };
  const rescan = () => { R = scan(lang, conv); draw(); };
  draw(); document.body.appendChild(d); d.showModal();
  d.addEventListener('change', e => { const r = e.target.closest('input[type=radio][data-mean]'); if (r) { const t = r.closest('.dup-row').querySelector('.dup-chot'); if (t) t.value = r.dataset.mean; } });
  d.addEventListener('click', async e => {
    const t = e.target;
    if (t === d || t.closest('[data-x]')) { d.close(); d.remove(); return; }
    const mo = t.closest('[data-more]');
    if (mo) { /* vẽ lại cả hộp nên phải nhớ vị trí cuộn và các ô đã chọn / đã gõ, rồi trả lại đúng chỗ */
      const bd = d.querySelector('.bd'), top = bd ? bd.scrollTop : 0, radios = {}, chot = {};
      d.querySelectorAll('input[type=radio]:checked').forEach(r => { radios[r.name] = r.value; });
      d.querySelectorAll('.dup-row').forEach(r => { const c = r.querySelector('.dup-chot'); if (c) chot[r.dataset.k + '-' + r.dataset.i] = c.value; });
      shown[mo.dataset.more] += PAGE; draw();
      d.querySelectorAll('input[type=radio]').forEach(r => { if (radios[r.name] !== undefined) r.checked = r.value === radios[r.name]; });
      d.querySelectorAll('.dup-row').forEach(r => { const c = r.querySelector('.dup-chot'); const v = chot[r.dataset.k + '-' + r.dataset.i]; if (c && v !== undefined) c.value = v; });
      const nb = d.querySelector('.bd'); if (nb) nb.scrollTop = top;
      return;
    }
    if (t.closest('#dupAuto')) {
      if (!await ask(`Gộp ${R.card.length} nhóm thẻ, ${R.kho.length} nhóm từ trong Kho và chốt nghĩa cho ${R.mean.length} từ theo gợi ý? Bản bị bỏ vào Thùng rác 30 ngày.`)) return;
      let n = 0;
      const { rec } = store.track(() => {
        R.card.forEach(g => { n += keepCard(g, g.keep); }); R.kho.forEach(g => { n += keepKho(g, g.keep); });
        R = scan(lang, conv); R.mean.forEach(g => applyMeaning(g, lang, g.chot)); // quét lại sau khi gộp để nghĩa chốt dùng bản còn lại
      });
      if (rec.size) undoBar(`Đã gộp xong: ${n} bản vào Thùng rác`, () => { store.revert(rec); rescan(); }, 20000); else toast(`Đã gộp xong: ${n} bản vào Thùng rác`, 4000);
      rescan(); return;
    }
    const a = t.closest('[data-act]'); if (!a) return;
    const row = a.closest('.dup-row'), k = row.dataset.k, g = R[k][+row.dataset.i];
    if (a.dataset.act === 'both') { ignore(g.key); toast(`Đã giữ cả, lần sau không hỏi lại “${g.word}”`); rescan(); return; }
    const sel = row.querySelector('input[type=radio]:checked')?.value;
    if (k === 'card') toast(`Đã giữ 1 thẻ, ${keepCard(g, sel)} thẻ vào Thùng rác`);
    else if (k === 'kho') toast(`Đã gộp, ${keepKho(g, sel)} từ vào Thùng rác`);
    else if (k === 'hw') toast(`Đã giữ 1 bản, ${keepHw(g, sel)} bản vào Thùng rác`);
    else { const c = row.querySelector('.dup-chot')?.value.trim(); if (!c) { toast('Hãy chọn hoặc gõ nghĩa chốt'); return; } applyMeaning(g, lang, c); toast(`Đã chốt nghĩa “${c}” cho “${g.word}”`); }
    rescan();
  });
}
