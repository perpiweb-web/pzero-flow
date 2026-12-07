# Changelog

## Documentation, 2026-12-07

No plugin change (still 2.2.7).

- README and README.fr open on the five trades and on what sets the packs apart (every finding carries its evidence), with an output excerpt per pack on a made-up site; the engine moves to "Under the hood".
- New `docs/DATA.md`: the exports worth providing per pack, and how to feed a pack from a data server the user runs.
- "Usage" becomes "Writing a prompt" in both READMEs: the `<pack>: <task>` form, one line per bundled pack, and the three rules that decide whether a pack loads (one lowercase word, unknown name falls back to the generic flow, only the first colon counts).

## 2.2.7

Findings as data in the two other audit packs, each run on one real phase.

- seo pack 1.2.0: `findings-<area>.csv` for phases 2 to 4 (ids `T`, `C`, `L`), proposed links in their own `proposed-links.csv`, reports rendered by the orchestrator's script. Run on internal linking: 11 findings and 7 proposed links, a 21.6 kB report produced without retyping. The orchestrator reads the input files' headers before naming a column in a brief.
- ads-audit pack 1.1.0: `findings-<area>.csv` for phases 2 to 4 (ids `T`, `W`, `S`), `note` rows for the verdict and threshold, `needed` rows for the exports that would settle an open point. Run on structure: 11 findings, a 16.2 kB report, eight figures recomputed by an independent script. A caveat common to every amount is written once, in the note.
- `intake.md`, `map.md` and the two prose packs (redesign, seo-article) still come back as text.

## 2.2.6

Findings as data, in the engine.

- The harness refuses a subagent that writes a report file by name (`findings-*.md`, `report.md`), not by extension. The flow no longer has the orchestrator retype such reports, and never renames around the refusal: a list of findings is written by the worker as a CSV or JSON file with fixed columns, and the orchestrator renders the report from it with a short script after its spot-check.
- code-audit pack 1.1.0 is the first converted: `findings-<area>.csv` (`id,kind,severity,location,problem,evidence,method,fix`), stable finding ids, rendered `findings-<area>.md`. Run on one real phase (security): a 16.8 kB report produced without retyping a line.
- Pack template and `docs/PACKS.md` updated. The four other bundled packs still return their reports as text.

## 2.2.5

redesign pack 1.0.0, after its first run on a real landing page. All five bundled packs have now been run on real cases.

- Inventory covers what a restyle breaks silently (script behaviours, form handler fields, asset cache parameters, media queries), and keys carry no line number, byte size or class.
- Diff has a third status, `artefact`, proven in the source; added rows are diffed too.
- Approving a lot does not approve new copy written during the build; the orchestrator's own late changes go through the same diff.
- Conversion check compares the request body before and after, tests new markup against old cached assets, checks that tightened client validation refuses nothing the server accepts, and runs a mail-sending handler only on a copy with sending neutralised.
- Diagnosis measures contrast at the worst moment of a moving background and checks reduced motion, no-JavaScript and keyboard use.
- Phases 1 and 2, then 5 and 6, run in parallel; work happens on a frozen copy when the project is live or shared.

## 2.2.4

seo-article pack 1.0.0, after its first run on a real article:

- Fact check is adversarial: two new statuses, `weakened` (a quantifier, duration, cause or total stretched beyond its source) and `untested`; own elements are re-opened at their project source, and every command the article gives is run on a local fixture.
- The drafter returns a trace block (ids per paragraph), may not lend the author thoughts or gestures no own element contains, and may not give a command it has not run.
- The effort gate records what each own element does not establish (cause, origin, start date, duration).
- A few external facts are re-read by an agent that has not seen `facts.csv` (modal verbs: "can" is not "must").
- Phases 5 and 6 run in parallel; new On-page task template.
- The handoff always lists disclosures about the user's own systems, bounded durations and anything implied fixed that is not.

## 2.2.3

- ads-audit pack 1.0.1: the account's change log or notes are read before the tracking phase, so a logged decision is reported as known, not as a discovery.

## 2.2.2

ads-audit pack 1.0.0, after its first run on a real account:

- New "Web analytics export" input; exports may also come from a reporting tool or a JSON API dump.
- Intake reports the limits of the data source (row caps, mixed positive and negative keywords, bucketed values, unsplit tables) and never copies token or key fields.
- Conversion tracking gets explicit methods: conversions per click by period, daily correlation with analytics events, decomposition of conversion value, platform value against analytics revenue; findings end with the exports that would settle the rest.
- Severity defined once; a relevance question is never `critical` and goes to "Decisions for the user".
- Waste without a search terms report becomes questions grouped by theme; automated campaigns state the share of spend that cannot be analysed.
- Structure checks spend regimes by period and never judges a pace against the current budget without its change history.
- No customer identifier, name or transaction id in findings; the orchestrator recomputes with its own independent script.

## 2.2.1

code-audit pack 1.0.0, after its first run on a real project:

- New "Deliverables folder" input; the folder is moved outside the project when a deploy script or the ignore rules could ship it.
- Baseline from a checksum listing when the project has no git repository of its own; `actions.md` says which was used.
- Anything that depends on the deployed state is labelled `not verified on the server`, with the user's own check in the limits.
- The map lists hidden files and access rule files, with the rule behind every "served" or "denied", checked by the orchestrator before phases 2 to 4.
- Workers may run small isolated proof scripts on made-up inputs, and count error kinds in the project's logs when allowed.
- Duplicates across the three audits are merged into one action; refused reads become `not qualified` and a decision for the user.
- Small projects drop one tier; documentation contradictions are `minor` unless they cause a wrong operation; no secret store outside the repository is opened.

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
