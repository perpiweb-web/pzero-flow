# pzero-progress

A Claude Code mod: a progress bar above the prompt and a live panel of subagents. Made for the [pzero-flow](../pzero-flow) skill, and useful with any subagents.

## Install

```
/plugin marketplace add perpiweb-web/pzero-flow
/plugin install pzero-progress@pzero-flow
```

Restart the session afterwards. To load it by hand (`claude --plugin-dir` or `CLAUDE_CODE_PLUGIN_DIRS`), see the [repository README](../../README.md#by-hand). Mods are built on function hooks, an early-access Claude Code API: tested on Claude Code 2.1.337, and it may change between releases.

The mod draws the bar and the panel and registers the two tools below. It adds no file, process or network access.

## What it shows

- **Progress bar**: the flow's title, phase, accepted tasks out of planned, and a button with the crew size that opens the panel. It appears once something reports progress (pzero-flow does) or a `pzero-*` worker starts.
- **Agents panel** (`/agents-info` toggles it; `/agents-info open` opens it or brings it forward without toggling): running, finished and planned subagents with model, effort, task progress, context, estimated cost and time. Working crabs walk, and each pzero tier animates its prop: the astronaut floats, the detective sweeps the magnifier, the engineer turns the wrench, the chef tosses the omelette, the racer runs with a fluttering flag. `prefers-reduced-motion` stops them.

## Tools it adds

- `mcp__pzero-progress__progress`: the orchestrator reports the plan, phase and accepted tasks. Only the main session can: a call from a subagent is ignored, so a worker cannot rename, finish or reset the flow.
- `mcp__pzero-progress__step`: a worker reports its own steps (`done`, `total`, `note`). A worker that does not report shows its context fill in grey instead. The tool is listed up front rather than behind ToolSearch, and each `pzero-*` worker gets one line at the end of its brief asking for these reports.

Cost is a rough estimate from token counts and a built-in per-model price table (`PRICES` in `hooks/register.tsx`, list prices as of 2026-10-10), not a bill. Cache writes are priced at the 1-hour rate, which is what Claude Code writes on a subscription; a session that writes 5-minute entries is overestimated there.

## Settings

`language`: `auto` (default), `en`, `fr`, `ru` or `he`. Hebrew draws the bar and the panel right to left. `auto` follows Claude Code's `language` setting, then the system locale, and falls back to English (French when either says French). Set it in `/config`, or, for a mod loaded by hand, in `~/.claude/settings.json`:

```json
{ "pluginConfigs": { "pzero-progress": { "options": { "language": "fr" } } } }
```

`autoOpen`: `pzero` (default) or `any`. With `pzero` the panel opens by itself when a `pzero-*` worker starts or a plan is reported. With `any` it also opens, once per session, when any other subagent starts. `/agents-info` toggles it either way.

Full documentation is in the [repository README](../../README.md).
