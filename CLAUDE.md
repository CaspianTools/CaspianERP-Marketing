# CLAUDE.md

This is the central project memory and working guide for every assistant in this repository,
including Codex and Claude. The owner explicitly requested this on 2026-09-06.

## Read before working

At the start of every session, read this file first, then all repository-authored documentation:
[README.md](README.md), [DESIGN.md](DESIGN.md), [future.md](future.md), and
[CHANGELOG.md](CHANGELOG.md), plus any documentation added later. Exclude generated files,
dependencies and Git internals. Follow relevant linked instructions before acting.

Keep durable owner decisions, constraints and links to current work here as they change.
Use this file to restore context after a new session or compaction; do not rely on chat history
alone. Read changed documentation again before using it. Current owner instructions take
precedence over older notes. Historical changelog entries describe past behavior.

This file is the central index, while each supporting document keeps its purpose:
- README: repository structure, setup and deployment.
- DESIGN: the single source of truth for visual rules; read before visual edits and keep in sync.
- future: outstanding work, dependencies and unresolved decisions.
- CHANGELOG: the history of implemented changes.
- Tasks in CaspianERP: anything only the owner can do. See "The owner's steps are tasks in
  CaspianERP" below.

## Owner decisions and current state

- Marketing: https://caspianerp.com (this repository).
- Application: https://app.caspianerp.com.
- Administration: https://admin.caspianerp.com.
- Documentation: https://docs.caspianerp.com.
- Connect the sites through relevant navigation. Marketing currently links to all three;
  reciprocal links require the other repositories. Links do not establish shared authentication.
  The admin site's audience and live entry flows still need verification.
- Caspian Tools has no physical office yet. Publish no real or invented telephone numbers,
  telephone links, office address, map or invitation to visit. Use email and the self-service demo.
  Existing Bursa legal references are not proof of an office or verified registered address.
- Pricing was decided on 2026-09-26: three tiers. **Demo** is free (the open demo company in the
  app, reached by "Try the demo" on its sign-in page). **Paid** is per active user, every module
  included. **Enterprise** is "talk to us". Since 2026-11-29 (the owner's Stripe brief) Paid is
  **$10 per user a month or $100 per user a year (2 months free)**, sold through Stripe, with
  **no tax added at checkout** — so the site makes no VAT claim. Never write the figures into a
  page: they live in Stripe, the admin panel's *Sync from Stripe* copies them to the platform
  settings, and `assets/js/pricing.js` reads them from the app's public `GET /api/public/site`
  (`perUserMonthly`, `perUserYearly`), so the site follows a price change without an edit. The
  page's user-count slider multiplies them. The static fallback names the model, not a number.
  "(2 months free)" is in the page but shown only when the two prices work out at that. Paid's
  *Get started* goes to the app's sign-in; the company subscribes in the app (Settings →
  Billing). A cancelled Stripe checkout returns to `/pricing`. Still no invented discounts, plan
  allocations or trial durations.
- **No demo requests** (owner, 2026-11-29). Every former "Request a demo" is **Try the demo**,
  linking to `https://app.caspianerp.com/demo` (the generator localizes it to `/<lang>/demo`), the
  app's own flow that asks for the visitor's details. `/contact` stays for people who want to talk
  to someone, reached by one small **Contact us** link in the footer. No public page has a
  "Read the docs" button and the mobile menu has no Documentation link — docs are customer-only and
  linked from the footer alone; the secondary action is **See pricing**.
  Security and About are footer-only links, never in the header or drawer. Every hero has a
  visual on its right and no two dark blocks touch — both rules are in DESIGN.
- The contact form validates and previews email drafts, with mail-app and webmail-copy actions.
  It does not send or store leads. A backend remains outstanding.
- Product views use labeled sample data; authentic screenshots and evidence remain outstanding.
- Google Analytics 4 is installed, on the owner's instruction of 2026-09-10, with the measurement
  ID `G-14GPENV8PG`. It supersedes the older "no third-party scripts, trackers or cookies" rule,
  which now reads as "GA is the only one". The ID lives in exactly one place,
  `public/assets/js/analytics.js`. The tag is the standard gtag.js pair of commands, moved into a
  file because the CSP allows no inline script; it is deferred so `lang.js` can redirect an
  unprefixed URL before a hit is sent, and the visit is counted on the page actually read.
  **Nothing loads it until a visitor accepts.** The owner chose a real consent banner (`T27`,
  2026-09-11), so no page includes `analytics.js` directly any more: `public/assets/js/consent.js`
  is what every page loads, and it injects the tag only once consent exists. Adding a
  `<script src>` for `analytics.js` back into a page would silently undo the gate — which is why
  the gate is a separate file rather than a flag inside the tag.
  With JavaScript off nothing can run and no banner appears, which is the right outcome rather
  than a gap. The answer lives in `localStorage`, not a cookie. `T28` — that GA is really
  receiving data — still needs the owner's Google account and is not re-raised here unprompted.
- **Browser tests run on every pull request** (owner, 5 Dec 2026: automated Playwright tests
  replace manual "check it in a browser" steps). `npm run test:e2e` serves `public/` through
  the Firebase Hosting emulator on port 9106 (`scripts/e2e/serve.mjs`, a `demo-` project,
  offline) and clicks through it in Chromium; `.github/workflows/browser-tests.yml` runs the
  same in CI. Every request that would leave the machine is stopped (`tests/e2e/fixtures.ts`):
  the live price is answered with made-up figures, so the tests never read the app. What the
  suite covers is not sent to the owner as a Claude for Chrome script; only a check against the
  live site or a console is. Add a test when a page, a link or a script changes behaviour.
  See README for what it covers.
- The site ships in seven languages — en, az, tr, ru, nb, de, fr — matching the application's list.
  English under `public/` is hand-written and is the source; the other six are generated into
  `public/<lang>/` by `scripts/i18n-build.mjs` and committed, because hosting serves the repository
  as-is. Never hand-edit a generated page. The translations were produced in-house, and the owner
  accepted them as shipped on 2026-09-08, declining a native-speaker review for now. The review
  stays in future.md as optional polish, not a pending ask — do not re-raise it unprompted.
- A localized page hands its language to the application: *Sign in* links on `/<lang>/…` point at
  `https://app.caspianerp.com/<lang>/welcome`, not the bare host, because the app reads a
  `/{lang}/` prefix from its own URL and redirects an unprefixed URL to `/en/…`. `APP_ORIGIN` and
  `APP_ENTRY` in `i18n/config.mjs` are the only place those values live; the generator rewrites
  the links. If the app's language list or its entry route changes, this is what must follow.
- Track remaining work in future.md. Verify Git, PR and deployment state before claiming a
  change is committed, merged or live; a local edit or changelog entry is not deployment proof.

## The owner's steps are tasks in CaspianERP

**Rule (owner, 31 Dec 2026: "Why are you creating the task in the GitHub? It needs to be in the
Caspian ERP").** Anything the owner has to do, decide or check becomes **one task in CaspianERP**, in
the same turn it comes up. No GitHub issue is opened for it, and saying it only in the chat is not
handing it over. This replaces the older rule that his steps are GitHub issues.

- **Where:** the company Caspian Tools LLC (`get_connection` says which one is connected; never the
  owner's other companies), the project **CaspianERP**, assigned to the owner. Search `find_tasks` first
  and add to a task that is already there. One thing to do is one task; a choice is a task of its own.
- **Everything is in the task.** A plain title that starts with a verb ("Decide ..." for a choice). In
  the description: why, in two sentences, the full address of every page, and this session's link
  (`https://claude.ai/code/session_...`) as the one that waits for the result. The steps are its
  checklist, one action each. The choices of a decision are a numbered list with the recommended one
  marked. A due date only when there is a real one.
- **He reports there**: he ticks the steps and writes a comment. Read the task and its comments
  before asking him, and act on what he wrote.
- **Write for somebody who is not a developer**: what happens to the business, the site or the
  customer. A command he runs is written for PowerShell, whole, in the description.
- **A browser check** is run by the session itself where it can reach his Chrome, and its result is
  a comment on the task. Otherwise the task has the steps, and a Claude for Chrome script (the
  `browser-check` skill) stands in a comment of the task. A changed script is a new comment.
  The skill is the shared one in `CaspianTools/caspian-skills`, `skills/shared/browser-check/`;
  `.claude/skills/browser-check/` here only points to it and never holds instructions.
- **Only what he alone can do** goes there: a sign-in, a credential Claude must never hold, a
  decision, a check only the live site can settle. What Claude can do, Claude does.
- **Never in a task:** a password, a key, a customer's details, or a security hole that is still
  open. For such a hole the task names only the step, and the details stay on a private GitHub issue.
- **The reply** is a numbered list of the tasks' titles, each a link to its task, and little else.
- **Close it on evidence** (his comment, a check's result, a merged pull request), with a closing
  comment that says what proves it. Never on an assumption.
- **No CaspianERP connection in the session:** say so in the reply and give the step to the
  Coordinator to enter. Do not open a GitHub issue in its place.
- **Issues already open for him on GitHub** stay valid until they are done or moved to a task.
  Work for Claude itself may still be a GitHub issue (`[CLAUDE]`) or stand in `future.md`.

## What this repo is

The public marketing site for **caspianerp.com** — hand-written static HTML and CSS, no build step,
no runtime dependencies, deployed to Firebase Hosting in the `caspianos` project. The CaspianERP
application lives in a separate repository and deploys separately to `app.caspianerp.com`.

CaspianERP (formerly CaspianOS — only the repository names and the `caspianos` Firebase project
keep the old name; `caspianos.io` is no longer ours, so never link or mail to it) is a **Caspian Tools**
product from a remote software studio without a physical office. The attribution
lives in the footer's copyright line, the `/about` studio section and the entity named in
`/privacy` and `/terms` — keep those consistent if any of it changes. There is deliberately no
credit paragraph under the footer logo.

## Ship rule — run this on autopilot

**On successful completion of any task, take it all the way to merged. Do not ask for permission
at any step.** "Successful completion" means the work is done and the checks below pass — not that
every idea in the conversation is finished.

1. **Commit** to the session's designated branch, with a message that explains what changed and
   why. Never commit directly to `main`.
2. **Push** with `git push -u origin <branch>`. On a network failure, retry up to four times with
   exponential backoff (2s, 4s, 8s, 16s).
3. **Open a pull request** against `main` describing the change. One PR per task; if a task
   continues on a branch that already has an open PR, push to it rather than opening a second one.
4. **Subscribe to the PR** with `subscribe_pr_activity`, and keep it watched until it is merged or
   closed. Schedule a check-in (`send_later`, roughly hourly) so a missed webhook does not leave
   the PR sitting.
5. **Drive it to green.** Every red check and every review comment is work now:
   - Reproduce the failure, fix the cause, validate locally, push. One validated push beats three
     speculative ones.
   - Never skip, disable or quarantine a check to get green. Never push an empty commit to kick CI.
   - A conflict with `main` is resolved by merging `main` in, not by rewriting history.
6. **Merge when green** — CI passing, no conflict, no unresolved review thread. Then stop watching.

If a step is genuinely blocked — merge permission denied, a required approval that only a human can
give, a failure whose fix is outside the task's scope — say so plainly in the session, leave the PR
open with a comment explaining exactly what is blocking it, and keep it watched. Blocked is the
only reason to stop short of merged; it is never a reason to go quiet.

Merging `main` deploys the site, so the rule above is the deploy pipeline. Treat a red `main` as
the highest-priority thing in the session.

## Mockups: always with the Mockup Assistant skill

**Rule (owner, 24 Dec 2026: "let all of them use it from now on").** Load the
`mockup-assistant` skill before any mockup work, and use it for every mockup,
set of design options and review page that the owner and Claude edit or comment
on together. Never build the popups, the numbering or a review page by hand.

- **This site's mockups go on the CaspianERP mockup page** named in
  CaspianERP-App's `CLAUDE.md` (*Mockups*), with its numbers: add to it, never
  start a second.
- **Older mockup pages and canvases move into it** the next time they are
  worked on. Every page and mockup number, saved answer and comment is kept,
  and the old page stays as the record.
- **Read the owner's saved answers before any mockup work**, and build only
  what is approved there.
- **The skill is on the owner's Claude account.** If a session does not have
  it: https://caspiantools.com/skills/mockup-assistant.

## Before you push

There is no bundler. Run all source and behavioral checks — CI runs exactly
the same commands:

```bash
node scripts/check-html.mjs     # unbalanced or mismatched tags
node scripts/check-links.mjs    # internal links and #anchors that do not resolve
node scripts/check-assets.mjs   # every page links the same ?v= asset version
node --test scripts/check-interactions.mjs # navigation, email composer, language redirect
node scripts/check-i18n.mjs     # translations complete, generated pages up to date
npm run test:e2e                # browser tests (needs `npm ci` and `npx playwright install chromium`)
```

They walk `public/` recursively, so pages under `public/modules/` — and every generated
`public/<lang>/` tree — are checked like any other.

**If you edit an English page, regenerate the translations before you push.** The generated trees
are committed, so a page edited without a re-run ships a half-translated site:

```bash
node scripts/i18n-extract.mjs   # refresh i18n/_catalog.json
# translate any new strings into every i18n/<lang>.json
node scripts/i18n-build.mjs     # regenerate public/<lang>/ and sitemap.xml
node scripts/check-i18n.mjs
```

`check-i18n.mjs` regenerates every page in memory and compares it with the committed file, so this
is enforced rather than remembered.

**If you change the site's URLs, update the sitemap.** `public/sitemap.xml` is generated by
`scripts/i18n-build.mjs` — it lists every page in all seven languages, and it is never hand-edited.
Adding, renaming, moving or deleting a page under `public/` (module pages included) changes the URL
set, so re-run the generator and commit what it writes:

```bash
node scripts/i18n-build.mjs     # rewrites public/sitemap.xml from the pages on disk
node scripts/check-i18n.mjs     # fails if the committed sitemap is stale
```

`check-i18n.mjs` compares the generated sitemap with the committed one, so a forgotten re-run is
caught. Two things it cannot catch, because they are constants the generator reads rather than facts
it derives — both at the top of `scripts/i18n-build.mjs`:

- `LASTMOD` — the date stamped on every entry. The checks pass whatever it says, so a content change
  a crawler should come back for is a reason to set it to that day's date.
- `PRIORITY` — per-URL weight, keyed by the English path (`/pricing`, not `/de/pricing`). A new
  top-level page with no entry ships silently at the `0.8` default; add one if that is wrong.

`public/robots.txt` is hand-written and points crawlers at
`https://caspianerp.com/sitemap.xml`, so if `ORIGIN` in `i18n/config.mjs` ever changes, that line
must follow. `/404` is excluded on purpose.

**If you edit `site.css` or `site.js`, bump the version.** Versions are `YYYYMMDD`, with a
`.N` suffix for a second change on the same day (`20260904.2`). Hosting serves `/assets/**` with
`max-age=31536000, immutable`, so a returning visitor keeps the old stylesheet for a year unless
the URL changes. Every page links them as `?v=<date>`; change the file, change the version in
*every* page:

```bash
sed -i 's|site\.css?v=[0-9.]*|site.css?v=NEW|g; s|site\.js?v=[0-9.]*|site.js?v=NEW|g' \
  public/*.html public/modules/*.html
node scripts/check-assets.mjs
```

Shipping new HTML against a cached old stylesheet is what breaks the site for everyone who has
visited before — and it looks fine to anyone testing in a fresh browser, so nothing catches it
except this rule.

To see what production actually serves — clean URLs are a hosting feature, so a plain static
server will 404 on `/modules`:

```bash
npx firebase-tools emulators:start --only hosting
```

## Non-negotiables

- **Claims must be true.** No invented customer logos, testimonials, certifications, metrics or
  features. Every tool described on the site exists in the application.
- **JavaScript is an enhancement.** Every page must render, read and navigate with JS disabled.
  Anything hidden until JS runs (`.reveal`) needs a `<noscript>` override in the page head.
- **Google Analytics is the only third-party script, and it is behind consent.** The external
  requests are the webfonts (Inter, Poppins) and the GA4 tag (`G-14GPENV8PG`). The tag lives in
  `public/assets/js/analytics.js` — a file, not Google's inline snippet, because `script-src`
  carries no `'unsafe-inline'` and the browser would refuse to run it — and **no page includes it
  directly**. Pages load `public/assets/js/consent.js`, which injects it only after a visitor
  accepts; reject, or never answer, and Google is never contacted. Adding any other tracker, embed
  or A/B tool is an owner decision. Three things move together with it: the CSP in `firebase.json`,
  which is what actually permits the tag; `/privacy`, which must keep describing what is set; and
  the consent gate, which must keep being the only thing that loads the tag.
- **No template engine.** The header and footer are duplicated in every page on purpose. Change
  the nav or footer in *all* pages, and keep `aria-current="page"` correct. The three
  `<!--i18n:…-->` regions inside them (hreflang alternates, header language menu, drawer language
  row) are the exception: they belong to the generator, so edit `scripts/i18n-build.mjs`, never the
  markup in a page.
- **Every language must work with JavaScript off.** The switcher is a `<details>` of ordinary
  links, and `/tr/pricing` serves Turkish to everyone. `lang.js` only redirects an unprefixed URL,
  never one that names its language — that is what keeps shared links and crawlers intact.
- **Root-relative links, no extension.** `/modules/hr`, never `modules/hr.html`.
- **Escape bare ampersands** in copy (`&amp;`) — several module names contain one.
- **Keep `DESIGN.md` in sync** with `public/assets/css/site.css`. Do not start a competing design
  doc, and do not import patterns from the application's design system.
