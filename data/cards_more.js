/* Great Nature ภาค V (ไม่รวม V-Premium) ที่ยังไม่มีในฐานข้อมูลหลัก
   ข้อมูลจากรายการการ์ดเว็บทางการ en.cf-vanguard.com · คำอธิบายไทยแปลจากข้อความภาษาอังกฤษ
   noimg: ยังไม่มีรูปการ์ดในเว็บ */
Object.assign(window.CARDS, {
 hammyan:{n:"Hammsuke's Rival, Jumbo Crayon Hammyan",set:'V-SS08-078',g:3,p:12000,s:0,gift:'Accel',noimg:true,ab:[
  ['ACT','{VC} {1T}','{CB2} และทิ้งการ์ดจากมือ 1 ใบ: ค้นเด็คหาการ์ดที่มีชื่อ "Hammsuke" ชื่อต่างกันกี่ใบก็ได้ คอลลงช่อง {RC} แถวหน้า แล้วสับเด็ค'],
  ['AUTO','{VC}','เมื่อจบการต่อสู้ที่ยูนิตนี้โจมตี ถ้าแวนการ์ดคู่แข่งเป็น G3 ขึ้นไป ทิ้งการ์ดจากมือ 2 ใบ: เปิดการ์ดใบล่างสุดของเด็ค ถ้าเป็น "Pencil Hero, Hammsuke" ให้ไรด์ใบนั้นในสภาพสแตนด์ และยูนิตนั้นไดรฟ์ -1 จนจบเทิร์น']]},
 hammgoroo:{n:"Hammsuke's Rival, Nail Pencil Hammgoroo",set:'V-SS08-079',g:2,p:9000,s:5000,noimg:true,ab:[
  ['AUTO','{VC}/{RC}','เมื่อวางจากมือ {CB1}: ดูการ์ด 3 ใบบนสุดของเด็ค เปิดการ์ดที่มีชื่อ "Hammsuke" ได้สูงสุด 1 ใบขึ้นมือ ที่เหลือวางใต้เด็คตามลำดับที่เลือก'],
  ['ACT','{RC} {1T}','ถ้าแวนการ์ดมีชื่อ "Hammsuke" ให้นำการ์ดชื่อ "Hammsuke" 2 ใบจากดรอปโซนไปไว้ใต้เด็ค: ยูนิตนี้ {P}+3000 จนจบเทิร์น']]},
 hammyuki:{n:"Hammsuke's Teacher, Fountain Pen Hammyuki",set:'V-SS08-080',g:1,p:8000,s:10000,noimg:true,ab:[
  ['AUTO','{VC}','เมื่อวาง ทิ้งการ์ดจากมือ 1 ใบ: ค้นเด็คหา "Pencil Squire, Hammsuke" ได้สูงสุด 1 ใบ คอลลง {RC} แล้วสับเด็ค'],
  ['ACT','{RC} {1T}','ถ้าแวนการ์ดมีชื่อ "Hammsuke" ให้นำการ์ดชื่อ "Hammsuke" 2 ใบจากดรอปโซนไปไว้ใต้เด็ค: {CC1}']]},
 hammy:{n:"Hammsuke's Classmate, Mechanical Pencil Hammy",set:'V-PR-0246',g:1,p:8000,s:0,noimg:true,ab:[
  ['AUTO','{RC}','เมื่อแวนการ์ดที่มีชื่อ "Hammsuke" ถูกวาง {CB1} และนำการ์ดชื่อ "Hammsuke" 1 ใบจากดรอปโซนไปไว้ใต้เด็ค: จั่ว 1 ใบ แล้วเลือกแวนการ์ดเรา 1 ใบ ให้ {P}+5000 และไดรฟ์เป็น 2 จนจบเทิร์น']]},
 ringtail:{n:'Besom Ringtail',set:'V-BT11-027',g:1,p:8000,s:10000,noimg:true,ab:[
  ['AUTO','{RC}','เมื่อโจมตีหรือบูสต์ {CB1}: ทิ้งการ์ดบนสุดของเด็คลงดรอปโซน แล้วเลือกทำตามชนิดการ์ด · ยูนิตปกติ: จั่ว 1 ใบ · ทริกเกอร์: เลือกรีอาร์การ์ดคู่แข่ง 1 ใบรีไทร์ และยูนิตนี้ {P}+5000 จนจบเทิร์น']]},
 babilsaur:{n:'Artiste, Babilsaur',set:'V-PR-0217',g:2,p:9000,s:5000,noimg:true,ab:[
  ['AUTO','{RC}','เมื่อโจมตีเข้า ถ้าแวนการ์ดคู่แข่งเป็น G3 ขึ้นไป แวนการ์ดเรา 1 ใบ {P}+15000 จนจบเทิร์น']]},
 jumbuck:{n:'Sleep Learn Jumbuck',set:'V-PR-0277',g:2,p:9000,s:5000,noimg:true,ab:[
  ['AUTO','{VC}/{RC} {1T}','เมื่อโจมตีแวนการ์ดขณะถูกบูสต์ {SB1}: ทิ้งการ์ดบนสุดของเด็ค แล้วเลือกทำตามชนิด · ยูนิตปกติ: ยูนิตเรา 2 ใบ {P}+5000 จนจบเทิร์น · ทริกเกอร์: เลือกรีอาร์การ์ดคู่แข่งได้สูงสุด 2 ใบรีไทร์'],
  ['AUTO','(มือ)','ตอนเริ่มไรด์เฟส ถ้าแวนการ์ดเราเป็น G1 หรือต่ำกว่า ทิ้งใบนี้: ดู 5 ใบบนสุดของเด็ค เลือกการ์ด G2 หรือต่ำกว่าได้สูงสุด 1 ใบ เปิดแล้วขึ้นมือ แล้วสับเด็ค']]},
 holstein:{n:'Beaker Holstein',set:'V-PR-0121',g:2,p:9000,s:5000,noimg:true,ab:[
  ['AUTO','{RC}','เมื่อวาง: ยูนิตเรา 1 ใบในแถวเดียวกับยูนิตนี้ได้ {P}+3000 และได้ความสามารถ "Boost" จนจบเทิร์น']]},
 siga:{n:'Veteran Janitor, Siga',set:'V-PR-0196',g:1,p:8000,s:10000,noimg:true,ab:[
  ['AUTO','{RC}','เมื่อจบเทิร์นเรา {SB1}: รีไทร์รีอาร์การ์ดของเราทั้งหมดในแถวเดียวกับยูนิตนี้ ถ้ารีไทร์ได้ 2 ใบ ให้เลือกแวนการ์ดเรา 1 ใบ แล้วค้นเด็คหาการ์ดชื่อเดียวกันได้สูงสุด 1 ใบ เปิดแล้วขึ้นมือ แล้วสับเด็ค']]},
 otter:{n:'Stamp Sea Otter',set:'V-PR-0043',g:1,p:8000,s:10000,noimg:true,ab:[
  ['CONT','{RC}','ยูนิตนี้ไม่ถูกรีไทร์ด้วยเอฟเฟกต์การ์ด (แต่ยังถูกเลือกเป็นเป้าได้)']]},
 wombach:{n:'Insurance Doctor, Wombach',set:'V-SS03-070',g:1,p:7000,s:10000,noimg:true,ab:[
  ['AUTO','{RC}','เมื่อยูนิตปกติถูกทิ้งจากบนสุดของเด็คลงดรอปโซน รีไทร์ยูนิตนี้: นำการ์ดใบนั้นขึ้นมือ']]},
 kiwi:{n:'Typing Kiwi',set:'V-PR-0122',g:0,p:5000,s:10000,noimg:true,ab:[
  ['CONT','{RC}','ถ้าเรามีช่อง {RC} เพิ่มเติม ยูนิตนี้ {P}+10000']]},
 cobra:{n:'Triangle Cobra',set:'V-EB04-063',g:0,p:5000,s:15000,t:'crit',noimg:true,ab:[['','','Critical Trigger · โล่ 15000']]},
 pangolin:{n:'Slip Pangolin',set:'V-EB04-065',g:0,p:5000,s:5000,t:'draw',noimg:true,ab:[['','','Draw Trigger · โล่ 5000']]},
 kolwatta:{n:'Fanciful Conception, Kolwatta',set:'V-BT11-087',g:0,p:5000,s:5000,t:'draw',noimg:true,ab:[['','','Draw Trigger · โล่ 5000']]},
 carebat:{n:'Insurance Doctor, Carebat',set:'V-BT11-089',g:0,p:5000,s:20000,t:'heal',noimg:true,ab:[['CONT','','Heal Trigger · ใส่ได้ไม่เกิน 4 ใบ · โล่ 20000']]},
 donkey:{n:'Castanet Donkey',set:'V-BT11-088',g:0,p:5000,s:15000,t:'front',noimg:true,ab:[['','','Front Trigger (ยูนิตแถวหน้าทั้งหมด {P}+10000) · โล่ 15000']]},
 chicken:{n:'Alarm Chicken',set:'V-EB04-066',g:0,p:5000,s:15000,t:'front',noimg:true,ab:[['','','Front Trigger (ยูนิตแถวหน้าทั้งหมด {P}+10000) · โล่ 15000']]},
 chinchilla:{n:'Correction Chinchilla',set:'V-EB10-054',g:0,p:5000,s:15000,t:'front',noimg:true,ab:[['','','Front Trigger (ยูนิตแถวหน้าทั้งหมด {P}+10000) · โล่ 15000']]}
});
