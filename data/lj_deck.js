/* Link Joker · G Character Deck 04 "เด็คผู้รุกรานจากต่างดาว" (G-CD04, วางขายเฉพาะไทย เม.ย. 2025)
   รายการการ์ด/จำนวน: Cardfight!! Vanguard Wiki · ค่าพลัง/สกิล: หน้าการ์ดใน wiki (แปลไทยโดยย่อ)
   มี G zone (Stride) แยกจากเด็คหลัก 50 ใบ */
(function () {
  const C = window.CARDS;
  const set = n => 'G-CD04-' + String(n).padStart(3, '0');
  const L = (k, n, no, g, p, s, extra, ab) => { C['lj6_' + k] = Object.assign({ n, set: set(no), g, p, s, clan: 'Link Joker', lj: true, ab }, extra || {}); };
  // G zone (G4)
  L('origorem', 'Progenitor Dragon of Horizon Limit, Origorem', 1, 4, 15000, 0, { gunit: true }, [['CONT', '(G zone)', 'การ์ดนี้ถูกพลิกหงายด้วยสกิลไม่ได้ ถ้าใบนี้หงายอยู่ Stride ได้โดยไม่ต้องจ่ายค่า Stride'], ['AUTO', '{VC}', 'เมื่อโจมตี {CB1}: พลังของยูนิตคู่แข่งทุกใบกลายเป็น 0 จนจบเทิร์น']]);
  L('deluge', 'Death Star-vader, Chaos Breaker Deluge', 2, 4, 15000, 0, { gunit: true }, [['ACT', '{VC} {1T} GB3', '{SB1} + ทิ้งการ์ดจากมือ: ถ้าหัวใจมีชื่อ "Chaos" คู่แข่งเลือกการ์ดบนมือ 2 ใบวางลง {RC} คนละช่องแบบถูกล็อก แล้วถ้าดาเมจคู่แข่ง ≤4 เลือกใบที่ถูกล็อก 1 ใบ คู่แข่งเอาใบนั้นลงดาเมจคว่ำหน้า']]);
  L('baryoend', 'Nebula Dragon, Baryoend Dragon', 3, 4, 15000, 0, { gunit: true }, [['AUTO', '{VC}', 'เมื่อวาง พลิกการ์ดใน G zone หงาย 1 ใบ: ลบ marker ทุกอันบนช่องของคู่แข่งและ Protect ทุกใบบนมือคู่แข่ง ยูนิตนี้ {P}+10000 {C}+1 ต่อ 1 อันที่ลบได้ (ลบ Accel แล้วช่องนั้นหาย ยูนิตบนช่องถูกรีไทร์)']]);
  L('glueball', 'Death Star-vader, Glueball Dragon', 4, 4, 15000, 0, { gunit: true }, [['ACT', '{VC} {1T}', '{SB1}: ถ้าหัวใจมีชื่อ "Star-vader" คู่แข่งเลือกรีอาร์การ์ดของตัวเองไปล็อก จำนวนเท่ากับการ์ดหงายใน G zone เรา'], ['CONT', '{VC} GB3', 'ยูนิตแถวหน้าที่มีชื่อ "Star-vader" {P}+3000 ต่อการ์ดคู่แข่งที่ถูกล็อก 1 ใบ']]);
  L('alththani', 'Death Star-vader, Chaos Universe Alththani', 5, 4, 15000, 0, { gunit: true }, [['AUTO', '', 'เมื่อวางบน {VC} ถ้าหัวใจมีชื่อ "Chaos" {SB1}: คู่แข่งเลือกรีอาร์การ์ด 2 ใบไปล็อก ถ้าล็อกไม่ครบ 2 ใบ เราจั่ว 2 และยูนิตเรา 2 ใบ {P}+2000']]);
  L('destiny', 'Genesis Beast, Destiny Guardian', 6, 4, 0, 15000, { gguard: true }, [['AUTO', '', 'G Guardian · เมื่อวางลง {GC} ปลดล็อกการ์ดได้สูงสุด 2 ใบ ถ้าปลดได้ 2 ใบ ใบนี้ {S}+10000']]);
  L('cosmowheel', 'Large Wheel of the Cosmos, Cosmo Wreath', 7, 4, 0, 15000, { gguard: true }, [['AUTO', '', 'G Guardian · เมื่อวางลง {GC} {CB1}: คู่แข่งเลือกรีอาร์การ์ดแถวหลังไปล็อก ถ้าล็อกได้ ใบนี้ {S}+5000']]);
  L('desthergen', 'Genesis Machine Deity, Desthergen', 8, 4, 0, 15000, { gguard: true }, [['AUTO', '', 'G Guardian · เมื่อวางลง {GC} ถ้ามีการ์ดถูกล็อก 2 ใบขึ้นไป {SB1}: จั่ว 1']]);
  // main deck
  L('chaosbreaker', 'Star-vader, Chaos Breaker Dragon', 9, 3, 13000, 0, { gift: 'Force' }, [['CONT', '{VC}/{RC}', 'ในเทิร์นเรา ถ้าคู่แข่งมีการ์ดถูกล็อก ยูนิตนี้ {P}+10000'], ['ACT', '{VC} {1T}', '{CB1}: คู่แข่งได้ Imaginary Gift Force II แล้วเราเลือกรีอาร์การ์ดคู่แข่ง 1 ใบไปล็อก'], ['AUTO', '{VC}', 'เมื่อการ์ดที่ล็อกของคู่แข่งถูกปลดล็อก {SB1}: รีไทร์ยูนิตที่ปลดล็อก 1 ใบ เราจั่ว 1 คู่แข่งลบ marker/Protect รวม 2 อัน และเราได้ Force ตามจำนวนที่ลบ']]);
  L('cbclose', 'Star-vader, Chaos Breaker Close', 10, 3, 11000, 0, {}, [['AUTO', '', 'Stride bonus: เมื่อวางบน {VC} ทิ้ง "Star-vader" จากมือ 1 ใบ: Soul Charge 1 และล็อกรีอาร์การ์ดคู่แข่ง 1 ใบ'], ['AUTO', '', 'เมื่อถูกทิ้งจากมือ ถ้าหัวใจมีชื่อ "Chaos" {SB1}: คู่แข่งเลือกการ์ดบนมือ 1 ใบวางลง {RC} แบบถูกล็อก']]);
  L('nordstrom', 'Nordstrom Dragon', 11, 3, 13000, 0, {}, [['AUTO', '{RC}', 'เมื่อวาง ถ้าแวนการ์ดเป็น <Cyber Dragon> เลือกรีอาร์การ์ดคู่แข่ง G2 ขึ้นไป 1 ใบไปผนึกคว่ำหน้า แล้วรีไทร์ใบนี้: {CC1}']]);
  L('freezeray', 'Star-vader, Freezeray Dragon', 12, 3, 10000, 0, {}, [['AUTO', 'LB4', 'เมื่อรีอาร์การ์ดคู่แข่งถูกล็อกด้วยการ์ดเรา ยูนิตนี้ {P}+3000'], ['AUTO', '{VC}', 'เมื่อมีการ์ดเข้าดาเมจเรา เลือกรีอาร์การ์ดคู่แข่งได้สูงสุด 1 ใบไปล็อก']]);
  L('zirconium', 'Bisection Star-vader, Zirconium', 13, 2, 10000, 5000, {}, [['AUTO', '{VC}/{RC}', 'เมื่อวาง ถ้าแวนการ์ดมีชื่อ "Star-vader" {CB1}: คู่แข่งเอาการ์ดบนสุดของเด็คลง {RC} ว่างแบบถูกล็อก ถ้าลงแถวหลัง เราจั่ว 1 และใบนี้ {P}+10000'], ['CONT', '{RC}', 'ถ้าแวนการ์ดคู่แข่ง G3+ และมีการ์ดถูกล็อก แวนการ์ดเรามีคริติคอลตั้งต้นเป็น 2']]);
  L('colonymaker', 'Star-vader, Colony Maker', 14, 2, 9000, 5000, {}, [['AUTO', '', 'เมื่อวางบน {RC} ถ้าแวนการ์ดเป็น Link Joker และคู่แข่งมีการ์ดถูกล็อก {CB1}: ค้นเด็คหา "Star-vader" G1 หรือต่ำกว่า 1 ใบคอลขึ้น {RC}']]);
  L('photon', 'Companion Star Star-vader, Photon', 15, 2, 9000, 5000, {}, [['AUTO', '', 'เมื่อวางบน {RC} ถ้าแวนการ์ดมีชื่อ "Star-vader" และคู่แข่งมีการ์ดถูกล็อก เลือกรีอาร์การ์ดคู่แข่ง 1 ใบไปล็อก']]);
  L('dubnium', 'Fierce Attack Star-vader, Dubnium', 16, 2, 9000, 5000, {}, [['AUTO', '{RC}', 'จบเทิร์นเรา {SB1} + รีไทร์ใบนี้: คู่แข่งเลือกรีอาร์การ์ดไปล็อก 1 ใบ'], ['AUTO', '{RC} GB2', 'เมื่อโจมตี ถ้าแวนการ์ดมีชื่อ "Chaos" {CB1}: คู่แข่งเลือกจะวางการ์ดบนมือลง {RC} แบบถูกล็อกหรือไม่ ถ้าไม่วาง เราจั่ว 1 และใบนี้ {P}+10000']]);
  L('mulepton', 'Star-vader, Mulepton', 17, 2, 8000, 5000, {}, [['AUTO', '', 'เมื่อวางบน {RC} ถ้าแวนการ์ดมีชื่อ "Star-vader" และคู่แข่งมีการ์ดถูกล็อก {CB2}: เลือก {RC} ว่างของคู่แข่ง 1 ช่อง คู่แข่งเอาการ์ดบนมือ 1 ใบลงช่องนั้นแบบถูกล็อก']]);
  L('cravingclaw', 'Star-vader, Craving Claw', 18, 1, 8000, 10000, {}, [['AUTO', '{VC}/{RC}', 'เมื่อการโจมตีของใบนี้หรือที่ใบนี้บูสต์ตีเข้าแวนการ์ด ดู 5 ใบบนสุด เอา "Star-vader" ขึ้นมือได้ 1 ใบ'], ['ACT', '{RC}', 'ถ้าแวนการ์ดคู่แข่ง G3+ เอาใบนี้เข้าโซล: ปลดล็อกการ์ดคู่แข่ง 1 ใบ แล้วล็อกรีอาร์การ์ดอีกใบแทน']]);
  L('darkgates', 'Opener of Dark Gates', 19, 1, 8000, 10000, {}, [['AUTO', '{RC}', 'เมื่อวาง ถ้าคู่แข่งมีรีอาร์การ์ด 2 ใบหรือน้อยกว่า {SB1}: ดู 2 ใบบนสุด คอลการ์ดเกรดไม่เกินแวนการ์ดคู่แข่งได้ 1 ใบ ที่เหลือวางใต้เด็ค']]);
  L('whitedwarf', 'Lady Battler of the White Dwarf', 20, 1, 8000, 10000, {}, [['CONT', '{VC}/{RC}', 'ในเทิร์นเรา ถ้ามีการ์ดคว่ำหน้าในโซนผนึกหรือบนช่องของผู้เล่นคนไหนก็ได้ ยูนิตนี้ {P}+5000'], ['AUTO', '{VC}/{RC}', 'เมื่อวางจากมือ ดู 5 ใบบนสุด เอา G3 ขึ้นมือได้ 1 ใบ แล้วทิ้ง 1 ใบ']]);
  L('penrose', 'Star-vader, Penrose Gate', 21, 1, 7000, 5000, {}, [['AUTO', '', 'นับเป็นค่า Stride ได้เท่ากับ G3 · เมื่อถูกทิ้งเป็นค่า Stride ถ้าแวนการ์ดมีชื่อ "Chaos" {SB1}: ดู 7 ใบบนสุด เอาการ์ดชื่อ "Chaos" ขึ้นมือได้ 1 ใบ']]);
  L('metonaxe', 'Star-vader, Metonaxe Dragon', 22, 1, 7000, 5000, {}, [['AUTO', '{RC} GB1', 'เมื่อบูสต์ ถ้าคู่แข่งมีการ์ดถูกล็อก 2 ใบขึ้นไป ใบนี้ {P}+4000 และถ้าตีเข้าแวนการ์ด เลือกการ์ดล็อก 1 ใบให้ไม่ถูกปลดตอนจบเทิร์นถัดไปของคู่แข่ง']]);
  L('zinc', 'Turmoil Star-vader, Zinc', 23, 1, 7000, 5000, {}, [['ACT', '{RC}', 'เอาใบนี้เข้าโซล: ถ้าแวนการ์ดมีชื่อ "Chaos" และคู่แข่งมีการ์ดถูกล็อก {CC1} ×2 และ Soul Charge 2']]);
  L('mineralsearcher', 'Lady Searcher of Planetary Minerals', 24, 1, 6000, 5000, {}, [['AUTO', '', 'เมื่อวางลง {GC} ปลดล็อกการ์ดได้ 1 ใบ ถ้าปลด ใบนี้ {S}+5000']]);
  L('carbon', 'Involution Star-vader, Carbon', 25, 0, 5000, 10000, {}, [['AUTO', '', 'Forerunner: เมื่อถูกไรด์ทับด้วยการ์ดเผ่าเดียวกัน คอลใบนี้ขึ้น {RC} ได้'], ['ACT', '{RC}', 'เอาใบนี้เข้าโซล: ถ้าคู่แข่งมีการ์ดถูกล็อก ค้นเด็คหา "Star-vader" G1 หรือต่ำกว่า (ไม่ใช่ใบนี้) คอลขึ้น {RC}']]);
  L('vandalsharp', 'Sharp Points of Breakdown, Vandal Sharp', 26, 0, 4000, 15000, { t: 'crit' }, [['AUTO', '{RC} GB1', 'Critical Trigger · เมื่อแวนการ์ดเราโจมตี เอาใบนี้เข้าโซล: จั่ว 1 แวนการ์ด {P}+10000']]);
  L('hybridprogeny', 'Hybrid Progeny of Superatoms', 27, 0, 4000, 15000, { t: 'crit' }, [['', '', 'Critical Trigger · นับเป็นค่า Stride ได้ (ทิ้งเป็นค่า Stride ได้)']]);
  L('blinkmessiah', 'Blink Messiah', 28, 0, 5000, 30000, { t: 'crit', sent: true }, [['CONT', '', 'Critical Trigger · Sentinel (ใส่ได้ไม่เกิน 4 ใบ) โล่ 30000']]);
  L('cosmowreath', 'Flowers in Vacuum, Cosmo Wreath', 29, 0, 5000, 0, { t: 'draw', sent: true }, [['AUTO', '{GC}', 'Draw Trigger · Sentinel: เมื่อวางลง {GC} ทิ้งการ์ดบนมือ 1 ใบ: ยูนิตเรา 1 ใบไม่ถูกตีเข้าจนจบการต่อสู้']]);
  L('paradigm', 'Star-vader, Paradigm Shift Dragon', 30, 0, 4000, 10000, { t: 'crit' }, [['ACT', '{RC}', 'Critical Trigger · วางใบนี้บนสุดของเด็ค: ถ้าแวนการ์ดมีชื่อ "Star-vader" และคู่แข่งมีการ์ดถูกล็อก ล็อกรีอาร์การ์ดแถวหลังคู่แข่ง 1 ใบ แล้วสับเด็ค']]);
  L('dysprosium', 'Shockwave Star-vader, Dysprosium', 31, 0, 4000, 10000, { t: 'stand' }, [['AUTO', '{RC}', 'Stand Trigger · ในเอนด์เฟสของคู่แข่ง เมื่อการ์ดที่ล็อกถูกปลด {CB1} + เอาใบนี้เข้าโซล: ล็อกยูนิตนั้นอีกครั้ง']]);
  L('juvenile', 'Juvenile Child of Virtual Particles', 32, 0, 5000, 20000, { t: 'heal' }, [['', '', 'Heal Trigger · โล่ 20000']]);
  L('magellanic', 'Star-vader, Magellanic Stream', 33, 0, 4000, 15000, { t: 'heal' }, [['', '', 'Heal Trigger · โล่ 15000']]);
  L('grubridge', 'Luminary of Ionization, Grubridge', 34, 0, 6000, 10000, {}, [['', '', 'ยูนิตเริ่มต้น (First Vanguard)']]);
  window.DECKS.push({
    id: 'd6', name: 'Link Joker G-CD04', vc: 'lj6_chaosbreaker', premium: true, clan: 'Link Joker',
    use: 'เด็คที่นายมี (กล่อง G-CD04)', style: 'ล็อกรีอาร์การ์ดคู่แข่งจนตั้งสนามไม่ได้ แล้ว Stride ตีด้วย G unit', diff: 'ปานกลาง-ยาก',
    plan: ['ไรด์ Chaos Breaker Close ก่อน (ได้ Soul + ล็อก 1 ใบตอน Stride) แล้วไรด์ Chaos Breaker Dragon ทับ', 'ใช้ ACT ของ Chaos Breaker Dragon ล็อกรีอาร์การ์ดคู่แข่ง → แวนการ์ด +10000', 'เทิร์นที่ G3 แล้ว Stride: ทิ้งการ์ดเกรดรวม 3 จากมือ (Penrose Gate / Hybrid Progeny นับเป็นค่า Stride ได้)', 'Glueball / Alththani ล็อกเพิ่ม · Zirconium ทำให้แวนการ์ดคริ 2 เมื่อมีการ์ดถูกล็อก'],
    good: ['ล็อกรีอาร์การ์ด = คู่แข่งตีและบูสต์น้อยลง', 'Stride ได้ไดรฟ์ 3 และพลังสูง', 'มี G Guardian กันใหญ่ 15000'],
    bad: ['ล็อกแล้วการ์ดคู่แข่งปลดตอนจบเทิร์นเขา ต้องล็อกใหม่ทุกเทิร์น', 'ต้องใช้การ์ดบนมือเป็นค่า Stride มือหมดเร็ว'],
    list: [['lj6_grubridge', 1], ['lj6_chaosbreaker', 2], ['lj6_cbclose', 2], ['lj6_nordstrom', 2], ['lj6_freezeray', 2],
      ['lj6_zirconium', 2], ['lj6_colonymaker', 2], ['lj6_photon', 2], ['lj6_dubnium', 2], ['lj6_mulepton', 2],
      ['lj6_cravingclaw', 2], ['lj6_darkgates', 2], ['lj6_whitedwarf', 2], ['lj6_penrose', 2], ['lj6_metonaxe', 2], ['lj6_zinc', 2], ['lj6_mineralsearcher', 2],
      ['lj6_carbon', 1], ['lj6_vandalsharp', 2], ['lj6_hybridprogeny', 2], ['lj6_blinkmessiah', 2], ['lj6_paradigm', 2], ['lj6_cosmowreath', 2], ['lj6_dysprosium', 2], ['lj6_juvenile', 2], ['lj6_magellanic', 2]],
    gzone: ['lj6_origorem', 'lj6_deluge', 'lj6_baryoend', 'lj6_glueball', 'lj6_alththani', 'lj6_destiny', 'lj6_cosmowheel', 'lj6_desthergen'],
  });
})();
