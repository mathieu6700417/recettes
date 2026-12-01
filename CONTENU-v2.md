# Format du contenu — v2 (réseau à liens typés)

Spec de référence : Claude Doc « Généalogie des recettes — Spécification v2 »
(https://claude.ai/artifact/S9u1sHH65XtGpequVMhJzt). Ce fichier est le **contrat** : le
vérificateur (`scripts/verifier.mjs`), les schémas Astro (`src/content.config.ts`) et tous les
rédacteurs s'y conforment. En cas de doute, ce fichier l'emporte sur la spec.

Tous les textes sont en français correct, avec accents. Un **slug** est en minuscules, sans
accents, mots séparés par `-` (regex `^[a-z0-9]+(-[a-z0-9]+)*$`), et est le nom du fichier.
Les slugs sont **uniques sur tout le réseau** (une technique, une préparation, un profil, une
famille et un ingrédient ne peuvent pas partager un slug).

## Points ouverts tranchés

1. Une préparation peut avoir **0, 1 ou 2 mères de substitution** (plat hybride : 2 maximum).
2. Les profils aromatiques ont une **composition sans quantités** en v2.
3. Les listes fermées ci-dessous (techniques, bases, plats, profils, familles) sont définitives
   pour la v2. **Ne pas inventer d'autres slugs** ; un besoin manquant se signale, il ne s'improvise pas.

## Dossiers

| Dossier | Contenu | Clé |
|---|---|---|
| `src/content/techniques/<slug>.md` | une technique (geste de cuisson) | slug |
| `src/content/preparations/<slug>.md` | une préparation (plat ou base) et ses liens | slug |
| `src/content/versions/<preparation>--<version>.md` | une version chiffrée | `<preparation>--<version>` |
| `src/content/profils/<slug>.md` | un profil aromatique | slug |
| `src/content/ingredients/<famille>.yaml` | le référentiel, un fichier par famille | slug d'ingrédient |

Les liens sont **déclarés côté enfant** ; le site calcule le sens inverse (descendants, cousins).

## Mutation

Chaque lien porte une `mutation` : ce qui change par rapport au parent, court et concret
(« + crème », « fond blanc → fond brun », « coq au lieu du bœuf »). **60 caractères maximum**
(erreur au-delà). Exception : la mutation d'un lien `profils` est facultative (profil appliqué tel quel).

## Technique

Un geste de cuisson pur, sans recette chiffrée. Les techniques forment **un seul arbre** (la
lentille « cuisson ») à quatre racines.

```yaml
---
titre: Braiser
parent: chaleur-humide      # slug d'une technique, absent si racine
mutation: "+ saisir d'abord, mouiller à mi-hauteur, couvrir"   # absent si racine
resume: "Cuisson longue et couverte dans peu de liquide, après avoir saisi."
ordre: 3                    # tri entre sœurs (optionnel)
---

## Principe
## Proportions de base      (optionnel)
## Gestes clés
## Erreurs fréquentes
## Ce qui varie entre les descendantes
```

## Préparation

Tout ce qui a une recette : un **plat** final ou une **base** réutilisée par d'autres.

```yaml
---
titre: Coq au vin
origine: FR                 # ISO 3166-1 alpha-2
nature: plat                # plat | base
resume: "Volaille mijotée au vin rouge, garniture bourguignonne."   # une phrase
cuisson:                    # liste ordonnée : la 1re est la cuisson principale
  - { slug: ragout, mutation: "coq découpé, mijoté dans le vin" }
composants:                 # 0 à n, ordonnés : le 1er est le composant principal
  - { slug: marinade-au-vin, role: aromatique, mutation: "vin rouge de Bourgogne" }
  - { slug: liaison-au-sang, role: liaison, mutation: "sang du coq, version ancienne" }
substitution:               # 0 à 2 mères ; liste
  - mere: boeuf-bourguignon
    mutation: "coq au lieu du bœuf"
    echanges: [ { de: boeuf-a-braiser, vers: coq } ]   # et / ou ajouts: [girolle]
profils:                    # 0 à n
  - { slug: a-la-bourguignonne }
  - { slug: bouquet-garni, mutation: "sans lardons" }
histoire: null              # ou { texte: "…", source: "…" } — seulement si sourcé
ordre: 1                    # optionnel
---

## Principe
(ce qui définit la préparation, ce qui la distingue de ses parents et sœurs)
## Proportions de base      (optionnel : ratios chiffrés)
## Gestes clés              (optionnel)
```

Règles :
- `cuisson` : **obligatoire (≥ 1) pour un plat**, facultative pour une base. Slugs de techniques.
- `composants[].slug` : une préparation de **nature base**. `role` dans la liste fermée :
  `structure` (pâte, fond de tarte, fond de mouillement), `sauce`, `liaison`, `garniture`
  (crème à l'intérieur), `finition` (glaçage, nappage, meringue), `accompagnement`,
  `aromatique` (marinade).
- `substitution[].mere` : une préparation (plat ou base). Deux champs disent ce qui change :
  `echanges`, liste d'échanges `{ de, vers }` (`de` et `vers` : slugs d'ingrédients ou de familles du
  référentiel), et `ajouts`, liste sans doublon de slugs d'ingrédients ou de familles que la mère n'a
  pas (`ajouts: [girolle]`, affiché « + girolle »). **Au moins un des deux** est présent ; une liste
  présente n'est jamais vide. Un ingrédient qui en remplace un autre est un échange, pas un ajout.
- `profils[].slug` : un profil.
- `histoire` : `null` ou objet `{ texte, source }`, les deux non vides. Aucune date inventée.
- Une préparation a **exactement une version de référence** (voir Version).
- Pas de cycle dans le graphe des composants, ni dans celui des substitutions.

## Version

Une recette concrète d'une préparation. Fichier `versions/<preparation>--<version>.md`.
Par convention, la version de référence s'appelle `<preparation>--classique`.

```yaml
---
preparation: blanquette-de-veau
titre: Version maison de Mathieu
reference: false            # true pour exactement une version par préparation
ecarts: "viande dorée et singée, cubes de bouillon, vin blanc"   # requis si reference: false, interdit sinon
statut: relu-mathieu        # a-relire | relu-agent | relu-mathieu
portions: 4
temps: { preparation: 15, cuisson: 120 }   # minutes ; repos: optionnel
difficulte: facile          # facile | moyen | difficile
source: "D'après marmiton.org — recette de lilia1"   # optionnel
regimes: [cholesterol]      # optionnel : régimes déclarés (liste fermée, voir « Régimes déclarés »)
ingredients:
  - { ingredient: veau-a-blanquette, qte: 1, unite: kg, precision: "en morceaux" }
  - { ingredient: oignon, qte: 1, unite: "" }
  - { preparation: pate-feuilletee, qte: 500, unite: g }      # une base peut servir d'ingrédient
  - { ingredient: sel, qte: null, unite: "" }
  - { ingredient: beurre-doux, qte: null, unite: "", bloc: singer }
  - { ingredient: jaune-d-oeuf, qte: 1, unite: "", bloc: liaison-creme-jaune }
etapes:                     # recette en blocs (voir plus bas) ; ancienne forme : chaînes seules
  - { bloc: singer, texte: "Faire revenir la viande dans un peu de beurre…" }
  - { bloc: mijoter, texte: "Laisser mijoter à feu très doux 1 h 30 à 2 h…" }
  - { bloc: liaison-creme-jaune, texte: "Dans un bol, mélanger la crème fraîche, le jaune…" }
---

Notes libres (optionnel). Pas de titre H1.
```

Règles des ingrédients d'une version :
- exactement une des clés `ingredient` (slug du référentiel, pas une famille) ou `preparation`
  (slug d'une préparation de nature base) ;
- `qte` : nombre > 0 (point décimal) ou `null` (non quantifiable) ; c'est lui qui est recalculé
  avec les portions ;
- `unite` : `g`, `kg`, `ml`, `cl`, `l`, `c. à soupe`, `c. à café`, `pincée`, `gousse`, `branche`,
  `botte`, `feuille`, `tranche`, ou `""` (à la pièce) ;
- `precision` (optionnel) : complément libre en minuscules (« en morceaux de 5 cm », « facultatif ») ;
- `groupe` (optionnel, **ancienne forme seulement**) : regroupement (« Pâte », « Garniture », « Sauce ») ;
- `bloc` (optionnel, **recette en blocs seulement**) : la brique où sert l'ingrédient (voir ci-dessous) ;
- `aromate` (optionnel, booléen, **seulement avec `ingredient`**) : `true` pour tout ingrédient
  **d'appoint**, jamais pour une vraie garniture : fond aromatique (oignon, carotte, céleri, poireau d'un
  bouillon ou d'un soffritto), acidulant (citron qui empêche de noircir, filet de jus), parsemage (persil,
  herbe ou zeste jeté en fin de cuisson). La ligne est **ignorée dans le calcul de saison**, et nulle part
  ailleurs. Un ingrédient du titre n'est jamais d'appoint. Si le même ingrédient figure sur une autre ligne
  sans `aromate`, il compte.

Le lien « utilise » (version → ingrédient) est dérivé de cette liste.

### Recette en blocs (étapes rattachées aux briques)

La fiche présente la recette comme un enchaînement de **briques** : chaque bloc est une technique
de cuisson ou une préparation de base, avec ses ingrédients et ses étapes. Exemples complets :
`versions/coq-au-vin--classique.md` (référence) et `versions/blanquette-de-veau--maison.md`.

- Chaque étape est un objet `{ bloc: <slug>, texte: "…" }`. `bloc` est :
  - un slug de **technique** (bloc teinté cuisson, « technique · <racine> ») ;
  - un slug de **préparation de nature base** (bloc teinté composant, « base · <rôle> ») — lien et
    mutation seulement, la recette de la base n'est pas dépliée ;
  - ou un bloc spécial hors réseau : `mise-en-place` (préparations qui ne relèvent d'aucune brique)
    ou `service` (dressage, accompagnement).
  - Interdits (erreur) : un plat, un profil, un ingrédient, un slug inconnu, la préparation de la version elle-même.
- Les étapes **consécutives** d'un même bloc forment un bloc affiché, numéroté dans l'ordre
  d'enchaînement. Un bloc qui revient plus tard réapparaît à sa place, marqué « (suite) ». La
  numérotation des étapes reste globale et continue.
- La mutation affichée sous le bloc est reprise du lien `cuisson` / `composants` de la préparation.
- Un ingrédient peut porter `bloc` : il s'affiche dans ce bloc (au premier passage), avec les
  quantités recalculées selon les portions. Le bloc doit être celui d'au moins une étape (erreur sinon).
  Sans `bloc`, l'ingrédient va dans « Pour toute la recette » (sel, poivre, produit principal qui
  traverse tous les blocs…). La liste complète reste disponible sous « Tous les ingrédients ».
- `groupe` est **interdit** dans une recette en blocs (erreur) : le bloc le remplace, et deux
  regroupements concurrents divergeraient. Il reste permis dans l'ancienne forme.
- Formes : toutes les étapes sont des chaînes (ancienne forme, affichage en liste plate) **ou** toutes
  des objets ; le mélange est une erreur. Pendant la transition, chaque version à l'ancienne forme
  produit un avertissement « recette à convertir en blocs » ; `npm run a-convertir` liste les restantes.
- Avertissements, sur la **version de référence** seulement :
  - un bloc (technique ou base) absent des liens `cuisson` / `composants` de la préparation (une base
    citée comme ingrédient de la version compte comme liée) — permis, mais à ajouter au réseau si
    c'est une vraie brique du plat ;
  - un lien `cuisson` ou `composants` de la préparation qui ne forme aucun bloc.
  Une autre version peut s'écarter des liens sans avertissement (ses écarts sont dans `ecarts`).

## Profil aromatique

```yaml
---
titre: À la bourguignonne
parent: null                # slug d'un profil, ou absent si racine
mutation: null              # requis si parent
origine: FR                 # ISO 3166-1 alpha-2, optionnel (profil sans pays : absent)
resume: "Vin rouge, lardons, petits oignons et champignons."
composition:                # sans quantités ; ≥ 1
  - { ingredient: vin-rouge }
  - { ingredient: lardons, precision: "fumés" }
---

## Composition et usage
## Origine
(texte libre ; date ou anecdote seulement si sourcée)
```

## Référentiel des ingrédients

Un fichier YAML par famille : `src/content/ingredients/<famille>.yaml`. La famille est
elle-même un nœud (slug = nom du fichier), racine de son arbre.

```yaml
titre: Bœuf
ingredients:
  - slug: boeuf-a-braiser
    nom: bœuf à braiser
    synonymes: ["bœuf à bourguignon", "bœuf à ragoût"]   # optionnel, pour la recherche
    techniques: [braiser, ragout]                          # optionnel : s'accorde avec
  - slug: joue-de-boeuf
    parent: boeuf-a-braiser     # slug d'un ingrédient ; absent = enfant direct de la famille
    nom: joue de bœuf
    pluriel: joues de bœuf
  - slug: sel
    nom: sel
    placard: true
  - slug: huile-d-olive
    nom: huile d'olive
    elision: true               # « d'huile » (h muet) ; défaut : élision si voyelle initiale
```

Champs : `slug`, `nom` (singulier) obligatoires ; `pluriel`, `parent`, `synonymes`,
`techniques`, `substituts` (slugs d'ingrédients), `placard` (booléen), `elision` (booléen),
`masse` (`singulier` : pour un ingrédient comptable qui reste au singulier après une unité de
poids ou de volume — « 1 kg de dinde », « 150 g de yaourt », « 600 g de poisson blanc ») optionnels.

`cholesterol` (optionnel) : `privilegier`, `limiter` ou `eviter` — le niveau de l'ingrédient dans la
grille de la fiche conseil (« Privilégiez », « Limitez », « Limitez fortement »). Absent, il est
**hérité du parent**, puis de la **famille** : un fichier de famille peut porter `cholesterol:` à
côté de `titre:` (ex. `legumes.yaml` : `privilegier`, `laitiers.yaml` : `eviter`), et les exceptions
se posent sur l'ingrédient (`lait: limiter`, `lait-entier: eviter`, `yaourt: limiter`). Un ingrédient
sans classement (sel, épices, herbes, eau, alcools, bouillons, levures…) est **neutre**. Classer au
plus haut niveau possible, puis les exceptions.

`saison` (optionnel) : liste des mois de pleine saison en France métropolitaine, entiers de 1 à 12,
sans doublon (`saison: [9, 10, 11, 12, 1]`). Réservé aux produits frais (légumes, fruits, herbes,
aromates frais). Un enfant sans `saison` hérite de celle de son parent. Le site en tire « de saison
ce mois-ci » : une version est de saison si au moins un de ses ingrédients non placard (y compris ceux des
bases qu'elle utilise : versions de référence, récursivement ; lignes `aromate: true` exceptées) porte une
saison contenant le mois courant, et qu'aucun de ses ingrédients saisonniers (mêmes exceptions) n'est hors saison.

## Régime (dérivé, sans champ)

Une version est **végétarienne** si aucun de ses ingrédients, ni ceux des versions de référence des
bases qu'elle utilise (récursivement), n'appartient aux familles `boeuf`, `veau`, `agneau`, `porc`,
`volaille`, `gibier`, `poissons`, ni n'est un ingrédient carné d'une autre famille (bouillons et
fonds de viande ou de volaille, cubes correspondants, fond de veau déshydraté, fumet de poisson,
sang, saindoux, graisse de canard, anchois…). Une préparation est végétarienne si sa version de
référence l'est. Le site l'affiche et permet de filtrer ; aucun champ n'est à saisir.

## Régimes déclarés (champ `regimes` d'une version)

Contrairement au végétarien, ces régimes ne se déduisent pas de la seule liste des ingrédients : ils
dépendent des quantités et du mode de cuisson. Ils se **déclarent** donc sur la version, dans
`regimes` (liste non vide, sans doublon, valeurs de la liste fermée ci-dessous ; champ absent si
aucun). Une préparation porte les régimes de sa version de référence. Le site affiche le tag sur la
fiche, permet de filtrer dans « Cuisiner avec ce que j'ai » et liste les recettes sur
`/regimes/<slug>/`.

| slug | libellé | critères |
|---|---|---|
| `cholesterol` | Adapté au cholestérol | voir ci-dessous |

Critères de `cholesterol` (repères de cuisine d'après la fiche conseil « Comprendre et traiter la
dyslipidémie », pas un avis médical). La grille de la fiche, le classement des techniques et la
règle sont codés une seule fois dans `scripts/lib/cholesterol.mjs` (utilisé par le vérificateur, le
site et les tests) ; la page `/regimes/cholesterol/reperes/` les présente. Une version taguée doit,
**bases comprises** (préparations citées comme ingrédient : leur version de référence, récursivement) :
1. ne contenir **aucun ingrédient `eviter`** (« Limitez fortement » : beurre, crème, fromages,
   lait entier, charcuterie, abats, lait et noix de coco, saindoux, graisse de canard…) ;
2. n'utiliser **aucune cuisson `limiter` ni `eviter`** (rôtir, sauter, poêler, braiser, ragoût, cuire par absorption ;
   frire, confire) : seules les cuissons `privilegier` (grillé, bouilli, vapeur) et les techniques
   neutres (sans cuisson, four sans matière grasse, gratiner, cuire en remuant…) sont admises ;
3. contenir **au plus deux ingrédients `limiter` distincts** (« Limitez » : huiles, pomme de terre,
   riz, pâtes, pain, farine, sucre, miel, chocolat, œufs, lait demi-écrémé, yaourt, viandes rouges,
   fruits de mer, fruits secs, noix et graines, jus de fruits…), comptés par slug d'ingrédient après
   héritage (huile d'olive et huile neutre comptent pour deux) ;
4. garder des quantités mesurées, sur les lignes chiffrées de la version : au plus **1 cuillère à
   soupe d'huile** (1 c. à soupe = 3 c. à café = 15 ml) et **un œuf** (entier ou jaune) **par portion**.

Les cuissons d'une version sont les blocs « technique » de ses étapes ; pour la version de
référence, on y ajoute les liens `cuisson` de la préparation ; une autre version sans bloc technique
(ancienne forme) prend les liens `cuisson` de la préparation. Une version taguée qui viole la règle
est une **erreur** du vérificateur (un message par écart). `npm run cholesterol` liste les versions
éligibles non taguées et celles à un seul écart. Le tag reste posé **à la main**, seulement sur un
plat qu'on conseillerait vraiment (pas une sauce seule, pas un dessert très sucré, pas un plat de
viande grasse) : la règle est une condition nécessaire, pas suffisante. Limite connue : les quantités
(huile, œufs) des bases ne sont pas mesurées, seulement leurs ingrédients.

Classement des techniques (`TECHNIQUES_CHOLESTEROL`) :

| niveau | techniques | raison |
|---|---|---|
| `privilegier` | pocher, mijoter, cuisson-au-blanc, cuire-a-la-vapeur, griller (et la racine chaleur-humide) | bouilli, vapeur, grillé |
| `limiter` | rotir, sauter, poeler, braiser, ragout, cuire-par-absorption | rôti, sauté ; braiser et le ragoût commencent par saisir dans la matière grasse, cuire par absorption par nacrer |
| `eviter` | frire, confire | frit ; confit = très longue cuisson dans la graisse (ou le sucre) |
| neutre | cuire-au-four, cuire-au-bain-marie, gratiner, cuire-en-remuant, cuire-a-la-nappe, epaissir-a-l-amidon, dessecher, et tout `sans-chaleur` (cru, émulsion, cuissons chimiques) | n'apportent pas de graisse par elles-mêmes : la recette se juge sur ses ingrédients |

Affichage d'une quantité :
- sans unité : `qte < 2` → `nom`, sinon `pluriel` s'il existe (« 1 oignon », « 2 oignons ») ;
- avec unité : `<qte> <unité accordée> de|d' <pluriel s'il existe et si masse ≠ singulier, sinon nom>`
  (« 250 g de champignons de Paris », « 1 kg de veau », « 2 gousses d'ail ») ; les unités
  `gousse`, `branche`, `botte`, `feuille`, `tranche`, `pincée` prennent un « s » à partir de 2 ;
- `qte: null` → `nom` seul, suivi de la précision.

Substituts (pour « cuisiner avec ce que j'ai ») : les **sœurs** (même parent, hors famille racine)
plus la liste `substituts`. **Ingrédients de placard** (`placard: true`) : sel, poivre, huile(s),
beurre, farine, sucre, eau — ignorés dans le calcul de couverture.

## Validation (scripts/verifier.mjs)

Bloquante (code de sortie 1) : en-tête et champs requis, clés inconnues, énumérations (nature,
rôle, statut, difficulté, unité), slugs référencés existants et du bon type, slugs uniques sur
tout le réseau, listes fermées respectées, mutation ≤ 60 caractères, pas de cycle (techniques,
composants, substitutions, profils, ingrédients), exactement une version de référence par
préparation, `ecarts` présent ssi non référence, 0 à 2 mères, `echanges` ou `ajouts` (au
moins un, jamais vide, `ajouts` sans doublon), `aromate` booléen sur une ligne `ingredient`, recette en
blocs (forme des étapes, `bloc` valide, `bloc` d'ingrédient porté par une étape, pas de `groupe`),
`cholesterol` des ingrédients et familles dans la liste des niveaux, version taguée `cholesterol`
conforme à la règle (voir « Critères de `cholesterol` »).
Avertissements : mutation > 50 caractères, préparation de base jamais utilisée, ingrédient du
référentiel jamais utilisé, version à convertir en blocs, référence dont un bloc est hors liens ou
dont un lien ne forme aucun bloc. `node scripts/verifier.mjs --a-convertir` (ou
`npm run a-convertir`) liste seulement les versions à convertir. Par défaut, les avertissements
« ingrédient jamais utilisé » sont résumés (un compte par fichier, inclus dans le total) ;
`--inutilises` (`npm run inutilises`) les détaille un par un. `--cholesterol` (`npm run cholesterol`)
liste les versions éligibles au tag `cholesterol` qui ne le portent pas, puis celles à un seul écart.

## Listes fermées

### Techniques (lentille cuisson) — racines en gras

| slug | parent | titre |
|---|---|---|
| **chaleur-humide** | — | Chaleur humide |
| pocher | chaleur-humide | Pocher |
| mijoter | chaleur-humide | Mijoter |
| cuisson-au-blanc | mijoter | Cuisson au blanc |
| braiser | chaleur-humide | Braiser |
| ragout | braiser | Ragoût |
| cuire-par-absorption | chaleur-humide | Cuire par absorption |
| cuire-a-la-vapeur | chaleur-humide | Cuire à la vapeur |
| **chaleur-seche** | — | Chaleur sèche |
| cuire-au-four | chaleur-seche | Cuire au four |
| cuire-au-bain-marie | cuire-au-four | Cuire au bain-marie |
| rotir | cuire-au-four | Rôtir |
| gratiner | cuire-au-four | Gratiner |
| griller | chaleur-seche | Griller |
| frire | chaleur-seche | Frire |
| **sur-le-feu** | — | Sur le feu |
| sauter | sur-le-feu | Sauter |
| poeler | sur-le-feu | Poêler |
| cuire-en-remuant | sur-le-feu | Cuire en remuant |
| cuire-a-la-nappe | cuire-en-remuant | Cuire à la nappe |
| epaissir-a-l-amidon | cuire-en-remuant | Épaissir à l'amidon |
| dessecher | sur-le-feu | Dessécher |
| confire | sur-le-feu | Confire |
| **sans-chaleur** | — | Sans chaleur |
| cru | sans-chaleur | Cru |
| monter-une-emulsion | cru | Monter une émulsion |
| cuisson-chimique | sans-chaleur | Cuisson chimique |
| mariner-a-l-acide | cuisson-chimique | Mariner à l'acide |
| saler-sucrer | cuisson-chimique | Saler ou sucrer |
| fermenter | cuisson-chimique | Fermenter |

### Préparations de base (`nature: base`)

| slug | titre | origine |
|---|---|---|
| fond-blanc | Fond blanc | FR |
| fond-brun | Fond brun | FR |
| roux | Roux | FR |
| veloute | Velouté | FR |
| singer | Singer | FR |
| marinade-au-vin | Marinade au vin | FR |
| liaison-creme-jaune | Liaison crème et jaune | FR |
| liaison-au-sang | Liaison au sang | FR |
| pate-a-choux | Pâte à choux | FR |
| pate-brisee | Pâte brisée | FR |
| pate-sucree | Pâte sucrée | FR |
| pate-feuilletee | Pâte feuilletée | FR |
| creme-anglaise | Crème anglaise | FR |
| creme-patissiere | Crème pâtissière | FR |
| creme-prise | Appareil à crème prise | FR |
| creme-au-citron | Crème au citron | FR |
| meringue | Meringue | FR |
| caramel | Caramel | FR |
| mayonnaise | Mayonnaise | FR |
| aioli | Aïoli | FR |
| remoulade | Sauce rémoulade | FR |
| sauce-tartare | Sauce tartare | FR |
| hollandaise | Sauce hollandaise | FR |
| bearnaise | Sauce béarnaise | FR |
| mousseline | Sauce mousseline | FR |
| vinaigrette | Vinaigrette | FR |
| fond-de-legumes | Fond de légumes | FR |
| bechamel | Sauce béchamel | FR |
| compotee-d-oignons | Compotée d'oignons | FR |
| pate-a-pain | Pâte à pain | FR |
| puree-de-pommes-de-terre | Purée de pommes de terre | FR |
| mantecatura | Mantecatura | IT |
| bouillon-de-poule | Bouillon de poule | FR |
| fumet | Fumet de poisson | FR |
| bouillon-clair-de-boeuf | Bouillon clair de bœuf | FR |
| beurre-de-truffe | Beurre de truffe | FR |
| beurre-citronne | Beurre citronné | FR |
| coulis-de-tomates | Coulis de tomates | FR |
| court-bouillon | Court-bouillon | FR |
| seiche-a-l-encre | Seiche à l'encre | IT |

Les bases `fond-de-legumes`, `bechamel`, `compotee-d-oignons` et `pate-a-pain` (et les techniques
`gratiner` et `confire`) ont été ajoutées avec les recettes de légumes ; `mantecatura` (et la technique
`cuire-par-absorption`) avec les risottos. `fond-de-legumes` est la base (recette) ; `bouillon-de-legumes` reste
l'ingrédient du commerce.

Les nœuds abstraits de la v1 (`fond`, `liaison`, `creme-aux-oeufs`, `pate-a-foncer`) disparaissent :
une base est une préparation avec une recette.

### Plats (`nature: plat`)

Migrés de la v1 (32 ; la blanquette maison devient une version de `blanquette-de-veau`) :
bigne-di-san-giuseppe (IT), blanquette-de-veau, boeuf-bourguignon, carbonade-flamande (BE),
chouquettes, churros (ES), civet-de-lievre, coq-au-vin, crema-catalana (ES), creme-brulee,
creme-caramel, daube-provencale, eclairs-au-chocolat, flan-patissier, gougeres, goulasch (HU),
ile-flottante, irish-stew (IE), joue-de-boeuf-braisee, navarin-d-agneau, osso-buco (IT),
pasteis-de-nata (PT), pets-de-nonne, pot-au-feu, poule-au-pot, profiteroles, quiche-lorraine,
tajine-d-agneau-aux-pruneaux (MA), tarte-au-citron-meringuee, tarte-aux-pommes, veau-marengo,
waterzooi-de-poulet (BE). (FR sauf mention.)

Ajoutés en v2 (19 plats ; les 8 émulsions sont des bases, listées plus haut) :

| Famille | slug | origine | lien éprouvé |
|---|---|---|---|
| Cru et cuisson chimique | tartare-de-boeuf | FR | cru ; composant sauce |
| | carpaccio | IT | cru ; substitution du tartare |
| | ceviche | PE | mariner-a-l-acide |
| | gravlax | SE | saler-sucrer |
| | salade-nicoise | FR | cru ; composant vinaigrette |
| Profils aromatiques forts | tajine-de-poulet-aux-citrons-confits | MA | profil ras-el-hanout, cousin |
| | curry-d-agneau | IN | profil garam-masala |
| | mole-poblano | MX | profil chiles-mexicains |
| | ratatouille | FR | profil provencale |
| | piperade | FR | profil basquaise |
| | chili-con-carne | US | profil tex-mex, cousin des ragoûts |
| Sur le feu | risotto-alla-milanese | IT | cuire-en-remuant ; fils de risotto-in-bianco, + safran |
| | riz-pilaf | FR | cuire-par-absorption puis cuire-au-four |
| | steak-au-poivre | FR | poeler ; sauce au poivre |
| Pâte feuilletée | mille-feuille | FR | composant pâte feuilletée + crème pâtissière |
| | vol-au-vent | FR | composant pâte feuilletée + velouté |
| Émulsions (plats) | oeufs-mimosa | FR | composant mayonnaise |
| | celeri-remoulade | FR | composant rémoulade |
| | oeufs-benedicte | US | composant hollandaise |

Ajoutés avec les recettes de légumes (12 plats) :

| Légume | slug | origine | lien éprouvé |
|---|---|---|---|
| Potimarron | veloute-de-potimarron | FR | mijoter ; composant fond de légumes |
| | potimarron-roti | FR | rotir |
| | gratin-de-potimarron | FR | gratiner ; composant béchamel |
| | risotto-au-potimarron | IT | fils de risotto-in-bianco, + potimarron |
| Oignon | soupe-a-l-oignon | FR | confire puis mijoter ; composants compotée, fond brun |
| | tarte-a-l-oignon | FR | substitution de la quiche lorraine |
| | pissaladiere | FR | composants pâte à pain et compotée ; profil provençale |
| | bhaji-a-l-oignon | IN | frire |
| Patate douce | puree-de-patate-douce | FR | mijoter |
| | frites-de-patate-douce | US | cuire au four (four vif) |
| | curry-de-patate-douce | IN | substitution du curry d'agneau ; garam masala |
| | chili-sin-carne | US | substitution du chili con carne ; tex-mex |

Recettes d'automne et d'hiver, de saison en novembre (20 plats) :

| Thème | slug | origine | lien éprouvé |
|---|---|---|---|
| Chou | potee-auvergnate | FR | mijoter ; substitution du pot-au-feu |
| | choucroute-garnie | FR | braiser ; chou fermenté |
| | perdrix-aux-choux | FR | braiser ; gibier à plume |
| | chou-rouge-aux-pommes | DE | braiser |
| | ribollita | IT | mijoter ; profil soffritto |
| Soupes et poireau | soupe-poireaux-pommes-de-terre | FR | mijoter ; composant fond de légumes |
| | veloute-de-chataignes | FR | mijoter |
| | bortsch | UA | mijoter |
| | poireaux-vinaigrette | FR | pocher ; composant vinaigrette |
| | flamiche-aux-poireaux | FR | substitution de la quiche lorraine |
| Endive, champignons, mer | endives-au-jambon | BE | braiser puis gratiner ; composant béchamel |
| | salade-d-endives-aux-noix | FR | cru ; composant vinaigrette |
| | risotto-aux-champignons | IT | fils de risotto-in-bianco, + champignons ; sauter en second |
| | cepes-a-la-bordelaise | FR | sauter |
| | saint-jacques-a-la-fondue-de-poireaux | FR | poeler ; poireaux confits |
| Desserts | tarte-tatin | FR | substitution de la tarte aux pommes ; composant caramel |
| | poires-belle-helene | FR | pocher ; profil vanille |
| | crumble-aux-pommes | GB | cuire au four |
| | mont-blanc | FR | composant meringue ; crème de marrons |
| | pate-de-coing | FR | confire |

Ajoutés avec les recettes de pommes de terre et de fenouil (18 plats ; la base
`puree-de-pommes-de-terre` est listée plus haut) :

| Famille | slug | origine | lien éprouvé |
|---|---|---|---|
| Pommes de terre au four | gratin-dauphinois | FR | gratiner ; cuisson au lait et crème |
| | pommes-anna | FR | cuire au four ; beurre clarifié |
| | pommes-boulangere | FR | cuire au four ; mouillées au bouillon |
| | tartiflette | FR | gratiner ; reblochon |
| | hachis-parmentier | FR | gratiner ; composant purée de pommes de terre |
| Pommes de terre sur le feu | pommes-sarladaises | FR | sauter ; graisse de canard |
| | rosti | CH | poeler |
| | tortilla-espagnole | ES | poeler ; œufs |
| | aligot | FR | composant purée de pommes de terre ; tome fraîche |
| | pommes-frites | BE | frire ; cousin des frites de patate douce |
| | gnocchi-di-patate | IT | pocher |
| | salade-de-pommes-de-terre | DE | pocher ; composant vinaigrette |
| Fenouil | fenouil-braise | FR | braiser |
| | fenouil-roti | FR | rotir |
| | gratin-de-fenouil | FR | gratiner ; composant béchamel |
| | salade-de-fenouil-a-l-orange | IT | cru |
| | bar-au-fenouil | FR | rotir ; poisson entier |
| | pommes-de-terre-et-fenouil-rotis | FR | rotir |

Soupes de moules (3 plats) :

| slug | origine | lien éprouvé |
|---|---|---|
| billy-bi | FR | cuire à la vapeur puis mijoter ; composant liaison crème et jaune |
| zuppa-di-cozze | IT | mijoter ; moules ouvertes dans la sauce tomate |
| chowder-aux-moules | US | mijoter ; lard, pommes de terre et lait |

Restes de moules au curry (4 plats, 2 portions, une quinzaine de moules) :

| slug | origine | lien éprouvé |
|---|---|---|
| veloute-de-moules-au-curry | FR | mijoter ; lait de coco |
| tagliatelles-aux-moules-au-curry | FR | pocher les pâtes, sauter les moules |
| riz-saute-aux-moules-au-curry | FR | sauter ; riz de la veille |
| tartines-gratinees-aux-moules-au-curry | FR | gratiner |

Recettes d'hiver écrites pour le cholestérol (14 plats). Depuis la règle stricte du tag (voir
« Critères de `cholesterol` »), seules sept le portent encore : velouté de butternut, soupe paysanne,
saumon en papillote, salade de pommes de terre au saumon fumé, céleri rémoulade au yaourt, salade de
fruits d'hiver, compote pomme-poire-banane. Les autres l'ont perdu : rôtis (légumes racines, aussi la feta), trop d'ingrédients
« à limiter » (navets glacés, parmentier de saumon, purée de céleri, pommes et poires au four,
galettes, banana bread) :

| Thème | slug | origine | lien éprouvé |
|---|---|---|---|
| Soupes | veloute-de-butternut-et-patate-douce | FR | substitution du velouté de potimarron ; fond de légumes |
| | soupe-paysanne | FR | mijoter ; composant fond de légumes |
| Saumon | saumon-en-papillote | FR | cuire à la vapeur (papillote au four) |
| | salade-de-pommes-de-terre-au-saumon-fume | FR | pocher ; saumon fumé cru |
| | parmentier-de-saumon-a-la-patate-douce | FR | gratiner ; saumon poché |
| Racines | legumes-racines-rotis | FR | substitution du potimarron rôti |
| | navets-glaces-a-l-orange | FR | mijoter à court mouillement (glacer) |
| | celeri-remoulade-au-yaourt | FR | substitution du céleri rémoulade |
| | puree-de-celeri-rave-a-l-huile-d-olive | FR | substitution de la purée de patate douce |
| | galettes-de-pommes-de-terre-et-celeri-rave | FR | cuire au four |
| Desserts | salade-de-fruits-d-hiver | FR | cru |
| | pommes-et-poires-au-four | FR | cuire au four |
| | banana-bread | US | cuire au four ; levure chimique |
| | compote-pomme-poire-banane | FR | mijoter |

Dix recettes d'hiver adaptées au cholestérol, de saison en novembre et décembre (10 plats, toutes
taguées `cholesterol` ; cuissons bouillies, vapeur, grillées ou crues, au plus un ingrédient « à
limiter » sauf le couscous qui en a deux). Ingrédients ajoutés : lentille corail, riz complet (à
privilégier, céréale complète), nouilles de riz, chou-fleur, clémentine, nuoc-mâm (carné) :

| Thème | slug | origine | lien éprouvé |
|---|---|---|---|
| Légumineuses | dal-de-lentilles-corail | IN | mijoter ; riz complet poché ; profil garam masala |
| | couscous-aux-legumes-d-hiver | MA | mijoter ; semoule à la vapeur ; profil ras-el-hanout |
| | salade-de-lentilles-aux-betteraves | FR | mijoter, cru ; composant vinaigrette |
| Volaille | potee-de-chou-au-poulet | FR | substitution de la potée auvergnate (poulet sans peau) |
| | pho-ga | VN | griller à sec, mijoter, pocher les nouilles |
| | cock-a-leekie | GB | pocher ; profil bouquet garni |
| Poisson et légumes | papillote-de-cabillaud-aux-poireaux | FR | substitution du saumon en papillote |
| | veloute-de-chou-fleur-au-curcuma | FR | substitution du velouté de potimarron ; fond de légumes |
| Desserts | poires-pochees-au-vin-rouge | FR | substitution des poires Belle-Hélène |
| | salade-de-clementines-a-la-cannelle | MA | cru |

Boudin blanc aux pommes (4 plats, charcuterie : aucun tag `regimes`) ; ingrédient ajouté : boudin blanc
(famille porc, `cholesterol: eviter`) :

| slug | origine | lien éprouvé |
|---|---|---|
| boudin-blanc-aux-pommes | FR | poêler ; pommes poêlées au beurre |
| boudin-blanc-a-la-normande | FR | poêler ; déglaçage au calvados, crème fraîche |
| boudin-blanc-au-four-aux-pommes | FR | cuire au four ; lit de pommes et d'oignons |
| bouchees-de-boudin-blanc-aux-pommes | FR | cuire au four ; apéritif sur piques |

Desserts d'avoine et de fruits pour le midi (4 plats, tous `regimes: [cholesterol]` ; ingrédients ajoutés :
flocons d'avoine et son d'avoine (`privilegier`, céréale complète), lait écrémé, yaourt 0 %, fromage blanc 0 %
(`privilegier`), fruits rouges) :

| slug | origine | lien éprouvé |
|---|---|---|
| bircher-muesli | CH | cru ; flocons trempés la veille, pomme râpée |
| yaourt-au-son-d-avoine-pomme-cannelle | FR | cru ; préparé la veille |
| fromage-blanc-son-d-avoine-fruits-rouges | FR | cru ; fruits rouges frais ou surgelés |
| pommes-au-four-croustillant-d-avoine | FR | cuire au four ; croustillant de flocons sans beurre |

Plats de légumineuses (4 plats, tous `regimes: [cholesterol]` ; aucun nouvel ingrédient) :

| slug | origine | lien éprouvé |
|---|---|---|
| pois-chiches-grilles-aux-epices-au-four | FR | cuire au four ; pois chiches séchés, épices après cuisson |
| salade-de-haricots-blancs-au-thon | IT | cru ; thon au naturel, oignon rouge, persil |
| salade-tiede-de-lentilles-aux-legumes-croquants | FR | mijoter ; carotte en rubans, chou rouge cru |
| soupe-toscane-aux-haricots-blancs | IT | mijoter ; haricots et tomate mixés, sans sauté |

Quatre autres plats de légumineuses (tous `regimes: [cholesterol]` ; ingrédients ajoutés : `pois-casse`
(`privilegier`), `tahini` (graines : `limiter`)) :

| slug | origine | lien éprouvé |
|---|---|---|
| houmous-maison | LB | cru ; huile d'olive mesurée au service |
| soupe-de-pois-casses | FR | mijoter ; légumes cuits dans l'eau, sans lard |
| curry-de-pois-chiches-aux-epinards-et-tomates | IN | mijoter ; sans lait de coco, sans matière grasse |
| lentilles-vertes-mijotees-aux-carottes-et-oignons | FR | mijoter ; façon petit salé sans viande |

Trois plats de lentilles vertes aux carottes et aux oignons (tous `regimes: [cholesterol]` ; aucun nouvel ingrédient) :

| slug | origine | lien éprouvé |
|---|---|---|
| soupe-de-lentilles-vertes-aux-legumes | CA | mijoter ; soupe non mixée, bouillon de légumes |
| lentilles-vertes-a-la-marocaine | MA | mijoter ; tomate et épices, huile réduite |
| lentilles-potageres | FR | mijoter ; lentilles précuites, légumes du potager au cumin |

Sauces aux cornichons (9 plats, tous `regimes: [cholesterol]` ; ingrédient ajouté : `creme-de-soja`
(`limiter`)) :

| slug | origine | lien éprouvé |
|---|---|---|
| filet-mignon-sauce-charcutiere | FR | mijoter sans saisie ; sauce liée à la fécule |
| boeuf-bouilli-sauce-piquante | FR | pocher ; sauce liée à la farine, sans roux |
| poulet-moutarde-et-cornichons | FR | mijoter ; crème de soja au lieu de la crème |
| boulettes-de-dinde-tomate-et-cornichons | FR | mijoter ; boulettes crues cuites dans la sauce |
| rouladen-sans-lard | DE | mijoter sans lard ni saisie |
| lentilles-et-maquereau-sauce-ravigote | FR | mijoter, griller ; ravigote aux cornichons |
| cabillaud-et-poireaux-sauce-gribiche | FR | cuire à la vapeur ; gribiche à l'huile mesurée |
| colin-vapeur-sauce-tartare-au-fromage-blanc | FR | cuire à la vapeur ; tartare sans mayonnaise |
| saumon-poche-sauce-yaourt-et-cornichons | FR | pocher ; yaourt 0 %, aneth |

Haricots blancs (4 plats, tous `regimes: [cholesterol]` ; aucun nouvel ingrédient) :

| slug | origine | lien éprouvé |
|---|---|---|
| haricots-a-la-bretonne | FR | mijoter ; tomate, sans beurre ni lard |
| cassoulet-leger-a-la-dinde | FR | mijoter, cuire au four ; adaptation éloignée, sans saucisse ni confit |
| cabillaud-aux-haricots-blancs | FR | mijoter, pocher ; huile crue au service |
| fasolada | GR | mijoter ; légumes non revenus, huile mesurée |

Plats gastronomiques de décembre (5 plats, tous `regimes: [cholesterol]` ; ingrédients ajoutés : `radis-noir`,
`trompette-de-la-mort`, `kombu`, `agar-agar`, `jus-de-mandarine` (`limiter`)) :

| slug | origine | lien éprouvé |
|---|---|---|
| carpaccio-de-saint-jacques-a-la-clementine | FR | substitution du carpaccio ; gel à l'agar-agar |
| carpaccio-de-bar-au-kombu | FR | substitution du carpaccio ; bouillon de kombu froid |
| betterave-en-croute-de-sel-a-la-mandarine | FR | cuire au four ; jus réduit, sans mozzarella |
| betterave-a-l-orange-et-aux-amandes | FR | cuire au four, cru ; huile réduite |
| pot-au-feu-de-volaille-aux-trompettes | FR | pocher, mijoter ; lié à la fécule |

Risottos d'après Toni Vianello (1 plat, recette de base ; technique `cuire-par-absorption` et base `mantecatura` ajoutées) :

| slug | origine | lien éprouvé |
|---|---|---|
| risotto-in-bianco | IT | cuire-par-absorption ; composants bouillon de poule et mantecatura ; profil soffritto |

### Risottos de Vianello

Recettes tirées de Toni Vianello, *Les Meilleures Recettes de risotto* (Flammarion, 2004), 6 parts,
`statut: a-relire`, sans tag `regimes`. Règles de rédaction propres à ce lot :
- le livre est protégé : tout est réécrit ; quantités, parts et temps sont ceux du livre ; une quantité
  absente ou vague (« 1 verre » = 10 cl, « huile d'olive ») est marquée « estimé » dans `precision` ;
- une erreur ou un oubli du livre est signalé dans les notes de la version, jamais corrigé en silence ;
- une étape renvoyée à la « méthode de base » est rédigée en entier (fiche autonome) ;
- le repos couvert de la mantecatura n'est écrit que si la page de la recette le prévoit ;
- `aromate: true` sur tout ingrédient d'appoint (règle générale, voir « Version ») : oignon, carotte, céleri
  et poireau du soffritto et des bouillons, acidulant, parsemage ; jamais sur la garniture ; profil
  `soffritto` seulement avec oignon, carotte et céleri.

Bases : `bouillon-de-poule` (« bouillon de volaille » du livre, p. 9), `fumet` (p. 9), `bouillon-clair-de-boeuf`
(p. 10), et la version `fond-de-legumes--vianello` (p. 10, non référence) du fond de légumes. Préparations
internes à des recettes, devenues des bases : `beurre-de-truffe` (p. 57 et 94), `beurre-citronne` (p. 93),
`coulis-de-tomates` (p. 42), `court-bouillon` (p. 33), `seiche-a-l-encre` (p. 53) ; elles serviront aux
risottos suivants (avertissement « base jamais utilisée » toléré d'ici là).

Plats pilotes (tous IT) :

| slug | page | lien éprouvé |
|---|---|---|
| risotto-au-barolo | 105 | substitution de risotto-in-bianco : Barolo au lieu du vin blanc, + moelle de veau |
| risotto-au-champagne | 117 | substitution de risotto-au-barolo : champagne (ou prosecco) au lieu du Barolo |
| risotto-aux-girolles | 70 | substitution de risotto-in-bianco : + girolles ; sauter en second |
| risotto-aux-palourdes | 45 | substitution de risotto-in-bianco : fumet au lieu du bouillon, + palourdes ; composant fumet |
| risotto-primavera | 15 | substitution de risotto-in-bianco : légumes de printemps ; bouillon de cosses fait dans la recette (mijoter) |

Seconde série (46 plats, tous IT) ; s'y ajoute la version `risotto-alla-milanese--vianello` (p. 74, non référence) :

| slug | page | mère(s) de substitution |
|---|---|---|
| risotto-au-gorgonzola | 37 | risotto-in-bianco |
| risotto-au-speck-et-au-mascarpone | 98 | risotto-in-bianco |
| risotto-au-romarin-et-a-la-pancetta | 58 | risotto-in-bianco |
| risotto-aux-saucisses | 101 | risotto-in-bianco |
| risotto-au-citron | 90 | risotto-in-bianco |
| risotto-aux-truffes-blanches | 82 | risotto-in-bianco |
| risotto-aux-truffes-noires | 94 | risotto-aux-truffes-blanches |
| risotto-demi-deuil | 114 | risotto-aux-truffes-noires |
| risotto-au-celeri-rave-et-a-la-truffe-noire | 97 | risotto-aux-truffes-noires |
| risotto-a-la-truffe-d-ete-et-aux-girolles | 57 | risotto-aux-girolles, risotto-aux-truffes-noires |
| risotto-au-poireau-et-au-pecorino | 89 | risotto-in-bianco |
| risotto-au-chou-et-au-lard-fume | 102 | risotto-au-poireau-et-au-pecorino |
| risotto-aux-feves-et-au-pecorino | 109 | risotto-au-poireau-et-au-pecorino |
| risotto-aux-herbes | 16 | risotto-in-bianco |
| risotto-aux-morilles | 19 | risotto-in-bianco |
| risotto-aux-asperges-vertes-et-aux-morilles | 20-21 | risotto-aux-morilles |
| risotto-aux-asperges-blanches-et-aux-pousses-d-epinards | 30-31 | risotto-in-bianco |
| risotto-aux-petits-artichauts-violets | 34 | risotto-in-bianco |
| risotto-aux-petits-pois | 38 | risotto-in-bianco |
| risotto-aux-poivrons-et-aux-olives-noires | 41 | risotto-in-bianco |
| risotto-a-la-tomate | 42 | risotto-in-bianco |
| risotto-aux-courgettes-et-a-la-laitue | 60-61 | risotto-in-bianco |
| risotto-au-potiron | 73 | risotto-in-bianco, risotto-au-potimarron |
| risotto-a-la-chicoree-de-trevise | 77 | risotto-in-bianco |
| risotto-aux-pommes-de-terre | 23 | risotto-in-bianco |
| risotto-aux-fruits-de-mer | 46 | risotto-aux-palourdes |
| risotto-aux-fruits-de-mer-et-aux-filets-de-sole | 33 | risotto-aux-fruits-de-mer |
| risotto-aux-moules-et-aux-tomates | 49 | risotto-aux-palourdes |
| risotto-aux-rougets-et-aux-fenouils | 50-51 | risotto-in-bianco |
| risotto-a-la-seiche-et-a-l-encre | 53 | risotto-in-bianco |
| risotto-a-l-encre-de-seiche-et-aux-crevettes | 66-67 | risotto-a-la-seiche-et-a-l-encre |
| risotto-de-homard | 54 | risotto-in-bianco |
| risotto-aux-saint-jacques-et-fleurs-de-courgette | 62 | risotto-in-bianco |
| risotto-aux-pois-casses-bulots-et-basilic | 65 | risotto-in-bianco |
| risotto-aux-langoustines-radicchio-et-provola | 69 | risotto-a-la-chicoree-de-trevise |
| risotto-au-safran-et-au-chapon-de-mer | 78 | risotto-alla-milanese |
| risotto-aux-huitres | 93 | risotto-in-bianco |
| risotto-au-citron-et-aux-ormeaux | 113 | risotto-au-citron |
| risotto-a-l-agneau | 24 | risotto-in-bianco |
| risotto-au-magret-de-canard-et-aux-cerises | 26-27 | risotto-in-bianco |
| risotto-aux-cuisses-de-grenouille | 29 | risotto-in-bianco |
| risotto-au-poulet | 81 | risotto-in-bianco |
| risotto-aux-foies-de-volaille | 85 | risotto-au-poulet |
| risotto-a-la-grive-et-aux-raisins | 86-87 | risotto-in-bianco |
| risotto-au-faisan-et-aux-truffes-noires | 106 | risotto-in-bianco, risotto-aux-truffes-noires |
| risotto-au-veau-et-a-l-orange | 110 | risotto-in-bianco |

Corrections et reclassements de la migration : `pasteis-de-nata` → pâte feuilletée ;
`crema-catalana` → `epaissir-a-l-amidon` (sur le feu, liée à la fécule) ; `tarte-au-citron-meringuee` → crème au
citron ; `tajine-d-agneau-aux-pruneaux` → aucun composant, profil ras-el-hanout ;
`creme-caramel` → composant caramel.

### Profils aromatiques

| slug | parent | origine | titre |
|---|---|---|---|
| bouquet-garni | — | FR | Bouquet garni |
| mirepoix | — | FR | Mirepoix |
| sofrito | mirepoix | ES | Sofrito |
| soffritto | sofrito | IT | Soffritto |
| basquaise | sofrito | FR | Basquaise |
| a-la-bourguignonne | — | FR | À la bourguignonne |
| a-la-flamande | — | BE | À la flamande |
| provencale | — | FR | Provençale |
| gremolata | — | IT | Gremolata |
| ras-el-hanout | — | MA | Ras-el-hanout |
| garam-masala | — | IN | Garam masala |
| chiles-mexicains | — | MX | Piments séchés mexicains |
| tex-mex | chiles-mexicains | US | Tex-mex |
| paprika-hongrois | — | HU | Paprika hongrois |
| vanille | — | — | Vanille |
| citron-cannelle | — | ES | Citron et cannelle |

### Familles d'ingrédients (fichiers du référentiel)

boeuf, veau, agneau, porc, volaille, gibier, poissons, oeufs, laitiers, matieres-grasses,
legumes, aromates (oignon, ail, échalote…), herbes, epices, fruits, fruits-secs, feculents
(farine, riz, pommes de terre, pain…), sucres (sucre, chocolat, miel…), alcools, liquides
(eau, bouillons), condiments (moutarde, vinaigre, câpres, olives, concentré de tomate…).
Environ 150 ingrédients en tout. Ingrédients de placard : sel, poivre, huile (neutre et d'olive),
beurre, farine, sucre, eau.
