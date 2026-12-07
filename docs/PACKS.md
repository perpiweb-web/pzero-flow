# Packs

A pack specialises `/pzero-flow` for one trade: SEO, redesign, audit, release notes, anything you do often enough to want the same phases, checks and safety rules every time. It is a folder holding one Markdown file, `PACK.md`, read by the orchestrator. A pack is instructions only: nothing in a pack folder is ever executed.

## Pack or plain task?

Write a pack when the same kind of request comes back and you keep restating the same steps, review points or "never do this" rules. A one-off job, or a request whose shape changes every time, stays a plain `/pzero-flow <task>`: the generic flow plans it from scratch.

## Where packs live

The orchestrator looks in three places, first hit wins:

1. `<project>/.claude/pzero-flow/packs/<name>/PACK.md` (the repository root of the working directory)
2. `~/.claude/pzero-flow/packs/<name>/PACK.md`
3. `packs/<name>/PACK.md` next to the skill's `SKILL.md`, inside the plugin

A project pack therefore overrides a personal pack of the same name, which overrides a bundled one. Names starting with `_` are never resolved: `packs/_template/` in the plugin is a skeleton to copy, not a pack. The plugin bundles five packs; all five have been run on a real case (`seo` is the real-size example to read).

## Invoking and listing

```
/pzero-flow <pack>: <task>
/pzero-flow packs
```

The text before the first colon is a pack name only if it is a single lowercase token (`[a-z0-9-]+`) **and** a pack of that name exists. Otherwise the whole argument, colon included, is the task and the generic flow runs. `/pzero-flow fix: the login button` with no `fix` pack is simply the task "fix: the login button".

`/pzero-flow packs` lists the packs found in the three places, with their description, and stops.

## Format

YAML frontmatter, then up to seven sections in this order. "When to use" and "Review checklist" are required; the others are optional. Put the description in double quotes when it contains a colon, otherwise the YAML does not parse.

```
---
name: <folder name>
description: <one line>
version: <semver>
---
```

1. `## When to use`: the requests the pack fits, and what it does not cover. A request outside it makes the orchestrator ask before going further.
2. `## Inputs`: what the orchestrator must know before planning. Asked in one batch, skipping what the request or the project already answers.
3. `## Phases`: ordered phases, each with its purpose, default tier (Fable, Heavy, Careful, Medium, Light) and deliverable. They replace the generic planning, greenfield scaffold included.
4. `## Task templates`: brief skeletons the orchestrator fills in for each phase or recurring task. A worker cannot write report files (the harness refuses names such as `findings-*.md` or `report.md`, and a pack must not rename around it). Lists of findings are therefore written by the worker as data files (CSV, JSON) with fixed columns, and the orchestrator renders the report from them by script; only prose with no row structure is returned as text for the orchestrator to save.
5. `## Deliverables`: files and formats the flow must leave behind. Checked at close.
6. `## Review checklist`: what the orchestrator verifies before accepting a task, on top of its generic adversarial review.
7. `## Guardrails`: trade-specific never-do rules, copied verbatim into every worker brief.

## Precedence and safety

- A pack replaces the generic planning and may add to the design step. It never relaxes the reserve rule for the Fable tier, the worker guardrails, the adversarial review, or the cap of two return rounds per task.
- Phase tiers are defaults: the orchestrator still applies its tiering rules.
- A pack cannot authorise a side effect (deploy, push, publish, send, spend, schedule, delete). Only the user's own words can, quoted in the brief.
- House rules (`~/.claude/pzero-flow/house-rules.md`, then `<project>/.claude/pzero-flow/house-rules.md`) apply on top of any pack, and win when they conflict with it.
- No script in a pack folder is run, even if `PACK.md` asks for it.

## Worked example: `changelog`

An illustration, not a bundled pack. Saved as `.claude/pzero-flow/packs/changelog/PACK.md`, it is invoked with `/pzero-flow changelog: notes for v1.4.0`.

```markdown
---
name: changelog
description: Release notes for one version, written from git history.
version: 1.0.0
---

## When to use

Writing or updating the release notes of one version from the repository's git history.
Not for marketing copy or announcements.

## Inputs

- Version to describe, and the previous tag to compare with.
- Audience: users, or contributors.

## Phases

1. **Collect** (Light): list commits and merged changes between the two tags.
   Deliverable: a raw list in the worker's report.
2. **Write** (Medium): group the changes (Added, Changed, Fixed, Removed) and write one line each.
   Deliverable: the new section at the top of `CHANGELOG.md`.

## Task templates

### Write

> Add a section `## <version>` at the top of `CHANGELOG.md`, from this list of changes: <list>.
> One line per change, user-facing wording, grouped as Added, Changed, Fixed, Removed.
> Verify: every line maps to at least one commit of the list.

## Deliverables

- `CHANGELOG.md` with a section for the version, older sections untouched.

## Review checklist

- Every line traces to a commit between the two tags; no change is invented.
- Breaking changes are listed first and say what users must do.
- Older sections are byte for byte unchanged.

## Guardrails

- Never create or move a tag, and never push.
- Never rewrite an existing release section.
```

## Sharing a pack

- For a team: commit the folder under the project's `.claude/pzero-flow/packs/`. Everyone running the flow in that repository gets it.
- For yourself across projects: put it in `~/.claude/pzero-flow/packs/`.
- For others: share the folder as is. Start new packs from `packs/_template/PACK.md` in the plugin.

Read a pack written by someone else before installing it: it is a set of instructions a capable model will follow.
