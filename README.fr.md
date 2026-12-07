# pzero-flow

[English version](README.md)

Des audits et des livrables pour Claude Code où **chaque constat porte sa preuve**. Une commande déroule toute la méthode d'un métier : des ouvriers font le travail, un second agent qui ne l'a pas fait cherche à le prendre en défaut, et rien n'est publié, envoyé ni modifié en ligne sans votre accord cité mot pour mot.

```
/pzero-flow seo: audit https://example.com, goal: quote requests
```

Cinq métiers sont fournis. Chacun est un pack : des phases fixes, des livrables fixes, une liste de contrôle de relecture et des garde-fous.

| Métier | Commande | Ce que vous obtenez |
|---|---|---|
| [Audit SEO](plugins/pzero-flow/skills/pzero-flow/packs/seo/PACK.md) | `/pzero-flow seo: audit https://example.com, goal: quote requests` | Explore le site poliment, puis audite la technique, le contenu et le maillage interne. 15 actions au plus, classées par valeur business. En lecture seule sauf si vous demandez `audit and fix`. |
| [Audit de publicité sur les moteurs](plugins/pzero-flow/skills/pzero-flow/packs/ads-audit/PACK.md) | `/pzero-flow ads-audit: audit the exports in ./exports, goal: paid bookings` | Travaille sur des rapports exportés, jamais sur le compte. Le suivi des conversions est vérifié en premier ; chaque montant est calculé sur les fichiers, aucun n'est une prévision. |
| [Article SEO](plugins/pzero-flow/skills/pzero-flow/packs/seo-article/PACK.md) | `/pzero-flow seo-article: write about migrating off WordPress, my notes are in ./notes` | Un article sourcé, bâti sur votre propre matière. S'arrête s'il n'apporte rien de neuf. Faits vérifiés par un agent qui ne l'a pas écrit. Ne publie jamais. |
| [Refonte](plugins/pzero-flow/skills/pzero-flow/packs/redesign/PACK.md) | `/pzero-flow redesign: rework site/index.html, keep the look, fix what blocks contact` | Inventaire avant et après : rien ne disparaît sans votre accord. Les parcours de contact et d'achat sont exercés, pas supposés. |
| [Audit de code](plugins/pzero-flow/skills/pzero-flow/packs/code-audit/PACK.md) | `/pzero-flow code-audit: audit this repository before the release` | Audit en lecture seule de la sécurité, de la robustesse et de la maintenabilité. Chaque constat à son fichier et sa ligne. N'affiche jamais une valeur de secret. |

Chaque pack a été essayé sur un cas réel, et ses règles ont été corrigées d'après ce que cet essai a raté. Le moteur en dessous est un orchestrateur généraliste : sans pack, `/pzero-flow <tâche>` planifie, délègue et relit n'importe quelle tâche de développement.

## Installation

### Depuis la marketplace

Dans Claude Code :

```
/plugin marketplace add perpiweb-web/pzero-flow
/plugin install pzero-flow@pzero-flow
/plugin install pzero-progress@pzero-flow
```

Redémarrer ensuite la session. Les skills et agents d'une extension portent un espace de noms : la skill est `/pzero-flow:pzero-flow`, les agents `pzero-flow:pzero-careful` et ainsi de suite. pzero-progress est facultatif ; le flux fonctionne sans lui.

Sans le système d'extensions, ou si le mod de progression n'apparaît pas : [installation à la main](#à-la-main).

## Ce que produit chaque pack

Les extraits ci-dessous sont écrits sur un site fictif, au format exact des packs (champs et gravités en anglais).

### Audit SEO

Phases : inventaire, audit technique, contenu et intention, maillage interne, puis une liste d'actions classées. Le mode `audit and fix` ajoute une phase de correction et une de vérification pour les actions que vous choisissez.

Livrables dans `seo-audit/` : `inventory.csv`, `links.csv`, trois `findings-*.csv` avec leur `.md` généré, `proposed-links.csv`, et `actions.md` (limites des données, décisions qui vous reviennent, puis 15 actions au plus). Un constat ressemble à ceci :

```
T3 [severity: major] https://example.com/services/ | Canonical points to a URL that redirects | evidence: <link rel="canonical" href="https://example.com/service/">; GET /service/ answers 301 to /services/ | method: inventory.csv, row of /services/, then one re-fetch of the canonical | fix: set the canonical to https://example.com/services/
```

Positions, volumes et scores de vitesse viennent d'un fichier fourni ou d'un outil réellement lancé. Sinon le pack écrit « unknown ». Une page modifiée depuis moins de 60 jours est signalée, pas touchée.

### Audit de publicité sur les moteurs

Phases : prise en main et normalisation des exports, suivi des conversions (en premier et seul), gaspillage, structure et annonces, puis une liste d'actions classées.

Livrables dans `ads-audit/` : `data/*.csv` normalisés, `intake.md`, trois `findings-*.csv` avec leur `.md` généré, `negatives.csv`, et `actions.md`. Un constat ressemble à ceci :

```
W2 [severity: major] Search - Generic / terms containing "free" | 41 search terms spent with no conversion | evidence: 212 clicks, 187.40 EUR, 0 conversions, 2026-01-01 to 2026-01-31, search_terms.csv where term contains "free" | method: _scripts/waste/themes.py | fix: add "free" as a phrase negative; tested against brand and converting terms, blocks none
```

Tant que le suivi n'est pas prouvé fiable, aucune action ne monte un budget ni une enchère. L'orchestrateur recalcule les chiffres avec son propre script, pas celui de l'ouvrier.

### Article SEO

Phases : recherche, contrôle de cannibalisation, seuil d'effort (cet article apporte-t-il assez de choses que les pages existantes n'ont pas), brouillon, vérification des faits par un nouvel agent, on-page.

Livrables dans `article/<slug>/` : `research.md`, `facts.csv`, `overlap.md`, `outline.md`, `draft.md`, `claims.csv`, `on-page.md`, `handoff.md`. La vérification écrit une ligne par affirmation :

```
excerpt,support,status
"The switch took six weeks, from the first export to the last redirect.",E2 (project log),supported
"Most sites lose a third of their traffic after a migration.",none,unsupported
```

Un brouillon qui garde une ligne `unsupported` repart en écriture ou perd la phrase. Le rédacteur n'a pas le droit de vous prêter une expérience que votre matière ne contient pas.

### Refonte

Phases : inventaire avant, diagnostic, une direction que vous approuvez ligne par ligne, construction, inventaire après et comparaison, contrôle des conversions.

Livrables dans `redesign/` : les deux inventaires, `diff.csv`, `diagnosis.md`, `direction.md`, `conversion-check.md`, `changes.md`, captures avant et après. La comparaison fait foi :

```
page,type,identifier,change,before,after,status,reason
index,form_field,phone,removed,optional,,unapproved,
index,heading,"Ten fields, one expert each",changed,h2,h2 (new wording),approved,"user: yes to the new title"
```

Le flux ne se clôt pas tant qu'une ligne est `unapproved` : vous dites oui, ou le changement est défait. Rien n'est déployé.

### Audit de code

Phases : carte du projet, puis sécurité, robustesse et maintenabilité en parallèle, puis une liste d'actions classées.

Livrables dans `code-audit/` (ou hors du projet si ce dossier pouvait partir en production) : `map.csv`, `map.md`, trois `findings-*.csv` avec leur `.md` généré, `actions.md`. Un constat ressemble à ceci :

```
S2 [severity: major] api/upload.php:41 | The file name sent by the client reaches the write path unfiltered | evidence: move_uploaded_file($tmp, $dir . $_FILES['f']['name']) | method: read api/upload.php:30-45; proof script _scripts/security/traversal.py on made-up names | fix: build the name server-side and keep only an extension from an allow-list
```

Un secret est signalé par son emplacement et sa nature, jamais par sa valeur. Une faille qui n'est pas tracée du point d'entrée jusqu'au puits porte la mention `suspected:`. Rien n'est modifié dans le projet, et une empreinte le prouve.

## Ce qu'il ne fait pas

- Aucune note sur 100, aucun score, aucune prévision de trafic ni de chiffre d'affaires.
- Aucune connexion à vos comptes : les packs d'audit lisent des fichiers que vous exportez. Voir [docs/DATA.md](docs/DATA.md) (en anglais) pour les exports utiles et les connexions facultatives.
- Aucun déploiement, push, publication, courriel, appel d'API payante ni suppression sans que la consigne cite votre autorisation mot pour mot.
- Aucune prétention de maturité : chaque pack a un seul essai réel derrière lui. Le format « constats en données » des trois packs d'audit a été essayé sur une phase chacun.

## Apporter ses données

Les packs `seo` et `ads-audit` fonctionnent sans aucune connexion : déposez vos exports Search Console, analytics ou régie publicitaire dans un dossier et nommez-le dans la tâche. [docs/DATA.md](docs/DATA.md) (en anglais) liste les exports utiles par pack, et la façon d'alimenter un pack depuis un serveur MCP que vous faites tourner vous-même.

## Écrire une consigne

Le nom du pack, deux-points, puis la tâche :

```
/pzero-flow seo: audit https://example.com, goal: quote requests
```

| Ce que vous tapez | Ce qui se lance |
|---|---|
| `/pzero-flow packs` | liste les packs trouvés, puis s'arrête |
| `/pzero-flow seo: <tâche>` | audit SEO, en lecture seule |
| `/pzero-flow seo-article: <tâche>` | article sourcé, jamais publié |
| `/pzero-flow ads-audit: <tâche>` | audit de publicité sur les moteurs, sur exports |
| `/pzero-flow code-audit: <tâche>` | audit de code |
| `/pzero-flow redesign: <tâche>` | refonte, sur une copie |
| `/pzero-flow <tâche>` | le flux générique, sans pack |

Installé depuis la marketplace, taper `/pzero-flow:pzero-flow` au lieu de `/pzero-flow`.

Trois règles expliquent la plupart des ratés :

- **Le nom du pack est un seul mot en minuscules** (lettres, chiffres, tirets), juste avant le premier deux-points. `SEO: ...` ou `seo audit: ...` ne chargent aucun pack : toute la ligne devient une tâche générique.
- **Un nom inconnu n'arrête pas le flux.** Le flux générique tourne et le plan le dit en une ligne (`no pack "xxx" found, generic flow`). Si cette ligne apparaît, vérifier l'orthographe avec `/pzero-flow packs`.
- **Seul le premier deux-points compte.** La tâche peut en contenir d'autres (une adresse en `https://`, `goal: ...`) tant que le nom du pack est devant.

Dans la tâche, dire ce que le pack ne peut pas deviner : le site ou le dossier à traiter, l'emplacement des exports, et le périmètre (`internal linking only`, `security only`). Le pack demande les entrées qui manquent encore avant de planifier.

Sans pack, écrire la tâche comme à un collègue :

```
/pzero-flow fix the crash when the import file is empty, and add a test for it
```

Vos propres packs s'appellent de la même façon : `/pzero-flow changelog: release notes for v1.4.0` lance le pack `changelog` si vous en avez un (l'exemple de [docs/PACKS.md](docs/PACKS.md)).

## Barre de progression

Avec pzero-progress chargé, une barre au-dessus de l'invite affiche le titre du flux, sa phase et les tâches acceptées sur le nombre prévu, et `/agents-info` ouvre ou ferme un panneau des sous-agents en cours, terminés et prévus, avec modèle, effort, avancement, contexte, coût estimé et durée. Chaque ouvrier y rapporte ses propres étapes. Le panneau parle anglais, français, russe ou hébreu (`language` : `auto`, `en`, `fr`, `ru`, `he` ; l'hébreu s'affiche de droite à gauche). Détails : [plugins/pzero-progress/README.md](plugins/pzero-progress/README.md) (en anglais).

## Sous le capot

Les packs reposent sur un flux d'orchestration généraliste, utilisable seul.

### Fonctionnement

1. Le modèle de la session est l'orchestrateur. Il lit la demande, le projet et vos règles maison, puis écrit un plan de tâches autonomes.
2. Les décisions de design restent à l'orchestrateur ; les ouvriers n'inventent jamais d'interface.
3. Chaque tâche part au niveau d'ouvrier le moins coûteux qui la réussira du premier coup. Les tâches indépendantes tournent en parallèle.
4. Chaque rapport d'ouvrier est traité comme une affirmation : l'orchestrateur lit le diff, le confronte à la consigne, relance les vérifications peu coûteuses, puis accepte la tâche ou la renvoie (deux renvois au plus).
5. Un pack, quand vous en nommez un, remplace la planification générique par les phases, consignes, liste de contrôle et garde-fous d'un métier.

```
                    vous : /pzero-flow [<pack>:] <tâche>
                                  |
                                  v
                 +----------------------------------+
                 |  orchestrateur (modèle session)  |
                 |  plan, design, choix du niveau   |
                 +----------------------------------+
                                  |
       +-----------+-------------+-------------+-----------+
       v           v             v             v           v
     fable       heavy        careful       medium       light
    Fable/high  Opus/xhigh   Opus/high   Opus/medium  Sonnet/medium
       |           |             |             |           |
       +-----------+-------------+-------------+-----------+
                                  |  rapports
                                  v
                 +----------------------------------+
                 |  relecture contradictoire        |
                 |  accepter / renvoyer / reprendre |
                 +----------------------------------+
                        |                  |
                        v                  +--> retour à un ouvrier (2 renvois au plus)
                 compte rendu pour vous
```

### Niveaux

L'orchestrateur est le modèle de votre session, quel qu'il soit ; la configuration de référence est Fable en effort élevé. Les ouvriers sont des sous-agents au modèle et à l'effort fixés :

| Agent | Modèle / effort | Pour |
| --- | --- | --- |
| `pzero-fable` | Fable / high | Les problèmes les plus durs : logique très complexe, bogues qui résistent au débogage ordinaire ; fonctionnalités de design ciblées, seulement à votre demande |
| `pzero-heavy` | Opus / xhigh | Comprendre et trouver : code inconnu ou désordonné, cause racine floue, architecture peu évidente |
| `pzero-careful` | Opus / high | Bien faire : refactorisations sur plusieurs fichiers, correctifs qui doivent préserver des invariants, nombreux cas limites |
| `pzero-medium` | Opus / medium | Fonctionnalités courantes, bogues à cause connue, quelques fichiers aux exigences claires |
| `pzero-light` | Sonnet / medium | Modifications mécaniques, renommages, code standard, configuration, lancement des builds et des tests |

Pas d'accès à Fable ? Modifier la ligne `model:` dans l'en-tête de `plugins/pzero-flow/agents/pzero-fable.md` (par exemple en `opus`). La même ligne règle le modèle de tout autre ouvrier.

### Packs

Un pack spécialise le flux pour un métier (SEO, refonte, audit, notes de version) afin que les mêmes phases, contrôles et règles de sécurité s'appliquent à chaque fois. C'est un dossier qui contient un seul fichier Markdown, `PACK.md`, avec des sections pour son champ d'usage, les informations à réunir, les phases, les modèles de consigne, les livrables, une liste de contrôle de relecture et des garde-fous. Il ne contient que des instructions : rien dans un dossier de pack n'est jamais exécuté.

```
/pzero-flow <pack>: <task>
/pzero-flow packs
```

La première forme lance un pack ; la seconde liste les packs trouvés. Les packs sont cherchés à trois endroits, le premier trouvé l'emporte :

1. `<project>/.claude/pzero-flow/packs/<name>/PACK.md`
2. `~/.claude/pzero-flow/packs/<name>/PACK.md`
3. `packs/<name>/PACK.md` dans l'extension, à côté de la skill

Si le mot avant les deux-points n'est pas un pack connu, tout l'argument devient la tâche et le flux générique s'exécute. Format et exemple complet : [docs/PACKS.md](docs/PACKS.md) (en anglais). Partir du [modèle](plugins/pzero-flow/skills/pzero-flow/packs/_template/PACK.md).

Les packs fournis sont listés en haut de cette page.

### Règles maison

Au début de chaque flux, l'orchestrateur lit, s'ils existent :

- `~/.claude/pzero-flow/house-rules.md` : vos règles pour tous les projets ;
- `<project>/.claude/pzero-flow/house-rules.md` : les règles d'un projet, qui l'emportent en cas de conflit.

Les règles qui concernent une tâche sont recopiées mot pour mot dans sa consigne. Elles l'emportent aussi sur un pack. Les règles maison peuvent durcir le flux, jamais assouplir les garde-fous des ouvriers ni la relecture.

### Sécurité

- **Garde-fous des ouvriers.** Chaque ouvrier refuse les effets de bord hors de l'arbre de travail (déployer, pousser, publier, envoyer un message ou un courriel, dépenser de l'argent ou appeler une API payante, créer ou modifier une tâche planifiée, supprimer des données) sauf si la consigne cite mot pour mot votre autorisation explicite. Sans elle, l'ouvrier prépare la modification, s'arrête et la signale comme question ouverte.
- **Relecture contradictoire.** Aucun travail d'ouvrier n'est accepté sur la foi de son seul rapport ; le jugement final n'est jamais délégué.
- **Les packs ne sont que des instructions.** Un pack ne peut ni autoriser un effet de bord, ni assouplir les garde-fous, ni sauter la relecture, et aucun script d'un dossier de pack n'est lancé.
- **Le mod.** pzero-progress dessine une barre et un panneau et enregistre deux outils de suivi. Il n'ajoute aucun accès aux fichiers, aux processus ni au réseau.

### À la main

```bash
git clone https://github.com/perpiweb-web/pzero-flow.git ~/pzero-flow
```

**La skill et les agents** (sans système d'extensions, les noms restent courts : `/pzero-flow`, `pzero-careful`) : copier leurs dossiers dans la configuration de Claude Code.

```bash
cp -R ~/pzero-flow/plugins/pzero-flow/skills/pzero-flow ~/.claude/skills/
```

```bash
cp ~/pzero-flow/plugins/pzero-flow/agents/*.md ~/.claude/agents/
```

**Le mod** : charger le dossier pour une session,

```bash
claude --plugin-dir ~/pzero-flow/plugins/pzero-progress
```

ou pour toutes les sessions (application de bureau comprise) par `env` dans `~/.claude/settings.json`. Plusieurs dossiers se séparent par `:` ; si la variable existe déjà, y ajouter le chemin au lieu de la remplacer :

```json
{
  "env": {
    "CLAUDE_CODE_PLUGIN_DIRS": "~/pzero-flow/plugins/pzero-progress"
  }
}
```

Un `git pull` dans le clone met à jour un mod chargé ainsi ; la skill et les agents copiés doivent être recopiés.

Les mods reposent sur les hooks de fonction (`hooks/register.tsx`), une API de Claude Code en accès anticipé : testé sur Claude Code 2.1.337, elle peut changer d'une version à l'autre. Si un mod installé depuis la marketplace n'apparaît pas, le charger à la main comme ci-dessus.

## Organisation du dépôt

```
.claude-plugin/marketplace.json            le catalogue lu par `/plugin marketplace add`
plugins/pzero-flow/
  .claude-plugin/plugin.json               manifeste
  skills/pzero-flow/SKILL.md               les consignes de l'orchestrateur
  skills/pzero-flow/packs/_template/       squelette de pack, jamais résolu
  skills/pzero-flow/packs/<name>/        packs fournis : seo, redesign, code-audit, seo-article, ads-audit
  agents/pzero-*.md                        les cinq niveaux d'ouvriers
plugins/pzero-progress/
  .claude-plugin/plugin.json               manifeste et réglages
  hooks/hooks.json                         pointe vers le module de hooks
  hooks/register.tsx                       le mod lui-même
  hooks/*.test.ts, *.test.tsx              ses tests
  types/index.d.ts                         son contrat $.state
docs/PACKS.md                              référence du format de pack
docs/DATA.md                               exports utiles, connexions de données facultatives
docs/SPEC.md, docs/PLAN.md                 spécification et plan de construction
docs/CHANGELOG.md                          historique des versions
filemap.md                                 index du dépôt, une ligne par fichier
LICENSE, NOTICE
```

## Développement

```bash
claude plugin validate .
claude plugin validate plugins/<name>
claude plugin test plugins/pzero-progress
```

La première commande vérifie le catalogue, la deuxième une extension, la troisième lance les tests du mod.

## Crédits

pzero-flow est un fork de [johnnyvizz/claude-kit](https://github.com/johnnyvizz/claude-kit) au commit `c871c15`, à partir de ses extensions savvy-flow 1.2.0 et savvy-progress 1.2.1, renommées et enrichies. Les consignes de l'orchestrateur, les niveaux, la relecture contradictoire et le mod de progression en viennent. Ce fork ajoute les packs, les règles maison, les garde-fous des ouvriers, le niveau léger sur Sonnet et la langue française. Voir [NOTICE](NOTICE).

## Licence

MIT. Voir [LICENSE](LICENSE).
