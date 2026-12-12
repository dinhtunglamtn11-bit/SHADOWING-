// Khóa tiếng Trung từ số 0, chương 1 (15 bài). Gộp ba tệp dữ liệu.
import { PART1 } from './data1.js';
import { PART2 } from './data2.js';
import { PART3 } from './data3.js';

export const CHAPTER = { id: 'zh1', n: 1, title: 'Chương 1 · Pinyin, chữ Hán đầu tiên và làm quen', minutes: '45–60', deck: 'Tiếng Trung từ số 0' };
export const PASS = 0.8;
// số bài lấy từ mã bài: sau này chèn bài bổ sung thì đặt mã kiểu z7a, KHÔNG đổi mã đã phát hành
export const LESSONS = [...PART1, ...PART2, ...PART3].map(l => ({ no: l.id.slice(1).toUpperCase(), ...l }));
