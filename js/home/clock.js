// HOME: đồng hồ "đang dùng app thật". Cây chỉ lớn và đơn chỉ đếm giờ khi app đang mở và có chạm trong 5 phút.
// Đơn hàng dừng đồng hồ khi đang học hoặc ôn. Nhẹ: chỉ cộng vào localStorage, game tự lấy ra khi mở.
export const ACC = 'home:acc';
const STEP = 10, IDLE = 5 * 60e3;
let last = Date.now(), at = Date.now();

export const studying = view => ['player', 'review', 'doc'].includes(view);
export function read() { try { return JSON.parse(localStorage.getItem(ACC)) || { g: 0, o: 0 }; } catch { return { g: 0, o: 0 }; } }
export function add(g, o) { const a = read(); try { localStorage.setItem(ACC, JSON.stringify({ g: a.g + g, o: a.o + o })); } catch { /* bỏ qua */ } }
export function take() { const a = read(); try { localStorage.removeItem(ACC); } catch { /* bỏ qua */ } return a; }

export function start() {
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { last = Date.now(); }, { passive: true, capture: true });
  setInterval(() => {
    const now = Date.now(), passed = Math.min(STEP * 2, Math.round((now - at) / 1000));
    at = now;
    if (document.hidden || now - last > IDLE) return;
    add(passed, studying(document.body.dataset.view) && !document.querySelector('#home') ? 0 : passed);
  }, STEP * 1000);
}
