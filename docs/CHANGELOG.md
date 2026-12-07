# Changelog

## 2.1.0

- First bundled pack: `seo` 1.0.0, an evidence-based organic search audit. Read-only by default, optional fixes in the working tree, 7 phases, ranked action list.

## 2.0.0

First release of the fork. From savvy-flow 1.2.0 and savvy-progress 1.2.1
(johnnyvizz/claude-kit, commit c871c15):

- Renamed to pzero-flow and pzero-progress (skill, agents, tools, settings).
- Packs: `/pzero-flow <pack>: <task>`, `/pzero-flow packs`, three lookup locations, template, `docs/PACKS.md`.
- House rules read from `~/.claude/pzero-flow/house-rules.md` and the project.
- Worker guardrails: no side effect outside the working tree without the user's quoted authorisation.
- Light tier on Sonnet at medium effort.
- French locale in the progress mod.
