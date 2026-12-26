# liffrey.github.io

My portfolio: one page where a flock of pastel dots writes my name, then flies into a new shape for each section as you scroll. The dots avoid the pointer and scatter on a click. All text is plain HTML built from `content/`, so it works without JavaScript.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173, reloads when content/ changes
npm test
npm run build    # dist/, fails if a content file is broken or JS is over 10 KB gzipped
```

Locally the site uses the sample GitHub data in `data/github.sample.json`. To see the real data:

```bash
GITHUB_TOKEN=$(gh auth token) node scripts/fetch-github.mjs   # writes data/github.json (not committed)
```

## Change the content

Edit the files in `content/`; no code changes needed. Text that still starts with `[PLACEHOLDER]` is waiting for real content and is not shown on the site.

- `site.json`: name, one-line tagline, about text, contact links (`https://` or `mailto:`), CV summary and the PDF's file name. Put the PDF in `public/` and set `"pdf": "cv.pdf"`.
- `favorites.json`: up to 5 games, films, tech and books, each with a title, year and one sentence on why. Books also have an author.
- `projects.extra.json`: projects that GitHub can't list (private repos, work outside GitHub), and `overrides` to replace a repo's title or description.

## Put a repo on the site

Add a topic to the repo on GitHub: `portfolio-games`, `portfolio-tech` or `portfolio-cinema`. Repos without one of these topics are not shown. The site rebuilds every day at 03:17 UTC, on every push to `master`, and when the Deploy workflow is run by hand.

GitHub turns off scheduled workflows after 60 days without activity in the repo. If the daily update stops, enable it again in the Actions tab.

## License

Code: MIT (`LICENSE`). Fonts: Funnel Display and Funnel Sans, SIL Open Font License (`src/fonts/`).
