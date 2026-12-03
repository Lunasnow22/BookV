/* Isabelle (deck d1) vs Angel Feather Gavrail — two-player simulator.
   Opponent effects are simplified; see notes in the page. */
(function (root) {
  const C = root.CARDS, O = root.OPP_CARDS;
  const DEF = Object.assign({}, C, O);
  const TN = { crit: 'Critical', draw: 'Draw', heal: 'Heal' };
  const FRONT = ['A1', 'FL', 'FR', 'A2'], BACK = ['BL', 'BC', 'BR'];
  const BOOST = { FL: 'BL', VC: 'BC', FR: 'BR' };

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function simulate(seed, goFirst, maxTurns) {
    maxTurns = maxTurns || 80;
    const R = rng(seed);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let uid = 0;
    const mk = k => ({ k, id: ++uid });
    const side = () => ({ deck: [], hand: [], vc: null, soul: [], drop: [], dmg: [], rc: { A1: null, FL: null, FR: null, A2: null, BL: null, BC: null, BR: null }, accel: [], buff: {}, crit: {}, flags: {}, tickets: 0, protect: 0 });
    const S = { me: side(), op: side(), turn: 0, who: '', over: null, newDmg: 0, opOwn: 0, used: {}, actUsed: false };
    const steps = [];
    const stats = { cbUsed: 0, cbBack: 0, bothTurns: 0, firstBoth: null };
    const nm = c => DEF[c.k].n;
    const isT = c => !!DEF[c.k].t;
    const g = c => DEF[c.k].g;
    const snap = (phase, text, why, hl) => steps.push({ turn: S.turn, who: S.who, phase, text, why: why || '', hl: hl || [], s: JSON.parse(JSON.stringify({ me: S.me, op: S.op, turn: S.turn, who: S.who, newDmg: S.newDmg })) });

    // ---------- generic helpers (take a side object P)
    const cbUp = P => P.dmg.filter(x => !x.down).length;
    const payCB = (P, n) => { let k = 0; for (const x of P.dmg) if (!x.down && k < n) { x.down = true; k++; } if (P === S.me) stats.cbUsed += n; };
    const cc = (P, n) => { let k = 0; for (const x of P.dmg) if (x.down && k < n) { x.down = false; k++; } if (P === S.me) stats.cbBack += k; return k; };
    const paySB = (P, n) => { for (let i = 0; i < n; i++) P.drop.push(P.soul.shift()); };
    const sc = (P, n) => { let k = 0; for (let i = 0; i < n; i++) if (P.deck.length) { P.soul.push(P.deck.shift()); k++; } return k; };
    const draw = (P, n) => { const got = []; for (let i = 0; i < n; i++) { if (!P.deck.length) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; break; } const c = P.deck.shift(); P.hand.push(c); got.push(c); } return got; };
    const mill = P => { if (!P.deck.length) return null; const c = P.deck.shift(); P.drop.push(c); return c; };
    const vg = P => g(P.vc);
    const slots = P => FRONT.filter(c => c === 'FL' || c === 'FR' || P.accel.includes(c));
    const pow = (P, c) => { const u = c === 'VC' ? P.vc : P.rc[c]; if (!u) return 0; return DEF[u.k].p + (P.buff[c] || 0) + (P.accel.includes(c) && isMyTurn(P) ? 10000 : 0); };
    const isMyTurn = P => (P === S.me && S.who === 'me') || (P === S.op && S.who === 'op');
    const crit = (P, c) => 1 + (P.crit[c] || 0);
    const addBuff = (P, c, v) => { P.buff[c] = (P.buff[c] || 0) + v; };
    const frontCircles = P => ['VC', ...slots(P).filter(c => P.rc[c])];
    const both = () => S.me.vc.k === 'isabelle' && vg(S.op) >= 3;
    const callTo = (P, c, circle, from) => {
      const src = { hand: P.hand, drop: P.drop, deck: P.deck }[from];
      if (src) src.splice(src.indexOf(c), 1);
      if (P.rc[circle]) P.drop.push(P.rc[circle]);
      P.rc[circle] = c;
    };
    const pickCircle = (P, c) => {
      const gr = g(c);
      const fr = slots(P).filter(x => !P.rc[x]);
      if (gr >= 2) { if (fr[0]) return fr[0]; const weak = slots(P).find(x => P.rc[x] && g(P.rc[x]) <= 1); return weak || null; }
      if (c.k === 'monoculus') return ['BL', 'BR', 'BC'].find(x => !P.rc[x]) || null;
      return ['BC', 'BL', 'BR'].find(x => !P.rc[x]) || fr[0] || null;
    };
    const shieldOf = c => { const d = DEF[c.k]; if (d.s != null) return d.s; return [10000, 10000, 5000, 0][d.g]; };

    // ---------- damage
    function takeDamage(P, n, src) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const c = P.deck.shift();
        if (!c) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; break; }
        P.dmg.push({ c, down: false });
        S.newDmg++; if (P === S.op) S.opOwn++;
        const other = P === S.me ? S.op : S.me;
        let t = nm(c);
        const ty = DEF[c.k].t;
        if (ty) {
          addBuff(P, 'VC', 10000);
          if (ty === 'crit' && isMyTurn(P)) { P.crit.VC = (P.crit.VC || 0) + 1; t += ' (Critical: แวนการ์ด +10000 คริ +1)'; }
          else if (ty === 'crit') t += ' (Critical: แวนการ์ด +10000)';
          if (ty === 'draw') { draw(P, 1); t += ' (Draw: จั่ว 1 แวนการ์ด +10000)'; }
          if (ty === 'heal') {
            if (P.dmg.length >= other.dmg.length) { const i2 = P.dmg.findIndex(x => x.down); const r = P.dmg.splice(i2 >= 0 ? i2 : 0, 1)[0]; P.drop.push(r.c); t += ' (Heal: ฮีล 1 แวนการ์ด +10000)'; }
            else t += ' (Heal: ดาเมจน้อยกว่าคู่แข่ง ฮีลไม่ได้ แวนการ์ด +10000)';
          }
        }
        out.push(t);
        if (P.dmg.length >= 6) { S.over = P === S.me ? 'lose' : 'win'; break; }
      }
      return out;
    }

    // ---------- guard AI (defender D vs attack power P0 crit C0 on circle)
    function guard(D, P0, C0, isVC, flags, attackerName) {
      const myPow = pow(D, 'VC');
      if (P0 < myPow) return { kind: 'none', shield: 0, txt: `พลัง ${P0.toLocaleString()} ไม่ถึง ${myPow.toLocaleString()} ไม่ต้องกาด` };
      const dmg = D.dmg.length;
      const lethal = dmg + C0 >= 6 || (isVC && dmg + C0 + 1 >= 6);
      const free = !lethal && dmg + C0 <= 3 && !(isVC && C0 >= 2 && dmg >= 2);
      if (free) return { kind: 'take', shield: 0, txt: 'ปล่อยให้เข้า (ดาเมจยังน้อย อยากได้ CB)' };
      const noSent = flags.includes('ห้าม Sentinel') || flags.includes('กาดได้แค่ทริกเกอร์');
      const trigOnly = flags.includes('กาดได้แค่ทริกเกอร์');
      const min2 = flags.includes('ต้องกาด ≥2 ใบ');
      const passes = isVC ? (dmg >= 4 || C0 >= 2 ? 2 : 1) : 0;
      let need = (Math.floor((P0 - myPow) / 5000) + 1) * 5000 + passes * 10000;
      const pool = D.hand.filter(c => !(trigOnly && !isT(c)) && !DEF[c.k].sent && shieldOf(c) > 0);
      const keep = D === S.me ? { isabelle: 9, lemur: 8, dotter: 8, mathilda: 7, leopald: 7 } : { gavrail: 9, hamiel: 8 };
      pool.sort((a, b) => (keep[a.k] || 0) - (keep[b.k] || 0) || shieldOf(b) - shieldOf(a));
      const sent = noSent ? null : D.hand.find(c => DEF[c.k].sent && DEF[c.k].t !== 'crit');
      const pon = D.hand.find(c => DEF[c.k].sent && DEF[c.k].t === 'crit');
      const useCards = [];
      let tot = 0;
      for (let t = 0; t < D.tickets && tot < need; t++) { tot += 10000; useCards.push('ticket'); }
      for (const c of pool) { if (tot >= need && (!min2 || useCards.length >= 2)) break; useCards.push(c); tot += shieldOf(c); }
      const enough = tot >= need && (!min2 || useCards.length >= 2);
      const perfectOK = !noSent && (sent || D.protect > 0) && D.hand.length >= (min2 ? 2 : 1) + (sent ? 1 : 0);
      if ((!enough || useCards.length >= 3) && perfectOK) {
        let txt;
        if (D.protect > 0 && (!sent || D === S.op)) { D.protect--; txt = 'ใช้ Protect กันได้ทั้งการโจมตี'; }
        else {
          D.hand.splice(D.hand.indexOf(sent), 1); D.drop.push(sent);
          const others = D.hand.filter(c => c !== sent).sort((a, b) => (keep[a.k] || 0) - (keep[b.k] || 0));
          const dis = others[0]; if (dis) { D.hand.splice(D.hand.indexOf(dis), 1); D.drop.push(dis); }
          txt = `ใช้ Sentinel ${nm(sent)} (ทิ้ง ${dis ? nm(dis) : '-'}) กันได้ทั้งการโจมตี`;
        }
        if (min2 && D.hand.length) { const ex = D.hand.sort((a, b) => (keep[a.k] || 0) - (keep[b.k] || 0))[0]; D.hand.splice(D.hand.indexOf(ex), 1); D.drop.push(ex); txt += ` + ${nm(ex)} (Mathilda บังคับ 2 ใบ)`; }
        return { kind: 'perfect', shield: 0, txt };
      }
      if (!enough) {
        if (pon && !useCards.includes(pon) && !noSent) { useCards.push(pon); tot += shieldOf(pon); }
        if (!(tot >= need && (!min2 || useCards.length >= 2))) return { kind: 'take', shield: 0, txt: `การ์ดกาดไม่พอ (ต้องการโล่ ${need.toLocaleString()}${noSent ? ', ห้ามใช้ Sentinel' : ''}) ต้องรับดาเมจ` };
      }
      let tk = 0;
      const names = [];
      for (const c of useCards) { if (c === 'ticket') { tk++; continue; } D.hand.splice(D.hand.indexOf(c), 1); D.drop.push(c); names.push(nm(c)); }
      D.tickets -= tk;
      if (tk) names.unshift(`Quick Shield ×${tk}`);
      return { kind: 'guard', shield: tot, txt: `กาดด้วย ${names.join(', ')} (โล่รวม ${tot.toLocaleString()}${passes ? `, เผื่อทริกเกอร์ ${passes} ใบ` : ''})` };
    }

    // ---------- split resolver (my side only)
    function split(onNormal, onTrig) {
      const P = S.me;
      const c = mill(P);
      if (!c) return 'เด็คหมด ทิ้งการ์ดไม่ได้';
      let t = `ทิ้ง ${nm(c)} (${isT(c) ? 'ทริกเกอร์' : 'ยูนิตปกติ'})`;
      if (both()) t += ' → Isabelle ทำให้ได้ทั้ง 2 ผล: ' + onNormal(c) + ' และ ' + onTrig(c);
      else t += ' → ' + (isT(c) ? onTrig(c) : onNormal(c));
      return t;
    }
    let later = [];

    function onPlace(c, circle, fromHand) {
      const P = S.me, k = c.k;
      if (k === 'dotter') {
        if (cbUp(P) < 1) return 'ไม่มี CB จึงไม่ใช้สกิล Dotter';
        payCB(P, 1);
        return 'จ่าย CB1 · ' + split(x => { const to = pickCircle(P, x); if (!to) return `ไม่มีช่องว่างให้คอล ${nm(x)}`; callTo(P, x, to, 'drop'); later.push([x, to]); return `คอล ${nm(x)} จากดรอปขึ้น ${to}`; },
          () => { addBuff(P, circle, 15000); return 'Dotter +15000'; });
      }
      if (k === 'mathilda') {
        if (cbUp(P) < 1) return 'ไม่มี CB จึงไม่ใช้สกิล Mathilda';
        payCB(P, 1);
        return 'จ่าย CB1 · ' + split(() => { (P.flags[circle] = P.flags[circle] || []).push('ต้องกาด ≥2 ใบ'); return 'คู่แข่งต้องกาดยูนิตนี้อย่างน้อย 2 ใบ'; },
          () => { P.crit[circle] = (P.crit[circle] || 0) + 1; return 'Mathilda คริ +1'; });
      }
      if (k === 'lemur') {
        if (vg(P) < 3) return 'แวนการ์ดยังไม่ใช่ G3 สกิล Lemur ไม่ทำงาน';
        return split(() => `Soul Charge ${sc(P, 1)}`, () => cc(P, 1) ? 'Counter Charge 1' : 'Counter Charge แต่ไม่มีใบคว่ำ เสียเปล่า');
      }
      if (k === 'cecile') {
        if (P.soul.length < 1) return 'ไม่มี Soul จึงไม่ใช้สกิล Cecile';
        paySB(P, 1);
        return 'จ่าย SB1 · ' + split(() => { sc(P, 1); addBuff(P, circle, 5000); return 'Soul Charge 1 + Cecile +5000'; },
          () => { draw(P, 2); const d = discard(2); return `จั่ว 2 แล้วทิ้ง ${d.map(nm).join(', ')}`; });
      }
      if (k === 'marimarten') {
        if (cbUp(P) < 1 || P.soul.length < 1) return 'CB หรือ Soul ไม่พอ ไม่ใช้สกิล Marimarten';
        payCB(P, 1); paySB(P, 1);
        return 'จ่าย CB1 + SB1 · ' + split(() => { (P.flags[circle] = P.flags[circle] || []).push('ห้าม Intercept'); return 'คู่แข่ง Intercept ไม่ได้'; },
          () => { const col = { A1: ['FR'], FL: ['FR', 'BR'], FR: ['FL', 'BL'], A2: ['FL'] }[circle] || []; const r = retireOpp(col); return r ? `รีไทร์ ${r} ของคู่แข่ง` : 'คอลัมน์ตรงข้ามไม่มีรีอาร์การ์ดให้รีไทร์'; });
      }
      if (k === 'isabelle') return isabelleLook();
      if (k === 'minibelly' && fromHand) {
        const look = P.deck.slice(0, 5); const g3 = look.find(x => g(x) === 3);
        if (!g3) { shuffle(P.deck); return 'ดู 5 ใบบนสุด ไม่เจอ G3 สับเด็ค'; }
        P.deck.splice(P.deck.indexOf(g3), 1); P.hand.push(g3); shuffle(P.deck); const d = discard(1);
        return `ดู 5 ใบบนสุด เอา ${nm(g3)} ขึ้นมือ แล้วทิ้ง ${d.map(nm).join(', ')}`;
      }
      return null;
    }
    function retireOpp(prefer) {
      const P = S.op;
      const cand = (prefer && prefer.length ? prefer : ['FL', 'FR', 'BL', 'BC', 'BR']).filter(x => P.rc[x]);
      const c = cand[0] || ['FL', 'FR', 'BL', 'BC', 'BR'].find(x => P.rc[x]);
      if (!c) return null;
      const u = P.rc[c]; P.drop.push(u); P.rc[c] = null; return `${nm(u)} (${c})`;
    }
    const value = c => {
      const d = DEF[c.k];
      if (d.sent) return 9;
      if (d.t) return d.t === 'heal' ? 3 : 1;
      if (c.k === 'isabelle') return 10;
      if (c.k === 'leopald') return vg(S.me) < 3 ? 9 : 3;
      if (d.g === 3) return 3;
      return { minibelly: 2, monoculus: 5, cecile: 4, lemur: 7, dotter: 7, mathilda: 8, binoculus: 6 }[c.k] || 4;
    };
    function discard(n) { const P = S.me; const out = [...P.hand].sort((a, b) => value(a) - value(b)).slice(0, n); out.forEach(c => { P.hand.splice(P.hand.indexOf(c), 1); P.drop.push(c); }); return out; }
    function isabelleLook() {
      const P = S.me; const top = P.deck.slice(0, 3);
      if (!top.length) return 'เด็คหมด';
      const norm = top.filter(c => !isT(c)), trig = top.filter(isT);
      trig.sort((a, b) => (DEF[a.k].t === 'crit' ? 0 : 1) - (DEF[b.k].t === 'crit' ? 0 : 1));
      const order = [...norm, ...trig];
      P.deck.splice(0, top.length, ...order);
      const how = !norm.length ? 'เป็นทริกเกอร์ทั้งหมด เอา Critical ไว้บนสุด' : !trig.length ? 'เป็นยูนิตปกติทั้งหมด ยูนิตที่ทิ้งการ์ดจะได้ผลฝั่งยูนิตปกติแน่นอน' : `เอายูนิตปกติ ${norm.length} ใบไว้บนให้ Dotter คอลขึ้นสนาม ทริกเกอร์ไว้ล่างรอเปิดตอนไดรฟ์เช็ก`;
      return `ดู 3 ใบบนสุด: ${top.map(nm).join(', ')} → เรียงเป็น ${order.map(nm).join(' › ')} (${how})`;
    }

    // ---------- setup
    const build = (P, list, starter) => { for (const [k, n] of list) for (let i = 0; i < n; i++) if (k !== starter) P.deck.push(mk(k)); else if (i > 0) P.deck.push(mk(k)); shuffle(P.deck); P.vc = mk(starter); };
    build(S.me, root.DECKS[0].list, 'jetink');
    build(S.op, root.OPP_DECK.list, 'peniel');
    draw(S.me, 5); draw(S.op, 5);
    S.who = 'me';
    snap('เตรียมเกม', `คุณ: วาง Jet-ink Fox ที่ VC แล้วจั่ว 5 ใบ (${S.me.hand.map(nm).join(', ')}) · คู่แข่ง: Angel Feather (Gavrail) จั่ว 5 ใบ`, goFirst ? 'คุณเล่นก่อน' : 'คุณเล่นหลัง', ['VC']);
    mulligan(S.me, true);
    mulligan(S.op, false);

    for (let t = 1; t <= maxTurns && !S.over; t++) {
      S.turn = t;
      const mine = (t % 2 === 1) === goFirst;
      if (mine) myTurn(); else oppTurn();
      endTurn();
    }
    if (!S.over) S.over = 'limit';
    const res = { win: 'คุณชนะ: คู่แข่งได้ดาเมจครบ 6', lose: 'คุณแพ้: ได้ดาเมจครบ 6', deckout: 'คุณแพ้: การ์ดในเด็คหมด', oppdeckout: 'คุณชนะ: เด็คคู่แข่งหมด', limit: 'ครบจำนวนเทิร์นที่จำลอง' }[S.over];
    S.who = 'end';
    snap('สรุปเกม', `${res} · ดาเมจ คุณ ${S.me.dmg.length} : คู่แข่ง ${S.op.dmg.length}`, `ใช้ CB ไป ${stats.cbUsed} ได้คืนจาก Lemur ${stats.cbBack} · เทิร์นที่ได้ทั้ง 2 ผล ${stats.bothTurns} เทิร์น · การ์ดในเด็คเหลือ ${S.me.deck.length} ใบ`);
    return { steps, stats, result: S.over, turns: S.turn };

    function mulligan(P, isMe) {
      const want = { 1: 2, 2: 1, 3: 1 }; let sent = 0; const keep = [], back = [];
      const pref = isMe ? (goFirst ? ['leopald', 'isabelle'] : ['isabelle', 'leopald']) : ['gavrail'];
      const sorted = [...P.hand].sort((a, b) => (pref.indexOf(a.k) + 1 || 9) - (pref.indexOf(b.k) + 1 || 9));
      for (const c of sorted) { const d = DEF[c.k]; if (d.sent && sent < 1) { keep.push(c); sent++; continue; } if (d.t) { back.push(c); continue; } if (want[d.g] > 0) { keep.push(c); want[d.g]--; } else back.push(c); }
      const before = P.hand.map(c => c.k), backK = back.map(c => c.k);
      P.hand = keep; P.deck.push(...back); draw(P, back.length); shuffle(P.deck);
      S.who = isMe ? 'me' : 'op';
      if (isMe) snap('มัลลิแกน', back.length ? `คืน ${back.map(nm).join(', ')} แล้วจั่วใหม่ ${back.length} ใบ · มือตอนนี้: ${P.hand.map(nm).join(', ')}` : 'มือดีแล้ว ไม่ต้องคืน', 'เก็บ G1 ไม่เกิน 2, G2 1, G3 1 และ Sentinel 1 ใบ ทริกเกอร์อื่นกับการ์ดเกรดซ้ำคืนเด็ค จะได้ไรด์ครบทุกเทิร์น');
      else snap('มัลลิแกน', `คู่แข่งคืนการ์ด ${back.length} ใบแล้วจั่วใหม่`, '');
      steps[steps.length - 1].mull = { before, back: backK };
    }

    function endTurn() {
      for (const P of [S.me, S.op]) { P.buff = {}; P.crit = {}; P.flags = {}; }
      S.newDmg = 0; S.opOwn = 0; S.used = {}; S.actUsed = false;
    }

    // ================= MY TURN
    function myTurn() {
      const P = S.me; S.who = 'me';
      const d = draw(P, 1);
      if (S.over) { snap('จั่ว', 'การ์ดในเด็คหมด จั่วไม่ได้', 'เด็คนี้ทิ้งการ์ดจากเด็คเยอะ ต้องระวังเด็คหมด'); return; }
      snap('สแตนด์และจั่ว', `จั่ว ${nm(d[0])} · แวนการ์ดคู่แข่งเป็น G${vg(S.op)}`, vg(S.op) >= 3 ? 'คู่แข่งเป็น G3 แล้ว ถ้ามี Isabelle อยู่ VC จะได้ทั้ง 2 ผล' : 'คู่แข่งยังไม่ถึง G3 ยูนิตที่ทิ้งการ์ดจะได้ผลแค่อย่างเดียวตามชนิดการ์ด');
      // ride
      const r = rideCard();
      if (r) {
        const old = P.vc; P.hand.splice(P.hand.indexOf(r), 1); P.soul.push(old); P.vc = r;
        let txt = `ไรด์ ${nm(r)} ทับ ${nm(old)}`;
        if (old.k === 'jetink') { draw(P, 1); txt += ' · Jet-ink Fox: จั่ว 1'; if (vg(S.op) >= 1) { P.tickets++; txt += ' และได้ Quick Shield'; } }
        if (DEF[r.k].gift === 'Accel' && P.accel.length < 2) { const c = P.accel.length ? 'A2' : 'A1'; P.accel.push(c); txt += ` · Imaginary Gift Accel: เปิดช่อง ${c} (ยูนิตในช่องนี้ +10000 ในเทิร์นเรา)`; }
        const why = r.k === 'leopald' ? 'ไรด์ Leo-pald ก่อน เพราะคู่แข่งยังไม่ถึง G3 Leo-pald คอลยูนิตจากเด็คขึ้นสนามได้' : r.k === 'isabelle' ? (vg(S.op) >= 3 ? 'คู่แข่งเป็น G3 แล้ว ไรด์ Isabelle ตอนนี้ได้ทั้ง 2 ผลทันที' : 'ไม่มี Leo-pald บนมือ จึงไรด์ Isabelle ไปก่อน') : `ไรด์ ${nm(r)} เพราะเป็นใบที่ใช้บนกระดานได้น้อยที่สุด เก็บใบที่สกิลดีไว้คอล`;
        snap('ไรด์', txt, why, ['VC']);
        if (r.k === 'isabelle') snap('สกิล Isabelle', isabelleLook(), 'เรียงเด็คก่อนลงยูนิตทุกครั้ง ผลจะได้ไม่ขึ้นกับดวง', ['VC']);
        if (r.k === 'leopald') leoRide();
      } else snap('ไรด์', 'ไม่ไรด์เทิร์นนี้', vg(P) === 3 ? 'มี G3 อยู่ VC แล้ว เก็บการ์ดบนมือไว้กาด' : 'บนมือไม่มีการ์ดเกรดถัดไป (ไรด์สะดุด)');
      if (both()) { stats.bothTurns++; if (stats.firstBoth == null) stats.firstBoth = S.turn; }
      mainPass(); isabelleAct(); mainPass();
      if (!S.over) myBattle();
      if (!S.over) snap('จบเทิร์น', `มือ ${P.hand.length} ใบ · CB เหลือ ${cbUp(P)} · Soul ${P.soul.length} · เด็ค ${P.deck.length} · มือคู่แข่ง ${S.op.hand.length} ใบ`, P.deck.length < 10 ? 'เด็คเหลือไม่ถึง 10 ใบ ต้องเลิกใช้สกิลทิ้งการ์ดที่ไม่จำเป็น' : P.hand.length < 4 ? 'การ์ดบนมือเหลือน้อย เทิร์นคู่แข่งอาจกาดไม่พอ' : '');
    }
    function rideCard() {
      const P = S.me; const gn = Math.min(3, vg(P) + 1);
      const cand = P.hand.filter(c => g(c) === gn && !isT(c));
      if (gn === 3) {
        if (vg(P) === 3) return (P.vc.k === 'leopald' && vg(S.op) >= 3) ? cand.find(c => c.k === 'isabelle') || null : null;
        const order = (vg(S.op) < 2) ? ['leopald', 'isabelle', 'marimarten'] : ['isabelle', 'leopald', 'marimarten'];
        for (const k of order) { const f = cand.find(c => c.k === k); if (f) return f; } return null;
      }
      const order = gn === 1 ? ['minibelly', 'cecile', 'monoculus', 'lemur'] : ['binoculus', 'mathilda', 'dotter'];
      for (const k of order) { const f = cand.find(c => c.k === k); if (f) return f; } return null;
    }
    function leoRide() {
      const P = S.me; const times = P.soul.some(c => g(c) === 3) ? 2 : 1;
      for (let i = 0; i < times; i++) {
        later = [];
        const txt = split(() => {
          const look = P.deck.slice(0, 4); const pri = ['dotter', 'mathilda', 'binoculus', 'lemur', 'cecile', 'monoculus', 'minibelly'];
          const pick = look.filter(c => !isT(c) && g(c) <= 2).sort((a, b) => pri.indexOf(a.k) - pri.indexOf(b.k)).slice(0, 2);
          const done = []; for (const c of pick) { const to = pickCircle(P, c); if (to) { callTo(P, c, to, 'deck'); later.push([c, to]); done.push(`${nm(c)} → ${to}`); } }
          shuffle(P.deck); return done.length ? `ดู 4 ใบ แล้วคอล ${done.join(', ')} จากเด็ค` : 'ดู 4 ใบแต่ไม่มี G2 หรือต่ำกว่าให้คอล';
        }, () => { addBuff(P, 'VC', 15000); P.crit.VC = (P.crit.VC || 0) + 1; return 'Leo-pald +15000 / คริ +1'; });
        snap(`สกิล Leo-pald${times > 1 ? ` (ครั้งที่ ${i + 1})` : ''}`, txt, times > 1 ? 'ในโซลมี G3 สกิลจึงทำงาน 2 ครั้ง' : 'ยูนิตที่คอลจากเด็คไม่ได้มาจากมือ ถ้าโดนรีไทร์ก็ไม่เสียการ์ดบนมือ', ['VC', ...later.map(x => x[1])]);
        runLater();
      }
    }
    function runLater() { while (later.length) { const [c, to] = later.shift(); if (S.me.rc[to] !== c) continue; const txt = onPlace(c, to, false); if (txt) snap(`${nm(c)} ลงสนาม`, txt, 'ยูนิตที่คอลจากเด็คหรือดรอปก็ใช้สกิล "เมื่อวาง" ได้', [to]); } }
    function mainPass() {
      const P = S.me;
      const reserve = 4;
      const order = [
        ['cecile', () => P.soul.length >= 1, 3], ['dotter', () => cbUp(P) >= 1, 3], ['lemur', () => vg(P) >= 3, 3], ['mathilda', () => cbUp(P) >= 1, 3],
        ['binoculus', () => true, reserve], ['marimarten', () => cbUp(P) >= 1 && P.soul.length >= 1 && P.vc.k === 'isabelle', reserve], ['monoculus', () => true, reserve],
        ['minibelly', () => P.hand.length >= 3, 2], ['isabelle', () => P.vc.k === 'isabelle' && P.hand.filter(c => c.k === 'isabelle').length > 0, reserve + 1], ['leopald', () => P.vc.k === 'isabelle', reserve + 1],
      ];
      const why = { cecile: 'ลง Cecile ก่อน ได้ Soul คืนไว้จ่าย Monoculus/Marimarten', dotter: 'Dotter ใช้ CB1 คอลยูนิตปกติขึ้นสนามฟรี ไม่ต้องใช้การ์ดบนมือ', lemur: 'ลง Lemur หลังใช้ CB แล้ว จะได้มีใบคว่ำให้ Counter Charge', mathilda: 'Mathilda บังคับให้คู่แข่งกาดอย่างน้อย 2 ใบ หรือได้คริ +1', binoculus: 'Binoculus ตอนตีจะได้จั่วหรือรีไทร์รีอาร์การ์ดคู่แข่ง', marimarten: 'Marimarten ห้าม Intercept หรือรีไทร์รีอาร์การ์ดคู่แข่ง', monoculus: 'วาง Monoculus ไว้แถวหลังของรีอาร์การ์ด ตอนบูสต์จะห้ามคู่แข่งใช้ Sentinel', minibelly: 'Minibelly ลงจากมือ ค้น G3 จาก 5 ใบบนสุด', isabelle: 'มี Isabelle ใบที่สอง คอลขึ้นแถวหน้าเป็นตัวตี และใช้สกิลดู 3 ใบบนสุดได้อีกครั้ง', leopald: 'Leo-pald ไม่ได้ใช้ไรด์แล้ว ลง RC เป็นตัวตี 12000' };
      let progress = true;
      while (progress && !S.over) {
        progress = false;
        for (const [k, ok, minAfter] of order) {
          const c = P.hand.find(x => x.k === k);
          if (!c || g(c) > vg(P) || !ok()) continue;
          if (P.hand.length - 1 < minAfter) continue;
          if (vg(P) < 3 && g(c) === vg(P) + 1) continue;
          if (k === 'minibelly' && vg(P) === 3 && P.hand.some(x => g(x) === 3)) continue;
          const to = pickCircle(P, c); if (!to) continue;
          later = []; callTo(P, c, to, 'hand');
          const txt = onPlace(c, to, true);
          snap(`คอล ${nm(c)} → ${to}`, txt || 'ลงสนามแล้ว (ไม่มีสกิลตอนลง)', why[k], [to]);
          runLater(); progress = true; break;
        }
      }
    }
    function isabelleAct() {
      const P = S.me;
      if (P.vc.k !== 'isabelle' || S.actUsed || cbUp(P) < 1) return;
      const on = Object.entries(P.rc).filter(([, u]) => u);
      let tg = null, why = '';
      const lem = on.find(([, u]) => u.k === 'lemur');
      if (lem && vg(P) >= 3) { tg = lem; why = 'ใช้กับ Lemur คุ้มที่สุด จ่าย CB1 แล้วได้ Counter Charge คืน 1 สุทธิแทบไม่เสีย CB'; }
      else { const dot = on.find(([, u]) => u.k === 'dotter'), mat = on.find(([, u]) => u.k === 'mathilda'), cec = on.find(([, u]) => u.k === 'cecile');
        if (dot && cbUp(P) >= 2) { tg = dot; why = 'ไม่มี Lemur ใช้กับ Dotter เพื่อคอลยูนิตเพิ่ม (ต้องจ่าย CB ของ Dotter อีก 1)'; }
        else if (mat && cbUp(P) >= 2) { tg = mat; why = 'ใช้กับ Mathilda ให้คู่แข่งกาดยากขึ้น'; }
        else if (cec && P.soul.length >= 1) { tg = cec; why = 'ใช้กับ Cecile ได้ Soul หรือคัดการ์ดบนมือ'; } }
      if (!tg) return;
      S.actUsed = true; payCB(P, 1); later = [];
      let txt = `จ่าย CB1 ใช้สกิลของ ${nm(tg[1])} ที่ ${tg[0]} อีกครั้ง: ` + (onPlace(tg[1], tg[0], false) || '');
      if (vg(S.op) >= 3) { for (const c of frontCircles(P)) addBuff(P, c, 10000); txt += ' · แถวหน้าทั้งหมด +10000'; }
      snap('ACT ของ Isabelle', txt, why, ['VC', tg[0]]); runLater();
    }
    function myBattle() {
      const P = S.me, D = S.op;
      const order = [...slots(P).filter(c => P.rc[c]), 'VC'];
      for (const c of order) {
        if (S.over) return;
        const u = c === 'VC' ? P.vc : P.rc[c]; if (!u) continue;
        const notes = []; const bc = BOOST[c];
        const b = bc && P.rc[bc] && g(P.rc[bc]) <= 1 ? P.rc[bc] : null;
        if (u.k === 'binoculus' && cbUp(P) >= 1) { payCB(P, 1); notes.push('Binoculus จ่าย CB1 · ' + split(() => { draw(P, 1); return 'จั่ว 1'; }, () => { const r = retireOpp(); frontCircles(P).slice(0, 3).forEach(x => addBuff(P, x, 5000)); return `${r ? 'รีไทร์ ' + r : 'ไม่มีรีอาร์การ์ดให้รีไทร์'} และแถวหน้า +5000`; })); }
        if (b && b.k === 'monoculus' && c !== 'VC' && P.soul.length >= 1) { paySB(P, 1); notes.push('Monoculus จ่าย SB1 · ' + split(() => { (P.flags[c] = P.flags[c] || []).push('ห้าม Sentinel'); return 'คู่แข่งใช้ Sentinel ไม่ได้'; }, () => { (P.flags[c] = P.flags[c] || []).push('กาดได้แค่ทริกเกอร์'); return 'คู่แข่งกาดได้แค่ทริกเกอร์'; })); }
        const P0 = pow(P, c) + (b ? pow(P, bc) : 0), C0 = crit(P, c);
        const gd = guard(D, P0, C0, c === 'VC', P.flags[c] || [], nm(u));
        let Pf = P0, Cf = C0, drive = '';
        if (c === 'VC') {
          const n = vg(P) === 3 ? 2 : 1; const got = [];
          for (let i = 0; i < n; i++) { const x = P.deck.shift(); if (!x) { S.over = 'deckout'; break; } P.hand.push(x); const ty = DEF[x.k].t;
            if (ty) { Pf += 10000; if (ty === 'crit') Cf++; if (ty === 'draw') draw(P, 1); if (ty === 'heal' && P.dmg.length && P.dmg.length >= D.dmg.length) { const i2 = P.dmg.findIndex(y => y.down); const rr = P.dmg.splice(i2 >= 0 ? i2 : 0, 1)[0]; P.drop.push(rr.c); }
              got.push(`${nm(x)} (${TN[ty]} +10000${ty === 'crit' ? ' คริ +1' : ty === 'draw' ? ' จั่ว 1' : ty === 'heal' ? ' ฮีล' : ''})`); } else got.push(nm(x)); }
          drive = ` · ไดรฟ์เช็ก ${n} ใบ: ${got.join(', ')}`;
        }
        const myP = pow(D, 'VC');
        const hit = gd.kind === 'none' ? false : gd.kind === 'perfect' ? false : Pf >= myP + gd.shield;
        let dtxt = '';
        if (hit) { const dm = takeDamage(D, Cf); dtxt = ` · ดาเมจเช็กคู่แข่ง: ${dm.join(', ')}`; }
        const fl = (P.flags[c] || []).length ? ` [${P.flags[c].join(', ')}]` : '';
        snap(`โจมตีจาก ${c}`, `${notes.length ? notes.join(' · ') + ' · ' : ''}${nm(u)}${b ? ` + บูสต์ ${nm(b)}` : ''} = พลัง ${P0.toLocaleString()} คริ ${C0}${fl} · คู่แข่ง: ${gd.txt}${drive}${drive ? ` → พลังสุดท้าย ${Pf.toLocaleString()} คริ ${Cf}` : ''} → ${hit ? `ตีเข้า ดาเมจคู่แข่ง ${D.dmg.length}` : 'กันได้/ไม่เข้า'}${dtxt}`,
          c === 'VC' ? 'ให้แวนการ์ดตีเป็นตัวสุดท้าย ทริกเกอร์จากไดรฟ์เช็กจะลงที่แวนการ์ด' : (b && b.k === 'monoculus' ? 'Monoculus ต้องบูสต์รีอาร์การ์ดเท่านั้นสกิลจึงทำงาน' : ''), [c, ...(b ? [bc] : [])]);
      }
    }

    // ================= OPPONENT TURN
    function oppTurn() {
      const P = S.op, D = S.me; S.who = 'op';
      const d = draw(P, 1); if (S.over) { snap('จั่ว', 'เด็คคู่แข่งหมด'); return; }
      const black = () => /Black/.test(nm(P.vc));
      const safe = () => P.dmg.length <= 3;
      const keepVal = c => ({ gavrail: 9, hamiel: 8, munkar: 9, nociel: 5 }[c.k] || (isT(c) ? 6 : 3));
      const oDiscard = () => { const c = [...P.hand].sort((a, b) => keepVal(a) - keepVal(b))[0]; if (!c) return null; P.hand.splice(P.hand.indexOf(c), 1); P.drop.push(c); return c; };
      // ride
      const gn = Math.min(3, vg(P) + 1);
      let r = null;
      if (vg(P) < 3) { const pref = { 1: ['scaling', 'zophiel', 'nakir'], 2: ['salaphiel', 'nurse', 'japhkiel'], 3: ['gavrail', 'hamiel', 'nociel'] }[gn]; for (const k of pref) { r = P.hand.find(c => c.k === k); if (r) break; } }
      let txt = 'คู่แข่งจั่ว 1 ใบ';
      if (r) {
        const old = P.vc; P.hand.splice(P.hand.indexOf(r), 1); P.soul.push(old); P.vc = r; txt += ` แล้วไรด์ ${nm(r)} (G${g(r)})`;
        if (old.k === 'peniel') { draw(P, 1); txt += ' · Peniel: จั่ว 1'; if (vg(D) >= 1) { P.tickets++; txt += ' และได้ Quick Shield'; } }
        if (DEF[r.k].gift === 'Protect') { P.protect++; txt += ' · Imaginary Gift Protect (กันการโจมตีได้ 1 ครั้งเต็ม ๆ)'; }
        if (r.k === 'scaling' && P.hand.length) { const x = oDiscard(); draw(P, 1); txt += ` · Scaling Angel: ทิ้ง ${nm(x)} จั่ว 1`; }
      } else txt += vg(P) === 3 ? ' (G3 แล้ว ไม่ไรด์)' : ' (ไรด์สะดุด)';
      snap('คู่แข่ง: จั่วและไรด์', txt, '', ['oVC']);
      // Gavrail ACT first (sets up damage count)
      if (P.vc.k === 'gavrail' && cbUp(P) >= 1 && P.soul.length >= 1 && P.dmg.length >= 2 && P.dmg.length <= 4) {
        payCB(P, 1); paySB(P, 1);
        const iu = P.dmg.findIndex(x => !x.down); const toHand = P.dmg.splice(iu >= 0 ? iu : 0, 1)[0]; P.hand.push(toHand.c);
        const toDeck = P.dmg.splice(0, 1)[0]; if (toDeck) P.deck.push(toDeck.c);
        const dm = takeDamage(P, 2);
        snap('คู่แข่ง: ACT ของ Gavrail', `จ่าย CB1 + SB1 · เอา ${nm(toHand.c)} จากดาเมจโซนขึ้นมือ เอาอีก 1 ใบไว้ใต้เด็ค แล้วรับ 2 ดาเมจ: ${dm.join(', ')} · เทิร์นนี้มีการ์ดใหม่เข้าดาเมจโซนแล้ว ${S.newDmg} ใบ`, 'Gavrail ทำให้การ์ดเข้าดาเมจโซนเร็ว ๆ พอครบ 3 ใบ แถวหน้าคู่แข่งได้ +10000 ทั้งแถว ดาเมจเช็กยังอาจได้ทริกเกอร์ด้วย', ['oVC']);
        if (S.over) return;
      }
      // calls with on-place abilities
      const placed = [];
      const onPlaceOpp = (c, to, fromHand) => {
        const k = c.k; const notes = [];
        if (k === 'nakir' && fromHand) { const look = P.deck.slice(0, 5); const g3 = look.find(x => g(x) === 3); if (g3) { P.deck.splice(P.deck.indexOf(g3), 1); P.hand.push(g3); const x = oDiscard(); notes.push(`Nakir ค้น ${nm(g3)} ขึ้นมือ ทิ้ง ${nm(x)}`); } shuffle(P.deck); }
        if (k === 'japhkiel' && !S.used.japhkiel && cbUp(P) >= 1 && safe() && P.dmg.length) { S.used.japhkiel = 1; payCB(P, 1); addBuff(P, to, 3000); const x = P.dmg.pop(); P.hand.push(x.c); const dm = takeDamage(P, 1); notes.push(`Japhkiel จ่าย CB1 +3000 เอา ${nm(x.c)} จากดาเมจขึ้นมือ แล้วรับ 1 ดาเมจ (${dm.join(', ')})`); }
        if (k === 'salaphiel' && !S.used.salaphiel && P.soul.length && P.dmg.length && safe()) { S.used.salaphiel = 1; paySB(P, 1); const x = P.dmg.shift(); P.drop.push(x.c); const dm = takeDamage(P, 1); notes.push(`Salaphiel จ่าย SB1 ฮีล 1 แล้วรับ 1 ดาเมจ (${dm.join(', ')})`); }
        if (k === 'zophiel' && to !== 'VC' && black() && !S.used.zophiel && P.dmg.length && P.hand.length >= 2 && safe()) { S.used.zophiel = 1; const dc = oDiscard(); const x = P.dmg.pop(); P.hand.push(x.c); const dm = takeDamage(P, 1); notes.push(`Zophiel ทิ้ง ${nm(dc)} เอา ${nm(x.c)} จากดาเมจขึ้นมือ แล้วรับ 1 ดาเมจ (${dm.join(', ')})`); }
        if (k === 'hamiel' && black() && !S.used.hamiel && cbUp(P) >= 1 && safe()) { const u = P.dmg.find(x => !isT(x.c)); const free = ['FL', 'FR', 'BC', 'BL', 'BR'].find(x => !P.rc[x]); if (u && free) { S.used.hamiel = 1; payCB(P, 1); P.dmg.splice(P.dmg.indexOf(u), 1); P.rc[free] = u.c; const dm = takeDamage(P, 1); notes.push(`Hamiel จ่าย CB1 คอล ${nm(u.c)} จากดาเมจโซนขึ้น ${free} แล้วรับ 1 ดาเมจ (${dm.join(', ')})`); placed.push(`${nm(u.c)} → ${free} (จากดาเมจโซน)`); } }
        if (k === 'scaling' && to !== 'VC' && P.drop.some(x => !isT(x) && x !== c) && P.dmg.some(x => !x.down && g(x.c) <= 2)) { const x = P.dmg.find(y => !y.down && g(y.c) <= 2); P.dmg.splice(P.dmg.indexOf(x), 1); P.soul.push(x.c); const u = P.drop.find(y => !isT(y)); P.drop.splice(P.drop.indexOf(u), 1); P.dmg.push({ c: u, down: false }); S.newDmg++; S.opOwn++; notes.push(`Scaling Angel เอา ${nm(x.c)} จากดาเมจเข้าโซล แล้วใส่ ${nm(u)} จากดรอปลงดาเมจโซน`); }
        return notes;
      };
      const callable = () => P.hand.filter(c => !isT(c) && g(c) <= vg(P) && g(c) > 0).sort((a, b) => g(b) - g(a));
      const allNotes = [];
      let guardKeep = vg(P) >= 3 ? 4 : 3;
      while (P.hand.length > guardKeep && !S.over) {
        const c = callable()[0]; if (!c) break;
        const to = g(c) >= 2 ? ['FL', 'FR'].find(x => !P.rc[x]) : (['BC', 'BL', 'BR'].find(x => !P.rc[x]) || ['FL', 'FR'].find(x => !P.rc[x]));
        if (!to) break;
        callTo(P, c, to, 'hand'); placed.push(`${nm(c)} → ${to}`);
        allNotes.push(...onPlaceOpp(c, to, true));
        if (S.over) break;
      }
      if (placed.length) snap('คู่แข่ง: คอล', `คู่แข่งคอล ${placed.join(', ')}${allNotes.length ? ' · ' + allNotes.join(' · ') : ''} · เทิร์นนี้มีการ์ดใหม่เข้าดาเมจโซนแล้ว ${S.newDmg} ใบ`, allNotes.length ? 'Angel Feather รับดาเมจให้ตัวเองเพื่อเปิดสกิลที่ต้องการให้มีการ์ดใหม่เข้าดาเมจโซน แลกกับการได้การ์ดขึ้นมือ' : 'คู่แข่งเก็บการ์ดบนมือไว้ราว 4 ใบสำหรับกาด', placed.map(x => 'o' + x.split('→ ')[1].split(' ')[0]));
      if (S.over) return;
      // attacks
      for (const c of ['FL', 'FR', 'VC']) {
        if (S.over) return;
        const u = c === 'VC' ? P.vc : P.rc[c]; if (!u) continue;
        const bc = BOOST[c]; const bu = bc && P.rc[bc];
        const canBoost = bu && (g(bu) <= 1 || (bu.k === 'nurse' && P.dmg.length === 5));
        const b = canBoost ? bu : null;
        let extra = 0, ec = 0; const notes = []; const flags = [];
        if (P.vc.k === 'gavrail' && S.newDmg >= 3) { extra += 10000; notes.push('Gavrail: การ์ดใหม่เข้าดาเมจโซนครบ 3 ใบ แถวหน้า +10000'); }
        const bonus = x => { if (!x) return 0; let v = 0; if (x.k === 'nakir' && S.newDmg >= 1) v += 5000; if (x.k === 'salaphiel' && S.opOwn >= 1) v += 10000; if (x.k === 'nurse' && P.dmg.length === 5) v += 20000; return v; };
        const bu1 = bonus(u), bu2 = bonus(b);
        if (bu1) notes.push(`${nm(u)} +${bu1.toLocaleString()} (เงื่อนไขดาเมจโซนครบ)`); if (bu2) notes.push(`${nm(b)} +${bu2.toLocaleString()}`);
        extra += bu1 + bu2;
        if (u.k === 'hamiel' && c !== 'VC' && cbUp(P) >= 3 && D.dmg.length >= 3) { payCB(P, 3); extra += 15000; ec += 1; flags.push('ห้าม Sentinel'); notes.push('Hamiel จ่าย CB3: +15000 คริ +1 และห้ามคุณใช้ Sentinel'); }
        const P0 = pow(P, c) + (b ? pow(P, bc) : 0) + extra, C0 = crit(P, c) + ec;
        const gd = guard(D, P0, C0, c === 'VC', flags, nm(u));
        let Pf = P0, Cf = C0, drive = '';
        if (c === 'VC') {
          const n = vg(P) === 3 ? 2 : 1; const got = [];
          for (let i = 0; i < n; i++) { const x = P.deck.shift(); if (!x) { S.over = 'oppdeckout'; break; } P.hand.push(x); const ty = DEF[x.k].t;
            if (ty) { Pf += 10000; if (ty === 'crit') Cf++; if (ty === 'draw') draw(P, 1); if (ty === 'heal' && P.dmg.length && P.dmg.length >= D.dmg.length) { const rr = P.dmg.shift(); P.drop.push(rr.c); }
              got.push(`${nm(x)} (${TN[ty]})`); } else got.push(nm(x)); }
          drive = ` · ไดรฟ์เช็ก: ${got.join(', ')}`;
        }
        const myP = pow(D, 'VC');
        const hit = gd.kind === 'none' || gd.kind === 'perfect' ? false : Pf >= myP + gd.shield;
        let dtxt = '';
        if (hit) { const dm = takeDamage(D, Cf); dtxt = ` · ดาเมจเช็กของคุณ: ${dm.join(', ')}`; if (u.k === 'zophiel' && c === 'VC') { draw(P, 1); dtxt += ' · Zophiel ฮิต: คู่แข่งจั่ว 1'; } }
        snap(`คู่แข่งโจมตีจาก ${c}`, `${notes.length ? notes.join(' · ') + ' · ' : ''}${nm(u)}${b ? ` + บูสต์ ${nm(b)}` : ''} = พลัง ${P0.toLocaleString()} คริ ${C0}${flags.length ? ' [' + flags.join(', ') + ']' : ''} · คุณ: ${gd.txt}${drive}${drive ? ` → พลังสุดท้าย ${Pf.toLocaleString()} คริ ${Cf}` : ''} → ${hit ? `โดนเข้า ดาเมจคุณ ${D.dmg.length}` : 'กันได้'}${dtxt}`,
          flags.length ? 'Hamiel ห้ามใช้ Sentinel ต้องกาดด้วยการ์ดธรรมดาให้พอ นี่คือเหตุผลที่ต้องเก็บการ์ดที่โล่สูงไว้บนมือ' : gd.kind === 'take' ? 'ช่วงต้นเกมรับดาเมจไว้บ้าง จะได้มี CB ใช้' : gd.kind === 'perfect' ? 'การโจมตีนี้แรงเกินจะกาดด้วยการ์ดธรรมดา จึงใช้ Sentinel' : gd.kind === 'guard' && c === 'VC' ? 'กาดแวนการ์ดคู่แข่งแบบเผื่อทริกเกอร์ไว้ ถ้าคู่แข่งเปิดได้คริก็ไม่โดน' : '', ['o' + c, ...(b ? ['o' + bc] : []), 'VC']);
        if (u.k === 'hamiel' && c !== 'VC' && flags.length && P.rc[c] === u) { P.rc[c] = null; P.soul.push(u); }
      }
      if (!S.over) snap('คู่แข่ง: จบเทิร์น', `ดาเมจ คุณ ${D.dmg.length} : คู่แข่ง ${P.dmg.length} · มือคุณ ${D.hand.length} ใบ · มือคู่แข่ง ${P.hand.length} ใบ`, '');
    }
  }

  root.ISA2 = { simulate, DEF };
  if (typeof module !== 'undefined') module.exports = root.ISA2;
})(typeof window !== 'undefined' ? window : globalThis);
