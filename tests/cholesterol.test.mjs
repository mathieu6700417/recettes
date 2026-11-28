// Tests des repères cholestérol (scripts/lib/cholesterol.mjs) : héritage du classement des
// ingrédients, niveaux des techniques, règle du tag, et erreur bloquante du vérificateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FICHE, NIVEAUX, TECHNIQUES_CHOLESTEROL, analyserCholesterol, niveauIngredient, niveauTechnique, nombreEcarts,
  techniquesVersion,
} from '../scripts/lib/cholesterol.mjs';
import { TECHNIQUES } from '../scripts/lib/listes.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url));
const projet = path.resolve(ici, '..');

/**
 * Petit réseau en mémoire, avec la même API que chargerReseau (noeud, liensDe, versionsDe).
 * familles : { slug: niveau|undefined } ; ingredients : { slug, famille, parent?, cholesterol? }
 * preparations : { slug: [techniques de cuisson] }
 * versions : { slug, reference?, portions?, etapes?, lignes: [{ ingredient|preparation, qte?, unite? } | 'slug'] }
 */
function faux({ familles, ingredients, preparations = {}, versions }) {
  const noeuds = new Map();
  for (const [slug, cholesterol] of Object.entries(familles)) {
    noeuds.set(slug, { type: 'famille', slug, titre: slug, famille: slug, data: cholesterol ? { cholesterol } : {} });
  }
  for (const i of ingredients) noeuds.set(i.slug, { type: 'ingredient', slug: i.slug, titre: i.slug, famille: i.famille, data: i });
  for (const [slug, cuisson] of Object.entries(preparations)) {
    noeuds.set(slug, { type: 'preparation', slug, data: { cuisson: cuisson.map((s) => ({ slug: s })) } });
  }
  for (const v of versions) {
    const prep = v.slug.split('--')[0];
    if (!noeuds.has(prep)) noeuds.set(prep, { type: 'preparation', slug: prep, titre: prep, data: { cuisson: [] } });
    const lignes = v.lignes.map((l) => (typeof l === 'string' ? { ingredient: l, qte: null, unite: '' } : { qte: null, unite: '', ...l }));
    noeuds.set(v.slug, {
      type: 'version', slug: v.slug, preparation: prep,
      data: { reference: v.reference !== false, portions: v.portions ?? 4, ingredients: lignes, etapes: v.etapes ?? ['texte'] },
    });
  }
  return {
    noeud: (s) => noeuds.get(s),
    liensDe: (s, type) => {
      const n = noeuds.get(s);
      if (type === 'parent' && n?.type === 'ingredient') return [n.data.parent ? { vers: n.data.parent } : { vers: n.famille, implicite: true }];
      return [];
    },
    versionsDe: (p) => [...noeuds.values()].filter((n) => n.type === 'version' && n.preparation === p)
      .sort((a, b) => (b.data.reference === true) - (a.data.reference === true)),
  };
}

const FAMILLES = { legumes: 'privilegier', laitiers: 'eviter', 'matieres-grasses': 'limiter', feculents: 'limiter', oeufs: undefined, condiments: undefined };
const ING = [
  { slug: 'carotte', famille: 'legumes' },
  { slug: 'poireau', famille: 'legumes' },
  { slug: 'lait', famille: 'laitiers', cholesterol: 'limiter' },
  { slug: 'lait-entier', famille: 'laitiers', parent: 'lait', cholesterol: 'eviter' },
  { slug: 'lait-demi-ecreme', famille: 'laitiers', parent: 'lait' },
  { slug: 'parmesan', famille: 'laitiers' },
  { slug: 'beurre', famille: 'matieres-grasses', cholesterol: 'eviter' },
  { slug: 'beurre-doux', famille: 'matieres-grasses', parent: 'beurre' },
  { slug: 'huile-d-olive', famille: 'matieres-grasses' },
  { slug: 'pomme-de-terre', famille: 'feculents' },
  { slug: 'farine', famille: 'feculents' },
  { slug: 'lentille', famille: 'feculents', cholesterol: 'privilegier' },
  { slug: 'oeuf', famille: 'oeufs', cholesterol: 'limiter' },
  { slug: 'blanc-d-oeuf', famille: 'oeufs' },
  { slug: 'sel', famille: 'condiments' },
];

test('la grille de la fiche a ses neuf catégories et ses trois niveaux', () => {
  assert.deepEqual(NIVEAUX, ['privilegier', 'limiter', 'eviter']);
  assert.equal(FICHE.grille.length, 9);
  for (const l of FICHE.grille) for (const n of NIVEAUX) assert.ok(Array.isArray(l[n]), `${l.slug}.${n}`);
  assert.equal(FICHE.conseils.length, 3);
});

test('ingrédient : niveau propre, hérité du parent, puis de la famille ; neutre sinon', () => {
  const r = faux({ familles: FAMILLES, ingredients: ING, versions: [] });
  assert.deepEqual(niveauIngredient(r, 'lait-entier'), { niveau: 'eviter', de: 'lait-entier' });
  assert.deepEqual(niveauIngredient(r, 'lait-demi-ecreme'), { niveau: 'limiter', de: 'lait' });
  assert.deepEqual(niveauIngredient(r, 'beurre-doux'), { niveau: 'eviter', de: 'beurre' });
  assert.deepEqual(niveauIngredient(r, 'parmesan'), { niveau: 'eviter', de: 'laitiers' });
  assert.deepEqual(niveauIngredient(r, 'carotte'), { niveau: 'privilegier', de: 'legumes' });
  assert.deepEqual(niveauIngredient(r, 'lentille'), { niveau: 'privilegier', de: 'lentille' });
  assert.equal(niveauIngredient(r, 'sel'), null);
  assert.equal(niveauIngredient(r, 'blanc-d-oeuf'), null);
  assert.equal(niveauIngredient(r, 'inconnu'), null);
});

test('techniques : chaque technique de la liste fermée est classée ; cuissons de la fiche', () => {
  assert.deepEqual(Object.keys(TECHNIQUES_CHOLESTEROL).sort(), Object.keys(TECHNIQUES).sort());
  for (const t of ['griller', 'pocher', 'mijoter', 'cuire-a-la-vapeur']) assert.equal(niveauTechnique(t), 'privilegier', t);
  for (const t of ['rotir', 'sauter', 'poeler']) assert.equal(niveauTechnique(t), 'limiter', t);
  assert.equal(niveauTechnique('frire'), 'eviter');
  for (const t of ['cru', 'cuire-au-four', 'gratiner']) assert.equal(niveauTechnique(t), null, t);
});

test('techniques d’une version : blocs des étapes, plus la cuisson de la préparation pour la référence', () => {
  const r = faux({
    familles: FAMILLES, ingredients: ING, preparations: { soupe: ['mijoter'] },
    versions: [
      { slug: 'soupe--classique', etapes: [{ bloc: 'sauter', texte: 't' }, { bloc: 'service', texte: 't' }], lignes: ['carotte'] },
      { slug: 'soupe--vapeur', reference: false, etapes: [{ bloc: 'cuire-a-la-vapeur', texte: 't' }], lignes: ['carotte'] },
      { slug: 'soupe--ancienne', reference: false, lignes: ['carotte'] },
    ],
  });
  assert.deepEqual(techniquesVersion(r, 'soupe--classique').sort(), ['mijoter', 'sauter']);
  assert.deepEqual(techniquesVersion(r, 'soupe--vapeur'), ['cuire-a-la-vapeur']);
  assert.deepEqual(techniquesVersion(r, 'soupe--ancienne'), ['mijoter']);
});

const R = faux({
  familles: FAMILLES,
  ingredients: ING,
  preparations: { soupe: ['mijoter'], roti: ['rotir'], beignet: ['frire'], salade: ['cru'], gratin: ['gratiner'], roux: ['cuire-en-remuant'] },
  versions: [
    { slug: 'soupe--classique', lignes: ['carotte', 'poireau', 'pomme-de-terre', { ingredient: 'huile-d-olive', qte: 2, unite: 'c. à soupe' }, 'sel'] },
    { slug: 'roti--classique', lignes: ['carotte', 'huile-d-olive'] },
    { slug: 'beignet--classique', lignes: ['carotte', 'farine', 'oeuf'] },
    { slug: 'salade--classique', lignes: ['carotte', 'pomme-de-terre', 'huile-d-olive', 'oeuf'] },
    { slug: 'salade--huilee', reference: false, lignes: ['carotte', { ingredient: 'huile-d-olive', qte: 6, unite: 'c. à soupe' }, { ingredient: 'oeuf', qte: 6, unite: '' }] },
    { slug: 'gratin--classique', lignes: ['carotte', { preparation: 'roux' }, 'lait-demi-ecreme'] },
    { slug: 'roux--classique', lignes: ['beurre-doux', 'farine'] },
    { slug: 'puree--classique', lignes: ['pomme-de-terre', 'lait-demi-ecreme', 'lentille'] },
  ],
});

test('règle : soupe aux légumes mijotée, deux ingrédients à limiter, huile mesurée → éligible', () => {
  const a = analyserCholesterol(R, 'soupe--classique');
  assert.equal(a.eligible, true, JSON.stringify(a.ecarts));
  assert.deepEqual(a.limiter.map((x) => x.slug).sort(), ['huile-d-olive', 'pomme-de-terre']);
  assert.equal(analyserCholesterol(R, 'puree--classique').eligible, true);
});

test('règle : une cuisson à limiter ou à limiter fortement bloque', () => {
  const roti = analyserCholesterol(R, 'roti--classique');
  assert.equal(roti.eligible, false);
  assert.equal(roti.ecarts.length, 1);
  assert.match(roti.ecarts[0].message, /cuisson « Rôtir » à limiter/);
  const beignet = analyserCholesterol(R, 'beignet--classique');
  assert.match(beignet.ecarts.map((e) => e.message).join('\n'), /cuisson « Frire » à limiter fortement/);
});

test('règle : plus de deux ingrédients à limiter distincts → un écart par ingrédient en trop', () => {
  const a = analyserCholesterol(R, 'salade--classique');
  assert.equal(a.eligible, false);
  assert.equal(a.ecarts[0].type, 'limiter');
  assert.match(a.ecarts[0].message, /3 ingrédients à limiter \(au plus 2\)/);
  assert.equal(nombreEcarts(a), 1);
});

test('règle : un ingrédient à limiter fortement dans une base utilisée bloque, avec la base nommée', () => {
  const a = analyserCholesterol(R, 'gratin--classique');
  assert.equal(a.eligible, false);
  const m = a.ecarts.find((e) => e.type === 'ingredient');
  assert.ok(m, JSON.stringify(a.ecarts));
  assert.match(m.message, /« beurre-doux » \(dans « roux »\) à limiter fortement \(classement hérité de « beurre »\)/);
});

test('règle : au plus une cuillère à soupe d’huile et un œuf par portion', () => {
  const a = analyserCholesterol(R, 'salade--huilee');
  const types = a.ecarts.map((e) => e.type).sort();
  assert.deepEqual(types, ['huile', 'oeufs']);
  assert.match(a.ecarts.find((e) => e.type === 'huile').message, /1,5 c\. à soupe par portion \(au plus 1\)/);
  assert.match(a.ecarts.find((e) => e.type === 'oeufs').message, /1,5 par portion \(au plus 1\)/);
});

test('vérificateur : une version taguée qui viole la règle est une erreur bloquante ; --cholesterol liste les éligibles', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'verifier-cholesterol-'));
  try {
    const dossier = path.join(tmp, 'valide');
    await fs.cp(path.join(ici, 'fixtures', 'v2', 'valide'), dossier, { recursive: true });
    const laitiers = path.join(dossier, 'ingredients', 'laitiers.yaml');
    await fs.writeFile(laitiers, (await fs.readFile(laitiers, 'utf8')).replace(/^(titre: .*\n)/, '$1cholesterol: eviter\n'));
    const roux = path.join(dossier, 'versions', 'roux--classique.md');
    await fs.writeFile(roux, (await fs.readFile(roux, 'utf8')).replace(/^ingredients:/m, 'regimes: [cholesterol]\ningredients:'));
    const lancer = (...a) => spawnSync(process.execPath, [path.join(projet, 'scripts', 'verifier.mjs'), ...a, dossier], { cwd: projet, encoding: 'utf8' });

    const r = lancer();
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stdout, /roux--classique\.md\n\s+✗ regimes : tag « cholesterol » non conforme : ingrédient « beurre » à limiter fortement \(classement hérité de « Produits laitiers »\)/);

    // Valeur inconnue du champ cholesterol : erreur sur le référentiel.
    await fs.writeFile(laitiers, (await fs.readFile(laitiers, 'utf8')).replace('cholesterol: eviter', 'cholesterol: interdit'));
    assert.match(lancer().stdout, /cholesterol : valeur inconnue « interdit », attendu privilegier, limiter, eviter/);

    const c = lancer('--cholesterol');
    assert.equal(c.status, 0, c.stdout);
    assert.match(c.stdout, /Éligibles non taguées \(\d+\)/);
    assert.match(c.stdout, /À un seul écart \(\d+\)/);
    assert.match(c.stdout, /1 version taguée « cholesterol »/);
  } finally {
    await fs.rm(tmp, { recursive: true, force: true });
  }
});
