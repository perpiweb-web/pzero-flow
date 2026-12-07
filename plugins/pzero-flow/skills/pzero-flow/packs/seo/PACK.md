---
name: seo
description: Evidence-based organic search audit of an existing website, ranked by business value, with optional fixes in the working tree.
version: 1.2.0
---

## When to use

Auditing an existing website's organic search health and producing a ranked action list; optionally applying the fixes to the site's source when that source is in the working tree.

Not for: writing new articles, link outreach, paid search, or a brand-new site with no pages yet. Those run as a plain task.

The pack is tool-agnostic. It works with what the session has: shell and HTTP fetches for crawling, the site's source code when it is in the working tree, and any data files the user provides. It names no vendor and needs no paid tool. Missing data is written "unknown", never estimated.

Field names and severities stay in English; findings text and `actions.md` are written in the user's language.

## Inputs

Ask in one batch; skip what the request or the project already answers.

1. **Target**: site URL, and/or the source folder if it is in the working tree.
2. **Business goal**: what counts as a conversion, and the 3 to 10 pages or services that matter most.
3. **Market**: country and language(s).
4. **Mode**: `audit` (default, read-only) or `audit and fix`.
5. **Data provided**: paths to exports, if any. Any tabular or JSON export is accepted (search console, analytics, keyword list, crawl). A query-by-page export is the most useful one.
6. **Crawl budget**: page cap (default 60), and whether the site may be crawled at all. If it may not, phase 1 works from the source folder or a provided crawl export.
7. **Recent changes**: pages edited in the last 60 days. When the source is in a git working tree, derive the list from `git log` (files changed in the last 60 days, with the date) and show it to the user; this input completes it. Those pages are audited but not edited.
8. **Known and intentional**: things the user already knows and does not want reported (for example a deliberate noindex). Copied into every audit brief.

## Phases

All deliverables go in `seo-audit/`; scratch scripts go in `seo-audit/_scripts/<phase>/`. Phase 1 runs first; phases 2, 3 and 4 then run in parallel, working from the phase 1 files; phase 5 waits for all three. In `audit` mode the flow ends after phase 5. In `audit and fix` mode, show `actions.md` to the user, let them pick actions, then run phases 6 and 7 for the picked actions only.

Phase 1 workers write the two CSV files and their scripts. Workers never write report files. Findings are data: each of phases 2, 3 and 4 writes one `seo-audit/findings-<area>.csv`, and the orchestrator renders the matching `findings-<area>.md` from it with a short script of its own, after the spot-check, without retyping a line.

Re-fetch budget, phases 2 to 4: at most 30 re-fetches per worker, at least 3 seconds apart, only URLs already in the inventory, `links.csv`, robots.txt or the sitemaps. Never request a guessed path.

Every finding, in every phase, carries a location (URL or file:line), the observed evidence (status code, header, HTML excerpt, measured value) and the command or method that produced it. Nothing about search engine behaviour is asserted from memory as a fact about this site.

1. **Inventory** (Light)
   - Purpose: fetch robots.txt and the sitemaps, then crawl politely up to the cap. Order: sitemap URLs first, then the home page's links, then discovered links, so the cap never drops an indexable page in favour of a non-indexable one. When the cap is reached, list what was left out.
   - Deliverable: `seo-audit/inventory.csv`, one row per URL: status, final URL after redirects, canonical, indexability (robots meta and header), title, meta description length, h1 count, word count, inlinks (total, and from `main` only), depth, in-sitemap yes/no.
   - Deliverable: `seo-audit/links.csv`, one row per internal link (source, target, anchor text, target status, zone). Zone is `header`, `nav`, `footer`, `main` or `unknown`, from the enclosing HTML landmark element.
2. **Technical audit** (Careful)
   - Purpose: technical findings from the inventory, plus targeted re-fetches only where it cannot answer.
   - Crawlability and indexability conflicts: blocked but in sitemap, canonical to a non-200, noindex on a priority page.
   - Redirect chains; internal links to 4xx or 5xx.
   - Duplicate titles, descriptions and h1; missing or multiple h1; hreflang consistency if multilingual.
   - Structured data presence on priority pages; validity is syntax only (the JSON parses) unless a validator is available in the session.
   - HTTPS and mixed content; mobile viewport; image weight and missing dimensions or alt on priority pages.
   - Performance: measured only if a measuring tool is actually available in the session; otherwise "unknown".
   - Deliverable: `seo-audit/findings-technical.csv`, written by the worker.
3. **Content and intent audit** (Heavy)
   - Purpose: priority pages first, then the rest by sampling.
   - Per page: the query intent it serves, and whether title, h1 and content match it.
   - Thin or near-duplicate content; pages competing for the same intent (cannibalisation candidates); missing pages for the stated services.
   - Trust signals a real visitor would look for: who, where, proof, contact.
   - Claims a visitor cannot verify (ratings, certifications, career, figures): flag them, never rewrite them as true or false.
   - Sections that announce content that is missing (a list, steps, results).
   - With provided data: first line states what it covers and its limits (period, row caps, sort order, whether it has query-by-page pairs); anything outside it is unknown. Queries at positions 4 to 20 with impressions, pages losing clicks. Without data, say so and do not guess rankings.
   - Deliverable: `seo-audit/findings-content.csv`, written by the worker.
4. **Internal linking** (Careful)
   - Purpose: from `links.csv` (zone `main`) and the inventory, find orphan pages, priority pages with few in-content inlinks or deep in the click path, anchor text that says nothing, links to redirected or dead URLs.
   - When the site's source is in the working tree, the template/content separation may be refined from the templates; state the method and its limits.
   - Counts are within the crawled set; say so when the cap was reached.
   - May also write `seo-audit/proposed-links.csv`, header `id,source,target,anchor,note`: at most 25 rows (`P1`, `P2`...), source as file:line or sentence, most useful for the business goal first.
   - Deliverable: `seo-audit/findings-linking.csv`, written by the worker, and `seo-audit/proposed-links.csv` if any link is proposed.
5. **Prioritise** (orchestrator only, never delegated)
   - Purpose: merge the findings into at most 15 actions, ordered by expected effect on the business goal the user stated, not by traffic.
   - `actions.md` starts with the data limits and a "Decisions for the user" list (facts only the user can confirm, choices that are theirs), then the ranked actions.
   - Each action: what to do, where (URLs or files), evidence references (finding lines), effort (S, M, L), risk, how the result will be verified, and the decision it depends on, if any.
   - No traffic or revenue forecast.
   - Deliverable: `seo-audit/actions.md`.
6. **Fix** (Careful; `audit and fix` mode only, picked actions only)
   - Purpose: one task per action or per group of files.
   - Before any edit of an existing page or template, list what the change would remove (tables, forms, internal links, images, structured data, prices, phone numbers); a removal needs the user's yes before the edit.
   - Deliverable: the changed files and `seo-audit/changes.md` (action, files, before and after, verification).
7. **Verify** (Light)
   - Purpose: re-run the checks that produced each fixed finding, rebuild if the project builds, confirm that every element listed as preserved is still present.
   - Deliverable: results appended to `seo-audit/changes.md`.

## Task templates

Findings file format, used by all three `findings-<area>.csv`, written with a CSV library (quoted fields, UTF-8), never by hand-joined strings:

`id,kind,severity,location,problem,evidence,method,fix`

- `kind`: `finding`; `checked` (a check that came back clean: `problem` says what was checked, `severity`, `evidence` and `fix` stay empty); `note` (what the template asks as a first line: `problem` holds the text, other fields empty).
- `id`: the area's letter and a number (`T1` technical, `C1` content, `L1` linking), stable, cited by `actions.md`.
- `severity`: `critical`, `major` or `minor`; `location`: URL or `file:line`.
- Rows ordered: `note` rows, then findings critical first, then `checked` rows.

The worker's final report stays short: counts per severity, what it re-ran, open questions. It does not repeat the rows.

Rendered line, produced by the orchestrator's script for `findings-<area>.md`:

`<id> [severity: critical|major|minor] <URL or file:line> | <problem> | evidence: <observed> | method: <command or step> | fix: <concrete change>`

then, for linking, `## Proposed links` rendered from `proposed-links.csv`, then `## Checked, nothing found` (one line per `checked` row, with its method), then `## Verification`.

### Inventory

> Goal: inventory <site URL> (and/or <source folder>) up to <cap> pages. Market: <country, languages>.
> Inputs: robots.txt, sitemaps, <crawl export path, if any>. Crawl allowed: <yes/no>. Order: sitemap URLs, then home page links, then discovered links.
> Output: `seo-audit/inventory.csv` with header `url,status,final_url,canonical,indexability,title,meta_description_length,h1_count,word_count,inlinks_total,inlinks_main,depth,in_sitemap`, and `seo-audit/links.csv` with header `source,target,anchor,target_status,zone` (zone from the enclosing landmark: `header`, `nav`, `footer`, `main`, `unknown`). Scripts in `seo-audit/_scripts/inventory/`. Values as observed; a value you could not obtain is `unknown`.
> Do not: leave the target host, exceed the cap, fetch faster than one request per second, follow forms or query-string loops, change any file outside `seo-audit/`.
> Verify: row count is at most the cap; every status comes from an actual response; report how many sitemap URLs were and were not crawled, and list what the cap left out.

### Technical audit

> Goal: technical findings for <site URL>. Priority pages: <list>. Known and intentional, do not report: <list or "none">. Read `seo-audit/inventory.csv` and `seo-audit/links.csv`; re-fetch only what they cannot answer, within the re-fetch budget.
> Check: <the phase 2 list>. Performance: <tool available in this session, or "unknown">.
> Output: write `seo-audit/findings-technical.csv` in the findings file format (ids `T1`, `T2`...), critical first, then the `checked` rows; do not write any `.md` file and do not repeat the rows in your final report. Scratch scripts in `seo-audit/_scripts/technical/`.
> Do not: assert how a search engine treats something without evidence from this site; estimate any number; request a guessed path; change any site file.
> Verify: re-run the method of three findings of your choice and confirm the evidence reproduces; state which.

### Content and intent audit

> Goal: content and intent findings for <site URL>. Business goal: <conversion>. Priority pages: <list>. Market: <country, languages>. Known and intentional, do not report: <list or "none">.
> Inputs: `seo-audit/inventory.csv`, <data paths, or "none provided">. Sampling for non-priority pages: <rule, e.g. one in N per section>.
> Output: write `seo-audit/findings-content.csv` in the findings file format (ids `C1`, `C2`...). One `note` row first: what the data covers and its limits (or "no data provided"), and the sampling used. Then the findings, then the `checked` rows; do not write any `.md` file and do not repeat the rows in your final report. Scratch scripts in `seo-audit/_scripts/content/`.
> Do not: guess rankings, volumes or competitor facts; treat anything outside the data as known; rewrite an unverifiable claim as true or false; propose keyword stuffing, doorway pages or invented experience; send any provided data to a third party.
> Verify: every quoted excerpt is present on the live page or in the source file named; every query or position comes from the provided file, with its row.

### Internal linking

> Goal: internal linking findings for <site URL>. Priority pages: <list>. Known and intentional, do not report: <list or "none">. Read `seo-audit/inventory.csv` and `seo-audit/links.csv`; work on zone `main`.
> Output: write `seo-audit/findings-linking.csv` in the findings file format (ids `L1`, `L2`...), then the `checked` rows; optionally `seo-audit/proposed-links.csv` (header `id,source,target,anchor,note`, at most 25 rows). Do not write any `.md` file and do not repeat the rows in your final report. Scratch scripts in `seo-audit/_scripts/linking/`.
> Do not: count template links as in-content links; request a guessed path; change any site file.
> Verify: recount the inlinks of three priority pages from `links.csv`; state the zone method and its limits.

### Fix

> Goal: apply action <n> from `seo-audit/actions.md`: <action text>. Files: <paths>. Findings it resolves: <finding lines>.
> Before editing: list every table, form, internal link, image, structured data block, price and phone number in each file the change touches, and which would be removed. If any would be removed, stop and report the list instead of editing.
> Pages changed in the last 60 days (git log and user): <list with earliest edit date, or "none">. Flag them; do not edit them.
> Output: the edited files in the working tree, and an entry in `seo-audit/changes.md`: action, files, before and after excerpts, verification.
> Do not: touch any file outside <paths>, any live system, or any other action.
> Verify: re-run the method of each resolved finding against the working tree; rebuild if the project builds; confirm the preserved list is intact.

## Deliverables

- `seo-audit/inventory.csv`: one row per crawled URL, columns as in the Inventory template.
- `seo-audit/links.csv`: one row per internal link (source, target, anchor, target status, zone).
- `seo-audit/findings-technical.csv`, `seo-audit/findings-content.csv`, `seo-audit/findings-linking.csv`, and `seo-audit/proposed-links.csv` if links were proposed: written by the workers.
- `seo-audit/findings-technical.md`, `seo-audit/findings-content.md`, `seo-audit/findings-linking.md`: rendered by the orchestrator's script from the CSV files, one finding per line, ending with `## Checked, nothing found` and `## Verification`.
- `seo-audit/actions.md`: data limits, decisions for the user, then at most 15 ranked actions, each with what, where, evidence references, effort, risk, verification.
- `audit and fix` mode only: the changed files, and `seo-audit/changes.md` with one entry per applied action plus the phase 7 results.

## Review checklist

- Spot-check at least 5 findings per findings file (all of them if fewer) by re-running their method: the evidence must reproduce.
- Render each findings `.md` from its CSV only after the spot-check, by script (kept in `seo-audit/_scripts/render/`), never retyped; a row the spot-check corrects is corrected in the CSV first. The `## Verification` section at its end says what the worker and the orchestrator re-ran.
- Each CSV parses with a CSV library, has its exact header, and every `finding` row has a location, evidence and method.
- Before briefing phases 2 to 4, read the header rows of `inventory.csv` and `links.csv`: a brief never names a column the file does not have (an inventory made by an older pack version has no `zone`).
- Every finding has a location, evidence and a method; none rests on a general claim about search engines; none repeats a known and intentional item.
- The inventory row count is consistent with the cap and the sitemap; statuses are real responses, not assumptions; what the cap left out is listed.
- No number is invented: volumes, rankings, traffic and speed scores come from a provided file or a tool that was run, or are marked unknown.
- Actions are ordered by the business goal the user stated, and each traces to findings; fixes on pages changed in the last 60 days carry their earliest edit date.
- Fix mode: the diff touches only the picked actions; the list of preserved elements is intact after the change; no live system was touched.

## Guardrails

- Never change a live site, CMS, DNS, production robots.txt or search console setting; work only in the working tree.
- Never invent a metric, ranking, search volume or competitor fact; write "unknown".
- Never remove a table, form, internal link, image, structured data, price or phone number without listing it and getting the user's yes.
- Never crawl impolitely: obey robots.txt, stay on the target host, respect the page cap, wait at least one second between requests (three during phases 2 to 4), send a plain identifying user agent, stop on repeated 429 or 5xx.
- Never request a guessed path; re-fetch only URLs already in the inventory, `links.csv`, robots.txt or the sitemaps.
- Never call a paid API or service without the user's quoted authorisation.
- Never recommend or write keyword stuffing, doorway pages, hidden text, fabricated reviews, fabricated author experience or bought links.
- Never put the user's private data (analytics exports, search data) into a request to a third party.
- Never edit a page changed in the last 60 days: flag it, since its effect is not measurable yet.
