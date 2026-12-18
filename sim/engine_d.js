/* ตัวจำลองภาค D (overDress) สำหรับเด็ค Stoicheia / Magnolia
   กติกา: ไรด์เด็ค 4 ใบ (ไรด์จากไรด์เด็คจ่ายทิ้งมือ 1 ใบ) · Persona Ride (จั่ว 1 แถวหน้า +10000)
   ทริกเกอร์ 5 แบบรวม Over · Sentinel · Normal Order เทิร์นละ 1 ใบ · Blitz Order ตอนกาด
   สกิลที่จำลอง: Magnolia, Magnolia Elder, Magnolia Masques, Hydragrum, Dragontree marker
   และสกิลรีอาร์การ์ดที่มีผลกับการโจมตี (Lattice, Charis, Girafina, Alvan, Panthero, Dooger, Giunosla, Gabregg, Enpix ฯลฯ)
   ไม่จำลอง: สกิลเล็กๆ ที่ไม่ค่อยมีผล (Stomalia, Lyouka, Clipping ฯลฯ) · ทุกการโจมตีตีแวนการ์ด */
(function (root) {
  const DEF = root.D_CARDS;
  const TN = { crit: 'Critical', draw: 'Draw', heal: 'Heal', front: 'Front', over: 'Over' };
  const BACK = ['BL', 'BC', 'BR'], FRONTRC = ['FL', 'FR'], ALLRC = ['FL', 'FR', 'BL', 'BC', 'BR'];
  const COL = { FL: 'BL', VC: 'BC', FR: 'BR', BL: 'FL', BC: 'VC', BR: 'FR' };
  const BIG = 100000000;

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const allDecks = () => [...(root.D_DECKS || []), ...(root.D_OPP || [])];

  /* quiet = ไม่เก็บภาพสนามทุกจังหวะ (ใช้ตอนคำนวณอัตราชนะหลายร้อยเกม เร็วกว่า) */
  function simulate(seed, goFirst, myId, opId, maxTurns, quiet) {
    maxTurns = maxTurns || 60;
    const R = rng(seed);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const myDeck = allDecks().find(d => d.id === myId), opDeck = allDecks().find(d => d.id === opId);
    let uid = 0; const mk = k => ({ k, id: ++uid });
    const side = d => ({ d, deck: [], ride: [], hand: [], vc: null, soul: [], drop: [], dmg: [], gone: [], rc: { FL: null, FR: null, BL: null, BC: null, BR: null }, mk: [], buff: {}, crit: {}, placedBack: {} });
    const S = { me: side(myDeck), op: side(opDeck), turn: 0, who: '', over: null, t: {} };
    const steps = [];
    const def = c => DEF[c.k], nm = c => DEF[c.k].n, g = c => DEF[c.k].g;
    const isT = c => !!DEF[c.k].t, isOrder = c => !!DEF[c.k].kind, isUnit = c => !DEF[c.k].kind;
    const other = P => P === S.me ? S.op : S.me;
    const W = P => P === S.me ? 'คุณ' : 'คู่แข่ง';
    const H = (P, c) => (P === S.op ? 'o' : '') + c;
    const myTurn = P => (P === S.me) === (S.who === 'me');
    const vg = P => g(P.vc);
    const hasName = (c, s) => !!c && DEF[c.k].n.includes(s);
    const cbUp = P => P.dmg.filter(x => !x.down).length;
    const payCB = (P, n) => { let k = 0; for (const x of P.dmg) if (!x.down && k < n) { x.down = true; k++; } };
    const ccN = (P, n) => { let k = 0; for (const x of P.dmg) if (x.down && k < n) { x.down = false; k++; } };
    const paySB = (P, n) => { for (let i = 0; i < n; i++) P.drop.push(P.soul.shift()); };
    const draw = (P, n) => { for (let i = 0; i < n; i++) { if (!P.deck.length) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; return; } P.hand.push(P.deck.shift()); } };
    const rcs = P => ALLRC.filter(c => P.rc[c]);
    const open = P => ALLRC.filter(c => !P.rc[c]);
    const addBuff = (P, c, v) => { P.buff[c] = (P.buff[c] || 0) + v; };

    /* ---------- สถานะที่มาจากแวนการ์ด ---------- */
    const elderOn = P => P.vc.k === 'elder' && (P.soul.some(x => hasName(x, 'Magnolia')) || rcs(P).some(c => hasName(P.rc[c], 'Magnolia')));
    const treeVG = P => P.vc.k === 'masques';
    const backOK = (P, c) => elderOn(P) || (treeVG(P) && P.mk.includes(c) && myTurn(P)) || !!(S.t.grant && S.t.grant[c]);
    const shieldOf = (D, c, atkr) => {
      const d = def(c); let s = d.s || 0; const A = other(D);
      if (c.k === 'lena' && vg(A) >= 3) s += 5000;
      if (c.k === 'lathya' && vg(A) >= 2) s += 5000;
      if (c.k === 'bellanca' && vg(D) >= 3) s += 10000;
      return s;
    };
    /* พลังของยูนิตที่ช่อง c */
    const pow = (P, c) => {
      const u = c === 'VC' ? P.vc : P.rc[c]; if (!u) return 0;
      let v = def(u).p + (P.buff[c] || 0);
      if (c !== 'VC' && elderOn(P)) v += 5000;
      if (myTurn(P) && c !== 'VC' && treeVG(P) && P.mk.includes(c)) v += 5000 + 10000;
      if (myTurn(P) && c !== 'VC' && P.vc.k !== 'masques' && P.mk.includes(c) && hasName(P.vc, 'Dragontree')) v += 5000;
      if (u.k === 'dooger' && c !== 'VC' && rcs(P).length - 1 >= 4) v += 5000;
      if (u.k === 'enpix' && BACK.includes(c)) v += 10000;
      return v;
    };
    const keepVal = P => c => {
      const d = def(c);
      if (d.sent) return 9;
      if (['elder', 'masques'].includes(c.k)) return P.hand.filter(x => x.k === c.k).length > 1 ? 5 : 8;
      if (c.k === 'magnolia') return vg(P) >= 3 && P.vc.k !== 'magnolia' ? 3 : 7;
      if (c.k === 'margaret') return 1;
      if (d.kind === 'blitz') return 5;
      if (d.kind) return c.k === 'hydragrum' ? 7 : 3;
      if (d.t) return d.t === 'heal' ? 6 : d.t === 'draw' ? 3 : 5;
      return d.g === 2 ? 5 : d.g === 3 ? 4 : 4;
    };
    /* ภาพสนามรูปแบบเดียวกับตัวจำลองภาค V (sim/ui2.js ใช้วาดกระดาน) · buff = พลังจริงลบพลังพื้นฐาน */
    const snapSide = P => {
      const buff = {};
      for (const c of ['VC', ...ALLRC]) { const u = c === 'VC' ? P.vc : P.rc[c]; if (u) { const d = pow(P, c) - def(u).p; if (d) buff[c] = d; } }
      return JSON.parse(JSON.stringify({
        deck: P.deck, hand: P.hand, vc: P.vc, soul: P.soul, drop: P.drop, dmg: P.dmg, bind: [], gone: P.gone,
        rc: { A1: null, FL: P.rc.FL, FR: P.rc.FR, A2: null, BL: P.rc.BL, BC: P.rc.BC, BR: P.rc.BR },
        accel: [], force: 0, forceCrit: 0, protect: 0, tickets: 0, buff, crit: P.crit, flags: {}, mk: P.mk, ride: P.ride,
      }));
    };
    const snap = (phase, text, why, hl) => steps.push({ turn: S.turn, who: S.who, phase, text, why: why || '', hl: hl || [], s: quiet ? null : { me: snapSide(S.me), op: snapSide(S.op), turn: S.turn, who: S.who } });
    const ph = (P, t) => P === S.me ? t : 'คู่แข่ง: ' + t;

    /* ---------- ดาเมจ ---------- */
    function takeDamage(D, n) {
      const out = []; const A = other(D);
      for (let i = 0; i < n; i++) {
        const c = D.deck.shift(); if (!c) { S.over = D === S.me ? 'deckout' : 'oppdeckout'; break; }
        let t = nm(c); const ty = def(c).t;
        if (ty === 'over') { D.gone.push(c); draw(D, 1); addBuff(D, 'VC', BIG); t += ' (Over: นำออก จั่ว 1 แวนการ์ด +100 ล้าน กันได้ทั้งเทิร์น)'; out.push(t); continue; }
        D.dmg.push({ c, down: false });
        if (ty) {
          addBuff(D, 'VC', 10000);
          if (ty === 'front') FRONTRC.forEach(x => D.rc[x] && addBuff(D, x, 10000));
          if (ty === 'draw') draw(D, 1);
          if (ty === 'heal') { if (D.dmg.length >= A.dmg.length) { const r = D.dmg.splice(0, 1)[0]; D.drop.push(r.c); t += ' (Heal: ฮีล 1)'; } else t += ' (Heal: ดาเมจน้อยกว่า ฮีลไม่ได้)'; }
          else t += ` (${TN[ty]} +10000)`;
        }
        out.push(t);
        if (D.dmg.length >= 6) { S.over = D === S.me ? 'lose' : 'win'; break; }
      }
      return out;
    }

    /* ---------- กาด ---------- */
    let GL = [], GNEED = 0;
    function guard(D, P0, C0, atk) {
      GL = []; GNEED = 0;
      const A = other(D), myPow = pow(D, 'VC');
      if (P0 < myPow) return { kind: 'none', shield: 0, txt: `พลัง ${fmt(P0)} ไม่ถึง ${fmt(myPow)} ไม่ต้องกาด` };
      if (P0 >= BIG) {
        const s = sentinel(D, atk);
        if (s) return s;
        return { kind: 'take', shield: 0, txt: 'พลังเกิน 100 ล้าน กันได้เฉพาะ Sentinel (ไม่มี) ต้องรับดาเมจ' };
      }
      const dmg = D.dmg.length;
      const lethal = dmg + C0 >= 6 || (atk.vc && dmg + C0 + 1 >= 6);
      if (!lethal && dmg + C0 <= 3 && !(atk.vc && C0 >= 2 && dmg >= 2)) return { kind: 'take', shield: 0, txt: 'ปล่อยให้เข้า (ดาเมจยังน้อย เก็บการ์ดไว้)' };
      const passes = atk.vc ? Math.min(atk.drive, dmg >= 4 || C0 >= 2 ? 2 : 1) : 0;
      const need = (Math.floor((P0 - myPow) / 5000) + 1) * 5000 + passes * 10000; GNEED = need;
      const kv = keepVal(D);
      const use = []; let tot = 0;
      /* Intercept: G2 แถวหน้า (หรือทุกช่องถ้า Elder ทำงาน) */
      if (!atk.noIc && !atk.min2) for (const sl of (elderOn(D) ? ALLRC : FRONTRC)) { const u = D.rc[sl]; if (!u || g(u) !== 2 || tot >= need) continue; if (D.hand.length <= 5 || need - tot <= 5000) { use.push({ ic: sl, u }); tot += 5000; } }
      const backN = BACK.filter(c => D.rc[c]).length;
      const pool = D.hand.filter(c => (isUnit(c) && !def(c).sent && shieldOf(D, c) > 0) || c.k === 'callbeasts').sort((a, b) => kv(a) - kv(b) || val(b) - val(a));
      function val(c) { return c.k === 'callbeasts' ? (backN >= 3 ? 15000 : 5000) : shieldOf(D, c); }
      let handUsed = 0;
      for (const c of pool) { if (tot >= need && (!atk.min2 || handUsed >= 2)) break; use.push(c); tot += val(c); handUsed++; }
      const enough = tot >= need && (!atk.min2 || handUsed >= 2);
      if (!enough || handUsed >= 3) { const s = sentinel(D, atk); if (s) return s; }
      if (!enough) return { kind: 'take', shield: 0, txt: `การ์ดกาดไม่พอ (ต้องการโล่ ${fmt(need)}${atk.min2 ? ' · ต้องกาด 2 ใบขึ้นไป' : ''}) ต้องรับดาเมจ` };
      const names = [];
      for (const c of use) {
        if (c.ic) { D.rc[c.ic] = null; D.drop.push(c.u); names.push(`Intercept ${nm(c.u)} จาก ${c.ic}`); GL.push({ k: c.u.k, t: 'ic', sh: 5000 }); continue; }
        D.hand.splice(D.hand.indexOf(c), 1); D.drop.push(c); names.push(c.k === 'callbeasts' ? `${nm(c)} (Blitz +${fmt(val(c))})` : nm(c)); GL.push({ k: c.k, t: 'hand', sh: val(c) });
      }
      return { kind: 'guard', shield: tot, txt: `กาดด้วย ${names.join(', ')} (โล่รวม ${fmt(tot)}${passes ? `, เผื่อทริกเกอร์ ${passes} ใบ` : ''})` };
    }
    function sentinel(D, atk) {
      const kv = keepVal(D);
      const triple = other(D).vc && (def(other(D).vc).drive || 0) >= 3;
      const cands = D.hand.filter(c => def(c).sent).sort((a, b) => (a.k === 'elementaria' && triple ? -1 : 0) - (b.k === 'elementaria' && triple ? -1 : 0));
      for (const s of cands) {
        const rest = D.hand.filter(c => c !== s);
        const needDisc = s.k === 'alejandra' || (s.k === 'elementaria' && !triple);
        if (needDisc && !rest.length) continue;
        if (atk.min2 && !rest.length) continue;
        D.hand.splice(D.hand.indexOf(s), 1);
        if (s.k === 'elementaria') D.gone.push(s); else D.drop.push(s);
        GL.push({ k: s.k, t: 'sent' });
        let txt = `ใช้ Sentinel ${nm(s)} กันได้ทั้งการโจมตี`;
        const discNow = needDisc || (s.k === 'planar' && D.hand.length >= 2);
        if (discNow) { const x = D.hand.slice().sort((a, b) => kv(a) - kv(b))[0]; D.hand.splice(D.hand.indexOf(x), 1); D.drop.push(x); GL.push({ k: x.k, t: 'disc' }); txt += ` (ทิ้ง ${nm(x)})`; }
        if (atk.min2 && D.hand.length) { const x = D.hand.slice().sort((a, b) => kv(a) - kv(b))[0]; D.hand.splice(D.hand.indexOf(x), 1); D.drop.push(x); GL.push({ k: x.k, t: 'hand' }); txt += ` + ${nm(x)} (Alvan บังคับกาด 2 ใบ)`; }
        return { kind: 'perfect', shield: 0, txt };
      }
      return null;
    }
    const fmt = v => v >= BIG ? '100 ล้าน+' : v.toLocaleString();

    /* ---------- วางการ์ด + สกิลเมื่อวาง ---------- */
    function bestCircle(P, c) {
      const d = def(c); const back = BACK.filter(x => !P.rc[x]), front = FRONTRC.filter(x => !P.rc[x]);
      const backer = ['lattice', 'charis', 'girafina', 'alvan', 'enpix', 'giunosla', 'gabregg'].includes(c.k) || (d.g <= 1 && !['lemurea'].includes(c.k));
      if (backer && back.length) return back.includes('BC') && d.g <= 1 ? 'BC' : back[0];
      if (front.length) return front[0];
      return back[0] || null;
    }
    function place(P, c, to, from) {
      const D = other(P); const notes = [];
      P.rc[to] = c;
      if (c.k === 'girafina' && BACK.includes(to)) { addBuff(P, to, 10000); notes.push('Girafina แถวหลัง +10000'); }
      if (c.k === 'pentelanse' && from === 'drop') { P.soul.push(...P.deck.splice(0, 1)); addBuff(P, to, 5000); }
      if (c.k === 'lament' && from === 'drop' && myTurn(P)) { addBuff(P, 'VC', 5000); notes.push('Lament Fairy: แวนการ์ด +5000'); }
      if (c.k === 'panthero' && P.soul.length >= 1 && from !== 'drop') { const x = P.drop.find(y => y.k === 'panthero'); const sl = open(P)[0]; if (x && sl) { paySB(P, 1); P.drop.splice(P.drop.indexOf(x), 1); P.rc[sl] = x; notes.push(`Panthero: SB1 คอล Panthero จากดรอป → ${sl}`); } }
      if (c.k === 'iweleth' && cbUp(P) >= 1 && P.soul.length >= 1) {
        const free = ALLRC.find(x => !P.mk.includes(x) && BACK.includes(x)) || ALLRC.find(x => !P.mk.includes(x));
        if (free) { payCB(P, 1); paySB(P, 1); P.mk.push(free); notes.push(`Iweleth: CB1 SB1 วาง Dragontree marker ที่ ${free}`); const h = P.deck.find(y => y.k === 'hydragrum'); if (h) { P.deck.splice(P.deck.indexOf(h), 1); P.hand.push(h); shuffle(P.deck); notes.push('ค้นเด็คได้ Masque of Hydragrum'); } }
      }
      if (c.k === 'forcedgrow' && P.vc.k === 'masques' && P.mk.length && cbUp(P) >= 1 && S.phase !== 'battle') {
        const cand = P.drop.filter(y => isUnit(y) && !isT(y) && g(y) <= 3).sort((a, b) => def(b).p - def(a).p).slice(0, P.mk.length);
        const done = []; for (const y of cand) { const sl = open(P)[0]; if (!sl) break; P.drop.splice(P.drop.indexOf(y), 1); P.rc[sl] = y; done.push(`${nm(y)} → ${sl}`); }
        if (done.length) { payCB(P, 1); notes.push('Forced Grow: CB1 คอลจากดรอป ' + done.join(', ')); }
      }
      if (c.k === 'seroll' && from === 'hand' && hasName(P.vc, 'Sylvan Horned Beast') && P.soul.length >= 1) {
        const top = P.deck.slice(0, 5); const x = top.find(y => hasName(y, 'Magnolia'));
        paySB(P, 1); if (x) { P.deck.splice(P.deck.indexOf(x), 1); P.hand.push(x); notes.push(`Seroll: SB1 ได้ ${nm(x)} ขึ้นมือ`); } shuffle(P.deck);
      }
      if (c.k === 'margaret' && S.t.persona && cbUp(P) >= 1 && !S.t.noIc) { payCB(P, 1); S.t.noIc = true; notes.push('Margaret: CB1 คู่แข่ง Intercept ไม่ได้เทิร์นนี้'); }
      return notes;
    }
    /* ยูนิตที่ถูกวางลงแวนการ์ด → สกิลจากดรอป (Lepcor / Rotting Usurp) และ Elder */
    function onVC(P) {
      const n = [];
      if (P.vc.k === 'elder' && P.soul.length) {
        const x = P.soul.find(y => y.k === 'magnolia') || P.soul.filter(isUnit).sort((a, b) => def(b).p - def(a).p)[0];
        const sl = x && bestCircle(P, x);
        if (x && sl) { P.soul.splice(P.soul.indexOf(x), 1); n.push(`Elder: คอล ${nm(x)} จากโซล → ${sl}`, ...place(P, x, sl, 'soul')); }
      }
      if (g(P.vc) >= 3) for (const x of P.drop.filter(y => y.k === 'rotting')) { const sl = FRONTRC.find(y => !P.rc[y]) || open(P)[0]; if (!sl) break; P.drop.splice(P.drop.indexOf(x), 1); P.rc[sl] = x; n.push(`Rotting Usurp Dragon ขึ้นจากดรอป → ${sl}`); }
      if (P.vc.k === 'masques') for (const x of P.drop.filter(y => y.k === 'lepcor')) { const sl = open(P).find(y => BACK.includes(y)) || open(P)[0]; if (!sl) break; P.drop.splice(P.drop.indexOf(x), 1); P.rc[sl] = x; addBuff(P, sl, 5000); n.push(`Lepcor ขึ้นจากดรอป → ${sl} (+5000)`); }
      return n;
    }

    /* ---------- ไรด์ ---------- */
    function doRide(P, r, from, opts) {
      opts = opts || {};
      const old = P.vc; const notes = [];
      if (from === 'hand') P.hand.splice(P.hand.indexOf(r), 1); else P.ride.splice(P.ride.indexOf(r), 1);
      P.soul.push(old); P.vc = r;
      let txt = `${W(P)}ไรด์ ${nm(r)} (G${g(r)})${from === 'ride' ? ' จากไรด์เด็ค' : ''} ทับ ${nm(old)}`;
      if (opts.cost) txt += ` (ทิ้ง ${nm(opts.cost)})`;
      if (old.k === 'lotte' && P._second) { draw(P, 1); notes.push('Lotte: เล่นทีหลัง จั่ว 1'); }
      if (old.k === 'charis' && r.k === 'lattice') { const x = P.deck.shift(); if (x) { if (isUnit(x) && !isT(x) && g(x) <= 2 && open(P).length) { const sl = bestCircle(P, x); notes.push(`Charis: เปิด ${nm(x)} คอล → ${sl}`, ...place(P, x, sl, 'deck')); } else { P.soul.push(x); notes.push(`Charis: เปิด ${nm(x)} ใส่โซล`); } } }
      if (old.k === 'lattice' && hasName(r, 'Magnolia') && P.soul.length >= 2) { paySB(P, 1); const x = P.deck.shift(); if (x) { if (isUnit(x) && open(P).length) { const sl = bestCircle(P, x); notes.push(`Lattice: SB1 เปิด ${nm(x)} คอล → ${sl}`, ...place(P, x, sl, 'deck')); } else { P.hand.push(x); notes.push(`Lattice: SB1 เปิด ${nm(x)} ขึ้นมือ`); } } }
      if (r.k === 'blacktears') { const x = P.drop.find(y => def(y).kind === 'order'); if (x) { P.drop.splice(P.drop.indexOf(x), 1); P.hand.push(x); notes.push(`Black Tears: เอา ${nm(x)} จากดรอปขึ้นมือ`); } }
      const persona = def(r).pr && old.k === r.k && !S.t.persona;
      if (persona || opts.forcePersona) {
        S.t.persona = true; draw(P, 1);
        ['VC', ...FRONTRC].forEach(c => addBuff(P, c, 10000));
        if (rcs(P).some(c => P.rc[c].k === 'seroll') && hasName(P.vc, 'Magnolia')) BACK.forEach(c => P.rc[c] && addBuff(P, c, 10000));
        notes.push('Persona Ride: จั่ว 1 แถวหน้า +10000');
      }
      notes.push(...onVC(P));
      return txt + (notes.length ? ' · ' + notes.join(' · ') : '');
    }
    function ridePhase(P) {
      const D = other(P); const kv = keepVal(P);
      const next = P.ride.find(c => g(c) === vg(P) + 1);
      if (next && P.hand.length) {
        const cost = P.hand.slice().sort((a, b) => kv(a) - kv(b))[0];
        P.hand.splice(P.hand.indexOf(cost), 1); P.drop.push(cost);
        let extra = '';
        if (cost.k === 'margaret' && P.soul.length >= 1) { paySB(P, 1); P.drop.splice(P.drop.indexOf(cost), 1); P.deck.push(cost); draw(P, 1); extra = ' · Margaret: SB1 ไปใต้เด็ค จั่ว 1'; }
        return snap(ph(P, 'ไรด์'), doRide(P, next, 'ride', { cost }) + extra, 'ไรด์จากไรด์เด็คได้ทุกเทิร์น จ่ายด้วยการทิ้งการ์ดบนมือ 1 ใบ', [H(P, 'VC')]);
      }
      if (vg(P) < 3) { const c = P.hand.find(x => isUnit(x) && g(x) === vg(P) + 1); if (c) return snap(ph(P, 'ไรด์'), doRide(P, c, 'hand'), 'ไรด์จากมือ', [H(P, 'VC')]); return snap(ph(P, 'ไรด์'), `${W(P)}ไม่ได้ไรด์`, 'ไม่มีการ์ดเกรดถัดไป', []); }
      /* G3 แล้ว: Elder / Masques / Persona Ride */
      const d = P.d; let r = null, why = '';
      const el = P.hand.find(x => x.k === 'elder');
      const mq = P.hand.find(x => x.k === 'masques');
      const hyd = P.drop.some(x => x.k === 'hydragrum') || P.hand.some(x => x.k === 'hydragrum');
      if (el && hasName(P.vc, 'Magnolia') && P.vc.k !== 'elder') { r = el; why = 'Magnolia Elder ไรด์ทับ Magnolia ได้ (G4) Magnolia เข้าโซล รีอาร์การ์ดตีแถวหลังได้ทุกใบ'; }
      else if (mq && P.vc.k === 'magnolia' && !(hyd && vg(D) >= 3)) { r = mq; why = 'Masques ไรด์ทับ Magnolia (G3) ได้'; }
      else if (mq && P.vc.k === 'masques') { r = mq; why = 'Persona Ride Masques'; }
      else { const same = P.hand.find(x => x.k === P.vc.k && def(x).pr); if (same) { r = same; why = 'Persona Ride: ไรด์ G3 ชื่อเดียวกัน จั่ว 1 แถวหน้า +10000'; } }
      if (r) return snap(ph(P, 'ไรด์'), doRide(P, r, 'hand'), why, [H(P, 'VC')]);
      snap(ph(P, 'ไรด์'), `${W(P)}ไม่ไรด์เทิร์นนี้`, hyd && mq ? 'เก็บ Masques ไว้ไรด์ทับด้วย Hydragrum ตอนต่อสู้' : 'ไม่มีการ์ดให้ Persona Ride', []);
    }

    /* ---------- เมนเฟส ---------- */
    function mainPhase(P) {
      const D = other(P); const kv = keepVal(P); const notes = [];
      /* Rancor Chain ที่แวนการ์ด: SB1 จั่ว 2 ทิ้ง */
      if (P.vc.k === 'rancor' && P.soul.length >= 1) { paySB(P, 1); draw(P, 2); const o = P.hand.find(x => def(x).kind === 'order'); const dis = o ? [o] : P.hand.slice().sort((a, b) => kv(a) - kv(b)).slice(0, 2); dis.forEach(x => { P.hand.splice(P.hand.indexOf(x), 1); P.drop.push(x); }); notes.push(`Rancor Chain: SB1 จั่ว 2 ทิ้ง ${dis.map(nm).join(', ')}`); }
      /* Normal Order เทิร์นละ 1 ใบ */
      const ord = P.hand.filter(x => def(x).kind === 'order');
      let played = null;
      for (const o of ord) {
        if (o.k === 'hydragrum' && P.d.ride.includes('magnolia') && !P.hand.some(x => x.k === 'masques') && vg(P) >= 2) played = o;
        else if (o.k === 'hydragrum' && P.hand.some(x => x.k === 'masques') && vg(P) >= 3 && P.vc.k !== 'masques' && !P.drop.some(x => x.k === 'hydragrum')) played = o;
        else if (o.k === 'wildint' && cbUp(P) >= 1 && open(P).length && vg(P) >= 2) played = o;
        else if (o.k === 'mythiarq' && open(P).length) played = o;
        if (played) break;
      }
      if (played) {
        P.hand.splice(P.hand.indexOf(played), 1); P.drop.push(played); S.t.order = true;
        if (played.k === 'hydragrum') { const top = P.deck.slice(0, 5); const x = top.find(y => y.k === 'masques' || hasName(y, 'Dragontree')); if (x) { P.deck.splice(P.deck.indexOf(x), 1); P.hand.push(x); } shuffle(P.deck); notes.push(`เล่น Masque of Hydragrum: ดู 5 ใบ${x ? ` ได้ ${nm(x)}` : ' ไม่เจอ'} (Hydragrum อยู่ในดรอปพร้อมใช้ไรด์ทับตอนต่อสู้)`); }
        if (played.k === 'wildint') { payCB(P, 1); P.drop.push(...P.deck.splice(0, 3)); const n = P.vc.k === 'magnolia' ? 2 : 1; const cand = P.drop.filter(y => isUnit(y) && !isT(y) && !def(y).sent && g(y) <= vg(P)).sort((a, b) => def(b).p - def(a).p); const done = []; for (const y of cand.slice(0, n)) { const sl = bestCircle(P, y); if (!sl) break; P.drop.splice(P.drop.indexOf(y), 1); done.push(`${nm(y)} → ${sl}`); place(P, y, sl, 'drop'); } notes.push(`เล่น Wild Intelligence: CB1 ทิ้ง 3 ใบบนสุด คอลจากดรอป ${done.join(', ') || 'ไม่มีใบที่คอลได้'}`); }
        if (played.k === 'mythiarq') { const top = P.deck.slice(0, 7); const x = top.filter(y => isUnit(y) && !isT(y) && !def(y).sent && g(y) <= vg(P)).sort((a, b) => g(b) - g(a))[0]; let t = 'เล่น Mythiarq Habitat: ดู 7 ใบ'; if (x) { P.deck.splice(P.deck.indexOf(x), 1); const sl = bestCircle(P, x); t += ` คอล ${nm(x)} → ${sl}`; const n2 = place(P, x, sl, 'deck'); if (n2.length) t += ' · ' + n2.join(' · '); } shuffle(P.deck); notes.push(t); }
      }
      /* คอลจากมือ */
      const hold = vg(P) >= 3 && !elderOn(P) && rcs(P).length >= 3 ? 3 : 2;
      const placed = [];
      while (P.hand.length > hold && open(P).length) {
        const c = P.hand.filter(x => isUnit(x) && !isT(x) && !def(x).sent && g(x) > 0 && g(x) <= vg(P) && !(['elder', 'masques'].includes(x.k) && P.hand.filter(y => y.k === x.k).length <= 1 && P.vc.k !== x.k) && !(x.k === 'magnolia' && P.vc.k === 'magnolia' && vg(P) >= 3 && P.hand.filter(y => y.k === 'magnolia').length <= 1)).sort((a, b) => def(b).p - def(a).p)[0];
        if (!c) break; const to = bestCircle(P, c); if (!to) break;
        P.hand.splice(P.hand.indexOf(c), 1); const n2 = place(P, c, to, 'hand'); placed.push(`${nm(c)} → ${to}${n2.length ? ` (${n2.join(' · ')})` : ''}`);
      }
      /* Cyrus: SB2 เปิดบนสุด */
      for (const c of rcs(P)) {
        if (P.rc[c].k !== 'cyrus' || P.soul.length < 2 || !open(P).length) continue;
        paySB(P, 2); const x = P.deck.shift(); if (!x) break;
        if (isUnit(x) && !def(x).sent) { const sl = bestCircle(P, x); place(P, x, sl, 'deck'); notes.push(`Cyrus: SB2 เปิด ${nm(x)} คอล → ${sl}`); } else { P.hand.push(x); notes.push(`Cyrus: SB2 เปิด ${nm(x)} ขึ้นมือ`); }
      }
      /* Masques: นำ Magnolia ออก เพื่อรีไทร์ทุกครั้งที่ตีจากแถวหลัง */
      if (P.vc.k === 'masques' && !S.t.mqAct) {
        const src = [['soul', P.soul], ['drop', P.drop], ['hand', P.hand]].map(([w, a]) => [w, a, a.find(y => y.k === 'magnolia' || y.k === 'elder')]).find(x => x[2]);
        if (src && (P.mk.length || S.t.persona)) { src[1].splice(src[1].indexOf(src[2]), 1); P.gone.push(src[2]); S.t.mqAct = true; notes.push(`Masques: นำ ${nm(src[2])} ออกจาก${src[0] === 'soul' ? 'โซล' : src[0] === 'drop' ? 'ดรอป' : 'มือ'} → รีอาร์การ์ดตีจากแถวหลังเมื่อไร รีไทร์รีอาร์การ์ดคู่แข่ง 1 ใบ`); }
      }
      if (placed.length) notes.unshift(`คอล ${placed.join(', ')}`);
      if (notes.length) snap(ph(P, 'เมนเฟส'), notes.join(' · '), `เก็บการ์ดบนมือไว้ ${hold} ใบสำหรับกาด`, rcs(P).map(c => H(P, c)));
    }

    /* ---------- โจมตี ---------- */
    function attack(P, D, c, opt) {
      opt = opt || {};
      const u = c === 'VC' ? P.vc : P.rc[c]; if (!u || u.rest) return null;
      const notes = opt.note ? [opt.note] : [];
      const isBack = BACK.includes(c);
      let b = null; const bc = !isBack ? COL[c] : null;
      if (bc && P.rc[bc] && !P.rc[bc].rest && !opt.noBoost) { const bu = P.rc[bc]; const can = g(bu) <= 1 || u.k === 'rhinalber'; if (can && !(S.t.reserve || []).includes(bc)) b = bu; }
      u.rest = true; if (b) b.rest = true;
      let extra = 0, ec = 0; const atk = { vc: c === 'VC', drive: c === 'VC' ? (def(P.vc).drive || 1) : 0, min2: false, noIc: !!S.t.noIc };
      if (c !== 'VC') {
        if (u.k === 'panthero' && hasName(P.vc, 'Magnolia')) { extra += 5000; notes.push('Panthero +5000'); }
        if (isBack) {
          if (u.k === 'lattice' && P.soul.length >= 1) { paySB(P, 1); extra += 10000; notes.push('Lattice: SB1 +10000'); }
          if (u.k === 'charis') { extra += 5000; notes.push('Charis +5000'); }
          if (u.k === 'alvan') { atk.min2 = true; notes.push('Alvan: คู่แข่งต้องกาดครั้งละ 2 ใบขึ้นไป'); }
          if (u.k === 'giunosla' && cbUp(P) >= 1) { const tg = ALLRC.find(x => x !== c && P.rc[x] && !P.rc[x].rest); if (tg) { payCB(P, 1); addBuff(P, tg, pow(P, c)); notes.push(`Giunosla: CB1 ให้ ${nm(P.rc[tg])} +${fmt(pow(P, c))}`); } }
        }
        if (S.t.mqAct && isBack) { const tgt = rcs(D).sort((x, y) => def(D.rc[y]).p - def(D.rc[x]).p)[0]; if (tgt) { notes.push(`Masques: รีไทร์ ${nm(D.rc[tgt])} ของคู่แข่ง`); D.drop.push(D.rc[tgt]); D.rc[tgt] = null; } }
      }
      /* Gabregg ในคอลัมน์เดียวกัน */
      const mate = P.rc[COL[c]];
      if (mate && mate.k === 'gabregg' && !mate.rest && !S.t['gb' + COL[c]] && P.soul.length >= 1) { paySB(P, 1); S.t['gb' + COL[c]] = 1; addBuff(P, COL[c], 10000); }
      /* Lemurea แถวหน้า +5000 ทุกครั้งที่รีอาร์การ์ดใบอื่นโจมตี */
      if (c !== 'VC') FRONTRC.forEach(x => { if (x !== c && P.rc[x] && P.rc[x].k === 'lemurea' && !P.rc[x].rest) addBuff(P, x, 5000); });
      if (u.k === 'forcedgrow') { addBuff(P, 'VC', 5000); }
      const P0 = pow(P, c) + (b ? pow(P, bc) : 0) + extra, C0 = 1 + (P.crit[c] || 0) + ec;
      const gd = guard(D, P0, C0, atk); const gl = GL.slice(), gn = GNEED;
      let Pf = P0, Cf = C0, drive = '';
      if (c === 'VC') {
        const n = atk.drive; const got = [];
        for (let i = 0; i < n; i++) {
          const x = P.deck.shift(); if (!x) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; break; }
          const ty = def(x).t;
          if (ty === 'over') {
            P.gone.push(x); draw(P, 1); Pf += BIG; let t = `${nm(x)} (Over: แวนการ์ด +100 ล้าน`;
            if (x.k === 'olbaria') { const tg = ALLRC.find(y => P.rc[y] && !P.rc[y].rest) || BACK.find(y => P.rc[y]); if (tg) { addBuff(P, tg, BIG); t += `, ${nm(P.rc[tg])} +100 ล้าน`; } }
            if (x.k === 'blessfavor') { draw(P, 1); Cf++; ['VC', ...FRONTRC].forEach(y => addBuff(P, y, 10000)); if (P.dmg.length && P.dmg.length >= D.dmg.length) P.drop.push(P.dmg.shift().c); t += ', จั่ว คริ +1 แถวหน้า +10000 ฮีล'; }
            if (x.k === 'idosfaro') { const y = P.drop.filter(isUnit).sort((a, z) => keepVal(P)(z) - keepVal(P)(a))[0]; if (y) { P.drop.splice(P.drop.indexOf(y), 1); P.hand.push(y); } Cf++; t += ', เอาการ์ดจากดรอปขึ้นมือ คริ +1'; }
            got.push(t + ')'); continue;
          }
          P.hand.push(x);
          if (ty) {
            Pf += 10000; if (ty === 'crit') Cf++; if (ty === 'draw') draw(P, 1);
            if (ty === 'front') { Pf += 0; FRONTRC.forEach(y => P.rc[y] && addBuff(P, y, 10000)); }
            if (ty === 'heal' && P.dmg.length && P.dmg.length >= D.dmg.length) P.drop.push(P.dmg.shift().c);
            got.push(`${nm(x)} (${TN[ty]})`);
          } else got.push(nm(x));
        }
        drive = ` · ไดรฟ์เช็ก ${n} ใบ: ${got.join(', ')}`;
      }
      const myP = pow(D, 'VC');
      const hit = !(gd.kind === 'none' || gd.kind === 'perfect') && Pf >= myP + gd.shield;
      let dtxt = '';
      if (hit) dtxt = ` · ดาเมจเช็ก${W(D)}: ${takeDamage(D, Cf).join(', ')}`;
      S.t.attacks = (S.t.attacks || 0) + 1;
      if (b && b.k === 'alana' && P.rc[bc] === b) { P.rc[bc] = null; P.soul.push(b); }
      snap(ph(P, `โจมตีจาก ${c}`), `${notes.length ? notes.join(' · ') + ' · ' : ''}${nm(u)}${b ? ` + บูสต์ ${nm(b)}` : ''}${isBack ? ' (ตีจากแถวหลัง)' : ''} = พลัง ${fmt(P0)} คริ ${C0} · ${W(D)}: ${gd.txt}${drive}${drive ? ` → พลัง ${fmt(Pf)} คริ ${Cf}` : ''} → ${hit ? 'ตีเข้า' : 'กันได้'}${dtxt}`,
        opt.why || '', [H(P, c), ...(b ? [H(P, bc)] : [])]);
      steps[steps.length - 1].guard = { side: D === S.me ? 'me' : 'op', kind: gd.kind, need: gn, shield: gd.shield, list: gl, atk: P0, def: myP, fin: Pf, hit };
      return hit;
    }

    function battle(P, D) {
      S.phase = 'battle';
      const ord = (a, b) => pow(P, a) - pow(P, b);
      if (elderOn(P)) {
        for (const c of rcs(P).sort(ord)) { if (S.over) return; attack(P, D, c, { noBoost: true, why: 'Magnolia Elder: รีอาร์การ์ดทุกใบตีจากแถวไหนก็ได้ ไม่ต้องบูสต์' }); }
        if (!S.over) attack(P, D, 'VC', { why: 'แวนการ์ดตีปิดท้าย ไดรฟ์เช็ก 3 ใบ' });
        return;
      }
      const isMag = P.vc.k === 'magnolia';
      const nGrant = isMag && cbUp(P) >= 1 && vg(D) >= 1 ? (S.t.persona ? 3 : 1) : 0;
      /* สำรองแถวหลังไว้ตีหลัง Magnolia ตี */
      S.t.reserve = nGrant ? BACK.filter(c => P.rc[c]).sort((a, b) => pow(P, b) - pow(P, a)).slice(0, nGrant) : [];
      const mkBack = BACK.filter(c => P.rc[c] && backOK(P, c));
      for (const c of FRONTRC) { if (S.over) return; if (P.rc[c]) attack(P, D, c); }
      for (const c of mkBack) { if (S.over) return; attack(P, D, c, { noBoost: true, why: 'ช่องนี้มี Dragontree marker ตีจากแถวหลังได้ (+10000 จาก Masques +5000 จาก marker)' }); }
      if (S.over) return;
      attack(P, D, 'VC', { why: isMag && nGrant ? `ไม่ให้แถวหลังที่สำรองไว้บูสต์ เพราะหลังแวนการ์ดตีจะจ่าย CB1 ให้ตีจากแถวหลังได้ ${nGrant} ใบ` : '' });
      if (S.over) return;
      /* Hydragrum: ไรด์ Masques แบบสแตนด์แล้วตีซ้ำ */
      const mq = P.hand.find(x => x.k === 'masques'); const hy = P.drop.find(x => x.k === 'hydragrum');
      let grantNow = nGrant;
      if (isMag && nGrant && cbUp(P) >= 1) {
        payCB(P, 1); S.t.grant = {};
        const tg = S.t.reserve.filter(c => P.rc[c] && !P.rc[c].rest);
        tg.forEach(c => { S.t.grant[c] = 1; addBuff(P, c, 5000); });
        snap(ph(P, 'สกิลแวนการ์ด'), `Magnolia: จบการต่อสู้ที่แวนการ์ดตี จ่าย CB1 ${tg.map(c => nm(P.rc[c]) + ` (${c})`).join(', ')} ตีจากแถวหลังได้ +5000`, S.t.persona ? 'เทิร์นนี้ Persona Ride แล้ว จึงเลือกได้ 3 ใบ' : 'ยังไม่ Persona Ride เลือกได้ 1 ใบ', tg.map(c => H(P, c)));
      }
      if (mq && hy && P.vc.k !== 'masques' && g(P.vc) === 3) {
        P.drop.splice(P.drop.indexOf(hy), 1); P.soul.push(hy);
        const old = P.vc; P.hand.splice(P.hand.indexOf(mq), 1); P.soul.push(old); P.vc = mq; mq.rest = false;
        const n = ['ไรด์แบบสแตนด์'];
        if (vg(D) >= 3 && !S.t.persona) { S.t.persona = true; draw(P, 1); ['VC', ...FRONTRC].forEach(c => addBuff(P, c, 10000)); n.push('Persona Ride: จั่ว 1 แถวหน้า +10000'); }
        n.push(...onVC(P));
        const src = [P.soul, P.drop, P.hand].map(a => [a, a.find(y => y.k === 'magnolia' || y.k === 'elder')]).find(x => x[1]);
        if (src && !S.t.mqAct) { src[0].splice(src[0].indexOf(src[1]), 1); P.gone.push(src[1]); S.t.mqAct = true; n.push(`นำ ${nm(src[1])} ออก: ตีจากแถวหลังเมื่อไร รีไทร์รีอาร์การ์ดคู่แข่ง`); }
        snap(ph(P, 'Hydragrum'), `Masque of Hydragrum (ดรอป): เปิด Masques จากมือ ${n.join(' · ')}`, 'แวนการ์ดตีไปแล้วแต่ได้สแตนด์ใหม่ ไดรฟ์เช็กได้อีกรอบ', [H(P, 'VC')]);
        if (S.over) return;
        attack(P, D, 'VC', { why: 'Masques ตีซ้ำหลังไรด์ทับแบบสแตนด์' });
        if (S.over) return;
      }
      for (const c of BACK) { if (S.over) return; if (S.t.grant && S.t.grant[c] && P.rc[c] && !P.rc[c].rest) attack(P, D, c, { noBoost: true, why: 'ได้สิทธิ์ตีจากแถวหลังจาก Magnolia' }); }
    }

    function endTurn(P) {
      const n = [];
      for (const c of rcs(P)) {
        const u = P.rc[c];
        if (u.k === 'inlet' && (S.t.attacks || 0) >= 4) { P.rc[c] = null; P.soul.push(u); draw(P, 1); n.push(`Inlet Pulse: ตี ${S.t.attacks} ครั้ง ใส่โซลแล้วจั่ว 1`); }
        else if (u.k === 'maundering' && P.mk.includes(c)) { const x = P.drop.find(y => isUnit(y) && g(y) >= 3); if (x) { P.rc[c] = null; P.drop.push(u); P.drop.splice(P.drop.indexOf(x), 1); P.hand.push(x); n.push(`Maundering: เอา ${nm(x)} ขึ้นมือ`); } }
      }
      return n;
    }

    /* ---------- เตรียมเกม ---------- */
    function build(P) {
      const d = P.d; const rideK = d.ride.slice();
      P.vc = mk(rideK[0]); P.ride = rideK.slice(1).map(mk);
      for (const [k, n] of d.list) for (let i = 0; i < n; i++) P.deck.push(mk(k));
      shuffle(P.deck);
    }
    function mull(P) {
      const before = P.hand.map(c => c.k);
      const kv = keepVal(P); const keep = [], back = []; let sn = 0, key = 0, g2 = 0, g1 = 0;
      for (const c of P.hand) {
        const d = def(c);
        if (d.sent && sn < 1) { keep.push(c); sn++; continue; }
        if (['elder', 'masques', 'hydragrum'].includes(c.k) && key < 1) { keep.push(c); key++; continue; }
        if (isUnit(c) && !d.t && d.g === 2 && g2 < 2) { keep.push(c); g2++; continue; }
        if (isUnit(c) && !d.t && d.g === 1 && !d.sent && g1 < 1) { keep.push(c); g1++; continue; }
        back.push(c);
      }
      P.hand = keep; P.deck.push(...back); shuffle(P.deck); draw(P, back.length);
      S.who = P === S.me ? 'me' : 'op';
      snap('มัลลิแกน', `${W(P)}คืน ${back.length} ใบแล้วจั่วใหม่${P === S.me ? ` · มือ: ${P.hand.map(nm).join(', ')}` : ''}`, 'เก็บ Sentinel 1 ใบ, การ์ดหลัก (Elder/Masques/Hydragrum) 1 ใบ, G2 และ G1 ไว้ คืนทริกเกอร์', []);
      steps[steps.length - 1].mull = { before, back: back.map(c => c.k) };
    }

    build(S.me); build(S.op);
    S.me._second = !goFirst; S.op._second = goFirst;
    draw(S.me, 5); draw(S.op, 5);
    S.who = 'me';
    snap('เตรียมเกม', `คุณ: ${myDeck.name} (แวนการ์ดเริ่ม ${nm(S.me.vc)}) · คู่แข่ง: ${opDeck.name} (${nm(S.op.vc)}) · ทั้งสองฝั่งจั่ว 5 ใบ`, goFirst ? 'คุณเล่นก่อน เทิร์นแรกโจมตีไม่ได้' : 'คุณเล่นทีหลัง Lotte จะจั่วเพิ่ม 1 ใบตอนถูกไรด์ทับ', []);
    mull(S.me); mull(S.op);

    for (let t = 1; t <= maxTurns && !S.over; t++) {
      S.turn = t; const mine = (t % 2 === 1) === goFirst; const P = mine ? S.me : S.op, D = other(P);
      S.who = mine ? 'me' : 'op'; S.t = {}; S.phase = 'main';
      for (const x of [S.me, S.op]) { x.buff = {}; x.crit = {}; }
      for (const c of rcs(P)) P.rc[c].rest = false; P.vc.rest = false;
      draw(P, 1); if (S.over) break;
      snap(ph(P, 'สแตนด์และจั่ว'), `${W(P)}จั่ว 1 ใบ · มือ ${P.hand.length} ใบ · ดาเมจ ${P.dmg.length}`, '', []);
      ridePhase(P); if (S.over) break;
      mainPhase(P); if (S.over) break;
      if (t === 1) { snap(ph(P, 'จบเทิร์น'), 'เทิร์นแรกของผู้เล่นก่อนโจมตีไม่ได้', ''); continue; }
      battle(P, D); if (S.over) break;
      const en = endTurn(P);
      snap(ph(P, 'จบเทิร์น'), `${en.length ? en.join(' · ') + ' · ' : ''}โจมตี ${S.t.attacks || 0} ครั้ง · ดาเมจ คุณ ${S.me.dmg.length} : คู่แข่ง ${S.op.dmg.length} · มือคุณ ${S.me.hand.length} · มือคู่แข่ง ${S.op.hand.length}`, '');
    }
    if (!S.over) S.over = 'limit';
    const res = { win: 'คุณชนะ: คู่แข่งได้ดาเมจครบ 6', lose: 'คุณแพ้: ได้ดาเมจครบ 6', deckout: 'คุณแพ้: การ์ดในเด็คหมด', oppdeckout: 'คุณชนะ: เด็คคู่แข่งหมด', limit: 'เสมอ: ครบจำนวนเทิร์น' }[S.over];
    S.who = 'end';
    snap('สรุปเกม', `${res} · ดาเมจ คุณ ${S.me.dmg.length} : คู่แข่ง ${S.op.dmg.length}`, `เด็คคุณเหลือ ${S.me.deck.length} ใบ · เด็คคู่แข่งเหลือ ${S.op.deck.length} ใบ`);
    return { steps, result: S.over, turns: S.turn };
  }

  root.SIMD = { simulate, DEF };
  if (typeof module !== 'undefined') module.exports = root.SIMD;
})(typeof window !== 'undefined' ? window : globalThis);
