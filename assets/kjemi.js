// Kun for kjemi-siden: tankekart, atombygger, bindinger, detektiv, øvekort, quiz og øvingsoppgaver.
    // ---------- INTERACTIVE CHEMISTRY TOPIC MAP ----------
    const chemNodes = {
      atomer: {
        tag: 'Gren 1',
        pages: 'Side 2–4 i heftet',
        title: 'Atomer, molekyler og elektronskall',
        summary: 'Alt rundt oss er laget av bitte små atomer. Når flere atomer henger sammen, danner de et molekyl (som vannmolekylet H₂O: 2 H + 1 O).',
        ctaLabel: 'Prøv i Atombyggeren →',
        ctaTarget: 'atom-lab',
        subtopics: [
          {
            label: 'Inni atomet',
            facts: [
              'Proton (+) sitter i atomkjernen og bestemmer hvilket grunnstoff atomet er.',
              'Nøytron (0) sitter også i atomkjernen og har ingen ladning.',
              'Elektron (−) beveger seg i skall rundt kjernen. Et nøytralt atom har like mange protoner som elektroner.'
            ],
            remember: 'Huskeregel: Kjernen har protoner (+) og nøytroner (0). Elektronene (−) går i skall utenfor.'
          },
          {
            label: 'Elektronskall (2–8–8)',
            facts: [
              'Skall 1 har plass til maks 2 elektroner.',
              'Skall 2 har plass til maks 8 elektroner.',
              'Skall 3 har plass til 8 elektroner (for de 18 første grunnstoffene).',
              'Det ytterste skallet kalles ytterskallet. Eksempel: Natrium (11) har 2, 8, 1.'
            ],
            remember: 'Huskeregel: Fyll skallene innenfra og ut — 2 i første, 8 i andre, 8 i tredje.'
          }
        ]
      },
      periodesystemet: {
        tag: 'Gren 2',
        pages: 'Side 5–7 i heftet',
        title: 'Periodesystemet og oktettregelen',
        summary: 'Alle de rundt 118 grunnstoffene står ordnet etter atomnummer i periodesystemet.',
        ctaLabel: 'Utforsk grunnstoff 1–18 →',
        ctaTarget: 'atom-lab',
        subtopics: [
          {
            label: 'Ruter, rader og grupper',
            facts: [
              'Atomnummeret = antall protoner (og like mange elektroner i et nøytralt atom).',
              'Antall nøytroner = avrundet atommasse minus atomnummer (f.eks. Na: 23 − 11 = 12).',
              'Periode (rad bortover) forteller hvor mange elektronskall atomet har.',
              'Gruppe (kolonne nedover) forteller hvor mange elektroner som er i ytterskallet — derfor ligner stoffene på hverandre.'
            ],
            remember: 'Huskeregel: Metaller står til venstre og i midten; ikke-metaller står til høyre.'
          },
          {
            label: 'Oktettregelen og edelgasser',
            facts: [
              'Alle atomer vil ha fullt ytterskall: 8 elektroner ytterst (2 for hydrogen og helium).',
              'Edelgassene (gruppe 18: He, Ne, Ar) har allerede fullt ytterskall og reagerer nesten aldri.',
              'Andre atomer må samarbeide ved å dele, gi eller ta elektroner.'
            ],
            remember: 'Huskeregel: Neon (10) har elektronfordelingen 2, 8 — helt fornøyd og reagerer ikke.'
          }
        ]
      },
      bindinger: {
        tag: 'Gren 3',
        pages: 'Side 8–10 i heftet',
        title: 'Grunnstoff, forbindelse og bindinger',
        summary: 'Et grunnstoff har én type atom (Fe, O, Au). En kjemisk forbindelse har to eller flere typer atomer sammen (H₂O, NaCl).',
        ctaLabel: 'Test i Binding-laben →',
        ctaTarget: 'minispill-lab',
        subtopics: [
          {
            label: 'Elektronparbinding',
            facts: [
              'Atomene deler på ett eller flere elektronpar så begge får fullt ytterskall.',
              'Skjer mellom ikke-metaller (for eksempel vann H₂O, oksygengass O₂, hydrogengass H₂).',
              'Kan være enkeltbinding (H–H), dobbeltbinding (O=O) eller trippelbinding (N≡N).'
            ],
            remember: 'Huskeregel: Dele = elektronparbinding (kovalent binding).'
          },
          {
            label: 'Ionebinding og metallbinding',
            facts: [
              'Ionebinding (metall + ikke-metall): ett atom gir bort elektroner (+ ion) og ett tar imot (− ion), som magneter i NaCl.',
              'Stoffer med ionebinding kalles salter. Ladningen til sammen må bli null.',
              'Metallbinding (bare metaller): elektronene slipper løs i en felles elektronsky, så metaller leder strøm og varme godt.'
            ],
            remember: 'Huskeregel: Gi og ta = ionebinding. Felles elektronsky = metallbinding.'
          }
        ]
      },
      faser: {
        tag: 'Gren 4',
        pages: 'Side 11–12 i heftet',
        title: 'Faser, faseoverganger og koking',
        summary: 'Stoffer kan være fast, flytende eller gass. Når vi varmer opp, beveger partiklene seg raskere og kommer lenger fra hverandre.',
        ctaLabel: 'Løs oppgaver om kokekurven →',
        ctaTarget: 'ovingsoppgaver',
        subtopics: [
          {
            label: 'Faseoverganger',
            facts: [
              'Fast → flytende heter smelting (tilfører varme, vann smelter ved 0 °C).',
              'Flytende → gass heter fordamping / koking (vann koker ved 100 °C).',
              'Gass → flytende heter kondensering (dugg på badespeilet).',
              'Flytende → fast heter frysing / størkning (vann fryser ved 0 °C).'
            ],
            remember: 'Huskeregel: Is, vann og vanndamp er alle H₂O. Faseovergang er IKKE en kjemisk reaksjon.'
          },
          {
            label: 'Kokekurven',
            facts: [
              'Når vann koker ved 100 °C, stiger ikke temperaturen mer selv om plata står på.',
              'Varmen brukes til å rive vannmolekylene løs fra hverandre til gass.',
              'Boblene i kokende vann er vanndamp (vann i gassform), ikke luft.'
            ],
            remember: 'Huskeregel: Smeltepunktet til vann er 0 °C, og kokepunktet er 100 °C.'
          }
        ]
      },
      reaksjoner: {
        tag: 'Gren 5',
        pages: 'Side 13–16 i heftet',
        title: 'Kjemiske reaksjoner og kjennetegn',
        summary: 'I en kjemisk reaksjon brytes gamle bindinger og det lages helt nye stoffer med nye egenskaper. Atomene bare bytter partner.',
        ctaLabel: 'Spill Kjemisk detektiv →',
        ctaTarget: 'minispill-lab',
        subtopics: [
          {
            label: '6 kjennetegn',
            facts: [
              'Farge endres (banan blir brun, BTB skifter farge).',
              'Gass / bobler dannes (brustablett i vann).',
              'Varmt eller kaldt (bål varmer, kuldepose blir kald).',
              'Lys, lukt eller nytt fast stoff (fyrstikk, brent toast, grumsete blanding).'
            ],
            remember: 'Pass på: Ett tegn alene er ikke alltid nok (kokende vann har bobler, men er fortsatt H₂O).'
          },
          {
            label: 'Poseforsøket & fysisk endring',
            facts: [
              'Poseforsøket viste fargeendring + varme + gass samtidig → tydelig kjemisk reaksjon.',
              'Eksempler på reaksjon: stekt egg, brød som ristes, rust, ved som brenner.',
              'Ikke reaksjon (fysisk endring): smør smelter, sukker løses i te, glass knuses.'
            ],
            remember: 'Huskeregel: Spør alltid deg selv — ble det laget et nytt stoff?'
          }
        ]
      },
      massebevaring: {
        tag: 'Gren 6',
        pages: 'Side 17–18 i heftet',
        title: 'Massebevaring og reaksjonslikninger',
        summary: 'Atomer kan verken oppstå eller forsvinne i en kjemisk reaksjon. Derfor må det være like mange atomer på begge sider av pila.',
        ctaLabel: 'Prøv Quiz & balansering →',
        ctaTarget: 'quiz-lab',
        subtopics: [
          {
            label: 'Loven om massebevaring',
            facts: [
              'Alt veier like mye før og etter en reaksjon, så lenge ingenting slipper ut.',
              'Lukket pose på 85 g som blåser seg opp med gass, veier fortsatt 85 g etterpå.',
              'Hvis posen er åpen, slipper gassen ut i lufta — da veier posen mindre, men atomene finnes fortsatt.'
            ],
            remember: 'Eksempel: 24 g magnesium + 16 g oksygen i lukket beholder gir 40 g magnesiumoksid.'
          },
          {
            label: 'Balansere likninger',
            facts: [
              'Stoffene før pila er reaktanter; stoffene etter pila er produkter.',
              'Tell atomene på begge sider og sett store tall foran molekylene til det blir likt.',
              'Eksempel: 2 H₂ + O₂ → 2 H₂O (4 H og 2 O på begge sider).'
            ],
            remember: 'Huskeregel: Du får ALDRI endre de små tallene i en kjemisk formel!'
          }
        ]
      }
    };

    function selectChemNode(key, subIdx) {
      const data = chemNodes[key];
      const box = document.getElementById('chem-node-detail');
      if (!data || !box) return;
      const activeSub = typeof subIdx === 'number' ? subIdx : 0;
      const sub = data.subtopics[activeSub] || data.subtopics[0];

      let chipsHtml = '';
      for (let i = 0; i < data.subtopics.length; i++) {
        const cls = i === activeSub ? 'chem-sub-chip active' : 'chem-sub-chip';
        chipsHtml += '<button type="button" class="' + cls + '" onclick="selectChemNode(\'' + key + '\', ' + i + ')">' + data.subtopics[i].label + '</button>';
      }

      let factsHtml = '';
      for (let j = 0; j < sub.facts.length; j++) {
        factsHtml += '<li>' + sub.facts[j] + '</li>';
      }

      box.innerHTML =
        '<div class="brand-row" style="justify-content: space-between;">' +
          '<span class="badge">' + data.tag + '</span>' +
          '<span class="kicker" style="margin:0;">' + data.pages + '</span>' +
        '</div>' +
        '<h4 style="font-size: 1.2rem; font-weight: 800;">' + data.title + '</h4>' +
        '<p style="margin:0; color: var(--on-surface-variant);">' + data.summary + '</p>' +
        '<div class="chem-subtopics" role="group" aria-label="Velg undertema">' + chipsHtml + '</div>' +
        '<ul class="chem-fact-list">' + factsHtml + '</ul>' +
        '<div class="chem-remember-box">' + sub.remember + '</div>' +
        '<div><button type="button" class="btn btn-primary btn-sm" onclick="jumpToSection(\'' + data.ctaTarget + '\')">' + data.ctaLabel + '</button></div>';

      const nodes = document.querySelectorAll('[data-chem-key]');
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].classList.toggle('active', nodes[i].getAttribute('data-chem-key') === key);
      }
    }

    // ---------- INTERACTIVE ATOM & SHELL MODEL ----------
    const elements18 = [
      { z: 1, sym: 'H', name: 'Hydrogen', mass: 1, type: 'Ikke-metall', period: 1, group: 1 },
      { z: 2, sym: 'He', name: 'Helium', mass: 4, type: 'Edelgass', period: 1, group: 18 },
      { z: 3, sym: 'Li', name: 'Litium', mass: 7, type: 'Metall', period: 2, group: 1 },
      { z: 4, sym: 'Be', name: 'Beryllium', mass: 9, type: 'Metall', period: 2, group: 2 },
      { z: 5, sym: 'B', name: 'Bor', mass: 11, type: 'Halvmetall', period: 2, group: 13 },
      { z: 6, sym: 'C', name: 'Karbon', mass: 12, type: 'Ikke-metall', period: 2, group: 14 },
      { z: 7, sym: 'N', name: 'Nitrogen', mass: 14, type: 'Ikke-metall', period: 2, group: 15 },
      { z: 8, sym: 'O', name: 'Oksygen', mass: 16, type: 'Ikke-metall', period: 2, group: 16 },
      { z: 9, sym: 'F', name: 'Fluor', mass: 19, type: 'Ikke-metall', period: 2, group: 17 },
      { z: 10, sym: 'Ne', name: 'Neon', mass: 20, type: 'Edelgass', period: 2, group: 18 },
      { z: 11, sym: 'Na', name: 'Natrium', mass: 23, type: 'Metall', period: 3, group: 1 },
      { z: 12, sym: 'Mg', name: 'Magnesium', mass: 24, type: 'Metall', period: 3, group: 2 },
      { z: 13, sym: 'Al', name: 'Aluminium', mass: 27, type: 'Metall', period: 3, group: 13 },
      { z: 14, sym: 'Si', name: 'Silisium', mass: 28, type: 'Halvmetall', period: 3, group: 14 },
      { z: 15, sym: 'P', name: 'Fosfor', mass: 31, type: 'Ikke-metall', period: 3, group: 15 },
      { z: 16, sym: 'S', name: 'Svovel', mass: 32, type: 'Ikke-metall', period: 3, group: 16 },
      { z: 17, sym: 'Cl', name: 'Klor', mass: 35, type: 'Ikke-metall', period: 3, group: 17 },
      { z: 18, sym: 'Ar', name: 'Argon', mass: 40, type: 'Edelgass', period: 3, group: 18 }
    ];

    const atomMissions = [
      { targetZ: 6, text: 'Oppdrag: Finn atomet med 6 protoner og 4 elektroner i ytterskallet (grunnstoffet i alle levende ting!).' },
      { targetZ: 11, text: 'Oppdrag: Finn grunnstoffet i periode 3 som har 1 elektron i ytterskallet.' },
      { targetZ: 8, text: 'Oppdrag: Finn atomet som har 2 skall og 6 elektroner ytterst — vi trenger det for å puste!' },
      { targetZ: 10, text: 'Oppdrag: Finn edelgassen i periode 2 som har 8 elektroner ytterst og er helt fornøyd.' },
      { targetZ: 17, text: 'Oppdrag: Finn ikke-metallet som har 3 skall og 7 elektroner i ytterskallet (blir til klorid i salt!).' }
    ];
    let currentMissionIdx = 0;

    function getShellDistribution(z) {
      const s1 = Math.min(2, z);
      const rem1 = Math.max(0, z - 2);
      const s2 = Math.min(8, rem1);
      const s3 = Math.max(0, rem1 - 8);
      const shells = [s1];
      if (s2 > 0) shells.push(s2);
      if (s3 > 0) shells.push(s3);
      return shells;
    }

    function selectElementZ(z) {
      appState.currentElementZ = Math.max(1, Math.min(18, z));
      renderElementBuilder();
      saveAppState();
    }

    function stepElement(delta) {
      selectElementZ((appState.currentElementZ || 11) + delta);
    }

    function renderElementBuilder() {
      const z = Math.max(1, Math.min(18, Number(appState.currentElementZ) || 11));
      const el = elements18[z - 1];
      const shells = getShellDistribution(z);
      const neutrons = el.mass - el.z;
      const outer = shells[shells.length - 1];
      const isHappy = (z === 2) || (outer === 8);

      const chipsWrap = document.getElementById('element-chips');
      if (chipsWrap) {
        let html = '';
        for (let i = 0; i < elements18.length; i++) {
          const item = elements18[i];
          const activeCls = item.z === z ? 'active' : '';
          html += '<button type="button" class="el-chip ' + activeCls + '" onclick="selectElementZ(' + item.z + ')">' + item.z + ' ' + item.sym + '</button>';
        }
        chipsWrap.innerHTML = html;
      }

      const svg = document.getElementById('atom-svg');
      if (svg) {
        svg.setAttribute('aria-label', 'Skallmodell for ' + el.name + ' (' + el.sym + ') med ' + el.z + ' protoner og skallfordeling ' + shells.join(', '));
        const cx = 170, cy = 170;
        const radii = [56, 98, 140];
        let svgHtml = '';
        for (let s = 0; s < shells.length; s++) {
          const r = radii[s];
          const isOuter = s === shells.length - 1;
          const strokeCol = isOuter ? 'var(--primary)' : 'var(--outline)';
          const strokeW = isOuter ? '3' : '2';
          svgHtml += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + strokeCol + '" stroke-width="' + strokeW + '" stroke-dasharray="' + (isOuter ? '' : '6 4') + '"/>';
          const count = shells[s];
          for (let e = 0; e < count; e++) {
            const angle = (2 * Math.PI * e) / count - Math.PI / 2;
            const ex = cx + r * Math.cos(angle);
            const ey = cy + r * Math.sin(angle);
            const dotFill = isOuter ? 'var(--data-1)' : 'var(--data-3)';
            svgHtml += '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="8" fill="' + dotFill + '" stroke="var(--surface-container-low)" stroke-width="2"/>';
          }
        }
        svgHtml += '<circle cx="' + cx + '" cy="' + cy + '" r="26" fill="var(--secondary)" stroke="var(--on-surface)" stroke-width="2.5"/>';
        svgHtml += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" fill="var(--on-primary)" font-size="14" font-weight="900">+' + el.z + ' ' + el.sym + '</text>';
        svg.innerHTML = svgHtml;
      }

      const readout = document.getElementById('atom-readout');
      if (readout) {
        readout.innerHTML =
          '<div class="stat-mini"><span class="kicker">Grunnstoff</span><div class="val">' + el.name + ' (' + el.sym + ')</div><small>Type: ' + el.type + '</small></div>' +
          '<div class="stat-mini"><span class="kicker">Partikler</span><div class="val">' + el.z + 'p⁺ · ' + neutrons + 'n⁰ · ' + el.z + 'e⁻</div><small>Atommasse ≈ ' + el.mass + ' u</small></div>' +
          '<div class="stat-mini"><span class="kicker">Skallfordeling</span><div class="val">' + shells.join(', ') + '</div><small>Periode ' + el.period + ' (' + shells.length + ' skall)</small></div>' +
          '<div class="stat-mini"><span class="kicker">Ytterskallet</span><div class="val">' + outer + ' e⁻</div><small>Gruppe ' + el.group + '</small></div>';
      }

      const octetBox = document.getElementById('atom-octet-box');
      if (octetBox) {
        octetBox.innerHTML = isHappy
          ? '<strong>Fullt ytterskall!</strong> ' + el.name + ' er en edelgass og er helt fornøyd — den reagerer ikke med andre stoffer.'
          : '<strong>Ikke fullt ytterskall ennå:</strong> ' + el.name + ' har ' + outer + ' elektron(er) i ytterskallet. For å få fullt ytterskall vil det samarbeide med andre atomer.';
      }

      const statusEl = document.getElementById('atom-challenge-status');
      if (statusEl) statusEl.textContent = 'Atomnummer ' + el.z + ': ' + el.name;

      const missionText = document.getElementById('atom-mission-text');
      if (missionText) missionText.textContent = atomMissions[currentMissionIdx].text;
    }

    function checkAtomMission() {
      const fb = document.getElementById('atom-mission-fb');
      if (!fb) return;
      const target = atomMissions[currentMissionIdx].targetZ;
      if (appState.currentElementZ === target) {
        fb.className = 'feedback-box show ok';
        fb.textContent = 'Helt riktig! Du fant ' + elements18[target - 1].name + ' (' + elements18[target - 1].sym + ')! +15 XP';
        awardTask('mission_' + target, 15);
      } else {
        fb.className = 'feedback-box show err';
        fb.textContent = 'Ikke helt ennå — du er på ' + elements18[appState.currentElementZ - 1].name + '. Sjekk antall skall og elektroner ytterst!';
      }
    }

    function nextAtomMission() {
      currentMissionIdx = (currentMissionIdx + 1) % atomMissions.length;
      const fb = document.getElementById('atom-mission-fb');
      if (fb) fb.className = 'feedback-box';
      renderElementBuilder();
    }

    // ---------- MINISPILL A: BINDING-LAB ----------
    let currentBond = 'nacl';
    let bondReacted = false;

    function selectBondDemo(type) {
      currentBond = type;
      bondReacted = false;
      ['nacl', 'h2o', 'fe'].forEach(function(k) {
        const b = document.getElementById('bond-btn-' + k);
        if (b) b.className = (k === type) ? 'btn btn-primary btn-sm' : 'btn btn-soft btn-sm';
      });
      renderBondDemo();
    }

    function triggerBondAction() {
      bondReacted = !bondReacted;
      renderBondDemo();
      if (bondReacted) awardTask('bond_' + currentBond, 10);
    }

    function renderBondDemo() {
      const svg = document.getElementById('bond-svg');
      const badge = document.getElementById('bond-type-badge');
      const exp = document.getElementById('bond-explain');
      const btn = document.getElementById('bond-react-btn');
      if (!svg) return;

      if (btn) btn.textContent = bondReacted ? 'Tilbakestill' : 'Gjør bindingen!';

      if (currentBond === 'nacl') {
        if (badge) badge.textContent = 'Ionebinding (Gi og ta)';
        if (!bondReacted) {
          svg.innerHTML =
            '<circle cx="105" cy="90" r="42" fill="none" stroke="var(--primary)" stroke-width="2.5"/>' +
            '<circle cx="105" cy="90" r="22" fill="var(--primary)"/><text x="105" y="95" text-anchor="middle" fill="#fff" font-weight="900">Na</text>' +
            '<circle cx="147" cy="90" r="7" fill="var(--data-4)"/>' +
            '<circle cx="255" cy="90" r="42" fill="none" stroke="var(--tertiary)" stroke-width="2.5"/>' +
            '<circle cx="255" cy="90" r="22" fill="var(--tertiary)"/><text x="255" y="95" text-anchor="middle" fill="#fff" font-weight="900">Cl</text>' +
            '<text x="180" y="34" text-anchor="middle" fill="var(--on-surface)" font-size="13" font-weight="800">Na (1 ytterst) + Cl (7 ytterst)</text>';
          if (exp) exp.textContent = 'Natrium vil gjerne bli kvitt 1 elektron, og klor mangler bare 1 for å få 8 ytterst. Trykk «Gjør bindingen!»';
        } else {
          svg.innerHTML =
            '<line x1="145" y1="90" x2="215" y2="90" stroke="var(--primary)" stroke-width="4" stroke-dasharray="6 4"/>' +
            '<circle cx="120" cy="90" r="32" fill="var(--primary)"/><text x="120" y="95" text-anchor="middle" fill="#fff" font-weight="900">Na⁺</text>' +
            '<circle cx="240" cy="90" r="38" fill="var(--tertiary)"/><text x="240" y="95" text-anchor="middle" fill="#fff" font-weight="900">Cl⁻</text>' +
            '<circle cx="203" cy="90" r="7" fill="var(--data-4)" stroke="#fff" stroke-width="2"/>' +
            '<text x="180" y="34" text-anchor="middle" fill="var(--positive)" font-size="13" font-weight="900">Fullt ytterskall! Pluss og minus trekker som magneter (+10 XP)</text>';
          if (exp) exp.textContent = 'Natrium ga fra seg elektronet sitt til klor! Nå er Na⁺ og Cl⁻ ioner som henger sammen som magneter i koksalt.';
        }
      } else if (currentBond === 'h2o') {
        if (badge) badge.textContent = 'Elektronparbinding (Dele)';
        if (!bondReacted) {
          svg.innerHTML =
            '<circle cx="70" cy="105" r="22" fill="var(--surface-container-low)" stroke="var(--on-surface)" stroke-width="2.5"/><text x="70" y="110" text-anchor="middle" font-weight="900">H</text>' +
            '<circle cx="180" cy="70" r="32" fill="var(--primary)"/><text x="180" y="75" text-anchor="middle" fill="#fff" font-weight="900">O</text>' +
            '<circle cx="290" cy="105" r="22" fill="var(--surface-container-low)" stroke="var(--on-surface)" stroke-width="2.5"/><text x="290" y="110" text-anchor="middle" font-weight="900">H</text>' +
            '<text x="180" y="24" text-anchor="middle" fill="var(--on-surface)" font-size="13" font-weight="800">To H-atomer + ett O-atom (alle er ikke-metaller)</text>';
          if (exp) exp.textContent = 'Verken oksygen eller hydrogen vil gi bort elektronene sine helt. Hva gjør ikke-metaller da? Trykk på knappen!';
        } else {
          svg.innerHTML =
            '<line x1="180" y1="75" x2="120" y2="115" stroke="var(--on-surface)" stroke-width="5"/>' +
            '<line x1="180" y1="75" x2="240" y2="115" stroke="var(--on-surface)" stroke-width="5"/>' +
            '<circle cx="180" cy="75" r="32" fill="var(--primary)"/><text x="180" y="80" text-anchor="middle" fill="#fff" font-weight="900">O</text>' +
            '<circle cx="120" cy="115" r="22" fill="var(--surface-container-low)" stroke="var(--on-surface)" stroke-width="2.5"/><text x="120" y="120" text-anchor="middle" font-weight="900">H</text>' +
            '<circle cx="240" cy="115" r="22" fill="var(--surface-container-low)" stroke="var(--on-surface)" stroke-width="2.5"/><text x="240" y="120" text-anchor="middle" font-weight="900">H</text>' +
            '<circle cx="148" cy="95" r="5" fill="var(--data-4)"/><circle cx="155" cy="102" r="5" fill="var(--data-4)"/>' +
            '<circle cx="212" cy="95" r="5" fill="var(--data-4)"/><circle cx="205" cy="102" r="5" fill="var(--data-4)"/>' +
            '<text x="180" y="24" text-anchor="middle" fill="var(--positive)" font-size="13" font-weight="900">Delt elektronpar = vannmolekyl H₂O! (+10 XP)</text>';
          if (exp) exp.textContent = 'De deler elektronpar! Da får oksygen 8 ytterst og hvert hydrogenatom får 2 ytterst.';
        }
      } else {
        if (badge) badge.textContent = 'Metallbinding (Elektronsky)';
        if (!bondReacted) {
          svg.innerHTML =
            '<circle cx="95" cy="95" r="26" fill="var(--secondary)"/><text x="95" y="100" text-anchor="middle" fill="#fff" font-weight="900">Fe</text>' +
            '<circle cx="180" cy="95" r="26" fill="var(--secondary)"/><text x="180" y="100" text-anchor="middle" fill="#fff" font-weight="900">Fe</text>' +
            '<circle cx="265" cy="95" r="26" fill="var(--secondary)"/><text x="265" y="100" text-anchor="middle" fill="#fff" font-weight="900">Fe</text>' +
            '<text x="180" y="34" text-anchor="middle" fill="var(--on-surface)" font-size="13" font-weight="800">Metallatomer av jern (Fe)</text>';
          if (exp) exp.textContent = 'Hvordan holder metallatomer sammen — og hvorfor leder metaller strøm så godt? Trykk på knappen!';
        } else {
          svg.innerHTML =
            '<rect x="48" y="52" width="264" height="86" rx="22" fill="var(--tertiary-soft)" stroke="var(--tertiary)" stroke-width="2.5"/>' +
            '<circle cx="95" cy="95" r="24" fill="var(--secondary)"/><text x="95" y="100" text-anchor="middle" fill="#fff" font-weight="900">Fe⁺</text>' +
            '<circle cx="180" cy="95" r="24" fill="var(--secondary)"/><text x="180" y="100" text-anchor="middle" fill="#fff" font-weight="900">Fe⁺</text>' +
            '<circle cx="265" cy="95" r="24" fill="var(--secondary)"/><text x="265" y="100" text-anchor="middle" fill="#fff" font-weight="900">Fe⁺</text>' +
            '<circle cx="65" cy="68" r="5" fill="var(--data-1)"/><circle cx="138" cy="70" r="5" fill="var(--data-1)"/>' +
            '<circle cx="222" cy="122" r="5" fill="var(--data-1)"/><circle cx="295" cy="72" r="5" fill="var(--data-1)"/>' +
            '<circle cx="138" cy="120" r="5" fill="var(--data-1)"/><circle cx="222" cy="68" r="5" fill="var(--data-1)"/>' +
            '<text x="180" y="32" text-anchor="middle" fill="var(--positive)" font-size="13" font-weight="900">Frie elektroner flyter som en sky! (+10 XP)</text>';
          if (exp) exp.textContent = 'Metallatomene slipper elektronene løs i en felles elektronsky. Derfor leder jern og kobber strøm og varme!';
        }
      }
    }

    // ---------- MINISPILL B: KJEMISK DETEKTIV ----------
    const detectiveCases = [
      { prompt: 'Du glemmer en oppskåret banan på benken, og den blir brun.', ans: 'kr', exp: 'Kjemisk reaksjon! Fargeendringen viser at det dannes nye stoffer når bananen reagerer med oksygen.' },
      { prompt: 'Du koker vann i en kjele og ser masse bobler stige opp.', ans: 'fys', exp: 'Fysisk endring! Boblene er bare vanndamp (H₂O i gassform). Det er ikke laget noe nytt stoff.' },
      { prompt: 'En gammel sykkel står ute i regnet og får rødbrun rust på kjedet.', ans: 'kr', exp: 'Kjemisk reaksjon! Jern + vann + oksygen blir til et helt nytt stoff: rust.' },
      { prompt: 'Du rører ut en teskje sukker i varm te til sukkeret ikke synes lenger.', ans: 'fys', exp: 'Fysisk endring! Sukkeret er der fortsatt (teen smaker søtt), det har bare løst seg opp.' },
      { prompt: 'Du steker et rått egg i panna til eggehviten blir fast og hvit.', ans: 'kr', exp: 'Kjemisk reaksjon! Du kan ikke gjøre et stekt egg rått igjen — proteinene har blitt til nye stoffer.' },
      { prompt: 'En isbit smelter til en liten vanndam på kjøkkenbenken.', ans: 'fys', exp: 'Fysisk endring! Is og vann er fortsatt akkurat det samme stoffet: H₂O.' }
    ];
    let detIdx = 0;
    let detHearts = 3;
    let detAnswered = false;

    function renderDetective() {
      const c = detectiveCases[detIdx];
      const rEl = document.getElementById('det-round');
      const hEl = document.getElementById('det-hearts');
      const pEl = document.getElementById('det-prompt');
      const fb = document.getElementById('det-fb');
      if (rEl) rEl.textContent = 'Sak ' + (detIdx + 1) + ' / ' + detectiveCases.length;
      if (hEl) hEl.textContent = 'Liv: ' + '♥'.repeat(detHearts) + '♡'.repeat(3 - detHearts);
      if (pEl) pEl.textContent = c.prompt;
      if (fb) fb.className = 'feedback-box';
      detAnswered = false;
    }

    function guessDetective(choice) {
      if (detAnswered || detHearts <= 0) return;
      detAnswered = true;
      const c = detectiveCases[detIdx];
      const fb = document.getElementById('det-fb');
      if (choice === c.ans) {
        if (fb) {
          fb.className = 'feedback-box show ok';
          fb.textContent = 'Blinkskudd! ' + c.exp + ' (+10 XP)';
        }
        awardTask('det_' + detIdx, 10);
      } else {
        detHearts = Math.max(0, detHearts - 1);
        const hEl = document.getElementById('det-hearts');
        if (hEl) hEl.textContent = 'Liv: ' + '♥'.repeat(detHearts) + '♡'.repeat(3 - detHearts);
        if (fb) {
          fb.className = 'feedback-box show err';
          fb.textContent = (detHearts === 0 ? 'Tom for liv! Trykk «Start på nytt». ' : 'Ikke helt! ') + c.exp;
        }
      }
    }

    function nextDetective() {
      if (detHearts <= 0) { restartDetective(); return; }
      detIdx = (detIdx + 1) % detectiveCases.length;
      renderDetective();
    }

    function restartDetective() {
      detIdx = 0;
      detHearts = 3;
      renderDetective();
    }

    // ---------- AUDIO ERRORS ----------
    function handleAudioError(id) {
      const el = document.getElementById(id);
      if (el) el.style.display = 'block';
    }


    // ---------- FLASHCARDS ----------
    const flashcards = [
      { front: 'Atom', back: 'Den minste byggesteinen i alle stoffer.' },
      { front: 'Molekyl', back: 'To eller flere atomer som henger sammen (f.eks. H₂O).' },
      { front: 'Proton', back: 'Del med positiv (+) ladning i atomkjernen.' },
      { front: 'Nøytron', back: 'Del uten ladning (0) i atomkjernen.' },
      { front: 'Elektron', back: 'Del med negativ (−) ladning som suser i skall rundt kjernen.' },
      { front: 'Ytterskallet', back: 'Det ytterste elektronskallet. Bestemmer hvordan atomet reagerer.' },
      { front: 'Oktettregelen', back: 'Atomer ønsker fullt ytterskall (8 elektroner ytterst, eller 2 for H og He).' },
      { front: 'Grunnstoff', back: 'Et stoff med bare én type atom (f.eks. O, Fe, Au).' },
      { front: 'Kjemisk forbindelse', back: 'To eller flere ulike typer atomer som henger sammen (f.eks. NaCl).' },
      { front: 'Elektronparbinding', back: 'Ikke-metaller deler elektronpar (f.eks. i vann, H₂O).' },
      { front: 'Ionebinding', back: 'Metall gir elektron til ikke-metall; + og − ioner trekker på hverandre (salter).' },
      { front: 'Metallbinding', back: 'Metallatomer slipper elektronene løs i en sky som leder strøm og varme.' },
      { front: 'Kjemisk reaksjon', back: 'Atomene bytter partner og lager nye stoffer med nye egenskaper.' },
      { front: 'Massebevaring', back: 'Ingen atomer blir borte — det veier like mye før og etter reaksjonen.' }
    ];
    let fcIndex = 0;
    let fcFlipped = false;

    function renderFlashcard() {
      const btn = document.getElementById('flashcard-btn');
      const sideLabel = document.getElementById('fc-side-label');
      const content = document.getElementById('fc-content');
      const counter = document.getElementById('fc-counter');
      const mastered = document.getElementById('fc-mastered');
      const card = flashcards[fcIndex];
      if (btn) btn.classList.toggle('flipped', fcFlipped);
      if (sideLabel) sideLabel.textContent = fcFlipped ? 'Forklaring — klikk for å snu' : 'Begrep — klikk for å se forklaring';
      if (content) content.textContent = fcFlipped ? card.back : card.front;
      if (counter) counter.textContent = 'Kort ' + (fcIndex + 1) + ' / ' + flashcards.length;
      if (mastered) mastered.textContent = (appState.masteredCards || []).length + ' mestret';
    }

    function flipFlashcard() { fcFlipped = !fcFlipped; renderFlashcard(); }
    function nextFlashcard() { fcIndex = (fcIndex + 1) % flashcards.length; fcFlipped = false; renderFlashcard(); }
    function prevFlashcard() { fcIndex = (fcIndex - 1 + flashcards.length) % flashcards.length; fcFlipped = false; renderFlashcard(); }
    function markFlashcardMastered() {
      if (!appState.masteredCards) appState.masteredCards = [];
      if (appState.masteredCards.indexOf(fcIndex) === -1) appState.masteredCards.push(fcIndex);
      awardTask('fc_' + fcIndex, 5);
      nextFlashcard();
    }

    // ---------- INTERACTIVE QUIZ ----------
    const quizQuestions = [
      { q: 'Hvor mange atomer er det i ett vannmolekyl (H₂O)?', opts: ['2 atomer', '3 atomer (2 H og 1 O)', '4 atomer'], ans: 1, exp: 'H₂ betyr 2 hydrogenatomer og O betyr 1 oksygenatom — til sammen 3 atomer.' },
      { q: 'Hvilken ladning har et elektron?', opts: ['Pluss (+)', 'Ingen (0)', 'Minus (−)'], ans: 2, exp: 'Elektroner har minus-ladning (−) og suser i skall rundt kjernen.' },
      { q: 'Hvor mange elektroner har natrium (atomnummer 11) i ytterskallet?', opts: ['1 elektron (2, 8, 1)', '2 elektroner', '8 elektroner'], ans: 0, exp: 'Skall 1 tar 2, skall 2 tar 8, og da er det 1 elektron igjen i ytterskallet!' },
      { q: 'Hvorfor reagerer ikke edelgassen neon med andre stoffer?', opts: ['Den mangler protoner', 'Den har allerede fullt ytterskall (8 elektroner ytterst)', 'Den er alltid frosset'], ans: 1, exp: 'Neon har 2 + 8 elektroner og oppfyller oktettregelen — den er helt fornøyd!' },
      { q: 'Natrium (Na) og litium (Li) står i samme kolonne i periodesystemet. Hva har de likt?', opts: ['Like mange skall', 'Like mange elektroner i ytterskallet (1 hver)', 'Samme atommasse'], ans: 1, exp: 'Grunnstoffer i samme gruppe (kolonne) har like mange elektroner i ytterskallet og ligner på hverandre.' },
      { q: 'Hvilken binding har metallet jern (Fe)?', opts: ['Elektronparbinding', 'Ionebinding', 'Metallbinding'], ans: 2, exp: 'Metallatomer slipper elektronene fri i en elektronsky — det kalles metallbinding.' },
      { q: 'Hva er inni boblene når vann koker ved 100 °C?', opts: ['Vanndamp (vann i gassform)', 'Luft fra rommet', 'Rent oksygen'], ans: 0, exp: 'Koking gjør flytende vann om til gass (vanndamp). Det er fortsatt H₂O!' },
      { q: 'Hvilket alternativ viser BARE kjemiske reaksjoner?', opts: ['Is smelter og sukker løses i te', 'En fyrstikk brenner og et brød blir ristet', 'Smør smelter og vann koker'], ans: 1, exp: 'Når en fyrstikk brenner eller brød ristes, lages det nye stoffer.' },
      { q: 'Du slipper en brustablett i vann. Hvilket kjennetegn ser du tydeligst?', opts: ['Lys', 'Bobler / det dannes gass', 'Nytt fast stoff'], ans: 1, exp: 'Brustabletten reagerer med vann og danner gassbobler.' },
      { q: 'En lukket pose veier 85 g før en reaksjon og blåser seg opp med gass. Hva veier den etterpå?', opts: ['Mindre enn 85 g fordi gass er lett', 'Mer enn 85 g', 'Fortsatt 85 g (massebevaring)'], ans: 2, exp: 'Ingen atomer blir borte i en lukket pose, så totalvekten er fortsatt 85 g.' }
    ];
    let quizAnswered = false;

    function renderQuizQuestion() {
      const idx = (appState.quizIndex || 0) % quizQuestions.length;
      const item = quizQuestions[idx];
      quizAnswered = false;
      const qEl = document.getElementById('quiz-question');
      const optsEl = document.getElementById('quiz-options');
      const fbEl = document.getElementById('quiz-feedback');
      const progEl = document.getElementById('quiz-progress');
      const strEl = document.getElementById('quiz-streak');
      if (progEl) progEl.textContent = 'Spørsmål ' + (idx + 1) + ' / ' + quizQuestions.length;
      if (strEl) strEl.textContent = 'Streak: ' + (appState.quizStreak || 0);
      if (qEl) qEl.textContent = item.q;
      if (fbEl) fbEl.className = 'feedback-box';
      if (optsEl) {
        let html = '';
        for (let i = 0; i < item.opts.length; i++) {
          html += '<button type="button" class="quiz-opt" onclick="answerQuiz(' + i + ')">' + item.opts[i] + '</button>';
        }
        optsEl.innerHTML = html;
      }
    }

    function answerQuiz(choiceIdx) {
      if (quizAnswered) return;
      quizAnswered = true;
      const idx = (appState.quizIndex || 0) % quizQuestions.length;
      const item = quizQuestions[idx];
      const btns = document.querySelectorAll('#quiz-options .quiz-opt');
      const fbEl = document.getElementById('quiz-feedback');
      for (let i = 0; i < btns.length; i++) {
        if (i === item.ans) btns[i].classList.add('correct');
        else if (i === choiceIdx) btns[i].classList.add('wrong');
      }
      if (choiceIdx === item.ans) {
        appState.quizStreak = (appState.quizStreak || 0) + 1;
        if (fbEl) { fbEl.className = 'feedback-box show ok'; fbEl.textContent = 'Riktig! ' + item.exp; }
        awardTask('quiz_' + idx, 10);
      } else {
        appState.quizStreak = 0;
        if (fbEl) { fbEl.className = 'feedback-box show err'; fbEl.textContent = 'Nesten! ' + item.exp; }
        saveAppState();
      }
      const strEl = document.getElementById('quiz-streak');
      if (strEl) strEl.textContent = 'Streak: ' + appState.quizStreak;
    }

    function nextQuizQuestion() {
      appState.quizIndex = ((appState.quizIndex || 0) + 1) % quizQuestions.length;
      renderQuizQuestion();
      saveAppState();
    }
    function restartQuiz() {
      appState.quizIndex = 0;
      appState.quizStreak = 0;
      renderQuizQuestion();
      saveAppState();
    }

    // ---------- EXERCISE CHECKERS (WITH RATIO-BASED BALANCING) ----------
    function switchExerciseSet(num) {
      const p1 = document.getElementById('panel-set1');
      const p2 = document.getElementById('panel-set2');
      const t1 = document.getElementById('tab-set1');
      const t2 = document.getElementById('tab-set2');
      if (p1) p1.classList.toggle('active', num === 1);
      if (p2) p2.classList.toggle('active', num === 2);
      if (t1) { t1.classList.toggle('active', num === 1); t1.setAttribute('aria-selected', String(num === 1)); }
      if (t2) { t2.classList.toggle('active', num === 2); t2.setAttribute('aria-selected', String(num === 2)); }
    }

    function showFb(id, ok, msg, taskId, xp) {
      const el = document.getElementById(id);
      if (!el) return;
      el.className = ok ? 'feedback-box show ok' : 'feedback-box show err';
      el.textContent = msg;
      if (ok && taskId) awardTask(taskId, xp || 15);
    }

    function val(id) {
      const el = document.getElementById(id);
      return el ? String(el.value).trim() : '';
    }
    function numVal(id) {
      const v = val(id);
      return v === '' ? NaN : Number(v);
    }
    function isPositiveRatio(vals, base) {
      if (vals.length !== base.length) return false;
      for (let i = 0; i < vals.length; i++) {
        if (!Number.isInteger(vals[i]) || vals[i] < 1) return false;
      }
      const k = vals[0] / base[0];
      for (let i = 1; i < vals.length; i++) {
        if (Math.abs(vals[i] / base[i] - k) > 1e-9) return false;
      }
      return true;
    }

    function checkSet1Q1() {
      const ok = val('s1-q1-p-ch') === '+' && val('s1-q1-p-loc') === 'kjerne' &&
                 val('s1-q1-n-ch') === '0' && val('s1-q1-n-loc') === 'kjerne' &&
                 val('s1-q1-e-ch') === '-' && val('s1-q1-e-loc') === 'skall';
      showFb('fb-s1-q1', ok, ok
        ? 'Blinkskudd! Proton (+) og nøytron (0) er i kjernen, elektron (−) er i skallene. (+15 XP)'
        : 'Sjekk én gang til: Proton = +, Nøytron = 0 (begge i kjernen). Elektron = − (i skallene).',
        's1_q1', 15);
    }

    function checkSet1Q2() {
      const ok =
        val('s1-q2-li-sym').toLowerCase() === 'li' && numVal('s1-q2-li-an') === 3 && numVal('s1-q2-li-el') === 3 && numVal('s1-q2-li-sk') === 2 && numVal('s1-q2-li-yt') === 1 &&
        val('s1-q2-o-sym').toLowerCase() === 'o' && numVal('s1-q2-o-an') === 8 && numVal('s1-q2-o-el') === 8 && numVal('s1-q2-o-sk') === 2 && numVal('s1-q2-o-yt') === 6 &&
        val('s1-q2-mg-sym').toLowerCase() === 'mg' && numVal('s1-q2-mg-an') === 12 && numVal('s1-q2-mg-el') === 12 && numVal('s1-q2-mg-sk') === 3 && numVal('s1-q2-mg-yt') === 2 &&
        val('s1-q2-cl-sym').toLowerCase() === 'cl' && numVal('s1-q2-cl-an') === 17 && numVal('s1-q2-cl-el') === 17 && numVal('s1-q2-cl-sk') === 3 && numVal('s1-q2-cl-yt') === 7 &&
        val('s1-q2-ar-sym').toLowerCase() === 'ar' && numVal('s1-q2-ar-an') === 18 && numVal('s1-q2-ar-el') === 18 && numVal('s1-q2-ar-sk') === 3 && numVal('s1-q2-ar-yt') === 8;
      showFb('fb-s1-q2', ok, ok
        ? 'Alle fem radene er helt riktige! (+25 XP)'
        : 'Noe stemmer ikke i tabellen. Tips: Bruk atombyggeren lenger opp for å sjekke Li (3), O (8), Mg (12), Cl (17) og Ar (18)!',
        's1_q2', 25);
    }

    function checkSet1Q3() {
      const p = numVal('s1-q3-prot'), s1 = numVal('s1-q3-s1'), s2 = numVal('s1-q3-s2'), s3 = numVal('s1-q3-s3');
      const svg = document.getElementById('mg-preview-svg');
      if (svg) {
        svg.setAttribute('aria-label', 'Din magnesium-modell: ' + (isNaN(p) ? 'ukjent' : p) + ' protoner, skall ' + [s1 || 0, s2 || 0, s3 || 0].join(', '));
        let out = '<circle cx="110" cy="110" r="34" fill="none" stroke="var(--outline)" stroke-width="2"/>' +
                  '<circle cx="110" cy="110" r="62" fill="none" stroke="var(--outline)" stroke-width="2"/>' +
                  '<circle cx="110" cy="110" r="90" fill="none" stroke="var(--primary)" stroke-width="2.5"/>' +
                  '<circle cx="110" cy="110" r="18" fill="var(--secondary)"/>' +
                  '<text x="110" y="115" text-anchor="middle" fill="var(--on-primary)" font-size="11" font-weight="900">+' + (isNaN(p) ? '?' : p) + '</text>';
        const counts = [s1 || 0, s2 || 0, s3 || 0];
        const radii = [34, 62, 90];
        for (let r = 0; r < 3; r++) {
          const c = Math.min(12, Math.max(0, counts[r]));
          for (let i = 0; i < c; i++) {
            const ang = (2 * Math.PI * i) / c - Math.PI / 2;
            const x = 110 + radii[r] * Math.cos(ang);
            const y = 110 + radii[r] * Math.sin(ang);
            out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="var(--data-1)"/>';
          }
        }
        svg.innerHTML = out;
      }
      const ok = p === 12 && s1 === 2 && s2 === 8 && s3 === 2;
      showFb('fb-s1-q3', ok, ok
        ? 'Perfekt magnesium-modell! 12 protoner i kjernen og elektronfordeling 2, 8, 2. (+15 XP)'
        : 'Husk regelen 2, så 8, så resten: Mg har atomnummer 12, så 12 protoner, 2 i skall 1, 8 i skall 2 og 2 i ytterskallet.',
        's1_q3', 15);
    }

    function checkSet1Q4() {
      const ok = numVal('s1-q4-na') === 12 && numVal('s1-q4-al') === 14;
      showFb('fb-s1-q4', ok, ok
        ? 'Riktig! Na: 23 − 11 = 12 nøytroner. Al: 27 − 13 = 14 nøytroner. (+15 XP)'
        : 'Prøv igjen: Natrium er 23 − 11, og Aluminium er 27 − 13.',
        's1_q4', 15);
    }

    function checkSet1Q5() {
      const ok = val('s1-q5-argon') === 'fullt';
      showFb('fb-s1-q5', ok, ok
        ? 'Riktig! Argon har 8 elektroner i ytterskallet (2, 8, 8) og er helt fornøyd. (+10 XP)'
        : 'Tenk på oktettregelen: Argon er en edelgass og har allerede fullt ytterskall (8 ytterst).',
        's1_q5', 10);
    }

    function checkSet1Q6() {
      const selectsOk = val('s1-q6-h2o') === 'ep' && val('s1-q6-nacl') === 'io' && val('s1-q6-cu') === 'me' && val('s1-q6-o2') === 'ep' && val('s1-q6-kcl') === 'io';
      const txt = val('s1-q6-diff').toLowerCase();
      const mentionsShare = txt.indexOf('dele') !== -1 || txt.indexOf('delt') !== -1;
      const mentionsTransfer = txt.indexOf('gi') !== -1 || txt.indexOf('ta') !== -1 || txt.indexOf('ion') !== -1 || txt.indexOf('magnet') !== -1;
      const ok = selectsOk && mentionsShare && mentionsTransfer;
      showFb('fb-s1-q6', ok, ok
        ? 'Supert! H₂O og O₂ deler elektroner (elektronparbinding), NaCl og KCl er salter (ionebinding), og Cu har metallbinding. (+20 XP)'
        : (!selectsOk
          ? 'Sjekk valgene i tabellen: H₂O og O₂ er mellom ikke-metaller (elektronpar), NaCl og KCl er metall + ikke-metall (ione), Cu er metall.'
          : 'Bra tabell! Utvid forklaringen i tekstfeltet slik at du nevner både at elektronparbinding DELER elektroner, og at ionebinding GIR/TAR elektroner (ioner).'),
        's1_q6', 20);
    }

    function checkSet1Q7() {
      const ok = val('s1-q7-1') === 'smelting' && val('s1-q7-2') === 'koking' && val('s1-q7-3') === 'kondensering' && val('s1-q7-4') === 'frysing';
      showFb('fb-s1-q7', ok, ok
        ? 'Helt rett! Smelting → Fordamping/koking → Kondensering (dugg på speil) → Frysing. (+15 XP)'
        : 'Husk: Vanndamp som blir flytende på et kaldt speil heter kondensering! Sjekk de fire valgene.',
        's1_q7', 15);
    }

    function checkSet1Q8() {
      const ok = val('s1-q8-a') === 'damp' && val('s1-q8-b') === 'luft';
      showFb('fb-s1-q8', ok, ok
        ? 'Riktig! Varmen river molekylene løs fra hverandre til vanndamp som slipper ut i lufta. (+15 XP)'
        : 'Hint: Ingen atomer blir ødelagt — varmen brukes til å lage vanndamp som farer ut i rommet.',
        's1_q8', 15);
    }

    function checkSet1Q9() {
      const ok = val('s1-q9-1') === 'kr' && val('s1-q9-2') === 'ikke' && val('s1-q9-3') === 'kr' && val('s1-q9-4') === 'ikke' && val('s1-q9-5') === 'kr' && val('s1-q9-6') === 'ikke' && val('s1-q9-bobler') === 'nei';
      showFb('fb-s1-q9', ok, ok
        ? 'Kjempebra! Brustablett, fyrstikk og stekt egg lager nye stoffer. Kokende vann lager bobler av vanndamp, så ett tegn alene er ikke alltid nok. (+20 XP)'
        : 'Sjekk valgene dine: Smelting av smør, sukker i te og koking av vann lager IKKE nye stoffer. Og husk påstanden om bobler!',
        's1_q9', 20);
    }

    function checkSet1Q10() {
      const a = isPositiveRatio([numVal('s1-b1-a'), numVal('s1-b1-b'), numVal('s1-b1-c')], [1, 1, 2]);
      const b = isPositiveRatio([numVal('s1-b2-a'), numVal('s1-b2-b'), numVal('s1-b2-c')], [2, 1, 2]);
      const c = isPositiveRatio([numVal('s1-b3-a'), numVal('s1-b3-b'), numVal('s1-b3-c')], [2, 1, 2]);
      const d = isPositiveRatio([numVal('s1-b4-a'), numVal('s1-b4-b'), numVal('s1-b4-c')], [1, 3, 2]);
      const e = isPositiveRatio([numVal('s1-b5-a'), numVal('s1-b5-b'), numVal('s1-b5-c')], [2, 1, 2]);
      const ok = a && b && c && d && e;
      showFb('fb-s1-q10', ok, ok
        ? 'Wow — alle fem likningene er balansert helt riktig! (+30 XP)'
        : 'Status — a) ' + (a ? 'OK' : 'sjekk') + ', b) ' + (b ? 'OK' : 'sjekk') + ', c) ' + (c ? 'OK' : 'sjekk') + ', d) ' + (d ? 'OK' : 'sjekk') + ', e) ' + (e ? 'OK' : 'sjekk') + '. Husk å fylle inn hele tall (1, 2, 3…) i alle bokser!',
        's1_q10', 30);
    }

    function checkSet1Q11() {
      const ok = numVal('s1-q11-g') === 120;
      showFb('fb-s1-q11', ok, ok
        ? 'Riktig! Fortsatt 120 g fordi gassen er fanget i den lukkede posen (massebevaring). (+10 XP)'
        : 'Husk loven om massebevaring: Ingen atomer slipper ut av en tett pose!',
        's1_q11', 10);
    }

    // Sett 2 checkers
    function checkSet2Q1() {
      const selectsOk = val('s2-q1-1') === 'usant' && val('s2-q1-2') === 'sant' && val('s2-q1-3') === 'usant' &&
                        val('s2-q1-4') === 'usant' && val('s2-q1-5') === 'sant' && val('s2-q1-6') === 'usant';
      const r1 = val('s2-q1-r1').toLowerCase();
      const r3 = val('s2-q1-r3').toLowerCase();
      const r4 = val('s2-q1-r4').toLowerCase();
      const r6 = val('s2-q1-r6').toLowerCase();
      const textsOk = (r1.includes('pluss') || r1.includes('positiv') || r1.includes('+')) &&
                      (r3.includes('ytter') || r3.includes('elektron') || r3.includes('rad') || r3.includes('periode')) &&
                      (r4.includes('fysisk') || r4.includes('fase') || r4.includes('samme') || r4.includes('smelt')) &&
                      (r6.includes('partner') || r6.includes('bytter') || r6.includes('sammen') || r6.includes('nye'));
      showFb('fb-s2-q1', selectsOk && textsOk, (selectsOk && textsOk)
        ? 'Flott jobba! Alle Sant/Usant-valgene og rettelsene dine er kjempebra. (+20 XP)'
        : (!selectsOk
          ? 'Sjekk Sant/Usant-valgene én gang til (2 og 5 er sanne, resten er usanne).'
          : 'Bra Sant/Usant! Sjekk at rettelsene dine forklarer: 1) positiv/pluss, 3) like mange i ytterskallet, 4) fysisk/faseendring, 6) atomene bytter partner.'),
        's2_q1', 20);
    }

    function checkSet2Q2() {
      const ok = val('s2-q2-1') === 'periodesystemet' && val('s2-q2-2') === 'rader' && val('s2-q2-3') === 'grupper' &&
                 val('s2-q2-4') === 'kjernen' && val('s2-q2-5') === 'elektroner' && val('s2-q2-6') === 'ytterskallet' && val('s2-q2-7') === 'åtte';
      showFb('fb-s2-q2', ok, ok
        ? 'Alle syv ordene sitter som støpt! (+15 XP)'
        : 'Les setningen høyt for deg selv — et av ordene står på feil plass.',
        's2_q2', 15);
    }

    function checkSet2Q3() {
      const ok =
        val('s2-q3-1n').toLowerCase() === 'natrium' && val('s2-q3-1s').toLowerCase() === 'na' &&
        val('s2-q3-2n').toLowerCase() === 'oksygen' && val('s2-q3-2s').toLowerCase() === 'o' &&
        val('s2-q3-3n').toLowerCase() === 'helium' && val('s2-q3-3s').toLowerCase() === 'he' &&
        val('s2-q3-4n').toLowerCase() === 'klor' && val('s2-q3-4s').toLowerCase() === 'cl';
      showFb('fb-s2-q3', ok, ok
        ? 'Riktig på alle fire! 1: Natrium (Na), 2: Oksygen (O), 3: Helium (He), 4: Klor (Cl). (+20 XP)'
        : 'Et tips: Bruk den interaktive atombyggeren lenger opp for å sjekke skall og ytterskall!',
        's2_q3', 20);
    }

    function checkSet2Q4() {
      const ok = val('s2-q4-1') === 'reaksjon' && val('s2-q4-2') === 'fysisk' && val('s2-q4-3') === 'reaksjon' &&
                 val('s2-q4-4') === 'fysisk' && val('s2-q4-5') === 'reaksjon' && val('s2-q4-6') === 'fysisk';
      showFb('fb-s2-q4', ok, ok
        ? 'Helt rett! Brunt eple, ristet brød og sur melk er kjemiske reaksjoner. Salt i vann, is og knust glass er fysiske endringer. (+20 XP)'
        : 'Spør deg selv: Blir det laget et nytt stoff? Salt i vann, frysing og knust glass beholder det samme stoffet!',
        's2_q4', 20);
    }

    function checkSet2Q5() {
      const ok = val('s2-q5-a') === 'stille' && val('s2-q5-b1') === 'fast' && val('s2-q5-b2') === 'flytende' &&
                 val('s2-q5-b3') === 'gass' && val('s2-q5-c1') === 'smelting' && val('s2-q5-c2') === 'koking' &&
                 numVal('s2-q5-d1') === 0 && numVal('s2-q5-d2') === 100;
      showFb('fb-s2-q5', ok, ok
        ? 'Kokekurven mestret! Temperaturen står stille under faseovergangene B (smelting ved 0 °C) og D (koking ved 100 °C). (+25 XP)'
        : 'Se på de flate strekene B og D på grafen — der står temperaturen stille mens stoffet skifter fase.',
        's2_q5', 25);
    }

    function checkSet2Q6() {
      const ok = numVal('s2-q6-1h') === 2 && numVal('s2-q6-1o') === 1 &&
                 numVal('s2-q6-2h') === 4 && numVal('s2-q6-2o') === 2 &&
                 numVal('s2-q6-3h') === 0 && numVal('s2-q6-3o') === 6 &&
                 numVal('s2-q6-4h') === 4 && numVal('s2-q6-4o') === 2;
      showFb('fb-s2-q6', ok, ok
        ? 'Helt riktig opptelling! 2 H₂O og 2 H₂ + O₂ har begge 4 H-atomer og 2 O-atomer. (+20 XP)'
        : 'Husk: Det store tallet foran ganger hele molekylet! 3 O₂ betyr 0 H og 3×2 = 6 O.',
        's2_q6', 20);
    }

    function checkSet2Q7() {
      const a = isPositiveRatio([numVal('s2-b1-a'), numVal('s2-b1-b'), numVal('s2-b1-c')], [2, 1, 2]);
      const b = isPositiveRatio([numVal('s2-b2-a'), numVal('s2-b2-b'), numVal('s2-b2-c')], [2, 1, 2]);
      const c = isPositiveRatio([numVal('s2-b3-a'), numVal('s2-b3-b'), numVal('s2-b3-c')], [2, 2, 1]);
      const d = isPositiveRatio([numVal('s2-b4-a'), numVal('s2-b4-b'), numVal('s2-b4-c')], [4, 3, 2]);
      const ok = a && b && c && d;
      showFb('fb-s2-q7', ok, ok
        ? 'Rått! Du klarte alle fire — inkludert utfordringen 4 Al + 3 O₂ → 2 Al₂O₃! (+30 XP)'
        : 'Status — a) ' + (a ? 'OK' : 'sjekk') + ', b) ' + (b ? 'OK' : 'sjekk') + ', c) ' + (c ? 'OK' : 'sjekk') + ', d) ' + (d ? 'OK' : 'sjekk') + '. Tips på d: 2 Al₂O₃ har 6 O-atomer, så du trenger 3 O₂.',
        's2_q7', 30);
    }

    function toggleH2OView() {
      const svg = document.getElementById('h2o-model-svg');
      if (!svg) return;
      svg.style.display = svg.style.display === 'none' ? 'block' : 'none';
    }

    function checkSet2Q8() {
      const ok = numVal('s2-q8-mg') === 40 && val('s2-q8-wool') === 'oksygen';
      showFb('fb-s2-q8', ok, ok
        ? 'Riktig! 24 g + 16 g = 40 g magnesiumoksid (massebevaring). Og stålull blir tyngre fordi den fanger oksygen fra lufta! (+20 XP)'
        : 'Regn sammen 24 g + 16 g for magnesiumoksidet, og tenk på hva stålulla reagerer med i lufta når den brenner.',
        's2_q8', 20);
    }

// ---------- BOOT (kjemi) ----------
window.naturfag.hooks.boot.push(function () { selectChemNode('atomer'); renderBondDemo(); renderDetective(); });
window.naturfag.hooks.render.push(renderElementBuilder, renderFlashcard, renderQuizQuestion);

// ---------- DYPLENKER TIL KJEMI-LABBEN ----------
// /8-trinn/kjemi/#oktettregelen åpner emnet i Kjemi-labben. Nøkler = ankre i emne-lista nederst på siden.
var LAB_DEEPLINKS = { atomer: 'atomer', periodesystemet: 'periode', oktettregelen: 'oktett', bindinger: 'bindinger', faser: 'faser', 'kjemiske-reaksjoner': 'reaksjon', massebevaring: 'masse' };
function openLabFromHash(scroll) {
  var key = (location.hash || '').replace('#', '');
  if (!LAB_DEEPLINKS[key] || !window.lab3cOpen) return;
  window.lab3cOpen(LAB_DEEPLINKS[key]);
  if (scroll) { var el = document.getElementById('lab3c'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
window.addEventListener('load', function () { setTimeout(function () { openLabFromHash(true); }, 50); });
window.addEventListener('hashchange', function () { openLabFromHash(true); });
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-lab]');
  if (!a) return;
  e.preventDefault();
  if (window.lab3cOpen) window.lab3cOpen(a.getAttribute('data-lab'));
  var el = document.getElementById('lab3c'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
