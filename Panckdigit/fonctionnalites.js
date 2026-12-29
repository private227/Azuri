/* =========================================================
   PANCKDIGIT — fonctionnalites.js
   Page-specific micro-interactions. Mobile menu and FAQ
   behaviors are already handled by js/script.js.
   ========================================================= */

(function () {
  "use strict";

  /* Animate the streak dots once the gamification section is visible */
  const streak = document.querySelector(".streak-track");
  if (streak && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const dots = entry.target.querySelectorAll(".streak-dot");
            dots.forEach(function (dot, i) {
              setTimeout(function () {
                if (dot.classList.contains("will-activate")) {
                  dot.classList.add("on");
                }
              }, i * 70);
            });
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    io.observe(streak);
  }
})();