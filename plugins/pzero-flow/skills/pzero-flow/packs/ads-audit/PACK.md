---
name: ads-audit
description: "Read-only audit of a paid search account from exported reports, ending in a ranked action list whose amounts are computed from the exports."
version: 1.1.0
---

## When to use

Auditing a paid search account from exported reports (campaigns, ad groups, keywords, search terms, ads and assets, conversion actions; optionally devices, locations, hours, placements) and producing a ranked action list. The user applies the actions; the audit never connects to the account and changes nothing.

Not for: changing the account, forecasting results, social or display-only accounts, or an account with no exported data. Those run as a plain task, or not at all.

The pack works with any search advertising platform's exports: any tabular or JSON file is accepted. It names no vendor and needs no paid tool. A check the exports cannot answer is written "unknown", never estimated.

Field names and severities stay in English; findings text and `actions.md` are written in the user's language.

## Inputs

Ask in one batch; skip what the request or the project already answers.

1. **Exports**: paths, and for each what it is. They may come from the platform, a reporting tool or an API dump (JSON). The search terms report and the conversion actions list are the two most useful.
2. **Web analytics export, if any**: events per day and the list of purchases with their amounts, for the same period. It is what lets phase 2 test whether platform conversions are real sales; without it, phase 2 can only describe.
3. **Period and currency**: as the user understands them; phase 1 checks them against the files.
4. **Business goal**: what a conversion is, which conversion actions count as the real goal, what one is worth if known, target cost per conversion or target return if any.
5. **Budget context**: monthly budget, seasonality, recent changes the user made to the account, with their dates. If a change log or notes exist for the account, read them before phase 2: a finding that matches a logged decision is reported as known and decided on its date, not as a discovery.
6. **Brand and competitors**: brand terms; competitors' names the user does, or does not, want to bid on.
7. **Landing pages**: may they be fetched (politely, a handful); otherwise read from the working tree, or skipped.
8. **Known and intentional**: things the user already knows and does not want reported. Copied into every brief.

## Phases

All deliverables go in `ads-audit/` at the project root; scratch scripts go in `ads-audit/_scripts/<phase>/`. Order: phase 1, then phase 2 alone, then phases 3 and 4 in parallel, then phase 5.

Workers write data files (CSV, JSON) and scratch scripts, never report files. Findings are data: each of phases 2, 3 and 4 writes one `ads-audit/findings-<area>.csv`, and the orchestrator renders the matching `findings-<area>.md` from it with a short script of its own, after its recompute, without retyping a line. Only `intake.md`, which has no row structure, comes back as text.

Every figure, in every phase, carries its file, its filter, its period and its currency. Phases 2 to 5 read only the normalised files in `ads-audit/data/`, never the raw exports. Nothing about how an advertising platform behaves is asserted from memory as a fact about this account.

When the files cover different periods, each figure names its own period, and no figure adds or compares two periods unless both are stated.

Private data: never copy a customer identifier, a name or a transaction id from an export into a finding; cite the row filter instead.

Judgement threshold: a search term, ad or segment is judged only when it has at least 30 clicks in the period, or spend above twice the account's average cost per conversion. When tracking is unreliable (phase 2) or the account has no conversions, the click threshold applies alone. Each findings file states the threshold it used on its first line.

1. **Intake** (Light)
   - Purpose: for each file, its columns, row count, period found, currency, level of detail and obvious gaps (no conversions column, totals rows, mixed date ranges, mixed currencies). Normalise with a script into `ads-audit/data/*.csv`: one header row, no totals or subtotal rows, numeric columns parsed (thousands separators, percent signs, currency symbols removed), dates in ISO format. Never convert a currency.
   - Also report the limits of the data source itself: row caps (a list cut at a round number), positive and negative keywords mixed with no column to tell them apart, bucketed values that are bounds rather than measures (a share reported as exactly 0.0999 or 0.9001), tables not split by campaign, fields that look like credentials. Fields that look like tokens or keys are never copied into the normalised data.
   - Deliverable: `ads-audit/data/*.csv` and their script, written by the worker; content of `ads-audit/intake.md`, returned as text: what the data covers, what is missing, and which checks of phases 2 to 4 will therefore be "unknown".
2. **Conversion tracking** (Heavy, first and alone)
   - Purpose: list the conversion actions and which ones count in the reported conversion total. Look for double counting (two actions for one event, counts above clicks, a goal recorded several times per click), soft actions counted as the goal (page views, clicks, scrolls), a goal action that is never recorded, and counts inconsistent with the business goal in the inputs.
   - Methods, where the data allows:
     - conversions per click by period, to find regime changes and their dates (a jump or a drop by a large factor);
     - daily correlation of platform conversions with each analytics event, per regime: which event the series follows, which it does not;
     - decomposition of each day's conversion value into fixed amounts and into the analytics purchase amounts of the same day, to expose fixed-value actions and purchases counted twice;
     - platform conversion value against analytics revenue over the same days;
     - an earlier period obtained as the difference between two exports of different lengths is allowed, and said so.
   - Verdict, on the first line: `trusted`, `unreliable` or `unknown`, with the reason. Unless it is `trusted`, every cost per conversion and conversion rate downstream is labelled unreliable.
   - The findings end with the exact exports that would settle what cannot be decided: the list of conversion actions with their settings, a report segmented by conversion action and day, the change history around the regime dates.
   - Deliverable: `ads-audit/findings-tracking.csv`, written by the worker.
3. **Waste** (Careful)
   - Purpose: search terms that spent with no conversion, grouped by theme, with spend and clicks per theme; irrelevant terms and the negatives that would stop them, with match type; spend by device, location, hour or placement where exported; brand and non-brand terms mixed in one campaign.
   - Every proposed negative is tested against the brand terms and against every term that converted in the period, using the match type's containment rule: if it would block one, drop it.
   - Without a search terms report: `negatives.csv` holds its header only and the findings say why; keyword relevance is then stated as questions for the user, grouped by theme with spend per theme, never as waste.
   - Automated campaigns with no keyword level: state the share of spend that cannot be analysed and the exports that would open it; this share goes in the limits of `actions.md`.
   - Deliverable: `ads-audit/negatives.csv` (written by the worker) with header `term,proposed_negative,match_type,spend,clicks,conversions,reason`; `ads-audit/findings-waste.csv`, written by the worker.
4. **Structure and ads** (Medium)
   - Purpose: campaigns limited by budget while others spend without converting; each campaign's bid strategy shown next to its conversions in the period (a mismatch is stated with that figure, never with a platform rule from memory); ad groups holding unrelated keywords; match type mix; ads and assets present per ad group; ad promise against landing page content where the page is readable.
   - Spend per day by period: a change of spend regime and its date. The exported budget is the current one, not the history: no spending pace is judged against it without the budget change history.
   - Landing pages: only URLs found in the exports, at most 10, one request every 3 seconds, only if the user allowed it; otherwise the working tree, or "unknown".
   - Deliverable: `ads-audit/findings-structure.csv`, written by the worker.
5. **Prioritise** (orchestrator only, never delegated)
   - Purpose: merge the findings into `ads-audit/actions.md`. It starts with the data limits and the tracking verdict, then a "Decisions for the user" list (facts only the user can confirm, choices that are theirs), then at most 15 actions ordered by money at stake for the stated goal.
   - Each action: what to do, where (campaign, ad group, term), evidence references (finding lines), spend concerned over the period (computed from `ads-audit/data/`, with period and currency), effort (S, M, L), risk, how the result will be verified and after how long, and the decision it depends on, if any.
   - An action that depends on a fact only the user knows (what changed on a date, which action must be the primary one, whether a neighbouring town is targeted on purpose) says which decision it waits for. An action may state an amount as a difference between two observed spending paces only if it says it is a computation on the exports, not a forecast.
   - No forecast of clicks, conversions, cost per conversion or revenue. While tracking is not `trusted`, no action raises a budget or a bid; fixing tracking comes first.
   - Deliverable: `ads-audit/actions.md`.

## Task templates

Findings file format, used by all three `findings-<area>.csv`, written with a CSV library (quoted fields, UTF-8), never by hand-joined strings:

`id,kind,severity,location,problem,evidence,method,fix`

- `kind`: `finding`; `checked` (a check that came back clean: `problem` says what was checked, `severity`, `evidence` and `fix` stay empty); `note` (what the template asks as a first line: `problem` holds the text, other fields empty); `needed` (tracking only: an export that would settle what cannot be decided, described in `problem`).
- `id`: the area's letter and a number (`T1` tracking, `W1` waste, `S1` structure), stable, cited by `actions.md`.
- `severity`: `critical`, `major` or `minor`; `location`: campaign / ad group / term, or `file:row filter`.
- Rows ordered: `note` rows, then findings critical first, then `checked` rows, then `needed` rows.

The worker's final report stays short: counts per severity, what it re-ran, open questions. It does not repeat the rows. A caveat that applies to every amount (an assumed currency, a period) is written once, in the `note` row, never after each figure.

Rendered line, produced by the orchestrator's script for `findings-<area>.md`:

`<id> [severity: critical|major|minor] <campaign / ad group / term, or file:row filter> | <problem> | evidence: <figures with period and currency> | method: <script and filter> | fix: <concrete change>`

Severity: `critical` = a tracking defect that makes bidding optimise on something that is not the goal, or spend proved to buy nothing; `major` = a real defect with money attached, or an unknown that hides a large share of spend; `minor` = the rest. A question of relevance (geography, intent, a neighbouring product) is never `critical`: it is stated as a question and goes to "Decisions for the user".

The rendered file opens with the `note` rows and ends with `## Checked, nothing found` (one line per `checked` row, with its method), `## Exports needed` when there are `needed` rows, then `## Verification`.

### Intake

> Goal: inventory and normalise the exports of a paid search account. Files: <paths, each with what the user says it is>. Expected period: <dates>. Expected currency: <code>.
> Output: `ads-audit/data/<name>.csv`, one per source file, and the script in `ads-audit/_scripts/intake/`. Return the full content of `ads-audit/intake.md` as text; do not write that file. Per file: columns, row count before and after normalising, period found, currency, level of detail, rows dropped and why. Then: what the data covers, what is missing, which checks will be "unknown".
> Do not: edit or move the raw exports; convert a currency; fill a missing value; send any data to a third party.
> Verify: recompute three totals (spend, clicks, conversions) from the raw file and from the normalised CSV; they must match once the dropped totals rows are excluded. Show the filters used.

### Conversion tracking

> Goal: decide whether conversion tracking can be trusted. Business goal: <conversion, actions that count, value>. Recent changes: <list with dates, or "none">. Known and intentional, do not report: <list or "none">.
> Inputs: `ads-audit/intake.md`, `ads-audit/data/*.csv`.
> Output: write `ads-audit/findings-tracking.csv` in the findings file format (ids `T1`, `T2`...). One `note` row first: verdict `trusted`, `unreliable` or `unknown`, with the reason. Then the findings, the `checked` rows, and one `needed` row per export that would settle an open point. Do not write any `.md` file and do not repeat the rows in your final report. Scratch scripts in `ads-audit/_scripts/tracking/`.
> Do not: assume how the platform counts conversions without evidence in the files; estimate a missing count.
> Verify: recompute three figures from the normalised CSV and show the filter used.

### Waste

> Goal: find spend that produced nothing for the goal. Tracking verdict: <verdict and reason>. Threshold: <clicks, or clicks or spend>. Brand terms: <list>. Competitor names: <wanted / not wanted>. Known and intentional, do not report: <list or "none">.
> Inputs: `ads-audit/data/*.csv`.
> Output: `ads-audit/negatives.csv` (header `term,proposed_negative,match_type,spend,clicks,conversions,reason`). Write `ads-audit/findings-waste.csv` in the findings file format (ids `W1`, `W2`...). One `note` row first: threshold used and tracking verdict. Then the findings, then the `checked` rows. Do not write any `.md` file and do not repeat the rows in your final report. Scripts in `ads-audit/_scripts/waste/`.
> Do not: judge anything under the threshold; propose a negative that blocks a brand term or a term that converted in the period; forecast savings.
> Verify: recompute three figures from the normalised CSV and show the filter used; show the test of every proposed negative against brand and converting terms.

### Structure and ads

> Goal: structural and ad findings. Tracking verdict: <verdict>. Threshold: <as above>. Business goal: <conversion>. Landing pages: <fetch allowed / working tree path / skip>. Known and intentional, do not report: <list or "none">.
> Inputs: `ads-audit/data/*.csv`.
> Output: write `ads-audit/findings-structure.csv` in the findings file format (ids `S1`, `S2`...). One `note` row first: threshold used, tracking verdict, periods and currency. Then the findings, then the `checked` rows. Do not write any `.md` file and do not repeat the rows in your final report. Scratch scripts in `ads-audit/_scripts/structure/`.
> Do not: fetch a URL not found in the exports; exceed 10 page fetches; state a platform rule from memory as a fact about this account.
> Verify: recompute three figures from the normalised CSV and show the filter used; for each ad versus page finding, quote both texts.

## Deliverables

- `ads-audit/data/*.csv`: normalised exports, one header row, no totals rows; script in `ads-audit/_scripts/intake/`.
- `ads-audit/intake.md`: coverage, gaps, checks that will be "unknown".
- `ads-audit/findings-tracking.csv`, `ads-audit/findings-waste.csv`, `ads-audit/findings-structure.csv`: written by the workers.
- `ads-audit/findings-tracking.md`, `ads-audit/findings-waste.md`, `ads-audit/findings-structure.md`: rendered by the orchestrator's script from the CSV files, one finding per line, ending with `## Checked, nothing found` and `## Verification`.
- `ads-audit/negatives.csv`: columns `term,proposed_negative,match_type,spend,clicks,conversions,reason`.
- `ads-audit/actions.md`: data limits, tracking verdict, decisions for the user, then at most 15 actions ranked by money at stake.

## Review checklist

- Recompute at least 5 figures per findings file (all of them if fewer) from `ads-audit/data/*.csv` with the stated filter, using the orchestrator's own independent script or command, not by re-running the worker's script: they must match.
- Render each findings `.md` from its CSV only after its recompute, by script (kept in `ads-audit/_scripts/render/`), never retyped; a row the recompute corrects is corrected in the CSV first. The `## Verification` section at its end says what the worker and the orchestrator recomputed.
- Each CSV parses with a CSV library, has the eight columns, and every `finding` row has a location, evidence and method.
- A relevance question rated `critical` by a worker is downgraded in the CSV before rendering, with a note in `## Verification`.
- `intake.md` covers every file the user named; a file that could not be read is listed, with the reason.
- Totals in `intake.md` match the sum of the normalised rows; no totals row was counted twice.
- Every amount states its period and currency; none is a projection.
- No term, ad or segment is judged under the stated threshold.
- Every finding that depends on conversion data carries the tracking verdict from phase 2.
- No proposed negative blocks a brand term or a term that converted in the period; recheck them against `ads-audit/data/`.
- No action raises a budget or a bid while tracking is not `trusted`.
- Actions are ordered by money at stake for the user's goal, and each traces to findings.

## Guardrails

- Never connect to, or change, the advertising account; the audit works only from the provided files.
- Never forecast clicks, conversions, cost per conversion or revenue; state only what the exports show.
- Never state a figure without its file, filter, period and currency.
- Never judge a search term, an ad or a segment below the stated threshold of clicks or spend.
- Never recommend raising a budget or a bid while conversion tracking is unverified.
- Never propose a negative that blocks a brand term or a term with conversions in the period.
- Never copy a customer identifier, a name or a transaction id from an export into a finding; cite the row filter instead.
- Never put the account's data into a request to a third party, and never copy client names or figures outside `ads-audit/`.
- Never call a paid API or service without the user's quoted authorisation.
