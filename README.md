# Profile Page

Matthew Woodring's public profile page: a retro-futuristic résumé site, plain HTML, CSS, and a
little JavaScript, hosted on GitHub Pages. No build step and no third-party requests.

## Run and test

```sh
npm install
npm run serve      # http://localhost:4173
npm test           # Playwright
```

If Playwright has no browser installed, use the system Chrome: `PW_CHANNEL=chrome npm test`.

## Layout

- `index.html`, `assets/`: the site. Fonts are self-hosted (SIL OFL licenses are beside them).
- `content/profile.json`: source of truth for résumé facts. Tests fail if `index.html` drifts from it.
- `docs/`: design direction, test plan.

## Working in this repo

`AGENTS.md` explains how to work here, including the privacy and accuracy rules for a public
résumé. `CLAUDE.md` points Claude Code at it.
