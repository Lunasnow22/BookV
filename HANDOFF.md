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

## ภาค D (Stoicheia / Magnolia) — เพิ่ม 2026-12-18 · ปรับให้ใช้หน้าเดียวกับภาค V 2026-12-18
- d.html สร้างจาก index.html ด้วย `node scripts/build_d.js` (ห้ามแก้ d.html ตรงๆ แก้ index.html / d/sections.html แล้วรันใหม่) จึงได้ทุกอย่างของภาค V: กระดานบนแผ่นสนาม, หน้าต่างเลือกเด็คแบบรูป, ชี้ค้าง 2 วินาทีเห็นข้อความการ์ด, รูปการ์ด 3D หมุน/ซูม, เล่นอัตโนมัติ (ทอยเต๋า มัลลิแกน การกาด), ค้นหา, สัญลักษณ์
- data/d_mode.js: แปลงข้อมูลภาค D เป็นรูปแบบภาค V (CARDS / DECKS / OPP_DECKS / IMGS / SIM_STATS / SIM3) · IMG_EN = img/d/, SPR_DIR = img/d/s/ · DU (การใช้การ์ดร่วมกันระหว่างเด็ค) · dDeckExtra (ไรด์เด็ค + การ์ดพอไหม ในแท็บเด็คของฉัน)
- app.js / sim/ui2.js ใช้ร่วมกันทั้ง 2 ภาค (เพิ่มที่รองรับ G4, Order, Over Trigger, ไรด์เด็คบนกระดาน, กลุ่ม "เด็คของคุณเอง" ในหน้าต่างเลือกคู่แข่ง) ภาค V ทำงานเหมือนเดิม
- d/sections.html + d/app.js: หน้า "การ์ดที่มี" และ "จัดเด็ค" + สลับหน้า · ทุกการแก้ต้องกดยืนยัน ไม่ยืนยัน (ออกจากหน้า เปลี่ยนเด็ค เปิดใหม่ กดยกเลิก) = กลับค่าที่บันทึกรอบที่แล้ว · localStorage: gd-own (จำนวนการ์ด), gd-decks (เด็คที่แก้), gd-stats (อัตราชนะที่คำนวณใหม่ตอนบันทึกเด็ค ใช้ seed เดียวกับ scripts/d_stats.js ผลจึงตรงกับไฟล์)
- เด็คของผู้ใช้ = ร่างละเด็ค (ผู้ใช้เลือก): dA ร่าง G4 Magnolia Elder (เด็คหลัก) · dB ร่างปกติ Magnolia (เด็คสลับ) · dC ร่างมืด Magnolia Masques (เด็คสลับ ใช้ Forced Growth 4 แทน Stomalia) · เด็คหลัก + เด็คสลับเด็คใดก็ได้ ใช้การ์ดที่มีพอ
- data/d_cards.js: D_CARDS 74 ใบ (59 ใบที่ผู้ใช้มี + 15 ใบจากเด็คทางการ own:0) ข้อความแปลไทยจาก API ทางการ en.cf-vanguard.com · D_DECKS / D_OPP (สูตรทางการ Bushiroad 2 เด็ค)
- sim/engine_d.js: SIMD.simulate(seed, goFirst, myId, opId, maxTurns, quiet) ภาพสนามรูปแบบเดียวกับ engine3 (quiet = ไม่เก็บภาพสนาม ใช้คำนวณอัตราชนะ)
- data/d_stats.js: `node scripts/d_stats.js 400` · data/d_imgs.js + img/d/s/s0.webp: sprite รูปย่อ (ช่องละ 200×291) · img/d/*.webp รูปเต็ม 400–500px (ใหญ่สุดที่หาได้ อัตราส่วนเท่ารูปภาค V)
- img/d/t/ (รูปย่อ 180px แบบเก่า) ไม่ได้ใช้แล้ว รอผู้ใช้ยืนยันก่อนลบ
- จำนวนที่ผู้ใช้มี: D-SD04 ×2 กล่อง, D-BT04 24 ชื่อ ×4, D-BT12 19 ชื่อ ×4 + Masque of Hydragrum ×1 (รวม 273 ใบ)

## สิ่งที่ยังค้าง
- โฟลเดอร์ Downloads\รูป\_to_delete (~300MB) รอผู้ใช้ยืนยันก่อนลบถาวร
- แมตช์ Isabelle ปะทะ Gavrail (engine2) ยังไม่มีภาพการกาดบนช่อง G และ Intercept
- กล่องความสามารถดูจากผลต่างของสนามก่อน/หลัง ยังไม่ได้แสดงตัวเลือกทีละขั้น
- รอข้อมูลการ์ด Premium ที่ผู้ใช้จะส่งมา และผลทัวร์ไทย 2568 (ยังหาไม่เจอ)
- ภาค D: ยังไม่มีรูปภาษาไทย (หาไม่เจอ ใช้รูปอังกฤษ) · เด็คทางการ 2 เด็คเป็นสูตรของ Bushiroad ไม่ใช่ผลทัวร์ (VG-Paradox เป็นหน้า JS อ่านรายการไม่ได้) · ตัวจำลอง D ยังไม่จำลองสกิลเล็ก (Stomalia, Lyouka, Clipping, Order สาย Zorga/Flagburg)

## ข้อตกลงกับผู้ใช้
- คุยภาษาไทยแบบเป็นกันเอง (ชื่อ Ahri) · ไม่ใช้อีโมจิในเว็บ ยกเว้นปุ่มสลับกลางวัน/กลางคืน
- โหลดได้เฉพาะรูปภาพ · ห้ามใช้บัญชีหรือรหัสผ่านของผู้ใช้ · ไม่ลบลายน้ำ
- ก่อนลบไฟล์หรือทำอะไรที่ย้อนกลับไม่ได้ ต้องบอกผลกระทบและรอผู้ใช้ยืนยัน
