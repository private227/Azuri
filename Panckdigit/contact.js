/* =========================================================
   PANCKDIGIT — Page Contact
   Validation réelle, messages d'erreur humains, gestion des
   états loading / succès / erreur. Aucune donnée n'est
   envoyée à un serveur : handleSubmit() est le point
   d'intégration clairement identifié pour une future API.
   Le menu mobile principal (hamburger) est géré par script.js.
   ========================================================= */
(function () {
  "use strict";

  var form = document.getElementById("contactForm");
  if (!form) return;

  var fields = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    subject: document.getElementById("subject"),
    requestType: document.getElementById("requestType"),
    message: document.getElementById("message")
  };

  var submitBtn = document.getElementById("submitBtn");
  var globalError = document.getElementById("formGlobalError");
  var successPanel = document.getElementById("formSuccess");
  var newMessageBtn = document.getElementById("newMessageBtn");
  var charCounter = document.getElementById("charCounter");
  var reasonRows = document.querySelectorAll(".reason-row");

  var MESSAGE_MAX = 1000;

  /* ---------- Messages d'erreur humains ---------- */
  var ERRORS = {
    firstName: "Veuillez renseigner votre prénom.",
    lastName: "Veuillez renseigner votre nom.",
    emailRequired: "Veuillez renseigner votre adresse e-mail.",
    emailInvalid: "Cette adresse e-mail ne semble pas valide.",
    subject: "Veuillez indiquer l'objet de votre message.",
    requestType: "Veuillez sélectionner un type de demande.",
    messageRequired: "Veuillez décrire votre demande.",
    messageTooShort: "Votre message est un peu court — quelques détails de plus nous aideraient.",
    messageTooLong: "Votre message dépasse la limite de " + MESSAGE_MAX + " caractères."
  };

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- Utilitaires d'affichage des erreurs ---------- */
  function showError(field, message) {
    var errorEl = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add("is-visible");
    }
  }

  function clearError(field) {
    var errorEl = document.getElementById(field.id + "-error");
    field.removeAttribute("aria-invalid");
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.remove("is-visible");
    }
  }

  /* ---------- Validation par champ ---------- */
  function validateField(field) {
    var value = field.value.trim();

    switch (field.id) {
      case "firstName":
        if (!value) { showError(field, ERRORS.firstName); return false; }
        break;
      case "lastName":
        if (!value) { showError(field, ERRORS.lastName); return false; }
        break;
      case "email":
        if (!value) { showError(field, ERRORS.emailRequired); return false; }
        if (!EMAIL_RE.test(value)) { showError(field, ERRORS.emailInvalid); return false; }
        break;
      case "subject":
        if (!value) { showError(field, ERRORS.subject); return false; }
        break;
      case "requestType":
        if (!value) { showError(field, ERRORS.requestType); return false; }
        break;
      case "message":
        if (!value) { showError(field, ERRORS.messageRequired); return false; }
        if (value.length < 10) { showError(field, ERRORS.messageTooShort); return false; }
        if (value.length > MESSAGE_MAX) { showError(field, ERRORS.messageTooLong); return false; }
        break;
    }

    clearError(field);
    return true;
  }

  function validateAll() {
    var isValid = true;
    var firstInvalid = null;

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      var fieldValid = validateField(field);
      if (!fieldValid && !firstInvalid) firstInvalid = field;
      if (!fieldValid) isValid = false;
    });

    if (firstInvalid) firstInvalid.focus();
    return isValid;
  }

  /* ---------- Validation live (au blur, puis en continu si déjà en erreur) ---------- */
  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    field.addEventListener("blur", function () { validateField(field); });
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
    field.addEventListener("change", function () {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  /* ---------- Compteur de caractères ---------- */
  if (charCounter && fields.message) {
    var updateCounter = function () {
      var len = fields.message.value.length;
      charCounter.textContent = len + " / " + MESSAGE_MAX;
      charCounter.classList.toggle("is-near-limit", len >= MESSAGE_MAX * 0.85 && len < MESSAGE_MAX);
      charCounter.classList.toggle("is-at-limit", len >= MESSAGE_MAX);
    };
    fields.message.addEventListener("input", updateCounter);
    updateCounter();
  }

  /* ---------- Sélection rapide du motif (colonne de gauche) ---------- */
  reasonRows.forEach(function (row) {
    row.addEventListener("click", function () {
      var reason = row.getAttribute("data-reason");
      if (fields.requestType && reason) {
        fields.requestType.value = reason;
        clearError(fields.requestType);
      }
      reasonRows.forEach(function (r) { r.classList.remove("is-selected"); });
      row.classList.add("is-selected");

      if (fields.subject) fields.subject.focus();
    });
  });

  /* =========================================================
     Point d'intégration API — à connecter à un backend réel.
     Cette fonction ne doit PAS simuler un envoi tant qu'aucun
     service n'est réellement branché : elle doit uniquement
     réaliser l'appel réseau et retourner sa résultante.
     ========================================================= */
  function handleSubmit(payload) {
    // TODO : connecter l'API de contact PANCKDIGIT ici, par exemple :
    // return fetch("/api/contact", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(payload)
    // }).then(function (response) {
    //   if (!response.ok) throw new Error("Échec de l'envoi");
    //   return response.json();
    // });

    return Promise.reject(
      new Error("Aucun service de contact n'est actuellement connecté à ce formulaire.")
    );
  }

  /* ---------- États UI ---------- */
  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
  }

  function showGlobalError(message) {
    if (!globalError) return;
    globalError.querySelector("span").textContent =
      message || "Une erreur est survenue. Merci de réessayer dans quelques instants.";
    globalError.hidden = false;
  }

  function hideGlobalError() {
    if (globalError) globalError.hidden = true;
  }

  function showSuccess() {
    form.hidden = true;
    if (successPanel) successPanel.hidden = false;
  }

  function resetForm() {
    form.reset();
    Object.keys(fields).forEach(function (key) { clearError(fields[key]); });
    reasonRows.forEach(function (r) { r.classList.remove("is-selected"); });
    if (charCounter) charCounter.textContent = "0 / " + MESSAGE_MAX;
    form.hidden = false;
    if (successPanel) successPanel.hidden = true;
    hideGlobalError();
  }

  if (newMessageBtn) {
    newMessageBtn.addEventListener("click", resetForm);
  }

  /* ---------- Soumission ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideGlobalError();

    if (!validateAll()) return;

    var payload = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(),
      subject: fields.subject.value.trim(),
      requestType: fields.requestType.value,
      message: fields.message.value.trim()
    };

    setLoading(true);

    handleSubmit(payload)
      .then(function () {
        setLoading(false);
        showSuccess();
      })
      .catch(function (err) {
        setLoading(false);
        showGlobalError(err && err.message ? err.message : null);
      });
  });
})();