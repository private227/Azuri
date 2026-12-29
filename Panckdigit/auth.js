/* =========================================================
   PANCKDIGIT — auth.js
   Comportements partagés des pages d'authentification :
   connexion.html / inscription.html / mot-de-passe-oublie.html

   IMPORTANT : ceci est une validation FRONTEND uniquement.
   Aucune authentification réelle n'est effectuée ici.
   Aucun mot de passe n'est stocké (localStorage/sessionStorage/cookies).
   Les fonctions ci-dessous sont prêtes à être connectées à une
   véritable API/backend plus tard (voir handleLogin / handleRegister /
   handleForgotPassword).
   ========================================================= */
(function () {
  "use strict";

  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var MIN_PASSWORD_LENGTH = 8;

  /* ---------------------------------------------------------
     Utilitaires de validation / affichage d'erreurs
     --------------------------------------------------------- */
  function setFieldError(fieldWrap, message) {
    if (!fieldWrap) return;
    fieldWrap.classList.add("has-error");
    var errorEl = fieldWrap.querySelector(".field-error");
    if (errorEl) {
      errorEl.querySelector("span").textContent = message;
    }
    var input = fieldWrap.querySelector("input");
    if (input) input.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(fieldWrap) {
    if (!fieldWrap) return;
    fieldWrap.classList.remove("has-error");
    var input = fieldWrap.querySelector("input");
    if (input) input.removeAttribute("aria-invalid");
  }

  function clearAllErrors(form) {
    form.querySelectorAll(".form-field").forEach(function (field) {
      clearFieldError(field);
    });
  }

  function focusFirstError(form) {
    var firstError = form.querySelector(".form-field.has-error input");
    if (firstError) firstError.focus();
  }

  /* ---------------------------------------------------------
     Afficher / masquer le mot de passe
     --------------------------------------------------------- */
  function initPasswordToggles() {
    var toggles = document.querySelectorAll(".password-toggle");
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-target");
        var input = document.getElementById(targetId);
        if (!input) return;

        var isVisible = input.getAttribute("type") === "text";
        input.setAttribute("type", isVisible ? "password" : "text");
        btn.setAttribute("aria-pressed", String(!isVisible));
        btn.setAttribute(
          "aria-label",
          !isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"
        );
      });
    });
  }

  /* ---------------------------------------------------------
     Formulaire de connexion
     --------------------------------------------------------- */
  function initLoginForm() {
    var form = document.getElementById("login-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearAllErrors(form);

      var emailField = form.querySelector('[data-field="email"]');
      var passwordField = form.querySelector('[data-field="password"]');
      var email = form.querySelector("#login-email").value.trim();
      var password = form.querySelector("#login-password").value;

      var hasError = false;

      if (!email) {
        setFieldError(emailField, "Veuillez renseigner votre adresse email.");
        hasError = true;
      } else if (!EMAIL_REGEX.test(email)) {
        setFieldError(emailField, "Cette adresse email n'est pas valide.");
        hasError = true;
      }

      if (!password) {
        setFieldError(passwordField, "Veuillez renseigner votre mot de passe.");
        hasError = true;
      }

      if (hasError) {
        focusFirstError(form);
        return;
      }

      handleLogin({ email: email, password: password }, form);
    });
  }

  /**
   * Point d'intégration backend pour la connexion.
   * Remplacez ce corps par un véritable appel API lorsque le
   * backend d'authentification sera disponible.
   */
  function handleLogin(credentials, form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    setButtonLoading(submitBtn, "Connexion...");

    // Emplacement prévu pour l'appel API réel, par exemple :
    // fetch('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) })
    window.setTimeout(function () {
      resetButtonLoading(submitBtn, "Se connecter");
      // Aucune session n'est réellement créée : ceci est une démonstration frontend.
      console.log("[PANCKDIGIT] Connexion simulée pour :", credentials.email);
    }, 900);
  }

  /* ---------------------------------------------------------
     Formulaire d'inscription
     --------------------------------------------------------- */
  function initRegisterForm() {
    var form = document.getElementById("register-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearAllErrors(form);

      var firstnameField = form.querySelector('[data-field="firstname"]');
      var emailField = form.querySelector('[data-field="email"]');
      var passwordField = form.querySelector('[data-field="password"]');
      var confirmField = form.querySelector('[data-field="confirm-password"]');
      var termsField = form.querySelector('[data-field="terms"]');

      var firstname = form.querySelector("#register-firstname").value.trim();
      var email = form.querySelector("#register-email").value.trim();
      var password = form.querySelector("#register-password").value;
      var confirmPassword = form.querySelector("#register-confirm-password").value;
      var termsInput = form.querySelector("#register-terms");
      var termsAccepted = termsInput ? termsInput.checked : true;

      var hasError = false;

      if (!firstname) {
        setFieldError(firstnameField, "Veuillez renseigner votre prénom.");
        hasError = true;
      }

      if (!email) {
        setFieldError(emailField, "Veuillez renseigner votre adresse email.");
        hasError = true;
      } else if (!EMAIL_REGEX.test(email)) {
        setFieldError(emailField, "Cette adresse email n'est pas valide.");
        hasError = true;
      }

      if (!password) {
        setFieldError(passwordField, "Veuillez choisir un mot de passe.");
        hasError = true;
      } else if (password.length < MIN_PASSWORD_LENGTH) {
        setFieldError(
          passwordField,
          "Votre mot de passe doit contenir au moins " + MIN_PASSWORD_LENGTH + " caractères."
        );
        hasError = true;
      }

      if (!confirmPassword) {
        setFieldError(confirmField, "Veuillez confirmer votre mot de passe.");
        hasError = true;
      } else if (password && confirmPassword !== password) {
        setFieldError(confirmField, "Les mots de passe ne correspondent pas.");
        hasError = true;
      }

      if (termsField && !termsAccepted) {
        setFieldError(termsField, "Veuillez accepter les conditions d'utilisation.");
        hasError = true;
      }

      if (hasError) {
        focusFirstError(form);
        return;
      }

      handleRegister(
        { firstname: firstname, email: email, password: password },
        form
      );
    });
  }

  /**
   * Point d'intégration backend pour l'inscription.
   */
  function handleRegister(data, form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    setButtonLoading(submitBtn, "Création du compte...");

    // Emplacement prévu pour l'appel API réel, par exemple :
    // fetch('/api/auth/register', { method: 'POST', body: JSON.stringify(data) })
    window.setTimeout(function () {
      resetButtonLoading(submitBtn, "Créer mon compte");
      console.log("[PANCKDIGIT] Inscription simulée pour :", data.email);
    }, 900);
  }

  /* ---------------------------------------------------------
     Formulaire mot de passe oublié
     --------------------------------------------------------- */
  function initForgotForm() {
    var form = document.getElementById("forgot-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearAllErrors(form);

      var emailField = form.querySelector('[data-field="email"]');
      var email = form.querySelector("#forgot-email").value.trim();

      var hasError = false;

      if (!email) {
        setFieldError(emailField, "Veuillez renseigner votre adresse email.");
        hasError = true;
      } else if (!EMAIL_REGEX.test(email)) {
        setFieldError(emailField, "Cette adresse email n'est pas valide.");
        hasError = true;
      }

      if (hasError) {
        focusFirstError(form);
        return;
      }

      handleForgotPassword(email, form);
    });
  }

  /**
   * Point d'intégration backend pour la réinitialisation de mot de passe.
   */
  function handleForgotPassword(email, form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    setButtonLoading(submitBtn, "Envoi en cours...");

    // Emplacement prévu pour l'appel API réel, par exemple :
    // fetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) })
    window.setTimeout(function () {
      resetButtonLoading(submitBtn, "Envoyer le lien");

      var successBanner = document.getElementById("forgot-success");
      if (successBanner) {
        successBanner.querySelector("strong").textContent = email;
        successBanner.classList.add("is-visible");
        successBanner.setAttribute("tabindex", "-1");
        successBanner.focus();
      }
      form.reset();
      console.log("[PANCKDIGIT] Lien de réinitialisation simulé pour :", email);
    }, 900);
  }

  /* ---------------------------------------------------------
     État de chargement des boutons
     --------------------------------------------------------- */
  function setButtonLoading(btn, label) {
    if (!btn) return;
    btn.dataset.originalLabel = btn.textContent;
    btn.textContent = label;
    btn.disabled = true;
  }

  function resetButtonLoading(btn, fallbackLabel) {
    if (!btn) return;
    btn.textContent = btn.dataset.originalLabel || fallbackLabel;
    btn.disabled = false;
  }

  /* ---------------------------------------------------------
     Bouton "Continuer avec Google" (préparation frontend)
     --------------------------------------------------------- */
  function initGoogleButtons() {
    var buttons = document.querySelectorAll(".btn-google");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        // Emplacement prévu pour l'intégration OAuth Google réelle.
        // Aucune authentification n'est effectuée ici.
        console.log("[PANCKDIGIT] Intégration Google à connecter (OAuth non implémenté).");
      });
    });
  }

  /* ---------------------------------------------------------
     Effacer l'erreur d'un champ dès que l'utilisateur corrige
     --------------------------------------------------------- */
  function initLiveErrorClearing() {
    document.querySelectorAll(".form-field input").forEach(function (input) {
      input.addEventListener("input", function () {
        var fieldWrap = input.closest(".form-field");
        clearFieldError(fieldWrap);
      });
    });
    document.querySelectorAll('.checkbox-field input[type="checkbox"]').forEach(function (input) {
      input.addEventListener("change", function () {
        var fieldWrap = input.closest(".form-field");
        if (input.checked) clearFieldError(fieldWrap);
      });
    });
  }

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
    initForgotForm();
    initGoogleButtons();
    initLiveErrorClearing();
  });
})();