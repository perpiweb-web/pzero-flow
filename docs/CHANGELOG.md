# Changelog

## 2.2.0

Four experimental packs, never run on a real case yet (version 0.9.0):

- `redesign`: redesigns existing pages or screens with an inventory before and after; nothing disappears without the user's yes.
- `code-audit`: read-only audit of a codebase for security, robustness and maintainability; every finding at file and line, never a secret value.
- `seo-article`: one sourced article built on the author's own material; stops if it brings nothing new, never publishes.
- `ads-audit`: read-only paid search audit from exported reports; every amount computed from the exports, never a forecast.
- Pack descriptions that contain a colon must be quoted in the frontmatter, otherwise the YAML does not parse.

## 2.1.1

seo pack 1.1.0, after its first run on a real site:

- Phases 2 to 4 return their findings as text; the orchestrator saves each file after its spot-check, with a `## Verification` section.
- `links.csv` gains a `zone` column; `inlinks` splits into `inlinks_total` and `inlinks_main`; internal linking works on in-content links.
- Crawl order puts sitemap URLs first, and the report lists what the page cap left out.
- Provided data: any tabular or JSON export, with its coverage and limits stated; recent changes derived from `git log`; new "Known and intentional" input.
- Every findings file ends with `## Checked, nothing found`; internal linking may propose up to 25 links.
- Explicit re-fetch budget for phases 2 to 4, never a guessed path; findings and `actions.md` in the user's language.
- `actions.md` opens with data limits and decisions for the user; content audit flags unverifiable claims and announced but missing content.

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
