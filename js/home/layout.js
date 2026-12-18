// HOME: bày đồ trong phòng. Mỗi phòng có số chỗ cố định không chồng nhau; đồ cùng loại với đồ có sẵn thì thay đúng chỗ đó.
// Đồ hết chỗ vẫn là của người dùng (vẫn tính điểm), chỉ không vẽ ra; món bày sau cùng được ưu tiên.

// đồ có sẵn trong tranh: tâm và độ phóng to của món thay vào
export const BUILTIN = {
  bed: { bed: [[110, 42], 1.9], wardrobe: [[24, 160], 1.8], vanity: [[172, 20], 1.35], nightstand: [[51, 18], 1.15], coatRack: [[16, 24], 1.2], rug: [[112, 150], 2] },
  living: { sofa: [[26, 115], 1.9], coffeeTable: [[84, 119], 1.35], aquarium: [[115, 12], 1.5], fireplace: [[40, 12], 1.3], bookcase: [[14, 184], 1.6], floorLamp: [[46, 186], 1.55], beanbag: [[158, 76], 1.1], palm: [[181, 18], 1.1], rug: [[92, 118], 2.5] },
  kitchen: { table: [[108, 138], 1.5] },
};
export const SWAP = {
  'Giường': 'bed', 'Giường tầng': 'bed', 'Giường màn voan': 'bed', 'Giường mây': 'bed', 'Tủ lớn': 'wardrobe', 'Bàn trang điểm': 'vanity', 'Tủ đầu giường': 'nightstand', 'Móc treo đồ': 'coatRack', 'Thảm chân giường': 'rug',
  'Sofa nhỏ': 'sofa', 'Sofa dài': 'sofa', 'Bàn trà': 'coffeeTable', 'Bể cá âm tường': 'aquarium', 'Lò sưởi': 'fireplace', 'Kệ sách': 'bookcase', 'Đèn cây': 'floorLamp', 'Ghế lười': 'beanbag', 'Cau cảnh': 'palm',
  'Thảm tròn': 'rug', 'Thảm dài': 'rug', 'Thảm lông': 'rug', 'Bàn ăn': 'table', 'Khăn trải bàn': 'table',
};
// tượng đã có bục riêng vẽ sẵn ở phòng trưng bày, không vẽ thêm lần nữa
const OWN_SPOT = { show: { 'Tượng Lame': [160, 96] } };
// thảm nằm sát sàn, không chiếm chỗ đứng
const FLOOR = { show: { 'Thảm đỏ': [168, 168] } };
// món luôn đứng sát tường, không chiếm ô giữa phòng
const WALL = { show: { 'Giá huy chương': [54, 18] } };
export const STAND = {
  bed: [[180, 94], [180, 140], [176, 184], [52, 66], [128, 184], [80, 184]],
  living: [[182, 58], [182, 106], [182, 154], [150, 186], [102, 186], [56, 188]],
  kitchen: [[56, 66], [182, 70], [182, 118], [182, 168], [62, 182], [118, 188]],
  show: [[150, 58], [188, 132], [142, 138], [186, 182], [138, 184], [188, 88]],
  garden: [[390, 70], [240, 330], [300, 330], [150, 330], [390, 240], [120, 40], [330, 40], [30, 200]],
};
// đồ vườn đã có chỗ sẵn trong tranh vườn, không xếp chỗ
export const FIXED = ['Hàng rào trắng', 'Đèn lồng vườn', 'Giếng', 'Bù nhìn', 'Cối xay gió', 'Xích đu', 'Ghế đá', 'Tổ ong', 'Nhà kính mini', 'Vòi phun'];
export const short = n => n.replace(/ \(\+\d+%\)$/, '');
export const MAX = { garden: [400, 345], room: [182, 182] };
export const clampPos = (key, p) => { const m = key === 'garden' ? MAX.garden : MAX.room; return [Math.max(18, Math.min(m[0], p[0])), Math.max(18, Math.min(m[1], p[1]))]; };

// list: [{ id, name, f: { off, on, p, tier }, price }] -> món được vẽ (kèm vị trí) và món phải nằm kho
export function layout(key, list) {
  const rank = x => [x.f.on || 0, x.f.tier || 0, x.price || 0];
  const order = list.filter(x => !x.f.off && !(key === 'garden' && FIXED.includes(short(x.name)))).sort((a, b) => { const p = rank(a), q = rank(b); return q[0] - p[0] || q[1] - p[1] || q[2] - p[2]; });
  const shown = [], stored = new Set(), used = new Set(), stand = [];
  for (const x of order) {
    const own = OWN_SPOT[key]?.[x.name], floor = FLOOR[key]?.[x.name], group = BUILTIN[key]?.[SWAP[x.name]] && SWAP[x.name];
    const wall = WALL[key]?.[x.name];
    if (own) continue;
    if (wall) { shown.push({ ...x, p: x.f.p ? clampPos(key, x.f.p) : wall, k: 1 }); continue; }
    if (group) {
      if (used.has(group)) { stored.add(x.id); continue; }
      used.add(group);
      const [p, k] = BUILTIN[key][group];
      shown.push({ ...x, p, k, group });
    } else if (floor) shown.push({ ...x, p: x.f.p ? clampPos(key, x.f.p) : floor, k: 1.3, floor: true });
    else stand.push(x);
  }
  const room = STAND[key] || [];
  const kept = stand.slice(0, room.length);
  stand.slice(room.length).forEach(x => stored.add(x.id));
  // món đã có chỗ riêng giữ nguyên (trừ khi trùng khít món mới hơn), món còn lại vào ô trống
  const taken = [], at = new Map();
  const far = (p, d) => taken.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= d);
  const take = (x, p) => { taken.push(p); at.set(x.id, p); };
  for (const x of kept) if (x.f.p && far(clampPos(key, x.f.p), 10)) take(x, clampPos(key, x.f.p));
  for (const x of kept) if (!at.has(x.id)) take(x, room.find(p => far(p, 28)) || room.find(p => far(p, 10)) || room[0]);
  for (const x of kept) shown.push({ ...x, p: at.get(x.id), k: 1 });
  return { shown, stored };
}
