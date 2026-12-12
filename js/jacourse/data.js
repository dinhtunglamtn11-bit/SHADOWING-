// Khóa tiếng Nhật từ số 0, chương 1 (14 bài). Gộp ba tệp dữ liệu.
import { PART1 } from './data1.js';
import { PART2 } from './data2.js';
import { PART3 } from './data3.js';

export const CHAPTER = { id: 'ja1', n: 1, title: 'Chương 1 · Chữ kana và làm quen', minutes: '45–60', deck: 'Tiếng Nhật từ số 0' };
export const PASS = 0.8;
// thứ tự học. Bài bổ sung mang số phụ (7A, 9A…) để số bài cũ và thư mục thẻ “Bài N” không đổi
const ORDER = ['j1', 'j2', 'j3', 'j4', 'j5', 'j6', 'j7', 'j7a', 'j8', 'j9', 'j9a', 'j9b', 'j9c', 'j10'];
const ALL = [...PART1, ...PART2, ...PART3];
export const LESSONS = ORDER.map(id => ({ no: id.slice(1).toUpperCase(), ...ALL.find(l => l.id === id) }));
