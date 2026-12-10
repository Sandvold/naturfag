#!/usr/bin/env node
/* Automatisk balansetest (Monte Carlo) for Hamsterøya (assets/evolusjon_sim.js).
 * Kjør med: node scripts/evolusjon_balance.js
 */
const Sim = require('../assets/evolusjon_sim.js');

function median(arr) {
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] || 0;
}

// 1. Test URL encode/decode roundtrip
for (const preset of ['blandet', 'skogoy', 'fjelloy', 'sandoy']) {
  const g = Sim.createIslandPreset(preset);
  const code = Sim.encodeIsland(g);
  const dec = Sim.decodeIsland(code);
  if (!dec || dec.length !== g.length || !dec.every((v, i) => v === g[i])) {
    throw new Error('URL roundtrip feilet for ' + preset);
  }
  console.log(`URL-kode ${preset.padEnd(8)}: ${code.length} tegn (OK)`);
}
if (Sim.decodeIsland('ugyldig!!!') !== null) throw new Error('Ugyldig URL skal gi null');

// 2. Test determinisme (samme seed = identisk resultat)
const testMap = Sim.createIslandPreset('blandet');
const d1 = Sim.runPhase(testMap, { seed: 7, phase: 3, years: 30 });
const d2 = Sim.runPhase(testMap, { seed: 7, phase: 3, years: 30 });
if (d1.history[30].total !== d2.history[30].total || d1.history[30].combos !== d2.history[30].combos) {
  throw new Error('Determinisme feilet!');
}
console.log('Determinisme: OK\n');

// 3. Monte Carlo over 4 øyer × 30 seeds
const RUNS = 30;
const PRESETS = [
  { name: 'blandet', homeBiome: 2, homeTrait: 0 }, // skog -> klatrepoter
  { name: 'skogoy',  homeBiome: 2, homeTrait: 0 }, // skog -> klatrepoter
  { name: 'fjelloy', homeBiome: 3, homeTrait: 1 }, // fjell -> tykk pels
  { name: 'sandoy',  homeBiome: 4, homeTrait: 3 }, // sand -> vannsparer
];

for (const p of PRESETS) {
  const map = Sim.createIslandPreset(p.name);
  const p2End = [], p3End = [], p3HomePct = [], p3BlindPct = [], p3ComboPct = [];
  const p4AEnd = [], p4ADefPct = [], p4BEnd = [], p4RaptPeak = [], p4RaptEnd = [];

  for (let seed = 1; seed <= RUNS; seed++) {
    const r2 = Sim.runPhase(map, { seed, phase: 2, years: 100 });
    const r3 = Sim.runPhase(map, { seed, phase: 3, years: 100 });
    const r4A = Sim.runPhase(map, { seed, phase: 4, years: 100, startState: r3.endState });
    const r4B = Sim.runPhase(map, { seed, phase: 4, years: 100, startState: r2.endState });

    const e2 = r2.history[100], e3 = r3.history[100], e4A = r4A.history[100], e4B = r4B.history[100];
    p2End.push(e2.total);
    p3End.push(e3.total);
    const homeTot = e3.biomeCounts[p.homeBiome] || 1;
    p3HomePct.push((e3.biomeTraits[p.homeBiome][p.homeTrait] / homeTot) * 100);
    p3BlindPct.push(e3.total ? (e3.traitCounts[5] / e3.total) * 100 : 0);
    p3ComboPct.push(e3.total ? (e3.combos / e3.total) * 100 : 0);
    p4AEnd.push(e4A.total);
    p4RaptPeak.push(Math.max(...r4A.history.map(h => h.raptors || 0)));
    p4RaptEnd.push(e4A.raptors || 0);
    // Andel med kamuflasje eller graveklør ved slutten av fase 4A
    const defCnt = e4A.total ? Math.max(e4A.traitCounts[4], e4A.traitCounts[2]) : 0;
    p4ADefPct.push(e4A.total ? (defCnt / e4A.total) * 100 : 0);
    p4BEnd.push(e4B.total);
  }

  const m2 = median(p2End), m3 = median(p3End), mHome = median(p3HomePct), mBlind = median(p3BlindPct);
  const surv4A = p4AEnd.filter(x => x > 20).length;
  const extNoVar = p4BEnd.filter(x => x === 0).length;

  console.log(`=== ${p.name.toUpperCase()} (${RUNS} kjøringer) ===`);
  console.log(`  Fase 2 sluttbestand (median):        ${m2}`);
  console.log(`  Fase 3 sluttbestand (median):        ${m3}  (vs Fase 2)`);
  console.log(`  Fase 3 hjembiom-egenskap (median):   ${mHome.toFixed(1)}%`);
  console.log(`  Fase 3 dårlig syn (median):          ${mBlind.toFixed(2)}%`);
  console.log(`  Fase 3 komboer (median):             ${median(p3ComboPct).toFixed(1)}%`);
  console.log(`  Fase 4A overlevelse / sluttbestand:  ${surv4A}/${RUNS} (median ${median(p4AEnd)}, forsvar ${median(p4ADefPct).toFixed(0)}%)`);
  console.log(`  Fase 4A rovfugler (median):          start 2 -> topp ${median(p4RaptPeak)} -> slutt ${median(p4RaptEnd)}`);
  console.log(`  Fase 4 (uten variasjon fra F2):      median ${median(p4BEnd)} (utryddet: ${extNoVar}/${RUNS})\n`);

  if (m3 < m2 * 1.3) { console.error(`FEIL ${p.name}: Fase 3 (${m3}) ikke >= 1.3x Fase 2 (${m2})`); process.exitCode = 1; }
  if (mHome < 60) { console.error(`FEIL ${p.name}: Hjembiom-egenskap (${mHome.toFixed(1)}%) < 60%`); process.exitCode = 1; }
  if (mBlind > 1) { console.error(`FEIL ${p.name}: Dårlig syn (${mBlind.toFixed(2)}%) > 1%`); process.exitCode = 1; }
  if (p.name !== 'skogoy' && extNoVar < RUNS * 0.8) { console.error(`FEIL ${p.name}: Uten variasjon utryddet kun ${extNoVar}/${RUNS}`); process.exitCode = 1; }
}
if (!process.exitCode) console.log('ALLE BALANSETERSKLER OK');
