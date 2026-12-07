---
name: redesign
description: "Redesign of existing pages or screens in the working tree, with an inventory before and after so nothing that makes them work disappears without the user's yes. Run on a real landing page."
version: 1.0.0
---

## When to use

Redesigning or restyling existing pages, templates, components or screens whose source is in the working tree, without losing what makes them work. The core rule: inventory before, inventory after, and nothing disappears or changes without the user's yes.

Not for: a brand-new page with nothing to preserve (plain task), a content rewrite for search (the `seo` pack), an edit on a live CMS or site (this pack never touches a live system).

The pack is tool-agnostic. It works with what the session has: the build and preview commands, a browser or screenshot tool if one is allowed, and the source. Without a tool to see or measure something, that check is written "not verified", never assumed.

Field names, types and statuses stay in English; `diagnosis.md`, `direction.md`, `conversion-check.md` and `changes.md` are written in the user's language.

## Inputs

Ask in one batch; skip what the request or the project already answers.

1. **Scope**: pages, templates or components as file paths and, if served, their URLs.
2. **Business goal and conversion paths**: what the page must make the visitor do (form, call, purchase, sign-up), and where each path ends.
3. **Keep as is**: what the user likes and wants kept. The redesign starts from what exists.
4. **References**, if any: a reference sets a level of quality; it is not a model to copy.
5. **Constraints**: brand, fonts, colours, framework, components to reuse, accessibility needs of the user or the audience (for example colour vision deficiency).
6. **Audience and devices** that matter most, which set the breakpoints to check.
7. **Known and intentional**: things not to "fix". Copied into every diagnosis and build brief.
8. **Build and preview**: the commands, and whether a browser or screenshot tool may be used.

## Phases

All deliverables go in `redesign/` at the project root; scratch scripts go in `redesign/_scripts/<phase>/`. Workers cannot write report files: Diagnosis and Conversion check return their report as text, and the orchestrator saves it after checking. Workers may write CSV, JSON, screenshots, scripts, and the site's own source files in the Build phase.

Order: 1 and 2 run in parallel (the diagnosis takes its own captures), then 3. The flow stops at 3 until the user approves the direction. Build tasks run in parallel only when they touch different files. 5 and 6 run in parallel after every Build task is accepted, by workers that did not build. The flow stops at 5 on any `unapproved` row.

Working copy: when the source belongs to a project another session may be editing, or to a live site's deploy folder, work on a frozen copy and keep a second untouched copy of the state before, so that before and after can be diffed and served side by side. `changes.md` then says how to carry the result back.

Approvals: every yes the user gives (direction, a removal, a change to a protected element) is recorded by the orchestrator in the `## Approved changes` section of `redesign/direction.md`, with the inventory row key and the user's words. Phase 5 reads approvals from there only. When the user approves a lot, the orchestrator writes down every row that lot touches, behaviours and script or style references included, not only the visible ones: a row missing from the list comes back `unapproved` at phase 5. New copy written during the build (error messages, helper text) is never covered by the approval of a lot: it is listed and needs its own yes. A change the orchestrator makes itself after the build goes through the same diff.

Breakpoints: those set by input 6, and always at least one small and one wide screen; the same set before and after.

1. **Inventory before** (Light)
   - Purpose: for each page in scope, from the built output when the project builds, otherwise from the source, list every element that could be lost.
   - The inventory also covers what a restyle breaks silently: behaviours read from the scripts (prefill, validation rules, menu), form handler fields and redirects, asset references with their cache parameter, and media queries such as reduced motion.
   - Deliverable: `redesign/inventory-before.csv`, one row per element; the script that wrote it in `redesign/_scripts/inventory/`, reusable as is in phase 5. Screenshots at the main breakpoints in `redesign/before/` when a tool is available.
2. **Diagnosis** (Heavy)
   - Purpose: judge the pages against the business goal: visual hierarchy, clarity of the first screen, proof, calls to action, reading order on small screens, accessibility (contrast measured on the real background at its worst moment when the background moves, focus, alt text, information carried by colour alone, the page under reduced motion, without JavaScript and by keyboard only), consistency of components, anything that looks templated. Performance only if measured.
   - Every point carries evidence: file:line, measured contrast ratio, or screenshot region.
   - Deliverable: content of `redesign/diagnosis.md`, returned as text.
3. **Direction** (orchestrator only, never delegated; section 2 of the playbook applies)
   - Purpose: a short written direction derived from the product itself, not from a reference: what stays, what changes, type scale, spacing rule, colour roles, component rules, states (hover, focus, error, empty, loading).
   - Show a mockup or annotated plan to the user and get an explicit yes before any build. List in the direction every inventory row it would remove or alter; each needs its own yes.
   - Deliverable: `redesign/direction.md`, ending with `## Approved changes`.
   - Then split the build into one brief per page or component, each with the direction verbatim and the inventory row keys it may touch.
4. **Build** (Careful; one task per page or component; Fable only if the user explicitly asked for a design feature)
   - Purpose: implement the direction in the working tree.
   - Before each edit the worker lists the inventory rows the change would remove or alter. A row outside the brief's allowed list, or any removal or change to a form, tracking tag, URL, title, meta description, canonical or h1 text that is not in `## Approved changes`, stops the task: the worker reports instead of editing.
   - Deliverable: the changed source files.
5. **Inventory after and diff** (Light)
   - Purpose: rebuild, rerun the phase 1 script unchanged, compare.
   - Deliverable: `redesign/inventory-after.csv`; `redesign/diff.csv`, every row present before and absent or changed after, and every row added, with status `approved` (its key is in `## Approved changes`), `artefact` (the difference comes from how the script counts, proven by opening the source: a reworded text that changes a key, a file size, a tag counted under another type) or `unapproved`; when in doubt, `unapproved`; screenshots in `redesign/after/` at the same breakpoints as before.
6. **Conversion check** (Careful)
   - Purpose: exercise each conversion path on the built result: the form posts to the same action with the same method and field names, required validation still works, phone and email links are intact, each tracking tag and event is present and fires where a tool allows observing it, the scripts the path needs are loaded on the real page. Compare the request body of the same filling before and after. Test the new page with the old cached assets when asset names or cache parameters did not change. Check that any client-side validation the build tightened refuses nothing the server accepts. A server-side handler that sends mail or writes data runs only on a copy with sending neutralised and proven so (a stub that logs), never as is. A page that answers 200 proves nothing.
   - Deliverable: content of `redesign/conversion-check.md`, returned as text.
7. **Close** (orchestrator only)
   - Deliverable: `redesign/changes.md`: what changed, what was kept, losses approved (with the user's words), deviations from the direction, what was not verified and why.

## Task templates

Inventory row key: `page,type,identifier`. Location is recorded but is not part of the key, since line numbers move with any edit; for the same reason no line number, byte size or CSS class goes into `identifier` or `detail`. A key built from a text changes when the text is reworded: prefer a structural identifier (section id and rank) for headings and text blocks, with the text in `detail`. Types: `heading`, `text`, `table`, `form`, `link_internal`, `link_external`, `image`, `structured_data`, `price`, `phone`, `email`, `script`, `meta_title`, `meta_description`, `canonical`, `cta`.

### Inventory (before or after)

> Goal: inventory the elements of <pages> in <built output folder, or source files>. Mode: <before | after>.
> Output: `redesign/inventory-<before|after>.csv` with header `page,type,identifier,detail,location`. `identifier`: heading text, form action, link target, image src, tag id, structured data type, price or number as written. `detail`: word count for text, method and field names for a form, anchor for a link, alt for an image. `location`: file:line. Script in `redesign/_scripts/inventory/`; in after mode, run the existing script unchanged. Screenshots at <breakpoints> in `redesign/<before|after>/` if <tool> is available. After mode also: `redesign/diff.csv` with header `page,type,identifier,before,after,status`, status `approved` only for keys listed in `## Approved changes` of `redesign/direction.md`, else `unapproved`.
> Do not: edit any file outside `redesign/`; fetch anything but the local build or preview.
> Verify: pick 5 rows at random and confirm each against the file and line named; report the row count per page and type.

### Diagnosis

> Goal: diagnose <pages> against this business goal: <goal and conversion paths>. Keep as is: <list>. Constraints: <list>. Known and intentional, do not report: <list or "none">. Audience and devices: <list>.
> Inputs: `redesign/inventory-before.csv`, `redesign/before/`, source files <paths>.
> Output: return the full content of `redesign/diagnosis.md` as text; do not write the file. One point per line: `[severity: critical|major|minor] <file:line or screenshot region> | <problem> | evidence: <observed or measured> | method: <how> | suggestion: <direction, not code>`, critical first, then `## Checked, nothing found`. Scratch scripts in `redesign/_scripts/diagnosis/`.
> Do not: edit any file; estimate a contrast ratio or a speed without measuring it; propose copying a reference.
> Verify: re-measure two contrast ratios and re-open three file:line references; state which.

### Build

> Goal: implement the approved direction on <page or component>. Files: <paths>.
> Direction, verbatim: <the approved text of `redesign/direction.md`>.
> Inventory rows this task may remove or alter: <keys, or "none">. Approved changes that apply: <entries, or "none">.
> Before each edit, list the inventory rows it would remove or alter. If anything outside the allowed list would be removed or altered, stop and report instead of editing.
> Do not: touch files outside <paths>; add a script, font host or tracker; write copy that states a fact; rename a class, id or element the inventory script keys on; deploy or publish.
> New copy you had to write (error messages, helper text, adapted labels): list each sentence in your report as needing the user's yes.
> If asset files changed, say whether their names or cache parameters changed too.
> Verify: rebuild with <command>; confirm every allowed row is in its intended state and every other row of these files is unchanged; report states implemented (hover, focus, error, empty, loading).

### Conversion check

> Goal: exercise each conversion path on the built result served by <preview command or local URL>. Paths: <list: start page, element, end point>. Expected per path: <form action, method, field names, required fields, tel and mailto targets, tracking ids and events, scripts>, taken from `redesign/inventory-before.csv`.
> Output: return the full content of `redesign/conversion-check.md` as text; do not write the file. One line per check: `<path> | <check> | result: pass, fail or not verified | evidence: <observed request, DOM excerpt, console or network line>`, then `## Checked, nothing found`. Scratch scripts in `redesign/_scripts/conversion/`.
> Do not: submit a form to a live endpoint or send real personal data (inspect the request, or stop at the step before sending); infer a pass from a status code; edit any file.
> Verify: every pass cites an observation; every check you could not run is `not verified` with the reason.

## Deliverables

- `redesign/inventory-before.csv`, `redesign/inventory-after.csv`: header `page,type,identifier,detail,location`.
- `redesign/diff.csv`: header `page,type,identifier,change,before,after,status,reason`; no `unapproved` row at close.
- `redesign/before/`, `redesign/after/`: screenshots at the same breakpoints, when a tool was available.
- `redesign/diagnosis.md`, `redesign/conversion-check.md`: saved by the orchestrator, ending with `## Checked, nothing found` and `## Verification`.
- `redesign/direction.md`: the approved direction, ending with `## Approved changes` (row key, user's words).
- `redesign/changes.md`: changed, kept, approved losses, deviations, not verified.
- The changed source files in the working tree, nothing deployed.

## Review checklist

- `diff.csv` has no `unapproved` row, each `artefact` row was proven in the source, and new copy from the build has the user's yes; spot-check 10 rows of each inventory against the source.
- The inventory script is the same file for before and after; the row counts per type are explained by approved changes.
- Look at the visual result yourself (preview or screenshots) at the main breakpoints: a worker's "done" does not close a design task.
- Every conversion path was exercised, not inferred; anything not exercisable is listed as not verified.
- The build matches `direction.md`; deviations are listed in `changes.md`.
- Contrast and focus were measured, not judged by eye, where a tool allows.
- No copy states a fact that was not in the source or given by the user.
- Each saved report ends with `## Verification`: what the worker and the orchestrator re-ran.
- Nothing outside the scope changed (`git diff --stat`).

## Guardrails

- Never deploy, publish or touch a live site or CMS; work only in the working tree.
- Never remove a table, form, internal link, image, structured data, price, phone number, email or tracking tag without listing it and getting the user's yes.
- Never change a form's action, method or field names, a tracking id, a URL, a title, a meta description, a canonical or an h1 text unless the user approved that exact change.
- Never invent copy that states a fact: figures, clients, testimonials, ratings, certifications.
- Never copy a reference's layout, text or assets; a reference sets a level, not a template.
- Never carry information by colour alone; never ship text under the contrast the user's constraint or WCAG AA requires.
- Never add a third-party script, font host or tracker that was not there, without the user's yes.
- Never submit a form to a live endpoint or send real personal data while checking a path; inspect the request, or stop before sending.
- Never start building before the user approved the direction.
