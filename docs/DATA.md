# Bring your own data

The audit packs never connect to your accounts. They read files. This page lists the exports worth providing, then how to feed a pack from a data server you run yourself.

## With no connection at all

Put the files in a folder of the project and name that folder in the task:

```
/pzero-flow seo: audit https://example.com, goal: quote requests, data in ./data
```

Any tabular or JSON export is accepted. The intake phase reports what each file covers and what it does not (period, row caps, missing columns); anything outside the files is written "unknown", never estimated.

### `seo`

| Export | Where it comes from | What it unlocks |
|---|---|---|
| Queries and pages, with clicks, impressions and position | Search Console, performance report | Queries at positions 4 to 20, pages losing clicks |
| Query-by-page pairs | Search Console API or a reporting tool | Which page answers which query; without it the pack says so |
| Organic sessions and conversions per landing page | Your analytics tool | Ordering actions by the business goal |
| A crawl export | Any crawler | Replaces the pack's own crawl on large sites |

With no export, the pack still runs: it crawls up to the page cap and audits what it can observe.

### `ads-audit`

| Export | What it unlocks |
|---|---|
| Campaigns, ad groups and keywords, with cost, clicks and conversions | Structure, spend per campaign, bid strategy next to its results |
| Search terms report | Waste by theme and the proposed negatives; without it, relevance is asked as questions |
| Conversion actions with their settings | Which action counts as the goal, double counting |
| Report segmented by conversion action and day | The date a tracking regime changed |
| Change history | What changed on that date |
| Analytics events and purchases per day | Checking platform conversions against real orders |

Fields that look like tokens or keys are never copied into the normalised data, and no customer identifier, name or transaction id is copied into a finding.

## Optional: a data server you run yourself

A Model Context Protocol (MCP) server gives Claude Code read access to a data source with your own credentials. This repository ships no connector and stores no key. You install the server, you authorise it, and its credentials stay on your machine.

The reliable way to use one with a pack is in two steps, so the audit still works from files that can be re-read and recomputed:

1. Ask Claude Code to export what the pack needs, through the server's tools, into a folder (CSV or JSON, one file per report, with the period in the file name).
2. Run the pack on that folder.

Servers checked on 2026-12-07 (existence, maintainer, licence). **None has been tested with these packs**: the packs were run with exports only.

| Source | Server | Maintainer | Licence |
|---|---|---|---|
| Google Analytics 4 | [googleanalytics/google-analytics-mcp](https://github.com/googleanalytics/google-analytics-mcp) | Google Analytics organisation | Apache-2.0 |
| Google Ads | [googleads/google-ads-mcp](https://github.com/googleads/google-ads-mcp) | Google Ads organisation | Apache-2.0 |
| DataForSEO | [dataforseo/mcp-server-typescript](https://github.com/dataforseo/mcp-server-typescript) | DataForSEO | Apache-2.0 |
| Search Console | [AminForou/mcp-gsc](https://github.com/AminForou/mcp-gsc) | community, not Google | MIT |

No Search Console server published by Google was found on that date; the one listed is a community project. Read any server's code and permissions before giving it access to an account.

Things to know before connecting:

- **Read-only scopes.** Authorise the narrowest scope the server offers. The packs never write to an account, and a server that can change campaigns should not be used for an audit.
- **Paid calls.** DataForSEO bills per call. Workers refuse to call a paid API unless the brief quotes your authorisation word for word, so say it in the task, with a ceiling.
- **Google Ads needs a developer token**, requested from the platform, and a Google Cloud project for OAuth. Exporting reports by hand is faster for a one-off audit.
- **Your data stays local.** The packs forbid putting analytics or search data into a request to a third party.
