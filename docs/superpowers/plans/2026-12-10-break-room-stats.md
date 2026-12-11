# Break Room Stats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Count opens, collect broken-title reports, show a Top view, and give a weekly Claude task what it needs to fix or hide titles and brief the owner.

**Architecture:**
- A Worker script on the existing `studyledge` Worker handles only `/api/*` (`run_worker_first`); everything else stays static assets.
- Data lives in D1. The database is auto-provisioned by `wrangler deploy` from `database_name`, and its tables are created lazily by the Worker.
- Room pages call the API; public pages never do.
- The weekly task follows a runbook in the repo and gates pushes with `scripts/check-release.mjs`.

**Tech Stack:** Cloudflare Workers + D1 (wrangler 4, devDependency), TypeScript, Astro 7 static pages, Node test script against `wrangler dev`.

**Spec:** `docs/superpowers/specs/2026-12-10-break-room-stats-design.md`

## Global Constraints
- No public page (`/`, about, privacy, terms, contact, 404, sitemap, robots) may contain the room address, "Break Room", `/break/` or `/api/`.
- Visible text and slugs never use game/games/gaming/play/player. Counts are "opens".
- API paths: `/api/o`, `/api/r`, `/api/t`, `/api/x`, `/api/x/resolve`.
- Writes are accepted only with `Origin` `https://studyledge.com` or `https://www.studyledge.com`. `http://localhost:8787` is also accepted when the `DEV` var is `"1"`.
- No raw IPs, no cookies. Visitor = SHA-256(salt + day + IP + UA), with a random salt stored in D1.
- Report notes are at most 200 characters; request bodies are at most 1 KB; JSON only.
- Thresholds: an open counts once per visitor, title and hour; a report counts once per visitor, title and day. "Broken" = 3 or more distinct reporters in 14 days. Rows in `opens` older than 60 days are deleted by a daily cron.

## Deviations from the spec (my calls, recorded in the spec)
- **No `STATS_KEY` secret in Cloudflare.** The Worker holds only `ADMIN_KEY_SHA256` (a hash; safe in a public repo). The key itself lives only in the weekly task. So the owner needs no dashboard step.
- **No migrations step.** The Worker runs `CREATE TABLE IF NOT EXISTS` once per isolate, so the deploy command stays unchanged.
- **Slug check uses the site's own assets.** A slug is valid if `ASSETS.fetch('/<room>/<slug>/')` returns 200. That way hidden or removed titles are automatically invalid. Results are cached in memory.
- **Tests:** `scripts/tests/api.mjs` runs against `wrangler dev --local --var DEV:1`, instead of vitest.

## Review Focus
1. **The provisioned D1 may not exist at the first request.** Then `/api/t` must return `{week:[],total:{}}` with status 200, and the shelf must still work. (Task 1 test: `t-empty`.)
2. **Sending to the API from preview or `astro dev` hosts.** The pages must stay silent: no visible errors, and the count, Top chip and report UI are hidden or degrade. (Task 3 browser check.)
3. **A visitor reporting twice in a day.** The second report returns `{ok:true, dup:true}` and isn't counted. (Task 1 test: `r-dup`.)
4. **Notes containing HTML.** They're stored as text, and admin output is JSON-escaped. Nothing renders them as HTML. (Task 1 test: `r-html`.)
5. **The admin key is wrong or missing.** The response is 401, with no stats. (Task 1 test: `x-auth`.)

---

### Task 1: Worker API + D1

**Files:**
- Create: `worker/index.ts`, `worker/db.ts`, `scripts/tests/api.mjs`
- Modify: `wrangler.jsonc`, `package.json` (devDependency `wrangler`; script `"dev:api": "astro build && wrangler dev --local --var DEV:1"`)

**Interfaces:**
- Produces:
  - `POST /api/o {s}` → `{ok}`
  - `POST /api/r {s, n?}` → `{ok, dup?}`
  - `GET /api/t` → `{week: [slug, n][], total: Record<slug, n>}`
  - `GET /api/x` (Bearer) → `{generated, opens: {week, prevWeek, total, bySlug: {slug: {week, total}}}, reports: [{slug, reporters, notes: string[], first, last}], broken: string[], unopened30: string[]}`
  - `POST /api/x/resolve {s, action: 'fixed'|'hidden'|'dismissed'}` (Bearer) → `{ok, resolved: n}`
- Config:
  - `wrangler.jsonc`: `main: "worker/index.ts"`, `assets.binding: "ASSETS"`, `assets.run_worker_first: ["/api/*"]`, `d1_databases: [{binding: "DB", database_name: "studyledge"}]`, `triggers.crons: ["17 3 * * *"]`, `vars.ADMIN_KEY_SHA256`

- [ ] **Step 1:** Write `scripts/tests/api.mjs`, with these tests:
  - `t-empty`: GET /api/t → 200, `week` is an empty array
  - `o-bad-origin`: Origin https://evil.example → 403
  - `o-bad-slug`: `s:"nope"` → 400
  - `o-ok`: s = a real slug → 200; a second call within the hour still returns 200, and `/api/t` total for the slug is 1
  - `r-ok` then `r-dup`: dup → `{dup:true}`
  - `r-html`: note `<b>x</b>` comes back identical in `/api/x`
  - `r-long`: a 300-character note → stored truncated to 200
  - `x-auth`: no or wrong bearer → 401
  - `broken`: 3 reports from different `X-Forwarded-For`/UA values → slug in `broken`
  - `resolve`: then `reports` is empty for that slug
  - `big-body`: 2 KB → 413
  - `non-json`: wrong content type → 415
- [ ] **Step 2:** Run it against `wrangler dev`; expect it to fail (no Worker yet).
- [ ] **Step 3:** Implement `worker/db.ts`:
  - `ensureSchema(db)`: tables `meta(k PRIMARY KEY, v)`, `opens(slug, visitor, hour, day, PRIMARY KEY(slug, visitor, hour))`, `open_totals(slug PRIMARY KEY, n)`, `reports(id, slug, visitor, day, note, created, resolved, resolution, UNIQUE(slug, visitor, day))`
  - `salt(db)`
  - `visitor(req, salt)`: uses `CF-Connecting-IP`, falling back to `X-Forwarded-For`, then `local`
- [ ] **Step 4:** Implement `worker/index.ts` with the routes, checks and cron cleanup.
- [ ] **Step 5:** Run the tests; they all pass.
- [ ] **Step 6:** Commit.

### Task 2: Hidden titles
**Files:**
- Create: `src/data/hidden.ts` (`export const hidden: string[] = []`)
- Modify: `src/data/games.ts`, so `games` excludes hidden slugs

- [ ] Build; the page count is unchanged with an empty list. Add a slug, and that page and card disappear. Revert, then commit.

### Task 3: Room page UI
**Files:** Modify `src/pages/[room]/[slug].astro`, `src/pages/[room]/index.astro`, `src/styles/global.css`

**Title page:**
- After load, `navigator.sendBeacon('/api/o', Blob(JSON, application/json))`, guarded with try.
- `GET /api/t`, then show `"<n> opens"` in a `.viewer-info__opens` span. Hidden if the call fails or n is 0.
- A "Report broken" text button opens an inline form: a `textarea` with `maxlength 200` and the placeholder "What went wrong? (optional)", plus a Send button. On 200, show "Thanks, we'll take a look." and set `localStorage['sl-rep-<slug>']` to today. If today is already stored, the button reads "Reported". On error, show "Couldn't send. Try again later."

**Shelf:**
- A "Top" chip is the first chip, hidden until `/api/t` returns 1 or more entries in `week`.
- Clicking it shows only those cards, ordered by rank. The other chips work as before.

**Checks:**
- [ ] Build plus the leak check: `/api/` appears only under `dist/<room>/`.
- [ ] Browser check with `wrangler dev`: report flow works, count shows, Top chip shows after opens. On `astro preview` (no API): no errors, and the UI is hidden.
- [ ] Commit.

### Task 4: Privacy line, release checks, weekly runbook
**Files:**
- Modify: `src/pages/privacy.astro` (the spec's sentence, plus "Last updated December 10, 2026")
- Create: `scripts/check-release.mjs`, `docs/weekly-briefing.md`

**`check-release.mjs`:**
- runs `npm run build`, then the leak check
- runs the banned-word check over `src/data/*.ts` names, slugs and descriptions, and the visible text in `dist/<room>` (excluding `dist/apps`, `dist/flash`)
- fails on any file over 25 MiB in `public`
- exits 0 or 1, and prints a summary

**`weekly-briefing.md`:** the exact procedure from spec §4. It covers:
- the fix types, and the hide procedure (`hidden.ts`)
- the check gate, and the push and resolve calls
- the briefing format
- what the task must never touch

**Checks:**
- [ ] Run `check-release.mjs` and confirm it passes. Plant a "Break Room" string in `about.astro` and confirm it fails, then revert.
- [ ] Commit.

### Task 5: Deploy, admin key, weekly task
- [ ] Generate a 32-byte key and put its SHA-256 in `wrangler.jsonc` `vars.ADMIN_KEY_SHA256`. The key goes to the owner and into the weekly task, never into the repo.
- [ ] Push. Watch the Workers Build. If provisioning fails, revert the `wrangler.jsonc` changes so the site stays up, and report.
- [ ] Live checks:
  - `GET https://studyledge.com/api/t` → 200
  - a POST with a bad origin → 403
  - `/api/x` with the key → 200
  - pages still served, headers intact
- [ ] Create the weekly scheduled cloud task with `/schedule` (Sunday 18:00 owner time). Its prompt points to `docs/weekly-briefing.md`, with the key and the API base.
- [ ] Update the spec deviations and the vault (How It Works, Deployment, Security, Stats and Weekly Briefing, log).
