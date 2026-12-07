.claude-plugin/marketplace.json: catalog read by `/plugin marketplace add`; touch when a plugin or version changes
plugins/pzero-flow/.claude-plugin/plugin.json: manifest of the skill plugin
plugins/pzero-flow/skills/pzero-flow/SKILL.md: orchestrator playbook; the product's core
plugins/pzero-flow/skills/pzero-flow/packs/: bundled packs; `_template/PACK.md` is the starting point
plugins/pzero-flow/skills/pzero-flow/packs/<name>/PACK.md: bundled packs (seo, redesign, code-audit, seo-article, ads-audit)
plugins/pzero-flow/agents/: the five tier workers (model, effort, rules)
plugins/pzero-progress/hooks/register.tsx: the mod: progress band, agents panel, the two tools
plugins/pzero-progress/hooks/*.test.*: tests of the mod (`claude plugin test`)
plugins/pzero-progress/types/index.d.ts: `$.state` contract of the mod
docs/SPEC.md: what v1 is and is not
docs/PLAN.md: ordered tasks
docs/PACKS.md: pack format reference, with a worked example
docs/DATA.md: exports worth providing per pack, optional data servers; update when a pack's inputs change
README.md, README.fr.md: public front page, English and French
LICENSE, NOTICE: MIT and upstream credits
docs/CHANGELOG.md: release history; add an entry with every version bump
