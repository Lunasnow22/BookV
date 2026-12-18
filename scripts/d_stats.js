/* คำนวณอัตราชนะภาค D: node scripts/d_stats.js [เกมต่อคู่=400]
   เขียนผลลง data/d_stats.js เป็น window.D_STATS {"เด็คเรา|คู่แข่ง": [%ชนะตอนเล่นก่อน, %ชนะตอนเล่นทีหลัง]} */
const fs = require('fs'), path = require('path');
globalThis.window = globalThis;
require('../data/d_cards.js');
const SIMD = require('../sim/engine_d.js');
const N = +process.argv[2] || 400;
const ids = [...window.D_DECKS, ...window.D_OPP].map(d => d.id);
const out = {}, extra = {};
for (const a of ids) for (const b of ids) {
  const r = [];
  let turns = 0, games = 0;
  for (const first of [true, false]) {
    let w = 0;
    for (let i = 0; i < N / 2; i++) { const g = SIMD.simulate(1000 + i * 7919 + (first ? 0 : 50021), first, a, b, undefined, true); if (g.result === 'win' || g.result === 'oppdeckout') w++; turns += g.turns; games++; }
    r.push(Math.round(w / (N / 2) * 100));
  }
  out[a + '|' + b] = r; extra[a + '|' + b] = +(turns / games).toFixed(1);
}
fs.writeFileSync(path.join(__dirname, '../data/d_stats.js'), '/* สร้างโดย scripts/d_stats.js (' + N + ' เกมต่อคู่) */\nwindow.D_STATS=' + JSON.stringify(out) + ';\nwindow.D_TURNS=' + JSON.stringify(extra) + ';\n');
for (const a of ids) console.log(a.padEnd(9), ids.map(b => (b + ':' + out[a + '|' + b].join('/')).padEnd(16)).join(''));
