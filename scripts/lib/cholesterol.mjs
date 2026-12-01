// Repères « cholestérol » : la grille de la fiche conseil, la classification des techniques et la
// règle du tag `cholesterol` (CONTENU-v2.md, « Critères de cholesterol »). Source unique, partagée
// par le vérificateur (scripts/lib/valider.mjs, scripts/verifier.mjs --cholesterol), le site
// (src/lib/site.ts, page /cholesterol/) et les tests. Node pur, sans dépendance.
//
// Repères de cuisine tirés d'une fiche conseil générique, pas un avis médical.
import { TECHNIQUES } from './listes.mjs';

// ---------- Niveaux ----------

/** Les trois niveaux de la fiche, du plus conseillé au moins conseillé. */
export const NIVEAUX = ['privilegier', 'limiter', 'eviter'];

/** Libellés : `titre` (en-tête de colonne de la fiche), `court` (badge), `phrase` (dans un message). */
export const LIBELLES_NIVEAUX = {
  privilegier: { titre: 'Privilégiez', court: 'À privilégier', phrase: 'à privilégier' },
  limiter: { titre: 'Limitez', court: 'À limiter', phrase: 'à limiter' },
  eviter: { titre: 'Limitez fortement', court: 'À limiter fortement', phrase: 'à limiter fortement' },
};

// ---------- La fiche conseil (transcription fidèle) ----------

export const FICHE = {
  titre: 'Comprendre et traiter la dyslipidémie – Fiche conseil',
  citation: 'fiche conseil « Comprendre et traiter la dyslipidémie »',
  avertissement: 'Repères de cuisine, pas un avis médical.',
  conseils: [
    "Au moins 30 minutes d'activité physique par jour.",
    'Arrêter de fumer.',
    "Pas plus d'un verre d'alcool par jour, et limiter autant que possible sa consommation globale d'alcool.",
  ],
  /**
   * Une ligne par catégorie ; pour chaque niveau, la liste des aliments de la fiche (vide : « — »).
   * La dernière ligne (modes de cuisson) sert aussi à la règle des techniques ci-dessous.
   */
  grille: [
    {
      slug: 'cereales', titre: 'Céréales',
      privilegier: ['Céréales complètes'],
      limiter: ['Pain blanc', 'riz', 'pâtes', 'biscuits', 'pétales de maïs (corn-flakes)'],
      eviter: ['Pâtisseries', 'gâteaux', 'tartes', 'croissants'],
    },
    {
      slug: 'legumes', titre: 'Légumes',
      privilegier: ['Légumes crus ou cuits', 'lentilles', 'haricots', 'fèves', 'petits pois', 'pois chiches'],
      limiter: ['Pommes de terre'],
      eviter: ['Légumes cuisinés au beurre ou à la crème'],
    },
    {
      slug: 'fruits', titre: 'Fruits',
      privilegier: ['Fruits frais ou congelés'],
      limiter: ['Fruits secs', 'en gelée', 'en conserve', 'jus de fruits', 'sorbets', 'confitures'],
      eviter: [],
    },
    {
      slug: 'sucreries', titre: 'Sucreries et édulcorants',
      privilegier: ['Édulcorants non caloriques'],
      limiter: ['Sucrose', 'miel', 'chocolat', 'bonbons'],
      eviter: ['Gâteaux', 'glaces', 'boissons sucrées', 'fructose'],
    },
    {
      slug: 'viandes-poissons', titre: 'Viandes et poissons',
      privilegier: ['Volaille sans la peau', 'poissons (maigres ou gras)'],
      limiter: ['Agneau', 'porc', 'veau', 'fruits de mer', 'coquillages', 'pièces de bœuf maigres'],
      eviter: ['Charcuterie', 'saucisses', 'hot-dogs', 'abats'],
    },
    {
      slug: 'oeufs-laitages', titre: 'Œufs et laitages',
      privilegier: ['Lait et yaourts écrémés'],
      limiter: ['Œufs', 'laits et fromages allégés', 'autres produits laitiers'],
      eviter: ['Fromages non allégés', 'crème', 'lait entier', 'yaourts au lait entier'],
    },
    {
      slug: 'assaisonnements', titre: 'Assaisonnements',
      privilegier: ['Vinaigre', 'moutarde', 'sauces à 0 % de matière grasse'],
      limiter: ["Huile d'olive", 'sauces de salade', 'mayonnaise', 'ketchup', 'margarine molle'],
      eviter: ['Beurre', 'lard', 'huile de coco et de palme', 'margarine dure'],
    },
    {
      slug: 'noix-graines', titre: 'Noix et graines',
      privilegier: [],
      limiter: ['Noix et graines'],
      eviter: ['Noix de coco'],
    },
    {
      slug: 'cuisson', titre: 'Modes de cuisson',
      privilegier: ['Grillés', 'bouillis', 'à la vapeur'],
      limiter: ['Rôtis', 'sautés'],
      eviter: ['Frits'],
    },
  ],
};

// ---------- Techniques de cuisson ----------

const tq = (niveau, raison) => ({ niveau, raison });

/**
 * Niveau de chaque technique de la liste fermée (null = neutre : ne bloque pas, la recette est
 * jugée sur ses ingrédients). Les cuissons de la fiche sont reprises telles quelles (grillé,
 * bouilli, vapeur / rôti, sauté / frit) ; les autres sont rangées par analogie.
 */
export const TECHNIQUES_CHOLESTEROL = {
  'chaleur-humide': tq('privilegier', "cuisson dans l'eau ou la vapeur, sans matière grasse"),
  pocher: tq('privilegier', 'bouilli : cuit dans un liquide frémissant'),
  mijoter: tq('privilegier', 'bouilli : cuit longtemps dans un liquide'),
  'cuisson-au-blanc': tq('privilegier', 'bouilli, dans un blanc (eau, farine, citron)'),
  'cuire-a-la-vapeur': tq('privilegier', 'à la vapeur (papillote comprise)'),
  braiser: tq('limiter', "commence par saisir dans la matière grasse, comme un sauté, avant de mouiller"),
  ragout: tq('limiter', 'rissolé puis mijoté : le rissolage compte comme un sauté'),
  'cuire-par-absorption': tq('limiter', 'commence par nacrer dans la matière grasse, comme un sauté, avant de mouiller'),
  'chaleur-seche': tq(null, "neutre : dépend de la technique précise"),
  'cuire-au-four': tq(null, 'neutre : un four sans matière grasse ajoutée (fruits, pain, gâteau) se juge sur les ingrédients'),
  'cuire-au-bain-marie': tq(null, 'neutre : cuisson douce, sans matière grasse ajoutée'),
  rotir: tq('limiter', 'rôti, arrosé de sa graisse ou d\'huile'),
  gratiner: tq(null, 'neutre : la croûte dépend de ce qu\'on gratine (fromage, crème, beurre sont comptés comme ingrédients)'),
  griller: tq('privilegier', 'grillé : la graisse s\'écoule'),
  frire: tq('eviter', 'frit dans un bain d\'huile'),
  'sur-le-feu': tq(null, 'neutre : dépend de la technique précise'),
  sauter: tq('limiter', 'sauté dans la matière grasse'),
  poeler: tq('limiter', 'sauté à la poêle, dans la matière grasse'),
  'cuire-en-remuant': tq(null, 'neutre : crèmes, bouillies, risottos se jugent sur leurs ingrédients'),
  'cuire-a-la-nappe': tq(null, 'neutre : crème cuite à feu doux, jugée sur ses ingrédients'),
  'epaissir-a-l-amidon': tq(null, 'neutre : liaison à la fécule, jugée sur ses ingrédients'),
  dessecher: tq(null, 'neutre : pâte desséchée à sec, jugée sur ses ingrédients'),
  confire: tq('eviter', 'très longue cuisson dans la graisse (ou le sucre), dont l\'aliment s\'imprègne'),
  'sans-chaleur': tq(null, 'sans cuisson'),
  cru: tq(null, 'sans cuisson'),
  'monter-une-emulsion': tq(null, 'sans cuisson (l\'huile et les jaunes sont comptés comme ingrédients)'),
  'cuisson-chimique': tq(null, 'sans cuisson'),
  'mariner-a-l-acide': tq(null, 'sans cuisson'),
  'saler-sucrer': tq(null, 'sans cuisson'),
  fermenter: tq(null, 'sans cuisson'),
};

/** Niveau d'une technique (null = neutre ; technique inconnue : neutre, avec héritage du parent). */
export function niveauTechnique(slug) {
  const vus = new Set();
  let cur = slug;
  while (cur && !vus.has(cur)) {
    vus.add(cur);
    if (Object.hasOwn(TECHNIQUES_CHOLESTEROL, cur)) return TECHNIQUES_CHOLESTEROL[cur].niveau;
    cur = TECHNIQUES[cur]?.parent ?? null;
  }
  return null;
}

// ---------- Ingrédients ----------

/**
 * Précisions affichées avec le niveau d'un ingrédient (ou d'une famille) : la condition que la
 * fiche attache au classement.
 */
export const PRECISIONS = {
  volaille: 'sans la peau',
  poissons: 'maigres ou gras',
  lait: 'demi-écrémé ou écrémé ; le lait entier est à limiter fortement',
  yaourt: 'nature ; écrémé, il est à privilégier',
  'fromage-blanc': 'à 0 ou 20 % de matière grasse',
  boeuf: 'pièces maigres',
  'boeuf-hache': '5 % de matière grasse',
};

/**
 * Niveau d'un ingrédient : son champ `cholesterol`, sinon celui de son parent (récursivement),
 * sinon celui de sa famille ; null s'il n'est pas classé (neutre : sel, épices, herbes, eau…).
 * @returns {{ niveau: string, de: string } | null}  `de` : le nœud qui porte le classement
 */
export function niveauIngredient(r, slug) {
  const vus = new Set();
  let cur = slug;
  while (cur && !vus.has(cur)) {
    vus.add(cur);
    const n = r.noeud(cur);
    if (!n || (n.type !== 'ingredient' && n.type !== 'famille')) return null;
    const v = n.data?.cholesterol;
    if (NIVEAUX.includes(v)) return { niveau: v, de: cur };
    if (n.type === 'famille') return null;
    const p = r.liensDe(cur, 'parent')[0];
    cur = p ? p.vers : n.famille;
  }
  return null;
}

// ---------- Règle du tag `cholesterol` ----------

/** Nombre maximal d'ingrédients « à limiter » distincts, bases comprises. */
export const LIMITER_MAX = 2;
/** Huile : au plus 1 cuillère à soupe par portion (lignes de la version, quantités chiffrées). */
export const HUILE_MAX = 1;
/** Œufs : au plus un œuf entier (ou un jaune) par portion. */
export const OEUFS_MAX = 1;

const EN_CUILLERES = { 'c. à soupe': 1, 'c. à café': 1 / 3, ml: 1 / 15, cl: 10 / 15, l: 1000 / 15 };
const estHuile = (r, slug) => slug.startsWith('huile') && r.noeud(slug)?.famille === 'matieres-grasses';
const OEUFS = ['oeuf', 'jaune-d-oeuf'];
const nombre = (x) => String(Math.round(x * 10) / 10).replace('.', ',');

const lignesDe = (r, version) => {
  const l = r.noeud(version)?.data?.ingredients;
  return Array.isArray(l) ? l.filter((x) => x && typeof x === 'object') : [];
};
const reference = (r, prep) => r.versionsDe(prep)[0];

/**
 * Techniques de cuisson d'une version : les blocs « technique » de ses étapes ; pour la version
 * de référence, plus les liens `cuisson` de la préparation ; pour une autre version sans bloc
 * technique (ancienne forme), les liens `cuisson` de la préparation.
 */
export function techniquesVersion(r, version) {
  const v = r.noeud(version);
  if (!v) return [];
  const res = new Set();
  const etapes = Array.isArray(v.data?.etapes) ? v.data.etapes : [];
  for (const e of etapes) {
    if (e && typeof e === 'object' && Object.hasOwn(TECHNIQUES, e.bloc)) res.add(e.bloc);
  }
  const prep = r.noeud(v.preparation);
  const cuisson = Array.isArray(prep?.data?.cuisson) ? prep.data.cuisson.map((c) => c?.slug).filter((s) => typeof s === 'string') : [];
  if (v.data?.reference === true || res.size === 0) cuisson.forEach((s) => res.add(s));
  return [...res];
}

/**
 * Analyse une version selon la règle du tag `cholesterol`, bases utilisées comme ingrédient
 * comprises (versions de référence, récursivement).
 * @returns {{
 *   eligible: boolean,
 *   ecarts: { type: 'ingredient'|'technique'|'limiter'|'huile'|'oeufs', message: string, poids: number }[],
 *   eviter: { slug: string, de: string, via?: string }[],
 *   limiter: { slug: string, de: string, via?: string }[],
 *   techniques: { slug: string, niveau: string|null, via?: string }[],
 * }}
 */
export function analyserCholesterol(r, version) {
  const eviter = new Map();
  const limiter = new Map();
  const techniques = new Map();
  const vus = new Set();

  const descendre = (v, via) => {
    if (vus.has(v)) return;
    vus.add(v);
    for (const t of techniquesVersion(r, v)) {
      if (!techniques.has(t)) techniques.set(t, { slug: t, niveau: niveauTechnique(t), ...(via ? { via } : {}) });
    }
    for (const l of lignesDe(r, v)) {
      if (typeof l.preparation === 'string') {
        const ref = reference(r, l.preparation);
        if (ref) descendre(ref.slug, via ?? l.preparation);
        continue;
      }
      if (typeof l.ingredient !== 'string') continue;
      const n = niveauIngredient(r, l.ingredient);
      if (!n) continue;
      const m = n.niveau === 'eviter' ? eviter : n.niveau === 'limiter' ? limiter : null;
      if (m && !m.has(l.ingredient)) m.set(l.ingredient, { slug: l.ingredient, de: n.de, ...(via ? { via } : {}) });
    }
  };
  descendre(version, null);

  const nom = (s) => r.noeud(s)?.titre ?? s;
  const viaTxt = (x) => (x.via ? ` (dans ${q(nom(x.via))})` : '');
  const deTxt = (x) => (x.de !== x.slug ? ` (classement hérité de ${q(nom(x.de))})` : '');
  const q = (s) => `« ${s} »`;
  const ecarts = [];

  for (const x of eviter.values()) {
    ecarts.push({ type: 'ingredient', poids: 1, message: `ingrédient ${q(nom(x.slug))}${viaTxt(x)} ${LIBELLES_NIVEAUX.eviter.phrase}${deTxt(x)}` });
  }
  for (const t of techniques.values()) {
    if (t.niveau !== 'eviter' && t.niveau !== 'limiter') continue;
    const titre = TECHNIQUES[t.slug]?.titre ?? t.slug;
    ecarts.push({ type: 'technique', poids: 1, message: `cuisson ${q(titre)}${viaTxt(t)} ${LIBELLES_NIVEAUX[t.niveau].phrase} (${TECHNIQUES_CHOLESTEROL[t.slug]?.raison ?? 'voir la fiche'}) ; seules les cuissons grillées, bouillies, à la vapeur ou neutres sont admises` });
  }
  if (limiter.size > LIMITER_MAX) {
    const liste = [...limiter.values()].map((x) => `${nom(x.slug)}${viaTxt(x)}`).join(', ');
    ecarts.push({ type: 'limiter', poids: limiter.size - LIMITER_MAX, message: `${limiter.size} ingrédients ${LIBELLES_NIVEAUX.limiter.phrase} (au plus ${LIMITER_MAX}) : ${liste}` });
  }

  // Quantités, sur les lignes de la version elle-même.
  const d = r.noeud(version)?.data ?? {};
  const portions = Number.isInteger(d.portions) && d.portions > 0 ? d.portions : null;
  if (portions) {
    let huile = 0;
    let oeufs = 0;
    for (const l of lignesDe(r, version)) {
      if (typeof l.ingredient !== 'string' || typeof l.qte !== 'number') continue;
      if (estHuile(r, l.ingredient) && EN_CUILLERES[l.unite]) huile += l.qte * EN_CUILLERES[l.unite];
      if (OEUFS.includes(l.ingredient) && l.unite === '') oeufs += l.qte;
    }
    if (huile / portions > HUILE_MAX + 1e-9) {
      ecarts.push({ type: 'huile', poids: 1, message: `huile : ${nombre(huile / portions)} c. à soupe par portion (au plus ${HUILE_MAX})` });
    }
    if (oeufs / portions > OEUFS_MAX + 1e-9) {
      ecarts.push({ type: 'oeufs', poids: 1, message: `œufs : ${nombre(oeufs / portions)} par portion (au plus ${OEUFS_MAX})` });
    }
  }

  return {
    eligible: ecarts.length === 0,
    ecarts,
    eviter: [...eviter.values()],
    limiter: [...limiter.values()],
    techniques: [...techniques.values()],
  };
}

/** Nombre d'écarts à la règle (un dépassement de N ingrédients « à limiter » compte pour N). */
export const nombreEcarts = (analyse) => analyse.ecarts.reduce((n, e) => n + e.poids, 0);
