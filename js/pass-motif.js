// Khung vàng cho nước đã sưu tầm đủ thẻ: mỗi nước một họa tiết pixel 11×11 tự vẽ (không dùng hình tải về).
// Thêm nước mới vào Passport thì thêm một họa tiết ở đây.
const PAL = { k: '#2d1f47', w: '#ffffff', r: '#e8452c', R: '#b3262d', y: '#ffd84d', Y: '#c9a227', g: '#3dbb5a', G: '#1f7a3a', b: '#5ab4ff', B: '#2f5fd0', p: '#ff8fc0', P: '#d92f6a', v: '#a98bff', n: '#a8662a', N: '#6b4226', o: '#ff8f3a', c: '#4fd1c5', d: '#9a93c4' };
export const MOTIFS = {
  jp: ['Hoa anh đào', ['....ppp....', '....pPp....', '.pp.ppp.pp.', 'ppPpp.ppPpp', 'pppp.y.pppp', '.pp.yPy.pp.', '....pyp....', '...pp.pp...', '..ppp.ppp..', '..pPp.pPp..', '..pp...pp..']],
  kr: ['Thái cực', ['...rrrrr...', '.rrrrrrrrr.', '.rrrrrrrrr.', 'rrrrrrrrrrr', 'rwwrrrrrrrr', 'BBBBrrrrwwr', 'BBBBBBBBBBB', 'BBBBBBBBBBB', '.BBBBBBBBB.', '.BBBBBBBBB.', '...BBBBB...']],
  cn: ['Đèn lồng', ['.....y.....', '...yyyyy...', '..rrrrrrr..', '.rrRryrRrr.', 'rrRrryrrRrr', 'rrRryyyrRrr', 'rrRrryrrRrr', '.rrRryrRrr.', '..rrrrrrr..', '...yyyyy...', '....y.y....']],
  vn: ['Hoa sen', ['.....p.....', '....pPp....', '....pPp....', '.p..pPp..p.', '.pp.pPp.pp.', '.pPp.P.pPp.', 'p.pPpPpPp.p', 'pp.pPPPp.pp', '.pppyyyppp.', '..GgggggG..', '....ggg....']],
  fr: ['Hoa huệ', ['.....y.....', '....yyy....', '....yYy....', '.yy.yYy.yy.', 'yYYy.Y.yYYy', 'y.yYyYyYy.y', '...yyYyy...', '..yyyyyyy..', '....yYy....', '...yyYyy...', '..yy.y.yy..']],
  us: ['Ngôi sao', ['.....w.....', '....www....', '....www....', 'wwwwwwwwwww', '.wwwwwwwww.', '..wwwwwww..', '...wwwww...', '..wwwwwww..', '..www.www..', '.www...www.', '.w.......w.']],
  eg: ['Kim tự tháp', ['.y.........', 'yyy........', '.y...n.....', '....nyn....', '...nyyYn...', '..nyyyYYn..', '.nyyyyYYYn.', 'nyyyyyYYYYn', 'nnnnnnnnnnn', '...n...n...', '..nnn.nnn..']],
  nz: ['Xoắn koru', ['...ggggg...', '..gg...gg..', '.gg.....gg.', '.g..ggg..g.', 'gg.gg.gg.g.', 'g..g.g.g.g.', 'g..g...g.g.', 'g..ggggg.g.', 'gg......gg.', '.gg....gg..', '..gggggg...']],
  in: ['Bánh xe chakra', ['...BBBBB...', '.BB..B..BB.', '.B.B.B.B.B.', 'B...BBB...B', 'B.BBBBBBB.B', 'BBBBByBBBBB', 'B.BBBBBBB.B', 'B...BBB...B', '.B.B.B.B.B.', '.BB..B..BB.', '...BBBBB...']],
  my: ['Hoa dâm bụt', ['...rrr.....', '..rrrrr.rr.', '..rrrr.rrrr', 'rr.rRrrRrrr', 'rrrrRRRRrr.', 'rrrRRyRRrr.', '.rrrRRyRRr.', '..rRrrrrywr', '.rrrr.rrrwy', '.rrr..rrr..', '......rr...']],
  br: ['Lá rừng', ['........GG.', '......GGgG.', '....GGggGG.', '...GgggGgG.', '..GggGGggG.', '.GggGgggGg.', '.GgGgggGgG.', '.GGggGGggG.', '..GgggggG..', '..nGGGGG...', '.n.........']],
  pt: ['Gạch azulejo', ['BBBBBwBBBBB', 'BwwwBwBwwwB', 'BwBBwBwBBwB', 'BwBwwBwwBwB', 'BBwwByBwwBB', 'wwBByyyBBww', 'BBwwByBwwBB', 'BwBwwBwwBwB', 'BwBBwBwBBwB', 'BwwwBwBwwwB', 'BBBBBwBBBBB']],
  ch: ['Bông tuyết', ['.....w.....', '..w.www.w..', '...w.w.w...', '.w..www..w.', 'ww...w...ww', '.wwwwbwwww.', 'ww...w...ww', '.w..www..w.', '...w.w.w...', '..w.www.w..', '.....w.....']],
  ly: ['Khải hoàn môn', ['nnnnnnnnnnn', 'nyyyyyyyyyn', 'nnnnnnnnnnn', 'yy.y...y.yy', 'yy.y.y.y.yy', 'yyy.....yyy', 'yy.......yy', 'yy.......yy', 'yy.......yy', 'yy.......yy', 'nnn.....nnn']],
  au: ['Boomerang', ['.........oo', '........ooo', '.......ooR.', '......ooo..', '.....ooR...', '....ooo....', '...ooR.....', '..oooo.....', '.ooRooooo..', 'ooo..ooooo.', 'oo.....oooo']],
  ar: ['Mặt trời tháng Năm', ['.....y.....', '.y...y...y.', '..y.yyy.y..', '...yyyyy...', '..yynyny...', 'yyyyyyyyyyy', '..yyynyyy..', '...ynnny...', '..y.yyy.y..', '.y...y...y.', '.....y.....']],
  gh: ['Biểu tượng adinkra', ['.yyy...yyy.', 'y...y.y...y', 'y.y..y..y.y', 'y..y.y.y..y', '.y..yyy..y.', '..yyyYyyy..', '.y..yyy..y.', 'y..y.y.y..y', 'y.y..y..y.y', 'y...y.y...y', '.yyy...yyy.']],
  nl: ['Hoa tulip', ['..r..r..r..', '..rr.r.rr..', '..rrrrrrr..', '..rrRrRrr..', '..rrrrrrr..', '...rrrrr...', '.....g.....', '.g...g...g.', '.gg..g..gg.', '..gg.g.gg..', '...ggggg...']],
  it: ['Vòng nguyệt quế', ['...g...g...', '..gg...gg..', '.gGg...gGg.', '.gg.....gg.', 'gGg.....gGg', 'gg.......gg', 'gGg.....gGg', '.gg.....gg.', '..gGg.gGg..', '...ggrgg...', '....r.r....']],
  sa: ['Cây chà là', ['..gg...gg..', '.gGggggGg..', 'g..gGGg..gg', '..ggnnggg.g', '.g..nn..g..', '....oNo....', '....nn.....', '....Nn.....', '....nn.....', '...NnnN....', '.yyyyyyyyy.']],
  ru: ['Mái củ hành', ['.....y.....', '....yyy....', '.....y.....', '....bBb....', '..bbwBwbb..', '.bbbwBwbbb.', '.bbwbBbwbb.', '..bwbBbwb..', '...wwwww...', '...wkwkw...', '...wwkww...']],
  mg: ['Cây bao báp', ['.g.ggg.g...', 'ggg.g.ggg..', '.n..n..n.g.', '..n.n.n.gg.', '...nnnnn.n.', '....nnnnn..', '....nNnn...', '....nNnn...', '...nnNnnn..', '...nnNnnn..', 'ooooooooooo']],
  ao: ['Sừng linh dương', ['NN.......NN', '.NN.....NN.', '..NN...NN..', '..NN...NN..', '..NN...NN..', '...NN.NN...', '...kkkkk...', '..kwkkkwk..', '...kkkkk...', '....www....', '....kkk....']],
  ca: ['Lá phong', ['.....r.....', '....rrr....', '.r..rrr..r.', '.rr.rrr.rr.', 'r.rrrrrrr.r', 'rrrrrrrrrrr', '.rrrrrrrrr.', '..rrrrrrr..', '.rr..R..rr.', '.....R.....', '.....R.....']],
  lr: ['Quả cacao', ['......gg...', '.....gg....', '....nNn....', '...nnNnn...', '..noNnNon..', '..noNnNon..', '..noNnNon..', '..nnNnNnn..', '...nNnNn...', '....nNn....', '.....n.....']],
};
const cache = new Map();
export function motifUrl(cc) {
  if (cache.has(cc)) return cache.get(cc);
  const m = MOTIFS[cc] || MOTIFS.us, c = document.createElement('canvas');
  c.width = c.height = 13;
  const g = c.getContext('2d');
  g.fillStyle = '#3b2a66'; g.fillRect(0, 0, 13, 13); g.fillStyle = '#ffd84d'; g.fillRect(0, 0, 13, 1); g.fillRect(0, 12, 13, 1); g.fillRect(0, 0, 1, 13); g.fillRect(12, 0, 1, 13);
  m[1].forEach((row, y) => [...row].forEach((ch, x) => { if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x + 1, y + 1, 1, 1); } }));
  const url = c.toDataURL();
  cache.set(cc, url);
  return url;
}
export const motifName = cc => MOTIFS[cc]?.[0] || '';
// bốn góc họa tiết + huy hiệu tên họa tiết, chèn vào khung của nước đã đủ thẻ
export const corners = cc => ['tl', 'tr', 'bl', 'br'].map(p => `<i class="gf-c gf-${p}" style="background-image:url(${motifUrl(cc)})" aria-hidden="true"></i>`).join('');
