// Données structurées schema.org (JSON-LD) d'une page de préparation. Module pur, sans dépendance
// au réseau ni à Astro : testable sous Node.
import { texteLigne, type LigneQuantite } from './quantites.ts';

/** Ligne d'ingrédient telle que la page l'affiche, plus sa précision éventuelle. */
export interface LigneJsonLd extends LigneQuantite {
  precision?: string;
}

/** Une étape : chaîne (ancienne forme) ou objet { bloc, texte } (recette en blocs). */
export type EtapeJsonLd = string | { bloc?: string; texte: string };

export interface EntreeRecette {
  nom: string;
  description?: string;
  /** code pays ISO 3166-1 alpha-2 */
  origine?: string | null;
  /** nom du pays en français, s'il est connu (sinon le code est utilisé) */
  nomOrigine?: string;
  portions?: number;
  /** durées en minutes */
  temps?: { preparation?: number; cuisson?: number; repos?: number };
  ingredients?: LigneJsonLd[];
  etapes?: EtapeJsonLd[];
  vegetarien?: boolean;
  /** adresse absolue de la page */
  url?: string;
}

/** Durée ISO 8601 en minutes (« PT15M », « PT1H30M », « PT2H »). */
export function dureeIso(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `PT${h ? `${h}H` : ''}${m || !h ? `${m}M` : ''}`;
}

/** Texte d'une ligne comme affichée : « 2 gousses d'ail », « 1 oignon, émincé ». */
export function ligneIngredient(l: LigneJsonLd): string {
  const t = texteLigne(l);
  return l.precision ? `${t}, ${l.precision}` : t;
}

/** Objet schema.org Recipe ; les champs sans valeur sont omis. */
export function recetteJsonLd(e: EntreeRecette): Record<string, unknown> {
  const o: Record<string, unknown> = { '@context': 'https://schema.org', '@type': 'Recipe', name: e.nom };
  if (e.url) o.url = e.url;
  if (e.description) o.description = e.description;
  if (e.origine) o.recipeCuisine = e.nomOrigine || e.origine;
  if (e.portions) o.recipeYield = `${e.portions} personne${e.portions > 1 ? 's' : ''}`;
  const t = e.temps ?? {};
  const prep = t.preparation ?? 0;
  const cuisson = t.cuisson ?? 0;
  const total = prep + cuisson + (t.repos ?? 0);
  if (prep > 0) o.prepTime = dureeIso(prep);
  if (cuisson > 0) o.cookTime = dureeIso(cuisson);
  if (total > 0) o.totalTime = dureeIso(total);
  if (e.ingredients?.length) o.recipeIngredient = e.ingredients.map(ligneIngredient);
  const etapes = (e.etapes ?? []).map((x) => (typeof x === 'string' ? x : x?.texte)).filter((x): x is string => !!x && x.trim() !== '');
  if (etapes.length) o.recipeInstructions = etapes.map((text) => ({ '@type': 'HowToStep', text }));
  if (e.vegetarien) o.suitableForDiet = 'https://schema.org/VegetarianDiet';
  return o;
}

/** JSON sûr dans un <script> : « < », « > » et « & » échappés, ainsi que U+2028/2029. */
export function jsonPourScript(o: unknown): string {
  return JSON.stringify(o)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028')
    .replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029');
}
