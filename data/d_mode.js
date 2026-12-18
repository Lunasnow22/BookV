/* โหมดภาค D: แปลงข้อมูลภาค D ให้อยู่ในรูปแบบเดียวกับภาค V
   แล้วหน้าเว็บ (app.js, sim/ui2.js, tier.js) ใช้ได้เหมือนเดิมทุกอย่าง
   ต้องโหลดหลัง data/d_cards.js, data/d_imgs.js, data/d_stats.js และก่อน app.js */
(function () {
  const W = window;
  W.D_MODE = true;
  W.DEFAULT_CLAN = 'Stoicheia';
  const ls = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

  /* ค่าที่ผู้ใช้กดยืนยันบันทึกไว้แล้ว (จำนวนการ์ดที่มี / เด็คที่แก้ / อัตราชนะที่คำนวณใหม่) */
  const savedOwn = ls('gd-own') || {};
  for (const [k, n] of Object.entries(savedOwn)) if (W.D_CARDS[k]) W.D_CARDS[k].ownSaved = n;
  const savedDecks = ls('gd-decks') || {};
  W.D_DECKS.forEach(d => { d.file = { ride: d.ride.slice(), list: d.list.map(x => x.slice()) }; const o = savedDecks[d.id]; if (o) { d.ride = o.ride; d.list = o.list; d.edited = true; } });
  W.D_OWN = k => { const c = W.D_CARDS[k]; return c.ownSaved != null ? c.ownSaved : c.own; };

  /* การ์ด: ทุกใบอยู่ใน CARDS (ไม่มีการ์ดฝั่งคู่แข่งแยก) */
  W.CARDS = {};
  for (const [k, c] of Object.entries(W.D_CARDS)) W.CARDS[k] = Object.assign({ clan: 'Stoicheia' }, c);
  W.OPP_CARDS = {};

  /* เด็ค: รวมไรด์เด็คเข้าไปในลิสต์ 50 ใบ (ภาค D ไรด์เด็คนับรวมใน 50) */
  const full = d => { const m = new Map(); for (const k of d.ride) m.set(k, (m.get(k) || 0) + 1); for (const [k, n] of d.list) m.set(k, (m.get(k) || 0) + n); return [...m.entries()]; };
  W.DECKS = W.D_DECKS.map(d => ({ id: d.id, name: d.name, clan: 'Stoicheia', vc: d.vc, ride: d.ride, list: full(d), use: d.use, style: d.style, diff: d.diff, plan: d.plan, good: d.good, bad: d.bad, group: d.group, edited: d.edited }));
  /* คู่แข่ง: เด็คสูตรทางการ 2 เด็ค + เด็คของเราเอง (ซ้อมกันเอง) */
  W.OPP_DECKS = [
    ...W.D_OPP.map(d => ({ id: d.id, clan: 'Stoicheia', name: d.name, vg: d.vc, starter: d.ride[0], ride: d.ride, list: full(d), style: d.note, meta: true, real: false, src: d.src, tip: d.tip })),
    ...W.D_DECKS.map(d => ({ id: d.id, clan: 'Stoicheia', name: d.name, vg: d.vc, starter: d.ride[0], ride: d.ride, list: full(d), style: d.style + ' (เด็คของคุณ)', own: true })),
  ];
  W.META_LABEL = 'สูตรทางการ (Bushiroad)';

  /* อัตราชนะ: ค่าจากไฟล์ + ค่าที่คำนวณใหม่หลังแก้เด็ค */
  W.SIM_STATS = Object.assign({}, W.D_STATS, ls('gd-stats') || {});

  /* รูป: รูปเต็มอยู่ img/d/ · sprite รูปย่อ img/d/s/ */
  W.IMG_EN = 'img/d/'; W.SPR_DIR = 'img/d/s/';
  W.IMGS = { en: Object.fromEntries(Object.keys(W.D_CARDS).map(k => [k, k + '.webp'])), th: {}, s: W.D_IMGS.s, sg: W.D_IMGS.sg };
  W.TIER = {};

  /* การใช้การ์ดร่วมกัน: เด็คหลักใช้พร้อมเด็คสลับได้ · เด็คสลับ 2 เด็คใช้การ์ดชุดเดียวกัน (จัดทีละเด็ค) */
  const cntOf = d => { const m = {}; for (const k of d.ride) if (k) m[k] = (m[k] || 0) + 1; for (const [k, n] of d.list) m[k] = (m[k] || 0) + n; return m; };
  const otherUse = id => {
    const me = W.D_DECKS.find(d => d.id === id), m = {};
    const others = W.D_DECKS.filter(d => d.id !== id && (me && me.group === 'main' ? d.group === 'swap' : d.group === 'main'));
    for (const d of others) for (const [k, n] of Object.entries(cntOf(d))) m[k] = Math.max(m[k] || 0, n);
    return m;
  };
  W.DU = { cntOf, otherUse };
  /* ส่วนเสริมในแท็บ "เด็คของฉัน": ไรด์เด็ค + การ์ดพอไหม */
  W.dDeckExtra = d => {
    const dd = W.D_DECKS.find(x => x.id === d.id); if (!dd) return '';
    const esc = v => String(v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const me = cntOf(dd), oth = otherUse(d.id);
    const lack = Object.keys(me).filter(k => me[k] + (oth[k] || 0) > W.D_OWN(k)).map(k => `${esc(W.D_CARDS[k].n.split(',').pop().trim())} ขาด ${me[k] + (oth[k] || 0) - W.D_OWN(k)}`);
    const ride = dd.ride.map((k, i) => `${i ? '<span class="arr" aria-hidden="true">→</span>' : ''}<span class="ri">${W.cardThumb(k)}G${i}</span>`).join('');
    return `<div class="dride"><b style="align-self:center">ไรด์เด็ค</b>${ride}<div class="own">${dd.group === 'main' ? 'เด็คหลัก' : 'เด็คสลับ'}${d.edited ? ' · <b>แก้เองแล้ว</b>' : ''}<br>${lack.length ? `<span class="bad">การ์ดไม่พอ (นับรวมเด็คที่ใช้พร้อมกัน): ${lack.join(', ')}</span>` : '<span class="ok">การ์ดที่มีพอ ใช้พร้อมเด็คอื่นได้</span>'}<br><a href="#build" data-edit="${d.id}">แก้เด็คนี้ในหน้าจัดเด็ค</a></div></div>`;
  };
  W.DEF_MY = 'dA'; W.DEF_OP = 'mMasques'; W.META_SHORT = 'สูตรทางการ';

  /* ตัวจำลอง: ใช้ engine ภาค D แต่เรียกผ่านชื่อเดียวกับภาค V */
  W.SIM3 = { simulate: (seed, first, my, op) => W.SIMD.simulate(seed, first, my, op) };
})();
