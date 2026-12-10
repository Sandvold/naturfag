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
    function jumpToSection(id) {
      const target = document.getElementById(id);
      if (!target) return;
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


document.addEventListener('DOMContentLoaded', function () {
  if (window.lucide) window.lucide.createIcons();
  runHooks('boot');
  loadAppState();
});
