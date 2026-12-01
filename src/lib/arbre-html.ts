// Rendu HTML de l'arbre du réseau, sous forme de chaîne (fonction pure, sans Astro).
// Partagé par le fragment chargé par la barre latérale (src/pages/arbre.html.ts) et par le
// plan du site (src/pages/plan.astro). Le fragment ne dépend d'aucune page : tout y est replié,
// et le script de la barre latérale y applique ensuite le nœud courant et les branches dépliées.
import { drapeau, nomPays } from './format.ts';

/** Ce qu'il faut savoir d'une branche pour l'afficher (voir `Branche` dans site.ts). */
export interface BrancheArbre {
  cle: string;
  type: string;
  titre: string;
  url?: string;
  mutation?: string;
  origine?: string;
  nature?: string;
  enfants: BrancheArbre[];
  compte: number;
}

/**
 * - `lateral` : boutons déplier/replier, sous-arbres repliés (`hidden`), `data-cle` sur chaque nœud ;
 * - `plan` : tout déplié, sans bouton (page statique lisible sans JavaScript).
 */
export type ModeArbre = 'lateral' | 'plan';

export function echapper(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Identifiant du sous-arbre d'une branche (cible de `aria-controls`). */
export function idBranche(lentille: string, cle: string): string {
  return `n-${lentille}-${cle.replace(/[^a-z0-9-]/g, '-')}`;
}

function contenuLigne(b: BrancheArbre): string {
  const compte = b.compte > 0;
  const precision = b.type === 'preparation' ? ' rangée' + (b.compte > 1 ? 's' : '') + ' dessous' : '';
  if (b.url) {
    const dr = b.type === 'preparation' && b.origine
      ? `<span class="drapeau" role="img" aria-label="${echapper(nomPays(b.origine))}">${drapeau(b.origine)}</span>`
      : '';
    const cpt = compte
      ? `<span class="compteur" title="${b.compte} préparation${b.compte > 1 ? 's' : ''}${precision}">${b.compte}</span>`
      : '';
    return `<a href="${echapper(b.url)}">${dr}<span class="titre">${echapper(b.titre)}</span>${cpt}</a>`;
  }
  const cpt = compte ? `<span class="compteur">${b.compte}</span>` : '';
  return `<span class="groupe-arbre"><span class="titre">${echapper(b.titre)}</span>${cpt}</span>`;
}

/** Un nœud (`<li>`) et son sous-arbre. */
export function rendreBranche(b: BrancheArbre, lentille: string, mode: ModeArbre, racine = false): string {
  const aEnfants = b.enfants.length > 0;
  const classes = ['noeud', `noeud-${b.type}`, b.nature ? `nature-${b.nature}` : ''].filter(Boolean).join(' ');
  const lateral = mode === 'lateral';
  const id = idBranche(lentille, b.cle);
  let bouton = '';
  if (lateral) {
    bouton = aEnfants
      ? `<button type="button" class="deplier" aria-expanded="false" aria-controls="${id}" data-id="${echapper(`${lentille}:${b.cle}`)}">`
        + `<span class="visually-hidden">Déplier ${echapper(b.titre)}</span></button>`
      : '<span class="deplier-vide" aria-hidden="true"></span>';
  }
  const mutation = !racine && b.mutation ? `<div class="mutation">${echapper(b.mutation)}</div>` : '';
  const enfants = aEnfants
    ? `<ul${lateral ? ` id="${id}" hidden` : ''} class="enfants">${b.enfants.map((e) => rendreBranche(e, lentille, mode)).join('')}</ul>`
    : '';
  const cle = lateral ? ` data-cle="${echapper(b.cle)}"` : '';
  return `<li class="${classes}"${cle}><div class="ligne">${bouton}${contenuLigne(b)}</div>${mutation}${enfants}</li>`;
}

/** La liste des racines d'une lentille. */
export function rendreRacines(racines: BrancheArbre[], lentille: string, mode: ModeArbre): string {
  return `<ul class="racines">${racines.map((b) => rendreBranche(b, lentille, mode, true)).join('')}</ul>`;
}

/** Le fragment chargé par la barre latérale : un bloc `.lentille` par lentille, tout replié. */
export function rendreFragment(
  lentilles: readonly string[],
  noms: Record<string, string>,
  racines: Record<string, BrancheArbre[]>,
): string {
  return lentilles.map((l) =>
    `<div class="lentille" data-lentille="${echapper(l)}"><h2 class="visually-hidden">Lentille ${echapper(noms[l].toLowerCase())}</h2>`
    + `${rendreRacines(racines[l], l, 'lateral')}</div>`,
  ).join('\n') + '\n';
}
