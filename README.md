# pzero-flow

[Version française](README.fr.md)

Audits and deliverables for Claude Code where **every finding carries its evidence**. One command runs a trade's whole method: workers do the work, a second agent that did not do it tries to prove it wrong, and nothing is published, sent or changed online without your quoted yes.

```
/pzero-flow seo: audit https://example.com, goal: quote requests
```

Five trades are bundled. Each is a pack: fixed phases, fixed deliverables, a review checklist and guardrails.

| Trade | Command | What you get |
|---|---|---|
| [SEO audit](plugins/pzero-flow/skills/pzero-flow/packs/seo/PACK.md) | `/pzero-flow seo: audit https://example.com, goal: quote requests` | Crawls politely, then audits technique, content and internal linking. At most 15 actions ranked by business value. Read-only unless you ask for `audit and fix`. |
| [Paid search audit](plugins/pzero-flow/skills/pzero-flow/packs/ads-audit/PACK.md) | `/pzero-flow ads-audit: audit the exports in ./exports, goal: paid bookings` | Works from exported reports, never from the account. Conversion tracking is checked first; every amount is computed from the files, none is a forecast. |
| [SEO article](plugins/pzero-flow/skills/pzero-flow/packs/seo-article/PACK.md) | `/pzero-flow seo-article: write about migrating off WordPress, my notes are in ./notes` | One sourced article built on your own material. Stops if it brings nothing new. Fact-checked by an agent that did not write it. Never publishes. |
| [Redesign](plugins/pzero-flow/skills/pzero-flow/packs/redesign/PACK.md) | `/pzero-flow redesign: rework site/index.html, keep the look, fix what blocks contact` | Inventory before and after: nothing disappears without your yes. Contact and purchase paths are exercised, not assumed. |
| [Code audit](plugins/pzero-flow/skills/pzero-flow/packs/code-audit/PACK.md) | `/pzero-flow code-audit: audit this repository before the release` | Read-only audit for security, robustness and maintainability. Every finding at file and line. Never prints a secret value. |

Each pack has been run on one real case, and its rules were corrected from what that run got wrong. The engine underneath is a general orchestrator: without a pack, `/pzero-flow <task>` plans, delegates and reviews any development task.

## Install

### From the marketplace

In Claude Code:

```
/plugin marketplace add perpiweb-web/pzero-flow
/plugin install pzero-flow@pzero-flow
/plugin install pzero-progress@pzero-flow
```

Restart the session afterwards. Plugin skills and agents are namespaced: the skill is `/pzero-flow:pzero-flow`, the agents `pzero-flow:pzero-careful` and so on. pzero-progress is optional; the flow runs without it.

Without the plugin system, or if the progress mod does not show up: [install by hand](#by-hand).

## What each pack produces

Excerpts below are written on a made-up site, in the exact format the packs use.

### SEO audit

Phases: inventory, technical audit, content and intent, internal linking, then a ranked action list. `audit and fix` adds a fix and a verify phase for the actions you pick.

Deliverables in `seo-audit/`: `inventory.csv`, `links.csv`, three `findings-*.csv` with their rendered `.md`, `proposed-links.csv`, and `actions.md` (data limits, decisions that are yours, then at most 15 actions). A finding looks like this:

```
T3 [severity: major] https://example.com/services/ | Canonical points to a URL that redirects | evidence: <link rel="canonical" href="https://example.com/service/">; GET /service/ answers 301 to /services/ | method: inventory.csv, row of /services/, then one re-fetch of the canonical | fix: set the canonical to https://example.com/services/
```

Rankings, volumes and speed scores come from a file you provided or a tool that was run. Otherwise the pack writes "unknown". Pages edited in the last 60 days are flagged, not touched.

### Paid search audit

Phases: intake and normalisation of the exports, conversion tracking (first and alone), waste, structure and ads, then a ranked action list.

Deliverables in `ads-audit/`: normalised `data/*.csv`, `intake.md`, three `findings-*.csv` with their rendered `.md`, `negatives.csv`, and `actions.md`. A finding looks like this:

```
W2 [severity: major] Search - Generic / terms containing "free" | 41 search terms spent with no conversion | evidence: 212 clicks, 187.40 EUR, 0 conversions, 2026-01-01 to 2026-01-31, search_terms.csv where term contains "free" | method: _scripts/waste/themes.py | fix: add "free" as a phrase negative; tested against brand and converting terms, blocks none
```

While tracking is not proved trustworthy, no action raises a budget or a bid. The orchestrator recomputes figures with its own script, not the worker's.

### SEO article

Phases: research, cannibalisation check, an effort gate (does this article bring enough that the existing pages do not), draft, fact check by a new agent, on-page.

Deliverables in `article/<slug>/`: `research.md`, `facts.csv`, `overlap.md`, `outline.md`, `draft.md`, `claims.csv`, `on-page.md`, `handoff.md`. The fact check writes one row per claim:

```
excerpt,support,status
"The switch took six weeks, from the first export to the last redirect.",E2 (project log),supported
"Most sites lose a third of their traffic after a migration.",none,unsupported
```

A draft with an `unsupported` row goes back or loses the sentence. The drafter may not lend you an experience your material does not contain.

### Redesign

Phases: inventory before, diagnosis, a direction you approve line by line, build, inventory after and diff, conversion check.

Deliverables in `redesign/`: both inventories, `diff.csv`, `diagnosis.md`, `direction.md`, `conversion-check.md`, `changes.md`, screenshots before and after. The diff is the contract:

```
page,type,identifier,change,before,after,status,reason
index,form_field,phone,removed,optional,,unapproved,
index,heading,"Ten fields, one expert each",changed,h2,h2 (new wording),approved,"user: yes to the new title"
```

The flow does not close while a row is `unapproved`: you say yes, or the change is undone. Nothing is deployed.

### Code audit

Phases: map, then security, robustness and maintainability in parallel, then a ranked action list.

Deliverables in `code-audit/` (or outside the project if the folder could be deployed): `map.csv`, `map.md`, three `findings-*.csv` with their rendered `.md`, `actions.md`. A finding looks like this:

```
S2 [severity: major] api/upload.php:41 | The file name sent by the client reaches the write path unfiltered | evidence: move_uploaded_file($tmp, $dir . $_FILES['f']['name']) | method: read api/upload.php:30-45; proof script _scripts/security/traversal.py on made-up names | fix: build the name server-side and keep only an extension from an allow-list
```

Secrets are reported by location and kind, never by value. A vulnerability not traced from entry point to sink is labelled `suspected:`. Nothing in the project is changed, and a checksum proves it.

## What it does not do

- No score out of 100, no grade, no traffic or revenue forecast.
- No connection to your accounts: the audit packs read files you export. See [docs/DATA.md](docs/DATA.md) for the exports that help, and for optional connections.
- No deploy, push, publication, email, paid API call or deletion unless the brief quotes your authorisation word for word.
- No claim of maturity: each pack has one real run behind it. The findings-as-data format of the three audit packs has been run on one phase each.

## Bring your own data

The `seo` and `ads-audit` packs work with no connection at all: drop your Search Console, analytics or ad platform exports in a folder and name it in the task. [docs/DATA.md](docs/DATA.md) lists the exports worth providing per pack, and how to feed a pack from an MCP server you run yourself.

## Writing a prompt

The pack name, a colon, then the task:

```
/pzero-flow seo: audit https://example.com, goal: quote requests
```

| You type | What runs |
|---|---|
| `/pzero-flow packs` | lists the packs it finds, then stops |
| `/pzero-flow seo: <task>` | SEO audit, read-only |
| `/pzero-flow seo-article: <task>` | sourced article, never published |
| `/pzero-flow ads-audit: <task>` | paid search audit, from exports |
| `/pzero-flow code-audit: <task>` | code audit |
| `/pzero-flow redesign: <task>` | redesign, on a copy |
| `/pzero-flow <task>` | the generic flow, no pack |

Installed from the marketplace, type `/pzero-flow:pzero-flow` instead of `/pzero-flow`.

Three rules explain most misses:

- **The pack name is one lowercase word** (letters, digits, hyphens) right before the first colon. `SEO: ...` or `seo audit: ...` load no pack: the whole line becomes a generic task.
- **An unknown name does not stop the flow.** The generic flow runs and the plan says so in one line (`no pack "xxx" found, generic flow`). If you see that line, check the spelling with `/pzero-flow packs`.
- **Only the first colon counts.** The task can hold others (a `https://` address, `goal: ...`) as long as the pack name comes first.

In the task, say what the pack cannot guess: the site or folder to work on, where the exports are, and the scope (`internal linking only`, `security only`). The pack asks for the inputs still missing before it plans.

Without a pack, write the task as you would to a colleague:

```
/pzero-flow fix the crash when the import file is empty, and add a test for it
```

Your own packs use the same form: `/pzero-flow changelog: release notes for v1.4.0` runs the `changelog` pack if you have one (the example in [docs/PACKS.md](docs/PACKS.md)).

## Progress bar

With pzero-progress loaded, a bar above the prompt shows the flow's title, phase and accepted tasks out of planned, and `/agents-info` toggles a panel of running, finished and planned subagents with model, effort, task progress, context, estimated cost and time. Each worker reports its own steps to that panel. The panel speaks English, French, Russian or Hebrew (`language`: `auto`, `en`, `fr`, `ru`, `he`; Hebrew is drawn right to left). Details: [plugins/pzero-progress/README.md](plugins/pzero-progress/README.md).

## Under the hood

The packs sit on a general orchestration flow, usable on its own.

### How it works

1. The session model is the orchestrator. It reads the request, the project and your house rules, then writes a plan of self-contained tasks.
2. Design decisions stay with the orchestrator; workers never invent UI.
3. Each task goes to the cheapest worker tier that will get it right the first time. Independent tasks run in parallel.
4. Every worker report is treated as a claim: the orchestrator reads the diff, checks it against the brief, reruns cheap verifications, then accepts or returns it (two return rounds at most).
5. A pack, when you name one, replaces the generic planning with the phases, briefs, checklist and guardrails of a trade.

```
                    you: /pzero-flow [<pack>:] <task>
                                  |
                                  v
                 +----------------------------------+
                 |  orchestrator (session model)    |
                 |  plan, design, tiering           |
                 +----------------------------------+
                                  |
       +-----------+-------------+-------------+-----------+
       v           v             v             v           v
     fable       heavy        careful       medium       light
    Fable/high  Opus/xhigh   Opus/high   Opus/medium  Sonnet/medium
       |           |             |             |           |
       +-----------+-------------+-------------+-----------+
                                  |  reports
                                  v
                 +----------------------------------+
                 |  adversarial review              |
                 |  accept / return / escalate      |
                 +----------------------------------+
                        |                  |
                        v                  +--> back to a worker (max 2 rounds)
                  report to you
```

### Tiers

The orchestrator is whatever model your session runs; the reference setup is Fable at high effort. Workers are subagents with a fixed model and effort:

| Agent | Model / effort | Used for |
| --- | --- | --- |
| `pzero-fable` | Fable / high | The hardest problems: very complex logic, bugs that resist ordinary debugging; targeted design features, only when you ask for them |
| `pzero-heavy` | Opus / xhigh | Understand and find: unfamiliar or messy code, unclear root cause, non-obvious architecture |
| `pzero-careful` | Opus / high | Do it right: multi-file refactors, fixes that must preserve invariants, many edge cases |
| `pzero-medium` | Opus / medium | Standard feature work, bug fixes with a known cause, a few files with clear requirements |
| `pzero-light` | Sonnet / medium | Mechanical edits, renames, boilerplate, config, running builds and tests |

No access to Fable? Change the `model:` line in the frontmatter of `plugins/pzero-flow/agents/pzero-fable.md` (for example to `opus`). The same line sets the model of any other worker.

### Packs

A pack specialises the flow for one trade (SEO, redesign, audit, release notes) so the same phases, checks and safety rules apply every time. It is a folder holding one Markdown file, `PACK.md`, with sections for when to use it, inputs, phases, task templates, deliverables, a review checklist and guardrails. It contains instructions only: nothing in a pack folder is ever executed.

```
/pzero-flow <pack>: <task>
/pzero-flow packs
```

The first form runs a pack; the second lists the packs found. Packs are looked up in three places, first hit wins:

1. `<project>/.claude/pzero-flow/packs/<name>/PACK.md`
2. `~/.claude/pzero-flow/packs/<name>/PACK.md`
3. `packs/<name>/PACK.md` inside the plugin, next to the skill

If the word before the colon is not a known pack, the whole argument is the task and the generic flow runs. Format and a worked example: [docs/PACKS.md](docs/PACKS.md). Start from the [template](plugins/pzero-flow/skills/pzero-flow/packs/_template/PACK.md).

The bundled packs are listed at the top of this page.

### House rules

At the start of every flow the orchestrator reads, when they exist:

- `~/.claude/pzero-flow/house-rules.md`: your rules for every project;
- `<project>/.claude/pzero-flow/house-rules.md`: rules for one project, which win on conflict.

Rules that bear on a task are copied verbatim into its brief. They also win over a pack. House rules can tighten the flow, never relax the worker guardrails or the review.

### Safety

- **Worker guardrails.** Every worker refuses side effects outside the working tree (deploying, pushing, publishing, sending messages or email, spending money or calling a paid API, creating or changing scheduled jobs, deleting data) unless the brief quotes your explicit authorisation word for word. Without it, the worker prepares the change, stops and reports it as an open question.
- **Adversarial review.** No worker output is accepted on its report alone; final judgment is never delegated.
- **Packs are instructions only.** A pack cannot authorise a side effect, relax the guardrails or skip the review, and no script in a pack folder is run.
- **The mod.** pzero-progress draws a bar and a panel and registers two reporting tools. It adds no file, process or network access.

### By hand

```bash
git clone https://github.com/perpiweb-web/pzero-flow.git ~/pzero-flow
```

**The skill and agents** (no plugin system involved, names stay short: `/pzero-flow`, `pzero-careful`): copy their folders into your Claude Code config.

```bash
cp -R ~/pzero-flow/plugins/pzero-flow/skills/pzero-flow ~/.claude/skills/
```

```bash
cp ~/pzero-flow/plugins/pzero-flow/agents/*.md ~/.claude/agents/
```

**The mod**: load the folder for one session,

```bash
claude --plugin-dir ~/pzero-flow/plugins/pzero-progress
```

or for every session (including the desktop app) through `env` in `~/.claude/settings.json`. Several folders are separated with `:`; if the variable is already set, append to it rather than replacing it:

```json
{
  "env": {
    "CLAUDE_CODE_PLUGIN_DIRS": "~/pzero-flow/plugins/pzero-progress"
  }
}
```

`git pull` in the clone updates a mod loaded this way; copied skills and agents need copying again.

Mods are built on function hooks (`hooks/register.tsx`), an early-access Claude Code API: tested on Claude Code 2.1.337, and it may change between releases. If a mod installed from the marketplace does not show up, load it by hand as above.

## Repository layout

```
.claude-plugin/marketplace.json            the catalog `/plugin marketplace add` reads
plugins/pzero-flow/
  .claude-plugin/plugin.json               manifest
  skills/pzero-flow/SKILL.md               the orchestrator's playbook
  skills/pzero-flow/packs/_template/       pack skeleton, never resolved
  skills/pzero-flow/packs/<name>/        bundled packs: seo, redesign, code-audit, seo-article, ads-audit
  agents/pzero-*.md                        the five worker tiers
plugins/pzero-progress/
  .claude-plugin/plugin.json               manifest and settings
  hooks/hooks.json                         points at the hooks module
  hooks/register.tsx                       the mod itself
  hooks/*.test.ts, *.test.tsx              its tests
  types/index.d.ts                         its $.state contract
docs/PACKS.md                              pack format reference
docs/DATA.md                               exports worth providing, optional data connections
docs/SPEC.md, docs/PLAN.md                 specification and build plan
docs/CHANGELOG.md                          release history
filemap.md                                 one-line index of the repository
LICENSE, NOTICE
```

## Development

```bash
claude plugin validate .
claude plugin validate plugins/<name>
claude plugin test plugins/pzero-progress
```

The first checks the catalog, the second one plugin, the third runs the mod's tests.

## Credits

pzero-flow is a fork of [johnnyvizz/claude-kit](https://github.com/johnnyvizz/claude-kit) at commit `c871c15`, from its plugins savvy-flow 1.2.0 and savvy-progress 1.2.1, renamed and extended. The orchestrator playbook, the tiering, the adversarial review and the progress mod come from there. This fork adds packs, house rules, worker guardrails, the Sonnet light tier and the French locale. See [NOTICE](NOTICE).

## License

MIT. See [LICENSE](LICENSE).
