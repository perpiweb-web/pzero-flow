# pzero-flow: specification

## Goal

A Claude Code marketplace repository shipping an orchestrated delivery flow that can be
specialised per trade ("packs"): SEO, redesign, audit, and so on. Fork of
`johnnyvizz/claude-kit` (MIT), plugins `savvy-flow` 1.2.0 and `savvy-progress` 1.2.1,
upstream commit `c871c15`. Renamed, extended, credited.

## Non-goals (v1)

- No bundled trade pack: v1 ships the pack system, a template and its documentation only.
- No `session-band` mod.
- No change to the visual design of the progress band and agents panel.
- No telemetry, no network access, no new `$.fs`, `$.process` or `$.model` call in the mod.

## Repository layout

```
.claude-plugin/marketplace.json     marketplace "pzero-flow", owner Position Zero
plugins/pzero-flow/                 skill + 5 agents, version 2.0.0
  .claude-plugin/plugin.json
  skills/pzero-flow/SKILL.md        orchestrator playbook
  skills/pzero-flow/packs/_template/PACK.md
  agents/pzero-{fable,heavy,careful,medium,light}.md
  README.md
plugins/pzero-progress/             mod, version 2.0.0 (fork of savvy-progress 1.2.1)
docs/PACKS.md                       pack format reference
README.md, README.fr.md, LICENSE, NOTICE
```

## Naming (applies everywhere, no `savvy` left except in credits)

| Upstream | Fork |
| --- | --- |
| skill `savvy-flow`, command `/savvy-flow` | `pzero-flow`, `/pzero-flow` |
| agents `savvy-<tier>` | `pzero-<tier>` |
| mod `savvy-progress` | `pzero-progress` |
| tools `mcp__savvy-progress__progress`, `__step` | `mcp__pzero-progress__progress`, `__step` |
| userConfig `autoOpen: savvy` | `autoOpen: pzero` |
| "Savvy Flow" / "savvy-flow pipeline" in prose | "Pzero Flow" / "pzero-flow pipeline" |

Author in manifests: `{ "name": "Position Zero", "url": "https://github.com/perpiweb-web" }`.
Repository URL: `https://github.com/perpiweb-web/pzero-flow`.

## Tiers

| Tier | Agent | Model / effort |
| --- | --- | --- |
| Fable | `pzero-fable` | `fable` / high |
| Heavy | `pzero-heavy` | `opus` / xhigh |
| Careful | `pzero-careful` | `opus` / high |
| Medium | `pzero-medium` | `opus` / medium |
| Light | `pzero-light` | `sonnet` / medium |

The orchestrator is the session model; reference setup is Fable at high effort. "Use for"
criteria are unchanged from upstream. Light moves from Opus/low to Sonnet/medium.

## Worker guardrails (new, in every agent file)

Added to the "Rules" list of each worker, same wording in all five:

- Side effects outside the working tree need the user's explicit authorisation, quoted in the
  brief: deploying, pushing, publishing, sending any message or email, spending money or
  calling a paid API, creating or changing scheduled jobs, deleting data. Without that quote,
  prepare the change, stop, and report it as an open question.
- Write the final report in the language of the brief.

## House rules (new, orchestrator)

At the start of a flow the orchestrator reads, when they exist,
`~/.claude/pzero-flow/house-rules.md` then `<project>/.claude/pzero-flow/house-rules.md`
(project wins on conflict). Rules that bear on a task are copied verbatim into its brief.
House rules can tighten the flow, never relax the worker guardrails or the review.

## Packs (new)

A pack specialises the flow for one trade. It is a folder `<name>/PACK.md`.

- **Invocation**: `/pzero-flow <pack>: <task>`. The text before the first colon is a pack name
  only if it is a single lowercase token (`[a-z0-9-]+`) that resolves to a pack; otherwise the
  whole argument is the task and the generic flow runs. `/pzero-flow packs` lists the packs
  found, with their description, and stops.
- **Resolution order**, first hit wins: `<project>/.claude/pzero-flow/packs/<name>/PACK.md`,
  `~/.claude/pzero-flow/packs/<name>/PACK.md`, `packs/<name>/PACK.md` next to SKILL.md.
  Names starting with `_` are never resolved.
- **PACK.md format**: YAML frontmatter `name`, `description` (one line), `version`; then these
  sections, in this order, each optional except the first and "Review checklist":
  1. `## When to use`: what requests the pack fits, and what it does not cover.
  2. `## Inputs`: what the orchestrator must know before planning; asked in one batch.
  3. `## Phases`: ordered phases, each with its purpose, default tier, and deliverable.
  4. `## Task templates`: reusable brief skeletons the orchestrator fills in.
  5. `## Deliverables`: files and formats the flow must leave behind.
  6. `## Review checklist`: what the orchestrator verifies before accepting a task.
  7. `## Guardrails`: trade-specific never-do rules, copied into every brief.
- **Precedence**: a pack replaces the generic planning (sections 1 and 1a of SKILL.md,
  greenfield scaffold included) with its phases, and may add to the design section. It never
  relaxes tiering heuristics' reserve rule for Fable, the worker guardrails, the adversarial
  review, or the two-return cap. Its review checklist is added to the generic review.
- A pack contains instructions only: no scripts are executed from a pack folder in v1.

## pzero-progress (mod)

Same behaviour and same accesses as savvy-progress 1.2.1 (`$.ui`, `$.state`, `$.clock`,
`$.tool.register`, reads `LANG` and the language setting). Changes: the renames above, a
French locale (`fr`) added next to `en`, `ru`, `he` and picked by `auto` for French, and the
Light tier labelled Sonnet / medium. Existing tests keep passing under `claude plugin test`.

## Credits and licence

MIT. `LICENSE` keeps upstream's copyright line and adds
`Copyright (c) 2026 Position Zero (Charles Albisson)`. `NOTICE` names the upstream repository,
commit and plugins. README carries a "Credits" section.

## Definition of done

- `claude plugin validate .` and on each plugin: no error.
- `claude plugin test plugins/pzero-progress` green.
- `grep -ri savvy` hits only LICENSE, NOTICE, credits sections and docs/SPEC.md.
- Installed from the local folder, `/pzero-flow` is listed, the five agents appear in the
  Agent tool, and both progress tools register.
