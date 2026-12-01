// Lignées de substitution, dérivées du réseau (aucun champ à saisir) : descendance récursive d'une
// préparation, arbre affichable, regroupement du menu, et résumé d'un risotto (riz, mouillement,
// liaison, garniture). Node pur, sans dépendance : utilisé par le site et par les tests.
import { preparationVegetarienne, saisonVersion } from './derives.mjs';

const estPreparation = (r, s) => r.noeud(s)?.type === 'preparation';

/** Mères de substitution existantes d'une préparation, dans l'ordre déclaré, sans doublon. */
function meres(r, slug) {
  return [...new Set(r.liensDe(slug, 'substitution').map((l) => l.vers))].filter((s) => s !== slug && estPreparation(r, s));
}

/**
 * Parcours en largeur des substitutions, sens descendant. Chaque préparation une seule fois,
 * racine en tête ; un cycle s'arrête de lui-même. Map slug → préparation qui l'a fait découvrir.
 */
function parcourir(r, racine) {
  const decouvreur = new Map();
  if (!estPreparation(r, racine)) return decouvreur;
  decouvreur.set(racine, null);
  for (const s of decouvreur.keys()) { // une Map itère aussi sur les clés ajoutées en route
    for (const l of r.liensVers(s, 'substitution')) {
      if (!decouvreur.has(l.de) && estPreparation(r, l.de)) decouvreur.set(l.de, s);
    }
  }
  return decouvreur;
}

/** La racine et tous ses descendants par substitution (récursif, sans doublon). */
export function lignee(r, racine) {
  return [...parcourir(r, racine).keys()];
}

/**
 * Arbre d'une lignée. Un plat est placé, avec sa descendance, sous sa première mère appartenant à
 * la lignée ; sous une autre mère, il revient en simple renvoi (`renvoi: true`, sans enfants).
 * Un cycle de premières mères est rompu en revenant à la mère qui a fait découvrir le plat.
 * @returns {{ slug, lien, renvoi, enfants, autresMeres } | null}  `lien` : la substitution suivie
 */
export function arbreLignee(r, racine, comparer = (a, b) => a.localeCompare(b, 'fr')) {
  const decouvreur = parcourir(r, racine);
  if (!decouvreur.size) return null;
  const mere = new Map();
  for (const s of decouvreur.keys()) mere.set(s, s === racine ? null : meres(r, s).find((m) => decouvreur.has(m)));
  for (let change = true; change;) {
    change = false;
    for (const s of mere.keys()) {
      const vus = new Set();
      let c = s;
      while (c !== null && !vus.has(c)) { vus.add(c); c = mere.get(c); }
      if (c !== null && mere.get(c) !== decouvreur.get(c)) { mere.set(c, decouvreur.get(c)); change = true; }
      else if (c !== null) {
        // c est déjà sous son découvreur : corriger un autre plat du même cycle
        let d = mere.get(c);
        while (d !== c && mere.get(d) === decouvreur.get(d)) d = mere.get(d);
        if (d !== c) { mere.set(d, decouvreur.get(d)); change = true; }
      }
    }
  }
  const construire = (slug, lien, renvoi) => {
    const enfants = [];
    if (!renvoi) {
      const vus = new Set();
      for (const l of r.liensVers(slug, 'substitution')) {
        if (l.de === racine || l.de === slug || vus.has(l.de) || !decouvreur.has(l.de)) continue;
        vus.add(l.de);
        enfants.push(construire(l.de, l, mere.get(l.de) !== slug));
      }
      enfants.sort((a, b) => comparer(a.slug, b.slug));
    }
    return { slug, lien, renvoi, enfants, autresMeres: slug === racine ? [] : meres(r, slug).filter((m) => m !== lien?.vers) };
  };
  return construire(racine, null, false);
}

// ---------- Menu : regroupement sous une technique ----------

/**
 * En dessous de ce nombre de descendants, une lignée reste à plat dans le menu : replier un ou deux
 * plats sous un autre les cacherait sans raccourcir la liste.
 */
export const SEUIL_LIGNEE_MENU = 5;

/**
 * Lentille cuisson : lien de substitution sous lequel ranger un plat, au lieu de le laisser
 * directement sous sa technique. Un plat va sous sa première mère si elle a la même cuisson
 * principale, et si la lignée ainsi formée compte au moins `seuil` descendants.
 * @returns {Map<string, object>} slug → lien de substitution suivi
 */
export function regrouperParLignee(r, seuil = SEUIL_LIGNEE_MENU) {
  const cuisson = (s) => r.liensDe(s, 'cuisson').find((l) => r.noeud(l.vers)?.type === 'technique')?.vers;
  const liens = new Map();
  for (const n of r.parType('preparation')) {
    const l = r.liensDe(n.slug, 'substitution').find((x) => estPreparation(r, x.vers));
    const c = cuisson(n.slug);
    if (l && l.vers !== n.slug && c && c === cuisson(l.vers)) liens.set(n.slug, l);
  }
  const tete = (s) => {
    const vus = new Set();
    let c = s;
    while (liens.has(c)) {
      if (vus.has(c)) return null; // cycle : le plat reste à plat
      vus.add(c);
      c = liens.get(c).vers;
    }
    return c;
  };
  const tetes = new Map([...liens.keys()].map((s) => [s, tete(s)]));
  const taille = new Map();
  for (const t of tetes.values()) if (t) taille.set(t, (taille.get(t) ?? 0) + 1);
  return new Map([...liens].filter(([s]) => tetes.get(s) && taille.get(tetes.get(s)) >= seuil));
}

// ---------- Résumé d'un risotto ----------

/** Familles qui font la garniture ; les autres n'y entrent que si la lignée les déclare en ajout ou en échange. */
const FAMILLES_GARNITURE = new Set([
  'boeuf', 'veau', 'agneau', 'porc', 'volaille', 'gibier', 'poissons', 'oeufs', 'legumes', 'fruits', 'fruits-secs', 'feculents',
]);
const FAMILLES_DECLAREES = new Set(['herbes', 'epices', 'aromates', 'condiments', 'sucres']);
const ROLES_DEPLIES = new Set(['garniture', 'sauce', 'finition', 'accompagnement', 'liaison']);

/** L'ingrédient est-il `ancetre`, ou l'un de ses enfants dans le référentiel ? */
function descendDe(r, slug, ancetre) {
  return slug === ancetre || r.ancetres(slug).includes(ancetre);
}

/** Ingrédients introduits par la substitution (ajouts, « vers » des échanges), en remontant les mères. */
function introduits(r, slug, res = new Set(), vus = new Set()) {
  if (vus.has(slug)) return res;
  vus.add(slug);
  for (const l of r.liensDe(slug, 'substitution')) {
    for (const a of l.ajouts ?? []) res.add(a);
    for (const e of l.echanges ?? []) res.add(e.vers);
    introduits(r, l.vers, res, vus);
  }
  return res;
}

/**
 * Ce qui distingue un risotto, lu dans sa version de référence et ses liens :
 * - `riz` : descendants de l'ingrédient `riz` ;
 * - `bouillons` : bases de rôle `structure` ; à défaut, ingrédients de la branche `bouillon`, puis
 *   bouillon annoncé par la substitution (`bouillonMaison` : il est fait dans la recette) ;
 * - `vins` : descendants de l'ingrédient `vin` ;
 * - `liaisons` : produits laitiers et beurre de la liaison, bases qui s'y fondent ; `fromages` : les laitiers seuls ;
 * - `garnitures` : [{ famille, ingredients }] ;
 * - `mois` : null (aucun ingrédient de saison), [] (jamais réunis) ou liste ; `vegetarien`.
 */
export function resumeRisotto(r, slug) {
  const v = r.versionsDe(slug)[0];
  const lignes = v ? r.liensDe(v.slug, 'utilise') : [];
  const composants = r.liensDe(slug, 'composant');
  const roleDe = (s) => composants.find((c) => c.vers === s)?.role;
  const blocsLiaison = new Set(composants.filter((c) => c.role === 'liaison').map((c) => c.vers));
  const nouveaux = introduits(r, slug);
  const riz = new Set();
  const bouillons = new Set();
  const ingBouillons = new Set();
  const vins = new Set();
  const liaisons = new Set();
  const fromages = new Set();
  const garnitures = new Map();

  const garnir = (n) => {
    if (n.data?.placard === true) return;
    const declare = [...nouveaux].some((x) => descendDe(r, n.slug, x));
    if (!FAMILLES_GARNITURE.has(n.famille) && !(FAMILLES_DECLAREES.has(n.famille) && declare)) return;
    if (!garnitures.has(n.famille)) garnitures.set(n.famille, new Set());
    garnitures.get(n.famille).add(n.slug);
  };
  const deplier = (base, vus) => {
    if (vus.has(base)) return;
    vus.add(base);
    const ref = r.versionsDe(base)[0];
    for (const l of ref ? r.liensDe(ref.slug, 'utilise') : []) {
      const n = r.noeud(l.vers);
      if (n?.type === 'preparation') deplier(n.slug, vus);
      else if (n && l.ligne?.aromate !== true) garnir(n);
    }
  };

  for (const l of lignes) {
    const n = r.noeud(l.vers);
    if (!n) continue;
    const dansLiaison = blocsLiaison.has(l.ligne?.bloc);
    if (n.type === 'preparation') {
      const role = roleDe(n.slug);
      if (role === 'structure') bouillons.add(n.slug);
      else {
        if (dansLiaison || role === 'liaison') liaisons.add(n.slug);
        if (ROLES_DEPLIES.has(role) || dansLiaison) deplier(n.slug, new Set());
      }
      continue;
    }
    if (n.type !== 'ingredient') continue;
    if (descendDe(r, n.slug, 'riz')) riz.add(n.slug);
    else if (descendDe(r, n.slug, 'bouillon')) ingBouillons.add(n.slug);
    else if (descendDe(r, n.slug, 'vin')) vins.add(n.slug);
    else if (n.famille === 'laitiers') { liaisons.add(n.slug); fromages.add(n.slug); }
    else if (descendDe(r, n.slug, 'beurre')) {
      // beurre de la liaison : dans son bloc, ou partagé avec elle (« dont 40 g pour la mantecatura »)
      const partage = [...blocsLiaison].some((b) => String(l.ligne?.precision ?? '').includes(b));
      if (dansLiaison || partage) liaisons.add(n.slug);
    } else if (l.ligne?.aromate !== true) garnir(n);
  }
  let bouillonMaison = false;
  if (!bouillons.size) for (const b of ingBouillons) bouillons.add(b);
  if (!bouillons.size) {
    for (const l of r.liensDe(slug, 'substitution')) {
      for (const e of l.echanges ?? []) if (descendDe(r, e.vers, 'bouillon')) { bouillons.add(e.vers); bouillonMaison = true; }
    }
  }
  return {
    slug,
    riz: [...riz],
    bouillons: [...bouillons],
    bouillonMaison,
    vins: [...vins],
    liaisons: [...liaisons],
    fromages: [...fromages],
    garnitures: [...garnitures].map(([famille, s]) => ({ famille, ingredients: [...s] })),
    mois: v ? saisonVersion(r, v.slug) : null,
    vegetarien: preparationVegetarienne(r, slug) === true,
  };
}
