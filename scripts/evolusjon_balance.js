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
  const p4AEnd = [], p4ADefPct = [], p4BEnd = [];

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
    // Andel med kamuflasje eller graveklør ved slutten av fase 4A
    const defCnt = e4A.total ? Math.max(e4A.traitCounts[4], e4A.traitCounts[2]) : 0;
    p4ADefPct.push(e4A.total ? (defCnt / e4A.total) * 100 : 0);
    p4BEnd.push(e4B.total);
  }

  console.log(`=== ${p.name.toUpperCase()} (${RUNS} kjøringer) ===`);
  console.log(`  Fase 2 sluttbestand (median):        ${median(p2End)}`);
  console.log(`  Fase 3 sluttbestand (median):        ${median(p3End)}  (vs Fase 2)`);
  console.log(`  Fase 3 hjembiom-egenskap (median):   ${median(p3HomePct).toFixed(1)}%`);
  console.log(`  Fase 3 dårlig syn (median):          ${median(p3BlindPct).toFixed(2)}%`);
  console.log(`  Fase 3 komboer (median):             ${median(p3ComboPct).toFixed(1)}%`);
  console.log(`  Fase 4A overlevelse / sluttbestand:  ${p4AEnd.filter(x => x > 20).length}/${RUNS} (median ${median(p4AEnd)}, forsvar ${median(p4ADefPct).toFixed(0)}%)`);
  console.log(`  Fase 4B (uten forsvar) sluttbestand: ${median(p4BEnd)} (utryddet: ${p4BEnd.filter(x => x === 0).length}/${RUNS})\n`);
}
