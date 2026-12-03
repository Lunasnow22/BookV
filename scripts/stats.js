// สร้าง data/sim_stats.js จากตัวจำลอง engine3 (รันด้วย Node ไม่ต้องใช้ AI)
// การใช้งาน: node scripts/stats.js [จำนวนเกมต่อโหมด] [รหัสเด็คของเรา เช่น d1 หรือว่างไว้=ทั้งหมด]
// ผลลัพธ์: window.SIM_STATS = { "เด็คเรา|เด็คคู่แข่ง": [เปอร์เซ็นต์ชนะเล่นก่อน, เปอร์เซ็นต์ชนะเล่นหลัง] }
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const GAMES = parseInt(process.argv[2] || '400', 10);
const ONLY = process.argv[3] || '';

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['data/cards.js', 'data/cards_more.js', 'data/lj_deck.js', 'data/opp_decks.js', 'sim/engine3.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
const SIM = ctx.SIM3;
const MY = ctx.DECKS;
const OP = ctx.OPP_DECKS;

/* d1 ปะทะ af ใช้ engine2 (ตัวจำลองละเอียด) ไม่ใช่ engine3 จึงคงค่าเดิมไว้ */
const KEEP = new Set(['d1|af']);
let old = {};
try {
  const txt = fs.readFileSync(path.join(ROOT, 'data', 'sim_stats.js'), 'utf8');
  old = JSON.parse(txt.slice(txt.indexOf('=') + 1).replace(/;\s*$/, ''));
} catch (e) { old = {}; }

const stats = {};
for (const m of MY) {
  if (ONLY && m.id !== ONLY) continue;
  for (const o of OP) {
    const key = m.id + '|' + o.id;
    if (KEEP.has(key) && old[key]) { stats[key] = old[key]; continue; }
    const pct = [];
    for (const goFirst of [true, false]) {
      let wins = 0;
      for (let i = 0; i < GAMES; i++) {
        const seed = i * 7919 + (goFirst ? 1 : 2);
        const r = SIM.simulate(seed, goFirst, m.id, o.id);
        if (r.result === 'win') wins++;
      }
      pct.push(Math.round((wins / GAMES) * 100));
    }
    stats[m.id + '|' + o.id] = pct;
  }
  process.stderr.write(`done ${m.id}\n`);
}

const out = '/* อัตราชนะจากตัวจำลอง ' + GAMES + ' เกมต่อโหมด [เล่นก่อน, เล่นหลัง] · สร้างด้วย node scripts/stats.js */\nwindow.SIM_STATS=' + JSON.stringify(stats) + ';\n';
if (ONLY) process.stdout.write(JSON.stringify(stats) + '\n');
else fs.writeFileSync(path.join(ROOT, 'data', 'sim_stats.js'), out, 'utf8');
