# Program

Status: DRAFT
Gate: BLOCKED

This file is human read-only. Agents follow it and do not edit it.

No experiment is authorized. The autoresearch loop is not adopted. An agent must not start a run, must not invent a metric, and must not rewrite this file into an approved program.

## Objective

UNAPPROVED.

The legacy brief collects documentary sentences and drops inferences about what a founder would have thought. It does not define an optimization objective. Do not invent one.

## Metric

UNAPPROVED.

`lab/results.tsv` has a column named `metric`. No unit, direction, baseline, or scoring function is defined. Do not invent one. Do not write a number into that column.

## Dataset

UNAPPROVED.

`raw/` contains no source documents. The legacy URLs in `findings.tsv` were not fetched. Do not download, scrape, or copy primary texts into `raw/`. Flag the gap and stop.

## Harness

UNAPPROVED.

`lab/prepare.py` is the human read-only harness. It is UNCONFIGURED. Running it must exit 2 and must not acquire data or define an evaluation.

## Time

UNAPPROVED.

No wall-clock budget is authorized.

## Memory

UNAPPROVED.

No memory budget is authorized.

## What a human must approve before any run

Leave this file DRAFT and BLOCKED until a human has written an explicit approval of all six items above: objective, metric, dataset, harness, time, and memory. Approval means the six headings no longer say UNAPPROVED and this gate line no longer says BLOCKED. An agent must not flip that gate.

Until then:

- Do not edit `lab/train.py`.
- Do not append a data row to `lab/results.tsv`.
- Do not treat an exit status, a timer, or a memory reading from the unconfigured scripts as a metric.
- Do not `git reset`, force-push, or rewrite shared history.
- Do not change `research-brief.md`, `findings.tsv`, or `findings-log.md`.
- Do not change application code.

`lab/prepare.py` and `lab/train.py` stay fail-closed. A check that they exit 2 is a configuration check, not an experiment, and it must not be logged as a result.
