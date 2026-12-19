# Founders & After

A Next.js skeleton for a site about events that shaped America after the Founding Fathers died, and what those founders might have thought of what followed — globally, domestically, and politically.

This repository is structure only. The layout, routes, and typed example data are in place. Historical writing, sourcing, and any real argument are left as TODOs for the owner. Rows and sentences marked **EXAMPLE** are not finished historical claims.

## Topic

The site is meant to hold three kinds of material side by side:

- Events that shaped the United States after the founding generation was gone.
- A split between domestic politics and events in the wider world.
- A “what would they think?” reading of each event, argued from the founders’ own views rather than invented as a séance.

The overview page lists the decisions still open, including where the timeline should start. The founding generation did not die in a single year.

## Planned sections

| Route | Page | What the owner will add |
| --- | --- | --- |
| `/` | Landing | Map of the project. Already a short introduction; no essay. |
| `/overview` | Overview | Cutoff date, method, and the limits of a “likely view.” |
| `/timeline` | Timeline of events | The chronology, drawn from `src/data/events.ts`. |
| `/founders` | Founders | The people being asked, from `src/data/founders.ts`. |
| `/domestic` | Domestic politics | Events tagged `domestic` or `political`. |
| `/global` | Global events | Events tagged `global`. |
| `/what-would-they-think` | What would they think? | The `foundersLikelyView` field, one block per event. |
| `/sources` | Sources | Bibliography and the rule for a fair inference. Empty on purpose. |

## Placeholder data

`src/data/founders.ts` exports `Founder`:

- `name`
- `years` (display string, such as `1732–1799`)
- `keyViews` (short notes)
- `id` and `example` (skeleton bookkeeping)

`src/data/events.ts` exports `ShapingEvent`:

- `year`
- `title`
- `category` — `domestic`, `global`, or `political`
- `summary`
- `foundersLikelyView`
- `id` and `example`

Three example events and three example founders are included so the pages have something to render. Replace them. Do not treat the example copy as research.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm start
```
