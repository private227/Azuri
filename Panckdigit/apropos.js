/* =========================================================
   PANCKDIGIT — a-propos.js
   Comportements de la page « À propos de nous » :
   menu mobile fonctionnel + révélation au scroll.
   Fichier autonome (pas de dépendance à js/script.js).
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Menu mobile ---------- */
  var hamburgerBtn = document.getElementById("hamburgerBtn");
  var mobileNav = document.getElementById("mobileNav");

  function openMenu() {
    mobileNav.classList.add("is-open");
    hamburgerBtn.setAttribute("aria-expanded", "true");
    hamburgerBtn.setAttribute("aria-label", "Fermer le menu de navigation");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    mobileNav.classList.remove("is-open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    hamburgerBtn.setAttribute("aria-label", "Ouvrir le menu de navigation");
    document.body.style.overflow = "";
  }

  if (hamburgerBtn && mobileNav) {
    hamburgerBtn.addEventListener("click", function () {
      var isOpen = mobileNav.classList.contains("is-open");
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    /* Fermeture après clic sur un lien */
    var mobileLinks = mobileNav.querySelectorAll("a");
    mobileLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    /* Fermeture avec la touche Échap */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        closeMenu();
        hamburgerBtn.focus();
      }
    });

    /* Fermeture automatique si la fenêtre repasse en desktop */
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && mobileNav.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  /* ---------- Révélation douce des sections au scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Ombre légère du header au scroll ---------- */
  var header = document.querySelector(".header");
  if (header) {
    window.addEventListener("scroll", function () {
      header.style.boxShadow = window.scrollY > 8 ? "0 1px 0 rgba(14,18,32,0.04)" : "none";
    });
  }
})();