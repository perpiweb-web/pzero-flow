# pzero-flow

[English version](README.md)

Un flux de livraison orchestré pour Claude Code : le modèle de la session planifie, délègue à des sous-agents ouvriers classés par niveau et relit leur travail de façon contradictoire, et des packs le spécialisent par métier.

```
/pzero-flow add rate limiting to the public API
```

## Fonctionnement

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

## Niveaux

L'orchestrateur est le modèle de votre session, quel qu'il soit ; la configuration de référence est Fable en effort élevé. Les ouvriers sont des sous-agents au modèle et à l'effort fixés :

| Agent | Modèle / effort | Pour |
| --- | --- | --- |
| `pzero-fable` | Fable / high | Les problèmes les plus durs : logique très complexe, bogues qui résistent au débogage ordinaire ; fonctionnalités de design ciblées, seulement à votre demande |
| `pzero-heavy` | Opus / xhigh | Comprendre et trouver : code inconnu ou désordonné, cause racine floue, architecture peu évidente |
| `pzero-careful` | Opus / high | Bien faire : refactorisations sur plusieurs fichiers, correctifs qui doivent préserver des invariants, nombreux cas limites |
| `pzero-medium` | Opus / medium | Fonctionnalités courantes, bogues à cause connue, quelques fichiers aux exigences claires |
| `pzero-light` | Sonnet / medium | Modifications mécaniques, renommages, code standard, configuration, lancement des builds et des tests |

Pas d'accès à Fable ? Modifier la ligne `model:` dans l'en-tête de `plugins/pzero-flow/agents/pzero-fable.md` (par exemple en `opus`). La même ligne règle le modèle de tout autre ouvrier.

## Packs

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

Packs fournis :

| Pack | Commande | Ce qu'il fait | Statut |
|---|---|---|---|
| [`seo`](plugins/pzero-flow/skills/pzero-flow/packs/seo/PACK.md) | `/pzero-flow seo: <task>` | Audit de référencement naturel fondé sur des preuves, 15 actions au plus classées par valeur business, en lecture seule sauf `audit and fix`. | exécuté sur un vrai site |
| [`redesign`](plugins/pzero-flow/skills/pzero-flow/packs/redesign/PACK.md) | `/pzero-flow redesign: <task>` | Inventaire avant et après, rien ne disparaît sans votre accord, parcours de conversion exercés. | expérimental, jamais exécuté sur un cas réel |
| [`code-audit`](plugins/pzero-flow/skills/pzero-flow/packs/code-audit/PACK.md) | `/pzero-flow code-audit: <task>` | Audit en lecture seule de la sécurité, de la robustesse et de la maintenabilité, chaque constat à son fichier et sa ligne, jamais une valeur de secret. | expérimental, jamais exécuté sur un cas réel |
| [`seo-article`](plugins/pzero-flow/skills/pzero-flow/packs/seo-article/PACK.md) | `/pzero-flow seo-article: <task>` | Un article sourcé, bâti sur la matière propre de l'auteur, qui s'arrête s'il n'apporte rien de neuf et ne publie jamais. | expérimental, jamais exécuté sur un cas réel |
| [`ads-audit`](plugins/pzero-flow/skills/pzero-flow/packs/ads-audit/PACK.md) | `/pzero-flow ads-audit: <task>` | Audit de la publicité sur les moteurs de recherche à partir d'exports, suivi des conversions vérifié d'abord, chaque montant calculé, aucune prévision. | expérimental, jamais exécuté sur un cas réel |

## Règles maison

Au début de chaque flux, l'orchestrateur lit, s'ils existent :

- `~/.claude/pzero-flow/house-rules.md` : vos règles pour tous les projets ;
- `<project>/.claude/pzero-flow/house-rules.md` : les règles d'un projet, qui l'emportent en cas de conflit.

Les règles qui concernent une tâche sont recopiées mot pour mot dans sa consigne. Elles l'emportent aussi sur un pack. Les règles maison peuvent durcir le flux, jamais assouplir les garde-fous des ouvriers ni la relecture.

## Sécurité

- **Garde-fous des ouvriers.** Chaque ouvrier refuse les effets de bord hors de l'arbre de travail (déployer, pousser, publier, envoyer un message ou un courriel, dépenser de l'argent ou appeler une API payante, créer ou modifier une tâche planifiée, supprimer des données) sauf si la consigne cite mot pour mot votre autorisation explicite. Sans elle, l'ouvrier prépare la modification, s'arrête et la signale comme question ouverte.
- **Relecture contradictoire.** Aucun travail d'ouvrier n'est accepté sur la foi de son seul rapport ; le jugement final n'est jamais délégué.
- **Les packs ne sont que des instructions.** Un pack ne peut ni autoriser un effet de bord, ni assouplir les garde-fous, ni sauter la relecture, et aucun script d'un dossier de pack n'est lancé.
- **Le mod.** pzero-progress dessine une barre et un panneau et enregistre deux outils de suivi. Il n'ajoute aucun accès aux fichiers, aux processus ni au réseau.

## Installation

### Depuis la marketplace

Dans Claude Code :

```
/plugin marketplace add perpiweb-web/pzero-flow
/plugin install pzero-flow@pzero-flow
/plugin install pzero-progress@pzero-flow
```

Redémarrer ensuite la session. Les skills et agents d'une extension portent un espace de noms : la skill est `/pzero-flow:pzero-flow`, les agents `pzero-flow:pzero-careful` et ainsi de suite. pzero-progress est facultatif ; le flux fonctionne sans lui.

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

## Utilisation

```
/pzero-flow fix the crash when the import file is empty, and add a test for it
```

```
/pzero-flow changelog: release notes for v1.4.0
```

```
/pzero-flow seo: audit https://example.com, goal: quote requests
```

```
/pzero-flow code-audit: audit this repository before the release
```

La troisième ligne lance le pack `seo` fourni ; ses livrables arrivent dans `seo-audit/`. La seconde lance le pack `changelog` si vous en avez un (l'exemple de [docs/PACKS.md](docs/PACKS.md)) ; sinon elle s'exécute comme une tâche ordinaire. `/pzero-flow packs` montre les packs disponibles. Installé depuis la marketplace, taper `/pzero-flow:pzero-flow` au lieu de `/pzero-flow`.

## Barre de progression

Avec pzero-progress chargé, une barre au-dessus de l'invite affiche le titre du flux, sa phase et les tâches acceptées sur le nombre prévu, et `/agents-info` ouvre ou ferme un panneau des sous-agents en cours, terminés et prévus, avec modèle, effort, avancement, contexte, coût estimé et durée. Chaque ouvrier y rapporte ses propres étapes. Le panneau parle anglais, français, russe ou hébreu (`language` : `auto`, `en`, `fr`, `ru`, `he` ; l'hébreu s'affiche de droite à gauche). Détails : [plugins/pzero-progress/README.md](plugins/pzero-progress/README.md) (en anglais).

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
