# StopwatchPro

Free, browser-based timing tools at [stopwatchpro.xyz](https://stopwatchpro.xyz/): stopwatch, lap and split timers, countdown, interval, Pomodoro, exam, speech and breathing timers, chess clock, alarm, digital clock, metronome, tally counter, reaction test, work hours calculator and date countdown — plus the guides and the blog that explain how to use them.

Everything runs in the page. There is no account, no backend and no database; saved countdowns, routines, theme and language live in the browser's local storage.

## Layout

- One file per tool at the repo root (`stopwatch.html`, `countdown-timer.html`, `pomodoro-timer.html`, …), each with its own copy, FAQ and `FAQPage` markup.
- `guides.html` and eleven `guide-*.html` pages.
- `blog.html` and `blog-*.html` articles, each with a byline, a date, a `BlogPosting` and a `FAQPage` block; the index links every post.
- `about.html`, `contact.html`, `privacy.html`, `terms.html`, `faq.html`, `how-to-use.html`.
- `i18n/pages/<page>.<lang>.json`: one compact pack per page and language, loaded by `site-i18n.js` when a page is opened with `?lang=xx`.
- `i18n-languages.js` and `i18n-chrome.js` are generated; `i18n/schema.json` is the shared pack contract.
- `sitemap.xml` is generated and lists one `<url>` per page, with an `hreflang` alternate only for the languages that page has a pack for.

## Checks

Run these from the repo root:

- `python tools/i18n-check.py` — pack layout, key set and untranslated sentences. It exits non-zero on any problem, including a page with no pack for a language.
- `python tools/i18n-sitemap.py --check` — `sitemap.xml` is up to date with the pages and their packs.
- `python tools/i18n-sitemap.py` — rewrite `sitemap.xml` after adding a page or a pack.
- `python tools/i18n-build.py` — rebuild the packs and the generated JavaScript after editing English. It translates through an external endpoint, so it needs network access and will wait out rate limits.

`tools/i18n-head.py`, `tools/i18n-newpages.py`, `tools/i18n-verify.py` and `tools/i18n-wire.py` are one-off helpers from the pack rollout and are kept for reference.

## Deployment

The site is static and served from the repository root. Pages are canonical to `https://stopwatchpro.xyz/`; language variants use the `?lang=` query string, and their alternates are declared in both the page head and `sitemap.xml`.
