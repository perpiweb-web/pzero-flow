# pzero-flow: plan (v1)

Upstream copy to fork from: `~/.claude/mods-tiers/claude-kit/` (read-only, never edit it).
Spec: `docs/SPEC.md`. Workers never push, never touch `~/.claude`, never install plugins.

## 1. Scaffold and rename the flow plugin (Light)

Copy `plugins/savvy-flow` and `plugins/savvy-progress` from the upstream copy into
`plugins/pzero-flow` and `plugins/pzero-progress` (no `.git`, no `session-band`). In
`plugins/pzero-flow` only: rename the skill folder and the five agent files, apply the naming
table of the spec inside every file, set Light to `sonnet` / `medium`, add the two worker
guardrails to each agent, bump to 2.0.0. Write `.claude-plugin/marketplace.json`, `LICENSE`,
`NOTICE`, `.gitignore`. Do not edit `plugins/pzero-progress` content (task 2) nor rewrite
SKILL.md beyond the renames (task 3).
Verify: `claude plugin validate plugins/pzero-flow`; `grep -ri savvy plugins/pzero-flow` empty.

## 2. Fork the progress mod (Careful), after 1

In `plugins/pzero-progress`: apply the naming table (tools, config option, agent-name
matching, strings, state types, tests), add the `fr` locale, label Light as Sonnet / medium,
version 2.0.0, manifests and README updated. No new capability.
Verify: `claude plugin test plugins/pzero-progress`, `claude plugin validate plugins/pzero-progress`,
`grep -ri savvy plugins/pzero-progress` empty, diff against upstream shows no new `$.` API.

## 3. Packs and house rules in the playbook (Careful), after 1

Extend `plugins/pzero-flow/skills/pzero-flow/SKILL.md` with the spec's "Packs" and "House
rules", update the tiering table, keep every upstream rule. Write
`skills/pzero-flow/packs/_template/PACK.md` and `docs/PACKS.md`.
Verify: `claude plugin validate plugins/pzero-flow`; a dry read of the playbook with
`seo: audit example.com` and with a plain task resolves unambiguously.

## 4. READMEs (Medium), after 2 and 3

Root `README.md` (English) and `README.fr.md`, `plugins/*/README.md`: what it is, the tiers,
packs in two minutes, install from the marketplace and by hand, credits.
Verify: every command and path quoted exists; `claude plugin validate .`.
