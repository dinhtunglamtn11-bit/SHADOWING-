// Đổi dữ liệu dạng chữ của khóa tiếng Trung thành đối tượng. Mỗi dòng một mục, các ô cách nhau bằng “|”.
const rows = s => s.trim().split('\n').map(r => r.split('|').map(x => x.trim()));
export const sounds = s => rows(s).map(([ch, say, tip]) => ({ ch, say, tip }));
export const words = s => rows(s).map(([w, py, vi, hv]) => (hv ? { w, py, vi, hv } : { w, py, vi }));
export const hanzi = s => rows(s).map(([ch, py, hv, n, vi, ex]) => ({ ch, py, hv, n: +n, vi, ex }));
export const lines = s => rows(s).map(([who, zh, py, vi]) => ({ who, zh, py, vi }));
export const sents = s => rows(s).map(([zh, py, vi]) => ({ zh, py, vi }));
export const answers = s => rows(s).map(([zh, py, vi, alt]) => (alt ? { zh, py, vi, alt } : { zh, py, vi }));
