/* =========================================================
   PANCKDIGIT — faq.js
   Live search + category filtering for the FAQ page.
   Accordion open/close behavior is handled globally by
   js/script.js (shared across the site).
   ========================================================= */

(function () {
  "use strict";

  var searchWrap = document.querySelector(".faq-search");
  var searchInput = document.getElementById("faq-search");
  var searchClear = document.querySelector(".search-clear");
  var catButtons = document.querySelectorAll(".faq-cat-btn");
  var groups = document.querySelectorAll(".faq-group");
  var items = document.querySelectorAll(".faq-list.premium .faq-item");
  var noResults = document.querySelector(".faq-no-results");
  var faqSection = document.querySelector(".faq-groups");

  if (!items.length) return;

  var state = { category: "toutes", search: "" };

  function applyFilters() {
    var visibleTotal = 0;

    items.forEach(function (item) {
      var matchesCategory =
        state.category === "toutes" || item.getAttribute("data-category") === state.category;
      var matchesSearch =
        state.search === "" || item.textContent.toLowerCase().indexOf(state.search) !== -1;
      var visible = matchesCategory && matchesSearch;

      item.style.display = visible ? "" : "none";
      if (visible) visibleTotal++;
    });

    groups.forEach(function (group) {
      var visibleInGroup = 0;
      group.querySelectorAll(".faq-item").forEach(function (item) {
        if (item.style.display !== "none") visibleInGroup++;
      });
      group.style.display = visibleInGroup > 0 ? "" : "none";
    });

    if (noResults) {
      noResults.classList.toggle("show", visibleTotal === 0);
    }
  }

  /* ---------- Search ---------- */
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      state.search = searchInput.value.trim().toLowerCase();
      if (searchWrap) searchWrap.classList.toggle("has-value", searchInput.value.length > 0);
      applyFilters();
    });

    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        searchInput.value = "";
        state.search = "";
        if (searchWrap) searchWrap.classList.remove("has-value");
        applyFilters();
      }
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener("click", function () {
      searchInput.value = "";
      state.search = "";
      if (searchWrap) searchWrap.classList.remove("has-value");
      applyFilters();
      searchInput.focus();
    });
  }

  /* ---------- Categories ---------- */
  catButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      catButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", "false");
      });
      btn.setAttribute("aria-pressed", "true");
      state.category = btn.getAttribute("data-category");
      applyFilters();

      if (faqSection) {
        faqSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  applyFilters();
})();