import type { APIRoute } from 'astro';
import { REGIMES, RACINE_RISOTTOS, reseau, url } from '../lib/site';

const echapper = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Plan du site pour les moteurs de recherche : toutes les pages HTML, en adresses absolues.
// Les adresses viennent des mêmes sources que les getStaticPaths des pages (réseau par type).
export const GET: APIRoute = ({ site }) => {
  const r = reseau();
  const chemins = [
    '',
    ...r.parType('technique').map((n) => `techniques/${n.slug}/`),
    ...r.parType('preparation').map((n) => `preparations/${n.slug}/`),
    ...r.parType('profil').map((n) => `profils/${n.slug}/`),
    ...[...r.parType('famille'), ...r.parType('ingredient')].map((n) => `ingredients/${n.slug}/`),
    'cuisiner/',
    ...Object.keys(REGIMES).map((slug) => `regimes/${slug}/`),
    'regimes/cholesterol/reperes/',
    ...(r.noeud(RACINE_RISOTTOS) ? ['risottos/'] : []),
    'plan/',
  ];
  const locs = chemins.map((c) => new URL(url(c), site).href);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    locs.map((l) => `  <url><loc>${echapper(l)}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
