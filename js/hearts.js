// Hàng trái tim: mỗi tim là một ngày (6 ngày trước → hôm nay). Đủ 7/7 thì nhận quà.
// Quà ghi vào sổ xu chung (bonusq) theo mã 'heart:ngày', nên hai máy cùng ngày chỉ nhận một lần.
import { addDays } from './util.js';
import * as freeze from './freeze.js';
import * as bonus from './bonusq.js';

export const GIFT = 111;

// ngày dùng vé nghỉ không tính là tim đỏ
export function week(m, goalSec, today) {
  const { frozen } = freeze.calc(m, goalSec, today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6), rest = frozen.has(date);
    return { date, rest, on: !rest && freeze.studied(m.get(date)) };
  });
}

export const lastClaim = log => Object.keys(log).filter(k => k.startsWith('heart:')).map(k => k.slice(6)).sort().pop() || '';
// ngày sớm nhất được nhận tiếp: đủ 7 ngày mới sau lần nhận trước
export const nextFrom = log => (lastClaim(log) ? addDays(lastClaim(log), 7) : '');
export const ready = (days, log, today) => days.every(d => d.on) && today >= nextFrom(log);
export const claim = (days, today) => ready(days, bonus.ledger(), today) && bonus.grant('heart:' + today, GIFT);
