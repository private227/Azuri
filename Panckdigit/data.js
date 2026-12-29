/* ==========================================================================
   PANCKDIGIT — Données de démonstration (source unique de vérité)
   Toute donnée utilisée dans plusieurs pages DOIT venir d'ici, pour éviter
   les incohérences entre modules. Ce n'est pas une vraie API : à remplacer
   par les appels au backend réel une fois disponible.
   ========================================================================== */

const PanckData = {

  entreprise: {
    nom: "Atelier Doré",
    secteur: "Artisanat & décoration",
    periode: "Septembre 2026"
  },

  // Finances du mois en cours — CA - Dépenses = Bénéfice (vérifié : 190000 - 101000 = 89000)
  finances: {
    chiffreAffaires: 190000,
    depenses: 101000,
    benefice: 89000,
    objectifBenefice: 500000,
    moisPrecedent: {
      chiffreAffaires: 181000,
      depenses: 98000,
      benefice: 83000
    },
    // Répartition des dépenses — vérifiée : 46000+22000+18000+9000+6000 = 101000
    repartitionDepenses: [
      { categorie: "Achats & approvisionnement", montant: 46000, couleur: "brand" },
      { categorie: "Marketing & publicité",       montant: 22000, couleur: "info" },
      { categorie: "Salaires & main d'œuvre",     montant: 18000, couleur: "success" },
      { categorie: "Logistique & transport",      montant: 9000,  couleur: "warning" },
      { categorie: "Autres charges",              montant: 6000,  couleur: "neutral" }
    ],
    // Chiffre d'affaires des 6 derniers mois — le dernier point correspond au CA du mois en cours (190000)
    historiqueCA: [
      { mois: "Avr", valeur: 142000 },
      { mois: "Mai", valeur: 156000 },
      { mois: "Jun", valeur: 168000 },
      { mois: "Jul", valeur: 174000 },
      { mois: "Aoû", valeur: 181000 },
      { mois: "Sep", valeur: 190000 }
    ]
  },

  // Acquisition — vérifié : 18 / 419 = 4,296 % ≈ 4,3 %
  acquisition: {
    visiteurs: 419,
    leads: 18,
    tauxConversion: 4.3,
    clientsSignes: 5
  },

  // Actions du jour — combinent plusieurs modules
  actions: [
    {
      id: "a1",
      titre: "Relancer les 6 leads sans réponse depuis plus de 3 jours",
      module: "SalesCoach",
      priorite: "haute",
      fait: false,
      raison: "6 leads sur 18 n'ont reçu aucune relance : c'est la première cause de perte de conversion ce mois-ci."
    },
    {
      id: "a2",
      titre: "Valider la nouvelle offre packagée proposée par OfferMaker",
      module: "OfferMaker",
      priorite: "moyenne",
      fait: false,
      raison: "Une offre à marge plus élevée est prête à être testée sur les prochains devis."
    },
    {
      id: "a3",
      titre: "Réduire le budget publicitaire sur la campagne la moins rentable",
      module: "AdGenius",
      priorite: "haute",
      fait: false,
      raison: "Une campagne consomme 9 000 FCFA ce mois-ci pour seulement 2 leads générés."
    },
    {
      id: "a4",
      titre: "Lire la recommandation hebdomadaire de BusinessMentor AI",
      module: "BusinessMentor AI",
      priorite: "basse",
      fait: true,
      raison: "Analyse de positionnement disponible depuis lundi."
    },
    {
      id: "a5",
      titre: "Mettre à jour l'objectif de bénéfice du trimestre",
      module: "Goal2Business",
      priorite: "basse",
      fait: false,
      raison: "L'objectif actuel n'a pas été révisé depuis 2 mois malgré la progression du bénéfice."
    }
  ],

  // Recommandations mises en avant sur le tableau de bord
  recommandations: [
    {
      titre: "Marge en baisse sur les achats",
      type: "warning",
      module: "ProfitMax",
      donnee: "Les achats représentent 46 000 FCFA, soit 45,5 % des dépenses du mois.",
      interpretation: "C'est 4 points de plus que le mois dernier : un fournisseur a probablement augmenté ses tarifs.",
      recommandation: "Comparer les prix d'achat de ce mois à ceux du mois précédent pour identifier l'écart.",
      lienAction: "finance.html"
    },
    {
      titre: "Bonne dynamique commerciale",
      type: "success",
      module: "SalesCoach",
      donnee: "5 clients signés sur 18 leads ce mois-ci, contre 4 sur 20 le mois dernier.",
      interpretation: "Le taux de transformation des leads en clients s'améliore malgré un volume de leads stable.",
      recommandation: "Documenter l'argumentaire utilisé sur les 5 ventes conclues pour le réutiliser sur les leads en cours.",
      lienAction: "ventes.html"
    },
    {
      titre: "Une campagne publicitaire peu rentable",
      type: "danger",
      module: "AdGenius",
      donnee: "9 000 FCFA dépensés pour 2 leads sur la campagne « Collection automne ».",
      interpretation: "Le coût par lead de cette campagne est trois fois supérieur à la moyenne des autres campagnes actives.",
      recommandation: "Mettre la campagne en pause et réaffecter le budget vers la campagne la plus performante.",
      lienAction: "adgenius.html"
    }
  ]
};