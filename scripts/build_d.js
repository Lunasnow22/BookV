/* สร้าง d.html (ภาค D) จาก index.html (ภาค V) ให้หน้าตาและระบบเหมือนกันทุกอย่าง
   ใช้: node scripts/build_d.js   (แก้ index.html แล้วรันใหม่ทุกครั้ง ภาค D จะได้ของใหม่ด้วย)
   ส่วนที่ต่างจากภาค V: ข้อความ, การ์ดหน้าแรก, เมนู (การ์ดที่มี / จัดเด็ค แทน Tier list),
   ข้อมูลการ์ด/เด็ค/รูป (data/d_*.js), ตัวจำลอง (sim/engine_d.js) และไฟล์ d/app.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let n = 0;
const rep = (a, b) => { if (typeof a === 'string' ? !h.includes(a) : !a.test(h)) throw new Error('ไม่เจอ: ' + String(a).slice(0, 80)); h = h.replace(a, b); n++; };

rep('<title>Book V · ห้องสมุดแวนการ์ด</title>', '<title>Book V · ภาค D Stoicheia</title>');
rep('<a href="index.html" class="on" aria-current="page">ภาค V</a><a href="d.html">ภาค D</a>', '<a href="index.html">ภาค V</a><a href="d.html" class="on" aria-current="page">ภาค D</a>');
rep('<a href="#tier" data-nav="tier">Tier list</a>', '<a href="#coll" data-nav="coll">การ์ดที่มี</a><a href="#build" data-nav="build">จัดเด็ค</a>');

/* หน้าแรก */
rep('<h1>ห้องสมุดแวนการ์ด: <span>จัดเด็ค ซ้อมเล่น ค้นการ์ด</span></h1>', '<h1>ภาค D · Stoicheia: <span>Magnolia 3 ร่าง</span></h1>');
rep(/<p>รวมเด็คหลักและเด็คคู่แข่งในห้องสมุด[^<]*<\/p>/, '<p>เด็ค Magnolia 3 ร่างจากการ์ดที่คุณมีจริง (D-SD04 ×2, D-BT04, D-BT12): ร่างปกติ ร่างมืด Masques และร่าง G4 Elder มีตัวจำลองที่เล่นทีละจังหวะจนมีฝ่ายแพ้ นับการ์ดที่มี จัดเด็คแบบกดยืนยัน และคำอธิบายการ์ดภาษาไทย</p>');
rep('<span class="pill">ภาค V</span>', '<span class="pill">ภาค D · overDress</span>');
rep('<span class="pill">Tier list 123 เด็ค</span>', '<span class="pill">การ์ดที่มี <span data-count="own">0</span> ใบ</span>');
rep('<a class="p2" href="#tier">Tier list</a>', '<a class="p2" href="#build">จัดเด็ค</a>');
rep(/<div class="fan" aria-label="แวนการ์ดหลัก">[\s\S]*?<\/div>/, `<div class="fan" aria-label="แวนการ์ดหลัก">
   <button type="button" class="ct" data-card="magnolia"><img src="img/d/magnolia.webp" alt="Sylvan Horned Beast King, Magnolia"></button>
   <button type="button" class="ct" data-card="elder"><img src="img/d/elder.webp" alt="Sylvan Horned Beast Emperor, Magnolia Elder"></button>
   <button type="button" class="ct" data-card="masques"><img src="img/d/masques.webp" alt="Sylvan Horned Beast King of Calamity, Magnolia Masques"></button>
  </div>`);

/* ตัวจำลอง */
rep(/(<h2 id="simh">ตัวจำลอง<\/h2>\s*)<p>[\s\S]*?<\/p>/, `$1<p>เลือกเด็คของคุณ (Magnolia 3 ร่าง) แล้วเลือกคู่แข่ง: เด็คสูตรทางการของ Bushiroad 2 เด็ค หรือเด็คของคุณเองอีกร่าง เกมเล่นไปจนมีฝ่ายแพ้ (ดาเมจ 6 หรือเด็คหมด) กด "ถัดไป" ดูทีละจังหวะ แตะการ์ดเพื่อดูคำอธิบายเต็ม หรือเอาเมาส์ชี้ค้างไว้ 2 วินาทีเพื่อดูข้อมูลย่อ ปุ่มลูกศรซ้าย/ขวาบนคีย์บอร์ดก็ใช้ได้ มุมซ้ายบนของสนามคือไรด์เด็ค</p>`);
rep(/<details style="margin-top:14px"><summary><b>ตัวจำลองนี้ทำอะไรได้[\s\S]*?<\/details>/, `<details style="margin-top:14px"><summary><b>ตัวจำลองนี้ทำอะไรได้ และยังทำอะไรไม่ได้</b></summary><ul>
   <li>กติกาภาค D: ไรด์เด็ค G0–G3 นับรวมใน 50 ใบ ไรด์จากไรด์เด็คจ่ายทิ้งมือ 1 ใบ · Persona Ride (G3 ชื่อเดียวกัน) จั่ว 1 แถวหน้า +10000 · ทริกเกอร์ 16 ใบรวม Over Trigger (+100 ล้าน จั่ว 1) · Sentinel · Normal Order เทิร์นละ 1 ใบ · Blitz Order ใช้ตอนกาด</li>
   <li>สกิลที่จำลองครบ: Magnolia (ตีจากแถวหลัง), Magnolia Elder (ไรด์จากมือทับ Magnolia, ทุกรีอาร์การ์ดตีได้และ Intercept ได้), Magnolia Masques + Masque of Hydragrum (สแตนด์ไรด์ทับตีซ้ำ), Dragontree marker และสกิลรีอาร์การ์ดที่มีผลกับการโจมตี</li>
   <li>ยังไม่จำลอง: สกิลเล็กที่แทบไม่มีผลกับผลแพ้ชนะ (เช่น Stomalia, Lyouka, Clipping) · ทุกการโจมตีตีแวนการ์ด</li>
   <li>เด็คคู่แข่ง "สูตรทางการ" มาจากหน้า deck recipe ของ Bushiroad (Magnolia Elder และ Magnolia Masques) ใช้การ์ดบางใบที่คุณยังไม่มี</li>
   <li>ทั้งสองฝั่งเล่นด้วยกฎตัดสินใจแบบง่าย อัตราชนะจึงไม่ใช่โอกาสชนะคนจริง ใช้ดูลำดับการเล่นและความต่างของแต่ละเด็ค</li>
  </ul></details>`);

/* ตัด Tier list ออก แล้วใส่ส่วน การ์ดที่มี / จัดเด็ค แทน */
rep(/<style>\s*#tmine\[hidden\][\s\S]*?<div id="thov" aria-hidden="true"><\/div>/, fs.readFileSync(path.join(root, 'd', 'sections.html'), 'utf8').trim());

/* สัญลักษณ์: เปลี่ยนของภาค V (Imaginary Gift / ล็อก) เป็นของภาค D */
rep(/<div><b class="gift">Accel<\/b>[^\n]*<\/div>/, '<div><b class="tg to">Over</b> Over Trigger: นำออกจากเกม จั่ว 1 ยูนิต 1 ใบ +100 ล้าน (ใส่ได้ 1 ใบ) · <b class="tg tf">Front</b> แถวหน้า +10000</div>');
rep(/<div><b>ล็อก<\/b>[^\n]*<\/div>/, '<div><b>ไรด์เด็ค</b> G0–G3 อย่างละ 1 ใบ นับรวมใน 50 ใบ ไรด์จากไรด์เด็คจ่ายทิ้งมือ 1 ใบ · <b class="tg tpr">Persona Ride</b> ไรด์ G3 ชื่อเดียวกันทับ: จั่ว 1 แถวหน้า +10000 · <b>Order</b> การ์ดเวท: Normal Order ใช้ในเมนเฟส Blitz Order ใช้ตอนกาด</div>');

/* สคริปต์: ข้อมูลภาค D + ตัวจำลองภาค D + d/app.js แทน Tier list */
rep(/<script src="data\/cards\.js"><\/script>[\s\S]*?<script src="data\/imgs\.js"><\/script>/, '<script src="data/d_cards.js"></script>\n<script src="data/d_imgs.js"></script>\n<script src="data/d_stats.js"></script>\n<script src="data/d_mode.js"></script>');
rep(/<script src="sim\/engine2\.js"><\/script>\r?\n<script src="sim\/engine3\.js"><\/script>/, '<script src="sim/engine_d.js"></script>');
rep('<script src="tier.js"></script>', '<script src="d/app.js"></script>');

h = h.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- ไฟล์นี้สร้างจาก index.html ด้วย node scripts/build_d.js ห้ามแก้ตรงนี้ แก้ index.html หรือ d/sections.html แล้วรันใหม่ -->');
fs.writeFileSync(path.join(root, 'd.html'), h);
console.log(`d.html เขียนแล้ว (แก้ ${n} จุด)`);
