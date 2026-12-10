# Study start page + hidden Break Room

## Intent
StudyLedge's home page becomes a study start page: a search bar and a shelf of
useful study sites. The Break Room still exists, but the site never shows that it
does: typing the code word `break` into the home search bar is the only way in.
It is hidden from **teachers** glancing at the site or screen, not from people who
read code (the GitHub repo stays public).

## Goals
- Home page: big search bar + study links grouped by subject (links only, no on-page tools).
- Search bar: typing filters the study links live; Enter searches the web on Google;
  arrow keys + Enter open a highlighted link. The code word opens the Break Room.
- Nothing on the site reveals the Break Room: no links, no wording, no sitemap entry,
  no guessable address, no readable code word or address in the page code.

## Non-goals
- No server-side lock, no on-page tools (timer, notes), no change to the Break Room's
  own design or its titles.

## Anti-goals (failure even if it works)
- A teacher sees "Break Room" anywhere outside the Break Room itself: menu, home,
  About, footer, tab title, page descriptions, search results.
- Searching anything other than the code word behaves oddly.

## Approach (chosen: option 1)
| Option | Trade-off |
|---|---|
| **1. Address derived from the typed word** ✔ | Page code holds only a check value; reveals neither word nor address. ~20 more lines. |
| 2. Plain `if (q === 'break') go('/x7q2…/')` | Simplest, but word and address readable in the page code. |
Server-side lock ruled out: the site is static and the threat is teachers, not code readers.

### How option 1 works
- `room = first 16 hex chars of SHA-256("studyledge:" + word)`; the Break Room lives at `/<room>/`.
- The page stores only `check = SHA-256(room)`. On submit: normalise the query
  (trim, lowercase), compute `room`, then `SHA-256(room)`; if it equals `check`,
  go to `/<room>/`, otherwise run the normal search. Web Crypto (`crypto.subtle`).
- The room slug is computed once and kept in `src/data/room.ts`; routes move from
  `src/pages/break/` to `src/pages/[room]/` (index + `[slug]`), built with `getStaticPaths`.
  A small script prints `room` and `check` for a new word, so the code can be changed later.

## Removals / disguises
- Header "Break Room" link, home button, About page link and wording, `site.ts`
  tagline/description, sitemap entries, robots.txt `/flash/` line (it hints at Flash content).
- Break Room pages: `<meta name="robots" content="noindex">`; browser tab title just
  "StudyLedge" on the Break Room and every title page. "Break Room" appears only in
  the visible heading on the page. `active="break"` nav state goes.
- In-room links (`← Break Room`, cards) point to `/<room>/…`.

## Links (my proposal, editable list in `src/data/links.ts`)
Search & research: Google Scholar, Wikipedia, Britannica ·
Math: Desmos, Wolfram Alpha, GeoGebra ·
Writing & language: Merriam-Webster, Thesaurus.com, Google Translate, a citation maker (ZoteroBib) ·
Learning: Khan Academy, Quizlet, Crash Course ·
Science: Ptable, PhET. All open in a new tab with `rel="noopener noreferrer"`.

## Constraints
- Keep the current StudyLedge look (Style Guide) and existing ad placements.
- No "game"/"play" wording anywhere.
- No third-party requests from the home page beyond what exists (ads); the search
  bar just navigates to Google.

## Left to the builder
Link descriptions/emoji, layout of the link groups, keyboard details, updating
`scripts/tests` for the new routes, and the vault notes afterward.
