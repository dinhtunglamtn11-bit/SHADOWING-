// 9 giao diện app Hiếm / Huyền thoại: mã, màu nằm trong rare.css (:root[data-skin=rr1…rr9]), lớp chuyển động do deco.js vẽ.
import { BY_ID } from './data.js';
export const RARE_SKINS = Array.from({ length: 9 }, (_, i) => {
  const it = BY_ID['sh-sk-r' + (i + 1)];
  return { id: it.id, val: 'rr' + (i + 1), vi: it.vi, en: it.en, fx: 'rr' + (i + 1), rare: i + 1 };
});
