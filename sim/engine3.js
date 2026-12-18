/* ตัวจำลองแบบทั่วไป: เด็ค Great Nature ของเรา 5 เด็ค ปะทะเด็คคู่แข่งภาค V
   กติกาพื้นฐานครบ (จั่ว ไรด์ คอล บูสต์ ไดรฟ์เช็ก ดาเมจเช็ก ทริกเกอร์ 4 แบบ Sentinel Gift)
   สกิลการ์ดจำลองเฉพาะสกิลหลักของแวนการ์ดแต่ละเด็ค (ตาม profile ของเด็ค) */
(function (root) {
  const DEF = Object.assign({}, root.CARDS, root.OPP_CARDS);
  const TN = { crit: 'Critical', draw: 'Draw', heal: 'Heal', front: 'Front' };
  const FRONT = ['A1', 'FL', 'FR', 'A2'];
  const BOOST = { FL: 'BL', VC: 'BC', FR: 'BR' };
  const MYPF = {
    d1: { gift: 'Accel', ride3: ['leopald', 'isabelle'], reRide: true,
      act: { cb: 1, cond: 'oppG3', front: 10000, cc: 1, callDeck: 1, txt: 'Isabelle: CB1 ใช้สกิล "เมื่อวาง" ซ้ำ (Lemur คืน CB / Dotter คอลจากเด็ค) แถวหน้า +10000' },
      onRideK: { leopald: { callDeck: 2, txt: 'Leo-pald: ดู 4 ใบบนสุด คอล G2 หรือต่ำกว่าขึ้นสนาม' } } },
    d2: { gift: 'Accel', act: { sb: 1, rcPw: { n: 2, pw: 10000 }, retireEnd: 2, txt: 'Spool/Fossa: รีอาร์การ์ด 2 ใบ +10000 (ใบนั้นถูกรีไทร์ตอนจบเทิร์น)' },
      vcAtk: { cb: 1, standRC: true, txt: 'Bigbelly: CB1 สแตนด์รีอาร์การ์ดที่พลัง 20000 ขึ้นไป ให้ตีได้อีกรอบ' }, endDraw: true },
    d3: { gift: 'Accel', act: { sb: 1, vc: 15000, draw: 1, cond: 'oppG3', txt: 'Holy Isabelle: SB1 ทิ้งการ์ดบนสุด ได้ทั้ง 2 ผล แวนการ์ด +15000 และเอาการ์ดขึ้นมือ' }, holdHand: 5 },
    d4: { gift: 'Accel', onRide: { discard: 2, callDeck: 2, slots: ['hammknight', 'hammsquire'], accel: 1, txt: 'Pencil Hero: ทิ้งมือ 2 ใบ ได้ Accel เพิ่ม แล้วคอล Pencil Knight + Pencil Squire จากเด็ค' } },
    d5: { gift: 'Accel', act: { cb: 1, draw: 1, rcPw: { n: 2, pw: 5000 }, txt: 'Chatnoir: CB1 จั่ว 1 และได้ทั้ง 2 ผล (รีอาร์การ์ด 2 ใบ +5000)' } },
    d6: { gift: 'Force', ride3: ['lj6_cbclose', 'lj6_chaosbreaker'], reRide: true, reRideAny: true, holdHand: 4, stride: true, gguard: true,
      act: { cb: 1, oppLock: 1, oppForce: true, txt: 'Chaos Breaker Dragon: CB1 ล็อกรีอาร์การ์ดคู่แข่ง 1 ใบ (แลกกับคู่แข่งได้ Force II: แวนการ์ดเขาคริ +1)' },
      cont: { pwIfLock: 10000 } },
  };
  /* d7 ใช้แวนการ์ด Isabelle ตัวเดียวกับ d1 จึงใช้สกิลแวนการ์ดชุดเดียวกัน */
  MYPF.d7 = MYPF.d1;

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function simulate(seed, goFirst, myId, opId, maxTurns) {
    maxTurns = maxTurns || 80;
    const R = rng(seed);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const myDeck = root.DECKS.find(d => d.id === myId), opDeck = root.OPP_DECKS.find(d => d.id === opId);
    let uid = 0; const mk = k => ({ k, id: ++uid });
    const side = (deck, pf, keys) => ({ deck: [], hand: [], vc: null, soul: [], drop: [], dmg: [], bind: [], rc: { A1: null, FL: null, FR: null, A2: null, BL: null, BC: null, BR: null }, accel: [], force: 0, buff: {}, crit: {}, flags: {}, tickets: 0, protect: 0, _pf: pf, _keys: keys || {}, _d: deck, _gift: false, _gauge: 0 });
    const S = { me: side(myDeck, MYPF[myId]), op: side(opDeck, opDeck.pf, opDeck.keys), turn: 0, who: '', over: null, used: {}, rode: false };
    /* สไตล์การเล่นของแต่ละฝั่ง สุ่มตามเมล็ดเกม (ผลซ้ำได้เมื่อใช้เมล็ดเดิม)
       p = โอกาสเก็บการ์ดที่ใช้ได้ไว้ก่อน เมื่อยังไม่ถึงจังหวะที่ต้องจบเกม
       m = โอกาสพลาดจังหวะที่ควรใช้ หรือทิ้งการ์ดผิดใบ */
    const STYLES = { 'เร่งเกม': { p: 0.08, m: 0.08 }, 'รอจังหวะ': { p: 0.55, m: 0.04 }, 'สมดุล': { p: 0.3, m: 0.06 }, 'ใจร้อน': { p: 0.1, m: 0.18 } };
    const SNAMES = Object.keys(STYLES);
    for (const P of [S.me, S.op]) { const nme = SNAMES[Math.floor(R() * SNAMES.length)]; P._sname = nme; P._style = STYLES[nme]; }
    const roll = (P, k) => !!P._style && R() < P._style[k];
    const steps = [];
    const nm = c => DEF[c.k].n, isT = c => !!DEF[c.k].t, g = c => DEF[c.k].g;
    const other = P => P === S.me ? S.op : S.me;
    const W = P => P === S.me ? 'คุณ' : 'คู่แข่ง';
    const H = (P, c) => (P === S.op ? 'o' : '') + c;
    const strip = s => { const o = Object.assign({}, s); delete o._pf; delete o._keys; delete o._d; delete o._style; delete o._sname; return o; };
    const snap = (phase, text, why, hl) => steps.push({ turn: S.turn, who: S.who, phase, text, why: why || '', hl: hl || [], s: JSON.parse(JSON.stringify({ me: strip(S.me), op: strip(S.op), turn: S.turn, who: S.who })) });
    const K = (P, slot) => P._keys[slot] || slot;
    const pf = P => P._pf || {};
    const cbUp = P => P.dmg.filter(x => !x.down).length;
    const payCB = (P, n) => { let k = 0; for (const x of P.dmg) if (!x.down && k < n) { x.down = true; k++; } };
    const cc = (P, n) => { let k = 0; for (const x of P.dmg) if (x.down && k < n) { x.down = false; k++; } return k; };
    const paySB = (P, n) => { for (let i = 0; i < n; i++) P.drop.push(P.soul.shift()); };
    const draw = (P, n) => { for (let i = 0; i < n; i++) { if (!P.deck.length) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; return; } P.hand.push(P.deck.shift()); } };
    const vg = P => g(P.vc);
    const isVg = P => P.vc.k === K(P, P._d.vg || 'vg') || (P === S.me && P.vc.k === myDeck.vc);
    const slots = P => FRONT.filter(c => c === 'FL' || c === 'FR' || P.accel.includes(c));
    const myTurn = P => (P === S.me && S.who === 'me') || (P === S.op && S.who === 'op');
    const pow = (P, c) => { const u = c === 'VC' ? P.vc : P.rc[c]; if (!u) return 0; if (P.zero) return 0; let v = DEF[u.k].p + (P.buff[c] || 0); if (myTurn(P)) { if (P.accel.includes(c)) v += 10000; if (c === 'VC') v += P.force * 10000; } return v; };
    const crit = (P, c) => 1 + (P.crit[c] || 0) + (c === 'VC' && myTurn(P) ? (P.forceCrit || 0) : 0);
    const addBuff = (P, c, v) => { P.buff[c] = (P.buff[c] || 0) + v; };
    const frontC = P => ['VC', ...slots(P).filter(c => P.rc[c])];
    const rcs = P => Object.keys(P.rc).filter(c => P.rc[c]);
    const lockedN = P => rcs(P).filter(c => P.rc[c].lock).length;
    const lockOpp = (D, n) => { const tg = rcs(D).filter(c => !D.rc[c].lock).sort((x, y) => (FRONT.includes(y) ? 1 : 0) - (FRONT.includes(x) ? 1 : 0) || DEF[D.rc[y].k].p - DEF[D.rc[x].k].p).slice(0, n); tg.forEach(c => { D.rc[c].lock = true; }); return tg.map(c => `${nm(D.rc[c])} (${c})`); };
    const shieldOf = c => { const d = DEF[c.k]; return d.s != null ? d.s : [10000, 10000, 5000, 0][d.g]; };
    const flag = (P, c, f) => (P.flags[c] = P.flags[c] || []).push(f);
    const retire = (P, c) => { const u = P.rc[c]; if (!u) return null; P.drop.push(u); P.rc[c] = null; if (pf(P).endDraw && isVg(P) && myTurn(P)) { draw(P, 1); S.used.endDrawN = (S.used.endDrawN || 0) + 1; } return u; };
    const placeCircle = (P, c) => {
      const gr = g(c); const fr = slots(P).filter(x => !P.rc[x]);
      if (gr >= 2) return fr[0] || null;
      return ['BC', 'BL', 'BR'].find(x => !P.rc[x]) || fr[0] || null;
    };
    const callFromDeck = (P, n, want, pwAdd) => {
      const done = [];
      for (let i = 0; i < n; i++) {
        let c = null;
        if (want && want[i]) { const k = K(P, want[i]); c = P.deck.find(x => x.k === k); }
        if (!c) c = P.deck.slice(0, 5).filter(x => !isT(x) && g(x) <= 2 && !DEF[x.k].sent).sort((a, b) => g(b) - g(a))[0];
        if (!c) break;
        const to = placeCircle(P, c); if (!to) break;
        P.deck.splice(P.deck.indexOf(c), 1); if (P.rc[to]) P.drop.push(P.rc[to]); P.rc[to] = c;
        if (pwAdd) addBuff(P, to, pwAdd);
        done.push(`${nm(c)} → ${to}`);
      }
      shuffle(P.deck);
      return done;
    };
    const keepVal = P => c => { const d = DEF[c.k]; if (d.sent) return 9; if (c.k === (P === S.op ? opDeck.vg : myDeck.vc)) return 8; if (d.t) return d.t === 'heal' ? 5 : 3; return 4 + (d.g === 2 ? 1 : 0); };
    const discard = (P, n) => {
      const kv = keepVal(P); const s = [...P.hand].sort((a, b) => kv(a) - kv(b)); const out = s.slice(0, n);
      /* พลาด: ทิ้งการ์ดที่ควรเก็บไว้ 1 ใบ (ไม่แตะใบแวนการ์ดที่ใช้ไรด์/ย้อนกลับ) */
      if (out.length && s.length > n && roll(P, 'm')) { const alt = s.slice(n).find(c => kv(c) < 8 && c.k !== P.vc.k); if (alt) out[out.length - 1] = alt; } out.forEach(c => { P.hand.splice(P.hand.indexOf(c), 1); P.drop.push(c); }); return out; };

    function takeDamage(P, n) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const c = P.deck.shift(); if (!c) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; break; }
        P.dmg.push({ c, down: false }); S.used.newDmg = (S.used.newDmg || 0) + (P === S.op ? 1 : 0);
        let t = nm(c); const ty = DEF[c.k].t;
        if (ty) {
          addBuff(P, 'VC', 10000);
          if (ty === 'front') frontC(P).forEach(x => x !== 'VC' && addBuff(P, x, 10000));
          if (ty === 'draw') draw(P, 1);
          if (ty === 'heal') { if (P.dmg.length >= other(P).dmg.length) { const i2 = P.dmg.findIndex(x => x.down); const r = P.dmg.splice(i2 >= 0 ? i2 : 0, 1)[0]; P.drop.push(r.c); t += ' (Heal: ฮีล 1)'; } else t += ' (Heal: ดาเมจน้อยกว่า ฮีลไม่ได้)'; }
          else t += ` (${TN[ty]} +10000)`;
        }
        out.push(t);
        if (P.dmg.length >= 6) { S.over = P === S.me ? 'lose' : 'win'; break; }
      }
      return out;
    }

    let GL = [], GNEED = 0;
    function guard(D, P0, C0, isVC, flags) {
      GL = []; GNEED = 0;
      const myPow = pow(D, 'VC');
      if (P0 < myPow) return { kind: 'none', shield: 0, txt: `พลัง ${P0.toLocaleString()} ไม่ถึง ${myPow.toLocaleString()} ไม่ต้องกาด` };
      const dmg = D.dmg.length;
      const lethal = dmg + C0 >= 6 || (isVC && dmg + C0 + 1 >= 6);
      if (!lethal && dmg + C0 <= 3 && !(isVC && C0 >= 2 && dmg >= 2)) return { kind: 'take', shield: 0, txt: 'ปล่อยให้เข้า (ดาเมจยังน้อย อยากได้ CB)' };
      const noSent = flags.includes('ห้าม Sentinel') || flags.includes('กาดได้แค่ทริกเกอร์');
      const trigOnly = flags.includes('กาดได้แค่ทริกเกอร์'), min2 = flags.includes('ต้องกาด ≥2 ใบ');
      const max1 = flags.includes('กาดได้ 1 ใบต่อการโจมตี'), g0 = flags.includes('กาดได้แค่ G0');
      const passes = isVC ? (dmg >= 4 || C0 >= 2 ? 2 : 1) : 0;
      let need = (Math.floor((P0 - myPow) / 5000) + 1) * 5000 + passes * 10000; GNEED = need;
      const okCard = c => !(trigOnly && !isT(c)) && !(g0 && g(c) !== 0);
      const kv = keepVal(D);
      const sent = noSent ? null : D.hand.find(c => DEF[c.k].sent && DEF[c.k].t !== 'crit' && okCard(c));
      if (max1) {
        const one = D.hand.filter(c => okCard(c) && !DEF[c.k].sent).sort((a, b) => shieldOf(b) - shieldOf(a))[0];
        const base = (Math.floor((P0 - myPow) / 5000) + 1) * 5000;
        if (sent && (lethal || !one || shieldOf(one) < base)) { D.hand.splice(D.hand.indexOf(sent), 1); D.drop.push(sent); GL.push({ k: sent.k, t: 'sent' }); return { kind: 'perfect', shield: 0, txt: `กาดได้ใบเดียว ใช้ Sentinel ${nm(sent)}` }; }
        if (one && shieldOf(one) >= base) { D.hand.splice(D.hand.indexOf(one), 1); D.drop.push(one); GL.push({ k: one.k, t: 'hand', sh: shieldOf(one) }); return { kind: 'guard', shield: shieldOf(one), txt: `กาดได้ใบเดียว ใช้ ${nm(one)} (โล่ ${shieldOf(one).toLocaleString()} ไม่เผื่อทริกเกอร์)` }; }
        return { kind: 'take', shield: 0, txt: 'ถูกจำกัดให้กาดได้ใบเดียว ไม่มีใบที่โล่พอ ต้องรับดาเมจ' };
      }
      const pool = D.hand.filter(c => okCard(c) && !DEF[c.k].sent && shieldOf(c) > 0).sort((a, b) => kv(a) - kv(b) || shieldOf(b) - shieldOf(a));
      const pon = noSent ? null : D.hand.find(c => DEF[c.k].sent && DEF[c.k].t === 'crit' && okCard(c));
      const use = []; let tot = 0;
      for (let t = 0; t < D.tickets && tot < need && !g0; t++) { tot += 10000; use.push('ticket'); }
      if (!g0 && !trigOnly) for (const sl of ['FL', 'FR']) { const u = D.rc[sl]; if (!u || u.lock || g(u) !== 2 || tot >= need) continue; if (D.hand.length <= 5 || need - tot <= 5000) { use.push({ ic: sl, u }); tot += shieldOf(u); } }
      for (const c of pool) { if (tot >= need && (!min2 || use.length >= 2)) break; use.push(c); tot += shieldOf(c); }
      const enough = tot >= need && (!min2 || use.length >= 2);
      const perfectOK = !noSent && (sent || (D.protect > 0 && !g0)) && D.hand.length >= (min2 ? 2 : 1) + (sent ? 1 : 0);
      if ((!enough || use.length >= 3) && perfectOK) {
        let txt;
        if (D.protect > 0 && !g0 && (!sent || D === S.op)) { D.protect--; txt = 'ใช้ Protect กันได้ทั้งการโจมตี'; GL.push({ t: 'protect' }); }
        else { D.hand.splice(D.hand.indexOf(sent), 1); D.drop.push(sent); GL.push({ k: sent.k, t: 'sent' }); const dis = D.hand.filter(c => c !== sent).sort((a, b) => kv(a) - kv(b))[0]; if (dis && DEF[sent.k].g === 1) { D.hand.splice(D.hand.indexOf(dis), 1); D.drop.push(dis); GL.push({ k: dis.k, t: 'disc' }); } txt = `ใช้ Sentinel ${nm(sent)}${dis && DEF[sent.k].g === 1 ? ` (ทิ้ง ${nm(dis)})` : ''} กันได้ทั้งการโจมตี`; }
        if (min2 && D.hand.length) { const ex = D.hand.sort((a, b) => kv(a) - kv(b))[0]; D.hand.splice(D.hand.indexOf(ex), 1); D.drop.push(ex); GL.push({ k: ex.k, t: 'hand', sh: shieldOf(ex) }); txt += ` + ${nm(ex)} (บังคับ 2 ใบ)`; }
        return { kind: 'perfect', shield: 0, txt };
      }
      if (!enough && D._pf && D._pf.gguard && (D.dmg.length >= 4 || lethal)) {
        const heal = D.hand.find(c => DEF[c.k].t === 'heal'), gg = (D._d.gzone || []).find(k => DEF[k].gguard && !(D.gfu || []).includes(k));
        if (heal && gg) { D.hand.splice(D.hand.indexOf(heal), 1); D.drop.push(heal); (D.gfu = D.gfu || []).push(gg); tot += 15000; use.unshift({ gg }); GL.push({ k: heal.k, t: 'disc' }); }
      }
      if (!enough) {
        if (pon) { use.push(pon); tot += shieldOf(pon); }
        if (!(tot >= need && (!min2 || use.length >= 2))) return { kind: 'take', shield: 0, txt: `การ์ดกาดไม่พอ (ต้องการโล่ ${need.toLocaleString()}${flags.length ? ' · ' + flags.join(', ') : ''}) ต้องรับดาเมจ` };
      }
      let tk = 0; const names = [];
      for (const c of use) {
        if (c === 'ticket') { tk++; GL.push({ t: 'ticket', sh: 10000 }); continue; }
        if (c.gg) { names.push(`G Guardian ${DEF[c.gg].n} (ทิ้ง Heal)`); GL.push({ k: c.gg, t: 'gg', sh: 15000 }); continue; }
        if (c.ic) { if (D.rc[c.ic] === c.u) { D.rc[c.ic] = null; D.drop.push(c.u); } names.push(`Intercept ${nm(c.u)} จาก ${c.ic}`); GL.push({ k: c.u.k, t: 'ic', sh: shieldOf(c.u), from: c.ic }); continue; }
        D.hand.splice(D.hand.indexOf(c), 1); D.drop.push(c); names.push(nm(c)); GL.push({ k: c.k, t: 'hand', sh: shieldOf(c) });
      }
      D.tickets -= tk; if (tk) names.unshift(`Quick Shield ×${tk}`);
      return { kind: 'guard', shield: tot, txt: `กาดด้วย ${names.join(', ')} (โล่รวม ${tot.toLocaleString()}${passes ? `, เผื่อทริกเกอร์ ${passes} ใบ` : ''})` };
    }

    // ---------- setup
    const build = (P, list, starter) => { let skip = true; for (const [k, n] of list) for (let i = 0; i < n; i++) { if (k === starter && skip) { skip = false; continue; } P.deck.push(mk(k)); } shuffle(P.deck); P.vc = mk(starter); };
    const myStarter = myDeck.list.find(([k]) => DEF[k].g === 0 && !DEF[k].t)[0];
    build(S.me, myDeck.list, myStarter);
    build(S.op, opDeck.list, opDeck.starter);
    draw(S.me, 5); draw(S.op, 5);
    S.who = 'me';
    snap('เตรียมเกม', `คุณ: ${myDeck.name} (วาง ${nm(S.me.vc)} ที่ VC) · คู่แข่ง: ${opDeck.clan} · ${opDeck.name} (วาง ${nm(S.op.vc)}) · ทั้งสองฝั่งจั่ว 5 ใบ`, (goFirst ? 'คุณเล่นก่อน (เทิร์นแรกโจมตีไม่ได้เพราะยังเป็น G1)' : 'คุณเล่นหลัง') + ` · สไตล์คุณ: ${S.me._sname} · สไตล์คู่แข่ง: ${S.op._sname}`, ['VC', 'oVC']);
    for (const P of [S.me, S.op]) mull(P);

    for (let t = 1; t <= maxTurns && !S.over; t++) {
      S.turn = t;
      const mine = (t % 2 === 1) === goFirst;
      turn(mine ? S.me : S.op);
      for (const P of [S.me, S.op]) { P.buff = {}; P.crit = {}; P.flags = {}; }
      S.used = {};
    }
    if (!S.over) S.over = 'limit';
    const res = { win: 'คุณชนะ: คู่แข่งได้ดาเมจครบ 6', lose: 'คุณแพ้: ได้ดาเมจครบ 6', deckout: 'คุณแพ้: การ์ดในเด็คหมด', oppdeckout: 'คุณชนะ: เด็คคู่แข่งหมด', limit: 'ครบจำนวนเทิร์นที่จำลอง' }[S.over];
    S.who = 'end';
    snap('สรุปเกม', `${res} · ดาเมจ คุณ ${S.me.dmg.length} : คู่แข่ง ${S.op.dmg.length}`, `เด็คคุณเหลือ ${S.me.deck.length} ใบ · เด็คคู่แข่งเหลือ ${S.op.deck.length} ใบ`);
    return { steps, result: S.over, turns: S.turn };

    function mull(P) {
      const want = { 1: 2, 2: 1, 3: 1 }; let sn = 0; const keep = [], back = [];
      for (const c of P.hand) { const d = DEF[c.k]; if (d.sent && sn < 1) { keep.push(c); sn++; continue; } if (d.t) { back.push(c); continue; } if (want[d.g] > 0) { keep.push(c); want[d.g]--; } else back.push(c); }
      const before = P.hand.map(c => c.k), backK = back.map(c => c.k);
      P.hand = keep; P.deck.push(...back); draw(P, back.length); shuffle(P.deck);
      S.who = P === S.me ? 'me' : 'op';
      snap('มัลลิแกน', P === S.me ? (back.length ? `คืน ${back.map(nm).join(', ')} จั่วใหม่ ${back.length} ใบ · มือ: ${P.hand.map(nm).join(', ')}` : 'มือดีแล้ว ไม่คืน') : `คู่แข่งคืน ${back.length} ใบแล้วจั่วใหม่`, P === S.me ? 'เก็บ G1 ×2, G2 ×1, G3 ×1 และ Sentinel 1 ใบ ที่เหลือคืนเด็ค จะได้ไรด์ครบทุกเทิร์น' : '');
      steps[steps.length - 1].mull = { before, back: backK };
    }

    function giftOn(P) {
      if (P._gift) return ''; P._gift = true;
      const gift = P === S.me ? (pf(P).gift || 'Accel') : (opDeck.gift || 'Force');
      if (gift === 'Accel') { const c = P.accel.length ? 'A2' : 'A1'; P.accel.push(c); return ` · Gift Accel: เปิดช่อง ${c} (+10000 ในเทิร์นตัวเอง)`; }
      if (gift === 'Force') { P.force = 1; return ' · Gift Force: แวนการ์ด +10000 ในเทิร์นตัวเอง'; }
      P.protect++; return ' · Gift Protect: ได้การ์ดกันเต็ม 1 ครั้ง';
    }

    function applyRide(P, r) {
      const old = P.vc; P.hand.splice(P.hand.indexOf(r), 1); P.soul.push(old); P.vc = r; S.rode = true;
      let txt = `${W(P)}ไรด์ ${nm(r)} (G${g(r)}) ทับ ${nm(old)}`;
      if (g(old) === 0) { draw(P, 1); txt += ` · ${nm(old)}: จั่ว 1`; if (old.k === 'jetink' && vg(other(P)) >= 1) { P.tickets++; txt += ' และได้ Quick Shield'; } }
      if (g(r) === 3) txt += giftOn(P);
      const o = isVg(P) ? pf(P).onRide : (pf(P).onRideK || {})[r.k];
      const notes = [];
      if (o && !S.used['ride' + r.k]) {
        S.used['ride' + r.k] = 1;
        if ((o.cb || 0) <= cbUp(P) && (o.discard || 0) <= P.hand.length) {
          if (o.cb) payCB(P, o.cb);
          if (o.discard) { const d = discard(P, o.discard); notes.push(`ทิ้ง ${d.map(nm).join(', ')}`); }
          if (o.accel && P.accel.length < 2) { P.accel.push(P.accel.includes('A1') ? 'A2' : 'A1'); notes.push('ได้ช่อง Accel เพิ่ม'); }
          if (o.callDeck) { const done = callFromDeck(P, o.callDeck, o.slots || (o.slot ? [o.slot] : null), o.pwPerForce ? o.pwPerForce * P.force : 0); notes.push(done.length ? 'คอล ' + done.join(', ') : 'ไม่มีการ์ดให้คอล'); }
          if (o.front) { frontC(P).forEach(c => addBuff(P, c, o.front)); notes.push(`แถวหน้า +${o.front.toLocaleString()}`); }
        }
      }
      snap(P === S.me ? 'ไรด์' : 'คู่แข่ง: ไรด์', txt + (notes.length ? ` · ${o.txt}: ${notes.join(' · ')}` : ''), P === S.me && g(r) === 3 ? 'ไรด์ G3 แล้วได้ Imaginary Gift ตั้งแต่ไรด์ครั้งแรก' : '', [H(P, 'VC'), ...rcs(P).map(c => H(P, c))].slice(0, 4));
    }

    function stride(P, D) {
      const d = P._d; if (!d.gzone || vg(P) !== 3 || P.hand.length < 4 || S.turn <= 1) return;
      const units = d.gzone.filter(k => DEF[k].gunit); P.gfu = P.gfu || [];
      // ค่า Stride: ทิ้งการ์ดเกรดรวม 3 (Penrose Gate / Hybrid Progeny นับเป็น 3)
      let cost = P.hand.find(c => ['lj6_penrose', 'lj6_hybridprogeny'].includes(c.k)) || P.hand.find(c => g(c) === 3 && P.hand.filter(x => g(x) === 3).length > 1);
      let paid = [];
      if (cost) paid = [cost]; else { const cs = P.hand.filter(c => !DEF[c.k].sent && !isT(c)).sort((a, b) => g(b) - g(a)); let sum = 0; for (const c of cs) { if (sum >= 3) break; paid.push(c); sum += g(c); } if (sum < 3) return; }
      paid.forEach(c => { P.hand.splice(P.hand.indexOf(c), 1); P.drop.push(c); });
      const fu = P.gfu.length, opMark = D.accel.length + (D.force ? 1 : 0) + D.protect;
      let gk = (opMark >= 2 && units.includes('lj6_baryoend') && d.gzone.some(k => !P.gfu.includes(k) && k !== 'lj6_baryoend')) ? 'lj6_baryoend'
        : fu >= 3 && P.soul.length && units.includes('lj6_deluge') && D.hand.length >= 2 ? 'lj6_deluge'
        : fu >= 1 && P.soul.length && rcs(D).length ? 'lj6_glueball'
        : P.soul.length ? 'lj6_alththani' : 'lj6_origorem';
      const heart = P.vc; P.heart = heart; P.vc = mk(gk); addBuff(P, 'VC', DEF[heart.k].p);
      const notes = [`ทิ้ง ${paid.map(nm).join(', ')} เป็นค่า Stride`, `${nm(P.vc)} (G4) วางทับ ${nm(heart)} · พลัง ${(15000 + DEF[heart.k].p).toLocaleString()} ไดรฟ์ 3`];
      if (gk === 'lj6_glueball') { paySB(P, 1); const n = Math.max(1, P.gfu.length); notes.push(`Glueball: SB1 คู่แข่งล็อก ${lockOpp(D, n).join(', ') || '-'}`); if (P.gfu.length >= 3) { const b = 3000 * lockedN(D); frontC(P).forEach(c => addBuff(P, c, b)); notes.push(`GB3: แถวหน้า +${b.toLocaleString()}`); } }
      if (gk === 'lj6_alththani') { paySB(P, 1); const l = lockOpp(D, 2); notes.push(`Alththani: SB1 คู่แข่งล็อก ${l.join(', ') || '-'}`); if (l.length < 2) { draw(P, 2); frontC(P).slice(0, 2).forEach(c => addBuff(P, c, 2000)); notes.push('ล็อกไม่ครบ 2 ใบ: จั่ว 2 และยูนิต 2 ใบ +2000'); } }
      if (gk === 'lj6_deluge') { paySB(P, 1); discard(P, 1); const put = []; for (let i = 0; i < 2 && D.hand.length; i++) { const to = ['FL', 'FR', 'BL', 'BR', 'BC'].find(x => !D.rc[x]); if (!to) break; const c = D.hand.sort((a, b) => keepVal(D)(a) - keepVal(D)(b)).shift(); c.lock = true; D.rc[to] = c; put.push(`${nm(c)} → ${to}`); }
        notes.push(`Deluge: คู่แข่งวางการ์ดจากมือแบบถูกล็อก ${put.join(', ') || '-'}`);
        if (D.dmg.length <= 4) { const c = rcs(D).find(x => D.rc[x].lock); if (c) { const u = D.rc[c]; D.rc[c] = null; delete u.lock; D.dmg.push({ c: u, down: true }); notes.push(`ใบที่ล็อก ${nm(u)} ไปเข้าดาเมจคู่แข่ง (ดาเมจ ${D.dmg.length})`); if (D.dmg.length >= 6) S.over = D === S.op ? 'win' : 'lose'; } } }
      if (gk === 'lj6_baryoend') { const fd = d.gzone.find(k => !P.gfu.includes(k) && k !== gk); if (fd) P.gfu.push(fd); let n = 0; for (const c of [...D.accel]) { if (D.rc[c]) { D.drop.push(D.rc[c]); D.rc[c] = null; } n++; } D.accel = []; if (D.force) { n++; D.force = 0; } n += D.protect; D.protect = 0; addBuff(P, 'VC', 10000 * n); P.crit.VC = (P.crit.VC || 0) + n; notes.push(`Baryoend: ลบ marker/Protect ของคู่แข่ง ${n} อัน → +${(10000 * n).toLocaleString()} คริ +${n}`); }
      if (gk === 'lj6_origorem') { S.used.origorem = 1; notes.push('Origorem: ตอนโจมตีจ่าย CB1 ให้พลังยูนิตคู่แข่งเป็น 0'); }
      snap(P === S.me ? 'Stride' : 'คู่แข่ง: Stride', notes.join(' · '), 'Stride = วาง G unit จาก G zone ทับแวนการ์ด 1 เทิร์น ได้พลัง 15000 + พลังแวนการ์ดเดิม และไดรฟ์ 3 ใบ', [H(P, 'VC')]);
    }
    function endTurnFx(P, D, endN) {
      if (P.heart) { const gu = P.vc; P.vc = P.heart; P.heart = null; if (!P.gfu.includes(gu.k)) P.gfu.push(gu.k); endN.push(`${nm(gu)} กลับ G zone (หงาย ${P.gfu.length} ใบ)`); }
      const un = rcs(P).filter(c => P.rc[c].lock); un.forEach(c => { delete P.rc[c].lock; }); if (un.length) endN.push(`ปลดล็อก ${un.map(c => nm(P.rc[c])).join(', ')}`);
      D.zero = false;
    }
    function turn(P) {
      const D = other(P); S.who = P === S.me ? 'me' : 'op'; S.rode = false;
      draw(P, 1); if (S.over) return;
      snap(P === S.me ? 'สแตนด์และจั่ว' : 'คู่แข่ง: จั่ว', `${W(P)}จั่ว 1 ใบ · มือ ${P.hand.length} ใบ · ดาเมจ ${P.dmg.length}`, '', []);
      // ride
      const gn = Math.min(3, vg(P) + 1);
      let r = null;
      if (vg(P) < 3) {
        const cand = P.hand.filter(c => g(c) === gn && !isT(c) && !DEF[c.k].sent);
        if (gn === 3) { const ord = (pf(P).ride3 || ['vg', 'g3']).map(x => K(P, x)); if (P === S.me && !pf(P).ride3) ord.unshift(myDeck.vc); r = ord.map(k => cand.find(c => c.k === k)).find(Boolean) || cand[0]; }
        else r = cand.sort((a, b) => keepVal(P)(a) - keepVal(P)(b))[0];
      } else if (pf(P).reRide) { const [a, b] = (pf(P).ride3 || []).map(x => K(P, x)); if (P.vc.k === a && (P !== S.me || vg(D) >= 3 || pf(P).reRideAny)) r = P.hand.find(c => c.k === b) || null; }
      if (r) applyRide(P, r); else snap(P === S.me ? 'ไรด์' : 'คู่แข่ง: ไรด์', `${W(P)}ไม่ไรด์เทิร์นนี้`, vg(P) === 3 ? 'เป็น G3 แล้ว' : 'ไม่มีการ์ดเกรดถัดไปบนมือ (ไรด์สะดุด)', []);
      if (S.over) return;
      if (pf(P).stride) stride(P, D);
      if (S.over) return;
      // call
      const hold = pf(P).holdHand || (vg(P) >= 3 ? 4 : 3);
      const placed = [];
      while (P.hand.length > hold) {
        const c = P.hand.filter(x => !isT(x) && !DEF[x.k].sent && g(x) <= vg(P) && g(x) > 0).sort((a, b) => g(b) - g(a))[0];
        if (!c) break; const to = placeCircle(P, c); if (!to) break;
        P.hand.splice(P.hand.indexOf(c), 1); if (P.rc[to]) P.drop.push(P.rc[to]); P.rc[to] = c; placed.push([c, to]);
      }
      if (placed.length) snap(P === S.me ? 'คอล' : 'คู่แข่ง: คอล', `${W(P)}คอล ${placed.map(([c, to]) => `${nm(c)} → ${to}`).join(', ')}`, `เก็บการ์ดบนมือไว้ ${hold} ใบสำหรับกาด`, placed.map(([, to]) => H(P, to)));
      // ACT
      const a = pf(P).act;
      if (a && isVg(P) && vg(P) === 3 && !(a.cond === 'oppG3' && vg(D) < 3)) {
        const own = rcs(P);
        const can = cbUp(P) >= (a.cb || 0) && P.soul.length >= (a.sb || 0) && P.hand.length >= (a.discard || 0) + 2 && own.length >= (a.retireOwn || 0) && !(a.oppRetire && !rcs(D).length && !a.bind) && !(a.oppLock && !rcs(D).some(c => !D.rc[c].lock)) && !(a.selfDmg && (P.dmg.length < 2 || P.dmg.length > 3));
        const holdAct = can && D.dmg.length < 4 && roll(P, 'p');
        const slipAct = can && !holdAct && roll(P, 'm');
        const actName = (a.txt || '').split(':')[0];
        if (holdAct) snap(P === S.me ? 'ยังไม่ใช้สกิลแวนการ์ด' : 'คู่แข่ง: ยังไม่ใช้สกิลแวนการ์ด', `${W(P)}เก็บ ${actName} ไว้ก่อน ยังไม่ใช้ตอนนี้`, `สไตล์ ${P._sname}: ยังไม่ถึงจังหวะที่คุ้ม รอให้ได้ผลมากกว่านี้`, [H(P, 'VC')]);
        if (slipAct) snap(P === S.me ? 'ยังไม่ใช้สกิลแวนการ์ด' : 'คู่แข่ง: ยังไม่ใช้สกิลแวนการ์ด', `${W(P)}พลาดจังหวะ ${actName} (ควรใช้แต่ไม่ได้ใช้)`, `สไตล์ ${P._sname}: จังหวะนี้ควรใช้ แต่ตัดสินใจพลาด`, [H(P, 'VC')]);
        if (can && !holdAct && !slipAct) {
          const notes = [];
          if (a.cb) payCB(P, a.cb); if (a.sb) paySB(P, a.sb);
          if (a.discard) notes.push('ทิ้ง ' + discard(P, a.discard).map(nm).join(', '));
          if (a.retireOwn) { const rr = own.sort((x, y) => (x[0] === 'B' ? 0 : 1) - (y[0] === 'B' ? 0 : 1)).slice(0, a.retireOwn).map(c => nm(retire(P, c))); notes.push('รีไทร์ของตัวเอง ' + rr.join(', ')); }
          if (a.oppRetire) { const tg = rcs(D).sort((x, y) => g(D.rc[y]) - g(D.rc[x])).slice(0, a.oppRetire); const out = tg.map(c => { const u = D.rc[c]; D.rc[c] = null; (a.bind ? D.bind : D.drop).push(u); return `${nm(u)} (${c})`; }); notes.push((a.bind ? 'ผนึก ' : `${W(D)}รีไทร์ `) + (out.join(', ') || '-')); }
          if (a.selfDmg) { const x = P.dmg.splice(P.dmg.length - 1, 1)[0]; P.hand.push(x.c); const y = P.dmg.splice(0, 1)[0]; if (y) P.deck.push(y.c); const dm = takeDamage(P, a.selfDmg); notes.push(`เอา ${nm(x.c)} จากดาเมจขึ้นมือ รับดาเมจตัวเอง: ${dm.join(', ')}`); }
          if (a.oppLock) { notes.push('ล็อก ' + lockOpp(D, a.oppLock).join(', ')); if (a.oppForce) D.forceCrit = (D.forceCrit || 0) + 1; }
          if (a.callDeck) { const done = callFromDeck(P, a.callDeck, a.slot ? [a.slot] : null, a.pwCalled || 0); notes.push(done.length ? 'คอล ' + done.join(', ') : 'ไม่มีการ์ดให้คอล'); }
          if (a.draw) { draw(P, a.draw); notes.push(`จั่ว ${a.draw}`); }
          if (a.cc) notes.push(cc(P, a.cc) ? `Counter Charge ${a.cc}` : 'ไม่มีใบคว่ำให้ Counter Charge');
          if (a.front) frontC(P).forEach(c => addBuff(P, c, a.front));
          if (a.vc) addBuff(P, 'VC', a.vc);
          if (a.vcCr) P.crit.VC = (P.crit.VC || 0) + a.vcCr;
          if (a.rcPw) { const tg = slots(P).filter(c => P.rc[c]).slice(0, a.rcPw.n); tg.forEach(c => addBuff(P, c, a.rcPw.pw)); if (a.retireEnd) S.used.retireEnd = tg; }
          if (a.flags) a.flags.forEach(f => frontC(P).forEach(c => flag(P, c, f)));
          if (a.hitAlways) S.used.hitAlways = 1;
          snap(P === S.me ? 'สกิลแวนการ์ด' : 'คู่แข่ง: สกิลแวนการ์ด', `${a.txt}${notes.length ? ' · ' + notes.join(' · ') : ''}`, P === S.me ? 'ใช้สกิลแวนการ์ดก่อนเริ่มโจมตี เพื่อให้พลังเพิ่มทุกการโจมตี' : (opDeck.tip || ''), [H(P, 'VC')]);
          if (S.over) return;
        }
      }
      // gauge shot (Tachikaze)
      if (pf(P).gaugeShot && isVg(P) && P._gauge >= pf(P).gaugeShot.need) {
        const gs = pf(P).gaugeShot; P._gauge -= gs.need; slots(P).filter(c => P.rc[c]).forEach(c => addBuff(P, c, gs.front));
        let t = `Gigarex: ใช้ gauge ${gs.need} ใบ แถวหน้า +${gs.front.toLocaleString()}`;
        if (D.dmg.length <= 4) t += ` · ดาเมจตรงใส่${W(D)}: ${takeDamage(D, gs.dmg).join(', ')}`;
        snap('คู่แข่ง: สกิลแวนการ์ด', t, 'ดาเมจนี้กาดไม่ได้ ช่วงดาเมจ 4 ต้องระวัง', ['oVC']); if (S.over) return;
      }
      if (S.turn <= 1) { snap(P === S.me ? 'จบเทิร์น' : 'คู่แข่ง: จบเทิร์น', 'เทิร์นแรกของผู้เล่นก่อนโจมตีไม่ได้', ''); return; }
      battle(P, D);
      if (S.over) return;
      // end of turn
      const endN = [];
      endTurnFx(P, D, endN);
      if (S.used.retireEnd) for (const c of S.used.retireEnd) { const u = retire(P, c); if (u) endN.push('รีไทร์ ' + nm(u)); }
      if (pf(P).rcAtk && pf(P).rcAtk.retire && S.used.toRetire) for (const c of S.used.toRetire) { const u = retire(P, c); if (u) endN.push('รีไทร์ ' + nm(u)); }
      snap(P === S.me ? 'จบเทิร์น' : 'คู่แข่ง: จบเทิร์น', `${endN.length ? `${endN.join(' · ')}${S.used.endDrawN ? ` · Bigbelly จั่ว ${S.used.endDrawN}` : ''} · ` : ''}ดาเมจ คุณ ${S.me.dmg.length} : คู่แข่ง ${S.op.dmg.length} · มือคุณ ${S.me.hand.length} · มือคู่แข่ง ${S.op.hand.length}`, '');
    }

    function attack(P, D, c, extraNote) {
      const u = c === 'VC' ? P.vc : P.rc[c]; if (!u || u.lock) return null;
      const notes = extraNote ? [extraNote] : []; const pfx = pf(P);
      const bc = BOOST[c]; const bu = bc && P.rc[bc];
      const b = bu && !bu.lock && g(bu) <= 1 && !S.used['b' + bc] ? bu : null; if (b) S.used['b' + bc] = 1;
      let extra = 0, ec = 0; const flags = [...(P.flags[c] || [])];
      if (c === 'VC' && isVg(P) && pfx.cont && pfx.cont.pwIfLock && lockedN(D)) { extra += pfx.cont.pwIfLock; notes.push(`${nm(P.vc)}: คู่แข่งมีการ์ดถูกล็อก +${pfx.cont.pwIfLock.toLocaleString()}`); }
      if (c === 'VC' && vg(D) >= 3 && lockedN(D) && Object.values(P.rc).some(x => x && !x.lock && x.k === 'lj6_zirconium') && crit(P, 'VC') < 2) { ec += 1; notes.push('Zirconium: แวนการ์ดคริ 2'); }
      if (c === 'VC' && isVg(P) && pfx.cont && !pfx.cont.pwIfLock) {
        const k = pfx.cont;
        const okSoul = !k.needSoul || P.soul.some(x => x.k === K(P, k.needSoul));
        if (okSoul && (!k.oppG3 || vg(D) >= 3)) { if (k.cr) ec += k.cr; if (k.pw) extra += k.pw; if (k.flags) flags.push(...k.flags); }
        if (k.pwIf && Object.values(P.rc).some(x => x && x.k === K(P, k.pwIf.slot))) { extra += k.pwIf.pw; notes.push(`${nm(P.vc)} +${k.pwIf.pw.toLocaleString()}`); }
        if (k.crIf && FRONT.some(x => P.rc[x] && P.rc[x].k === K(P, k.crIf.slot))) { ec += k.crIf.cr; notes.push(`${nm(P.vc)} คริ +${k.crIf.cr}`); }
      }
      if (c === 'VC' && isVg(P) && pfx.vcAtk && !S.used.vcAtk) {
        const v = pfx.vcAtk; S.used.vcAtk = 1;
        if (cbUp(P) >= (v.cb || 0)) {
          if (v.cb) payCB(P, v.cb);
          const n2 = [];
          if (v.callDrop) { const cand = P.drop.filter(x => !isT(x) && g(x) <= 2).slice(0, v.callDrop); for (const x of cand) { const to = ['FL', 'BL', 'FR', 'BR'].find(y => !P.rc[y]); if (!to) break; P.drop.splice(P.drop.indexOf(x), 1); P.rc[to] = x; n2.push(`${nm(x)} → ${to}`); } if (n2.length) n2.unshift('คอลจากดรอป'); }
          if (v.pw && (!v.oppG3 || vg(D) >= 3)) extra += v.pw;
          if (v.pwPerRC) { const n = rcs(P).length; extra += v.pwPerRC * n; if (v.gauge) P._gauge += n; n2.push(`รีอาร์การ์ด ${n} ใบ +${(v.pwPerRC * n).toLocaleString()} (gauge สะสม ${P._gauge})`); }
          if (v.standRC) S.used.standRC = 1;
          notes.push(v.txt + (n2.length ? ' · ' + n2.join(', ') : ''));
        }
      }
      if (c !== 'VC' && pfx.rcAtk && isVg(P)) { extra += pfx.rcAtk.pw; (S.used.toRetire = S.used.toRetire || []).push(c); if (b) (S.used.toRetire).push(bc); notes.push(`Nightrose: +${pfx.rcAtk.pw.toLocaleString()} แล้วรีไทร์หลังการต่อสู้`); }
      if (pfx.hamiel && u.k === pfx.hamiel && c !== 'VC' && cbUp(P) >= 3 && D.dmg.length >= 3) { payCB(P, 3); extra += 15000; ec += 1; flags.push('ห้าม Sentinel'); notes.push('Hamiel จ่าย CB3: +15000 คริ +1 ห้ามใช้ Sentinel'); }
      if (c === 'VC' && S.used.origorem === 1 && cbUp(P) >= 1) { payCB(P, 1); D.zero = true; S.used.origorem = 2; notes.push('Origorem: CB1 พลังยูนิตคู่แข่งทุกใบเป็น 0'); }
      const P0 = pow(P, c) + (b ? pow(P, bc) : 0) + extra, C0 = crit(P, c) + ec;
      const gd = guard(D, P0, C0, c === 'VC', flags);
      const gl = GL.slice(), gn = GNEED;
      let Pf = P0, Cf = C0, drive = '';
      if (c === 'VC') {
        const n = Math.max(1, (vg(P) >= 4 ? 3 : vg(P) === 3 ? 2 : 1) + (S.used.driveMod || 0)); const got = [];
        for (let i = 0; i < n; i++) { const x = P.deck.shift(); if (!x) { S.over = P === S.me ? 'deckout' : 'oppdeckout'; break; } P.hand.push(x); const ty = DEF[x.k].t;
          if (ty) { Pf += 10000; if (ty === 'crit') Cf++; if (ty === 'draw') draw(P, 1); if (ty === 'front') slots(P).forEach(y => P.rc[y] && addBuff(P, y, 10000)); if (ty === 'heal' && P.dmg.length && P.dmg.length >= D.dmg.length) { const i2 = P.dmg.findIndex(y => y.down); const rr = P.dmg.splice(i2 >= 0 ? i2 : 0, 1)[0]; P.drop.push(rr.c); }
            got.push(`${nm(x)} (${TN[ty]})`); } else got.push(nm(x)); }
        drive = ` · ไดรฟ์เช็ก ${n} ใบ: ${got.join(', ')}`;
      }
      const myP = pow(D, 'VC');
      const hit = !(gd.kind === 'none' || gd.kind === 'perfect') && Pf >= myP + gd.shield;
      let dtxt = '';
      if (hit) { dtxt = ` · ดาเมจเช็ก${W(D)}: ${takeDamage(D, Cf).join(', ')}`; }
      if (!S.over && c !== 'VC' && pfx.rcHit && (hit || S.used.hitAlways)) { draw(P, pfx.rcHit.draw); dtxt += ` · สกิลตีเข้า: จั่ว ${pfx.rcHit.draw}`; }
      if (!S.over && hit && pfx.hitVc && c !== 'VC' && isVg(P) && !S.used.hitVc) { S.used.hitVc = 1; addBuff(P, 'VC', pfx.hitVc); dtxt += ` · Illuminal +${pfx.hitVc.toLocaleString()}`; }
      const fl = flags.length ? ` [${flags.join(', ')}]` : '';
      const why = P === S.me ? (c === 'VC' ? 'ให้แวนการ์ดตีเป็นตัวสุดท้าย ทริกเกอร์จากไดรฟ์เช็กจะลงที่แวนการ์ด' : '') : (gd.kind === 'take' ? 'ช่วงต้นเกมรับดาเมจไว้บ้าง จะได้มี CB ใช้' : gd.kind === 'perfect' ? 'การโจมตีนี้แรงเกินจะกาดด้วยการ์ดธรรมดา จึงใช้ Sentinel' : flags.length ? 'มีเงื่อนไขจำกัดการกาด ต้องเลือกการ์ดกาดให้ตรงเงื่อนไข' : '');
      snap(P === S.me ? `โจมตีจาก ${c}` : `คู่แข่งโจมตีจาก ${c}`, `${notes.length ? notes.join(' · ') + ' · ' : ''}${nm(u)}${b ? ` + บูสต์ ${nm(b)}` : ''} = พลัง ${P0.toLocaleString()} คริ ${C0}${fl} · ${W(D)}: ${gd.txt}${drive}${drive ? ` → พลังสุดท้าย ${Pf.toLocaleString()} คริ ${Cf}` : ''} → ${hit ? `ตีเข้า ดาเมจ${W(D)} ${D.dmg.length}` : 'กันได้/ไม่เข้า'}${dtxt}`, why, [H(P, c), ...(b ? [H(P, bc)] : []), H(D, 'VC')]);
      steps[steps.length - 1].guard = { side: D === S.me ? 'me' : 'op', kind: gd.kind, need: gn, shield: gd.shield, list: gl, atk: P0, def: myP, fin: Pf, hit };
      return hit;
    }

    function battle(P, D) {
      const pfx = pf(P); const attacked = [];
      for (const c of slots(P).filter(x => P.rc[x] && !P.rc[x].lock)) {
        if (S.over) return;
        const hit = attack(P, D, c); attacked.push(c);
        if (!S.over && hit === false && pfx.rcRestand && isVg(P) && !S.used.rcr && cbUp(P) >= pfx.rcRestand.cb) {
          S.used.rcr = 1; payCB(P, pfx.rcRestand.cb); addBuff(P, c, pfx.rcRestand.pw);
          attack(P, D, c, `Illuminal: CB1 สแตนด์ ${nm(P.rc[c])} +${pfx.rcRestand.pw.toLocaleString()} ตีแวนการ์ดอีกครั้ง`);
        }
      }
      if (S.over) return;
      attack(P, D, 'VC');
      if (S.over) return;
      if (S.used.standRC) {
        const again = attacked.filter(c => P.rc[c] && pow(P, c) >= 20000);
        const lim = P.soul.some(x => g(x) === 3) ? again.length : Math.min(1, again.length);
        for (const c of again.slice(0, lim)) { if (S.over) return; attack(P, D, c, `Bigbelly: สแตนด์ ${nm(P.rc[c])} (พลัง 20000 ขึ้นไป) ตีอีกครั้ง`); }
      }
      // VC restand options
      for (const [i, o] of (pfx.restand || []).entries()) {
        if (S.over || !isVg(P)) return;
        if (o.noRide && S.rode) continue;
        if (o.handMax != null && P.hand.length > o.handMax) continue;
        if (cbUp(P) < (o.cb || 0) || P.soul.length < (o.sb || 0) || P.hand.length < (o.discard || 0) + (o.needVgInHand ? 1 : 0) || rcs(P).length < (o.retireOwn || 0)) continue;
        if (o.needVgInHand && !P.hand.some(x => x.k === P.vc.k)) continue;
        if (o.needPow && pow(P, 'VC') < o.needPow) continue;
        if (D.dmg.length <= 1 && P.hand.length < 4) continue;
        const restName = (o.txt || '').split(':')[0];
        if (D.dmg.length < 4 && roll(P, 'p')) { snap(P === S.me ? 'ยังไม่ใช้แวนการ์ด' : 'คู่แข่ง: ยังไม่ใช้แวนการ์ด', `${W(P)}เก็บ ${restName} ไว้ก่อน ยังไม่ใช้ตอนนี้`, `สไตล์ ${P._sname}: ยังไม่ถึงจังหวะที่คุ้ม เก็บ CB ไว้เทิร์นหน้า`, [H(P, 'VC')]); continue; }
        if (roll(P, 'm')) { snap(P === S.me ? 'ยังไม่ใช้แวนการ์ด' : 'คู่แข่ง: ยังไม่ใช้แวนการ์ด', `${W(P)}พลาดจังหวะ ${restName} (ควรใช้แต่ไม่ได้ใช้)`, `สไตล์ ${P._sname}: จังหวะนี้ควรใช้ แต่ตัดสินใจพลาด`, [H(P, 'VC')]); continue; }
        if (o.cb) payCB(P, o.cb); if (o.sb) paySB(P, o.sb);
        const n = [];
        if (o.discard) n.push('ทิ้ง ' + discard(P, o.discard).map(nm).join(', '));
        if (o.retireOwn) { const rr = rcs(P).sort((x, y) => (x[0] === 'B' ? 0 : 1) - (y[0] === 'B' ? 0 : 1)).slice(0, o.retireOwn).map(c => nm(retire(P, c))); n.push('รีไทร์ ' + rr.join(', ')); }
        if (o.needVgInHand) { const nu = P.hand.find(x => x.k === P.vc.k); P.hand.splice(P.hand.indexOf(nu), 1); P.soul.push(P.vc); P.vc = nu; n.push(`ไรด์ ${nm(nu)} ใบใหม่`); }
        if (o.front) frontC(P).forEach(c => addBuff(P, c, o.front));
        if (o.vc) addBuff(P, 'VC', o.vc);
        S.used.driveMod = o.drive || 0;
        attack(P, D, 'VC', `${o.txt}${n.length ? ' (' + n.join(' · ') + ')' : ''}`);
      }
    }
  }

  root.SIM3 = { simulate, DEF, MYPF };
  if (typeof module !== 'undefined') module.exports = root.SIM3;
})(typeof window !== 'undefined' ? window : globalThis);
