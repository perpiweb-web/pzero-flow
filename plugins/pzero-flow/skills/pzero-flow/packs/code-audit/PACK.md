---
name: code-audit
description: "Read-only, evidence-based audit of a codebase for security, robustness and maintainability, ending in a ranked action list."
version: 1.1.0
---

## When to use

Auditing a project in the working tree for security, robustness and maintainability: before a release, before a handover, or after an incident. The audit is read-only and changes nothing; fixes run afterwards as plain `/pzero-flow` tasks, one per picked action of `actions.md`.

Not for: fixing (plain tasks), a penetration test of a live system, a licence or legal review, a performance benchmark.

The pack is tool-agnostic. It works with the shell, the files of the working tree, git, and the tools already installed in the project. It names no vendor and needs no paid tool. A check whose tool is not available is written "unknown", never estimated.

Field names and severities stay in English; findings text and `actions.md` are written in the user's language.

## Inputs

Ask in one batch; skip what the request or the project already answers.

1. **Scope**: repository path, and what to exclude (vendored code, generated files, build output).
2. **Purpose and stakes**: what the software does, and what matters most: money, personal data, uptime, reputation.
3. **Exposure**: public web, internal, CLI, scheduled jobs; where it is deployed, in words. The audit never connects to it.
4. **Tests, dependencies and logs**: may the test suite be run, and with which exact command; may dependencies already installed be used; may the project's own logs be read. Nothing is installed by the audit.
5. **Known and intentional**: things not to report. Copied into every audit brief.
6. **Incidents and suspicions**: recent incidents or suspected areas, if any.
7. **Deliverables folder**: default `code-audit/` at the project root, or a path outside the project.

## Phases

All deliverables go in the deliverables folder (`code-audit/` by default; every `code-audit/` path below means that folder); scratch scripts go in its `_scripts/<phase>/`. Before phase 1, the orchestrator reads the deploy scripts and ignore rules: if the folder could be deployed, committed by default or served, it is placed outside the project, or the user is told which exclusion to add.

Baseline, before phase 1: `git status --porcelain` if the project has its own git repository; otherwise a checksum listing of the project's files, excluding databases, logs and generated output. At close, everything outside the deliverables folder must match it.

Phase 1 runs first; phases 2, 3 and 4 then run in parallel, working from the map; phase 5 waits for all three. Workers write data files (CSV, JSON) and scratch scripts, never report files. Findings are data: each of phases 2, 3 and 4 writes one `findings-<area>.csv`, and the orchestrator renders the matching `findings-<area>.md` from it with a short script of its own, after the spot-check, without retyping a line. Only the map summary, which has no row structure, comes back as text.

Proof scripts: a worker may write and run small isolated scripts in its scratch folder that reproduce one function's behaviour on made-up inputs (in-memory or temporary data, no project file touched, no network). A finding proved this way cites the script.

Logs: if the user allowed reading them, a worker may count error kinds (never print a line that may hold a secret; mask long tokens). What a log shows has already happened and outranks what is only possible. Otherwise, log sizes only.

Refused reads: when the session's permission layer refuses a read or a command, the worker does not retry another way; it writes `not qualified` with the reason, and the item goes to "Decisions for the user".

Server state: the audit is offline. Any finding or clean check that depends on the deployed state (a file actually denied over HTTP, a server setting, the real scheduler line, sizes on the server) is labelled `not verified on the server`.

**Critical paths**: after phase 1, the orchestrator names them from the map: the entry points and modules that touch what the user said matters most, plus the incidents and suspected areas. The same list goes into briefs 2, 3 and 4.

Every finding carries a location (file:line), the observed evidence (code excerpt, command output, value) and the method that produced it. A vulnerability not traced from entry point to sink is labelled `suspected:` at the start of its problem field.

Severity: `critical` = exploitable or losing data now on a critical path; `major` = a real defect with a plausible trigger; `minor` = everything else worth fixing. A documentation contradiction is `minor`, unless following the wrong document would cause a wrong operation (then `major`).

1. **Map** (Light)
   - Purpose: languages and sizes; entry points (routes, CLI commands, scheduled jobs, webhooks); dependency manifests and lockfiles; configuration and environment files (names only, never contents); tests and how they run; CI and deploy scripts; files served from a web root.
   - List hidden files and folders too: dotfiles, access rule files in subfolders. For each file said to be served or denied over HTTP, state the rule and its location.
   - Deliverable: `code-audit/map.csv` (path, kind, note), written by the worker.
   - Deliverable: a one-page summary returned as text, saved as `code-audit/map.md`.
2. **Security** (Heavy)
   - Secrets committed in the tree or in git history: location (file:line, or commit and path) and kind, never the value.
   - Files a web server could expose, given the map: environment files, backups, databases, dumps, source maps, dotfiles.
   - Input handling on each entry point: injection, path traversal, unsafe deserialisation, missing authentication or authorisation, cross-site issues.
   - Outbound calls built from user input; unsafe defaults and debug switches.
   - Dependency vulnerabilities only if an offline advisory database or audit command already present in the project can run without network access; otherwise "unknown".
   - Deliverable: `code-audit/findings-security.csv`, written by the worker.
3. **Robustness** (Careful)
   - On the critical paths: error handling that swallows failures; network calls without timeout or retry; scheduled jobs without lock or time limit; non-atomic writes and data-loss risks; concurrency on shared state; unbounded loops or memory; money or quota spent without a cap or a kill switch.
   - Deliverable: `code-audit/findings-robustness.csv`, written by the worker.
4. **Maintainability and tests** (Medium)
   - What the critical paths have as tests; tests that cannot fail; dead code and duplication, with locations; files and functions far above the project's own norm (state the norm and how it was measured).
   - Documentation that contradicts the code (README, agent instruction files); build and deploy steps that exist nowhere in the repository.
   - Test suite: run only if the user allowed it, with the exact command given; report the command, exit code and summary. Otherwise "not run".
   - Deliverable: `code-audit/findings-maintainability.csv`, written by the worker.
5. **Prioritise** (orchestrator only, never delegated)
   - `actions.md` starts with the audit's limits (what was not covered and why, every "unknown", which baseline was used, every `not verified on the server` item with the one command or check the user can run themselves) and a "Decisions for the user" list, then at most 15 actions ordered by risk to what the user said matters most.
   - The three audits overlap: duplicates are merged into one action citing every finding line; a defect is never counted twice.
   - Each action: what to do, where (files), evidence references (finding lines), effort (S, M, L), risk of the change itself, how it will be verified, the decision it depends on, if any.
   - Deliverable: `code-audit/actions.md`.

Small projects: under about 1,500 lines of code, the default tiers drop one level (Security Careful, Robustness and Maintainability Medium) unless the stakes are high.

## Task templates

Findings file format, used by all three `findings-<area>.csv`, written with a CSV library (quoted fields, UTF-8), never by hand-joined strings:

`id,kind,severity,location,problem,evidence,method,fix`

- `kind`: `finding`, `checked` (a check that came back clean: `problem` says what was checked, `severity`, `evidence` and `fix` stay empty) or `note` (one row at most, for what the template asks as a first line).
- `id`: the area's letter and a number (`S1`, `R1`, `M1`), stable, cited by `actions.md`.
- `severity`: `critical`, `major` or `minor`; `location`: `file:line`, or commit and path.
- Rows ordered critical first, then `checked` rows.

The worker's final report stays short: counts per severity, the three findings it re-ran, open questions. It does not repeat the rows.

Rendered line, produced by the orchestrator's script for `findings-<area>.md`:

`<id> [severity: critical|major|minor] <file:line> | <problem> | evidence: <observed> | method: <command or step> | fix: <concrete change>`

then a section `## Checked, nothing found` (one line per `checked` row, with its method), then `## Verification`.

### Map

> Goal: map <repository path> for an audit. Exclude: <paths>.
> Output: write `code-audit/map.csv` with header `path,kind,note` (kind: `entry-route`, `entry-cli`, `entry-job`, `entry-webhook`, `manifest`, `lockfile`, `config`, `env`, `test`, `ci`, `deploy`, `web-root`, `other`), hidden files and folders included; for each file served or denied over HTTP, the note gives the rule and its location. Return the full content of `code-audit/map.md` as text; do not write that file: languages and line counts with the command used, entry points, how tests run, what is served from a web root. Scripts in `code-audit/_scripts/map/`.
> Do not: open or print the contents of environment or secret files (names only); run any project script; change any file outside `code-audit/`.
> Verify: pick three rows of `map.csv` and confirm each path exists and its kind is right; state which.

### Security

> Goal: security findings for <repository path>. Stakes: <what matters most>. Exposure: <exposure>. Critical paths: <list>. Known and intentional, do not report: <list or "none">. Read `code-audit/map.csv` and `code-audit/map.md`.
> Check: <the phase 2 list>. Advisory check: <offline command present in the project, or "unknown">. Logs: <"count error kinds" or "sizes only">.
> Output: write `code-audit/findings-security.csv` in the findings file format (ids `S1`, `S2`...), critical first, then the `checked` rows; do not write any `.md` file and do not repeat the rows in your final report. Scratch and proof scripts in `code-audit/_scripts/security/`; a finding proved by a script cites it. Label `not verified on the server` what depends on the deployed state.
> Secrets: search so that output shows file, line or commit, and kind only (count or mask matches); never print, copy or quote a value.
> Do not: run the application or the project's own scripts; connect to anything; state a vulnerability as fact without naming entry point, input and path to the sink.
> Verify: re-run the method of three findings of your choice and confirm the evidence reproduces; state which.

### Robustness

> Goal: robustness findings for <repository path>. Stakes: <what matters most>. Critical paths: <list>. Known and intentional, do not report: <list or "none">. Read `code-audit/map.csv` and `code-audit/map.md`.
> Check: <the phase 3 list>. Logs: <"count error kinds" or "sizes only">.
> Output: write `code-audit/findings-robustness.csv` in the findings file format (ids `R1`, `R2`...), critical first, then the `checked` rows; do not write any `.md` file and do not repeat the rows in your final report. Scratch and proof scripts in `code-audit/_scripts/robustness/`; a finding proved by a script cites it. Label `not verified on the server` what depends on the deployed state.
> Do not: run the project's jobs, scripts or application to provoke a failure; report a generic best practice without a location.
> Verify: re-run the method of three findings of your choice and confirm the evidence reproduces; state which.

### Maintainability and tests

> Goal: maintainability and test findings for <repository path>. Critical paths: <list>. Known and intentional, do not report: <list or "none">. Read `code-audit/map.csv` and `code-audit/map.md`.
> Check: <the phase 4 list>. Test command allowed: <exact command, or "none: do not run tests">.
> Output: write `code-audit/findings-maintainability.csv` in the findings file format (ids `M1`, `M2`...), then the `checked` rows; one `note` row first: test command and result, or "not run". Do not write any `.md` file and do not repeat the rows in your final report. Scratch scripts in `code-audit/_scripts/maintainability/`.
> Do not: run any command other than the allowed test command and read-only inspection; install anything; compare the project with other projects.
> Verify: re-run the method of three findings of your choice and confirm the evidence reproduces; after the test run, report the baseline command again so files it created are visible.

## Deliverables

All in the deliverables folder (`code-audit/` by default):

- `code-audit/map.csv`: one row per mapped path (path, kind, note), hidden files included.
- `code-audit/map.md`: one-page summary of the map, saved by the orchestrator.
- `code-audit/findings-security.csv`, `code-audit/findings-robustness.csv`, `code-audit/findings-maintainability.csv`: written by the workers, one row per finding or clean check.
- `code-audit/findings-security.md`, `code-audit/findings-robustness.md`, `code-audit/findings-maintainability.md`: rendered by the orchestrator's script from the CSV files, one finding per line, ending with `## Checked, nothing found` and `## Verification`.
- `code-audit/actions.md`: limits (baseline used, `not verified on the server` items with the user's own check), decisions for the user, then at most 15 ranked actions with what, where, evidence references, effort, risk, verification, decision.
- `code-audit/_scripts/<phase>/`: the scratch and proof scripts used, kept so methods can be re-run.

## Review checklist

- The deliverables folder cannot be deployed, served or committed by default (deploy scripts and ignore rules read), or the user was told which exclusion to add.
- Before the map goes to phases 2 to 4, every "served" or "denied" statement in it is checked against the access rules themselves, by testing their patterns on the file names.
- Spot-check at least 5 findings per findings file (all of them if fewer) by opening the file at the line and re-running the method: the evidence must reproduce.
- Render each findings `.md` from its CSV only after the spot-check, by script (kept in `code-audit/_scripts/render/`), never retyped; a row the spot-check corrects is corrected in the CSV first. The `## Verification` section at its end says what the worker and the orchestrator re-ran.
- The CSV parses with a CSV library, has the eight columns, and every `finding` row has a location, evidence and method.
- Every finding has file:line, evidence and method; none is a generic best-practice remark without a location; none repeats a known and intentional item.
- No secret value appears in any deliverable, report or scratch output: location and kind only.
- A claimed vulnerability names the entry point, the input and the path to the sink; anything not traced end to end is labelled `suspected:`.
- "unknown" is written wherever a tool was not available; no score, grade or percentage is invented.
- A read or command refused by the permission layer was not retried another way: it is `not qualified` and listed in "Decisions for the user".
- Anything depending on the deployed state is labelled `not verified on the server` and listed in the limits with the user's own check.
- Actions are ordered by risk to what the user said matters most, each traces to findings, and duplicates across the three audits are merged.
- Nothing in the project changed: outside the deliverables folder, the baseline (git status or checksum listing) matches; any file the allowed test run created is listed in the limits of `actions.md`.

## Guardrails

- Never change, format or "quick-fix" any file of the audited project; the audit is read-only.
- Never print, copy or transmit a secret value; report its location and kind.
- Never open a secret store outside the repository (key folders, credential or environment files of other tools), even to check a format.
- Never connect to a production system, database or third-party account, and never run the application against real data.
- Never install a dependency, run a network scanner or download an advisory database without the user's quoted authorisation.
- Never run a command that deletes, migrates, publishes or deploys; never run project scripts other than the test command the user allowed.
- Never send code or findings to a third-party service.
- Never report a problem without a file and line, and never state as fact a vulnerability that was not traced to its sink.
- Never invent a score, a benchmark or a comparison with other projects.
