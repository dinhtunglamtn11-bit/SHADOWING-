// Đổi dữ liệu dạng chữ của khóa tiếng Nhật thành đối tượng. Mỗi dòng một mục, các ô cách nhau bằng “|”.
const rows = s => s.trim().split('\n').map(r => r.split('|').map(x => x.trim()));
export const letters = s => rows(s).map(([ch, rom, tip]) => ({ ch, rom, tip }));
export const words = s => rows(s).map(([w, rom, vi, kana]) => (kana ? { w, rom, vi, kana } : { w, rom, vi }));
export const kanji = s => rows(s).map(([ch, hv, say, read, vi, ex]) => ({ ch, hv, say, read, vi, ex }));
export const lines = s => rows(s).map(([who, ja, rom, vi]) => ({ who, ja, rom, vi }));
export const sents = s => rows(s).map(([ja, rom, vi]) => ({ ja, rom, vi }));
export const answers = s => rows(s).map(([ja, vi]) => ({ ja, vi }));
