# Great Nature ห้องแล็บ: สรุปสำหรับทำงานต่อใน Claude Code

เว็บ: https://claude.ai/artifact/6Wqkr5ZHGitdBLVoN7juBd (เปิด index.html ตรง ๆ ในเบราว์เซอร์ได้เลย ไม่ต้องมีเซิร์ฟเวอร์)

## โครงสร้างไฟล์
- index.html: หน้าเว็บทั้งหมด (CSS อยู่ในไฟล์เดียว) มี 3 หน้า สลับด้วย #hash: หน้าแรก / #decks / #tier
- app.js: การ์ดป๊อปอัป 3D, ไอคอน (ICR/ICZ/ICC), colorize ข้อความ, ตารางเด็ค + heatmap, ค้นหา, โหลดรูปล่วงหน้า
- tier.js: หน้า Tier list (Tier ชุมชน / Tier ของฉัน / คัดลอก-วางเทียบกับเพื่อน) + router
- sim/engine3.js: ตัวจำลองหลัก SIM3.simulate(seed, goFirst, myId, opId) ทุกแมตช์ (มี Stride, ล็อก, G Guardian, Intercept)
- sim/engine2.js: ตัวจำลองละเอียด Isabelle (d1) ปะทะ Gavrail (af)
- sim/ui2.js: กระดานบนแผ่นสนาม, ลูกศรโจมตี, เรสต์, โซลซ้อน, เล่นอัตโนมัติ (ลูกเต๋า, มัลลิแกน, การกาดบนช่อง G), กล่องความสามารถ, ตัวเลือกเด็ค
- data/cards.js, cards_more.js: การ์ด Great Nature · lj_deck.js: Link Joker G-CD04 (d6) · opp_decks.js: 18 เด็คคู่แข่ง
- data/sim_stats.js: อัตราชนะ (สร้างด้วย node scripts/stats.js) · data/imgs.js: แผนที่รูป + sprite · data/tier.js: ข้อมูล Tier
- img/en/*.webp รูปการ์ดเต็ม · img/s/s0-3.webp sprite รูปย่อ · img/tier/ รูป Tier (t0,t1 ย่อ, hd/h0-30 ชัด) · img/ic/ ไอคอน · img/mat.webp แผ่นสนาม · img/back.jpg หลังการ์ด

## สิ่งที่ยังค้าง
- โฟลเดอร์ Downloads\รูป\_to_delete (~300MB) รอผู้ใช้ยืนยันก่อนลบถาวร
- แมตช์ Isabelle ปะทะ Gavrail (engine2) ยังไม่มีภาพการกาดบนช่อง G และ Intercept
- กล่องความสามารถดูจากผลต่างของสนามก่อน/หลัง ยังไม่ได้แสดงตัวเลือกทีละขั้น
- รอข้อมูลการ์ด Premium ที่ผู้ใช้จะส่งมา และผลทัวร์ไทย 2568 (ยังหาไม่เจอ)

## ข้อตกลงกับผู้ใช้
- คุยภาษาไทยแบบเป็นกันเอง (ชื่อ Ahri) · ไม่ใช้อีโมจิในเว็บ ยกเว้นปุ่มสลับกลางวัน/กลางคืน
- โหลดได้เฉพาะรูปภาพ · ห้ามใช้บัญชีหรือรหัสผ่านของผู้ใช้ · ไม่ลบลายน้ำ
- ก่อนลบไฟล์หรือทำอะไรที่ย้อนกลับไม่ได้ ต้องบอกผลกระทบและรอผู้ใช้ยืนยัน
