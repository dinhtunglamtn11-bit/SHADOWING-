// Màn “Ôn tập”: ôn thẻ theo lịch lặp lại ngắt quãng, sổ thẻ, và bài tập hằng ngày.
import * as combo from './combo.js';
import * as sfx from './sfx.js';
import { $, $$, esc, toast, bus, getLang, langInfo, keepScroll, whenNotTyping } from './util.js';
import * as store from './store.js';
import * as cards from './cards.js';
import * as am from './altmean.js';
import * as decks from './decks.js';
import * as cm from './cmeta.js';
import { addCards } from './cardadd.js';
import { playClip, canPlay, stopClip } from './clip.js';
import { prefs, savePrefs } from './prefs.js';
import * as quiz from './quiz.js';
import * as sets from './sets.js';
import * as writing from './writing.js';
import * as mistakeui from './mistakeui.js';
import * as qsaveui from './qsaveui.js';
import * as study from './study.js';
import { celebrate } from './celebrate.js';
import * as vocab from './vocabbank.js';
import { sayable, spk } from './tts.js';
import * as charweb from './charweb.js';
import { ask, undoable } from './ask.js';

let tab = 'cards';
let session = null; // { queue: [id], total, done, flipped, listen }
const body = () => $('#rvBody');

function dueCount() { return cards.dueList(getLang(), prefs.newPerDay || 10, decks.studying).length; }
function updateBadge() { $('#rvDue').textContent = dueCount() || ''; }

const MODES = { quiz: [['quiz', '🧩 Đề hôm nay'], ['free', '🎲 Luyện ngẫu nhiên']], deck: [['deck', '🗂 Sổ thẻ'], ['vocab', '🔠 Kho từ vựng']] };
const lastInGroup = {};
function paintTabs() {
  const btns = $$('#rvTabs button'), cur = btns.find(b => b.dataset.t === tab) || btns[0], group = cur.dataset.g;
  const shown = cur.dataset.alias || tab; // nút nhìn thấy đại diện cho cặp
  lastInGroup[group] = tab;
  for (const b of btns) {
    b.classList.toggle('on', b.dataset.t === tab || b.dataset.t === shown);
    b.hidden = !!b.dataset.alias || b.dataset.g !== group;
  }
  $('#rvTabs').hidden = btns.filter(b => b.dataset.g === group && !b.dataset.alias).length < 2;
  $$('#rvGroups button').forEach(b => b.classList.toggle('on', b.dataset.gr === group));
  const m = MODES[shown];
  $('#rvMode').hidden = !m;
  $('#rvMode').innerHTML = m ? m.map(([k, n]) => `<button data-md="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('') : '';
}

function setTab(t) {
  tab = t;
  paintTabs();
  render();
  bus.emit('duck'); // đổi tab trong Ôn tập (sau khi vẽ, để music.js biết tab có nhạc riêng như JETLAG hay không)
}

function render() {
  updateBadge();
  document.body.classList.toggle('jl-on', tab === 'jetlag'); // đang mở JETLAG: music.js đổi sang nhạc JETLAG
  if (tab !== 'quiz' && tab !== 'free') quiz.deactivate();
  if (tab === 'free') { quiz.renderFree(body()); return; }
  if (tab === 'quiz') { quiz.render(body()); return; }
  if (tab === 'mine') { sets.render(body()); return; }
  if (tab === 'study') { study.render(body()); return; }
  if (tab === 'write') { writing.render(body()); return; }
  if (tab === 'jetlag') { const el = body(); el.innerHTML = '<div class="dim">✈ …</div>'; import('./jetlag.js').then(m => { if (tab === 'jetlag') m.render(el); }); return; }
  if (tab === 'vocab') { vocab.render(body()); return; }
  if (tab === 'mistakes') { mistakeui.render(body()); return; }
  if (tab === 'saved') { qsaveui.render(body()); return; }
  if (tab === 'deck') { renderDeck(); return; }
  session ? renderSession() : renderHome();
}

// ---------- ôn thẻ ----------
// bộ lọc mục thẻ (nhớ theo ngôn ngữ, chỉ trong máy): dùng cho cả Ôn thẻ và Sổ thẻ
const filterKey = () => 'deckF:' + getLang();
function deckFilter() { let f = '*'; try { f = localStorage.getItem(filterKey()) ?? '*'; } catch { /* bỏ qua */ } return decks.fixFilter(f); }
function setDeckFilter(v) { try { localStorage.setItem(filterKey(), v); } catch { /* bỏ qua */ } }
const inFilter = () => { const f = deckFilter(); return f === '*' ? null : c => decks.matches(c, f); };
// thẻ được đưa ra ôn: “Tất cả mục” chỉ lấy mục đang tick; chọn đích danh một mục thì ôn mục đó
const dueFilter = () => inFilter() || decks.studying;

// thẻ khó: đã quên từ 3 lần trở lên và chưa nhớ lại đủ 3 lần liền; nhớ đủ thì tự rời nhóm
const isHard = c => (c.lapses || 0) >= 3 && (c.reps || 0) < 3;

function renderHome() {
  const lang = getLang(), only = inFilter(), n = cards.dueList(lang, prefs.newPerDay || 10, dueFilter()).length, all = only ? cards.allCards(lang).filter(only) : cards.allCards(lang);
  const picker = decks.list(lang).length ? `<label class="dim deckpick">Ôn thư mục<select id="rvDeck">${decks.options(lang, deckFilter(), { all: true })}</select></label>` : '';
  const fresh = all.filter(c => !c.last).length, weak = all.filter(c => c.weak).length;
  const off = only ? 0 : all.filter(c => !decks.studying(c)).length;
  const hard = all.filter(isHard).length;
  body().innerHTML = `<div class="qcard">${picker}
    <div class="rvbig">${n ? `📒 ${n} thẻ cần ôn hôm nay` : '🎉 Hôm nay không còn thẻ nào cần ôn'}</div>
    <div class="dim">${all.length} thẻ ${esc(langInfo().name)} trong sổ · ${fresh} thẻ mới · ${weak} câu yếu</div>
    ${off ? `<div class="dim">${off} thẻ thuộc thư mục chưa tick “Đang học” nên không đưa ra ôn (tick ở mục Đang học).</div>` : ''}
    ${n ? `<label class="dim"><input type="checkbox" id="rvListen" ${prefs.cardListen ? 'checked' : ''}> Chế độ nghe: ẩn chữ ở mặt trước, nghe câu rồi nhớ lại (cần video có file trong máy)</label>
    <div class="row"><button class="btn primary big" id="rvStart">▶ Bắt đầu ôn</button></div>` :
    `<div class="dim">Muốn thêm thẻ: khi xem video bấm <b>🔖 Lưu câu</b>, hoặc thêm tay ở mục <b>Sổ thẻ</b>. Câu bạn chép hoặc nói sai nhiều cũng tự vào đây.</div>`}
    ${hard ? `<div class="row"><button class="btn" id="rvHard">🧗 Thẻ khó (${hard})</button></div><div class="dim">Thẻ bạn đã quên từ 3 lần trở lên. Nhớ được 3 lần liền thì thẻ rời nhóm này.</div>` : ''}
  </div>`;
  $('#rvDeck')?.addEventListener('change', e => { setDeckFilter(e.target.value); renderHome(); });
  $('#rvStart')?.addEventListener('click', start);
  $('#rvHard')?.addEventListener('click', () => start(all.filter(isHard)));
  $('#rvListen')?.addEventListener('change', e => { prefs.cardListen = e.target.checked; savePrefs(); });
}

function start(pickCards) {
  const q = (Array.isArray(pickCards) ? pickCards : cards.dueList(getLang(), prefs.newPerDay || 10, dueFilter())).map(c => c.id);
  if (!q.length) return renderHome();
  bus.emit('duck'); // vào phiên ôn thẻ: nhạc nền nhường chỗ một chút (music.js)
  session = { queue: q, total: q.length, done: 0, flipped: false, listen: !!prefs.cardListen };
  renderSession();
}

// hết thẻ hoặc bấm Kết thúc: hiện số lượt đã ôn (chưa chấm thẻ nào thì về thẳng trang ôn thẻ)
function endSession() {
  const s = session; if (!s) return;
  session = null; stopClip();
  const left = new Set(s.queue).size;
  if (left && !s.graded) return render();
  body().innerHTML = `<div class="qcard"><div class="rvbig">🎉 Xong! Bạn đã ôn ${s.done} lượt</div>${left ? `<div class="dim">Còn ${left} thẻ chưa ôn xong.</div>` : ''}<div class="row"><button class="btn primary" id="rvHome">Về trang ôn thẻ</button><button class="btn" id="rvQuiz">🧩 Làm đề hôm nay</button></div></div>`;
  $('#rvHome').onclick = render; $('#rvQuiz').onclick = () => setTab('quiz');
  if (!left) celebrate({ cards: s.done });
  updateBadge();
}

async function renderSession() {
  const s = session;
  if (!s.queue.length) return endSession();
  const id = s.queue[0], c = store.get('cards', id);
  if (!c || c.deleted) { s.queue.shift(); return renderSession(); }
  const bcp = langInfo(c.lang).bcp;
  const hasClip = c.itemId ? await canPlay(c.itemId) : false;
  if (tab !== 'cards' || session !== s) return; // đã chuyển tab hoặc thoát trong lúc chờ
  const hide = s.listen && hasClip && !s.flipped;
  // đã hiện đáp án: chữ Hán bấm được để xem Mạng chữ (trước đó thì không, kẻo lộ nghĩa); đọc to bằng nút loa
  const web = s.flipped && charweb.usable(c.lang || 'zh');
  // thẻ thường: loa cạnh chữ. Thẻ từ video: chỉ nút “Nghe câu” (tiếng thật trong video). Không bao giờ tự phát, bấm mới đọc.
  const line = () => { const h = sayable(c.front, c.lang); return hasClip ? h.replace(/<span class="spk".*$/s, '') : h; };
  const qline = () => `<div class="qtext" lang="${bcp}" ${web ? 'data-cwat' : ''}>${web ? charweb.wrap(c.front) + (hasClip ? '' : spk(c.front, bcp)) : line()}</div>`;
  const front = hide ? '<div class="dim">🎧 Nghe rồi nhớ lại câu và nghĩa</div>' : qline();
  const kw = c.wref && store.get('wwords', c.wref), kwOk = kw && !kw.deleted && kw.meaning, shortL = l => (kwOk && l === kw.meaning ? am.mainMean(kw) : l); /* nghĩa nối nhiều chỗ: hiện nghĩa đầu, còn lại ở icon */
  const back = s.flipped ? (c.back || []).map((l, i, a) => `<div class="qback" lang="${bcp}">${esc(shortL(l))}${kwOk && l === kw.meaning ? am.icon(c.lang || 'zh', c.front, am.mainMean(kw)) : ''}</div>`).join('') : '';
  const meta = `${c.weak ? '<span class="bad">câu yếu</span> · ' : ''}${c.reps ? `đã ôn ${c.reps} lần` : 'thẻ mới'}${c.title ? ' · ' + esc(c.title) : ''}`;
  body().innerHTML = `<div class="qprog"><span>Còn ${s.queue.length} thẻ</span><progress max="${s.total}" value="${s.done}"></progress><button class="btn" id="rvEnd">⏹ Kết thúc</button></div>
    <div class="qcard" ${web ? `data-cwhost="${c.lang || 'zh'}"` : ''}>
      <div class="dim">${meta}</div>
      ${hasClip ? '<div class="row c"><button class="btn big" id="rvPlay">🔊 Nghe câu</button></div>' : ''}
      ${front}${s.flipped && hide ? qline() : ''}${back}
      ${s.flipped ? `<div class="grades">${[0, 1, 2, 3].map(g => `<button class="btn g${g}" data-g="${g}"><b>${['Quên', 'Khó', 'Được', 'Dễ'][g]}</b><small>${cards.previewText(c, g)}</small><i>${g + 1}</i></button>`).join('')}</div>`
        : '<div class="row c"><button class="btn primary big" id="rvFlip">Hiện đáp án (Space)</button></div>'}
    </div>`;
  $('#rvPlay')?.addEventListener('click', () => playClip(c.itemId, c.t0, c.t1, c.lang));
  $('#rvEnd').onclick = endSession;
  $('#rvFlip')?.addEventListener('click', () => { s.flipped = true; renderSession(); });
  $$('.grades [data-g]', body()).forEach(b => b.onclick = () => gradeCard(id, +b.dataset.g));
}

function gradeCard(id, g) {
  const s = session; if (!s) return;
  stopClip();
  cards.grade(id, g);
  combo.hit(g > 0);
  sfx.answer(g > 0); // “Quên” tính là sai
  s.graded = true;
  s.queue.shift();
  if (g === 0) s.queue.push(id); // quên: ôn lại ngay trong buổi này
  else s.done++;
  s.flipped = false;
  renderSession(); updateBadge();
}

document.addEventListener('keydown', e => {
  if (document.body.dataset.view !== 'review' || tab !== 'cards' || !session || e.target.matches('input,textarea,select')) return;
  if (!session.flipped && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); session.flipped = true; renderSession(); }
  else if (session.flipped && /^[1-4]$/.test(e.key)) gradeCard(session.queue[0], +e.key - 1);
});

// ---------- sổ thẻ ----------
let deckN = 60; // sổ thẻ hàng trăm thẻ: chỉ dựng 60 thẻ đầu, bấm “Hiện thêm” mới dựng tiếp (900 thẻ từng gây đứng máy ~2 giây)
let dkOut = false; // đang lọc khóa học: xem các thẻ không thuộc khóa (chưa xếp thư mục, hoặc thư mục chưa gán khóa)
let dkPick = false; const dkSel = new Set(); // chọn nhiều thẻ để chuyển thư mục thẻ / xóa cùng lúc
function renderDeck() {
  const lang = getLang(), f = deckFilter(), crs = cm.filter(lang), inCrs = id => !crs || cm.courseOf('deck', id, lang) === crs, every = cards.allCards(lang), inC = c => !!c.deck && decks.exists(c.deck) && inCrs(c.deck);
  if (!crs || f !== '*') dkOut = false;
  const nOut = crs && f === '*' ? every.filter(c => !inC(c)).length : 0;
  const all = every.filter(c => decks.matches(c, f) && (f !== '*' || !crs || (dkOut ? !inC(c) : inC(c)))).sort((a, b) => a.due - b.due), list = all.slice(0, deckN), now = Date.now();
  const chosen = f !== '*' && f !== '';
  const when = c => (!c.last ? 'thẻ mới' : c.due <= now ? 'đến hạn' : 'ôn sau ' + Math.max(1, Math.ceil((c.due - now) / 864e5)) + ' ngày');
  body().innerHTML = `<div class="qcard deckbar">
      ${cm.bar(lang)}${nOut || dkOut ? `<div class="row vc-out"><span class="dim grow">${dkOut ? `👁 Đang xem ${nOut} thẻ không thuộc khóa “${esc(cm.courseName(crs))}”. Bấm “Chọn nhiều”, tích thẻ rồi chuyển vào một thư mục thẻ của khóa.` : `🎓 ${nOut} thẻ không thuộc khóa “${esc(cm.courseName(crs))}” đang bị ẩn (chưa xếp thư mục, hoặc thư mục chưa gán khóa).`}</span><button class="btn" id="dkOut">${dkOut ? "← Về khóa học" : "👁 Xem các thẻ này"}</button></div>` : ""}<label class="dim deckpick">${chosen ? cm.icon('deck', f, lang) + ' ' : ''}Thư mục thẻ<select id="dkFilter">${decks.options(lang, f, { all: true, keep: inCrs })}</select></label>
      <div class="row"><button class="btn" id="dkNew">＋ Thư mục mới</button>${chosen && decks.isTop(f) ? '<button class="btn" id="dkSub">＋ Nhóm con</button>' : ''}${chosen ? '<button class="btn" id="dkRen">✏️ Đổi tên</button><button class="btn" id="dkMeta" title="Màu, biểu tượng, khóa học, ghim lên đầu">🎨 Màu, khóa học</button><button class="btn" id="dkDrop">🗑 Xóa thư mục</button>' : ''}</div>
    </div>
    <div class="row"><button class="btn primary" id="dkAdd">＋ Thêm thẻ</button><button class="btn ${dkPick ? 'on' : ''}" id="dkPick" ${all.length ? '' : 'disabled'} title="Tích nhiều thẻ để chuyển thư mục thẻ hoặc xóa cùng lúc">${dkPick ? '✔ Xong chọn' : '☑ Chọn nhiều'}</button><span class="grow"></span><span class="dim">${all.length} thẻ ${esc(langInfo().name)}</span></div>
    ${dkPick ? `<div class="qcard vc-pickbar"><div class="row"><span class="grow">Đã chọn: <b id="dkPkN">${dkSel.size}</b></span><button class="btn" id="dkPkAll">Chọn hết ${all.length} thẻ đang lọc</button><button class="btn" id="dkPkNone">Bỏ chọn</button></div>
      <div class="row"><select id="dkPkTo" style="flex:1;min-width:150px">${decks.options(lang, '', { create: true, none: 'Chưa xếp thư mục' })}</select><button class="btn primary" id="dkPkMove">📇 Chuyển vào thư mục</button><button class="btn" id="dkPkDel">🗑 Xóa</button></div></div>` : ''}
    <div id="dkForm" class="qcard" hidden>
      <label class="dim">Cho vào thư mục<select id="dkDeck">${decks.options(lang, chosen ? f : '')}</select></label>
      <label class="dim">Mặt trước (từ/câu)<input id="dkFront" type="text" lang="${langInfo().bcp}"></label>
      <label class="dim">Phiên âm (không bắt buộc)<input id="dkPron" type="text"></label>
      <label class="dim">Nghĩa<input id="dkMean" type="text"></label>
      <div class="row"><button class="btn primary" id="dkSave">Lưu thẻ</button><button class="btn" id="dkCancel">Hủy</button></div>
    </div>
    <div class="cards dkcards">${list.length ? list.map(c => `<div class="card ${dkPick ? 'vc-pk' : ''} ${dkSel.has(c.id) ? 'on' : ''}" data-cid="${c.id}" style="cursor:${dkPick ? 'pointer' : 'default'}">${dkPick ? `<input type="checkbox" class="vc-ck" ${dkSel.has(c.id) ? 'checked' : ''} aria-label="Chọn">` : ''}<div class="ci"><b lang="${langInfo(c.lang).bcp}" style="white-space:normal">${sayable(c.front, c.lang)}</b><span class="dim">${esc((c.back || []).join(' · '))}</span><span class="dim">${c.weak ? '<span class="bad">câu yếu</span> · ' : ''}${when(c)}${c.title ? ' · ' + esc(c.title) : ''}</span>${decks.list(lang).length ? `<select class="dkmove" data-move="${c.id}" title="Chuyển sang mục khác">${decks.options(lang, decks.exists(c.deck) ? c.deck : '')}</select>` : ''}</div><button class="btn" data-del="${c.id}" title="Xóa thẻ">🗑</button></div>`).join('')
      : `<div class="empty">${f === '*' ? 'Chưa có thẻ nào. Bấm “＋ Thêm thẻ”, hoặc khi xem video bấm “🔖 Lưu câu”.' : 'Thư mục này chưa có thẻ nào.'}</div>`}</div>
    ${all.length > list.length ? `<div class="row c"><button class="btn" id="dkMore">▼ Hiện thêm ${Math.min(60, all.length - list.length)} thẻ (còn ${all.length - list.length})</button></div>` : ''}`;
  $('#dkMore')?.addEventListener('click', () => { deckN += 60; keepScroll($('#dkMore'), renderDeck); });
  const choose = v => { setDeckFilter(v); deckN = 60; renderDeck(); };
  $('#dkFilter').onchange = e => choose(e.target.value);
  cm.wireBar(body(), lang, () => { deckN = 60; renderDeck(); });
  $('#dkMeta')?.addEventListener('click', () => cm.edit('deck', f, lang, renderDeck, { name: decks.nameOf(f) }));
  $('#dkNew').onclick = async () => { const id = decks.add(lang, await cm.askName('📇 Thư mục thẻ mới', { lang, level: 'top' })); if (id) choose(id); };
  $('#dkSub')?.addEventListener('click', async () => { const id = decks.add(lang, await cm.askName('🔖 Nhóm con trong “' + decks.nameOf(f) + '”', { lang, level: 'sub' }), f); if (id) choose(id); });
  $('#dkRen')?.addEventListener('click', () => { const n = prompt('Tên mới:', decks.list(lang).find(d => d.id === f)?.n || ''); if (n) { decks.rename(f, n); renderDeck(); } });
  $('#dkDrop')?.addEventListener('click', async () => { if (await ask('Xóa thư mục này? Thẻ bên trong không bị xóa, chỉ trở về “Chưa xếp thư mục”.')) { decks.remove(f); choose('*'); } });
  $$('[data-move]', body()).forEach(s => s.onchange = () => { store.put('cards', s.dataset.move, { deck: s.value }); renderDeck(); toast('Đã chuyển thư mục'); });
  // ----- chọn nhiều thẻ -----
  const pkN = () => { const n = $('#dkPkN'); if (n) n.textContent = dkSel.size; };
  const keepY = () => { // giữ vị trí cuộn của khung đang cuộn (trong app là .view, không phải cả trang)
    let s = body(); while (s && s !== document.body && !(s.scrollHeight > s.clientHeight && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
    if (!s || s === document.body) s = document.scrollingElement; const y = s.scrollTop; renderDeck(); s.scrollTop = y;
  };
  for (const id of [...dkSel]) if (!all.some(c => c.id === id)) dkSel.delete(id); // thẻ đã xóa / không còn trong bộ lọc
  $('#dkPick').onclick = () => { dkPick = !dkPick; dkSel.clear(); keepY(); };
  $('#dkOut')?.addEventListener('click', () => { dkOut = !dkOut; dkSel.clear(); deckN = 60; renderDeck(); });
  $('#dkPkAll')?.addEventListener('click', () => { all.forEach(c => dkSel.add(c.id)); keepY(); });
  $('#dkPkNone')?.addEventListener('click', () => { dkSel.clear(); keepY(); });
  $('#dkPkTo')?.addEventListener('change', async e => { if (e.target.value !== '__new') return; const id = decks.add(lang, await cm.askName('📇 Thư mục thẻ mới', { lang, level: 'top' })); e.target.innerHTML = decks.options(lang, id || '', { create: true, none: 'Chưa xếp thư mục' }); });
  $('#dkPkMove')?.addEventListener('click', () => {
    if (!dkSel.size) { toast('Hãy tích chọn ít nhất một thẻ'); return; }
    let to = $('#dkPkTo').value; if (to === '__new') to = '';
    undoable(`Đã chuyển ${dkSel.size} thẻ vào ${to ? '“' + decks.nameOf(to) + '”' : '“Chưa xếp thư mục”'}`, () => dkSel.forEach(id => store.put('cards', id, { deck: to })), () => { renderDeck(); updateBadge(); }); dkSel.clear(); keepY();
  });
  $('#dkPkDel')?.addEventListener('click', async () => {
    if (!dkSel.size) { toast('Hãy tích chọn ít nhất một thẻ'); return; }
    if (!await ask(`Xóa ${dkSel.size} thẻ đã chọn? (vào Thùng rác, giữ 30 ngày)`)) return;
    const n = dkSel.size; undoable(`Đã xóa ${n} thẻ (vào Thùng rác)`, () => dkSel.forEach(id => cards.remove(id)), () => { renderDeck(); updateBadge(); }); dkSel.clear(); keepY(); updateBadge();
  });
  $('.dkcards', body())?.addEventListener('click', e => {
    if (!dkPick || e.target.closest('select,[data-del],button')) return;
    const card = e.target.closest('[data-cid]'); if (!card) return;
    const id = card.dataset.cid, on = !dkSel.has(id); on ? dkSel.add(id) : dkSel.delete(id);
    card.classList.toggle('on', on); const ck = card.querySelector('.vc-ck'); if (ck) ck.checked = on; pkN();
    if (e.target.matches('.vc-ck')) e.preventDefault(), setTimeout(() => { ck.checked = on; });
  });
  $('#dkAdd').onclick = () => { $('#dkForm').hidden = false; $('#dkFront').focus(); };
  $('#dkCancel').onclick = () => { $('#dkForm').hidden = true; };
  $('#dkSave').onclick = () => {
    const front = $('#dkFront').value.trim();
    if (!front) { toast('Hãy nhập mặt trước của thẻ'); return; }
    addCards(lang, [{ front, back: [$('#dkPron').value.trim(), $('#dkMean').value.trim()], deck: $('#dkDeck').value }]).then(r => { // đã có thẻ cùng chữ: hỏi trước, không tạo thêm
      if (r.cancel) return; toast(r.added ? 'Đã thêm thẻ' : r.changed ? 'Đã cập nhật thẻ cũ' : `“${front}” đã có trong Sổ thẻ, không thêm`, 3000); renderDeck(); updateBadge();
    });
  };
  $$('[data-del]', body()).forEach(b => b.onclick = () => { undoable('Đã xóa 1 thẻ (vào Thùng rác)', () => cards.remove(b.dataset.del), () => { renderDeck(); updateBadge(); }); renderDeck(); updateBadge(); });
}

// vẽ lại do dữ liệu đổi ngầm: đang gõ thẻ mới hay câu trả lời thì đợi, kẻo tắt bàn phím
const drawLive = () => { if (document.body.dataset.view === 'review' && (tab === 'deck' || tab === 'study' || tab === 'mine')) render(); };
const deckLive = () => { if (document.body.dataset.view === 'review' && tab === 'deck') renderDeck(); };
export function init() {
  writing.init();
  $('#rvTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.t); });
  $('#rvMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.md); });
  // JETLAG mở bằng nút ở thanh đầu trang (nhóm riêng "jet", không có nút nhóm); bấm mục “Ôn tập” thì về lại phần ôn
  // đang ở Ôn tập thì bấm hộ nút ẩn trong #rvTabs, để nút Back nhớ được tab trước đó (main.js)
  $('#btnJet').onclick = () => (document.body.dataset.view === 'review' ? $('#rvTabs [data-t="jetlag"]').click() : goTo('jetlag'));
  $('#nav [data-view="review"]').addEventListener('click', () => { if (tab === 'jetlag') setTab(lastInGroup.on || 'cards'); });
  $('#rvGroups').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    setTab(lastInGroup[b.dataset.gr] || $$('#rvTabs button').find(x => x.dataset.g === b.dataset.gr && !x.dataset.alias).dataset.t);
  });
  paintTabs();
  document.addEventListener('review-tab', e => setTab(e.detail));
  $('#ttsRate').value = String(prefs.ttsRate || 0.9);
  $('#ttsRate').onchange = e => { prefs.ttsRate = parseFloat(e.target.value) || 0.9; savePrefs(); };
  bus.on('prefs', () => { $('#ttsRate').value = String(prefs.ttsRate || 0.9); whenNotTyping(drawLive); });
  bus.on('show', v => { deckN = 60; if (v === 'review') { render(); quiz.warm(); } else updateBadge(); });
  bus.on('lang', () => { session = null; mistakeui.reset(); qsaveui.reset(); vocab.reset(); if (document.body.dataset.view === 'review') render(); updateBadge(); });
  bus.on('store', c => { if (c === 'cards' || c === 'items' || c === 'prefs' || c === '*') { updateBadge(); whenNotTyping(deckLive); } });
  updateBadge();
}
// mở thẳng một tab của Ôn tập (dùng ở màn Khóa học)
export function goTo(t) { tab = t; bus.emit('nav', 'review'); paintTabs(); render(); }
export function openDeck(id) { try { localStorage.setItem(filterKey(), id || '*'); } catch { /* bỏ qua */ } dkOut = false; goTo('deck'); }
export function openBank(cat = '', group = '') { vocab.focus(cat, group); goTo('vocab'); }
export async function openWords(level = '*', chapter = '*') { (await import('./hwwords.js')).focus(getLang(), level, chapter); writing.showWords(); goTo('write'); }
