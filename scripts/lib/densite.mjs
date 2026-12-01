// Densité de la fiche imprimée : estime au build la hauteur de la page A4 (mêmes mesures que le bloc
// `@media print` de src/styles/global.css, à garder synchrones) et choisit le corps le plus grand qui tient.

// Chasses d'Helvetica Neue (millièmes de corps) ; une lettre accentuée a la chasse de sa base.
const CHASSES = Object.fromEntries(Object.entries({
  139: ' ', 222: '|ijl', 259: '![]()I', 278: "  '’,.:;·", 296: 'f', 315: 't', 333: '/r', 389: '-', 400: '°',
  426: '"', 463: '«»', 480: 'z', 500: '–svy', 518: 'x', 519: 'Jk', 537: 'ace', 556: '0123456789?Lhnu', 574: 'FTgo',
  593: 'bdpq', 600: '+=×', 611: 'EVXZ', 630: '&', 648: 'APSY', 667: 'K', 685: 'BR', 704: 'D', 722: 'CHNU', 758: 'w',
  760: 'GOQ', 834: '½¼¾⅓⅔', 853: 'm', 871: 'M', 891: 'œæ', 926: 'W', 1000: '%—', 1074: 'Œ',
}).flatMap(([l, cars]) => [...cars].map((c) => [c, Number(l)])));
const largeur = (texte, corps) => {
  let n = 0;
  for (const c of texte) n += CHASSES[c] ?? CHASSES[c.normalize('NFD')[0]] ?? 556;
  return (n * corps) / 1000;
};

/** Nombre de lignes d'un texte composé dans une colonne (points). */
export function lignes(texte, corps, colonne) {
  let n = 1, x = 0;
  // Un navigateur coupe aux espaces ordinaires et après un trait d'union.
  for (const m of String(texte).trim().matchAll(/([ \n\t]*)([^ \n\t-]*-*)/g)) {
    if (!m[0]) continue;
    const espace = m[1] && x > 0 ? largeur(' ', corps) : 0;
    const l = largeur(m[2], corps);
    if (x > 0 && x + espace + l > colonne) { n++; x = l; } else x += espace + l;
  }
  return n;
}

// Le titre, en graisse fine et resserré de 0,4 pt, chasse moins que le romain.
const COEF_TITRE = 1.05;
// Zone utile : A4 moins 16 mm de marges ; notes bornées par `.prose` (42rem à 10 pt).
const PAGE = { largeur: 504.5, hauteur: 751, notes: 420 };
// Marge laissée à l'erreur d'estimation (une ligne environ) ; plus large une fois qu'on resserre.
const LIMITE = PAGE.hauteur - 16;
const LIMITE_SERREE = PAGE.hauteur - 36;
/** Du plus aéré au plus serré ; `classe` est posée sur `.fiche-impression`. */
export const DENSITES = [
  { classe: null, corps: 11.5, interligne: 1.5, etape: 9, gouttiere: 20, ligne: 4.5, titre: 12 },
  { classe: 'impression-longue', corps: 10.5, interligne: 1.42, etape: 6.5, gouttiere: 18, ligne: 2.5, titre: 8 },
  { classe: 'impression-dense', corps: 9.5, interligne: 1.34, etape: 4, gouttiere: 18, ligne: 1.5, titre: 6 },
];

/** Hauteur estimée (points) de la fiche à une densité donnée. */
export function hauteurFiche(f, d) {
  const colIng = PAGE.largeur * 0.35;
  const colEtapes = PAGE.largeur - colIng - d.gouttiere - 22;
  const somme = (t, fn) => t.reduce((n, x) => n + fn(x), 0);
  const ing = somme(f.ingredients, (t) => lignes(t, d.corps, colIng) * d.corps * 1.3 + 2 * d.ligne + 0.5);
  const etapes = somme(f.etapes, (t) => lignes(t, d.corps, colEtapes) * d.corps * d.interligne + d.etape);
  const entete = lignes(f.titre, 28, PAGE.largeur * COEF_TITRE) * 28 * 1.15 + 5 + (f.version ? lignes(f.version, 9.5, PAGE.largeur) * 9.5 * 1.4 + 2 : 0)
    + 10 * 1.4 + 26.5;
  const notes = f.notes?.length ? 10 + somme(f.notes, (t) => lignes(t, 7.5, PAGE.notes) * 7.5 * 1.4 + 2) : 0;
  const source = f.source ? 3 + lignes(`Source : ${f.source}`, 7.5, PAGE.largeur) * 7.5 * 1.4 : 0;
  return entete + 8.5 * 1.4 + d.titre + Math.max(ing, etapes) + notes + source;
}

/** Densité `depart` si elle tient, sinon la première plus serrée ; `tient` est faux si même la dernière déborde. */
export function densiteFiche(f, depart = 0) {
  for (let i = depart; i < DENSITES.length; i++) {
    if (hauteurFiche(f, DENSITES[i]) <= (i === depart ? LIMITE : LIMITE_SERREE)) return { classe: DENSITES[i].classe, tient: true };
  }
  return { classe: DENSITES.at(-1).classe, tient: false };
}
