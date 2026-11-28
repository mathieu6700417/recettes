// Tests de l'arbre de la barre latérale : rendu HTML partagé (src/lib/arbre-html.ts) et
// calcul des branches à déplier côté navigateur (src/lib/arbre-courant.ts) : node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { echapper, idBranche, rendreBranche, rendreFragment, rendreRacines } from '../src/lib/arbre-html.ts';
import { ajouterParent, ancetres } from '../src/lib/arbre-courant.ts';

const b = (cle, type, enfants = [], extra = {}) => ({ cle, type, titre: extra.titre ?? cle, url: `/recettes/${cle}/`, enfants, compte: extra.compte ?? 0, ...extra });

const ARBRE = [
  b('chaleur-humide', 'technique', [
    b('braiser', 'technique', [
      b('blanquette-de-veau', 'preparation', [], { origine: 'FR', nature: 'plat', mutation: 'au blanc' }),
    ], { compte: 1, mutation: 'en cocotte' }),
  ], { compte: 1 }),
  { cle: 'groupe:cuisson', type: 'groupe', titre: 'Sans cuisson', enfants: [b('aioli', 'preparation')], compte: 1 },
];

test('échappement HTML', () => {
  assert.equal(echapper(`<a href="x">L'œuf & co</a>`), '&lt;a href=&quot;x&quot;&gt;L\'œuf &amp; co&lt;/a&gt;');
});

test('identifiant de sous-arbre : caractères hors [a-z0-9-] remplacés', () => {
  assert.equal(idBranche('cuisson', 'groupe:cuisson'), 'n-cuisson-groupe-cuisson');
});

test('mode latéral : tout replié, boutons accessibles, data-cle sur chaque nœud', () => {
  const html = rendreRacines(ARBRE, 'cuisson', 'lateral');
  assert.match(html, /^<ul class="racines">/);
  assert.equal((html.match(/<li /g) ?? []).length, 5);
  assert.equal((html.match(/data-cle=/g) ?? []).length, 5);
  assert.equal((html.match(/<ul id="n-cuisson-[^"]+" hidden class="enfants">/g) ?? []).length, 3);
  assert.match(html, /<button type="button" class="deplier" aria-expanded="false" aria-controls="n-cuisson-braiser" data-id="cuisson:braiser"><span class="visually-hidden">Déplier braiser<\/span><\/button>/);
  assert.match(html, /<span class="deplier-vide" aria-hidden="true"><\/span><a href="\/recettes\/aioli\/">/);
  assert.ok(!html.includes('courant'), 'aucun nœud courant dans le fragment partagé');
  assert.ok(!html.includes('aria-expanded="true"'));
});

test('drapeau, compteur, mutation (pas sur une racine), groupe sans lien', () => {
  const html = rendreRacines(ARBRE, 'cuisson', 'lateral');
  assert.match(html, /<span class="drapeau" role="img" aria-label="France">🇫🇷<\/span>/);
  assert.match(html, /<span class="compteur" title="1 préparation">1<\/span>/);
  assert.match(html, /<div class="mutation">au blanc<\/div>/);
  assert.match(html, /<div class="mutation">en cocotte<\/div>/);
  assert.match(html, /<span class="groupe-arbre"><span class="titre">Sans cuisson<\/span><span class="compteur">1<\/span><\/span>/);
  const racine = rendreBranche(b('x', 'technique', [], { mutation: 'ignorée' }), 'cuisson', 'lateral', true);
  assert.ok(!racine.includes('mutation'));
});

test('mode plan : tout déplié, ni bouton, ni hidden, ni id', () => {
  const html = rendreRacines(ARBRE, 'cuisson', 'plan');
  assert.ok(!/<button|hidden|data-cle|\sid=/.test(html));
  assert.equal((html.match(/<ul class="enfants">/g) ?? []).length, 3);
});

test('fragment : un bloc .lentille par lentille, dans l\'ordre', () => {
  const html = rendreFragment(['cuisson', 'profils'], { cuisson: 'Cuisson', profils: 'Profils' }, { cuisson: ARBRE, profils: [] });
  assert.deepEqual([...html.matchAll(/<div class="lentille" data-lentille="([a-z]+)">/g)].map((m) => m[1]), ['cuisson', 'profils']);
  assert.match(html, /<h2 class="visually-hidden">Lentille profils<\/h2><ul class="racines"><\/ul>/);
});

// Parents relevés comme le fait le navigateur dans le fragment.
function parentsDe(racines) {
  const parents = new Map();
  const visiter = (br, parent) => { ajouterParent(parents, br.cle, parent); br.enfants.forEach((e) => visiter(e, br.cle)); };
  racines.forEach((r) => visiter(r, null));
  return parents;
}

test('ancêtres du nœud courant : la chaîne jusqu\'à la racine, sans le nœud lui-même', () => {
  const p = parentsDe(ARBRE);
  assert.deepEqual([...ancetres(p, 'blanquette-de-veau')].sort(), ['braiser', 'chaleur-humide']);
  assert.deepEqual([...ancetres(p, 'aioli')], ['groupe:cuisson']);
  assert.deepEqual([...ancetres(p, 'chaleur-humide')], []);
  assert.deepEqual([...ancetres(p, 'inconnu')], []);
  assert.deepEqual([...ancetres(p, undefined)], []);
});

test('même résultat que aDeplier (site.ts) sur une chaîne enfant → parent', () => {
  // Réplique de l'algorithme de aDeplier, sur un dictionnaire enfant → parent.
  const aDeplier = (parentDe, courant) => {
    const s = new Set();
    let c = courant ? parentDe.get(courant) : null;
    while (c && !s.has(c)) { s.add(c); c = parentDe.get(c) ?? null; }
    return s;
  };
  const parentDe = new Map([['a', null], ['b', 'a'], ['c', 'b'], ['d', 'c'], ['e', 'a'], ['x', 'absent']]);
  const p = new Map();
  for (const [k, v] of parentDe) ajouterParent(p, k, v);
  for (const cle of [...parentDe.keys(), 'absent', 'zzz']) {
    assert.deepEqual([...ancetres(p, cle)].sort(), [...aDeplier(parentDe, cle)].sort(), cle);
  }
});

test('nœud présent plusieurs fois : les ancêtres de chaque occurrence', () => {
  const p = new Map();
  ajouterParent(p, 'a', null);
  ajouterParent(p, 'b', 'a');
  ajouterParent(p, 'c', null);
  ajouterParent(p, 'x', 'b');
  ajouterParent(p, 'x', 'c');
  ajouterParent(p, 'x', 'c');
  assert.deepEqual(p.get('x'), ['b', 'c']);
  assert.deepEqual([...ancetres(p, 'x')].sort(), ['a', 'b', 'c']);
});

test('résiste aux cycles', () => {
  const p = new Map([['a', ['b']], ['b', ['a']], ['c', ['a']]]);
  assert.deepEqual([...ancetres(p, 'c')].sort(), ['a', 'b']);
});
