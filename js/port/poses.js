// Dáng phụ: mỗi nhân vật có một dáng riêng, thỉnh thoảng làm trên cảnh (NV01…NV30).
import { layer, sprite, OUT } from './art.js';
import { body, BODY_SIZE } from './people.js';

export const PAD = 12; // chỗ chừa quanh người cho đồ cầm, tay giơ

// vẽ thêm trên dáng đứng; toạ độ theo thân người (đầu ở khoảng x15 y11, chân ở y45)
const ACT = {
  mia: q => { [[-6, 38], [4, 41], [24, 39], [33, 42]].forEach(([x, y]) => { q.R(x, y, 9, 6, '#fbf3d9'); q.R(x + 4, y + 2, 2, 2, '#b3262e'); }); q.R(9, 28, 12, 7, '#fbf3d9'); }, // ngồi phân thư
  walter: q => { q.R(11, 6, 12, 9, '#6b6f78'); q.L(22, 20, 17, 13, '#6f8596', 3); }, // quay đi
  ruby: q => { [0, 3, 6].forEach(d => { q.R(-3 + d, 24 - d, 6, 9, '#fbf3d9'); q.R(-2 + d, 26 - d, 4, 1, '#b3262e'); }); }, // đếm vé
  henry: q => { q.R(26, 19, 5, 8, '#5d6580'); q.L(28, 27, 28, 36, '#4a3428', 2); q.L(33, 17, 36, 14, OUT); q.L(33, 22, 37, 22, OUT); }, // run tay cầm micro
  sunny: q => { q.R(10, -9, 26, 15, '#fbf3d9'); q.E(18, -3, 3, 3, '#f2c23a'); q.L(26, 3, 31, -4, '#4a74bd', 2); }, // giơ tranh
  felix: q => { q.L(9, 38, 0, 45, '#4b4f6b', 3); [-8, 34, 40].forEach(x => q.R(x, 46, 5, 2, '#fbf3d9')); }, // đo bước chân
  arthur: q => { q.L(24, 22, 33, 14, '#c9a45c', 2); q.R(32, 7, 5, 6, '#ffd25e'); q.R(33, 4, 3, 4, '#ff9a3c'); }, // thắp đèn
  tom: q => { q.R(22, -4, 6, 2, '#8d97a8'); q.R(25, -2, 2, 2, '#8d97a8'); q.R(22, 0, 6, 2, '#8d97a8'); q.R(8, 11, 4, 1, OUT); q.R(18, 11, 4, 1, OUT); }, // ngủ gật
  noah: q => { q.L(36, 0, 12, 48, '#c9a45c', 2); q.R(2, 46, 30, 2, '#8fd3ff'); }, // chèo đò
  nora: q => { q.R(12, 17, 6, 5, '#8c4a3a'); q.R(30, 18, 3, 16, '#4a3428'); q.R(28, 13, 7, 7, '#5d6580'); q.R(9, 14, 2, 5, '#8fd3ff'); q.R(20, 14, 2, 5, '#8fd3ff'); }, // khóc, hét vào micro
  cole: q => { q.R(-2, 40, 36, 3, '#6a4430'); q.R(0, 37, 8, 5, '#4a3428'); q.R(24, 37, 8, 5, '#4a3428'); }, // ngồi bệt
  hazel: q => { [[30, 30, 0], [36, 38, 1], [28, 43, 2]].forEach(([x, y]) => { q.R(x, y, 8, 6, '#fbf3d9'); q.L(x + 1, y + 4, x + 6, y + 1, '#b3262e'); }); }, // đánh rơi đồ thị
  stella: q => { [[4, -2], [22, -6], [38, 0], [46, -4]].forEach(([x, y]) => { q.R(x, y, 1, 3, '#fff2b8'); q.R(x - 1, y + 1, 3, 1, '#fff2b8'); }); }, // nằm đếm sao
  rosie: q => { q.R(25, 32, 8, 7, '#e8e4d8'); q.R(33, 34, 2, 3, '#e8e4d8'); q.R(23, 40, 14, 2, '#9c633f'); [28, 31].forEach(x => q.R(x, 26, 1, 4, '#fff')); }, // đặt cốc
  hugo: q => { q.R(8, 6, 15, 12, '#3d2a20'); q.R(10, 1, 11, 6, '#fbf9ee'); }, // quay lưng giấu mắt
  leo: q => { [[28, 4], [34, 12]].forEach(([x, y]) => { q.E(x, y, 2, 2, '#fff2b8'); q.L(x + 2, y, x + 2, y - 6, '#fff2b8'); }); q.L(24, 28, 20, 34, '#f4efdc', 2); }, // đánh đàn
  ivy: q => { q.R(6, 15, 4, 3, '#e8636f'); q.R(20, 15, 4, 3, '#e8636f'); }, // đỏ mặt
  jack: q => { q.R(-6, 28, 10, 10, '#c4604a'); q.R(26, 30, 11, 9, '#8a6246'); q.E(15, 20, 4, 3, '#e8c98a'); }, // vác vali, ăn bánh
  black: q => { q.R(0, 24, 5, 4, '#f4efdc'); q.E(34, 30, 7, 7, '#8d97a8'); q.L(34, 30, 40, 24, '#c9ced6', 2); }, // xắn tay áo quay máy
  oliver: q => { q.L(24, -2, 29, -2, '#8d97a8'); q.L(29, -2, 24, 3, '#8d97a8'); q.L(24, 3, 29, 3, '#8d97a8'); q.R(8, 11, 4, 1, OUT); q.R(18, 11, 4, 1, OUT); }, // ngủ gục
  lily: q => { [[28, 12], [34, 6]].forEach(([x, y]) => { q.E(x, y, 2, 1, '#c9a8d8'); q.L(x + 2, y, x + 2, y - 5, '#c9a8d8'); }); }, // ngân nga
  clara: q => { q.R(10, 14, 2, 6, '#8fd3ff'); q.R(19, 14, 2, 6, '#8fd3ff'); q.R(12, 18, 7, 2, '#fff'); }, // cười rồi khóc
  max: q => { q.R(-6, 40, 44, 5, '#5d6580'); q.E(34, 28, 6, 6, '#8d97a8'); q.L(34, 28, 40, 34, '#c9ced6', 2); }, // chui gầm, quay tay
  bella: q => { q.L(-6, 48, 2, 4, '#c9a45c', 2); q.L(2, 48, 10, 4, '#c9a45c', 2); for (let y = 10; y < 48; y += 8) q.L(-4 + (48 - y) / 6, y, 4 + (48 - y) / 6, y, '#c9a45c'); q.R(30, 6, 2, 4, '#8fd3ff'); }, // run trên thang
  grace: q => { q.E(32, 24, 7, 7, '#c9a45c'); q.E(32, 24, 5, 5, '#bcdde4'); q.L(28, 29, 23, 33, '#6a4330', 2); }, // cúi soi
  grant: q => { q.R(24, 28, 12, 5, '#374537'); q.R(22, 33, 16, 2, '#241f33'); q.R(9, 2, 13, 4, '#6b6f78'); }, // bỏ mũ
  elias: q => { q.R(5, 20, 20, 18, '#8a5a3c'); q.L(15, 20, 15, 37, '#6a4330'); q.R(12, 18, 3, 4, '#c4d0dc'); }, // nhận áo
};
export const POSED = Object.keys(ACT);

export function pose(who) {
  const [w, h] = BODY_SIZE[who], base = body(who);
  return layer(w + PAD * 2, h + PAD * 2, c => {
    c.imageSmoothingEnabled = false;
    if (who === 'mia') c.drawImage(base, 0, 0, base.width, base.height - 9, PAD - 1, PAD + 8, base.width, base.height - 9); // ngồi xuống sàn
    else c.drawImage(base, PAD - 1, PAD - 1);
    sprite(c, PAD - 8, PAD - 10, w + 16, h + 14, q => { ACT[who]({
      R: (x, y, ...r) => q.R(x + 8, y + 10, ...r), E: (x, y, ...r) => q.E(x + 8, y + 10, ...r), L: (x, y, a, b, ...r) => q.L(x + 8, y + 10, a + 8, b + 10, ...r), P: (pts, col) => q.P(pts.map(([x, y]) => [x + 8, y + 10]), col),
    }); });
  });
}

// Pip: đậu vai Lame, nghiêng đầu, mổ (bay đã có sẵn trong cảnh)
export function pipPose(img, kind, t) {
  return layer(img.width + 8, img.height + 8, c => {
    c.imageSmoothingEnabled = false;
    const a = kind === 'tilt' ? -.35 : kind === 'peck' ? (Math.floor(t / 6) % 2 ? .75 : .25) : 0;
    c.translate(img.width / 2 + 4, img.height - 4); c.rotate(a); c.drawImage(img, -img.width / 2, -img.height + 8);
  });
}
