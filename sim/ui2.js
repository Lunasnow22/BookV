{
const DEF = Object.assign({}, window.CARDS, window.OPP_CARDS);
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
let first = true, run = null, i = 0, prev = -1, popT = 0;
let myId = window.DEF_MY || 'd1', opId = window.DEF_OP || 'af';
const LAY = [['A1', 'FL', 'VC', 'FR', 'A2'], ['', 'BL', 'BC', 'BR', '']];
const OLAY = [['', 'BR', 'BC', 'BL', ''], ['A2', 'FR', 'VC', 'FL', 'A1']];
const MY = () => window.DECKS.find(d => d.id === myId);
const OP = () => window.OPP_DECKS.find(d => d.id === opId);

/* ---- ความยากจากผลจำลอง ---- */
const avgWin = (me, op) => { const r = (window.SIM_STATS || {})[me + '|' + op]; return r ? (r[0] + r[1]) / 2 : null; };
const diffOf = op => { const v = window.DECKS.map(d => avgWin(d.id, op)).filter(x => x != null); const a = v.reduce((x, y) => x + y, 0) / (v.length || 1); return a < 52 ? ['ยาก', 'b-hard', 0] : a <= 62 ? ['กลาง', 'b-mid', 1] : ['ง่าย', 'b-easy', 2]; };

/* ---- pickers ---- */
const HICO = '<svg class="hico" viewBox="0 0 14 19" aria-hidden="true"><rect x="1" y="1" width="12" height="17" rx="2"/></svg>';
const handN = (n, who) => `<span class="hn" title="การ์ดบนมือ${who} ${n} ใบ">มือ <b>${n}</b></span>`;
const GT = { accel: ['Accel', 'g-accel', ''], force: ['Force', 'g-force', ''], force2: ['Force II', 'g-force', ''], protect: ['Protect', 'g-protect', ''], qs: ['Quick Shield', 'g-qs', ''] };
function gifts(P) {
  const L = [['accel', P.accel.length], ['force', P.force || 0], ['force2', P.forceCrit || 0], ['protect', P.protect || 0], ['qs', P.tickets || 0]].filter(x => x[1] > 0);
  if (!L.length) return '';
  return `<span class="gifts" aria-label="Imaginary Gift">${L.map(([k, n]) => { const [l, c, i] = GT[k]; return `<span class="gtok ${c}" title="Imaginary Gift: ${l} ×${n}"><i>${i}</i><em>${l}</em>${n > 1 ? `<b>×${n}</b>` : ''}</span>`; }).join('')}</span>`;
}
const groups = [[window.META_LABEL || 'ท็อปเมต้า 2021', d => d.meta], ['ยาก', d => !d.meta && !d.own && diffOf(d.id)[2] === 0], ['กลาง', d => !d.meta && !d.own && diffOf(d.id)[2] === 1], ['ง่าย (เหมาะหัดเล่น)', d => !d.meta && !d.own && diffOf(d.id)[2] === 2], ['เด็คของคุณเอง (ซ้อมกันเอง)', d => d.own]];
/* ---- ปุ่มเลือกเด็ค: คลิกแล้วเปิดหน้าต่างเลือก ---- */
const thumbBox = k => `<span class="th">${thumbHTML(k)}</span>`;
function opCard() {
  const m = MY(), d = OP(), [dl, dc] = diffOf(d.id);
  $('mydk').innerHTML = `${thumbBox(m.vc)}<span><b>${esc(m.name)}</b><small>${esc(m.clan || window.DEFAULT_CLAN)} · ${esc((m.use || '').split(' · ')[0])}</small></span><span class="chg">เปลี่ยน</span>`;
  $('opdk').innerHTML = `${thumbBox(d.vg)}<span><b>${esc(d.name)}</b><small>${esc(d.clan)}${d.meta ? ' · ' + (window.META_SHORT || 'ท็อปเมต้า') : ''} · ระดับ${dl}</small></span><span class="chg">เปลี่ยน</span>`;
}
function openPicker(kind) {
  const item = (id, k, name, sub, on) => `<button type="button" class="pitem" data-pick="${kind}:${id}" aria-pressed="${on}">${thumbBox(k)}<b>${esc(name)}</b><small>${esc(sub)}</small></button>`;
  let body;
  if (kind === 'my') body = `<div class="pgrid">${window.DECKS.map(d => item(d.id, d.vc, d.name, (d.clan || window.DEFAULT_CLAN) + ' · ' + (d.use || '').split(' · ')[0], d.id === myId)).join('')}</div>`;
  else body = groups.map(([l, f]) => { const ds = window.OPP_DECKS.filter(f); return ds.length ? `<h4>${esc(l)}</h4><div class="pgrid">${ds.map(d => { const w = avgWin(myId, d.id); return item(d.id, d.vg, d.name, `${d.clan}${w != null ? ` · คุณชนะ ~${Math.round(w)}%` : ''}`, d.id === opId); }).join('')}</div>` : ''; }).join('');
  $('cdb').innerHTML = `<div class="cdt" style="grid-column:1/-1"><div class="mute">ตัวจำลอง</div><h3>${kind === 'my' ? 'เลือกเด็คของคุณ' : 'เลือกเด็คคู่แข่ง'}</h3>${body}</div>`;
  $('cd').showModal(); $('cdb').scrollTop = 0;
}
function syncPick() { opCard(); }
$('mydk').addEventListener('click', () => openPicker('my'));
$('opdk').addEventListener('click', () => openPicker('op'));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const [kind, id] = b.dataset.pick.split(':');
  if (kind === 'my') myId = id; else opId = id;
  $('cd').close(); setAuto(false); start();
  if (kind === 'my' && window.onMyDeck) window.onMyDeck(id);
});
window.openMyDeckPicker = () => openPicker('my');
window.getMyDeck = () => myId;
window.setMyDeck = id => { myId = id; opCard(); start(); if (window.onMyDeck) window.onMyDeck(id); };
$('oprnd').addEventListener('click', () => { const ids = window.OPP_DECKS.map(d => d.id).filter(x => x !== opId); opId = ids[Math.floor(Math.random() * ids.length)]; setAuto(false); start(); });
$('mylist').addEventListener('click', () => window.showOppList && window.showOppList(myId));
window.simIds = () => ({ myId, opId, avgWin, diffOf });
$('oplist').addEventListener('click', () => window.showOppList && window.showOppList(opId));

/* ---- field ---- */
function power(P, c, mine) {
  const u = c === 'VC' ? P.vc : P.rc[c];
  if (!u) return 0;
  return DEF[u.k].p + (P.buff[c] || 0) + (mine && P.accel.includes(c) ? 10000 : 0) + (mine && c === 'VC' ? (P.force || 0) * 10000 : 0);
}
const face = k => { const d = DEF[k], th = thumbHTML(k); return th ? th : `<span class="otile"><b>G${d.g}</b>${esc(d.n)}</span>`; };
/* ---- ตำแหน่งบนแผ่นสนาม (พิกเซลของรูป 2560×1300) ---- */
const MW = 2560, MH = 1300;
const POS = { VC: [1280, 515], FL: [775, 515], FR: [1785, 515], BL: [775, 1050], BC: [1280, 1050], BR: [1785, 1050], A1: [400, 150], A2: [2160, 150], DECK: [2272, 548], DROP: [2272, 1011] };
const pct = ([x, y], op) => op ? [(MW - x) / MW * 100, (MH - y) / MH * 100] : [x / MW * 100, y / MH * 100];
const at = (p, op) => { const [x, y] = pct(p, op); return `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`; };
const crIcon = () => window.ICC || '★';
function slot(P, c, hl, mine, opp, PP, rest) {
  const u = c === 'VC' ? P.vc : P.rc[c];
  const isA = c === 'A1' || c === 'A2';
  if (isA && !P.accel.includes(c) && !u) return '';
  const h = hl.includes((opp ? 'o' : '') + c) ? ' hl' : '';
  const pu = PP ? (c === 'VC' ? PP.vc : PP.rc[c]) : null;
  const ent = u && PP && (!pu || pu.id !== u.id) ? ' enter' : '';
  const pos = at(POS[c], opp);
  if (!u) return `<div class="sl empty${isA ? ' ac' : ''}${h}" style="${pos}"></div>`;
  const d = DEF[u.k];
  const cr = 1 + (P.crit[c] || 0) + (mine && c === 'VC' ? (P.forceCrit || 0) : 0);
  if (u.lock) return `<div class="sl${isA ? ' ac on' : ''}${h}${ent}" style="${pos}"><button type="button" class="cd" data-card="${u.k}" aria-label="${esc(d.n)} ถูกล็อก"><span class="lkf"></span><span class="stt"><b>ล็อก</b><span>ตี/บูสต์ไม่ได้</span><span>ปลดจบเทิร์นเจ้าของ</span></span></button></div>`;
  const tags = [];
  if (d.gunit) tags.push(['g', 'Stride']);
  if (mine && c === 'VC' && P.force) tags.push(['f', 'Force']);
  if (mine && c === 'VC' && P.forceCrit) tags.push(['f', 'Force II']);
  if ((P.buff[c] || 0) > 0 && !d.gunit) tags.push(['b', '+' + (P.buff[c] >= 10000 ? (P.buff[c] / 1000) + 'k' : P.buff[c].toLocaleString())]);
  const soul = c === 'VC' && P.soul.length ? `<button type="button" class="soul" data-soul="${opp ? 'op' : 'me'}" aria-label="ดูโซล ${P.soul.length} ใบ" title="Soul ${P.soul.length} ใบ · คลิกเพื่อดู">${P.soul.slice(-3).map((x, k, a) => `<i style="transform:translate(${(a.length - k) * 8}%,-${(a.length - k) * 6}%)">${face(x.k)}</i>`).join('')}</button>` : '';
  return `<div class="sl${c === 'VC' ? ' vcs' : ''}${isA ? ' ac on' : ''}${h}${ent}" style="${pos}" data-slot="${opp ? 'o' : ''}${c}">${soul}<button type="button" class="cd${rest ? ' rest' : ''}" data-card="${u.k}" aria-label="${esc(d.n)}">${face(u.k)}${tags.length ? `<span class="tags">${tags.map(([k, t]) => `<i class="tg-${k}">${esc(t)}</i>`).join('')}</span>` : ''}</button><span class="pwl">${power(P, c, mine).toLocaleString()} · ${crIcon()}${cr}</span></div>`;
}
function board(P, hl, mine, opp, PP, restIds) {
  let h = ['A1', 'A2', 'FL', 'VC', 'FR', 'BL', 'BC', 'BR'].map(c => { const u = c === 'VC' ? P.vc : P.rc[c]; return slot(P, c, hl, mine, opp, PP, !!(u && restIds.has(u.id))); }).join('');
  // soul
  // deck
  h += `<div class="pile" style="${at(POS.DECK, opp)}"><span class="cd"><img src="img/back.jpg" alt=""></span></div><span class="zt" style="${at([2272, 775], opp)}">เด็ค ${P.deck.length}</span>`;
  // drop
  const top = P.drop[P.drop.length - 1];
  h += P.drop.length ? `<div class="pile" style="${at(POS.DROP, opp)}"><button type="button" class="cd" data-card="${top.k}" aria-label="ดรอปโซนใบบนสุด">${face(top.k)}</button></div>` : '';
  h += `<span class="zt" style="${at([2272, 1238], opp)}">ดรอป ${P.drop.length}</span>`;
  // damage zone (ซ้ายล่าง) วางขวาง
  h += P.dmg.map((x, k) => `<button type="button" class="dmc${x.down ? ' dn' : ''}" style="${at([332, 760 + k * 92], opp)};z-index:${2 + k}" data-card="${x.c.k}" aria-label="ดาเมจ ${k + 1}${x.down ? ' (คว่ำแล้ว)' : ''}">${face(x.c.k)}</button>`).join('');
  // จุดดาเมจสีแดงข้างกระดาน (นอกสนาม) ใบที่คว่ำ (ใช้ CB แล้ว) เป็นสีแดงเข้ม
  h += `<div class="dmgdots ${opp ? 'r' : 'l'}" title="ดาเมจ ${P.dmg.length}/6 · CB ใช้ได้ ${P.dmg.filter(x => !x.down).length}" aria-label="ดาเมจ ${P.dmg.length} จาก 6">${Array.from({ length: 6 }, (_, k) => { const x = P.dmg[k]; return `<i class="${x ? (x.down ? 'dn' : 'up') : ''}"></i>`; }).join('')}<b>${P.dmg.length}/6</b></div>`;
  // ภาค D: ไรด์เด็ค (ซ้ายบน แทนช่อง G zone) ใบบนสุดคือใบที่จะไรด์เทิร์นถัดไป
  if (P.ride) {
    h += P.ride.length ? `<div class="pile" style="${at([272, 250], opp)}"><button type="button" class="cd" data-card="${P.ride[0].k}" aria-label="ไรด์เด็ค ใบถัดไป ${esc(DEF[P.ride[0].k].n)}">${face(P.ride[0].k)}</button></div>` : '';
    h += `<span class="zt" style="${at([272, 478], opp)}">ไรด์เด็ค ${P.ride.length}</span>`;
  }
  // gift box (ซ้ายบน)
  const gl = gifts(P), D0 = !opp ? MY() : null, gz = D0 && D0.gzone ? `<small>G zone หงาย ${(P.gfu || []).length}/${D0.gzone.length}</small>` : '';
  const [gx, gy] = pct([135, 55], opp), [gx2, gy2] = pct([410, 455], opp);
  if (gz) h += `<div class="gbox" style="left:${Math.min(gx, gx2).toFixed(2)}%;top:${Math.min(gy, gy2).toFixed(2)}%;width:${Math.abs(gx2 - gx).toFixed(2)}%;height:${Math.abs(gy2 - gy).toFixed(2)}%">${gz}</div>`;
  return h;
}
/* ยูนิตที่เรสต์ = ตี/บูสต์ไปแล้วในเทิร์นล่าสุดของเจ้าของ (สแตนด์ตอนต้นเทิร์นถัดไปของเจ้าของ) */
function restIds(k) {
  const res = { me: new Set(), op: new Set() };
  const cur = run.steps[k];
  for (const side of ['me', 'op']) {
    let j = k;
    if (cur.who !== side) { while (j >= 0 && run.steps[j].who !== side) j--; }
    if (j < 0) continue;
    const t = run.steps[j].turn;
    let a = j; while (a > 0 && run.steps[a - 1].turn === t && run.steps[a - 1].who === side) a--;
    for (let q = a; q <= j; q++) {
      const s0 = run.steps[q];
      if (!/โจมตีจาก/.test(s0.phase)) continue;
      const S0 = s0.s[side], pre = side === 'op' ? 'o' : '';
      s0.hl.filter(x => side === 'op' ? x.startsWith('o') : !x.startsWith('o')).forEach(x => { const c = side === 'op' ? x.slice(1) : x; const u = c === 'VC' ? S0.vc : S0.rc[c]; if (u) res[side].add(u.id); });
    }
  }
  // ตอนต้นเทิร์นของตัวเอง (สแตนด์แล้ว) ไม่นับเทิร์นก่อน
  return res;
}
function drawArrow(st) {
  const svg = $('arw'), p = $('arp');
  svg.classList.remove('go'); p.setAttribute('d', '');
  if (!/โจมตีจาก/.test(st.phase) || !st.hl.length) return;
  const opAtk = st.hl[0].startsWith('o');
  const from = document.querySelector(`[data-slot="${st.hl[0]}"]`), to = document.querySelector(`[data-slot="${opAtk ? 'VC' : 'oVC'}"]`);
  if (!from || !to) return;
  const tb = $('tbl').getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const x1 = a.left + a.width / 2 - tb.left, y1 = a.top + a.height / 2 - tb.top, x2 = b.left + b.width / 2 - tb.left, y2 = b.top + b.height / 2 - tb.top;
  const mx = (x1 + x2) / 2 + (x1 === x2 ? 40 : (y2 - y1) * 0.15), my = (y1 + y2) / 2;
  const ey = y2 + (y2 > y1 ? -b.height * .3 : b.height * .3);
  p.setAttribute('d', `M${x1} ${y1} Q${mx} ${my} ${x2} ${ey}`);
  void svg.offsetWidth; svg.classList.add('go');
}
const pips = (n, f) => `<span class="pips" aria-label="${f} จาก ${n}">${Array.from({ length: n }, (_, k) => `<i class="${k < f ? 'f' : ''}"></i>`).join('')}</span>`;

function render() {
  const st = run.steps[i], s = st.s, M = s.me, P = s.op;
  const myTurn = st.who === 'me';
  $('oinfo').innerHTML = `<b>คู่แข่ง · ${esc(OP().clan)}</b><span>ดาเมจ ${pips(6, P.dmg.length)}</span>${handN(P.hand.length, 'คู่แข่ง')}<span class="ohand" aria-hidden="true">${'<i></i>'.repeat(Math.min(P.hand.length, 12))}</span>`;
  const ps = (prev === i - 1 && i > 0) ? run.steps[i - 1].s : null;
  const rs = restIds(i);
  $('ob').innerHTML = board(P, st.hl, st.who === 'op', true, ps && ps.op, rs.op);
  $('mb').innerHTML = board(M, st.hl, myTurn, false, ps && ps.me, rs.me);
  requestAnimationFrame(() => drawArrow(st));
  if (i === run.steps.length - 1) { const win = /ชนะ/.test(st.text) && !/คุณแพ้/.test(st.text); $('mb').insertAdjacentHTML('beforeend', `<span class="gban ${win ? 'blk' : 'hit'}">${win ? 'คุณชนะ' : 'คุณแพ้'}</span>`); $('ob').insertAdjacentHTML('beforeend', `<span class="gban ${win ? 'hit' : 'blk'}">${win ? 'คู่แข่งแพ้' : 'คู่แข่งชนะ'}</span>`); }
  if (ps && !st.mull) requestAnimationFrame(() => flyDraws(ps, s));
  showPop(st, M, P);
  prev = i;
  const cbUp = M.dmg.filter(x => !x.down).length;
  $('minfo').innerHTML = `<b>คุณ · ${esc(MY().name)}</b><span>ดาเมจ ${pips(6, M.dmg.length)}</span><span>${window.ICR ? window.ICR('CB', '') : 'CB'} ใช้ได้ <b>${cbUp}</b></span>${handN(M.hand.length, 'คุณ')}`;
  $('hh').textContent = `การ์ดบนมือ ${M.hand.length} ใบ`;
  $('ohz').innerHTML = `<h4>มือคู่แข่ง ${P.hand.length} ใบ</h4><div class="bks">${'<i></i>'.repeat(P.hand.length)}</div>`;
  $('hd').innerHTML = M.hand.map(c => `<button type="button" class="hc" data-card="${c.k}">${face(c.k)}</button>`).join('') || '<span class="mute">ไม่มี</span>';
  const who = st.who === 'me' ? 'คุณ' : st.who === 'op' ? 'คู่แข่ง' : '';
  $('tt').innerHTML = `${st.turn ? `<span class="tchip ${st.who}">เทิร์น ${st.turn}${who ? ' · ' + who : ''}</span>` : '<span class="tchip">ก่อนเริ่มเกม</span>'} ${zoneIcons(st.phase)}`;
  $('tx').innerHTML = colorize(st.text);
  $('wy').innerHTML = st.why ? '<b>ทำไม:</b> ' + colorize(st.why) : '';
  $('wy').hidden = !st.why;
  $('rng').value = i;
  $('pos').textContent = `${i + 1}/${run.steps.length}`;
  $('prev').disabled = i === 0; $('next').disabled = i === run.steps.length - 1;
  document.querySelectorAll('#tl .it').forEach(b => b.classList.toggle('cur', +b.dataset.k === i));
  const cur = document.querySelector('#tl .it.cur'), tl = $('tl');
  if (cur) { const top = cur.offsetTop, bot = top + cur.offsetHeight; if (top < tl.scrollTop + 30 || bot > tl.scrollTop + tl.clientHeight) tl.scrollTop = top - tl.clientHeight / 3; }
}

function actor(st, M, P) {
  for (const h of st.hl) { const op = h.startsWith('o'); const c = op ? h.slice(1) : h; const S = op ? P : M; const u = c === 'VC' ? S.vc : S.rc[c]; if (u) return u; }
  return null;
}
/* ---- กล่องความสามารถ: ใช้สกิลอะไร จ่ายอะไร เลือกการ์ดใบไหน ไปไหน (เทียบสนามก่อน/หลัง) ---- */
function diffSide(A, B) {
  const ids = arr => new Map(arr.map(c => [c.id, c]));
  const field = S => { const o = []; if (S.vc) o.push(S.vc); Object.values(S.rc).forEach(u => u && o.push(u)); return o; };
  const hA = ids(A.hand), dA = ids(A.deck), sA = ids(A.soul), fA = ids(field(A)), drA = ids(A.drop);
  const dB = new Set(B.drop.map(c => c.id));
  const newDrop = B.drop.filter(c => !drA.has(c.id));
  const r = {
    disc: newDrop.filter(c => hA.has(c.id)), ret: newDrop.filter(c => fA.has(c.id)), sb: newDrop.filter(c => sA.has(c.id)).length,
    mill: newDrop.filter(c => dA.has(c.id)),
    drew: B.hand.filter(c => !hA.has(c.id) && dA.has(c.id)), back: B.hand.filter(c => !hA.has(c.id) && (fA.has(c.id) || drA.has(c.id))),
    call: field(B).filter(c => !fA.has(c.id) && !(c === B.vc)), callFromDeck: field(B).filter(c => !fA.has(c.id) && dA.has(c.id)),
    soulIn: B.soul.filter(c => !sA.has(c.id) && !(A.vc && A.vc.id === c.id)), sc: B.soul.filter(c => !sA.has(c.id) && dA.has(c.id)).length,
    cb: B.dmg.filter(x => x.down && A.dmg.some(y => y.c.id === x.c.id && !y.down)).length - B.dmg.filter(x => !x.down && A.dmg.some(y => y.c.id === x.c.id && y.down)).length,
    fromDmg: B.hand.filter(c => A.dmg.some(y => y.c.id === c.id)),
    look: null
  };
  /* เรียงใหม่จริงเท่านั้น: ตัดใบที่ออกจากเด็คไปแล้ว (เช่น จั่ว) แล้ว 3 ใบบนสุดต้องเป็นชุดเดิมแต่คนละลำดับ */
  const inB = ids(B.deck), a3 = A.deck.filter(c => inB.has(c.id)).slice(0, 3), b3 = B.deck.slice(0, 3);
  const key = a => a.map(c => c.id).join(), setKey = a => a.map(c => c.id).sort((x, y) => x - y).join();
  if (a3.length > 1 && key(a3) !== key(b3) && setKey(a3) === setKey(b3)) r.look = { before: a3, after: b3 };
  return r;
}
function panelHTML(st, ps, s) {
  if (!ps || /โจมตีจาก|มัลลิแกน|เตรียมเกม|สรุป/.test(st.phase)) return '';
  const side = st.who === 'op' ? 'op' : 'me', mine = side === 'me';
  const r = diffSide(ps[side], s[side]);
  const look = r.look || (/Isabelle/.test(st.phase) && /ดู|เรียง/.test(st.text) ? { before: ps[side].deck.slice(0, 3), after: s[side].deck.slice(0, 3) } : null);
  const mini = (arr, hidden, cls) => arr.map((c, k) => `<span class="mini ${cls || ''}" style="animation-delay:${0.15 + k * 0.12}s">${hidden ? '' : face(c.k)}</span>`).join('');
  const sec = [];
  if (r.disc.length) sec.push(['เลือกทิ้งจากมือ → ดรอปโซน', mini(r.disc, false, 'out')]);
  if (r.drew.length) sec.push([mine ? 'หยิบขึ้นมือ' : 'คู่แข่งหยิบขึ้นมือ', mini(r.drew, !mine && /จั่ว/.test(st.text) && !/ค้น|หา/.test(st.text), 'in')]);
  if (r.back.length) sec.push(['กลับขึ้นมือ', mini(r.back, false, 'in')]);
  if (r.fromDmg.length) sec.push(['จากดาเมจโซนขึ้นมือ', mini(r.fromDmg, false, 'in')]);
  if (r.callFromDeck.length) sec.push(['คอลจากเด็คลงสนาม', mini(r.callFromDeck, false, 'in')]);
  if (r.ret.length) sec.push(['รีไทร์ → ดรอปโซน', mini(r.ret, false, 'out')]);
  if (r.mill.length) sec.push(['จากเด็ค → ดรอปโซน', mini(r.mill, false, 'out')]);
  if (r.soulIn.length && !/ไรด์|Stride/.test(st.phase)) sec.push(['เข้าโซล', mini(r.soulIn, false, 'in')]);
  if (look && (mine || /Isabelle/.test(st.phase))) sec.push([`ดูการ์ด ${look.before.length} ใบบนสุดของเด็ค แล้วเรียงใหม่`, `<span class="lk2">${mini(look.before)}</span><span class="arr">→</span><span class="lk2">${mini(look.after, false, 'in')}</span><small class="mute">ซ้าย = ก่อนเรียง · ขวา = ลำดับใหม่ (ใบซ้ายสุดอยู่บนสุด)</small>`]);
  const cost = [];
  if (r.cb > 0) cost.push(window.ICR('CB', r.cb)); if (r.cb < 0) cost.push(window.ICR('CC', -r.cb));
  if (r.sb > 0) cost.push(window.ICR('SB', r.sb)); if (r.sc > 0) cost.push(window.ICR('SC', r.sc));
  if (!sec.length && !cost.length) return '';
  return `<div class="cost">${cost.length ? 'จ่าย/ได้: ' + cost.join(' ') : ''}</div>${sec.map(([t, h]) => `<div class="psec"><b>${t}</b><div class="mrow2">${h}</div></div>`).join('')}`;
}
function showPop(st, M, P, force) {
  const pop = $('pop'); clearTimeout(popT);
  const ps = prev === i - 1 && i > 0 ? run.steps[i - 1].s : null;
  const panel = panelHTML(st, ps, st.s);
  const skill = (/สกิล|ACT|ลงสนาม|คอล|ไรด์|Stride/.test(st.phase) && st.hl.length) || panel;
  if (!skill || prev !== i - 1) { pop.classList.remove('show'); return 0; }
  const u = actor(st, M, P) || (st.who === 'op' ? P.vc : M.vc); if (!u) { pop.classList.remove('show'); return 0; }
  const d = DEF[u.k], th = thumbHTML(u.k);
  pop.innerHTML = `${th ? `<span class="tpi pi">${th}</span>` : `<span class="tph"><b>G${d.g}</b><br>${esc(d.n)}</span>`}<div class="pbody"><h5>${zoneIcons(st.phase.replace(/^คู่แข่ง: /, 'คู่แข่ง · '))}</h5><p class="pn">${esc(d.n)}</p><p>${colorize(st.text)}</p>${panel}</div><button type="button" class="x" aria-label="ปิด">✕</button>`;
  pop.classList.toggle('wide', !!panel);
  pop.classList.add('show');
  pop.querySelector('.x').onclick = () => pop.classList.remove('show');
  const ms = panel ? 5200 : 2800;
  if (!autoOn) popT = setTimeout(() => pop.classList.remove('show'), ms);
  return panel ? 1800 : 0;
}
function buildLog() {
  let html = '', last = null;
  run.steps.forEach((s, k) => {
    const key = s.who === 'end' ? 'end' : s.turn + s.who;
    if (key !== last) {
      if (last !== null) html += '</div>';
      const label = s.who === 'end' ? 'จบเกม' : s.turn === 0 ? 'ก่อนเริ่มเกม' : `เทิร์น ${s.turn} · ${s.who === 'me' ? 'คุณ' : 'คู่แข่ง'}`;
      html += `<div class="grp ${s.who}"><div class="gh">${label}</div>`;
      last = key;
    }
    html += `<button type="button" class="it" data-k="${k}">${zoneIcons(s.phase.replace(/^คู่แข่ง: /, ''))}</button>`;
  });
  $('tl').innerHTML = html + '</div>';
}
function stats() {
  const r = (window.SIM_STATS || {})[myId + '|' + opId];
  $('resh').textContent = `ผลจำลอง ${MY().name} ปะทะ ${OP().clan} · ${OP().name} (400 เกมต่อโหมด)`;
  $('res').innerHTML = r ? [['คุณเล่นก่อน', r[0]], ['คุณเล่นหลัง', r[1]]].map(([l, v]) => `<div><span class="mute">${l}</span><b>ชนะ ${v}%</b></div>`).join('') : '<div class="mute">ยังไม่มีผล</div>';
}

function start() {
  const seed = 1 + Math.floor(Math.random() * 1e9);
  run = (myId === 'd1' && opId === 'af') ? ISA2.simulate(seed, first) : SIM3.simulate(seed, first, myId, opId);
  i = 0; prev = -1; $('rng').max = run.steps.length - 1;
  const t = `${MY().name} ปะทะ ${OP().clan} · ${OP().name}`;
  $('simh').textContent = 'ตัวจำลอง: ' + t; $('fht').textContent = t;
  opCard(); stats();
  if (window.prefetchCard) [...MY().list, ...OP().list].forEach(([k]) => window.prefetchCard(k));
  buildLog(); $('tl').scrollTop = 0; render();
  $('result').innerHTML = colorize(run.steps[run.steps.length - 1].text);
}
window.simOpen = (m, o) => {
  if (m && window.DECKS.some(d => d.id === m)) myId = m;
  if (o && window.OPP_DECKS.some(d => d.id === o)) opId = o;
  start(); requestAnimationFrame(() => $('sim').scrollIntoView());
};
window.addEventListener('resize', () => { if (run) drawArrow(run.steps[i]); });
/* ---- การ์ดลอยจากเด็คขึ้นมือ (ฝั่งเราเห็นหน้าการ์ด ฝั่งคู่แข่งเห็นหลังการ์ด) ---- */
function flyDraws(ps, s) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fly = (fromEl, toEl, html, bk, delay) => {
    if (!fromEl || !toEl) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if (!a.width || !b.width) return;
    const el = document.createElement('div'); el.className = 'fly' + (bk ? ' bk' : ''); el.innerHTML = html || '';
    el.style.left = a.left + 'px'; el.style.top = a.top + 'px'; el.style.width = Math.max(30, a.width) + 'px'; document.body.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    el.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 30}px) scale(1.15)`, opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: .2 }], { duration: 650, delay, easing: 'ease-in-out', fill: 'both' }).onfinish = () => el.remove();
  };
  const old = new Set(ps.me.hand.map(c => c.id)), nw = s.me.hand.filter(c => !old.has(c.id));
  const mDeck = document.querySelector('#mb .pile'), hand = $('hd');
  if (s.me.deck.length < ps.me.deck.length) nw.slice(0, 3).forEach((c, k) => fly(mDeck, hand.lastElementChild || hand, face(c.k), false, k * 120));
  const od = s.op.hand.length - ps.op.hand.length;
  if (od > 0 && s.op.deck.length < ps.op.deck.length) { const oDeck = document.querySelector('#ob .pile'), oh = document.querySelector('#oinfo .ohand') || $('oinfo'); for (let k = 0; k < Math.min(od, 3); k++) fly(oDeck, oh, '', true, k * 120); }
}

/* ---- เล่นอัตโนมัติ: ทอยเหรียญ → มัลลิแกน → เล่นไปเองทีละจังหวะ ---- */
let autoOn = false, autoT = 0;
const ovl = () => $('ovl');
const wait = ms => new Promise(r => { autoT = setTimeout(r, ms / +($('spd').value || 1)); });
function stepDelay(st) {
  if (/ยังไม่ใช้/.test(st.phase)) return 2600; /* จังหวะคิด: ผู้เล่นชะงักก่อนตัดสินใจ */
  if (/โจมตีจาก/.test(st.phase)) return 2300;
  if (/Stride|สกิล|ACT/.test(st.phase)) return 1900;
  if (/ไรด์|คอล/.test(st.phase)) return 1500;
  if (/จั่ว|จบเทิร์น/.test(st.phase)) return 1100;
  return 1400;
}
$('ovl').addEventListener('click', () => { if (!autoOn) ovl().classList.remove('show'); });
function setAuto(on) { autoOn = on; clearTimeout(autoT); $('auto').setAttribute('aria-pressed', on); $('auto').textContent = on ? 'หยุดชั่วคราว' : 'เล่นอัตโนมัติ'; if (!on) ovl().classList.remove('show'); }
const DIEP = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
const dieSVG = n => `<svg viewBox="0 0 100 100" class="die"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fbf7ee" stroke="#c9a227" stroke-width="4"/>${DIEP[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n === 1 ? '#d62f3d' : '#1b1329'}"/>`).join('')}</svg>`;
window.dieSVG = dieSVG;
if ($('dico')) $('dico').innerHTML = dieSVG(5);
async function coinToss() {
  first = Math.random() < .5;
  $('gf').setAttribute('aria-pressed', first); $('gs').setAttribute('aria-pressed', !first);
  start();
  let a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
  while (a === b || (a > b) !== first) { a = 1 + Math.floor(Math.random() * 6); b = 1 + Math.floor(Math.random() * 6); }
  ovl().innerHTML = `<div class="box"><h4>ทอยลูกเต๋าเลือกคนเล่นก่อน</h4><div class="dice"><div><span class="dz rolling" id="d1"></span><b>คุณ</b></div><div><span class="dz rolling" id="d2"></span><b>คู่แข่ง</b></div></div><p id="ctr" style="opacity:0;transition:opacity .3s;margin:8px 0 0;font-weight:700">${first ? `คุณได้ ${a} มากกว่า เล่นก่อน` : `คู่แข่งได้ ${b} มากกว่า คู่แข่งเล่นก่อน`}</p></div>`;
  ovl().classList.add('show');
  const t0 = Date.now(), spin = setInterval(() => { $('d1').innerHTML = dieSVG(1 + Math.floor(Math.random() * 6)); $('d2').innerHTML = dieSVG(1 + Math.floor(Math.random() * 6)); }, 90);
  await wait(1500); clearInterval(spin); if (!autoOn) return false;
  $('d1').innerHTML = dieSVG(a); $('d2').innerHTML = dieSVG(b); $('d1').classList.remove('rolling'); $('d2').classList.remove('rolling');
  $('ctr').style.opacity = 1; await wait(1400); if (!autoOn) return false;
  ovl().classList.remove('show'); return true;
}
async function showMull(st) {
  const m = st.mull; if (!m) return;
  const me = st.who === 'me';
  const backs = [...m.back];
  const cards = m.before.map(k => { const j = backs.indexOf(k); const isB = j >= 0; if (isB) backs.splice(j, 1); return [k, isB]; });
  ovl().innerHTML = `<div class="box"><h4>${me ? 'มัลลิแกนของคุณ: เลือกการ์ดที่จะคืน' : 'คู่แข่งกำลังมัลลิแกน'}</h4><div class="mrow">${cards.map(([k]) => me ? `<span class="mc">${face(k)}</span>` : '<span class="mc bk"></span>').join('')}</div><p class="mute" id="mtx" style="margin:10px 0 0">${me ? 'กำลังเลือก…' : ''}</p></div>`;
  ovl().classList.add('show');
  await wait(1100); if (!autoOn) return;
  ovl().querySelectorAll('.mc').forEach((el, k) => { if (cards[k][1]) el.classList.add('back'); });
  $('mtx').textContent = m.back.length ? `คืน ${m.back.length} ใบเข้าเด็ค แล้วจั่วใหม่ ${m.back.length} ใบ` : 'มือดีแล้ว ไม่คืนการ์ด';
  await wait(1800); ovl().classList.remove('show');
}
/* ---- แสดงการกาด / Intercept / Perfect Guard บนช่อง G ของฝั่งที่ถูกตี (เฉพาะเล่นอัตโนมัติ) ---- */
function showGuard(st) {
  const g = st.guard; if (!g) return 0;
  const bd = $(g.side === 'me' ? 'mb' : 'ob'), op = g.side === 'op';
  const who = g.side === 'me' ? 'คุณ' : 'คู่แข่ง';
  const L = g.list || [];
  const n = L.length, W = 7.8;
  let html = '';
  L.forEach((x, k) => {
    const cx = 50 + (k - (n - 1) / 2) * W, cy = op ? 86 : 14;
    const cls = x.t === 'sent' ? 'pf' : x.t === 'ic' ? 'ic' : x.t === 'disc' ? 'disc' : '';
    const lab = x.t === 'sent' ? 'Perfect Guard' : x.t === 'ic' ? `Intercept +${(x.sh / 1000)}k` : x.t === 'disc' ? 'ทิ้ง' : x.t === 'gg' ? `G Guardian +${x.sh / 1000}k` : x.t === 'ticket' ? 'Quick Shield' : x.t === 'protect' ? 'Protect' : `+${(x.sh || 0) / 1000}k`;
    html += x.k ? `<span class="gcard ${cls}" style="left:${cx}%;top:${cy}%;animation-delay:${k * 0.15}s">${face(x.k)}</span>` : `<span class="gcard tk" style="left:${cx}%;top:${cy}%;animation-delay:${k * 0.15}s">${lab}</span>`;
    html += `<span class="gtag ${cls}" style="left:${cx}%;${op ? `bottom:${100 - cy + 14.5}%` : `top:${cy + 14.5}%`};animation-delay:${k * 0.15}s">${lab}</span>`;
  });
  const ic = L.filter(x => x.t === 'ic').map(x => DEF[x.k].n.split(',').pop().trim());
  let msg;
  if (g.kind === 'none') msg = `${who}: พลังไม่ถึง ไม่ต้องกาด`;
  else if (g.kind === 'take') msg = `${who}: ไม่กาด รับดาเมจ (ต้องใช้โล่ ${g.need.toLocaleString()})`;
  else if (g.kind === 'perfect') msg = `${who}: Perfect Guard กันได้ทั้งการโจมตี`;
  else msg = `${who}: ต้องการโล่ ${g.need.toLocaleString()} · กาดรวม ${g.shield.toLocaleString()}${ic.length ? ` · Intercept ${ic.join(', ')}` : ''}`;
  html += `<span class="gban ${g.hit ? 'hit' : 'blk'}">${esc(msg)} → ${g.hit ? 'ตีเข้า' : 'กันได้'}</span>`;
  bd.insertAdjacentHTML('beforeend', html);
  return L.length ? 1400 + L.length * 150 : 600;
}
/* จบเกม: ไม่ทับกระดานแล้ว ป้ายชนะ/แพ้อยู่นอกสนามของแต่ละฝั่ง (gban) และเหตุผลต่อท้ายในแถบผลลัพธ์ */
async function showEnd() {
  const st = run.steps[run.steps.length - 1];
  if (st.why) $('result').insertAdjacentHTML('beforeend', `<span class="mute endwhy"> · ${esc(st.why)}</span>`);
}
async function autoLoop(fresh) {
  if (fresh) { if (!(await coinToss())) return; }
  while (autoOn && i < run.steps.length - 1) {
    go(i + 1);
    const st = run.steps[i];
    if (st.mull) { await showMull(st); if (!autoOn) return; }
    if (st.guard) { clearTimeout(popT); $('pop').classList.remove('show'); }
    const extra = st.guard ? showGuard(st) : ($('pop').classList.contains('show') ? ($('pop').classList.contains('wide') ? 2600 : 900) : 0);
    await wait(stepDelay(st) + extra);
    $('pop').classList.remove('show');
  }
  if (autoOn) { setAuto(false); showEnd(); }
}
$('auto').addEventListener('click', () => {
  if (autoOn) { setAuto(false); return; }
  const fresh = !run || i === 0 || i >= run.steps.length - 1;
  setAuto(true); autoLoop(fresh);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-soul]'); if (!b) return;
  e.stopPropagation();
  const side = run.steps[i].s[b.dataset.soul], soul = side.soul;
  $('cdb').innerHTML = `<div class="cdt" style="grid-column:1/-1;padding:4px"><div class="mute">${b.dataset.soul === 'me' ? 'ฝั่งคุณ' : 'ฝั่งคู่แข่ง'} · การ์ดใต้แวนการ์ด</div><h3>Soul ${soul.length} ใบ</h3><p class="mute">ใบล่างสุดอยู่ซ้าย ใบที่เพิ่งเข้าโซลอยู่ขวา แตะการ์ดเพื่อดูรายละเอียด</p><div class="sr" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px">${soul.map(c => `<div class="sri">${cardThumb(c.k)}<span>${esc(DEF[c.k].n)}</span></div>`).join('')}</div></div>`;
  $('cd').showModal();
}, true);
const go = k => { if (k >= 0 && k < run.steps.length) { if (k !== i + 1) prev = -1; i = k; render(); } };

/* ---- fullscreen ---- */
function setFull(on) {

  setTimeout(() => run && drawArrow(run.steps[i]), 350);
  $('simwrap').classList.toggle('full', on); document.body.classList.toggle('noscroll', on);
  $('full').setAttribute('aria-pressed', on);
  try { if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
}
$('full').addEventListener('click', () => setFull(!$('simwrap').classList.contains('full')));
$('fx').addEventListener('click', () => setFull(false));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && $('simwrap').classList.contains('full')) setFull(false); });

$('gf').addEventListener('click', () => { first = true; $('gf').setAttribute('aria-pressed', true); $('gs').setAttribute('aria-pressed', false); start(); });
$('gs').addEventListener('click', () => { first = false; $('gs').setAttribute('aria-pressed', true); $('gf').setAttribute('aria-pressed', false); start(); });
$('new').addEventListener('click', () => { setAuto(false); start(); });
$('prev').addEventListener('click', () => { setAuto(false); go(i - 1); });
$('next').addEventListener('click', () => { setAuto(false); go(i + 1); });
$('nturn').addEventListener('click', () => { const t = run.steps[i].turn; let k = i + 1; while (k < run.steps.length - 1 && run.steps[k].turn === t) k++; go(k); });
$('rng').addEventListener('input', e => go(+e.target.value));
$('tl').addEventListener('click', e => { const b = e.target.closest('.it'); if (b) go(+b.dataset.k); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input,select') || document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); setAuto(false); go(i + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  if (e.key === 'Escape' && $('simwrap').classList.contains('full')) setFull(false);
});
start();
}
