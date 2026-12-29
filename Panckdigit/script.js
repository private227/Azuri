/* =========================================================
   PANCKDIGIT — script.js
   Mobile menu, FAQ accordion, pricing toggle, small reveals.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector(".mobile-nav");

  function openMenu() {
    if (!toggle || !mobileNav) return;
    mobileNav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    if (!toggle || !mobileNav) return;
    mobileNav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) {
        closeMenu();
      }
    });
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach(function (item) {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    const inner = item.querySelector(".faq-answer-inner");
    if (!question || !answer || !inner) return;

    question.addEventListener("click", function () {
      const isOpen = item.getAttribute("data-open") === "true";

      faqItems.forEach(function (other) {
        if (other !== item) {
          other.setAttribute("data-open", "false");
          other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
          other.querySelector(".faq-answer").style.height = "0px";
        }
      });

      if (isOpen) {
        item.setAttribute("data-open", "false");
        question.setAttribute("aria-expanded", "false");
        answer.style.height = "0px";
      } else {
        item.setAttribute("data-open", "true");
        question.setAttribute("aria-expanded", "true");
        answer.style.height = inner.offsetHeight + "px";
      }
    });
  });

  /* ---------- Pricing toggle (monthly / annual) ---------- */
  const priceSwitch = document.querySelector(".switch");
  const monthlyAmounts = document.querySelectorAll("[data-monthly]");

  if (priceSwitch) {
    priceSwitch.addEventListener("click", function () {
      const isAnnual = priceSwitch.getAttribute("aria-checked") === "true";
      priceSwitch.setAttribute("aria-checked", String(!isAnnual));

      document.querySelectorAll(".pricing-toggle span").forEach(function (label) {
        label.classList.toggle("active");
      });

      monthlyAmounts.forEach(function (el) {
        const monthly = el.getAttribute("data-monthly");
        const annual = el.getAttribute("data-annual");
        el.textContent = !isAnnual ? annual : monthly;
      });
    });
  }

  /* ---------- Section reveal on scroll (single subtle pass) ---------- */
  const revealTargets = document.querySelectorAll(".section-head, .card, .step-card, .price-card, .problem-card");

  if ("IntersectionObserver" in window && revealTargets.length) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "none";
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealTargets.forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      el.style.transition = "opacity .5s ease, transform .5s ease";
      io.observe(el);
    });
  }
})();