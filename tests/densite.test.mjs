// Tests de la densité des fiches imprimées (scripts/lib/densite.mjs) : node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DENSITES, densiteFiche, hauteurFiche, lignes } from '../scripts/lib/densite.mjs';

const fiche = (nbIng, nbEtapes) => ({
  titre: 'Essai', source: 'Livre, p. 1', notes: [],
  ingredients: Array(nbIng).fill('100 g de beurre'),
  etapes: Array(nbEtapes).fill('Verser le bouillon chaud, remuer et laisser cuire à couvert sur feu doux.'),
});

test('lignes : coupure aux espaces et aux traits d’union', () => {
  assert.equal(lignes('Sel', 10, 100), 1);
  assert.equal(lignes('aaaa aaaa', 10, 25), 2);
  assert.equal(lignes('aaaa-aaaa', 10, 28), 2);
  assert.equal(lignes('aaaa aaaa', 10, 25), 1);
});

test('une fiche courte garde son corps de départ', () => {
  assert.deepEqual(densiteFiche(fiche(8, 6)), { classe: null, tient: true });
  assert.deepEqual(densiteFiche(fiche(8, 6), 1), { classe: 'impression-longue', tient: true });
});

test('une fiche qui déborde se resserre par paliers, puis signale le dépassement', () => {
  assert.equal(densiteFiche(fiche(28, 4)).classe, 'impression-longue');
  assert.equal(densiteFiche(fiche(38, 4)).classe, 'impression-dense');
  assert.deepEqual(densiteFiche(fiche(80, 4)), { classe: 'impression-dense', tient: false });
});

test('chaque palier est plus bas que le précédent et reste lisible (≥ 8,5 pt)', () => {
  const h = DENSITES.map((d) => hauteurFiche(fiche(20, 20), d));
  assert.ok(h[0] > h[1] && h[1] > h[2]);
  assert.ok(DENSITES.every((d) => d.corps >= 8.5));
});
