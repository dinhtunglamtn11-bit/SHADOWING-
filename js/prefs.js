// Cài đặt học (đồng bộ giữa các máy). Ngôn ngữ đang chọn lưu riêng từng máy.
import * as store from './store.js';
import { simp } from './util.js';

// hideSub: 0 = hiện phiên âm + nghĩa, 1 = ẩn nghĩa, 2 = ẩn cả hai
export const prefs = { rate: 1, loop: false, autopause: false, hideSub: 0, goalMin: 15, goalQ: 20, newPerDay: 10, cardListen: false, ttsRate: 0.9, simpOnly: true, wordLead: 30, hwLevel: 'mid', srs: 'fsrs', retention: 0.9, sfx: 1, sfxVol: 0.6, sfxKind: 'glass', ansSfx: 1, hmSfx: 1, hmAmb: 1, vols: {} };

// Chữ Trung luôn là giản thể (chỉ áp dụng cho tiếng Trung, không đụng tới kanji tiếng Nhật)
export const zhText = (s, lang) => (lang === 'zh' && prefs.simpOnly && s ? simp(s) : s);

export function loadPrefs() {
  const { u, deleted, ...p } = store.get('prefs', 'main') || {};
  Object.assign(prefs, p);
  prefs.hideSub = prefs.hideSub === true ? 2 : (+prefs.hideSub || 0); // bản cũ lưu true/false
}
// Âm lượng riêng từng mục (0–1, mặc định 1 = 100%), nhân với âm lượng chung (tiếng: sfxVol, nhạc: thanh Âm lượng nhạc).
// Tiếng: ui (nút bấm), ans (đúng/sai), fx (hiệu ứng, đóng dấu), jl (tiếng JETLAG), pomo (Pomodoro), splash (màn chờ).
// Nhạc: tên danh sách trong music.js (bg, world, story, game, jetlag, combo, streak, stamp).
export const volOf = k => { const v = prefs.vols?.[k]; return v == null || !isFinite(+v) ? 1 : Math.max(0, Math.min(1, +v)); };
export function setVol(k, v) { prefs.vols = { ...(prefs.vols || {}), [k]: Math.max(0, Math.min(1, +v || 0)) }; }
export function savePrefs() { store.put('prefs', 'main', { ...prefs }); }
