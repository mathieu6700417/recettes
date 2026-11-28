#!/usr/bin/env node
// Vérifie strictement le contenu v2 (réseau à liens typés) selon CONTENU-v2.md.
// Usage : node scripts/verifier.mjs [--a-convertir] [dossierContenu]   (défaut : src/content)
//   --inutilises  : détaille chaque avertissement « ingrédient jamais utilisé » (par défaut : résumé par fichier).
//   --a-convertir : liste seulement les versions dont les étapes ne sont pas encore rattachées
//                   aux briques (recette en blocs), une par ligne, puis leur nombre.
//   --cholesterol : liste les versions éligibles au tag « cholesterol » qui ne le portent pas,
//                   puis celles à un seul écart de la règle, avec ce qui bloque.
// Code de sortie : 0 si aucune erreur, 1 s'il y a des erreurs, 2 si le dossier est introuvable.
import { formeEtapes } from './lib/blocs.mjs';
import { chargerReseau } from './lib/reseau.mjs';
import { validerReseau } from './lib/valider.mjs';
import { analyserCholesterol, nombreEcarts } from './lib/cholesterol.mjs';

const args = process.argv.slice(2);
const aConvertir = args.includes('--a-convertir');
const cholesterol = args.includes('--cholesterol');
const inutilises = args.includes('--inutilises');
const dossier = args.find((a) => !a.startsWith('--')) ?? 'src/content';

const tty = process.stdout.isTTY;
const c = (code, s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const rouge = (s) => c(31, s);
const jaune = (s) => c(33, s);
const gras = (s) => c(1, s);
const pl = (n, s) => `${n} ${s}${n > 1 ? 's' : ''}`;

let reseau;
try {
  reseau = chargerReseau(dossier);
} catch (e) {
  console.error(rouge(e.message));
  process.exit(2);
}
const restantes = reseau.parType('version').filter((v) => formeEtapes(v.data?.etapes) === 'ancienne');
if (aConvertir) {
  restantes.forEach((v) => console.log(v.fichier.rel));
  const total = reseau.parType('version').length;
  console.log(`\n${restantes.length} version${restantes.length > 1 ? 's' : ''} à convertir en blocs sur ${total} (${total - restantes.length} convertie${total - restantes.length > 1 ? 's' : ''})`);
  process.exit(0);
}
if (cholesterol) {
  // Règle du tag : scripts/lib/cholesterol.mjs (CONTENU-v2.md, « Critères de cholesterol »).
  const versions = reseau.parType('version').filter((v) => v.data && Array.isArray(v.data.ingredients));
  const tag = (v) => Array.isArray(v.data.regimes) && v.data.regimes.includes('cholesterol');
  const nom = (v) => `${v.slug}${v.data.reference === true ? '' : ' (non référence)'}`;
  const analyses = versions.map((v) => ({ v, a: analyserCholesterol(reseau, v.slug) }));
  const eligibles = analyses.filter(({ v, a }) => a.eligible && !tag(v));
  const proches = analyses.filter(({ v, a }) => !tag(v) && nombreEcarts(a) === 1);
  const taguees = analyses.filter(({ v }) => tag(v));
  console.log(gras(`Éligibles non taguées (${eligibles.length})`));
  eligibles.forEach(({ v, a }) => console.log(`  ${nom(v)}${a.limiter.length ? `  — à limiter : ${a.limiter.map((x) => x.slug).join(', ')}` : ''}`));
  console.log(gras(`\nÀ un seul écart (${proches.length})`));
  proches.forEach(({ v, a }) => console.log(`  ${nom(v)}\n    ${jaune('⚠')} ${a.ecarts[0].message}`));
  const fautives = taguees.filter(({ a }) => !a.eligible);
  console.log(`\n${pl(taguees.length, 'version')} taguée${taguees.length > 1 ? 's' : ''} « cholesterol »${fautives.length ? `, dont ${rouge(`${fautives.length} non conforme${fautives.length > 1 ? 's' : ''}`)} (détail : npm run verifier)` : ', toutes conformes'}`);
  process.exit(0);
}
const bilan = validerReseau(reseau);

// Par défaut, les « ingrédient jamais utilisé » sont résumés (un par fichier) au lieu d'être listés.
const INUTILISE = /^ingrédient jamais utilisé : /;
const resume = []; // [fichier, nombre]
const bloc = (titre, erreurs, avertissements) => {
  if (!inutilises) {
    const n = avertissements.filter((m) => INUTILISE.test(m)).length;
    if (n) resume.push([titre, n]);
    avertissements = avertissements.filter((m) => !INUTILISE.test(m));
  }
  if (!erreurs.length && !avertissements.length) return;
  console.log(gras(titre));
  erreurs.forEach((m) => console.log(`  ${rouge('✗')} ${m}`));
  avertissements.forEach((m) => console.log(`  ${jaune('⚠')} ${m}`));
};
for (const f of reseau.fichiers) bloc(f.rel, f.erreurs, f.avertissements);
bloc('Réseau (listes fermées)', bilan.global.erreurs, bilan.global.avertissements);

if (resume.length) {
  const total = resume.reduce((n, [, k]) => n + k, 0);
  console.log(`${gras('Résumé')}\n  ${jaune('⚠')} ${pl(total, 'ingrédient')} du référentiel jamais utilisé${total > 1 ? 's' : ''} (comptés dans le total ci-dessous ; détail : npm run inutilises)`);
  resume.forEach(([f, k]) => console.log(`      ${f} : ${k}`));
}
if (restantes.length) console.log(`\n${jaune(`${pl(restantes.length, 'version')} à convertir en blocs`)} (liste : npm run a-convertir)`);
const compte = (t) => reseau.parType(t).length;
console.log(
  `\n${pl(reseau.fichiers.length, 'fichier')} (${compte('technique')} techniques, ${compte('preparation')} préparations, `
  + `${compte('version')} versions, ${compte('profil')} profils, ${compte('famille')} familles, ${compte('ingredient')} ingrédients), `
  + `${pl(bilan.erreurs, 'erreur')}, ${pl(bilan.avertissements, 'avertissement')}`,
);
process.exit(bilan.erreurs > 0 ? 1 : 0);
