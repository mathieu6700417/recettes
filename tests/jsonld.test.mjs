// Tests du JSON-LD schema.org Recipe (src/lib/jsonld.ts) : node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dureeIso, jsonPourScript, ligneIngredient, recetteJsonLd } from '../src/lib/jsonld.ts';

test('dureeIso : minutes, heures, heures et minutes', () => {
  assert.equal(dureeIso(15), 'PT15M');
  assert.equal(dureeIso(60), 'PT1H');
  assert.equal(dureeIso(90), 'PT1H30M');
  assert.equal(dureeIso(0), 'PT0M');
});

test('ligneIngredient : quantité, accord, élision et précision', () => {
  assert.equal(ligneIngredient({ qte: 2, unite: 'gousse', nom: 'ail', elision: undefined }), "2 gousses d'ail");
  assert.equal(ligneIngredient({ qte: 1, unite: '', nom: 'oignon', pluriel: 'oignons', precision: 'émincé' }), '1 oignon, émincé');
  assert.equal(ligneIngredient({ qte: null, unite: '', nom: 'sel' }), 'sel');
});

const BASE = {
  nom: 'Blanquette de veau', description: 'Un blanc.', origine: 'FR', nomOrigine: 'France', portions: 4,
  temps: { preparation: 30, cuisson: 90, repos: 0 },
  ingredients: [{ qte: 800, unite: 'g', nom: 'veau' }, { qte: 2, unite: '', nom: 'carotte', pluriel: 'carottes' }],
  vegetarien: false,
};

test('recetteJsonLd : champs principaux et durées', () => {
  const o = recetteJsonLd({ ...BASE, etapes: ['Blanchir.', 'Cuire.'] });
  assert.equal(o['@type'], 'Recipe');
  assert.equal(o.recipeCuisine, 'France');
  assert.equal(o.recipeYield, '4 personnes');
  assert.equal(o.prepTime, 'PT30M');
  assert.equal(o.cookTime, 'PT1H30M');
  assert.equal(o.totalTime, 'PT2H');
  assert.deepEqual(o.recipeIngredient, ['800 g de veau', '2 carottes']);
  assert.equal(o.suitableForDiet, undefined);
});

test('recetteJsonLd : étapes en chaînes et en objets { bloc, texte }', () => {
  const a = recetteJsonLd({ ...BASE, etapes: ['Un.', 'Deux.'] });
  const b = recetteJsonLd({ ...BASE, etapes: [{ bloc: 'braiser', texte: 'Un.' }, { bloc: 'bechamel', texte: 'Deux.' }] });
  assert.deepEqual(a.recipeInstructions, b.recipeInstructions);
  assert.deepEqual(a.recipeInstructions[1], { '@type': 'HowToStep', text: 'Deux.' });
});

test('recetteJsonLd : végétarien, champs absents omis', () => {
  const o = recetteJsonLd({ nom: 'Tarte', vegetarien: true });
  assert.equal(o.suitableForDiet, 'https://schema.org/VegetarianDiet');
  for (const k of ['recipeCuisine', 'recipeYield', 'prepTime', 'cookTime', 'totalTime', 'recipeIngredient', 'recipeInstructions']) {
    assert.ok(!(k in o), k);
  }
});

const SEP = String.fromCharCode(0x2028);

test('jsonPourScript : pas de </script> ni de < brut, et le JSON se relit à l\'identique', () => {
  const o = { texte: '</script><script>alert(1)</script> & <b>', sep: `a${SEP}b` };
  const s = jsonPourScript(o);
  assert.ok(!s.includes('<'));
  assert.ok(!s.includes(SEP));
  assert.deepEqual(JSON.parse(s), o);
});
