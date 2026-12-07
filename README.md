# pzero-flow

[Version française](README.fr.md)

An orchestrated delivery flow for Claude Code: the session model plans, delegates to tiered worker subagents and adversarially reviews their work, and packs specialise it per trade.

```
/pzero-flow add rate limiting to the public API
```

## How it works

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

## Tiers

The orchestrator is whatever model your session runs; the reference setup is Fable at high effort. Workers are subagents with a fixed model and effort:

| Agent | Model / effort | Used for |
| --- | --- | --- |
| `pzero-fable` | Fable / high | The hardest problems: very complex logic, bugs that resist ordinary debugging; targeted design features, only when you ask for them |
| `pzero-heavy` | Opus / xhigh | Understand and find: unfamiliar or messy code, unclear root cause, non-obvious architecture |
| `pzero-careful` | Opus / high | Do it right: multi-file refactors, fixes that must preserve invariants, many edge cases |
| `pzero-medium` | Opus / medium | Standard feature work, bug fixes with a known cause, a few files with clear requirements |
| `pzero-light` | Sonnet / medium | Mechanical edits, renames, boilerplate, config, running builds and tests |

No access to Fable? Change the `model:` line in the frontmatter of `plugins/pzero-flow/agents/pzero-fable.md` (for example to `opus`). The same line sets the model of any other worker.

## Packs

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

Bundled packs:

| Pack | Command | What it does | Status |
|---|---|---|---|
| [`seo`](plugins/pzero-flow/skills/pzero-flow/packs/seo/PACK.md) | `/pzero-flow seo: <task>` | Evidence-based organic search audit, at most 15 actions ranked by business value, read-only unless `audit and fix`. | run on a real site |
| [`redesign`](plugins/pzero-flow/skills/pzero-flow/packs/redesign/PACK.md) | `/pzero-flow redesign: <task>` | Inventory before and after, nothing disappears without the user's yes, conversion paths exercised. | experimental, not yet run on a real case |
| [`code-audit`](plugins/pzero-flow/skills/pzero-flow/packs/code-audit/PACK.md) | `/pzero-flow code-audit: <task>` | Read-only audit for security, robustness and maintainability, every finding at file and line, never a secret value. | experimental, not yet run on a real case |
| [`seo-article`](plugins/pzero-flow/skills/pzero-flow/packs/seo-article/PACK.md) | `/pzero-flow seo-article: <task>` | One sourced article built on the author's own material, stops if it brings nothing new, never publishes. | experimental, not yet run on a real case |
| [`ads-audit`](plugins/pzero-flow/skills/pzero-flow/packs/ads-audit/PACK.md) | `/pzero-flow ads-audit: <task>` | Paid search audit from exports, tracking checked first, every amount computed, never forecast. | experimental, not yet run on a real case |

## House rules

At the start of every flow the orchestrator reads, when they exist:

- `~/.claude/pzero-flow/house-rules.md`: your rules for every project;
- `<project>/.claude/pzero-flow/house-rules.md`: rules for one project, which win on conflict.

Rules that bear on a task are copied verbatim into its brief. They also win over a pack. House rules can tighten the flow, never relax the worker guardrails or the review.

## Safety

- **Worker guardrails.** Every worker refuses side effects outside the working tree (deploying, pushing, publishing, sending messages or email, spending money or calling a paid API, creating or changing scheduled jobs, deleting data) unless the brief quotes your explicit authorisation word for word. Without it, the worker prepares the change, stops and reports it as an open question.
- **Adversarial review.** No worker output is accepted on its report alone; final judgment is never delegated.
- **Packs are instructions only.** A pack cannot authorise a side effect, relax the guardrails or skip the review, and no script in a pack folder is run.
- **The mod.** pzero-progress draws a bar and a panel and registers two reporting tools. It adds no file, process or network access.

## Install

### From the marketplace

In Claude Code:

```
/plugin marketplace add perpiweb-web/pzero-flow
/plugin install pzero-flow@pzero-flow
/plugin install pzero-progress@pzero-flow
```

Restart the session afterwards. Plugin skills and agents are namespaced: the skill is `/pzero-flow:pzero-flow`, the agents `pzero-flow:pzero-careful` and so on. pzero-progress is optional; the flow runs without it.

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

## Usage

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

The third line runs the bundled `seo` pack; its deliverables land in `seo-audit/`. The second runs the `changelog` pack if you have one (the example in [docs/PACKS.md](docs/PACKS.md)); otherwise it runs as a plain task. `/pzero-flow packs` shows which packs are available. Installed from the marketplace, type `/pzero-flow:pzero-flow` instead of `/pzero-flow`.

## Progress bar

With pzero-progress loaded, a bar above the prompt shows the flow's title, phase and accepted tasks out of planned, and `/agents-info` toggles a panel of running, finished and planned subagents with model, effort, task progress, context, estimated cost and time. Each worker reports its own steps to that panel. The panel speaks English, French, Russian or Hebrew (`language`: `auto`, `en`, `fr`, `ru`, `he`; Hebrew is drawn right to left). Details: [plugins/pzero-progress/README.md](plugins/pzero-progress/README.md).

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
