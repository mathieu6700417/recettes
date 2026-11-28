// Recette en blocs (briques) : découpage des étapes d'une version par technique ou base.
// Partagé par le vérificateur (scripts/lib/valider.mjs) et le site (src/components/Versions.astro).
// Format (CONTENU-v2.md, section Version) :
//   etapes:      - { bloc: <slug>, texte: "…" }     (ancienne forme : chaîne seule)
//   ingredients: - { ingredient: …, bloc: <slug> }  (facultatif ; sans bloc = pour toute la recette)
// <slug> = une technique, une préparation de nature base, ou un bloc spécial ci-dessous.

/** Blocs hors réseau : slug → titre affiché. */
export const BLOCS_SPECIAUX = {
  'mise-en-place': 'Mise en place',
  service: 'Service',
};

const estChaine = (v) => typeof v === 'string' && v.trim() !== '';
const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Forme de la liste des étapes : 'blocs' (toutes { bloc, texte }), 'ancienne' (toutes chaînes),
 * 'mixte' (mélange, interdit) ou 'vide' (absente ou vide).
 */
export function formeEtapes(etapes) {
  if (!Array.isArray(etapes) || etapes.length === 0) return 'vide';
  const objets = etapes.filter(estObjet).length;
  if (objets === 0) return 'ancienne';
  if (objets === etapes.length) return 'blocs';
  return 'mixte';
}

/** Texte d'une étape, quelle que soit sa forme. */
export const texteEtape = (e) => (estObjet(e) ? e.texte : e);

/**
 * Découpe une version convertie en blocs affichés. Les étapes consécutives d'un même bloc
 * forment un segment ; un bloc qui revient plus tard ouvre un nouveau segment marqué `suite`
 * (ses ingrédients restent sur le premier segment). La numérotation des étapes est globale.
 * @returns {{ segments: { bloc: string, numero: number, suite: boolean, debut: number,
 *   etapes: string[], ingredients: number[] }[], transversaux: number[], briques: string[] } | null}
 *   null si la version n'est pas (entièrement) au format en blocs.
 */
export function segmenter(d) {
  if (formeEtapes(d?.etapes) !== 'blocs') return null;
  const segments = [];
  const premier = new Map();
  d.etapes.forEach((e, i) => {
    const dernier = segments[segments.length - 1];
    if (dernier && dernier.bloc === e.bloc) dernier.etapes.push(e.texte);
    else {
      const s = { bloc: e.bloc, numero: segments.length + 1, suite: premier.has(e.bloc), debut: i + 1, etapes: [e.texte], ingredients: [] };
      if (!premier.has(e.bloc)) premier.set(e.bloc, s);
      segments.push(s);
    }
  });
  const transversaux = [];
  (Array.isArray(d.ingredients) ? d.ingredients : []).forEach((l, i) => {
    const s = estObjet(l) && estChaine(l.bloc) ? premier.get(l.bloc) : undefined;
    if (s) s.ingredients.push(i);
    else transversaux.push(i);
  });
  const briques = [...premier.keys()].filter((b) => !(b in BLOCS_SPECIAUX));
  return { segments, transversaux, briques };
}

/**
 * Décrit un bloc pour une préparation : nature, titre, ancêtre racine (technique), rôle (base),
 * mutation reprise du lien `cuisson` / `composants`, et s'il est déclaré dans les liens
 * (`lie`) — une base citée comme ingrédient de la version compte comme liée.
 * @param {{ noeud(s: string): any, liensDe(s: string, t?: string): any[], ancetres(s: string): string[] }} r
 * @param {string} prep slug de la préparation
 * @param {string} bloc slug du bloc
 * @param {any} [version] données de la version (pour les bases citées en ingrédient)
 */
export function decrireBloc(r, prep, bloc, version) {
  if (bloc in BLOCS_SPECIAUX) return { nature: 'special', slug: bloc, titre: BLOCS_SPECIAUX[bloc], lie: true };
  const n = r.noeud(bloc);
  if (!n) return { nature: 'inconnu', slug: bloc, titre: bloc, lie: false };
  if (n.type === 'technique') {
    const lien = r.liensDe(prep, 'cuisson').find((l) => l.vers === bloc);
    const anc = r.ancetres(bloc);
    const racine = anc.length ? anc[anc.length - 1] : bloc;
    return { nature: 'technique', slug: bloc, titre: n.titre ?? bloc, racine, mutation: lien?.mutation, lie: !!lien };
  }
  if (n.type === 'preparation' && n.data?.nature === 'base') {
    const lien = r.liensDe(prep, 'composant').find((l) => l.vers === bloc);
    const ingredient = (Array.isArray(version?.ingredients) ? version.ingredients : []).some((l) => l?.preparation === bloc);
    return { nature: 'base', slug: bloc, titre: n.titre ?? bloc, role: lien?.role, mutation: lien?.mutation, lie: !!lien || ingredient };
  }
  return { nature: 'invalide', slug: bloc, titre: n.titre ?? bloc, type: n.type, lie: false };
}
