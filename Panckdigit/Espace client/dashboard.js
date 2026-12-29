/* =========================================================
   PANCKDIGIT — Tableau de bord
   Interactions réellement fonctionnelles côté frontend :
   - date du jour (réelle, calculée)
   - bascule de période avec deux jeux de données démo
     cohérents mathématiquement (7 jours / 30 jours)
   - marquage d'une action comme terminée (état local)
   - navigation des boutons d'action vers les modules concernés
   Les données affichées sont des données de démonstration
   clairement structurées, en attente de connexion à une
   véritable API. Aucun appel réseau n'est simulé.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Date du jour (réelle) ---------- */
  var dateEl = document.getElementById("topbarDate");
  if (dateEl) {
    var formatted = new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long"
    }).format(new Date());
    dateEl.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  /* =========================================================
     Jeux de données démo — cohérents mathématiquement.
     "30j" correspond au mois en cours (référence de l'Objectif
     mensuel et de la synthèse). "7j" est une fenêtre plus
     courte, avec ses propres variations.
     Point d'intégration futur : remplacer ces objets par les
     données réellement renvoyées par l'API PANCKDIGIT.
     ========================================================= */
  var PERIOD_DATA = {
    "30j": {
      ca: "190 000 FCFA", caDelta: "+8,2 %", caUp: true,
      depenses: "101 000 FCFA", depensesDelta: "+14,0 %", depensesAlert: true,
      benefice: "89 000 FCFA", beneficeDelta: "+2,3 %", beneficeUp: true,
      ventes: "27", ventesDelta: "+12,0 %", ventesUp: true,
      conversion: "4,3 %", conversionDelta: "-0,4 pt", conversionAlert: true,
      prospectsNote: "3 nouveaux ce mois"
    },
    "7j": {
      ca: "44 000 FCFA", caDelta: "+6,5 %", caUp: true,
      depenses: "23 500 FCFA", depensesDelta: "+11,0 %", depensesAlert: true,
      benefice: "20 500 FCFA", beneficeDelta: "+1,0 %", beneficeUp: true,
      ventes: "6", ventesDelta: "+9,0 %", ventesUp: true,
      conversion: "3,8 %", conversionDelta: "-0,6 pt", conversionAlert: true,
      prospectsNote: "2 nouveaux cette semaine"
    }
  };

  var periodButtons = Array.prototype.slice.call(document.querySelectorAll(".period-btn"));
  var kpiEls = {
    ca: document.querySelector('[data-kpi="ca"]'),
    depenses: document.querySelector('[data-kpi="depenses"]'),
    benefice: document.querySelector('[data-kpi="benefice"]'),
    ventes: document.querySelector('[data-kpi="ventes"]'),
    conversion: document.querySelector('[data-kpi="conversion"]')
  };
  var deltaEls = {
    ca: document.querySelector('[data-kpi-delta="ca"]'),
    depenses: document.querySelector('[data-kpi-delta="depenses"]'),
    benefice: document.querySelector('[data-kpi-delta="benefice"]'),
    ventes: document.querySelector('[data-kpi-delta="ventes"]'),
    conversion: document.querySelector('[data-kpi-delta="conversion"]')
  };
  var prospectsDeltaEl = document.querySelector('[data-kpi-delta="prospects"]');

  function arrowUp() {
    return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 18L18 6M18 6H9M18 6v9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function arrowDown() {
    return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 18H9M18 18V9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function applyPeriod(period) {
    var data = PERIOD_DATA[period];
    if (!data) return;

    if (kpiEls.ca) kpiEls.ca.textContent = data.ca;
    if (kpiEls.depenses) kpiEls.depenses.textContent = data.depenses;
    if (kpiEls.benefice) kpiEls.benefice.textContent = data.benefice;
    if (kpiEls.ventes) kpiEls.ventes.textContent = data.ventes;
    if (kpiEls.conversion) kpiEls.conversion.textContent = data.conversion;

    if (deltaEls.ca) {
      deltaEls.ca.className = "kpi-delta " + (data.caUp ? "is-up" : "is-down");
      deltaEls.ca.innerHTML = arrowUp() + data.caDelta;
    }
    if (deltaEls.depenses) {
      deltaEls.depenses.className = "kpi-delta is-down" + (data.depensesAlert ? " is-alert" : "");
      deltaEls.depenses.innerHTML = arrowDown() + data.depensesDelta;
    }
    if (deltaEls.benefice) {
      deltaEls.benefice.className = "kpi-delta " + (data.beneficeUp ? "is-up" : "is-down");
      deltaEls.benefice.innerHTML = arrowUp() + data.beneficeDelta;
    }
    if (deltaEls.ventes) {
      deltaEls.ventes.className = "kpi-delta " + (data.ventesUp ? "is-up" : "is-down");
      deltaEls.ventes.innerHTML = arrowUp() + data.ventesDelta;
    }
    if (deltaEls.conversion) {
      deltaEls.conversion.className = "kpi-delta is-down" + (data.conversionAlert ? " is-alert" : "");
      deltaEls.conversion.innerHTML = arrowDown() + data.conversionDelta;
    }
    if (prospectsDeltaEl) prospectsDeltaEl.textContent = data.prospectsNote;
  }

  periodButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      periodButtons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      applyPeriod(btn.getAttribute("data-period"));
    });
  });

  /* ---------- Marquer une action comme terminée ---------- */
  document.querySelectorAll(".action-num").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var row = btn.closest(".today-action");
      var isDone = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", String(!isDone));
      if (row) row.classList.toggle("is-done", !isDone);
    });
  });

  /* ---------- Navigation des boutons d'action ---------- */
  var ACTION_TARGETS = {
    prospects: "ventes.html",
    campagne: "adgenius.html",
    depense: "finance.html",
    objectif: "objectifs.html"
  };

  document.querySelectorAll(".today-action").forEach(function (row) {
    var key = row.getAttribute("data-action");
    var btn = row.querySelector(".action-btn");
    var target = ACTION_TARGETS[key];
    if (btn && target) {
      btn.addEventListener("click", function () {
        window.location.href = target;
      });
    }
  });
})();