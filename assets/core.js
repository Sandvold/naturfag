// Felles for alle sider: fremdrift (XP), tema, HUD og hjelpefunksjoner.
// Fremdriften lagres i localStorage og deles mellom alle sidene på domenet.
window.naturfag = window.naturfag || { hooks: { boot: [], render: [], reset: [] } };
function runHooks(name) {
  (window.naturfag.hooks[name] || []).forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
}
    const STORAGE_KEY = 'naturfag_lab_state_v2';
    let appState = {
      xp: 0,
      solvedIds: [],
      masteredCards: [],
      currentElementZ: 11,
      quizIndex: 0,
      quizStreak: 0
    };

    function loadAppState() {
      try {
        const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            appState = Object.assign({}, appState, parsed);
          }
        }
      } catch (e) {
        // Ignore storage errors gracefully
      }
      const z = Number(appState.currentElementZ);
      appState.currentElementZ = (Number.isInteger(z) && z >= 1 && z <= 18) ? z : 11;
      if (!Array.isArray(appState.solvedIds)) appState.solvedIds = [];
      if (!Array.isArray(appState.masteredCards)) appState.masteredCards = [];

      if (appState.theme) setTheme(appState.theme);
      updateHud();
      runHooks('render');
    }

    function saveAppState() {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        }
      } catch (e) {
        // Ignore storage errors gracefully
      }
    }

    function updateHud() {
      const xpEl = document.getElementById('hud-xp');
      const doneEl = document.getElementById('hud-done');
      if (xpEl) xpEl.textContent = String(appState.xp || 0);
      if (doneEl) doneEl.textContent = String((appState.solvedIds || []).length);
    }

    function awardTask(taskId, points) {
      if (!appState.solvedIds) appState.solvedIds = [];
      if (appState.solvedIds.indexOf(taskId) === -1) {
        appState.solvedIds.push(taskId);
        appState.xp = (appState.xp || 0) + points;
        updateHud();
        saveAppState();
      }
    }

    function resetProgress(btn) {
      if (!btn) return;
      if (btn.dataset.armed !== 'true') {
        btn.dataset.armed = 'true';
        btn.textContent = 'Trykk igjen for å nullstille';
        setTimeout(function() {
          if (btn.dataset.armed === 'true') {
            btn.dataset.armed = 'false';
            btn.textContent = 'Nullstill fremdrift';
          }
        }, 4000);
        return;
      }
      btn.dataset.armed = 'false';
      btn.textContent = 'Nullstill fremdrift';
      appState = { xp: 0, solvedIds: [], masteredCards: [], currentElementZ: 11, quizIndex: 0, quizStreak: 0 };
      if (appState.theme) setTheme(appState.theme);
      updateHud();
      runHooks('render');
      runHooks('reset');
      if (window.lab3cReset) window.lab3cReset();
      saveAppState();
    }

    // ---------- MIND MAP NAVIGATION ----------
    function openDetailsAncestors(el) {
      var cur = el;
      while (cur) {
        if (cur.tagName === 'DETAILS') cur.open = true;
        cur = cur.parentElement;
      }
    }

    function jumpToSection(id) {
      const target = document.getElementById(id);
      if (!target) return;
      openDetailsAncestors(target);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.add('highlight-pulse');
      setTimeout(function() {
        target.classList.remove('highlight-pulse');
      }, 1400);
    }

    // ---------- THEME SWITCHER ----------
    function setTheme(themeName) {
      const valid = ['emerald', 'ocean', 'berry'];
      const chosen = valid.indexOf(themeName) !== -1 ? themeName : 'emerald';
      if (chosen === 'emerald') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', chosen);
      }
      const btns = document.querySelectorAll('[data-theme-btn]');
      for (let i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].getAttribute('data-theme-btn') === chosen);
      }
      appState.theme = chosen;
      saveAppState();
    }

    // ---------- SITE SEARCH (#tags + fritekst på hele siden) ----------
    function initSiteSearch() {
      var input = document.getElementById('site-search-input');
      var box = document.getElementById('site-search-results');
      if (!input || !box) return;
      var indexData = null, loading = false, waiters = [], activeIdx = -1, currentMatches = [];

      function escHtml(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      function norm(s) {
        return String(s || '').toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a');
      }
      function loadIndex(cb) {
        if (indexData) { cb(indexData); return; }
        waiters.push(cb);
        if (loading) return;
        loading = true;
        fetch('/assets/search-index.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (d) {
          indexData = Array.isArray(d) ? d : [];
          loading = false;
          var list = waiters.slice(); waiters = [];
          list.forEach(function (fn) { fn(indexData); });
        }).catch(function () {
          indexData = [];
          loading = false;
          var list = waiters.slice(); waiters = [];
          list.forEach(function (fn) { fn(indexData); });
        });
      }
      function closeResults() {
        box.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        activeIdx = -1;
      }
      function navigateTo(url) {
        closeResults();
        var parts = url.split('#');
        var targetPath = parts[0] || '/';
        var hash = parts[1] || '';
        var curPath = location.pathname.replace(/index\.html$/, '');
        if (hash && curPath === targetPath && document.getElementById(hash)) {
          try { history.replaceState(null, '', '#' + hash); } catch (e) {}
          jumpToSection(hash);
        } else {
          location.href = url;
        }
      }
      function render(rawQuery) {
        var q = rawQuery.trim();
        if (!q) { closeResults(); return; }
        loadIndex(function (items) {
          var isHashOnly = q === '#';
          var tokens = isHashOnly ? [] : q.toLowerCase().split(/\s+/).map(function (w) { return w.replace(/^#+/, ''); }).filter(Boolean);
          var scored = [];
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (isHashOnly) {
              if (it.tags && it.tags.length) scored.push({ item: it, score: it.u.indexOf('#') !== -1 ? 10 : 5 });
              continue;
            }
            var titleL = it.t.toLowerCase(), titleN = norm(it.t);
            var descL = (it.d || '').toLowerCase(), descN = norm(it.d || '');
            var catL = (it.k || '').toLowerCase(), catN = norm(it.k || '');
            var tags = it.tags || [];
            var ok = true, score = 0;
            for (var k = 0; k < tokens.length; k++) {
              var tok = tokens[k], tokN = norm(tok);
              var mScore = 0;
              for (var ti = 0; ti < tags.length; ti++) {
                if (tags[ti] === tok || tags[ti] === tokN) { mScore = Math.max(mScore, 24); break; }
                if (tags[ti].indexOf(tok) === 0 || tags[ti].indexOf(tokN) === 0) mScore = Math.max(mScore, 16);
                else if (tags[ti].indexOf(tok) !== -1 || tags[ti].indexOf(tokN) !== -1) mScore = Math.max(mScore, 10);
              }
              if (titleL.indexOf(tok) === 0 || titleN.indexOf(tokN) === 0) mScore = Math.max(mScore, 22);
              else if (titleL.indexOf(tok) !== -1 || titleN.indexOf(tokN) !== -1) mScore = Math.max(mScore, 14);
              if (catL.indexOf(tok) !== -1 || catN.indexOf(tokN) !== -1) mScore = Math.max(mScore, 8);
              if (descL.indexOf(tok) !== -1 || descN.indexOf(tokN) !== -1) mScore = Math.max(mScore, 5);
              if (!mScore) { ok = false; break; }
              score += mScore;
            }
            if (ok) scored.push({ item: it, score: score });
          }
          scored.sort(function (a, b) { return b.score - a.score; });
          currentMatches = scored.slice(0, 8).map(function (s) { return s.item; });
          activeIdx = -1;
          if (!currentMatches.length) {
            box.innerHTML = '<p class="search-empty">Ingen treff for «' + escHtml(q) + '». Prøv f.eks. #atom, #quiz, #teoribok eller #evolusjon.</p>';
          } else {
            box.innerHTML = currentMatches.map(function (it, idx) {
              var tagHtml = (it.tags || []).slice(0, 3).map(function (tg) {
                return '<span class="search-tag">#' + escHtml(tg) + '</span>';
              }).join('');
              return '<a class="search-item" role="option" data-idx="' + idx + '" href="' + escHtml(it.u) + '">' +
                '<div class="search-item-top"><span class="search-item-title">' + escHtml(it.t) + '</span><span class="search-item-cat">' + escHtml(it.k) + '</span></div>' +
                (it.d ? '<p class="search-item-desc">' + escHtml(it.d) + '</p>' : '') +
                (tagHtml ? '<div class="search-item-tags">' + tagHtml + '</div>' : '') +
              '</a>';
            }).join('');
          }
          box.hidden = false;
          input.setAttribute('aria-expanded', 'true');
        });
      }

      input.addEventListener('focus', function () {
        loadIndex(function () {});
        if (input.value.trim()) render(input.value);
      });
      input.addEventListener('input', function () { render(input.value); });
      input.addEventListener('keydown', function (e) {
        if (box.hidden) return;
        var links = box.querySelectorAll('.search-item');
        if (e.key === 'Escape') { closeResults(); input.blur(); return; }
        if (!links.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          activeIdx = (activeIdx + 1) % links.length;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          activeIdx = (activeIdx <= 0 ? links.length : activeIdx) - 1;
        } else if (e.key === 'Enter') {
          e.preventDefault();
          var pick = currentMatches[activeIdx >= 0 ? activeIdx : 0];
          if (pick) navigateTo(pick.u);
          return;
        } else {
          return;
        }
        links.forEach(function (a, i) { a.classList.toggle('active', i === activeIdx); });
        if (links[activeIdx]) links[activeIdx].scrollIntoView({ block: 'nearest' });
      });
      box.addEventListener('click', function (e) {
        var a = e.target.closest('.search-item');
        if (!a) return;
        e.preventDefault();
        navigateTo(a.getAttribute('href'));
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.site-search')) closeResults();
      });
    }


document.addEventListener('DOMContentLoaded', function () {
  if (window.lucide) window.lucide.createIcons();
  initSiteSearch();
  if (location.hash && location.hash.length > 1) {
    var hEl = document.getElementById(location.hash.slice(1));
    if (hEl) openDetailsAncestors(hEl);
  }
  runHooks('boot');
  loadAppState();
});
