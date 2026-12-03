{
const C = window.CARDS, O = window.OPP_CARDS, D = window.DECKS;
const ALL = Object.assign({}, C, O);
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const TRG = { crit: ['Critical', 'tc'], draw: ['Draw', 'td'], heal: ['Heal', 'th'], front: ['Front', 'tf'], stand: ['Stand', 'tst'] };

/* ---- ไอคอนจากรูปที่คุณทำ (img/ic) ---- */
const ICN = { CB: ['cb', 'Counter Blast'], SB: ['sb', 'Soul Blast'], SC: ['sc', 'Soul Charge'], CC: ['cc', 'Counter Charge'] };
const ICR = (a, n) => `<span class="icr" title="${ICN[a][1]}${n ? ' ' + n : ''}"><img src="img/ic/${ICN[a][0]}.webp" alt="${ICN[a][1]}">${n ? `<b>${n}</b>` : ''}</span>`;
const ICZ = a => `<img class="icz" src="img/ic/${a[0].toLowerCase()}.webp" alt="${a}" title="${a === 'VC' ? 'แวนการ์ดเซอร์เคิล' : a === 'RC' ? 'รีอาร์เซอร์เคิล' : 'การ์เดี้ยนเซอร์เคิล'}">`;
const ICC = '<img class="icz" src="img/ic/crit.webp" alt="คริติคอล">';
window.ICR = ICR; window.ICZ = ICZ; window.ICC = ICC;
/* ---- badges in card text ---- */
function badges(t) {
  return esc(t)
    .replace(/\{(AUTO|CONT|ACT)\}/g, (m, a) => `<b class="k k-${a.toLowerCase()}">${a}</b>`)
    .replace(/\{(VC|RC|GC)\}/g, (m, a) => ICZ(a))
    .replace(/\{1T\}/g, '<b class="k k-1t">1/Turn</b>')
    .replace(/\{(CB|SB|SC|CC)(\d?)\}/g, (m, a, n) => ICR(a, n))
    .replace(/\{P\}/g, '<b class="st st-p">พลัง</b>').replace(/\{S\}/g, '<b class="st st-s">โล่</b>').replace(/\{C\}/g, ICC + '<b class="st st-c">คริ</b>');
}
/* ---- keyword colouring for simulator/log text (already plain) ---- */
const HICO = '<svg class="hico" viewBox="0 0 14 19" aria-label="บนมือ"><rect x="1" y="1" width="12" height="17" rx="2"/></svg>';
window.zoneIcons = t => esc(t).replace(/(^|[^A-Za-z0-9])(VC|FL|FR|BL|BC|BR|A1|A2|RC|GC)(?![A-Za-z0-9])/g, (m, p, z) => p + ICZ(z === 'VC' ? 'VC' : z === 'GC' ? 'GC' : 'RC'));
window.colorize = function (t) {
  return esc(t)
    .replace(/\bCB(\d)/g, (m, n) => ICR('CB', n)).replace(/\bSB(\d)/g, (m, n) => ICR('SB', n))
    .replace(/Soul Charge (\d)|Counter Charge(?: (\d))?/g, (m, a, b) => m.startsWith('Soul') ? ICR('SC', a) : ICR('CC', b || ''))
    .replace(/\b(G[0-3])\b/g, '<b class="gr">$1</b>')
    .replace(/\bCritical\b/g, '<b class="tg tc">Critical</b>').replace(/\bHeal\b/g, '<b class="tg th">Heal</b>').replace(/\bDraw\b/g, '<b class="tg td">Draw</b>')
    .replace(/\bSentinel\b/g, '<b class="tg ts">Sentinel</b>').replace(/\b(Accel|Protect|Force(?: II)?|Quick Shield)\b/g, '<b class="gift">$1</b>')
    .replace(/(\+\d{1,3},?\d{3})/g, '<b class="pp">$1</b>')
    .replace(/(ตีเข้า|โดนเข้า)/g, '<b class="hit">$1</b>').replace(/(กันได้)/g, '<b class="blk">$1</b>')
    .replace(/(^|[^A-Za-z0-9])(VC|FL|FR|BL|BC|BR|A1|A2|RC|GC)(?![A-Za-z0-9])/g, (m, p, z) => p + ICZ(z === 'VC' ? 'VC' : z === 'GC' ? 'GC' : 'RC'));
};

/* ---- card thumb ---- */
window.cardSrc = function (k) { const IM = window.IMGS || { en: {}, th: {} }; const cc = window.CARDS[k] || (window.OPP_CARDS || {})[k] || {}; if (!IM.th[k] && !IM.en[k] && (cc.noimg || cc.approx)) return ''; return IM.th[k] ? 'img/th/' + IM.th[k] : IM.en[k] ? 'img/en/' + IM.en[k] : `img/${k}.jpg`; };
/* รูปย่อรวมอยู่ใน sprite sheet ไม่กี่ไฟล์ โหลดครั้งเดียวแล้วใช้ได้ทุกใบ */
const SPR = (window.IMGS || {}).s || {}, SG = (window.IMGS || {}).sg || [10, 9];
window.thumbHTML = function (k) {
  const s = SPR[k];
  if (!s) { const src = window.cardSrc(k); return src ? `<img src="${src}" alt="" decoding="async">` : ''; }
  const [n, c, r] = s;
  return `<span class="spr" style="background-image:url(img/s/s${n}.webp);background-size:${SG[0] * 100}% ${SG[1] * 100}%;background-position:${(c / (SG[0] - 1) * 100).toFixed(3)}% ${(r / (SG[1] - 1) * 100).toFixed(3)}%"></span>`;
};
window.cardThumbSrc = k => window.cardSrc(k);
window.cardThumb = function (k, cls) {
  const c = ALL[k]; if (!c) return '';
  if ((c.opp && c.approx) || !window.cardSrc(k)) return `<button type="button" class="ct opp${c.opp ? '' : ' gn'} ${cls || ''}" data-card="${k}" title="${esc(c.n)}"><span class="og">G${c.g}</span><span class="on">${esc(c.n)}</span></button>`;
  return `<button type="button" class="ct ${cls || ''}" data-card="${k}" title="${esc(c.n)}">${window.thumbHTML(k)}<span class="vh">${esc(c.n)}</span></button>`;
};

/* ---- modal ---- */
const dlg = $('cd');
/* ถอดรหัสรูปก่อนเปิด จะได้ชัดตั้งแต่เฟรมแรก (รอไม่เกิน 350ms ถ้ายังไม่มาค่อยโชว์รูปย่อแล้วค่อยเปลี่ยน) */
const READY = new Set(); window.__ready = READY;
window.decodeReady = function (src, ms) {
  if (!src) return Promise.resolve(false);
  if (READY.has(src)) return Promise.resolve(true);
  const im = new Image(); im.decoding = 'async'; im.src = src;
  const p = (im.decode ? im.decode() : new Promise((r, j) => { im.onload = r; im.onerror = j; })).then(() => { READY.add(src); return true; }, () => false);
  return Promise.race([p, new Promise(r => setTimeout(() => r(false), ms || 350))]);
};
async function openCard(k) {
  const c0 = ALL[k]; if (!c0) return;
  const IM0 = window.IMGS || { en: {}, th: {} };
  const s0 = IM0.th[k] ? 'img/th/' + IM0.th[k] : IM0.en[k] ? 'img/en/' + IM0.en[k] : window.cardSrc(k);
  const ready = await window.decodeReady(s0);
  openCard2(k, ready);
}
function openCard2(k, ready) {
  const c = ALL[k]; if (!c) return;
  const inDecks = D.filter(d => d.list.some(([x]) => x === k)).map(d => `<span class="chip">${esc(d.name)}</span>`).join('') || (c.opp ? `<span class="chip">เด็คคู่แข่ง (${esc(c.clan || '')} · ${esc(c.deck || '')})</span>` : '<span class="chip off">ไม่ได้ใส่ในเด็คไหน</span>');
  const type = c.t ? `${(TRG[c.t] || [c.t])[0]} Trigger` : 'Normal Unit';
  const IM = window.IMGS || { en: {}, th: {} };
  const src = IM.th[k] ? 'img/th/' + IM.th[k] : IM.en[k] ? 'img/en/' + IM.en[k] : (c.opp && c.approx) ? '' : window.cardSrc(k);
  const lang = IM.th[k] ? 'ภาษาไทย' : 'English';
  const img = !src ? `<div class="ph"><b>G${c.g}</b><span>${esc(c.n)}</span><small>ยังไม่มีรูปการ์ดใบนี้</small></div>` :
   `<div class="vw"><div class="stage" id="stage"><div class="card3d" id="c3d"><div class="face front"><span class="lqip">${window.thumbHTML(k)}</span><img id="cimg" class="hd${ready ? ' on now' : ''}" src="${src}" alt="${esc(c.n)}" width="600" height="874" draggable="false" decoding="async"><div class="shine"></div></div><div class="face backf" aria-hidden="true"><img src="img/back.jpg" alt="" draggable="false"></div></div></div>
    <div class="vtools"><span class="chip">${lang}</span></div>
    <p class="hint" id="vhint">กดค้างแล้วลากเพื่อหมุน · ดับเบิลคลิกเพื่อซูม · หมุนลูกกลิ้งเมาส์เพื่อซูมเข้า/ออก</p></div>`;
  $('cdb').innerHTML = `<div class="cdi">${img}</div><div class="cdt">
    <div class="mute">${esc(c.set)} · ${esc(c.clan || window.DEFAULT_CLAN)}${c.opp ? ' (คู่แข่ง)' : ''}</div>
    <h3>${esc(c.n)}</h3>
    <div class="ty"><b class="gr">G${c.g}</b> ${type}${c.sent ? ' · <b class="tg ts">Sentinel</b>' : ''}${c.gift ? ` · <b class="gift">${c.gift}</b>` : ''}</div>
    <div class="sts"><div><span>พลัง</span><b>${c.p.toLocaleString()}</b></div><div><span>โล่</span><b>${c.s ? c.s.toLocaleString() : '—'}</b></div><div><span>คริติคอล</span><b>${ICC} 1</b></div></div>
    <div class="abs">${c.ab.map(([t, z, x]) => `<div class="ab">${t ? `<b class="k k-${t.toLowerCase()}">${t}</b> ` : ''}${z ? badges(z) + ' ' : ''}${badges(x)}</div>`).join('')}</div>
    ${c.approx ? '<p class="warn">ข้อความใบนี้เป็นผลโดยประมาณ ยังไม่ได้ยืนยันกับตัวการ์ด</p>' : ''}
    <div class="in"><span class="mute">อยู่ในเด็ค:</span> ${inDecks}</div></div>`;
  dlg.showModal();
  const ci = $('cimg');
  if (ci) { const ok = () => ci.classList.add('on'); if (ci.complete && ci.naturalWidth) ok(); else { ci.onload = ok; let tries = 0; ci.onerror = () => { if (tries++ < 2) setTimeout(() => { ci.src = src + (src.includes('?') ? '&' : '?') + 'r=' + tries; }, 400); }; } }
  initViewer();
}
window.initViewer = () => initViewer();
function initViewer() {
  const st = $('stage'), c3 = $('c3d'), im = $('cimg');
  if (!st) return;
  let rx = 0, ry = 0, drag = null, z = 1, ox = 50, oy = 40;
  const HINT0 = 'กดค้างแล้วลากเพื่อหมุน · ดับเบิลคลิกเพื่อซูม · หมุนลูกกลิ้งเมาส์เพื่อซูมเข้า/ออก';
  const HINT1 = 'ลากเพื่อเลื่อนดูส่วนต่าง ๆ · หมุนลูกกลิ้งเพื่อซูมเข้า/ออก · ดับเบิลคลิกเพื่อออกจากซูม';
  const apply = () => {
    if (z > 1) { c3.style.transform = 'none'; im.style.transformOrigin = `${ox}% ${oy}%`; im.style.transform = `scale(${z})`; }
    else { im.style.transform = ''; c3.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; c3.style.setProperty('--sx', `${50 + ((ry % 360) + 360) % 360 / 4}%`); }
    st.classList.toggle('zoom', z > 1); $('vhint').textContent = z > 1 ? HINT1 : HINT0;
  };
  const at = e => { const r = st.getBoundingClientRect(); return [Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)), Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100))]; };
  const setZ = (v, e) => { const was = z; z = Math.round(Math.min(5, Math.max(1, v)) * 100) / 100; if (z < 1.05) z = 1; if (e && was === 1 && z > 1) [ox, oy] = at(e); rx = ry = 0; c3.classList.remove('back'); apply(); };
  st.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, rx, ry, ox, oy }; st.setPointerCapture(e.pointerId); c3.classList.remove('back'); });
  st.addEventListener('pointermove', e => {
    if (!drag) return;
    if (z > 1) { const r = st.getBoundingClientRect(); ox = Math.min(100, Math.max(0, drag.ox - (e.clientX - drag.x) / r.width * 100 / (z - 1) * 1.2)); oy = Math.min(100, Math.max(0, drag.oy - (e.clientY - drag.y) / r.height * 100 / (z - 1) * 1.2)); apply(); return; }
    ry = drag.ry + (e.clientX - drag.x) * 0.8; rx = drag.rx - (e.clientY - drag.y) * 0.5; rx = Math.max(-50, Math.min(50, rx)); apply();
  });
  const end = () => { if (!drag) return; drag = null; if (z === 1) { c3.classList.add('back'); rx = 0; ry = 0; apply(); } };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  st.addEventListener('dblclick', e => setZ(z > 1 ? 1 : 2.5, e));
  st.addEventListener('wheel', e => { e.preventDefault(); setZ(z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e); }, { passive: false });
  apply();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-card]');
  if (b) { e.preventDefault(); openCard(b.dataset.card); return; }
  if (e.target === dlg || e.target.closest('#cdx')) dlg.close();
});

/* ---- decks: comparison + tabs ---- */
const rows = [['เหมาะกับ', d => d.use], ['วิธีชนะ', d => d.style], ['ความยาก', d => d.diff], ['แวนการ์ดหลัก', d => `<div class="vcc">${cardThumb(d.vc, 'sm')}<span>${esc(C[d.vc].n)}</span></div>`]];
$('cmp').innerHTML = `<thead><tr><th></th>${D.map(d => `<th>${esc(d.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([l, f]) => `<tr><th>${l}</th>${D.map(d => `<td>${l === 'แวนการ์ดหลัก' ? f(d) : esc(f(d))}</td>`).join('')}</tr>`).join('')}</tbody>`;
/* เด็คของคุณ: ใช้ตัวเดียวกับตัวจำลอง (ค่า myId) เปลี่ยนที่ไหนก็ตรงกันทั้งเว็บ */
const myDeck = () => D.find(x => x.id === (window.getMyDeck ? window.getMyDeck() : 'd1')) || D[0];
function renderMine() {
  const d = myDeck();
  $('dmine').innerHTML = `<span class="th">${window.thumbHTML(d.vc)}</span><span><b>${esc(d.name)}</b><small>${esc(d.clan || window.DEFAULT_CLAN)} · ${esc(d.use.split(' · ')[0])}</small></span><span class="chg">เปลี่ยน</span>`;
}
$('dmine').addEventListener('click', () => window.openMyDeckPicker && window.openMyDeckPicker());
window.onMyDeck = () => { renderMine(); showDeck(D.indexOf(myDeck())); };
/* ---- แผนภูมิอัตราชนะ (heatmap) ---- */
{
  const OD = window.OPP_DECKS || [], SS = window.SIM_STATS || {};
  const av = (m, o) => { const r = SS[m + '|' + o]; return r ? (r[0] + r[1]) / 2 : null; };
  const col = v => { const t = Math.max(0, Math.min(1, (v - 25) / 60)); const h = Math.round(t * 130); return `hsl(${h} 62% ${38 + t * 6}%)`; };
  const head = `<thead><tr><th class="hm-corner">เด็คของฉัน</th>${OD.map(o => `<th class="ov" title="${esc(o.clan)} · ${esc(o.name)}"><span class="vt">${esc(o.clan)} · ${esc(o.name.split(',').pop().trim())}</span></th>`).join('')}<th class="ov avg-h"><span class="vt">เฉลี่ย</span></th></tr></thead>`;
  const body = D.map(d => { const vs = OD.map(o => av(d.id, o.id)); const ok = vs.filter(x => x != null); const m = ok.reduce((a, b) => a + b, 0) / (ok.length || 1);
    return `<tr><th>${esc(d.name)}</th>${vs.map((v, i) => v == null ? '<td>—</td>' : `<td><button type="button" data-hm="${d.id}|${OD[i].id}" style="background:${col(v)};color:#fff" title="${esc(d.name)} ปะทะ ${esc(OD[i].name)}: ${Math.round(v)}%">${Math.round(v)}</button></td>`).join('')}<td class="avg">${Math.round(m)}%</td></tr>`; }).join('');
  $('heat').innerHTML = head + `<tbody>${body}</tbody>`;
  $('heat').insertAdjacentHTML('afterend', `<div class="hm-key">แพ้บ่อย <span style="background:${col(25)}"></span><span style="background:${col(45)}"></span><span style="background:${col(65)}"></span><span style="background:${col(85)}"></span> ชนะง่าย · Link Joker G-CD04 ใช้ Stride และ G Guardian ตามกล่อง G-CD04 ตัวเลขของเด็คนี้จึงเทียบได้แค่คร่าว ๆ</div>`);
  $('heat').addEventListener('click', e => { const b = e.target.closest('[data-hm]'); if (!b) return; const [m, o] = b.dataset.hm.split('|'); location.hash = '#sim'; window.simOpen && window.simOpen(m, o); });
}
function showDeck(i) {
  const d = D[i];
  const byG = [3, 2, 1, 0].map(gr => { const l = d.list.filter(([k]) => C[k].g === gr); const n = l.reduce((a, [, x]) => a + x, 0);
    return `<div class="gcol"><h4><b class="gr">G${gr}</b> ${n} ใบ</h4>${l.map(([k, x]) => `<div class="dl">${cardThumb(k, 'sm')}<span>${esc(C[k].n)}</span><b>×${x}</b></div>`).join('')}</div>`; }).join('');
  $('dpane').innerHTML = `<div class="dh">${cardThumb(d.vc, 'big')}<div><h3>${esc(d.name)}</h3><p><b>เหมาะกับ:</b> ${esc(d.use)}</p><p><b>วิธีชนะ:</b> ${esc(d.style)}</p><p><b>ความยาก:</b> ${esc(d.diff)}</p></div></div>
   <div class="gcols">${byG}</div>
   <div class="two"><div class="plan"><h4>วิธีเล่น</h4><ul>${d.plan.map(x => `<li>${colorize(x)}</li>`).join('')}</ul></div>
   <div class="plan"><h4>จุดแข็ง</h4><ul>${d.good.map(x => `<li>${colorize(x)}</li>`).join('')}</ul><h4>จุดอ่อน</h4><ul>${d.bad.map(x => `<li>${colorize(x)}</li>`).join('')}</ul></div></div>`;
}
renderMine();
showDeck(D.indexOf(myDeck()));
window.showDeckTab = i => { if (window.setMyDeck) window.setMyDeck(D[i].id); else { renderMine(); showDeck(i); } const p = $('decks'); if (p) p.scrollIntoView(); };

/* ---- หน้าแรก: การ์ดหลักของแต่ละเด็ค สลับเฟดไปเรื่อย ๆ (ไม่ใช้การ์ดรอง) ---- */
{
  const box = $('showcase');
  const mains = D.map(d => d.vc).filter(k => k && window.cardSrc(k));
  if (box && mains.length) {
    const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
    const queue = shuffle(mains);
    const n = Math.min(3, mains.length);
    const shown = queue.slice(0, n);
    let qi = n;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.innerHTML = shown.map(k => `<button type="button" class="ct" data-card="${k}"><img src="${window.cardSrc(k)}" alt="${esc(ALL[k].n)}" decoding="async"></button>`).join('');
    const slots = [...box.querySelectorAll('.ct')];
    let turn = 0;
    const swap = () => {
      const s = turn++ % slots.length;
      const cand = queue.length > n ? queue : mains;
      let k = null;
      for (let t = 0; t < cand.length && !k; t++) { const c = cand[qi++ % cand.length]; if (!shown.includes(c)) k = c; }
      if (!k) return;
      const btn = slots[s], im = btn.querySelector('img');
      im.classList.add('out');
      setTimeout(() => {
        shown[s] = k; btn.dataset.card = k; im.alt = ALL[k].n;
        im.src = window.cardSrc(k);
        im.onload = () => im.classList.remove('out'); im.onerror = () => im.classList.remove('out');
        if (im.complete) im.classList.remove('out');
      }, 450);
    };
    if (!reduce) setInterval(swap, 2600);
  }
  const cnt = { decks: D.length, opp: (window.OPP_DECKS || []).length };
  document.querySelectorAll('[data-count]').forEach(el => { el.textContent = cnt[el.dataset.count] ?? ''; });
}

/* ---- search ---- */
const fl = $('sf');
fl.innerHTML = [['all', 'ทุกใบ'], ...D.map(d => [d.id, d.name]), ['opp', 'คู่แข่ง'], ['trig', 'ทริกเกอร์']].map(([v, l], i) => `<button type="button" data-f="${v}" aria-pressed="${i === 0}">${esc(l)}</button>`).join('');
let filt = 'all';
function search() {
  const q = $('sq').value.trim().toLowerCase();
  const keys = Object.keys(ALL).filter(k => {
    const c = ALL[k];
    if (filt === 'opp' && !c.opp) return false;
    if (filt === 'trig' && !c.t) return false;
    if (filt.startsWith('d')) { const d = D.find(x => x.id === filt); if (!d.list.some(([x]) => x === k)) return false; }
    if (!q) return true;
    const hay = (c.n + ' ' + c.set + ' G' + c.g + ' ' + c.ab.map(a => a.join(' ')).join(' ')).toLowerCase();
    return q.split(/\s+/).every(w => hay.includes(w));
  }).sort((a, b) => ALL[b].g - ALL[a].g || ALL[a].n.localeCompare(ALL[b].n));
  $('sn').textContent = `${keys.length} ใบ`;
  $('sr').innerHTML = keys.map(k => `<div class="sri">${cardThumb(k)}<span>${esc(ALL[k].n)}</span><small><b class="gr">G${ALL[k].g}</b> ${ALL[k].t ? TRG[ALL[k].t][0] : ''}</small></div>`).join('') || '<p class="mute">ไม่เจอการ์ดที่ตรงกับคำค้น</p>';
}
$('sq').addEventListener('input', search);
fl.addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (!b) return; filt = b.dataset.f; fl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); search(); });
search();

/* ---- โหลด sprite sheet ทั้งหมดทันทีที่เปิดหน้า เลื่อนไปถึงแล้วรูปขึ้นเลย ---- */
{ const keep = ['img/back.jpg', ...[...new Set(Object.values(SPR).map(s => s[0]))].map(n => 'img/s/s' + n + '.webp')].map(u => { const im = new Image(); im.src = u; return im; }); window._sprKeep = keep; }

/* ---- โหลดรูปเต็มล่วงหน้าตอนเมาส์ผ่านการ์ด (ก่อนคลิก) ---- */
{
  const got = new Set(), keep = [];
  const pre = k => { if (!k || got.has(k)) return; got.add(k); const s = window.cardSrc(k); if (!s) return; window.decodeReady(s, 60000); };
  document.addEventListener('pointerover', e => { const el = e.target.closest('[data-card]'); if (el) pre(el.dataset.card); }, { passive: true });
  document.addEventListener('focusin', e => { const el = e.target.closest('[data-card]'); if (el) pre(el.dataset.card); });
  document.addEventListener('touchstart', e => { const el = e.target.closest('[data-card]'); if (el) pre(el.dataset.card); }, { passive: true });
  // ตอนเครื่องว่าง โหลดรูปเต็มของการ์ดในเด็คเรา 5 เด็คไว้ก่อน
  // โหลดล่วงหน้าเบื้องหลังหลังหน้าเว็บขึ้นแล้ว: รูป Tier ย่อ → รูป Tier ชัด → รูปการ์ดเต็มทุกใบ (ทีละ 4 ไฟล์ ไม่แย่งเน็ตตอนเปิดหน้า)
  const T = window.TIER || {};
  const urls = [...new Set(Object.values(T.pos || {}).map(p => `img/tier/t${p[0]}.webp`)), ...new Set(Object.values(T.hd || {}).map(p => `img/tier/hd/h${p[0]}.webp`))];
  const cards = [...new Set([...D.flatMap(d => d.list.map(([k]) => k)), ...Object.keys((window.IMGS || {}).en || {})])].map(k => window.cardSrc(k)).filter(Boolean);
  const q = [...new Set([...urls, ...cards])];
  let run = 0;
  const pump = () => { while (run < 4 && q.length) { const u = q.shift(); run++; window.decodeReady(u, 60000).then(() => { run--; pump(); }); } };
  window.addEventListener('load', () => setTimeout(pump, 1200));
  window.prefetchQueue = q;
  window.prefetchCard = pre;
}

/* ---- รายการเด็คคู่แข่ง ---- */
window.showOppList = function (id, back) {
  const own = (window.DECKS || []).find(x => x.id === id);
  const d = own || (window.OPP_DECKS || []).find(x => x.id === id); if (!d) return;
  const by = [3, 2, 1, 0].map(gr => [gr, d.list.filter(([k]) => ALL[k] && ALL[k].g === gr)]);
  $('cdb').innerHTML = `<div class="cdt" style="grid-column:1/-1">${back ? '<button type="button" class="btn" id="dback" style="margin-bottom:10px">← ย้อนกลับ</button>' : ''}<div class="mute">${esc(d.clan || window.DEFAULT_CLAN)} · 50 ใบ${own ? ' · เด็คของคุณ' : d.real ? ' · ลิสต์จากทัวร์จริง' : ' · ลิสต์ประกอบตามแนวเด็คจากการ์ดหลัก'}</div><h3>${esc(d.name)}</h3><p>${esc(d.style)}</p>
   <div class="gcols">${by.map(([gr, l]) => `<div class="gcol"><h4><b class="gr">G${gr}</b> ${l.reduce((s, x) => s + x[1], 0)} ใบ</h4>${l.map(([k, n]) => `<div class="dl">${cardThumb(k, 'sm')}<span>${esc(ALL[k].n)}</span><b>×${n}</b></div>`).join('')}</div>`).join('')}</div></div>`;
  /* ข้อมูลเด็ค (about) ใต้ลิสต์ */
  const si = window.simIds ? window.simIds() : null;
  let about = '';
  if (own) about = `<h4>วิธีเล่น</h4><ul>${(d.plan || []).map(x => `<li>${colorize(x)}</li>`).join('')}</ul><p><b>เหมาะกับ:</b> ${esc(d.use || '')} · <b>ความยาก:</b> ${esc(d.diff || '')}</p>${(d.good || []).length ? `<p><b>จุดแข็ง:</b> ${(d.good).map(esc).join(' · ')}</p>` : ''}${(d.bad || []).length ? `<p><b>จุดอ่อน:</b> ${(d.bad).map(esc).join(' · ')}</p>` : ''}`;
  else {
    const ss = window.SIM_STATS || {}, rows = (window.DECKS || []).map(m => { const r = ss[m.id + '|' + d.id]; return r ? `<li>${esc(m.name)}: เล่นก่อนชนะ ${r[0]}% · เล่นหลังชนะ ${r[1]}%</li>` : ''; }).join('');
    const df = si ? si.diffOf(d.id)[0] : '';
    about = `<p><b>แนวเด็ค:</b> ${esc(d.style || '')}</p>${d.tip ? `<p><b>วิธีรับมือ:</b> ${esc(d.tip)}</p>` : ''}<p><b>ระดับ:</b> ${d.meta ? 'ท็อปเมต้า · ' : ''}${esc(df)} · ${d.real ? 'ลิสต์จากทัวร์จริง' : 'ลิสต์ประกอบตามแนวเด็คจากการ์ดหลัก'}</p>${rows ? `<h4>เด็คของคุณชนะเด็คนี้ในตัวจำลอง</h4><ul>${rows}</ul>` : ''}`;
  }
  $('cdb').querySelector('.cdt').insertAdjacentHTML('beforeend', `<div class="about"><h4 style="margin-top:0">ข้อมูลเด็ค</h4>${about}</div>`);
  if (!dlg.open) dlg.showModal();
  if (back) $('dback').onclick = back;
  $('cdb').scrollTop = 0;
};

/* ---- ชี้ค้าง 2 วินาที → ข้อมูลย่อด้านล่าง · คลิก → ป๊อปอัปใหญ่ ---- */
{
  const tip = $('tip'); let tT = 0, cur = null;
  const hide = () => { clearTimeout(tT); cur = null; tip.classList.remove('show'); tip.setAttribute('aria-hidden', 'true'); };
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('[data-card]');
    if (el === cur) return;
    hide(); if (!el || document.querySelector('dialog[open]')) return;
    cur = el;
    tT = setTimeout(() => {
      const k = el.dataset.card, c = ALL[k]; if (!c) return;
      const th = window.thumbHTML(k);
      const ab = (c.ab || []).map(([t, z, x]) => `${t ? `<b class="k k-${t.toLowerCase()}">${t}</b> ` : ''}${badges(x)}`).join('<br>');
      tip.innerHTML = `${th ? `<span class="tpi">${th}</span>` : `<span class="tph">G${c.g}</span>`}<div><h5>${esc(c.n)}</h5><small>G${c.g} · พลัง ${c.p.toLocaleString()}${c.s ? ' · โล่ ' + c.s.toLocaleString() : ''}${c.t ? ' · ' + ((TRG[c.t] || [c.t])[0]) + ' Trigger' : ''}</small><p>${ab}</p><small>คลิกเพื่อดูการ์ดเต็ม</small></div>`;
      tip.classList.add('show'); tip.setAttribute('aria-hidden', 'false');
    }, 2000);
  });
  document.addEventListener('pointerdown', hide);
  window.addEventListener('scroll', hide, { passive: true });
}

}
