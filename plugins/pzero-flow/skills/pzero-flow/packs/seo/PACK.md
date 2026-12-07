---
name: seo
description: Evidence-based organic search audit of an existing website, ranked by business value, with optional fixes in the working tree.
version: 1.0.0
---

## When to use

Auditing an existing website's organic search health and producing a ranked action list; optionally applying the fixes to the site's source when that source is in the working tree.

Not for: writing new articles, link outreach, paid search, or a brand-new site with no pages yet. Those run as a plain task.

The pack is tool-agnostic. It works with what the session has: shell and HTTP fetches for crawling, the site's source code when it is in the working tree, and any data files the user provides (search console export, analytics export, keyword list, crawl export). It names no vendor and needs no paid tool. Missing data is written "unknown", never estimated.

## Inputs

Ask in one batch; skip what the request or the project already answers.

1. **Target**: site URL, and/or the source folder if it is in the working tree.
2. **Business goal**: what counts as a conversion, and the 3 to 10 pages or services that matter most.
3. **Market**: country and language(s).
4. **Mode**: `audit` (default, read-only) or `audit and fix`.
5. **Data provided**: paths to exports, if any.
6. **Crawl budget**: page cap (default 60), and whether the site may be crawled at all. If it may not, phase 1 works from the source folder or a provided crawl export.
7. **Recent changes**: pages edited in the last 60 days, if any. They are audited but not edited.

## Phases

All deliverables go in `seo-audit/` at the project root. Phase 1 runs first; phases 2, 3 and 4 then run in parallel, working from the phase 1 files so that re-fetches stay rare (three workers share the one-request-per-second budget of the host); phase 5 waits for all three. In `audit` mode the flow ends after phase 5. In `audit and fix` mode, show `actions.md` to the user, let them pick actions, then run phases 6 and 7 for the picked actions only.

Every finding, in every phase, carries a location (URL or file:line), the observed evidence (status code, header, HTML excerpt, measured value) and the command or method that produced it. Nothing about search engine behaviour is asserted from memory as a fact about this site.

1. **Inventory** (Light)
   - Purpose: fetch robots.txt and the sitemaps, then crawl politely up to the cap.
   - Deliverable: `seo-audit/inventory.csv`, one row per URL: status, final URL after redirects, canonical, indexability (robots meta and header), title, meta description length, h1 count, word count, internal inlinks count, depth, in-sitemap yes/no.
   - Deliverable: `seo-audit/links.csv`, one row per internal link (source, target, anchor text, target status), so later phases do not re-crawl.
2. **Technical audit** (Careful)
   - Purpose: technical findings from the inventory, plus targeted re-fetches only where it cannot answer.
   - Crawlability and indexability conflicts: blocked but in sitemap, canonical to a non-200, noindex on a priority page.
   - Redirect chains; internal links to 4xx or 5xx.
   - Duplicate titles, descriptions and h1; missing or multiple h1; hreflang consistency if multilingual.
   - Structured data presence on priority pages; validity is syntax only (the JSON parses) unless a validator is available in the session.
   - HTTPS and mixed content; mobile viewport; image weight and missing dimensions or alt on priority pages.
   - Performance: measured only if a measuring tool is actually available in the session; otherwise "unknown".
   - Deliverable: `seo-audit/findings-technical.md`.
3. **Content and intent audit** (Heavy)
   - Purpose: priority pages first, then the rest by sampling.
   - Per page: the query intent it serves, and whether title, h1 and content match it.
   - Thin or near-duplicate content; pages competing for the same intent (cannibalisation candidates); missing pages for the stated services.
   - Trust signals a real visitor would look for: who, where, proof, contact.
   - With provided search data: queries at positions 4 to 20 with impressions, pages losing clicks. Without it, say so and do not guess rankings.
   - Deliverable: `seo-audit/findings-content.md`.
4. **Internal linking** (Careful)
   - Purpose: from `links.csv` and the inventory, find orphan pages, priority pages with few inlinks or deep in the click path, anchor text that says nothing, links to redirected or dead URLs.
   - Propose specific links: source page, target page, anchor text.
   - Counts are within the crawled set; say so when the cap was reached.
   - Deliverable: `seo-audit/findings-linking.md`.
5. **Prioritise** (orchestrator only, never delegated)
   - Purpose: merge the findings into at most 15 actions, ordered by expected effect on the business goal the user stated, not by traffic.
   - Each action: what to do, where (URLs or files), evidence references (finding lines), effort (S, M, L), risk, how the result will be verified.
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

### Inventory

> Goal: inventory <site URL> (and/or <source folder>) up to <cap> pages. Market: <country, languages>.
> Inputs: robots.txt, sitemaps, <crawl export path, if any>. Crawl allowed: <yes/no>.
> Output: `seo-audit/inventory.csv` with header `url,status,final_url,canonical,indexability,title,meta_description_length,h1_count,word_count,inlinks,depth,in_sitemap`, and `seo-audit/links.csv` with header `source,target,anchor,target_status`. Values as observed; a value you could not obtain is `unknown`.
> Do not: leave the target host, exceed the cap, fetch faster than one request per second, follow forms or query-string loops, change any file outside `seo-audit/`.
> Verify: row count is at most the cap; every status comes from an actual response; report how many sitemap URLs were and were not crawled, and why.

### Technical audit

> Goal: technical findings for <site URL>. Priority pages: <list>. Read `seo-audit/inventory.csv` and `seo-audit/links.csv`; re-fetch only what they cannot answer.
> Check: <the phase 2 list>. Performance: <tool available in this session, or "unknown">.
> Output: `seo-audit/findings-technical.md`, one finding per line in the finding line format, critical first.
> Do not: assert how a search engine treats something without evidence from this site; estimate any number; change any site file.
> Verify: re-run the method of three findings of your choice and confirm the evidence reproduces; state which.

### Content and intent audit

> Goal: content and intent findings for <site URL>. Business goal: <conversion>. Priority pages: <list>. Market: <country, languages>.
> Inputs: `seo-audit/inventory.csv`, <search data paths, or "none provided">. Sampling for non-priority pages: <rule, e.g. one in N per section>.
> Output: `seo-audit/findings-content.md` in the finding line format; first line states whether search data was provided and the sampling used.
> Do not: guess rankings, volumes or competitor facts; propose keyword stuffing, doorway pages or invented experience; send any provided data to a third party.
> Verify: every quoted excerpt is present on the live page or in the source file named; every query or position comes from the provided file, with its row.

### Fix

> Goal: apply action <n> from `seo-audit/actions.md`: <action text>. Files: <paths>. Findings it resolves: <finding lines>.
> Before editing: list every table, form, internal link, image, structured data block, price and phone number in each file the change touches, and which would be removed. If any would be removed, stop and report the list instead of editing.
> Pages the user said were changed in the last 60 days: <list or "none">. Flag them; do not edit them.
> Output: the edited files in the working tree, and an entry in `seo-audit/changes.md`: action, files, before and after excerpts, verification.
> Do not: touch any file outside <paths>, any live system, or any other action.
> Verify: re-run the method of each resolved finding against the working tree; rebuild if the project builds; confirm the preserved list is intact.

## Deliverables

- `seo-audit/inventory.csv`: one row per crawled URL, columns as in the Inventory template.
- `seo-audit/links.csv`: one row per internal link (source, target, anchor, target status).
- `seo-audit/findings-technical.md`, `seo-audit/findings-content.md`, `seo-audit/findings-linking.md`: one finding per line in the finding line format.
- `seo-audit/actions.md`: at most 15 ranked actions, each with what, where, evidence references, effort, risk, verification.
- `audit and fix` mode only: the changed files, and `seo-audit/changes.md` with one entry per applied action plus the phase 7 results.

## Review checklist

- Spot-check at least 5 findings per findings file (all of them if fewer) by re-running their method: the evidence must reproduce.
- Every finding has a location, evidence and a method; none rests on a general claim about search engines.
- The inventory row count is consistent with the cap and the sitemap; statuses are real responses, not assumptions.
- No number is invented: volumes, rankings, traffic and speed scores come from a provided file or a tool that was run, or are marked unknown.
- Actions are ordered by the business goal the user stated, and each traces to findings.
- Fix mode: the diff touches only the picked actions; the list of preserved elements is intact after the change; no live system was touched.

## Guardrails

- Never change a live site, CMS, DNS, production robots.txt or search console setting; work only in the working tree.
- Never invent a metric, ranking, search volume or competitor fact; write "unknown".
- Never remove a table, form, internal link, image, structured data, price or phone number without listing it and getting the user's yes.
- Never crawl impolitely: obey robots.txt, stay on the target host, respect the page cap, wait at least one second between requests, send a plain identifying user agent, stop on repeated 429 or 5xx.
- Never call a paid API or service without the user's quoted authorisation.
- Never recommend or write keyword stuffing, doorway pages, hidden text, fabricated reviews, fabricated author experience or bought links.
- Never put the user's private data (analytics exports, search data) into a request to a third party.
- Never edit a page the user says was changed in the last 60 days: flag it, since its effect is not measurable yet.
