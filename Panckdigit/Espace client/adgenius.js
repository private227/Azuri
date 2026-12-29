/* =========================================================
   PANCKDIGIT — Lancer une publicité (AdGenius)
   Parcours de création de campagne en 7 étapes.

   RÈGLE D'HONNÊTETÉ : aucune donnée n'est envoyée à une
   plateforme publicitaire réelle. Cette page permet de
   préparer, configurer et prévisualiser une campagne.
   Les points d'intégration API futurs sont commentés.

   Les données sont conservées en mémoire le temps de la
   session de création (objet campaignData). Aucune donnée
   sensible n'est stockée. Rien n'est écrit dans
   localStorage / sessionStorage.

   ---------------------------------------------------------
   CORRECTIFS DE CETTE VERSION :
   1) La modale de confirmation (et d'autres blocs togglés
      via l'attribut `hidden`) pouvait rester visible en
      permanence si le CSS définit un `display` sur ces
      sélecteurs (ex. `.confirm-overlay { display:flex }`),
      car une règle CSS avec `display` prend le pas sur
      l'attribut `hidden` du navigateur. On force donc aussi
      `style.display` en plus de `hidden` → show()/hide().
   2) Chaque bloc récupère ses éléments DOM avec vérification
      (safeGet) : si un id est introuvable, on logge un
      avertissement au lieu de planter tout le script (ce qui
      aurait rendu TOUS les boutons inertes, y compris ceux
      de la modale).
   3) Petits garde-fous supplémentaires (accès défensifs).
   ========================================================= */
(function () {
  "use strict";

  /* =========================================================
     UTILITAIRES D'AFFICHAGE (correctif principal)
     ========================================================= */
  function show(el, displayValue) {
    if (!el) return;
    el.hidden = false;
    el.style.display = displayValue || "";
  }
  function hide(el) {
    if (!el) return;
    el.hidden = true;
    el.style.display = "none";
  }
  function safeGet(id) {
    var el = document.getElementById(id);
    if (!el) console.warn('[AdGenius] Élément introuvable : #' + id);
    return el;
  }

  /* =========================================================
     ÉTAT DE LA CAMPAGNE
     ========================================================= */
  var campaignData = {
    objective: "",
    platforms: [],
    offer: { name: "", description: "", price: "", currency: "FCFA", url: "", category: "", company: "" },
    audience: { country: "", city: "", ageMin: "", ageMax: "", gender: "tous", interests: [] },
    creative: { mainText: "", title: "", description: "", cta: "", url: "", mediaName: "", mediaDataUrl: "" },
    budget: { type: "quotidien", amount: "", currency: "FCFA" },
    schedule: { start: "", end: "" }
  };

  var currentStep = 1;
  var TOTAL_STEPS = 7;
  var hasEnteredData = false; // pour la confirmation d'abandon

  var STEP_LABELS = {
    1: "Objectif", 2: "Plateforme", 3: "Offre", 4: "Audience",
    5: "Créatif", 6: "Budget", 7: "Vérification"
  };

  var OBJECTIVE_LABELS = {
    vente: "Vendre", prospects: "Obtenir des prospects", visites: "Générer des visites",
    messages: "Recevoir des messages", visibilite: "Développer la visibilité"
  };
  var PLATFORM_LABELS = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", google: "Google" };
  var GENDER_LABELS = { tous: "Tous", hommes: "Hommes", femmes: "Femmes" };

  var ADVICE_BY_OBJECTIVE = {
    vente: "Votre objectif est de vendre. Assurez-vous que votre prix et votre bouton d'action soient visibles et clairs dans votre publicité.",
    prospects: "Votre objectif est d'obtenir des prospects. Assurez-vous que votre page de destination permet de contacter facilement votre entreprise.",
    visites: "Votre objectif est de générer des visites. Vérifiez que votre page de destination se charge rapidement et correspond à votre message.",
    messages: "Votre objectif est de recevoir des messages. Indiquez clairement comment et sous quel délai vous répondez.",
    visibilite: "Votre objectif est de développer votre visibilité. Restez cohérent avec votre image de marque dans le visuel et le texte."
  };

  var MEDIA_RECOMMENDED_OBJECTIVES = ["vente", "visibilite"];

  /* =========================================================
     RÉFÉRENCES DOM
     ========================================================= */
  var form = safeGet("wizardForm");
  var steps = Array.prototype.slice.call(document.querySelectorAll(".wizard-step"));
  var wpSteps = Array.prototype.slice.call(document.querySelectorAll(".wp-step"));
  var mobileStepLabel = document.getElementById("mobileStepLabel");
  var progressFill = document.getElementById("wizardProgressFill");

  var backBtn = safeGet("backBtn");
  var nextBtn = safeGet("nextBtn");
  var submitBtn = safeGet("submitBtn");
  var cancelBtn = safeGet("cancelBtn");

  var confirmOverlay = safeGet("confirmOverlay");
  var confirmCancelBtn = safeGet("confirmCancelBtn");
  var confirmLeaveBtn = safeGet("confirmLeaveBtn");

  if (!form) return; // sécurité si le script est chargé sur une autre page

  /* =========================================================
     UTILITAIRES DE VALIDATION
     ========================================================= */
  function formatAmount(amount, currency) {
    if (amount === "" || amount === null || isNaN(amount)) return "—";
    var n = Number(amount);
    var formatted = n.toLocaleString("fr-FR");
    return formatted + " " + currency;
  }

  function isValidUrl(value) {
    if (!value) return false;
    try {
      var url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch (e) {
      return false;
    }
  }

  function showFieldError(inputEl, errorId, message) {
    var errorEl = document.getElementById(errorId);
    if (inputEl) inputEl.setAttribute("aria-invalid", "true");
    if (errorEl) { errorEl.textContent = message; errorEl.classList.add("is-visible"); }
  }
  function clearFieldError(inputEl, errorId) {
    var errorEl = document.getElementById(errorId);
    if (inputEl) inputEl.removeAttribute("aria-invalid");
    if (errorEl) { errorEl.textContent = ""; errorEl.classList.remove("is-visible"); }
  }
  function showGroupError(fieldName, message) {
    var el = document.querySelector('[data-error-for="' + fieldName + '"]');
    if (el) { el.textContent = message; el.classList.add("is-visible"); }
  }
  function clearGroupError(fieldName) {
    var el = document.querySelector('[data-error-for="' + fieldName + '"]');
    if (el) { el.textContent = ""; el.classList.remove("is-visible"); }
  }

  /* =========================================================
     ÉTAPE 1 — OBJECTIF
     ========================================================= */
  var objectiveCards = Array.prototype.slice.call(document.querySelectorAll('[data-field="objective"] .choice-card'));
  objectiveCards.forEach(function (card) {
    card.addEventListener("click", function () {
      objectiveCards.forEach(function (c) { c.classList.remove("is-selected"); c.setAttribute("aria-checked", "false"); });
      card.classList.add("is-selected");
      card.setAttribute("aria-checked", "true");
      campaignData.objective = card.getAttribute("data-value");
      hasEnteredData = true;
      clearGroupError("objective");
      updateAdvice();
      updateMediaRequirement();
      refreshNextButtonState();
    });
  });

  function validateStep1() {
    if (!campaignData.objective) {
      showGroupError("objective", "Veuillez choisir un objectif pour continuer.");
      return false;
    }
    clearGroupError("objective");
    return true;
  }

  /* =========================================================
     ÉTAPE 2 — PLATEFORMES (sélection multiple)
     ========================================================= */
  var platformCards = Array.prototype.slice.call(document.querySelectorAll(".platform-card"));
  platformCards.forEach(function (card) {
    card.addEventListener("click", function () {
      var value = card.getAttribute("data-value");
      var isSelected = card.classList.toggle("is-selected");
      card.setAttribute("aria-pressed", String(isSelected));
      if (isSelected) {
        if (campaignData.platforms.indexOf(value) === -1) campaignData.platforms.push(value);
      } else {
        campaignData.platforms = campaignData.platforms.filter(function (p) { return p !== value; });
      }
      hasEnteredData = true;
      clearGroupError("platforms");
      refreshNextButtonState();
    });
  });

  function validateStep2() {
    if (campaignData.platforms.length === 0) {
      showGroupError("platforms", "Veuillez sélectionner au moins une plateforme.");
      return false;
    }
    clearGroupError("platforms");
    return true;
  }

  /* =========================================================
     ÉTAPE 3 — OFFRE
     ========================================================= */
  var offerName = safeGet("offerName");
  var offerDescription = safeGet("offerDescription");
  var offerPrice = safeGet("offerPrice");
  var offerCurrency = safeGet("offerCurrency");
  var offerUrl = safeGet("offerUrl");
  var offerCategory = safeGet("offerCategory");
  var offerCompany = safeGet("offerCompany");

  var offerPreviewName = safeGet("offerPreviewName");
  var offerPreviewDesc = safeGet("offerPreviewDesc");
  var offerPreviewPrice = safeGet("offerPreviewPrice");

  function syncOfferPreview() {
    if (offerPreviewName) offerPreviewName.textContent = campaignData.offer.name || "Nom de votre produit ou service";
    if (offerPreviewDesc) offerPreviewDesc.textContent = campaignData.offer.description || "La description apparaîtra ici au fur et à mesure de votre saisie.";
    if (offerPreviewPrice) {
      offerPreviewPrice.textContent = campaignData.offer.price
        ? formatAmount(campaignData.offer.price, campaignData.offer.currency)
        : "—";
    }
  }

  [
    [offerName, "name"], [offerDescription, "description"], [offerPrice, "price"],
    [offerCurrency, "currency"], [offerUrl, "url"], [offerCategory, "category"], [offerCompany, "company"]
  ].forEach(function (pair) {
    var el = pair[0], key = pair[1];
    if (!el) return;
    el.addEventListener("input", function () {
      campaignData.offer[key] = el.value.trim();
      hasEnteredData = true;
      syncOfferPreview();
    });
    el.addEventListener("change", function () { campaignData.offer[key] = el.value.trim(); syncOfferPreview(); });
  });

  function validateStep3() {
    var valid = true;
    if (!campaignData.offer.name) { showFieldError(offerName, "offerName-error", "Veuillez renseigner le nom de votre offre."); valid = false; }
    else clearFieldError(offerName, "offerName-error");

    if (!campaignData.offer.description) { showFieldError(offerDescription, "offerDescription-error", "Veuillez décrire votre offre."); valid = false; }
    else clearFieldError(offerDescription, "offerDescription-error");

    var price = Number(campaignData.offer.price);
    if (!campaignData.offer.price || isNaN(price) || price <= 0) { showFieldError(offerPrice, "offerPrice-error", "Veuillez indiquer un prix valide."); valid = false; }
    else clearFieldError(offerPrice, "offerPrice-error");

    if (!isValidUrl(campaignData.offer.url)) { showFieldError(offerUrl, "offerUrl-error", "Veuillez renseigner une URL valide (ex. https://exemple.com)."); valid = false; }
    else clearFieldError(offerUrl, "offerUrl-error");

    return valid;
  }

  /* =========================================================
     ÉTAPE 4 — AUDIENCE
     ========================================================= */
  var audienceCountry = safeGet("audienceCountry");
  var audienceCity = safeGet("audienceCity");
  var audienceAgeMin = safeGet("audienceAgeMin");
  var audienceAgeMax = safeGet("audienceAgeMax");

  if (audienceCountry) audienceCountry.addEventListener("change", function () {
    campaignData.audience.country = audienceCountry.value;
    hasEnteredData = true;
    clearFieldError(audienceCountry, "audienceCountry-error");
  });
  if (audienceCity) audienceCity.addEventListener("input", function () { campaignData.audience.city = audienceCity.value.trim(); hasEnteredData = true; });
  if (audienceAgeMin) audienceAgeMin.addEventListener("input", function () { campaignData.audience.ageMin = audienceAgeMin.value; hasEnteredData = true; clearGroupError("age"); });
  if (audienceAgeMax) audienceAgeMax.addEventListener("input", function () { campaignData.audience.ageMax = audienceAgeMax.value; hasEnteredData = true; clearGroupError("age"); });

  var genderButtons = Array.prototype.slice.call(document.querySelectorAll('[data-field="gender"] .pill-choice'));
  genderButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      genderButtons.forEach(function (b) { b.classList.remove("is-selected"); b.setAttribute("aria-checked", "false"); });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-checked", "true");
      campaignData.audience.gender = btn.getAttribute("data-value");
      hasEnteredData = true;
    });
  });

  var interestInput = safeGet("interestInput");
  var addInterestBtn = safeGet("addInterestBtn");
  var interestTagsEl = safeGet("interestTags");

  function renderInterestTags() {
    if (!interestTagsEl) return;
    interestTagsEl.innerHTML = "";
    campaignData.audience.interests.forEach(function (interest, index) {
      var chip = document.createElement("span");
      chip.className = "tag-chip";
      var text = document.createElement("span");
      text.textContent = interest;
      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", "Retirer " + interest);
      removeBtn.textContent = "✕";
      removeBtn.addEventListener("click", function () {
        campaignData.audience.interests.splice(index, 1);
        renderInterestTags();
      });
      chip.appendChild(text);
      chip.appendChild(removeBtn);
      interestTagsEl.appendChild(chip);
    });
  }

  function addInterest(value) {
    var clean = (value || "").trim();
    if (!clean) return;
    if (campaignData.audience.interests.indexOf(clean) !== -1) return;
    campaignData.audience.interests.push(clean);
    hasEnteredData = true;
    renderInterestTags();
  }

  if (addInterestBtn) addInterestBtn.addEventListener("click", function () {
    addInterest(interestInput ? interestInput.value : "");
    if (interestInput) { interestInput.value = ""; interestInput.focus(); }
  });
  if (interestInput) interestInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addInterest(interestInput.value);
      interestInput.value = "";
    }
  });
  document.querySelectorAll(".tag-suggestion").forEach(function (btn) {
    btn.addEventListener("click", function () { addInterest(btn.getAttribute("data-value")); });
  });

  function validateStep4() {
    if (!campaignData.audience.country) {
      showFieldError(audienceCountry, "audienceCountry-error", "Veuillez sélectionner un pays.");
      return false;
    }
    clearFieldError(audienceCountry, "audienceCountry-error");

    var min = Number(campaignData.audience.ageMin || 0);
    var max = Number(campaignData.audience.ageMax || 0);
    if (campaignData.audience.ageMin && campaignData.audience.ageMax && min > max) {
      showGroupError("age", "L'âge minimum doit être inférieur à l'âge maximum.");
      return false;
    }
    clearGroupError("age");
    return true;
  }

  /* =========================================================
     ÉTAPE 5 — CRÉATIF
     ========================================================= */
  var creativeMainText = safeGet("creativeMainText");
  var creativeTitle = safeGet("creativeTitle");
  var creativeDescription = safeGet("creativeDescription");
  var creativeCta = safeGet("creativeCta");
  var creativeUrl = safeGet("creativeUrl");

  var adPreviewCompany = safeGet("adPreviewCompany");
  var adPreviewText = safeGet("adPreviewText");
  var adPreviewHeadline = safeGet("adPreviewHeadline");
  var adPreviewCta = safeGet("adPreviewCta");
  var adPreviewMedia = safeGet("adPreviewMedia");

  function syncAdPreview() {
    if (adPreviewCompany) adPreviewCompany.textContent = campaignData.offer.company || "Votre entreprise";
    if (adPreviewText) adPreviewText.textContent = campaignData.creative.mainText || "Votre texte principal apparaîtra ici.";
    if (adPreviewHeadline) adPreviewHeadline.textContent = campaignData.creative.title || campaignData.offer.name || "Titre de votre publicité";
    if (adPreviewCta) {
      if (campaignData.creative.cta) {
        adPreviewCta.textContent = campaignData.creative.cta;
        adPreviewCta.disabled = false;
      } else {
        adPreviewCta.textContent = "CTA";
        adPreviewCta.disabled = true;
      }
    }
  }

  [
    [creativeMainText, "mainText"], [creativeTitle, "title"],
    [creativeDescription, "description"], [creativeUrl, "url"]
  ].forEach(function (pair) {
    var el = pair[0], key = pair[1];
    if (!el) return;
    el.addEventListener("input", function () {
      campaignData.creative[key] = el.value.trim();
      hasEnteredData = true;
      syncAdPreview();
    });
  });
  if (creativeCta) creativeCta.addEventListener("change", function () {
    campaignData.creative.cta = creativeCta.value;
    hasEnteredData = true;
    clearFieldError(creativeCta, "creativeCta-error");
    syncAdPreview();
  });

  // Pré-remplissage de l'URL créatif à partir de l'URL de l'offre (une seule fois, si vide)
  if (offerUrl) offerUrl.addEventListener("blur", function () {
    if (!campaignData.creative.url && campaignData.offer.url) {
      campaignData.creative.url = campaignData.offer.url;
      if (creativeUrl) creativeUrl.value = campaignData.offer.url;
    }
  });

  function updateAdvice() {
    var adviceText = document.getElementById("adviceText");
    if (!adviceText) return;
    if (campaignData.objective && ADVICE_BY_OBJECTIVE[campaignData.objective]) {
      adviceText.textContent = ADVICE_BY_OBJECTIVE[campaignData.objective];
    } else {
      adviceText.textContent = "Choisissez d'abord un objectif à l'étape 1 pour recevoir un conseil adapté.";
    }
  }

  function updateMediaRequirement() {
    var hint = document.getElementById("mediaRequiredHint");
    if (!hint) return;
    var required = MEDIA_RECOMMENDED_OBJECTIVES.indexOf(campaignData.objective) !== -1;
    if (required) show(hint, "inline"); else hide(hint);
  }

  /* ---------- Média (glisser-déposer) ---------- */
  var mediaDrop = safeGet("mediaDrop");
  var mediaFileInput = safeGet("mediaFileInput");
  var mediaSelected = safeGet("mediaSelected");
  var mediaThumb = safeGet("mediaThumb");
  var mediaFileName = safeGet("mediaFileName");
  var mediaRemoveBtn = safeGet("mediaRemoveBtn");

  function handleMediaFile(file) {
    if (!file) return;
    campaignData.creative.mediaName = file.name;
    hasEnteredData = true;

    if (mediaFileName) mediaFileName.textContent = file.name;
    show(mediaSelected, "flex");
    hide(mediaDrop);

    if (file.type.indexOf("image/") === 0) {
      var reader = new FileReader();
      reader.onload = function (e) {
        campaignData.creative.mediaDataUrl = e.target.result;
        if (mediaThumb) {
          mediaThumb.src = e.target.result;
          show(mediaThumb, "block");
        }
        if (adPreviewMedia) {
          adPreviewMedia.innerHTML = "";
          var img = document.createElement("img");
          img.src = e.target.result;
          img.alt = "Aperçu du média importé";
          adPreviewMedia.appendChild(img);
        }
      };
      reader.readAsDataURL(file);
    } else if (mediaThumb) {
      hide(mediaThumb);
    }
    // Point d'intégration futur : à la connexion d'une vraie API publicitaire,
    // ce fichier serait transmis ici (ex. FormData vers l'endpoint de campagne).
  }

  if (mediaDrop) {
    mediaDrop.addEventListener("click", function () { if (mediaFileInput) mediaFileInput.click(); });
    mediaDrop.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (mediaFileInput) mediaFileInput.click(); }
    });
    ["dragenter", "dragover"].forEach(function (evt) {
      mediaDrop.addEventListener(evt, function (e) { e.preventDefault(); mediaDrop.classList.add("is-dragover"); });
    });
    ["dragleave", "drop"].forEach(function (evt) {
      mediaDrop.addEventListener(evt, function (e) { e.preventDefault(); mediaDrop.classList.remove("is-dragover"); });
    });
    mediaDrop.addEventListener("drop", function (e) {
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleMediaFile(e.dataTransfer.files[0]);
    });
  }
  if (mediaFileInput) mediaFileInput.addEventListener("change", function () {
    if (mediaFileInput.files && mediaFileInput.files[0]) handleMediaFile(mediaFileInput.files[0]);
  });
  if (mediaRemoveBtn) mediaRemoveBtn.addEventListener("click", function () {
    campaignData.creative.mediaName = "";
    campaignData.creative.mediaDataUrl = "";
    if (mediaFileInput) mediaFileInput.value = "";
    hide(mediaSelected);
    show(mediaDrop, "");
    if (adPreviewMedia) {
      adPreviewMedia.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 16l4.5-5 3 3.5L16 9l4 7" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.6"/></svg>';
    }
  });

  function validateStep5() {
    var valid = true;
    if (!campaignData.creative.mainText) {
      showFieldError(creativeMainText, "creativeMainText-error", "Veuillez rédiger le texte principal de votre publicité.");
      valid = false;
    } else clearFieldError(creativeMainText, "creativeMainText-error");

    if (!campaignData.creative.cta) {
      showFieldError(creativeCta, "creativeCta-error", "Veuillez choisir un bouton d'action.");
      valid = false;
    } else clearFieldError(creativeCta, "creativeCta-error");

    if (!isValidUrl(campaignData.creative.url)) {
      showFieldError(creativeUrl, "creativeUrl-error", "Veuillez renseigner une URL de destination valide.");
      valid = false;
    } else clearFieldError(creativeUrl, "creativeUrl-error");

    return valid;
  }

  /* =========================================================
     ÉTAPE 6 — BUDGET ET CALENDRIER
     ========================================================= */
  var budgetTypeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-field="budgetType"] .pill-choice'));
  var budgetAmount = safeGet("budgetAmount");
  var budgetCurrency = safeGet("budgetCurrency");
  var scheduleStart = safeGet("scheduleStart");
  var scheduleEnd = safeGet("scheduleEnd");

  var budgetDurationOut = safeGet("budgetDuration");
  var budgetDailyOut = safeGet("budgetDailyOut");
  var budgetTotalOut = safeGet("budgetTotalOut");

  budgetTypeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      budgetTypeButtons.forEach(function (b) { b.classList.remove("is-selected"); b.setAttribute("aria-checked", "false"); });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-checked", "true");
      campaignData.budget.type = btn.getAttribute("data-value");
      hasEnteredData = true;
      computeBudget();
    });
  });
  if (budgetAmount) budgetAmount.addEventListener("input", function () {
    campaignData.budget.amount = budgetAmount.value;
    hasEnteredData = true;
    clearFieldError(budgetAmount, "budgetAmount-error");
    computeBudget();
  });
  if (budgetCurrency) budgetCurrency.addEventListener("change", function () { campaignData.budget.currency = budgetCurrency.value; computeBudget(); });
  if (scheduleStart) scheduleStart.addEventListener("change", function () {
    campaignData.schedule.start = scheduleStart.value;
    hasEnteredData = true;
    var err = document.getElementById("schedule-error");
    if (err) err.classList.remove("is-visible");
    computeBudget();
  });
  if (scheduleEnd) scheduleEnd.addEventListener("change", function () {
    campaignData.schedule.end = scheduleEnd.value;
    hasEnteredData = true;
    var err = document.getElementById("schedule-error");
    if (err) err.classList.remove("is-visible");
    computeBudget();
  });

  function getCampaignDurationDays() {
    if (!campaignData.schedule.start || !campaignData.schedule.end) return null;
    var start = new Date(campaignData.schedule.start);
    var end = new Date(campaignData.schedule.end);
    var diffMs = end.getTime() - start.getTime();
    if (isNaN(diffMs)) return null;
    var days = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1; // inclusif
    return days > 0 ? days : null;
  }

  function computeBudget() {
    var amount = Number(campaignData.budget.amount);
    var currency = campaignData.budget.currency;
    var days = getCampaignDurationDays();

    if (budgetDurationOut) budgetDurationOut.textContent = days ? days + " jour" + (days > 1 ? "s" : "") : "—";

    if (!amount || amount <= 0) {
      if (budgetDailyOut) budgetDailyOut.textContent = "—";
      if (budgetTotalOut) budgetTotalOut.textContent = "—";
      return;
    }

    if (campaignData.budget.type === "quotidien") {
      if (budgetDailyOut) budgetDailyOut.textContent = formatAmount(amount, currency);
      if (budgetTotalOut) budgetTotalOut.textContent = days ? formatAmount(amount * days, currency) : "—";
    } else {
      if (budgetTotalOut) budgetTotalOut.textContent = formatAmount(amount, currency);
      if (budgetDailyOut) budgetDailyOut.textContent = days ? formatAmount(Math.round(amount / days), currency) : "—";
    }
  }

  function validateStep6() {
    var valid = true;
    var amount = Number(campaignData.budget.amount);
    if (!campaignData.budget.amount || isNaN(amount) || amount <= 0) {
      showFieldError(budgetAmount, "budgetAmount-error", "Veuillez indiquer un budget supérieur à zéro.");
      valid = false;
    } else clearFieldError(budgetAmount, "budgetAmount-error");

    var scheduleError = document.getElementById("schedule-error");
    if (!campaignData.schedule.start || !campaignData.schedule.end) {
      if (scheduleError) { scheduleError.textContent = "Veuillez renseigner une date de début et une date de fin."; scheduleError.classList.add("is-visible"); }
      valid = false;
    } else if (new Date(campaignData.schedule.end) < new Date(campaignData.schedule.start)) {
      if (scheduleError) { scheduleError.textContent = "La date de fin doit être postérieure à la date de début."; scheduleError.classList.add("is-visible"); }
      valid = false;
    } else if (scheduleError) {
      scheduleError.textContent = "";
      scheduleError.classList.remove("is-visible");
    }

    return valid;
  }

  /* =========================================================
     ÉTAPE 7 — VÉRIFICATION
     ========================================================= */
  var reviewGrid = safeGet("reviewGrid");
  var checklistList = safeGet("checklistList");
  var successPanel = safeGet("successPanel");

  function reviewCard(label, value, stepTarget) {
    var wrap = document.createElement("div");
    wrap.className = "review-card";

    var head = document.createElement("div");
    head.className = "review-card-head";
    var labelEl = document.createElement("span");
    labelEl.className = "review-card-label";
    labelEl.textContent = label;
    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "review-card-edit";
    editBtn.textContent = "Modifier";
    editBtn.addEventListener("click", function () { goToStep(stepTarget); });
    head.appendChild(labelEl);
    head.appendChild(editBtn);

    var valueEl = document.createElement("div");
    valueEl.className = "review-card-value" + (value ? "" : " is-empty");
    valueEl.textContent = value || "Non renseigné";

    wrap.appendChild(head);
    wrap.appendChild(valueEl);
    return wrap;
  }

  function buildReview() {
    if (!reviewGrid) return;
    reviewGrid.innerHTML = "";

    reviewGrid.appendChild(reviewCard("Objectif", OBJECTIVE_LABELS[campaignData.objective] || "", 1));

    var platformsLabel = campaignData.platforms.map(function (p) { return PLATFORM_LABELS[p]; }).join(", ");
    reviewGrid.appendChild(reviewCard("Plateforme(s)", platformsLabel, 2));

    var offerLabel = campaignData.offer.name
      ? campaignData.offer.name + (campaignData.offer.price ? " — " + formatAmount(campaignData.offer.price, campaignData.offer.currency) : "")
      : "";
    reviewGrid.appendChild(reviewCard("Offre", offerLabel, 3));

    var ageLabel = (campaignData.audience.ageMin || campaignData.audience.ageMax)
      ? (campaignData.audience.ageMin || "?") + "–" + (campaignData.audience.ageMax || "?") + " ans"
      : "";
    var audienceLabel = [campaignData.audience.country, ageLabel, GENDER_LABELS[campaignData.audience.gender]]
      .filter(Boolean).join(" · ");
    reviewGrid.appendChild(reviewCard("Audience", audienceLabel, 4));

    var creativeLabel = campaignData.creative.mediaName
      ? "1 média — " + campaignData.creative.mediaName
      : (campaignData.creative.mainText ? "Texte préparé, sans média" : "");
    reviewGrid.appendChild(reviewCard("Créatif", creativeLabel, 5));

    var days = getCampaignDurationDays();
    var budgetLabel = campaignData.budget.amount
      ? formatAmount(campaignData.budget.amount, campaignData.budget.currency) + " / " + (campaignData.budget.type === "quotidien" ? "jour" : "total")
      : "";
    reviewGrid.appendChild(reviewCard("Budget", budgetLabel, 6));

    var durationLabel = days ? days + " jour" + (days > 1 ? "s" : "") : "";
    reviewGrid.appendChild(reviewCard("Durée", durationLabel, 6));

    reviewGrid.appendChild(reviewCard("URL de destination", campaignData.creative.url || campaignData.offer.url || "", 5));
  }

  function checklistRow(ok, label) {
    var li = document.createElement("li");
    li.className = "checklist-item " + (ok ? "is-ok" : "is-missing");
    var icon = ok
      ? '<svg class="ci-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg class="ci-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 8v5M12 16.5h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/></svg>';
    li.innerHTML = icon + "<span>" + label + "</span>";
    return li;
  }

  function buildChecklist() {
    if (!checklistList) return true;
    checklistList.innerHTML = "";
    var items = [
      { ok: !!campaignData.objective, ok_label: "Objectif défini", ko_label: "Ajoutez un objectif de campagne." },
      { ok: campaignData.platforms.length > 0, ok_label: "Plateforme sélectionnée", ko_label: "Sélectionnez au moins une plateforme." },
      { ok: validateStep3(), ok_label: "Offre renseignée", ko_label: "Complétez les informations de votre offre." },
      { ok: !!campaignData.audience.country, ok_label: "Audience configurée", ko_label: "Sélectionnez un pays pour votre audience." },
      { ok: validateStep5(), ok_label: "Créatif préparé", ko_label: "Complétez le texte, le CTA et l'URL de votre publicité." },
      { ok: !isNaN(Number(campaignData.budget.amount)) && Number(campaignData.budget.amount) > 0, ok_label: "Budget défini", ko_label: "Indiquez un budget supérieur à zéro." },
      { ok: !!campaignData.schedule.start && !!campaignData.schedule.end, ok_label: "Calendrier défini", ko_label: "Ajoutez une date de début et une date de fin." }
    ];
    // Évite que buildChecklist() n'affiche des erreurs de champ (effet de bord de validateStep3/5) :
    clearAllFieldErrorsSilently();

    var allOk = true;
    items.forEach(function (item) {
      checklistList.appendChild(checklistRow(item.ok, item.ok ? item.ok_label : item.ko_label));
      if (!item.ok) allOk = false;
    });
    return allOk;
  }

  function clearAllFieldErrorsSilently() {
    document.querySelectorAll(".field-error.is-visible").forEach(function (el) {
      if (currentStep !== 3 && currentStep !== 5) { el.textContent = ""; el.classList.remove("is-visible"); }
    });
    document.querySelectorAll('[aria-invalid="true"]').forEach(function (el) {
      if (currentStep !== 3 && currentStep !== 5) el.removeAttribute("aria-invalid");
    });
  }

  function refreshReviewStep() {
    buildReview();
    var allOk = buildChecklist();
    if (submitBtn) submitBtn.disabled = !allOk;
  }

  /* =========================================================
     NAVIGATION ENTRE ÉTAPES
     ========================================================= */
  var VALIDATORS = { 1: validateStep1, 2: validateStep2, 3: validateStep3, 4: validateStep4, 5: validateStep5, 6: validateStep6, 7: function () { return true; } };

  function refreshNextButtonState() {
    // Active/désactive "Continuer" sans afficher les erreurs (état passif)
    if (!nextBtn) return;
    var ready = false;
    switch (currentStep) {
      case 1: ready = !!campaignData.objective; break;
      case 2: ready = campaignData.platforms.length > 0; break;
      default: ready = true; // validation complète au clic pour les étapes formulaire
    }
    nextBtn.disabled = !ready;
  }

  function goToStep(stepNumber) {
    currentStep = stepNumber;

    steps.forEach(function (panel) {
      panel.classList.toggle("is-active", Number(panel.getAttribute("data-step-panel")) === stepNumber);
    });

    wpSteps.forEach(function (wp) {
      var n = Number(wp.getAttribute("data-step"));
      wp.classList.toggle("is-current", n === stepNumber);
      wp.classList.toggle("is-done", n < stepNumber);
    });

    if (mobileStepLabel) mobileStepLabel.textContent = "Étape " + stepNumber + " sur " + TOTAL_STEPS + " — " + STEP_LABELS[stepNumber];
    if (progressFill) progressFill.style.width = (stepNumber / TOTAL_STEPS * 100) + "%";

    if (backBtn) backBtn.disabled = stepNumber === 1;
    var isLast = stepNumber === TOTAL_STEPS;
    if (nextBtn) nextBtn.hidden = isLast;
    if (submitBtn) submitBtn.hidden = !isLast;

    if (isLast) {
      refreshReviewStep();
    } else {
      refreshNextButtonState();
    }

    // Replace le focus en haut de l'étape pour l'accessibilité clavier
    var heading = document.querySelector('[data-step-panel="' + stepNumber + '"] h2');
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (nextBtn) nextBtn.addEventListener("click", function () {
    var validator = VALIDATORS[currentStep];
    if (validator && !validator()) return;
    if (currentStep < TOTAL_STEPS) goToStep(currentStep + 1);
  });

  if (backBtn) backBtn.addEventListener("click", function () {
    if (currentStep > 1) goToStep(currentStep - 1);
  });

  /* =========================================================
     ANNULATION (avec confirmation si des données existent)
     Correctif : on utilise show()/hide() (hidden + style.display)
     pour garantir que la modale s'affiche/se masque correctement
     même si une règle CSS impose un display sur .confirm-overlay.
     ========================================================= */
  if (cancelBtn) cancelBtn.addEventListener("click", function () {
    if (hasEnteredData) {
      show(confirmOverlay, "flex");
    } else {
      window.location.href = "dashboard.html";
    }
  });
  if (confirmCancelBtn) confirmCancelBtn.addEventListener("click", function () {
    hide(confirmOverlay);
  });
  if (confirmLeaveBtn) confirmLeaveBtn.addEventListener("click", function () {
    window.location.href = "dashboard.html";
  });
  if (confirmOverlay) {
    confirmOverlay.addEventListener("click", function (e) {
      if (e.target === confirmOverlay) hide(confirmOverlay);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && confirmOverlay && !confirmOverlay.hidden) hide(confirmOverlay);
  });

  /* =========================================================
     SOUMISSION FINALE
     ========================================================= */
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  if (submitBtn) submitBtn.addEventListener("click", function () {
    var allOk = buildChecklist();
    if (!allOk) return;

    /* =========================================================
       Point d'intégration API futur — à connecter ici :
       return fetch("/api/campaigns", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(campaignData)
       });
       Tant qu'aucun backend n'est connecté, la campagne est
       uniquement préparée côté interface — rien n'est publié
       sur une plateforme publicitaire réelle.
       ========================================================= */

    var headEl = document.querySelector('[data-step-panel="7"] .wizard-step-head');
    if (headEl) headEl.hidden = true;
    if (reviewGrid) reviewGrid.hidden = true;
    var checklistPanel = document.querySelector(".checklist-panel");
    if (checklistPanel) checklistPanel.hidden = true;
    show(successPanel, "block");
    var footer = document.getElementById("wizardFooter");
    if (footer) footer.hidden = true;

    var heading = successPanel ? successPanel.querySelector("h3") : null;
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  });

  /* =========================================================
     INITIALISATION
     ========================================================= */
  try {
    // Filet de sécurité : force l'état masqué au chargement pour les
    // éléments dont le CSS impose un `display` (ex. .confirm-overlay,
    // .media-selected), qui sinon écrase l'attribut `hidden` du HTML
    // et fait apparaître ces blocs dès l'ouverture / l'actualisation
    // de la page.
    hide(confirmOverlay);
    hide(mediaSelected);
    updateAdvice();
    updateMediaRequirement();
    refreshNextButtonState();
  } catch (err) {
    console.error("[AdGenius] Erreur à l'initialisation :", err);
  }
})();