import type { APIRoute } from 'astro';
import { rendreFragment } from '../lib/arbre-html';
import { LENTILLES, NOMS_LENTILLES, arbres } from '../lib/site';

// Fragment HTML de l'arbre du réseau (les 4 lentilles, tout replié), généré une seule fois et
// chargé par la barre latérale de chaque page (components/Arbre.astro) au lieu d'être répété
// dans les 600 pages. Ce qui dépend de la page (nœud courant, branches dépliées, lentille) est
// appliqué dans le navigateur.
export const GET: APIRoute = () =>
  new Response(rendreFragment(LENTILLES, NOMS_LENTILLES, arbres().racines), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
