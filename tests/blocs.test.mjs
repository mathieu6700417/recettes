// Tests de la recette en blocs : découpage (scripts/lib/blocs.mjs) et règles du vérificateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decrireBloc, formeEtapes, segmenter } from '../scripts/lib/blocs.mjs';
import { chargerReseau } from '../scripts/lib/reseau.mjs';
import { validerReseau } from '../scripts/lib/valider.mjs';

const valide = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'v2', 'valide');

/** Valide le réseau de test après avoir modifié les données d'une version ; renvoie ses messages. */
function messages(slug, modifier) {
  const r = chargerReseau(valide);
  const v = r.noeud(slug);
  modifier(v.data);
  const bilan = validerReseau(r);
  return { erreurs: v.fichier.erreurs, avertissements: v.fichier.avertissements, total: bilan.erreurs };
}
const etape = (bloc, texte = 'Faire.') => ({ bloc, texte });

test('formeEtapes : ancienne, blocs, mixte, vide', () => {
  assert.equal(formeEtapes(['a', 'b']), 'ancienne');
  assert.equal(formeEtapes([etape('ragout')]), 'blocs');
  assert.equal(formeEtapes(['a', etape('ragout')]), 'mixte');
  assert.equal(formeEtapes([]), 'vide');
  assert.equal(formeEtapes(undefined), 'vide');
});

test('segmenter : blocs consécutifs, retour d\'un bloc, numérotation globale, ingrédients', () => {
  const s = segmenter({
    ingredients: [{ ingredient: 'sel' }, { ingredient: 'vin', bloc: 'marinade-au-vin' }, { ingredient: 'lardons', bloc: 'ragout' }],
    etapes: [etape('marinade-au-vin'), etape('marinade-au-vin'), etape('ragout'), etape('singer'), etape('ragout'), etape('service')],
  });
  assert.deepEqual(s.segments.map((x) => [x.bloc, x.numero, x.debut, x.etapes.length, x.suite]), [
    ['marinade-au-vin', 1, 1, 2, false],
    ['ragout', 2, 3, 1, false],
    ['singer', 3, 4, 1, false],
    ['ragout', 4, 5, 1, true],
    ['service', 5, 6, 1, false],
  ]);
  assert.deepEqual(s.segments[0].ingredients, [1]);
  assert.deepEqual(s.segments[1].ingredients, [2]); // sur le premier segment du bloc
  assert.deepEqual(s.segments[3].ingredients, []);
  assert.deepEqual(s.transversaux, [0]);
  assert.deepEqual(s.briques, ['marinade-au-vin', 'ragout', 'singer']); // blocs spéciaux exclus
  assert.equal(segmenter({ etapes: ['a'] }), null);
});

test('decrireBloc : technique avec racine et mutation, base, spécial, plat', () => {
  const r = chargerReseau(valide);
  const t = decrireBloc(r, 'boeuf-bourguignon', 'ragout');
  assert.equal(t.nature, 'technique');
  assert.equal(t.racine, 'chaleur-humide');
  assert.equal(t.mutation, 'bœuf en cubes, mouillé au vin rouge');
  assert.equal(t.lie, true);
  const b = decrireBloc(r, 'boeuf-bourguignon', 'roux');
  assert.deepEqual([b.nature, b.role, b.lie], ['base', 'liaison', true]);
  assert.equal(decrireBloc(r, 'coq-au-vin', 'roux').lie, false);
  // une base citée comme ingrédient de la version compte comme liée
  assert.equal(decrireBloc(r, 'coq-au-vin', 'roux', { ingredients: [{ preparation: 'roux' }] }).lie, true);
  assert.equal(decrireBloc(r, 'coq-au-vin', 'service').nature, 'special');
  assert.equal(decrireBloc(r, 'coq-au-vin', 'boeuf-bourguignon').nature, 'invalide');
  assert.equal(decrireBloc(r, 'coq-au-vin', 'inexistant').nature, 'inconnu');
});

test('vérificateur : la fixture convertie passe, l\'ancienne forme donne un avertissement de conversion', () => {
  const r = chargerReseau(valide);
  assert.equal(validerReseau(r).erreurs, 0);
  const coq = r.noeud('coq-au-vin--classique').fichier;
  assert.deepEqual(coq.avertissements, []);
  const bb = r.noeud('boeuf-bourguignon--classique').fichier;
  assert.ok(bb.avertissements.some((m) => /recette à convertir en blocs/.test(m)), bb.avertissements.join('\n'));
});

test('vérificateur : étapes mêlées', () => {
  const m = messages('coq-au-vin--classique', (d) => { d.etapes = ['Préparer.', etape('ragout')]; });
  assert.ok(m.erreurs.some((e) => /etapes : formes mêlées/.test(e)), m.erreurs.join('\n'));
});

test('vérificateur : bloc inconnu, plat, propre préparation, clé inconnue', () => {
  const m = messages('coq-au-vin--classique', (d) => {
    d.etapes = [etape('flamber'), etape('boeuf-bourguignon'), etape('coq-au-vin'), { bloc: 'ragout', texte: 'Cuire.', duree: 5 }];
  });
  assert.match(m.erreurs.join('\n'), /etapes\[1\]\.bloc : slug inconnu « flamber »/);
  assert.match(m.erreurs.join('\n'), /etapes\[2\]\.bloc : « boeuf-bourguignon » est un plat/);
  assert.match(m.erreurs.join('\n'), /etapes\[3\]\.bloc : une version ne se rattache pas à sa propre préparation/);
  assert.match(m.erreurs.join('\n'), /etapes\[4\] : champ inconnu « duree »/);
});

test('vérificateur : bloc d\'ingrédient sans étape, groupe et bloc, groupe seul, bloc en ancienne forme', () => {
  let m = messages('coq-au-vin--classique', (d) => {
    d.ingredients[0].bloc = 'roux';
    d.ingredients[1].groupe = 'Sauce';
    d.ingredients[2].groupe = 'Garniture';
  });
  const tout = m.erreurs.join('\n');
  assert.match(tout, /ingredients\[1\]\.bloc : « roux » n'est le bloc d'aucune étape/);
  assert.match(tout, /ingredients\[2\] : « groupe » et « bloc » ne se combinent pas/);
  assert.match(tout, /ingredients\[3\]\.groupe : interdit dans une recette en blocs/);
  m = messages('boeuf-bourguignon--classique', (d) => { d.ingredients[0].bloc = 'ragout'; });
  assert.match(m.erreurs.join('\n'), /ingredients\[1\]\.bloc : interdit tant que les étapes ne sont pas rattachées/);
});

test('vérificateur : avertissements de la référence (bloc hors liens, lien sans bloc)', () => {
  const m = messages('boeuf-bourguignon--classique', (d) => {
    d.ingredients.forEach((l) => { delete l.groupe; });
    d.etapes = [etape('sur-le-feu'), etape('ragout'), etape('fond-brun')];
  });
  assert.equal(m.total, 0);
  const tout = m.avertissements.join('\n');
  assert.match(tout, /etapes\[1\]\.bloc : « sur-le-feu » \(technique\) n'est pas dans les liens cuisson/);
  assert.match(tout, /version de référence : « roux » \(lien de « boeuf-bourguignon »\) ne forme aucun bloc/);
  assert.doesNotMatch(tout, /recette à convertir/);
  // fond-brun est un composant ET un ingrédient : lié, pas d'avertissement
  assert.doesNotMatch(tout, /« fond-brun » \(base\)/);
});

test('vérificateur : une version non référence peut citer une brique hors liens sans avertissement', () => {
  const m = messages('boeuf-bourguignon--maison', (d) => {
    d.ingredients.forEach((l) => { delete l.groupe; });
    d.etapes = [etape('sur-le-feu'), etape('ragout')];
  });
  assert.equal(m.total, 0);
  assert.deepEqual(m.avertissements.filter((a) => /bloc/.test(a)), []);
});
