{
const D = ISA.DEF;
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
let first = true, run = null, i = 0;
const LAY = [['A1', 'FL', 'VC', 'FR', 'A2'], ['', 'BL', 'BC', 'BR', '']];
const img = k => `img/${k}.jpg`;

function power(s, c) {
  const u = c === 'VC' ? s.vc : s.rc[c];
  if (!u) return 0;
  return D[u.k].p + (s.buff[c] || 0) + (s.accel.includes(c) ? 10000 : 0);
}

function render() {
  const st = run.steps[i], s = st.s;
  const cbUp = s.dmg.filter(x => !x.down).length;
  const pip = (n, f) => `<span class="pips">${Array.from({ length: n }, (_, k) => `<i class="${k < f ? 'f' : ''}"></i>`).join('')}</span>`;
  $('st').innerHTML = `<span>เทิร์น <b>${s.myTurn || '-'}</b></span><span>คู่แข่ง <b>G${s.oppG}</b></span><span>ดาเมจคู่แข่ง ${pip(6, s.oppDmg)} <b>${s.oppDmg}</b></span><span>มือคู่แข่ง <b>${s.opp.hand}</b></span><span>CB ใช้ได้ <b>${cbUp}</b></span><span>Soul <b>${s.soul.length}</b></span><span>เด็ค <b>${s.deck.length}</b></span><span>ดรอป <b>${s.drop.length}</b></span>`;
  $('fd').innerHTML = LAY.flat().map(c => {
    if (!c) return '<div class="cir blank"></div>';
    const u = c === 'VC' ? s.vc : s.rc[c];
    const off = (c === 'A1' || c === 'A2') && !s.accel.includes(c);
    const hl = st.hl.includes(c) ? ' hl' : '';
    if (!u) return `<div class="cir${off ? ' off' : ''}${hl}">${c}</div>`;
    const cr = 1 + (s.crit[c] || 0);
    return `<div class="cir${c === 'VC' ? ' vc' : ''}${hl}"><img src="${img(u.k)}" alt="${esc(D[u.k].n)}"><span class="lb">${c}</span><span class="pw">${power(s, c).toLocaleString()}${cr > 1 ? ' ★' + cr : ''}</span></div>`;
  }).join('');
  $('hh').textContent = `บนมือ (${s.hand.length} ใบ)`;
  $('hd').innerHTML = s.hand.map(c => `<img src="${img(c.k)}" alt="${esc(D[c.k].n)}" title="${esc(D[c.k].n)}">`).join('') || '<span class="mute">ไม่มี</span>';
  $('dh').textContent = `ดาเมจโซนของคุณ (${s.dmg.length}) · ใบที่มืดคือ CB ที่ใช้ไปแล้ว`;
  $('dz').innerHTML = s.dmg.map(x => x.down ? `<span class="dn"><img src="${img(x.c.k)}" alt=""><span>ใช้แล้ว</span></span>` : `<img src="${img(x.c.k)}" alt="${esc(D[x.c.k].n)}">`).join('') || '<span class="mute" style="color:#cfc6e6">ยังไม่มีดาเมจ</span>';
  $('cnt').textContent = `ขั้นที่ ${i + 1} / ${run.steps.length}`;
  $('tt').textContent = st.title;
  $('tx').textContent = st.text;
  $('wy').textContent = st.why ? 'ทำไม: ' + st.why : '';
  $('rng').value = i;
  $('prev').disabled = i === 0; $('next').disabled = i === run.steps.length - 1;
  document.querySelectorAll('#tl button').forEach((b, k) => b.classList.toggle('cur', k === i));
  const cur = document.querySelector('#tl button.cur');
  if (cur) { const tl = $('tl'); const top = cur.offsetTop - tl.offsetTop; if (top < tl.scrollTop || top > tl.scrollTop + tl.clientHeight - 40) tl.scrollTop = top - 60; }
}

function start() {
  const seed = Math.max(1, parseInt($('seed').value, 10) || 1);
  run = ISA.simulate(seed, first);
  i = 0;
  $('rng').max = run.steps.length - 1;
  $('tl').innerHTML = run.steps.map((s, k) => `<button type="button" data-k="${k}">${k + 1}. ${esc(s.title)}</button>`).join('');
  render();
}

$('gf').addEventListener('click', () => { first = true; $('gf').classList.add('on'); $('gs').classList.remove('on'); start(); });
$('gs').addEventListener('click', () => { first = false; $('gs').classList.add('on'); $('gf').classList.remove('on'); start(); });
$('new').addEventListener('click', () => { $('seed').value = 1 + Math.floor(Math.random() * 99999); start(); });
$('seed').addEventListener('change', start);
$('prev').addEventListener('click', () => { if (i > 0) { i--; render(); } });
$('next').addEventListener('click', () => { if (i < run.steps.length - 1) { i++; render(); } });
$('nturn').addEventListener('click', () => {
  const cur = run.steps[i].s.myTurn;
  let k = i + 1;
  while (k < run.steps.length - 1 && !(run.steps[k].s.myTurn > cur && /สแตนด์/.test(run.steps[k].title))) k++;
  i = k; render();
});
$('rng').addEventListener('input', e => { i = +e.target.value; render(); });
$('tl').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { i = +b.dataset.k; render(); } });
document.addEventListener('keydown', e => {
  if (e.target.matches('input')) return;
  if (e.key === 'ArrowRight') $('next').click();
  if (e.key === 'ArrowLeft') $('prev').click();
});
start();

// batch stats
setTimeout(() => {
  const N = 1000, out = [];
  for (const gf of [true, false]) {
    const h = {}; let w = 0, sum = 0, dk = 0, both = 0, fb = 0, cbu = 0, cbb = 0;
    for (let s = 1; s <= N; s++) {
      const r = ISA.simulate(s * 7919 + (gf ? 1 : 2), gf);
      if (r.result === 'win') { w++; sum += r.turns; h[r.turns] = (h[r.turns] || 0) + 1; }
      if (r.result === 'deckout') dk++;
      if (r.stats.firstBoth) { both++; fb += r.stats.firstBoth; }
      cbu += r.stats.cbUsed; cbb += r.stats.cbBack;
    }
    out.push({ gf, w, avg: sum / Math.max(1, w), dk, both, fb: fb / Math.max(1, both), h, cbr: cbb / Math.max(1, cbu) });
  }
  $('resn').textContent = `จำลองโหมดละ ${N} เกม กับคู่แข่งหุ่น (ดูสมมติฐานด้านล่าง)`;
  $('res').innerHTML = out.map(o => {
    const max = Math.max(...Object.values(o.h));
    const bars = Object.keys(o.h).map(Number).sort((a, b) => a - b).map(t => `<p><span>เทิร์น ${t}</span><span class="b" style="width:${(o.h[t] / max * 100).toFixed(0)}%"></span><span>${(o.h[t] / N * 100).toFixed(1)}%</span></p>`).join('');
    return `<div><span class="mute">${o.gf ? 'เล่นก่อน' : 'เล่นหลัง'}</span><b>ปิดเกมเฉลี่ยเทิร์น ${o.avg.toFixed(1)}</b>
      <span class="mute">ได้ทั้งสองผลจาก Isabelle ใน ${(o.both / N * 100).toFixed(0)}% ของเกม (เริ่มเฉลี่ยเทิร์น ${o.fb.toFixed(1)}) · CB ที่ใช้ได้คืนจาก Lemur ${(o.cbr * 100).toFixed(0)}% · แพ้เพราะการ์ดในเด็คหมด ${(o.dk / N * 100).toFixed(1)}%</span>
      <div class="bars">${bars}</div></div>`;
  }).join('');
}, 50);
}
