/* =========================================================
   PANCKDIGIT — Onboarding
   Données des étapes + logique de parcours
   ========================================================= */

// Clé localStorage — NE JAMAIS y stocker de mot de passe ou de donnée sensible.
const STORAGE_KEY = 'panckdigit_onboarding_answers';

const CHECK_ICON = `<svg viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L4.8 8.8L9.5 3.5" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// -----------------------------------------------------------
// Définition des étapes (modifier les questions ici uniquement)
// -----------------------------------------------------------
const STEPS = [
  {
    id: 'activite',
    title: 'Parlons de votre activité',
    subtitle: 'Pour vous proposer des recommandations adaptées, dites-nous ce que vous faites.',
    question: 'Quelle est votre situation actuelle ?',
    type: 'single',
    singleCol: true,
    options: [
      { value: 'entrepreneur', label: 'Entrepreneur / Dirigeant' },
      { value: 'commercant', label: 'Commerçant' },
      { value: 'prestataire', label: 'Prestataire de services' },
      { value: 'freelance', label: 'Freelance' },
      { value: 'createur', label: 'Créateur de contenu' },
      { value: 'marketing', label: 'Responsable marketing / communication' },
      { value: 'porteur', label: 'Porteur de projet' },
      { value: 'etudiant', label: 'Étudiant / Débutant' },
      { value: 'autre', label: 'Autre' },
    ],
  },
  {
    id: 'promotion',
    title: 'Qu\u2019allez-vous promouvoir ?',
    subtitle: 'Nous allons adapter votre parcours publicitaire à ce que vous souhaitez réellement vendre ou développer.',
    question: 'Que souhaitez-vous promouvoir principalement ?',
    type: 'single',
    singleCol: true,
    options: [
      { value: 'produit', label: 'Produit physique' },
      { value: 'service', label: 'Service' },
      { value: 'formation', label: 'Formation / Coaching' },
      { value: 'boutique', label: 'Boutique en ligne' },
      { value: 'restaurant', label: 'Restaurant / Commerce' },
      { value: 'app', label: 'Application / Logiciel' },
      { value: 'evenement', label: 'Événement' },
      { value: 'marque', label: 'Marque personnelle' },
      { value: 'autre', label: 'Autre' },
    ],
  },
  {
    id: 'objectif',
    title: 'Quel est votre objectif ?',
    subtitle: 'Chaque campagne publicitaire doit avoir un objectif clair.',
    question: 'Qu\u2019aimeriez-vous obtenir grâce à vos publicités ?',
    type: 'single',
    singleCol: true,
    options: [
      { value: 'ventes', label: 'Obtenir plus de ventes' },
      { value: 'prospects', label: 'Recevoir des prospects' },
      { value: 'whatsapp', label: 'Recevoir des messages WhatsApp' },
      { value: 'visiteurs', label: 'Attirer des visiteurs sur mon site' },
      { value: 'notoriete', label: 'Faire connaître mon produit ou ma marque' },
      { value: 'service', label: 'Promouvoir un service' },
      { value: 'test', label: 'Tester une nouvelle offre' },
      { value: 'inconnu', label: 'Je ne sais pas encore' },
    ],
  },
  {
    id: 'experience',
    title: 'Quel est votre niveau en publicité ?',
    subtitle: 'Il n\u2019y a aucune mauvaise réponse. Cela nous permet simplement d\u2019adapter votre accompagnement.',
    question: 'Comment décririez-vous votre niveau ?',
    type: 'single',
    singleCol: true,
    options: [
      { value: 'debutant', label: 'Je débute complètement', desc: 'Je n\u2019ai jamais lancé de publicité.', dotClass: 'ob-level-dot--beginner' },
      { value: 'essaye', label: 'J\u2019ai déjà essayé', desc: 'J\u2019ai lancé quelques publicités mais je ne sais pas toujours quoi analyser.', dotClass: 'ob-level-dot--tried' },
      { value: 'aise', label: 'Je suis à l\u2019aise', desc: 'Je comprends déjà les principales métriques publicitaires.', dotClass: 'ob-level-dot--comfortable' },
      { value: 'experimente', label: 'Expérimenté', desc: 'Je gère régulièrement des campagnes publicitaires.', dotClass: 'ob-level-dot--expert' },
    ],
  },
  {
    id: 'budget',
    title: 'Quel budget êtes-vous prêt à investir ?',
    subtitle: 'Nous vous aiderons à réfléchir à un budget cohérent avec votre objectif.',
    question: 'Quel budget publicitaire envisagez-vous actuellement ?',
    type: 'single',
    singleCol: true,
    options: [
      { value: 'moins5000', label: 'Moins de 5 000 FCFA' },
      { value: '5000-15000', label: '5 000 – 15 000 FCFA' },
      { value: '15000-50000', label: '15 000 – 50 000 FCFA' },
      { value: '50000-100000', label: '50 000 – 100 000 FCFA' },
      { value: 'plus100000', label: 'Plus de 100 000 FCFA' },
      { value: 'inconnu', label: 'Je ne sais pas encore' },
    ],
  },
  {
    id: 'plateformes',
    title: 'Où souhaitez-vous faire votre publicité ?',
    subtitle: 'Indiquez les plateformes qui vous intéressent aujourd\u2019hui.',
    question: 'Vous pouvez sélectionner plusieurs réponses.',
    type: 'multi',
    singleCol: false,
    options: [
      { value: 'facebook', label: 'Facebook' },
      { value: 'instagram', label: 'Instagram' },
      { value: 'facebook_instagram', label: 'Facebook + Instagram' },
      { value: 'tiktok', label: 'TikTok' },
      { value: 'google', label: 'Google' },
      { value: 'inconnu', label: 'Je ne sais pas encore' },
    ],
  },
  {
    id: 'priorite',
    title: 'Qu\u2019attendez-vous principalement de PANCKDIGIT ?',
    subtitle: 'Nous voulons comprendre ce que vous souhaitez réellement améliorer.',
    question: 'Quelle serait votre priorité aujourd\u2019hui ?',
    type: 'single',
    singleCol: true,
    options: [
      { value: 'commencer', label: 'Savoir par où commencer' },
      { value: 'meilleures_pubs', label: 'Créer de meilleures publicités' },
      { value: 'combien_investir', label: 'Savoir combien investir' },
      { value: 'eviter_gaspillage', label: 'Éviter de gaspiller mon budget' },
      { value: 'comprendre_echec', label: 'Comprendre pourquoi mes publicités ne fonctionnent pas' },
      { value: 'ajuster_campagne', label: 'Savoir quoi modifier quand une campagne fonctionne mal' },
      { value: 'suivre_resultats', label: 'Suivre mes résultats plus facilement' },
      { value: 'accompagnement', label: 'Être accompagné étape par étape' },
    ],
  },
];

const TOTAL_STEPS = STEPS.length; // 7
const FINAL_INDEX = TOTAL_STEPS; // index of the transition/summary screen

// -----------------------------------------------------------
// State
// -----------------------------------------------------------
let currentIndex = 0; // 0..TOTAL_STEPS-1 = questions, TOTAL_STEPS = final screen
let answers = loadAnswers();

function loadAnswers(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){
    return {};
  }
}

function saveAnswers(){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  }catch(e){
    // Le stockage local peut être indisponible (mode privé, quota) :
    // le parcours continue normalement, seule la persistance est perdue.
  }
}

// -----------------------------------------------------------
// DOM refs
// -----------------------------------------------------------
const obMain = document.getElementById('obMain');
const progressFill = document.getElementById('progressFill');
const progressLabel = document.getElementById('progressLabel');
const btnBack = document.getElementById('btnBack');
const btnNext = document.getElementById('btnNext');

btnBack.addEventListener('click', goBack);
btnNext.addEventListener('click', goNext);

// -----------------------------------------------------------
// Rendering
// -----------------------------------------------------------
function render(){
  if(currentIndex < TOTAL_STEPS){
    renderStep(STEPS[currentIndex], currentIndex);
  }else{
    renderFinal();
  }
  updateProgress();
  updateNav();
}

function updateProgress(){
  const stepNumber = Math.min(currentIndex + 1, TOTAL_STEPS);
  progressLabel.textContent = currentIndex < TOTAL_STEPS
    ? `Étape ${stepNumber} sur ${TOTAL_STEPS}`
    : 'Dernière étape';
  const pct = currentIndex < TOTAL_STEPS
    ? (stepNumber / TOTAL_STEPS) * 100
    : 100;
  progressFill.style.width = pct + '%';
}

function updateNav(){
  btnBack.disabled = currentIndex === 0;

  if(currentIndex < TOTAL_STEPS){
    const step = STEPS[currentIndex];
    const answer = answers[step.id];
    const hasAnswer = step.type === 'multi'
      ? Array.isArray(answer) && answer.length > 0
      : !!answer;
    btnNext.disabled = !hasAnswer;
    btnNext.textContent = 'Continuer';
    btnNext.classList.remove('ob-btn-full');
    btnBack.style.display = '';
  }else{
    btnNext.disabled = false;
    btnNext.textContent = 'Accéder à mon espace';
    btnBack.style.display = 'none';
    btnNext.classList.add('ob-btn-full');
  }
}

function renderStep(step, index){
  const answer = answers[step.id];
  const isMulti = step.type === 'multi';
  const gridClass = step.singleCol ? 'ob-choices ob-choices--single-col' : 'ob-choices';

  const cardsHtml = step.options.map(opt => {
    const selected = isMulti
      ? Array.isArray(answer) && answer.includes(opt.value)
      : answer === opt.value;

    const leftVisual = opt.dotClass
      ? `<span class="ob-level-dot ${opt.dotClass}" aria-hidden="true"></span>`
      : '';

    const descHtml = opt.desc
      ? `<div class="ob-card-desc">${opt.desc}</div>`
      : '';

    const checkShape = isMulti ? 'ob-card-check' : 'ob-card-check is-round';

    return `
      <button type="button"
        class="ob-card ${selected ? 'is-selected' : ''}"
        data-value="${opt.value}"
        aria-pressed="${selected}">
        ${leftVisual}
        <span class="ob-card-body">
          <span class="ob-card-title">${opt.label}</span>
          ${descHtml}
        </span>
        <span class="${checkShape}">${CHECK_ICON}</span>
      </button>`;
  }).join('');

  obMain.innerHTML = `
    <div class="ob-step">
      <h1>${step.title}</h1>
      <p class="ob-step-subtitle">${step.subtitle}</p>
      <p class="ob-step-question">${step.question}</p>
      <div class="${gridClass}">${cardsHtml}</div>
    </div>
  `;

  obMain.querySelectorAll('.ob-card').forEach(card => {
    card.addEventListener('click', () => selectOption(step, card.dataset.value));
  });
}

function selectOption(step, value){
  if(step.type === 'multi'){
    const current = Array.isArray(answers[step.id]) ? answers[step.id].slice() : [];
    const pos = current.indexOf(value);
    if(pos > -1){
      current.splice(pos, 1);
    }else{
      current.push(value);
    }
    answers[step.id] = current;
  }else{
    answers[step.id] = value;
  }
  saveAnswers();
  renderStep(step, currentIndex);
  updateNav();
}

function labelFor(stepId, value){
  const step = STEPS.find(s => s.id === stepId);
  if(!step || !value) return '\u2014';
  const opt = step.options.find(o => o.value === value);
  return opt ? opt.label : '\u2014';
}

function renderFinal(){
  const rows = [
    { label: 'Votre activité', value: labelFor('activite', answers.activite) },
    { label: 'Votre objectif', value: labelFor('objectif', answers.objectif) },
    { label: 'Votre niveau', value: labelFor('experience', answers.experience) },
    { label: 'Votre budget', value: labelFor('budget', answers.budget) },
    { label: 'Votre priorité', value: labelFor('priorite', answers.priorite) },
  ];

  const rowsHtml = rows.map(r => `
    <div class="ob-summary-row">
      <span class="ob-summary-label">${r.label}</span>
      <span class="ob-summary-value">${r.value}</span>
    </div>
  `).join('');

  obMain.innerHTML = `
    <div class="ob-step">
      <div class="ob-final-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5L9.5 17L19 6.5" stroke="#2451F0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <h1>Parfait. Nous avons compris l\u2019essentiel.</h1>
      <p class="ob-step-subtitle">PANCKDIGIT va maintenant adapter votre expérience à votre situation.</p>
      <div class="ob-summary-card">${rowsHtml}</div>
      <p class="ob-hint">Vous pourrez modifier ces informations à tout moment depuis votre espace.</p>
    </div>
  `;
}

// -----------------------------------------------------------
// Navigation
// -----------------------------------------------------------
function goNext(){
  if(currentIndex < TOTAL_STEPS){
    const step = STEPS[currentIndex];
    const answer = answers[step.id];
    const hasAnswer = step.type === 'multi'
      ? Array.isArray(answer) && answer.length > 0
      : !!answer;
    if(!hasAnswer) return;

    if(currentIndex === TOTAL_STEPS - 1){
      currentIndex = FINAL_INDEX;
      render();
    }else{
      currentIndex += 1;
      render();
    }
  }else{
    // Étape finale : redirection vers le tableau de bord
    window.location.href = 'dashbord.html';
  }
}

function goBack(){
  if(currentIndex > 0){
    currentIndex -= 1;
    render();
  }
}

// -----------------------------------------------------------
// Init
// -----------------------------------------------------------
render();