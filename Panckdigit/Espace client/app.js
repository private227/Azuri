(function () {
  'use strict';

  var shell = document.querySelector('.app-shell');
  if (!shell) return;

  /* ---------- Sidebar : tiroir mobile ---------- */
  var mobileToggle = document.querySelector('.sidebar-toggle-mobile');
  var backdrop = document.querySelector('.app-sidebar-backdrop');

  function openMobileSidebar() {
    shell.classList.add('is-mobile-open');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileSidebar() {
    shell.classList.remove('is-mobile-open');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (mobileToggle) {
    mobileToggle.addEventListener('click', function () {
      shell.classList.contains('is-mobile-open') ? closeMobileSidebar() : openMobileSidebar();
    });
  }
  if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && shell.classList.contains('is-mobile-open')) closeMobileSidebar();
  });

  /* ---------- Sidebar : réduction desktop ---------- */
  var collapseBtn = document.querySelector('.sidebar-collapse-btn');
  if (collapseBtn) {
    var savedState = window.localStorage ? null : null; // pas de persistance : état en mémoire uniquement pour cette session
    collapseBtn.addEventListener('click', function () {
      var collapsed = shell.classList.toggle('is-collapsed');
      collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });
  }

  /* ---------- Menus déroulants génériques (notifications, profil) ---------- */
  var dropdownTriggers = document.querySelectorAll('[data-dropdown-trigger]');
  dropdownTriggers.forEach(function (trigger) {
    var targetId = trigger.getAttribute('data-dropdown-trigger');
    var panel = document.getElementById(targetId);
    if (!panel) return;

    function close() {
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
    function open() {
      document.querySelectorAll('[data-dropdown-panel]').forEach(function (p) { p.hidden = true; });
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
    }
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      panel.hidden ? open() : close();
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { close(); trigger.focus(); }
    });
  });

  /* ---------- Marquer le lien de navigation actif ---------- */
  var currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.app-nav-link').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();
const sidebar = document.getElementById('sidebar');
const toggleBtn = document.getElementById('sidebarMobileToggle');
const overlay = document.getElementById('sidebarOverlay');

toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('sidebar-mobile-open');
  const isOpen = document.body.classList.contains('sidebar-mobile-open');
  toggleBtn.setAttribute('aria-expanded', isOpen);
});

overlay.addEventListener('click', () => {
  document.body.classList.remove('sidebar-mobile-open');
  toggleBtn.setAttribute('aria-expanded', 'false');
});