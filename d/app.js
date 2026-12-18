/* ===== ภาค D: สลับหน้า + การ์ดที่มี + จัดเด็ค (ส่วนอื่นใช้ app.js / sim/ui2.js ของภาค V) =====
   ทุกการแก้ต้องกด "ยืนยัน" ถ้าไม่ยืนยัน (ออกจากหน้า เปลี่ยนเด็ค เปิดใหม่ กดยกเลิก) กลับไปค่าที่บันทึกรอบที่แล้ว */
{
const W = window, C = W.D_CARDS, $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const ls = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const short = k => C[k].n.split(',').pop().trim();
const isUnit = c => !c.kind;
const gLab = c => c.kind ? 'Order' : 'G' + c.g;
const sortKeys = ks => ks.sort((a, b) => (C[b].kind ? -1 : C[b].g) - (C[a].kind ? -1 : C[a].g) || (!!C[a].t - !!C[b].t) || C[a].n.localeCompare(C[b].n));
const note = (id, t, cls) => { const e = $(id); e.textContent = t || ''; e.className = 'dnote' + (cls ? ' ' + cls : ''); };
const totalOwn = () => Object.keys(C).reduce((s, k) => s + W.D_OWN(k), 0);
const refreshDecks = () => { if (W.onMyDeck) W.onMyDeck(); };
const setCounts = () => document.querySelectorAll('[data-count="own"]').forEach(e => { e.textContent = totalOwn(); });

/* ---------- การ์ดที่มี ---------- */
let draft = {};
const cVal = k => draft[k] != null ? draft[k] : W.D_OWN(k);
const cDirty = () => Object.keys(draft).some(k => draft[k] !== W.D_OWN(k));
function useLine(k) {
  const per = W.D_DECKS.map(d => [d, W.DU.cntOf(d)[k] || 0]).filter(x => x[1]);
  if (!per.length) return 'ยังไม่ได้ใช้ในเด็ค';
  const main = per.filter(([d]) => d.group === 'main').reduce((s, x) => s + x[1], 0), sw = Math.max(0, ...per.filter(([d]) => d.group === 'swap').map(x => x[1]));
  const need = main + sw, have = cVal(k);
  return per.map(([d, n]) => `${esc(d.name.split(':')[0])} ${n}`).join(' · ') + (need > have ? ` <span class="bad">ขาด ${need - have}</span>` : '');
}
function renderColl() {
  const q = $('cq').value.trim().toLowerCase(), st = $('cset').value;
  const ks = sortKeys(Object.keys(C).filter(k => (st === 'none' ? cVal(k) === 0 && C[k].own === 0 : (cVal(k) > 0 || C[k].own > 0 || draft[k] != null) && (!st || C[k].set.startsWith(st))) && (!q || (C[k].n + ' ' + C[k].set).toLowerCase().includes(q))));
  const tot = Object.keys(C).reduce((s, k) => s + cVal(k), 0), kinds = Object.keys(C).filter(k => cVal(k) > 0).length;
  const edited = Object.keys(C).filter(k => C[k].ownSaved != null && C[k].ownSaved !== C[k].own).length;
  $('csum').textContent = `มีทั้งหมด ${tot} ใบ · ${kinds} ชื่อการ์ด${edited ? ` · ต่างจากไฟล์ ${edited} ชื่อ (บันทึกในเบราว์เซอร์)` : ''}`;
  $('cgrid').innerHTML = ks.map(k => {
    const v = cVal(k), ch = draft[k] != null && draft[k] !== W.D_OWN(k);
    return `<div class="ci${ch ? ' chg' : ''}">${W.cardThumb(k)}<div class="nm">${esc(C[k].n)}<br><span class="mute">${esc(C[k].set)} · ${gLab(C[k])}</span></div>
     <div class="cnt"><button type="button" data-own="${k}" data-d="-1" aria-label="ลด ${esc(C[k].n)}">−</button><span><b>${v}</b>${ch ? ` <small>(เดิม ${W.D_OWN(k)})</small>` : ''}</span><button type="button" data-own="${k}" data-d="1" aria-label="เพิ่ม ${esc(C[k].n)}">+</button></div>
     <div class="use">${useLine(k)}</div></div>`;
  }).join('') || '<p class="mute">ไม่พบการ์ด</p>';
  const n = Object.keys(draft).filter(k => draft[k] !== W.D_OWN(k)).length;
  $('cdn').textContent = n; $('cdirty').classList.toggle('show', n > 0);
}
$('cgrid').addEventListener('click', e => {
  const b = e.target.closest('[data-own]'); if (!b) return;
  const k = b.dataset.own; draft[k] = Math.max(0, cVal(k) + +b.dataset.d);
  if (draft[k] === W.D_OWN(k)) delete draft[k];
  note('cmsg'); renderColl();
});
$('cq').addEventListener('input', renderColl); $('cset').addEventListener('change', renderColl);
function collRevert(msg) { if (!cDirty()) { draft = {}; return; } draft = {}; renderColl(); note('cmsg', msg || 'ยกเลิกแล้ว กลับไปใช้ค่าที่บันทึกไว้รอบที่แล้ว'); }
$('ccancel').addEventListener('click', () => collRevert());
$('csave').addEventListener('click', () => {
  const saved = ls('gd-own') || {};
  for (const [k, v] of Object.entries(draft)) { if (v === C[k].own) { delete saved[k]; delete C[k].ownSaved; } else { saved[k] = v; C[k].ownSaved = v; } }
  lsSet('gd-own', saved); draft = {};
  renderColl(); renderBuild(); refreshDecks(); setCounts();
  note('cmsg', 'บันทึกแล้ว ใช้ค่านี้ทั้งเว็บ (จัดเด็ค / เด็คของฉัน / ข้อมูลการ์ด)', 'ok');
});
$('cfile').addEventListener('click', () => { draft = {}; for (const k of Object.keys(C)) if (W.D_OWN(k) !== C[k].own) draft[k] = C[k].own; renderColl(); note('cmsg', cDirty() ? 'ตั้งเป็นค่าตามไฟล์แล้ว กดยืนยันบันทึกเพื่อใช้ค่านี้' : 'ค่าตอนนี้ตรงกับไฟล์อยู่แล้ว'); });
$('ccopy').addEventListener('click', async () => {
  const lines = sortKeys(Object.keys(C).filter(k => cVal(k) > 0)).map(k => `${C[k].set} ${C[k].n} ×${cVal(k)}${cVal(k) !== C[k].own ? ` (ในไฟล์ ${C[k].own})` : ''}`);
  const txt = `จำนวนการ์ดภาค D ที่มี (${lines.length} ชื่อ${cDirty() ? ' · มีค่าที่ยังไม่ได้ยืนยัน' : ''})\n` + lines.join('\n');
  try { await navigator.clipboard.writeText(txt); note('cmsg', 'คัดลอกแล้ว วางส่งให้ผมได้เลย', 'ok'); } catch (e) { note('cmsg', 'คัดลอกไม่ได้ในเบราว์เซอร์นี้', 'bad'); }
});

/* ---------- จัดเด็ค ---------- */
const DK = () => W.D_DECKS.find(d => d.id === bid);
let bid = (W.getMyDeck && W.getMyDeck()) || 'dA', bd = null;
const fromDeck = d => { const o = { ride: d.ride.slice(0, 4), list: {} }; while (o.ride.length < 4) o.ride.push(null); for (const [k, n] of d.list) o.list[k] = (o.list[k] || 0) + n; return o; };
const norm = o => JSON.stringify([o.ride, Object.entries(o.list).filter(x => x[1] > 0).sort()]);
const bDirty = () => !!bd && norm(bd) !== norm(fromDeck(DK()));
const bCount = () => { const m = {}; bd.ride.forEach(k => { if (k) m[k] = (m[k] || 0) + 1; }); for (const [k, n] of Object.entries(bd.list)) if (n) m[k] = (m[k] || 0) + n; return m; };
const avail = (k, m) => W.D_OWN(k) - (W.DU.otherUse(bid)[k] || 0) - ((m || bCount())[k] || 0);
function loadDeck(id, msg) {
  if (bDirty()) note('bmsg', 'เด็คก่อนหน้ายังไม่ได้ยืนยัน กลับไปใช้เด็คที่บันทึกไว้แล้ว');
  else note('bmsg', msg || '');
  bid = id; bd = fromDeck(DK()); $('bres').innerHTML = ''; renderBuild();
}
function renderPick() {
  const sv = ls('gd-decks') || {};
  $('bpick').innerHTML = W.D_DECKS.map(d => `<button type="button" class="pitem" data-bpick="${d.id}" aria-pressed="${d.id === bid}"><span class="th">${W.thumbHTML(d.vc)}</span><b>${esc(d.name)}</b><small>${d.group === 'main' ? 'เด็คหลัก' : 'เด็คสลับ'}${sv[d.id] ? ' · แก้เองแล้ว' : ''}</small></button>`).join('');
}
function checks() {
  const m = bCount(), tot = Object.values(m).reduce((s, n) => s + n, 0);
  const sum = f => Object.entries(m).filter(([k]) => f(C[k])).reduce((s, [, n]) => s + n, 0);
  const tr = sum(c => c.t), heal = sum(c => c.t === 'heal'), ov = sum(c => c.t === 'over'), sen = sum(c => c.sent);
  const over4 = Object.entries(m).filter(([, n]) => n > 4).map(([k]) => short(k));
  const lack = Object.keys(m).filter(k => avail(k, m) < 0).map(k => `${short(k)} ขาด ${-avail(k, m)}`);
  const rideOK = bd.ride.every((k, i) => k && isUnit(C[k]) && C[k].g === i);
  const L = [[tot === 50, `ครบ 50 ใบ (${tot})`], [rideOK, 'ไรด์เด็ค G0–G3 ครบ'], [tr === 16, `ทริกเกอร์ 16 ใบ (${tr})`], [heal <= 4, `Heal ไม่เกิน 4 (${heal})`], [ov <= 1, `Over ไม่เกิน 1 (${ov})`], [sen <= 4, `Sentinel ไม่เกิน 4 (${sen})`], [!over4.length, over4.length ? `เกิน 4 ใบ: ${over4.join(', ')}` : 'ชื่อละไม่เกิน 4 ใบ'], [!lack.length, lack.length ? `การ์ดไม่พอ: ${lack.join(', ')}` : 'การ์ดที่มีพอ']];
  return { tot, L, ok: L.every(x => x[0]) };
}
function renderPool() {
  const q = $('bq').value.trim().toLowerCase(), gr = $('bg').value, m = bCount();
  const ks = sortKeys(Object.keys(C).filter(k => W.D_OWN(k) > 0 && (!q || C[k].n.toLowerCase().includes(q)) && (!gr || (gr === 'o' ? C[k].kind : gr === 't' ? C[k].t : isUnit(C[k]) && C[k].g === +gr))));
  $('pool').innerHTML = ks.map(k => { const a = avail(k, m), c = C[k];
    return `<div class="pc${a <= 0 ? ' no' : ''}">${W.cardThumb(k)}<span>เหลือ ${a}${m[k] ? ` · ใส่ ${m[k]}` : ''}</span><div class="bb"><button type="button" data-add="${k}" aria-label="เพิ่ม ${esc(c.n)}">+</button><button type="button" data-rm="${k}" aria-label="เอาออก ${esc(c.n)}"${(bd.list[k] || 0) ? '' : ' disabled'}>−</button>${isUnit(c) && c.g <= 3 ? `<button type="button" data-ride="${k}" aria-label="ใส่ ${esc(c.n)} ในไรด์เด็ค G${c.g}">ไรด์</button>` : ''}</div></div>`; }).join('') || '<p class="mute">ไม่พบการ์ด</p>';
}
function renderBuild() {
  if (!bd) return;
  renderPick();
  const r = checks();
  $('btot').textContent = `${r.tot} / 50 ใบ`;
  $('bchk').innerHTML = r.L.map(([ok, t]) => `<div class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${esc(t)}</div>`).join('');
  $('bride').innerHTML = bd.ride.map((k, i) => `<div class="rslot">${k ? W.cardThumb(k) : `<span class="emp">G${i}</span>`}${k ? `<button type="button" class="x" data-unride="${i}" aria-label="เอา ${esc(C[k].n)} ออกจากไรด์เด็ค">เอาออก</button>` : `<span class="mute">ว่าง</span>`}</div>`).join('');
  const ks = sortKeys(Object.keys(bd.list).filter(k => bd.list[k] > 0));
  $('blist').innerHTML = ks.map(k => `<li>${W.cardThumb(k, 'sm')}<span><b class="gr">${gLab(C[k])}</b> ${esc(C[k].n)}</span><b>×${bd.list[k]}</b><span><button type="button" data-rm="${k}" aria-label="เอาออก ${esc(C[k].n)}">−</button> <button type="button" data-add="${k}" aria-label="เพิ่ม ${esc(C[k].n)}">+</button></span></li>`).join('') || '<li class="mute">ยังไม่มีการ์ด</li>';
  $('bdirty').classList.toggle('show', bDirty());
  renderPool();
}
document.querySelector('.bld').addEventListener('click', e => {
  const a = e.target.closest('[data-add]'), r = e.target.closest('[data-rm]'), rd = e.target.closest('[data-ride]'), ur = e.target.closest('[data-unride]');
  if (!(a || r || rd || ur)) return;
  e.stopPropagation();
  if (a) { const k = a.dataset.add; bd.list[k] = (bd.list[k] || 0) + 1; }
  else if (r) { const k = r.dataset.rm; if (bd.list[k] > 0) bd.list[k]--; if (!bd.list[k]) delete bd.list[k]; }
  else if (rd) { const k = rd.dataset.ride, gi = C[k].g, old = bd.ride[gi]; if (old === k) return; bd.ride[gi] = k; if (bd.list[k]) { bd.list[k]--; if (!bd.list[k]) delete bd.list[k]; } if (old) bd.list[old] = (bd.list[old] || 0) + 1; }
  else if (ur) { const i = +ur.dataset.unride, k = bd.ride[i]; bd.ride[i] = null; if (k) bd.list[k] = (bd.list[k] || 0) + 1; }
  note('bmsg'); renderBuild();
});
$('bpick').addEventListener('click', e => { const b = e.target.closest('[data-bpick]'); if (b && b.dataset.bpick !== bid) loadDeck(b.dataset.bpick); });
$('bq').addEventListener('input', renderPool); $('bg').addEventListener('change', renderPool);
$('bcancel').addEventListener('click', () => { bd = fromDeck(DK()); renderBuild(); note('bmsg', 'ยกเลิกแล้ว กลับไปใช้เด็คที่บันทึกไว้รอบที่แล้ว'); });
$('bfile').addEventListener('click', () => { bd = fromDeck(DK().file); renderBuild(); note('bmsg', bDirty() ? 'ตั้งเป็นเด็คตามไฟล์แล้ว กดยืนยันบันทึกเด็คเพื่อใช้' : 'เด็คนี้ตรงกับไฟล์อยู่แล้ว'); });
$('bempty').addEventListener('click', () => { bd = { ride: [null, null, null, null], list: {} }; renderBuild(); note('bmsg', 'ล้างเด็คแล้ว (ยังไม่ได้บันทึก)'); });
$('bcopy').addEventListener('click', async () => {
  const txt = `${DK().name}\nไรด์เด็ค: ${bd.ride.map(k => k ? C[k].n : '-').join(' → ')}\n` + sortKeys(Object.keys(bd.list).filter(k => bd.list[k])).map(k => `${bd.list[k]}x ${C[k].set} ${C[k].n}`).join('\n');
  try { await navigator.clipboard.writeText(txt); note('bmsg', 'คัดลอกรายการเด็คแล้ว', 'ok'); } catch (e) { note('bmsg', 'คัดลอกไม่ได้ในเบราว์เซอร์นี้', 'bad'); }
});

/* อัตราชนะ: seed ชุดเดียวกับ scripts/d_stats.js (200 เกมเล่นก่อน + 200 เกมเล่นหลัง) ผลจึงตรงกับไฟล์ */
const winRate = (a, b) => [true, false].map(f => { let w = 0; for (let i = 0; i < 200; i++) { const g = W.SIMD.simulate(1000 + i * 7919 + (f ? 0 : 50021), f, a, b, undefined, true); if (g.result === 'win' || g.result === 'oppdeckout') w++; } return Math.round(w / 2); });
const OPP_IDS = () => [...W.D_OPP.map(d => d.id), ...W.D_DECKS.map(d => d.id)];
function withDraft(fn) {
  const d = DK(), keep = { ride: d.ride, list: d.list };
  d.ride = bd.ride.slice(); d.list = Object.entries(bd.list).filter(x => x[1] > 0);
  try { return fn(); } finally { d.ride = keep.ride; d.list = keep.list; }
}
$('btest').addEventListener('click', () => {
  if (!checks().ok) { note('bmsg', 'เด็คยังไม่ถูกกติกา (ดูรายการที่มี ✗) แก้ก่อนแล้วค่อยทดสอบ', 'bad'); return; }
  $('bres').innerHTML = '<p class="mute">กำลังจำลอง…</p>';
  setTimeout(() => {
    const rows = withDraft(() => OPP_IDS().map(o => [o, winRate(bid, o)]));
    const nm = id => esc([...W.D_OPP, ...W.D_DECKS].find(d => d.id === id).name);
    $('bres').innerHTML = `<table><tr><th>คู่แข่ง</th><th>เล่นก่อน</th><th>เล่นหลัง</th><th>เด็คที่บันทึกไว้</th></tr>${rows.map(([o, r]) => { const s = W.SIM_STATS[bid + '|' + o]; return `<tr><td>${nm(o)}</td><td>${r[0]}%</td><td>${r[1]}%</td><td class="mute">${s ? `${s[0]}% / ${s[1]}%` : '—'}</td></tr>`; }).join('')}</table><p class="mute">ผลนี้ยังไม่ได้บันทึก กดยืนยันบันทึกเด็คถ้าจะใช้เด็คนี้</p>`;
  }, 30);
});
$('bsave').addEventListener('click', () => {
  if (!checks().ok) { note('bmsg', 'บันทึกไม่ได้: เด็คยังไม่ถูกกติกา (ดูรายการที่มี ✗)', 'bad'); return; }
  note('bmsg', 'กำลังบันทึกและคำนวณอัตราชนะใหม่…');
  setTimeout(() => {
    const d = DK(), saved = ls('gd-decks') || {}, stats = ls('gd-stats') || {};
    d.ride = bd.ride.slice(); d.list = Object.entries(bd.list).filter(x => x[1] > 0);
    if (norm(fromDeck(d)) === norm(fromDeck(d.file))) delete saved[bid]; else saved[bid] = { ride: d.ride, list: d.list };
    for (const o of OPP_IDS()) stats[bid + '|' + o] = winRate(bid, o);
    for (const m of W.D_DECKS) if (m.id !== bid) stats[m.id + '|' + bid] = winRate(m.id, bid);
    lsSet('gd-decks', saved); lsSet('gd-stats', stats);
    try { sessionStorage.setItem('gd-msg', `บันทึก "${d.name}" แล้ว อัตราชนะคำนวณใหม่แล้ว`); sessionStorage.setItem('gd-bid', bid); } catch (e) {}
    bd = fromDeck(d); location.hash = '#build'; location.reload();
  }, 30);
});

/* ---------- สลับหน้า (หน้าแรก / เด็คของฉัน / การ์ดที่มี / จัดเด็ค) ---------- */
const VIEW = { '#decks': 'decks', '#coll': 'coll', '#build': 'build' };
let lastView = null;
function route() {
  const h = location.hash || '#', v = VIEW[h] || 'home';
  if (lastView === 'coll' && v !== 'coll' && cDirty()) collRevert('ยังไม่ได้กดยืนยัน กลับไปใช้ค่าที่บันทึกไว้รอบที่แล้ว');
  if (lastView === 'build' && v !== 'build' && bDirty()) { bd = fromDeck(DK()); renderBuild(); note('bmsg', 'ยังไม่ได้กดยืนยัน กลับไปใช้เด็คที่บันทึกไว้รอบที่แล้ว'); }
  lastView = v;
  document.querySelectorAll('[data-view]').forEach(el => { el.hidden = el.dataset.view !== v; });
  document.querySelectorAll('.top a[data-nav]').forEach(a => a.classList.toggle('on', a.getAttribute('href') === h || (v !== 'home' && a.dataset.nav === v)));
  if (v === 'home' && h.length > 1) { const el = document.querySelector(h); if (el) requestAnimationFrame(() => el.scrollIntoView()); }
  else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.addEventListener('click', e => { const a = e.target.closest('[data-edit]'); if (!a) return; e.preventDefault(); W.dEdit(a.dataset.edit); }, true);
W.dEdit = id => { if (id !== bid) loadDeck(id); location.hash = '#build'; };
window.addEventListener('beforeunload', e => { if (cDirty() || bDirty()) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- เริ่ม ---------- */
let msg = '';
try { msg = sessionStorage.getItem('gd-msg') || ''; const b = sessionStorage.getItem('gd-bid'); if (b) bid = b; sessionStorage.removeItem('gd-msg'); sessionStorage.removeItem('gd-bid'); } catch (e) {}
if (!W.D_DECKS.some(d => d.id === bid)) bid = 'dA';
bd = fromDeck(DK()); renderBuild(); if (msg) note('bmsg', msg, 'ok');
renderColl(); setCounts();
route();
}
