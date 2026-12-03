/* ===== Tier list + การสลับหน้า (หน้าแรก / เด็คของฉัน / Tier list) ===== */
{
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const T = window.TIER, TIERS = ['S', 'A', 'B', 'C', 'D'];
const ITEMS = {}; TIERS.forEach(t => T.tiers[t].forEach(([code, n, clan, num], i) => { ITEMS[code] = { code, n, clan, num, tier: t, idx: i }; }));
const ORDER = TIERS.flatMap(t => T.tiers[t].map(x => x[0]));

/* เด็คใน tier ที่ตรงกับเด็คในเว็บนี้ */
const LINK = { vbt12001: ['op', 'af'], vss07015: ['op', 'gp'], dpv01238: ['op', 'aq'], vbt09002: ['op', 'gb'], vbt12005: ['op', 'nk'], vbt04009en: ['op', 'lj'], veb02001: ['op', 'dp'], veb01001: ['op', 'tk'], vbt11005: ['my', 'd2'], vbt11004: ['my', 'd1'], veb04008: ['my', 'd4'] };

/* รูปความชัดสูง: sprite แผ่นละ 2×2 โหลดเฉพาะแผ่นที่เปิดดู */
const hdStyle = code => { const p = (T.hd || {})[code]; if (!p) return null; const [n, c, r] = p, [gc, gr] = T.hdg; return { url: `img/tier/hd/h${n}.webp`, css: `background-image:url(img/tier/hd/h${n}.webp);background-size:${gc * 100}% ${gr * 100}%;background-position:${(c / (gc - 1) * 100).toFixed(3)}% ${(r / (gr - 1) * 100).toFixed(3)}%` }; };
const HDL = new Set(), HDQ = [], keepHD = [];
function loadHD(url, prio) { if (HDL.has(url)) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { HDL.add(url); const e = document.querySelector('#cimg .thd'); if (e && e.dataset.u === url) e.classList.add('on'); }; im.src = url; keepHD.push(im); if (prio) im.fetchPriority = 'high'; }
let hdStarted = false;
function preloadAllHD() { if (hdStarted) return; hdStarted = true; const urls = [...new Set(Object.values(T.hd || {}).map(p => `img/tier/hd/h${p[0]}.webp`))]; let k = 0; const next = () => { const batch = urls.slice(k, k + 3); k += 3; if (!batch.length) return; let left = batch.length; batch.forEach(u => { if (HDL.has(u)) { if (--left === 0) next(); return; } const im = new Image(); im.onload = im.onerror = () => { HDL.add(u); if (--left === 0) next(); }; im.src = u; keepHD.push(im); }); }; next(); }
const sprite = code => { const p = T.pos[code]; if (!p) return ''; const [n, c, r] = p, [gc, gr] = T.grid; return `background-image:url(img/tier/t${n}.webp);background-size:${gc * 100}% ${gr * 100}%;background-position:${(c / (gc - 1) * 100).toFixed(3)}% ${(r / (gr - 1) * 100).toFixed(3)}%`; };

/* ---- สถานะ ---- */
let mode = 'c', sel = null, friend = null;
let mine = {}; try { mine = JSON.parse(localStorage.getItem('gn-mytier') || '{}'); } catch (e) {}
const saveMine = () => { try { localStorage.setItem('gn-mytier', JSON.stringify(mine)); } catch (e) {} };
const tierOf = code => mode === 'm' ? (mine[code] || ITEMS[code].tier) : ITEMS[code].tier;
const rank = t => TIERS.indexOf(t);

/* ---- ตัวกรอง ---- */
const clans = [...new Set(Object.values(ITEMS).map(x => x.clan))].sort();
$('tclan').innerHTML = '<option value="">ทุกแคลน</option>' + clans.map(c => `<option>${esc(c)}</option>`).join('');
const match = it => { const c = $('tclan').value, q = $('tq').value.trim().toLowerCase(); if (c && it.clan !== c) return false; if (!q) return true; return (it.n + ' ' + it.num + ' ' + it.clan + ' ' + it.code).toLowerCase().includes(q); };

function render() {
  const rows = {}; TIERS.forEach(t => rows[t] = []);
  ORDER.forEach(code => rows[tierOf(code)].push(code));
  $('tbody').innerHTML = TIERS.map(t => `<div class="trow${mode === 'm' ? ' drop' : ''}" data-t="${t}"><div class="tlab t${t}" ${mode === 'm' ? `role="button" tabindex="0" aria-label="ย้ายที่เลือกไป Tier ${t}"` : ''}>${t}<small>${rows[t].length} เด็ค</small></div><div class="titems">${rows[t].map(code => {
    const it = ITEMS[code], ok = match(it), lk = LINK[code];
    let fr = '';
    if (friend && friend[code]) { const d = rank(friend[code]) - rank(t); fr = `<span class="fr${d > 0 ? ' up' : d < 0 ? ' dn' : ''}">เพื่อน ${friend[code]}</span>`; }
    return `<button type="button" class="ti${ok ? '' : ' dim'}${sel === code ? ' sel' : ''}" data-tc="${code}" style="${sprite(code)}" aria-label="${esc(it.n)} · Tier ${t}"${mode === 'm' ? ' draggable="true"' : ''}>${fr}</button>`;
  }).join('')}</div></div>`).join('');
  if (friend) { const n = ORDER.filter(c => friend[c]).length, same = ORDER.filter(c => friend[c] && friend[c] === tierOf(c)).length; $('tcmp').innerHTML = `เทียบกับของเพื่อน: ตรงกัน <b>${same}</b> จาก ${n} เด็ค · ป้ายสีเขียว = เพื่อนให้อันดับสูงกว่า · สีแดง = ต่ำกว่า <button type="button" class="btn" id="tunf" style="min-height:32px">เลิกเทียบ</button>`; $('tunf').onclick = () => { friend = null; $('tcmp').innerHTML = ''; render(); }; }
}
$('tclan').addEventListener('change', render); $('tq').addEventListener('input', render);

/* ---- ชี้ = ข้อมูลย่อ ---- */
const hov = $('thov');
document.addEventListener('pointerover', e => {
  const b = e.target.closest('.ti'); if (!b || e.pointerType !== 'mouse') { hov.classList.remove('show'); return; }
  const it = ITEMS[b.dataset.tc], lk = LINK[it.code]; const h0 = hdStyle(it.code); if (h0) loadHD(h0.url, true);
  hov.innerHTML = `<h5>${esc(it.n)}</h5>${esc(it.clan)}<br>รหัส: <b>${esc(it.num || '—')}</b><br>Tier ชุมชน: <b>${it.tier}</b>${mode === 'm' ? ` · ของฉัน: <b>${tierOf(it.code)}</b>` : ''}${friend && friend[it.code] ? ` · เพื่อน: <b>${friend[it.code]}</b>` : ''}`;
  const r = b.getBoundingClientRect(); hov.style.left = Math.min(innerWidth - 310, r.right + 8) + 'px'; hov.style.top = Math.max(8, Math.min(innerHeight - 140, r.top)) + 'px';
  hov.classList.add('show');
});
window.addEventListener('scroll', () => hov.classList.remove('show'), { passive: true });

/* ---- คลิก = รายละเอียด / เลือกเพื่อย้าย ---- */
let cur = null;
const READYQ = u => { try { return window.__ready && window.__ready.has(u); } catch (e) { return false; } };
function detail(code) {
  cur = code;
  const it = ITEMS[code], lk = LINK[code];
  let deckInfo = '';
  if (lk) {
    const d = lk[0] === 'op' ? window.OPP_DECKS.find(x => x.id === lk[1]) : window.DECKS.find(x => x.id === lk[1]);
    deckInfo = `<p>${lk[0] === 'op' ? 'มีเป็น <b>เด็คคู่แข่ง</b> ในตัวจำลอง' : 'เป็น <b>เด็คของคุณ</b> ในเว็บนี้'}: ${esc(d.name)}</p>
     <div class="cta" style="margin-top:10px">${lk[0] === 'op' ? `<button type="button" class="btn big" data-olist="${lk[1]}">ดูเด็คลิสต์</button><button type="button" class="btn" data-play="${lk[1]}">เล่นกับเด็คนี้ในตัวจำลอง</button>` : `<button type="button" class="btn big" data-olist="${lk[1]}">ดูเด็คลิสต์</button><button type="button" class="btn" data-mine="${lk[1]}">ใช้เด็คนี้ในตัวจำลอง</button>`}</div>`;
  }
  const hd = hdStyle(code);
  $('cdb').innerHTML = `<div class="cdi"><div class="vw"><div class="stage" id="stage"><div class="card3d" id="c3d"><div class="face front"><div id="cimg" class="timg" role="img" aria-label="${esc(it.n)}"><span class="tlo" style="${sprite(code)}"></span>${hd ? `<span class="thd${HDL.has(hd.url) || (window.decodeReady && READYQ(hd.url)) ? ' on now' : ''}" data-u="${hd.url}" style="${hd.css}"></span>` : ''}</div><div class="shine"></div></div><div class="face backf" aria-hidden="true"><img src="img/back.jpg" alt="" draggable="false"></div></div></div>
    <p class="hint" id="vhint"></p></div></div><div class="cdt"><div class="mute">Tier list ภาค V (ไทย)</div><h3>${esc(it.n)}</h3>
   <dl><dt>แคลน</dt><dd>${esc(it.clan)}</dd><dt>รหัสการ์ด</dt><dd>${esc(it.num || 'ไม่ทราบ (อ่านจากรูป)')}</dd><dt>Tier ชุมชน</dt><dd><span class="tlab t${it.tier}" style="display:inline-flex;font-size:16px;padding:0 10px;border-radius:6px">${it.tier}</span> อันดับ ${it.idx + 1} ในแถว</dd>${mine[code] ? `<dt>Tier ของฉัน</dt><dd>${mine[code]}</dd>` : ''}${friend && friend[code] ? `<dt>Tier เพื่อน</dt><dd>${friend[code]}</dd>` : ''}</dl>${mode === 'm' ? `<p style="margin:12px 0 4px"><b>ย้ายไป Tier ของฉัน:</b></p><div class="cta">${TIERS.map(t => `<button type="button" class="btn tmv t${t}" data-mv="${t}" aria-pressed="${tierOf(code) === t}" style="color:#1b1329;min-width:48px">${t}</button>`).join('')}</div>` : ''}${deckInfo}</div>`;
  if (!$('cd').open) $('cd').showModal();
  if (hd) loadHD(hd.url, true);
  window.initViewer && window.initViewer();
}
document.addEventListener('click', e => {
  const b = e.target.closest('.ti');
  if (b) {
    hov.classList.remove('show');
    const hd0 = hdStyle(b.dataset.tc);
    (hd0 && window.decodeReady ? window.decodeReady(hd0.url, 400) : Promise.resolve()).then(() => detail(b.dataset.tc)); return;
  }
  const lab = e.target.closest('.trow.drop .tlab');
  if (lab && sel) { move(sel, lab.parentElement.dataset.t); return; }
  const mv = e.target.closest('[data-mv]'); if (mv && cur) { move(cur, mv.dataset.mv); $('cd').close(); return; }
  const p = e.target.closest('[data-play]'), m = e.target.closest('[data-mine]'), ol = e.target.closest('[data-olist]');
  if (p) { $('cd').close(); location.hash = '#sim'; window.simOpen && window.simOpen(null, p.dataset.play); }
  if (m) { $('cd').close(); location.hash = '#sim'; window.simOpen && window.simOpen(m.dataset.mine, null); }
  if (ol) { const c0 = cur; window.showOppList(ol.dataset.olist, () => detail(c0)); }
  const sd = e.target.closest('[data-showdeck]'); if (sd) { $('cd').close(); const i = window.DECKS.findIndex(x => x.id === sd.dataset.showdeck); setTimeout(() => window.showDeckTab && window.showDeckTab(i), 200); }
});
document.addEventListener('keydown', e => { const lab = e.target.closest && e.target.closest('.trow.drop .tlab'); if (lab && sel && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); move(sel, lab.parentElement.dataset.t); } });
function move(code, t) { if (t === ITEMS[code].tier) delete mine[code]; else mine[code] = t; saveMine(); $('tmsg').textContent = `ย้าย ${ITEMS[code].n} ไป Tier ${t} แล้ว`; sel = null; render(); }

/* ---- ลากวาง (คอม) ---- */
document.addEventListener('dragstart', e => { const b = e.target.closest && e.target.closest('.ti'); if (b && mode === 'm') { e.dataTransfer.setData('text/plain', b.dataset.tc); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const r = e.target.closest && e.target.closest('.trow.drop'); document.querySelectorAll('.trow.over').forEach(x => x !== r && x.classList.remove('over')); if (r) { e.preventDefault(); r.classList.add('over'); } });
document.addEventListener('drop', e => { const r = e.target.closest && e.target.closest('.trow.drop'); if (!r) return; e.preventDefault(); r.classList.remove('over'); const c = e.dataTransfer.getData('text/plain'); if (ITEMS[c]) move(c, r.dataset.t); });

/* ---- โหมด ---- */
const setMode = m => { mode = m; sel = null; $('tmC').setAttribute('aria-pressed', m === 'c'); $('tmM').setAttribute('aria-pressed', m === 'm'); $('tmine').hidden = m !== 'm'; $('tmsg').textContent = ''; render(); };
$('tmC').onclick = () => setMode('c'); $('tmM').onclick = () => setMode('m');
$('treset').onclick = () => { if (!Object.keys(mine).length) { $('tmsg').textContent = 'ยังเหมือน Tier ชุมชนอยู่แล้ว'; return; } mine = {}; saveMine(); $('tmsg').textContent = 'กลับไปเริ่มจาก Tier ชุมชนแล้ว'; render(); };

/* ข้อความที่ส่งให้เพื่อน: อ่านเองได้ และวางกลับเข้ามาเทียบได้ (อ่านรหัสใน [ ]) */
function toText() {
  const rows = {}; TIERS.forEach(t => rows[t] = []); ORDER.forEach(c => rows[tierOf(c)].push(c));
  return 'Tier ของฉัน · Vanguard V (Great Nature ห้องแล็บ)\n' + TIERS.map(t => `${t}: ${rows[t].map(c => `${ITEMS[c].n} [${c}]`).join(' · ')}`).join('\n');
}
function fromText(s) {
  const out = {}; let n = 0;
  s.split(/\n/).forEach(line => { const m = line.match(/^\s*([SABCD])\s*:/); if (!m) return; for (const x of line.matchAll(/\[([^\]]+)\]/g)) if (ITEMS[x[1]]) { out[x[1]] = m[1]; n++; } });
  return n ? out : null;
}
$('tcopy').onclick = async () => { const t = toText(); try { await navigator.clipboard.writeText(t); $('tmsg').textContent = 'คัดลอกแล้ว ส่งข้อความนี้ให้เพื่อนวางในปุ่ม "วางของเพื่อน" ได้เลย'; } catch (e) { $('cdb').innerHTML = `<div class="cdt" style="grid-column:1/-1;padding:20px"><h3>คัดลอกข้อความนี้</h3><textarea style="width:100%;height:50vh;font:13px monospace" readonly>${esc(t)}</textarea></div>`; $('cd').showModal(); } };
$('tpaste').onclick = () => {
  $('cdb').innerHTML = `<div class="cdt" style="grid-column:1/-1;padding:20px"><h3>วาง Tier ของเพื่อน</h3><p class="mute">วางข้อความที่เพื่อนกด "คัดลอกไปส่งเพื่อน" มาจากเว็บนี้</p><textarea id="tfin" style="width:100%;height:40vh;font:13px monospace;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:10px"></textarea><div class="cta" style="margin-top:10px"><button type="button" class="btn big" id="tfgo">เทียบเลย</button><span class="mute" id="tferr"></span></div></div>`;
  $('cd').showModal();
  $('tfgo').onclick = () => { const f = fromText($('tfin').value); if (!f) { $('tferr').textContent = 'อ่านไม่ได้ ต้องเป็นข้อความที่คัดลอกจากเว็บนี้'; return; } friend = f; $('cd').close(); render(); };
};

/* ---- สลับหน้า ---- */
const VIEW = { '#decks': 'decks', '#tier': 'tier' };
function route() {
  const h = location.hash || '#', v = VIEW[h] || 'home';
  document.querySelectorAll('[data-view]').forEach(el => { el.hidden = el.dataset.view !== v; });
  document.querySelectorAll('.top a[data-nav]').forEach(a => a.classList.toggle('on', a.getAttribute('href') === h || (v !== 'home' && a.dataset.nav === v)));
  if (v === 'home' && h.length > 1) { const el = document.querySelector(h); if (el) requestAnimationFrame(() => el.scrollIntoView()); }
  else window.scrollTo(0, 0);
  if (v === 'tier') { render(); setTimeout(preloadAllHD, 300); }
}
window.addEventListener('hashchange', route);
route();
}
