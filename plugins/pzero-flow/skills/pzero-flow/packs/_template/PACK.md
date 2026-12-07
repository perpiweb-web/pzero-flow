---
name: _template
description: One line naming the trade this pack covers and the kind of request it handles.
version: 0.1.0
---

# Pack template

Copy this folder to `<project>/.claude/pzero-flow/packs/<name>/` or `~/.claude/pzero-flow/packs/<name>/`, set `name` to the folder name (lowercase letters, digits, hyphens), then replace every section below. Names starting with `_` are never resolved, so this template never runs. Sections keep this order; all are optional except "When to use" and "Review checklist". Put the description in double quotes when it contains a colon, otherwise the YAML does not parse. Format reference: `docs/PACKS.md` in the pzero-flow repository.

## When to use

Required. The requests this pack fits, and what it does not cover.

Example: requests to <do the trade's main job> on an existing <kind of project>. Not for <neighbouring job>, which runs as a plain task.

## Inputs

What the orchestrator must know before planning. It asks for all of them in one batch, skipping those the request or the project already answers.

Example:
- Target: <URL, folder or file the work is about>.
- Scope: <what is in, what is out>.
- Constraint: <deadline, tone, format, or other limit>.

## Phases

Ordered phases, each with its purpose, default tier (Fable, Heavy, Careful, Medium, Light), and deliverable. They replace the generic planning.

Example:
1. **Survey** (Heavy): read <target> and list <findings>. Deliverable: `<path>/findings.csv`, written by the worker; the orchestrator renders `<path>/findings.md` from it by script.
2. **Apply** (Careful): change <files> according to the accepted findings. Deliverable: the changed files.
3. **Check** (Light): run <command> and report the result. Deliverable: the result in the final report.

## Task templates

Brief skeletons the orchestrator fills in, one per phase or recurring task. Placeholders in angle brackets. A worker cannot write report files (the harness refuses `findings-*.md` and `report.md`; never rename around it). Findings are data: the worker writes them as a CSV or JSON file with fixed columns, and the orchestrator renders the report from it with a short script, without retyping it. Only a deliverable with no row structure (a draft, a one-page summary) is returned as text for the orchestrator to save.

Example:

### Survey

> Goal: list <findings> for <target>. Read <sources>. Do not change any file.
> Write `<path>/findings.csv` with a CSV library, header `id,location,problem,fix`, one row per finding. Do not write any `.md` file and do not repeat the rows in your final report.
> Verify: every finding names a location that exists.

## Deliverables

Files and formats the flow must leave behind. Checked at close.

Example:
- `<path>/findings.md`: one line per finding, saved by the orchestrator.
- `<path>/report.md`: what changed, what was verified, what was left out.

## Review checklist

Required. What the orchestrator verifies before accepting a task, on top of the generic review.

Example:
- Every claim in the deliverable is backed by a file, a command output or a source.
- Nothing outside <scope> was changed.

## Guardrails

Trade-specific never-do rules, copied verbatim into every brief. They add to the worker guardrails, never replace them; a pack cannot authorise a side effect.

Example:
- Never <action that is costly or irreversible in this trade>.
- Never invent <data the trade depends on>; mark it unknown instead.
