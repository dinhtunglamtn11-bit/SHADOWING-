// Mười người của chương 1: chân dung (thường / vui / buồn), dáng trên cảnh, và hình đồ vật trong Va li.
// Ngoại hình theo thiet-ke-game/do-hoa/00-dung-chung.md mục 3; đối chiếu ở doi-chieu-chuong-1.md.
import { pen, layer, sprite } from './art.js';
import { fine, relief, faceFine } from './fine.js';

const OUT = '#241f33';
const LOOK = {
  lame: { skin: '#f6cfa6', hair: '#6a4330', coat: '#e8924a', dark: '#c8723a', bg: '#f5ddc2', hat: 'pilot' },
  daisy: { skin: '#e9bb92', hair: '#6a4330', coat: '#9b86bd', dark: '#7e6aa0', bg: '#e6dcf0', hat: 'scarf', apron: true },
  mia: { skin: '#f2c6a0', hair: '#3d2a20', coat: '#b4553f', dark: '#93402f', bg: '#f3d8cf', style: 'messy', strap: true },
  walter: { skin: '#e2ae85', hair: '#9aa0a8', coat: '#6f8596', dark: '#566a7a', bg: '#d9e2e8', style: 'short', wide: true, mustache: true, pocket: true },
  ruby: { skin: '#f6cfa6', hair: '#7a2f46', coat: '#c4476e', dark: '#9d3557', bg: '#f6d6e0', style: 'bun', glasses: 'cat' },
  henry: { skin: '#e9c3a2', hair: '#d9d9de', coat: '#8a6246', dark: '#6b4a34', bg: '#ead9c8', style: 'thin', glasses: 'round', tie: true, brows: '#d9d9de' },
  sunny: { skin: '#f9d3ac', hair: '#4a3020', coat: '#f0c040', dark: '#cf9f24', bg: '#fbeec2', style: 'pigtails', child: true, paint: true },
  felix: { skin: '#dfae88', hair: '#4b4038', coat: '#5f7a4a', dark: '#4a6238', bg: '#dde6d3', style: 'short', thin: true, pencil: true },
  arthur: { skin: '#e3b48c', hair: '#e8e8ec', coat: '#c98a2e', dark: '#a56e1c', bg: '#f5e2c0', style: 'bald', beard: true, brows: '#e8e8ec' },
  // chương 2 (do-hoa/00 mục 3)
  tom: { skin: '#e2ae85', hair: '#9aa0a8', coat: '#2f4a7a', dark: '#223a63', bg: '#d6dff0', style: 'short', wide: true, hat: 'cap' },
  noah: { skin: '#cf9a72', hair: '#3d2a20', coat: '#8a6246', dark: '#6b4a34', bg: '#e8dccb', style: 'short', hat: 'conical' },
  nora: { skin: '#f2c6a0', hair: '#2b2336', coat: '#3f8f87', dark: '#2f726b', bg: '#d3ecea', style: 'bun', headset: true },
  cole: { skin: '#dfae88', hair: '#6b6f78', coat: '#6f6a66', dark: '#55514e', bg: '#e0dedb', style: 'short', wide: true, badge: true },
  hazel: { skin: '#e9bb92', hair: '#6a4330', coat: '#4f7a4a', dark: '#3b5f38', bg: '#dbe8d6', style: 'messy', glasses: 'round' },
  stella: { skin: '#f6cfa6', hair: '#2f2a55', coat: '#4a4a9d', dark: '#38387d', bg: '#dcdcf2', style: 'pigtails', blanket: true },
  // chương 3
  rosie: { skin: '#e9bb92', hair: '#8a4a2a', coat: '#8f2f45', dark: '#701f34', bg: '#f1d4da', style: 'bun', wide: true, apron: true },
  hugo: { skin: '#e2ae85', hair: '#3d2a20', coat: '#efe9da', dark: '#d3ccba', bg: '#e9e2d2', style: 'short', wide: true, mustache: true, hat: 'chef' },
  leo: { skin: '#dfae88', hair: '#5a3622', coat: '#9c4f35', dark: '#7d3c27', bg: '#f0d8cc', style: 'messy', strap: true },
  ivy: { skin: '#f6cfa6', hair: '#c98a2e', coat: '#6fa84a', dark: '#548537', bg: '#e0eed2', style: 'pigtails' },
  jack: { skin: '#e9bb92', hair: '#3d2a20', coat: '#3d6bb0', dark: '#2f5590', bg: '#d6e2f4', style: 'short', child: true },
  black: { skin: '#e9c3a2', hair: '#2b2336', coat: '#26262e', dark: '#17171d', bg: '#d8d8de', style: 'thin', tie: true },
  oliver: { skin: '#f2c6a0', hair: '#6a4330', coat: '#c2a878', dark: '#a38b5e', bg: '#eee5d0', style: 'messy', pencil: true },
  lily: { skin: '#f6cfa6', hair: '#4a3020', coat: '#7a6a92', dark: '#5f5276', bg: '#e2dcec', style: 'bun' },
  // chương 4
  clara: { skin: '#f2c6a0', hair: '#6b4a34', coat: '#4a5a86', dark: '#38466b', bg: '#dce2ef', style: 'bun', flight: true },
  max: { skin: '#e9bb92', hair: '#4a3020', coat: '#d9822b', dark: '#b0651c', bg: '#f6e3cc', style: 'messy', child: true, smudge: true },
  bella: { skin: '#f6cfa6', hair: '#a8552f', coat: '#7a5a9d', dark: '#60447d', bg: '#e6dcf0', style: 'pigtails', pencil: true },
  // chương 5
  grace: { skin: '#f6cfa6', hair: '#2b2336', coat: '#c9b48e', dark: '#a8936d', bg: '#efe7d6', style: 'bun', glasses: 'round', thin: true },
  grant: { skin: '#e2ae85', hair: '#6b6f78', coat: '#4a5a4a', dark: '#374537', bg: '#dce4d8', style: 'thin', mustache: true, tie: true, hat: 'cap' },
  // chương 6
  elias: { skin: '#f0c39c', hair: '#4a2f22', coat: '#e8eef4', dark: '#c4d0dc', bg: '#ffe8c8', style: 'messy' },
  radio: { bg: '#dfe6ea' },
  pip: { bg: '#d3ecdc' },
};

// mắt, lông mày, miệng theo vẻ mặt
function face(q, x, y, mood0, brow) {
  const ex = [x - 7, x + 5];
  const mood = mood0 === "cry" ? "sad" : mood0 === "panic" || mood0 === "firm" ? "normal" : mood0;
  ex.forEach((e, i) => {
    if (mood === 'happy') { q.R(e, y + 1, 3, 1, OUT); q.R(e - 1, y + 2, 1, 1, OUT); q.R(e + 3, y + 2, 1, 1, OUT); }
    else { q.R(e, y, 3, 4, OUT); q.R(e, y, 1, 1, '#fff'); }
    const lift = mood === 'sad' ? (i ? -1 : 1) : 0;
    q.L(e - 1, y - 3 + (mood === 'sad' && !i ? 1 : 0), e + 3, y - 3 - (mood === 'sad' ? lift : 0) + (mood === 'sad' && i ? 1 : 0), brow);
  });
  q.R(x - 10, y + 6, 4, 2, '#ee9c8c'); q.R(x + 7, y + 6, 4, 2, '#ee9c8c');
  if (mood0 === "cry") { [x - 6, x + 6].forEach(e => { q.R(e, y + 5, 2, 7, "#8fd3ff"); q.R(e - 1, y + 11, 4, 3, "#8fd3ff"); }); }
  if (mood0 === "firm") { q.L(x - 8, y - 5, x - 3, y - 2, brow, 2); q.L(x + 9, y - 5, x + 4, y - 2, brow, 2); q.R(x - 3, y + 9, 7, 2, "#8c4a3a"); return; }
  if (mood0 === "panic") { q.E(x, y + 10, 3, 4, "#8c4a3a"); q.R(x + 11, y - 6, 2, 5, "#8fd3ff"); q.R(x - 13, y - 2, 2, 4, "#8fd3ff"); return; }
  if (mood === 'happy') { q.R(x - 3, y + 8, 7, 3, '#8c4a3a'); q.R(x - 2, y + 8, 5, 1, '#fff'); }
  else if (mood === 'sad') { q.R(x - 2, y + 9, 5, 1, '#8c4a3a'); q.R(x - 3, y + 10, 1, 1, '#8c4a3a'); q.R(x + 3, y + 10, 1, 1, '#8c4a3a'); }
  else q.R(x - 2, y + 9, 5, 1, '#8c4a3a');
}

function bust(q, who, mood) {
  if (who === 'radio') { q.R(6, 20, 36, 28, '#6a4a36'); q.R(10, 24, 18, 20, '#2b2336'); for (let y = 26; y < 44; y += 4) q.R(11, y, 16, 1, '#8d97a8'); q.E(35, 29, 4, 4, '#e9c46a'); q.E(35, 40, 4, 4, '#c9ced6'); q.L(34, 20, 42, 4, '#8d97a8', 2); return; }
  const k = LOOK[who];
  if (who === 'pip') {
    q.P([[8, 56], [14, 34], [34, 34], [40, 56]], '#3fa36b'); q.P([[10, 56], [15, 40], [20, 56]], '#2f6fb0');
    q.E(24, 24, 14, 14, '#4cb87a'); q.P([[18, 12], [16, 2], [23, 8], [26, 1], [28, 9], [34, 5], [31, 13]], '#2f6fb0');
    q.E(29, 20, 6, 6, '#fbf3d9'); if (mood === 'happy') { q.R(26, 20, 6, 1, OUT); q.R(25, 21, 1, 1, OUT); q.R(32, 21, 1, 1, OUT); } else q.R(27, 18, 4, mood === 'sad' ? 2 : 4, OUT);
    q.P([[35, 20], [46, 27], [43, 34], [35, 28]], '#f0a63a'); q.R(35, 29, 7, 2, '#c9812a');
    return;
  }
  const cx = 24, w = k.wide ? 22 : k.thin || k.child ? 14 : 18, top = k.child ? 40 : 38;
  if (k.style === 'pigtails') { q.E(7, 28, 5, 7, k.hair); q.E(41, 28, 5, 7, k.hair); }
  if (k.style === 'bun') q.E(cx, 6, 7, 6, k.hair);
  if (k.style === 'messy') q.E(cx, 24, 16, 17, k.hair);
  // thân
  q.P([[cx - w + 6, top], [cx + w - 6, top], [cx + w, 56], [cx - w, 56]], k.coat); q.P([[cx + 5, top], [cx + w - 6, top], [cx + w, 56], [cx + 9, 56]], k.dark);
  q.R(cx - 4, top - 3, 8, 5, k.skin);
  if (k.apron) { q.R(cx - 7, 46, 14, 10, '#f3ead8'); q.R(cx - 4, 49, 8, 5, '#ded1b6'); q.L(cx - 7, 46, cx - 5, top, '#f3ead8'); q.L(cx + 6, 46, cx + 4, top, '#f3ead8'); }
  if (k.strap) { q.L(cx - 12, top + 1, cx + 11, 55, '#6a4330', 3); q.R(cx + 8, 48, 12, 8, '#a97650'); q.R(cx + 10, 46, 7, 4, '#f4efdc'); }
  if (k.tie) { q.P([[cx - 5, top], [cx + 5, top], [cx, top + 7]], '#f4efdc'); q.P([[cx - 2, top + 2], [cx + 2, top + 2], [cx + 3, 55], [cx, 56], [cx - 3, 55]], '#b3262e'); }
  if (k.pocket) { q.R(cx - 14, 47, 8, 7, k.dark); q.R(cx - 12, 43, 2, 8, '#c9ced6'); q.R(cx - 13, 41, 4, 3, '#c9ced6'); q.R(cx - 12, 41, 2, 1, k.coat); }
  if (k.paint) { q.R(cx - 8, 46, 3, 3, '#e8636f'); q.R(cx + 4, 50, 4, 3, '#6fc3df'); q.R(cx - 2, 53, 3, 2, '#78aa5c'); }
  // đầu
  const rx = k.wide ? 14 : k.thin ? 11 : 13, ry = 13, cy = k.child ? 24 : 22;
  q.E(cx, cy, rx, ry, k.skin); q.R(cx - rx - 1, cy, 2, 4, k.skin); q.R(cx + rx, cy, 2, 4, k.skin);
  if (k.style === 'short') { q.P([[cx - rx, cy - 2], [cx - rx + 2, cy - 12], [cx, cy - 15], [cx + rx - 2, cy - 12], [cx + rx, cy - 2], [cx + rx - 3, cy - 8], [cx - rx + 3, cy - 8]], k.hair); }
  if (k.style === 'thin') { q.R(cx - rx, cy - 7, 4, 8, k.hair); q.R(cx + rx - 3, cy - 7, 4, 8, k.hair); q.L(cx - 6, cy - 13, cx + 3, cy - 12, k.hair); q.L(cx - 4, cy - 14, cx + 7, cy - 11, k.hair); }
  if (k.style === 'bald') { q.R(cx - rx, cy - 5, 4, 8, k.hair); q.R(cx + rx - 3, cy - 5, 4, 8, k.hair); q.R(cx - 5, cy - 11, 4, 2, '#f6d6b6'); }
  if (k.style === 'bun' || k.style === 'pigtails') { q.P([[cx - rx, cy], [cx - rx + 1, cy - 11], [cx, cy - 15], [cx + rx - 1, cy - 11], [cx + rx, cy], [cx + 8, cy - 8], [cx - 3, cy - 10], [cx - 10, cy - 5]], k.hair); }
  if (k.style === 'messy') { q.P([[cx - rx, cy + 3], [cx - rx - 1, cy - 9], [cx - 7, cy - 15], [cx - 2, cy - 12], [cx + 3, cy - 17], [cx + 7, cy - 13], [cx + rx + 2, cy - 9], [cx + rx, cy + 3], [cx + 9, cy - 7], [cx, cy - 8], [cx - 9, cy - 5]], k.hair); q.L(cx + 14, cy - 14, cx + 18, cy - 17, k.hair); }
  (q.face || face)(q, cx, cy - 1, mood, k.brows || '#6a4330');
  if (k.mustache) { q.R(cx - 7, cy + 5, 14, 3, k.hair); q.R(cx - 9, cy + 7, 3, 2, k.hair); q.R(cx + 6, cy + 7, 3, 2, k.hair); }
  if (k.beard) { q.P([[cx - 11, cy + 5], [cx + 11, cy + 5], [cx + 7, cy + 18], [cx, cy + 21], [cx - 7, cy + 18]], k.hair); q.R(cx - 3, cy + 8, 7, mood === 'happy' ? 3 : 1, '#8c4a3a'); }
  if (k.glasses) {
    [cx - 10, cx + 2].forEach(x => { const col = k.glasses === 'cat' ? '#241f33' : '#7d5a40'; q.R(x, cy - 3, 8, 1, col); q.R(x, cy + 4, 8, 1, col); q.R(x, cy - 3, 1, 8, col); q.R(x + 7, cy - 3, 1, 8, col); });
    q.R(cx - 2, cy - 1, 4, 1, '#7d5a40');
    if (k.glasses === 'cat') { q.R(cx - 12, cy - 5, 3, 3, '#241f33'); q.R(cx + 10, cy - 5, 3, 3, '#241f33'); }
  }
  if (k.pencil) { q.L(cx + rx - 1, cy - 5, cx + rx + 5, cy - 11, '#f0c040', 2); q.R(cx + rx + 5, cy - 13, 2, 2, '#e3897c'); }
  if (k.hat === 'pilot') {
    q.P([[cx - 18, cy - 5], [cx - 14, cy - 17], [cx - 5, cy - 22], [cx + 6, cy - 22], [cx + 15, cy - 17], [cx + 19, cy - 5]], '#8a5a3c'); q.R(cx - 21, cy - 7, 43, 5, '#5f3d2b');
    q.R(cx - 10, cy - 14, 9, 6, '#a9d6e2'); q.R(cx + 2, cy - 14, 9, 6, '#a9d6e2'); q.R(cx - 1, cy - 12, 3, 2, '#3d2a20'); q.R(cx - 9, cy - 13, 2, 2, '#eaf7fa'); q.R(cx + 3, cy - 13, 2, 2, '#eaf7fa');
  }
  if (k.hat === 'scarf') { q.P([[cx - 14, cy - 3], [cx - 11, cy - 13], [cx, cy - 17], [cx + 11, cy - 13], [cx + 14, cy - 3], [cx, cy - 10]], '#c4568a'); q.R(cx - 5, cy - 15, 9, 2, '#e07aa8'); q.E(cx + 15, cy - 9, 3, 3, '#c4568a'); q.P([[cx + 14, cy - 7], [cx + 19, cy], [cx + 15, cy - 1]], '#a84474'); }
  if (k.hat === 'cap') { q.P([[cx - 13, cy - 8], [cx - 9, cy - 17], [cx + 9, cy - 17], [cx + 13, cy - 8]], '#223a63'); q.R(cx - 15, cy - 9, 30, 3, '#17243f'); q.R(cx - 2, cy - 15, 4, 4, '#e9c46a'); }
  if (k.hat === 'conical') { q.P([[cx - 21, cy - 7], [cx, cy - 22], [cx + 21, cy - 7]], '#e8d49a'); q.L(cx - 12, cy - 11, cx + 12, cy - 11, '#c9a45c'); }
  if (k.headset) { q.L(cx - 14, cy - 6, cx, cy - 17, '#3d4256', 2); q.L(cx, cy - 17, cx + 15, cy - 9, '#3d4256', 2); q.R(cx - 17, cy - 6, 6, 10, '#c9ced6'); q.R(cx + 13, cy - 10, 6, 8, '#c9ced6'); }
  if (k.badge) { q.P([[cx - 14, 46], [cx - 7, 45], [cx - 7, 50]], '#e9c46a'); q.R(cx - 8, 45, 4, 6, '#e9c46a'); }
  if (k.flight) { q.R(cx - 8, cy - 17, 16, 5, k.dark); q.R(cx - 2, cy - 16, 4, 3, '#e9c46a'); q.R(cx - 5, top, 10, 3, '#b3262e'); }
  if (k.smudge) { q.R(cx - 9, cy + 3, 4, 2, '#4a3a38'); q.R(cx + 6, cy - 4, 3, 2, '#4a3a38'); }
  if (k.blanket) { q.P([[cx - 20, 56], [cx - 14, 42], [cx - 6, 56]], '#c9a45c'); q.P([[cx + 20, 56], [cx + 14, 42], [cx + 6, 56]], '#c9a45c'); }
}

const cache = {};
export const BUST_W = 96, BUST_H = 112;
// người không nền, nét gấp đôi
function drawBust(c, who, mood) {
  sprite(c, 1, 1, BUST_W, BUST_H, (p, ctx) => {
    const q = fine(p); q.face = (_, x, y, m, brow) => faceFine(p, x, y, m, brow);
    bust(q, who, mood); relief(ctx);
  });
}
export function portrait(who, mood = 'normal') {
  const key = who + ':' + mood;
  if (!cache[key]) cache[key] = layer(BUST_W + 2, BUST_H + 2, c => {
    c.fillStyle = LOOK[who]?.bg || '#dfe6ea'; c.fillRect(0, 0, BUST_W + 2, BUST_H + 2);
    drawBust(c, who, mood);
  });
  return cache[key];
}
// không khung nền, để đặt thẳng vào cắt cảnh
export function bare(who, mood = 'normal') {
  const key = who + ':' + mood + ':bare';
  if (!cache[key]) cache[key] = layer(BUST_W + 2, BUST_H + 2, c => drawBust(c, who, mood));
  return cache[key];
}
// hình mờ cho người chưa gặp: chỉ còn cái bóng
export function shadow(who) {
  const key = who + ':shadow';
  if (!cache[key]) cache[key] = layer(BUST_W + 2, BUST_H + 2, c => {
    drawBust(c, who, 'normal'); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#565e8c'; c.fillRect(0, 0, BUST_W + 2, BUST_H + 2);
  });
  return cache[key];
}

// ---------- dáng trên cảnh (Lame, Daisy, Pip đã có trong art.js) ----------
function stand(q, k, h = 44) {
  const w = k.wide ? 11 : k.thin ? 7 : 9, cx = 15;
  q.R(cx - 6, h - 9, 5, 7, '#4b4f6b'); q.R(cx + 2, h - 9, 5, 7, '#4b4f6b'); q.R(cx - 8, h - 3, 7, 3, '#4a3428'); q.R(cx + 2, h - 3, 7, 3, '#4a3428');
  q.P([[cx - w + 3, 18], [cx + w - 3, 18], [cx + w, h - 8], [cx - w, h - 8]], k.coat); q.P([[cx + 2, 18], [cx + w - 3, 18], [cx + w, h - 8], [cx + 4, h - 8]], k.dark);
  q.L(cx - w + 3, 20, cx - w - 1, 29, k.coat, 3); q.L(cx + w - 5, 20, cx + w - 1, 29, k.dark, 3); q.R(cx - w - 1, 30, 3, 3, k.skin); q.R(cx + w - 1, 30, 3, 3, k.skin);
}
function head(q, k, cx, cy) {
  q.E(cx, cy, 7, 7, k.skin); q.R(cx - 4, cy - 1, 2, 3, OUT); q.R(cx + 3, cy - 1, 2, 3, OUT); q.R(cx - 1, cy + 4, 3, 1, '#8c4a3a');
  if (k.style === 'bald') { q.R(cx - 7, cy - 3, 2, 5, k.hair); q.R(cx + 6, cy - 3, 2, 5, k.hair); }
  else if (k.style === 'thin') { q.R(cx - 7, cy - 4, 3, 5, k.hair); q.R(cx + 5, cy - 4, 3, 5, k.hair); q.L(cx - 3, cy - 7, cx + 3, cy - 6, k.hair); }
  else q.P([[cx - 8, cy], [cx - 6, cy - 7], [cx, cy - 9], [cx + 6, cy - 7], [cx + 8, cy], [cx + 3, cy - 4], [cx - 4, cy - 4]], k.hair);
  if (k.style === 'bun') q.E(cx, cy - 10, 3, 3, k.hair);
  if (k.style === 'messy') { q.R(cx - 8, cy, 2, 8, k.hair); q.R(cx + 7, cy, 2, 8, k.hair); q.R(cx + 3, cy - 11, 2, 3, k.hair); }
  if (k.style === 'pigtails') { q.E(cx - 9, cy + 1, 2, 4, k.hair); q.E(cx + 9, cy + 1, 2, 4, k.hair); }
  if (k.mustache) q.R(cx - 3, cy + 2, 7, 2, k.hair);
  if (k.beard) q.P([[cx - 5, cy + 2], [cx + 6, cy + 2], [cx + 3, cy + 10], [cx - 2, cy + 10]], k.hair);
  if (k.glasses) { [cx - 6, cx + 1].forEach(x => { q.R(x, cy - 3, 6, 1, '#241f33'); q.R(x, cy + 2, 6, 1, '#241f33'); q.R(x, cy - 3, 1, 6, '#241f33'); q.R(x + 5, cy - 3, 1, 6, '#241f33'); }); }
  if (k.pencil) q.L(cx + 6, cy - 2, cx + 10, cy - 6, '#f0c040', 2);
}
const BODY = {
  rosie(q, k) { stand(q, k); q.R(10, 24, 11, 13, '#f3ead8'); q.R(24, 29, 6, 7, '#c9ced6'); q.R(29, 31, 2, 3, '#c9ced6'); head(q, k, 15, 11); q.E(15, 2, 3, 3, k.hair); },
  hugo(q, k) { stand(q, k); q.R(10, 26, 11, 11, '#b3262e'); q.L(28, 28, 31, 20, '#c9ced6', 2); head(q, k, 15, 13); q.R(10, 1, 11, 6, '#fbf9ee'); q.E(15, 1, 7, 3, '#fbf9ee'); },
  leo(q, k) { stand(q, k); head(q, k, 15, 11); q.E(12, 31, 6, 6, '#b87d52'); q.E(18, 27, 4, 4, '#b87d52'); q.E(13, 31, 2, 2, '#3a2a22'); q.L(18, 26, 28, 16, '#623c2a', 2); },
  ivy(q, k) { stand(q, k); head(q, k, 15, 12); q.E(5, 31, 5, 3, '#6b6f86'); [[2, 25, '#e8d36a'], [5, 22, '#f4efdc'], [8, 26, '#c4568a']].forEach(([x, y, c]) => { q.L(x + 1, y, 5, 30, '#5f8f4a'); q.E(x + 1, y, 2, 2, c); }); },
  jack(q, k) { stand(q, k, 38); q.R(0, 22, 9, 8, '#a97650'); q.R(23, 25, 9, 7, '#8a6246'); q.R(21, 17, 10, 7, '#c4604a'); head(q, k, 15, 12); q.E(26, 33, 2, 2, '#e8c98a'); },
  black(q, k) { stand(q, k); q.P([[12, 18], [18, 18], [15, 24]], '#f4efdc'); q.R(14, 20, 2, 9, '#b3262e'); q.R(22, 32, 10, 8, '#6a4330'); q.R(25, 30, 4, 2, '#6a4330'); head(q, k, 15, 11); },
  lily(q, k) { stand(q, k); q.P([[8, 20], [22, 20], [28, 38], [2, 38]], k.coat); q.L(15, 22, 15, 36, k.dark); head(q, k, 15, 12); },
  tom(q, k) { // ngồi ghế gãy kê bằng cuốn danh bạ, phích cà phê
    q.R(5, 31, 22, 3, '#9c633f'); q.R(7, 34, 3, 10, '#623c2a'); q.R(23, 34, 3, 6, '#623c2a'); q.R(20, 40, 10, 4, '#d9a13a');
    q.P([[10, 18], [22, 18], [25, 31], [7, 31]], k.coat); q.L(8, 21, 11, 29, k.dark, 3); q.L(24, 21, 21, 29, k.dark, 3); q.R(9, 31, 5, 12, '#2b3350'); q.R(15, 31, 5, 8, '#2b3350'); q.R(1, 32, 5, 11, '#b3262e'); q.R(2, 30, 3, 2, '#c9ced6'); head(q, k, 16, 11); q.R(9, 3, 15, 3, '#223a63'); },
  noah(q, k) { stand(q, k); q.L(29, 2, 29, 44, '#c9a45c', 2); head(q, k, 15, 12); q.P([[2, 9], [15, 0], [28, 9]], '#e8d49a'); },
  nora(q, k) { stand(q, k); q.R(1, 26, 9, 11, '#f4efdc'); q.R(2, 29, 7, 1, '#8d97a8'); head(q, k, 15, 12); q.R(5, 9, 3, 7, '#c9ced6'); q.R(23, 8, 3, 6, '#c9ced6'); },
  cole(q, k) { stand(q, k); q.R(9, 22, 5, 3, '#e9c46a'); q.R(26, 30, 5, 5, '#f4efdc'); head(q, k, 15, 11); },
  hazel(q, k) { stand(q, k); q.L(2, 4, 2, 31, '#8a5a3c'); q.P([[-5, 8], [2, 0], [10, 8]], '#e8d36a'); q.R(24, 28, 7, 7, '#d9d3c4'); q.R(26, 30, 3, 2, '#b3262e'); head(q, k, 16, 12); },
  stella(q, k) { // nằm trên chăn, ống nhòm
    q.P([[2, 10], [46, 10], [49, 19], [0, 19]], '#c9a45c'); q.P([[16, 8], [36, 9], [40, 16], [18, 16]], k.coat); q.R(38, 12, 9, 4, '#2b3350'); q.R(18, 4, 7, 4, '#3d4256'); head(q, k, 12, 9); },
  mia(q, k) { stand(q, k); q.L(8, 19, 22, 33, '#6a4330', 2); q.R(18, 29, 10, 8, '#a97650'); q.R(20, 27, 6, 3, '#f4efdc'); head(q, k, 15, 11); },
  walter(q, k) { stand(q, k); q.R(9, 22, 5, 4, k.dark); q.L(28, 31, 28, 40, '#c9ced6', 2); q.R(26, 40, 6, 3, '#c9ced6'); q.R(28, 40, 2, 2, '#6f8596'); head(q, k, 15, 11); },
  ruby(q, k) { stand(q, k); q.R(1, 28, 7, 5, '#fbf3d9'); q.R(2, 30, 5, 1, '#b3262e'); head(q, k, 15, 12); },
  felix(q, k) { stand(q, k); q.R(0, 26, 7, 14, '#e8dcc4'); q.R(0, 26, 7, 2, '#c9b99a'); q.R(0, 38, 7, 2, '#c9b99a'); head(q, k, 15, 11); },
  arthur(q, k) { stand(q, k); q.R(2, 31, 6, 8, '#d9d3c4'); q.R(24, 30, 6, 4, '#b3262e'); q.R(25, 31, 4, 1, '#f3c860'); head(q, k, 15, 11); },
  henry(q, k) { // ngồi
    q.R(7, 28, 18, 6, '#4b4f6b'); q.R(8, 34, 5, 7, '#4b4f6b'); q.R(19, 34, 5, 7, '#4b4f6b'); q.R(6, 40, 7, 3, '#4a3428'); q.R(19, 40, 7, 3, '#4a3428');
    q.P([[10, 17], [21, 17], [24, 29], [7, 29]], k.coat); q.P([[14, 17], [17, 17], [16, 26]], '#f4efdc'); q.R(15, 20, 2, 7, '#b3262e'); q.L(8, 20, 10, 28, k.dark, 3); q.L(22, 20, 20, 28, k.dark, 3); q.R(10, 28, 12, 2, k.skin); head(q, k, 15, 10);
  },
  sunny(q, k) { // nằm bò trên sàn, quanh là giấy vẽ
    [[0, 8, 11, 8], [26, 3, 10, 8], [38, 11, 11, 8]].forEach(([x, y, w, h]) => { q.R(x, y, w, h, '#fbf3d9'); q.R(x + 2, y + 3, w - 4, 1, '#9fb4bd'); q.R(x + 3, y + 5, w - 6, 1, '#9fb4bd'); });
    q.P([[16, 8], [32, 10], [34, 17], [18, 17]], k.coat); q.R(22, 11, 3, 3, '#e8636f'); q.R(33, 13, 9, 3, k.skin); q.R(40, 12, 4, 4, '#e8636f'); q.R(12, 14, 6, 3, k.skin); q.L(10, 12, 13, 16, '#6fc3df', 2);
    head(q, k, 14, 7);
  },
  clara(q, k) { stand(q, k); q.R(11, 20, 8, 3, '#b3262e'); q.E(25, 33, 5, 5, '#8d97a8'); q.E(25, 33, 2, 2, '#4a3a38'); head(q, k, 15, 12); q.R(9, 3, 13, 3, '#66798f'); },
  max(q, k) { stand(q, k, 38); q.R(9, 22, 12, 8, '#566a7a'); q.L(27, 27, 31, 20, '#c9ced6', 2); q.R(2, 31, 3, 3, '#c9ced6'); head(q, k, 15, 12); q.R(18, 14, 3, 2, '#4a3a38'); },
  bella(q, k) { stand(q, k); q.R(0, 25, 10, 13, '#efe6c8'); q.L(2, 34, 7, 28, '#b3262e'); head(q, k, 15, 12); q.L(22, 11, 26, 6, '#f0c040', 2); q.L(8, 11, 4, 6, '#f0c040', 2); },
  grace(q, k) { stand(q, k); q.R(3, 30, 4, 4, '#fbf9ee'); q.R(23, 30, 4, 4, '#fbf9ee'); q.E(15, 26, 3, 3, '#d9a845'); q.E(15, 26, 2, 2, '#bcdde4'); head(q, k, 15, 12); },
  grant(q, k) { stand(q, k); q.R(24, 30, 6, 4, '#623c2a'); q.R(23, 34, 8, 4, '#b3262e'); q.R(2, 27, 8, 10, '#e8dcc4'); head(q, k, 15, 11); q.R(8, 2, 15, 4, '#374537'); },
  oliver(q, k) { stand(q, k); q.R(2, 26, 8, 9, '#24242c'); q.E(6, 30, 2, 2, '#c9ced6'); q.R(23, 30, 7, 9, '#f4efdc'); head(q, k, 15, 11); q.L(21, 8, 26, 3, '#f0c040', 2); },
  elias(q, k) { stand(q, k); q.R(13, 26, 6, 12, '#c4d0dc'); head(q, k, 15, 11); },
};
export const BODY_SIZE = { elias: [32, 45], grace: [30, 45], grant: [32, 45], oliver: [32, 45], clara: [30, 45], max: [32, 38], bella: [30, 45], rosie: [32, 45], hugo: [32, 45], leo: [32, 45], ivy: [30, 45], jack: [32, 38], black: [32, 45], lily: [30, 45], tom: [32, 45], noah: [32, 45], nora: [30, 45], cole: [32, 45], hazel: [32, 45], stella: [50, 20], mia: [30, 45], walter: [32, 45], ruby: [30, 45], felix: [30, 45], arthur: [30, 45], henry: [30, 44], sunny: [50, 20] };
export function body(who) {
  const [w, h] = BODY_SIZE[who];
  return layer(w + 2, h + 2, c => sprite(c, 1, 1, w, h, q => BODY[who](q, LOOK[who])));
}

// ---------- đồ vật trong Va li (32×32) ----------
const paper = (q, x, y, w, h, c = '#f4ecd4') => { q.R(x, y, w, h, c); for (let j = y + 4; j < y + h - 3; j += 4) q.R(x + 3, j, w - 7, 1, '#a89a78'); };
const ITEM = {
  sheet(q) { paper(q, 4, 4, 24, 24); for (let y = 10; y < 24; y += 3) q.R(6, y, 20, 1, '#6b6f86'); [[10, 15], [17, 12], [23, 18]].forEach(([x, y]) => { q.E(x, y, 2, 2, OUT); q.R(x + 2, y - 7, 1, 8, OUT); }); },
  bouquet(q) { q.P([[9, 17], [23, 17], [18, 30], [14, 30]], '#d9d3c4'); q.L(16, 18, 16, 5, '#5f8f4a', 2); q.E(16, 5, 5, 5, '#e8d36a'); q.E(16, 5, 2, 2, '#6a4330'); q.L(20, 18, 25, 13, '#5f8f4a'); q.E(26, 16, 3, 3, '#f4efdc'); q.E(8, 16, 3, 3, '#fff'); q.L(11, 20, 8, 17, '#5f8f4a'); },
  fiveenv(q) { [0, 4, 8, 12, 16].forEach((d, i) => { q.R(2 + i * 2, 4 + d, 20, 9, '#f4ecd4'); q.R(18 + i * 2, 5 + d, 3, 3, '#b3262e'); }); },
  mailbag(q) { q.P([[6, 12], [26, 12], [29, 29], [3, 29]], '#a97650'); q.R(6, 12, 20, 6, '#8a5a3c'); q.L(9, 12, 14, 3, '#6a4330', 2); q.L(23, 12, 18, 3, '#6a4330', 2); q.R(11, 6, 10, 7, '#f4ecd4'); },
  satchel(q) { q.R(4, 11, 24, 18, '#5f3d2b'); q.R(4, 11, 24, 6, '#704631'); q.R(11, 5, 10, 2, '#3a2a22'); q.R(11, 5, 2, 7, '#3a2a22'); q.R(19, 5, 2, 7, '#3a2a22'); q.R(14, 16, 4, 4, '#c9a45c'); },
  newspaper(q) { q.R(3, 4, 26, 25, '#e8e4d8'); q.R(5, 7, 22, 5, OUT); for (let y = 15; y < 26; y += 3) q.R(5, y, 12, 1, '#8d97a8'); q.R(19, 15, 8, 8, '#b7b3a6'); q.R(19, 25, 8, 2, '#b3262e'); },
  halfstub(q) { q.P([[10, 8], [29, 8], [29, 25], [9, 25], [13, 20], [8, 17], [13, 13]], '#e8c98a'); q.R(17, 13, 8, 1, OUT); q.R(17, 18, 8, 1, OUT); },
  ticket417(q) { q.R(2, 9, 28, 15, '#e8c98a'); q.L(15, 9, 14, 16, '#7f5438'); q.L(14, 16, 17, 23, '#7f5438'); q.R(5, 12, 1, 5, OUT); q.R(5, 16, 5, 1, OUT); q.R(8, 12, 1, 8, OUT); q.R(20, 13, 7, 1, OUT); q.R(20, 18, 5, 1, OUT); },
  letter5(q) { paper(q, 5, 4, 22, 25); q.R(13, 1, 6, 6, '#c9ced6'); q.R(20, 23, 4, 1, OUT); q.R(20, 23, 1, 4, OUT); q.R(20, 27, 4, 1, OUT); },
  sealed(q) { q.R(3, 8, 26, 18, '#f4ecd4'); q.P([[3, 8], [29, 8], [16, 19]], '#ded1b6'); q.E(16, 18, 4, 4, '#b3262e'); q.R(15, 17, 2, 2, '#e8636f'); },
  letter3(q) { paper(q, 6, 4, 20, 25); q.R(6, 16, 20, 1, '#c9b99a'); q.R(16, 4, 1, 25, '#c9b99a'); },
  watch(q) { q.R(13, 0, 6, 32, '#6a4330'); q.E(16, 16, 9, 9, '#c9a45c'); q.E(16, 16, 7, 7, '#f4efdc'); q.L(16, 16, 12, 19, OUT, 2); q.L(16, 16, 16, 22, OUT); },
  envelopes(q) { [0, 4, 8].forEach(d => { q.R(3 + d / 2, 6 + d, 22, 14, '#f4ecd4'); q.P([[3 + d / 2, 6 + d], [25 + d / 2, 6 + d], [14 + d / 2, 13 + d]], '#ded1b6'); }); },
  symbols(q) { q.R(3, 7, 26, 18, '#c9a878'); q.E(9, 15, 4, 4, OUT); q.E(9, 15, 2, 2, '#c9a878'); q.R(8, 12, 2, 7, OUT); q.P([[20, 10], [25, 20], [15, 20]], OUT); },
  sealstub(q) { paper(q, 6, 6, 20, 20); q.E(22, 18, 7, 7, '#b3262e'); q.R(19, 17, 6, 2, '#f4ecd4'); },
  logbook(q) { q.R(6, 3, 21, 27, '#3f8f87'); q.R(8, 3, 2, 27, '#2f726b'); q.R(13, 8, 11, 8, '#f4efdc'); q.R(15, 11, 7, 2, OUT); },
  badge(q) { q.E(14, 16, 6, 6, '#e9c46a'); q.E(14, 16, 3, 3, '#c98a2e'); q.P([[9, 12], [0, 9], [2, 17], [9, 20]], '#e9c46a'); q.L(20, 11, 24, 14, '#c98a2e', 2); q.L(22, 16, 20, 20, '#c98a2e'); },
  page(q) { paper(q, 5, 3, 22, 27); q.L(5, 12, 27, 17, '#8d97a8'); q.L(14, 3, 18, 30, '#8d97a8'); },
  graph(q) { q.E(7, 16, 4, 12, '#ded1b6'); q.R(7, 5, 22, 23, '#f4ecd4'); q.L(9, 20, 14, 14, '#b3262e', 2); q.L(14, 14, 18, 22, '#b3262e', 2); q.L(18, 22, 27, 8, '#b3262e', 2); },
  letter4(q) { paper(q, 4, 6, 24, 20, '#e8d49a'); q.P([[9, 11], [13, 18], [5, 18]], OUT); q.E(19, 15, 3, 3, OUT); q.E(25, 15, 1, 1, OUT); },
  tape(q) { q.R(2, 7, 28, 19, '#3d4256'); q.R(5, 10, 22, 8, '#f4efdc'); q.E(10, 22, 3, 3, '#c9ced6'); q.E(22, 22, 3, 3, '#c9ced6'); q.R(9, 13, 14, 2, '#b3262e'); },
  ticket(q) { q.P([[3, 8], [22, 8], [18, 13], [23, 17], [19, 20], [22, 25], [3, 25]], '#e8c98a'); q.R(6, 12, 1, 8, OUT); q.R(6, 16, 5, 1, OUT); q.R(10, 12, 1, 8, OUT); q.R(15, 12, 1, 8, OUT); q.R(13, 13, 2, 1, OUT); },
  jacket(q) { q.P([[9, 4], [23, 4], [31, 12], [27, 17], [24, 14], [25, 30], [7, 30], [8, 14], [5, 17], [1, 12]], '#8a5a3c'); q.P([[12, 4], [16, 11], [20, 4]], '#d9d3c4'); q.R(16, 11, 1, 19, '#5f3d2b'); q.R(18, 15, 5, 5, '#704631'); q.R(19, 12, 3, 4, '#fbf3d9'); },
  letter1(q) { paper(q, 6, 2, 21, 28); for (let y = 3; y < 30; y += 3) q.R(6, y, 2, 1, '#241f33'); },
  letter2(q) { paper(q, 5, 3, 22, 27, '#e8d49a'); q.E(16, 24, 7, 3, '#cdb170'); q.E(16, 24, 5, 2, '#e8d49a'); },
  key(q) { q.E(9, 9, 6, 7, '#e0a45a'); q.E(23, 9, 6, 7, '#e0a45a'); q.E(9, 9, 2, 3, '#7f5438'); q.E(23, 9, 2, 3, '#7f5438'); q.R(14, 9, 5, 21, '#c98a2e'); q.R(18, 24, 5, 3, '#c98a2e'); q.R(18, 28, 4, 2, '#c98a2e'); },
  postcard(q) { q.R(2, 6, 28, 20, '#f4ecd4'); q.E(24, 20, 5, 4, '#d9cba4'); q.R(23, 8, 5, 6, '#b3262e'); q.R(5, 11, 14, 1, '#7d6f50'); q.R(5, 16, 9, 1, '#7d6f50'); q.R(15, 15, 5, 3, '#a89a78'); q.R(9, 20, 7, 3, '#a89a78'); },
  stub(q) { q.R(3, 9, 26, 15, '#e8c98a'); for (let y = 10; y < 24; y += 3) q.R(9, y, 1, 2, '#7f5438'); q.R(13, 13, 12, 1, OUT); q.R(13, 18, 3, 1, OUT); q.R(18, 18, 3, 1, OUT); q.R(23, 18, 3, 1, OUT); },
  drawing(q) { q.R(3, 3, 26, 27, '#fbf9ee'); q.R(18, 9, 2, 16, '#6b6f86'); q.E(19, 8, 4, 3, '#ffc857'); q.E(10, 15, 3, 3, '#e8636f'); q.L(10, 18, 10, 24, '#3d6bb0'); q.L(10, 19, 14, 14, '#3d6bb0'); q.D(4, 20, 24, 8, '#9fb4bd'); },
  map(q) { q.P([[3, 5], [29, 3], [28, 29], [5, 27]], '#e8dcb4'); q.L(5, 12, 27, 18, '#a89a78'); q.L(12, 5, 14, 27, '#a89a78'); q.R(18, 18, 7, 9, '#9c633f'); q.R(23, 22, 1, 2, '#f3c860'); },
  vdpil(q) { q.R(4, 8, 24, 18, '#c9a878'); q.R(4, 15, 24, 2, '#b3262e'); q.R(15, 8, 2, 18, '#b3262e'); q.R(7, 10, 6, 4, '#fbf3d9'); q.R(19, 19, 7, 4, '#fbf3d9'); },
  lamp(q) { q.R(11, 3, 10, 3, '#8d97a8'); q.L(9, 6, 22, 6, '#8d97a8'); q.R(9, 8, 14, 3, '#b3262e'); q.E(16, 18, 7, 8, '#c9d6da'); q.E(14, 16, 2, 3, '#e8f1f3'); q.R(9, 25, 14, 5, '#b3262e'); q.R(15, 18, 2, 6, '#6b6f86'); },
  envelope(q) { q.R(3, 9, 26, 18, '#f4ecd4'); q.P([[3, 9], [29, 9], [16, 19]], '#ded1b6'); q.E(16, 18, 4, 4, '#b3262e'); q.R(15, 17, 2, 2, '#e8636f'); },
  tape1(q) { q.E(16, 16, 13, 13, '#8d97a8'); q.E(16, 16, 9, 9, '#4a3a38'); q.E(16, 16, 3, 3, '#e8ecee'); q.R(24, 23, 7, 7, '#f4ecd4'); q.R(27, 24, 1, 5, OUT); },
  screws(q) { [[8, 10], [20, 8], [15, 22]].forEach(([x, y]) => { q.E(x, y, 4, 4, '#c9ced6'); q.R(x - 3, y - 1, 6, 1, OUT); q.R(x - 1, y + 3, 3, 7, '#8d97a8'); }); },
  halfwing(q) { q.P([[27, 12], [2, 7], [8, 15], [4, 17], [14, 22], [27, 22], [24, 17]], '#d9a845'); q.L(24, 15, 6, 10, '#f3d583'); },
  wings(q) { [[-1, 14], [1, 18]].forEach(([s, x]) => q.P([[x, 12], [x + s * 14, 8], [x + s * 11, 15], [x + s * 13, 17], [x + s * 7, 22], [x, 22]], '#d9a845')); q.L(16, 11, 16, 23, OUT); },
  blackbox(q) { q.R(3, 8, 26, 19, '#e0702a'); q.R(3, 8, 26, 4, '#f08a40'); q.R(6, 15, 20, 8, '#3d2a20'); q.E(11, 19, 3, 3, '#c9ced6'); q.E(21, 19, 3, 3, '#c9ced6'); },
  tapes3(q) { [[9, 10], [22, 13], [13, 23]].forEach(([x, y]) => { q.E(x, y, 8, 8, '#8d97a8'); q.E(x, y, 5, 5, '#4a3a38'); q.E(x, y, 2, 2, '#e8ecee'); }); },
  crank(q) { q.R(4, 18, 22, 11, '#6a7a52'); q.E(14, 14, 9, 9, '#8d97a8'); q.E(14, 14, 5, 5, '#4a3a38'); q.L(14, 14, 25, 6, '#c4604a', 3); q.R(23, 2, 5, 5, '#b87d52'); },
  route(q) { q.R(3, 4, 26, 25, '#efe6c8'); q.L(6, 24, 12, 16, '#b3262e', 2); q.L(12, 16, 19, 19, '#b3262e', 2); q.L(19, 19, 26, 8, '#b3262e', 2); [[6, 24], [12, 16], [19, 19], [26, 8]].forEach(([x, y]) => q.E(x, y, 2, 2, '#3d4256')); },
  roster(q) { paper(q, 6, 3, 21, 27); q.L(9, 24, 15, 20, '#2f4a7a'); q.L(14, 25, 22, 20, '#2f4a7a'); q.R(6, 3, 21, 3, '#4a6a8a'); },
  meals(q) { [[3, 17], [17, 17], [10, 7]].forEach(([x, y]) => { q.R(x, y, 12, 10, '#d9b98a'); q.R(x + 5, y, 2, 10, '#b3262e'); q.R(x, y + 4, 12, 2, '#b3262e'); }); },
  handradio(q) { q.R(8, 9, 16, 21, '#3d4c66'); q.R(11, 12, 10, 7, '#c9ced6'); for (let y = 13; y < 19; y += 2) q.R(11, y, 10, 1, '#4a3a38'); q.R(19, 1, 2, 9, '#8d97a8'); q.E(13, 24, 2, 2, '#ffd25e'); q.E(19, 24, 2, 2, '#e0524a'); },
  paperplane(q) { q.P([[2, 14], [30, 4], [17, 28], [13, 19]], '#fbf9ee'); q.P([[13, 19], [30, 4], [16, 22]], '#d9d3c4'); q.L(6, 14, 24, 8, '#6b6f86'); },
  detector(q) { q.L(6, 3, 16, 20, '#7d5a40', 2); q.E(18, 24, 11, 5, '#5d6580'); q.E(18, 23, 8, 3, '#8d97a8'); q.R(4, 2, 6, 4, '#c4604a'); },
  tinbox(q) { q.R(4, 13, 24, 15, '#8d97a8'); q.R(4, 13, 24, 4, '#c9ced6'); q.P([[7, 13], [13, 3], [19, 13]], '#c4604a'); q.E(13, 3, 2, 2, '#f4efdc'); q.R(19, 19, 8, 7, '#e8dcb4'); q.R(21, 21, 4, 1, OUT); },
  cipher(q) { paper(q, 5, 3, 22, 27); [[9, 8], [18, 8], [9, 15], [18, 15], [9, 22], [18, 22]].forEach(([x, y]) => q.R(x, y, 4, 4, '#2f4a7a')); },
  tenletters(q) { [0, 4, 8].forEach(d => { q.R(3 + d, 5 + d, 18, 13, '#f4ecd4'); q.R(12 + d, 12 + d, 7, 4, '#b3262e'); }); q.L(4, 16, 28, 16, '#7d5a40'); },
  stamp(q) { paper(q, 3, 14, 18, 15, '#e8dcb4'); q.R(18, 4, 10, 6, '#623c2a'); q.R(21, 10, 4, 8, '#623c2a'); q.R(16, 18, 14, 6, '#b3262e'); },
  photo(q) { q.R(4, 4, 24, 24, '#fbf9ee'); q.R(6, 6, 20, 18, '#c9a878'); q.E(13, 12, 3, 3, '#7d5a40'); q.R(10, 15, 7, 8, '#7d5a40'); q.E(19, 16, 2, 2, '#7d5a40'); q.R(17, 18, 5, 5, '#7d5a40'); },
  momletter(q) { paper(q, 6, 4, 20, 25); q.E(20, 23, 3, 3, '#b3262e'); },
  biscuitbox(q) { q.R(4, 12, 24, 16, '#b3262e'); q.R(3, 9, 26, 5, '#d3503e'); q.R(9, 17, 14, 7, '#e8c98a'); q.R(5, 25, 4, 2, '#8a5a3c'); q.R(23, 14, 3, 3, '#8a5a3c'); },
  fullmap(q) { q.R(3, 5, 26, 23, '#e8dcb4'); q.L(3, 14, 29, 20, '#4a74bd'); q.R(8, 20, 6, 5, '#8fb07a'); q.R(20, 9, 2, 6, OUT); q.R(23, 11, 4, 4, '#ffc857'); },
  stormlamp(q) { q.R(11, 3, 10, 3, '#8d97a8'); q.R(9, 8, 14, 3, '#b3262e'); q.E(16, 18, 7, 8, '#c9d6da'); q.P([[16, 13], [19, 21], [16, 23], [13, 21]], '#ffb347'); q.R(9, 25, 14, 5, '#b3262e'); },
  callbook(q) { q.R(6, 3, 21, 27, '#3d6bb0'); q.R(6, 3, 4, 27, '#2f5590'); q.R(13, 8, 11, 5, '#f4efdc'); [17, 21, 25].forEach(y => q.R(13, y, 11, 1, '#c9d6e4')); },
  daisyletter(q) { paper(q, 4, 6, 20, 22); paper(q, 7, 4, 20, 22); q.R(21, 7, 4, 5, '#b3262e'); },
  henryletter(q) { paper(q, 6, 3, 20, 26); [9, 13, 17].forEach(y => q.R(9, y, 13, 1, '#2f4a7a')); q.E(20, 24, 2, 2, '#7d5a40'); },
  portlamps(q) { [[4, '#ffd25e'], [13, '#7fe0a8'], [22, '#ff9a8a']].forEach(([x, c]) => { q.R(x + 2, 7, 2, 4, '#5d6580'); q.R(x, 11, 6, 11, c); q.R(x, 22, 6, 3, '#5d6580'); }); },
  deed(q) { paper(q, 4, 3, 24, 27, '#e8dcb4'); q.R(8, 8, 16, 2, '#7d5a40'); q.L(9, 23, 17, 20, '#2f4a7a'); q.E(22, 23, 3, 3, '#b3262e'); },
  mic(q) { q.E(16, 9, 7, 8, '#8d97a8'); q.R(10, 7, 12, 2, '#5d6580'); q.R(14, 17, 4, 10, '#5d6580'); q.R(9, 27, 14, 3, '#3d4256'); },
  newsletter(q) { paper(q, 5, 6, 22, 20); q.P([[5, 6], [27, 6], [16, 17]], '#ded1b6'); q.R(20, 19, 5, 5, '#4f8a6a'); },
  match(q) { q.L(9, 27, 21, 11, '#c9965f', 3); q.E(22, 9, 4, 5, '#ffb347'); q.E(22, 10, 2, 3, '#fff2b8'); },
  mirror(q) { q.E(16, 13, 10, 11, '#d9a845'); q.E(16, 13, 7, 8, '#bfe0ee'); q.L(12, 12, 18, 8, '#fff'); q.R(14, 23, 4, 8, '#d9a845'); },
};
export function icon(id) { return layer(34, 34, c => sprite(c, 1, 1, 32, 32, q => ITEM[id]?.(q))); }
// bản xem to 64×64, vẽ ở lưới mịn
export function iconBig(id) { return layer(66, 66, c => sprite(c, 1, 1, 64, 64, (p, ctx) => { ITEM[id]?.(fine(p)); relief(ctx); })); }
export const hasIcon = id => id in ITEM;
