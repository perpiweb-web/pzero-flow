---
name: seo
description: Evidence-based organic search audit of an existing website, ranked by business value, with optional fixes in the working tree.
version: 1.1.0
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

Phase 1 workers write the two CSV files and their scripts. Phases 2, 3 and 4 workers cannot write report files: each returns the complete findings file content as text in its final report, and the orchestrator saves it to `seo-audit/findings-*.md` after spot-checking it.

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
   - Deliverable: content of `seo-audit/findings-technical.md`, returned as text.
3. **Content and intent audit** (Heavy)
   - Purpose: priority pages first, then the rest by sampling.
   - Per page: the query intent it serves, and whether title, h1 and content match it.
   - Thin or near-duplicate content; pages competing for the same intent (cannibalisation candidates); missing pages for the stated services.
   - Trust signals a real visitor would look for: who, where, proof, contact.
   - Claims a visitor cannot verify (ratings, certifications, career, figures): flag them, never rewrite them as true or false.
   - Sections that announce content that is missing (a list, steps, results).
   - With provided data: first line states what it covers and its limits (period, row caps, sort order, whether it has query-by-page pairs); anything outside it is unknown. Queries at positions 4 to 20 with impressions, pages losing clicks. Without data, say so and do not guess rankings.
   - Deliverable: content of `seo-audit/findings-content.md`, returned as text.
4. **Internal linking** (Careful)
   - Purpose: from `links.csv` (zone `main`) and the inventory, find orphan pages, priority pages with few in-content inlinks or deep in the click path, anchor text that says nothing, links to redirected or dead URLs.
   - When the site's source is in the working tree, the template/content separation may be refined from the templates; state the method and its limits.
   - Counts are within the crawled set; say so when the cap was reached.
   - May add, after the findings, a `## Proposed links` section: at most 25 rows `source file:line or sentence | target | anchor | note`, most useful for the business goal first.
   - Deliverable: content of `seo-audit/findings-linking.md`, returned as text.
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

Finding line format, used by all three findings files:

`[severity: critical|major|minor] <URL or file:line> | <problem> | evidence: <observed> | method: <command or step> | fix: <concrete change>`

Every findings file ends with a section `## Checked, nothing found`: one line per check that came back clean, with its method.

### Inventory

> Goal: inventory <site URL> (and/or <source folder>) up to <cap> pages. Market: <country, languages>.
> Inputs: robots.txt, sitemaps, <crawl export path, if any>. Crawl allowed: <yes/no>. Order: sitemap URLs, then home page links, then discovered links.
> Output: `seo-audit/inventory.csv` with header `url,status,final_url,canonical,indexability,title,meta_description_length,h1_count,word_count,inlinks_total,inlinks_main,depth,in_sitemap`, and `seo-audit/links.csv` with header `source,target,anchor,target_status,zone` (zone from the enclosing landmark: `header`, `nav`, `footer`, `main`, `unknown`). Scripts in `seo-audit/_scripts/inventory/`. Values as observed; a value you could not obtain is `unknown`.
> Do not: leave the target host, exceed the cap, fetch faster than one request per second, follow forms or query-string loops, change any file outside `seo-audit/`.
> Verify: row count is at most the cap; every status comes from an actual response; report how many sitemap URLs were and were not crawled, and list what the cap left out.

### Technical audit

> Goal: technical findings for <site URL>. Priority pages: <list>. Known and intentional, do not report: <list or "none">. Read `seo-audit/inventory.csv` and `seo-audit/links.csv`; re-fetch only what they cannot answer, within the re-fetch budget.
> Check: <the phase 2 list>. Performance: <tool available in this session, or "unknown">.
> Output: return the full content of `seo-audit/findings-technical.md` as text; do not write the file. One finding per line in the finding line format, critical first, then `## Checked, nothing found`. Scratch scripts in `seo-audit/_scripts/technical/`.
> Do not: assert how a search engine treats something without evidence from this site; estimate any number; request a guessed path; change any site file.
> Verify: re-run the method of three findings of your choice and confirm the evidence reproduces; state which.

### Content and intent audit

> Goal: content and intent findings for <site URL>. Business goal: <conversion>. Priority pages: <list>. Market: <country, languages>. Known and intentional, do not report: <list or "none">.
> Inputs: `seo-audit/inventory.csv`, <data paths, or "none provided">. Sampling for non-priority pages: <rule, e.g. one in N per section>.
> Output: return the full content of `seo-audit/findings-content.md` as text; do not write the file. First line: what the data covers and its limits (or "no data provided"), and the sampling used. Finding line format, then `## Checked, nothing found`. Scratch scripts in `seo-audit/_scripts/content/`.
> Do not: guess rankings, volumes or competitor facts; treat anything outside the data as known; rewrite an unverifiable claim as true or false; propose keyword stuffing, doorway pages or invented experience; send any provided data to a third party.
> Verify: every quoted excerpt is present on the live page or in the source file named; every query or position comes from the provided file, with its row.

### Internal linking

> Goal: internal linking findings for <site URL>. Priority pages: <list>. Known and intentional, do not report: <list or "none">. Read `seo-audit/inventory.csv` and `seo-audit/links.csv`; work on zone `main`.
> Output: return the full content of `seo-audit/findings-linking.md` as text; do not write the file. Finding line format, then optional `## Proposed links` (at most 25 rows), then `## Checked, nothing found`. Scratch scripts in `seo-audit/_scripts/linking/`.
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
- `seo-audit/findings-technical.md`, `seo-audit/findings-content.md`, `seo-audit/findings-linking.md`: saved by the orchestrator, one finding per line in the finding line format, ending with `## Checked, nothing found` and `## Verification`.
- `seo-audit/actions.md`: data limits, decisions for the user, then at most 15 ranked actions, each with what, where, evidence references, effort, risk, verification.
- `audit and fix` mode only: the changed files, and `seo-audit/changes.md` with one entry per applied action plus the phase 7 results.

## Review checklist

- Spot-check at least 5 findings per findings file (all of them if fewer) by re-running their method: the evidence must reproduce.
- Save each findings file only after its spot-check, with a `## Verification` section at its end saying what the worker and the orchestrator re-ran.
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
