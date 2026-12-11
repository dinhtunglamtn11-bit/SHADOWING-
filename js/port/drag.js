// Kéo thả bằng ngón tay hoặc chuột; chạm một món rồi chạm chỗ muốn đặt cũng được.
// Chạy đúng cả khi khung cảng bị xoay ngang (tìm chỗ thả bằng elementFromPoint theo tọa độ màn hình).
export function dragDrop(root, { item, drop, onDrop, ghostIn }) {
  let from = null, ghost = null, start = null, picked = null, moved = false, eaten = false;
  const clear = () => { ghost?.remove(); ghost = null; from = null; };
  const unpick = () => { picked?.classList.remove('picked'); picked = null; };
  const target = (x, y) => { const el = document.elementFromPoint(x, y)?.closest(drop); return el && root.contains(el) ? el : null; };
  const place = (a, b) => { unpick(); if (a !== b) onDrop(a, b); };
  root.addEventListener('pointerdown', e => {
    const it = e.target.closest(item); if (!it || !root.contains(it) || it.closest('select')) return;
    from = it; moved = false; eaten = false; start = [e.clientX, e.clientY];
    it.setPointerCapture?.(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (!from) return;
    if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8) return;
    if (!moved) { moved = true; unpick(); ghost = from.cloneNode(true); ghost.classList.add('port-ghost'); const src = from.querySelectorAll('canvas'); ghost.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(src[i], 0, 0)); (ghostIn || root).appendChild(ghost); }
    ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
  });
  root.addEventListener('pointerup', e => {
    const a = from, was = moved; clear(); if (!a || !was) return;
    eaten = true; setTimeout(() => { eaten = false; }, 0);
    const b = target(e.clientX, e.clientY); if (b) place(a, b);
  });
  root.addEventListener('pointercancel', clear);
  root.addEventListener('click', e => {
    if (eaten) { eaten = false; e.stopPropagation(); return; }
    if (picked) {
      const b = e.target.closest(drop);
      if (b && root.contains(b)) { e.preventDefault(); e.stopPropagation(); place(picked, b); return; }
    }
    const it = e.target.closest(item);
    if (it && root.contains(it)) { e.stopPropagation(); const same = it === picked; unpick(); if (!same) { picked = it; it.classList.add('picked'); } }
  });
}

// đưa món ở vị trí i tới vị trí j
export const move = (list, i, j) => { const o = [...list], [x] = o.splice(i, 1); o.splice(j, 0, x); return o; };
