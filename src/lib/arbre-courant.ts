// Branches à déplier pour montrer le nœud courant dans une lentille de l'arbre.
// Fonction pure, utilisée dans le navigateur sur le fragment de l'arbre chargé par la barre
// latérale ; au build, elle donne tous les ancêtres du nœud courant, sans le nœud lui-même,
// en s'arrêtant sur un cycle.

/**
 * Relève, dans une lentille, les parents affichés de chaque clé : `parents.get(cle)` liste la clé
 * du nœud qui contient chaque occurrence de `cle` (`null` pour une racine). Une même clé peut
 * apparaître plusieurs fois : chaque occurrence apporte son parent.
 */
export function ajouterParent(parents: Map<string, (string | null)[]>, cle: string, parent: string | null): void {
  const liste = parents.get(cle);
  if (liste) { if (!liste.includes(parent)) liste.push(parent); } else parents.set(cle, [parent]);
}

/** Toutes les clés ancêtres de `courant` (parcours en largeur, résistant aux cycles). */
export function ancetres(parents: Map<string, (string | null)[]>, courant?: string | null): Set<string> {
  const res = new Set<string>();
  if (!courant) return res;
  const file = [...(parents.get(courant) ?? [])];
  while (file.length) {
    const c = file.shift();
    if (!c || res.has(c)) continue;
    res.add(c);
    file.push(...(parents.get(c) ?? []));
  }
  return res;
}
