# Founders & After

A static documentary site: what the American founders actually wrote, set beside later American events. The pages come from the research wiki in `research/wiki/`. Pairings keep founder texts and later instruments as separate documents. The site does not decide what a founder would have thought of what followed.

## Live site

[https://acolyer13.github.io/founding-fathers/](https://acolyer13.github.io/founding-fathers/)

## Build locally

Requires Node.js 22. The build uses only the Node standard library.

```bash
node scripts/build.js
```

That writes an allowlisted `_site/` directory, including `.nojekyll`. Open `_site/index.html` through a local static server so hash routes and `./data/site.json` load correctly:

```bash
python3 -m http.server --directory _site 8080
```

Then visit [http://localhost:8080/](http://localhost:8080/).

## What the build checks

`scripts/build.js` parses the wiki markdown, renders HTML, and fails if parsed entries are empty, internal links are broken, or `_site/` contains anything outside the allowlist. Research lab files, `findings-log.md`, `program.md`, and the wiki log stay out of the published site.
