/* Hamsterøya — ren simuleringsmotor for evolusjon (8. trinn, NAT01-05)
 * Fungerer både i nettleser (window.HamsterSim) og i Node (module.exports).
 * Ingen DOM-avhengigheter, deterministisk Mulberry32 PRNG, TypedArrays + 2-byte snapshots.
 */
(function (root) {
  'use strict';

  var W = 32, H = 22, N = W * H;

  var BIOME = { SEA: 0, GRASS: 1, FOREST: 2, MOUNTAIN: 3, SAND: 4, RIVER: 5 };
  var BIOME_NAMES = ['Hav', 'Gresslette', 'Tett skog', 'Fjell', 'Sandstrand', 'Elv'];

  var TRAIT = {
    CLIMB: 1 << 0, // 1: Klatrepoter
    FUR:   1 << 1, // 2: Tykk pels
    DIG:   1 << 2, // 4: Graveklør
    WATER: 1 << 3, // 8: Vannsparer
    CAMO:  1 << 4, // 16: Kamuflasjepels (nøytral i fase 3, sterk i fase 4)
    BLIND: 1 << 5  // 32: Dårlig syn (dårlig overalt)
  };
  var TRAIT_LIST = [
    { bit: TRAIT.CLIMB, idx: 0, key: 'climb', name: 'Klatrepoter', color: '#16a34a', desc: 'Får tak i nøtter og bær i skogen, men koster litt energi på slette.' },
    { bit: TRAIT.FUR,   idx: 1, key: 'fur',   name: 'Tykk pels',   color: '#2563eb', desc: 'Beskytter mot kulde i fjellet, men overopphetes på varm sandstrand.' },
    { bit: TRAIT.DIG,   idx: 2, key: 'dig',   name: 'Graveklør',   color: '#9333ea', desc: 'Graver huler på slette/sand (skjul mot rovfugl og varme), ubrukelig i steinur.' },
    { bit: TRAIT.WATER, idx: 3, key: 'water', name: 'Vannsparer',  color: '#d97706', desc: 'Tåler tørre områder som sandstrand godt.' },
    { bit: TRAIT.CAMO,  idx: 4, key: 'camo',  name: 'Kamuflasje',  color: '#0d9488', desc: 'Spraglete pels: nøytral uten rovdyr, men gir super beskyttelse mot rovfugl.' },
    { bit: TRAIT.BLIND, idx: 5, key: 'blind', name: 'Dårlig syn',  color: '#dc2626', desc: 'Ugunstig mutasjon: finner mindre mat og ser rovfugler for sent.' }
  ];

  // Deterministisk PRNG (Mulberry32)
  function createRng(seed) {
    var s = (seed >>> 0) || 1;
    function next() {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    next.getState = function () { return s; };
    next.setState = function (v) { s = (v >>> 0) || 1; };
    return next;
  }

  // URL-koding av 32×22 øykart (RLE + 3-bit fallback + versjonsbyte + sjekksum)
  function b64u(arr) {
    var bin = '';
    for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    var enc = typeof btoa === 'function' ? btoa(bin) : Buffer.from(arr).toString('base64');
    return enc.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64u(str) {
    var s = str.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    if (typeof atob === 'function') {
      var bin = atob(s), out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(s, 'base64'));
  }
  function chk(a, len) {
    var c = 0;
    for (var i = 0; i < len; i++) c = (c * 31 + a[i]) & 255;
    return c;
  }
  function encodeIsland(cells) {
    var rle = [];
    for (var i = 0; i < N;) {
      var v = cells[i] & 7, n = 1;
      while (i + n < N && (cells[i + n] & 7) === v && n < 32) n++;
      rle.push((v << 5) | (n - 1));
      i += n;
    }
    var mode = 0, body = rle;
    if (rle.length > (N * 3) / 8) {
      mode = 1; body = [];
      var acc = 0, bits = 0;
      for (var j = 0; j < N; j++) {
        acc = (acc << 3) | (cells[j] & 7); bits += 3;
        while (bits >= 8) { bits -= 8; body.push((acc >> bits) & 255); }
        acc &= (1 << bits) - 1;
      }
      if (bits) body.push((acc << (8 - bits)) & 255);
    }
    var out = new Uint8Array(body.length + 2);
    out[0] = (1 << 4) | mode;
    for (var k = 0; k < body.length; k++) out[k + 1] = body[k];
    out[out.length - 1] = chk(out, out.length - 1);
    return b64u(out);
  }
  function decodeIsland(code) {
    if (!code || typeof code !== 'string') return null;
    var b;
    try { b = unb64u(code); } catch (e) { return null; }
    if (b.length < 3 || chk(b, b.length - 1) !== b[b.length - 1] || (b[0] >> 4) !== 1) return null;
    var cells = new Uint8Array(N), k = 0, mode = b[0] & 15;
    if (mode === 0) {
      for (var i = 1; i < b.length - 1; i++) {
        var v = b[i] >> 5, n = (b[i] & 31) + 1;
        if (v > 5 || k + n > N) return null;
        cells.fill(v, k, k + n); k += n;
      }
    } else if (mode === 1) {
      var acc = 0, bits = 0;
      for (var j = 1; j < b.length - 1 && k < N; j++) {
        acc = (acc << 8) | b[j]; bits += 8;
        while (bits >= 3 && k < N) {
          bits -= 3;
          var val = (acc >> bits) & 7;
          if (val > 5) return null;
          cells[k++] = val;
        }
        acc &= (1 << bits) - 1;
      }
    } else return null;
    return k === N ? cells : null;
  }

  // Standardøyer (presets) for rask start og balansetest
  function createIslandPreset(name) {
    var g = new Uint8Array(N);
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var nx = (x - W / 2 + 0.5) / (W * 0.43);
        var ny = (y - H / 2 + 0.5) / (H * 0.42);
        var wobble = 0.08 * Math.sin(x * 0.55 + y * 0.3) + 0.06 * Math.cos(y * 0.7 - x * 0.25);
        var d = nx * nx + ny * ny + wobble;
        if (d > 1.0) { g[y * W + x] = BIOME.SEA; continue; }
        var b = BIOME.GRASS;
        if (name === 'skogoy') {
          if (d > 0.76) b = BIOME.SAND;
          else if (nx > 0.35 && ny < 0.05) b = BIOME.MOUNTAIN;
          else if (Math.abs(nx + 0.15 * Math.sin(y * 0.4)) < 0.08) b = BIOME.RIVER;
          else if (nx < 0.45) b = BIOME.FOREST;
          else b = BIOME.GRASS;
        } else if (name === 'fjelloy') {
          if (d > 0.80) b = BIOME.SAND;
          else if (Math.abs(ny - 0.15) < 0.09 && nx > -0.4) b = BIOME.RIVER;
          else if (ny < 0.25) b = BIOME.MOUNTAIN;
          else if (nx < 0) b = BIOME.FOREST;
          else b = BIOME.GRASS;
        } else if (name === 'sandoy') {
          if (Math.abs(nx - 0.1) < 0.08 && ny > -0.5 && ny < 0.5) b = BIOME.RIVER;
          else if (nx < -0.25 && ny < 0.1) b = BIOME.MOUNTAIN;
          else if (nx > 0.25 && ny < -0.1) b = BIOME.GRASS;
          else b = BIOME.SAND;
        } else {
          // blandet (standard Stillehavsøy)
          if (d > 0.78 && ny > 0.0) b = BIOME.SAND;
          else if (Math.abs(nx - 0.05 + 0.12 * Math.sin(y * 0.45)) < 0.075 && ny > -0.6) b = BIOME.RIVER;
          else if (ny < -0.18 && nx < 0.25) b = BIOME.MOUNTAIN;
          else if (nx < 0.0) b = BIOME.FOREST;
          else if (ny > 0.22) b = BIOME.SAND;
          else b = BIOME.GRASS;
        }
        g[y * W + x] = b;
      }
    }
    return g;
  }

  // Prosedyregenerert tilfeldig Stillehavsøy (støtter valgfritt tema: 'blandet', 'skogoy', 'fjelloy', 'sandoy')
  function createRandomIsland(seed, theme) {
    var baseSeed = (seed != null ? seed : Math.floor(Math.random() * 100000)) >>> 0;
    for (var attempt = 0; attempt < 20; attempt++) {
      var rng = createRng(baseSeed + attempt * 997);
      var g = new Uint8Array(N);
      var elev = new Float32Array(N);
      var cx = W * (0.44 + rng() * 0.12), cy = H * (0.44 + rng() * 0.12);
      var rx = W * (0.34 + rng() * 0.10), ry = H * (0.34 + rng() * 0.10);
      var rot = rng() * Math.PI * 2, cosR = Math.cos(rot), sinR = Math.sin(rot);
      var p1 = rng() * 6.28, p2 = rng() * 6.28, p3 = rng() * 6.28, p4 = rng() * 6.28;
      var a1 = 0.12 + rng() * 0.14, a2 = 0.08 + rng() * 0.12;
      var f1 = 2 + ((rng() * 3) | 0), f2 = 3 + ((rng() * 3) | 0);
      var mthX = cx + (rng() - 0.5) * rx * 1.1, mthY = cy + (rng() - 0.5) * ry * 1.1;
      var forX = cx + (rng() - 0.5) * rx * 1.2, forY = cy + (rng() - 0.5) * ry * 1.2;
      var sndX = cx + (rng() - 0.5) * rx * 1.3, sndY = cy + (rng() - 0.5) * ry * 1.3;
      var mthThresh = theme === 'fjelloy' ? (0.14 + rng() * 0.12) : (theme === 'skogoy' || theme === 'sandoy' ? 0.62 + rng() * 0.16 : 0.42 + rng() * 0.20);
      var dryBias = theme === 'skogoy' ? (0.34 + rng() * 0.18) : (theme === 'sandoy' ? (-0.42 - rng() * 0.18) : (rng() - 0.5) * 0.30);
      var bestPeak = -1, bestElev = -9;

      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var idx = y * W + x;
          if (x === 0 || y === 0 || x === W - 1 || y === H - 1) { g[idx] = BIOME.SEA; continue; }
          var dx = x - cx, dy = y - cy;
          var u = (dx * cosR - dy * sinR) / rx;
          var v = (dx * sinR + dy * cosR) / ry;
          var ang = Math.atan2(v, u);
          var coast = 1.0 + a1 * Math.sin(f1 * ang + p1) + a2 * Math.cos(f2 * ang + p2);
          var dist = Math.sqrt(u * u + v * v) / coast;
          if (dist > 1.0) { g[idx] = BIOME.SEA; continue; }

          var dm = Math.hypot((x - mthX) / rx, (y - mthY) / ry);
          var df = Math.hypot((x - forX) / rx, (y - forY) / ry);
          var ds = Math.hypot((x - sndX) / rx, (y - sndY) / ry);
          var n1 = 0.18 * Math.sin(x * 0.45 + p3) * Math.cos(y * 0.45 + p4);
          var e = (1.0 - dist) * 0.7 + Math.max(0, 1.0 - dm * 1.1) * 0.8 + n1;
          elev[idx] = e;
          if (e > bestElev && dist < 0.72) { bestElev = e; bestPeak = idx; }

          var moist = Math.max(0, 1.0 - df * 0.95) - Math.max(0, 1.0 - ds * 0.95) + dryBias + n1;
          if (e > mthThresh + 0.35) g[idx] = BIOME.MOUNTAIN;
          else if (dist > 0.79 && moist < 0.15) g[idx] = BIOME.SAND;
          else if (moist < -0.22) g[idx] = BIOME.SAND;
          else if (moist > 0.18) g[idx] = BIOME.FOREST;
          else g[idx] = BIOME.GRASS;
        }
      }

      // Slyngende elv fra høyeste punkt ned mot havet
      if (bestPeak >= 0) {
        var rxp = bestPeak % W, ryp = (bestPeak / W) | 0;
        var visited = new Uint8Array(N);
        for (var step = 0; step < 45; step++) {
          var ridx = ryp * W + rxp;
          if (g[ridx] === BIOME.SEA) break;
          if (step > 0) g[ridx] = BIOME.RIVER;
          visited[ridx] = 1;
          var bestN = -1, bestScore = 999;
          var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
          for (var d2 = 0; d2 < 4; d2++) {
            var nx2 = rxp + dirs[d2][0], ny2 = ryp + dirs[d2][1];
            if (nx2 < 0 || nx2 >= W || ny2 < 0 || ny2 >= H) continue;
            var ni2 = ny2 * W + nx2;
            if (visited[ni2]) continue;
            var sc = (g[ni2] === BIOME.SEA ? -5 : elev[ni2]) + (rng() - 0.5) * 0.12;
            if (sc < bestScore) { bestScore = sc; bestN = ni2; }
          }
          if (bestN < 0) break;
          rxp = bestN % W; ryp = (bestN / W) | 0;
        }
      }

      var vld = validateIsland(g);
      if (!vld.ok) continue;
      if (theme === 'skogoy' && vld.counts[BIOME.FOREST] / vld.land < 0.42) continue;
      if (theme === 'fjelloy' && vld.counts[BIOME.MOUNTAIN] / vld.land < 0.38) continue;
      if (theme === 'sandoy' && vld.counts[BIOME.SAND] / vld.land < 0.42) continue;
      return g;
    }
    return createIslandPreset(theme || 'blandet');
  }

  function validateIsland(grid) {
    var counts = [0, 0, 0, 0, 0, 0], land = 0;
    for (var i = 0; i < N; i++) {
      var b = grid[i];
      counts[b]++;
      if (b !== BIOME.SEA) land++;
    }
    var distinct = 0;
    for (var k = 1; k <= 5; k++) if (counts[k] >= 6) distinct++;
    var tough = counts[BIOME.FOREST] + counts[BIOME.MOUNTAIN] + counts[BIOME.SAND];
    var toughPct = land ? (tough / land) : 0;
    var msgs = [];
    if (land < 120) msgs.push('Øya er for liten (tegn mer land).');
    if (distinct < 3) msgs.push('Tegn minst 3 ulike landområder (biomer).');
    if (toughPct < 0.30) msgs.push('Minst 30 % av øya må være krevende terreng (skog, fjell eller sand) for å unngå «paradisøy».');
    return { ok: msgs.length === 0, land: land, counts: counts, toughPct: toughPct, messages: msgs };
  }

  function computeNearRiver(grid) {
    var near = new Uint8Array(N);
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        if (grid[y * W + x] !== BIOME.RIVER) continue;
        for (var dy = -2; dy <= 2; dy++) {
          for (var dx = -2; dx <= 2; dx++) {
            var nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H) near[ny * W + nx] = 1;
          }
        }
      }
    }
    return near;
  }

  // Tell antall aktive kostnadsbærende egenskaper (ekskl. CAMO som er nøytral og BLIND)
  function traitCost(tr) {
    var k = ((tr & TRAIT.CLIMB) ? 1 : 0) + ((tr & TRAIT.FUR) ? 1 : 0) +
            ((tr & TRAIT.DIG) ? 1 : 0) + ((tr & TRAIT.WATER) ? 1 : 0);
    if (k === 0) return 0;
    var extra = k > 2 ? (k - 2) * (k - 2) * 0.28 : 0;
    return 0.24 * k + extra;
  }

  // Biom-tabeller
  // Base-mat per rute per år (hvor mye energi hele ruta gir)
  var BASE_FOOD = [0, 8.2, 3.6, 5.0, 4.4, 6.8];
  // Predasjons-eksponering per biom i Fase 4
  var PRED_BASE = [0, 1.0, 0.13, 0.45, 0.90, 0.55];

  var MAX_POP = 4500;

  function makeState(grid, seed, opts) {
    opts = opts || {};
    var rng = createRng(seed);
    var landTiles = [];
    var byBiome = [[], [], [], [], [], []];
    for (var i = 0; i < N; i++) {
      if (grid[i] !== BIOME.SEA) {
        landTiles.push(i);
        byBiome[grid[i]].push(i);
      }
    }
    var st = {
      grid: new Uint8Array(grid),
      nearRiver: computeNearRiver(grid),
      rng: rng,
      year: 0,
      count: 0,
      raptors: 0,
      tile: new Uint16Array(MAX_POP),
      traits: new Uint8Array(MAX_POP),
      age: new Uint8Array(MAX_POP),
      energy: new Float32Array(MAX_POP)
    };
    var startPop = opts.startPop || 1000;
    if (!landTiles.length) return st;

    // Sett ut startpopulasjon jevnt på landruter
    for (var p = 0; p < startPop && p < MAX_POP; p++) {
      st.tile[p] = landTiles[(rng() * landTiles.length) | 0];
      st.traits[p] = 0;
      st.age[p] = (rng() * 3) | 0; // 0..2 år
      st.energy[p] = 10.0;
    }
    st.count = Math.min(startPop, MAX_POP);

    // Fase 3: stratifisert utsetting av mutanter (standard 1 % per egenskap = 10 bærere hver)
    if (opts.phase === 3) {
      var perTrait = opts.perTraitCount != null ? opts.perTraitCount : Math.max(1, Math.round(startPop * (opts.traitPct != null ? opts.traitPct : 0.01)));
      var activeBiomes = [];
      for (var b = 1; b <= 5; b++) if (byBiome[b].length) activeBiomes.push(b);
      var cursor = 0;
      for (var t = 0; t < TRAIT_LIST.length; t++) {
        var bit = TRAIT_LIST[t].bit;
        if (bit === TRAIT.CAMO) continue; // Pelsfarge-variasjon (kamuflasje) spres uavhengig under
        if (opts.enabledTraits && !(opts.enabledTraits & bit)) continue;
        for (var c = 0; c < perTrait && cursor < st.count; c++) {
          var bm = activeBiomes[c % activeBiomes.length];
          var pool = byBiome[bm];
          st.tile[cursor] = pool[(rng() * pool.length) | 0];
          st.traits[cursor] = bit;
          cursor++;
        }
      }
      // Naturlig pelsfarge-variasjon (kamuflasje) finnes uavhengig hos en liten andel (~4 % ved 1 % standard)
      if (!opts.enabledTraits || (opts.enabledTraits & TRAIT.CAMO)) {
        var camoCount = Math.max(perTrait, Math.round(perTrait * 4));
        for (var cc = 0; cc < camoCount && cc < st.count; cc++) {
          var pick = (rng() * st.count) | 0;
          st.traits[pick] |= TRAIT.CAMO;
        }
      }
    }
    return st;
  }

  function cloneState(st) {
    var rng = createRng(1);
    rng.setState(st.rng.getState());
    return {
      grid: new Uint8Array(st.grid),
      nearRiver: new Uint8Array(st.nearRiver),
      rng: rng,
      year: st.year,
      count: st.count,
      raptors: st.raptors || 0,
      tile: new Uint16Array(st.tile),
      traits: new Uint8Array(st.traits),
      age: new Uint8Array(st.age),
      energy: new Float32Array(st.energy)
    };
  }

  // Hjelper for Variant B: injiser f.eks. 1 % tilfeldige forsvars-egenskaper i eksisterende bestand
  function injectDefenseVariation(st, pct) {
    var rng = st.rng;
    var n = Math.max(2, Math.round(st.count * (pct || 0.01)));
    var bits = [TRAIT.CAMO, TRAIT.DIG];
    for (var b = 0; b < bits.length; b++) {
      for (var k = 0; k < n && k < st.count; k++) {
        var idx = (rng() * st.count) | 0;
        st.traits[idx] |= bits[b];
      }
    }
  }

  function collectStats(st, births, deaths) {
    var traitCounts = [0, 0, 0, 0, 0, 0];
    var biomeCounts = [0, 0, 0, 0, 0, 0];
    var biomeTraits = [
      [0,0,0,0,0,0], [0,0,0,0,0,0], [0,0,0,0,0,0],
      [0,0,0,0,0,0], [0,0,0,0,0,0], [0,0,0,0,0,0]
    ];
    var combos = 0;
    for (var i = 0; i < st.count; i++) {
      var tr = st.traits[i];
      var bm = st.grid[st.tile[i]];
      biomeCounts[bm]++;
      var active = 0;
      for (var t = 0; t < 6; t++) {
        if (tr & (1 << t)) {
          traitCounts[t]++;
          biomeTraits[bm][t]++;
          if (t !== 5) active++;
        }
      }
      if (active >= 2) combos++;
    }
    var snap = new Uint16Array(st.count);
    for (var s = 0; s < st.count; s++) {
      snap[s] = ((st.traits[s] & 63) << 10) | (st.tile[s] & 1023);
    }
    return {
      year: st.year,
      total: st.count,
      raptors: Math.round(st.raptors || 0),
      births: births,
      deaths: deaths,
      traitCounts: traitCounts,
      biomeCounts: biomeCounts,
      biomeTraits: biomeTraits,
      combos: combos,
      snap: snap
    };
  }

  // Precomputede naboer per rute (uten hav)
  function buildNeighbors(grid) {
    var nb = new Array(N);
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var idx = y * W + x, list = [];
        for (var dy = -1; dy <= 1; dy++) {
          for (var dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            var nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H && grid[ny * W + nx] !== BIOME.SEA) {
              list.push(ny * W + nx);
            }
          }
        }
        nb[idx] = list;
      }
    }
    return nb;
  }

  function stepYear(st, nb, opts) {
    var rng = st.rng;
    var grid = st.grid;
    var nearRiver = st.nearRiver;
    var raptors = !!opts.raptors;
    var raptorYear = opts.raptorYear || 0;
    var mutationRate = opts.mutationRate || 0;
    var deaths = { hunger: 0, cold: 0, thirst: 0, predator: 0, oldAge: 0 };
    var births = 0;

    function killAt(i, cause) {
      deaths[cause]++;
      st.count--;
      if (i < st.count) {
        st.tile[i] = st.tile[st.count];
        st.traits[i] = st.traits[st.count];
        st.age[i] = st.age[st.count];
        st.energy[i] = st.energy[st.count];
      }
    }

    // 1. Tilfeldig spredning (aldri målrettet mot «beste» biom)
    for (var i = 0; i < st.count; i++) {
      if (rng() < 0.65) {
        var list = nb[st.tile[i]];
        if (list.length) st.tile[i] = list[(rng() * list.length) | 0];
      }
    }

    // 2. Miljøbelastning (kulde, tørke/varme, basalforbruk og egenskapskostnad)
    for (var i2 = st.count - 1; i2 >= 0; i2--) {
      var ti = st.tile[i2], bm = grid[ti], tr = st.traits[i2];
      var basal = 3.05 + traitCost(tr);
      var cold = 0, thirst = 0;
      if (bm === BIOME.MOUNTAIN) {
        cold = (tr & TRAIT.FUR) ? 0.15 : 2.95;
      } else if (bm === BIOME.SAND) {
        var baseDry = nearRiver[ti] ? 0.55 : 2.75;
        thirst = (tr & TRAIT.WATER) ? baseDry * 0.12 : baseDry;
        if (tr & TRAIT.DIG) thirst = Math.max(0.2, thirst - 0.65);
        if (tr & TRAIT.FUR) thirst += 1.65; // overoppheting
      } else if (bm === BIOME.GRASS) {
        thirst = nearRiver[ti] ? 0 : 0.2;
        if (tr & TRAIT.FUR) thirst += 0.45;
      } else if (bm === BIOME.FOREST) {
        cold = 0.25;
      }
      st.energy[i2] -= (basal + cold + thirst);
      if (st.energy[i2] <= 0) {
        var cause = (cold >= thirst && cold > 0.8) ? 'cold' : (thirst > 0.8 ? 'thirst' : 'hunger');
        killAt(i2, cause);
      }
    }

    // 3. Rovfugl (dynamisk bestand: starter med 2 fugler som slår seg ned og vokser/synker med byttet)
    if (raptors && st.raptors > 0) {
      if (st.count > 0) {
        var vuln = new Float32Array(st.count);
        var totalW = 0;
        for (var r = 0; r < st.count; r++) {
          var bmr = grid[st.tile[r]], trr = st.traits[r];
          var v = PRED_BASE[bmr];
          // Synlighet: gyllenoransje er synlig, kamuflasje skjuler godt
          if (trr & TRAIT.CAMO) {
            v *= (bmr === BIOME.GRASS ? 0.38 : 0.22);
          } else if (bmr === BIOME.SAND) {
            v *= 0.85;
          }
          // Graveklør gir huler (ikke i fjell/steinrøys)
          if (trr & TRAIT.DIG) {
            if (bmr === BIOME.GRASS || bmr === BIOME.SAND) v *= 0.36;
            else if (bmr === BIOME.FOREST) v *= 0.72;
          }
          if (trr & TRAIT.BLIND) v *= 1.45;
          vuln[r] = v;
          totalW += v;
        }
        // Hver rovfugl fanger opp til ~18.5 hamstere/år ved rikelig synlig bytte (metningsbudsjett)
        var maxKills = st.raptors * 18.5;
        var killBudget = maxKills * (totalW / (totalW + 75));
        for (var r2 = st.count - 1; r2 >= 0; r2--) {
          var pKill = totalW > 0 ? Math.min(0.75, (vuln[r2] / totalW) * killBudget) : 0;
          if (rng() < pKill) killAt(r2, 'predator');
        }
        // Rovfuglbestandens vekst/nedgang med 1 års forsinkelse (unger vokser opp året etter godt matår)
        var foodPerBird = deaths.predator / Math.max(1, st.raptors);
        var laggedFood = st.prevFoodPerBird != null ? st.prevFoodPerBird : foodPerBird;
        st.prevFoodPerBird = foodPerBird;
        var netRate = (laggedFood - 4.8) * 0.095;
        if (netRate > 0) {
          netRate = Math.min(0.48, netRate) * Math.max(0, 1 - st.raptors / 28);
        } else {
          netRate = Math.max(-0.28, netRate);
        }
        st.raptors = Math.max(0, st.raptors * (1 + netRate));
        if (st.raptors < 0.6) st.raptors = 0;
      } else {
        st.prevFoodPerBird = 0;
        st.raptors *= 0.58;
        if (st.raptors < 0.6) st.raptors = 0;
      }
    }

    // 4. Lokal matkonkurranse per rute (bæreevne)
    var weightSum = new Float32Array(N);
    var climbCount = new Uint16Array(N);
    var digCount = new Uint16Array(N);
    var waterCount = new Uint16Array(N);
    for (var f = 0; f < st.count; f++) {
      var tf = st.tile[f], trf = st.traits[f];
      weightSum[tf] += (trf & TRAIT.BLIND) ? 0.62 : 1.0;
      if (trf & TRAIT.CLIMB) climbCount[tf]++;
      if (trf & TRAIT.DIG) digCount[tf]++;
      if (trf & TRAIT.WATER) waterCount[tf]++;
    }
    for (var f2 = st.count - 1; f2 >= 0; f2--) {
      var tf2 = st.tile[f2], bmf = grid[tf2], trf2 = st.traits[f2];
      var base = BASE_FOOD[bmf] + (nearRiver[tf2] && bmf !== BIOME.RIVER ? 1.4 : 0);
      var myW = (trf2 & TRAIT.BLIND) ? 0.62 : 1.0;
      var food = (weightSum[tf2] > 0) ? (base * myW / weightSum[tf2]) : 0;
      // Ekstra nisjemat for spesialister
      if (bmf === BIOME.FOREST && (trf2 & TRAIT.CLIMB) && climbCount[tf2] > 0) {
        food += (5.2 / climbCount[tf2]) * myW;
      }
      if ((bmf === BIOME.GRASS || bmf === BIOME.SAND) && (trf2 & TRAIT.DIG) && digCount[tf2] > 0) {
        food += (1.9 / digCount[tf2]) * myW;
      }
      if (bmf === BIOME.SAND && (trf2 & TRAIT.WATER) && waterCount[tf2] > 0) {
        food += (2.4 / waterCount[tf2]) * myW;
      }
      // Klatrepoter litt tregere på helt åpen gresslette
      if (bmf === BIOME.GRASS && (trf2 & TRAIT.CLIMB)) food *= 0.88;
      st.energy[f2] = Math.min(16.0, st.energy[f2] + food);
      if (st.energy[f2] <= 0.5) killAt(f2, 'hunger');
    }

    // 5. Formering (lokal paring, 50/50 arv per bit, lav bakgrunnsmutasjon i fase 3)
    var tileFirst = new Int32Array(N).fill(-1);
    var nextInTile = new Int32Array(st.count);
    for (var m = 0; m < st.count; m++) {
      var tm = st.tile[m];
      nextInTile[m] = tileFirst[tm];
      tileFirst[tm] = m;
    }

    var origCount = st.count;
    var mutEvents = [];
    var artBit = opts.artificialTrait || 0;
    for (var a = 0; a < origCount; a++) {
      if (st.count >= MAX_POP - 3) break;
      if (st.age[a] < 1) continue;
      if (artBit) {
        var hasArt = !!(st.traits[a] & artBit);
        if (!hasArt && rng() > 0.14) continue;
        if (st.energy[a] < (hasArt ? 7.2 : 9.6)) continue;
      } else {
        if (st.energy[a] < 8.8) continue;
      }
      // Finn en partner i samme rute eller naborute
      var partner = -1;
      var cur = tileFirst[st.tile[a]];
      while (cur !== -1) {
        if (cur !== a && st.age[cur] >= 1) { partner = cur; break; }
        cur = nextInTile[cur];
      }
      if (partner === -1) {
        var nbs = nb[st.tile[a]];
        for (var ni = 0; ni < nbs.length && partner === -1; ni++) {
          var c2 = tileFirst[nbs[ni]];
          while (c2 !== -1) {
            if (st.age[c2] >= 1) { partner = c2; break; }
            c2 = nextInTile[c2];
          }
        }
      }
      if (partner === -1) continue;

      st.energy[a] -= 3.7;
      var litter = (artBit && (st.traits[a] & artBit)) ? 3 : (st.energy[a] >= 10.5 ? 2 : 1);
      var trA = st.traits[a], trB = st.traits[partner];
      for (var l = 0; l < litter && st.count < MAX_POP; l++) {
        var mask = (rng() * 64) | 0;
        var childTr = (trA & mask) | (trB & (~mask & 63));
        if (mutationRate > 0) {
          var allowedMask = opts.enabledTraits || 63;
          for (var bit = 0; bit < 6; bit++) {
            if (!(allowedMask & (1 << bit))) continue;
            if (rng() < mutationRate) {
              var wasOn = !!(childTr & (1 << bit));
              childTr ^= (1 << bit);
              if (!wasOn && mutEvents.length < 3) {
                mutEvents.push({ year: st.year + 1, traitIdx: bit, biome: grid[st.tile[a]] });
              }
            }
          }
        }
        var idx = st.count++;
        st.tile[idx] = st.tile[a];
        st.traits[idx] = childTr;
        st.age[idx] = 0;
        st.energy[idx] = 7.2;
        births++;
      }
    }

    // 6. Aldring og naturlig alderdom
    for (var g = st.count - 1; g >= 0; g--) {
      st.age[g]++;
      if (st.age[g] > 5 || (st.age[g] === 5 && rng() < 0.5)) {
        killAt(g, 'oldAge');
      }
    }

    st.year++;
    var stats = collectStats(st, births, deaths);
    stats.events = mutEvents;
    return stats;
  }

  function splitIslandGrid(grid) {
    var out = new Uint8Array(grid);
    var mid = (W / 2) | 0; // x = 15 og 16 blir hav (2 ruter bredt sund -> full isolasjon)
    for (var y = 0; y < H; y++) {
      out[y * W + mid - 1] = BIOME.SEA;
      out[y * W + mid] = BIOME.SEA;
    }
    return out;
  }

  function applyBottleneck(st, keepPct) {
    var keep = Math.max(4, Math.round(st.count * (keepPct != null ? keepPct : 0.10)));
    var rng = st.rng;
    while (st.count > keep) {
      var i = (rng() * st.count) | 0;
      st.count--;
      if (i < st.count) {
        st.tile[i] = st.tile[st.count];
        st.traits[i] = st.traits[st.count];
        st.age[i] = st.age[st.count];
        st.energy[i] = st.energy[st.count];
      }
    }
  }

  function runPhase(grid, opts) {
    opts = opts || {};
    var years = opts.years || 100;
    var st = opts.startState ? cloneState(opts.startState) : makeState(grid, opts.seed || 42, opts);
    if (opts.startState && opts.seed != null) st.rng = createRng(opts.seed);
    if (opts.splitIsland) {
      st.grid = splitIslandGrid(st.grid);
      st.nearRiver = computeNearRiver(st.grid);
      // Fjern hamstere som tilfeldigvis sto i det nye sundet
      for (var si = st.count - 1; si >= 0; si--) {
        if (st.grid[st.tile[si]] === BIOME.SEA) {
          st.count--;
          if (si < st.count) {
            st.tile[si] = st.tile[st.count]; st.traits[si] = st.traits[st.count];
            st.age[si] = st.age[st.count]; st.energy[si] = st.energy[st.count];
          }
        }
      }
    }
    if (opts.bottleneck) applyBottleneck(st, opts.bottleneckKeep != null ? opts.bottleneckKeep : 0.10);
    if (opts.injectDefense) injectDefenseVariation(st, opts.injectPct || 0.015);
    var nb = buildNeighbors(st.grid);
    var raptors = opts.phase === 4 && !opts.noRaptors;
    st.prevFoodPerBird = null;
    if (raptors) st.raptors = opts.startRaptors != null ? opts.startRaptors : 2;
    else st.raptors = 0;
    var initStats = collectStats(st, 0, { hunger: 0, cold: 0, thirst: 0, predator: 0, oldAge: 0 });
    initStats.events = [];
    var history = [initStats];
    var mutRate = opts.phase === 3 ? (opts.mutationRate != null ? opts.mutationRate : 0.001) : (opts.mutationRate || 0);
    var allEvents = [];
    for (var y = 0; y < years; y++) {
      var fr = stepYear(st, nb, { raptors: raptors, raptorYear: y, mutationRate: mutRate, artificialTrait: opts.artificialTrait || 0, enabledTraits: opts.enabledTraits || 0 });
      if (fr.events && fr.events.length) {
        for (var ei = 0; ei < fr.events.length; ei++) allEvents.push(fr.events[ei]);
      }
      history.push(fr);
      if (st.count === 0) {
        for (var rest = y + 1; rest < years; rest++) {
          st.year++;
          if (st.raptors > 0) {
            st.raptors *= 0.58;
            if (st.raptors < 0.6) st.raptors = 0;
          }
          var z = collectStats(st, 0, { hunger: 0, cold: 0, thirst: 0, predator: 0, oldAge: 0 });
          z.events = [];
          history.push(z);
        }
        break;
      }
    }
    return { history: history, endState: st, events: allEvents, grid: st.grid };
  }

  var api = {
    W: W, H: H, N: N,
    BIOME: BIOME, BIOME_NAMES: BIOME_NAMES,
    TRAIT: TRAIT, TRAIT_LIST: TRAIT_LIST,
    createRng: createRng,
    encodeIsland: encodeIsland,
    decodeIsland: decodeIsland,
    createIslandPreset: createIslandPreset,
    createRandomIsland: createRandomIsland,
    splitIslandGrid: splitIslandGrid,
    validateIsland: validateIsland,
    runPhase: runPhase
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HamsterSim = api;
})(typeof window !== 'undefined' ? window : globalThis);
