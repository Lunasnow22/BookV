/* Isabelle v3 goldfish simulator engine (no real opponent).
   Produces a list of steps, each with a state snapshot and Thai explanation. */
(function (root) {
  const DEF = {
    isabelle:  { n: 'Isabelle (Black Lacquer)', g: 3, p: 12000, accel: true },
    leopald:   { n: 'Leo-pald', g: 3, p: 12000, accel: true },
    marimarten:{ n: 'Marimarten', g: 3, p: 12000, accel: true },
    mathilda:  { n: 'Mathilda', g: 2, p: 9000 },
    binoculus: { n: 'Binoculus Tiger', g: 2, p: 9000 },
    dotter:    { n: 'Lovey-dovey Dotter', g: 2, p: 9000 },
    lemur:     { n: 'Afflated Lemur', g: 1, p: 8000 },
    monoculus: { n: 'Monoculus Tiger', g: 1, p: 8000 },
    minibelly: { n: 'Minibelly', g: 1, p: 7000 },
    cecile:    { n: 'Cecile', g: 1, p: 8000 },
    jetink:    { n: 'Jet-ink Fox', g: 0, p: 6000 },
    sheep:     { n: 'Cable Sheep', g: 0, p: 5000, t: 'draw', sent: true },
    ponbelly:  { n: 'Ponbelly', g: 0, p: 5000, t: 'crit', sent: true },
    goat:      { n: 'Dictionary Goat', g: 0, p: 5000, t: 'heal' },
    galago:    { n: 'Mil Galago', g: 0, p: 5000, t: 'crit' },
    chameleon: { n: 'Ruler Chameleon', g: 0, p: 5000, t: 'crit' },
  };
  const LIST = [['isabelle',4],['leopald',2],['marimarten',2],['mathilda',4],['binoculus',4],['dotter',3],
    ['lemur',4],['monoculus',4],['minibelly',3],['cecile',3],['sheep',2],['ponbelly',2],['goat',4],['galago',4],['chameleon',4]];
  const TN = { crit: 'Critical', draw: 'Draw', heal: 'Heal' };
  const OPP_POW = [6000, 8000, 10000, 13000];
  const FRONT = ['A1', 'FL', 'FR', 'A2'];
  const BACK = ['BL', 'BC', 'BR'];
  const BOOST = { FL: 'BL', VC: 'BC', FR: 'BR' };

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function simulate(seed, goFirst, maxTurns) {
    maxTurns = maxTurns || 10;
    const R = rng(seed);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let uid = 0;
    const mk = k => ({ k, id: ++uid });
    const S = { deck: [], hand: [], vc: null, soul: [], drop: [], dmg: [], rc: { A1: null, FL: null, FR: null, A2: null, BL: null, BC: null, BR: null },
      accel: [], buff: {}, crit: {}, flags: {}, oppDmg: 0, oppG: 0, opp: { hand: 5, sent: 1, used: 0 }, oppRetired: 0, myTurn: 0, gturn: 0, tickets: 0, over: null, actUsed: false, phase: '' };
    const steps = [];
    const stats = { cbUsed: 0, cbBack: 0, bothTurns: 0, firstBoth: null, winTurn: null };
    const nm = c => DEF[c.k].n;
    const isT = c => !!DEF[c.k].t;
    const snap = (title, text, why, hl) => steps.push({ title, text, why: why || '', hl: hl || [], s: JSON.parse(JSON.stringify(S)) });

    // ----- helpers
    const cbUp = () => S.dmg.filter(x => !x.down).length;
    const cbDown = () => S.dmg.filter(x => x.down).length;
    const payCB = n => { let k = 0; for (const x of S.dmg) if (!x.down && k < n) { x.down = true; k++; } stats.cbUsed += n; };
    const cc = n => { let k = 0; for (const x of S.dmg) if (x.down && k < n) { x.down = false; k++; } stats.cbBack += k; return k; };
    const paySB = n => { for (let i = 0; i < n; i++) S.drop.push(S.soul.shift()); };
    const sc = n => { let k = 0; for (let i = 0; i < n; i++) if (S.deck.length) { S.soul.push(S.deck.shift()); k++; } return k; };
    const draw = n => { let got = []; for (let i = 0; i < n; i++) { if (!S.deck.length) { S.over = 'deckout'; break; } const c = S.deck.shift(); S.hand.push(c); got.push(c); } return got; };
    const mill = () => { if (!S.deck.length) return null; const c = S.deck.shift(); S.drop.push(c); return c; };
    const both = () => S.vc && S.vc.k === 'isabelle' && S.oppG >= 3;
    const vg = () => DEF[S.vc.k].g;
    const slots = () => FRONT.filter(c => c === 'FL' || c === 'FR' || S.accel.includes(c));
    const pow = c => { const u = c === 'VC' ? S.vc : S.rc[c]; if (!u) return 0; return DEF[u.k].p + (S.buff[c] || 0) + (S.accel.includes(c) ? 10000 : 0); };
    const crit = c => 1 + (S.crit[c] || 0);
    const addBuff = (c, v) => { S.buff[c] = (S.buff[c] || 0) + v; };
    const frontCircles = () => ['VC', ...slots().filter(c => S.rc[c])];
    const pickCircle = c => {
      const g = DEF[c.k].g;
      const fr = slots().filter(x => !S.rc[x]);
      const bk = BACK.filter(x => !S.rc[x]);
      if (g >= 2) return fr[0] || null;
      if (c.k === 'monoculus') return ['BL', 'BR', 'BC'].find(x => !S.rc[x]) || null;
      return (['BC', 'BL', 'BR'].find(x => !S.rc[x])) || fr[0] || null;
    };
    const hasSoulG3 = () => S.soul.some(c => DEF[c.k].g === 3);

    // split resolver: the core "perform one of the effects"
    function split(src, onNormal, onTrig) {
      const c = mill();
      if (!c) return 'เด็คหมด ทิ้งการ์ดไม่ได้';
      const b = both();
      let t = `ทิ้ง ${nm(c)} (${isT(c) ? 'ทริกเกอร์' : 'ยูนิตปกติ'}) จากบนสุดของเด็ค`;
      if (b) { t += ' → Isabelle ทำให้ได้ทั้งสองผล: ' + onNormal(c) + ' และ ' + onTrig(c); }
      else if (isT(c)) t += ' → ' + onTrig(c);
      else t += ' → ' + onNormal(c);
      return t;
    }

    function callTo(c, circle, from) {
      if (from === 'hand') S.hand.splice(S.hand.indexOf(c), 1);
      if (from === 'drop') S.drop.splice(S.drop.indexOf(c), 1);
      if (from === 'deck') S.deck.splice(S.deck.indexOf(c), 1);
      if (S.rc[circle]) S.drop.push(S.rc[circle]);
      S.rc[circle] = c;
    }

    // returns text, or null if nothing happened
    function onPlace(c, circle, fromHand) {
      const k = c.k;
      if (k === 'dotter') {
        if (cbUp() < 1) return 'ไม่มี CB จึงไม่ใช้สกิล Dotter';
        payCB(1);
        return 'จ่าย CB1, ' + split('dotter', x => {
          const to = pickCircle(x);
          if (!to) return `ไม่มีช่องว่างให้คอล ${nm(x)}`;
          callTo(x, to, 'drop');
          later.push([x, to]);
          return `คอล ${nm(x)} จากดรอปขึ้น ${to}`;
        }, () => { addBuff(circle, 15000); return `Dotter +15000`; });
      }
      if (k === 'mathilda') {
        if (cbUp() < 1) return 'ไม่มี CB จึงไม่ใช้สกิล Mathilda';
        payCB(1);
        return 'จ่าย CB1, ' + split('mathilda', () => { S.flags[circle] = (S.flags[circle] || []).concat('ต้องกาด ≥2 ใบ'); return 'คู่แข่งต้องกาดยูนิตนี้อย่างน้อย 2 ใบ'; },
          () => { S.crit[circle] = (S.crit[circle] || 0) + 1; return 'Mathilda คริ +1'; });
      }
      if (k === 'lemur') {
        if (vg() < 3) return 'แวนการ์ดยังไม่ใช่ G3 สกิล Lemur ไม่ทำงาน';
        return split('lemur', () => `Soul Charge ${sc(1)}`, () => { const n = cc(1); return n ? 'Counter Charge 1 (หงาย CB คืน 1 ใบ)' : 'Counter Charge แต่ไม่มีใบคว่ำ เสียเปล่า'; });
      }
      if (k === 'cecile') {
        if (S.soul.length < 1) return 'ไม่มี Soul จึงไม่ใช้สกิล Cecile';
        paySB(1);
        return 'จ่าย SB1, ' + split('cecile', () => { sc(1); addBuff(circle, 5000); return 'Soul Charge 1 + Cecile +5000'; },
          () => { draw(2); const d = discard(2); return `จั่ว 2 แล้วทิ้ง ${d.map(nm).join(', ')}`; });
      }
      if (k === 'marimarten') {
        if (cbUp() < 1 || S.soul.length < 1) return 'CB หรือ Soul ไม่พอ ไม่ใช้สกิล Marimarten';
        payCB(1); paySB(1);
        return 'จ่าย CB1+SB1, ' + split('marimarten', () => { S.flags[circle] = (S.flags[circle] || []).concat('ห้าม Intercept'); return 'คู่แข่ง Intercept ไม่ได้'; },
          () => { S.oppRetired += 1; return 'รีไทร์รีอาร์การ์ดคู่แข่งในคอลัมน์เดียวกัน'; });
      }
      if (k === 'isabelle') return isabelleLook();
      if (k === 'minibelly' && fromHand) return 'สกิลค้นการ์ดของ Minibelly ไม่ได้จำลองในตัวนี้';
      return null;
    }
    let later = [];

    const value = c => {
      const d = DEF[c.k];
      if (d.sent) return 9;
      if (d.t) return 1;
      const sameG = S.hand.filter(x => DEF[x.k].g === d.g).length;
      if (d.g === 3) return sameG > 1 ? 3 : 10;
      return { minibelly: 2, monoculus: 5, cecile: 4, lemur: 7, dotter: 7, mathilda: 8, binoculus: 6 }[c.k] || 4;
    };
    function discard(n) {
      const out = [...S.hand].sort((a, b) => value(a) - value(b)).slice(0, n);
      out.forEach(c => { S.hand.splice(S.hand.indexOf(c), 1); S.drop.push(c); });
      return out;
    }

    function isabelleLook() {
      const top = S.deck.slice(0, 3);
      if (!top.length) return 'เด็คหมด';
      const norm = top.filter(c => !isT(c)), trig = top.filter(isT);
      trig.sort((a, b) => (DEF[a.k].t === 'crit' ? 0 : 1) - (DEF[b.k].t === 'crit' ? 0 : 1));
      const order = [...norm, ...trig];
      S.deck.splice(0, top.length, ...order);
      const how = !norm.length ? 'เป็นทริกเกอร์ทั้งหมด เอา Critical ไว้บนสุด ถ้าจะใช้สกิลทิ้งการ์ดน้อย จะได้เปิดเจอตอนไดรฟ์เช็ก'
        : !trig.length ? 'เป็นยูนิตปกติทั้งหมด ยูนิตที่ทิ้งการ์ดจะได้ผลฝั่งยูนิตปกติแน่นอน'
        : `เอายูนิตปกติ ${norm.length} ใบไว้บนให้ Dotter คอลขึ้นสนาม ทริกเกอร์ไว้ล่างรอเปิดตอนไดรฟ์เช็ก`;
      return `ดู 3 ใบบนสุด: ${top.map(nm).join(', ')} → เรียงเป็น ${order.map(nm).join(' › ')} (${how})`;
    }

    // ----- setup
    for (const [k, n] of LIST) for (let i = 0; i < n; i++) S.deck.push(mk(k));
    shuffle(S.deck);
    S.vc = mk('jetink');
    draw(5);
    snap('เริ่มเกม', `วาง Jet-ink Fox คว่ำไว้ที่ VC จั่วการ์ด 5 ใบ: ${S.hand.map(nm).join(', ')}`, goFirst ? 'โหมดนี้คุณเล่นก่อน' : 'โหมดนี้คุณเล่นหลัง', ['VC']);
    // mulligan
    {
      const keep = [], back = [];
      const want = { 1: 2, 2: 1, 3: 1 };
      let sentKept = 0;
      const pref = goFirst ? ['leopald', 'isabelle'] : ['isabelle', 'leopald'];
      const sorted = [...S.hand].sort((a, b) => (pref.indexOf(a.k) + 1 || 9) - (pref.indexOf(b.k) + 1 || 9));
      for (const c of sorted) {
        const d = DEF[c.k];
        if (d.sent && sentKept < 1) { keep.push(c); sentKept++; continue; }
        if (d.t) { back.push(c); continue; }
        if (want[d.g] > 0) { keep.push(c); want[d.g]--; } else back.push(c);
      }
      S.hand = keep;
      S.deck.push(...back);
      draw(back.length);
      shuffle(S.deck);
      snap('มัลลิแกน', back.length ? `คืน ${back.map(nm).join(', ')} แล้วจั่วใหม่ ${back.length} ใบ มือตอนนี้: ${S.hand.map(nm).join(', ')}` : 'มือดีแล้ว ไม่ต้องคืน',
        'เก็บไว้ G1 ไม่เกิน 2, G2 1, G3 1 และ Sentinel 1 ส่วนทริกเกอร์อื่นกับการ์ดเกรดซ้ำให้คืนเด็ค จะได้ไรด์ครบทุกเทิร์น');
    }

    // ----- turns
    for (let t = 1; t <= maxTurns && !S.over; t++) {
      if (!goFirst || t > 1) oppTurn();
      if (S.over) break;
      myTurn(t);
    }
    if (!S.over) S.over = 'limit';
    snap('สรุปเกม', S.over === 'win' ? `คู่แข่งโดนดาเมจครบ 6 ในเทิร์นที่ ${S.myTurn} ของคุณ` :
      S.over === 'deckout' ? 'การ์ดในเด็คหมด แพ้' : `ครบ ${maxTurns} เทิร์นแล้ว คู่แข่งมีดาเมจ ${S.oppDmg}`,
      `ใช้ CB ไปทั้งหมด ${stats.cbUsed} ได้คืนจาก Lemur ${stats.cbBack} · เทิร์นที่ได้ทั้งสองผล ${stats.bothTurns} เทิร์น · การ์ดเหลือในเด็ค ${S.deck.length} ใบ`);
    return { steps, stats, result: S.over, turns: S.myTurn };

    function oppTurn() {
      S.gturn++;
      S.oppG = Math.min(3, S.oppG + 1);
      S.opp.hand = Math.max(0, S.opp.hand + (S.oppG >= 3 ? 2 : 1));
      if (S.oppG >= 3 && S.opp.sent < 2 && R() < 0.5) S.opp.sent++;
      let hits = S.oppG >= 3 ? 2 : 1;
      hits = Math.max(0, Math.min(hits, 5 - S.dmg.length));
      const log = [];
      for (let i = 0; i < hits; i++) {
        const c = S.deck.shift();
        if (!c) { S.over = 'deckout'; break; }
        S.dmg.push({ c, down: false });
        let t = `ดาเมจเช็ก: ${nm(c)}`;
        if (DEF[c.k].t === 'heal' && S.dmg.length >= S.oppDmg) {
          const i2 = S.dmg.findIndex(x => x.down); const r = S.dmg.splice(i2 >= 0 ? i2 : 0, 1)[0];
          S.drop.push(r.c); t += ' (Heal ฮีล 1)';
        }
        log.push(t);
      }
      snap(`เทิร์นคู่แข่ง · ขึ้น G${S.oppG}`, hits ? `สมมติว่าคู่แข่งตีเข้า ${hits} ครั้ง · ${log.join(' · ')} · ตอนนี้ดาเมจคุณ ${S.dmg.length}` : 'สมมติว่าคุณกาดครบ ไม่รับดาเมจเพิ่ม (ดาเมจถึง 5 แล้ว)',
        'ไม่มีคู่แข่งจริง ดาเมจนี้ใส่ไว้ให้มี CB ใช้ ถ้ามีดาเมจ 5 แล้วจะถือว่ากาดได้ทุกการโจมตี');
    }

    function rideCard() {
      const g = Math.min(3, vg() + 1);
      const cand = S.hand.filter(c => DEF[c.k].g === g && !DEF[c.k].t);
      if (g === 3) {
        if (vg() === 3) {
          if (S.vc.k === 'leopald' && S.oppG >= 3) return cand.find(c => c.k === 'isabelle') || null;
          return null;
        }
        const order = (goFirst && S.oppG < 3) ? ['leopald', 'isabelle', 'marimarten'] : ['isabelle', 'leopald', 'marimarten'];
        for (const k of order) { const f = cand.find(c => c.k === k); if (f) return f; }
        return null;
      }
      const order = g === 1 ? ['minibelly', 'cecile', 'monoculus', 'lemur'] : ['binoculus', 'mathilda', 'dotter'];
      for (const k of order) { const f = cand.find(c => c.k === k); if (f) return f; }
      return null;
    }

    function myTurn(t) {
      S.gturn++; S.myTurn = t; S.buff = {}; S.crit = {}; S.flags = {}; S.actUsed = false;
      const d = draw(1);
      if (S.over) { snap(`เทิร์น ${t} · จั่ว`, 'การ์ดในเด็คหมด จั่วไม่ได้', 'ต้องระวังเรื่องการ์ดในเด็ค เด็คนี้ทิ้งการ์ดจากเด็คเยอะ'); return; }
      snap(`เทิร์น ${t} · สแตนด์และจั่ว`, `จั่ว ${nm(d[0])} · แวนการ์ดคู่แข่งเป็น G${S.oppG}`, S.oppG >= 3 ? 'คู่แข่งเป็น G3 แล้ว ถ้ามี Isabelle อยู่ VC จะได้ทั้งสองผล' : 'คู่แข่งยังไม่ถึง G3 ยูนิตที่ทิ้งการ์ดจะได้ผลแค่อย่างเดียวตามชนิดการ์ด');

      // ride
      const r = rideCard();
      if (r) {
        const old = S.vc;
        S.hand.splice(S.hand.indexOf(r), 1);
        S.soul.push(old); S.vc = r;
        let txt = `ไรด์ ${nm(r)} ทับ ${nm(old)}`;
        if (old.k === 'jetink') { draw(1); txt += ' · Jet-ink Fox ทำงาน: จั่ว 1' + (S.oppG >= 1 ? ' และได้ Quick Shield' : ''); if (S.oppG >= 1) S.tickets++; }
        if (DEF[r.k].accel && S.accel.length < 2) { const c = S.accel.length ? 'A2' : 'A1'; S.accel.push(c); txt += ` · ได้ Imaginary Gift: Accel (เปิดช่อง ${c} ยูนิตที่อยู่ช่องนี้ +10000 ในเทิร์นเรา)`; }
        const why = r.k === 'leopald' ? 'ไรด์ Leo-pald ก่อน ยังไม่ใช้ Isabelle เพราะคู่แข่งยังไม่ถึง G3 Leo-pald คอลยูนิตจากเด็คขึ้นกระดานได้'
          : r.k === 'isabelle' ? (S.oppG >= 3 ? 'คู่แข่งเป็น G3 แล้ว ไรด์ Isabelle ตอนนี้ได้ผลทั้งสองแบบทันที' : 'ไม่มี Leo-pald อยู่บนมือ จึงไรด์ Isabelle ไปก่อน')
          : `ไรด์ ${nm(r)} เพราะเป็นใบที่ใช้ประโยชน์บนกระดานได้น้อยที่สุด เก็บใบที่สกิลดีไว้คอลขึ้นสนาม`;
        snap(`เทิร์น ${t} · ไรด์`, txt, why, ['VC']);
        if (r.k === 'isabelle') snap(`เทิร์น ${t} · สกิล Isabelle`, isabelleLook(), 'เรียงเด็คก่อนลงยูนิตทุกครั้ง ผลจะได้ไม่ขึ้นกับดวง', ['VC']);
        if (r.k === 'leopald') leoRide(t);
      } else snap(`เทิร์น ${t} · ไรด์`, 'ไม่ไรด์เทิร์นนี้', vg() === 3 ? 'มี G3 อยู่ VC แล้ว เก็บการ์ดบนมือไว้' : 'บนมือไม่มีการ์ดเกรดถัดไป (ไรด์สะดุด)');
      if (both()) { stats.bothTurns++; if (stats.firstBoth == null) stats.firstBoth = t; }

      // main
      mainPass(t);
      isabelleAct(t);
      mainPass(t);
      // battle
      battle(t);
      if (!S.over) snap(`เทิร์น ${t} · จบเทิร์น`, `ดาเมจคู่แข่ง ${S.oppDmg} · การ์ดบนมือคู่แข่ง ${S.opp.hand} · มือ ${S.hand.length} ใบ · CB เหลือ ${cbUp()} · Soul ${S.soul.length} · เด็คเหลือ ${S.deck.length}`, S.deck.length < 10 ? 'เด็คเหลือไม่ถึง 10 ใบ ต้องเลิกใช้สกิลทิ้งการ์ดที่ไม่จำเป็น' : '');
    }

    function leoRide(t) {
      const times = hasSoulG3() ? 2 : 1;
      for (let i = 0; i < times; i++) {
        later = [];
        const txt = split('leopald', () => {
          const look = S.deck.slice(0, 4);
          const pri = ['dotter', 'mathilda', 'binoculus', 'lemur', 'cecile', 'monoculus', 'minibelly'];
          const pick = look.filter(c => !isT(c) && DEF[c.k].g <= 2).sort((a, b) => pri.indexOf(a.k) - pri.indexOf(b.k)).slice(0, 2);
          const done = [];
          for (const c of pick) { const to = pickCircle(c); if (to) { callTo(c, to, 'deck'); later.push([c, to]); done.push(`${nm(c)}→${to}`); } }
          shuffle(S.deck);
          return done.length ? `ดู 4 ใบ แล้วคอล ${done.join(', ')} จากเด็ค` : 'ดู 4 ใบแต่ไม่มี G2 หรือต่ำกว่าให้คอล';
        }, () => { addBuff('VC', 15000); S.crit.VC = (S.crit.VC || 0) + 1; return 'Leo-pald +15000 / คริ +1'; });
        snap(`เทิร์น ${t} · สกิล Leo-pald${times > 1 ? ` (ครั้งที่ ${i + 1})` : ''}`, txt, times > 1 ? 'ในโซลมี G3 สกิลจึงทำงาน 2 ครั้ง' : 'ยูนิตที่คอลจากเด็คไม่ได้มาจากมือ ถ้าโดนรีไทร์ก็ไม่เสียการ์ดบนมือ', ['VC', ...later.map(x => x[1])]);
        runLater(t);
      }
    }

    function runLater(t) {
      while (later.length) {
        const [c, to] = later.shift();
        if (S.rc[to] !== c) continue;
        const txt = onPlace(c, to, false);
        if (txt) snap(`เทิร์น ${t} · ${nm(c)} ลงสนาม`, txt, 'ยูนิตที่คอลจากเด็คหรือดรอปก็ใช้สกิล "เมื่อลงสนาม" ได้เหมือนกัน', [to]);
      }
    }

    function mainPass(t) {
      const order = [
        ['cecile', () => S.soul.length >= 1],
        ['dotter', () => cbUp() >= 1],
        ['lemur', () => vg() >= 3],
        ['mathilda', () => cbUp() >= 1],
        ['binoculus', () => true],
        ['marimarten', () => cbUp() >= 1 && S.soul.length >= 1 && S.vc.k === 'isabelle'],
        ['monoculus', () => true],
        ['isabelle', () => S.vc.k === 'isabelle' && S.hand.filter(c => c.k === 'isabelle').length > 0],
        ['leopald', () => S.vc.k === 'isabelle'],
        ['minibelly', () => true],
      ];
      const why = {
        cecile: 'ลง Cecile ก่อน ได้ Soul คืนไว้จ่ายค่าสกิลของ Monoculus/Marimarten',
        dotter: 'Dotter ใช้ CB1 คอลยูนิตปกติขึ้นสนามฟรี ได้กระดานเพิ่มโดยไม่ใช้การ์ดบนมือ',
        lemur: 'ลง Lemur หลังจากใช้ CB ไปแล้ว จะได้มีใบคว่ำให้ Counter Charge หงายคืน',
        mathilda: 'Mathilda บังคับให้คู่แข่งกาดอย่างน้อย 2 ใบ หรือได้คริ +1',
        binoculus: 'Binoculus ตอนโจมตีจะได้จั่วหรือรีไทร์รีอาร์การ์ดคู่แข่ง',
        marimarten: 'Marimarten ห้ามคู่แข่ง Intercept หรือรีไทร์รีอาร์การ์ดคู่แข่ง',
        monoculus: 'วาง Monoculus ไว้แถวหลังของรีอาร์การ์ด พอบูสต์จะห้ามคู่แข่งใช้ Sentinel',
        isabelle: 'มี Isabelle ใบที่สองบนมือ คอลขึ้นแถวหน้าได้ตัวตีพลัง 12000 และใช้สกิลดู 3 ใบบนสุดได้อีกครั้ง',
        leopald: 'Leo-pald ไม่ได้ใช้ไรด์แล้ว ลง RC เป็นตัวตีพลัง 12000',
        minibelly: 'ไม่มีใบอื่นให้ลงแล้ว ลง Minibelly เป็นบูสเตอร์',
      };
      let progress = true;
      while (progress && !S.over) {
        progress = false;
        for (const [k, ok] of order) {
          const c = S.hand.find(x => x.k === k);
          if (!c || DEF[k].g > vg() || !ok()) continue;
          const to = pickCircle(c);
          if (!to) continue;
          // keep cards to ride next turn
          if (vg() < 3 && DEF[k].g === vg() + 1) continue;
          later = [];
          callTo(c, to, 'hand');
          const txt = onPlace(c, to, true);
          snap(`เทิร์น ${t} · คอล ${nm(c)} → ${to}`, txt || 'ลงสนามแล้ว (ไม่มีสกิลตอนลง)', why[k], [to]);
          runLater(t);
          progress = true;
          break;
        }
      }
    }

    function isabelleAct(t) {
      if (S.vc.k !== 'isabelle' || S.actUsed || cbUp() < 1) return;
      const onField = Object.entries(S.rc).filter(([, u]) => u);
      let target = null, why = '';
      const lem = onField.find(([, u]) => u.k === 'lemur');
      if (lem && vg() >= 3) { target = lem; why = 'ใช้กับ Lemur คุ้มที่สุด จ่าย CB1 แล้วได้ Counter Charge คืน 1 สุทธิไม่เสีย CB'; }
      else {
        const dot = onField.find(([, u]) => u.k === 'dotter');
        const mat = onField.find(([, u]) => u.k === 'mathilda');
        const cec = onField.find(([, u]) => u.k === 'cecile');
        if (dot && cbUp() >= 2) { target = dot; why = 'ไม่มี Lemur จึงใช้กับ Dotter เพื่อคอลยูนิตเพิ่ม (ต้องจ่าย CB ของ Dotter อีก 1)'; }
        else if (mat && cbUp() >= 2) { target = mat; why = 'ใช้กับ Mathilda ให้คู่แข่งกาดยากขึ้น'; }
        else if (cec && S.soul.length >= 1) { target = cec; why = 'ใช้กับ Cecile ได้ Soul หรือคัดการ์ดบนมือ'; }
      }
      if (!target) return;
      S.actUsed = true; payCB(1);
      later = [];
      let txt = `จ่าย CB1 ใช้สกิลของ ${nm(target[1])} ที่ ${target[0]} ซ้ำ: ` + (onPlace(target[1], target[0], false) || '');
      if (S.oppG >= 3) { for (const c of frontCircles()) addBuff(c, 10000); txt += ' · แถวหน้าทั้งหมด +10000'; }
      snap(`เทิร์น ${t} · ACT ของ Isabelle`, txt, why, ['VC', target[0]]);
      runLater(t);
    }

    function battle(t) {
      const opp = OPP_POW[S.oppG];
      const order = [...slots().filter(c => S.rc[c]), 'VC'];
      for (const c of order) {
        if (S.over) return;
        const u = c === 'VC' ? S.vc : S.rc[c];
        if (!u) continue;
        const notes = [];
        const bc = BOOST[c];
        const b = bc && S.rc[bc] && DEF[S.rc[bc].k].g <= 1 ? S.rc[bc] : null;
        if (u.k === 'binoculus' && cbUp() >= 1) {
          payCB(1);
          notes.push('Binoculus จ่าย CB1, ' + split('binoculus', () => { draw(1); return 'จั่ว 1'; },
            () => { S.oppRetired++; const fc = frontCircles().slice(0, 3); fc.forEach(x => addBuff(x, 5000)); return 'รีไทร์รีอาร์การ์ดคู่แข่ง 1 และแถวหน้า +5000'; }));
        }
        if (b && b.k === 'monoculus' && c !== 'VC' && S.soul.length >= 1) {
          paySB(1);
          notes.push('Monoculus บูสต์รีอาร์การ์ด จ่าย SB1, ' + split('monoculus', () => { (S.flags[c] = S.flags[c] || []).push('ห้าม Sentinel'); return 'คู่แข่งใช้ Sentinel ไม่ได้'; },
            () => { (S.flags[c] = S.flags[c] || []).push('กาดได้แค่ทริกเกอร์'); return 'คู่แข่งกาดได้แค่ทริกเกอร์'; }));
        }
        let P = pow(c) + (b ? pow(bc) : 0);
        let C = crit(c);
        let drive = '', dPow = 0, dCrit = 0;
        if (c === 'VC') {
          const n = vg() === 3 ? 2 : 1;
          const got = [];
          for (let i = 0; i < n; i++) {
            const x = S.deck.shift();
            if (!x) { S.over = 'deckout'; break; }
            S.hand.push(x);
            const ty = DEF[x.k].t;
            if (ty) {
              P += 10000; dPow += 10000;
              if (ty === 'crit') { C++; dCrit++; }
              if (ty === 'draw') draw(1);
              if (ty === 'heal' && S.dmg.length && S.dmg.length >= S.oppDmg) { const i2 = S.dmg.findIndex(y => y.down); const r = S.dmg.splice(i2 >= 0 ? i2 : 0, 1)[0]; S.drop.push(r.c); }
              got.push(`${nm(x)} (${TN[ty]} +10000${ty === 'crit' ? ' คริ +1' : ty === 'draw' ? ' จั่ว 1' : ty === 'heal' ? ' ฮีล' : ''})`);
            } else got.push(nm(x));
          }
          drive = ` · ไดรฟ์เช็ก ${n} ใบ: ${got.join(', ')}`;
        }
        // dummy opponent decides guard (before drive check for VC)
        const fl0 = S.flags[c] || [];
        const noSent = fl0.includes('ห้าม Sentinel') || fl0.includes('กาดได้แค่ทริกเกอร์');
        const min2 = fl0.includes('ต้องกาด ≥2 ใบ');
        const P0 = P - (drive ? dPow : 0), C0 = C - (drive ? dCrit : 0);
        let guard = 'take', shield = 0, gtxt = '';
        const danger = S.oppDmg + C0 >= 6;
        const freeTake = !danger && S.oppDmg + C0 <= 3;
        if (P0 < opp) { guard = 'none'; }
        else if (freeTake) { gtxt = 'คู่แข่งปล่อยให้เข้า (ดาเมจยังน้อย อยากได้ CB)'; }
        else {
          const passes = c === 'VC' ? (S.oppDmg >= 4 ? 2 : 1) : 0;
          shield = (Math.floor((P0 - opp) / 5000) + 1) * 5000 + passes * 10000;
          let cards = Math.max(min2 ? 2 : 1, Math.ceil(shield / 10000));
          const avail = fl0.includes('กาดได้แค่ทริกเกอร์') ? Math.floor(S.opp.hand / 2) : S.opp.hand;
          if (!noSent && S.opp.sent > 0 && cards >= 2 && S.opp.hand >= (min2 ? 2 : 1)) {
            const n = min2 ? 2 : 1; S.opp.hand -= n; S.opp.sent--; S.opp.used += n; guard = 'sent';
            gtxt = `คู่แข่งใช้ Sentinel${min2 ? ' + การ์ดอีก 1 ใบ (Mathilda บังคับ 2 ใบ)' : ''}`;
          } else if (cards <= avail) {
            S.opp.hand -= cards; S.opp.used += cards; guard = 'guard';
            gtxt = `คู่แข่งกาด ${cards} ใบ (โล่ ${shield.toLocaleString()}${passes ? `, เผื่อทริกเกอร์ ${passes} ใบ` : ''})`;
          } else gtxt = `คู่แข่งมีการ์ดกาดไม่พอ (ต้องใช้ ${cards} ใบ มี ${avail}${noSent ? ', ห้ามใช้ Sentinel' : ''})`;
        }
        const hit = guard === 'none' ? false : guard === 'sent' ? false : guard === 'guard' ? P >= opp + shield : P >= opp;
        if (hit) S.oppDmg += C;
        const fl = (S.flags[c] || []).length ? ` · [${S.flags[c].join(', ')}]` : '';
        snap(`เทิร์น ${t} · โจมตีจาก ${c}`, `${notes.length ? notes.join(' · ') + ' · ' : ''}${nm(u)}${b ? ` + บูสต์ ${nm(b)}` : ''} = พลัง ${P.toLocaleString()} คริ ${C}${drive}${fl}${gtxt ? ' · ' + gtxt : ''} → ${hit ? `ตีเข้า ดาเมจคู่แข่ง ${S.oppDmg}` : guard === 'none' ? `พลังไม่ถึง ${opp.toLocaleString()} ตีไม่เข้า` : 'กันได้'}`,
          c === 'VC' ? 'ให้แวนการ์ดตีเป็นตัวสุดท้าย ทริกเกอร์ที่ได้จากไดรฟ์เช็กจะลงที่แวนการ์ด' : (b && b.k === 'monoculus' ? 'Monoculus ต้องบูสต์รีอาร์การ์ดเท่านั้นสกิลจึงทำงาน' : ''), [c, ...(b ? [bc] : [])]);
        if (S.oppDmg >= 6) { S.over = 'win'; stats.winTurn = t; return; }
      }
    }
  }

  root.ISA = { simulate, DEF };
  if (typeof module !== 'undefined') module.exports = root.ISA;
})(typeof window !== 'undefined' ? window : globalThis);
