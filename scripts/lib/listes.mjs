// Listes fermées et énumérations du format v2 (CONTENU-v2.md). Aucune dépendance.

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const PAYS = /^[A-Z]{2}$/;

export const NATURES = ['plat', 'base'];
export const ROLES = ['structure', 'sauce', 'liaison', 'garniture', 'finition', 'accompagnement', 'aromatique'];
export const STATUTS = ['a-relire', 'relu-agent', 'relu-mathieu'];
export const DIFFICULTES = ['facile', 'moyen', 'difficile'];
export const UNITES = [
  'g', 'kg', 'ml', 'cl', 'l', 'c. à soupe', 'c. à café', 'pincée', 'gousse',
  'branche', 'botte', 'feuille', 'tranche', '',
];

/**
 * Régimes déclarés sur une version (champ `regimes`) : slug → libellé. Voir CONTENU-v2.md,
 * « Régimes déclarés » ; la règle du tag `cholesterol` est dans ./cholesterol.mjs. Le végétarien n'en fait pas partie : il est dérivé des ingrédients.
 */
export const REGIMES = {
  cholesterol: { titre: 'Adapté au cholestérol', court: 'Cholestérol', resume: "Peu de graisses saturées : ni beurre, ni crème, ni fromage, ni charcuterie, rien de frit ni de rôti. Des légumes, des fruits, des légumineuses, du poisson, crus, cuits à l'eau, à la vapeur ou grillés." },
};

export const MUTATION_MAX = 60; // erreur au-delà
export const MUTATION_AVERT = 50; // avertissement au-delà
export const MERES_MAX = 2;

const t = (parent, titre) => ({ parent, titre });

/** Techniques : slug → { parent (null si racine), titre } */
export const TECHNIQUES = {
  'chaleur-humide': t(null, 'Chaleur humide'),
  pocher: t('chaleur-humide', 'Pocher'),
  mijoter: t('chaleur-humide', 'Mijoter'),
  'cuisson-au-blanc': t('mijoter', 'Cuisson au blanc'),
  braiser: t('chaleur-humide', 'Braiser'),
  ragout: t('braiser', 'Ragoût'),
  'cuire-par-absorption': t('chaleur-humide', 'Cuire par absorption'),
  'cuire-a-la-vapeur': t('chaleur-humide', 'Cuire à la vapeur'),
  'chaleur-seche': t(null, 'Chaleur sèche'),
  'cuire-au-four': t('chaleur-seche', 'Cuire au four'),
  'cuire-au-bain-marie': t('cuire-au-four', 'Cuire au bain-marie'),
  rotir: t('cuire-au-four', 'Rôtir'),
  gratiner: t('cuire-au-four', 'Gratiner'),
  griller: t('chaleur-seche', 'Griller'),
  frire: t('chaleur-seche', 'Frire'),
  'sur-le-feu': t(null, 'Sur le feu'),
  sauter: t('sur-le-feu', 'Sauter'),
  poeler: t('sur-le-feu', 'Poêler'),
  'cuire-en-remuant': t('sur-le-feu', 'Cuire en remuant'),
  'cuire-a-la-nappe': t('cuire-en-remuant', 'Cuire à la nappe'),
  'epaissir-a-l-amidon': t('cuire-en-remuant', "Épaissir à l'amidon"),
  dessecher: t('sur-le-feu', 'Dessécher'),
  confire: t('sur-le-feu', 'Confire'),
  'sans-chaleur': t(null, 'Sans chaleur'),
  cru: t('sans-chaleur', 'Cru'),
  'monter-une-emulsion': t('cru', 'Monter une émulsion'),
  'cuisson-chimique': t('sans-chaleur', 'Cuisson chimique'),
  'mariner-a-l-acide': t('cuisson-chimique', "Mariner à l'acide"),
  'saler-sucrer': t('cuisson-chimique', 'Saler ou sucrer'),
  fermenter: t('cuisson-chimique', 'Fermenter'),
};

const b = (titre, origine = 'FR') => ({ titre, origine });

/** Préparations de base : slug → { titre, origine } */
export const BASES = {
  'fond-blanc': b('Fond blanc'),
  'fond-brun': b('Fond brun'),
  roux: b('Roux'),
  veloute: b('Velouté'),
  singer: b('Singer'),
  'marinade-au-vin': b('Marinade au vin'),
  'liaison-creme-jaune': b('Liaison crème et jaune'),
  'liaison-au-sang': b('Liaison au sang'),
  'pate-a-choux': b('Pâte à choux'),
  'pate-brisee': b('Pâte brisée'),
  'pate-sucree': b('Pâte sucrée'),
  'pate-feuilletee': b('Pâte feuilletée'),
  'creme-anglaise': b('Crème anglaise'),
  'creme-patissiere': b('Crème pâtissière'),
  'creme-prise': b('Appareil à crème prise'),
  'creme-au-citron': b('Crème au citron'),
  meringue: b('Meringue'),
  caramel: b('Caramel'),
  mayonnaise: b('Mayonnaise'),
  aioli: b('Aïoli'),
  remoulade: b('Sauce rémoulade'),
  'sauce-tartare': b('Sauce tartare'),
  hollandaise: b('Sauce hollandaise'),
  bearnaise: b('Sauce béarnaise'),
  mousseline: b('Sauce mousseline'),
  vinaigrette: b('Vinaigrette'),
  // Ajoutées avec les recettes de légumes (potimarron, oignon, patate douce)
  'fond-de-legumes': b('Fond de légumes'),
  bechamel: b('Sauce béchamel'),
  'compotee-d-oignons': b("Compotée d'oignons"),
  'pate-a-pain': b('Pâte à pain'),
  // Ajoutée avec les recettes de pommes de terre et de fenouil
  'puree-de-pommes-de-terre': b('Purée de pommes de terre'),
  // Ajoutée avec les risottos
  mantecatura: b('Mantecatura', 'IT'),
  // Ajoutées avec les risottos de Vianello (bouillons et préparations internes aux recettes)
  'bouillon-de-poule': b('Bouillon de poule'),
  fumet: b('Fumet de poisson'),
  'bouillon-clair-de-boeuf': b('Bouillon clair de bœuf'),
  'beurre-de-truffe': b('Beurre de truffe'),
  'beurre-citronne': b('Beurre citronné'),
  'coulis-de-tomates': b('Coulis de tomates'),
  'court-bouillon': b('Court-bouillon'),
  'seiche-a-l-encre': b("Seiche à l'encre", 'IT'),
};

/** Plats : slug → { origine } (titre libre) */
export const PLATS = Object.fromEntries(Object.entries({
  // Migrés de la v1
  'bigne-di-san-giuseppe': 'IT', 'blanquette-de-veau': 'FR', 'boeuf-bourguignon': 'FR',
  'carbonade-flamande': 'BE', chouquettes: 'FR', churros: 'ES', 'civet-de-lievre': 'FR',
  'coq-au-vin': 'FR', 'crema-catalana': 'ES', 'creme-brulee': 'FR', 'creme-caramel': 'FR',
  'daube-provencale': 'FR', 'eclairs-au-chocolat': 'FR', 'flan-patissier': 'FR', gougeres: 'FR',
  goulasch: 'HU', 'ile-flottante': 'FR', 'irish-stew': 'IE', 'joue-de-boeuf-braisee': 'FR',
  'navarin-d-agneau': 'FR', 'osso-buco': 'IT', 'pasteis-de-nata': 'PT', 'pets-de-nonne': 'FR',
  'pot-au-feu': 'FR', 'poule-au-pot': 'FR', profiteroles: 'FR', 'quiche-lorraine': 'FR',
  'tajine-d-agneau-aux-pruneaux': 'MA', 'tarte-au-citron-meringuee': 'FR', 'tarte-aux-pommes': 'FR',
  'veau-marengo': 'FR', 'waterzooi-de-poulet': 'BE',
  // Ajoutés en v2
  'tartare-de-boeuf': 'FR', carpaccio: 'IT', ceviche: 'PE', gravlax: 'SE', 'salade-nicoise': 'FR',
  'tajine-de-poulet-aux-citrons-confits': 'MA', 'curry-d-agneau': 'IN', 'mole-poblano': 'MX',
  ratatouille: 'FR', piperade: 'FR', 'chili-con-carne': 'US', 'risotto-alla-milanese': 'IT',
  'riz-pilaf': 'FR', 'steak-au-poivre': 'FR', 'mille-feuille': 'FR', 'vol-au-vent': 'FR',
  'oeufs-mimosa': 'FR', 'celeri-remoulade': 'FR', 'oeufs-benedicte': 'US',
  // Recettes de légumes : potimarron, oignon, patate douce
  'veloute-de-potimarron': 'FR', 'potimarron-roti': 'FR', 'gratin-de-potimarron': 'FR',
  'risotto-au-potimarron': 'IT', 'soupe-a-l-oignon': 'FR', 'tarte-a-l-oignon': 'FR',
  pissaladiere: 'FR', 'bhaji-a-l-oignon': 'IN', 'puree-de-patate-douce': 'FR',
  'frites-de-patate-douce': 'US', 'curry-de-patate-douce': 'IN', 'chili-sin-carne': 'US',
  // Recettes d'automne et d'hiver (de saison en novembre)
  'potee-auvergnate': 'FR', 'choucroute-garnie': 'FR', 'perdrix-aux-choux': 'FR',
  'chou-rouge-aux-pommes': 'DE', ribollita: 'IT', 'soupe-poireaux-pommes-de-terre': 'FR',
  'veloute-de-chataignes': 'FR', bortsch: 'UA', 'poireaux-vinaigrette': 'FR',
  'flamiche-aux-poireaux': 'FR', 'endives-au-jambon': 'BE', 'salade-d-endives-aux-noix': 'FR',
  'risotto-aux-champignons': 'IT', 'cepes-a-la-bordelaise': 'FR',
  'saint-jacques-a-la-fondue-de-poireaux': 'FR', 'tarte-tatin': 'FR', 'poires-belle-helene': 'FR',
  'crumble-aux-pommes': 'GB', 'mont-blanc': 'FR', 'pate-de-coing': 'FR',
  // Pommes de terre et fenouil
  'gratin-dauphinois': 'FR', 'pommes-sarladaises': 'FR', 'pommes-frites': 'BE',
  'hachis-parmentier': 'FR', aligot: 'FR', tartiflette: 'FR', 'pommes-anna': 'FR',
  rosti: 'CH', 'tortilla-espagnole': 'ES', 'gnocchi-di-patate': 'IT',
  'salade-de-pommes-de-terre': 'DE', 'pommes-boulangere': 'FR', 'fenouil-braise': 'FR',
  'fenouil-roti': 'FR', 'salade-de-fenouil-a-l-orange': 'IT', 'gratin-de-fenouil': 'FR',
  'bar-au-fenouil': 'FR', 'pommes-de-terre-et-fenouil-rotis': 'FR',
  // Soupes de moules
  'billy-bi': 'FR', 'zuppa-di-cozze': 'IT', 'chowder-aux-moules': 'US',
  // Restes de moules au curry
  'veloute-de-moules-au-curry': 'FR', 'tagliatelles-aux-moules-au-curry': 'FR',
  'riz-saute-aux-moules-au-curry': 'FR', 'tartines-gratinees-aux-moules-au-curry': 'FR',
  // Recettes d'hiver adaptées au cholestérol (racines, saumon, fruits)
  'veloute-de-butternut-et-patate-douce': 'FR', 'saumon-en-papillote': 'FR',
  'salade-de-pommes-de-terre-au-saumon-fume': 'FR', 'parmentier-de-saumon-a-la-patate-douce': 'FR',
  'legumes-racines-rotis': 'FR', 'navets-glaces-a-l-orange': 'FR', 'celeri-remoulade-au-yaourt': 'FR',
  'puree-de-celeri-rave-a-l-huile-d-olive': 'FR', 'soupe-paysanne': 'FR',
  'galettes-de-pommes-de-terre-et-celeri-rave': 'FR', 'salade-de-fruits-d-hiver': 'FR',
  'pommes-et-poires-au-four': 'FR', 'banana-bread': 'US', 'compote-pomme-poire-banane': 'FR',
  // Dix recettes d'hiver adaptées au cholestérol, de saison en novembre et décembre
  'dal-de-lentilles-corail': 'IN', 'couscous-aux-legumes-d-hiver': 'MA', 'potee-de-chou-au-poulet': 'FR',
  'papillote-de-cabillaud-aux-poireaux': 'FR', 'veloute-de-chou-fleur-au-curcuma': 'FR',
  'salade-de-lentilles-aux-betteraves': 'FR', 'pho-ga': 'VN', 'cock-a-leekie': 'GB',
  'poires-pochees-au-vin-rouge': 'FR', 'salade-de-clementines-a-la-cannelle': 'MA',
  // Tacos de poisson
  'tacos-de-cabillaud-et-patate-douce': 'MX',
  // Espadon grillé
  'espadon-grille-au-salmoriglio': 'IT',
  // Cannelloni
  'cannelloni-au-saumon-et-aux-poireaux': 'IT',
  // Boudin blanc aux pommes
  'boudin-blanc-aux-pommes': 'FR', 'boudin-blanc-a-la-normande': 'FR',
  'boudin-blanc-au-four-aux-pommes': 'FR', 'bouchees-de-boudin-blanc-aux-pommes': 'FR',
  // Desserts d'avoine et de fruits
  'bircher-muesli': 'CH', 'yaourt-au-son-d-avoine-pomme-cannelle': 'FR',
  'fromage-blanc-son-d-avoine-fruits-rouges': 'FR', 'pommes-au-four-croustillant-d-avoine': 'FR',
  // Plats de légumineuses adaptés au cholestérol
  'pois-chiches-grilles-aux-epices-au-four': 'FR', 'salade-de-haricots-blancs-au-thon': 'IT',
  'salade-tiede-de-lentilles-aux-legumes-croquants': 'FR', 'soupe-toscane-aux-haricots-blancs': 'IT',
  'houmous-maison': 'LB', 'soupe-de-pois-casses': 'FR', 'curry-de-pois-chiches-aux-epinards-et-tomates': 'IN',
  'lentilles-vertes-mijotees-aux-carottes-et-oignons': 'FR',
  // Lentilles vertes aux carottes et aux oignons
  'soupe-de-lentilles-vertes-aux-legumes': 'CA', 'lentilles-vertes-a-la-marocaine': 'MA',
  'lentilles-potageres': 'FR',
  // Sauces aux cornichons, adaptées au cholestérol
  'filet-mignon-sauce-charcutiere': 'FR', 'boeuf-bouilli-sauce-piquante': 'FR',
  'poulet-moutarde-et-cornichons': 'FR', 'boulettes-de-dinde-tomate-et-cornichons': 'FR',
  'rouladen-sans-lard': 'DE', 'lentilles-et-maquereau-sauce-ravigote': 'FR',
  'cabillaud-et-poireaux-sauce-gribiche': 'FR', 'colin-vapeur-sauce-tartare-au-fromage-blanc': 'FR',
  'saumon-poche-sauce-yaourt-et-cornichons': 'FR',
  // Haricots blancs, adaptés au cholestérol
  'haricots-a-la-bretonne': 'FR', 'cassoulet-leger-a-la-dinde': 'FR',
  'cabillaud-aux-haricots-blancs': 'FR', fasolada: 'GR',
  // Plats gastronomiques de décembre, adaptés au cholestérol
  'carpaccio-de-saint-jacques-a-la-clementine': 'FR', 'carpaccio-de-bar-au-kombu': 'FR',
  'betterave-en-croute-de-sel-a-la-mandarine': 'FR', 'betterave-a-l-orange-et-aux-amandes': 'FR',
  'pot-au-feu-de-volaille-aux-trompettes': 'FR',
  // Risottos d'après Toni Vianello
  'risotto-in-bianco': 'IT',
  'risotto-au-barolo': 'IT', 'risotto-au-champagne': 'IT', 'risotto-aux-girolles': 'IT',
  'risotto-aux-palourdes': 'IT', 'risotto-primavera': 'IT',
  // Risottos de Vianello, seconde série
  'risotto-au-gorgonzola': 'IT', 'risotto-au-speck-et-au-mascarpone': 'IT',
  'risotto-au-romarin-et-a-la-pancetta': 'IT', 'risotto-aux-saucisses': 'IT',
  'risotto-au-citron': 'IT', 'risotto-aux-truffes-blanches': 'IT',
  'risotto-aux-truffes-noires': 'IT', 'risotto-demi-deuil': 'IT',
  'risotto-au-celeri-rave-et-a-la-truffe-noire': 'IT', 'risotto-a-la-truffe-d-ete-et-aux-girolles': 'IT',
  'risotto-au-poireau-et-au-pecorino': 'IT', 'risotto-au-chou-et-au-lard-fume': 'IT',
  'risotto-aux-feves-et-au-pecorino': 'IT', 'risotto-aux-herbes': 'IT',
  'risotto-aux-morilles': 'IT', 'risotto-aux-asperges-vertes-et-aux-morilles': 'IT',
  'risotto-aux-asperges-blanches-et-aux-pousses-d-epinards': 'IT', 'risotto-aux-petits-artichauts-violets': 'IT',
  'risotto-aux-petits-pois': 'IT', 'risotto-aux-poivrons-et-aux-olives-noires': 'IT',
  'risotto-a-la-tomate': 'IT', 'risotto-aux-courgettes-et-a-la-laitue': 'IT',
  'risotto-au-potiron': 'IT', 'risotto-a-la-chicoree-de-trevise': 'IT',
  'risotto-aux-pommes-de-terre': 'IT', 'risotto-aux-fruits-de-mer': 'IT',
  'risotto-aux-fruits-de-mer-et-aux-filets-de-sole': 'IT', 'risotto-aux-moules-et-aux-tomates': 'IT',
  'risotto-aux-rougets-et-aux-fenouils': 'IT', 'risotto-a-la-seiche-et-a-l-encre': 'IT',
  'risotto-a-l-encre-de-seiche-et-aux-crevettes': 'IT', 'risotto-de-homard': 'IT',
  'risotto-aux-saint-jacques-et-fleurs-de-courgette': 'IT', 'risotto-aux-pois-casses-bulots-et-basilic': 'IT',
  'risotto-aux-langoustines-radicchio-et-provola': 'IT', 'risotto-au-safran-et-au-chapon-de-mer': 'IT',
  'risotto-aux-huitres': 'IT', 'risotto-au-citron-et-aux-ormeaux': 'IT',
  'risotto-a-l-agneau': 'IT', 'risotto-au-magret-de-canard-et-aux-cerises': 'IT',
  'risotto-aux-cuisses-de-grenouille': 'IT', 'risotto-au-poulet': 'IT',
  'risotto-aux-foies-de-volaille': 'IT', 'risotto-a-la-grive-et-aux-raisins': 'IT',
  'risotto-au-faisan-et-aux-truffes-noires': 'IT', 'risotto-au-veau-et-a-l-orange': 'IT',
}).map(([slug, origine]) => [slug, { origine }]));

const p = (parent, origine, titre) => ({ parent, origine, titre });

/** Profils aromatiques : slug → { parent, origine (null = sans pays), titre } */
export const PROFILS = {
  'bouquet-garni': p(null, 'FR', 'Bouquet garni'),
  mirepoix: p(null, 'FR', 'Mirepoix'),
  sofrito: p('mirepoix', 'ES', 'Sofrito'),
  soffritto: p('sofrito', 'IT', 'Soffritto'),
  basquaise: p('sofrito', 'FR', 'Basquaise'),
  'a-la-bourguignonne': p(null, 'FR', 'À la bourguignonne'),
  'a-la-flamande': p(null, 'BE', 'À la flamande'),
  provencale: p(null, 'FR', 'Provençale'),
  gremolata: p(null, 'IT', 'Gremolata'),
  'ras-el-hanout': p(null, 'MA', 'Ras-el-hanout'),
  'garam-masala': p(null, 'IN', 'Garam masala'),
  'chiles-mexicains': p(null, 'MX', 'Piments séchés mexicains'),
  'tex-mex': p('chiles-mexicains', 'US', 'Tex-mex'),
  'paprika-hongrois': p(null, 'HU', 'Paprika hongrois'),
  vanille: p(null, null, 'Vanille'),
  'citron-cannelle': p(null, 'ES', 'Citron et cannelle'),
};

/** Familles d'ingrédients (noms des fichiers du référentiel) */
export const FAMILLES = [
  'boeuf', 'veau', 'agneau', 'porc', 'volaille', 'gibier', 'poissons', 'oeufs', 'laitiers',
  'matieres-grasses', 'legumes', 'aromates', 'herbes', 'epices', 'fruits', 'fruits-secs',
  'feculents', 'sucres', 'alcools', 'liquides', 'condiments',
];

// ---------- Régime (dérivé, sans champ) : voir CONTENU-v2.md, « Régime » ----------

/** Familles dont tout ingrédient est carné (viandes, volailles, gibier, poissons et fruits de mer). */
export const FAMILLES_CARNEES = ['boeuf', 'veau', 'agneau', 'porc', 'volaille', 'gibier', 'poissons'];

/**
 * Ingrédients carnés rangés dans une autre famille. Liste explicite, sans héritage : un enfant
 * d'un de ces ingrédients n'est pas carné pour autant (bouillon-de-legumes est fils de bouillon).
 * `bouillon` et `cube-de-bouillon` génériques sont tenus pour carnés par prudence : sans précision,
 * un bouillon est le plus souvent de viande ou de volaille.
 */
export const INGREDIENTS_CARNES = [
  'bouillon', 'bouillon-de-boeuf', 'bouillon-de-volaille', 'fumet-de-poisson',
  'cube-de-bouillon', 'cube-de-bouillon-de-boeuf', 'cube-de-bouillon-de-volaille',
  'fond-de-veau-deshydrate',
  'saindoux', 'graisse-de-canard',
  'sauce-worcestershire', // contient des anchois
  'nuoc-mam', // sauce de poisson fermenté
];

/** Mois de l'année, pour l'affichage des saisons (index 0 = janvier). */
export const MOIS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];
