/* =========================================================
   PANCKDIGIT — Page Confidentialité
   Interactions locales à cette page uniquement :
   - section active dans le sommaire (scroll spy)
   - défilement fluide vers les ancres
   - fermeture du sommaire mobile après clic
   - bouton "retour en haut"
   - barre de progression de lecture
   Le menu mobile principal (hamburger) est géré par script.js.
   ========================================================= */
(function () {
  "use strict";

  var sections = Array.prototype.slice.call(document.querySelectorAll(".legal-section"));
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.legal-toc a[data-toc]'));
  var mobileToc = document.querySelector(".legal-toc-mobile");
  var backToTop = document.getElementById("backToTop");
  var progressBar = document.getElementById("readingProgressBar");
  var legalContent = document.querySelector(".legal-content");

  if (!sections.length) return;

  /* ---------- Défilement fluide + fermeture accordéon mobile ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      var target = id && id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (mobileToc && mobileToc.hasAttribute("open")) {
        mobileToc.removeAttribute("open");
      }
      history.replaceState(null, "", id);
    });
  });

  /* ---------- Section active dans le sommaire (scroll spy) ---------- */
  if (tocLinks.length && "IntersectionObserver" in window) {
    var activeId = null;

    var setActive = function (id) {
      if (id === activeId) return;
      activeId = id;
      tocLinks.forEach(function (link) {
        var isActive = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", isActive);
      });
    };

    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        if (visible.length) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: "-110px 0px -60% 0px", threshold: 0 }
    );

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- Bouton retour en haut ---------- */
  if (backToTop) {
    var toggleBackToTop = function () {
      var shouldShow = window.scrollY > 480;
      backToTop.classList.toggle("is-visible", shouldShow);
    };
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Barre de progression de lecture ---------- */
  if (progressBar && legalContent) {
    var updateProgress = function () {
      var rect = legalContent.getBoundingClientRect();
      var contentHeight = legalContent.offsetHeight - window.innerHeight;
      var scrolled = -rect.top;
      var ratio = 0;
      if (contentHeight > 0) {
        ratio = Math.min(Math.max(scrolled / contentHeight, 0), 1);
      }
      progressBar.style.width = (ratio * 100) + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }
})();