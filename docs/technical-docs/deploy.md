# Deploy

`.github/workflows/pages.yml` runs on every push to `main` (and on manual dispatch). It installs
dependencies, runs the Playwright tests, and only then publishes `index.html` and `assets/` to
GitHub Pages. Nothing else in the repo is published.

## One-time setup (repository owner)

1. Push `main` to GitHub.
2. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**.
3. The first workflow run publishes the site. The URL appears in the run's `deploy` job.

All asset paths are relative, so the site works from a project URL such as
`https://<user>.github.io/<repo>/` as well as from a root domain.
