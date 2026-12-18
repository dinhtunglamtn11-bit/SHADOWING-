import { add, setCC } from './pass-kit.js';
import { STYLE } from './style/data.js';
setCC('sh');
// Cửa hàng trang trí · đồ hồ sơ và đồ mới của Lame. Danh mục và điều kiện ở style/data.js; hình vẽ ở js/style/.
for (const r of STYLE) add(1, r.sub, r.id, r.vi, r.en, '', null, { shop: true, price: r.price, deco: r.deco || undefined, sty: r.tier });
