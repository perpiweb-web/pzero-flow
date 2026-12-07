# pzero-flow

An orchestrated delivery flow for Claude Code. Run `/pzero-flow <task>` (`/pzero-flow:pzero-flow` when installed as a plugin): the session model plans, owns design, delegates implementation to tiered worker subagents and adversarially reviews what they return.

## Install

```
/plugin marketplace add perpiweb-web/pzero-flow
/plugin install pzero-flow@pzero-flow
```

Restart the session afterwards. To install by hand instead, see the [repository README](../../README.md#by-hand).

## What ships

- **Skill** `pzero-flow`: the orchestrator's playbook ([skills/pzero-flow/SKILL.md](skills/pzero-flow/SKILL.md)).
- **Agents** by tier, cheapest that gets the task right first time:

  | Agent | Model / effort | For |
  | --- | --- | --- |
  | `pzero-fable` | Fable / high | the hardest logic and bugs; design features on request |
  | `pzero-heavy` | Opus / xhigh | unfamiliar code, unclear root cause |
  | `pzero-careful` | Opus / high | delicate but well-understood changes |
  | `pzero-medium` | Opus / medium | standard feature work |
  | `pzero-light` | Sonnet / medium | mechanical edits, builds, tests |

  The orchestrator is the session model (reference setup: Fable, high effort). `pzero-fable` runs on the Fable model; without access to it, change `model:` in [agents/pzero-fable.md](agents/pzero-fable.md) (say, to `opus`).

- **Pack template** ([skills/pzero-flow/packs/_template/PACK.md](skills/pzero-flow/packs/_template/PACK.md)). This release bundles five packs: [`seo`](skills/pzero-flow/packs/seo/PACK.md), [`redesign`](skills/pzero-flow/packs/redesign/PACK.md), [`code-audit`](skills/pzero-flow/packs/code-audit/PACK.md), [`seo-article`](skills/pzero-flow/packs/seo-article/PACK.md) and [`ads-audit`](skills/pzero-flow/packs/ads-audit/PACK.md); `seo` and `code-audit` have been run on a real case, the three others (`redesign`, `seo-article`, `ads-audit`) are experimental.

## Packs and house rules

`/pzero-flow <pack>: <task>` runs the flow with a pack: a `PACK.md` of phases, brief templates, a review checklist and guardrails for one trade. `/pzero-flow packs` lists the packs found in `<project>/.claude/pzero-flow/packs/`, `~/.claude/pzero-flow/packs/` and the plugin's `packs/` folder. Packs are instructions only. Format: [docs/PACKS.md](../../docs/PACKS.md).

House rules in `~/.claude/pzero-flow/house-rules.md` and `<project>/.claude/pzero-flow/house-rules.md` are read at the start of every flow and copied into the briefs they bear on.

Every worker refuses side effects outside the working tree (deploy, push, publish, send, spend, schedule, delete) unless the brief quotes your explicit authorisation.

## With pzero-progress

The skill and the agents run fine alone. With the [pzero-progress](../pzero-progress) mod installed, the orchestrator reports the plan and accepted tasks to a progress bar above the prompt, and each worker reports its own steps to the agents panel. Without the mod those calls are skipped.

Full documentation is in the [repository README](../../README.md).
