# Research schema

This directory is the LLM wiki and the autoresearch lab for the documentary research in this repository. Agents that work here follow this file. Application code, routes, styles, and example data outside `research/` are out of scope. Do not edit them from a research task.

`CLAUDE.md` in this directory is exactly the line `@AGENTS.md`.

## Permissions

| Path | Writer | Rule |
| --- | --- | --- |
| `raw/` | Human | READ ONLY and immutable. A file deposited here is a source. Agents never create, edit, rename, move, or delete sources. Agents never download, scrape, or copy a text into `raw/`. |
| `wiki/` | Agent | Read-write. The agent maintains pages, `index.md`, and `log.md`. |
| `program.md` | Human | READ ONLY. The research program. Agents follow it and do not edit it. |
| `lab/prepare.py` | Human | READ ONLY harness. Approved data limits, the evaluation, the time budget, and the memory budget live here once a human configures them. |
| `lab/train.py` | Agent, only after `program.md` is approved | The sole mutable experiment script. |
| `lab/results.tsv` | Agent, append-only, only after approval | Untracked. Five columns. Never rewrite or delete a row. |
| `research-brief.md` | Nobody | Immutable provenance. Do not edit. Do not append. |
| `findings.tsv` | Nobody | Immutable provenance. Do not edit. Do not append. |
| `findings-log.md` | Nobody | Immutable provenance. Do not edit. Do not append. |

`raw/.gitkeep` is a directory marker so the empty directory can be tracked. It is not a source. Do not treat it as evidence.

## Current gate

`program.md` is DRAFT and BLOCKED. The objective, metric, dataset, harness, time budget, and memory budget are unapproved. `prepare.py` and `train.py` are UNCONFIGURED and must exit 2. `raw/` has no source documents. Do not run an experiment. Do not invent a metric. Do not acquire raw sources. Do not edit `train.py` while the program is blocked. Do not promote a legacy finding to KEEP.

## Evidence

A wiki claim uses one of these statuses:

- **KEEP** — during this wiki's life, the agent opened a file in `raw/` and copied the claim from a Tier-1 text of the kind named in `research-brief.md`: a Founders Online documentary transcription, a National Archives constitution or amendment transcription, an official statute or treaty text, Farrand's printing of a convention note on the cited page, or an opinion of the Court in United States Reports. A recognized documentary edition showing the raw words qualifies. A web URL, a search snippet, an editorial note, and a legacy row do not count as opening the source.
- **CONTESTED** — two such opened Tier-1 sources directly contradict. Keep both claims and record both sides. Do not delete either side.
- **DROP** — the claim is unsupported. Snippets, quote sites, textbooks, a broken citation chain, an unread page, an editorial note whose document was not opened, and an inference about what a founder would have thought are dropped. Record the drop. Do not leave the unsupported sentence standing as fact.
- **SUPERSEDED** — a newer KEEP claim replaces an older one. Leave the old claim in place, mark it SUPERSEDED, and point to the newer claim. Do not delete history.
- **LEGACY-UNVERIFIED** — the claim was copied from `findings.tsv` or `findings-log.md`, and the original has not been reopened from `raw/`. This is the status of every seeded page. A legacy column value of `kept` is not KEEP. Do not auto-promote it.

The legacy tier values `Tier-1`, `editorial note`, `inference`, `not opened`, and `secondary essay` describe the old ratchet. They are provenance. They are not a new examination of the document.

Locators are exact primary locators: a page, a paragraph incipit, an article, a section, or a reporter page. For a legacy row, copy the `locator` field and label it as a legacy locator. Do not invent a page or a paragraph.

Link wiki pages only as `[[page-slug]]`. The slug is the filename without `.md`. Do not use alias syntax.

## Wiki layout

- `wiki/sources/` — one page per primary document.
- `wiki/concepts/` — one page per recurring idea.
- `wiki/entities/` — one page per person the claims are about.
- `wiki/syntheses/` — cross-source filings, including a reusable answer to a query.
- `wiki/index.md` — the catalog. Four sections, in this order: Sources, Concepts, Entities, Syntheses. Within each section, entries are alphabetical by page slug. Each entry is one line: `[[page-slug]]`, then a one-line summary. Update the index when a page is added, renamed, or removed.
- `wiki/log.md` — append-only. Never edit or delete a prior line. A fixed header may sit above the first dated line and is not an event.

Log line:

`YYYY-MM-DD HH:MM | [INGEST|QUERY|LINT] | target | summary`

The operation is `[INGEST]`, `[QUERY]`, or `[LINT]`. `target` is a repo path or a `[[page-slug]]`. The clock is UTC. One event per line.

## Ingest

1. Confirm the human has deposited the source in `raw/`. If the file is absent, stop and say it is missing. Do not fetch it.
2. Read that raw file in full. Do not keep a claim from a snippet of it.
3. Write or revise `wiki/sources/<slug>.md` with the exact locator.
4. Update every entity, concept, and synthesis the source changes. Mark a real contradiction CONTESTED on both sides. Mark a replaced KEEP claim SUPERSEDED and keep the old text.
5. Update `wiki/index.md`, preserving alphabetical order inside each section.
6. Append one `[INGEST]` line for the source.

A legacy row may be filed before its raw file exists. File it as LEGACY-UNVERIFIED. Do not mark it KEEP.

## Query

1. Read `wiki/index.md` first.
2. Open the pages that bear on the question.
3. Answer with `[[page-slug]]` links and exact locators.
4. If the answer is reusable, file it under `wiki/syntheses/` and update the index.
5. Append one `[QUERY]` line.

A query does not upgrade LEGACY-UNVERIFIED to KEEP. If the raw file is missing, say so and stop short of a KEEP.

## Lint

Check for orphan pages, index lines that do not match a file, files missing from the index, broken `[[page-slug]]` links, claims without locators, a KEEP claim whose raw file is missing, a legacy `kept` row presented as KEEP, a contradiction with only one side, a SUPERSEDED claim whose text was deleted, and an empty `raw/` gap that a page treats as opened. Append one `[LINT]` line. Do not fill a gap by fetching.

## Lab

`results.tsv` is tab-separated, append-only, and untracked. Create it with only this header when it is absent, and do not commit it:

```
commit	metric	memory_gb	status	description
```

The five columns are:

1. `commit` — short git commit of the experiment.
2. `metric` — the metric approved in `program.md`. Do not invent a name, a unit, a direction, or a value.
3. `memory_gb` — peak memory in gigabytes for that run.
4. `status` — `keep`, `discard`, or `crash`. These are experiment outcomes. They are not the wiki statuses KEEP, CONTESTED, DROP, or SUPERSEDED.
5. `description` — a short note with no tab characters.

Do not append a data row while `program.md` is BLOCKED. Do not rewrite a row after it is appended.

While the program is BLOCKED, the only lawful run of `prepare.py` or `train.py` is a fail-closed check. Both must exit 2. Neither may download data, write a metric, or append `results.tsv`.

`train.py` is the only experiment file an agent may change, and only after a human has approved all six of objective, metric, dataset, harness, time budget, and memory budget in `program.md`. The approved metric and the evaluation stay in `prepare.py`, which the agent still does not edit.

Do not `git reset`, force-push, or rewrite shared history. Do not push `main`. Do not merge.

## Seed

On 2026-11-05 the wiki was seeded from `findings.tsv` and `findings-log.md`. Every seeded claim is LEGACY-UNVERIFIED. `raw/` had no sources. No legacy row was promoted.
