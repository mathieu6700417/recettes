// Tests des lignées de substitution (scripts/lib/lignees.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arbreLignee, lignee, regrouperParLignee, resumeRisotto } from '../scripts/lib/lignees.mjs';

/**
 * Réseau en mémoire. preps : { slug: { meres?, cuisson?, composants?: [[slug, role]], lignes? } } ;
 * mère : slug, ou { mere, ajouts?, echanges? }. ingredients : { slug: { famille, parent?, … } }.
 */
function faux(preps, ingredients = {}) {
  const noeuds = new Map();
  const liens = [];
  for (const [slug, i] of Object.entries(ingredients)) {
    noeuds.set(slug, { type: 'ingredient', slug, famille: i.famille, data: i });
    liens.push(i.parent ? { type: 'parent', de: slug, vers: i.parent } : { type: 'parent', de: slug, vers: i.famille, implicite: true });
  }
  for (const [slug, p] of Object.entries(preps)) {
    noeuds.set(slug, { type: 'preparation', slug, data: {} });
    if (p.cuisson) {
      noeuds.set(p.cuisson, { type: 'technique', slug: p.cuisson, data: {} });
      liens.push({ type: 'cuisson', de: slug, vers: p.cuisson });
    }
    for (const m of p.meres ?? []) liens.push({ type: 'substitution', de: slug, ...(typeof m === 'string' ? { vers: m } : { ...m, vers: m.mere }) });
    for (const [c, role] of p.composants ?? []) liens.push({ type: 'composant', de: slug, vers: c, role });
    if (p.lignes) {
      const v = `${slug}--classique`;
      noeuds.set(v, { type: 'version', slug: v, preparation: slug, data: { reference: true } });
      for (const ligne of p.lignes) liens.push({ type: 'utilise', de: v, vers: ligne.ingredient ?? ligne.preparation, ligne });
    }
  }
  const liensDe = (s, t) => liens.filter((l) => l.de === s && (!t || l.type === t));
  return {
    noeud: (s) => noeuds.get(s),
    parType: (t) => [...noeuds.values()].filter((n) => n.type === t),
    liensDe,
    liensVers: (s, t) => liens.filter((l) => l.vers === s && (!t || l.type === t)),
    versionsDe: (p) => [noeuds.get(`${p}--classique`)].filter(Boolean),
    ancetres: (s) => {
      const res = [];
      for (let c = liensDe(s, 'parent')[0]?.vers; c && !res.includes(c); c = liensDe(c, 'parent')[0]?.vers) res.push(c);
      return res;
    },
  };
}

/** Arbre → texte : « a(b(c),d*) », * pour un renvoi. */
const texte = (n) => n.slug + (n.renvoi ? '*' : '') + (n.enfants.length ? `(${n.enfants.map(texte).join(',')})` : '');

test('lignée : récursive, racine comprise, étrangers exclus', () => {
  const r = faux({ a: {}, b: { meres: ['a'] }, c: { meres: ['b'] }, d: { meres: ['c'] }, x: {}, y: { meres: ['x'] } });
  assert.deepEqual(lignee(r, 'a'), ['a', 'b', 'c', 'd']);
  assert.equal(texte(arbreLignee(r, 'a')), 'a(b(c(d)))');
  assert.deepEqual(lignee(r, 'x'), ['x', 'y']);
});

test('lignée : racine absente', () => {
  const r = faux({ a: {} });
  assert.deepEqual(lignee(r, 'zzz'), []);
  assert.equal(arbreLignee(r, 'zzz'), null);
});

test('deux mères dans la lignée : compté une fois, descendance sous la première, renvoi sous la seconde', () => {
  const r = faux({ a: {}, b: { meres: ['a'] }, c: { meres: ['a'] }, d: { meres: ['c', 'b'] }, e: { meres: ['d'] } });
  assert.deepEqual(lignee(r, 'a').filter((s) => s === 'd'), ['d']);
  assert.equal(texte(arbreLignee(r, 'a')), 'a(b(d*),c(d(e)))');
  const d = arbreLignee(r, 'a').enfants[1].enfants[0];
  assert.deepEqual(d.autresMeres, ['b']);
});

test('première mère hors de la lignée : rangé sous la seconde, sans renvoi', () => {
  const r = faux({ a: {}, x: {}, d: { meres: ['x', 'a'] } });
  assert.equal(texte(arbreLignee(r, 'a')), 'a(d)');
  assert.deepEqual(arbreLignee(r, 'a').enfants[0].autresMeres, ['x']);
});

test('dédoublonnage : même mère déclarée deux fois, mère inconnue ignorée', () => {
  const r = faux({ a: {}, b: { meres: ['a', 'a', 'inconnue'] } });
  assert.deepEqual(lignee(r, 'a'), ['a', 'b']);
  assert.equal(texte(arbreLignee(r, 'a')), 'a(b)');
});

test('cycles : sur la racine, entre descendants, sur soi-même', () => {
  const surRacine = faux({ a: { meres: ['c'] }, b: { meres: ['a'] }, c: { meres: ['b'] } });
  assert.deepEqual(lignee(surRacine, 'a'), ['a', 'b', 'c']);
  assert.equal(texte(arbreLignee(surRacine, 'a')), 'a(b(c))');
  // b a pour première mère c, et c descend de b : tous deux restent visibles, une fois chacun.
  const entre = faux({ a: {}, b: { meres: ['c', 'a'] }, c: { meres: ['b'] } });
  const t = texte(arbreLignee(entre, 'a'));
  assert.equal(t, 'a(b(c(b*)))');
  const soi = faux({ a: {}, b: { meres: ['b', 'a'] } });
  assert.deepEqual(lignee(soi, 'a'), ['a', 'b']);
  assert.equal(texte(arbreLignee(soi, 'a')), 'a(b)');
});

test('chaque membre a exactement une place pleine dans l\'arbre', () => {
  const r = faux({ a: {}, b: { meres: ['d', 'a'] }, c: { meres: ['b'] }, d: { meres: ['c', 'a'] }, e: { meres: ['d', 'b'] } });
  const pleins = [];
  (function visiter(n) { if (!n.renvoi) pleins.push(n.slug); n.enfants.forEach(visiter); })(arbreLignee(r, 'a'));
  assert.deepEqual(pleins.sort(), lignee(r, 'a').sort());
});

test('menu : sous la première mère de même cuisson, à partir du seuil (compté sur toute la lignée)', () => {
  const p = { m: { cuisson: 't' }, a: { cuisson: 't', meres: ['m'] }, b: { cuisson: 't', meres: ['a', 'm'] }, u: { cuisson: 'autre', meres: ['m'] }, v: { cuisson: 't', meres: ['u', 'm'] } };
  const r = faux(p);
  const g = regrouperParLignee(r, 2);
  assert.deepEqual([...g].map(([s, l]) => [s, l.vers]), [['a', 'm'], ['b', 'a']]);
  assert.equal(regrouperParLignee(r, 3).size, 0);
});

test('menu : un cycle de mères reste à plat', () => {
  const r = faux({ a: { cuisson: 't', meres: ['b'] }, b: { cuisson: 't', meres: ['a'] }, c: { cuisson: 't', meres: ['a'] } });
  assert.equal(regrouperParLignee(r, 1).size, 0);
});

const ING = {
  riz: { famille: 'feculents' }, carnaroli: { famille: 'feculents', parent: 'riz' },
  bouillon: { famille: 'liquides' }, 'bouillon-de-legumes': { famille: 'liquides', parent: 'bouillon' },
  vin: { famille: 'alcools' }, barolo: { famille: 'alcools', parent: 'vin' },
  beurre: { famille: 'matieres-grasses', placard: true }, parmesan: { famille: 'laitiers' },
  oignon: { famille: 'aromates' }, carotte: { famille: 'legumes' }, asperge: { famille: 'legumes', saison: [4, 5, 6] },
  persil: { famille: 'herbes' }, safran: { famille: 'epices' }, seiche: { famille: 'poissons' }, citron: { famille: 'fruits', saison: [1] },
};
const L = (ingredient, extra = {}) => ({ ingredient, ...extra });

test('résumé : riz, base de mouillement, vin, liaison, garniture ; appoints écartés', () => {
  const r = faux({
    fond: {}, mantecatura: {}, encre: { lignes: [L('seiche'), L('carotte', { aromate: true })] },
    plat: {
      composants: [['fond', 'structure'], ['encre', 'garniture'], ['mantecatura', 'liaison']],
      lignes: [L('carnaroli'), { preparation: 'fond' }, { preparation: 'encre' }, L('barolo'), L('asperge'), L('oignon'),
        L('carotte', { aromate: true }), L('citron', { aromate: true }), L('persil'),
        L('beurre', { bloc: 'mantecatura' }), L('parmesan', { bloc: 'mantecatura' })],
    },
  }, ING);
  const x = resumeRisotto(r, 'plat');
  assert.deepEqual(x.riz, ['carnaroli']);
  assert.deepEqual(x.bouillons, ['fond']);
  assert.deepEqual(x.vins, ['barolo']);
  assert.deepEqual(x.liaisons, ['beurre', 'parmesan']);
  assert.deepEqual(x.fromages, ['parmesan']);
  assert.deepEqual(x.garnitures, [{ famille: 'poissons', ingredients: ['seiche'] }, { famille: 'legumes', ingredients: ['asperge'] }]);
  assert.deepEqual(x.mois, [4, 5, 6]);
  assert.equal(x.vegetarien, false);
});

test('résumé : bouillon fait dans la recette, épice déclarée par une mère, sans saison', () => {
  const r = faux({
    mantecatura: {},
    mere: { meres: [{ mere: 'racine', ajouts: ['safran'] }] }, racine: {},
    plat: {
      meres: [{ mere: 'mere', echanges: [{ de: 'bouillon', vers: 'bouillon-de-legumes' }] }],
      composants: [['mantecatura', 'liaison']],
      lignes: [L('carnaroli'), L('safran'), L('persil'), L('beurre', { bloc: 'x', precision: 'dont 40 g pour la mantecatura' })],
    },
  }, ING);
  const x = resumeRisotto(r, 'plat');
  assert.deepEqual(x.bouillons, ['bouillon-de-legumes']);
  assert.equal(x.bouillonMaison, true);
  assert.deepEqual(x.liaisons, ['beurre']);
  assert.deepEqual(x.garnitures, [{ famille: 'epices', ingredients: ['safran'] }]);
  assert.equal(x.mois, null);
  assert.equal(x.vegetarien, true);
});

test('résumé : produits jamais de saison ensemble', () => {
  const r = faux({ plat: { lignes: [L('asperge'), L('citron')] } }, ING);
  assert.deepEqual(resumeRisotto(r, 'plat').mois, []);
});
