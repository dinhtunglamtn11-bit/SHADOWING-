import { add, setCC } from './pass-kit.js';
import { RARE } from './rare/data.js';
setCC('sh');
// Cửa hàng trang trí · hàng Hiếm / Huyền thoại. Danh mục và điều kiện ở rare/data.js; hình vẽ nét mượt ở js/rare/.
for (const r of RARE) add(1, r.sub, r.id, r.vi, r.en, r.note, null, { shop: true, price: r.price, deco: r.deco || undefined, val: r.deco && r.deco !== 'skin' && r.deco !== 'title' ? 'r' + r.deco + r.n : undefined, rare: r.tier });
