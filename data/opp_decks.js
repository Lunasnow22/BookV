/* เด็คคู่แข่งภาค V (V-Standard, ไม่รวม V-Premium)
   ชื่อการ์ด/รหัส/พลัง/โล่ จากรายการการ์ดเว็บทางการ en.cf-vanguard.com
   ลิสต์ 50 ใบ "ประกอบตามแนวเด็ค" จากการ์ดหลักของแวนการ์ด ไม่ใช่ลิสต์จากผู้เล่นทัวร์รายคน (ยกเว้น Gavrail)
   meta: 3 เด็คที่บทความ yuyu-tei (ญี่ปุ่น ธ.ค. 2021) ระบุว่าเป็นเด็คหลักของ V-Standard · ความยากของเด็คอื่นวัดจากผลตัวจำลอง (data/sim_stats.js) */
(function () {
  const OC = window.OPP_CARDS;
  // [id, clan, tier, name, gift, vgThai, style, tip, cards{slot:[set,name,g,p,s]}, pf]
  const RAW = [
  ['gp','Gold Paladin',true,'Spectral Duke Dragon','Force',
   [['CONT','{VC}','ถ้ามี "Black Dragon Knight, Vortimer" ในโซล ยูนิตนี้ {P}+1000 และถ้าแวนการ์ดคู่แข่งเป็น G3 ขึ้นไป ยูนิตนี้ {C}+1'],
    ['AUTO','{VC} {1T}','เมื่อจบการต่อสู้ที่ยูนิตนี้โจมตี {CB1} และรีไทร์รีอาร์การ์ดเรา 3 ใบ: สแตนด์ยูนิตนี้ ไดรฟ์ -1 จนจบเทิร์น (ถ้าดาเมจเรามี 4 ใบขึ้นไป ไดรฟ์ +1 แทน)']],
   'แวนการ์ดคริ 2 แล้วสแตนด์ตีซ้ำ ใช้รีอาร์การ์ดเป็นค่าสกิล ทรัพยากรเยอะจาก Sagramore/Percival',
   'ต้องเหลือการ์ดกาดไว้ 2 รอบสำหรับแวนการ์ด อย่าทุ่ม Sentinel กับการตีครั้งแรกถ้ายังไม่จำเป็น',
   {vg:['V-SS07-015','Spectral Duke Dragon',3,12000,0],g3:['V-BT12-020','Bluish Flame Liberator, Percival',3,12000,0],
    g2a:['V-SS07-016','Black Dragon Knight, Vortimer',2,9000,10000],g2b:['V-BT03-018','Flame Wind Lion, Wonder Ezel',2,9000,5000],g2c:['V-BT03-031','All-out Knight, Athels',2,9000,5000],
    g1a:['V-SS07-017','Scout of Darkness, Vortimer',1,8000,10000],g1b:['V-BT03-019','Crimson Lion Beast, Howell',1,8000,10000],g1c:['V-BT03-032','Knight of Vitality, Brennius',1,8000,10000],
    sen:['V-EB03-027','Cladcrest Lion',1,7000,0],st:['V-BT12-064','Knight of Early Dawn, Coel',0,6000,10000],
    cr:['V-BT05-064','Fortune Bell',0,5000,15000],dr:['V-BT12-066','Player of the Holy Pipe, Gerrie',0,5000,5000],fr:['V-BT05-065','Greeting Drummer',0,5000,15000],he:['V-BT12-068','Frontrank Sage, Peiron',0,5000,20000]},
   {cont:{cr:1,oppG3:true,pw:1000},restand:[{cb:1,retireOwn:3,drive:-1,txt:'Duke: จ่าย CB1 + รีไทร์รีอาร์การ์ด 3 ใบ สแตนด์ตีซ้ำ'}],callFill:true}],

  ['bt','Bermuda Triangle',true,'Colorful Pastorale, Fina','Accel',
   [['CONT','{VC}/{RC}','[Melody] ยูนิตนี้ได้ "Intercept" และเมื่อ Intercept ได้ {S}+10000 แชร์ให้ยูนิต [Melody] ทุกใบของเรา'],
    ['ACT','{VC}','{SB2}: ในการต่อสู้เทิร์นนี้ สกิล "เมื่อตีเข้า" ของเราทำงานแม้ตีไม่เข้า']],
   'กดดันเร็วด้วย G1 (Cier, Miep) แล้วจั่ว/ชาร์จทุกครั้งที่ตี เพราะสกิลตีเข้าทำงานแม้โดนกาด กาดก็แข็งเพราะ Intercept ได้โล่ +10000',
   'แข่งกันที่จำนวนการ์ด อย่ารีบใช้ CB ช่วงต้น เก็บโล่สูงไว้ช่วงที่เขามีมือเยอะ',
   {vg:['V-EB05-004','Colorful Pastorale, Fina',3,12000,0],g3:['V-EB05-001','Colorful Pastorale, Sonata',3,13000,0],
    g2a:['V-EB11-005','From Colorful Pastorale, Sonata',2,10000,5000],g2b:['V-EB11-006','From Colorful Pastorale, Canon',2,10000,5000],g2c:['V-EB11-007','From Colorful Pastorale, Serena',2,10000,5000],
    g1a:['V-EB05-006','Top Star, Cier',1,8000,10000],g1b:['V-EB15-030','Prudent Blue, Miep',1,8000,10000],g1c:['V-PR-0130','5 Together, Sonata',1,8000,10000],
    sen:['V-EB11-031','Intact Parasol, Enis',1,7000,0],st:['V-EB05-040','Pure Gifter, Aliche',0,6000,10000],
    cr:['V-EB05-042','Direct Sign, Pursh',0,5000,15000],dr:['V-EB05-044','Joyful A la Carte, Irma',0,5000,5000],he:['V-EB05-045','Handmade Lover, Elena',0,5000,20000]},
   {act:{sb:2,txt:'Fina: จ่าย SB2 สกิล "เมื่อตีเข้า" ทำงานทุกครั้งที่ตี',hitAlways:true},rcHit:{draw:1},guardBonus:10000}],

  ['rp','Royal Paladin',false,'King of Knights, Alfred','Force',
   [['ACT','{VC} {1T}','{CB1}: ค้น "Blaster Blade" 1 ใบคอลขึ้น {RC} ใบนั้น {P}+5000 จนจบเทิร์น แล้วสับเด็ค'],
    ['CONT','{VC}','ในเทิร์นเรา ถ้ามี "Blaster Blade" อยู่บน {RC} ยูนิตนี้ {P}+10000']],
   'ราชาอัศวินเรียก Blaster Blade ขึ้นสนามทุกเทิร์น แวนการ์ดพลังสูงตลอด เล่นตรงไปตรงมา',
   'แวนการ์ดเขาแรงตั้งแต่ต้น (23000 ขึ้นไป + Force) เตรียมกาดแวนการ์ดให้พอทุกเทิร์น',
   {vg:['V-BT01-001','King of Knights, Alfred',3,13000,0],g3:['V-BT01-005','Soul Saver Dragon',3,13000,0],
    g2a:['V-BT01-I01','Blaster Blade',2,10000,5000],g2b:['V-BT05-006','Knight of Truth, Gordon',2,10000,5000],g2c:['V-BT05-015','Great Sage, Barron',2,10000,5000],
    g1a:['V-BT05-007','Knight of the Harp, Tristan',1,8000,10000],g1b:['V-BT05-030','Pluck Enchanter',1,7000,10000],g1c:['V-MB01-016','Wingal',1,8000,10000],
    sen:['V-BT05-029','Indestructible Knight, Earina',1,7000,0],st:['V-BT05-048','Barcgal',0,6000,10000],
    cr:['V-BT05-049','Bringer of Good Luck, Epona',0,5000,15000],dr:['V-BT05-051','Margal',0,5000,5000],he:['V-BT05-052','Yggdrasil Maiden, Elaine',0,5000,20000]},
   {act:{cb:1,callDeck:1,slot:'g2a',pwCalled:5000,txt:'Alfred: CB1 ค้น Blaster Blade คอลขึ้นสนาม +5000'},cont:{pwIf:{slot:'g2a',pw:10000}}}],

  ['kg','Kagero',false,'Dragonic Overlord the End','Force',
   [['AUTO','{VC}','เมื่อจบการต่อสู้ที่ยูนิตนี้โจมตี เลือกทำ 1 อย่าง (อย่างเดิมซ้ำในเทิร์นเดียวไม่ได้) · ถ้ามือ 4 ใบหรือน้อยกว่า {CB1}+{SB1}: สแตนด์ ไดรฟ์ -1 · ถ้าในโซลมีการ์ดชื่อ "Overlord" ทิ้งการ์ดจากมือ 3 ใบ: สแตนด์ (ผลต่อท้ายข้อความเต็มยาว ผมย่อไว้)']],
   'แวนการ์ดตีได้ถึง 3 ครั้งต่อเทิร์น แลกกับการ์ดบนมือ เป็นเด็คตีหนักแบบคลาสสิก',
   'ต้องรับมือแวนการ์ด 3 ครั้ง วางแผนกาดตั้งแต่ต้นเทิร์น ปล่อยรีอาร์การ์ดเข้าได้ถ้าดาเมจยังน้อย',
   {vg:['V-EB07-001','Dragonic Overlord the End',3,13000,0],g3:['V-BT01-003','Dragonic Waterfall',3,13000,0],
    g2a:['V-BT08-009','Igniroad Dragon',2,10000,5000],g2b:['V-EB06-006','Dragon Full-armored Buster',2,10000,5000],g2c:['V-EB06-015','Dragonic Neoflame',2,10000,5000],
    g1a:['V-BT01-020','Dragonic Gaias',1,8000,10000],g1b:['V-BT01-011','Flame of Hope, Aermo',1,8000,10000],g1c:['V-BT01-036','Lizard Soldier, Raopia',1,8000,10000],
    sen:['V-EB07-022','Dragon Dancer, Josee',1,7000,0],st:['V-BT08-063','Lizard Soldier, Conroe',0,6000,10000],
    cr:['V-BT08-064','Angry Horn Dragon',0,5000,15000],dr:['V-BT08-066','Toxophilite Dragon',0,5000,5000],he:['V-BT08-067','Mother Orb Dragon',0,5000,20000]},
   {restand:[{cb:1,sb:1,handMax:4,drive:-1,txt:'Overlord the End: มือ ≤4 จ่าย CB1+SB1 สแตนด์ (ไดรฟ์ -1)'},{discard:3,drive:-1,txt:'Overlord the End: ทิ้งมือ 3 ใบ สแตนด์ตีอีกรอบ'}],holdHand:2}],

  ['nk','Narukami',false,'Dragonic Vanquisher "FULLBRONTO"','Force',
   [['AUTO','{VC}','เมื่อวาง: ยูนิตแถวหน้าทั้งหมด {P}+10000 จนจบเทิร์น'],
    ['AUTO','','เมื่อถูกผนึกจากมือในเทิร์นเรา ถ้าแวนการ์ดเป็น "Dragonic Vanquisher" ทิ้งการ์ดจากมือ 1 ใบ: ไรด์การ์ดนี้แบบสแตนด์ ไดรฟ์ -1 (ข้อความเต็มยาว ผมย่อไว้)']],
   'ไรด์ซ้ำกลางเทิร์นเพื่อตีด้วยแวนการ์ดอีกรอบ และแถวหน้าแรงขึ้นทุกครั้งที่ไรด์',
   'รีอาร์การ์ดเขาจะแรงมากหลังไรด์ซ้ำ อย่าเสีย Sentinel กับรีอาร์การ์ด',
   {vg:['V-BT12-005','Dragonic Vanquisher "FULLBRONTO"',3,12000,0],g3:['V-BT03-023','Dragonic Kaiser Vermillion',3,12000,0],
    g2a:['V-BT12-016','Rockclimb Dragoon',2,9000,5000],g2b:['V-EB12-047','Voltechshred Dragon',2,9000,5000],g2c:['V-BT03-013','Dragonic Deathscythe',2,9000,5000],
    g1a:['V-BT12-028','Chain-bolt Dragoon',1,8000,10000],g1b:['V-BT03-024','Rising Phoenix',1,8000,10000],g1c:['V-BT03-041','Lightning of Hope, Helena',1,8000,10000],
    sen:['V-BT05-042','Dragon Dancer, Eluisa',1,7000,0],st:['V-BT05-076','Barit Dracokid',0,6000,10000],
    cr:['V-BT03-083','Malevolent Djinn',0,5000,15000],dr:['V-BT05-078','Old Dragon Mage',0,5000,5000],fr:['V-BT03-084','Dragon Dancer, Catharina',0,5000,15000],he:['V-BT05-080','Worm Toxin Eradicator, Seiobo',0,5000,20000]},
   {onRide:{front:10000,txt:'FULLBRONTO: แถวหน้าทั้งหมด +10000'},restand:[{discard:1,needVgInHand:true,drive:-1,front:10000,txt:'FULLBRONTO: ไรด์ใบใหม่แบบสแตนด์ แถวหน้า +10000 อีกรอบ'}]}],

  ['ot','Oracle Think Tank',false,'CEO Amaterasu','Protect',
   [['ACT','{VC} {1T}','{CB1}: จั่ว 1 ใบ ดูการ์ดบนสุดของเด็คแล้ววางไว้บนหรือล่างเด็ค'],
    ['AUTO','{VC}/{RC}','เมื่อเราดูเด็คด้วยเอฟเฟกต์ในเทิร์นเรา ยูนิตนี้ {P}+5000 จนจบเทิร์น (ทุกครั้งที่ดู)']],
   'จั่วการ์ดทุกเทิร์นและจัดลำดับเด็ค มือเยอะ กาดแน่น เล่นยาว',
   'เกมจะยาว ต้องรักษาเด็คและ CB ไว้ อย่ารีบใช้สกิลทิ้งการ์ดจนเด็คหมด',
   {vg:['V-BT01-007','CEO Amaterasu',3,12000,0],g3:['V-BT01-002','Imperial Daughter',3,12000,0],
    g2a:['V-BT01-028','Yellow Witch, MeMe',2,9000,5000],g2b:['V-BT01-029','Goddess of Insight, Sotoorihime',2,9000,5000],g2c:['V-BT03-050','Battle Sister, Chouquette',2,9000,5000],
    g1a:['V-BT01-031','Farfalle Magus',1,8000,10000],g1b:['V-BT01-054','Petal Fairy',1,8000,10000],g1c:['V-BT03-053','Miko of Elegance, Fumino',1,8000,10000],
    sen:['V-BT01-032','Ruote Magus',1,7000,0],st:['V-BT01-057','Whiteness Rabbit',0,6000,10000],
    cr:['V-BT01-059','Oracle Guardian, Nike',0,5000,15000],dr:['V-BT01-061','Miracle Kid',0,5000,5000],he:['V-BT01-062','Sphere Magus',0,5000,20000]},
   {act:{cb:1,draw:1,vc:10000,txt:'CEO Amaterasu: CB1 จั่ว 1 ดูเด็คบนสุด แวนการ์ด +5000 ×2 (ดูเด็ค 2 ครั้ง)'},holdHand:5}],

  ['aq','Aqua Force',false,'Blue Storm Supreme Dragon, Glory Maelstrom','Accel',
   [['ACT','{VC} {1T}','{CB1}: จนจบเทิร์น คู่แข่ง Intercept ไม่ได้ และกาดได้ไม่เกิน 1 ใบต่อการต่อสู้ ถ้าในโซลมีการ์ดชื่อ "Maelstrom" ยูนิตแถวหน้าทั้งหมด {P}+10000']],
   'ล็อกให้คุณกาดได้ครั้งละใบเดียว แล้วตีหลายครั้ง',
   'การ์ดโล่ 20000 (Heal/G0 บางใบ) และ Sentinel คือของสำคัญ เพราะใช้ได้ครั้งละใบ',
   {vg:['V-BT11-ASR02','Blue Storm Supreme Dragon, Glory Maelstrom',3,12000,0],g3:['V-BT11-011','One Who Surpasses the Storm, Thavas',3,12000,0],
    g2a:['V-BT11-013','Terrific Coil Dragon',2,9000,5000],g2b:['V-BT11-024','Drifting Flow Fencer',2,9000,5000],g2c:['V-BT11-072','Kelpie Rider, Biron',2,9000,5000],
    g1a:['V-BT11-039','Bubbleball Corporal',1,8000,10000],g1b:['V-BT11-040','Radiate Assault',1,8000,10000],g1c:['V-EB02-016','Battle Siren, Viviana',1,8000,10000],
    sen:['V-EB08-033','Blue Ward Command',1,7000,0],st:['V-BT11-076','Kelpie Rider, Mitros',0,6000,10000],
    cr:['V-BT11-077','Blue Storm Marine General, Despina',0,5000,15000],dr:['V-BT11-078','Loading Brave Shooter',0,5000,5000],fr:['V-BT11-079','Dolphin Soldier of High Speed Raids',0,5000,15000],he:['V-BT11-080','Activate Dracokid',0,5000,20000]},
   {act:{cb:1,front:10000,flags:['กาดได้ 1 ใบต่อการโจมตี'],txt:'Glory Maelstrom: CB1 คุณกาดได้ครั้งละ 1 ใบ แถวหน้า +10000'}}],

  ['gn','Genesis',false,'Cosmic Regalia, CEO Yggdrasil','Protect',
   [['CONT','{VC}/{RC}','รีอาร์การ์ดของเราที่มี divine gauge ได้ "Boost" ถ้ายูนิตนี้อยู่ {VC} ในเทิร์นคู่แข่ง รีอาร์การ์ดพวกนั้นไม่โดนผลการ์ดคู่แข่ง'],
    ['ACT','{VC}/{RC} {1T}','{CB1}: ค้น "Regalia of Fate, Norn" คอลขึ้น {RC} แล้วเอาการ์ดในโซลมาเป็น divine gauge ให้รีอาร์การ์ด (ข้อความเต็มยาว ผมย่อไว้)']],
   'ตั้งสนามเต็มเร็ว รีอาร์การ์ดบูสต์ได้ทุกใบ รีไทร์ไม่ได้ในเทิร์นคุณ',
   'สกิลรีไทร์ของ Great Nature ใช้กับรีอาร์การ์ดที่มี gauge ไม่ได้ ให้เน้นตีแวนการ์ดแทน',
   {vg:['V-BT12-011','Cosmic Regalia, CEO Yggdrasil',3,12000,0],g3:['V-EB04-004','Battle Deity of the Night, Artemis',3,13000,0],
    g2a:['V-BT12-025','Regalia of Fate, Norn',2,10000,5000],g2b:['V-EB04-019','Twilight Hunter, Artemis',2,10000,5000],g2c:['V-SS08-016','Demon Exorcism Regalia, Thrud',2,10000,5000],
    g1a:['V-EB04-020','Bowstring of Heaven and Earth, Artemis',1,8000,10000],g1b:['V-SS08-017','Oblation Regalia, Var',1,8000,10000],g1c:['V-BT07-008','Astraia of the Full Heavens',1,7000,10000],
    sen:['V-BT07-032','Pure White Witch, Solty',1,7000,0],st:['V-BT12-074','Incipient Long Tail',0,6000,10000],
    cr:['V-BT07-055','Mercury of Gravitas',0,5000,15000],dr:['V-BT12-077','White Emperor Witch, Prezzemo',0,5000,5000],he:['V-BT12-078','Aesculapius of Full Recovery',0,5000,20000]},
   {act:{cb:1,callDeck:1,slot:'g2a',txt:'Yggdrasil: CB1 ค้น Norn คอลขึ้นสนาม'},immuneRC:true}],

  ['sp','Shadow Paladin',false,'Phantom Blaster Dragon','Force',
   [['ACT','{VC}','{CB1} และรีไทร์รีอาร์การ์ดเรา 3 ใบ: คู่แข่งเลือกรีไทร์รีอาร์การ์ดตัวเอง 3 ใบ ยูนิตนี้ {P}+15000 {C}+1 จนจบเทิร์น'],
    ['ACT','{VC} {1T}','ถ้าคู่แข่งมีดาเมจ 4 ใบหรือน้อยกว่าและไม่มีรีอาร์การ์ด {SB1} (G3): ให้ดาเมจแวนการ์ดคู่แข่ง 1']],
   'ล้างสนามคุณทีเดียว 3 ใบ แล้วแวนการ์ดคริ 2',
   'อย่าวางรีอาร์การ์ดดี ๆ เกินจำเป็นตอนเขาเป็น G3 เก็บการ์ดสกิลไว้บนมือ แล้วกาดแวนการ์ดคริ 2 ให้ได้',
   {vg:['V-BT02-001','Phantom Blaster Dragon',3,13000,0],g3:['V-BT04-001','Gust Blaster Dragon',3,13000,0],
    g2a:['V-BT02-013','Blaster Rapier',2,9000,5000],g2b:['V-BT02-I01','Blaster Dark',2,10000,5000],g2c:['V-BT04-044','Solbau',2,9000,5000],
    g1a:['V-BT02-014','Blaster Dagger',1,8000,10000],g1b:['V-BT06-007','Transient Revenger, Masquerade',1,8000,10000],g1c:['V-BT10-008','Freezing Witch, Bendi',1,5000,10000],
    sen:['V-BT06-030','Witch of Extirpation, Bheara',1,7000,0],st:['V-BT04-049','Fullbau',0,6000,10000],
    cr:['V-BT04-050','Darkside Trumpeter',0,5000,15000],dr:['V-BT04-052','Howl Owl',0,5000,5000],he:['V-BT04-053','Abyss Healer',0,5000,20000]},
   {act:{cb:1,retireOwn:3,oppRetire:3,vc:15000,vcCr:1,txt:'Phantom Blaster: CB1 + รีไทร์ของตัวเอง 3 ใบ → คุณต้องรีไทร์ 3 ใบ แวนการ์ด +15000 คริ +1'}}],

  ['lj','Link Joker',false,'Schwarzschild Dragon','Force',
   [['ACT','{VC} {1T}','{CB1}: เลือกรีอาร์การ์ดคู่แข่ง 1 ใบ ผนึกคว่ำหน้า'],
    ['ACT','{VC}','{CB1}+{SB1}(G3): เปิดการ์ดในโซนผนึกของคู่แข่งทั้งหมด คู่แข่งคอลการ์ดชื่อเดียวกับใบที่เปิดไม่ได้จนจบเทิร์นของเขา']],
   'ผนึกรีอาร์การ์ดคุณทีละใบ แล้วห้ามคอลการ์ดชื่อซ้ำ ทำให้ตั้งสนามยาก',
   'กระจายชื่อการ์ดที่วาง อย่าพึ่งการ์ดชื่อเดียวมากเกินไป',
   {vg:['V-BT04-009','Schwarzschild Dragon',3,12000,0],g3:['V-BT04-003','Waving Deletor, Greidhol',3,13000,0],
    g2a:['V-BT04-020','Hailing Deletor, Elro',2,10000,5000],g2b:['V-BT08-079','Boundless Torus, Duannulus',2,10000,5000],g2c:['V-EB06-010','Whiteouter, Vect',2,10000,5000],
    g1a:['V-BT04-033','Ill-fate Deletor, Drown',1,8000,10000],g1b:['V-BT04-065','Embroil Deletor, Jaega',1,7000,10000],g1c:['V-BT08-016','Lady Battler of the White Dwarf',1,8000,10000],
    sen:['V-EB07-033','Iron Staff of Forbid Extinguish, Ilinvert',1,7000,0],st:['V-BT04-067','Micro-hole Dracokid',0,6000,10000],
    cr:['V-BT08-086','Axino Dragon',0,5000,15000],dr:['V-BT08-088','Fine-edged Sword of the Silver Way, Gerg',0,5000,5000],he:['V-BT08-089','Juvenile Child of Virtual Particles',0,5000,20000]},
   {act:{cb:1,oppRetire:1,bind:true,txt:'Schwarzschild: CB1 ผนึกรีอาร์การ์ดคุณ 1 ใบ'}}],

  ['ng','Nova Grappler',false,'Ultra Beast Deity, Illuminal Dragon','Accel',
   [['AUTO','{VC} {1T}','เมื่อจบการต่อสู้ที่รีอาร์การ์ดเราตีไม่เข้า {CB1}: สแตนด์ยูนิตนั้น {P}+10000 แล้วให้ตีแวนการ์ดคู่แข่งอีกครั้ง'],
    ['AUTO','{VC}/{RC} {1T}','เมื่อการโจมตีของยูนิตอื่นของเราตีเข้า ยูนิตนี้ {P}+15000 จนจบเทิร์น']],
   'กาดแล้วโดนตีซ้ำ ไม่กาดแวนการ์ดก็แรงขึ้น บังคับให้ต้องเลือกเสียอย่างใดอย่างหนึ่ง',
   'ช่วงดาเมจน้อย ปล่อยรีอาร์การ์ดแรก ๆ เข้าไปเลย จะได้ไม่โดนสแตนด์ตีซ้ำ',
   {vg:['V-EB07-006','Ultra Beast Deity, Illuminal Dragon',3,12000,0],g3:['V-BT01-004','Perfect Raizer',3,12000,0],
    g2a:['V-BT01-022','Hi-powered Raizer Custom',2,9000,5000],g2b:['V-BT01-039','Burstraizer',2,9000,5000],g2c:['V-BT07-069','Gaingain X2',2,9000,5000],
    g1a:['V-BT01-023','Raizer Custom',1,8000,10000],g1b:['V-BT07-023','Unknown Adamski',1,8000,10000],g1c:['V-BT11-010','Extreme Battler, Arashid',1,8000,10000],
    sen:['V-BT01-041','Hate Reflector',1,7000,0],st:['V-BT01-076','Tap the Hyper',0,6000,10000],
    cr:['V-BT01-079','Shining Lady',0,5000,15000],dr:['V-BT01-081','Three Minutes',0,5000,5000],fr:['V-BT01-082','Cannon Ball',0,5000,15000],he:['V-BT01-084','Wall Boy',0,5000,20000]},
   {rcRestand:{cb:1,pw:10000},hitVc:15000}],

  ['mk','Murakumo',false,'Dueling Dragon King, ZANGEKI','Force',
   [['CONT','{VC}','ถ้ามี "Left Arrester" ในแถวหน้า ยูนิตนี้ {P}+5000 · ถ้ามี "Right Arrester" ในแถวหน้า ยูนิตนี้ {C}+1'],
    ['CONT','{VC}','ถ้าในโซลมีการ์ดชื่อ "Dueling Dragon" คู่แข่งคอลการ์ดจากมือลง {GC} ได้แค่ G0']],
   'ไรด์ ZANBAKU ก่อนแล้วไรด์ ZANGEKI ทับ หลังจากนั้นคุณกาดได้แค่ G0 แวนการ์ดคริ 2',
   'Sentinel ที่เป็น G1 ใช้ไม่ได้ ต้องพึ่ง Ponbelly/Cable Sheep (G0) และทริกเกอร์ เก็บ G0 ไว้บนมือ',
   {vg:['V-BT04-002','Dueling Dragon King, ZANGEKI',3,12000,0],g3:['V-BT02-002','Dueling Dragon, ZANBAKU',3,12000,0],
    g2a:['V-BT02-029','Left Arrester',2,9000,5000],g2b:['V-BT02-028','Right Arrester',2,9000,5000],g2c:['V-BT06-017','Central Arrester',2,9000,5000],
    g1a:['V-BT04-058','Jamming Impeder',1,8000,10000],g1b:['V-BT09-033','Backward Arrester',1,8000,10000],g1c:['V-BT02-030','Stealth Beast, Million Rat',1,8000,10000],
    sen:['V-BT02-031','Stealth Fiend, Hamper Gapper',1,7000,0],st:['V-BT02-055','Stealth Beast, Cat Devil',0,6000,10000],
    cr:['V-BT02-056','Stealth Beast, Moon Edge',0,5000,15000],dr:['V-BT02-058','Stealth Beast, Cat Rouge',0,5000,5000],fr:['V-BT02-059','Fox Tamer, Izuna',0,5000,15000],he:['V-BT02-061','Stealth Fiend, Yukihime',0,5000,20000]},
   {ride3:['g3','vg'],reRide:true,cont:{needSoul:'g3',flags:['กาดได้แค่ G0'],pwIf:{slot:'g2a',pw:5000},crIf:{slot:'g2b',cr:1}}}],

  ['gb','Granblue',false,'Vampire Princess of Night Fog, Nightrose','Force',
   [['AUTO','{VC}','เมื่อรีอาร์การ์ดเราโจมตีหรือบูสต์ ยูนิตนั้น {P}+5000 จนจบการต่อสู้ แล้วรีไทร์ตอนจบการต่อสู้'],
    ['AUTO','{VC}','เมื่อโจมตี {CB1}: เลือก 1 คอลัมน์ คอลการ์ดจากดรอปได้ 2 ใบลงคอลัมน์นั้น ถ้าแวนการ์ดคู่แข่งเป็น G3 ขึ้นไป ยูนิตนี้ {P}+10000']],
   'รีอาร์การ์ดตีแล้วตาย แต่ดึงกลับจากดรอปมาตีใหม่ได้ ตีหลายครั้งต่อเทิร์น',
   'ไม่ต้องรีไทร์รีอาร์การ์ดเขา (เขาดึงกลับมาได้) เก็บทรัพยากรไว้กาดแทน',
   {vg:['V-BT09-002','Vampire Princess of Night Fog, Nightrose',3,12000,0],g3:['V-BT09-045','Skeleton Pirate Skipper',3,12000,0],
    g2a:['V-BT09-015','Pirate Swordsman, Colombard',2,9000,5000],g2b:['V-BT09-027','Seven Seas Pillager, Nightspinel',2,9000,5000],g2c:['V-BT09-046','Witch Doctor of Languor, Negrolazy',2,9000,5000],
    g1a:['V-BT09-049','Witch Doctor of Powdered Bone, Negrobone',1,8000,10000],g1b:['V-EB02-025','Evil Shade',1,8000,10000],g1c:['V-BT09-016','Tommy the Ghostie Brothers',1,8000,10000],
    sen:['V-EB02-026','Retreat Francine',1,7000,0],st:['V-BT09-090','Undying Departed, Grenache',0,6000,10000],
    cr:['V-BT09-092','Mortal Mimic',0,5000,15000],dr:['V-BT09-093','Guner Francette',0,5000,5000],he:['V-BT09-094','Good Luck Charm Banshee',0,5000,20000]},
   {rcAtk:{pw:5000,retire:true},vcAtk:{cb:1,callDrop:2,pw:10000,oppG3:true,txt:'Nightrose: CB1 คอล 2 ใบจากดรอป แวนการ์ด +10000'}}],

  ['nn','Neo Nectar',false,'White Lily Musketeer, Cecilia','Accel',
   [['ACT','{VC} {1T}','{CB1} และรีไทร์รีอาร์การ์ดเรา 1 ใบ: ดู 5 ใบบนสุด คอลได้ 2 ใบขึ้น {RC} แล้วสับเด็ค ถ้าในโซลมี G3 คอลได้ 3 ใบ และแถวหน้า 3 ใบ {P}+10000']],
   'เรียกยูนิตจากเด็คขึ้นสนามทีละหลายใบ เล่นง่าย เหมาะหัดตั้งรับ',
   'เด็คตรงไปตรงมา ใช้ฝึกนับโล่และกาดแบบ 2 pass',
   {vg:['V-EB03-003','White Lily Musketeer, Cecilia',3,12000,0],g3:['V-EB10-008','Peony Musketeer, Martina',3,13000,0],
    g2a:['V-EB03-008','Pansy Musketeer, Sylvia',2,10000,5000],g2b:['V-EB03-030','Lily of the Valley Musketeer, Kaivant',2,10000,5000],g2c:['V-EB10-009','Peony Musketeer, Toure',2,10000,5000],
    g1a:['V-EB03-009','Lily of the Valley Musketeer, Rebecca',1,8000,10000],g1b:['V-EB03-017','Dandelion Musketeer, Mirkka',1,8000,10000],g1c:['V-EB10-059','Anthurium Musketeer, Gastone',1,8000,10000],
    sen:['V-EB03-033','Guardian Force Fist Deity, Oni Burdoc',1,7000,0],st:['V-EB03-062','Broccolini Musketeer, Kirah',0,6000,10000],
    cr:['V-EB03-063','Night Queen Musketeer, Daniel',0,5000,15000],dr:['V-EB03-065','Dancing Sunflower',0,5000,5000],he:['V-EB03-066','Watering Elf',0,5000,20000]},
   {act:{cb:1,retireOwn:1,callDeck:3,front:10000,txt:'Cecilia: CB1 + รีไทร์ 1 ใบ ดู 5 ใบคอลขึ้นสนาม 3 ใบ แถวหน้า +10000'}}],

  ['dp','Dimension Police',false,'Ultimate Dimensional Robo, Great Daiyusha','Force',
   [['AUTO','{VC}','เมื่อวาง: ยูนิตแถวหน้า 3 ใบ {P}+10000 จนจบเทิร์น'],
    ['AUTO','(มือ)','เมื่อจบการต่อสู้ที่แวนการ์ด G3 ของเราโจมตี ถ้าพลังยูนิตนั้น 45000 ขึ้นไปและไม่ได้วางเทิร์นนี้ {CB1}: ไรด์การ์ดนี้แบบสแตนด์ {P}+10000']],
   'แวนการ์ดพลังสูงมาก ถ้าแรงถึง 45000 จะไรด์ใบใหม่ตีอีกรอบ',
   'พลังสูงแต่คริปกติ กาดด้วยโล่ให้พอแล้วเก็บ Sentinel ไว้ใบเดียวก็พอ',
   {vg:['V-EB02-001','Ultimate Dimensional Robo, Great Daiyusha',3,12000,0],g3:['V-BT08-037','Super Dimensional Robo, Daiarm',3,13000,0],
    g2a:['V-BT08-039','Dimensional Robo, Daidumper',2,10000,5000],g2b:['V-BT08-069','Dimensional Robo, Daiboard',2,12000,0],g2c:['V-BT08-070','Dimensional Robo, Gofire',2,9000,5000],
    g1a:['V-BT08-040','Dimensional Robo, Daijacker',1,8000,10000],g1b:['V-BT08-041','Dimensional Robo, Daiscooper',1,8000,10000],g1c:['V-BT08-071','Dimensional Robo, Gobiker',1,8000,10000],
    sen:['V-EB02-022','Masked Police, Elvino',1,7000,0],st:['V-BT08-074','Metalborg, Blackboi',0,6000,10000],
    cr:['V-BT08-075','Dimensional Robo, Dairacer',0,5000,15000],dr:['V-BT08-077','Furry Monster, Momomohja',0,5000,5000],he:['V-BT08-078','Cosmic Hero, Grandrescue',0,5000,20000]},
   {onRide:{front:10000,txt:'Great Daiyusha: แถวหน้า +10000'},restand:[{cb:1,needVgInHand:true,needPow:45000,drive:0,vc:10000,txt:'Great Daiyusha: แวนการ์ดแรงถึง 45000 จ่าย CB1 ไรด์ใบใหม่แบบสแตนด์ +10000'}]}],

  ['tk','Tachikaze',false,'Ravenous Dragon, Gigarex','Force',
   [['AUTO','{VC}','เมื่อโจมตี: วางการ์ดบนสุดของเด็คคว่ำเป็น equip gauge ให้รีอาร์การ์ดเราใบละ 1 ยูนิตนี้ {P}+5000 ต่อรีอาร์การ์ด 1 ใบ'],
    ['ACT','{VC}','ทิ้ง equip gauge 5 ใบ: รีอาร์การ์ดแถวหน้า 3 ใบ {P}+5000 ถ้าคู่แข่งมีดาเมจ 4 ใบหรือน้อยกว่า ให้ดาเมจคู่แข่ง 1 (ข้อความเต็มยาว ผมย่อไว้)']],
   'สนามยิ่งเต็มแวนการ์ดยิ่งแรง สะสม gauge แล้วยิงดาเมจตรงได้',
   'ระวังดาเมจที่เข้าแบบกาดไม่ได้ ช่วงดาเมจ 4 อย่าปล่อยการโจมตีเข้าง่าย ๆ',
   {vg:['V-EB01-001','Ravenous Dragon, Gigarex',3,12000,0],g3:['V-BT10-003','Emperor Dragon, Gaia Emperor',3,12000,0],
    g2a:['V-BT10-010','Zealous Horn Dragon, Dilophopyro',2,9000,5000],g2b:['V-BT10-035','Regiment Dragon, Regiodon',2,9000,5000],g2c:['V-BT10-061','Electric Cannon Dragon, Diplorail',2,9000,5000],
    g1a:['V-BT10-011','Prism Bird',1,8000,10000],g1b:['V-BT10-036','Darting Dragon, Bluesprint',1,8000,10000],g1c:['V-BT10-063','Loading Dragon, Achelocargo',1,8000,10000],
    sen:['V-EB01-023','Stronghold Dragon, Robustops',1,7000,0],st:['V-BT10-065','Minimum Carno',0,6000,10000],
    cr:['V-BT10-066','Savage Aggressor',0,5000,15000],dr:['V-BT10-067','Savage Selector',0,5000,5000],fr:['V-BT10-068','Pack Dragon, Tinyrex',0,5000,15000],he:['V-BT10-069','Younger Parasound',0,5000,20000]},
   {vcAtk:{pwPerRC:5000,gauge:true,txt:'Gigarex: ได้ gauge และแวนการ์ด +5000 ต่อรีอาร์การ์ด'},gaugeShot:{need:5,front:5000,dmg:1}}],

  ['pm','Pale Moon',false,'Masked Magician, Harri','Accel',
   [['AUTO','{VC}','เมื่อวาง: เลือกช่อง {RC} เพิ่มเติม 1 ช่องให้เป็น "เวที" จนจบไฟต์'],
    ['ACT','{VC} {1T}','{CB1} และทิ้งการ์ดจากมือ 1 ใบ: คอลการ์ด "Magia Doll" ชื่อต่างกัน 2 ใบจากโซลขึ้น {RC} ใบนั้น {P}+5000 (ข้อความเต็มยาว ผมย่อไว้)']],
   'เก็บยูนิตไว้ในโซลแล้วดึงขึ้นมาตีพร้อมกันหลายใบ',
   'เทิร์นที่เขาดึงจากโซลจะมีตัวตีเพิ่มทันที เผื่อการ์ดกาดไว้ 1 ใบ',
   {vg:['V-BT09-001','Masked Magician, Harri',3,12000,0],g3:['V-BT02-004','Golden Beast Tamer',3,12000,0],
    g2a:['V-BT09-041','Magia Doll, Prana',2,9000,5000],g2b:['V-BT09-011','Card Dealer, Jacqueline',2,9000,5000],g2c:['V-BT09-023','Lore Pigeon, Pop',2,9000,5000],
    g1a:['V-BT09-075','Magia Doll, Darkside Mirror Master',1,8000,10000],g1b:['V-BT09-076','Magia Doll, Flying Peryton',1,8000,10000],g1c:['V-BT09-024','Moonlight Melody Tamer, Betty',1,8000,10000],
    sen:['V-BT02-041','Entire Monkey',1,7000,0],st:['V-BT02-078','Entertain Messenger',0,6000,10000],
    cr:['V-BT02-079','Dynamite Juggler',0,5000,15000],dr:['V-BT02-081','Rainbow Magician',0,5000,5000],fr:['V-BT02-082','Skyhigh Walker',0,5000,15000],he:['V-BT02-084','Candy Clown',0,5000,20000]},
   {act:{cb:1,discard:1,callDeck:2,pwCalled:5000,txt:'Harri: CB1 + ทิ้ง 1 คอล Magia Doll 2 ใบ +5000'}}],
  ];

  const TT = { cr: 'crit', dr: 'draw', fr: 'front', he: 'heal' };
  const ROLE = { vg: 'แวนการ์ดหลักของเด็ค', g3: 'G3 สำรอง', sen: 'Sentinel (กันการโจมตีได้ทั้งหมด 1 ครั้ง)', st: 'ยูนิตเริ่มต้น (G0)' };
  const decks = [];
  for (const [id, clan, meta, name, gift, vgab, style, tip, cards, pf] of RAW) {
    const keys = {};
    for (const slot in cards) {
      const [set, n, g, p, s] = cards[slot];
      const k = id + '_' + slot; keys[slot] = k;
      const t = TT[slot];
      OC[k] = { n, set, g, p, s, opp: true, noimg: true, clan, deck: name, ...(t ? { t } : {}), ...(slot === 'sen' ? { sent: true } : {}), ...(slot === 'vg' ? { gift } : {}),
        ab: slot === 'vg' ? vgab : [['', '', t ? `${{ crit: 'Critical', draw: 'Draw', front: 'Front', heal: 'Heal' }[t]} Trigger · โล่ ${s.toLocaleString()}` : (ROLE[slot] || 'การ์ดในเด็ค') + ' · ยังไม่ได้ใส่คำอธิบายสกิลใบนี้']] };
    }
    // build 50: G3 8 · G2 11 · G1 14 (Sentinel 4) · G0 17
    const list = [], add = (slot, n) => { if (keys[slot] && n > 0) list.push([keys[slot], n]); };
    add('vg', 4); add('g3', 4);
    const g2 = ['g2a', 'g2b', 'g2c'].filter(x => keys[x]), g1 = ['g1a', 'g1b', 'g1c'].filter(x => keys[x]);
    let need2 = 11, need1 = 10;
    g2.forEach(x => { const m = Math.min(4, need2); add(x, m); need2 -= m; });
    need1 += need2; // ถ้า G2 มีไม่ถึง 3 แบบ ย้ายจำนวนที่เหลือไปเป็น G1
    g1.forEach(x => { const m = Math.min(4, need1); add(x, m); need1 -= m; });
    add('sen', 4); add('st', 1);
    const fr = !!keys.fr;
    add('cr', fr ? 4 : 8); if (fr) add('fr', 4); add('dr', 4); add('he', 4);
    const tot = list.reduce((a, x) => a + x[1], 0);
    if (tot !== 50) console.warn('deck size', id, tot);
    decks.push({ id, clan, meta, name, vg: keys.vg, starter: keys.st, keys, list, style, tip, gift, pf });
  }
  // Angel Feather Gavrail (ลิสต์ทัวร์จริง) — ใช้การ์ดชุดเดิม
  Object.values(OC).forEach(c => { if (c.opp && !c.clan) { c.clan = 'Angel Feather'; c.deck = 'Black Shiver, Gavrail'; } });
  decks.unshift({ id: 'af', clan: 'Angel Feather', meta: true, name: 'Black Shiver, Gavrail', vg: 'gavrail', starter: 'peniel', list: window.OPP_DECK.list, real: true,
    style: 'รับดาเมจให้ตัวเองเพื่อเปิดสกิล ได้การ์ดขึ้นมือ แล้วปิดท้ายด้วย Hamiel ที่ห้ามใช้ Sentinel',
    tip: 'เก็บการ์ดโล่สูงไว้บนมือรับ Hamiel ช่วงคุณมีดาเมจ 3 ขึ้นไป',
    gift: 'Protect', pf: { act: { cb: 1, sb: 1, front: 10000, selfDmg: 2, txt: 'Gavrail: CB1+SB1 รับดาเมจตัวเอง 2 ใบ ครบ 3 ใบใหม่ แถวหน้า +10000' }, hamiel: 'hamiel' } });
  window.OPP_DECKS = decks;
})();
