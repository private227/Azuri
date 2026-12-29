/* =========================================================
   PANCKDIGIT — tarifs.js
   Centralized pricing data + monthly/annual toggle.
   Edit PRICING_DATA below to update prices everywhere on
   this page without touching the HTML.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Centralized pricing data (FCFA) ---------- */
  var PRICING_DATA = {
    gratuit: { monthly: 0, annualMonthly: 0 },
    pro: { monthly: 15000, annualMonthly: 12000 },
    business: { monthly: 35000, annualMonthly: 28000 }
  };

  function formatFCFA(n) {
    if (n === 0) return "0";
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  var toggle = document.querySelector(".switch");
  var priceCards = document.querySelectorAll("[data-plan]");

  function render(isAnnual) {
    priceCards.forEach(function (card) {
      var plan = card.getAttribute("data-plan");
      var data = PRICING_DATA[plan];
      if (!data) return;

      var amountEl = card.querySelector(".price-amount");
      var noteEl = card.querySelector(".price-annual-note");
      var value = isAnnual ? data.annualMonthly : data.monthly;

      amountEl.innerHTML =
        '<span class="currency">FCFA</span>' + formatFCFA(value) + "<span>/mois</span>";

      if (noteEl) {
        if (isAnnual && data.annualMonthly > 0) {
          var annualTotal = data.annualMonthly * 12;
          noteEl.textContent = "Facturé " + formatFCFA(annualTotal) + " FCFA / an";
          noteEl.classList.add("show");
        } else {
          noteEl.classList.remove("show");
        }
      }
    });
  }

  if (toggle) {
    render(false);

    /* js/script.js (loaded before this file) already flips
       aria-checked and the toggle labels on click. We only need
       to re-render the FCFA amounts once that state has changed. */
    toggle.addEventListener("click", function () {
      var isAnnual = toggle.getAttribute("aria-checked") === "true";
      render(isAnnual);
    });
  }
})();