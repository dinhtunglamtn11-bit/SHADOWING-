// Khóa tiếng Nhật từ số 0, chương 1 (10 bài). Gộp hai tệp dữ liệu.
import { PART1 } from './data1.js';
import { PART2 } from './data2.js';

export const CHAPTER = { id: 'ja1', n: 1, title: 'Chương 1 · Chữ kana và làm quen', minutes: '45–60', deck: 'Tiếng Nhật từ số 0' };
export const PASS = 0.8;
export const LESSONS = [...PART1, ...PART2];
