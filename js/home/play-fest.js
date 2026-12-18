import { g, OX, OY, use, org, P, INK, hex, shade, px, poly, line, loop, face, box, onL, onR, floorRect, oval, ell, cyl, ball, leaf, DIRS, rosette, star, crop3, tree3, BREEDS, PW, petCv, petG, rgb, FACES, petRender, petParts, petBlit, pet3, makePet, petStep, petPhase, petDraw, Bx, fy, fx, flat, legs, sparkle, table, chair, sofa, cabinet, shelves, pot, lampFloor, frame, rug, bed, plant, teddy, star5, scene2, catFace, family, LIVING, BEDROOM, SHOWCASE, KITCHEN_DECO, GARDEN_DECO, TOOLSET, bottle, bag, carton, tub, tray, fish, shrimp, egg, INGR, BITS, steamUp, bowl, plate, glass, rice, pizza, pie, DISHES, FRUITS, PLANTS, GIFTS, person, lame, PH, AX, AY } from './art.js';
// 11 lễ hội: mỗi lễ một trò. onEnd(mốc 0..3, điểm). Sinh từ home-mau/choi-thu-le-hoi.html.
export const FEST_COUNT = 11;
export function mount({ cv, say, extra, which, onEnd, learn = {} }) {

const W = 360, H = 440;
let S, over = null;
const tell = s => { say.textContent = s; };
const POT_HINTS = {
  zh: ['我想吃又甜又凉、有草莓的。不要肉。', '请来一道辣的，要有牛肉和蘑菇。', '我爱吃鱼。要酸的，再带点辣。', '简单的早餐：鸡蛋、西红柿和米饭。', '不要肉，也不要鱼。豆腐、蘑菇和西红柿。', '一碗热乎乎的甜粥：大米、牛奶和蜂蜜。', '要清新又酸！柠檬、蜂蜜和草莓。'],
  ja: ['冷たくて甘い、いちごのものがいい。肉はなしで。', '牛肉ときのこの辛い料理をください。', '魚が大好き。すっぱくて少し辛くしてね。', '簡単な朝ごはん：卵、トマト、ご飯。', '肉も魚もなし。豆腐、きのこ、トマトで。', '温かくて甘いおかゆ：お米、牛乳、はちみつ。', 'さっぱり、すっぱく！レモン、はちみつ、いちご。'],
  ko: ['딸기가 든 달고 시원한 걸 원해요. 고기는 빼고요.', '소고기와 버섯이 든 매운 요리 주세요.', '생선을 좋아해요. 새콤하고 조금 맵게 해 주세요.', '간단한 아침: 계란, 토마토, 밥.', '고기도 생선도 빼고요. 두부, 버섯, 토마토.', '따뜻하고 달콤한 죽: 쌀, 우유, 꿀.', '상큼하고 새콤하게! 레몬, 꿀, 딸기.'],
};
// ngắt dòng: chữ Trung, Nhật ngắt theo ký tự, tiếng khác ngắt theo từ
const wrap = (s, max = 40) => { const parts = /[\u3040-\u30ff\u3400-\u9fff]/.test(s) ? [...s] : s.split(/(?<= )/), rows = ['']; const w = t => [...t].reduce((n, c) => n + (c > '\u2e80' ? 2 : 1), 0); for (const p of parts) { if (rows[rows.length - 1] && w(rows[rows.length - 1] + p) > max && !/^[。、，！？：]/.test(p)) rows.push(p); else rows[rows.length - 1] += p; } return rows.map(r => r.trim()); };
const R = n => Math.floor(Math.random() * n), pickOne = l => l[R(l.length)];
const mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const txt = (s, x, y, size = 12, c = '#241f33', al = 'center') => { g.font = `bold ${size}px monospace`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); };
const dot = (x, y, r, c) => { ell(x, y, r + 1, r + 1, INK); ell(x, y, r, r, c); };
const card = (x, y, w, h, fill = '#fff4dc', edge = INK) => { px(x, y, w, h, edge); px(x + 3, y + 3, w - 6, h - 6, fill); };
const inBox = (x, y, bx, by, w, h) => x >= bx && x < bx + w && y >= by && y < by + h;
const hud = (a, b) => { card(8, 8, 130, 24); txt(a, 73, 25, 12); card(222, 8, 130, 24); txt(b, 287, 25, 12); };
const secs = t => `còn ${Math.max(0, Math.ceil(t / 20))}s`;
const lameAt = (x, y, k = 1.6, yaw = .8) => { g.setTransform(k, 0, 0, k, x, y); org(0, 0); lame(0, 0, yaw); g.setTransform(1, 0, 0, 1, 0, 0); };
const bg = (top, bottom, split = 300) => { px(0, 0, W, split, top); px(0, split, W, H - split, bottom); };
const ZR = [[.18, '#d8483a'], [.11, '#f09a30'], [.05, '#3faa55']];
const zs = d => { d = Math.abs(d); return d <= .05 ? 1 : d <= .11 ? .75 : d <= .18 ? .45 : 0; };

// score: điểm; marks: [đồng, bạc, vàng]; low = càng ít càng tốt
function end(score, note, lost) {
  if (over) return;
  const G = F[which], m = G.marks;
  const rank = lost ? 0 : G.low ? (score <= m[2] ? 3 : score <= m[1] ? 2 : score <= m[0] ? 1 : 0) : score >= m[2] ? 3 : score >= m[1] ? 2 : score >= m[0] ? 1 : 0;
  over = { score, rank, note };
  extra.replaceChildren();
  setTimeout(() => onEnd(rank, score), 0);
  tell(rank === 0 ? 'Chưa tới mốc nào. Thua không mất gì, chơi lại nhé.' : rank === 1 ? 'Mốc Đồng!' : rank === 2 ? 'Mốc Bạc: được quà kỷ niệm!' : 'Mốc Vàng: quà phát sáng!');
}
const choose = list => extra.replaceChildren(...list.map(([label, fn]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { fn(); draw(); }; return b; }));

const CANDY = [['đỏ', '#e8404a'], ['vàng', '#ffd04a'], ['xanh', '#4aa8e8']];
const F = [
{ name: 'Mưa Kẹo', marks: [20, 35, 50], help: 'Kéo giỏ hứng đúng màu kẹo trong đơn. Đá làm rơi 3 kẹo.',
  init: () => ({ x: 180, to: 180, t: 1200, n: 0, want: 0, items: [], c: 0 }),
  down(x) { S.to = x; }, move(x) { S.to = x; },
  tick() {
    S.t--; S.c++; const speed = Math.max(9, 18 - S.n * .15); S.x += lim(S.to - S.x, -speed, speed);
    if (S.c % 200 === 0) S.want = (S.want + 1 + R(2)) % 3;
    if (S.c % 5 === 0) { const r = Math.random(); S.items.push({ x: 24 + R(312), y: 40, k: r < .14 ? 'da' : r < .22 ? 'gia' : r < .74 ? S.want : R(3), v: 4 + Math.random() * 2 }); }
    for (const i of S.items) { i.y += i.v; if (!i.done && i.y > 342 && i.y < 366 && Math.abs(i.x - S.x) < 40) { i.done = true; if (i.k === 'da') { S.n = Math.max(0, S.n - 3); tell('Trúng đá! Rơi 3 kẹo.'); } else if (i.k === 'gia') { S.n = Math.max(0, S.n - 1); tell('Kẹo giả!'); } else if (i.k === S.want) S.n++; else tell('Sai màu rồi.'); } }
    S.items = S.items.filter(i => !i.done && i.y < 420);
    if (S.t <= 0) end(S.n, `${S.n} kẹo đúng đơn`);
  },
  draw() {
    bg('#bfe0ff', '#86bc62', 380); for (const [x, y] of [[60, 56], [200, 44], [310, 62]]) { ell(x, y, 34, 14, '#ffffff'); ell(x + 18, y - 6, 22, 12, '#ffffff'); }
    for (const i of S.items) { if (i.k === 'da') { dot(i.x, i.y, 10, '#8a8a98'); px(i.x - 4, i.y - 4, 4, 3, '#b8b8c4'); } else { const c = i.k === 'gia' ? '#b8a0c0' : CANDY[i.k][1]; dot(i.x, i.y, 8, c); poly([[i.x - 8, i.y], [i.x - 15, i.y - 6], [i.x - 15, i.y + 6]], c); poly([[i.x + 8, i.y], [i.x + 15, i.y - 6], [i.x + 15, i.y + 6]], c); if (i.k === 'gia') txt('?', i.x, i.y + 4, 11); } }
    lameAt(S.x, 404, 1); card(S.x - 32, 346, 64, 26, '#c98a52'); for (let i = 0; i < Math.min(14, S.n / 3); i++) dot(S.x - 24 + (i % 7) * 8, 344 - (i > 6 ? 6 : 0), 4, CANDY[i % 3][1]);
    hud(`${S.n} kẹo`, secs(S.t)); card(130, 40, 100, 24, CANDY[S.want][1]); txt(`Đơn: ${CANDY[S.want][0]}`, 180, 57, 13);
  } },
{ name: 'Mọi Thứ Khổng Lồ', marks: [20, 35, 50], help: 'Chạm bên trái hoặc phải để bám lá xanh. Lá héo thì tuột. Đừng chần chừ.',
  init: () => { const L = () => R(2); return { rows: Array.from({ length: 8 }, L), n: 0, falls: 0, t: 0, side: 0, slip: 0 }; },
  limit() { return Math.max(18, 50 - S.n * .6); },
  step(side) { if (side === S.rows[0]) { S.n++; S.side = side; S.rows.shift(); S.rows.push(R(2)); } else { S.falls++; S.n = Math.max(0, S.n - 3); S.slip = 10; tell(`Tuột rồi! Còn ${3 - S.falls} lần.`); if (S.falls >= 3) end(S.best, `cao ${S.best} lá`); } S.best = Math.max(S.best || 0, S.n); S.t = 0; if (S.best >= 60) end(S.best, 'lên tới ngọn: 60 lá'); },
  down(x) { this.step(x < 180 ? 0 : 1); },
  tick() { if (S.slip) S.slip--; if (S.n && ++S.t > this.limit()) { tell('Gió lắc mạnh!'); this.step(1 - S.rows[0]); } },
  draw() {
    bg('#bfe0ff', '#86bc62', 408); const sway = Math.sin(performance.now() / 500) * Math.min(8, S.n / 4);
    px(168 + sway, 0, 24, 410, '#4a8a3a'); px(172 + sway, 0, 6, 410, '#6ab04a');
    for (let i = 0; i < 6; i++) { const y = 300 - i * 52; for (const s of [0, 1]) { const x = 180 + sway + (s ? 62 : -62), good = S.rows[i] === s; line([180 + sway, y], [x, y], '#4a8a3a'); ell(x, y, 42, 15, INK); ell(x, y, 40, 13, good ? '#7ac85a' : '#b8864a'); line([x - 30, y], [x + 30, y], good ? '#4a8a3a' : '#6a4424'); if (!good) for (const d of [-16, 4, 20]) px(x + d, y - 6, 4, 3, '#6a4424'); } }
    lameAt(180 + sway + (S.side ? 56 : -56), 368 + S.slip * 3, 1.3, S.side ? 2.2 : .8);
    hud(`${S.n} lá`, `tuột ${S.falls}/3`); if (S.n) { px(90, 416, 180, 10, INK); px(92, 418, 176 * lim(1 - S.t / this.limit(), 0, 1), 6, '#ff9a3a'); }
  } },
{ name: 'Chợ Ma Dễ Thương', marks: [2, 4, 5], help: 'Trả giá bằng kẹo để đổi đèn lồng. Trả rẻ quá ma khóc bỏ đi, trả hớ thì hết kẹo.',
  init: () => { const ghosts = mix([['rụt rè', 6, 8], ['tham ăn', 11, 14], ['hiền', 7, 10], ['khó tính', 10, 13], ['ngơ ngác', 8, 12]]).map(([mood, a, b]) => ({ mood, a, b, min: a + R(b - a + 1) })); return { ghosts, i: 0, tries: 3, got: 0, offer: 8, candy: ghosts.reduce((s, q) => s + q.min, 0) + 7, msg: 'Ơ… đèn này em không biết giá…', cry: false, wait: 0, drag: false }; },
  set(x) { S.offer = lim(Math.round(3 + (x - 60) / 240 * 15), 3, 18); },
  down(x, y) { if (S.wait) return; if (y > 310 && y < 350) { S.drag = true; this.set(x); } else if (inBox(x, y, 120, 356, 120, 32)) this.offer(); else if (inBox(x, y, 130, 394, 100, 26)) { S.msg = 'Thôi để lần khác ạ.'; S.wait = 24; } },
  offer() {
    const q = S.ghosts[S.i];
    if (S.offer > S.candy) return tell('Không đủ kẹo.');
    if (S.offer >= q.min) { S.got++; S.candy -= S.offer; S.msg = S.offer > q.min + 2 ? 'Oa, nhiều kẹo quá!' : 'Dạ đổi ạ!'; S.wait = 24; }
    else if (S.offer < q.min - 3) { S.cry = true; S.msg = 'Huhu… rẻ quá…'; S.wait = 30; }
    else if (--S.tries === 0) { S.msg = 'Em đi đây ạ.'; S.wait = 24; } else S.msg = q.min - S.offer === 1 ? 'Thêm xíu nữa thôi…' : 'Hơi ít ạ…';
  },
  move(x) { if (S.drag) this.set(x); }, up() { S.drag = false; },
  tick() { if (S.wait && !--S.wait) { S.i++; S.tries = 3; S.cry = false; S.msg = 'Ơ… đèn này em không biết giá…'; if (S.i >= 5) end(S.got, `đổi được ${S.got} đèn`); else if (S.candy < 3) end(S.got, `hết kẹo, được ${S.got} đèn`); } },
  draw() {
    bg('#2a2448', '#4a3a58', 300); for (let i = 0; i < 24; i++) px((i * 83) % 360, 40 + (i * 47) % 120, 2, 2, '#fff4c0');
    for (let i = 0; i < 6; i++) { line([i * 72, 44], [i * 72 + 72, 60], '#8a7aa8'); dot(i * 72 + 36, 60, 9, i % 2 ? '#ff9a3a' : '#ff6a8a'); }
    const q = S.ghosts[Math.min(4, S.i)], bob = Math.sin(performance.now() / 300) * 4, x = 180, y = 190 + bob;
    ell(x, y - 20, 42, 44, '#e8f0ff'); px(x - 42, y - 20, 84, 56, '#e8f0ff'); for (let i = 0; i < 4; i++) ell(x - 31 + i * 21, y + 36, 11, 9, '#e8f0ff');
    for (const d of [-15, 15]) { ell(x + d, y - 22, 6, S.cry ? 3 : 8, INK); if (S.cry) for (let k = 0; k < 3; k++) px(x + d - 2, y - 14 + k * 12, 4, 7, '#5ab8ff'); else px(x + d - 1, y - 27, 3, 3, '#fff'); }
    ell(x, y + 2, S.cry ? 9 : 6, S.cry ? 6 : 4, '#8a4a6a');
    card(50, 66, 260, 30); txt(S.msg, 180, 86, 12); card(102, 246, 156, 22); txt(`Ma ${q.mood}: khoảng ${q.a}–${q.b}`, 180, 261, 11);
    hud(`${S.candy} kẹo`, `đèn ${S.got} · ma ${Math.min(5, S.i + 1)}/5`);
    px(60, 328, 240, 8, INK); dot(60 + (S.offer - 3) / 15 * 240, 332, 11, '#ff9a3a'); txt(`Trả ${S.offer} kẹo`, 180, 316, 13, '#fff');
    card(120, 356, 120, 32, '#ffd04a'); txt('Đổi đèn', 180, 377, 13); card(130, 394, 100, 26, '#d8d0ea'); txt('Bỏ qua', 180, 412, 12);
    txt(`còn ${S.tries} lần trả`, 318, 377, 10, '#fff');
  } },
{ name: 'Mèo Làm Chủ Nhà', marks: [4, 6, 8], help: 'Nhìn mèo chỉ đồ, rồi chạm lại đúng thứ tự. Mèo có thể đổi ý!',
  items: [['Cá khô', '#c8a060'], ['Gối', '#ff9ab8'], ['Cuộn len', '#e8404a'], ['Sữa', '#f4f8ff'], ['Chuông', '#ffd04a'], ['Hộp', '#b07840']],
  init: () => ({ len: 3, best: 0, lives: 2, seq: [], i: 0, show: 0, swap: null }),
  round() { S.seq = Array.from({ length: S.len }, () => R(6)); S.i = 0; S.show = 0; S.swap = null; if (S.len >= 4 && Math.random() < .5) { const at = R(S.len), now = (S.seq[at] + 1 + R(5)) % 6; S.swap = { at, now }; } S.playing = true; tell('Mèo đang ra lệnh…'); },
  total() { return S.seq.length * 14 + (S.swap ? 30 : 0); },
  down(x, y) {
    if (S.playing) return; const k = [0, 1, 2, 3, 4, 5].find(k => inBox(x, y, 16 + (k % 3) * 112, 270 + (k >= 3 ? 78 : 0), 104, 70)); if (k == null) return; S.flash = k; S.ft = 6;
    if (k === S.seq[S.i]) { if (++S.i === S.seq.length) { S.best = S.len; S.len++; if (S.best >= 10) return end(S.best, `chuỗi ${S.best} lệnh`); tell('Mèo hài lòng. Lệnh dài hơn nè.'); S.seq = []; S.wait = 16; } }
    else { if (--S.lives < 0) return end(S.best, `chuỗi dài nhất ${S.best} lệnh`); tell(`Sai! Mèo cho thêm ${S.lives + 1} cơ hội.`); S.seq = []; S.wait = 20; }
  },
  tick() { if (S.ft) S.ft--; if (!S.seq.length) { if (!S.wait || !--S.wait) this.round(); return; } if (S.playing && ++S.show > this.total()) { S.playing = false; if (S.swap) S.seq[S.swap.at] = S.swap.now; tell('Đến lượt bạn.'); } },
  draw() {
    bg('#f4d8a8', '#c99a6a', 250); const step = Math.floor(S.show / 14), on = S.show % 14 < 10;
    let lit = null, note = '';
    if (S.playing) { if (step < S.seq.length && on) { lit = S.seq[step]; note = `lệnh ${step + 1}: ${this.items[lit][0]}`; } else if (S.swap && step >= S.seq.length) { lit = S.swap.now; note = `À đổi ý! Lệnh ${S.swap.at + 1} là ${this.items[lit][0]}`; } }
    card(120, 176, 120, 60, '#c8324a'); g.setTransform(1, 0, 0, 1, 180, 205); org(0, 0); pet3('muop', 0, 0, 1.7, false, 2); g.setTransform(1, 0, 0, 1, 0, 0); px(166, 96, 28, 8, '#ffd04a'); for (const d of [0, 11, 22]) poly([[166 + d, 96], [169 + d, 84], [172 + d, 96]], '#ffd04a');
    if (note) { card(40, 46, 280, 30); txt(note, 180, 66, 12); }
    this.items.forEach(([n, c], k) => { const x = 16 + (k % 3) * 112, y = 270 + (k >= 3 ? 78 : 0), hi = lit === k || (S.ft && S.flash === k); card(x, y, 104, 70, hi ? '#ffe070' : '#fff4dc', hi ? '#e85a3a' : INK); dot(x + 52, y + 28, 15, c); txt(n, x + 52, y + 60, 11); });
    hud(`chuỗi ${S.best}`, `cơ hội ${S.lives + 1}`);
  } },
{ name: 'Nhà Bay Theo Bóng', marks: [8, 15, 22], help: 'Giữ để thổi bóng cho nhà bay lên, thả để xì xuống. Hứng mây trắng, tránh chim và mây giông.',
  init: () => ({ y: 220, v: 0, hold: false, t: 1200, n: 0, c: 0, items: [], hurt: 0 }),
  down() { S.hold = true; }, up() { S.hold = false; },
  tick() {
    S.t--; S.c++; if (S.hurt) S.hurt--; S.v = lim(S.v + (S.hold ? -.5 : .4), -5, 5); S.y += S.v; if (S.y < 90 || S.y > 370) { S.y = lim(S.y, 90, 370); S.v = 0; }
    if (S.c % 26 === 0) S.items.push({ x: 390, y: 70 + R(300), k: 'may' });
    if (S.c % 55 === 0) S.items.push({ x: 390, y: 80 + R(290), k: Math.random() < .5 ? 'chim' : 'giong' });
    for (const i of S.items) { i.x -= i.k === 'chim' ? 6 : 4; if (!i.done && Math.abs(i.x - 90) < 30 && Math.abs(i.y - S.y) < 40) { if (i.k === 'may') { S.n++; i.done = true; } else if (!S.hurt) { S.n = Math.max(0, S.n - 2); S.hurt = 20; i.done = true; tell(i.k === 'chim' ? 'Chim chọc bóng!' : 'Sét đánh!'); } } }
    S.items = S.items.filter(i => !i.done && i.x > -40);
    if (S.t <= 0) end(S.n, `${S.n} đám mây`);
  },
  draw() {
    bg('#9ad0ff', '#86bc62', 420);
    for (const i of S.items) { if (i.k === 'chim') { ell(i.x, i.y, 11, 7, '#3a3448'); poly([[i.x - 2, i.y], [i.x + 6, i.y - 12], [i.x + 8, i.y]], '#3a3448'); poly([[i.x - 11, i.y], [i.x - 18, i.y + 2], [i.x - 11, i.y + 4]], '#ffb030'); } else { const c = i.k === 'may' ? '#ffffff' : '#6a6a80'; ell(i.x, i.y, 18, 10, c); ell(i.x + 10, i.y - 6, 11, 9, c); ell(i.x - 9, i.y - 4, 10, 8, c); if (i.k === 'giong') poly([[i.x, i.y + 8], [i.x - 6, i.y + 22], [i.x + 1, i.y + 18], [i.x - 2, i.y + 30], [i.x + 8, i.y + 13], [i.x + 1, i.y + 16]], '#ffe040'); } }
    if (!(S.hurt % 4 > 1)) { const y = S.y; [['#ff5a7a', -20, -52], ['#ffd04a', 2, -62], ['#4ac878', 22, -50]].forEach(([c, dx, dy]) => { line([90, y - 16], [90 + dx, y + dy + 14], '#6a5a4a'); ell(90 + dx, y + dy, 14, S.hold ? 19 : 15, c); }); px(66, y - 6, 48, 36, '#f4e8d2'); poly([[60, y - 6], [90, y - 26], [120, y - 6]], '#d8584a'); px(84, y + 10, 13, 20, '#8a5a38'); px(70, y + 4, 10, 10, '#7ac8ff'); px(100, y + 4, 10, 10, '#7ac8ff'); }
    hud(`${S.n} mây`, secs(S.t));
  } },
{ name: 'Rau Bỏ Trốn', marks: [4, 6, 8], help: 'Chạm ô trống để đặt rào. Đặt 2 rào thì rau bước 1 ô. Vây kín là bắt được, rau ra tới mép là thoát.',
  kinds: [['Cà rốt', '#ff9a3a', 2], ['Cà chua', '#e8404a', 2], ['Bí ngô', '#ffb030', 3], ['Cải', '#6ab84a', 2]],
  init: () => ({ n: 0, i: -1, wait: 1 }),
  setup() {
    S.i++; if (S.i >= 8) return end(S.n, `bắt ${S.n}/8 rau`);
    S.kind = this.kinds[S.i % 4]; S.moves = 20; S.used = 0; S.v = [4, 4]; S.f = new Set();
    while (S.f.size < 9) { const x = R(9), y = R(9); if (Math.abs(x - 4) + Math.abs(y - 4) > 1) S.f.add(y * 9 + x); }
    tell(`${S.kind[0]} đang trốn. ${S.kind[2] === 3 ? 'Bí chậm: 3 rào mới bước.' : S.i % 4 === 1 ? 'Cà chua hay chạy lung tung.' : ''}`);
  },
  path() {
    const start = S.v[1] * 9 + S.v[0], from = new Map([[start, -1]]), q = [start];
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % 9, y = c / 9 | 0; if (x === 0 || y === 0 || x === 8 || y === 8) { let k = c; while (from.get(k) !== start && from.get(k) !== -1) k = from.get(k); return k; } for (const [dx, dy] of mix([[1, 0], [-1, 0], [0, 1], [0, -1]])) { const n = (y + dy) * 9 + x + dx; if (!from.has(n) && !S.f.has(n)) { from.set(n, c); q.push(n); } } }
    return null;
  },
  down(x, y) {
    if (S.wait) return; const cx = Math.floor((x - 18) / 36), cy = Math.floor((y - 70) / 36), c = cy * 9 + cx;
    if (cx < 0 || cx > 8 || cy < 0 || cy > 8 || S.f.has(c) || (cx === S.v[0] && cy === S.v[1])) return;
    S.f.add(c); S.moves--; S.used++;
    let next = this.path();
    if (next == null) { S.n++; S.wait = 16; tell('Bắt được rồi! Rau về ô.'); return; }
    if (S.used % S.kind[2] === 0) {
      if (S.kind[0] === 'Cà chua' && Math.random() < .35) { const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [S.v[0] + a, S.v[1] + b]).filter(([a, b]) => !S.f.has(b * 9 + a)); const p = pickOne(free); next = p[1] * 9 + p[0]; }
      S.v = [next % 9, next / 9 | 0];
      if (S.v.some(k => k === 0 || k === 8)) { S.wait = 16; tell('Rau chạy thoát mất!'); return; }
    }
    if (!S.moves) { S.wait = 16; tell('Hết lượt đặt rào.'); }
  },
  tick() { if (S.wait && !--S.wait) this.setup(); },
  draw() {
    bg('#86bc62', '#86bc62'); if (!S.f) return;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const sx = 18 + x * 36, sy = 70 + y * 36, edge = x % 8 === 0 || y % 8 === 0; px(sx + 1, sy + 1, 34, 34, edge ? '#d8c088' : '#8a5a38'); px(sx + 1, sy + 1, 34, 4, edge ? '#e8d4a0' : '#a06c46'); if (S.f.has(y * 9 + x)) { for (const d of [5, 15, 25]) { px(sx + d, sy + 6, 6, 26, INK); px(sx + d + 1, sy + 7, 4, 24, '#f4e8d2'); } px(sx + 3, sy + 14, 30, 4, '#f4e8d2'); } }
    const [vx, vy] = S.v, x = 36 + vx * 36, y = 90 + vy * 36 + (S.wait ? 0 : Math.sin(performance.now() / 150) * 2);
    dot(x, y, 12, S.kind[1]); px(x - 3, y - 17, 6, 7, '#3a8a3a'); px(x - 6, y - 3, 3, 4, INK); px(x + 3, y - 3, 3, 4, INK); px(x - 7, y + 12, 4, 5, INK); px(x + 3, y + 12, 4, 5, INK);
    hud(`bắt ${S.n}/8`, `còn ${S.moves} rào`); card(140, 8, 80, 24); txt(S.kind[0], 180, 25, 12);
    txt(`còn ${S.kind[2] - S.used % S.kind[2]} rào nữa rau bước`, 180, 420, 12, '#fff');
  } },
{ name: 'Rồng Con Ở Nhờ', marks: [1, 2, 3], help: 'Giữ để thêm lửa, thả để bớt. Giữ kim ở vạch xanh tới khi bánh chín. Coi chừng rồng hắt xì!',
  init: () => ({ i: 0, good: 0, heat: .3, hold: false, t: 0, sum: 0, rest: 30, sneeze: 0 }),
  down() { S.hold = true; }, up() { S.hold = false; },
  tick() {
    if (S.rest) { if (!--S.rest) { S.t = 0; S.sum = 0; S.heat = .3; } return; }
    const v = .016 + S.i * .004; S.heat = lim(S.heat + (S.hold ? v : -v), 0, 1); if (S.sneeze) S.sneeze--;
    if (Math.random() < .012 + S.i * .006 && !S.sneeze && S.t > 30) { S.sneeze = 16; S.heat = lim(S.heat + (Math.random() < .5 ? .22 : -.22), 0, 1); tell('Hắt xì!'); }
    S.sum += zs((S.heat - .65) * .75);
    if (++S.t >= 160) { const q = S.sum / 160; if (q >= .75) { S.good++; tell('Mẻ này đạt xanh!'); } else tell('Mẻ này chưa ngon.'); S.i++; S.rest = 30; if (S.i >= 3) end(S.good, `${S.good}/3 mẻ đạt`); }
  },
  draw() {
    bg('#f4e4c8', '#c99a6a', 280); px(40, 110, 190, 180, INK); px(44, 114, 182, 172, '#c87a4a'); px(62, 138, 146, 92, INK); px(66, 142, 138, 84, '#3a2418');
    ell(135, 200, 44, 18, '#f0c878'); ell(135, 196, 34, 12, shade('#f0c878', S.t / 480 - .1));
    for (let i = -3; i <= 3; i++) { const h = (6 + 30 * S.heat) * (1 - Math.abs(i) / 5); poly([[135 + i * 18 - 7, 278], [135 + i * 18, 278 - h - Math.random() * 4], [135 + i * 18 + 7, 278]], '#ff8a2a'); }
    const x = 272, y = 240; ell(x, y, 26, 32, '#5ac878'); ell(x - 6, y - 36, 24, 20, '#6ad888'); ell(x - 24, y - 30, 14, 10, '#6ad888'); poly([[x + 2, y - 54], [x + 8, y - 66], [x + 14, y - 50]], '#ffd04a'); poly([[x + 20, y - 14], [x + 46, y - 34], [x + 34, y + 2]], '#3aa860'); px(x - 14, y - 42, 5, S.sneeze ? 2 : 6, INK); ell(x + 2, y + 6, 14, 20, '#f8e8a0'); if (S.sneeze) for (let k = 0; k < 8; k++) dot(x - 44 - R(40), y - 34 + R(26) - 10, 3, '#fff');
    px(322, 70, 24, 164, INK); px(324, 72, 20, 160, '#3a3458'); for (const [r, c] of ZR) { const h = r / .75; px(324, 72 + 160 * (1 - .65 - h), 20, 320 * h, c); } const ny = 72 + 160 * (1 - S.heat); px(316, ny - 3, 34, 7, INK); px(317, ny - 1, 32, 3, '#fff');
    hud(`mẻ ${Math.min(3, S.i + 1)}/3`, `đạt ${S.good}`); px(60, 322, 240, 14, INK); px(62, 324, 236 * (S.rest ? 0 : S.t / 160), 10, '#5ac8ff'); txt(S.rest ? 'Chuẩn bị…' : 'bánh đang chín', 180, 358, 12);
  } },
{ name: 'Đại Chiến Nồi Chảo', marks: [1, 2, 3], help: 'Đọc khẩu vị giám khảo (tiếng Anh), chọn 3 nguyên liệu. Jack sẽ tráo ô để phá!',
  list: [['Cà chua', '#e8404a'], ['Trứng', '#ffe070'], ['Sữa', '#f4f8ff'], ['Dâu', '#ff5a7a'], ['Cá', '#8ab0c8'], ['Ớt', '#d8202a'], ['Nấm', '#c8a080'], ['Mật ong', '#f0a820'], ['Gạo', '#fff8e8'], ['Thịt bò', '#a84838'], ['Chanh', '#d8e040'], ['Đậu phụ', '#fff0c8']],
  hints: [['I want something sweet and cold with strawberries. No meat.', 'Tôi muốn món ngọt, lạnh, có dâu. Không thịt.', [2, 3, 7]], ['Something spicy with beef and mushrooms, please.', 'Món cay có thịt bò và nấm.', [9, 6, 5]], ['I love fish. Make it sour and a little hot.', 'Tôi thích cá. Chua và hơi cay.', [4, 10, 5]], ['A simple breakfast: eggs, tomatoes and rice.', 'Bữa sáng đơn giản: trứng, cà chua, cơm.', [1, 0, 8]], ['No meat, no fish. Tofu, mushrooms and tomatoes.', 'Không thịt cá. Đậu phụ, nấm, cà chua.', [11, 6, 0]], ['A warm sweet porridge: rice, milk and honey.', 'Cháo ngọt ấm: gạo, sữa, mật ong.', [8, 2, 7]], ['Fresh and sour! Lemon, honey and strawberries.', 'Tươi và chua! Chanh, mật ong, dâu.', [10, 7, 3]]],
  init() { const t = POT_HINTS[learn.lang]; return { qs: mix(t ? this.hints.map((h, k) => [t[k], h[1], h[2]]) : this.hints).slice(0, 3), i: 0, win: 0, order: mix([...this.list.keys()]), sel: [], t: 500, rest: 0, vi: false, swap: 0 }; },
  down(x, y) {
    if (S.rest) return; if (inBox(x, y, 130, 118, 100, 24)) { S.vi = !S.vi; return; }
    const cell = [...S.order.keys()].find(k => inBox(x, y, 12 + (k % 4) * 85, 156 + (k / 4 | 0) * 74, 81, 70)); if (cell == null) return; const id = S.order[cell];
    S.sel = S.sel.includes(id) ? S.sel.filter(a => a !== id) : [...S.sel, id];
    if (S.sel.length === 3) this.judge();
  },
  judge() { const need = S.qs[S.i][2], ok = need.every(a => S.sel.includes(a)); if (ok) S.win++; tell(ok ? 'Giám khảo gật gù: thắng vòng này!' : `Trật rồi. Đúng là: ${need.map(a => this.list[a][0]).join(', ')}.`); S.rest = 50; },
  tick() {
    if (S.rest) { if (!--S.rest) { S.i++; S.sel = []; S.t = 500; S.vi = false; S.order = mix(S.order); if (S.i >= 3) end(S.win, `thắng ${S.win}/3 vòng`); } return; }
    if (S.t % 140 === 70) { const a = R(12), b = (a + 1 + R(11)) % 12; [S.order[a], S.order[b]] = [S.order[b], S.order[a]]; S.swap = 20; tell('Jack tráo hai ô!'); }
    if (S.swap) S.swap--; if (--S.t <= 0) this.judge();
  },
  draw() {
    bg('#f4e4c8', '#c99a6a', 148); const q = S.qs[Math.min(2, S.i)];
    card(10, 40, 340, 72); const rows = wrap(S.vi ? q[1] : q[0]); rows.forEach((r, i) => txt(r, 180, 62 + i * 18, 12));
    card(130, 118, 100, 24, '#d8d0ea'); txt(S.vi ? 'Ẩn nghĩa' : 'Xem nghĩa', 180, 134, 11);
    S.order.forEach((id, k) => { const x = 12 + (k % 4) * 85, y = 156 + (k / 4 | 0) * 74, on = S.sel.includes(id); card(x, y, 81, 70, on ? '#ffe070' : '#fff4dc', on ? '#e85a3a' : INK); dot(x + 40, y + 28, 14, this.list[id][1]); txt(this.list[id][0], x + 40, y + 60, 10); });
    hud(`vòng ${Math.min(3, S.i + 1)}/3 · thắng ${S.win}`, secs(S.t)); txt(`đã chọn ${S.sel.length}/3`, 180, 410, 13);
  } },
{ name: 'Sao Rơi Vào Vườn', marks: [2, 4, 5], help: 'Chạm lần lượt các sao thật để nối thành vòng kín, xong chạm lại sao đầu. Đường không được cắt nhau. Sao nhấp nháy là giả.',
  init: () => ({ i: -1, done: 0, rest: 1 }),
  setup() {
    S.i++; if (S.i >= 5) return end(S.done, `xong ${S.done}/5 hình`);
    const n = 5 + S.i, fake = 1 + (S.i >> 1), pts = [];
    while (pts.length < n + fake) { const p = [40 + R(280), 76 + R(300)]; if (pts.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 46)) pts.push(p); }
    S.pts = pts.map((p, k) => ({ x: p[0], y: p[1], fake: k >= n })); S.n = n; S.path = []; S.closed = false; S.t = 240 + S.i * 30;
  },
  cross(a, b) { const d = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); for (let k = 0; k + 1 < S.path.length; k++) { const c = S.pts[S.path[k]], e = S.pts[S.path[k + 1]]; if (c === a || c === b || e === a || e === b) continue; if (d(a, b, c) !== d(a, b, e) && d(c, e, a) !== d(c, e, b)) return true; } return false; },
  down(x, y) {
    if (S.rest) return; const k = S.pts.findIndex(p => Math.hypot(p.x - x, p.y - y) < 22); if (k < 0) return; const p = S.pts[k];
    if (p.fake) { S.t -= 40; return tell('Sao giả! Mất 2 giây.'); }
    const closing = k === S.path[0] && S.path.length === S.n;
    if (S.path.includes(k) && !closing) { if (k === S.path[S.path.length - 1]) S.path.pop(); return; }
    if (S.path.length && this.cross(S.pts[S.path[S.path.length - 1]], p)) { S.t -= 20; return tell('Đường cắt nhau! Chạm sao cuối để gỡ lại.'); }
    S.path.push(k); if (closing) { S.done++; S.closed = true; S.rest = 24; tell('Chòm sao sáng lên!'); }
  },
  tick() { if (S.rest) { if (!--S.rest) this.setup(); return; } if (--S.t <= 0) { S.rest = 20; tell('Sao tắt mất rồi.'); } },
  draw() {
    bg('#161238', '#2a3a3a', 396); if (!S.pts) return;
    for (let i = 0; i < 40; i++) px((i * 97) % 360, 40 + (i * 61) % 350, 2, 2, '#4a4a78');
    for (let k = 0; k + 1 < S.path.length; k++) { const a = S.pts[S.path[k]], b = S.pts[S.path[k + 1]]; for (const d of [-1, 0, 1]) line([a.x, a.y + d], [b.x, b.y + d], S.closed ? '#ffe070' : '#8ab8ff'); }
    S.pts.forEach((p, k) => { if (p.fake && Math.sin(performance.now() / 110 + k) > .2) return; const r = 11, pts = Array.from({ length: 10 }, (_, i) => { const q = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; return [p.x + Math.cos(q) * rr, p.y + Math.sin(q) * rr]; }); if (S.path[0] === k) ell(p.x, p.y, 15, 15, '#5a5a98'); poly(pts, S.path.includes(k) ? '#ffe070' : '#d8e0ff'); });
    hud(`hình ${Math.min(5, S.i + 1)}/5 · xong ${S.done}`, secs(S.t));
  } },
{ name: 'Thư Từ Tương Lai', marks: [5, 7, 8], help: 'Lá thư bị ướt. Chạm từ đúng để điền chỗ trống. Sai 3 lần thì thư nhòe hết.',
  lines: [['I wake up ___ every day.', 'early', ['yearly', 'nearly'], 'Ngày nào tôi cũng dậy sớm.'], ['The garden is full of ___.', 'flowers', ['flour', 'floors'], 'Vườn đầy hoa.'], ['Please do not ___ your dreams.', 'forget', ['forgive', 'forest'], 'Đừng quên ước mơ của bạn.'], ['I still ___ a little every day.', 'study', ['sturdy', 'story'], 'Tôi vẫn học mỗi ngày một ít.'], ['We have a ___ kitchen now.', 'bigger', ['beggar', 'bitter'], 'Giờ mình có bếp to hơn.'], ['Your cat is still very ___.', 'hungry', ['hurry', 'angry'], 'Mèo của bạn vẫn hay đói.'], ['Thank you for not ___ up.', 'giving', ['getting', 'living'], 'Cảm ơn vì đã không bỏ cuộc.'], ['See you in the ___.', 'future', ['furniture', 'feature'], 'Hẹn gặp ở tương lai.'], ['Take care of your ___.', 'health', ['heart attack', 'heaven'], 'Giữ gìn sức khỏe nhé.'], ['The neighbours say ___.', 'hello', ['hollow', 'yellow'], 'Hàng xóm gửi lời chào.']],
  init() { const mine = learn.lines || [], rest = mix(this.lines).slice(0, 8 - mine.length); return { qs: [...mine.slice(0, 8), ...rest], mine: mine.length, i: 0, ok: 0, bad: 0, opts: null }; },
  opts() { if (!S.opts) S.opts = mix([S.qs[S.i][1], ...S.qs[S.i][2]]); return S.opts; },
  down(x, y) {
    const k = [0, 1, 2].find(k => inBox(x, y, 60, 290 + k * 46, 240, 40)); if (k == null || S.i >= 8) return; const q = S.qs[S.i];
    if (this.opts()[k] === q[1]) { S.ok++; tell(q[3]); S.i++; S.opts = null; if (S.i >= 8) end(S.ok, `đúng ${S.ok}/8 chỗ`); }
    else { S.bad++; tell(`Chưa đúng. Còn ${3 - S.bad} lần.`); if (S.bad >= 3) end(S.ok, `đúng ${S.ok}/8 chỗ`); }
  },
  draw() {
    bg('#6a5a8a', '#c99a6a', 280); card(16, 40, 328, 234, '#fff4dc', '#8a6a4a'); txt('Gửi mình của ngày xưa,', 32, 64, 12, '#241f33', 'left');
    for (let i = 0; i < 8; i++) { const q = S.qs[i]; if (i > S.i) { px(32, 76 + i * 23, 180 + (i * 37) % 100, 8, '#c8c0d8'); ell(80 + (i * 61) % 200, 80 + i * 23, 16, 8, '#a8c8e8'); } else txt(i < S.i ? q[0].replace('___', q[1]) : q[0], 32, 86 + i * 23, 11, i < S.i ? '#2a6a4a' : '#241f33', 'left'); }
    if (S.i < 8) this.opts().forEach((w, k) => { card(60, 290 + k * 46, 240, 40); txt(w, 180, 315 + k * 46, 14); });
    hud(`đúng ${S.ok}/8`, `sai ${S.bad}/3`);
  } },
{ name: 'Hóa Trang Thành Món Ăn', marks: [5, 4, 3], low: true, help: 'Ai ăn mất bánh? Hỏi câu có/không, chạm nghi phạm để gạch, rồi bấm Tố cáo. Kevin luôn nói NGƯỢC!',
  folk: [['Rose', 'Dâu', '#ff5a7a', [1, 0, 0]], ['Jack', 'Phở', '#e8c878', [0, 1, 0]], ['Emma', 'Bánh kem', '#fff0d8', [1, 0, 1]], ['Henry', 'Bí ngô', '#ff9a3a', [0, 1, 1]], ['Lily', 'Kẹo', '#b88ae8', [1, 1, 0]], ['Ben', 'Bắp cải', '#7ac85a', [0, 0, 1]]],
  asks: [['Thủ phạm mặc đồ ngọt?', q => q[0]], ['Thủ phạm đội mũ?', q => q[1]], ['Thủ phạm đeo kính?', q => q[2]], ['Thủ phạm là Rose hoặc Jack?', (q, i) => i < 2], ['Thủ phạm là Emma, Lily hoặc Ben?', (q, i) => [2, 4, 5].includes(i)], ['Thủ phạm mặc đồ màu nóng?', (q, i) => [0, 1, 3].includes(i)]],
  init() { return { who: R(6), n: 0, out: new Set(), used: new Set(), log: [], mode: false }; },
  buttons() {
    choose([...this.asks.map(([label, f], k) => [S.used.has(k) ? '✓ ' + label : label, () => {
      if (S.used.has(k)) return; S.used.add(k); const speaker = ['Sophie', 'Kevin', 'Lily'][S.n % 3]; S.n++;
      let a = !!f(this.folk[S.who][3], S.who); if (speaker === 'Kevin') a = !a;
      S.log.push(`${speaker}: ${label.replace('Thủ phạm ', '').replace('?', '')} → ${a ? 'CÓ' : 'KHÔNG'}`); this.buttons();
    }]), ['👉 Tố cáo (chạm người sau đó)', () => { S.mode = true; tell('Chạm vào người bạn nghi.'); }]]);
  },
  down(x, y) {
    const k = [0, 1, 2, 3, 4, 5].find(k => inBox(x, y, 12 + (k % 3) * 114, 44 + (k / 3 | 0) * 126, 108, 120)); if (k == null) return;
    if (S.mode) { const win = k === S.who; end(win ? S.n : 99, win ? `đúng là ${this.folk[k][0]}, hỏi ${S.n} câu` : `nhầm! thủ phạm là ${this.folk[S.who][0]}`, !win); return; }
    S.out.has(k) ? S.out.delete(k) : S.out.add(k);
  },
  tick() {},
  draw() {
    bg('#f4d8a8', '#c99a6a', 300);
    this.folk.forEach(([name, dish, c, [sweet, hat, glass]], k) => { const x = 12 + (k % 3) * 114, y = 44 + (k / 3 | 0) * 126, cx = x + 54; card(x, y, 108, 120, S.out.has(k) ? '#b8b0c0' : '#fff4dc'); ell(cx, y + 62, 24, 30, c); ell(cx, y + 36, 17, 16, '#f4c8a0'); px(cx - 8, y + 34, 4, 4, INK); px(cx + 4, y + 34, 4, 4, INK); if (hat) { px(cx - 22, y + 20, 44, 6, '#5a4a8a'); px(cx - 13, y + 8, 26, 13, '#5a4a8a'); } if (glass) for (const d of [-13, 3]) { px(cx + d, y + 32, 11, 2, INK); px(cx + d, y + 40, 11, 2, INK); px(cx + d, y + 32, 2, 10, INK); px(cx + d + 9, y + 32, 2, 10, INK); } txt(name, cx, y + 102, 12); txt(`${dish}${sweet ? ' · ngọt' : ''}`, cx, y + 115, 9); if (S.out.has(k)) { line([x + 6, y + 6], [x + 102, y + 114], '#d8483a'); line([x + 102, y + 6], [x + 6, y + 114], '#d8483a'); } });
    card(10, 304, 340, 128); if (!S.log.length) txt('Chưa hỏi câu nào', 180, 370, 12); S.log.slice(-6).forEach((l, i) => txt(l, 20, 324 + i * 19, 11, '#241f33', 'left'));
    card(8, 8, 150, 24); txt(`đã hỏi ${S.n} câu`, 83, 25, 12);
  } },
];
function draw() {
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  F[which].draw();
  if (over) { card(40, 130, 280, 150); txt(['Chưa đạt', 'Mốc Đồng', 'Mốc Bạc', 'Mốc Vàng'][over.rank], 180, 174, 24, ['#d8483a', '#a86a30', '#6a7a98', '#d89a10'][over.rank]); txt(over.note, 180, 206, 12); const G = F[which]; txt(G.low ? `Đồng ≤${G.marks[0]} · Bạc ≤${G.marks[1]} · Vàng ≤${G.marks[2]}` : `Đồng ${G.marks[0]} · Bạc ${G.marks[1]} · Vàng ${G.marks[2]}`, 180, 232, 11); if (over.rank) for (let i = 0; i < over.rank; i++) dot(150 + i * 30, 256, 9, ['#c88a4a', '#c8d0e0', '#ffd04a'][over.rank - 1]); }
}
function start() { over = null; extra.replaceChildren(); const G = F[which]; S = G.init(); tell(G.help); G.buttons?.(); draw(); }
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
const send = (name, e) => { if (over) return; F[which][name]?.(...at(e)); draw(); };
const onDown = e => { cv.setPointerCapture?.(e.pointerId); send('down', e); }, onMove = e => send('move', e), onUp = e => send('up', e);
cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);

start();
const timer = setInterval(() => { if (!over) F[which].tick?.(); draw(); }, 50);
return { stop() { clearInterval(timer); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); extra.replaceChildren(); }, restart: start, F, get S() { return S; } };
}
