---
name: seo-article
description: "One new article for search, sourced and built on the author's own material, ending as a draft with its evidence, never published."
version: 1.0.0
---

## When to use

Writing one new article for search on a site whose existing content is readable (source folder in the working tree, or a sitemap). The article must deserve to exist: every fact sourced, real elements of its own that the pages already answering the query lack, no invented experience. The flow stops rather than draft filler, and it never publishes: it ends with a draft and its evidence.

Not for: refreshing a page already published (an edit with its own risks: run it as a plain task, starting with an inventory of what the page holds), product or landing copy, bulk generation of many articles. Those run as a plain task.

The pack is tool-agnostic and names no vendor. Web search and fetches are used only if the session has them and the user allows them. Missing information is written "unknown", never filled in.

Field names stay in English; the article and every prose deliverable are written in the language the user asked the article in.

## Inputs

Ask in one batch; skip what the request or the project already answers.

1. **Topic**: the topic or target query, and the reader's intent as the user sees it.
2. **Site**: source folder and/or sitemap URL, and where articles live.
3. **Market**: audience, country, language.
4. **Own elements**: first-hand data, cases, measurements, documents, positions the author holds; paths or text. The article is built on these.
5. **Voice**: one or two texts the author wrote, or written rules; who signs.
6. **Sources**: sources the user trusts, and sources to avoid.
7. **Tools and shape**: may a web search or fetch tool be used; length range; internal pages that should be linked; whether this is a short news piece.
8. **Known and intentional**: claims or angles to avoid. Copied into every brief.

## Phases

Fix the working slug from the topic at planning (lowercase ASCII, hyphens); it names the folder and never changes. All deliverables go in `article/<slug>/` at the project root; scratch scripts in `article/<slug>/_scripts/<phase>/`.

Workers cannot write report or document files: a worker returns the full content of a `.md` deliverable as text, and the orchestrator saves it after checking it. Workers write only the CSV files named in their brief and scratch scripts.

Order: phases 1 and 2 run in parallel; phase 3 waits for both; phase 4 follows; phases 5 and 6 run in parallel on the saved draft (on-page depends only on the text); phase 7 closes. A stop verdict or a failed gate ends the flow with a report to the user, not a draft.

1. **Research** (Heavy)
   - Purpose: if a search tool is available and allowed, read the pages currently answering the query and state how many and which; otherwise work only from the user's sources and say so in the first line. Skip the sources the user excluded.
   - Deliverable: content of `research.md`, returned as text: what each page covers, what all of them lack, the questions left unanswered, a source list (URL, title, date read).
   - Deliverable: `facts.csv`, written by the worker, one row per fact the article may use.
   - Before phase 3, the orchestrator has a few `facts.csv` rows re-read at their source by an agent that is given the claims and the URLs but not the file, and corrects any row that says more than the page (watch modal verbs: "can" is not "must").
2. **Cannibalisation check** (Medium)
   - Purpose: from the site's content, list existing pages that already serve the same intent, with title and URL or file. Verdict: `new article`, or `stop` because a page already answers it (the right move is then an edit of that page, outside this pack).
   - Deliverable: content of `overlap.md`, returned as text, ending with the verdict line.
3. **Angle and effort gate** (orchestrator only, never delegated)
   - If `overlap.md` says `stop`: stop and name the page that already answers the intent.
   - List the own elements the article will bring that the pages read in phase 1 lack, numbered `E1`, `E2`... Each is real and traces to a user input or a project file, named next to it. Open that source before counting the element, and write next to it what it does not establish (cause, origin, start date, duration): the draft may not fill those gaps.
   - Fewer than 5 (3 for a short news piece): stop, tell the user what is missing and ask for material. Do not draft.
   - Then write `outline.md`: the numbered own elements with their sources; the angle in one sentence; how the first 100 words answer the intent; headings; where each own element and each `facts.csv` row goes; internal links planned (target and anchor).
4. **Draft** (Careful)
   - Purpose: write the article from `outline.md`, `facts.csv`, the own elements and the voice samples. No fact outside `facts.csv` and the own elements.
   - Deliverable: content of `draft.md`, returned as text: the article in Markdown, no front matter, followed by a `--- trace ---` block listing for each factual paragraph the F and E ids it relies on.
   - The orchestrator rereads the draft against the outline before saving it; the trace is a pointer for the checker, never evidence.
5. **Fact check** (Medium; a new worker, never the drafter resumed)
   - Purpose: try to prove the draft's claims unsupported. Trace every factual sentence to a `facts.csv` row or an own element, re-opening own elements at their project source rather than trusting the trace, and run every command the article gives on a local fixture.
   - Deliverable: `claims.csv`, written by the worker. Rows `unsupported` or `altered` send the draft back to phase 4 with the list, or the sentences are cut; each return counts toward the two-return cap, and phase 5 runs again on the new draft. Rows `weakened` or `untested` are fixed by the orchestrator in the draft (soften to what the source says, or cut), listed in `handoff.md`; `claims.csv` then records the state before those fixes and says so. Recount the length after the fixes.
6. **On-page** (Light)
   - Purpose: title, meta description, slug, heading structure, internal links checked against the site's content, image needs listed (never generated or sourced without the user's yes).
   - Deliverable: content of `on-page.md`, returned as text.
7. **Close** (orchestrator only)
   - Read the whole draft once as the target reader, then write `handoff.md`: what the article brings that the read pages do not (the own elements), the limits of the research (pages read, or user sources only), what remains unknown, what the user must confirm before publishing. Always list for confirmation: any statement that discloses a weakness of the user's own systems or business, any duration or cause the sources only bound, and anything the article implies is fixed that is not.
   - Publishing is the user's act; the flow ends with files in the working tree.

## Task templates

### Research

> Goal: research for an article on <topic or query>, reader intent <intent>. Market: <audience, country, language>. Known and intentional: <list or "none">.
> Inputs: search and fetch allowed: <yes/no>. Sources the user trusts: <list>. Sources to avoid: <list>. If allowed, read at most <n> pages currently answering the query; otherwise only the user's sources.
> Output: return the full content of `article/<slug>/research.md` as text; do not write the file. First line: what was read (count, and whether by search or user sources only). Then per page what it covers, what all of them lack, the questions left unanswered, and a source list `URL | title | date read`.
> Also write `article/<slug>/facts.csv` with header `id,claim,source,location,date_read`: `id` F1, F2...; claim paraphrased; source a URL or file path; location the section, page or line. Scripts in `article/<slug>/_scripts/research/`.
> Do not: quote more than 15 words from any source; record a fact without its source and location; use an excluded source; send the user's own elements or documents to any third party.
> Verify: re-open three `facts.csv` rows of your choice at their location and confirm the claim; state which.

### Cannibalisation check

> Goal: find the pages of <site> that already serve the intent "<intent>" for <topic or query>.
> Inputs: <source folder and/or sitemap URL>; articles live in <path>. Fetch allowed: <yes/no>.
> Output: return the full content of `article/<slug>/overlap.md` as text; do not write the file. One line per candidate `title | URL or file | intent it serves | overlap: full, partial or none`, then the method (files read, sitemap URLs fetched), then the last line `verdict: new article` or `verdict: stop, <page> already answers it`.
> Do not: edit any site file; request a guessed path; fetch more than one request per second.
> Verify: open the two closest candidates again and confirm the title and intent recorded.

### Draft

> Goal: write the article from `article/<slug>/outline.md`, in <language>, <length range>, signed <author>.
> Inputs: `outline.md`, `facts.csv`, own elements <paths or text, with their E ids>, voice samples <paths or rules>. Known and intentional, avoid: <list or "none">.
> Output: return the full content of `article/<slug>/draft.md` as text; do not write the file. Markdown, no front matter, then a `--- trace ---` block: for each factual paragraph or list item, the F and E ids it relies on.
> Do not: state a fact absent from `facts.csv` and the own elements (write "unknown" or leave it out); invent an experience, test, quote, figure, client, testimonial or credential, including what the author thought, noticed, forgot or did ("I had not reread them") when no own element says it; stretch an own element with a quantifier, a duration or a cause it does not contain ("almost all", "for six months", "because"); give a command you have not run on a fixture; quote more than 15 words from a source or follow one source's structure; add a section only to reach the length; repeat the query for its own sake.
> Verify: the first 100 words answer the intent; every own element of the outline appears; reread two paragraphs against the voice samples and name what you changed, or "nothing"; count the words; say which commands you ran and on what.

### Fact check

> Goal: try to prove the claims of `article/<slug>/draft.md` unsupported. You did not write this draft.
> Inputs: `draft.md` (its trace block is a pointer, not evidence), `facts.csv`, own elements <E ids with the project files they come from; open them>. Scratch folder for fixtures: <path>.
> Output: `article/<slug>/claims.csv` with header `excerpt,support,status`: excerpt at most 15 words of the draft sentence; support a `facts.csv` id, an E id, or `none`; status `supported`, `unsupported`, `altered` (the draft says other than its support), `weakened` (true at the core but stretched: a total, a quantifier such as "all", "most", "none", a duration, a cause, a generalisation) or `untested` (no source either way). One row per factual statement, table rows and list items included. In your report: the count per status and every row that is not `supported`, with what the source really says.
> Do not: edit the draft; accept your own knowledge as support; skip a sentence because it looks obvious; run a command of the article against a real site (local fixture or local server only).
> Verify: for five rows marked `supported`, re-open the source at its location and confirm; state which. Run each command the article gives and report any false positive or empty result.

### On-page

> Goal: on-page elements for `article/<slug>/draft.md` on <site>.
> Inputs: `draft.md`, `outline.md` (planned links), `overlap.md` (pages that should link to the article later), two existing articles for the front matter format <paths>, the articles folder <path>.
> Output: return the full content of `article/<slug>/on-page.md` as text; do not write the file. Slug (checked free), title and meta description with their character counts, H1, front matter in the site's exact format with unknown fields marked to fill, each outgoing link with target, anchor and whether the target exists, suggested incoming links, image need in one line.
> Do not: change any file; add a fact the draft does not contain; recommend structured data without a source for its current effect.
> Verify: counts measured by a command; every target path checked.

## Deliverables

- `article/<slug>/research.md`: what was read and its limits, per-page coverage, what all pages lack, open questions, source list.
- `article/<slug>/facts.csv`: `id,claim,source,location,date_read`.
- `article/<slug>/overlap.md`: candidate pages, method, verdict line.
- `article/<slug>/outline.md`: numbered own elements with sources, angle, first 100 words plan, headings, placement of each element and fact, internal links.
- `article/<slug>/draft.md`: the article in Markdown.
- `article/<slug>/claims.csv`: `excerpt,support,status`, no `unsupported` or `altered` row left; `weakened` and `untested` rows fixed in the draft and listed in `handoff.md`.
- `article/<slug>/on-page.md`: title, meta description, slug, headings, checked internal links, image needs.
- `article/<slug>/handoff.md`: own elements, research limits, unknowns, what the user must confirm before publishing.
- A flow stopped at phase 2 or 3 leaves `research.md`, `facts.csv`, `overlap.md` and a `handoff.md` saying why it stopped and what material is missing.

## Review checklist

- `claims.csv` has no `unsupported` or `altered` row left, and every `weakened` or `untested` row is fixed in the draft; spot-check 10 rows against their sources.
- Quantifiers, durations and causes in the draft say no more than their source; every command in the article was run on a fixture by someone other than the drafter.
- The own elements counted at the gate are all present in the draft and each traces to a user input.
- The first 100 words answer the intent; no section exists only to reach a length.
- No sentence states an experience, a test, a client or a result that the inputs do not contain.
- No passage longer than 15 words is taken from a source; a structure similar to one source is rewritten.
- Internal links point to pages that exist; no existing page serves the same intent.
- The voice matches the samples: read two paragraphs against them.
- Each `.md` deliverable is saved only after this check, and says in its last line what was verified.

## Guardrails

- Never publish, schedule or send the article anywhere, and never change a site file or CMS; the flow ends with files in `article/<slug>/`.
- Never invent an experience, a test, a quote, a figure, a client, a testimonial or an author credential.
- Never state a fact that is not in `facts.csv` or the user's own elements; write "unknown" or cut it.
- Never quote more than 15 words from a source, and never reproduce a source's structure paragraph by paragraph.
- Never write keyword stuffing, filler sections, or a page that duplicates the intent of an existing page.
- Never call a paid API or service without the user's quoted authorisation.
- Never put the user's private data or documents into a request to a third party.
- Never draft when the effort gate failed; ask the user for material instead.
